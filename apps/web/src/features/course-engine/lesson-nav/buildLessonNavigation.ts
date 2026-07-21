export type LessonNavStatus = 'locked' | 'available' | 'current' | 'completed';

export interface LessonNavNode {
  id: string;
  title: string;
  estimatedMinutes?: number;
  moduleId: string;
  moduleTitle: string;
  chapterId: string;
  chapterTitle: string;
  index: number;
}

export interface LessonNavModule {
  id: string;
  title: string;
  lessons: LessonNavNode[];
}

export interface LessonProgressMap {
  [lessonId: string]: {
    status: string;
    completionPct: number;
  };
}

export interface LessonNavigationState {
  flat: LessonNavNode[];
  modules: LessonNavModule[];
  current: LessonNavNode | null;
  currentIndex: number;
  prev: LessonNavNode | null;
  next: LessonNavNode | null;
  nextUnlocked: LessonNavNode | null;
  breadcrumbs: Array<{ label: string; to?: string }>;
  courseProgressPct: number;
  moduleProgressPct: number;
  moduleCompletedCount: number;
  moduleLessonCount: number;
  courseCompletedCount: number;
  statusById: Record<string, LessonNavStatus>;
  isLocked: (lessonId: string) => boolean;
  isCompleted: (lessonId: string) => boolean;
}

type CourseTree = {
  slug: string;
  title?: string;
  modules: Array<{
    id: string;
    title: string;
    chapters: Array<{
      id: string;
      title: string;
      lessons: Array<{ id: string; title: string; estimatedMinutes?: number }>;
    }>;
  }>;
};

function isLessonComplete(progress: LessonProgressMap | undefined, lessonId: string): boolean {
  const row = progress?.[lessonId];
  return row?.status === 'completed' || (row?.completionPct ?? 0) >= 100;
}

export function buildLessonNavigation(
  course: CourseTree | undefined,
  activeLessonId: string,
  progress?: LessonProgressMap,
): LessonNavigationState {
  const flat: LessonNavNode[] = [];
  const modules: LessonNavModule[] = [];

  for (const mod of course?.modules ?? []) {
    const moduleLessons: LessonNavNode[] = [];
    for (const ch of mod.chapters) {
      for (const lesson of ch.lessons) {
        const node: LessonNavNode = {
          id: lesson.id,
          title: lesson.title,
          estimatedMinutes: lesson.estimatedMinutes,
          moduleId: mod.id,
          moduleTitle: mod.title,
          chapterId: ch.id,
          chapterTitle: ch.title,
          index: flat.length,
        };
        flat.push(node);
        moduleLessons.push(node);
      }
    }
    modules.push({ id: mod.id, title: mod.title, lessons: moduleLessons });
  }

  const currentIndex = flat.findIndex((l) => l.id === activeLessonId);
  const current = currentIndex >= 0 ? flat[currentIndex]! : null;

  const statusById: Record<string, LessonNavStatus> = {};
  let firstIncompleteIndex = flat.length;

  for (let i = 0; i < flat.length; i += 1) {
    const lesson = flat[i]!;
    if (isLessonComplete(progress, lesson.id)) {
      statusById[lesson.id] = 'completed';
      continue;
    }
    if (firstIncompleteIndex === flat.length) firstIncompleteIndex = i;
    // Sequential unlock: only up through the first incomplete lesson is available.
    statusById[lesson.id] = i <= firstIncompleteIndex ? 'available' : 'locked';
  }

  // Mark the active lesson as current only when prerequisites are met.
  // Deep links to locked lessons stay locked (UI shows a gate).
  if (current && statusById[current.id] !== 'locked') {
    statusById[current.id] = isLessonComplete(progress, current.id) ? 'completed' : 'current';
  }

  const isLocked = (lessonId: string) => statusById[lessonId] === 'locked';
  const isCompleted = (lessonId: string) => statusById[lessonId] === 'completed';

  const prev = currentIndex > 0 ? flat[currentIndex - 1]! : null;
  const rawNext =
    currentIndex >= 0 && currentIndex < flat.length - 1 ? flat[currentIndex + 1]! : null;
  const nextUnlocked =
    rawNext && !isLocked(rawNext.id)
      ? rawNext
      : flat.slice(currentIndex + 1).find((l) => !isLocked(l.id)) ?? null;

  const courseCompletedCount = flat.filter((l) => isCompleted(l.id)).length;
  const courseProgressPct =
    flat.length > 0 ? Math.round((courseCompletedCount / flat.length) * 100) : 0;

  const moduleLessons = current
    ? modules.find((m) => m.id === current.moduleId)?.lessons ?? []
    : [];
  const moduleCompletedCount = moduleLessons.filter((l) => isCompleted(l.id)).length;
  const moduleProgressPct =
    moduleLessons.length > 0
      ? Math.round((moduleCompletedCount / moduleLessons.length) * 100)
      : 0;

  const breadcrumbs: Array<{ label: string; to?: string }> = [
    { label: 'Course', to: course?.slug ? `/courses/${course.slug}` : undefined },
  ];
  if (current) {
    breadcrumbs.push({ label: current.moduleTitle });
    breadcrumbs.push({ label: current.title });
  }

  return {
    flat,
    modules,
    current,
    currentIndex,
    prev,
    next: rawNext,
    nextUnlocked,
    breadcrumbs,
    courseProgressPct,
    moduleProgressPct,
    moduleCompletedCount,
    moduleLessonCount: moduleLessons.length,
    courseCompletedCount,
    statusById,
    isLocked,
    isCompleted,
  };
}
