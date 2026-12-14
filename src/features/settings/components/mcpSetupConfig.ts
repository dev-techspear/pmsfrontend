import { api } from '@/api/client';
import { HTTP_STATUS, MCP } from '@/constants/constants';

export type McpClientId = (typeof MCP.CLIENTS)[number]['id'];

export interface McpClientSnippet {
  id: McpClientId;
  label: string;
  configPath: string;
  instructions: string;
  primarySnippet: string;
  secondaryLabel?: string;
  secondarySnippet?: string;
}

export interface McpConnectionTestResult {
  ok: boolean;
  pingResult: string;
  toolCount: number | null;
  latencyMs: number;
}

/** Resolves the API-root `/mcp` URL from the active Axios baseURL. */
export function resolveMcpEndpointUrl(): string {
  const base = String(api.defaults.baseURL ?? '');
  const origin = new URL(base, window.location.origin).origin;
  return new URL(MCP.ENDPOINT_PATH, origin).toString();
}

export function buildMcpClientSnippet(
  clientId: McpClientId,
  endpointUrl: string,
  rawToken?: string,
): McpClientSnippet {
  const meta = MCP.CLIENTS.find((c) => c.id === clientId) ?? MCP.CLIENTS[0];
  const token = rawToken?.trim() || MCP.TOKEN_PLACEHOLDER;
  const authHeader = `Bearer ${token}`;

  switch (clientId) {
    case 'cursor':
      return {
        ...meta,
        primarySnippet: JSON.stringify(
          {
            mcpServers: {
              [MCP.SERVER_NAME]: {
                url: endpointUrl,
                headers: {
                  Authorization: authHeader,
                },
              },
            },
          },
          null,
          2,
        ),
      };

    case 'vscode':
      return {
        ...meta,
        primarySnippet: JSON.stringify(
          {
            servers: {
              [MCP.SERVER_NAME]: {
                type: 'http',
                url: endpointUrl,
                headers: {
                  Authorization: authHeader,
                },
              },
            },
          },
          null,
          2,
        ),
      };

    case 'claude-code':
      return {
        ...meta,
        primarySnippet: `claude mcp add --transport http ${MCP.SERVER_NAME} "${endpointUrl}" --header "Authorization: ${authHeader}"`,
        secondaryLabel: 'Project .mcp.json',
        secondarySnippet: JSON.stringify(
          {
            mcpServers: {
              [MCP.SERVER_NAME]: {
                type: 'http',
                url: endpointUrl,
                headers: {
                  Authorization: authHeader,
                },
              },
            },
          },
          null,
          2,
        ),
      };

    case 'claude-desktop':
      return {
        ...meta,
        primarySnippet: JSON.stringify(
          {
            mcpServers: {
              [MCP.SERVER_NAME]: {
                command: 'npx',
                args: ['-y', 'mcp-remote', endpointUrl, '--header', `Authorization:${authHeader}`],
              },
            },
          },
          null,
          2,
        ),
      };
  }
}

/** Extracts the JSON-RPC envelope from either raw JSON or SSE (`data: {...}`) responses. */
export function parseMcpRpcResponse(rawBody: string): {
  result?: Record<string, unknown>;
  error?: { message?: string };
} | null {
  const trimmed = rawBody.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('{')) {
    return JSON.parse(trimmed) as { result?: Record<string, unknown>; error?: { message?: string } };
  }

  for (const line of rawBody.split(/\r?\n/)) {
    const clean = line.trim();
    if (clean.toLowerCase().startsWith('data:')) {
      const jsonPart = clean.slice('data:'.length).trim();
      if (jsonPart && jsonPart !== '[DONE]') {
        return JSON.parse(jsonPart) as { result?: Record<string, unknown>; error?: { message?: string } };
      }
    }
  }

  return null;
}

async function sendMcpRpc(
  endpointUrl: string,
  token: string,
  payload: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const response = await fetch(endpointUrl, {
    method: 'POST',
    headers: {
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (response.status === HTTP_STATUS.UNAUTHORIZED) {
    throw new Error('Token was rejected (401). Confirm you copied the full secret and that it has not expired or been revoked.');
  }
  if (response.status === HTTP_STATUS.FORBIDDEN) {
    throw new Error('Access denied (403). Your role requires the mcp-use permission to connect.');
  }

  const rawText = await response.text();
  if (!response.ok) {
    throw new Error(rawText.trim() || `MCP server returned HTTP ${response.status}.`);
  }

  const parsed = parseMcpRpcResponse(rawText);
  if (parsed?.error?.message) {
    throw new Error(parsed.error.message);
  }

  return parsed?.result ?? {};
}

export async function testMcpConnection(endpointUrl: string, rawToken: string): Promise<McpConnectionTestResult> {
  const token = rawToken.trim();
  if (!token) {
    throw new Error(MCP.TOKEN_REQUIRED_MESSAGE);
  }

  const startedAt = performance.now();
  const pingRpc = await sendMcpRpc(endpointUrl, token, {
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name: MCP.TOOL_PING, arguments: {} },
  });

  let pingResult: string = MCP.TOOL_PING_RESULT;
  const content = pingRpc.content as Array<{ text?: string }> | undefined;
  const textValue = content?.find((c) => typeof c.text === 'string')?.text;
  if (textValue) {
    pingResult = textValue;
  }

  let toolCount: number | null = null;
  try {
    const listRpc = await sendMcpRpc(endpointUrl, token, {
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/list',
      params: {},
    });
    if (Array.isArray(listRpc.tools)) {
      toolCount = listRpc.tools.length;
    }
  } catch {
    // Non-fatal: ping already succeeded.
  }

  return {
    ok: true,
    pingResult,
    toolCount,
    latencyMs: Math.max(1, Math.round(performance.now() - startedAt)),
  };
}
