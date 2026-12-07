import { api } from '@/api/client';

export interface TaskList {
    id: number;
    project_id: number;
    milestone_id?: number;
    name: string;
    description?: string;
    project?: any;
}

/** One row of the task-list page (BD050): names resolved and tasks counted by the API. */
export interface TaskListRow {
    id: number;
    project_id: number;
    project_name: string;
    milestone_id?: number | null;
    milestone_name?: string | null;
    name: string;
    description?: string | null;
    task_count: number;
    created_at: string;
    updated_at?: string | null;
}

export interface Pagination {
    page: number;
    page_size: number;
    total_items: number;
    total_pages: number;
}

export interface TaskListPage {
    items: TaskListRow[];
    total: number;
    pagination: Pagination;
}

export interface TaskListPageParams {
    page: number;
    page_size: number;
    sort?: string;
    project_id?: number;
    milestone_id?: number;
    search?: string;
}

export const tasklistsService = {
    /** Paged, API-sorted, filtered list for the Task Lists page. */
    getTaskListPage: async (params: TaskListPageParams): Promise<TaskListPage> => {
        const { data } = await api.get('/tasklists', { params });
        return data;
    },

    getTaskLists: async (projectId?: number, skip = 0, limit = 100): Promise<TaskList[]> => {
        const params = new URLSearchParams({ skip: String(skip), limit: String(limit) });
        if (projectId) params.append('project_id', String(projectId));
        const { data } = await api.get(`/tasklists/?${params}`);
        return data;
    },

    getTaskList: async (id: number): Promise<TaskList> => {
        const { data } = await api.get(`/tasklists/${id}`);
        return data;
    },

    createTaskList: async (payload: Partial<TaskList>): Promise<TaskList> => {
        const { data } = await api.post('/tasklists/', payload);
        return data;
    },

    updateTaskList: async (id: number, payload: Partial<TaskList>): Promise<TaskList> => {
        const { data } = await api.put(`/tasklists/${id}`, payload);
        return data;
    },

    deleteTaskList: async (id: number): Promise<void> => {
        await api.delete(`/tasklists/${id}`);
    },
};
