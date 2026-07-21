import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn.js';
import { motion, useReducedMotion, DURATION, EASE_OUT_EXPO } from './motion-utils.js';

export interface HeroSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Buttons/links rendered below the description. */
  actions?: ReactNode;
  /** Illustration or media shown beside (lg+) or below the copy. */
  media?: ReactNode;
  /** Extra content under the actions (stats, avatars, badges). */
  footer?: ReactNode;
  background?: 'gradient' | 'plain';
  align?: 'start' | 'center';
  animated?: boolean;
}

/**
 * HeroSection — page hero with staggered copy entrance, optional media
 * column, and floating decorative background orbs.
 */
export function HeroSection({
  eyebrow,
  title,
  description,
  actions,
  media,
  footer,
  background = 'gradient',
  align = 'start',
  animated = true,
  className,
  ...props
}: HeroSectionProps) {
  const reduce = useReducedMotion();
  const centered = align === 'center' && !media;

  const item = (delay: number) =>
    animated
      ? {
          initial: { opacity: 0, y: reduce ? 0 : 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: DURATION.slower, delay, ease: EASE_OUT_EXPO },
        }
      : {};

  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-lv-2xl border border-border px-6 py-10 sm:px-10 sm:py-14',
        background === 'gradient' ? 'bg-gradient-hero' : 'bg-surface',
        className,
      )}
      {...props}
    >
      {background === 'gradient' ? (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <motion.div
            className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-primary/15 blur-3xl"
            animate={reduce || !animated ? undefined : { y: [0, 14, 0], x: [0, -8, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-secondary/15 blur-3xl"
            animate={reduce || !animated ? undefined : { y: [0, -12, 0], x: [0, 10, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      ) : null}

      <div
        className={cn(
          'relative grid items-center gap-8',
          media && 'lg:grid-cols-[1.1fr_0.9fr]',
          centered && 'justify-items-center text-center',
        )}
      >
        <div className={cn('min-w-0', centered && 'flex max-w-2xl flex-col items-center')}>
          {eyebrow ? (
            <motion.p
              {...item(0)}
              className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/70 px-3 py-1 text-caption font-semibold text-primary backdrop-blur-sm"
            >
              {eyebrow}
            </motion.p>
          ) : null}
          <motion.h1 {...item(0.08)} className="text-display-md text-foreground sm:text-display-lg">
            {title}
          </motion.h1>
          {description ? (
            <motion.p {...item(0.16)} className="mt-4 max-w-xl text-body-lg text-foreground-secondary">
              {description}
            </motion.p>
          ) : null}
          {actions ? (
            <motion.div {...item(0.24)} className="mt-6 flex flex-wrap items-center gap-3">
              {actions}
            </motion.div>
          ) : null}
          {footer ? (
            <motion.div {...item(0.32)} className="mt-8">
              {footer}
            </motion.div>
          ) : null}
        </div>
        {media ? (
          <motion.div
            className="relative mx-auto w-full max-w-md lg:max-w-none"
            initial={animated ? { opacity: 0, scale: reduce ? 1 : 0.96 } : undefined}
            animate={animated ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: DURATION.slower, delay: 0.15, ease: EASE_OUT_EXPO }}
          >
            {media}
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}
