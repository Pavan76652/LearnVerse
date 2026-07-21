/**
 * Visual asset system — centralized icons, illustrations, animations, and
 * badges, all following one illustration style (see ./style.tsx).
 *
 * Structure:
 *   assets/style.tsx      — shared palette, gradients, sparkle, id helper
 *   assets/icons/         — semantic icon registry + ThemedIcon
 *   assets/animations/    — animated SVG icons
 *   assets/badges/        — achievement / level / streak badges
 *   assets/illustrations/ — scene illustrations
 *   assets/lazy-image.tsx — LazyImage with lazy loading + styled fallback
 */

// Style foundation
export {
  ILLUSTRATION_PALETTE,
  Gradient,
  Sparkle,
  useGradientIds,
  type IllustrationTone,
} from './style.js';

// Icons
export {
  CATEGORY_ICONS,
  ACHIEVEMENT_ICONS,
  COURSE_ICONS,
  AI_ICONS,
  PROGRAMMING_ICONS,
  ICON_GROUPS,
  resolveIcon,
  type IconGroup,
  type IconName,
} from './icons/registry.js';
export { ThemedIcon, type ThemedIconProps } from './icons/themed-icon.js';

// Animated SVG icons
export {
  SuccessCheck,
  StreakFlame,
  AiSparkle,
  XpStar,
  LoadingOrbit,
  TrophyBounce,
  type AnimatedIconProps,
} from './animations/animated-icons.js';

// Badges
export {
  AchievementBadge,
  LevelBadge,
  StreakBadge,
  type AchievementBadgeProps,
  type LevelBadgeProps,
  type StreakBadgeProps,
  type BadgeTier,
} from './badges/badges.js';

// Illustrations
export {
  LearningIllustration,
  AiMentorIllustration,
  CodingIllustration,
  CelebrationIllustration,
  EmptyBoxIllustration,
  type IllustrationProps,
} from './illustrations/illustrations.js';

// Image component
export { LazyImage, type LazyImageProps } from './lazy-image.js';
