/**
 * Entrance & transition primitives.
 *
 * Every component honours `prefers-reduced-motion` (falls back to a plain
 * opacity fade or renders statically) and uses the design-system motion
 * tokens from `@learnverse/ui` so timing feels identical platform-wide.
 */
import { DURATION, EASE_OUT_EXPO } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

export interface MotionBaseProps {
  children: ReactNode;
  className?: string;
  /** Seconds to wait before the animation starts. */
  delay?: number;
  /** Seconds the animation runs for. */
  duration?: number;
  /** Animate when scrolled into view instead of on mount. */
  inView?: boolean;
  /** When `inView`, replay every time it re-enters the viewport. */
  repeat?: boolean;
}

const VIEWPORT = { once: true, margin: '-48px' } as const;

function viewProps(inView: boolean | undefined, repeat: boolean | undefined) {
  return inView
    ? ({ whileInView: 'show', viewport: repeat ? { ...VIEWPORT, once: false } : VIEWPORT } as const)
    : ({ animate: 'show' } as const);
}

/** Simple opacity fade-in. */
export function Fade({
  children,
  className,
  delay = 0,
  duration = DURATION.normal,
  inView,
  repeat,
}: MotionBaseProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      {...viewProps(inView, repeat)}
      variants={{
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { duration, delay, ease: EASE_OUT_EXPO } },
      }}
    >
      {children}
    </motion.div>
  );
}

export type SlideDirection = 'up' | 'down' | 'left' | 'right';

export interface SlideProps extends MotionBaseProps {
  direction?: SlideDirection;
  /** Pixels travelled during the entrance. */
  distance?: number;
}

/** Directional slide + fade entrance. */
export function Slide({
  children,
  className,
  direction = 'up',
  distance = 20,
  delay = 0,
  duration = DURATION.slow,
  inView,
  repeat,
}: SlideProps) {
  const reduce = useReducedMotion();
  const offset = reduce ? {} : {
    up: { y: distance },
    down: { y: -distance },
    left: { x: distance },
    right: { x: -distance },
  }[direction];

  return (
    <motion.div
      className={className}
      initial="hidden"
      {...viewProps(inView, repeat)}
      variants={{
        hidden: { opacity: 0, ...offset },
        show: { opacity: 1, x: 0, y: 0, transition: { duration, delay, ease: EASE_OUT_EXPO } },
      }}
    >
      {children}
    </motion.div>
  );
}

export interface ScaleProps extends MotionBaseProps {
  /** Starting scale before the pop-in. */
  from?: number;
}

/** Scale + fade pop-in. */
export function Scale({
  children,
  className,
  from = 0.95,
  delay = 0,
  duration = DURATION.normal,
  inView,
  repeat,
}: ScaleProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial="hidden"
      {...viewProps(inView, repeat)}
      variants={{
        hidden: { opacity: 0, scale: reduce ? 1 : from },
        show: { opacity: 1, scale: 1, transition: { duration, delay, ease: EASE_OUT_EXPO } },
      }}
    >
      {children}
    </motion.div>
  );
}

/** Scroll reveal: fade-up when the element enters the viewport. */
export function Reveal(props: Omit<SlideProps, 'inView'>) {
  return <Slide {...props} inView />;
}

export interface StaggerProps {
  children: ReactNode;
  className?: string;
  /** Seconds between each child's entrance. */
  interval?: number;
  delay?: number;
  inView?: boolean;
}

/** Parent for staggered lists — pair with `StaggerItem` children. */
export function Stagger({ children, className, interval = 0.07, delay = 0.05, inView = true }: StaggerProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      {...viewProps(inView, false)}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: interval, delayChildren: delay } },
      }}
    >
      {children}
    </motion.div>
  );
}

/** Child of `Stagger`: fade-up in sequence. */
export function StaggerItem({
  children,
  className,
  distance = 14,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: reduce ? 0 : distance },
        show: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE_OUT_EXPO } },
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Route/page transition wrapper. Wrap page content and key it by pathname
 * inside an `AnimatePresence` for exit animations:
 *
 *   <AnimatePresence mode="wait">
 *     <PageTransition key={location.pathname}>{page}</PageTransition>
 *   </AnimatePresence>
 */
export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduce ? 0 : -8 }}
      transition={{ duration: DURATION.normal, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}
