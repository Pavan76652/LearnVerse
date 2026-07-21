/** Find the next incomplete lesson for Continue / resume CTAs. */
export function findResumeLessonId(
  lessons: Array<{ id: string }>,
  progressByLesson?: Record<string, { status: string; completionPct?: number }>,
  fallback: string | null = null,
): string | null {
  const real = lessons.filter((l) => !l.id.startsWith('planned-'));
  if (real.length === 0) return fallback;

  for (const lesson of real) {
    const row = progressByLesson?.[lesson.id];
    const done = row?.status === 'completed' || (row?.completionPct ?? 0) >= 100;
    if (!done) return lesson.id;
  }

  return real[real.length - 1]?.id ?? fallback;
}

export function flattenModuleLessons<T extends { lessons: Array<{ id: string }> }>(
  modules: T[],
): Array<{ id: string }> {
  return modules.flatMap((m) => m.lessons);
}
