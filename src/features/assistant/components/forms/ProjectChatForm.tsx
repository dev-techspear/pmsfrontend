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
  buildInitialProjectState,
  buildProjectPayload,
  validateProjectForm,
} from '../../utils/formSchemas';
import { AssistantFormFrame } from './AssistantFormFrame';

export function ProjectChatForm({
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
    buildInitialState: buildInitialProjectState,
    validate: validateProjectForm,
    buildPayload: buildProjectPayload,
    fieldErrors,
    onSubmit,
  });

  const billingModels = normalizeOptions(options?.billing_models);
  const projectTypes = normalizeOptions(options?.project_types);
  const statuses = normalizeOptions(options?.statuses);
  const priorities = normalizeOptions(options?.priorities);

  return (
    <AssistantFormFrame
      title={ASSISTANT.FORM_TYPE_LABELS.create_project}
      showRequiredNote
      formError={formError}
      pending={pending}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <FormField label={ASSISTANT.FORM_FIELD_LABELS.PROJECT_NAME} htmlFor={`${idPrefix}-project_name`} required error={errors.project_name}>
        <TextInput
          id={`${idPrefix}-project_name`}
          value={values.project_name}
          onChange={(e) => setFieldValue('project_name', e.target.value)}
          onBlur={() => handleBlur('project_name')}
          isInvalid={!!errors.project_name}
          required
          aria-required="true"
          disabled={pending}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormField label={ASSISTANT.FORM_FIELD_LABELS.ACCOUNT_NAME} htmlFor={`${idPrefix}-account_name`} required error={errors.account_name}>
          <TextInput
            id={`${idPrefix}-account_name`}
            value={values.account_name}
            onChange={(e) => setFieldValue('account_name', e.target.value)}
            onBlur={() => handleBlur('account_name')}
            isInvalid={!!errors.account_name}
            required
            aria-required="true"
            disabled={pending}
          />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.CUSTOMER_NAME} htmlFor={`${idPrefix}-customer_name`} required error={errors.customer_name}>
          <TextInput
            id={`${idPrefix}-customer_name`}
            value={values.customer_name}
            onChange={(e) => setFieldValue('customer_name', e.target.value)}
            onBlur={() => handleBlur('customer_name')}
            isInvalid={!!errors.customer_name}
            required
            aria-required="true"
            disabled={pending}
          />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.PROJECT_ID_SYNC} htmlFor={`${idPrefix}-project_id_sync`} required error={errors.project_id_sync}>
          <TextInput
            id={`${idPrefix}-project_id_sync`}
            value={values.project_id_sync}
            onChange={(e) => setFieldValue('project_id_sync', e.target.value)}
            onBlur={() => handleBlur('project_id_sync')}
            isInvalid={!!errors.project_id_sync}
            required
            aria-required="true"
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

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.BILLING_MODEL} htmlFor={`${idPrefix}-billing_model`} required error={errors.billing_model}>
          <DropdownSelect
            inputId={`${idPrefix}-billing_model`}
            options={billingModels}
            value={values.billing_model}
            onChange={(e) => setFieldValue('billing_model', e.value ?? null)}
            onBlur={() => handleBlur('billing_model')}
            isInvalid={!!errors.billing_model}
            aria-required="true"
            disabled={pending}
          />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.PROJECT_TYPE} htmlFor={`${idPrefix}-project_type`} required error={errors.project_type}>
          <DropdownSelect
            inputId={`${idPrefix}-project_type`}
            options={projectTypes}
            value={values.project_type}
            onChange={(e) => setFieldValue('project_type', e.value ?? null)}
            onBlur={() => handleBlur('project_type')}
            isInvalid={!!errors.project_type}
            aria-required="true"
            disabled={pending}
          />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.STATUS} htmlFor={`${idPrefix}-status_id`} error={errors.status_id}>
          <DropdownSelect inputId={`${idPrefix}-status_id`} options={statuses} value={values.status_id} onChange={(e) => setFieldValue('status_id', e.value ?? null)} showClear disabled={pending} />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.PRIORITY} htmlFor={`${idPrefix}-priority_id`} error={errors.priority_id}>
          <DropdownSelect inputId={`${idPrefix}-priority_id`} options={priorities} value={values.priority_id} onChange={(e) => setFieldValue('priority_id', e.value ?? null)} showClear disabled={pending} />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.EXPECTED_START_DATE} htmlFor={`${idPrefix}-expected_start_date`} error={errors.expected_start_date}>
          <TextInput id={`${idPrefix}-expected_start_date`} type="date" value={values.expected_start_date} onChange={(e) => setFieldValue('expected_start_date', e.target.value)} onBlur={() => handleBlur('expected_start_date')} isInvalid={!!errors.expected_start_date} disabled={pending} />
        </FormField>

        <FormField label={ASSISTANT.FORM_FIELD_LABELS.EXPECTED_END_DATE} htmlFor={`${idPrefix}-expected_end_date`} error={errors.expected_end_date}>
          <TextInput id={`${idPrefix}-expected_end_date`} type="date" value={values.expected_end_date} onChange={(e) => setFieldValue('expected_end_date', e.target.value)} onBlur={() => handleBlur('expected_end_date')} isInvalid={!!errors.expected_end_date} disabled={pending} />
        </FormField>
      </div>

      <FormField label={ASSISTANT.FORM_FIELD_LABELS.DESCRIPTION} htmlFor={`${idPrefix}-description`} error={errors.description}>
        <TextAreaInput id={`${idPrefix}-description`} rows={2} value={values.description} onChange={(e) => setFieldValue('description', e.target.value)} isInvalid={!!errors.description} disabled={pending} />
      </FormField>
    </AssistantFormFrame>
  );
}
