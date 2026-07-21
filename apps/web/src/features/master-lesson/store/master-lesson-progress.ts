import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface MasterLessonProgress {
  started: boolean;
  quizScore: number;
  quizPassed: boolean;
  challengeDone: boolean;
  projectDone: boolean;
  xpEarned: number;
  badgeUnlocked: boolean;
  completed: boolean;
}

const defaultProgress = (): MasterLessonProgress => ({
  started: false,
  quizScore: 0,
  quizPassed: false,
  challengeDone: false,
  projectDone: false,
  xpEarned: 0,
  badgeUnlocked: false,
  completed: false,
});

interface MasterLessonState {
  byLessonId: Record<string, MasterLessonProgress>;
  get: (lessonId: string) => MasterLessonProgress;
  patch: (lessonId: string, patch: Partial<MasterLessonProgress>) => void;
  markStarted: (lessonId: string) => void;
  completeQuiz: (lessonId: string, scorePct: number, xp: number) => void;
  completeChallenge: (lessonId: string, xp: number) => void;
  completeProject: (lessonId: string, xp: number) => void;
}

function recompute(p: MasterLessonProgress): MasterLessonProgress {
  const completed = p.quizPassed && p.challengeDone && p.projectDone;
  return {
    ...p,
    completed,
    badgeUnlocked: completed || p.badgeUnlocked,
  };
}

export const useMasterLessonStore = create<MasterLessonState>()(
  persist(
    (set, get) => ({
      byLessonId: {},
      get: (lessonId) => get().byLessonId[lessonId] ?? defaultProgress(),
      patch: (lessonId, patch) =>
        set((state) => {
          const prev = state.byLessonId[lessonId] ?? defaultProgress();
          return {
            byLessonId: {
              ...state.byLessonId,
              [lessonId]: recompute({ ...prev, ...patch }),
            },
          };
        }),
      markStarted: (lessonId) => get().patch(lessonId, { started: true }),
      completeQuiz: (lessonId, scorePct, xp) => {
        const prev = get().get(lessonId);
        get().patch(lessonId, {
          quizScore: scorePct,
          quizPassed: scorePct >= 70,
          xpEarned: prev.xpEarned + (scorePct >= 70 && !prev.quizPassed ? xp : 0),
        });
      },
      completeChallenge: (lessonId, xp) => {
        const prev = get().get(lessonId);
        if (prev.challengeDone) return;
        get().patch(lessonId, {
          challengeDone: true,
          xpEarned: prev.xpEarned + xp,
        });
      },
      completeProject: (lessonId, xp) => {
        const prev = get().get(lessonId);
        if (prev.projectDone) return;
        get().patch(lessonId, {
          projectDone: true,
          xpEarned: prev.xpEarned + xp,
        });
      },
    }),
    { name: 'learnverse-master-lesson-v1' },
  ),
);
