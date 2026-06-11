export const APP_ROUTES = {
    DASHBOARD: '/dashboard',
    LOGIN: '/login',
    REGISTER: '/register',
    HOME: '/',
    ADMIN: '/admin',
    AUCTION: '/auction',
} as const;

export const API_ROUTES = {
    REGISTER: '/api/register',
    AUTH_SIGNIN: 'credentials', // Used in signIn('credentials')
    USERS: '/api/users',
    ADMIN_APPROVE_USER: '/api/admin/approve-user',
} as const;
