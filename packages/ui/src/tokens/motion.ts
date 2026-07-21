/**
 * Motion tokens — Framer Motion–compatible presets.
 *
 * Plain data (no framer-motion dependency in this package), so any app can
 * spread these into `motion` components:
 *
 *   <motion.div {...motionPresets.fadeInUp} />
 *   <motion.ul variants={staggerContainer} initial="hidden" animate="show" />
 */

/** Signature easing curve used across the platform (ease-out-expo). */
export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;
export const EASE_SPRING = [0.34, 1.56, 0.64, 1] as const;
export const EASE_SOFT = [0.65, 0, 0.35, 1] as const;

export const DURATION = {
  instant: 0.1,
  fast: 0.15,
  normal: 0.25,
  slow: 0.35,
  slower: 0.5,
} as const;

/** Ready-to-spread animation presets for `motion.*` elements. */
export const motionPresets = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: DURATION.normal, ease: EASE_OUT_EXPO },
  },
  fadeInUp: {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: DURATION.slow, ease: EASE_OUT_EXPO },
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.96 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: DURATION.fast, ease: EASE_OUT_EXPO },
  },
  slideInRight: {
    initial: { opacity: 0, x: 24 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: DURATION.slow, ease: EASE_OUT_EXPO },
  },
} as const;

/** Scroll-reveal preset for `whileInView` usage. */
export const revealOnScroll = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.55, ease: EASE_OUT_EXPO },
} as const;

/** Parent/child variants for staggered list entrances. */
export const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
} as const;

export const staggerItem = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.slow, ease: EASE_OUT_EXPO },
  },
} as const;

/** Micro-interaction presets for buttons and pressable cards. */
export const pressable = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.97 },
  transition: { duration: DURATION.fast, ease: EASE_OUT_EXPO },
} as const;

export const hoverLift = {
  whileHover: { y: -4 },
  transition: { duration: DURATION.normal, ease: EASE_OUT_EXPO },
} as const;
