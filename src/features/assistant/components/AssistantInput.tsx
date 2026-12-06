import React, { useId } from 'react';
import { Send } from 'lucide-react';
import { ASSISTANT } from '@/constants/constants';

export interface AssistantInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
}

export const AssistantInput = React.forwardRef<HTMLTextAreaElement, AssistantInputProps>(
  ({ value, onChange, onSend, isLoading }, ref) => {
    const inputId = useId();
    const canSend = value.trim().length > 0 && !isLoading;

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (canSend) {
          onSend();
        }
      }
    };

    return (
      <div className="px-4 py-3 border-t border-border bg-white dark:bg-slate-900 dark:border-slate-800">
        <div className="flex items-end gap-2">
          <label htmlFor={inputId} className="sr-only">
            {ASSISTANT.LABELS.INPUT_LABEL}
          </label>
          <textarea
            ref={ref}
            id={inputId}
            rows={2}
            value={value}
            maxLength={ASSISTANT.MAX_MESSAGE_LENGTH}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={ASSISTANT.LABELS.INPUT_PLACEHOLDER}
            className={[
              'flex-1 resize-none rounded-lg border border-border bg-mist px-3 py-2',
              'text-sm text-ink placeholder:text-slate',
              'dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400',
              'focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-brand-blue',
              'dark:focus:ring-brand-teal dark:focus:border-brand-teal',
            ].join(' ')}
          />
          <button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            aria-label={ASSISTANT.LABELS.SEND}
            className={[
              'h-10 w-10 shrink-0 rounded-lg inline-flex items-center justify-center transition-colors',
              'bg-brand-blue text-white hover:bg-brand-blue-deep',
              'dark:bg-brand-teal dark:hover:bg-brand-teal-deep',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2',
              'disabled:opacity-40 disabled:cursor-not-allowed',
            ].join(' ')}
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }
);

AssistantInput.displayName = 'AssistantInput';
