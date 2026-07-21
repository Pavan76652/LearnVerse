/**
 * Internal motion helpers shared by composite components.
 * Not exported from the package — consumers use the components directly.
 */
import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';
import { DURATION, EASE_OUT_EXPO } from '../tokens/motion.js';

export { motion, useReducedMotion, DURATION, EASE_OUT_EXPO, type HTMLMotionProps };

/** Base props for composites that render a `motion.div` root. */
export type MotionDivProps = Omit<HTMLMotionProps<'div'>, 'title' | 'children'> & {
  children?: ReactNode;
};

export const VIEWPORT_ONCE = { once: true, margin: '-48px' } as const;

/** Fade-up entrance props, viewport-triggered. Empty object when disabled. */
export function useEntrance(enabled = true, delay = 0): HTMLMotionProps<'div'> {
  const reduce = useReducedMotion();
  if (!enabled) return {};
  return {
    initial: { opacity: 0, y: reduce ? 0 : 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: VIEWPORT_ONCE,
    transition: { duration: DURATION.slow, delay, ease: EASE_OUT_EXPO },
  };
}

/** Hover lift for interactive cards. Empty object under reduced motion. */
export function useHoverLift(enabled = true, lift = 4): HTMLMotionProps<'div'> {
  const reduce = useReducedMotion();
  if (!enabled || reduce) return {};
  return {
    whileHover: { y: -lift },
    transition: { duration: DURATION.normal, ease: EASE_OUT_EXPO },
  };
}

/** Three bouncing dots used as a typing/loading indicator. */
export function TypingDots({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={className} role="status" aria-label="Typing">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="mx-0.5 inline-block h-1.5 w-1.5 rounded-full bg-foreground-muted"
          animate={reduce ? undefined : { y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
        />
      ))}
    </span>
  );
}

/** Stagger container/item variants for grouped entrances. */
export const staggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
} as const;

export function staggerChild(reduce: boolean | null) {
  return {
    hidden: { opacity: 0, y: reduce ? 0 : 12 },
    show: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE_OUT_EXPO } },
  } as const;
}

export type WithChildren<T = object> = T & { children?: ReactNode; className?: string };
