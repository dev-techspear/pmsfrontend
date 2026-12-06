import { describe, expect, it } from 'vitest';
import { ASSISTANT } from '@/constants/constants';
import { ASSISTANT_FORM_REGISTRY } from '../components/forms/formRegistry';

describe('assistant form registry', () => {
  it('lists exactly the five create form types', () => {
    const keys = Object.keys(ASSISTANT_FORM_REGISTRY).sort();
    expect(keys).toEqual(
      [
        ASSISTANT.FORM_TYPES.CREATE_ISSUE,
        ASSISTANT.FORM_TYPES.CREATE_MILESTONE,
        ASSISTANT.FORM_TYPES.CREATE_PROJECT,
        ASSISTANT.FORM_TYPES.CREATE_TASK,
        ASSISTANT.FORM_TYPES.CREATE_TASKLIST,
      ].sort()
    );
    expect(keys).toHaveLength(5);
  });
});
