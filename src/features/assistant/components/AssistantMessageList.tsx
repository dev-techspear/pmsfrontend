import React, { useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import { ASSISTANT } from '@/constants/constants';
import type { AssistantFormData, AssistantMessageItem } from '../types/assistant.types';
import { AssistantEmptyState } from './AssistantEmptyState';
import { AssistantMessage } from './AssistantMessage';

export interface AssistantMessageListProps {
  messages: AssistantMessageItem[];
  isLoading: boolean;
  onSelectPrompt: (prompt: string) => void;
  onConfirmAction: (operationId: string) => void;
  onCancelAction: (operationId: string) => void;
  renderFormSlot?: (data: AssistantFormData, message: AssistantMessageItem) => React.ReactNode;
}

export function AssistantMessageList({
  messages,
  isLoading,
  onSelectPrompt,
  onConfirmAction,
  onCancelAction,
  renderFormSlot,
}: AssistantMessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isLoading]);

  return (
    <div
      aria-live="polite"
      aria-relevant="additions text"
      className="flex-1 overflow-y-auto px-4 py-4 space-y-3 custom-scrollbar bg-mist dark:bg-slate-950"
    >
      {messages.length === 0 && !isLoading ? (
        <AssistantEmptyState onSelectPrompt={onSelectPrompt} disabled={isLoading} />
      ) : (
        messages.map((msg) => (
          <AssistantMessage
            key={msg.id}
            message={msg}
            isLoading={isLoading}
            onConfirmAction={onConfirmAction}
            onCancelAction={onCancelAction}
            renderFormSlot={renderFormSlot}
          />
        ))
      )}

      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-slate dark:text-slate-400 px-1 py-1">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-blue dark:text-brand-teal" aria-hidden="true" />
          <span>{ASSISTANT.LABELS.LOADING}</span>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
