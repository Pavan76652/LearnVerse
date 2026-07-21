import { create } from 'zustand';
import type { LevelBadgeDefinition } from '@learnverse/level-engine';

export interface LevelUpEvent {
  id: string;
  previousLevel: number;
  newLevel: number;
  levelsGained: number;
  unlockedBadges: LevelBadgeDefinition[];
}

interface LevelUpStore {
  active: LevelUpEvent | null;
  queue: LevelUpEvent[];
  show: (event: Omit<LevelUpEvent, 'id'>) => void;
  dismiss: () => void;
}

let seq = 0;

export const useLevelUpStore = create<LevelUpStore>((set, get) => ({
  active: null,
  queue: [],
  show: (event) => {
    if (event.newLevel <= event.previousLevel) return;
    const item: LevelUpEvent = { ...event, id: `lvl-${Date.now()}-${seq++}` };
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

export function showLevelUp(event: Omit<LevelUpEvent, 'id'>): void {
  useLevelUpStore.getState().show(event);
}
