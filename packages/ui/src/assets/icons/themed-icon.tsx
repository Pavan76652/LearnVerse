import type { CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/cn.js';
import { ILLUSTRATION_PALETTE, type IllustrationTone } from '../style.js';
import { resolveIcon, type IconName } from './registry.js';

export interface ThemedIconProps {
  /** Semantic name, e.g. `"category.web"`, `"achievement.streak"`, `"ai.tutor"`. */
  name: IconName;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Palette tone for the gradient tile. */
  tone?: IllustrationTone;
  /** Tile shape. */
  shape?: 'rounded' | 'circle' | 'squircle';
  /** Plain icon without the gradient tile. */
  bare?: boolean;
  /** Gentle hover interaction (scale + tilt). */
  interactive?: boolean;
  className?: string;
  /** Accessible label; omit for decorative icons. */
  label?: string;
}

const sizes = {
  sm: { tile: 'h-8 w-8', icon: 'h-4 w-4' },
  md: { tile: 'h-10 w-10', icon: 'h-5 w-5' },
  lg: { tile: 'h-12 w-12', icon: 'h-6 w-6' },
  xl: { tile: 'h-16 w-16', icon: 'h-8 w-8' },
} as const;

const shapes = {
  rounded: 'rounded-lv',
  circle: 'rounded-full',
  squircle: 'rounded-lv-xl',
} as const;

function tileStyle(tone: IllustrationTone): CSSProperties {
  const [from, to] = ILLUSTRATION_PALETTE[tone];
  return { backgroundImage: `linear-gradient(135deg, ${from}, ${to})` };
}

/**
 * ThemedIcon — the platform's standard icon presentation: a lucide icon on
 * a soft gradient tile in the shared illustration palette.
 */
export function ThemedIcon({
  name,
  size = 'md',
  tone = 'sky',
  shape = 'rounded',
  bare = false,
  interactive = false,
  className,
  label,
}: ThemedIconProps) {
  const reduce = useReducedMotion();
  const Icon = resolveIcon(name);
  const s = sizes[size];

  if (bare) {
    return (
      <Icon
        className={cn(s.icon, className)}
        aria-hidden={label ? undefined : true}
        aria-label={label}
        role={label ? 'img' : undefined}
      />
    );
  }

  return (
    <motion.span
      className={cn('inline-flex shrink-0 items-center justify-center text-white shadow-lv-sm', s.tile, shapes[shape], className)}
      style={tileStyle(tone)}
      whileHover={interactive && !reduce ? { scale: 1.08, rotate: -3 } : undefined}
      whileTap={interactive && !reduce ? { scale: 0.95 } : undefined}
      transition={{ type: 'spring', stiffness: 380, damping: 18 }}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
    >
      <Icon className={s.icon} aria-hidden />
    </motion.span>
  );
}
