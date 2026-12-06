import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useAuth } from '@/auth/AuthProvider';
import { ASSISTANT } from '@/constants/constants';
import { can } from '@/utils/permissions';
import type {
  AssistantFormData,
  AssistantMessageItem,
  ChatRequest,
} from '../types/assistant.types';
import { getMockAssistantResponse } from '../mocks/assistantMocks';
import { extractAssistantApiError } from '../utils/formHelpers';
import { AssistantLauncher } from './AssistantLauncher';
import { AssistantPanel } from './AssistantPanel';
import { getAssistantFormComponent } from './forms/formRegistry';

export interface AssistantWidgetProps {
  forceVisible?: boolean;
  defaultOpen?: boolean;
}

interface FormSubmissionErrorState {
  messageId: string;
  formError: string;
  fieldErrors: Record<string, string>;
}

export function AssistantWidget({ forceVisible = false, defaultOpen = false }: AssistantWidgetProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [messages, setMessages] = useState<AssistantMessageItem[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [formErrorState, setFormErrorState] = useState<FormSubmissionErrorState | null>(null);

  const panelId = useId();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(defaultOpen);

  useEffect(() => {
    if (wasOpenRef.current && !isOpen) launcherRef.current?.focus();
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  const handleClose = useCallback(() => setIsOpen(false), []);

  const dispatchRequest = useCallback(
    async (request: ChatRequest, userBubbleText?: string, activeFormMessageId?: string) => {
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
        setFormErrorState(null);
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
      } catch (err) {
        if (activeFormMessageId) {
          const parsed = extractAssistantApiError(err);
          setFormErrorState({
            messageId: activeFormMessageId,
            formError: parsed.message,
            fieldErrors: parsed.fieldErrors,
          });
        }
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

  const renderFormSlot = useCallback(
    (data: AssistantFormData, message: AssistantMessageItem) => {
      const activeErr = formErrorState?.messageId === message.id ? formErrorState : null;
      const sharedProps = {
        initialValues: data.prefill,
        options: data.options,
        fieldErrors: activeErr?.fieldErrors,
        formError: activeErr?.formError ?? null,
        pending: isLoading,
        onSubmit: (formData: Record<string, unknown>) => {
          void dispatchRequest(
            {
              message: '',
              action: ASSISTANT.ACTIONS.SUBMIT_FORM,
              form_data: { form_type: data.form_type, ...formData },
            },
            undefined,
            message.id
          );
        },
      };

      const FormComponent = getAssistantFormComponent(data.form_type);
      if (FormComponent) {
        return <FormComponent {...sharedProps} />;
      }
      return (
        <div className="rounded-xl border border-border bg-mist px-3 py-2 text-xs text-slate dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
          {ASSISTANT.LABELS.UNSUPPORTED_FORM}
        </div>
      );
    },
    [formErrorState, isLoading, dispatchRequest]
  );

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
        onConfirmAction={(operationId) =>
          void dispatchRequest({ message: '', action: ASSISTANT.ACTIONS.CONFIRM, operation_id: operationId })
        }
        onCancelAction={(operationId) =>
          void dispatchRequest({ message: '', action: ASSISTANT.ACTIONS.CANCEL, operation_id: operationId })
        }
        onClearChat={() => {
          setMessages([]);
          setFormErrorState(null);
        }}
        onClose={handleClose}
        renderFormSlot={renderFormSlot}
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
