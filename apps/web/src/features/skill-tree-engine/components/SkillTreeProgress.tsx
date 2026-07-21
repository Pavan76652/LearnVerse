import { Text, cn } from '@learnverse/ui';
import type { SkillTreeProgressDto } from '@learnverse/types';
import { motion, useReducedMotion } from 'framer-motion';

export interface SkillTreeProgressProps {
  progress: SkillTreeProgressDto;
  className?: string;
}

/** Circular + numeric progress for the active course skill tree. */
export function SkillTreeProgress({ progress, className }: SkillTreeProgressProps) {
  const reduceMotion = useReducedMotion();
  const pct = Math.min(100, Math.max(0, progress.progressPct));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className={cn('flex flex-wrap items-center gap-5', className)}>
      <div className="relative h-28 w-28 shrink-0">
        <svg viewBox="0 0 100 100" className="-rotate-90" aria-hidden>
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-border/60"
          />
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            className="text-teal-500 dark:text-teal-400"
            strokeDasharray={circumference}
            initial={reduceMotion ? false : { strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Text className="text-h4 font-bold tabular-nums">{Math.round(pct)}%</Text>
          <Text size="caption" className="text-foreground-muted">
            complete
          </Text>
        </div>
      </div>
      <div className="grid min-w-[12rem] flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: 'Completed', value: progress.completedSkills },
          { label: 'Upcoming', value: progress.upcomingSkills + progress.inProgressSkills },
          { label: 'Locked', value: progress.lockedSkills },
          { label: 'Modules', value: `${progress.completedModules}/${progress.totalModules}` },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-border/60 bg-background/40 px-3 py-2 dark:bg-white/[0.03]"
          >
            <Text size="caption" className="text-foreground-muted">
              {item.label}
            </Text>
            <Text className="font-semibold tabular-nums">{item.value}</Text>
          </div>
        ))}
      </div>
    </div>
  );
}
