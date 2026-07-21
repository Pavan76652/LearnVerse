/**
 * Ambient effects: scroll parallax, mouse parallax, floating, glow pulse,
 * and clip-path image reveal. All disable themselves under
 * `prefers-reduced-motion`.
 */
import { DURATION, EASE_OUT_EXPO } from '@learnverse/ui';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useRef, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';

export interface ParallaxProps {
  children: ReactNode;
  className?: string;
  /**
   * Parallax strength in pixels. Positive values drift down as you scroll
   * (background feel); negative values drift up (foreground feel).
   */
  offset?: number;
}

/** Scroll-linked vertical parallax drift. */
export function Parallax({ children, className, offset = 40 }: ParallaxProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <motion.div ref={ref} className={className} style={reduce ? undefined : { y }}>
      {children}
    </motion.div>
  );
}

export interface MouseParallaxProps {
  children: ReactNode;
  className?: string;
  /** Max pixels the content shifts toward the pointer. */
  strength?: number;
}

/** Content gently follows the pointer inside its bounds (hero decorations). */
export function MouseParallax({ children, className, strength = 10 }: MouseParallaxProps) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 120, damping: 20, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 120, damping: 20, mass: 0.4 });

  const onMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(((e.clientX - rect.left) / rect.width - 0.5) * 2 * strength);
    y.set(((e.clientY - rect.top) / rect.height - 0.5) * 2 * strength);
  };

  const onMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div className={className} onMouseMove={onMouseMove} onMouseLeave={onMouseLeave}>
      <motion.div style={reduce ? undefined : { x: sx, y: sy }}>{children}</motion.div>
    </div>
  );
}

export interface FloatingProps {
  children: ReactNode;
  className?: string;
  /** Vertical travel in pixels. */
  distance?: number;
  /** Seconds for one full up-down cycle. */
  period?: number;
  /** Offsets the phase so sibling elements don't bob in sync. */
  delay?: number;
}

/** Slow, infinite up-down bob for illustrations and decorative shapes. */
export function Floating({ children, className, distance = 8, period = 5, delay = 0 }: FloatingProps) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      animate={{ y: [0, -distance, 0] }}
      transition={{ duration: period, delay, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}

export interface GlowProps {
  children: ReactNode;
  className?: string;
  /** CSS color for the glow; defaults to the primary token. */
  color?: string;
  /** Blur radius of the glow at its peak, in pixels. */
  radius?: number;
  /** Seconds for one pulse cycle. Set `pulse` false for a static glow. */
  period?: number;
  pulse?: boolean;
}

/** Soft colored glow, optionally breathing. */
export function Glow({
  children,
  className,
  color = 'color-mix(in srgb, var(--lv-primary) 45%, transparent)',
  radius = 28,
  period = 3.2,
  pulse = true,
}: GlowProps) {
  const reduce = useReducedMotion();
  const still = { boxShadow: `0 0 ${radius}px 0 ${color}` };
  if (reduce || !pulse) {
    return (
      <div className={className} style={still}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      className={className}
      animate={{
        boxShadow: [
          `0 0 ${Math.round(radius * 0.5)}px 0 ${color}`,
          `0 0 ${radius}px 2px ${color}`,
          `0 0 ${Math.round(radius * 0.5)}px 0 ${color}`,
        ],
      }}
      transition={{ duration: period, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}

export interface ImageRevealProps {
  children: ReactNode;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right';
  duration?: number;
  delay?: number;
}

const CLIP: Record<NonNullable<ImageRevealProps['direction']>, { hidden: string; shown: string }> = {
  up: { hidden: 'inset(100% 0 0 0)', shown: 'inset(0 0 0 0)' },
  down: { hidden: 'inset(0 0 100% 0)', shown: 'inset(0 0 0 0)' },
  left: { hidden: 'inset(0 0 0 100%)', shown: 'inset(0 0 0 0)' },
  right: { hidden: 'inset(0 100% 0 0)', shown: 'inset(0 0 0 0)' },
};

/** Clip-path wipe reveal for images/illustrations when scrolled into view. */
export function ImageReveal({
  children,
  className,
  direction = 'up',
  duration = 0.7,
  delay = 0,
}: ImageRevealProps) {
  const reduce = useReducedMotion();
  const clip = CLIP[direction];
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 0 } : { clipPath: clip.hidden, scale: 1.04 }}
      whileInView={reduce ? { opacity: 1 } : { clipPath: clip.shown, scale: 1 }}
      viewport={{ once: true, margin: '-48px' }}
      transition={{
        duration: reduce ? DURATION.normal : duration,
        delay,
        ease: EASE_OUT_EXPO,
      }}
    >
      {children}
    </motion.div>
  );
}
