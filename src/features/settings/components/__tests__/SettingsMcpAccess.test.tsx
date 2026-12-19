import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

let mockUser: {
  id: number;
  name: string;
  email: string;
  role: { id: number; name: string; permissions: Record<string, boolean> };
} = {
  id: 1,
  name: 'Employee',
  email: 'emp@example.com',
  role: { id: 4, name: 'Employee', permissions: { 'settings-view': true } },
};

const get = vi.fn();

vi.mock('@/api/client', () => ({
  api: {
    get: (...a: unknown[]) => get(...a),
    post: vi.fn(),
    defaults: { baseURL: 'https://api.example.test/api/v1' },
  },
}));
vi.mock('@/auth/AuthProvider', () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock('@/providers/ToastContext', () => ({ useToast: () => ({ showToast: vi.fn() }) }));
vi.mock('@/layouts/PageWrapper/PageLayout', () => ({
  PageLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

import { Settings } from '../Settings';

function renderSettings() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <Settings />
    </QueryClientProvider>,
  );
}

describe('Settings MCP access gating', () => {
  beforeEach(() => {
    get.mockReset();
    get.mockImplementation((url: string) => {
      if (url === '/mcp/tools') return Promise.resolve({ data: { tools: ['ping', 'tasks'] } });
      return Promise.resolve({ data: [] });
    });
  });

  it('hides the MCP access menu entry and page when the user does not have mcp-use', () => {
    mockUser = {
      id: 1,
      name: 'Employee',
      email: 'emp@example.com',
      role: { id: 4, name: 'Employee', permissions: { 'settings-view': true } },
    };

    renderSettings();
    expect(screen.queryByRole('button', { name: /mcp access/i })).toBeNull();
    expect(screen.queryByRole('heading', { name: /mcp access/i })).toBeNull();
  });

  it('shows the MCP access menu entry and renders the MCP access page when the user has mcp-use', async () => {
    mockUser = {
      id: 2,
      name: 'MCP Employee',
      email: 'mcp@example.com',
      role: { id: 4, name: 'Employee', permissions: { 'settings-view': true, 'mcp-use': true } },
    };

    renderSettings();
    const menuEntry = screen.getByRole('button', { name: /mcp access/i });
    fireEvent.click(menuEntry);
    expect(await screen.findByRole('heading', { name: /mcp access/i })).toBeTruthy();
  });
});

