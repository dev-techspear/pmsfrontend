import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ASSISTANT } from '@/constants/constants';
import type { AssistantCardKind } from '../types/assistant.types';
import { sliceCappedCards } from '../utils/cardFormatters';

export interface ResultCardsProps {
  kind: AssistantCardKind;
  items?: Record<string, unknown>[];
  hasMore?: boolean;
}

export function ResultCards({ kind, items = [], hasMore }: ResultCardsProps) {
  const { cards, hasMore: showMoreNote } = sliceCappedCards(kind, items, hasMore);
  const kindLabel = ASSISTANT.CARD_KIND_LABELS[kind] ?? kind;

  if (cards.length === 0) {
    return (
      <div className="mt-2 rounded-xl border border-border bg-mist px-3 py-2.5 text-xs text-slate dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
        {ASSISTANT.LABELS.NO_ITEMS}
      </div>
    );
  }

  return (
    <div className="mt-2 w-full space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate dark:text-slate-400">
        {kindLabel}
      </p>

      <ul className="space-y-1.5">
        {cards.map((card) => (
          <li key={card.id}>
            <Link
              to={card.href}
              className={[
                'group flex items-start justify-between gap-2 rounded-xl border border-border bg-white p-2.5 transition-colors',
                'hover:border-brand-blue hover:bg-blue-tint/40',
                'dark:border-slate-700 dark:bg-slate-900 dark:hover:border-brand-teal dark:hover:bg-slate-800',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue dark:focus-visible:ring-brand-teal',
              ].join(' ')}
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-xs font-semibold text-ink dark:text-slate-100 break-words">
                  {card.title}
                </p>
                {card.subtitle && (
                  <p className="text-xs text-slate dark:text-slate-400 break-words">
                    {card.subtitle}
                  </p>
                )}
                {(card.badge || card.meta) && (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {card.badge && (
                      <span className="inline-flex items-center rounded-md bg-blue-tint px-1.5 py-0.5 text-xs font-medium text-brand-blue dark:bg-brand-blue/30 dark:text-blue-tint">
                        {card.badge}
                      </span>
                    )}
                    {card.meta && (
                      <span className="text-xs text-slate dark:text-slate-400">
                        {card.meta}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <ArrowUpRight
                className="w-3.5 h-3.5 shrink-0 text-slate group-hover:text-brand-blue dark:text-slate-400 dark:group-hover:text-brand-teal mt-0.5"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>

      {showMoreNote && (
        <p className="text-xs italic text-slate dark:text-slate-400 px-1">
          {ASSISTANT.LABELS.MORE_AVAILABLE}
        </p>
      )}
    </div>
  );
}
