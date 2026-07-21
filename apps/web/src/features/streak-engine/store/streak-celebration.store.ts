import { create } from 'zustand';
import type { StreakCelebrationPayload } from '@learnverse/types';

export interface StreakCelebrationEvent extends StreakCelebrationPayload {
  id: string;
}

interface StreakCelebrationStore {
  active: StreakCelebrationEvent | null;
  queue: StreakCelebrationEvent[];
  show: (event: StreakCelebrationPayload) => void;
  dismiss: () => void;
}

let seq = 0;

export const useStreakCelebrationStore = create<StreakCelebrationStore>((set, get) => ({
  active: null,
  queue: [],
  show: (event) => {
    if (event.current <= event.previous && !event.milestone) return;
    const item: StreakCelebrationEvent = {
      ...event,
      id: `streak-${Date.now()}-${seq++}`,
    };
    if (get().active) {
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

export function celebrateStreak(event: StreakCelebrationPayload): void {
  useStreakCelebrationStore.getState().show(event);
}
