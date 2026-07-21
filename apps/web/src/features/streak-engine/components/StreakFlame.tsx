import { cn } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';
import { Flame } from 'lucide-react';

export interface StreakFlameProps {
  active?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = {
  sm: { wrap: 'h-9 w-9', icon: 'h-4 w-4' },
  md: { wrap: 'h-12 w-12', icon: 'h-6 w-6' },
  lg: { wrap: 'h-16 w-16', icon: 'h-8 w-8' },
};

/** Animated fire medallion for streak displays. */
export function StreakFlame({ active = true, size = 'md', className }: StreakFlameProps) {
  const reduceMotion = useReducedMotion();
  const dims = SIZES[size];

  return (
    <span
      className={cn(
        'relative inline-flex items-center justify-center rounded-full',
        dims.wrap,
        active
          ? 'bg-gradient-to-br from-orange-400/30 via-amber-500/20 to-red-600/25 text-orange-500'
          : 'bg-background-subtle text-foreground-muted',
        className,
      )}
      aria-hidden
    >
      {active && !reduceMotion ? (
        <motion.span
          className="absolute inset-0 rounded-full bg-orange-400/25 blur-md"
          animate={{ opacity: [0.35, 0.85, 0.35], scale: [0.92, 1.08, 0.92] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      ) : null}
      <motion.span
        animate={
          active && !reduceMotion
            ? { y: [0, -2, 0], rotate: [-4, 4, -4], scale: [1, 1.06, 1] }
            : undefined
        }
        transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
        className="relative"
      >
        <Flame className={dims.icon} />
      </motion.span>
    </span>
  );
}
