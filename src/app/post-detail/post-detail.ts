import { Component, inject, computed, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PostService } from '../post.service';
import { AuthService } from '../auth.service';
import { Post } from '../types';
import { UiCard } from '../ui-card/ui-card';
import { UiButton } from '../ui-button/ui-button';
import { UiTag } from '../ui-tag/ui-tag';
import { UiInput } from '../ui-input/ui-input';
import { toSignal } from '@angular/core/rxjs-interop';
import { switchMap, map, BehaviorSubject, combineLatest } from 'rxjs';

@Component({
    selector: 'app-post-detail',
    templateUrl: './post-detail.html',
    styleUrls: ['./post-detail.css'],
    imports: [CommonModule, FormsModule, UiCard, UiButton, UiTag, UiInput]
})
export class PostDetail {
    route = inject(ActivatedRoute);
    router = inject(Router);
    postService = inject(PostService);
    authService = inject(AuthService);

    refresh$ = new BehaviorSubject<void>(undefined);
    id$ = this.route.paramMap.pipe(map(params => Number(params.get('id'))));

    post$ = combineLatest([this.id$, this.refresh$]).pipe(
        switchMap(([id]) => this.postService.getPost(id))
    );

    post = toSignal(this.post$);
    currentUser = this.authService.currentUser;

    isOwnerOrAdmin = computed(() => {
        const p = this.post();
        const u = this.currentUser();
        return !!(p && u && (p.authorId === u.id || u.role === 'admin'));
    });

    // Spoilers
    spoilersVisible = signal<Record<number, boolean>>({});
    allExpanded = signal(false);

    constructor() {
        effect(() => {
            this.post(); // dependency
            this.spoilersVisible.set({});
            this.allExpanded.set(false);
        });
    }

    parseSpoilers(text: string) {
        if (!text) return [];
        const regex = /\|\|(.*?)\|\|/g;
        const segments: { type: 'text' | 'spoiler', content: string, index?: number }[] = [];
        let lastIndex = 0;
        let match;
        let spoilerIndex = 0;

        while ((match = regex.exec(text)) !== null) {
            if (match.index > lastIndex) {
                segments.push({ type: 'text', content: text.substring(lastIndex, match.index) });
            }
            segments.push({ type: 'spoiler', content: match[1], index: spoilerIndex++ });
            lastIndex = regex.lastIndex;
        }

        if (lastIndex < text.length) {
            segments.push({ type: 'text', content: text.substring(lastIndex) });
        }
        return segments;
    }

    isSpoilerVisible(index: number): boolean {
        return this.allExpanded() || !!this.spoilersVisible()[index];
    }

    toggleSpoiler(index: number) {
        const current = { ...this.spoilersVisible() };
        current[index] = !current[index];
        this.spoilersVisible.set(current);
    }

    toggleAllSpoilers() {
        this.allExpanded.update(v => !v);
    }

    // Actions
    toggleLike() {
        const p = this.post();
        if (p) {
            this.postService.toggleLike(p.id, !!p.isLiked).subscribe(() => this.refresh$.next());
        }
    }

    toggleBookmark() {
        const p = this.post();
        if (p) {
            this.postService.toggleBookmark(p.id, !!p.isBookmarked).subscribe(() => this.refresh$.next());
        }
    }

    editPost() {
        const p = this.post();
        if (p) {
            this.router.navigate(['/edit', p.id]);
        }
    }

    deletePost() {
        if (confirm('Delete this post?')) {
            const p = this.post();
            if (p) {
                this.postService.deletePost(p.id).subscribe(() => {
                    this.router.navigate(['/feed']);
                });
            }
        }
    }

    sharePost() {
        navigator.clipboard.writeText(window.location.href).then(() => alert('Link copied!'));
    }

    // Flagging
    isFlagging = signal(false);
    flagReason = signal('');

    submitFlag() {
        const p = this.post();
        if (p && this.flagReason().trim()) {
            this.postService.reportPost(p.id, this.flagReason()).subscribe(() => {
                this.isFlagging.set(false);
                alert('Flagged.');
            });
        }
    }
}
