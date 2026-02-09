import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service'; // Ensure correct path
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router'; // Import Router if needed directly, or use AuthService.logout which uses Router

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    // Inject AuthService via injector context inside the interceptor function
    // We cannot inject AuthService directly if it creates circular dependency but with function interceptor it's usually fine.
    // However, AuthService uses HttpClient... wait. 
    // If AuthService injects HttpClient, and HttpClient uses authInterceptor which injects AuthService -> Cycle.
    // Solution: Manually get token from localStorage here instead of using AuthService.getToken(), OR use Injector to get AuthService lazily.
    // But AuthService is provided in root.
    // Standard pattern: inject(AuthService) works if AuthService doesn't depend on HttpClient in constructor... but it does.
    // Actually, Angular handles this via `provideHttpClient` configuration usually, BUT let's be safe.
    // Just use localStorage directly to avoid cycle for token.

    const token = localStorage.getItem('token');
    // Using direct localStorage access for token to avoid circular dependency with AuthService

    if (token) {
        req = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
    }

    return next(req).pipe(
        catchError((err) => {
            if (err.status === 401) {
                // Handle 401: Clear storage and redirect
                // We can inject Router here safely as Router doesn't depend on HttpClient directly in a way that causes cycle easily?
                // Or better, just clear storage and reload or redirect?
                // Let's try injecting Router.
                const router = inject(Router);
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                router.navigate(['/auth/login']);
            }
            return throwError(() => err);
        })
    );
};
