import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { PostService } from '../post.service';
import { AuthService } from '../auth.service';
import { Post, FilterState, SortOption } from '../types';
import { UiCard } from '../ui-card/ui-card';
import { UiButton } from '../ui-button/ui-button';
import { UiInput } from '../ui-input/ui-input';
import { UiTag } from '../ui-tag/ui-tag';
import { toSignal } from '@angular/core/rxjs-interop';
import { switchMap, BehaviorSubject, combineLatest } from 'rxjs';

@Component({
    selector: 'app-feed',
    templateUrl: './feed.html',
    styleUrls: ['./feed.css'],
    imports: [CommonModule, FormsModule, UiCard, UiButton, UiInput, UiTag]
})
export class FeedComponent {
    postService = inject(PostService);
    authService = inject(AuthService);
    router = inject(Router);
    route = inject(ActivatedRoute);

    // Refresh Trigger
    private refresh$ = new BehaviorSubject<void>(undefined);

    // Filters (Signals synced from URL for UI binding)
    search = signal('');
    team = signal('');
    mood = signal('');
    savedOnly = signal(false);
    likedOnly = signal(false);
    authorId = signal<number | null>(null);
    sort = signal<SortOption>('newest');

    // Static Data
    allTeams = ['Engineering', 'Product', 'Design', 'HR', 'Sales', 'Marketing'];
    allMoods = ['happy', 'sad', 'excited', 'bored', 'tired', 'confused', 'angry', 'frustrated', 'proud', 'nervous', 'ecstatic', 'panic'];

    constructor() {
        // Sync URL params to signals
        this.route.queryParams.subscribe(params => {
            this.search.set(params['q'] || '');
            this.team.set(params['team'] || '');
            this.mood.set(params['mood'] || '');
            this.savedOnly.set(params['saved'] === 'true');
            this.likedOnly.set(params['liked'] === 'true');
            this.authorId.set(params['authorId'] ? Number(params['authorId']) : null);
            this.sort.set(params['sort'] || 'newest');
        });
    }

    // Data Source
    posts$ = combineLatest([this.route.queryParams, this.refresh$]).pipe(
        switchMap(([params]) => {
            const filter: FilterState = {
                search: params['q'] || '',
                team: params['team'] || '',
                mood: params['mood'] || '',
                tags: [],
                savedOnly: params['saved'] === 'true',
                likedOnly: params['liked'] === 'true',
                authorId: params['authorId'] ? Number(params['authorId']) : undefined
            };
            const sort = params['sort'] || 'newest';
            return this.postService.getPosts(filter, sort);
        })
    );

    posts = toSignal(this.posts$, { initialValue: [] });

    // Actions
    updateFilter(updates: any) {
        const currentParams = this.route.snapshot.queryParams;
        const newParams = { ...currentParams, ...updates };

        // Remove empty keys
        Object.keys(newParams).forEach(key => {
            if (newParams[key] === '' || newParams[key] === false || newParams[key] === null) {
                delete newParams[key];
            }
        });

        this.router.navigate([], {
            relativeTo: this.route,
            queryParams: newParams
        });
    }

    onMemeClick(id: number) {
        this.router.navigate(['/post', id]);
    }

    toggleLike(event: Event, post: Post) {
        event.stopPropagation();
        this.postService.toggleLike(post.id, !!post.isLiked).subscribe(() => {
            this.refresh$.next();
        });
    }

    toggleBookmark(event: Event, post: Post) {
        event.stopPropagation();
        this.postService.toggleBookmark(post.id, !!post.isBookmarked).subscribe(() => {
            this.refresh$.next();
        });
    }

    onMoodClick(event: Event, mood: string) {
        event.stopPropagation();
        this.updateFilter({ mood });
    }

    resetFilters() {
        this.router.navigate([], { relativeTo: this.route, queryParams: {} });
    }
}
