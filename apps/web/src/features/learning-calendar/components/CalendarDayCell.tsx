import { Text, cn } from '@learnverse/ui';
import type { LearningCalendarDay } from '@learnverse/types';
import { motion, useReducedMotion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { intensityClass } from '../lib/calendar-utils';

export interface CalendarDayCellProps {
  day: LearningCalendarDay | null;
  selected: boolean;
  isToday: boolean;
  index?: number;
  onSelect?: (day: LearningCalendarDay) => void;
}

/** Reusable day cell — intensity heatmap + streak indicator. */
export function CalendarDayCell({
  day,
  selected,
  isToday,
  index = 0,
  onSelect,
}: CalendarDayCellProps) {
  const reduceMotion = useReducedMotion();

  if (!day) {
    return <div className="aspect-square rounded-xl bg-transparent" aria-hidden />;
  }

  const dayNum = Number(day.date.slice(8, 10));

  return (
    <motion.button
      type="button"
      initial={reduceMotion ? false : { opacity: 0, scale: 0.86 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: reduceMotion ? 0 : (index % 14) * 0.02, duration: 0.28 }}
      whileHover={reduceMotion ? undefined : { y: -2, scale: 1.03 }}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      onClick={() => onSelect?.(day)}
      aria-label={`${day.date}: ${day.xpEarned} XP, ${day.lessonsCompleted} lessons, intensity ${day.intensity}${day.streakDay ? ', streak day' : ''}`}
      aria-pressed={selected}
      className={cn(
        'relative flex aspect-square min-h-11 min-w-11 flex-col items-center justify-center rounded-xl border text-center transition-colors sm:min-h-0 sm:min-w-0',
        intensityClass(day.intensity, day.active),
        selected
          ? 'border-primary ring-2 ring-primary/40'
          : 'border-transparent hover:border-border',
        isToday && 'outline outline-2 outline-offset-1 outline-orange-400/70',
      )}
    >
      <Text size="sm" className="font-semibold tabular-nums">
        {dayNum}
      </Text>
      {day.streakDay ? (
        <Flame className="absolute right-1 top-1 h-3 w-3 text-orange-500" aria-hidden />
      ) : null}
      {day.active ? (
        <span className="mt-0.5 h-1 w-1 rounded-full bg-current opacity-70" aria-hidden />
      ) : null}
    </motion.button>
  );
}
