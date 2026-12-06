/**
 * Numbers behind the project dashboard's "Schedule and workload" section.
 * Pure functions (no React, no network) so they can be checked on their own.
 */

export const WEEKS_SHOWN = 12;
export const DUE_SOON_DAYS = 7;
export const MAX_LISTS_SHOWN = 8;
export const NO_LIST_LABEL = 'No task list';
export const OTHER_LISTS_LABEL = 'Other lists';
export const LATER_LABEL = 'Later';

/** Status labels (lower case) that mean the work is finished or dropped. */
const DONE_STATUSES = ['completed', 'closed', 'done'];
const DROPPED_STATUSES = ['cancelled', 'canceled'];
/** Workflow order for the status bars; any other status follows in the order first seen. */
export const STATUS_ORDER = ['Open', 'In Progress', 'In Review', 'On Hold', 'Completed', 'Cancelled'];

export interface StatusCount { status: string; count: number }
export interface WeekBucket { key: string; label: string; tasks: number; hours: number }
export interface ListProgress { name: string; done: number; total: number }

export interface ProjectInsights {
    totalTasks: number;
    openTasks: number;
    overdue: number;
    dueSoon: number;
    unscheduled: number;
    unassigned: number;
    remainingHours: number;
    plannedFinish: string | null;
    byStatus: StatusCount[];
    weekly: WeekBucket[];
    byList: ListProgress[];
}

const DAY_MS = 86_400_000;

/** 'YYYY-MM-DD' from an API date such as '2026-12-21T00:00:00'. The text is used as is: no time-zone shift. */
export function dayOf(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    const m = /^(\d{4}-\d{2}-\d{2})/.exec(value);
    return m ? m[1] : null;
}

export function todayText(now: Date = new Date()): string {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

function dayNumber(day: string): number {
    const [y, m, d] = day.split('-').map(Number);
    return Date.UTC(y, m - 1, d) / DAY_MS;
}

function fromDayNumber(n: number): string {
    return new Date(n * DAY_MS).toISOString().slice(0, 10);
}

/** Monday of the week that holds `day`. */
export function weekStart(day: string): string {
    const n = dayNumber(day);
    const weekday = (new Date(n * DAY_MS).getUTCDay() + 6) % 7; // Monday = 0
    return fromDayNumber(n - weekday);
}

function statusLabel(t: any): string {
    const s = t?.status_master ?? t?.status;
    if (!s) return 'No status';
    if (typeof s === 'string') return s;
    return s.label ?? s.name ?? s.value ?? 'No status';
}

const isDone = (label: string) => DONE_STATUSES.includes(label.toLowerCase());
const isDropped = (label: string) => DROPPED_STATUSES.includes(label.toLowerCase());

function hoursOf(t: any): number {
    const h = Number(t?.estimated_hours);
    return Number.isFinite(h) && h > 0 ? h : 0;
}

function hasAssignee(t: any): boolean {
    return Boolean(t?.assignee_id || t?.assignee || (Array.isArray(t?.assignees) && t.assignees.length > 0));
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function shortDate(day: string): string {
    const [, m, d] = day.split('-').map(Number);
    return `${d} ${SHORT_MONTHS[m - 1]}`;
}

export function computeProjectInsights(tasks: any[], today: string = todayText()): ProjectInsights {
    const todayNum = dayNumber(today);
    const open = tasks.filter(t => {
        const s = statusLabel(t);
        return !isDone(s) && !isDropped(s);
    });

    let overdue = 0, dueSoon = 0, unscheduled = 0, unassigned = 0, remainingHours = 0;
    let plannedFinish: string | null = null;
    for (const t of open) {
        const due = dayOf(t.due_date);
        if (!due) unscheduled++;
        else {
            const diff = dayNumber(due) - todayNum;
            if (diff < 0) overdue++;
            else if (diff <= DUE_SOON_DAYS) dueSoon++;
            if (!plannedFinish || due > plannedFinish) plannedFinish = due;
        }
        if (!hasAssignee(t)) unassigned++;
        remainingHours += hoursOf(t);
    }

    // status bars, in workflow order, then anything else in the order it first appears
    const counts = new Map<string, number>();
    for (const t of tasks) counts.set(statusLabel(t), (counts.get(statusLabel(t)) ?? 0) + 1);
    const known = STATUS_ORDER.filter(s => counts.has(s));
    const extra = [...counts.keys()].filter(s => !STATUS_ORDER.includes(s));
    const byStatus = [...known, ...extra].map(status => ({ status, count: counts.get(status)! }));

    // workload by week: open, on-time work, WEEKS_SHOWN weeks from the first week that has any, then "Later".
    // (A project whose work starts in six weeks would otherwise open with six empty columns.)
    const onTime = open.map(t => dayOf(t.due_date)).filter((d): d is string => d !== null && dayNumber(d) >= todayNum);
    const earliest = onTime.reduce<string | null>((min, d) => (min === null || d < min ? d : min), null);
    const firstWeek = dayNumber(weekStart(earliest ?? today));
    const weekly: WeekBucket[] = Array.from({ length: WEEKS_SHOWN }, (_, i) => {
        const start = fromDayNumber(firstWeek + i * 7);
        return { key: start, label: shortDate(start), tasks: 0, hours: 0 };
    });
    const later: WeekBucket = { key: 'later', label: LATER_LABEL, tasks: 0, hours: 0 };
    for (const t of open) {
        const due = dayOf(t.due_date);
        if (!due || dayNumber(due) < todayNum) continue; // overdue and unscheduled work has its own tiles
        const index = Math.floor((dayNumber(weekStart(due)) - firstWeek) / 7);
        const bucket = index >= 0 && index < WEEKS_SHOWN ? weekly[index] : later;
        bucket.tasks++;
        bucket.hours += hoursOf(t);
    }
    while (weekly.length > 1 && weekly[weekly.length - 1].tasks === 0) weekly.pop(); // no empty tail
    if (later.tasks > 0) weekly.push(later);

    // progress per task list: finished / (everything except dropped work)
    const lists = new Map<string, ListProgress>();
    for (const t of tasks) {
        const s = statusLabel(t);
        if (isDropped(s)) continue;
        const name = t?.task_list?.name ?? NO_LIST_LABEL;
        const entry = lists.get(name) ?? { name, done: 0, total: 0 };
        entry.total++;
        if (isDone(s)) entry.done++;
        lists.set(name, entry);
    }
    let byList = [...lists.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
    if (byList.length > MAX_LISTS_SHOWN) {
        const rest = byList.slice(MAX_LISTS_SHOWN - 1);
        byList = [...byList.slice(0, MAX_LISTS_SHOWN - 1), {
            name: OTHER_LISTS_LABEL, done: rest.reduce((s, x) => s + x.done, 0), total: rest.reduce((s, x) => s + x.total, 0),
        }];
    }

    return {
        totalTasks: tasks.length, openTasks: open.length, overdue, dueSoon, unscheduled, unassigned,
        remainingHours: Math.round(remainingHours * 10) / 10, plannedFinish, byStatus, weekly, byList,
    };
}
