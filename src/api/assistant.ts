import axios from 'axios';
import { api } from '@/api/axiosInstance';
import { ASSISTANT, HTTP_STATUS } from '@/constants/constants';
import type {
  AssistantApiError,
  AssistantMessageItem,
  ChatRequest,
  ChatResponse,
  ChatResponseType,
} from '@/features/assistant/types/assistant.types';

export interface AssistantSessionResponse {
  session_id: number;
  messages: Array<{
    role: 'user' | 'assistant' | string;
    content: string;
    response_type?: ChatResponseType | string | null;
    data?: ChatResponse['data'];
  }>;
}

export class AssistantRequestError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly fieldErrors: Record<string, string>;
  readonly quiet: boolean;

  constructor(
    message: string,
    options: {
      status?: number;
      code?: string;
      fieldErrors?: Record<string, string>;
      quiet?: boolean;
    } = {}
  ) {
    super(message);
    this.name = 'AssistantRequestError';
    this.status = options.status;
    this.code = options.code;
    this.fieldErrors = options.fieldErrors ?? {};
    this.quiet = options.quiet ?? false;
  }
}

function parseEnvelope(data: unknown): AssistantApiError['error'] | null {
  if (!data || typeof data !== 'object') return null;
  const root = data as Record<string, unknown>;
  const nested = root.error;
  if (nested && typeof nested === 'object') {
    return nested as AssistantApiError['error'];
  }
  return null;
}

function toAssistantError(err: unknown): AssistantRequestError {
  if (err instanceof AssistantRequestError) return err;

  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const quiet =
      status === HTTP_STATUS.FORBIDDEN || status === HTTP_STATUS.NOT_FOUND;

    if (err.code === 'ECONNABORTED' || err.message.toLowerCase().includes('timeout')) {
      return new AssistantRequestError(ASSISTANT.TIMEOUT_MESSAGE, { status, quiet: false });
    }

    const envelope = parseEnvelope(err.response?.data);
    const fieldErrors: Record<string, string> = {};
    for (const detail of envelope?.details ?? []) {
      if (detail.field && detail.message && !fieldErrors[detail.field]) {
        fieldErrors[detail.field] = detail.message;
      }
    }

    const message =
      envelope?.message ||
      (typeof err.response?.data === 'object' &&
      err.response.data &&
      'message' in err.response.data &&
      typeof (err.response.data as { message?: unknown }).message === 'string'
        ? (err.response.data as { message: string }).message
        : null) ||
      (quiet ? '' : 'Request failed. Please try again.');

    return new AssistantRequestError(message || 'Request failed. Please try again.', {
      status,
      code: envelope?.code,
      fieldErrors,
      quiet,
    });
  }

  if (err instanceof Error && err.message) {
    return new AssistantRequestError(err.message);
  }

  return new AssistantRequestError('Request failed. Please try again.');
}

function mapSessionMessages(
  messages: AssistantSessionResponse['messages'] | undefined
): AssistantMessageItem[] {
  if (!Array.isArray(messages)) return [];
  return messages.map((item, index) => {
    const role = item.role === 'user' ? 'user' : 'assistant';
    const responseType = item.response_type;
    return {
      id: `session-${index}-${role}`,
      role,
      content: item.content ?? '',
      response_type:
        responseType === 'chat' || responseType === 'form' || responseType === 'confirmation'
          ? responseType
          : undefined,
      data: item.data ?? null,
      created_at: new Date(0).toISOString(),
    };
  });
}

const requestConfig = {
  timeout: ASSISTANT.REQUEST_TIMEOUT_MS,
};

export async function postAssistantChat(body: ChatRequest): Promise<ChatResponse> {
  try {
    const response = await api.post<ChatResponse>(ASSISTANT.ENDPOINTS.CHAT, body, requestConfig);
    return response.data;
  } catch (err) {
    throw toAssistantError(err);
  }
}

export async function getAssistantSession(): Promise<{
  session_id: number;
  messages: AssistantMessageItem[];
}> {
  try {
    const response = await api.get<AssistantSessionResponse>(
      ASSISTANT.ENDPOINTS.SESSION,
      requestConfig
    );
    const data = response.data;
    return {
      session_id: data?.session_id ?? 0,
      messages: mapSessionMessages(data?.messages),
    };
  } catch (err) {
    throw toAssistantError(err);
  }
}

export async function deleteAssistantSession(): Promise<{
  session_id: number;
  messages: AssistantMessageItem[];
}> {
  try {
    const response = await api.delete<AssistantSessionResponse>(
      ASSISTANT.ENDPOINTS.SESSION,
      requestConfig
    );
    const data = response.data;
    return {
      session_id: data?.session_id ?? 0,
      messages: mapSessionMessages(data?.messages),
    };
  } catch (err) {
    throw toAssistantError(err);
  }
}
