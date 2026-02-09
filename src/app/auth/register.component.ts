import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import { UiButton } from '../ui-button/ui-button';
import { UiCard } from '../ui-card/ui-card';

@Component({
  standalone: true,
  selector: 'app-register',
  template: `
    <div class="auth-container">
      <app-ui-card class="auth-card">
        <h2 class="text-2xl font-bold mb-4 text-center">Register</h2>
        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
          
          <div class="form-control">
            <label class="label">Name</label>
            <input type="text" formControlName="name" class="input input-bordered w-full" placeholder="Enter name" />
          </div>

          <div class="form-control">
            <label class="label">Email</label>
            <input type="email" formControlName="email" class="input input-bordered w-full" placeholder="Enter email" />
          </div>

          <div class="form-control">
            <label class="label">Password</label>
            <input type="password" formControlName="password" class="input input-bordered w-full" placeholder="Enter password" />
          </div>

          <div *ngIf="errorMessage()" class="text-red-500 text-sm">{{ errorMessage() }}</div>

          <app-ui-button type="submit" [disabled]="registerForm.invalid || isLoading()" variant="primary" class="w-full">
            {{ isLoading() ? 'Registering...' : 'Register' }}
          </app-ui-button>
          
          <div class="text-center mt-4">
            <p>Already have an account? <a routerLink="/auth/login" class="text-blue-500 hover:underline">Login</a></p>
          </div>
        </form>
      </app-ui-card>
    </div>
  `,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, UiButton, UiCard],
  styles: [`
    .auth-container { 
      display: flex; 
      justify-content: center; 
      align-items: center; 
      min-height: 80vh; 
      background-color: var(--neutral-50);
    }
    .auth-card {
      width: 100%;
      max-width: 400px;
      padding: var(--space-8) !important;
      background: white;
      border-radius: var(--radius-xl) !important;
      box-shadow: var(--shadow-xl) !important;
    }
    .form-control {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }
    .label {
      font-weight: 600;
      color: var(--neutral-700);
      font-size: 0.9rem;
    }
    .input {
      padding: 0.75rem 1rem;
      border: 1px solid var(--neutral-200);
      border-radius: var(--radius-md);
      background: var(--neutral-50);
      transition: all var(--transition-fast);
      font-size: 1rem;
      font-family: inherit;
    }
    .input:focus {
      outline: none;
      border-color: var(--primary-500);
      background: white;
      box-shadow: 0 0 0 3px var(--primary-100);
    }
  `]
})
export class RegisterComponent {
  fb = inject(FormBuilder);
  authService = inject(AuthService);
  router = inject(Router);

  isLoading = signal(false);
  errorMessage = signal('');

  registerForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  onSubmit() {
    if (this.registerForm.valid) {
      this.isLoading.set(true);
      this.errorMessage.set('');
      const { name, email, password } = this.registerForm.getRawValue();

      this.authService.register({ name: name!, email: email!, password: password! }).subscribe({
        next: () => {
          this.router.navigate(['/feed']);
        },
        error: (err) => {
          this.isLoading.set(false);
          this.errorMessage.set(err.error?.message || 'Registration failed');
        }
      });
    }
  }
}
