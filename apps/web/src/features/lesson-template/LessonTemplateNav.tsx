import { useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Check, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { scrollToLessonSection, SECTION_META, type LessonNavId } from './sections';

export interface LessonNavEntry {
  id: LessonNavId;
  label: string;
}

interface NavState {
  entries: LessonNavEntry[];
  activeId: LessonNavId;
  onNavigate?: (id: LessonNavId) => void;
}

function useNavHelpers({ entries, activeId }: NavState) {
  const activeIndex = Math.max(
    0,
    entries.findIndex((e) => e.id === activeId),
  );
  const progressPct =
    entries.length > 1 ? Math.round((activeIndex / (entries.length - 1)) * 100) : 100;
  return { activeIndex, progressPct };
}

/** Icon that swaps to a spring-pop checkmark once the section is behind you. */
function StatusIcon({
  entry,
  isDone,
  className,
}: {
  entry: LessonNavEntry;
  isDone: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const meta = SECTION_META[entry.id];
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        'flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition-colors',
        isDone ? 'bg-success-subtle text-success' : cn(meta.tint, meta.accent),
        className,
      )}
      aria-hidden
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDone ? 'done' : 'icon'}
          initial={reduceMotion ? false : { scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={reduceMotion ? undefined : { scale: 0.4, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          className="inline-flex"
        >
          {isDone ? (
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          ) : (
            <Icon className="h-3.5 w-3.5" />
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Small animated completion ring for the collapsed mobile header. */
function MiniProgressRing({ pct }: { pct: number }) {
  const reduceMotion = useReducedMotion();
  const radius = 9;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 -rotate-90" aria-hidden>
      <circle
        cx="12"
        cy="12"
        r={radius}
        fill="none"
        strokeWidth="2.5"
        className="stroke-background-subtle"
      />
      <motion.circle
        cx="12"
        cy="12"
        r={radius}
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="stroke-primary"
        strokeDasharray={circumference}
        animate={{ strokeDashoffset: circumference * (1 - pct / 100) }}
        transition={{ duration: reduceMotion ? 0 : 0.5, ease: 'easeOut' }}
      />
    </svg>
  );
}

/**
 * Desktop rail: sticky vertical section list with progress line, step
 * counter, completed checks, and a spring-animated active indicator.
 */
export function LessonTemplateRail(props: NavState) {
  const reduceMotion = useReducedMotion();
  const { activeIndex, progressPct } = useNavHelpers(props);

  return (
    <nav
      aria-label="Lesson sections"
      className="sticky top-24 hidden w-56 shrink-0 self-start lg:block"
    >
      <div className="rounded-3xl border border-border/60 bg-surface/70 p-3 shadow-sm backdrop-blur-xl">
        <div className="flex items-center justify-between px-2 pb-2 pt-1">
          <Text
            size="caption"
            className="font-semibold uppercase tracking-wider text-foreground-muted"
          >
            Step {activeIndex + 1} of {props.entries.length}
          </Text>
          <Text size="caption" className="font-bold text-primary">
            {progressPct}%
          </Text>
        </div>
        <div
          className="mx-2 mb-2 h-1 overflow-hidden rounded-full bg-background-subtle"
          aria-hidden
        >
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-violet-500"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: reduceMotion ? 0 : 0.4, ease: 'easeOut' }}
          />
        </div>

        <ol className="space-y-0.5">
          {props.entries.map((entry, i) => {
            const isActive = entry.id === props.activeId;
            const isDone = i < activeIndex;
            return (
              <li key={entry.id} className="relative">
                {isActive ? (
                  <motion.span
                    layoutId="lesson-nav-active"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 380, damping: 32 }
                    }
                    className="absolute inset-0 rounded-2xl bg-primary/10"
                    aria-hidden
                  />
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    scrollToLessonSection(entry.id, !reduceMotion);
                    props.onNavigate?.(entry.id);
                  }}
                  aria-current={isActive ? 'location' : undefined}
                  className={cn(
                    'lv-focus-ring group relative flex w-full items-center gap-2.5 rounded-2xl px-2.5 py-2 text-left transition-colors',
                    isActive
                      ? 'text-foreground'
                      : 'text-foreground-muted hover:bg-background-subtle hover:text-foreground',
                  )}
                >
                  <StatusIcon
                    entry={entry}
                    isDone={isDone}
                    className="transition-transform duration-200 group-hover:scale-105"
                  />
                  <span className="truncate text-body-sm font-medium">{entry.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

/**
 * Mobile/tablet nav: sticky collapsed header showing the current section and
 * a mini progress ring; tapping it expands an animated section list with
 * completed checks. Hidden on lg+ where the rail takes over.
 */
export function LessonTemplateChipBar(props: NavState) {
  const reduceMotion = useReducedMotion();
  const { activeIndex, progressPct } = useNavHelpers(props);
  const [open, setOpen] = useState(false);

  const active = props.entries[activeIndex] ?? props.entries[0];
  if (!active) return null;

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && open) {
      event.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <nav
      aria-label="Lesson sections"
      onKeyDown={handleKeyDown}
      className="sticky top-14 z-20 -mx-4 border-b border-border/60 bg-surface/85 backdrop-blur-xl sm:-mx-6 lg:hidden"
    >
      {/* Collapsed header: current section + progress + expand toggle */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="lesson-nav-panel"
        className="lv-focus-ring flex w-full items-center gap-2.5 px-4 py-2.5 text-left sm:px-6"
      >
        <MiniProgressRing pct={progressPct} />
        <StatusIcon entry={active} isDone={false} className="h-6 w-6 rounded-lg" />
        <span className="min-w-0 flex-1 truncate text-body-sm font-semibold text-foreground">
          {active.label}
        </span>
        <Text size="caption" className="shrink-0 font-medium text-foreground-muted">
          {activeIndex + 1} / {props.entries.length}
        </Text>
        <motion.span
          aria-hidden
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.25, ease: 'easeOut' }}
          className="inline-flex text-foreground-muted"
        >
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </button>

      {/* Expandable section list */}
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id="lesson-nav-panel"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
            className="overflow-hidden border-t border-border/40"
          >
            <ol className="max-h-[55vh] space-y-0.5 overflow-y-auto px-3 py-2 sm:px-5">
              {props.entries.map((entry, i) => {
                const isActive = entry.id === props.activeId;
                const isDone = i < activeIndex;
                return (
                  <motion.li
                    key={entry.id}
                    initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.03 * i, duration: 0.25, ease: 'easeOut' }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        scrollToLessonSection(entry.id, !reduceMotion);
                        props.onNavigate?.(entry.id);
                      }}
                      aria-current={isActive ? 'location' : undefined}
                      className={cn(
                        'lv-focus-ring flex w-full items-center gap-2.5 rounded-2xl px-2.5 py-2 text-left transition-colors',
                        isActive
                          ? 'bg-primary/10 text-foreground'
                          : 'text-foreground-muted hover:bg-background-subtle hover:text-foreground',
                      )}
                    >
                      <StatusIcon entry={entry} isDone={isDone} />
                      <span className="min-w-0 flex-1 truncate text-body-sm font-medium">
                        {entry.label}
                      </span>
                      {isActive ? (
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                          aria-hidden
                        />
                      ) : null}
                    </button>
                  </motion.li>
                );
              })}
            </ol>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Thin progress line under the bar */}
      <div className="h-0.5 bg-background-subtle" aria-hidden>
        <motion.div
          className="h-full bg-gradient-to-r from-primary to-violet-500"
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: reduceMotion ? 0 : 0.4, ease: 'easeOut' }}
        />
      </div>
    </nav>
  );
}
