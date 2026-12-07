import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TASKLIST_SORT_KEYS, TASKLIST_TEXT } from '@/constants/tasklists';
import { TABLE_DEFAULT_PAGE_SIZE } from '@/constants/table';

const getTaskListPage = vi.fn();
const deleteTaskList = vi.fn();
const showToast = vi.fn();
let role: any = { id: 1, name: 'Admin' };

vi.mock('@/api/services/tasklists.service', () => ({
    tasklistsService: {
        getTaskListPage: (...a: any[]) => getTaskListPage(...a),
        deleteTaskList: (...a: any[]) => deleteTaskList(...a),
    },
}));
vi.mock('@/api/services/projects.service', () => ({
    projectsService: { getProjects: () => Promise.resolve({ total: 2, items: [{ id: 3, project_name: 'PMS' }, { id: 4, project_name: 'SIMS' }] }) },
}));
vi.mock('@/api/services/milestones.service', () => ({
    milestonesService: { getMilestones: () => Promise.resolve([{ id: 9, milestone_name: 'Go live' }]) },
}));
vi.mock('@/auth/AuthProvider', () => ({ useAuth: () => ({ user: { role } }) }));
vi.mock('@/providers/ToastContext', () => ({ useToast: () => ({ showToast }) }));

import { TaskListsPage } from '../components/TaskListsPage';

const ROWS = [
    { id: 66, project_id: 3, project_name: 'PMS', milestone_id: 9, milestone_name: 'Go live', name: 'Lists work', task_count: 13, created_at: '2026-12-06T20:51:35Z', updated_at: null },
    { id: 70, project_id: 4, project_name: 'SIMS', milestone_id: null, milestone_name: null, name: 'Empty list', task_count: 0, created_at: '2026-12-01T10:00:00Z', updated_at: '2026-12-02T10:00:00Z' },
];
const page = (total = 42) => ({ items: ROWS, total, pagination: { page: 1, page_size: TABLE_DEFAULT_PAGE_SIZE, total_items: total, total_pages: 3 } });

let path = '';
function Where() { const l = useLocation(); path = l.pathname + l.search; return null; }

function renderAt(url = '/tasklists') {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={[url]}>
                <Routes>
                    <Route path="/tasklists" element={<TaskListsPage />} />
                    <Route path="*" element={<div>elsewhere</div>} />
                </Routes>
                <Where />
            </MemoryRouter>
        </QueryClientProvider>,
    );
}

const lastQuery = () => getTaskListPage.mock.calls[getTaskListPage.mock.calls.length - 1][0];

beforeEach(() => {
    getTaskListPage.mockReset().mockResolvedValue(page());
    deleteTaskList.mockReset().mockResolvedValue(undefined);
    showToast.mockReset();
    role = { id: 1, name: 'Admin' };
});

describe('Task Lists page (FD018)', () => {
    it('shows the rows the API returned, with project, milestone and task count, and the API total', async () => {
        renderAt();
        expect(await screen.findByText('Lists work')).toBeInTheDocument();
        const row = screen.getByText('Lists work').closest('tr')!;
        expect(within(row).getByText('PMS')).toBeInTheDocument();
        expect(within(row).getByText('Go live')).toBeInTheDocument();
        expect(within(row).getByText('13')).toBeInTheDocument();
        expect(screen.getByText(/Showing/).closest('p')!.textContent?.replace(/\s+/g, ' ')).toBe('Showing 1–20 of 42');
        expect(lastQuery()).toMatchObject({ page: 1, page_size: TABLE_DEFAULT_PAGE_SIZE, sort: undefined, project_id: undefined });
    });

    it('header click asks the API to sort with the allowlisted key', async () => {
        renderAt();
        await screen.findByText('Lists work');
        fireEvent.click(screen.getByRole('columnheader', { name: /Project/ }));
        await waitFor(() => expect(lastQuery().sort).toBe(`${TASKLIST_SORT_KEYS.PROJECT}:asc`));
        expect(path).toContain('sort=project%3Aasc');
    });

    it('project and milestone filters come from the URL and go to the API', async () => {
        renderAt('/tasklists?project_id=3&milestone_id=9&page=2');
        await screen.findByText('Lists work');
        expect(lastQuery()).toMatchObject({ project_id: 3, milestone_id: 9, page: 2 });
    });

    it('picking a project in the filter column filters on the API and goes back to page 1', async () => {
        renderAt('/tasklists?page=3');
        await screen.findByText('Lists work');
        fireEvent.click(screen.getByRole('button', { name: /Filters/ }));
        fireEvent.click(await screen.findByText('SIMS', { selector: 'label *, label, button *, button, span' }));
        await waitFor(() => expect(lastQuery()).toMatchObject({ project_id: 4, page: 1 }));
        expect(path).not.toContain('page=3');
    });

    it('search is sent to the API after typing stops', async () => {
        renderAt();
        await screen.findByText('Lists work');
        fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'lists' } });
        await waitFor(() => expect(lastQuery().search).toBe('lists'), { timeout: 2000 });
        expect(path).toContain('search=lists');
    });

    it('a list with tasks cannot be deleted; an empty one can, after confirming', async () => {
        renderAt();
        await screen.findByText('Lists work');
        expect(screen.getByRole('button', { name: 'Delete Lists work' })).toBeDisabled();
        fireEvent.click(screen.getByRole('button', { name: 'Delete Empty list' }));
        fireEvent.click(await screen.findByRole('button', { name: TASKLIST_TEXT.DELETE_TITLE }));
        await waitFor(() => expect(deleteTaskList).toHaveBeenCalledWith(70));
        await waitFor(() => expect(showToast).toHaveBeenCalledWith('success', TASKLIST_TEXT.DELETED));
    });

    it('shows the API reason when a delete is refused', async () => {
        deleteTaskList.mockRejectedValue({ response: { status: 409, data: { message: 'This task list still has 2 task(s).' } } });
        renderAt();
        await screen.findByText('Lists work');
        fireEvent.click(screen.getByRole('button', { name: 'Delete Empty list' }));
        fireEvent.click(await screen.findByRole('button', { name: TASKLIST_TEXT.DELETE_TITLE }));
        await waitFor(() => expect(showToast).toHaveBeenCalledWith('error', TASKLIST_TEXT.DELETE_FAILED, 'This task list still has 2 task(s).'));
    });

    it('without task-edit there is no New button and no delete', async () => {
        role = { id: 2, name: 'Viewer', permissions: { 'task-view': 'A' } };
        renderAt();
        await screen.findByText('Lists work');
        expect(screen.queryByRole('button', { name: new RegExp(TASKLIST_TEXT.NEW) })).toBeNull();
        expect(screen.queryByRole('button', { name: /^Delete / })).toBeNull();
    });

    it('clicking a row opens that project on its Tasks tab', async () => {
        renderAt();
        fireEvent.click(await screen.findByText('Empty list'));
        await waitFor(() => expect(path).toBe('/projects/4?tab=Tasks'));
    });
});
