import React from 'react';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MCP } from '@/constants/constants';

const post = vi.fn();
const showToast = vi.fn();

vi.mock('@/api/client', () => ({
  api: {
    get: vi.fn(),
    post: (...args: unknown[]) => post(...args),
    defaults: { baseURL: 'https://api.example.test/api/v1' },
  },
}));

vi.mock('@/providers/ToastContext', () => ({
  useToast: () => ({ showToast }),
}));

import { McpSetupGuidePanel } from '../McpSetupGuidePage';

function renderGuide() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <McpSetupGuidePanel />
    </QueryClientProvider>,
  );
}

describe('McpSetupGuidePanel (FD008)', () => {
  beforeEach(() => {
    post.mockReset();
    showToast.mockReset();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders /mcp endpoint and switches copyable configs across Cursor, VS Code, Claude Code, and Claude Desktop', () => {
    renderGuide();

    expect(screen.getByTestId('mcp-guide-endpoint').textContent).toBe('https://api.example.test/mcp');

    const snippet = () => screen.getByTestId('mcp-primary-snippet').textContent ?? '';
    expect(snippet()).toContain('"mcpServers"');
    expect(snippet()).toContain('https://api.example.test/mcp');
    expect(snippet()).toContain(`Bearer ${MCP.TOKEN_PLACEHOLDER}`);

    fireEvent.click(screen.getByRole('tab', { name: 'VS Code' }));
    expect(snippet()).toContain('"servers"');
    expect(snippet()).toContain('"type": "http"');

    fireEvent.click(screen.getByRole('tab', { name: 'Claude Code' }));
    expect(snippet()).toContain('claude mcp add --transport http');
    expect(screen.getByTestId('mcp-secondary-snippet').textContent).toContain('"mcpServers"');

    fireEvent.click(screen.getByRole('tab', { name: 'Claude Desktop' }));
    expect(snippet()).toContain('"mcp-remote"');
  });

  it('creates a token inline from the page, injects it into snippets, and copies config', async () => {
    post.mockResolvedValueOnce({
      data: {
        id: 12,
        name: 'my-cursor',
        prefix: 'pms_pat_live',
        scopes: ['read'],
        created_at: '2026-12-14T00:00:00Z',
        expires_at: '2027-03-14T00:00:00Z',
        token: 'pms_pat_live_98765',
      },
    });

    renderGuide();

    fireEvent.click(screen.getByRole('button', { name: /create new token/i }));
    fireEvent.click(screen.getByRole('button', { name: /generate token/i }));
    expect(await screen.findByText(MCP.NAME_REQUIRED_MESSAGE)).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/token name/i), { target: { value: 'my-cursor' } });
    fireEvent.click(screen.getByRole('button', { name: /generate token/i }));

    await waitFor(() => expect(post).toHaveBeenCalledWith('/mcp/tokens', {
      name: 'my-cursor',
      expires_in_days: MCP.DEFAULT_LIFETIME_DAYS,
      scopes: ['read'],
    }));

    expect(await screen.findByRole('status')).toHaveTextContent(/not stored/i);
    expect(screen.getByTestId('mcp-primary-snippet').textContent).toContain('Bearer pms_pat_live_98765');

    fireEvent.click(screen.getByRole('button', { name: /copy config/i }));
    await waitFor(() =>
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        expect.stringContaining('Bearer pms_pat_live_98765'),
      ),
    );
  });

  it('validates missing token and runs live MCP connection test against JSON and SSE responses', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response('event: message\ndata: {"jsonrpc":"2.0","id":1,"result":{"content":[{"type":"text","text":"ok"}]}}\n\n', {
          status: 200,
          headers: { 'Content-Type': 'text/event-stream' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            jsonrpc: '2.0',
            id: 2,
            result: { tools: [{ name: 'ping' }, { name: 'whoami' }, { name: 'projects' }] },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);

    renderGuide();

    fireEvent.click(screen.getByRole('button', { name: /test connection/i }));
    expect(await screen.findByText(MCP.TOKEN_REQUIRED_MESSAGE)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/active mcp token/i), { target: { value: 'pms_pat_abc' } });
    fireEvent.click(screen.getByRole('button', { name: /test connection/i }));

    const success = await screen.findByTestId('mcp-test-success');
    expect(success).toHaveTextContent('Connected to PMS MCP');
    expect(success).toHaveTextContent('ping: ok');
    expect(success).toHaveTextContent('3 tools available');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.example.test/mcp',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer pms_pat_abc',
        }),
      }),
    );
  });

  it('surfaces clear error alerts when the token is rejected with 401 or 403', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response('', { status: 401 }))
      .mockResolvedValueOnce(new Response('', { status: 403 }));
    vi.stubGlobal('fetch', fetchMock);

    renderGuide();
    fireEvent.change(screen.getByLabelText(/active mcp token/i), { target: { value: 'pms_pat_bad' } });
    fireEvent.click(screen.getByRole('button', { name: /test connection/i }));

    expect(await screen.findByTestId('mcp-test-error')).toHaveTextContent('401');

    fireEvent.click(screen.getByRole('button', { name: /test connection/i }));
    expect(await screen.findByTestId('mcp-test-error')).toHaveTextContent('403');
  });
});
