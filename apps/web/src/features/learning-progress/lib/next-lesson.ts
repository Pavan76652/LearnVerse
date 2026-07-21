import { getCatalogCourse } from '../../catalog/data/courses';
import { getCatalogProgress } from '../../catalog/lib/catalog-progress';

export interface NextLesson {
  title: string;
  to: string;
  minutes: number;
}

/** First not-yet-completed catalog lesson, in module order. */
export function findNextLesson(courseSlug: string): NextLesson | null {
  const catalog = getCatalogCourse(courseSlug);
  if (!catalog || catalog.modules.length === 0) return null;
  const progress = getCatalogProgress();
  const completed = new Set([
    ...(progress[catalog.slug]?.completedLessons ?? []),
    ...(progress[courseSlug]?.completedLessons ?? []),
  ]);
  for (const mod of catalog.modules) {
    for (const lesson of mod.lessons) {
      if (!completed.has(lesson.slug)) {
        return {
          title: lesson.title,
          to: `/courses/${catalog.slug}/learn/${mod.slug}/${lesson.slug}`,
          minutes: lesson.estimatedMinutes,
        };
      }
    }
  }
  return null;
}
