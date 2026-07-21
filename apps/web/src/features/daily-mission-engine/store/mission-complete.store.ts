import { create } from 'zustand';
import type { DailyMissionCompletionPayload } from '@learnverse/types';

export interface DailyMissionCompleteEvent extends DailyMissionCompletionPayload {
  id: string;
}

interface DailyMissionCompleteStore {
  active: DailyMissionCompleteEvent | null;
  queue: DailyMissionCompleteEvent[];
  show: (mission: DailyMissionCompletionPayload) => void;
  dismiss: () => void;
}

let seq = 0;

export const useDailyMissionCompleteStore = create<DailyMissionCompleteStore>((set, get) => ({
  active: null,
  queue: [],
  show: (mission) => {
    const item: DailyMissionCompleteEvent = {
      ...mission,
      id: `mission-${Date.now()}-${seq++}`,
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

export function celebrateMissionComplete(mission: DailyMissionCompletionPayload): void {
  useDailyMissionCompleteStore.getState().show(mission);
}

export function celebrateMissionCompletions(
  missions: DailyMissionCompletionPayload[] | undefined | null,
): void {
  if (!missions?.length) return;
  for (const item of missions) celebrateMissionComplete(item);
}
