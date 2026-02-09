import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const requiredRole = route.data['role']; // e.g. { role: 'admin' }

    if (authService.isAuthenticated() && authService.currentUser()?.role === requiredRole) {
        return true;
    } else {
        // Redirect to feed if unauthorized but logged in
        return router.createUrlTree(['/feed']);
    }
};
