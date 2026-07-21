import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cn, EASE_OUT_EXPO } from '@learnverse/ui';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, CornerDownLeft, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { LEARNER_NAV } from './nav-config';

export interface PaletteAction {
  id: string;
  label: string;
  hint?: string;
  icon: LucideIcon;
  run: () => void;
}

interface Entry {
  id: string;
  label: string;
  group: string;
  icon: LucideIcon;
  hint?: string;
  run: () => void;
}

const GROUP_LABEL: Record<string, string> = {
  learn: 'Learn',
  practice: 'Practice',
  account: 'Account',
  actions: 'Actions',
};

export function CommandPalette({
  open,
  onClose,
  actions,
}: {
  open: boolean;
  onClose: () => void;
  actions: PaletteAction[];
}) {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(open, dialogRef);

  const entries = useMemo<Entry[]>(() => {
    const navEntries: Entry[] = LEARNER_NAV.map((item) => ({
      id: item.to,
      label: item.label,
      group: item.group ?? 'learn',
      icon: item.icon,
      hint: item.to,
      run: () => void navigate(item.to),
    }));
    const actionEntries: Entry[] = actions.map((action) => ({
      id: action.id,
      label: action.label,
      group: 'actions',
      icon: action.icon,
      hint: action.hint,
      run: action.run,
    }));
    return [...navEntries, ...actionEntries];
  }, [actions, navigate]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (entry) =>
        entry.label.toLowerCase().includes(q) ||
        entry.group.toLowerCase().includes(q) ||
        (entry.hint ?? '').toLowerCase().includes(q),
    );
  }, [entries, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const select = (entry: Entry | undefined) => {
    if (!entry) return;
    onClose();
    entry.run();
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      select(filtered[activeIndex]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  let lastGroup = '';

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-black/40 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.15 }}
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -6 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={onKeyDown}
            className="lv-glass w-full max-w-xl overflow-hidden rounded-lv-2xl"
          >
            <div className="flex items-center gap-3 border-b border-border/60 px-4">
              <Search className="h-4 w-4 shrink-0 text-foreground-muted" aria-hidden />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages and actions…"
                aria-label="Search pages and actions"
                className="h-12 w-full bg-transparent text-body-sm text-foreground outline-none placeholder:text-foreground-muted"
              />
              <kbd className="hidden shrink-0 rounded-md border border-border bg-background-subtle px-1.5 py-0.5 text-caption text-foreground-muted sm:block">
                Esc
              </kbd>
            </div>

            <div ref={listRef} className="max-h-[46vh] overflow-y-auto p-2" role="listbox" aria-label="Results">
              {filtered.length === 0 ? (
                <p className="px-3 py-8 text-center text-body-sm text-foreground-muted">
                  No results for “{query}”
                </p>
              ) : (
                filtered.map((entry, index) => {
                  const showGroup = entry.group !== lastGroup;
                  lastGroup = entry.group;
                  const active = index === activeIndex;
                  const Icon = entry.icon;
                  return (
                    <div key={entry.id}>
                      {showGroup ? (
                        <p className="px-3 pb-1 pt-3 text-caption font-semibold uppercase tracking-wider text-foreground-muted">
                          {GROUP_LABEL[entry.group] ?? entry.group}
                        </p>
                      ) : null}
                      <button
                        type="button"
                        role="option"
                        aria-selected={active}
                        data-active={active}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => select(entry)}
                        className={cn(
                          'lv-focus-ring flex w-full items-center gap-3 rounded-lv px-3 py-2.5 text-left text-body-sm transition-colors duration-fast',
                          active ? 'bg-primary/10 text-primary' : 'text-foreground-secondary',
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden />
                        <span className="flex-1 truncate font-medium">{entry.label}</span>
                        {entry.hint ? (
                          <span className="hidden truncate text-caption text-foreground-muted sm:block">
                            {entry.hint}
                          </span>
                        ) : null}
                        {active ? <CornerDownLeft className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden /> : null}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center gap-4 border-t border-border/60 px-4 py-2 text-caption text-foreground-muted">
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-border bg-background-subtle px-1">↑↓</kbd> navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-border bg-background-subtle px-1">↵</kbd> open
              </span>
              <span className="ml-auto flex items-center gap-1">
                <ArrowRight className="h-3 w-3" aria-hidden /> LearnVerse
              </span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}