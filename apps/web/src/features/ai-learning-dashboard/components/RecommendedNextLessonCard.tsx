import { Button, cn } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookMarked, Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { RecommendedLessonStub } from '../types';
import { DashboardShellCard } from './DashboardShellCard';

export function RecommendedNextLessonCard({
  lesson,
  className,
}: {
  lesson: RecommendedLessonStub;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const pct = Math.max(0, Math.min(100, Math.round(lesson.completionPct)));

  return (
    <DashboardShellCard
      id="ai-next-lesson"
      title="Recommended next lesson"
      description="Suggested from your progress gaps"
      icon={BookMarked}
      className={className}
    >
      <motion.article
        whileHover={reduceMotion ? undefined : { y: -2 }}
        className={cn(
          'relative overflow-hidden rounded-2xl border border-primary/25 bg-primary/[0.06] p-4 sm:p-5',
        )}
      >
        <div
          className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-primary/20 blur-3xl"
          aria-hidden
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-caption font-medium text-primary">{lesson.courseTitle}</p>
            <h3 className="mt-1 text-body font-semibold tracking-tight text-foreground sm:text-h4">
              {lesson.title}
            </h3>
            <p className="mt-2 text-body-sm leading-relaxed text-foreground-secondary">
              {lesson.reason}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-caption text-foreground-muted">
              <span className="inline-flex items-center gap-1">
                <Clock3 className="h-3.5 w-3.5" aria-hidden />
                ≈ {lesson.estimatedMinutes} min
              </span>
              <span className="tabular-nums">{pct}% started</span>
            </div>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-background-subtle"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-gradient-brand"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          <Button asChild size="sm" className="shrink-0 gap-1.5 self-start sm:self-auto">
            <Link to={lesson.href}>
              Start lesson
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </Button>
        </div>
      </motion.article>
    </DashboardShellCard>
  );
}
