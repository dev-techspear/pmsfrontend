import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AssistantRequestError,
  deleteAssistantSession,
  getAssistantSession,
  postAssistantChat,
} from '@/api/assistant';
import { ASSISTANT, HTTP_STATUS } from '@/constants/constants';
import type { AssistantMessageItem, ChatRequest, ChatResponse } from '../types/assistant.types';
import { invalidateAfterCreate } from '../utils/invalidateAfterCreate';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function toAssistantBubble(reply: ChatResponse): AssistantMessageItem {
  return {
    id: makeId('assistant'),
    role: 'assistant',
    content: reply.response,
    response_type: reply.response_type,
    data: reply.data,
    created_at: new Date().toISOString(),
  };
}

function isQuietUnavailable(err: unknown): err is AssistantRequestError {
  return (
    err instanceof AssistantRequestError &&
    (err.quiet ||
      err.status === HTTP_STATUS.FORBIDDEN ||
      err.status === HTTP_STATUS.NOT_FOUND)
  );
}

export interface UseAssistantOptions {
  enabled?: boolean;
}

export function useAssistant({ enabled = true }: UseAssistantOptions = {}) {
  const queryClient = useQueryClient();
  const [messages, setMessages] = useState<AssistantMessageItem[]>([]);
  const [sendError, setSendError] = useState<string | null>(null);
  const [formErrorState, setFormErrorState] = useState<{
    messageId: string;
    formError: string;
    fieldErrors: Record<string, string>;
  } | null>(null);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const sendingRef = useRef(false);

  const sessionQuery = useQuery({
    queryKey: [ASSISTANT.QUERY_KEY],
    queryFn: getAssistantSession,
    enabled,
    retry: false,
    staleTime: 0,
  });

  useEffect(() => {
    if (!enabled) return;
    if (sessionQuery.isSuccess && sessionQuery.data && !sendingRef.current) {
      setMessages(sessionQuery.data.messages);
      setFormErrorState(null);
      setSendError(null);
      setIsUnavailable(false);
    }
  }, [enabled, sessionQuery.isSuccess, sessionQuery.dataUpdatedAt, sessionQuery.data]);

  useEffect(() => {
    if (!enabled) return;
    if (sessionQuery.isError && isQuietUnavailable(sessionQuery.error)) {
      setIsUnavailable(true);
    }
  }, [enabled, sessionQuery.isError, sessionQuery.error]);

  const chatMutation = useMutation({
    mutationFn: (request: ChatRequest) => postAssistantChat(request),
  });

  const clearMutation = useMutation({
    mutationFn: () => deleteAssistantSession(),
  });

  const send = useCallback(
    async (
      request: ChatRequest,
      options?: { userBubbleText?: string; activeFormMessageId?: string }
    ): Promise<ChatResponse | null> => {
      if (!enabled || isUnavailable) return null;
      if (sendingRef.current || chatMutation.isPending) return null;

      sendingRef.current = true;
      setSendError(null);

      if (options?.userBubbleText) {
        setMessages((prev) => [
          ...prev,
          {
            id: makeId('user'),
            role: 'user',
            content: options.userBubbleText!,
            created_at: new Date().toISOString(),
          },
        ]);
      }

      try {
        const reply = await chatMutation.mutateAsync(request);
        setFormErrorState(null);
        setMessages((prev) => [...prev, toAssistantBubble(reply)]);

        if (request.action === ASSISTANT.ACTIONS.CONFIRM) {
          invalidateAfterCreate(queryClient);
        }

        await queryClient.invalidateQueries({ queryKey: [ASSISTANT.QUERY_KEY] });
        return reply;
      } catch (err) {
        if (isQuietUnavailable(err)) {
          setIsUnavailable(true);
          return null;
        }

        const parsed =
          err instanceof AssistantRequestError
            ? err
            : new AssistantRequestError('Request failed. Please try again.');

        if (options?.activeFormMessageId) {
          setFormErrorState({
            messageId: options.activeFormMessageId,
            formError: parsed.message,
            fieldErrors: parsed.fieldErrors,
          });
        } else {
          setSendError(parsed.message);
          setMessages((prev) => [
            ...prev,
            {
              id: makeId('assistant-error'),
              role: 'assistant',
              content: parsed.message,
              response_type: 'chat',
              data: null,
              created_at: new Date().toISOString(),
            },
          ]);
        }
        return null;
      } finally {
        sendingRef.current = false;
      }
    },
    [enabled, isUnavailable, chatMutation, queryClient]
  );

  const clearChat = useCallback(async () => {
    if (!enabled || isUnavailable || clearMutation.isPending) return;
    try {
      const result = await clearMutation.mutateAsync();
      setMessages(result.messages);
      setFormErrorState(null);
      setSendError(null);
      await queryClient.invalidateQueries({ queryKey: [ASSISTANT.QUERY_KEY] });
    } catch (err) {
      if (isQuietUnavailable(err)) {
        setIsUnavailable(true);
        return;
      }
      const parsed =
        err instanceof AssistantRequestError
          ? err
          : new AssistantRequestError('Request failed. Please try again.');
      setSendError(parsed.message);
    }
  }, [enabled, isUnavailable, clearMutation, queryClient]);

  return {
    messages,
    isLoading:
      chatMutation.isPending ||
      clearMutation.isPending ||
      (enabled && sessionQuery.isLoading),
    isSending: chatMutation.isPending,
    sendError,
    formErrorState,
    isUnavailable,
    send,
    clearChat,
    refetchSession: sessionQuery.refetch,
  };
}
