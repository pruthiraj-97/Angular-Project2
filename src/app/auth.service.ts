import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, map, catchError, of } from 'rxjs';
import { AuthResponse, User } from './types';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = 'http://localhost:3000';

    // Signal for current user state
    currentUser = signal<User | null>(this.getUserFromStorage());

    // Computed signal for easy checking
    isAuthenticated = computed(() => !!this.currentUser());
    isAdmin = computed(() => this.currentUser()?.role === 'admin');

    constructor(private http: HttpClient, private router: Router) { }

    login(credentials: { email: string; password: string }): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, credentials).pipe(
            tap(response => {
                this.setSession(response);
                this.currentUser.set(response.user);
            })
        );
    }

    register(userData: { email: string; password: string; name: string }): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/auth/register`, userData).pipe(
            tap(response => {
                this.setSession(response);
                this.currentUser.set(response.user);
            })
        );
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        this.currentUser.set(null);
        this.router.navigate(['/auth/login']);
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }

    private setSession(authResult: AuthResponse) {
        localStorage.setItem('token', authResult.accessToken);
        localStorage.setItem('user', JSON.stringify(authResult.user));
    }

    private getUserFromStorage(): User | null {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }
}
