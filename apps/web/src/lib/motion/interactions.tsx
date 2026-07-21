/**
 * Micro-interactions and data-driven animations: card hover, button press,
 * count-up numbers, progress reveal, and timeline entrances.
 */
import { DURATION, EASE_OUT_EXPO, cn } from '@learnverse/ui';
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface HoverCardProps {
  children: ReactNode;
  className?: string;
  /** Pixels the card lifts on hover. */
  lift?: number;
  /** Adds a slight scale alongside the lift. */
  scale?: boolean;
}

/** Card hover: gentle lift (and optional scale) with a soft settle. */
export function HoverCard({ children, className, lift = 4, scale = false }: HoverCardProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      whileHover={reduce ? undefined : { y: -lift, scale: scale ? 1.015 : 1 }}
      transition={{ duration: DURATION.normal, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}

export interface PressableProps {
  children: ReactNode;
  className?: string;
  /** Scale while pressed. */
  tapScale?: number;
  /** Scale while hovered. */
  hoverScale?: number;
}

/** Button interaction: hover grow + tap shrink. Wrap any clickable element. */
export function Pressable({ children, className, tapScale = 0.97, hoverScale = 1.02 }: PressableProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      whileHover={reduce ? undefined : { scale: hoverScale }}
      whileTap={reduce ? undefined : { scale: tapScale }}
      transition={{ duration: DURATION.fast, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}

export interface CountUpProps {
  /** Target value to count to. */
  value: number;
  className?: string;
  /** Seconds the count takes. */
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** Start counting only when scrolled into view (default true). */
  inView?: boolean;
}

/** Animated number that counts up to `value`. */
export function CountUp({
  value,
  className,
  duration = 1,
  decimals = 0,
  prefix = '',
  suffix = '',
  inView = true,
}: CountUpProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const shouldRun = inView ? isInView : true;

  const mv = useMotionValue(0);
  const spring = useSpring(mv, { duration: duration * 1000, bounce: 0 });
  const [display, setDisplay] = useState('0');

  useEffect(() => {
    if (!shouldRun) return;
    if (reduce) {
      setDisplay(value.toLocaleString(undefined, { maximumFractionDigits: decimals, minimumFractionDigits: decimals }));
      return;
    }
    mv.set(value);
  }, [shouldRun, value, reduce, decimals, mv]);

  useEffect(() => {
    if (reduce) return;
    return spring.on('change', (latest) => {
      setDisplay(
        latest.toLocaleString(undefined, { maximumFractionDigits: decimals, minimumFractionDigits: decimals }),
      );
    });
  }, [spring, decimals, reduce]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export interface ProgressRevealProps {
  /** 0–100 percentage (or use with `max`). */
  value: number;
  max?: number;
  className?: string;
  /** Classes for the moving bar (color it here, e.g. `bg-primary`). */
  barClassName?: string;
  duration?: number;
  delay?: number;
  label?: string;
}

/** Progress bar that fills from zero when it scrolls into view. */
export function ProgressReveal({
  value,
  max = 100,
  className,
  barClassName,
  duration = 0.9,
  delay = 0.1,
  label,
}: ProgressRevealProps) {
  const reduce = useReducedMotion();
  const percent = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      className={cn('h-2 overflow-hidden rounded-full bg-background-subtle', className)}
      role="progressbar"
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? 'Progress'}
    >
      <motion.div
        className={cn('h-full rounded-full bg-primary', barClassName)}
        initial={{ width: reduce ? `${percent}%` : '0%' }}
        whileInView={{ width: `${percent}%` }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: reduce ? 0 : duration, delay, ease: EASE_OUT_EXPO }}
      />
    </div>
  );
}

export interface TimelineProps {
  children: ReactNode;
  className?: string;
  /** Seconds between each item's entrance. */
  interval?: number;
}

/** Vertical timeline list: items fade-slide in sequence with popping dots. */
export function Timeline({ children, className, interval = 0.12 }: TimelineProps) {
  return (
    <motion.ol
      className={cn('relative space-y-6 border-l border-border pl-6', className)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-48px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: interval } } }}
    >
      {children}
    </motion.ol>
  );
}

export interface TimelineItemProps {
  children: ReactNode;
  className?: string;
  /** Classes for the dot marker (color it here, e.g. `bg-primary`). */
  dotClassName?: string;
}

/** Child of `Timeline`. */
export function TimelineItem({ children, className, dotClassName }: TimelineItemProps) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      className={cn('relative', className)}
      variants={{
        hidden: { opacity: 0, x: reduce ? 0 : 14 },
        show: { opacity: 1, x: 0, transition: { duration: DURATION.slow, ease: EASE_OUT_EXPO } },
      }}
    >
      <motion.span
        aria-hidden
        className={cn(
          'absolute -left-[1.85rem] top-1.5 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-background',
          dotClassName,
        )}
        variants={{
          hidden: { scale: reduce ? 1 : 0 },
          show: { scale: 1, transition: { type: 'spring', stiffness: 420, damping: 22 } },
        }}
      />
      {children}
    </motion.li>
  );
}
