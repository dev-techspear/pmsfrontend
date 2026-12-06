import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { ASSISTANT } from '@/constants/constants';
import type { AssistantConfirmationData } from '../types/assistant.types';
import { formatExpiryTime, isConfirmationExpired } from '../utils/cardFormatters';

export interface ConfirmationBlockProps {
  data: AssistantConfirmationData;
  onConfirm: (operationId: string) => void;
  onCancel: (operationId: string) => void;
  disabled?: boolean;
}

export function ConfirmationBlock({
  data,
  onConfirm,
  onCancel,
  disabled = false,
}: ConfirmationBlockProps) {
  const [decision, setDecision] = useState<'confirmed' | 'cancelled' | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const expired = isConfirmationExpired(data.expires_at, nowMs);

  useEffect(() => {
    if (expired || decision !== null) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, ASSISTANT.CONFIRMATION_CHECK_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [expired, decision]);

  const isLocked = disabled || decision !== null || expired;
  const title = ASSISTANT.FORM_TYPE_LABELS[data.form_type] ?? ASSISTANT.LABELS.CONFIRMATION_TITLE;
  const formattedTime = formatExpiryTime(data.expires_at);

  const handleConfirm = () => {
    if (isLocked) return;
    setDecision('confirmed');
    onConfirm(data.operation_id);
  };

  const handleCancel = () => {
    if (isLocked) return;
    setDecision('cancelled');
    onCancel(data.operation_id);
  };

  return (
    <div className="mt-2 rounded-xl border border-border bg-white p-3 shadow-card dark:border-slate-700 dark:bg-slate-900 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-brand-blue dark:text-blue-tint break-words">
          {title}
        </span>
        <span className="inline-flex items-center gap-1 text-xs text-slate dark:text-slate-400 shrink-0">
          <Clock className="w-3 h-3" aria-hidden="true" />
          {expired ? ASSISTANT.LABELS.EXPIRED_AT_PREFIX : ASSISTANT.LABELS.EXPIRES_AT_PREFIX} {formattedTime}
        </span>
      </div>

      {data.summary.length > 0 && (
        <dl className="divide-y divide-border dark:divide-slate-800 rounded-lg border border-border dark:border-slate-800 bg-mist dark:bg-slate-950/60">
          {data.summary.map((row) => (
            <div key={row.label} className="grid grid-cols-3 gap-2 px-2.5 py-1.5 text-xs">
              <dt className="font-medium text-slate dark:text-slate-400 break-words">{row.label}</dt>
              <dd className="col-span-2 text-ink dark:text-slate-100 break-words">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {expired && decision === null && (
        <p className="text-xs font-medium text-warning dark:text-amber-400">
          {ASSISTANT.LABELS.EXPIRED_STATUS}
        </p>
      )}

      {decision === 'confirmed' && (
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-green dark:text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          {ASSISTANT.LABELS.CONFIRMED_STATUS}
        </p>
      )}

      {decision === 'cancelled' && (
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate dark:text-slate-400">
          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
          {ASSISTANT.LABELS.CANCELLED_STATUS}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={handleCancel}
          disabled={isLocked}
          className={[
            'px-3 py-1.5 rounded-lg text-xs font-medium border border-border bg-white text-ink transition-colors',
            'hover:bg-mist dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue',
            'disabled:opacity-50 disabled:cursor-not-allowed',
          ].join(' ')}
        >
          {ASSISTANT.LABELS.CANCEL_BUTTON}
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isLocked}
          className={[
            'px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-green text-white transition-colors',
            'hover:bg-brand-green-deep dark:bg-brand-green dark:hover:bg-brand-green-deep',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-green',
            'disabled:opacity-50 disabled:cursor-not-allowed',
          ].join(' ')}
        >
          {ASSISTANT.LABELS.CONFIRM_BUTTON}
        </button>
      </div>
    </div>
  );
}
