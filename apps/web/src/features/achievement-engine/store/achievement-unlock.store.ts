import { create } from 'zustand';
import type { AchievementUnlockPayload } from '@learnverse/types';

export interface AchievementUnlockEvent extends AchievementUnlockPayload {
  id: string;
}

interface AchievementUnlockStore {
  active: AchievementUnlockEvent | null;
  queue: AchievementUnlockEvent[];
  show: (achievement: AchievementUnlockPayload) => void;
  dismiss: () => void;
}

let seq = 0;

export const useAchievementUnlockStore = create<AchievementUnlockStore>((set, get) => ({
  active: null,
  queue: [],
  show: (achievement) => {
    const item: AchievementUnlockEvent = {
      ...achievement,
      id: `ach-${Date.now()}-${seq++}`,
    };
    const { active } = get();
    if (active) {
      set((state) => ({ queue: [...state.queue, item] }));
      return;
    }
    set({ active: item });
  },
  dismiss: () => {
    const { queue } = get();
    const [next, ...rest] = queue;
    set({ active: next ?? null, queue: rest });
  },
}));

export function celebrateAchievementUnlock(achievement: AchievementUnlockPayload): void {
  useAchievementUnlockStore.getState().show(achievement);
}

export function celebrateAchievementUnlocks(
  achievements: AchievementUnlockPayload[] | undefined | null,
): void {
  if (!achievements?.length) return;
  for (const item of achievements) {
    celebrateAchievementUnlock(item);
  }
}
