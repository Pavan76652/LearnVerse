import { Text, cn } from '@learnverse/ui';
import type { LearningCalendarDay } from '@learnverse/types';
import { BookOpen, Brain, Code2, Flame, Timer, Zap } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export interface CalendarDayDetailProps {
  day: LearningCalendarDay | null;
  className?: string;
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Zap;
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-background/40 px-3 py-2.5 dark:bg-white/[0.03]">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <div className="min-w-0">
        <Text size="caption" className="text-foreground-muted">
          {label}
        </Text>
        <Text className="font-semibold tabular-nums">{value}</Text>
      </div>
    </div>
  );
}

/** Detail panel for the selected calendar day (live metrics only). */
export function CalendarDayDetail({ day, className }: CalendarDayDetailProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={cn(
        'rounded-3xl border border-border/60 bg-surface/80 p-5 shadow-sm backdrop-blur-xl',
        className,
      )}
    >
      <AnimatePresence mode="wait">
        {day ? (
          <motion.div
            key={day.date}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <Text size="label" className="text-foreground-muted">
                  Daily activity
                </Text>
                <Text className="mt-1 text-h4 font-semibold">
                  {new Date(`${day.date}T00:00:00.000Z`).toLocaleDateString(undefined, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    timeZone: 'UTC',
                  })}
                </Text>
              </div>
              {day.streakDay ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-1 text-caption font-semibold text-orange-600 dark:text-orange-400">
                  <Flame className="h-3.5 w-3.5" aria-hidden /> Streak day
                </span>
              ) : null}
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <Stat icon={BookOpen} label="Lessons completed" value={day.lessonsCompleted} />
              <Stat icon={Zap} label="XP earned" value={day.xpEarned} />
              <Stat icon={Brain} label="Quiz activity" value={day.quizzesTaken} />
              <Stat icon={Code2} label="Practice activity" value={day.practiceSessions} />
              <Stat icon={Timer} label="Study minutes" value={day.studyMinutes} />
            </div>

            {!day.active ? (
              <Text size="sm" className="text-foreground-muted">
                No learning activity recorded on this day.
              </Text>
            ) : null}
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Text size="sm" className="text-foreground-muted">
              Select a day to see lessons, XP, quizzes, and practice.
            </Text>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
