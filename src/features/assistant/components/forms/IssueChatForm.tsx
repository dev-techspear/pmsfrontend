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
  buildInitialIssueState,
  buildIssuePayload,
  validateIssueForm,
} from '../../utils/formSchemas';
import { isFieldRequired } from '../../utils/requiredFields';
import { AssistantFormFrame } from './AssistantFormFrame';

const FORM_TYPE = ASSISTANT.FORM_TYPES.CREATE_ISSUE;

export function IssueChatForm({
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
    buildInitialState: buildInitialIssueState,
    validate: validateIssueForm,
    buildPayload: buildIssuePayload,
    fieldErrors,
    onSubmit,
  });

  const projects = normalizeOptions(options?.projects);
  const milestones = filterOptionsByProject(options?.milestones, values.project_id);
  const statuses = normalizeOptions(options?.statuses);
  const severities = normalizeOptions(options?.severities);
  const assignees = normalizeOptions(options?.users ?? options?.assignees);

  return (
    <AssistantFormFrame
      title={ASSISTANT.FORM_TYPE_LABELS.create_issue}
      formError={formError}
      pending={pending}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <FormField
        label={ASSISTANT.FORM_FIELD_LABELS.BUG_NAME}
        htmlFor={`${idPrefix}-bug_name`}
        required={isFieldRequired(FORM_TYPE, 'bug_name')}
        error={errors.bug_name}
      >
        <TextInput
          id={`${idPrefix}-bug_name`}
          value={values.bug_name}
          onChange={(e) => setFieldValue('bug_name', e.target.value)}
          onBlur={() => handleBlur('bug_name')}
          isInvalid={!!errors.bug_name}
          required={isFieldRequired(FORM_TYPE, 'bug_name')}
          aria-required={isFieldRequired(FORM_TYPE, 'bug_name') ? 'true' : undefined}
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
              setFieldValue('milestone_id', null);
            }}
            showClear
            disabled={pending}
          />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.MILESTONE} htmlFor={`${idPrefix}-milestone_id`} error={errors.milestone_id}>
          <DropdownSelect
            inputId={`${idPrefix}-milestone_id`}
            options={milestones}
            value={values.milestone_id}
            onChange={(e) => setFieldValue('milestone_id', e.value ?? null)}
            showClear
            disabled={pending || milestones.length === 0}
          />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.STATUS} htmlFor={`${idPrefix}-status_id`} error={errors.status_id}>
          <DropdownSelect inputId={`${idPrefix}-status_id`} options={statuses} value={values.status_id} onChange={(e) => setFieldValue('status_id', e.value ?? null)} showClear disabled={pending} />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.SEVERITY} htmlFor={`${idPrefix}-severity_id`} error={errors.severity_id}>
          <DropdownSelect inputId={`${idPrefix}-severity_id`} options={severities} value={values.severity_id} onChange={(e) => setFieldValue('severity_id', e.value ?? null)} showClear disabled={pending} />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.ASSIGNEE} htmlFor={`${idPrefix}-assignee_id`} error={errors.assignee_id}>
          <DropdownSelect inputId={`${idPrefix}-assignee_id`} options={assignees} value={values.assignee_id} onChange={(e) => setFieldValue('assignee_id', e.value ?? null)} showClear disabled={pending} />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.ESTIMATED_HOURS} htmlFor={`${idPrefix}-estimated_hours`} error={errors.estimated_hours}>
          <TextInput id={`${idPrefix}-estimated_hours`} type="number" step="0.5" min="0" value={values.estimated_hours} onChange={(e) => setFieldValue('estimated_hours', e.target.value)} onBlur={() => handleBlur('estimated_hours')} isInvalid={!!errors.estimated_hours} disabled={pending} />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.START_DATE} htmlFor={`${idPrefix}-start_date`} error={errors.start_date}>
          <TextInput id={`${idPrefix}-start_date`} type="date" value={values.start_date} onChange={(e) => setFieldValue('start_date', e.target.value)} onBlur={() => handleBlur('start_date')} isInvalid={!!errors.start_date} disabled={pending} />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.DUE_DATE} htmlFor={`${idPrefix}-due_date`} error={errors.due_date}>
          <TextInput id={`${idPrefix}-due_date`} type="date" value={values.due_date} onChange={(e) => setFieldValue('due_date', e.target.value)} onBlur={() => handleBlur('due_date')} isInvalid={!!errors.due_date} disabled={pending} />
        </FormField>
      </div>

      <FormField label={ASSISTANT.FORM_FIELD_LABELS.DESCRIPTION} htmlFor={`${idPrefix}-description`} error={errors.description}>
        <TextAreaInput id={`${idPrefix}-description`} rows={2} value={values.description} onChange={(e) => setFieldValue('description', e.target.value)} isInvalid={!!errors.description} disabled={pending} />
      </FormField>
    </AssistantFormFrame>
  );
}
