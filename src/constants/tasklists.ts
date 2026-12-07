/** Task-list page (FD018). Sort keys must match the API allowlist `ListSort.TaskLists` (BD050). */

export const TASKLIST_ROUTES = {
    LIST: '/tasklists',
    CREATE: '/tasklists/create',
} as const;

export const TASKLIST_PERMISSIONS = {
    VIEW: 'task-view',
    EDIT: 'task-edit',
} as const;

export const TASKLIST_SORT_KEYS = {
    NAME: 'name',
    PROJECT: 'project',
    MILESTONE: 'milestone',
    TASK_COUNT: 'task_count',
    CREATED_AT: 'created_at',
    UPDATED_AT: 'updated_at',
} as const;

/** Filter state kept in the URL next to the table state. */
export const TASKLIST_FILTER_KEYS = {
    PROJECT: 'project_id',
    MILESTONE: 'milestone_id',
    SEARCH: 'search',
} as const;

export const TASKLIST_FILTER_LABELS = {
    PROJECT: 'Project',
    MILESTONE: 'Milestone',
} as const;

export const TASKLIST_SEARCH_DEBOUNCE_MS = 400;
/** Projects offered in the filter column (the projects API caps a page at 100). */
export const TASKLIST_PROJECT_OPTIONS_LIMIT = 100;
export const TASKLIST_MILESTONE_OPTIONS_LIMIT = 100;

export const TASKLIST_TEXT = {
    TITLE: 'Task Lists',
    NEW: 'New Task List',
    SEARCH_PLACEHOLDER: 'Search task lists or projects…',
    DELETE_TITLE: 'Delete Task List',
    DELETE_CONFIRM: 'Delete this task list? It has no tasks.',
    DELETE_BLOCKED: 'Move or delete its tasks first',
    DELETED: 'Task list deleted',
    DELETE_FAILED: 'Could not delete the task list',
    LOAD_FAILED: 'Could not load task lists',
} as const;
