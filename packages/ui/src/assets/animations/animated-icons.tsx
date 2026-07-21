/**
 * Animated SVG icons — hand-drawn in the shared illustration style with
 * purposeful, subtle motion. All loops pause under `prefers-reduced-motion`.
 */
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/cn.js';
import { Gradient, Sparkle, useGradientIds } from '../style.js';

export interface AnimatedIconProps {
  className?: string;
  /** Accessible label; omit for decorative use. */
  label?: string;
}

function svgA11y(label?: string) {
  return label
    ? ({ role: 'img', 'aria-label': label } as const)
    : ({ 'aria-hidden': true } as const);
}

/** Success check that draws itself in a gradient ring. */
export function SuccessCheck({ className, label }: AnimatedIconProps) {
  const [emerald] = useGradientIds('emerald');
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={cn('h-12 w-12', className)} focusable="false" {...svgA11y(label)}>
      <defs>
        <Gradient id={emerald!} tone="emerald" />
      </defs>
      <motion.circle
        cx="24"
        cy="24"
        r="20"
        stroke={`url(#${emerald})`}
        strokeWidth="3"
        initial={reduce ? undefined : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
      <motion.path
        d="M15 24.5l6.5 6.5L33 18"
        stroke={`url(#${emerald})`}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? undefined : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.4, delay: 0.45, ease: 'easeOut' }}
      />
    </svg>
  );
}

/** Streak flame with a gentle flicker. */
export function StreakFlame({ className, label }: AnimatedIconProps) {
  const [amber, rose] = useGradientIds('amber', 'rose');
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={cn('h-12 w-12', className)} focusable="false" {...svgA11y(label)}>
      <defs>
        <Gradient id={amber!} tone="amber" rotate={90} />
        <Gradient id={rose!} tone="rose" rotate={90} />
      </defs>
      <motion.path
        d="M24 6c1 7-8 10-8 20a12 12 0 0 0 24 0c0-6-3-9-6-13-1 4-2 6-5 7 1-5-1-11-5-14Z"
        fill={`url(#${amber})`}
        animate={reduce ? undefined : { scaleY: [1, 1.06, 0.98, 1], scaleX: [1, 0.97, 1.03, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '24px 40px' }}
      />
      <motion.path
        d="M24 22c.5 4-4 5.5-4 10a6 6 0 0 0 12 0c0-3-1.5-4.5-3-6.5-.5 2-1 3-2.5 3.5.5-2.5-.5-5-2.5-7Z"
        fill={`url(#${rose})`}
        opacity="0.9"
        animate={reduce ? undefined : { scaleY: [1, 1.1, 0.95, 1] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
        style={{ transformOrigin: '24px 40px' }}
      />
    </svg>
  );
}

/** AI sparkle cluster with a breathing pulse. */
export function AiSparkle({ className, label }: AnimatedIconProps) {
  const [violet, sky] = useGradientIds('violet', 'sky');
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={cn('h-12 w-12', className)} focusable="false" {...svgA11y(label)}>
      <defs>
        <Gradient id={violet!} tone="violet" />
        <Gradient id={sky!} tone="sky" />
      </defs>
      <motion.g
        animate={reduce ? undefined : { scale: [1, 1.08, 1], opacity: [0.9, 1, 0.9] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '22px 24px' }}
      >
        <Sparkle x={22} y={24} size={14} fill={`url(#${violet})`} />
      </motion.g>
      <motion.g
        animate={reduce ? undefined : { scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
        style={{ transformOrigin: '37px 13px' }}
      >
        <Sparkle x={37} y={13} size={6} fill={`url(#${sky})`} />
      </motion.g>
      <motion.g
        animate={reduce ? undefined : { scale: [1, 1.15, 1], opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
        style={{ transformOrigin: '38px 36px' }}
      >
        <Sparkle x={38} y={36} size={5} fill={`url(#${sky})`} />
      </motion.g>
    </svg>
  );
}

/** XP star that pops and glints. */
export function XpStar({ className, label }: AnimatedIconProps) {
  const [amber] = useGradientIds('amber');
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={cn('h-12 w-12', className)} focusable="false" {...svgA11y(label)}>
      <defs>
        <Gradient id={amber!} tone="amber" />
      </defs>
      <motion.path
        d="M24 6l5.2 11.4L41 19l-8.8 8 2.3 12L24 33l-10.5 6 2.3-12L7 19l11.8-1.6L24 6Z"
        fill={`url(#${amber})`}
        initial={reduce ? undefined : { scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 14 }}
        style={{ transformOrigin: '24px 24px' }}
      />
      <motion.g
        animate={reduce ? undefined : { opacity: [0, 1, 0], x: [-2, 2, -2] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
      >
        <path d="M14 12l2 2M34 34l2 2" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
      </motion.g>
    </svg>
  );
}

/** Orbiting-dots loader in the platform palette. */
export function LoadingOrbit({ className, label = 'Loading' }: AnimatedIconProps) {
  const [sky, violet, emerald] = useGradientIds('sky', 'violet', 'emerald');
  const reduce = useReducedMotion();
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={cn('h-10 w-10', className)}
      focusable="false"
      role="status"
      aria-label={label}
    >
      <defs>
        <Gradient id={sky!} tone="sky" />
        <Gradient id={violet!} tone="violet" />
        <Gradient id={emerald!} tone="emerald" />
      </defs>
      <circle cx="24" cy="24" r="16" stroke={`url(#${violet})`} strokeWidth="1.5" strokeDasharray="2 6" opacity="0.4" />
      <motion.g
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
        style={{ transformOrigin: '24px 24px' }}
      >
        <circle cx="24" cy="8" r="4" fill={`url(#${sky})`} />
        <circle cx="38" cy="31" r="3" fill={`url(#${violet})`} />
        <circle cx="10" cy="31" r="2.5" fill={`url(#${emerald})`} />
      </motion.g>
    </svg>
  );
}

/** Trophy with a celebratory bounce and sparkles. */
export function TrophyBounce({ className, label }: AnimatedIconProps) {
  const [amber, violet] = useGradientIds('amber', 'violet');
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 48 48" fill="none" className={cn('h-12 w-12', className)} focusable="false" {...svgA11y(label)}>
      <defs>
        <Gradient id={amber!} tone="amber" />
        <Gradient id={violet!} tone="violet" />
      </defs>
      <motion.g
        animate={reduce ? undefined : { y: [0, -3, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M15 8h18v10a9 9 0 0 1-18 0V8Z"
          fill={`url(#${amber})`}
        />
        <path
          d="M15 10h-4a2 2 0 0 0-2 2c0 4 3 7 7 7M33 10h4a2 2 0 0 1 2 2c0 4-3 7-7 7"
          stroke={`url(#${amber})`}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path d="M21 27h6v5h-6z" fill={`url(#${amber})`} opacity="0.85" />
        <rect x="16" y="32" width="16" height="5" rx="2" fill={`url(#${violet})`} opacity="0.9" />
      </motion.g>
      <motion.g
        animate={reduce ? undefined : { opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkle x={9} y={26} size={4} fill={`url(#${violet})`} />
        <Sparkle x={40} y={28} size={5} fill={`url(#${amber})`} />
      </motion.g>
    </svg>
  );
}
