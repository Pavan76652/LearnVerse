import { Button, cn } from '@learnverse/ui';
import type { RecommendationDailyGoalSignal } from '@learnverse/types';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Flame, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RecommendationEmpty, RecommendationSection } from './RecommendationSection';

function GoalMeter({
  label,
  progress,
  target,
  unit,
}: {
  label: string;
  progress: number;
  target: number;
  unit: string;
}) {
  const pct = target > 0 ? Math.min(100, Math.round((progress / target) * 100)) : 0;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2 text-caption">
        <span className="text-foreground-muted">{label}</span>
        <span className="font-medium tabular-nums text-foreground">
          {progress}/{target} {unit}
        </span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-background-subtle"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <motion.div
          className="h-full rounded-full bg-gradient-brand"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  );
}

export function TodayGoalSection({
  goal,
  className,
}: {
  goal: RecommendationDailyGoalSignal | null;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <RecommendationSection
      id="rec-today-goal"
      title="Today's goal"
      description="Stay on track with a small daily win"
      icon={Target}
      className={className}
    >
      {!goal ? (
        <RecommendationEmpty message="Set a daily goal from your dashboard to track it here." />
      ) : (
        <motion.div
          whileHover={reduceMotion ? undefined : { y: -1 }}
          className={cn(
            'rounded-2xl border p-4',
            goal.completed
              ? 'border-success/30 bg-success/[0.07]'
              : 'border-border/70 bg-background-subtle/40',
          )}
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {goal.completed ? (
                <CheckCircle2 className="h-5 w-5 text-success" aria-hidden />
              ) : (
                <Flame className="h-5 w-5 text-primary" aria-hidden />
              )}
              <p className="text-body-sm font-semibold">
                {goal.completed ? 'Goal complete — nice work' : 'Keep going today'}
              </p>
            </div>
            <Button asChild size="sm" variant={goal.completed ? 'outline' : 'primary'}>
              <Link to="/dashboard">{goal.completed ? 'Dashboard' : 'Continue'}</Link>
            </Button>
          </div>
          <div className="space-y-3">
            <GoalMeter
              label="Lessons"
              progress={goal.progressLessons}
              target={goal.targetLessons}
              unit="lessons"
            />
            <GoalMeter
              label="Study time"
              progress={goal.progressMinutes}
              target={goal.targetMinutes}
              unit="min"
            />
          </div>
        </motion.div>
      )}
    </RecommendationSection>
  );
}
