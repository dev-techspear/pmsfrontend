export type ChatResponseType = 'chat' | 'form' | 'confirmation';

export type ChatActionType = 'submit_form' | 'confirm' | 'cancel';

export type AssistantCardKind =
  | 'projects'
  | 'tasks'
  | 'task_lists'
  | 'issues'
  | 'milestones'
  | 'time_logs';

export type AssistantFormType =
  | 'create_task'
  | 'create_tasklist'
  | 'create_project'
  | 'create_issue'
  | 'create_milestone';

export interface ChatRequest {
  message: string;
  action?: ChatActionType;
  form_data?: Record<string, unknown>;
  operation_id?: string;
}

export interface AssistantOptionItem {
  id?: number | string;
  value?: number | string;
  label?: string;
  name?: string;
  email?: string;
  mail?: string;
  display_name?: string;
  project_id?: number;
  [key: string]: unknown;
}

export interface AssistantChatData {
  kind?: AssistantCardKind;
  items?: Record<string, unknown>[];
  has_more?: boolean;
}

export interface AssistantFormData {
  form_type: AssistantFormType | string;
  prefill?: Record<string, unknown>;
  options?: Record<string, AssistantOptionItem[]>;
}

export interface ConfirmationSummaryRow {
  label: string;
  value: string;
}

export interface AssistantConfirmationData {
  operation_id: string;
  form_type: string;
  summary: ConfirmationSummaryRow[];
  expires_at: string;
}

export type AssistantResponseData =
  | AssistantChatData
  | AssistantFormData
  | AssistantConfirmationData
  | null;

export interface ChatResponse<T = AssistantResponseData> {
  session_id: number;
  response_type: ChatResponseType;
  response: string;
  data: T;
}

export interface AssistantApiErrorDetail {
  field: string;
  message: string;
}

export interface AssistantApiError {
  error: {
    code: string;
    message: string;
    details?: AssistantApiErrorDetail[];
  };
}

export interface AssistantMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  response_type?: ChatResponseType;
  data?: AssistantResponseData;
  created_at: string;
}

export interface AssistantFormProps {
  initialValues?: Record<string, unknown>;
  options?: Record<string, AssistantOptionItem[]>;
  fieldErrors?: Record<string, string>;
  formError?: string | null;
  onSubmit: (formData: Record<string, unknown>) => void;
  onCancel?: () => void;
  pending?: boolean;
}
