import { useMemo, useState } from 'react';
import { Button, Text } from '@learnverse/ui';
import { ChevronDown, ListChecks } from 'lucide-react';
import type { LessonNavNode, LessonNavStatus } from './buildLessonNavigation';
import { LessonChecklist } from './LessonNavControls';

/** Compact checklist for viewports without the desktop sidebar. */
export function MobileLessonChecklist({
  lessons,
  activeLessonId,
  statusById,
  moduleTitle,
}: {
  lessons: LessonNavNode[];
  activeLessonId: string;
  statusById: Record<string, LessonNavStatus>;
  moduleTitle?: string;
}) {
  const [open, setOpen] = useState(false);
  const completed = lessons.filter((l) => statusById[l.id] === 'completed').length;

  if (lessons.length === 0) return null;

  return (
    <div className="rounded-xl border border-border/60 bg-surface/80 lg:hidden">
      <Button
        type="button"
        variant="ghost"
        className="flex h-auto w-full items-center justify-between gap-2 px-3 py-2.5"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="flex min-w-0 items-center gap-2 text-left">
          <ListChecks className="h-4 w-4 shrink-0 text-foreground-muted" />
          <span className="min-w-0">
            <Text size="sm" className="block truncate font-medium">
              {moduleTitle ? `${moduleTitle} checklist` : 'Lesson checklist'}
            </Text>
            <Text size="caption" className="text-foreground-muted">
              {completed}/{lessons.length} complete
            </Text>
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-foreground-muted transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </Button>
      {open ? (
        <div className="border-t border-border/50 px-3 pb-3 pt-2">
          <LessonChecklist
            lessons={lessons}
            activeLessonId={activeLessonId}
            statusById={statusById}
          />
        </div>
      ) : null}
    </div>
  );
}
