import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, map, switchMap, of } from 'rxjs';
import { Post, Draft, FilterState, SortOption, Like, Bookmark } from './types';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class PostService {
    private apiUrl = 'http://localhost:3000';
    private http = inject(HttpClient);
    private authService = inject(AuthService);

    getPosts(filters: FilterState, sort: SortOption): Observable<Post[]> {
        let params = new HttpParams();

        // Sorting
        if (sort === 'newest') {
            params = params.set('_sort', 'timestamp').set('_order', 'desc');
        } else {
            params = params.set('_sort', 'timestamp').set('_order', 'asc');
        }

        // Filtering
        if (filters.search) {
            params = params.set('q', filters.search);
        }
        if (filters.team) {
            params = params.set('team', filters.team);
        }
        if (filters.mood) {
            params = params.set('mood', filters.mood);
        }
        // Tags: json-server uses strict match for array? or _like?
        // 'tags_like' regex might be needed for array containment or just rely on 'q' or 'tags'
        // json-server usually requires 'tags=value' to match one of the items.
        if (filters.tags && filters.tags.length > 0) {
            filters.tags.forEach(tag => {
                params = params.append('tags', tag);
            });
        }

        if (filters.authorId) {
            params = params.set('authorId', filters.authorId);
        }

        // Fetch posts
        const posts$ = this.http.get<Post[]>(`${this.apiUrl}/posts`, { params });

        // Fetch user interactions (likes/bookmarks) to hydrate isLiked/isBookmarked
        const userId = this.authService.currentUser()?.id;
        if (!userId) {
            return posts$;
        }

        const likes$ = this.http.get<Like[]>(`${this.apiUrl}/likes`, { params: { userId } });
        const bookmarks$ = this.http.get<Bookmark[]>(`${this.apiUrl}/bookmarks`, { params: { userId } });

        return forkJoin([posts$, likes$, bookmarks$]).pipe(
            map(([posts, likes, bookmarks]) => {
                // Hydrate
                return posts.map(post => ({
                    ...post,
                    isLiked: likes.some(l => l.postId === post.id),
                    isBookmarked: bookmarks.some(b => b.postId === post.id)
                }));
            }),
            map(posts => {
                // Client-side filtering for 'savedOnly' and 'likedOnly' if needed
                // json-server doesn't support "join" filtering easily in one request
                if (filters.savedOnly) {
                    return posts.filter(p => p.isBookmarked);
                }
                if (filters.likedOnly) {
                    return posts.filter(p => p.isLiked);
                }
                return posts;
            })
        );
    }

    getPost(id: number): Observable<Post> {
        const post$ = this.http.get<Post>(`${this.apiUrl}/posts/${id}`);
        const userId = this.authService.currentUser()?.id;

        if (!userId) return post$;

        const likes$ = this.http.get<Like[]>(`${this.apiUrl}/likes`, { params: { userId, postId: id } });
        const bookmarks$ = this.http.get<Bookmark[]>(`${this.apiUrl}/bookmarks`, { params: { userId, postId: id } });

        return forkJoin([post$, likes$, bookmarks$]).pipe(
            map(([post, likes, bookmarks]) => ({
                ...post,
                isLiked: likes.length > 0,
                isBookmarked: bookmarks.length > 0
            }))
        );
    }

    createPost(data: Draft): Observable<Post> {
        // timestamp, author handled by server or here?
        // server.js handles authorId injection but not timestamp usually
        const payload = {
            ...data,
            timestamp: Date.now(),
            likesCount: 0, // Initialize
            deleted: false
        };
        return this.http.post<Post>(`${this.apiUrl}/posts`, payload);
    }

    updatePost(id: number, data: Draft): Observable<Post> {
        return this.http.patch<Post>(`${this.apiUrl}/posts/${id}`, data);
    }

    deletePost(id: number): Observable<any> {
        const user = this.authService.currentUser();
        if (user?.role === 'admin') {
            // Admin: Soft Delete
            return this.http.patch(`${this.apiUrl}/posts/${id}`, { deleted: true });
        } else {
            // User: Hard Delete
            return this.http.delete<void>(`${this.apiUrl}/posts/${id}`);
        }
    }

    // Admin only
    restorePost(id: number): Observable<Post> {
        return this.http.patch<Post>(`${this.apiUrl}/posts/${id}`, { deleted: false });
    }

    getDeletedPosts(): Observable<Post[]> {
        return this.http.get<Post[]>(`${this.apiUrl}/posts`, { params: { deleted: true } });
    }

    // Soft delete (admin only)
    softDeletePost(id: number, isDeleted: boolean): Observable<Post> {
        return this.http.patch<Post>(`${this.apiUrl}/posts/${id}`, { isDeleted });
    }

    // Interaction: Like
    // Toggle: if liked, delete like. If not, create like.
    toggleLike(postId: number, isLiked: boolean): Observable<any> {
        const userId = this.authService.currentUser()?.id;
        if (!userId) return of(null);

        if (isLiked) {
            // Remove like
            // Need like ID. json-server requires ID to delete.
            // We must query first to find ID? Or optimistically assume?
            // Better: get like by userId+postId
            return this.http.get<Like[]>(`${this.apiUrl}/likes`, { params: { userId, postId } }).pipe(
                switchMap(likes => {
                    if (likes.length > 0) {
                        return this.http.delete(`${this.apiUrl}/likes/${likes[0].id}`);
                    }
                    return of(null);
                })
            );
        } else {
            // Add like
            return this.http.post(`${this.apiUrl}/likes`, { userId, postId });
        }
    }

    // Interaction: Bookmark
    toggleBookmark(postId: number, isBookmarked: boolean): Observable<any> {
        const userId = this.authService.currentUser()?.id;
        if (!userId) return of(null);

        if (isBookmarked) {
            return this.http.get<Bookmark[]>(`${this.apiUrl}/bookmarks`, { params: { userId, postId } }).pipe(
                switchMap(matches => {
                    if (matches.length > 0) {
                        return this.http.delete(`${this.apiUrl}/bookmarks/${matches[0].id}`);
                    }
                    return of(null);
                })
            );
        } else {
            return this.http.post(`${this.apiUrl}/bookmarks`, { userId, postId });
        }
    }

    reportPost(postId: number, reason: string): Observable<any> {
        const userId = this.authService.currentUser()?.id;
        return this.http.post(`${this.apiUrl}/flags`, {
            userId,
            postId,
            reason,
            status: 'open',
            timestamp: Date.now()
        });
    }

    getFlags(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/flags?_expand=post&status=open`);
    }

    resolveFlag(flagId: number): Observable<any> {
        return this.http.patch(`${this.apiUrl}/flags/${flagId}`, { status: 'closed' });
    }
}
