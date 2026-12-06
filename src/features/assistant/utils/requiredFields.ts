import { ASSISTANT } from '@/constants/constants';
import type { AssistantFormType } from '../types/assistant.types';

export interface AssistantRequiredField {
  name: string;
  label: string;
}

/** Required fields per form — forms and tests share this definition. */
export const ASSISTANT_FORM_REQUIRED_FIELDS: Record<
  AssistantFormType,
  readonly AssistantRequiredField[]
> = {
  [ASSISTANT.FORM_TYPES.CREATE_TASK]: [
    { name: 'task_name', label: ASSISTANT.FORM_FIELD_LABELS.TASK_NAME },
  ],
  [ASSISTANT.FORM_TYPES.CREATE_TASKLIST]: [
    { name: 'name', label: ASSISTANT.FORM_FIELD_LABELS.TASK_LIST_NAME },
    { name: 'project_id', label: ASSISTANT.FORM_FIELD_LABELS.PROJECT },
  ],
  [ASSISTANT.FORM_TYPES.CREATE_PROJECT]: [
    { name: 'project_name', label: ASSISTANT.FORM_FIELD_LABELS.PROJECT_NAME },
    { name: 'account_name', label: ASSISTANT.FORM_FIELD_LABELS.ACCOUNT_NAME },
    { name: 'customer_name', label: ASSISTANT.FORM_FIELD_LABELS.CUSTOMER_NAME },
    { name: 'project_id_sync', label: ASSISTANT.FORM_FIELD_LABELS.PROJECT_ID_SYNC },
    { name: 'billing_model', label: ASSISTANT.FORM_FIELD_LABELS.BILLING_MODEL },
    { name: 'project_type', label: ASSISTANT.FORM_FIELD_LABELS.PROJECT_TYPE },
  ],
  [ASSISTANT.FORM_TYPES.CREATE_ISSUE]: [
    { name: 'bug_name', label: ASSISTANT.FORM_FIELD_LABELS.BUG_NAME },
  ],
  [ASSISTANT.FORM_TYPES.CREATE_MILESTONE]: [
    { name: 'milestone_name', label: ASSISTANT.FORM_FIELD_LABELS.MILESTONE_NAME },
  ],
};

export function isFieldRequired(formType: AssistantFormType, fieldName: string): boolean {
  return ASSISTANT_FORM_REQUIRED_FIELDS[formType].some((field) => field.name === fieldName);
}
