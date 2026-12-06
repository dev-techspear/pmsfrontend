import React, { useMemo } from 'react';
import { TIMELINE_LABEL_WIDTH_PX, TIMELINE_ROW_HEIGHT_PX, TIMELINE_BAR_DEFAULT_COLOR, TIMELINE_DONE_COLOR } from '@/constants/timeline';

export interface TimelineItem {
  id: string | number;
  label: string;
  /** Second line under the label, e.g. "12 tasks, 40 h". */
  sublabel?: string;
  start?: string | null;
  end?: string | null;
  /** 0 to 100. Drawn as a darker fill inside the bar. */
  progress?: number;
  color?: string;
  /** Shown on hover. */
  tooltip?: string;
  onClick?: () => void;
}

interface Props {
  items: TimelineItem[];
  emptyText?: string;
}

const DAY_MS = 86_400_000;

const toTime = (d?: string | null) => {
  if (!d) return null;
  const t = new Date(d).getTime();
  return Number.isNaN(t) ? null : t;
};

const fmt = (t: number) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

/** Gantt-style timeline: one bar per item, a scale that adapts to the date range, and a today line. */
export function TimelineChart({ items, emptyText = 'No dated work to show yet.' }: Props) {
  const model = useMemo(() => {
    const dated = items
      .map(i => {
        const s = toTime(i.start);
        const e = toTime(i.end);
        const start = s ?? e;
        const end = e ?? s;
        return start == null || end == null ? null : { item: i, start: Math.min(start, end), end: Math.max(start, end) };
      })
      .filter((x): x is { item: TimelineItem; start: number; end: number } => x !== null);
    const undated = items.filter(i => !toTime(i.start) && !toTime(i.end));
    if (dated.length === 0) return { dated, undated, min: 0, span: 1, ticks: [] as { t: number; label: string }[], today: null as number | null };

    const now = Date.now();
    const min0 = Math.min(...dated.map(d => d.start), now);
    const max0 = Math.max(...dated.map(d => d.end), now);
    const pad = Math.max((max0 - min0) * 0.03, 3 * DAY_MS);
    const min = min0 - pad;
    const max = max0 + pad;
    const span = max - min;

    const years = span / (365 * DAY_MS);
    const ticks: { t: number; label: string }[] = [];
    const first = new Date(min);
    if (years > 2) {
      for (let y = first.getFullYear() + 1; new Date(y, 0, 1).getTime() < max; y++) ticks.push({ t: new Date(y, 0, 1).getTime(), label: String(y) });
    } else {
      const step = years > 0.75 ? 3 : 1;
      let m = first.getMonth() + 1;
      let y = first.getFullYear();
      for (; new Date(y, m, 1).getTime() < max; m += step) {
        if (m > 11) { y += Math.floor(m / 12); m %= 12; }
        const d = new Date(y, m, 1);
        ticks.push({ t: d.getTime(), label: d.toLocaleDateString(undefined, { month: 'short', year: m === 0 ? 'numeric' : undefined }) });
      }
    }
    return { dated, undated, min, span, ticks, today: now };
  }, [items]);

  if (items.length === 0 || model.dated.length === 0) {
    return <div className="py-10 text-center text-sm text-slate-400">{emptyText}</div>;
  }

  const pct = (t: number) => ((t - model.min) / model.span) * 100;

  return (
    <div className="overflow-x-auto">
      <div style={{ minWidth: TIMELINE_LABEL_WIDTH_PX + 520 }}>
        <div className="relative h-6" style={{ marginLeft: TIMELINE_LABEL_WIDTH_PX }}>
          {model.ticks.map(tk => (
            <span key={tk.t} className="absolute top-0 text-[10px] font-semibold text-slate-400 pl-1 border-l border-slate-200 dark:border-slate-700 h-6" style={{ left: `${pct(tk.t)}%` }}>
              {tk.label}
            </span>
          ))}
        </div>

        {model.dated.map(({ item, start, end }) => {
          const left = pct(start);
          const width = Math.max(pct(end) - left, 0.6);
          const color = item.color ?? TIMELINE_BAR_DEFAULT_COLOR;
          const progress = Math.max(0, Math.min(100, item.progress ?? 0));
          return (
            <div
              key={item.id}
              className={`flex items-center border-t border-slate-100 dark:border-slate-800/60 ${item.onClick ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/30' : ''}`}
              style={{ height: TIMELINE_ROW_HEIGHT_PX }}
              onClick={item.onClick}
            >
              <div className="pr-3 overflow-hidden" style={{ width: TIMELINE_LABEL_WIDTH_PX }}>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">{item.label}</p>
                {item.sublabel && <p className="text-[10px] text-slate-400 truncate">{item.sublabel}</p>}
              </div>
              <div className="relative flex-1 h-full">
                {model.ticks.map(tk => (
                  <div key={tk.t} className="absolute top-0 bottom-0 border-l border-slate-100 dark:border-slate-800/60" style={{ left: `${pct(tk.t)}%` }} />
                ))}
                <div
                  className="absolute top-1/2 -translate-y-1/2 h-4 rounded overflow-hidden"
                  style={{ left: `${left}%`, width: `${width}%`, background: `${color}55` }}
                  title={item.tooltip ?? `${item.label}: ${fmt(start)} to ${fmt(end)}`}
                >
                  <div className="h-full" style={{ width: `${progress}%`, background: progress >= 100 ? TIMELINE_DONE_COLOR : color }} />
                </div>
                {model.today != null && (
                  <div className="absolute top-0 bottom-0 border-l-2 border-rose-500" style={{ left: `${pct(model.today)}%` }} />
                )}
              </div>
            </div>
          );
        })}

        {model.undated.length > 0 && (
          <p className="pt-3 text-[11px] text-slate-400">No dates yet: {model.undated.map(u => u.label).join(', ')}</p>
        )}
      </div>
    </div>
  );
}
