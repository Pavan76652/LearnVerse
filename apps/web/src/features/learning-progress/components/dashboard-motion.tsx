import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ProgressBar, Skeleton, type ProgressBarProps } from '@learnverse/ui';

export const EASE = [0.22, 1, 0.36, 1] as const;

const sectionVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.45, ease: EASE },
  }),
  hover: {
    y: -4,
    transition: { type: 'spring', stiffness: 320, damping: 24 },
  },
};

export const childVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.15 + i * 0.07, duration: 0.4, ease: EASE },
  }),
  hover: {
    y: -5,
    scale: 1.015,
    transition: { type: 'spring', stiffness: 320, damping: 22 },
  },
};

/**
 * Section entrance animation. `inView` defers the reveal until scrolled into
 * viewport; `hover` adds a spring lift. Children using `childVariants` inherit
 * the reveal trigger for staggered entrances.
 */
export function Reveal({
  index = 0,
  inView = false,
  hover = false,
  children,
  className,
}: {
  index?: number;
  inView?: boolean;
  hover?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const allowHover = hover && !reduceMotion;

  return (
    <motion.section
      custom={index}
      initial={reduceMotion ? false : 'hidden'}
      {...(inView
        ? { whileInView: 'visible', viewport: { once: true, margin: '-70px' } }
        : { animate: 'visible' })}
      {...(allowHover ? { whileHover: 'hover' } : {})}
      variants={
        reduceMotion
          ? {
              hidden: { opacity: 1, y: 0 },
              visible: { opacity: 1, y: 0 },
            }
          : sectionVariants
      }
      className={className}
    >
      {children}
    </motion.section>
  );
}

/**
 * Animated number counter rendered through a motion value — the text updates
 * outside the React render loop, so counting costs no re-renders.
 */
export function CountUp({
  value,
  format = (n) => n.toLocaleString(),
  duration = 1.2,
  delay = 0.15,
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  const mv = useMotionValue(reduceMotion ? value : 0);
  const text = useTransform(mv, (v) => format(Math.round(v)));

  useEffect(() => {
    if (reduceMotion) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration, delay, ease: EASE });
    return () => controls.stop();
  }, [value, duration, delay, reduceMotion, mv]);

  return <motion.span>{text}</motion.span>;
}

/**
 * ProgressBar that animates via CSS transform (ProgressBar already transitions
 * the fill). Avoids per-tick React state updates that previously thrashed the
 * dashboard during entrance animations.
 */
export function AnimatedProgressBar({
  value = 0,
  delay = 0.2,
  ...props
}: ProgressBarProps & { delay?: number }) {
  const reduceMotion = useReducedMotion();
  const target = Math.round(Number(value));
  const [display, setDisplay] = useState(reduceMotion ? target : 0);

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(target);
      return;
    }
    setDisplay(0);
    const timer = window.setTimeout(() => setDisplay(target), Math.max(0, delay * 1000));
    return () => window.clearTimeout(timer);
  }, [target, delay, reduceMotion]);

  return <ProgressBar value={display} {...props} />;
}

/** Micro-interaction wrapper for buttons: spring scale on hover and press. */
export function Press({ children, className }: { children: ReactNode; className?: string }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) {
    return <div className={className ?? 'inline-flex'}>{children}</div>;
  }
  return (
    <motion.div
      className={className ?? 'inline-flex'}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
    >
      {children}
    </motion.div>
  );
}

export interface ParallaxHandlers {
  /** Foreground layer offset (follows the cursor). */
  x: MotionValue<number>;
  y: MotionValue<number>;
  /** Background layer offset (drifts the opposite way). */
  xInverse: MotionValue<number>;
  yInverse: MotionValue<number>;
  onMouseMove: (e: MouseEvent<HTMLElement>) => void;
  onMouseLeave: () => void;
}

/** Cursor parallax for hero backgrounds. Springs keep motion soft; transform-only. */
export function useMouseParallax(strength = 18): ParallaxHandlers {
  const reduceMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const spring = { stiffness: 55, damping: 18, mass: 0.6 };
  const x = useSpring(rawX, spring);
  const y = useSpring(rawY, spring);
  const xInverse = useTransform(x, (v) => -v * 0.6);
  const yInverse = useTransform(y, (v) => -v * 0.6);
  const boundsRef = useRef<DOMRect | null>(null);
  const frameRef = useRef<number | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const onMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (reduceMotion) return;
    if (!boundsRef.current) boundsRef.current = e.currentTarget.getBoundingClientRect();
    pointerRef.current = { x: e.clientX, y: e.clientY };
    if (frameRef.current != null) return;
    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = null;
      const rect = boundsRef.current;
      if (!rect) return;
      rawX.set(((pointerRef.current.x - rect.left) / rect.width - 0.5) * strength * 2);
      rawY.set(((pointerRef.current.y - rect.top) / rect.height - 0.5) * strength * 2);
    });
  };

  const onMouseLeave = () => {
    boundsRef.current = null;
    if (frameRef.current != null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    rawX.set(0);
    rawY.set(0);
  };

  return { x, y, xInverse, yInverse, onMouseMove, onMouseLeave };
}

const GLASS_SKELETON = 'rounded-3xl border border-border/60 bg-surface/70 p-6 backdrop-blur-xl';

/** Skeleton that mirrors the dashboard layout while data loads. */
export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className={`${GLASS_SKELETON} space-y-4 sm:p-8`}>
        <Skeleton height={22} width={140} />
        <Skeleton height={34} width="55%" />
        <Skeleton height={16} width="70%" />
        <div className="flex gap-2 pt-1">
          <Skeleton height={24} width={90} />
          <Skeleton height={24} width={110} />
          <Skeleton height={24} width={100} />
        </div>
        <Skeleton height={10} width="40%" className="mt-4" />
      </div>

      {/* Continue Learning · Daily Missions · AI Mentor */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-12">
        <div className={`${GLASS_SKELETON} space-y-3 xl:col-span-5`}>
          <Skeleton height={16} width={130} />
          <div className="flex items-start gap-4">
            <Skeleton height={80} width={80} className="shrink-0 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton height={22} width="70%" />
              <Skeleton height={14} width="85%" />
              <div className="flex gap-2 pt-1">
                <Skeleton height={22} width={80} />
                <Skeleton height={22} width={110} />
              </div>
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <Skeleton height={36} width={110} />
            <Skeleton height={36} width={120} />
          </div>
        </div>
        <div className={`${GLASS_SKELETON} space-y-3 xl:col-span-4`}>
          <Skeleton height={16} width={120} />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} height={52} width="100%" className="rounded-2xl" />
          ))}
        </div>
        <div className={`${GLASS_SKELETON} space-y-3 md:col-span-2 xl:col-span-3`}>
          <Skeleton height={16} width={90} />
          <div className="flex items-center gap-3">
            <Skeleton variant="circular" width={56} height={56} />
            <div className="flex-1 space-y-2">
              <Skeleton height={18} width="80%" />
              <Skeleton height={12} width="60%" />
            </div>
          </div>
          <Skeleton height={56} width="100%" className="rounded-2xl" />
          <Skeleton height={56} width="100%" className="rounded-2xl" />
          <div className="grid grid-cols-2 gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} height={56} width="100%" className="rounded-2xl" />
            ))}
          </div>
        </div>
      </div>

      {/* Learning Progress · Recent Activity */}
      <div className="grid gap-5 xl:grid-cols-12">
        <div className={`${GLASS_SKELETON} space-y-4 xl:col-span-7`}>
          <div className="flex items-center justify-between gap-3">
            <Skeleton height={16} width={150} />
            <Skeleton height={32} width={220} />
          </div>
          <div className="flex items-center gap-4">
            <Skeleton variant="circular" width={72} height={72} />
            <div className="flex flex-1 gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} height={60} width="100%" className="rounded-2xl" />
              ))}
            </div>
          </div>
          <Skeleton height={220} width="100%" className="rounded-2xl" />
        </div>
        <div className={`${GLASS_SKELETON} space-y-3 xl:col-span-5`}>
          <Skeleton height={16} width={140} />
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton variant="circular" width={36} height={36} className="shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton height={13} width="75%" />
                <Skeleton height={11} width="45%" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Deep-dive tabs */}
      <div className={`${GLASS_SKELETON} py-4`}>
        <Skeleton height={44} width="100%" />
      </div>
    </div>
  );
}
