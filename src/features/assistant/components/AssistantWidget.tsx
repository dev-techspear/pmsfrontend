import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useAuth } from '@/auth/AuthProvider';
import { ASSISTANT } from '@/constants/constants';
import { can } from '@/utils/permissions';
import type { AssistantMessageItem } from '../types/assistant.types';
import { getMockAssistantResponse } from '../mocks/assistantMocks';
import { AssistantLauncher } from './AssistantLauncher';
import { AssistantPanel } from './AssistantPanel';

export interface AssistantWidgetProps {
  forceVisible?: boolean;
  defaultOpen?: boolean;
}

export function AssistantWidget({ forceVisible = false, defaultOpen = false }: AssistantWidgetProps) {
  const { user } = useAuth();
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

  const handleSend = useCallback(
    async (overrideText?: string) => {
      const text = (overrideText ?? inputValue).trim();
      if (!text || isLoading) return;

      const userMsg: AssistantMessageItem = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: text,
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMsg]);
      if (!overrideText) {
        setInputValue('');
      }
      setIsLoading(true);

      try {
        if (!ASSISTANT.USE_MOCK) {
          return;
        }
        const reply = await getMockAssistantResponse({ message: text });
        const botMsg: AssistantMessageItem = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: reply.response,
          response_type: reply.response_type,
          data: reply.data,
          created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, botMsg]);
      } finally {
        setIsLoading(false);
      }
    },
    [inputValue, isLoading]
  );

  const handleClearChat = useCallback(() => {
    setMessages([]);
  }, []);

  const canUseAssistant = forceVisible || can.useAssistant(user?.role);

  if (!canUseAssistant) {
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
        onClearChat={handleClearChat}
        onClose={handleClose}
      />
      <AssistantLauncher
        ref={launcherRef}
        isOpen={isOpen}
        allowed={canUseAssistant}
        onToggle={() => setIsOpen((prev) => !prev)}
        panelId={panelId}
      />
    </>
  );
}
