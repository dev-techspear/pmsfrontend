import { api } from '@/api/client';

export const MCP_TOKEN_LIFETIME_OPTIONS = [
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
  { days: 180, label: '180 days' },
  { days: 365, label: '365 days' },
] as const;

export const MCP_TOKEN_DEFAULT_LIFETIME_DAYS = 90;
export const MCP_USE_PERMISSION = 'mcp-use';

export interface McpTokenListItem {
  id: number;
  name: string;
  prefix: string;
  scopes: string[];
  created_at: string;
  expires_at: string;
  last_used_at?: string | null;
  revoked_at?: string | null;
}

export interface McpTokenCreated extends McpTokenListItem {
  /** Plaintext secret — returned once on create only. */
  token: string;
}

export interface McpTokenCreateInput {
  name: string;
  expires_in_days: number;
  scopes?: string[];
}

export const mcpTokensService = {
  list: async (): Promise<McpTokenListItem[]> => {
    const { data } = await api.get('/mcp/tokens');
    return data ?? [];
  },

  create: async (payload: McpTokenCreateInput): Promise<McpTokenCreated> => {
    const { data } = await api.post('/mcp/tokens', {
      name: payload.name,
      expires_in_days: payload.expires_in_days,
      scopes: payload.scopes ?? ['read', 'write'],
    });
    return data;
  },

  revoke: async (id: number): Promise<void> => {
    await api.post(`/mcp/tokens/${id}/revoke`);
  },
};
