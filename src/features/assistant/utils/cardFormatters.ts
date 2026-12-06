import { ASSISTANT } from '@/constants/constants';
import type { AssistantCardKind } from '../types/assistant.types';

export interface FormattedCardItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  meta: string;
  href: string;
}

function readText(item: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const val = item[key];
    if (typeof val === 'string' && val.trim()) return val.trim();
    if (typeof val === 'number') return String(val);
  }
  return '';
}

export function getCardRoute(kind: AssistantCardKind, item: Record<string, unknown>): string {
  const id = item.id;
  const projectId = item.project_id;

  switch (kind) {
    case ASSISTANT.CARD_KINDS.PROJECTS:
      return id ? `${ASSISTANT.ITEM_ROUTES.PROJECTS}/${id}` : ASSISTANT.ITEM_ROUTES.PROJECTS;
    case ASSISTANT.CARD_KINDS.TASKS:
      return id ? `${ASSISTANT.ITEM_ROUTES.TASKS}/${id}` : ASSISTANT.ITEM_ROUTES.TASKS;
    case ASSISTANT.CARD_KINDS.TASK_LISTS:
      return projectId
        ? `${ASSISTANT.ITEM_ROUTES.PROJECTS}/${projectId}?tab=Tasks`
        : ASSISTANT.ITEM_ROUTES.TASKS;
    case ASSISTANT.CARD_KINDS.ISSUES:
      return id ? `${ASSISTANT.ITEM_ROUTES.ISSUES}/${id}` : ASSISTANT.ITEM_ROUTES.ISSUES;
    case ASSISTANT.CARD_KINDS.MILESTONES:
      return id ? `${ASSISTANT.ITEM_ROUTES.MILESTONES}/${id}` : ASSISTANT.ITEM_ROUTES.MILESTONES;
    case ASSISTANT.CARD_KINDS.TIME_LOGS:
      return ASSISTANT.ITEM_ROUTES.TIME_LOGS;
    default:
      return ASSISTANT.ITEM_ROUTES.PROJECTS;
  }
}

export function formatCardItem(
  kind: AssistantCardKind,
  item: Record<string, unknown>,
  index: number
): FormattedCardItem {
  const id = readText(item, ['id', 'public_id']) || `${kind}-${index}`;

  switch (kind) {
    case ASSISTANT.CARD_KINDS.PROJECTS:
      return {
        id,
        title: readText(item, ['project_name', 'name']) || ASSISTANT.LABELS.UNTITLED_ITEM,
        subtitle: readText(item, ['account_name', 'customer_name', 'public_id']),
        badge: readText(item, ['status', 'project_status_external']),
        meta: readText(item, ['expected_end_date', 'project_type']),
        href: getCardRoute(kind, item),
      };
    case ASSISTANT.CARD_KINDS.TASKS:
      return {
        id,
        title: readText(item, ['task_name', 'name']) || ASSISTANT.LABELS.UNTITLED_ITEM,
        subtitle: readText(item, ['project_name', 'task_list_name', 'public_id']),
        badge: readText(item, ['status', 'priority']),
        meta: readText(item, ['due_date', 'assignee_name']),
        href: getCardRoute(kind, item),
      };
    case ASSISTANT.CARD_KINDS.TASK_LISTS:
      return {
        id,
        title: readText(item, ['name', 'task_list_name']) || ASSISTANT.LABELS.UNTITLED_ITEM,
        subtitle: readText(item, ['project_name', 'description']),
        badge: readText(item, ['milestone_name']),
        meta: readText(item, ['task_count']),
        href: getCardRoute(kind, item),
      };
    case ASSISTANT.CARD_KINDS.ISSUES:
      return {
        id,
        title: readText(item, ['bug_name', 'title', 'name']) || ASSISTANT.LABELS.UNTITLED_ITEM,
        subtitle: readText(item, ['project_name', 'module', 'public_id']),
        badge: readText(item, ['severity', 'status']),
        meta: readText(item, ['due_date', 'assignee_name']),
        href: getCardRoute(kind, item),
      };
    case ASSISTANT.CARD_KINDS.MILESTONES:
      return {
        id,
        title: readText(item, ['milestone_name', 'name']) || ASSISTANT.LABELS.UNTITLED_ITEM,
        subtitle: readText(item, ['project_name', 'public_id']),
        badge: readText(item, ['status', 'priority']),
        meta: readText(item, ['end_date', 'due_date']),
        href: getCardRoute(kind, item),
      };
    case ASSISTANT.CARD_KINDS.TIME_LOGS:
      return {
        id,
        title: readText(item, ['task_name', 'project_name', 'description']) || ASSISTANT.LABELS.UNTITLED_ITEM,
        subtitle: readText(item, ['project_name', 'user_name']),
        badge: readText(item, ['hours']) ? `${readText(item, ['hours'])} h` : '',
        meta: readText(item, ['log_date', 'date']),
        href: getCardRoute(kind, item),
      };
    default:
      return {
        id,
        title: readText(item, ['name', 'title']) || ASSISTANT.LABELS.UNTITLED_ITEM,
        subtitle: '',
        badge: '',
        meta: '',
        href: getCardRoute(kind, item),
      };
  }
}

export function sliceCappedCards(
  kind: AssistantCardKind,
  items: Record<string, unknown>[] = [],
  hasMoreFlag?: boolean
): { cards: FormattedCardItem[]; hasMore: boolean } {
  const capped = items.slice(0, ASSISTANT.CARD_ITEM_LIMIT);
  return {
    cards: capped.map((item, idx) => formatCardItem(kind, item, idx)),
    hasMore: Boolean(hasMoreFlag) || items.length > ASSISTANT.CARD_ITEM_LIMIT,
  };
}

export function isConfirmationExpired(expiresAt: string, nowMs: number = Date.now()): boolean {
  const parsed = Date.parse(expiresAt);
  if (Number.isNaN(parsed)) return false;
  return nowMs >= parsed;
}

export function formatExpiryTime(expiresAt: string): string {
  const parsed = Date.parse(expiresAt);
  if (Number.isNaN(parsed)) return expiresAt;
  return new Date(parsed).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
