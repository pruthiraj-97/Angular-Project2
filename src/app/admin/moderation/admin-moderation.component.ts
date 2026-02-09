import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PostService } from '../../post.service';
import { UiCard } from '../../ui-card/ui-card';
import { UiButton } from '../../ui-button/ui-button';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
    standalone: true,
    selector: 'app-admin-moderation',
    template: `
    <div class="moderation-container p-4 max-w-4xl mx-auto">
      <h2 class="text-2xl font-bold mb-6">Moderation Queue</h2>

      @if (flags()?.length) {
        <div class="grid gap-4">
          @for (flag of flags(); track flag.id) {
            <app-ui-card class="flag-card border-l-4 border-yellow-500">
              <div class="flex justify-between items-start mb-2">
                 <div>
                    <span class="font-bold text-red-600">Reported Reason: {{ flag.reason }}</span>
                    <div class="text-sm text-gray-500">Reported on {{ flag.timestamp | date:'short' }}</div>
                 </div>
                 <div class="actions flex gap-2">
                    <app-ui-button variant="secondary" (click)="dismissFlag(flag.id)">Dismiss</app-ui-button>
                    @if (flag.post) {
                        <app-ui-button variant="primary" 
                                     [class.bg-red-600]="!flag.post.isDeleted"
                                     [class.bg-green-600]="flag.post.isDeleted"
                                     (click)="toggleDeletePost(flag.post)">
                            {{ flag.post.isDeleted ? 'Restore Post' : 'Delete Post' }}
                        </app-ui-button>
                    }
                 </div>
              </div>

              @if (flag.post) {
                 <div class="post-preview p-3 bg-gray-50 rounded mt-2">
                    <div class="font-bold">{{ flag.post.title || 'No Title' }}</div>
                    <div class="text-gray-700 whitespace-pre-wrap">{{ flag.post.body | slice:0:200 }}...</div>
                    <div class="mt-2 text-xs text-gray-500">Author ID: {{ flag.post.authorId }}</div>
                 </div>
              } @else {
                 <div class="text-gray-400 italic">Post no longer exists or failed to load.</div>
              }
            </app-ui-card>
          }
        </div>
      } @else {
        <app-ui-card class="text-center p-8">
            <h3 class="text-xl">No open flags! 🎉</h3>
            <p class="text-gray-500">All caught up on moderation.</p>
        </app-ui-card>
      }
    </div>
  `,
    imports: [CommonModule, UiCard, UiButton]
})
export class AdminModerationComponent {
    postService = inject(PostService);

    // Fetch flags
    // Ideally use a signal or observable that can refresh
    flags = toSignal(this.postService.getFlags(), { initialValue: [] });

    refresh() {
        // Simple window reload or re-assign signal?
        // Since I used toSignal on HTTP directly, hard to refresh without Subject.
        // I'll just reload the page for Admin actions for simplicity in this MVP 
        // or re-fetch assignable signal.
        // Better:
        window.location.reload();
    }

    dismissFlag(id: number) {
        this.postService.resolveFlag(id).subscribe(() => this.refresh());
    }

    toggleDeletePost(post: any) {
        this.postService.softDeletePost(post.id, !post.isDeleted).subscribe(() => this.refresh());
    }
}
