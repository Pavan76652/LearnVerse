import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Circle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { InfographicFrame } from './InfographicFrame';
import { INFOGRAPHIC_TONES, type InfographicItem, type InfographicTone } from './types';

export interface ComparisonInfographicSide extends InfographicItem {
  points: string[];
}

export interface ComparisonInfographicProps {
  title?: string;
  left: ComparisonInfographicSide;
  right: ComparisonInfographicSide;
  /** Divider badge text. Defaults to "VS". */
  dividerLabel?: string;
  caption?: string;
  className?: string;
}

function Side({
  side,
  fallbackTone,
  delay,
}: {
  side: ComparisonInfographicSide;
  fallbackTone: InfographicTone;
  delay: number;
}) {
  const reduceMotion = useReducedMotion();
  const tone = INFOGRAPHIC_TONES[side.tone ?? fallbackTone];
  const Icon = side.icon ?? Circle;
  return (
    <motion.div
      className={cn('overflow-hidden rounded-xl border shadow-sm', tone.border)}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay, ease: [0.32, 0.72, 0, 1] }}
    >
      <div className={cn('flex items-center gap-2.5 px-4 py-3', tone.soft)}>
        <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', tone.dot)} aria-hidden>
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <Text className="font-semibold text-foreground">{side.label}</Text>
          {side.description ? (
            <Text size="caption" className="text-foreground-muted">
              {side.description}
            </Text>
          ) : null}
        </div>
      </div>
      <ul className="space-y-2 bg-surface/90 px-4 py-3">
        {side.points.map((point, i) => (
          <motion.li
            key={point}
            className="flex items-start gap-2 text-body-sm text-foreground-secondary"
            initial={reduceMotion ? false : { opacity: 0, x: -6 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.25, delay: delay + 0.15 + i * 0.06 }}
          >
            <span className={cn('mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full', tone.dot)} aria-hidden />
            <span className="leading-relaxed">{point}</span>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}

/**
 * Comparison infographic — two tinted halves with header bands and bullet
 * rows, split by a floating divider badge.
 */
export function ComparisonInfographic({
  title,
  left,
  right,
  dividerLabel = 'VS',
  caption,
  className,
}: ComparisonInfographicProps) {
  return (
    <InfographicFrame eyebrow="Comparison" title={title} caption={caption} className={className}>
      <div className="relative grid gap-3 sm:grid-cols-2 sm:gap-5">
        <Side side={left} fallbackTone="sky" delay={0} />
        <Side side={right} fallbackTone="violet" delay={0.1} />
        <span
          className="absolute left-1/2 top-1/2 hidden h-9 min-w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border/70 bg-surface px-2 text-caption font-bold text-foreground-muted shadow-md sm:flex"
          aria-hidden
        >
          {dividerLabel}
        </span>
      </div>
    </InfographicFrame>
  );
}
