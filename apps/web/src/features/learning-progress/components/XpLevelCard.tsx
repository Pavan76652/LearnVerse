import type { GamificationProfile } from '@learnverse/types';
import { XpLevelProgress } from '../../xp-engine';

/** Dashboard XP card — delegates to the reusable XP Engine progress component. */
export function XpLevelCard({ profile }: { profile: GamificationProfile }) {
  return <XpLevelProgress profile={profile} />;
}
