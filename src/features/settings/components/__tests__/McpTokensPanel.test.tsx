import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const get = vi.fn();
const post = vi.fn();
vi.mock('@/api/client', () => ({
  api: {
    get: (...a: unknown[]) => get(...a),
    post: (...a: unknown[]) => post(...a),
    defaults: { baseURL: 'https://api.example.test/api/v1' },
  },
}));
vi.mock('@/providers/ToastContext', () => ({ useToast: () => ({ showToast: vi.fn() }) }));

import { McpTokensPanel } from '../McpTokensPanel';
import { MCP } from '@/constants/constants';

const CREATED = {
  id: 7, name: 'cursor', prefix: 'pms_pat_ab', scopes: ['read'],
  created_at: '2026-12-06T10:00:00Z', expires_at: '2027-03-06T10:00:00Z', token: 'pms_pat_SECRETVALUE',
};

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
    get.mockResolvedValue({ data: [] });
    post.mockResolvedValue({ data: CREATED });
  });

  it('marks every required field with an asterisk and refuses an empty submit', async () => {
    renderPanel();
    // The form's required fields: only Name. Optional selects must not carry the marker.
    const nameLabel = screen.getByText('Name').closest('label')!;
    expect(nameLabel.querySelector('span[aria-hidden="true"]')?.textContent).toBe('*');
    expect(screen.getByLabelText(/name/i).getAttribute('aria-required')).toBe('true');
    for (const optional of ['Access', 'Expires in']) {
      expect(screen.getByText(optional).closest('label')!.querySelector('span[aria-hidden="true"]')).toBeNull();
    }

    fireEvent.click(screen.getByRole('button', { name: /create token/i }));
    expect(await screen.findByText(MCP.NAME_REQUIRED_MESSAGE)).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });

  it('creates a read-only token unless the user picks read and write', async () => {
    renderPanel();
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'cursor' } });
    fireEvent.click(screen.getByRole('button', { name: /create token/i }));
    await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
    expect(post.mock.calls[0][0]).toBe('/mcp/tokens');
    expect(post.mock.calls[0][1].scopes).toEqual(['read']);

    // The chooser offers exactly the options in the constants, so a rename or an added option cannot slip by.
    const accessOptions = Array.from((screen.getByLabelText('Access') as HTMLSelectElement).options).map((o) => o.value);
    expect(accessOptions).toEqual(MCP.SCOPE_OPTIONS.map((o) => o.key));

    post.mockClear();
    fireEvent.click(await screen.findByRole('button', { name: /^done$/i }));
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'writer' } });
    fireEvent.change(screen.getByLabelText('Access'), { target: { value: 'write' } });
    fireEvent.click(screen.getByRole('button', { name: /create token/i }));
    await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
    expect(post.mock.calls[0][1].scopes).toEqual(['read', 'write']);
  });

  it('offers exactly the lifetimes the API accepts and sends the chosen one', async () => {
    renderPanel();
    const options = Array.from((screen.getByLabelText('Expires in') as HTMLSelectElement).options).map((o) => Number(o.value));
    expect(options).toEqual([30, 90, 180, 365]);
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'long' } });
    fireEvent.change(screen.getByLabelText('Expires in'), { target: { value: '365' } });
    fireEvent.click(screen.getByRole('button', { name: /create token/i }));
    await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
    expect(post.mock.calls[0][1].expires_in_days).toBe(365);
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
    get.mockResolvedValue({
      data: [
        { ...CREATED, id: 1, name: 'active-one', token: undefined, scopes: ['read'] },
        { ...CREATED, id: 2, name: 'revoked-one', token: undefined, revoked_at: '2026-12-07T00:00:00Z' },
        { ...CREATED, id: 3, name: 'expired-one', token: undefined, expires_at: '2020-01-01T00:00:00Z' },
      ],
    });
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
