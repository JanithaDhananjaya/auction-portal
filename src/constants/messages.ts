export const ERROR_MESSAGES = {
    MISSING_FIELDS: 'Missing fields',
    USERNAME_TAKEN: 'Username already taken',
    INTERNAL_SERVER_ERROR: 'Internal Server Error',
    INVALID_CREDENTIALS: 'Invalid username or password',
    REGISTRATION_FAILED: 'Registration failed',
    GENERIC_ERROR: 'An error occurred',
} as const;

export const SUCCESS_MESSAGES = {
    REGISTRATION_SUCCESSFUL: 'Registration successful',
    REQUEST_SUBMITTED: 'Request Submitted',
} as const;

export const UI_LABELS = {
    APP_TITLE: 'Auction Portal',
    APP_DESCRIPTION: 'Manage your cricket team auctions efficiently',
    SIGN_IN_TITLE: 'Sign in to manage your team',
    SIGN_IN_BUTTON: 'Sign In',
    SIGNING_IN: 'Signing in...',
    REGISTER_LINK: 'Register here',
    NO_ACCOUNT_TEXT: "Don't have an account?",

    REGISTER_TITLE: 'Join Auction',
    REGISTER_SUBTITLE: 'Create an account to become a Manager',
    REGISTER_BUTTON: 'Register',
    SUBMITTING: 'Submitting...',
    BACK_TO_LOGIN: 'Back to Login',
    BACK: 'Back',

    USERNAME: 'Username',
    PASSWORD: 'Password',
    USERNAME_PLACEHOLDER: 'Enter your username',
    PASSWORD_PLACEHOLDER: 'Enter your password',
    CHOOSE_USERNAME_PLACEHOLDER: 'Choose a username',
    CHOOSE_PASSWORD_PLACEHOLDER: 'Choose a password',

    PENDING_APPROVAL_MESSAGE: 'Your account has been created and is pending approval by the administrator. Please check back later or contact the admin.',
    LOADING_DASHBOARD: 'Loading Dashboard...',
    LOADING: 'Loading...',
    STATUS: 'Status',
    ACTIONS: 'Actions',
    NO_USERS_FOUND: 'No users found.',
    UNKNOWN: 'UNKNOWN',
    PENDING_APPROVALS_TITLE: 'Pending Approvals',
    APPROVE_ACTION: 'Approve',
    REJECT_ACTION: 'Reject',
    DASHBOARD_OVERVIEW: 'Dashboard Overview',
    TOTAL_TEAMS: 'Total Teams',
    REGISTERED_PLAYERS: 'Registered Players',
    TOTAL_PURSE: 'Total Purse',
} as const;
