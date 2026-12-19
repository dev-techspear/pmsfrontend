import { api } from '@/api/client';
import { MCP } from '@/constants/constants';

export const MCP_TOKEN_LIFETIME_OPTIONS = MCP.LIFETIME_OPTIONS;
export const MCP_TOKEN_DEFAULT_LIFETIME_DAYS = MCP.DEFAULT_LIFETIME_DAYS;
export const MCP_NON_ADMIN_WRITE_MAX_LIFETIME_DAYS = MCP.NON_ADMIN_WRITE_MAX_LIFETIME_DAYS;
export const MCP_TOKEN_FORM_FIELDS = MCP.TOKEN_FORM_FIELDS;
export const MCP_USE_PERMISSION = MCP.PERMISSION;

export function getAllowedMcpLifetimeOptions(scopeKey: string, isAdminUser: boolean) {
  if (scopeKey === MCP.SCOPES.WRITE && !isAdminUser) {
    return MCP.LIFETIME_OPTIONS.filter((opt) => opt.days <= MCP.NON_ADMIN_WRITE_MAX_LIFETIME_DAYS);
  }
  return MCP.LIFETIME_OPTIONS;
}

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

  tools: async (): Promise<string[]> => {
    const { data } = await api.get<{ tools?: string[] }>('/mcp/tools');
    return data?.tools ?? [];
  },
  revoke: async (id: number): Promise<void> => {
    await api.post(`/mcp/tokens/${id}/revoke`);
  },
};
