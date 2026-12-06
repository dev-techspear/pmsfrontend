import React, { useMemo } from 'react';
import { AlertTriangle, CalendarClock, CalendarX, Flag, UserX } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useTheme } from '@/providers/ThemeContext';
import { PROJECT_CHART_COLORS } from '@/constants/constants';
import { computeProjectInsights, shortDate, DUE_SOON_DAYS, WEEKS_SHOWN } from '@/features/projects/utils/projectInsights';

interface Props { tasks: any[] }

const CARD = 'rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm';

function Tile({ icon, label, value, note, accent }: { icon: React.ReactNode; label: string; value: React.ReactNode; note?: string; accent?: string }) {
    return (
        <div className={`${CARD} p-4`}>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <span style={accent ? { color: accent } : undefined} aria-hidden="true">{icon}</span>
                {label}
            </div>
            <div className="mt-1.5 text-2xl font-black text-slate-800 dark:text-slate-100">{value}</div>
            {note && <p className="text-[11px] text-slate-400 mt-0.5">{note}</p>}
        </div>
    );
}

function WeekTooltip({ active, payload }: any) {
    if (!active || !payload?.length) return null;
    const w = payload[0].payload;
    return (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-[12px] shadow-lg">
            <p className="font-bold text-slate-800 dark:text-slate-100">{w.key === 'later' ? 'Later' : `Week of ${w.label}`}</p>
            <p className="text-slate-600 dark:text-slate-300">{w.tasks} {w.tasks === 1 ? 'task' : 'tasks'} due</p>
            <p className="text-slate-600 dark:text-slate-300">{w.hours} h of work planned</p>
        </div>
    );
}

export function ProjectInsights({ tasks }: Props) {
    const { theme } = useTheme();
    const c = PROJECT_CHART_COLORS[theme === 'dark' ? 'dark' : 'light'];
    const insights = useMemo(() => computeProjectInsights(tasks), [tasks]);
    const { openTasks, byStatus, weekly, byList } = insights;

    if (tasks.length === 0) return null;

    const maxStatus = Math.max(1, ...byStatus.map(s => s.count));
    const hasWork = weekly.some(w => w.tasks > 0);

    return (
        <section aria-label="Schedule and workload" className="space-y-4">
            <h3 className="text-[13px] font-bold text-slate-700 dark:text-slate-200">Schedule and workload</h3>

            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
                <Tile
                    icon={<AlertTriangle size={14} />} label="Overdue" accent={insights.overdue > 0 ? c.critical : undefined}
                    value={insights.overdue} note={insights.overdue > 0 ? 'Open and past the due date' : 'Nothing is late'}
                />
                <Tile icon={<CalendarClock size={14} />} label="Due soon" value={insights.dueSoon} note={`Due in the next ${DUE_SOON_DAYS} days`} />
                <Tile icon={<CalendarX size={14} />} label="No due date" value={insights.unscheduled} note="Open tasks not yet scheduled" />
                <Tile icon={<UserX size={14} />} label="Unassigned" value={insights.unassigned} note="Open tasks with nobody on them" />
                <Tile
                    icon={<Flag size={14} />} label="Planned finish"
                    value={insights.plannedFinish ? `${shortDate(insights.plannedFinish)} ${insights.plannedFinish.slice(0, 4)}` : '—'}
                    note={`${insights.remainingHours} h of estimated work left`}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className={`${CARD} p-4`}>
                    <h4 className="text-[13px] font-bold text-slate-800 dark:text-slate-100">Work due per week</h4>
                    <p className="text-[11px] text-slate-400 mb-3">Estimated hours of open tasks, by the week they are due (up to {WEEKS_SHOWN} weeks from the first one)</p>
                    {hasWork ? (
                        <>
                            <div style={{ width: '100%', height: 220 }} aria-hidden="true">
                                <ResponsiveContainer>
                                    <BarChart data={weekly} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                                        <CartesianGrid vertical={false} stroke={c.grid} />
                                        <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: c.axis }} tick={{ fontSize: 11, fill: c.muted }} interval="preserveStartEnd" />
                                        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: c.muted }} allowDecimals={false} />
                                        <Tooltip content={<WeekTooltip />} cursor={{ fill: c.grid, opacity: 0.5 }} />
                                        <Bar dataKey="hours" fill={c.bar} radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                            <table className="sr-only">
                                <caption>Work due per week</caption>
                                <thead><tr><th>Week</th><th>Tasks</th><th>Hours</th></tr></thead>
                                <tbody>{weekly.map(w => <tr key={w.key}><td>{w.label}</td><td>{w.tasks}</td><td>{w.hours}</td></tr>)}</tbody>
                            </table>
                        </>
                    ) : (
                        <p className="text-sm text-slate-400 py-10 text-center">No open task has a due date yet.</p>
                    )}
                </div>

                <div className={`${CARD} p-4`}>
                    <h4 className="text-[13px] font-bold text-slate-800 dark:text-slate-100">Tasks by status</h4>
                    <p className="text-[11px] text-slate-400 mb-3">{insights.totalTasks} tasks, {openTasks} still open</p>
                    <ul className="space-y-2.5">
                        {byStatus.map(s => (
                            <li key={s.status} className="grid grid-cols-[96px_1fr_36px] items-center gap-3 text-[12px]">
                                <span className="text-slate-600 dark:text-slate-300 truncate" title={s.status}>{s.status}</span>
                                <span className="h-2 rounded" style={{ background: c.track }} aria-hidden="true">
                                    <span className="block h-2 rounded" style={{ width: `${(s.count / maxStatus) * 100}%`, background: c.bar }} />
                                </span>
                                <span className="text-right font-bold text-slate-700 dark:text-slate-200 tabular-nums">{s.count}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className={`${CARD} p-4`}>
                <h4 className="text-[13px] font-bold text-slate-800 dark:text-slate-100">Progress by task list</h4>
                <p className="text-[11px] text-slate-400 mb-3">Finished tasks out of all tasks in the list (cancelled tasks are left out)</p>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                    {byList.map(l => {
                        const pct = l.total > 0 ? Math.round((l.done / l.total) * 100) : 0;
                        return (
                            <li key={l.name} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-[12px]">
                                <span className="text-slate-700 dark:text-slate-200 truncate" title={l.name}>{l.name}</span>
                                <span className="font-bold text-slate-700 dark:text-slate-200 tabular-nums">{l.done}/{l.total} <span className="font-normal text-slate-400">({pct}%)</span></span>
                                <span className="col-span-2 h-2 rounded" style={{ background: c.track }} aria-hidden="true">
                                    <span className="block h-2 rounded" style={{ width: `${pct}%`, background: c.bar }} />
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
