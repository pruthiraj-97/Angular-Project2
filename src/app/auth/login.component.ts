import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import { UiButton } from '../ui-button/ui-button';
import { UiInput } from '../ui-input/ui-input';
import { UiCard } from '../ui-card/ui-card';

@Component({
  standalone: true,
  selector: 'app-login',
  template: `
    <div class="auth-container">
      <app-ui-card class="auth-card">
        <h2 class="text-2xl font-bold mb-4 text-center">Login</h2>
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
          
          <div class="form-control">
            <label class="label">Email</label>
            <input type="email" formControlName="email" class="input input-bordered w-full" placeholder="Enter email" />
             <!-- Using standard input for speed/style matching DaisyUI or similar if standard. 
                  UiInput is fine too but checking its template might reveal it wraps input.
                  Lets use standard input for now to ensure styling control unless UiInput is really good.
                  UiInput has label input. Let's try UiInput.
             -->
             <!-- switching to standard input for better control over styling manually -->
          </div>

          <div class="form-control">
            <label class="label">Password</label>
            <input type="password" formControlName="password" class="input input-bordered w-full" placeholder="Enter password" />
          </div>

          <div *ngIf="errorMessage()" class="text-red-500 text-sm">{{ errorMessage() }}</div>

          <app-ui-button type="submit" [disabled]="loginForm.invalid || isLoading()" variant="primary" class="w-full">
            {{ isLoading() ? 'Logging in...' : 'Login' }}
          </app-ui-button>
          
          <div class="text-center mt-4">
            <p>Don't have an account? <a routerLink="/auth/register" class="text-blue-500 hover:underline">Register</a></p>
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
      border-radius: var(--radius-xl) !important; /* Force override if needed */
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
export class LoginComponent {
  fb = inject(FormBuilder);
  authService = inject(AuthService);
  router = inject(Router);

  isLoading = signal(false);
  errorMessage = signal('');

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      this.errorMessage.set('');
      const { email, password } = this.loginForm.getRawValue();

      this.authService.login({ email: email!, password: password! }).subscribe({
        next: () => {
          this.router.navigate(['/feed']);
        },
        error: (err) => {
          this.isLoading.set(false);
          this.errorMessage.set(err.error?.message || 'Login failed');
        }
      });
    }
  }
}
