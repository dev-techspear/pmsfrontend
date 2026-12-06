import type { AssistantApiError, AssistantOptionItem } from '../types/assistant.types';

export interface NormalizedDropdownOption {
  id: string | number;
  name: string;
  project_id?: number;
}

export function normalizeOptions(items?: AssistantOptionItem[]): NormalizedDropdownOption[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => {
      const id = item.id ?? item.value ?? item.email ?? item.mail;
      if (id === undefined || id === null || id === '') return null;
      const name =
        item.name ??
        item.label ??
        item.display_name ??
        item.project_name ??
        item.task_name ??
        String(id);
      const rawProjectId = item.project_id;
      const project_id =
        typeof rawProjectId === 'number'
          ? rawProjectId
          : typeof rawProjectId === 'string' && rawProjectId !== ''
            ? Number(rawProjectId)
            : undefined;
      return {
        id: id as string | number,
        name: String(name),
        ...(project_id !== undefined && !Number.isNaN(project_id) ? { project_id } : {}),
      };
    })
    .filter((opt): opt is NormalizedDropdownOption => opt !== null);
}

export function filterOptionsByProject(
  items: AssistantOptionItem[] | undefined,
  projectId: unknown
): NormalizedDropdownOption[] {
  const normalized = normalizeOptions(items);
  if (projectId === undefined || projectId === null || projectId === '') {
    return normalized;
  }
  const numericProjectId = Number(projectId);
  if (Number.isNaN(numericProjectId)) return normalized;
  const hasScopedItems = normalized.some((item) => item.project_id !== undefined);
  if (!hasScopedItems) return normalized;
  return normalized.filter(
    (item) => item.project_id === undefined || item.project_id === numericProjectId
  );
}

export function readStringValue(source: Record<string, unknown> | undefined, key: string): string {
  const raw = source?.[key];
  if (raw === undefined || raw === null) return '';
  return String(raw);
}

export function readSelectValue(
  source: Record<string, unknown> | undefined,
  key: string
): string | number | null {
  const raw = source?.[key];
  if (raw === undefined || raw === null || raw === '') return null;
  if (typeof raw === 'number' || typeof raw === 'string') return raw;
  return null;
}

export function isEndDateBeforeStartDate(startDate: string, endDate: string): boolean {
  if (!startDate || !endDate) return false;
  const start = Date.parse(startDate);
  const end = Date.parse(endDate);
  if (Number.isNaN(start) || Number.isNaN(end)) return false;
  return end < start;
}

export function extractAssistantApiError(err: unknown): {
  message: string;
  fieldErrors: Record<string, string>;
} {
  if (err && typeof err === 'object' && 'fieldErrors' in err && 'message' in err) {
    const typed = err as { message: string; fieldErrors?: Record<string, string> };
    return {
      message: typed.message || 'Request failed. Please check your input.',
      fieldErrors: typed.fieldErrors ?? {},
    };
  }

  const maybeAxios = err as { response?: { data?: AssistantApiError } } | undefined;
  const apiErr =
    (err as AssistantApiError | undefined)?.error
      ? (err as AssistantApiError)
      : maybeAxios?.response?.data;

  const message = apiErr?.error?.message ?? 'Request failed. Please check your input.';
  const fieldErrors: Record<string, string> = {};
  for (const detail of apiErr?.error?.details ?? []) {
    if (detail.field && detail.message && !fieldErrors[detail.field]) {
      fieldErrors[detail.field] = detail.message;
    }
  }
  return { message, fieldErrors };
}
