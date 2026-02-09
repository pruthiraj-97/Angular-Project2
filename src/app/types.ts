export interface User {
    id: number;
    name: string;
    email: string;
    role: 'user' | 'admin';
    team?: string; // Optional if not in register form, but good to have
}

export interface AuthResponse {
    accessToken: string;
    user: User;
}

export interface Post {
    id: number;
    title?: string;
    body: string;
    authorId: number;
    authorName: string;
    team: string; // Snapshot of author's team
    tags: string[];
    mood: string;
    timestamp: number;
    // Client-side only properties for UI state
    isLiked?: boolean;
    isBookmarked?: boolean;
    likesCount?: number;
    deleted?: boolean;
}

export interface Comment {
    id: number;
    postId: number;
    authorId: number;
    authorName: string;
    body: string;
    timestamp: number;
}

export interface Like {
    id: number;
    userId: number;
    postId: number;
}

export interface Bookmark {
    id: number;
    userId: number;
    postId: number;
}

export interface Flag {
    id: number;
    userId: number;
    postId: number;
    reason: string;
    status: 'open' | 'closed';
    timestamp: number;
}

export type SortOption = 'newest' | 'oldest';

export interface FilterState {
    team?: string;
    mood?: string;
    tags: string[];
    savedOnly: boolean;
    likedOnly: boolean; // Added in assignment 2
    search: string;
    authorId?: number;
}

export interface Draft {
    title?: string;
    body: string;
    tags: string[];
    mood: string;
}
