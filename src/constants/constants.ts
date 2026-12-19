export const THEME_COLORS = {
    // Techspear Brand Guidelines Core Tokens
    BRAND_BLUE: '#04436E',
    BRAND_BLUE_DEEP: '#032D5E',
    BRAND_GREEN: '#2F833A',
    BRAND_GREEN_DEEP: '#1F6B2E',
    BRAND_LIME: '#84B424',
    BRAND_LIME_DEEP: '#6D9A1F',
    BRAND_TEAL: '#068799',
    BRAND_TEAL_DEEP: '#04707F',

    INK: '#0B1F33',
    SLATE: '#5B6B7C',
    BORDER: '#E3E9E6',
    MIST: '#F5F8F6',
    BLUE_TINT: '#E6EFF6',
    GREEN_TINT: '#E8F3EA',

    // Status colors
    SUCCESS: '#2F833A',
    INFO: '#04436E',
    WARNING: '#B45309',
    DANGER: '#C62828',

    // Backward-compatible aliases
    TEAL: '#04436E',
    EMERALD: '#2F833A',
    RED: '#C62828',
    ORANGE: '#B45309',
    AMBER: '#B45309',
};

// Section 5 Brand Guidelines: Charts in this order: Blue, Green, Teal, Lime, Slate, then tints
export const BRAND_CHART_COLORS = [
    '#04436E', // Blue
    '#2F833A', // Green
    '#068799', // Teal
    '#84B424', // Lime
    '#5B6B7C', // Slate
    '#E6EFF6', // Blue tint
    '#E8F3EA', // Green tint
];

export const PRIORITY_COLORS: Record<string, string> = {
    critical: '#C62828',
    high: '#B45309',
    medium: '#04436E',
    low: '#2F833A',
    none: '#5B6B7C',
};

export const SEVERITY_COLORS: Record<string, string> = {
    critical: '#C62828',
    high: '#B45309',
    medium: '#04436E',
    low: '#2F833A',
    normal: '#5B6B7C',
    blocker: '#C62828',
    'show stopper': '#8B0000',
};

export const ISSUE_CLASSIFICATIONS = [
    'None', 'Security', 'Crash/Hang', 'Data Loss', 'Performance',
    'UI/UX Usability', 'Other Bugs', 'Feature (New)', 'Enhancement',
];

export const BUG_TYPE_OPTIONS = [
    { label: 'Internal', value: 'Internal' },
    { label: 'External', value: 'External' },
];

export const REPRO_OPTIONS = [
    { label: 'Yes', value: true },
    { label: 'No', value: false },
];

export const BILLING_OPTIONS = [
    { label: 'Billable', value: 'Billable' },
    { label: 'Non-Billable', value: 'Non-Billable' },
    { label: 'Internal', value: 'Internal' },
];

export const CACHE_INVALIDATION_RESOURCES = ['tasks', 'issues', 'timelogs', 'milestones'];
export const MUTATION_METHODS = ['post', 'put', 'delete', 'patch'];

export const AUTH_TOKEN_KEY = 'pms_token';
export const AUTH_REFRESH_TOKEN_KEY = 'pms_refresh_token';

export const API_V1_PREFIX = /^\/api\/v1\//;

export const QUERY_KEYS = {
    REPORTS: 'reports',
    PROJECTS: 'projects',
    MASTERS: 'masters',
    TIMELOGS: 'timelogs',
    MILESTONES: 'milestones',
    TASKS: 'tasks',
    ISSUES: 'issues',
} as const;

export const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500,
} as const;

export const AUTH_ENDPOINTS = {
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
} as const;

export const ROUTES = {
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password',
    RESET_PASSWORD: '/reset-password',
    DASHBOARD: '/',
} as const;

export const STORAGE_KEYS = {
    TOKEN: AUTH_TOKEN_KEY,
    REFRESH_TOKEN: AUTH_REFRESH_TOKEN_KEY,
    THEME: 'app-theme',
    USER: 'user',
    USER_DATA: 'user_data',
} as const;

export const EVENTS = {
    TOAST: 'pms:toast',
} as const;

export const PASSWORD_POLICY = {
    MIN_LENGTH: 10,
    MAX_LENGTH: 128,
} as const;

// View-permission levels shown in the role configuration dropdowns. `value` is what is stored
// on the role ('' = no access, saved as false); `label` is what the admin sees.
export const VIEW_LEVEL_OPTIONS = [
    { label: 'No Access', value: '' },
    { label: 'Owned', value: 'O' },
    { label: 'Associated', value: 'A' },
    { label: 'All', value: 'All' },
] as const;

export const VIEW_LEVEL_BADGE_LABELS: Record<string, string> = {
    O: 'Owned',
    A: 'Associated',
    All: 'All',
};

// User status names (ids differ per database, so screens look them up by name).
export const USER_STATUS = {
    ACTIVE: 'Active',
    INACTIVE: 'Inactive',
    PENDING: 'Pending',
} as const;

// Project chat (mirrors the limits enforced by the API in AppConstants.cs).
export const CHAT = {
    HUB_PATH: '/hubs/chat',
    MAX_LENGTH: 4000,
    PAGE_SIZE: 50,
    UNREAD_POLL_MS: 30_000,
    MARK_READ_DEBOUNCE_MS: 800,
    MAX_FILES: 5,
    MAX_FILE_BYTES: 10 * 1024 * 1024,
    ALLOWED_EXTENSIONS: ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.pdf', '.txt', '.csv', '.md',
        '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.zip'],
    INLINE_IMAGE_EXTENSIONS: ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
    VIEW_PERMISSION: 'chat-view',
    POST_PERMISSION: 'chat-post',
} as const;

// PMS Assistant (AI chatbot) — mirrors frozen API contract & AppConstants.cs limits.
const ASSISTANT_LIMITS = {
    TASK_NAME_MAX_LENGTH: 250,
    BUG_NAME_MIN_LENGTH: 3,
} as const;

export const ASSISTANT = {
    USE_MOCK: false,
    MOCK_DELAY_MS: 300,
    LIMITS: ASSISTANT_LIMITS,
    API_BASE: '/assistant',
    ENDPOINTS: {
        CHAT: '/assistant/chat',
        SESSION: '/assistant/session',
    },
    REQUEST_TIMEOUT_MS: 60_000,
    TIMEOUT_MESSAGE: 'The assistant took too long to respond. Please try again.',
    QUERY_KEY: 'assistant-session',
    PERMISSION: 'assistant-use',
    MAX_MESSAGE_LENGTH: 2000,
    HISTORY_LIMIT: 50,
    CARD_ITEM_LIMIT: 5,
    PANEL_WIDTH_CLASS: 'sm:w-104',
    PANEL_MAX_HEIGHT_CLASS: 'sm:h-[38rem] sm:max-h-[calc(100vh-5rem)]',
    RESPONSE_TYPES: {
        CHAT: 'chat',
        FORM: 'form',
        CONFIRMATION: 'confirmation',
    },
    ACTIONS: {
        SUBMIT_FORM: 'submit_form',
        CONFIRM: 'confirm',
        CANCEL: 'cancel',
    },
    CARD_KINDS: {
        PROJECTS: 'projects',
        TASKS: 'tasks',
        TASK_LISTS: 'task_lists',
        ISSUES: 'issues',
        MILESTONES: 'milestones',
        TIME_LOGS: 'time_logs',
    },
    FORM_TYPES: {
        CREATE_TASK: 'create_task',
        CREATE_TASKLIST: 'create_tasklist',
        CREATE_PROJECT: 'create_project',
        CREATE_ISSUE: 'create_issue',
        CREATE_MILESTONE: 'create_milestone',
    },
    FORM_TYPE_LABELS: {
        create_task: 'Create Task',
        create_tasklist: 'Create Task List',
        create_project: 'Create Project',
        create_issue: 'Create Issue',
        create_milestone: 'Create Milestone',
    } as Record<string, string>,
    CARD_KIND_LABELS: {
        projects: 'Projects',
        tasks: 'Tasks',
        task_lists: 'Task Lists',
        issues: 'Issues',
        milestones: 'Milestones',
        time_logs: 'Time Logs',
    } as Record<string, string>,
    ITEM_ROUTES: {
        PROJECTS: '/projects',
        TASKS: '/tasks',
        ISSUES: '/issues',
        MILESTONES: '/milestones',
        TIME_LOGS: '/time-log',
    },
    CONFIRMATION_CHECK_INTERVAL_MS: 1000,
    EXAMPLE_PROMPTS: [
        'Show my open tasks',
        'Create a task',
        'Create a task list',
        'List active projects',
    ],
    FORM_VALIDATION: {
        TASK_NAME_REQUIRED: 'Task name is required.',
        TASK_NAME_MAX: `Task name cannot exceed ${ASSISTANT_LIMITS.TASK_NAME_MAX_LENGTH} characters.`,
        TASKLIST_NAME_REQUIRED: 'Task list name is required.',
        PROJECT_REQUIRED: 'Project is required.',
        DUE_BEFORE_START: 'Due date cannot be earlier than start date.',
        END_BEFORE_START: 'End date cannot be earlier than start date.',
        BUG_NAME_REQUIRED: 'Issue title is required.',
        BUG_NAME_MIN: `Minimum ${ASSISTANT_LIMITS.BUG_NAME_MIN_LENGTH} characters required.`,
        MILESTONE_NAME_REQUIRED: 'Milestone name is required.',
        ACCOUNT_NAME_REQUIRED: 'Account name is required.',
        PROJECT_NAME_REQUIRED: 'Project name is required.',
        CUSTOMER_NAME_REQUIRED: 'Customer name is required.',
        PROJECT_SYNC_REQUIRED: 'External sync ID is required.',
        BILLING_MODEL_REQUIRED: 'Billing model is required.',
        PROJECT_TYPE_REQUIRED: 'Project type is required.',
        ESTIMATED_HOURS_INVALID: 'Estimated hours must be 0 or greater.',
    },
    FORM_FIELD_LABELS: {
        TASK_NAME: 'Task Name',
        TASK_LIST_NAME: 'Task List Name',
        PROJECT: 'Project',
        TASK_LIST: 'Task List',
        MILESTONE: 'Milestone',
        STATUS: 'Status',
        PRIORITY: 'Priority',
        SEVERITY: 'Severity',
        ASSIGNEE: 'Assignee',
        START_DATE: 'Start Date',
        DUE_DATE: 'Due Date',
        END_DATE: 'End Date',
        EXPECTED_START_DATE: 'Expected Start Date',
        EXPECTED_END_DATE: 'Expected End Date',
        ESTIMATED_HOURS: 'Estimated Hours',
        DESCRIPTION: 'Description',
        PROJECT_NAME: 'Project Name',
        ACCOUNT_NAME: 'Account Name',
        CUSTOMER_NAME: 'Customer Name',
        PROJECT_ID_SYNC: 'External Sync ID',
        BILLING_MODEL: 'Billing Model',
        PROJECT_TYPE: 'Project Type',
        BUG_NAME: 'Defect / Issue Name',
        MILESTONE_NAME: 'Milestone Name',
    },
    LABELS: {
        LAUNCHER_OPEN: 'Open PMS Assistant',
        LAUNCHER_CLOSE: 'Close PMS Assistant',
        TITLE: 'PMS Assistant',
        SUBTITLE: 'Ask about projects, tasks, or create records',
        INPUT_LABEL: 'Message PMS Assistant',
        INPUT_PLACEHOLDER: 'Ask a question or request to create an item...',
        SEND: 'Send',
        CLOSE: 'Close',
        CLEAR_CHAT: 'Clear chat',
        CLEAR_CONFIRM_PROMPT: 'Clear conversation history?',
        CLEAR_CONFIRM_YES: 'Clear',
        CLEAR_CONFIRM_CANCEL: 'Cancel',
        LOADING: 'Assistant is thinking...',
        EMPTY_HEADING: 'How can I help with your projects?',
        EMPTY_SUBTITLE: 'Try one of the prompts below or type your own request.',
        REQUIRED_NOTE: '* required',
        UNSUPPORTED_FORM: "I can't show this form.",
        FORM_PENDING_NOTICE: 'Interactive creation forms will appear here once enabled.',
        NO_ITEMS: 'No matching items found.',
        MORE_AVAILABLE: 'More available. Refine your query to see narrower results.',
        CONFIRMATION_TITLE: 'Please confirm this action',
        EXPIRES_AT_PREFIX: 'Expires at',
        EXPIRED_AT_PREFIX: 'Expired at',
        CONFIRM_BUTTON: 'Confirm',
        CANCEL_BUTTON: 'Cancel',
        CONFIRMED_STATUS: 'Confirmed',
        CANCELLED_STATUS: 'Cancelled',
        EXPIRED_STATUS: 'This confirmation has expired. Please submit the request again.',
        SUBMIT_BUTTON: 'Submit',
        UNTITLED_ITEM: 'Untitled item',
    },
} as const;

/**
 * Project dashboard charts. Light and dark steps of the same hues (validated palette: blue series,
 * hairline grid, recessive axes). Status red is reserved for "overdue" and always appears with an icon and a label.
 */
export const PROJECT_CHART_COLORS = {
    light: { bar: '#257de0', track: '#e7e7e7', grid: '#e7e7e7', axis: '#c2c2c2', text: '#191919', muted: '#666666', critical: '#dc3c3d' },
    dark:  { bar: '#338ced', track: '#303030', grid: '#303030', axis: '#474747', text: '#efefef', muted: '#9c9c9c', critical: '#dc3c3d' },
} as const;

export const MCP = {
    PERMISSION: 'mcp-use',
    /** The MCP server is mounted at the API root, not under /api/v1. */
    ENDPOINT_PATH: '/mcp',
    SCOPES: { READ: 'read', WRITE: 'write' },
    /** Read-only unless the user deliberately picks write. */
    DEFAULT_SCOPE_KEY: 'read',
    SCOPE_OPTIONS: [
        { key: 'read', label: 'Read only', scopes: ['read'] },
        { key: 'write', label: 'Read and write', scopes: ['read', 'write'] },
    ],
    LIFETIME_OPTIONS: [
        { days: 30, label: '30 days' },
        { days: 90, label: '90 days' },
        { days: 180, label: '180 days' },
        { days: 365, label: '365 days' },
    ],
    DEFAULT_LIFETIME_DAYS: 90,
    NON_ADMIN_WRITE_MAX_LIFETIME_DAYS: 30,
    NON_ADMIN_WRITE_LIFETIME_HINT: 'Read and write tokens for non-admin roles are limited to 30 days.',
    NAME_REQUIRED_MESSAGE: 'A name is required.',
    TOKEN_FORM_FIELDS: [
        { name: 'name', htmlFor: 'mcp-token-name', label: 'Name', required: true },
        { name: 'scope', htmlFor: 'mcp-token-scope', label: 'Access', required: false },
        { name: 'expiresInDays', htmlFor: 'mcp-token-expiry', label: 'Expires in', required: false },
    ],
    TOOL_LABELS: {
        ping: 'Check connection',
        whoami: 'View current user',
        lookups: 'View status and priority options',
        projects: 'View projects',
        project_get: 'View project details',
        project_summary: 'View project summary',
        tasks: 'View tasks',
        task_get: 'View task details',
        task_lists: 'View task lists',
        my_work: 'View my assigned work',
        milestones: 'View milestones',
        issues: 'View issues',
        time_logs: 'View time logs',
        users: 'View team members',
        create_task: 'Create tasks',
        bulk_create_tasks: 'Create tasks in bulk',
        update_task: 'Update tasks',
        change_status: 'Change task status',
        assign: 'Assign tasks',
        set_dates: 'Set task dates',
        set_priority: 'Set task priority',
        add_comment: 'Add comments',
        place_task: 'Move tasks between lists',
        change_project_status: 'Change project status',
        create_milestone: 'Create milestones',
        update_milestone: 'Update milestones',
        create_task_list: 'Create task lists',
        update_task_list: 'Update task lists',
    },
} as const;

export function formatMcpToolLabel(tool: string): string {
    const mapped = (MCP.TOOL_LABELS as Record<string, string>)[tool];
    if (mapped) return mapped;
    const words = tool.replace(/_/g, ' ').trim();
    return words ? words.charAt(0).toUpperCase() + words.slice(1) : tool;
}
