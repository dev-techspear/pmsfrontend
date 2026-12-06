import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ASSISTANT } from '@/constants/constants';
import { ASSISTANT_FORM_REGISTRY } from '../components/forms/formRegistry';
import {
  ASSISTANT_FORM_REQUIRED_FIELDS,
  type AssistantRequiredField,
} from '../utils/requiredFields';
import type { AssistantFormType } from '../types/assistant.types';

vi.mock('@/components/forms/DropdownSelect', () => ({
  DropdownSelect: ({
    inputId,
    value,
    onChange,
    disabled,
    'aria-required': ariaRequired,
  }: {
    inputId?: string;
    value?: string | number | null;
    onChange?: (e: { value: string | null }) => void;
    disabled?: boolean;
    'aria-required'?: boolean | 'true' | 'false';
  }) => (
    <select
      id={inputId}
      aria-required={ariaRequired === true || ariaRequired === 'true'}
      disabled={disabled}
      value={value == null ? '' : String(value)}
      onChange={(e) => onChange?.({ value: e.target.value || null })}
    >
      <option value="">—</option>
      <option value="1">Option 1</option>
    </select>
  ),
}));

const REQUIRED_ERROR_BY_FIELD: Record<string, string> = {
  task_name: ASSISTANT.FORM_VALIDATION.TASK_NAME_REQUIRED,
  name: ASSISTANT.FORM_VALIDATION.TASKLIST_NAME_REQUIRED,
  project_id: ASSISTANT.FORM_VALIDATION.PROJECT_REQUIRED,
  project_name: ASSISTANT.FORM_VALIDATION.PROJECT_NAME_REQUIRED,
  account_name: ASSISTANT.FORM_VALIDATION.ACCOUNT_NAME_REQUIRED,
  customer_name: ASSISTANT.FORM_VALIDATION.CUSTOMER_NAME_REQUIRED,
  project_id_sync: ASSISTANT.FORM_VALIDATION.PROJECT_SYNC_REQUIRED,
  billing_model: ASSISTANT.FORM_VALIDATION.BILLING_MODEL_REQUIRED,
  project_type: ASSISTANT.FORM_VALIDATION.PROJECT_TYPE_REQUIRED,
  bug_name: ASSISTANT.FORM_VALIDATION.BUG_NAME_REQUIRED,
  milestone_name: ASSISTANT.FORM_VALIDATION.MILESTONE_NAME_REQUIRED,
};

function labelHasAsterisk(label: string): boolean {
  const nodes = screen.getAllByText((_, element) => {
    if (!element || element.tagName.toLowerCase() !== 'label') return false;
    return (element.textContent ?? '').replace(/\s+/g, ' ').includes(label);
  });
  return nodes.some((node) => (node.textContent ?? '').includes('*'));
}

describe.each(Object.keys(ASSISTANT_FORM_REQUIRED_FIELDS) as AssistantFormType[])(
  'assistant form %s required fields',
  (formType) => {
    const requiredFields: readonly AssistantRequiredField[] =
      ASSISTANT_FORM_REQUIRED_FIELDS[formType];
    const FormComponent = ASSISTANT_FORM_REGISTRY[formType];

    it('shows an asterisk on every required field label from the form definition', () => {
      render(<FormComponent onSubmit={vi.fn()} />);
      expect(requiredFields.length).toBeGreaterThan(0);
      for (const field of requiredFields) {
        expect(labelHasAsterisk(field.label)).toBe(true);
      }
    });

    it('shows each required-field error when submitting empty', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(<FormComponent onSubmit={onSubmit} />);

      await user.click(screen.getByRole('button', { name: ASSISTANT.LABELS.SUBMIT_BUTTON }));

      expect(onSubmit).not.toHaveBeenCalled();
      for (const field of requiredFields) {
        const expected = REQUIRED_ERROR_BY_FIELD[field.name];
        expect(expected).toBeTruthy();
        expect(screen.getByText(expected)).toBeInTheDocument();
      }
    });
  }
);
