import { Text, cn } from '@learnverse/ui';
import type { StreakCalendarDayItem } from '@learnverse/types';
import { motion, useReducedMotion } from 'framer-motion';

export interface StreakCalendarProps {
  days: StreakCalendarDayItem[];
  className?: string;
}

function dayClass(status: StreakCalendarDayItem['status'], inCurrent: boolean) {
  if (status === 'frozen') return 'bg-sky-400/70 ring-1 ring-sky-300/50';
  if (status === 'active' || (status === 'today' && inCurrent)) {
    return 'bg-gradient-to-br from-orange-400 to-red-500 shadow-sm shadow-orange-500/30';
  }
  if (status === 'today') return 'bg-orange-500/25 ring-1 ring-orange-400/50';
  if (status === 'missed') return 'bg-rose-500/25 ring-1 ring-rose-400/40';
  return 'bg-background-subtle';
}

/** Reusable streak calendar with missed-day indicators. */
export function StreakCalendar({ days, className }: StreakCalendarProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className={cn('space-y-2', className)}>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {days.map((day, index) => (
          <motion.div
            key={day.date}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: reduceMotion ? 0 : (index % 14) * 0.015, duration: 0.25 }}
            title={`${day.date} · ${day.status}${day.missed ? ' (missed)' : ''}`}
            className={cn(
              'aspect-square rounded-md sm:rounded-lg',
              dayClass(day.status, day.inCurrentStreak),
            )}
            aria-label={`${day.date}: ${day.status}`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-3 text-caption text-foreground-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-gradient-to-br from-orange-400 to-red-500" /> Active
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-rose-500/40 ring-1 ring-rose-400/40" /> Missed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-sky-400/70" /> Frozen
        </span>
        <Text size="caption" className="text-foreground-muted">
          Last {days.length} days
        </Text>
      </div>
    </div>
  );
}
