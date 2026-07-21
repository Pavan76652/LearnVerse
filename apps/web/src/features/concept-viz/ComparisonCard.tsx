import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Circle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { ConceptFrame } from './ConceptFrame';
import { CONCEPT_TONES, type ConceptItem } from './types';

export interface ComparisonSide extends ConceptItem {
  /** Bullet points describing this side. */
  points: string[];
}

export interface ComparisonCardProps {
  title?: string;
  left: ComparisonSide;
  right: ComparisonSide;
  caption?: string;
  className?: string;
}

function SidePanel({ side, delay, fallbackTone }: { side: ComparisonSide; delay: number; fallbackTone: 'sky' | 'violet' }) {
  const reduceMotion = useReducedMotion();
  const tone = CONCEPT_TONES[side.tone ?? fallbackTone];
  const Icon = side.icon ?? Circle;

  return (
    <motion.div
      className={cn('rounded-xl border bg-surface/90 p-4 shadow-sm', tone.border, tone.soft)}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay, ease: [0.32, 0.72, 0, 1] }}
    >
      <div className="flex items-center gap-2.5">
        <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', tone.chip)} aria-hidden>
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
      <motion.ul
        className="mt-3 space-y-1.5"
        initial={reduceMotion ? false : 'hidden'}
        whileInView="show"
        viewport={{ once: true, margin: '-40px' }}
        variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: delay + 0.15 } } }}
      >
        {side.points.map((point) => (
          <motion.li
            key={point}
            className="flex items-start gap-2 text-body-sm text-foreground-secondary"
            variants={{
              hidden: { opacity: 0, x: reduceMotion ? 0 : -8 },
              show: { opacity: 1, x: 0, transition: { duration: 0.25 } },
            }}
          >
            <span className={cn('mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full', tone.dot)} aria-hidden />
            <span className="leading-relaxed">{point}</span>
          </motion.li>
        ))}
      </motion.ul>
    </motion.div>
  );
}

/**
 * Comparison — two concepts side by side with a "VS" divider and staggered
 * bullet points. Stacks vertically on small screens.
 */
export function ComparisonCard({ title, left, right, caption, className }: ComparisonCardProps) {
  return (
    <ConceptFrame eyebrow="Comparison" title={title} caption={caption} className={className}>
      <div className="relative grid gap-3 sm:grid-cols-2 sm:gap-5">
        <SidePanel side={left} delay={0} fallbackTone="sky" />
        <SidePanel side={right} delay={0.12} fallbackTone="violet" />
        <span
          className="absolute left-1/2 top-1/2 hidden h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border/70 bg-surface text-caption font-bold text-foreground-muted shadow-md sm:flex"
          aria-hidden
        >
          VS
        </span>
      </div>
    </ConceptFrame>
  );
}
