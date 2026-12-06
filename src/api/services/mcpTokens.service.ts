import { api } from '@/api/client';
import { MCP } from '@/constants/constants';

export const MCP_TOKEN_LIFETIME_OPTIONS = MCP.LIFETIME_OPTIONS;
export const MCP_TOKEN_DEFAULT_LIFETIME_DAYS = MCP.DEFAULT_LIFETIME_DAYS;
export const MCP_USE_PERMISSION = MCP.PERMISSION;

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
  /** Required: callers choose read-only or read+write on purpose. */
  scopes: string[];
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
      scopes: payload.scopes,
    });
    return data;
  },

  revoke: async (id: number): Promise<void> => {
    await api.post(`/mcp/tokens/${id}/revoke`);
  },
};
