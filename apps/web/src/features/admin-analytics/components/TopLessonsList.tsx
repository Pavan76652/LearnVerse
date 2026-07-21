import { Text } from '@learnverse/ui';
import type { AdminLessonAnalytics } from '@learnverse/types';
import { CheckCircle2, Clock } from 'lucide-react';

/** Ranked list of the most-completed lessons. */
export function TopLessonsList({ lessons }: { lessons: AdminLessonAnalytics[] }) {
  if (lessons.length === 0) {
    return (
      <Text size="sm" className="py-6 text-center text-foreground-muted">
        No lesson completions recorded yet.
      </Text>
    );
  }

  return (
    <ol className="space-y-2">
      {lessons.map((lesson, index) => (
        <li
          key={lesson.lessonId}
          className="flex items-center gap-3 rounded-xl border border-border/60 bg-background-subtle/40 px-3 py-2.5"
        >
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-caption font-semibold text-primary"
            aria-hidden
          >
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-body-sm font-medium text-foreground">{lesson.lessonTitle}</p>
            {lesson.courseTitle ? (
              <p className="truncate text-caption text-foreground-muted">{lesson.courseTitle}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-3 text-caption text-foreground-muted">
            <span className="inline-flex items-center gap-1 tabular-nums" title="Completions">
              <CheckCircle2 className="h-3.5 w-3.5 text-success" aria-hidden />
              {lesson.completions.toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums" title="Total study time">
              <Clock className="h-3.5 w-3.5" aria-hidden />
              {Math.round(lesson.totalTimeMinutes / 60).toLocaleString()}h
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}
