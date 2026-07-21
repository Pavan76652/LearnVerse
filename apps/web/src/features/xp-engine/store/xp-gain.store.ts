import { create } from 'zustand';
import type { XpAwardResult } from '@learnverse/types';
import { celebrateAchievementUnlocks } from '../../achievement-engine';
import { celebrateMissionCompletions } from '../../daily-mission-engine';
import { celebrateLevelUp } from '../../level-engine';
import { celebrateStreak } from '../../streak-engine';

export interface XpGainToastItem {
  id: string;
  amount: number;
  coins: number;
  description: string | null;
  leveledUp: boolean;
  level: number;
  previousLevel: number;
}

interface XpGainStore {
  queue: XpGainToastItem[];
  push: (
    award: Pick<
      XpAwardResult,
      | 'amount'
      | 'coins'
      | 'description'
      | 'leveledUp'
      | 'level'
      | 'previousLevel'
      | 'unlockedAchievements'
      | 'completedMissions'
      | 'streakCelebration'
    > & { awarded?: boolean },
  ) => void;
  dismiss: (id: string) => void;
}

let seq = 0;

export const useXpGainStore = create<XpGainStore>((set) => ({
  queue: [],
  push: (award) => {
    if (award.unlockedAchievements?.length) {
      celebrateAchievementUnlocks(award.unlockedAchievements);
    }
    if (award.completedMissions?.length) {
      celebrateMissionCompletions(award.completedMissions);
    }
    if (award.streakCelebration) {
      celebrateStreak(award.streakCelebration);
    }
    if (award.awarded === false || award.amount <= 0) return;
    const id = `xp-${Date.now()}-${seq++}`;
    set((state) => ({
      queue: [
        ...state.queue.slice(-4),
        {
          id,
          amount: award.amount,
          coins: award.coins,
          description: award.description,
          leveledUp: award.leveledUp,
          level: award.level,
          previousLevel: award.previousLevel,
        },
      ],
    }));
    if (award.leveledUp) {
      celebrateLevelUp(award.previousLevel, award.level);
    }
  },
  dismiss: (id) => set((state) => ({ queue: state.queue.filter((item) => item.id !== id) })),
}));

export function showXpGain(
  award: Parameters<XpGainStore['push']>[0] | null | undefined,
): void {
  if (!award) return;
  useXpGainStore.getState().push(award);
}
