import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LessonNavId } from './sections';
import {
  loadLessonProgress,
  saveLessonProgress,
  type LessonProgressSnapshot,
} from './lesson-progress-storage';

export interface UseLessonProgressOptions {
  /** Stable key for localStorage (e.g. `${courseSlug}/${lessonSlug}`). */
  lessonKey: string;
  /** Ordered nav/section ids for this lesson (including hero). */
  sectionIds: LessonNavId[];
  /** Current scroll-spy section. */
  activeId: LessonNavId;
  /** Total estimated minutes for the lesson. */
  estimatedMinutes?: number;
  /** Total XP awarded on full completion. */
  xpReward?: number;
  /** Disable tracking / persistence (defaults true when lessonKey is set). */
  enabled?: boolean;
}

export interface LessonProgressState {
  currentSection: LessonNavId;
  completedSections: LessonNavId[];
  /** 0–100 overall completion. */
  overallPct: number;
  /** XP earned so far (scales with progress). */
  xpEarned: number;
  /** Estimated minutes still left. */
  minutesRemaining: number | null;
  /** How many content sections are done (excludes hero if present). */
  completedCount: number;
  totalCount: number;
  /** Persist immediately (also called automatically). */
  flush: () => void;
  /** Reset progress for this lesson. */
  reset: () => void;
}

const SAVE_DEBOUNCE_MS = 400;

/**
 * Tracks lesson progress from scroll position, auto-saves to localStorage,
 * and derives time remaining + XP earned. Fully reusable — no course logic.
 */
export function useLessonProgress({
  lessonKey,
  sectionIds,
  activeId,
  estimatedMinutes,
  xpReward = 0,
  enabled = true,
}: UseLessonProgressOptions): LessonProgressState {
  const idsKey = sectionIds.join('|');
  const ids = useMemo(
    () => (idsKey ? (idsKey.split('|') as LessonNavId[]) : []),
    [idsKey],
  );

  const [completed, setCompleted] = useState<LessonNavId[]>(() => {
    if (!enabled || !lessonKey) return [];
    const saved = loadLessonProgress(lessonKey);
    return saved?.completedSections ?? [];
  });

  // Restore farthest section on mount so resume feels seamless.
  const hydrated = useRef(false);
  useEffect(() => {
    if (hydrated.current || !enabled || !lessonKey) return;
    hydrated.current = true;
    const saved = loadLessonProgress(lessonKey);
    if (saved?.completedSections?.length) {
      setCompleted(saved.completedSections);
    }
  }, [enabled, lessonKey]);

  // Mark every section up to (and including previous of) active as completed.
  useEffect(() => {
    if (!enabled || ids.length === 0) return;
    const idx = ids.indexOf(activeId);
    if (idx < 0) return;
    const reached = ids.slice(0, idx); // sections before current count as done
    setCompleted((prev) => {
      const merged = new Set([...prev, ...reached]);
      // If on the last section, also mark it complete.
      if (idx === ids.length - 1) merged.add(activeId);
      const next = ids.filter((id) => merged.has(id));
      if (next.length === prev.length && next.every((id, i) => id === prev[i])) return prev;
      return next;
    });
  }, [activeId, ids, enabled]);

  const activeIndex = Math.max(0, ids.indexOf(activeId));
  const totalCount = ids.length;
  const completedCount = completed.length;

  const overallPct = useMemo(() => {
    if (totalCount <= 1) return activeId === ids[ids.length - 1] ? 100 : 0;
    // Progress = how far through the list (active index / last), floored by completed.
    const byPosition = Math.round((activeIndex / (totalCount - 1)) * 100);
    const byCompleted = Math.round((completedCount / totalCount) * 100);
    return Math.max(0, Math.min(100, Math.max(byPosition, byCompleted)));
  }, [activeIndex, totalCount, completedCount, activeId, ids]);

  const xpEarned = useMemo(
    () => Math.round((overallPct / 100) * Math.max(0, xpReward)),
    [overallPct, xpReward],
  );

  const minutesRemaining = useMemo(() => {
    if (estimatedMinutes == null || estimatedMinutes <= 0) return null;
    return Math.max(0, Math.ceil(estimatedMinutes * (1 - overallPct / 100)));
  }, [estimatedMinutes, overallPct]);

  const latestRef = useRef<LessonProgressSnapshot | null>(null);
  latestRef.current = {
    lessonKey,
    currentSection: activeId,
    completedSections: completed,
    overallPct,
    xpEarned,
    lastVisitedAt: new Date().toISOString(),
  };

  const flush = useCallback(() => {
    if (!enabled || !lessonKey || !latestRef.current) return;
    saveLessonProgress(latestRef.current);
  }, [enabled, lessonKey]);

  // Debounced auto-save whenever progress changes.
  useEffect(() => {
    if (!enabled || !lessonKey) return;
    const timer = globalThis.setTimeout(() => flush(), SAVE_DEBOUNCE_MS);
    return () => globalThis.clearTimeout(timer);
  }, [enabled, lessonKey, activeId, completed, overallPct, xpEarned, flush]);

  // Flush on unmount / tab hide so nothing is lost.
  useEffect(() => {
    if (!enabled || !lessonKey) return;
    const onHide = () => {
      if (globalThis.document?.visibilityState === 'hidden') flush();
    };
    globalThis.document?.addEventListener('visibilitychange', onHide);
    globalThis.addEventListener?.('pagehide', flush);
    return () => {
      flush();
      globalThis.document?.removeEventListener('visibilitychange', onHide);
      globalThis.removeEventListener?.('pagehide', flush);
    };
  }, [enabled, lessonKey, flush]);

  const reset = useCallback(() => {
    setCompleted([]);
    if (lessonKey) {
      saveLessonProgress({
        lessonKey,
        currentSection: ids[0] ?? 'hero',
        completedSections: [],
        overallPct: 0,
        xpEarned: 0,
        lastVisitedAt: new Date().toISOString(),
      });
    }
  }, [lessonKey, ids]);

  return {
    currentSection: activeId,
    completedSections: completed,
    overallPct,
    xpEarned,
    minutesRemaining,
    completedCount,
    totalCount,
    flush,
    reset,
  };
}
