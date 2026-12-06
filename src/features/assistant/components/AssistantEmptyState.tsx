import React from 'react';
import { Sparkles } from 'lucide-react';
import { ASSISTANT } from '@/constants/constants';

export interface AssistantEmptyStateProps {
  onSelectPrompt: (prompt: string) => void;
  disabled?: boolean;
}

export function AssistantEmptyState({ onSelectPrompt, disabled = false }: AssistantEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-2 py-8 gap-4">
      <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-blue-tint text-brand-blue dark:bg-brand-blue/30 dark:text-blue-tint">
        <Sparkles className="w-5 h-5" aria-hidden="true" />
      </div>

      <div className="space-y-1 max-w-xs">
        <h3 className="text-sm font-semibold text-ink dark:text-slate-100">
          {ASSISTANT.LABELS.EMPTY_HEADING}
        </h3>
        <p className="text-xs text-slate dark:text-slate-400">
          {ASSISTANT.LABELS.EMPTY_SUBTITLE}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 w-full">
        {ASSISTANT.EXAMPLE_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={disabled}
            onClick={() => onSelectPrompt(prompt)}
            className={[
              'px-3 py-1.5 rounded-full text-xs font-medium border transition-colors',
              'bg-mist text-brand-blue border-border hover:bg-blue-tint',
              'dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue',
              'disabled:opacity-50 disabled:cursor-not-allowed',
            ].join(' ')}
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
