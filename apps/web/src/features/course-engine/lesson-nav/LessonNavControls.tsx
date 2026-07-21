import { Button, ProgressBar, Text } from '@learnverse/ui';
import { CheckCircle2, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { LessonNavNode, LessonNavStatus } from './buildLessonNavigation';

export function LessonNavControls({
  prev,
  next,
  nextUnlocked,
  courseProgressPct,
  moduleProgressPct,
  courseSlug,
  isNextLocked,
}: {
  prev: LessonNavNode | null;
  next: LessonNavNode | null;
  nextUnlocked: LessonNavNode | null;
  courseProgressPct: number;
  moduleProgressPct: number;
  courseSlug: string;
  isNextLocked: boolean;
}) {
  const nextTarget = isNextLocked ? null : nextUnlocked ?? next;

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <ProgressBar value={moduleProgressPct} label="Module progress" showValue />
        <ProgressBar value={courseProgressPct} label="Course progress" showValue />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        {prev ? (
          <Button asChild variant="outline" size="sm" className="max-w-[48%] gap-1">
            <Link to={`/learn/lessons/${prev.id}`}>
              <ChevronLeft className="h-4 w-4 shrink-0" />
              <span className="truncate">
                <span className="text-foreground-muted">Previous · </span>
                {prev.title}
              </span>
            </Link>
          </Button>
        ) : (
          <span />
        )}

        {nextTarget ? (
          <Button asChild size="sm" className="max-w-[48%] gap-1">
            <Link to={`/learn/lessons/${nextTarget.id}`}>
              <span className="truncate">
                <span className="opacity-90">Next · </span>
                {nextTarget.title}
              </span>
              <ChevronRight className="h-4 w-4 shrink-0" />
            </Link>
          </Button>
        ) : next && isNextLocked ? (
          <Button size="sm" variant="secondary" disabled className="max-w-[48%] gap-1">
            <Lock className="h-3.5 w-3.5" />
            <span className="truncate">Complete this lesson to unlock next</span>
          </Button>
        ) : (
          <Button asChild size="sm" variant="secondary">
            <Link to={`/courses/${courseSlug}`}>Back to course</Link>
          </Button>
        )}
      </div>
    </div>
  );
}

export function LessonStatusIcon({ status }: { status: LessonNavStatus }) {
  if (status === 'completed') {
    return <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden />;
  }
  if (status === 'locked') {
    return <Lock className="h-3.5 w-3.5 text-foreground-muted" aria-hidden />;
  }
  if (status === 'current') {
    return <span className="h-2 w-2 rounded-full bg-sky-500" aria-hidden />;
  }
  return <span className="h-2 w-2 rounded-full border border-border" aria-hidden />;
}

export function LessonChecklist({
  lessons,
  activeLessonId,
  statusById,
}: {
  lessons: LessonNavNode[];
  activeLessonId: string;
  statusById: Record<string, LessonNavStatus>;
}) {
  if (lessons.length === 0) return null;

  return (
    <div className="space-y-2">
      <Text size="caption" className="font-semibold uppercase tracking-wider text-foreground-muted">
        Lesson checklist
      </Text>
      <ul className="space-y-1">
        {lessons.map((lesson, index) => {
          const status = statusById[lesson.id] ?? 'available';
          const locked = status === 'locked';
          const active = lesson.id === activeLessonId;
          const row = (
            <div
              className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${
                active
                  ? 'bg-sky-500/10 font-medium text-sky-800 dark:text-sky-200'
                  : locked
                    ? 'text-foreground-muted'
                    : 'text-foreground-secondary hover:bg-background-subtle hover:text-foreground'
              }`}
            >
              <LessonStatusIcon status={active ? 'current' : status} />
              <span className="min-w-0 flex-1 truncate">
                <span className="mr-1.5 tabular-nums text-caption text-foreground-muted">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {lesson.title}
              </span>
            </div>
          );

          return (
            <li key={lesson.id}>
              {locked ? (
                <div aria-disabled="true">{row}</div>
              ) : (
                <Link to={`/learn/lessons/${lesson.id}`}>{row}</Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
