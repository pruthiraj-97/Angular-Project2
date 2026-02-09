import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import { PostService } from '../post.service';
import { Post } from '../types';
import { UiCard } from '../ui-card/ui-card';

@Component({
    standalone: true,
    selector: 'app-profile',
    templateUrl: './profile.html',
    styleUrls: ['./profile.css'],
    imports: [CommonModule, RouterLink, UiCard],
})
export class ProfileComponent {
    authService = inject(AuthService);
    postService = inject(PostService);
    currentUser = this.authService.currentUser;
    posts = signal<Post[]>([]);

    constructor() {
        this.loadPosts();
    }

    loadPosts() {
        const user = this.currentUser();
        if (user) {
            this.postService.getPosts({ authorId: user.id, tags: [], savedOnly: false, likedOnly: false, search: '' }, 'newest').subscribe(posts => {
                this.posts.set(posts);
            });
        }
    }
}
