import { Component, inject, signal, effect, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { PostService } from '../post.service';
import { AuthService } from '../auth.service';
import { UiButton } from '../ui-button/ui-button';
import { UiInput } from '../ui-input/ui-input';
import { UiTag } from '../ui-tag/ui-tag';
import { UiCard } from '../ui-card/ui-card';
import { Post, Draft } from '../types';
import { map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
    selector: 'app-post-composer',
    templateUrl: './post-composer.html',
    styleUrls: ['./post-composer.css'],
    imports: [CommonModule, ReactiveFormsModule, UiButton, UiInput, UiTag, UiCard]
})
export class PostComposer implements OnDestroy {
    fb = inject(FormBuilder);
    postService = inject(PostService);
    authService = inject(AuthService);
    router = inject(Router);
    route = inject(ActivatedRoute);

    editId = signal<number | null>(null);
    isLoading = signal(false);
    isSubmitting = signal(false);

    // Helper signal for tag input
    currentTag = signal('');

    form = this.fb.group({
        title: [''],
        body: ['', [Validators.required]],
        mood: [''],
        tags: [[] as string[]]
    });

    availableMoods = ['Happy', 'Sad', 'Angry', 'Funny', 'Sarcastic', 'Serious', 'Panic', 'Chill', 'Excited', 'Bored'];

    constructor() {
        // Initialization logic for Create vs Edit
        this.route.paramMap.pipe(
            map(params => params.get('id')),
            switchMap(id => {
                if (id) {
                    this.editId.set(Number(id));
                    return this.postService.getPost(Number(id));
                }
                return of(null);
            })
        ).subscribe(post => {
            if (post) {
                // Editing existing post
                const key = this.getDraftKey(post.id);
                const draft = this.getDraft(key);

                if (draft && confirm('Unsaved draft found for this post. Restore it?')) {
                    this.form.patchValue(draft);
                } else {
                    this.form.patchValue({
                        title: post.title,
                        body: post.body,
                        mood: post.mood,
                        tags: post.tags
                    });
                }
            } else {
                // Creating new post
                const key = this.getDraftKey();
                const draft = this.getDraft(key);
                if (draft) {
                    this.form.patchValue(draft);
                }
            }
        });

        // Auto-save draft on form changes
        this.form.valueChanges.subscribe(val => {
            if (this.form.dirty) {
                this.saveDraft(val);
            }
        });
    }

    getDraftKey(postId?: number) {
        const uid = this.authService.currentUser()?.id;
        if (postId) return `draft:${uid}:post:${postId}`;
        return `draft:${uid}:new`;
    }

    getDraft(key: string) {
        const str = localStorage.getItem(key);
        return str ? JSON.parse(str) : null;
    }

    saveDraft(val: any) {
        const key = this.getDraftKey(this.editId() || undefined);
        localStorage.setItem(key, JSON.stringify(val));
    }

    clearDraft() {
        const key = this.getDraftKey(this.editId() || undefined);
        localStorage.removeItem(key);
    }

    canDeactivate(): boolean {
        if (this.form.dirty && !this.isSubmitting()) {
            return confirm('You have unsaved changes. Discard?');
        }
        return true;
    }

    addTag(e: Event) {
        e.preventDefault();
        const tag = this.currentTag().trim();
        if (tag) {
            const currentTags = this.form.get('tags')?.value || [];
            if (!currentTags.includes(tag)) {
                this.form.patchValue({ tags: [...currentTags, tag] });
                this.form.markAsDirty(); // Ensure dirty state
            }
            this.currentTag.set('');
        }
    }

    removeTag(tag: string) {
        const currentTags = this.form.get('tags')?.value || [];
        this.form.patchValue({ tags: currentTags.filter(t => t !== tag) });
        this.form.markAsDirty();
    }

    updateTagInput(e: Event) {
        const val = (e.target as HTMLInputElement).value;
        this.currentTag.set(val);
    }

    onSubmit() {
        if (this.form.invalid || this.isSubmitting()) return;

        // Manual check for body trim
        const body = this.form.get('body')?.value?.trim();
        if (!body) {
            alert('Body is required');
            return;
        }

        this.isSubmitting.set(true);
        const val = this.form.getRawValue();
        const draft: Draft = {
            title: val.title || undefined,
            body: body,
            mood: val.mood || 'Chill', // Default
            tags: val.tags || []
        };

        const req$ = this.editId()
            ? this.postService.updatePost(this.editId()!, draft)
            : this.postService.createPost(draft);

        req$.subscribe({
            next: () => {
                this.form.markAsPristine(); // Prevent canDeactivate check
                this.clearDraft();
                this.router.navigate(['/feed']);
            },
            error: (err) => {
                this.isSubmitting.set(false);
                alert('Error saving post');
                console.error(err);
            }
        });
    }

    ngOnDestroy() { }
}
