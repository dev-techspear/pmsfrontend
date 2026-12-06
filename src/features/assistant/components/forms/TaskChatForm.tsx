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
  buildInitialTaskState,
  buildTaskPayload,
  validateTaskForm,
} from '../../utils/formSchemas';
import { isFieldRequired } from '../../utils/requiredFields';
import { AssistantFormFrame } from './AssistantFormFrame';

const FORM_TYPE = ASSISTANT.FORM_TYPES.CREATE_TASK;

export function TaskChatForm({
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
    buildInitialState: buildInitialTaskState,
    validate: validateTaskForm,
    buildPayload: buildTaskPayload,
    fieldErrors,
    onSubmit,
  });

  const projects = normalizeOptions(options?.projects);
  const taskLists = filterOptionsByProject(options?.task_lists, values.project_id);
  const statuses = normalizeOptions(options?.statuses);
  const priorities = normalizeOptions(options?.priorities);
  const assignees = normalizeOptions(options?.users ?? options?.assignees);

  return (
    <AssistantFormFrame
      title={ASSISTANT.FORM_TYPE_LABELS.create_task}
      formError={formError}
      pending={pending}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <FormField
        label={ASSISTANT.FORM_FIELD_LABELS.TASK_NAME}
        htmlFor={`${idPrefix}-task_name`}
        required={isFieldRequired(FORM_TYPE, 'task_name')}
        error={errors.task_name}
      >
        <TextInput
          id={`${idPrefix}-task_name`}
          value={values.task_name}
          onChange={(e) => setFieldValue('task_name', e.target.value)}
          onBlur={() => handleBlur('task_name')}
          isInvalid={!!errors.task_name}
          required={isFieldRequired(FORM_TYPE, 'task_name')}
          aria-required={isFieldRequired(FORM_TYPE, 'task_name') ? 'true' : undefined}
          disabled={pending}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormField label={ASSISTANT.FORM_FIELD_LABELS.PROJECT} htmlFor={`${idPrefix}-project_id`} error={errors.project_id}>
          <DropdownSelect
            inputId={`${idPrefix}-project_id`}
            options={projects}
            value={values.project_id}
            onChange={(e) => {
              setFieldValue('project_id', e.value ?? null);
              setFieldValue('task_list_id', null);
            }}
            isInvalid={!!errors.project_id}
            showClear
            disabled={pending}
          />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.TASK_LIST} htmlFor={`${idPrefix}-task_list_id`} error={errors.task_list_id}>
          <DropdownSelect
            inputId={`${idPrefix}-task_list_id`}
            options={taskLists}
            value={values.task_list_id}
            onChange={(e) => setFieldValue('task_list_id', e.value ?? null)}
            isInvalid={!!errors.task_list_id}
            showClear
            disabled={pending || taskLists.length === 0}
          />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.STATUS} htmlFor={`${idPrefix}-status_id`} error={errors.status_id}>
          <DropdownSelect
            inputId={`${idPrefix}-status_id`}
            options={statuses}
            value={values.status_id}
            onChange={(e) => setFieldValue('status_id', e.value ?? null)}
            isInvalid={!!errors.status_id}
            showClear
            disabled={pending}
          />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.PRIORITY} htmlFor={`${idPrefix}-priority_id`} error={errors.priority_id}>
          <DropdownSelect
            inputId={`${idPrefix}-priority_id`}
            options={priorities}
            value={values.priority_id}
            onChange={(e) => setFieldValue('priority_id', e.value ?? null)}
            isInvalid={!!errors.priority_id}
            showClear
            disabled={pending}
          />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.ASSIGNEE} htmlFor={`${idPrefix}-assignee_id`} error={errors.assignee_id}>
          <DropdownSelect
            inputId={`${idPrefix}-assignee_id`}
            options={assignees}
            value={values.assignee_id}
            onChange={(e) => setFieldValue('assignee_id', e.value ?? null)}
            isInvalid={!!errors.assignee_id}
            showClear
            disabled={pending}
          />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.ESTIMATED_HOURS} htmlFor={`${idPrefix}-estimated_hours`} error={errors.estimated_hours}>
          <TextInput
            id={`${idPrefix}-estimated_hours`}
            type="number"
            step="0.5"
            min="0"
            value={values.estimated_hours}
            onChange={(e) => setFieldValue('estimated_hours', e.target.value)}
            onBlur={() => handleBlur('estimated_hours')}
            isInvalid={!!errors.estimated_hours}
            disabled={pending}
          />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.START_DATE} htmlFor={`${idPrefix}-start_date`} error={errors.start_date}>
          <TextInput
            id={`${idPrefix}-start_date`}
            type="date"
            value={values.start_date}
            onChange={(e) => setFieldValue('start_date', e.target.value)}
            onBlur={() => handleBlur('start_date')}
            isInvalid={!!errors.start_date}
            disabled={pending}
          />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.DUE_DATE} htmlFor={`${idPrefix}-due_date`} error={errors.due_date}>
          <TextInput
            id={`${idPrefix}-due_date`}
            type="date"
            value={values.due_date}
            onChange={(e) => setFieldValue('due_date', e.target.value)}
            onBlur={() => handleBlur('due_date')}
            isInvalid={!!errors.due_date}
            disabled={pending}
          />
        </FormField>
      </div>

      <FormField label={ASSISTANT.FORM_FIELD_LABELS.DESCRIPTION} htmlFor={`${idPrefix}-description`} error={errors.description}>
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
