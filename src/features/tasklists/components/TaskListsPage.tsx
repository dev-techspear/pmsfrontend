import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format, isValid, parseISO } from 'date-fns';
import { Plus, Search, Trash2 } from 'lucide-react';
import { EntityPageTemplate } from '@/components/layout/EntityPageTemplate';
import { Button } from '@/components/forms/Button';
import { DataTable, DataTableColumn } from '@/components/data-display/DataTable';
import { ConfirmationModal } from '@/components/core/ConfirmationModal';
import { useTableUrlState } from '@/hooks/useTableUrlState';
import { useDebounce } from '@/hooks/useDebounce';
import { useAuth } from '@/auth/AuthProvider';
import { checkPermission } from '@/utils/permissions';
import { useToast } from '@/providers/ToastContext';
import { tasklistsService, TaskListRow } from '@/api/services/tasklists.service';
import { projectsService } from '@/api/services/projects.service';
import { milestonesService } from '@/api/services/milestones.service';
import {
    TASKLIST_FILTER_KEYS,
    TASKLIST_FILTER_LABELS,
    TASKLIST_MILESTONE_OPTIONS_LIMIT,
    TASKLIST_PERMISSIONS,
    TASKLIST_PROJECT_OPTIONS_LIMIT,
    TASKLIST_ROUTES,
    TASKLIST_SEARCH_DEBOUNCE_MS,
    TASKLIST_SORT_KEYS,
    TASKLIST_TEXT,
} from '@/constants/tasklists';
import { TABLE_URL_KEYS } from '@/constants/table';

const formatDate = (value?: string | null) => {
    if (!value) return '—';
    const d = parseISO(value);
    return isValid(d) ? format(d, 'dd MMM yyyy') : '—';
};

const toId = (raw: string | null) => {
    const n = Number(raw);
    return Number.isInteger(n) && n > 0 ? n : undefined;
};

/** API error text for a failed call: the envelope's message plus any listed errors. */
const apiErrorText = (error: any) => {
    const body = error?.response?.data;
    const errors: string[] = Array.isArray(body?.errors) ? body.errors : [];
    return errors.length ? errors.join(' ') : body?.message ?? error?.message ?? '';
};

/**
 * Every task list the user can see, across projects (FD018). Filters in the left column, sorting in the
 * table header and paging are all done by the API; the whole view lives in the URL.
 */
export function TaskListsPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { showToast } = useToast();
    const { user } = useAuth();
    const canEdit = checkPermission(user?.role as any, TASKLIST_PERMISSIONS.EDIT);

    const [searchParams, setSearchParams] = useSearchParams();
    const { lazyParams, setLazyParams, apiParams } = useTableUrlState();
    const projectId = toId(searchParams.get(TASKLIST_FILTER_KEYS.PROJECT));
    const milestoneId = toId(searchParams.get(TASKLIST_FILTER_KEYS.MILESTONE));

    const [search, setSearch] = useState(searchParams.get(TASKLIST_FILTER_KEYS.SEARCH) ?? '');
    const debouncedSearch = useDebounce(search.trim(), TASKLIST_SEARCH_DEBOUNCE_MS);

    /** Change URL filters; any filter change goes back to page 1. */
    const setFilters = (changes: Record<string, string | undefined>) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
            next.delete(TABLE_URL_KEYS.PAGE);
            return next;
        });
    };

    useEffect(() => {
        if ((searchParams.get(TASKLIST_FILTER_KEYS.SEARCH) ?? '') !== debouncedSearch) {
            setFilters({ [TASKLIST_FILTER_KEYS.SEARCH]: debouncedSearch || undefined });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedSearch]);

    const queryParams = {
        page: apiParams.page,
        page_size: apiParams.page_size,
        sort: apiParams.sort,
        project_id: projectId,
        milestone_id: milestoneId,
        search: searchParams.get(TASKLIST_FILTER_KEYS.SEARCH) || undefined,
    };
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['tasklists', 'page', queryParams],
        queryFn: () => tasklistsService.getTaskListPage(queryParams),
        placeholderData: (previous) => previous,
    });

    const { data: projects } = useQuery({
        queryKey: ['projects', 'options', TASKLIST_PROJECT_OPTIONS_LIMIT],
        queryFn: () => projectsService.getProjects({ skip: 0, limit: TASKLIST_PROJECT_OPTIONS_LIMIT }),
    });
    const { data: milestones } = useQuery({
        queryKey: ['milestones', 'options', projectId],
        queryFn: () => milestonesService.getMilestones(projectId, 0, TASKLIST_MILESTONE_OPTIONS_LIMIT),
        enabled: !!projectId,
    });

    const filterGroups = useMemo(() => {
        const groups: { id: string; label: string; options: { label: string; value: string }[] }[] = [{
            id: TASKLIST_FILTER_KEYS.PROJECT,
            label: TASKLIST_FILTER_LABELS.PROJECT,
            options: (projects?.items ?? []).map((p: any) => ({ label: p.project_name, value: String(p.id) })),
        }];
        if (projectId) {
            groups.push({
                id: TASKLIST_FILTER_KEYS.MILESTONE,
                label: TASKLIST_FILTER_LABELS.MILESTONE,
                options: (milestones ?? []).map((m: any) => ({ label: m.milestone_name, value: String(m.id) })),
            });
        }
        return groups;
    }, [projects, milestones, projectId]);

    const selectedFilters: Record<string, string[]> = {
        [TASKLIST_FILTER_KEYS.PROJECT]: projectId ? [String(projectId)] : [],
        [TASKLIST_FILTER_KEYS.MILESTONE]: milestoneId ? [String(milestoneId)] : [],
    };
    const activeFilterCount = (projectId ? 1 : 0) + (milestoneId ? 1 : 0);

    // The API filters on one project and one milestone, so each group behaves as a single choice.
    const handleFilterChange = (groupId: string, value: string) => {
        const current = groupId === TASKLIST_FILTER_KEYS.PROJECT ? projectId : milestoneId;
        const nextValue = String(current) === value ? undefined : value;
        setFilters(groupId === TASKLIST_FILTER_KEYS.PROJECT
            ? { [TASKLIST_FILTER_KEYS.PROJECT]: nextValue, [TASKLIST_FILTER_KEYS.MILESTONE]: undefined }
            : { [TASKLIST_FILTER_KEYS.MILESTONE]: nextValue });
    };
    const clearFilters = () => setFilters({ [TASKLIST_FILTER_KEYS.PROJECT]: undefined, [TASKLIST_FILTER_KEYS.MILESTONE]: undefined });

    const [deleting, setDeleting] = useState<TaskListRow | null>(null);
    const deleteList = useMutation({
        mutationFn: (id: number) => tasklistsService.deleteTaskList(id),
        onSuccess: () => {
            showToast('success', TASKLIST_TEXT.DELETED);
            queryClient.invalidateQueries({ queryKey: ['tasklists'] });
            setDeleting(null);
        },
        onError: (e) => showToast('error', TASKLIST_TEXT.DELETE_FAILED, apiErrorText(e)),
    });

    const columns: DataTableColumn<TaskListRow>[] = [
        {
            key: 'name', header: 'Task List', sortable: true, sortKey: TASKLIST_SORT_KEYS.NAME,
            render: (_, row) => <span className="font-semibold text-slate-800 dark:text-slate-100">{row.name}</span>,
        },
        { key: 'project_name', header: 'Project', sortable: true, sortKey: TASKLIST_SORT_KEYS.PROJECT },
        {
            key: 'milestone_name', header: 'Milestone', sortable: true, sortKey: TASKLIST_SORT_KEYS.MILESTONE,
            render: (v) => v || '—',
        },
        { key: 'task_count', header: 'Tasks', sortable: true, sortKey: TASKLIST_SORT_KEYS.TASK_COUNT, width: '90px' },
        { key: 'updated_at', header: 'Updated', sortable: true, sortKey: TASKLIST_SORT_KEYS.UPDATED_AT, render: (v) => formatDate(v) },
        { key: 'created_at', header: 'Created', sortable: true, sortKey: TASKLIST_SORT_KEYS.CREATED_AT, render: (v) => formatDate(v) },
    ];
    if (canEdit) {
        columns.push({
            key: 'actions', header: '', width: '60px',
            render: (_, row) => {
                const blocked = row.task_count > 0;
                return (
                    <button
                        type="button"
                        aria-label={`Delete ${row.name}`}
                        title={blocked ? TASKLIST_TEXT.DELETE_BLOCKED : TASKLIST_TEXT.DELETE_TITLE}
                        disabled={blocked}
                        onClick={(e) => { e.stopPropagation(); setDeleting(row); }}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-400"
                    >
                        <Trash2 size={15} />
                    </button>
                );
            },
        });
    }

    const createUrl = projectId ? `${TASKLIST_ROUTES.CREATE}?project_id=${projectId}` : TASKLIST_ROUTES.CREATE;

    return (
        <EntityPageTemplate
            title={TASKLIST_TEXT.TITLE}
            filterGroups={filterGroups}
            selectedFilters={selectedFilters}
            onFilterChange={handleFilterChange}
            onClearFilters={clearFilters}
            hasActiveFilters={activeFilterCount > 0}
            activeFilterCount={activeFilterCount}
            utilityBarExtra={
                <label className="flex items-center gap-2 w-full sm:w-80">
                    <Search size={14} className="text-slate-400" aria-hidden="true" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={TASKLIST_TEXT.SEARCH_PLACEHOLDER}
                        aria-label={TASKLIST_TEXT.SEARCH_PLACEHOLDER}
                        className="w-full bg-transparent text-[13px] outline-none"
                    />
                </label>
            }
            headerActions={canEdit ? (
                <Button variant="primary" onClick={() => navigate(createUrl)} className="!h-9 !px-4">
                    <Plus size={15} /> {TASKLIST_TEXT.NEW}
                </Button>
            ) : undefined}
        >
            {isError ? (
                <p role="alert" className="p-6 text-sm text-red-600">{TASKLIST_TEXT.LOAD_FAILED}: {apiErrorText(error)}</p>
            ) : (
                <DataTable<TaskListRow>
                    columns={columns}
                    data={data?.items ?? []}
                    dataKey="id"
                    loading={isLoading && !data}
                    lazy
                    totalRecords={data?.pagination.total_items ?? 0}
                    lazyParams={lazyParams}
                    onLazyLoad={setLazyParams}
                    onRowClick={(row) => navigate(`/projects/${row.project_id}?tab=Tasks`)}
                />
            )}
            <ConfirmationModal
                visible={!!deleting}
                onHide={() => setDeleting(null)}
                onConfirm={() => deleting && deleteList.mutate(deleting.id)}
                title={TASKLIST_TEXT.DELETE_TITLE}
                message={TASKLIST_TEXT.DELETE_CONFIRM}
                confirmLabel={TASKLIST_TEXT.DELETE_TITLE}
                variant="danger"
                loading={deleteList.isPending}
            />
        </EntityPageTemplate>
    );
}
