import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useAuth } from '@/auth/AuthProvider';
import { ASSISTANT } from '@/constants/constants';
import { can } from '@/utils/permissions';
import type {
  AssistantFormData,
  AssistantMessageItem,
} from '../types/assistant.types';
import { useAssistant } from '../hooks/useAssistant';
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
  const [inputValue, setInputValue] = useState('');
  const [mockMessages, setMockMessages] = useState<AssistantMessageItem[]>([]);
  const [mockLoading, setMockLoading] = useState(false);
  const [mockFormErrorState, setMockFormErrorState] = useState<FormSubmissionErrorState | null>(
    null
  );

  const panelId = useId();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(defaultOpen);

  const canUseAssistant = forceVisible || can.useAssistant(user?.role);
  const useLiveApi = !ASSISTANT.USE_MOCK;

  const {
    messages: liveMessages,
    isLoading: liveLoading,
    formErrorState: liveFormErrorState,
    isUnavailable,
    send,
    clearChat,
  } = useAssistant({ enabled: useLiveApi && canUseAssistant });

  useEffect(() => {
    if (wasOpenRef.current && !isOpen) launcherRef.current?.focus();
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  const handleClose = useCallback(() => setIsOpen(false), []);

  const dispatchMockRequest = useCallback(
    async (
      request: Parameters<typeof getMockAssistantResponse>[0],
      userBubbleText?: string,
      activeFormMessageId?: string
    ) => {
      if (mockLoading) return;
      if (userBubbleText) {
        setMockMessages((prev) => [
          ...prev,
          {
            id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            role: 'user',
            content: userBubbleText,
            created_at: new Date().toISOString(),
          },
        ]);
      }
      setMockLoading(true);
      try {
        const reply = await getMockAssistantResponse(request);
        setMockFormErrorState(null);
        setMockMessages((prev) => [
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
          setMockFormErrorState({
            messageId: activeFormMessageId,
            formError: parsed.message,
            fieldErrors: parsed.fieldErrors,
          });
        }
      } finally {
        setMockLoading(false);
      }
    },
    [mockLoading]
  );

  const messages = useLiveApi ? liveMessages : mockMessages;
  const isLoading = useLiveApi ? liveLoading : mockLoading;
  const formErrorState = useLiveApi ? liveFormErrorState : mockFormErrorState;

  const handleSend = useCallback(
    (overrideText?: string) => {
      const text = (overrideText ?? inputValue).trim();
      if (!text || isLoading) return;
      if (!overrideText) setInputValue('');
      if (useLiveApi) {
        void send({ message: text }, { userBubbleText: text });
        return;
      }
      void dispatchMockRequest({ message: text }, text);
    },
    [inputValue, isLoading, useLiveApi, send, dispatchMockRequest]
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
          const request = {
            message: '',
            action: ASSISTANT.ACTIONS.SUBMIT_FORM,
            form_data: { form_type: data.form_type, ...formData },
          };
          if (useLiveApi) {
            void send(request, { activeFormMessageId: message.id });
            return;
          }
          void dispatchMockRequest(request, undefined, message.id);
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
    [formErrorState, isLoading, useLiveApi, send, dispatchMockRequest]
  );

  if (!canUseAssistant || (useLiveApi && isUnavailable)) {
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
        onConfirmAction={(operationId) => {
          const request = {
            message: '',
            action: ASSISTANT.ACTIONS.CONFIRM,
            operation_id: operationId,
          };
          if (useLiveApi) {
            void send(request);
            return;
          }
          void dispatchMockRequest(request);
        }}
        onCancelAction={(operationId) => {
          const request = {
            message: '',
            action: ASSISTANT.ACTIONS.CANCEL,
            operation_id: operationId,
          };
          if (useLiveApi) {
            void send(request);
            return;
          }
          void dispatchMockRequest(request);
        }}
        onClearChat={() => {
          if (useLiveApi) {
            void clearChat();
            return;
          }
          setMockMessages([]);
          setMockFormErrorState(null);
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
