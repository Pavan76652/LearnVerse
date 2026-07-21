import type { LessonNavId } from './sections';

/** Persisted snapshot for a single lesson — local only, no backend. */
export interface LessonProgressSnapshot {
  lessonKey: string;
  currentSection: LessonNavId;
  completedSections: LessonNavId[];
  overallPct: number;
  /** XP earned so far based on progress through the lesson. */
  xpEarned: number;
  lastVisitedAt: string;
}

const STORAGE_KEY = 'learnverse-lesson-progress';

type ProgressMap = Record<string, LessonProgressSnapshot>;

function readMap(): ProgressMap {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as ProgressMap;
  } catch {
    return {};
  }
}

function writeMap(map: ProgressMap): void {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Quota / private mode — progress stays in-memory only.
  }
}

/** Load a previously saved snapshot, or `null` if none. */
export function loadLessonProgress(lessonKey: string): LessonProgressSnapshot | null {
  if (!lessonKey) return null;
  return readMap()[lessonKey] ?? null;
}

/** Persist (or replace) a lesson progress snapshot. */
export function saveLessonProgress(snapshot: LessonProgressSnapshot): void {
  if (!snapshot.lessonKey) return;
  const map = readMap();
  map[snapshot.lessonKey] = snapshot;
  writeMap(map);
}

/** Clear saved progress for one lesson (useful for previews / reset). */
export function clearLessonProgress(lessonKey: string): void {
  if (!lessonKey) return;
  const map = readMap();
  delete map[lessonKey];
  writeMap(map);
}
