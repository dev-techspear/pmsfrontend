import type React from 'react';
import { ASSISTANT } from '@/constants/constants';
import type { AssistantFormProps, AssistantFormType } from '../../types/assistant.types';
import { IssueChatForm } from './IssueChatForm';
import { MilestoneChatForm } from './MilestoneChatForm';
import { ProjectChatForm } from './ProjectChatForm';
import { TaskChatForm } from './TaskChatForm';
import { TaskListChatForm } from './TaskListChatForm';

export const ASSISTANT_FORM_REGISTRY: Record<
  AssistantFormType,
  React.ComponentType<AssistantFormProps>
> = {
  [ASSISTANT.FORM_TYPES.CREATE_TASK]: TaskChatForm,
  [ASSISTANT.FORM_TYPES.CREATE_TASKLIST]: TaskListChatForm,
  [ASSISTANT.FORM_TYPES.CREATE_PROJECT]: ProjectChatForm,
  [ASSISTANT.FORM_TYPES.CREATE_ISSUE]: IssueChatForm,
  [ASSISTANT.FORM_TYPES.CREATE_MILESTONE]: MilestoneChatForm,
};

export function getAssistantFormComponent(
  formType: string
): React.ComponentType<AssistantFormProps> | null {
  if (!Object.prototype.hasOwnProperty.call(ASSISTANT_FORM_REGISTRY, formType)) {
    return null;
  }
  return ASSISTANT_FORM_REGISTRY[formType as AssistantFormType];
}
