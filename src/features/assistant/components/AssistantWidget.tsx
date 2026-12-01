import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ASSISTANT } from '@/constants/constants';
import type { AssistantMessageItem, ChatRequest } from '../types/assistant.types';
import { getMockAssistantResponse } from '../mocks/assistantMocks';
import { AssistantLauncher } from './AssistantLauncher';
import { AssistantPanel } from './AssistantPanel';

export interface AssistantWidgetProps {
  forceVisible?: boolean;
  defaultOpen?: boolean;
}

export function AssistantWidget({ forceVisible = false, defaultOpen = false }: AssistantWidgetProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [messages, setMessages] = useState<AssistantMessageItem[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const panelId = useId();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(defaultOpen);

  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      launcherRef.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const dispatchRequest = useCallback(
    async (request: ChatRequest, userBubbleText?: string) => {
      if (isLoading) return;

      if (userBubbleText) {
        setMessages((prev) => [
          ...prev,
          {
            id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            role: 'user',
            content: userBubbleText,
            created_at: new Date().toISOString(),
          },
        ]);
      }

      setIsLoading(true);
      try {
        if (!ASSISTANT.USE_MOCK) return;
        const reply = await getMockAssistantResponse(request);
        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            role: 'assistant',
            content: reply.response,
            response_type: reply.response_type,
            data: reply.data,
            created_at: new Date().toISOString(),
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading]
  );

  const handleSend = useCallback(
    (overrideText?: string) => {
      const text = (overrideText ?? inputValue).trim();
      if (!text || isLoading) return;
      if (!overrideText) setInputValue('');
      void dispatchRequest({ message: text }, text);
    },
    [inputValue, isLoading, dispatchRequest]
  );

  const handleConfirmAction = useCallback(
    (operationId: string) => {
      void dispatchRequest({
        message: '',
        action: ASSISTANT.ACTIONS.CONFIRM,
        operation_id: operationId,
      });
    },
    [dispatchRequest]
  );

  const handleCancelAction = useCallback(
    (operationId: string) => {
      void dispatchRequest({
        message: '',
        action: ASSISTANT.ACTIONS.CANCEL,
        operation_id: operationId,
      });
    },
    [dispatchRequest]
  );

  const handleClearChat = useCallback(() => {
    setMessages([]);
  }, []);

  // Until FI006 adds assistant-use permission gating, show only in dev unless explicitly previewed.
  if (!forceVisible && !import.meta.env.DEV) {
    return null;
  }

  return (
    <>
      <AssistantPanel
        id={panelId}
        isOpen={isOpen}
        messages={messages}
        inputValue={inputValue}
        isLoading={isLoading}
        onInputChange={setInputValue}
        onSend={handleSend}
        onConfirmAction={handleConfirmAction}
        onCancelAction={handleCancelAction}
        onClearChat={handleClearChat}
        onClose={handleClose}
      />
      <AssistantLauncher
        ref={launcherRef}
        isOpen={isOpen}
        onToggle={() => setIsOpen((prev) => !prev)}
        panelId={panelId}
      />
    </>
  );
}
