import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const get = vi.fn();
const post = vi.fn();
let mockUser: {
  id: number;
  name: string;
  role: { id: number; name: string; permissions: Record<string, boolean> };
} = {
  id: 1,
  name: 'Employee User',
  role: { id: 4, name: 'Employee', permissions: { 'mcp-use': true } },
};

vi.mock('@/api/client', () => ({
  api: {
    get: (...a: unknown[]) => get(...a),
    post: (...a: unknown[]) => post(...a),
    defaults: { baseURL: 'https://api.example.test/api/v1' },
  },
}));
vi.mock('@/providers/ToastContext', () => ({ useToast: () => ({ showToast: vi.fn() }) }));
vi.mock('@/auth/AuthProvider', () => ({ useAuth: () => ({ user: mockUser }) }));

import { McpTokensPanel } from '../McpTokensPanel';
import { formatMcpToolLabel, MCP } from '@/constants/constants';
import { MCP_TOKEN_FORM_FIELDS } from '@/api/services/mcpTokens.service';

const CREATED = {
  id: 7, name: 'cursor', prefix: 'pms_pat_ab', scopes: ['read'],
  created_at: '2026-12-06T10:00:00Z', expires_at: '2027-03-06T10:00:00Z', token: 'pms_pat_SECRETVALUE',
};

let mockTokensResponse: unknown[] = [];
let mockToolsResponse: { tools: string[] } = { tools: ['ping', 'tasks', 'create_task'] };

function renderPanel() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <McpTokensPanel />
    </QueryClientProvider>,
  );
}

describe('McpTokensPanel', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    mockUser = {
      id: 1,
      name: 'Employee User',
      role: { id: 4, name: 'Employee', permissions: { 'mcp-use': true } },
    };
    mockTokensResponse = [];
    mockToolsResponse = { tools: ['ping', 'tasks', 'create_task'] };
    get.mockImplementation((url: string) => {
      if (url === '/mcp/tools') return Promise.resolve({ data: mockToolsResponse });
      if (url === '/mcp/tokens') return Promise.resolve({ data: mockTokensResponse });
      return Promise.resolve({ data: [] });
    });
    post.mockResolvedValue({ data: CREATED });
  });

  it('marks every required field from its definition with an asterisk and refuses an empty submit', async () => {
    renderPanel();
    expect(MCP_TOKEN_FORM_FIELDS.some((f) => f.required)).toBe(true);
    for (const field of MCP_TOKEN_FORM_FIELDS) {
      const label = screen.getByText(field.label).closest('label')!;
      const asterisk = label.querySelector('span[aria-hidden="true"]');
      if (field.required) {
        expect(asterisk?.textContent).toBe('*');
        expect(document.getElementById(field.htmlFor)?.getAttribute('aria-required')).toBe('true');
      } else {
        expect(asterisk).toBeNull();
      }
    }

    fireEvent.click(screen.getByRole('button', { name: /create token/i }));
    expect(await screen.findByText(MCP.NAME_REQUIRED_MESSAGE)).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });

  it('creates a read-only token by default and limits non-admin read-and-write tokens to 30 days', async () => {
    renderPanel();
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'cursor' } });
    fireEvent.click(screen.getByRole('button', { name: /create token/i }));
    await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
    expect(post.mock.calls[0][0]).toBe('/mcp/tokens');
    expect(post.mock.calls[0][1].scopes).toEqual(['read']);

    const accessOptions = Array.from((screen.getByLabelText('Access') as HTMLSelectElement).options).map((o) => o.value);
    expect(accessOptions).toEqual(MCP.SCOPE_OPTIONS.map((o) => o.key));

    // Choosing Read and write as a non-admin restricts lifetime choices to 30 days.
    post.mockClear();
    fireEvent.click(await screen.findByRole('button', { name: /^done$/i }));
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'writer' } });
    fireEvent.change(screen.getByLabelText('Access'), { target: { value: 'write' } });

    const restrictedLifetimes = Array.from((screen.getByLabelText('Expires in') as HTMLSelectElement).options).map((o) => Number(o.value));
    expect(restrictedLifetimes).toEqual([30]);
    expect(screen.getByText(MCP.NON_ADMIN_WRITE_LIFETIME_HINT)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /create token/i }));
    await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
    expect(post.mock.calls[0][1].scopes).toEqual(['read', 'write']);
    expect(post.mock.calls[0][1].expires_in_days).toBe(30);

    // Switching back to Read only restores all lifetimes.
    fireEvent.click(await screen.findByRole('button', { name: /^done$/i }));
    fireEvent.change(screen.getByLabelText('Access'), { target: { value: 'read' } });
    const restoredLifetimes = Array.from((screen.getByLabelText('Expires in') as HTMLSelectElement).options).map((o) => Number(o.value));
    expect(restoredLifetimes).toEqual([30, 90, 180, 365]);
  });

  it('keeps all lifetimes for Admin read-and-write tokens and sends chosen lifetime', async () => {
    mockUser = {
      id: 2,
      name: 'Admin User',
      role: { id: 1, name: 'Admin', permissions: { 'mcp-use': true } },
    };
    renderPanel();

    fireEvent.change(screen.getByLabelText('Access'), { target: { value: 'write' } });
    const options = Array.from((screen.getByLabelText('Expires in') as HTMLSelectElement).options).map((o) => Number(o.value));
    expect(options).toEqual([30, 90, 180, 365]);
    expect(screen.queryByText(MCP.NON_ADMIN_WRITE_LIFETIME_HINT)).toBeNull();

    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'admin-long' } });
    fireEvent.change(screen.getByLabelText('Expires in'), { target: { value: '365' } });
    fireEvent.click(screen.getByRole('button', { name: /create token/i }));
    await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
    expect(post.mock.calls[0][1].scopes).toEqual(['read', 'write']);
    expect(post.mock.calls[0][1].expires_in_days).toBe(365);
  });

  it('shows allowed actions matching GET /api/v1/mcp/tools for Employee vs Project Manager and handles loading/empty/error', async () => {
    const employeeTools = ['ping', 'tasks', 'create_task'];
    mockToolsResponse = { tools: employeeTools };
    const { unmount } = renderPanel();

    expect(screen.getByText('Loading allowed actions…')).toBeTruthy();
    expect(await screen.findByText(formatMcpToolLabel('create_task'))).toBeTruthy();
    for (const tool of employeeTools) {
      expect(screen.getByText(formatMcpToolLabel(tool))).toBeTruthy();
    }
    expect(screen.queryByText(formatMcpToolLabel('create_milestone'))).toBeNull();
    unmount();

    const pmTools = ['ping', 'tasks', 'create_task', 'create_milestone', 'change_project_status', 'users'];
    mockUser = {
      id: 3,
      name: 'PM User',
      role: { id: 3, name: 'Project Manager', permissions: { 'mcp-use': true } },
    };
    mockToolsResponse = { tools: pmTools };
    const pmRender = renderPanel();
    expect(await screen.findByText(formatMcpToolLabel('create_milestone'))).toBeTruthy();
    expect(screen.getByText(formatMcpToolLabel('change_project_status'))).toBeTruthy();
    pmRender.unmount();

    // Empty state
    mockToolsResponse = { tools: [] };
    const emptyRender = renderPanel();
    expect(await screen.findByText('No MCP actions are available for your role.')).toBeTruthy();
    emptyRender.unmount();

    // Error state with Retry
    let failTools = true;
    get.mockImplementation((url: string) => {
      if (url === '/mcp/tools') {
        return failTools
          ? Promise.reject(new Error('network'))
          : Promise.resolve({ data: { tools: ['ping', 'tasks'] } });
      }
      return Promise.resolve({ data: [] });
    });
    renderPanel();
    expect(await screen.findByText('Could not load allowed actions.')).toBeTruthy();
    failTools = false;
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(await screen.findByText(formatMcpToolLabel('tasks'))).toBeTruthy();
  });

  it('hides the panel completely when the signed-in user lacks mcp-use', () => {
    mockUser = {
      id: 4,
      name: 'No MCP User',
      role: { id: 4, name: 'Employee', permissions: { 'settings-view': true } },
    };
    const { container } = renderPanel();
    expect(container.firstChild).toBeNull();
    expect(get).not.toHaveBeenCalled();
  });

  it('shows the secret once with the server URL at the API root, not under /api/v1', async () => {
    renderPanel();
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'cursor' } });
    fireEvent.click(screen.getByRole('button', { name: /create token/i }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog.textContent).toContain('pms_pat_SECRETVALUE');
    expect(screen.getByTestId('mcp-endpoint').textContent).toBe('https://api.example.test/mcp');

    fireEvent.click(screen.getByRole('button', { name: /^done$/i }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body.textContent).not.toContain('pms_pat_SECRETVALUE');
  });

  it('shows revoked and expired tokens without a revoke button and revokes active ones', async () => {
    mockTokensResponse = [
      { ...CREATED, id: 1, name: 'active-one', token: undefined, scopes: ['read'] },
      { ...CREATED, id: 2, name: 'revoked-one', token: undefined, revoked_at: '2026-12-07T00:00:00Z' },
      { ...CREATED, id: 3, name: 'expired-one', token: undefined, expires_at: '2020-01-01T00:00:00Z' },
    ];
    post.mockResolvedValue({ data: { revoked: true } });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderPanel();

    expect(await screen.findByText('active-one')).toBeTruthy();
    expect(screen.getByText('Revoked')).toBeTruthy();
    expect(screen.getByText('Expired')).toBeTruthy();
    // Only the active token can be revoked.
    const revokeButtons = screen.getAllByRole('button', { name: /revoke/i });
    expect(revokeButtons).toHaveLength(2);
    fireEvent.click(revokeButtons[0]);
    await waitFor(() => expect(post).toHaveBeenCalledWith('/mcp/tokens/1/revoke'));
  });
});
