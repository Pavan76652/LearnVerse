import {
  detectLevelUp,
  getBadgesUnlockedAtOrBelow,
  getLevelConfig,
} from '@learnverse/level-engine';
import { showLevelUp } from '../store/level-up.store';

/** Fire level-up celebration from an XP award delta. */
export function celebrateLevelUpFromXp(previousXpTotal: number, nextXpTotal: number): void {
  const result = detectLevelUp(previousXpTotal, nextXpTotal);
  if (!result.leveledUp) return;
  showLevelUp({
    previousLevel: result.previousLevel,
    newLevel: result.newLevel,
    levelsGained: result.levelsGained,
    unlockedBadges: result.unlockedBadges,
  });
}

/** Fire level-up celebration when only levels are known. */
export function celebrateLevelUp(previousLevel: number, newLevel: number): void {
  if (newLevel <= previousLevel) return;
  const unlockedBadges = getLevelConfig().badges.filter(
    (badge) => badge.minLevel > previousLevel && badge.minLevel <= newLevel,
  );
  // Ensure current-level badges are included even if filter edge-cases.
  const fallback = getBadgesUnlockedAtOrBelow(newLevel).filter(
    (badge) => badge.minLevel > previousLevel,
  );
  showLevelUp({
    previousLevel,
    newLevel,
    levelsGained: newLevel - previousLevel,
    unlockedBadges: unlockedBadges.length > 0 ? unlockedBadges : fallback,
  });
}
