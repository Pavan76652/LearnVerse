import { EASE_OUT_EXPO } from '@learnverse/ui';

/** Shared overlay fade — respects reduced-motion via caller duration override. */
export const NOTIFICATION_OVERLAY_TRANSITION = {
  duration: 0.18,
  ease: EASE_OUT_EXPO,
} as const;

/** Slide-over panel spring (admin + student). */
export const NOTIFICATION_PANEL_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 36,
  mass: 0.85,
};

/** Staggered list item entrance. */
export function notificationItemTransition(index: number, reduceMotion: boolean | null) {
  if (reduceMotion) return { duration: 0 };
  return {
    duration: 0.2,
    delay: Math.min(index * 0.028, 0.16),
    ease: EASE_OUT_EXPO,
  };
}

/** Design-system card shell used by notification rows. */
export const NOTIFICATION_CARD_SHELL =
  'rounded-lv-xl border border-border/70 bg-surface p-3.5 shadow-lv-sm transition-[border-color,box-shadow,background-color] duration-fast';

export const NOTIFICATION_CARD_UNREAD =
  'border-primary/30 bg-primary-subtle/40 dark:bg-primary/10';

export const NOTIFICATION_CARD_HOVER =
  'hover:border-border-strong hover:shadow-lv';
