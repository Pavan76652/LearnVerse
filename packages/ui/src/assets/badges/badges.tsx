/**
 * Badge artwork — achievement medals, level chips, and streak badges in the
 * shared illustration style.
 */
import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/cn.js';
import { Gradient, Sparkle, useGradientIds, type IllustrationTone } from '../style.js';
import { StreakFlame } from '../animations/animated-icons.js';

export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'platinum';

const TIER_COLORS: Record<BadgeTier, [string, string]> = {
  bronze: ['#d97706', '#92400e'],
  silver: ['#cbd5e1', '#64748b'],
  gold: ['#fbbf24', '#d97706'],
  platinum: ['#a5f3fc', '#818cf8'],
};

export interface AchievementBadgeProps {
  tier?: BadgeTier;
  /** Emoji, glyph, or small icon shown in the medal center. */
  icon?: ReactNode;
  earned?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  /** Accessible label; omit for decorative use. */
  label?: string;
}

const badgeSizes = { sm: 'h-12 w-12 text-base', md: 'h-16 w-16 text-xl', lg: 'h-24 w-24 text-3xl' } as const;

/** Medal badge with ribbon, tier gradient ring, and earned/locked states. */
export function AchievementBadge({
  tier = 'gold',
  icon = '★',
  earned = true,
  size = 'md',
  className,
  label,
}: AchievementBadgeProps) {
  const [violet] = useGradientIds('violet');
  const reduce = useReducedMotion();
  const [from, to] = TIER_COLORS[tier];

  return (
    <span
      className={cn('relative inline-flex items-center justify-center', badgeSizes[size], className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox="0 0 96 96" fill="none" className={cn('absolute inset-0 h-full w-full', !earned && 'opacity-40 grayscale')} aria-hidden focusable="false">
        <defs>
          <Gradient id={violet!} tone="violet" />
          <linearGradient id={`${violet}-tier`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={from} />
            <stop offset="100%" stopColor={to} />
          </linearGradient>
        </defs>
        {/* ribbon */}
        <path d="M34 58l-8 28 22-12 22 12-8-28" fill={`url(#${violet})`} opacity="0.85" />
        {/* medal */}
        <circle cx="48" cy="40" r="30" fill={`url(#${violet}-tier)`} />
        <circle cx="48" cy="40" r="24" fill="#fff" opacity="0.18" />
        <circle cx="48" cy="40" r="30" stroke="#fff" strokeWidth="2" opacity="0.35" />
        {earned ? (
          <>
            <Sparkle x={20} y={16} size={5} fill={`url(#${violet})`} opacity={0.9} />
            <Sparkle x={80} y={24} size={4} fill={`url(#${violet})`} opacity={0.8} />
          </>
        ) : null}
      </svg>
      <motion.span
        className={cn('relative -translate-y-1 text-white drop-shadow', !earned && 'opacity-50 grayscale')}
        whileHover={earned && !reduce ? { scale: 1.15, rotate: -6 } : undefined}
        transition={{ type: 'spring', stiffness: 320, damping: 14 }}
        aria-hidden
      >
        {icon}
      </motion.span>
    </span>
  );
}

export interface LevelBadgeProps {
  level: number;
  tone?: IllustrationTone;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const levelSizes = { sm: 'h-10 w-10 text-caption', md: 'h-14 w-14 text-body-sm', lg: 'h-20 w-20 text-h4' } as const;

/** Hexagonal level chip with gradient fill. */
export function LevelBadge({ level, tone = 'sky', size = 'md', className }: LevelBadgeProps) {
  const [grad] = useGradientIds(tone);
  return (
    <span
      className={cn('relative inline-flex items-center justify-center font-bold text-white', levelSizes[size], className)}
      role="img"
      aria-label={`Level ${level}`}
    >
      <svg viewBox="0 0 64 64" fill="none" className="absolute inset-0 h-full w-full" aria-hidden focusable="false">
        <defs>
          <Gradient id={grad!} tone={tone} />
        </defs>
        <path
          d="M32 4l22 12.5v27L32 56 10 43.5v-27L32 4Z"
          fill={`url(#${grad})`}
          stroke="#fff"
          strokeOpacity="0.35"
          strokeWidth="2"
        />
      </svg>
      <span className="relative" aria-hidden>
        {level}
      </span>
    </span>
  );
}

export interface StreakBadgeProps {
  days: number;
  size?: 'sm' | 'md';
  className?: string;
}

/** Streak counter with the animated flame. */
export function StreakBadge({ days, size = 'md', className }: StreakBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning-subtle font-semibold text-foreground',
        size === 'md' ? 'px-3 py-1.5 text-body-sm' : 'px-2.5 py-1 text-caption',
        className,
      )}
      role="img"
      aria-label={`${days} day streak`}
    >
      <StreakFlame className={size === 'md' ? 'h-5 w-5' : 'h-4 w-4'} />
      <span aria-hidden>{days}</span>
    </span>
  );
}
