import { useEffect, useId, useState, type ReactNode } from 'react';
import { Badge, Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Check, Clock3, Layers, MapPin, Zap } from 'lucide-react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { CountUp } from '../../lib/motion';
import { SECTION_META, type LessonNavId } from './sections';

export interface LessonProgressPanelProps {
  /** 0–100 overall completion. */
  overallPct: number;
  currentSection: LessonNavId;
  /** Optional override label for the current section. */
  currentLabel?: string;
  completedSections: LessonNavId[];
  /** Ordered ids used to render the completed checklist. */
  sectionIds: LessonNavId[];
  /** Optional label map (falls back to SECTION_META). */
  labels?: Partial<Record<LessonNavId, string>>;
  minutesRemaining?: number | null;
  xpEarned?: number;
  xpReward?: number;
  className?: string;
}

/** Self-contained animated ring — no dashboard dependency. */
function LessonProgressRing({
  value,
  size = 88,
  strokeWidth = 8,
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const gradId = `lp-ring-${uid}`;
  const reduceMotion = useReducedMotion();
  const target = Math.max(0, Math.min(100, Math.round(value)));
  const [progress, setProgress] = useState(reduceMotion ? target : 0);

  useEffect(() => {
    if (reduceMotion) {
      setProgress(target);
      return;
    }
    const controls = animate(progress, target, {
      duration: 0.85,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setProgress(v),
    });
    return () => controls.stop();
    // Only re-animate when target changes; seed from current display value.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional
  }, [target, reduceMotion]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${target}% complete`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-primary, #0ea5e9)" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className="stroke-background-subtle"
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke={`url(#${gradId})`}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress / 100)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold tabular-nums tracking-tight text-foreground">
          <CountUp value={target} suffix="%" inView={false} duration={0.8} />
        </span>
      </div>
    </div>
  );
}

function StatChip({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-border/50 bg-background/40 px-3 py-2">
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
        aria-hidden
      >
        {icon}
      </span>
      <div className="min-w-0">
        <Text size="caption" className="leading-none text-foreground-muted">
          {label}
        </Text>
        <Text size="sm" className="truncate font-semibold text-foreground">
          {value}
        </Text>
      </div>
    </div>
  );
}

/**
 * Reusable lesson progress card: overall ring, current section, time left,
 * XP earned, and a compact completed-sections checklist. Driven entirely by
 * props so any course can mount it.
 */
export function LessonProgressPanel({
  overallPct,
  currentSection,
  currentLabel,
  completedSections,
  sectionIds,
  labels,
  minutesRemaining,
  xpEarned = 0,
  xpReward = 0,
  className,
}: LessonProgressPanelProps) {
  const reduceMotion = useReducedMotion();
  const completedSet = new Set(completedSections);
  const labelFor = (id: LessonNavId) => labels?.[id] ?? SECTION_META[id]?.label ?? id;
  const activeLabel = currentLabel ?? labelFor(currentSection);
  const contentSections = sectionIds.filter((id) => id !== 'hero');
  const doneContent = contentSections.filter((id) => completedSet.has(id));

  return (
    <section
      aria-label="Lesson progress"
      className={cn(
        'relative overflow-hidden rounded-3xl border border-border/60 bg-surface/70 p-5 shadow-sm backdrop-blur-xl sm:p-6',
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-10 top-0 h-28 w-28 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative flex flex-wrap items-center gap-5">
        <LessonProgressRing value={overallPct} />

        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <Text
              size="caption"
              className="font-semibold uppercase tracking-wider text-foreground-muted"
            >
              Lesson progress
            </Text>
            <Text className="font-semibold text-foreground">
              {doneContent.length} of {contentSections.length || sectionIds.length} sections complete
            </Text>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <StatChip
              icon={<MapPin className="h-3.5 w-3.5" />}
              label="Current"
              value={activeLabel}
            />
            <StatChip
              icon={<Clock3 className="h-3.5 w-3.5" />}
              label="Time left"
              value={
                minutesRemaining == null
                  ? '—'
                  : minutesRemaining <= 0
                    ? 'Almost done'
                    : `~${minutesRemaining} min`
              }
            />
            <StatChip
              icon={<Zap className="h-3.5 w-3.5" />}
              label="XP earned"
              value={
                xpReward > 0 ? (
                  <span className="tabular-nums">
                    <CountUp value={xpEarned} inView={false} duration={0.6} /> / {xpReward}
                  </span>
                ) : (
                  <span className="tabular-nums">
                    <CountUp value={xpEarned} inView={false} duration={0.6} />
                  </span>
                )
              }
            />
          </div>
        </div>
      </div>

      {/* XP bar */}
      {xpReward > 0 ? (
        <div className="relative mt-4">
          <div className="mb-1.5 flex items-center justify-between">
            <Text size="caption" className="font-medium text-foreground-muted">
              XP progress
            </Text>
            <Badge variant="outline" className="gap-1 tabular-nums">
              <Zap className="h-3 w-3 text-amber-500" aria-hidden />
              {xpEarned} / {xpReward} XP
            </Badge>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-background-subtle"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={xpReward}
            aria-valuenow={xpEarned}
            aria-label="XP progress"
          >
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-violet-500"
              animate={{ width: `${Math.max(0, Math.min(100, overallPct))}%` }}
              transition={{ duration: reduceMotion ? 0 : 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>
      ) : null}

      {/* Completed sections checklist */}
      {contentSections.length > 0 ? (
        <div className="relative mt-5">
          <div className="mb-2 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-primary" aria-hidden />
            <Text
              size="caption"
              className="font-semibold uppercase tracking-wider text-foreground-muted"
            >
              Completed sections
            </Text>
          </div>
          <ul className="flex flex-wrap gap-1.5">
            {contentSections.map((id, i) => {
              const done = completedSet.has(id);
              const isCurrent = id === currentSection;
              return (
                <motion.li
                  key={id}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: reduceMotion ? 0 : 0.03 * i, duration: 0.25 }}
                >
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-caption font-medium transition-colors',
                      done
                        ? 'border-success/30 bg-success-subtle text-success'
                        : isCurrent
                          ? 'border-primary/40 bg-primary/10 text-foreground'
                          : 'border-border/60 text-foreground-muted',
                    )}
                  >
                    {done ? (
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                    ) : (
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          isCurrent ? 'bg-primary' : 'bg-foreground-muted/40',
                        )}
                        aria-hidden
                      />
                    )}
                    {labelFor(id)}
                  </span>
                </motion.li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
