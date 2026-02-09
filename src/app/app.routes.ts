import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { roleGuard } from './role.guard';

export const routes: Routes = [
    { path: '', redirectTo: 'feed', pathMatch: 'full' },
    {
        path: 'auth',
        children: [
            { path: 'login', loadComponent: () => import('./auth/login.component').then(m => m.LoginComponent) },
            { path: 'register', loadComponent: () => import('./auth/register.component').then(m => m.RegisterComponent) }
        ]
    },
    {
        path: 'feed',
        loadComponent: () => import('./feed/feed').then(m => m.FeedComponent),
        canActivate: [authGuard]
    },
    {
        path: 'post/:id',
        loadComponent: () => import('./post-detail/post-detail').then(m => m.PostDetail),
        canActivate: [authGuard]
    },
    {
        path: 'compose',
        loadComponent: () => import('./post-composer/post-composer').then(m => m.PostComposer),
        canActivate: [authGuard],
        canDeactivate: [(component: any) => component.canDeactivate ? component.canDeactivate() : true]
    },
    {
        path: 'edit/:id',
        loadComponent: () => import('./post-composer/post-composer').then(m => m.PostComposer),
        canActivate: [authGuard],
        canDeactivate: [(component: any) => component.canDeactivate ? component.canDeactivate() : true]
    },
    {
        path: 'me',
        loadComponent: () => import('./profile/profile.component').then(m => m.ProfileComponent),
        canActivate: [authGuard]
    },
    {
        path: 'admin/moderation',
        loadComponent: () => import('./admin/moderation/admin-moderation.component').then(m => m.AdminModerationComponent),
        canActivate: [roleGuard],
        data: { role: 'admin' }
    },
    {
        path: 'admin/deleted',
        loadComponent: () => import('./admin/deleted-posts/deleted-posts.component').then(m => m.DeletedPostsComponent),
        canActivate: [roleGuard],
        data: { role: 'admin' }
    }
];
