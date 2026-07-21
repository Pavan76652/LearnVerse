import { useMemo, useState } from 'react';
import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Check, ChevronDown, Circle } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import {
  resolveMilestoneStatuses,
  TIMELINE_TONES,
  type MilestoneStatus,
  type TimelineMilestone,
  type TimelineOrientation,
  type TimelineTone,
} from './types';

export interface LearningTimelineProps {
  milestones: TimelineMilestone[];
  /**
   * `vertical` (default), `horizontal`, or `auto` (horizontal on desktop,
   * vertical on small screens). Horizontal always falls back to vertical
   * below the md breakpoint.
   */
  orientation?: TimelineOrientation;
  /** Controlled current milestone. Omit to let clicks advance the step. */
  currentId?: string;
  /** Uncontrolled starting milestone. */
  defaultCurrentId?: string;
  /** Explicitly completed milestones (everything before `currentId` is implied). */
  completedIds?: string[];
  /** Heading shown above the timeline alongside the progress counter. */
  title?: string;
  /** Hide the "N of M · X%" progress header. */
  showProgress?: boolean;
  /** Disable clicking milestones (display only). */
  interactive?: boolean;
  onMilestoneSelect?: (milestone: TimelineMilestone, index: number) => void;
  className?: string;
}

const DRAW_EASE = [0.32, 0.72, 0, 1] as const;

/**
 * Learning Timeline Engine — a reusable animated timeline for step-by-step
 * learning. Vertical or horizontal, clickable milestones, per-segment line
 * drawing, progress tracking, icons, and expandable details. Data-driven so
 * it works for any lesson or course.
 */
export function LearningTimeline({
  milestones,
  orientation = 'vertical',
  currentId,
  defaultCurrentId,
  completedIds,
  title,
  showProgress = true,
  interactive = true,
  onMilestoneSelect,
  className,
}: LearningTimelineProps) {
  const reduceMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const horizontal = orientation !== 'vertical' && isDesktop;

  const [internalCurrentId, setInternalCurrentId] = useState(defaultCurrentId ?? null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const effectiveCurrentId = currentId ?? internalCurrentId ?? undefined;
  const statuses = useMemo(
    () => resolveMilestoneStatuses(milestones, effectiveCurrentId, completedIds),
    [milestones, effectiveCurrentId, completedIds],
  );
  const completedCount = statuses.filter((s) => s === 'completed').length;
  const progressPct = milestones.length
    ? Math.round((completedCount / milestones.length) * 100)
    : 0;

  const handleSelect = (milestone: TimelineMilestone, index: number) => {
    if (!interactive) return;
    if (currentId === undefined) setInternalCurrentId(milestone.id);
    setExpandedId((prev) => (prev === milestone.id ? null : milestone.id));
    onMilestoneSelect?.(milestone, index);
  };

  const expandedMilestone = milestones.find((m) => m.id === expandedId) ?? null;

  return (
    <div className={className}>
      {title || showProgress ? (
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          {title ? <Text className="font-semibold text-foreground">{title}</Text> : <span />}
          {showProgress ? (
            <Text size="sm" className="tabular-nums text-foreground-muted" role="status">
              {completedCount} of {milestones.length} milestones · {progressPct}%
            </Text>
          ) : null}
        </div>
      ) : null}

      {horizontal ? (
        <>
          <div className="overflow-x-auto pb-1">
            <ol className="flex min-w-max px-1 pt-1" aria-label="Learning timeline">
              {milestones.map((milestone, index) => (
                <HorizontalMilestone
                  key={milestone.id}
                  milestone={milestone}
                  index={index}
                  status={statuses[index]!}
                  isLast={index === milestones.length - 1}
                  segmentFilled={statuses[index] === 'completed'}
                  expanded={expandedId === milestone.id}
                  interactive={interactive}
                  reduceMotion={Boolean(reduceMotion)}
                  onSelect={() => handleSelect(milestone, index)}
                />
              ))}
            </ol>
          </div>

          {/* Shared detail panel keeps the horizontal strip height stable. */}
          <AnimatePresence mode="wait">
            {expandedMilestone && (expandedMilestone.description || expandedMilestone.detail) ? (
              <motion.div
                key={expandedMilestone.id}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: 4 }}
                transition={{ duration: 0.22, ease: DRAW_EASE }}
                className="mt-3 rounded-2xl border border-border/60 bg-surface/70 p-4 backdrop-blur-sm"
              >
                <Text className="font-semibold text-foreground">{expandedMilestone.title}</Text>
                {expandedMilestone.description ? (
                  <Text size="sm" className="mt-1 leading-relaxed text-foreground-secondary">
                    {expandedMilestone.description}
                  </Text>
                ) : null}
                {expandedMilestone.detail ? (
                  <div className="mt-2">{expandedMilestone.detail}</div>
                ) : null}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </>
      ) : (
        <ol aria-label="Learning timeline">
          {milestones.map((milestone, index) => (
            <VerticalMilestone
              key={milestone.id}
              milestone={milestone}
              index={index}
              status={statuses[index]!}
              isLast={index === milestones.length - 1}
              segmentFilled={statuses[index] === 'completed'}
              expanded={expandedId === milestone.id}
              interactive={interactive}
              reduceMotion={Boolean(reduceMotion)}
              onSelect={() => handleSelect(milestone, index)}
            />
          ))}
        </ol>
      )}
    </div>
  );
}

interface MilestoneItemProps {
  milestone: TimelineMilestone;
  index: number;
  status: MilestoneStatus;
  isLast: boolean;
  /** The connector segment after this node is part of the drawn progress. */
  segmentFilled: boolean;
  expanded: boolean;
  interactive: boolean;
  reduceMotion: boolean;
  onSelect: () => void;
}

/** Milestone dot: solid check when done, accent ring when current. */
function MilestoneNode({
  milestone,
  status,
  reduceMotion,
}: Pick<MilestoneItemProps, 'milestone' | 'status' | 'reduceMotion'>) {
  const tone: TimelineTone = milestone.tone ?? 'primary';
  const styles = TIMELINE_TONES[tone];
  const Icon = milestone.icon ?? Circle;

  return (
    <span className="relative flex h-9 w-9 items-center justify-center" aria-hidden>
      {status === 'current' && !reduceMotion ? (
        <motion.span
          className={cn('absolute inset-0 rounded-full border-2', styles.ring)}
          animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
        />
      ) : null}
      <span
        className={cn(
          'relative flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-sm transition-colors duration-300',
          status === 'completed' && cn('border-transparent', styles.dot),
          status === 'current' && cn('bg-surface', styles.ring, styles.chip),
          status === 'upcoming' && 'border-border bg-surface text-foreground-muted',
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {status === 'completed' ? (
            <motion.span
              key="check"
              initial={reduceMotion ? false : { scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              className="flex"
            >
              <Check className="h-4 w-4" strokeWidth={3} />
            </motion.span>
          ) : (
            <motion.span
              key="icon"
              initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="flex"
            >
              <Icon className="h-4 w-4" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </span>
  );
}

function VerticalMilestone({
  milestone,
  index,
  status,
  isLast,
  segmentFilled,
  expanded,
  interactive,
  reduceMotion,
  onSelect,
}: MilestoneItemProps) {
  const hasDetails = Boolean(milestone.description || milestone.detail);

  return (
    <motion.li
      className={cn('relative pl-12', !isLast && 'pb-7')}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.08, ease: DRAW_EASE }}
    >
      {!isLast ? (
        <span className="absolute bottom-0 left-[17px] top-10 w-0.5 rounded-full bg-border" aria-hidden>
          <motion.span
            className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-primary to-violet-500"
            initial={false}
            animate={{ scaleY: segmentFilled ? 1 : 0 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 0.5, delay: Math.min(index, 6) * 0.12, ease: DRAW_EASE }
            }
          />
        </span>
      ) : null}

      <span className="absolute left-0 top-0">
        <MilestoneNode milestone={milestone} status={status} reduceMotion={reduceMotion} />
      </span>

      <button
        type="button"
        onClick={onSelect}
        disabled={!interactive}
        aria-current={status === 'current' ? 'step' : undefined}
        aria-expanded={hasDetails ? expanded : undefined}
        className={cn(
          'lv-focus-ring group flex w-full items-baseline justify-between gap-3 rounded-lg text-left',
          interactive && 'cursor-pointer',
        )}
      >
        <span
          className={cn(
            'text-body-sm font-semibold transition-colors',
            status === 'upcoming' ? 'text-foreground-muted' : 'text-foreground',
            interactive && 'group-hover:text-primary',
          )}
        >
          {milestone.title}
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {milestone.meta ? (
            <span className="text-caption tabular-nums text-foreground-muted">{milestone.meta}</span>
          ) : null}
          {interactive && hasDetails ? (
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 text-foreground-muted transition-transform duration-200',
                expanded && 'rotate-180',
              )}
              aria-hidden
            />
          ) : null}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {expanded && hasDetails ? (
          <motion.div
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: DRAW_EASE }}
            className="overflow-hidden"
          >
            <div className="pt-2">
              {milestone.description ? (
                <Text size="sm" className="leading-relaxed text-foreground-secondary">
                  {milestone.description}
                </Text>
              ) : null}
              {milestone.detail ? <div className="mt-2">{milestone.detail}</div> : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.li>
  );
}

function HorizontalMilestone({
  milestone,
  index,
  status,
  isLast,
  segmentFilled,
  expanded,
  interactive,
  reduceMotion,
  onSelect,
}: MilestoneItemProps) {
  const hasDetails = Boolean(milestone.description || milestone.detail);

  return (
    <motion.li
      className="relative flex w-40 shrink-0 flex-col items-center text-center"
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.08, ease: DRAW_EASE }}
    >
      {!isLast ? (
        <span
          className="absolute left-[calc(50%+1.5rem)] top-[17px] h-0.5 w-[calc(100%-3rem)] rounded-full bg-border"
          aria-hidden
        >
          <motion.span
            className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-primary to-violet-500"
            initial={false}
            animate={{ scaleX: segmentFilled ? 1 : 0 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 0.5, delay: Math.min(index, 6) * 0.12, ease: DRAW_EASE }
            }
          />
        </span>
      ) : null}

      <MilestoneNode milestone={milestone} status={status} reduceMotion={reduceMotion} />

      <button
        type="button"
        onClick={onSelect}
        disabled={!interactive}
        aria-current={status === 'current' ? 'step' : undefined}
        aria-expanded={hasDetails ? expanded : undefined}
        className={cn(
          'lv-focus-ring group mt-2 flex flex-col items-center gap-0.5 rounded-lg px-2 pb-1',
          interactive && 'cursor-pointer',
        )}
      >
        <span
          className={cn(
            'text-body-sm font-semibold leading-snug transition-colors',
            status === 'upcoming' ? 'text-foreground-muted' : 'text-foreground',
            interactive && 'group-hover:text-primary',
            expanded && 'text-primary',
          )}
        >
          {milestone.title}
        </span>
        {milestone.meta ? (
          <span className="text-caption tabular-nums text-foreground-muted">{milestone.meta}</span>
        ) : null}
      </button>
    </motion.li>
  );
}
