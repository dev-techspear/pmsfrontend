import React from 'react';
import { Bot, X } from 'lucide-react';
import { ASSISTANT } from '@/constants/constants';

export interface AssistantLauncherProps {
  isOpen: boolean;
  onToggle: () => void;
  panelId: string;
  allowed?: boolean;
}

export const AssistantLauncher = React.forwardRef<HTMLButtonElement, AssistantLauncherProps>(
  ({ isOpen, onToggle, panelId, allowed = true }, ref) => {
    if (!allowed) return null;

    const label = isOpen ? ASSISTANT.LABELS.LAUNCHER_CLOSE : ASSISTANT.LABELS.LAUNCHER_OPEN;

    return (
      <button
        ref={ref}
        type="button"
        onClick={onToggle}
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className={[
          'fixed bottom-5 right-5 z-50 items-center justify-center',
          'h-12 w-12 rounded-full shadow-elevated transition-all duration-200',
          'bg-brand-blue text-white hover:bg-brand-blue-deep active:scale-95',
          'dark:bg-brand-teal dark:hover:bg-brand-teal-deep',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand-blue',
          'dark:focus-visible:ring-brand-teal dark:focus-visible:ring-offset-ink',
          isOpen ? 'hidden sm:inline-flex' : 'inline-flex',
        ].join(' ')}
      >
        {isOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Bot className="w-5 h-5" aria-hidden="true" />}
      </button>
    );
  }
);

AssistantLauncher.displayName = 'AssistantLauncher';
