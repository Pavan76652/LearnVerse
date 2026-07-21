import { Badge, Button, cn } from '@learnverse/ui';
import type { RecommendationLessonSignal } from '@learnverse/types';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpen, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { lessonHref } from '../../lib/recommendation-ui-model';
import { RecommendationEmpty, RecommendationSection } from './RecommendationSection';

function ProgressBar({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className="h-1.5 overflow-hidden rounded-full bg-background-subtle"
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-gradient-brand transition-[width] duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function ContinueLearningSection({
  lessons,
  className,
}: {
  lessons: RecommendationLessonSignal[];
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const primary = lessons[0];
  const rest = lessons.slice(1, 3);

  return (
    <RecommendationSection
      id="rec-continue"
      title="Continue learning"
      description="Pick up where you left off"
      icon={Play}
      className={className}
      action={
        <Button asChild size="sm" variant="ghost" className="text-caption">
          <Link to="/my-learning">All courses</Link>
        </Button>
      }
    >
      {!primary ? (
        <RecommendationEmpty message="Start a lesson to see continue-learning suggestions." />
      ) : (
        <div className="space-y-3">
          <motion.article
            whileHover={reduceMotion ? undefined : { y: -2 }}
            className={cn(
              'relative overflow-hidden rounded-2xl border border-primary/25 bg-primary/[0.06] p-4',
              'shadow-lv-sm',
            )}
          >
            <div
              className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-primary/15 blur-2xl"
              aria-hidden
            />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-caption font-medium text-primary">{primary.courseTitle}</p>
                <h3 className="mt-1 truncate text-body font-semibold tracking-tight">
                  {primary.lessonTitle}
                </h3>
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between text-caption text-foreground-muted">
                    <span>Progress</span>
                    <span className="tabular-nums font-medium text-foreground">
                      {Math.round(primary.completionPct)}%
                    </span>
                  </div>
                  <ProgressBar value={primary.completionPct} />
                </div>
              </div>
              <Button asChild size="sm" className="shrink-0 gap-1.5 self-start sm:self-center">
                <Link to={lessonHref(primary)}>
                  Resume
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </Button>
            </div>
          </motion.article>

          {rest.length > 0 ? (
            <ul className="grid gap-2 sm:grid-cols-2">
              {rest.map((lesson) => (
                <li key={lesson.lessonId}>
                  <Link
                    to={lessonHref(lesson)}
                    className={cn(
                      'lv-focus-ring flex h-full items-start gap-3 rounded-2xl border border-border/70 bg-background-subtle/50 p-3',
                      'transition hover:border-primary/30 hover:bg-primary/[0.04]',
                    )}
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface text-primary shadow-lv-sm">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-body-sm font-medium">{lesson.lessonTitle}</span>
                      <span className="mt-0.5 block truncate text-caption text-foreground-muted">
                        {lesson.courseTitle} · {Math.round(lesson.completionPct)}%
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      )}
    </RecommendationSection>
  );
}
