export interface CourseCatalogProgress {
  pct: number;
  completedLessons: string[];
}

export type CatalogProgressMap = Record<string, CourseCatalogProgress>;

const STORAGE_KEY = 'learnverse-catalog-progress';

export function getCatalogProgress(): CatalogProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as CatalogProgressMap;
  } catch {
    return {};
  }
}

function saveCatalogProgress(progress: CatalogProgressMap): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function setLessonComplete(courseSlug: string, lessonSlug: string, totalLessons?: number): void {
  const progress = getCatalogProgress();
  const entry = progress[courseSlug] ?? { pct: 0, completedLessons: [] };
  if (!entry.completedLessons.includes(lessonSlug)) {
    entry.completedLessons = [...entry.completedLessons, lessonSlug];
  }
  if (totalLessons && totalLessons > 0) {
    entry.pct = Math.round((entry.completedLessons.length / totalLessons) * 100);
  }
  progress[courseSlug] = entry;
  saveCatalogProgress(progress);
}

export function getCourseProgressPct(courseSlug: string, totalLessons: number): number {
  if (totalLessons <= 0) return 0;
  const entry = getCatalogProgress()[courseSlug];
  if (!entry) return 0;
  const computed = Math.round((entry.completedLessons.length / totalLessons) * 100);
  return Math.max(entry.pct, computed);
}
