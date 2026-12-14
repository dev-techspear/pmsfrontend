import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { ASSISTANT, MCP } from '@/constants/constants';
import { availablePermissions } from '../../types/permissions';

const getRoles = vi.fn();
const updateBulkRolePermissions = vi.fn();
const showToast = vi.fn();
const refreshProfile = vi.fn().mockResolvedValue(undefined);

vi.mock('@/features/roles/api/roles.api', () => ({
  rolesService: {
    getRoles: () => getRoles(),
    updateBulkRolePermissions: (updates: Record<number, any>) => updateBulkRolePermissions(updates),
  },
}));

vi.mock('@/providers/ToastContext', () => ({
  useToast: () => ({ showToast }),
}));

vi.mock('@/auth/AuthProvider', () => ({
  useAuth: () => ({ refreshProfile }),
}));

vi.mock('@/layouts/PageWrapper/PageLayout', () => ({
  PageLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('primereact/dropdown', () => ({
  Dropdown: ({ value, onChange }: any) => (
    <select value={value ?? ''} onChange={(e) => onChange?.({ value: e.target.value })}>
      <option value="" />
      <option value="O" />
      <option value="A" />
      <option value="All" />
    </select>
  ),
}));

vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  motion: {
    tr: ({ children, initial: _i, animate: _a, exit: _e, ...rest }: any) => <tr {...rest}>{children}</tr>,
  },
}));

import { PermissionsMatrixView } from '../views/PermissionsMatrixView';
import { RolePermissionGrid } from '../ui/RolePermissionGrid';

const EXPECTED_PERMISSION_IDS = [
  'proj-view',
  'proj-create',
  'proj-edit',
  'proj-delete',
  'task-view',
  'task-create',
  'task-edit',
  'task-delete',
  'task-assign',
  'issue-view',
  'issue-create',
  'issue-edit',
  'issue-delete',
  'milestone-view',
  'milestone-create',
  'milestone-edit',
  'milestone-delete',
  'time-view',
  'time-create',
  'time-edit',
  'time-delete',
  'timesheet-approve',
  'user-view',
  'user-create',
  'user-edit',
  'user-delete',
  'team-view',
  'team-create',
  'team-edit',
  'team-delete',
  'chat-view',
  'chat-post',
  'report-view',
  'report-export',
  'settings-view',
  'settings-edit',
  'role-manage',
  'automation-manage',
  'audit-view',
  ASSISTANT.PERMISSION,
  MCP.PERMISSION,
] as const;

function renderMatrix() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <PermissionsMatrixView />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Roles permission matrix & guard (FD011)', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
    getRoles.mockReset();
    updateBulkRolePermissions.mockReset();
    showToast.mockReset();
    updateBulkRolePermissions.mockResolvedValue(undefined);
  });

  it('enumerates the exact set of permission ids so renames or removals fail', () => {
    const ids = availablePermissions.map((p) => p.id);
    expect(ids).toEqual([...EXPECTED_PERMISSION_IDS]);
    const mcpEntry = availablePermissions.find((p) => p.id === MCP.PERMISSION);
    expect(mcpEntry).toEqual({
      id: MCP.PERMISSION,
      category: MCP.CATEGORY,
      name: MCP.PERMISSION_LABEL,
      description: MCP.PERMISSION_DESCRIPTION,
    });
    const categories = Array.from(new Set(availablePermissions.map((p) => p.category)));
    expect(categories).toContain(ASSISTANT.CATEGORY);
    expect(categories).toContain(MCP.CATEGORY);
  });

  it('renders MCP group off except for Admin, saves mcp-use: true, and persists across reload', async () => {
    let serverRoles: Array<{ id: number; name: string; users_count: number; permissions: Record<string, unknown> }> = [
      { id: 1, name: 'Admin', users_count: 1, permissions: { 'proj-view': 'All', [MCP.PERMISSION]: true } },
      { id: 2, name: 'Team Lead', users_count: 2, permissions: { 'proj-view': 'A' } },
      { id: 3, name: 'Employee', users_count: 5, permissions: { 'proj-view': 'O' } },
    ];
    getRoles.mockImplementation(async () => serverRoles);
    updateBulkRolePermissions.mockImplementation(async (updates: Record<number, Record<string, unknown>>) => {
      serverRoles = serverRoles.map((r) => (updates[r.id] ? { ...r, permissions: updates[r.id] } : r));
    });

    const firstMount = renderMatrix();

    expect(await screen.findByText(ASSISTANT.CATEGORY)).toBeInTheDocument();
    const mcpGroupButton = screen.getByRole('button', { name: MCP.CATEGORY });
    fireEvent.click(mcpGroupButton);

    const adminSwitch = await screen.findByRole('button', { name: `${MCP.PERMISSION_LABEL} for Admin` });
    const tlSwitch = screen.getByRole('button', { name: `${MCP.PERMISSION_LABEL} for Team Lead` });
    const empSwitch = screen.getByRole('button', { name: `${MCP.PERMISSION_LABEL} for Employee` });

    expect(adminSwitch).toHaveAttribute('aria-pressed', 'true');
    expect(adminSwitch).toBeDisabled();
    expect(tlSwitch).toHaveAttribute('aria-pressed', 'false');
    expect(empSwitch).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(tlSwitch);
    expect(tlSwitch).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => expect(updateBulkRolePermissions).toHaveBeenCalledTimes(1));
    expect(updateBulkRolePermissions.mock.calls[0][0][2]).toEqual(
      expect.objectContaining({ [MCP.PERMISSION]: true }),
    );

    // Reload matrix with persisted roles and verify mcp-use stays enabled.
    firstMount.unmount();
    renderMatrix();

    fireEvent.click(await screen.findByRole('button', { name: MCP.CATEGORY }));
    expect(await screen.findByRole('button', { name: `${MCP.PERMISSION_LABEL} for Team Lead` })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: `${MCP.PERMISSION_LABEL} for Employee` })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  }, 15_000);

  it('groups Assistant and MCP categories inside RolePermissionGrid', () => {
    const onChange = vi.fn();
    render(
      <RolePermissionGrid
        permissions={{}}
        onChangePermission={onChange}
        onToggleAllInCategory={vi.fn()}
      />,
    );

    expect(screen.getByText(ASSISTANT.CATEGORY)).toBeInTheDocument();
    fireEvent.click(screen.getByText(MCP.CATEGORY));
    expect(screen.getByText(MCP.PERMISSION_LABEL)).toBeInTheDocument();
  });
});
