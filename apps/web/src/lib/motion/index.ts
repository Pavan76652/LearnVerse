/**
 * LearnVerse animation system — reusable Framer Motion utilities.
 *
 * Import everything from `@/lib/motion` (or a relative path):
 *
 *   import { Reveal, Stagger, StaggerItem, CountUp, HoverCard } from '../../lib/motion';
 *
 * Entrances        — <Fade/> <Slide/> <Scale/> <Reveal/> <Stagger/> + <StaggerItem/>
 * Page transition  — <PageTransition/> (wrap in AnimatePresence, key by pathname)
 * Ambient effects  — <Parallax/> <MouseParallax/> <Floating/> <Glow/> <ImageReveal/>
 * Interactions     — <HoverCard/> <Pressable/>
 * Data-driven      — <CountUp/> <ProgressReveal/> <Timeline/> + <TimelineItem/>
 *
 * Design rules baked in:
 * - Timing/easing come from the `@learnverse/ui` motion tokens (ease-out-expo).
 * - Every utility degrades gracefully under `prefers-reduced-motion`.
 * - Only transform/opacity (GPU-composited) properties animate, except the
 *   deliberate clip-path wipe in <ImageReveal/>.
 */
export {
  Fade,
  Slide,
  Scale,
  Reveal,
  Stagger,
  StaggerItem,
  PageTransition,
  type MotionBaseProps,
  type SlideProps,
  type SlideDirection,
  type ScaleProps,
  type StaggerProps,
} from './primitives';

export {
  Parallax,
  MouseParallax,
  Floating,
  Glow,
  ImageReveal,
  type ParallaxProps,
  type MouseParallaxProps,
  type FloatingProps,
  type GlowProps,
  type ImageRevealProps,
} from './effects';

export {
  HoverCard,
  Pressable,
  CountUp,
  ProgressReveal,
  Timeline,
  TimelineItem,
  type HoverCardProps,
  type PressableProps,
  type CountUpProps,
  type ProgressRevealProps,
  type TimelineProps,
  type TimelineItemProps,
} from './interactions';

// Raw token presets (plain objects to spread onto motion.* elements).
export {
  DURATION,
  EASE_OUT_EXPO,
  EASE_SOFT,
  EASE_SPRING,
  hoverLift,
  motionPresets,
  pressable,
  revealOnScroll,
  staggerContainer,
  staggerItem,
} from '@learnverse/ui';
