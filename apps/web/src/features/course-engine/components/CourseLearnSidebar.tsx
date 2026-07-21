import { useMemo } from 'react';
import { cn, Button, ProgressBar, Text } from '@learnverse/ui';
import { PanelLeft, PanelLeftClose } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  buildLessonNavigation,
  type LessonProgressMap,
} from '../lesson-nav/buildLessonNavigation';
import { LessonChecklist, LessonStatusIcon } from '../lesson-nav/LessonNavControls';

type ModuleNode = {
  id: string;
  title: string;
  chapters: Array<{
    id: string;
    title: string;
    lessons: Array<{ id: string; title: string; estimatedMinutes?: number }>;
  }>;
};

interface CourseLearnSidebarProps {
  courseSlug: string;
  modules: ModuleNode[];
  open: boolean;
  onToggle: () => void;
  activeLessonId?: string;
  progressMap?: LessonProgressMap;
}

/** Clean course outline with completion, locks, and module checklist. */
export function CourseLearnSidebar({
  courseSlug,
  modules,
  open,
  onToggle,
  activeLessonId,
  progressMap,
}: CourseLearnSidebarProps) {
  const nav = useMemo(
    () =>
      buildLessonNavigation(
        { slug: courseSlug, modules },
        activeLessonId ?? '',
        progressMap,
      ),
    [courseSlug, modules, activeLessonId, progressMap],
  );

  const currentModuleLessons =
    nav.modules.find((m) => m.id === nav.current?.moduleId)?.lessons ?? [];

  return (
    <div
      className={cn(
        'sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 flex-col border-r border-border/70 bg-surface/90 backdrop-blur-xl transition-[width] lg:flex',
        open ? 'w-80' : 'w-12',
      )}
    >
      <div className="flex items-center justify-between border-b border-border/60 p-2">
        {open ? (
          <Link
            to={courseSlug === 'python-complete' ? '/learn/python' : `/courses/${courseSlug}`}
            className="truncate px-2 text-sm font-semibold hover:text-sky-700"
          >
            Course outline
          </Link>
        ) : null}
        <Button variant="ghost" size="icon-sm" onClick={onToggle} aria-label="Toggle sidebar">
          {open ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeft className="h-4 w-4" />}
        </Button>
      </div>

      {open ? (
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-3">
          <div className="space-y-2 rounded-xl border border-border/50 bg-background/40 p-3">
            <ProgressBar value={nav.moduleProgressPct} label="Module" showValue />
            <ProgressBar value={nav.courseProgressPct} label="Course" showValue />
          </div>

          <LessonChecklist
            lessons={currentModuleLessons}
            activeLessonId={activeLessonId ?? ''}
            statusById={nav.statusById}
          />

          <div className="space-y-4 border-t border-border/50 pt-3">
            <Text size="caption" className="px-1 font-semibold uppercase tracking-wider text-foreground-muted">
              All modules
            </Text>
            {nav.modules.map((mod, mi) => (
              <div key={mod.id}>
                <Text size="caption" className="mb-1 px-1 font-medium text-foreground-muted">
                  {mi + 1}. {mod.title}
                </Text>
                <ul className="space-y-0.5">
                  {mod.lessons.map((lesson) => {
                    const status = nav.statusById[lesson.id] ?? 'available';
                    const locked = status === 'locked';
                    const active = lesson.id === activeLessonId;
                    const className = cn(
                      'flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors',
                      active
                        ? 'bg-sky-500/10 font-medium text-sky-800 dark:text-sky-200'
                        : locked
                          ? 'cursor-not-allowed text-foreground-muted'
                          : 'text-foreground-secondary hover:bg-background-subtle hover:text-foreground',
                    );
                    const body = (
                      <>
                        <LessonStatusIcon status={active ? 'current' : status} />
                        <span className="truncate">{lesson.title}</span>
                      </>
                    );
                    return (
                      <li key={lesson.id}>
                        {locked ? (
                          <div className={className} aria-disabled="true">
                            {body}
                          </div>
                        ) : (
                          <Link to={`/learn/lessons/${lesson.id}`} className={className}>
                            {body}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
