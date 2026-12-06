import React, { useId } from 'react';
import { DropdownSelect } from '@/components/forms/DropdownSelect';
import { FormField } from '@/components/forms/FormField';
import { TextAreaInput } from '@/components/forms/TextAreaInput';
import { TextInput } from '@/components/forms/TextInput';
import { ASSISTANT } from '@/constants/constants';
import { useAssistantFormState } from '../../hooks/useAssistantFormState';
import type { AssistantFormProps } from '../../types/assistant.types';
import { filterOptionsByProject, normalizeOptions } from '../../utils/formHelpers';
import {
  buildInitialTaskListState,
  buildTaskListPayload,
  validateTaskListForm,
} from '../../utils/formSchemas';
import { isFieldRequired } from '../../utils/requiredFields';
import { AssistantFormFrame } from './AssistantFormFrame';

const FORM_TYPE = ASSISTANT.FORM_TYPES.CREATE_TASKLIST;

export function TaskListChatForm({
  initialValues,
  options,
  fieldErrors,
  formError,
  onSubmit,
  onCancel,
  pending = false,
}: AssistantFormProps) {
  const idPrefix = useId();
  const { values, errors, setFieldValue, handleBlur, handleSubmit } = useAssistantFormState({
    initialValues,
    buildInitialState: buildInitialTaskListState,
    validate: validateTaskListForm,
    buildPayload: buildTaskListPayload,
    fieldErrors,
    onSubmit,
  });

  const projects = normalizeOptions(options?.projects);
  const milestones = filterOptionsByProject(options?.milestones, values.project_id);

  return (
    <AssistantFormFrame
      title={ASSISTANT.FORM_TYPE_LABELS.create_tasklist}
      formError={formError}
      pending={pending}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <FormField
        label={ASSISTANT.FORM_FIELD_LABELS.TASK_LIST_NAME}
        htmlFor={`${idPrefix}-name`}
        required={isFieldRequired(FORM_TYPE, 'name')}
        error={errors.name}
      >
        <TextInput
          id={`${idPrefix}-name`}
          value={values.name}
          onChange={(e) => setFieldValue('name', e.target.value)}
          onBlur={() => handleBlur('name')}
          isInvalid={!!errors.name}
          required={isFieldRequired(FORM_TYPE, 'name')}
          aria-required={isFieldRequired(FORM_TYPE, 'name') ? 'true' : undefined}
          disabled={pending}
        />
      </FormField>

      <FormField
        label={ASSISTANT.FORM_FIELD_LABELS.PROJECT}
        htmlFor={`${idPrefix}-project_id`}
        required={isFieldRequired(FORM_TYPE, 'project_id')}
        error={errors.project_id}
      >
        <DropdownSelect
          inputId={`${idPrefix}-project_id`}
          options={projects}
          value={values.project_id}
          onChange={(e) => {
            setFieldValue('project_id', e.value ?? null);
            setFieldValue('milestone_id', null);
          }}
          onBlur={() => handleBlur('project_id')}
          isInvalid={!!errors.project_id}
          aria-required={isFieldRequired(FORM_TYPE, 'project_id') ? 'true' : undefined}
          disabled={pending}
        />
      </FormField>

      <FormField
        label={ASSISTANT.FORM_FIELD_LABELS.MILESTONE}
        htmlFor={`${idPrefix}-milestone_id`}
        error={errors.milestone_id}
      >
        <DropdownSelect
          inputId={`${idPrefix}-milestone_id`}
          options={milestones}
          value={values.milestone_id}
          onChange={(e) => setFieldValue('milestone_id', e.value ?? null)}
          isInvalid={!!errors.milestone_id}
          showClear
          disabled={pending || milestones.length === 0}
        />
      </FormField>

      <FormField
        label={ASSISTANT.FORM_FIELD_LABELS.DESCRIPTION}
        htmlFor={`${idPrefix}-description`}
        error={errors.description}
      >
        <TextAreaInput
          id={`${idPrefix}-description`}
          rows={2}
          value={values.description}
          onChange={(e) => setFieldValue('description', e.target.value)}
          isInvalid={!!errors.description}
          disabled={pending}
        />
      </FormField>
    </AssistantFormFrame>
  );
}
