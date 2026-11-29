import { CheckboxInput } from "@/components/forms/CheckboxInput";
import React, { useMemo, useState } from 'react';
import { ChevronDown, Filter, Search } from 'lucide-react';
import { Button } from 'primereact/button';

interface FilterOption {
    label: string;
    value: string;
}

interface FilterGroup {
    id: string;
    label: string;
    options: FilterOption[];
}

interface FilterPanelProps {
    groups: FilterGroup[];
    selectedFilters: Record<string, string[]>;
    onFilterChange: (groupId: string, value: string) => void;
    onClear: () => void;
    className?: string;
}

/** Groups open on first view, besides any group that already has a selection. */
const DEFAULT_OPEN_GROUPS = 2;
/** A group with more options than this gets its own search box and a scroll area. */
const SEARCHABLE_OVER = 8;

export function FilterPanel({
    groups,
    selectedFilters,
    onFilterChange,
    onClear,
    className = ""
}: FilterPanelProps) {
    const [openState, setOpenState] = useState<Record<string, boolean>>({});
    const [search, setSearch] = useState<Record<string, string>>({});

    const activeCount = useMemo(
        () => Object.values(selectedFilters).reduce((s, a) => s + a.length, 0),
        [selectedFilters]
    );

    // An explicit click wins; otherwise the first groups and any group holding a selection stay open.
    const isOpen = (group: FilterGroup, index: number) =>
        openState[group.id] ?? (index < DEFAULT_OPEN_GROUPS || (selectedFilters[group.id]?.length ?? 0) > 0);

    const toggle = (group: FilterGroup, index: number) =>
        setOpenState(prev => ({ ...prev, [group.id]: !isOpen(group, index) }));

    return (
        <div className={`flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/50 border-r border-slate-200 dark:border-slate-800 transition-all ${className}`}>
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white/50 dark:bg-slate-800/30">
                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-brand-teal-600" />
                    <h2 className="font-bold text-slate-800 dark:text-white text-[14px] uppercase tracking-wider">Filters</h2>
                    {activeCount > 0 && (
                        <span className="bg-brand-teal-600 text-white text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center translate-y-[-1px]">
                            {activeCount}
                        </span>
                    )}
                </div>
                {activeCount > 0 && (
                    <Button
                        unstyled
                        onClick={onClear}
                        className="text-[11px] font-bold text-slate-400 hover:text-brand-teal-600 transition-colors uppercase tracking-widest"
                    >
                        Reset
                    </Button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {groups.map((group, index) => {
                    const open = isOpen(group, index);
                    const selected = selectedFilters[group.id] ?? [];
                    const panelId = `filter-group-${group.id}`;
                    const query = (search[group.id] ?? '').trim().toLowerCase();
                    const visible = query
                        ? group.options.filter(o => o.label.toLowerCase().includes(query))
                        : group.options;
                    const searchable = group.options.length > SEARCHABLE_OVER;

                    return (
                        <div key={group.id} className="border-b border-slate-200/70 dark:border-slate-800">
                            <button
                                type="button"
                                aria-expanded={open}
                                aria-controls={panelId}
                                onClick={() => toggle(group, index)}
                                className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left hover:bg-white/70 dark:hover:bg-slate-800/40 transition-colors"
                            >
                                <span className="flex items-center gap-2 min-w-0">
                                    <span className="text-[12px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-[0.08em] truncate">
                                        {group.label}
                                    </span>
                                    {selected.length > 0 && (
                                        <span className="bg-brand-teal-600 text-white text-[10px] font-black rounded-full min-w-4 h-4 px-1 flex items-center justify-center">
                                            {selected.length}
                                        </span>
                                    )}
                                </span>
                                <ChevronDown
                                    className={`w-4 h-4 flex-shrink-0 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                                    aria-hidden="true"
                                />
                            </button>

                            {open && (
                                <div id={panelId} className="px-3 pb-3 space-y-2">
                                    {searchable && (
                                        <div className="relative">
                                            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                                            <input
                                                type="text"
                                                value={search[group.id] ?? ''}
                                                onChange={e => setSearch(prev => ({ ...prev, [group.id]: e.target.value }))}
                                                placeholder={`Search ${group.label.toLowerCase()}`}
                                                aria-label={`Search ${group.label}`}
                                                className="w-full h-8 pl-8 pr-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[12px] text-slate-700 dark:text-slate-200 outline-none focus:border-brand-teal-600"
                                            />
                                        </div>
                                    )}
                                    <div className={`space-y-0.5 ${searchable ? 'max-h-56 overflow-y-auto custom-scrollbar pr-1' : ''}`}>
                                        {visible.map(option => {
                                            const isSelected = selected.includes(option.value);
                                            return (
                                                <label key={option.value} className="flex items-center gap-2.5 cursor-pointer group px-2 py-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-800 transition-all">
                                                    <div className="relative flex items-center">
                                                        <CheckboxInput
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            onChange={() => onFilterChange(group.id, option.value)}
                                                            className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-brand-teal-600 focus:ring-brand-teal-600/20 focus:ring-offset-0 bg-transparent"
                                                        />
                                                    </div>
                                                    <span className={`text-[13px] font-semibold truncate block w-full transition-colors ${isSelected ? 'text-brand-teal-600' : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200'}`} title={option.label}>
                                                        {option.label}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                        {visible.length === 0 && (
                                            <p className="px-2 py-1.5 text-[12px] italic text-slate-400">
                                                {group.options.length === 0 ? 'Nothing to filter by' : 'No match'}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
