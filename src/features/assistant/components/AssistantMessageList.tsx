import React, { useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import { ASSISTANT } from '@/constants/constants';
import type { AssistantMessageItem } from '../types/assistant.types';
import { AssistantEmptyState } from './AssistantEmptyState';

export interface AssistantMessageListProps {
  messages: AssistantMessageItem[];
  isLoading: boolean;
  onSelectPrompt: (prompt: string) => void;
}

export function AssistantMessageList({
  messages,
  isLoading,
  onSelectPrompt,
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
        messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={[
                  'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words',
                  isUser
                    ? 'bg-brand-blue text-white rounded-br-sm dark:bg-brand-teal'
                    : 'bg-white text-ink border border-border rounded-bl-sm shadow-card dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800',
                ].join(' ')}
              >
                {msg.content}
              </div>
            </div>
          );
        })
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
