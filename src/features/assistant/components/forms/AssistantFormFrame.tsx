import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/forms/Button';
import { ASSISTANT } from '@/constants/constants';

export interface AssistantFormFrameProps {
  title: string;
  showRequiredNote?: boolean;
  formError?: string | null;
  pending?: boolean;
  submitLabel?: string;
  onSubmit: (e: React.FormEvent) => void;
  onCancel?: () => void;
  children: React.ReactNode;
}

export function AssistantFormFrame({
  title,
  showRequiredNote = false,
  formError,
  pending = false,
  submitLabel = ASSISTANT.LABELS.SUBMIT_BUTTON,
  onSubmit,
  onCancel,
  children,
}: AssistantFormFrameProps) {
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-xl border border-border bg-mist p-3.5 space-y-3 dark:border-slate-700 dark:bg-slate-800/70"
    >
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-border dark:border-slate-700">
        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-blue dark:text-blue-tint">
          {title}
        </h3>
        {showRequiredNote && (
          <span className="text-xs font-medium text-danger dark:text-red-400">
            {ASSISTANT.LABELS.REQUIRED_NOTE}
          </span>
        )}
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger dark:text-red-300"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="break-words">{formError}</span>
        </div>
      )}

      <div className="space-y-3">{children}</div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-border dark:border-slate-700">
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onCancel}
            disabled={pending}
          >
            {ASSISTANT.LABELS.CANCEL_BUTTON}
          </Button>
        )}
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={pending}
          loading={pending}
          style={{ background: 'var(--brand-blue)' }}
          className="!text-white !shadow-none hover:opacity-90"
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
