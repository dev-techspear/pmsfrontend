import React from 'react';
import { ASSISTANT } from '@/constants/constants';
import type {
  AssistantChatData,
  AssistantConfirmationData,
  AssistantFormData,
  AssistantMessageItem,
} from '../types/assistant.types';
import { ConfirmationBlock } from './ConfirmationBlock';
import { ResultCards } from './ResultCards';

export interface AssistantMessageProps {
  message: AssistantMessageItem;
  isLoading: boolean;
  onConfirmAction: (operationId: string) => void;
  onCancelAction: (operationId: string) => void;
  renderFormSlot?: (data: AssistantFormData, message: AssistantMessageItem) => React.ReactNode;
}

const VALID_CARD_KINDS = new Set<string>(Object.values(ASSISTANT.CARD_KINDS));

export function AssistantMessage({
  message,
  isLoading,
  onConfirmAction,
  onCancelAction,
  renderFormSlot,
}: AssistantMessageProps) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-brand-blue px-3.5 py-2.5 text-sm leading-relaxed text-white whitespace-pre-wrap break-words dark:bg-brand-teal">
          {message.content}
        </div>
      </div>
    );
  }

  const chatData =
    message.response_type === ASSISTANT.RESPONSE_TYPES.CHAT || !message.response_type
      ? (message.data as AssistantChatData | null | undefined)
      : null;

  const confirmData =
    message.response_type === ASSISTANT.RESPONSE_TYPES.CONFIRMATION
      ? (message.data as AssistantConfirmationData | null | undefined)
      : null;

  const formData =
    message.response_type === ASSISTANT.RESPONSE_TYPES.FORM
      ? (message.data as AssistantFormData | null | undefined)
      : null;

  const hasCards = Boolean(chatData?.kind && VALID_CARD_KINDS.has(chatData.kind));

  return (
    <div className="flex flex-col items-start">
      <div className="w-full max-w-[92%] rounded-2xl rounded-bl-sm border border-border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink shadow-card dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
        <p className="whitespace-pre-wrap break-words">{message.content}</p>

        {hasCards && chatData?.kind && (
          <ResultCards
            kind={chatData.kind}
            items={chatData.items}
            hasMore={chatData.has_more}
          />
        )}

        {confirmData && (
          <ConfirmationBlock
            data={confirmData}
            onConfirm={onConfirmAction}
            onCancel={onCancelAction}
            disabled={isLoading}
          />
        )}

        {formData && (
          <div className="mt-2">
            {renderFormSlot ? (
              renderFormSlot(formData, message)
            ) : (
              <div className="rounded-xl border border-border bg-mist px-3 py-2 text-xs text-slate dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                {ASSISTANT.LABELS.FORM_PENDING_NOTICE}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
