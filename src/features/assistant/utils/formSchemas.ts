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

export interface ProjectFormState {
  [key: string]: unknown;
  project_name: string;
  account_name: string;
  customer_name: string;
  project_id_sync: string;
  billing_model: string | number | null;
  project_type: string | number | null;
  status_id: string | number | null;
  priority_id: string | number | null;
  expected_start_date: string;
  expected_end_date: string;
  estimated_hours: string;
  description: string;
}

export function buildInitialProjectState(prefill?: Record<string, unknown>): ProjectFormState {
  return {
    project_name: readStringValue(prefill, 'project_name'),
    account_name: readStringValue(prefill, 'account_name'),
    customer_name: readStringValue(prefill, 'customer_name'),
    project_id_sync: readStringValue(prefill, 'project_id_sync'),
    billing_model: readSelectValue(prefill, 'billing_model'),
    project_type: readSelectValue(prefill, 'project_type'),
    status_id: readSelectValue(prefill, 'status_id'),
    priority_id: readSelectValue(prefill, 'priority_id'),
    expected_start_date: readStringValue(prefill, 'expected_start_date'),
    expected_end_date: readStringValue(prefill, 'expected_end_date'),
    estimated_hours: readStringValue(prefill, 'estimated_hours'),
    description: readStringValue(prefill, 'description'),
  };
}

export function validateProjectForm(
  values: ProjectFormState
): Partial<Record<keyof ProjectFormState & string, string>> {
  const errs: Partial<Record<keyof ProjectFormState & string, string>> = {};
  if (!values.project_name.trim()) errs.project_name = ASSISTANT.FORM_VALIDATION.PROJECT_NAME_REQUIRED;
  if (!values.account_name.trim()) errs.account_name = ASSISTANT.FORM_VALIDATION.ACCOUNT_NAME_REQUIRED;
  if (!values.customer_name.trim()) errs.customer_name = ASSISTANT.FORM_VALIDATION.CUSTOMER_NAME_REQUIRED;
  if (!values.project_id_sync.trim()) errs.project_id_sync = ASSISTANT.FORM_VALIDATION.PROJECT_SYNC_REQUIRED;
  if (!values.billing_model) errs.billing_model = ASSISTANT.FORM_VALIDATION.BILLING_MODEL_REQUIRED;
  if (!values.project_type) errs.project_type = ASSISTANT.FORM_VALIDATION.PROJECT_TYPE_REQUIRED;
  if (values.estimated_hours && Number(values.estimated_hours) < 0) {
    errs.estimated_hours = ASSISTANT.FORM_VALIDATION.ESTIMATED_HOURS_INVALID;
  }
  if (isEndDateBeforeStartDate(values.expected_start_date, values.expected_end_date)) {
    errs.expected_end_date = ASSISTANT.FORM_VALIDATION.END_BEFORE_START;
  }
  return errs;
}

export function buildProjectPayload(values: ProjectFormState): Record<string, unknown> {
  return {
    project_name: values.project_name.trim(),
    account_name: values.account_name.trim(),
    customer_name: values.customer_name.trim(),
    project_id_sync: values.project_id_sync.trim(),
    billing_model: String(values.billing_model),
    project_type: String(values.project_type),
    ...(values.status_id !== null ? { status_id: Number(values.status_id) } : {}),
    ...(values.priority_id !== null ? { priority_id: Number(values.priority_id) } : {}),
    ...(values.expected_start_date ? { expected_start_date: values.expected_start_date } : {}),
    ...(values.expected_end_date ? { expected_end_date: values.expected_end_date } : {}),
    ...(values.estimated_hours ? { estimated_hours: Number(values.estimated_hours) } : {}),
    ...(values.description.trim() ? { description: values.description.trim() } : {}),
  };
}

export interface IssueFormState {
  [key: string]: unknown;
  bug_name: string;
  project_id: string | number | null;
  milestone_id: string | number | null;
  status_id: string | number | null;
  severity_id: string | number | null;
  assignee_id: string | number | null;
  start_date: string;
  due_date: string;
  estimated_hours: string;
  description: string;
}

export function buildInitialIssueState(prefill?: Record<string, unknown>): IssueFormState {
  return {
    bug_name: readStringValue(prefill, 'bug_name'),
    project_id: readSelectValue(prefill, 'project_id'),
    milestone_id: readSelectValue(prefill, 'milestone_id'),
    status_id: readSelectValue(prefill, 'status_id'),
    severity_id: readSelectValue(prefill, 'severity_id'),
    assignee_id: readSelectValue(prefill, 'assignee_id'),
    start_date: readStringValue(prefill, 'start_date'),
    due_date: readStringValue(prefill, 'due_date'),
    estimated_hours: readStringValue(prefill, 'estimated_hours'),
    description: readStringValue(prefill, 'description'),
  };
}

export function validateIssueForm(
  values: IssueFormState
): Partial<Record<keyof IssueFormState & string, string>> {
  const errs: Partial<Record<keyof IssueFormState & string, string>> = {};
  const trimmed = values.bug_name.trim();
  if (!trimmed) {
    errs.bug_name = ASSISTANT.FORM_VALIDATION.BUG_NAME_REQUIRED;
  } else if (trimmed.length < ASSISTANT.LIMITS.BUG_NAME_MIN_LENGTH) {
    errs.bug_name = ASSISTANT.FORM_VALIDATION.BUG_NAME_MIN;
  }
  if (values.estimated_hours && Number(values.estimated_hours) < 0) {
    errs.estimated_hours = ASSISTANT.FORM_VALIDATION.ESTIMATED_HOURS_INVALID;
  }
  if (isEndDateBeforeStartDate(values.start_date, values.due_date)) {
    errs.due_date = ASSISTANT.FORM_VALIDATION.DUE_BEFORE_START;
  }
  return errs;
}

export function buildIssuePayload(values: IssueFormState): Record<string, unknown> {
  return {
    bug_name: values.bug_name.trim(),
    ...(values.project_id !== null ? { project_id: Number(values.project_id) } : {}),
    ...(values.milestone_id !== null ? { milestone_id: Number(values.milestone_id) } : {}),
    ...(values.status_id !== null ? { status_id: Number(values.status_id) } : {}),
    ...(values.severity_id !== null ? { severity_id: Number(values.severity_id) } : {}),
    ...(values.assignee_id !== null ? { assignee_id: Number(values.assignee_id) } : {}),
    ...(values.start_date ? { start_date: values.start_date } : {}),
    ...(values.due_date ? { due_date: values.due_date } : {}),
    ...(values.estimated_hours ? { estimated_hours: Number(values.estimated_hours) } : {}),
    ...(values.description.trim() ? { description: values.description.trim() } : {}),
  };
}

export interface MilestoneFormState {
  [key: string]: unknown;
  milestone_name: string;
  project_id: string | number | null;
  status_id: string | number | null;
  priority_id: string | number | null;
  start_date: string;
  end_date: string;
  description: string;
}

export function buildInitialMilestoneState(prefill?: Record<string, unknown>): MilestoneFormState {
  return {
    milestone_name: readStringValue(prefill, 'milestone_name'),
    project_id: readSelectValue(prefill, 'project_id'),
    status_id: readSelectValue(prefill, 'status_id'),
    priority_id: readSelectValue(prefill, 'priority_id'),
    start_date: readStringValue(prefill, 'start_date'),
    end_date: readStringValue(prefill, 'end_date'),
    description: readStringValue(prefill, 'description'),
  };
}

export function validateMilestoneForm(
  values: MilestoneFormState
): Partial<Record<keyof MilestoneFormState & string, string>> {
  const errs: Partial<Record<keyof MilestoneFormState & string, string>> = {};
  if (!values.milestone_name.trim()) {
    errs.milestone_name = ASSISTANT.FORM_VALIDATION.MILESTONE_NAME_REQUIRED;
  }
  if (isEndDateBeforeStartDate(values.start_date, values.end_date)) {
    errs.end_date = ASSISTANT.FORM_VALIDATION.END_BEFORE_START;
  }
  return errs;
}

export function buildMilestonePayload(values: MilestoneFormState): Record<string, unknown> {
  return {
    milestone_name: values.milestone_name.trim(),
    ...(values.project_id !== null ? { project_id: Number(values.project_id) } : {}),
    ...(values.status_id !== null ? { status_id: Number(values.status_id) } : {}),
    ...(values.priority_id !== null ? { priority_id: Number(values.priority_id) } : {}),
    ...(values.start_date ? { start_date: values.start_date } : {}),
    ...(values.end_date ? { end_date: values.end_date } : {}),
    ...(values.description.trim() ? { description: values.description.trim() } : {}),
  };
}
