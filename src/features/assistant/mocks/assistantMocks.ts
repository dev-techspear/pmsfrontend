import { ASSISTANT } from '@/constants/constants';
import type { AssistantApiError, AssistantOptionItem, ChatRequest, ChatResponse } from '../types/assistant.types';

const MOCK_SESSION_ID = 101;

const MOCK_PROJECTS = [
  { id: 1, project_name: 'Techspear PMS Modernization', name: 'Techspear PMS Modernization', account_name: 'Techspear Internal', status: 'In Progress', expected_end_date: '2026-12-31' },
  { id: 2, project_name: 'Spear AI Assistant Rollout', name: 'Spear AI Assistant Rollout', account_name: 'Techspear AI', status: 'Open', expected_end_date: '2027-01-15' },
  { id: 3, project_name: 'Customer Portal Revamp', name: 'Customer Portal Revamp', account_name: 'Acme Corp', status: 'Active', expected_end_date: '2027-02-01' },
  { id: 4, project_name: 'Storage Hub Integration', name: 'Storage Hub Integration', account_name: 'Techspear Core', status: 'Planning', expected_end_date: '2027-02-20' },
  { id: 5, project_name: 'SIMS Payroll Connector', name: 'SIMS Payroll Connector', account_name: 'Techspear HR', status: 'Completed', expected_end_date: '2026-11-30' },
  { id: 6, project_name: 'Extra Overflow Project', name: 'Extra Overflow Project', account_name: 'Overflow Inc', status: 'Open', expected_end_date: '2027-03-01' },
];

const MOCK_TASKS = [
  { id: 101, task_name: 'Build assistant shell & launcher accessibility', project_name: 'Techspear PMS Modernization', status: 'In Progress', due_date: '2026-12-05' },
  { id: 102, task_name: 'Verify card routing & plain-text XSS escaping', project_name: 'Spear AI Assistant Rollout', status: 'Open', due_date: '2026-12-07' },
  { id: 103, task_name: 'Review brand contrast tokens across light and dark modes', project_name: 'Techspear PMS Modernization', status: 'In Review', due_date: '2026-12-10' },
];

const MOCK_TASK_LISTS = [
  { id: 11, name: 'Sprint 14 — Assistant UI', project_id: 1, project_name: 'Techspear PMS Modernization', milestone_name: 'Beta Release' },
  { id: 12, name: 'QA & Accessibility Audit', project_id: 2, project_name: 'Spear AI Assistant Rollout', milestone_name: 'GA Launch' },
];

const MOCK_ISSUES = [
  { id: 201, bug_name: 'Launcher overlaps send button at 375px phone viewport', project_name: 'Techspear PMS Modernization', severity: 'High', due_date: '2026-12-04' },
  { id: 202, bug_name: 'Tooltip contrast in dark slate theme', project_name: 'Customer Portal Revamp', severity: 'Medium', due_date: '2026-12-09' },
];

const MOCK_MILESTONES = [
  { id: 301, milestone_name: 'Assistant UI Beta', name: 'Assistant UI Beta', project_id: 2, project_name: 'Spear AI Assistant Rollout', status: 'Open', end_date: '2026-12-15' },
  { id: 302, milestone_name: 'Production Readiness Sign-off', name: 'Production Readiness Sign-off', project_id: 1, project_name: 'Techspear PMS Modernization', status: 'In Progress', end_date: '2026-12-30' },
];

const MOCK_TIME_LOGS = [
  { id: 401, task_name: 'Implement AssistantMessage plain-text renderer', project_name: 'Techspear PMS Modernization', hours: 2.5, log_date: '2026-12-01' },
  { id: 402, task_name: 'Verify keyboard focus & Escape handling', project_name: 'Techspear PMS Modernization', hours: 1.5, log_date: '2026-12-02' },
];

const MOCK_FORM_OPTIONS: Record<string, AssistantOptionItem[]> = {
  projects: MOCK_PROJECTS,
  task_lists: MOCK_TASK_LISTS,
  milestones: MOCK_MILESTONES,
  statuses: [
    { id: 1, name: 'Open' },
    { id: 2, name: 'In Progress' },
    { id: 3, name: 'In Review' },
  ],
  priorities: [
    { id: 1, name: 'Low' },
    { id: 2, name: 'Medium' },
    { id: 3, name: 'High' },
    { id: 4, name: 'Critical' },
  ],
  severities: [
    { id: 1, name: 'Low' },
    { id: 2, name: 'Normal' },
    { id: 3, name: 'High' },
    { id: 4, name: 'Critical' },
  ],
  billing_models: [
    { id: 'T&M', name: 'Time & Materials (T&M)' },
    { id: 'Fixed', name: 'Fixed Bid' },
    { id: 'Retainer', name: 'Retainer' },
  ],
  project_types: [
    { id: 'external', name: 'External' },
    { id: 'internal', name: 'Internal' },
  ],
  users: [
    { id: 10, name: 'Asha Menon', email: 'asha@techspear.in' },
    { id: 11, name: 'Rohan Nair', email: 'rohan@techspear.in' },
  ],
};

function handleMockFormSubmit(formData: Record<string, unknown>): ChatResponse {
  const title = String(
    formData.task_name ?? formData.name ?? formData.project_name ?? formData.bug_name ?? formData.milestone_name ?? ''
  ).trim();
  if (title.toLowerCase().includes('error') || title.toLowerCase().includes('duplicate')) {
    const field =
      formData.task_name !== undefined
        ? 'task_name'
        : formData.project_name !== undefined
          ? 'project_name'
          : formData.bug_name !== undefined
            ? 'bug_name'
            : formData.milestone_name !== undefined
              ? 'milestone_name'
              : 'name';
    const err: AssistantApiError = {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Server validation rejected this submission.',
        details: [{ field, message: 'An item with this name already exists.' }],
      },
    };
    throw err;
  }

  const formType = String(formData.form_type ?? ASSISTANT.FORM_TYPES.CREATE_TASK);
  const summary = Object.entries(formData)
    .filter(([key, val]) => key !== 'form_type' && val !== undefined && val !== '')
    .slice(0, 5)
    .map(([key, val]) => ({ label: key.replace(/_/g, ' '), value: String(val) }));

  return {
    session_id: MOCK_SESSION_ID,
    response_type: ASSISTANT.RESPONSE_TYPES.CONFIRMATION,
    response: 'Please review and confirm to create this record:',
    data: {
      operation_id: `op-form-${Date.now()}`,
      form_type: formType,
      summary,
      expires_at: new Date(Date.now() + 5 * 60_000).toISOString(),
    },
  };
}

export async function getMockAssistantResponse(request: ChatRequest): Promise<ChatResponse> {
  await new Promise((resolve) => setTimeout(resolve, ASSISTANT.MOCK_DELAY_MS));

  if (request.action === ASSISTANT.ACTIONS.SUBMIT_FORM && request.form_data) {
    return handleMockFormSubmit(request.form_data);
  }
  if (request.action === ASSISTANT.ACTIONS.CONFIRM) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.CHAT,
      response: `Confirmed operation ${request.operation_id ?? ''}. The mocked record action is complete.`,
      data: null,
    };
  }
  if (request.action === ASSISTANT.ACTIONS.CANCEL) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.CHAT,
      response: `Cancelled operation ${request.operation_id ?? ''}. Nothing was created.`,
      data: null,
    };
  }

  const text = request.message.trim().toLowerCase();

  if (text.includes('unknown form')) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.FORM,
      response: 'Testing unknown form fallback:',
      data: {
        form_type: 'unknown_widget',
        prefill: {},
        options: {},
      },
    };
  }

  if (text.includes('create') && text.includes('project')) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.FORM,
      response: 'Fill in the project details below:',
      data: {
        form_type: ASSISTANT.FORM_TYPES.CREATE_PROJECT,
        prefill: { billing_model: 'T&M', project_type: 'external' },
        options: MOCK_FORM_OPTIONS,
      },
    };
  }

  if (text.includes('create') && (text.includes('issue') || text.includes('defect') || text.includes('bug'))) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.FORM,
      response: 'Fill in the issue details below:',
      data: {
        form_type: ASSISTANT.FORM_TYPES.CREATE_ISSUE,
        prefill: { project_id: 1, severity_id: 3 },
        options: MOCK_FORM_OPTIONS,
      },
    };
  }

  if (text.includes('create') && text.includes('milestone')) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.FORM,
      response: 'Fill in the milestone details below:',
      data: {
        form_type: ASSISTANT.FORM_TYPES.CREATE_MILESTONE,
        prefill: { project_id: 1 },
        options: MOCK_FORM_OPTIONS,
      },
    };
  }

  if (text.includes('create') && (text.includes('task list') || text.includes('tasklist'))) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.FORM,
      response: 'Fill in the task list details below:',
      data: {
        form_type: ASSISTANT.FORM_TYPES.CREATE_TASKLIST,
        prefill: { project_id: 1 },
        options: MOCK_FORM_OPTIONS,
      },
    };
  }

  if (text.includes('create') && text.includes('task')) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.FORM,
      response: 'Fill in the task details below:',
      data: {
        form_type: ASSISTANT.FORM_TYPES.CREATE_TASK,
        prefill: { project_id: 1, priority_id: 3 },
        options: MOCK_FORM_OPTIONS,
      },
    };
  }

  if (text.includes('script') || text.includes('xss') || text.includes('<')) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.CHAT,
      response: 'Untrusted output check: <script>alert("xss")</script> <b>must render as plain text</b>.',
      data: null,
    };
  }

  if (text.includes('long')) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.CHAT,
      response:
        'Long response check: ' +
        'SupercalifragilisticexpialidociousTokenWithoutSpaces_1234567890_ABCDEFGHIJKLMNOPQRSTUVWXYZ '.repeat(3) +
        'followed by multiple wrapped sentences so we can confirm the assistant bubble and mobile layout never overflow horizontally at 375px width.',
      data: null,
    };
  }

  if (text.includes('expired')) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.CONFIRMATION,
      response: 'This pending operation already passed its expiry window:',
      data: {
        operation_id: 'op-expired-001',
        form_type: ASSISTANT.FORM_TYPES.CREATE_TASK,
        summary: [
          { label: 'Task Name', value: 'Expired demo task' },
          { label: 'Project', value: 'Techspear PMS Modernization' },
        ],
        expires_at: new Date(Date.now() - 120_000).toISOString(),
      },
    };
  }

  if (text.includes('confirm')) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.CONFIRMATION,
      response: 'Review the details below and confirm or cancel:',
      data: {
        operation_id: `op-demo-${Date.now()}`,
        form_type: ASSISTANT.FORM_TYPES.CREATE_TASK,
        summary: [
          { label: 'Task Name', value: 'Audit accessibility focus order across PMS Assistant' },
          { label: 'Project', value: 'Techspear PMS Modernization' },
          { label: 'Priority', value: 'High' },
          { label: 'Due Date', value: '2026-12-10' },
        ],
        expires_at: new Date(Date.now() + 5 * 60_000).toISOString(),
      },
    };
  }

  if (text.includes('empty')) {
    return {
      session_id: MOCK_SESSION_ID,
      response_type: ASSISTANT.RESPONSE_TYPES.CHAT,
      response: 'Checked your workspace for matching tasks:',
      data: { kind: ASSISTANT.CARD_KINDS.TASKS, items: [], has_more: false },
    };
  }
  if (text.includes('task list') || text.includes('tasklist')) {
    return { session_id: MOCK_SESSION_ID, response_type: ASSISTANT.RESPONSE_TYPES.CHAT, response: 'Here are the task lists I found:', data: { kind: ASSISTANT.CARD_KINDS.TASK_LISTS, items: MOCK_TASK_LISTS, has_more: false } };
  }
  if (text.includes('issue') || text.includes('defect') || text.includes('bug')) {
    return { session_id: MOCK_SESSION_ID, response_type: ASSISTANT.RESPONSE_TYPES.CHAT, response: 'Here are your open issues:', data: { kind: ASSISTANT.CARD_KINDS.ISSUES, items: MOCK_ISSUES, has_more: false } };
  }
  if (text.includes('milestone')) {
    return { session_id: MOCK_SESSION_ID, response_type: ASSISTANT.RESPONSE_TYPES.CHAT, response: 'Here are upcoming milestones:', data: { kind: ASSISTANT.CARD_KINDS.MILESTONES, items: MOCK_MILESTONES, has_more: false } };
  }
  if (text.includes('time')) {
    return { session_id: MOCK_SESSION_ID, response_type: ASSISTANT.RESPONSE_TYPES.CHAT, response: 'Here are your recent time logs:', data: { kind: ASSISTANT.CARD_KINDS.TIME_LOGS, items: MOCK_TIME_LOGS, has_more: false } };
  }
  if (text.includes('project')) {
    return { session_id: MOCK_SESSION_ID, response_type: ASSISTANT.RESPONSE_TYPES.CHAT, response: 'Here are active projects matching your scope:', data: { kind: ASSISTANT.CARD_KINDS.PROJECTS, items: MOCK_PROJECTS, has_more: true } };
  }
  if (text.includes('task')) {
    return { session_id: MOCK_SESSION_ID, response_type: ASSISTANT.RESPONSE_TYPES.CHAT, response: 'Here are your open tasks:', data: { kind: ASSISTANT.CARD_KINDS.TASKS, items: MOCK_TASKS, has_more: false } };
  }

  return {
    session_id: MOCK_SESSION_ID,
    response_type: ASSISTANT.RESPONSE_TYPES.CHAT,
    response: `Plain text reply for: "${request.message.trim()}"`,
    data: null,
  };
}
