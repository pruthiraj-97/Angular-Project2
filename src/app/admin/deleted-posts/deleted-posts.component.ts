import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PostService } from '../../post.service';
import { Post } from '../../types';
import { UiCard } from '../../ui-card/ui-card';
import { UiButton } from '../../ui-button/ui-button';

@Component({
    standalone: true,
    selector: 'app-deleted-posts',
    template: `
    <div class="deleted-posts-container p-4 max-w-4xl mx-auto">
      <h2 class="text-2xl font-bold mb-4">🗑️ Recycle Bin (Admin)</h2>
      
      @if (posts().length > 0) {
        <div class="grid gap-4">
          @for (post of posts(); track post.id) {
            <app-ui-card class="opacity-75 border-red-200">
              <div class="flex justify-between items-start">
                <div>
                  <h3 class="font-bold text-lg">{{ post.title || 'Untitled Post' }}</h3>
                  <p class="text-gray-600 text-sm mb-2">by {{ post.authorName }} @ {{ post.timestamp | date:'short' }}</p>
                  <p class="text-gray-800">{{ post.body }}</p>
                </div>
                <app-ui-button variant="primary" (click)="restore(post.id)">
                  Restore ♻️
                </app-ui-button>
              </div>
            </app-ui-card>
          }
        </div>
      } @else {
        <div class="text-center p-8 bg-gray-50 rounded">
          <p class="text-gray-500">No deleted posts found. The bin is empty! 🧹</p>
        </div>
      }
    </div>
  `,
    imports: [CommonModule, UiCard, UiButton]
})
export class DeletedPostsComponent {
    postService = inject(PostService);
    posts = signal<Post[]>([]);

    constructor() {
        this.loadPosts();
    }

    loadPosts() {
        this.postService.getDeletedPosts().subscribe(posts => {
            this.posts.set(posts);
        });
    }

    restore(id: number) {
        if (confirm('Restore this post?')) {
            this.postService.restorePost(id).subscribe(() => {
                this.loadPosts(); // Refresh list
            });
        }
    }
}
