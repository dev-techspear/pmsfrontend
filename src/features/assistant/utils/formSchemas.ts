import { ASSISTANT } from '@/constants/constants';
import {
  isEndDateBeforeStartDate,
  readSelectValue,
  readStringValue,
} from './formHelpers';

export interface TaskFormState {
  [key: string]: unknown;
  task_name: string;
  project_id: string | number | null;
  task_list_id: string | number | null;
  status_id: string | number | null;
  priority_id: string | number | null;
  assignee_id: string | number | null;
  start_date: string;
  due_date: string;
  estimated_hours: string;
  description: string;
}

export function buildInitialTaskState(prefill?: Record<string, unknown>): TaskFormState {
  return {
    task_name: readStringValue(prefill, 'task_name'),
    project_id: readSelectValue(prefill, 'project_id'),
    task_list_id: readSelectValue(prefill, 'task_list_id'),
    status_id: readSelectValue(prefill, 'status_id'),
    priority_id: readSelectValue(prefill, 'priority_id'),
    assignee_id: readSelectValue(prefill, 'assignee_id'),
    start_date: readStringValue(prefill, 'start_date'),
    due_date: readStringValue(prefill, 'due_date'),
    estimated_hours: readStringValue(prefill, 'estimated_hours'),
    description: readStringValue(prefill, 'description'),
  };
}

export function validateTaskForm(
  values: TaskFormState
): Partial<Record<keyof TaskFormState & string, string>> {
  const errs: Partial<Record<keyof TaskFormState & string, string>> = {};
  const trimmedName = values.task_name.trim();
  if (!trimmedName) {
    errs.task_name = ASSISTANT.FORM_VALIDATION.TASK_NAME_REQUIRED;
  } else if (trimmedName.length > ASSISTANT.LIMITS.TASK_NAME_MAX_LENGTH) {
    errs.task_name = ASSISTANT.FORM_VALIDATION.TASK_NAME_MAX;
  }
  if (values.estimated_hours && Number(values.estimated_hours) < 0) {
    errs.estimated_hours = ASSISTANT.FORM_VALIDATION.ESTIMATED_HOURS_INVALID;
  }
  if (isEndDateBeforeStartDate(values.start_date, values.due_date)) {
    errs.due_date = ASSISTANT.FORM_VALIDATION.DUE_BEFORE_START;
  }
  return errs;
}

export function buildTaskPayload(values: TaskFormState): Record<string, unknown> {
  return {
    task_name: values.task_name.trim(),
    ...(values.project_id !== null ? { project_id: Number(values.project_id) } : {}),
    ...(values.task_list_id !== null ? { task_list_id: Number(values.task_list_id) } : {}),
    ...(values.status_id !== null ? { status_id: Number(values.status_id) } : {}),
    ...(values.priority_id !== null ? { priority_id: Number(values.priority_id) } : {}),
    ...(values.assignee_id !== null ? { assignee_id: Number(values.assignee_id) } : {}),
    ...(values.start_date ? { start_date: values.start_date } : {}),
    ...(values.due_date ? { due_date: values.due_date } : {}),
    ...(values.estimated_hours ? { estimated_hours: Number(values.estimated_hours) } : {}),
    ...(values.description.trim() ? { description: values.description.trim() } : {}),
  };
}

export interface TaskListFormState {
  [key: string]: unknown;
  name: string;
  project_id: string | number | null;
  milestone_id: string | number | null;
  description: string;
}

export function buildInitialTaskListState(prefill?: Record<string, unknown>): TaskListFormState {
  return {
    name: readStringValue(prefill, 'name'),
    project_id: readSelectValue(prefill, 'project_id'),
    milestone_id: readSelectValue(prefill, 'milestone_id'),
    description: readStringValue(prefill, 'description'),
  };
}

export function validateTaskListForm(
  values: TaskListFormState
): Partial<Record<keyof TaskListFormState & string, string>> {
  const errs: Partial<Record<keyof TaskListFormState & string, string>> = {};
  if (!values.name.trim()) {
    errs.name = ASSISTANT.FORM_VALIDATION.TASKLIST_NAME_REQUIRED;
  }
  if (values.project_id === null || values.project_id === '') {
    errs.project_id = ASSISTANT.FORM_VALIDATION.PROJECT_REQUIRED;
  }
  return errs;
}

export function buildTaskListPayload(values: TaskListFormState): Record<string, unknown> {
  return {
    name: values.name.trim(),
    project_id: Number(values.project_id),
    ...(values.milestone_id !== null ? { milestone_id: Number(values.milestone_id) } : {}),
    ...(values.description.trim() ? { description: values.description.trim() } : {}),
  };
}
