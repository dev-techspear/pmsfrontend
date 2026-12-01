import React, { useEffect, useRef, useState } from 'react';
import { Bot, Trash2, X } from 'lucide-react';
import { ASSISTANT } from '@/constants/constants';
import type { AssistantFormData, AssistantMessageItem } from '../types/assistant.types';
import { AssistantMessageList } from './AssistantMessageList';
import { AssistantInput } from './AssistantInput';

export interface AssistantPanelProps {
  id: string;
  isOpen: boolean;
  messages: AssistantMessageItem[];
  inputValue: string;
  isLoading: boolean;
  onInputChange: (value: string) => void;
  onSend: (overrideText?: string) => void;
  onConfirmAction: (operationId: string) => void;
  onCancelAction: (operationId: string) => void;
  onClearChat: () => void;
  onClose: () => void;
  renderFormSlot?: (data: AssistantFormData, message: AssistantMessageItem) => React.ReactNode;
}

export function AssistantPanel({
  id,
  isOpen,
  messages,
  inputValue,
  isLoading,
  onInputChange,
  onSend,
  onConfirmAction,
  onCancelAction,
  onClearChat,
  onClose,
  renderFormSlot,
}: AssistantPanelProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmClear(false);
      return;
    }
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleConfirmClear = () => {
    onClearChat();
    setConfirmClear(false);
    inputRef.current?.focus();
  };

  return (
    <section
      id={id}
      role="dialog"
      aria-label={ASSISTANT.LABELS.TITLE}
      aria-modal="false"
      className={[
        'fixed inset-0 z-50 flex flex-col overflow-hidden',
        'sm:inset-auto sm:bottom-20 sm:right-5 sm:rounded-xl sm:border sm:border-border sm:shadow-modal',
        ASSISTANT.PANEL_WIDTH_CLASS,
        ASSISTANT.PANEL_MAX_HEIGHT_CLASS,
        'bg-white text-ink dark:bg-slate-900 dark:text-slate-100 dark:sm:border-slate-700',
      ].join(' ')}
    >
      <header className="flex items-center justify-between gap-2 px-4 py-3 bg-brand-blue text-white dark:bg-ink border-b border-brand-blue-deep dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold leading-tight text-white truncate">
              {ASSISTANT.LABELS.TITLE}
            </h2>
            <p className="text-xs text-blue-tint truncate">
              {ASSISTANT.LABELS.SUBTITLE}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            disabled={messages.length === 0 || isLoading}
            aria-label={ASSISTANT.LABELS.CLEAR_CHAT}
            title={ASSISTANT.LABELS.CLEAR_CHAT}
            className="p-1.5 rounded-lg text-white/85 hover:text-white hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={ASSISTANT.LABELS.CLOSE}
            title={ASSISTANT.LABELS.CLOSE}
            className="p-1.5 rounded-lg text-white/85 hover:text-white hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {confirmClear && (
        <div
          role="alertdialog"
          aria-label={ASSISTANT.LABELS.CLEAR_CONFIRM_PROMPT}
          className="flex items-center justify-between gap-2 px-4 py-2.5 bg-blue-tint text-ink border-b border-border dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 text-xs shrink-0"
        >
          <span className="font-medium">{ASSISTANT.LABELS.CLEAR_CONFIRM_PROMPT}</span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="px-2.5 py-1 rounded-md border border-border bg-white text-ink hover:bg-mist dark:bg-slate-900 dark:text-slate-200 dark:border-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
            >
              {ASSISTANT.LABELS.CLEAR_CONFIRM_CANCEL}
            </button>
            <button
              type="button"
              onClick={handleConfirmClear}
              className="px-2.5 py-1 rounded-md bg-danger text-white hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-danger"
            >
              {ASSISTANT.LABELS.CLEAR_CONFIRM_YES}
            </button>
          </div>
        </div>
      )}

      <AssistantMessageList
        messages={messages}
        isLoading={isLoading}
        onSelectPrompt={(prompt) => onSend(prompt)}
        onConfirmAction={onConfirmAction}
        onCancelAction={onCancelAction}
        renderFormSlot={renderFormSlot}
      />

      <AssistantInput
        ref={inputRef}
        value={inputValue}
        onChange={onInputChange}
        onSend={() => onSend()}
        isLoading={isLoading}
      />
    </section>
  );
}
