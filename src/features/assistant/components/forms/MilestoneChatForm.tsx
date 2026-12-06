import React, { useId } from 'react';
import { DropdownSelect } from '@/components/forms/DropdownSelect';
import { FormField } from '@/components/forms/FormField';
import { TextAreaInput } from '@/components/forms/TextAreaInput';
import { TextInput } from '@/components/forms/TextInput';
import { ASSISTANT } from '@/constants/constants';
import { useAssistantFormState } from '../../hooks/useAssistantFormState';
import type { AssistantFormProps } from '../../types/assistant.types';
import { normalizeOptions } from '../../utils/formHelpers';
import {
  buildInitialMilestoneState,
  buildMilestonePayload,
  validateMilestoneForm,
} from '../../utils/formSchemas';
import { isFieldRequired } from '../../utils/requiredFields';
import { AssistantFormFrame } from './AssistantFormFrame';

const FORM_TYPE = ASSISTANT.FORM_TYPES.CREATE_MILESTONE;

export function MilestoneChatForm({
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
    buildInitialState: buildInitialMilestoneState,
    validate: validateMilestoneForm,
    buildPayload: buildMilestonePayload,
    fieldErrors,
    onSubmit,
  });

  const projects = normalizeOptions(options?.projects);
  const statuses = normalizeOptions(options?.statuses);
  const priorities = normalizeOptions(options?.priorities);

  return (
    <AssistantFormFrame
      title={ASSISTANT.FORM_TYPE_LABELS.create_milestone}
      formError={formError}
      pending={pending}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <FormField
        label={ASSISTANT.FORM_FIELD_LABELS.MILESTONE_NAME}
        htmlFor={`${idPrefix}-milestone_name`}
        required={isFieldRequired(FORM_TYPE, 'milestone_name')}
        error={errors.milestone_name}
      >
        <TextInput
          id={`${idPrefix}-milestone_name`}
          value={values.milestone_name}
          onChange={(e) => setFieldValue('milestone_name', e.target.value)}
          onBlur={() => handleBlur('milestone_name')}
          isInvalid={!!errors.milestone_name}
          required={isFieldRequired(FORM_TYPE, 'milestone_name')}
          aria-required={isFieldRequired(FORM_TYPE, 'milestone_name') ? 'true' : undefined}
          disabled={pending}
        />
      </FormField>

      <FormField label={ASSISTANT.FORM_FIELD_LABELS.PROJECT} htmlFor={`${idPrefix}-project_id`} error={errors.project_id}>
        <DropdownSelect
          inputId={`${idPrefix}-project_id`}
          options={projects}
          value={values.project_id}
          onChange={(e) => setFieldValue('project_id', e.value ?? null)}
          showClear
          disabled={pending}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormField label={ASSISTANT.FORM_FIELD_LABELS.STATUS} htmlFor={`${idPrefix}-status_id`} error={errors.status_id}>
          <DropdownSelect inputId={`${idPrefix}-status_id`} options={statuses} value={values.status_id} onChange={(e) => setFieldValue('status_id', e.value ?? null)} showClear disabled={pending} />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.PRIORITY} htmlFor={`${idPrefix}-priority_id`} error={errors.priority_id}>
          <DropdownSelect inputId={`${idPrefix}-priority_id`} options={priorities} value={values.priority_id} onChange={(e) => setFieldValue('priority_id', e.value ?? null)} showClear disabled={pending} />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.START_DATE} htmlFor={`${idPrefix}-start_date`} error={errors.start_date}>
          <TextInput id={`${idPrefix}-start_date`} type="date" value={values.start_date} onChange={(e) => setFieldValue('start_date', e.target.value)} onBlur={() => handleBlur('start_date')} isInvalid={!!errors.start_date} disabled={pending} />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.END_DATE} htmlFor={`${idPrefix}-end_date`} error={errors.end_date}>
          <TextInput id={`${idPrefix}-end_date`} type="date" value={values.end_date} onChange={(e) => setFieldValue('end_date', e.target.value)} onBlur={() => handleBlur('end_date')} isInvalid={!!errors.end_date} disabled={pending} />
        </FormField>
      </div>

      <FormField label={ASSISTANT.FORM_FIELD_LABELS.DESCRIPTION} htmlFor={`${idPrefix}-description`} error={errors.description}>
        <TextAreaInput id={`${idPrefix}-description`} rows={2} value={values.description} onChange={(e) => setFieldValue('description', e.target.value)} isInvalid={!!errors.description} disabled={pending} />
      </FormField>
    </AssistantFormFrame>
  );
}
