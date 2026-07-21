import { useState } from 'react';
import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Circle } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CONCEPT_TONES, type ConceptItem } from './types';

/** Animated marching-dash arrow used between flow stages. */
export function FlowArrow({ vertical = false }: { vertical?: boolean }) {
  const reduceMotion = useReducedMotion();
  return (
    <span
      className={cn('flex items-center justify-center text-foreground-muted', vertical && 'rotate-90')}
      aria-hidden
    >
      <svg width="44" height="16" viewBox="0 0 44 16" fill="none">
        <motion.line
          x1="2"
          y1="8"
          x2="33"
          y2="8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="5 5"
          animate={reduceMotion ? undefined : { strokeDashoffset: [0, -20] }}
          transition={{ repeat: Infinity, duration: 1.1, ease: 'linear' }}
        />
        <path d="M34 2.5 L42 8 L34 13.5 Z" fill="currentColor" />
      </svg>
    </span>
  );
}

export interface ConceptItemCardProps {
  item: ConceptItem;
  /** Small index chip shown before the label. */
  index?: number;
  /** Show the description as a hover/focus tooltip instead of inline. */
  tooltip?: boolean;
  delay?: number;
  className?: string;
}

/**
 * Labeled item chip with icon and either an inline description or a
 * hover/focus explanation tooltip.
 */
export function ConceptItemCard({ item, index, tooltip = false, delay = 0, className }: ConceptItemCardProps) {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const tone = CONCEPT_TONES[item.tone ?? 'primary'];
  const Icon = item.icon ?? Circle;
  const hasTooltip = tooltip && Boolean(item.description);

  return (
    <motion.div
      className={cn('relative', className)}
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.3, delay, ease: [0.32, 0.72, 0, 1] }}
    >
      <div
        tabIndex={hasTooltip ? 0 : undefined}
        role={hasTooltip ? 'button' : undefined}
        aria-describedby={hasTooltip && open ? `${item.id}-tip` : undefined}
        onMouseEnter={hasTooltip ? () => setOpen(true) : undefined}
        onMouseLeave={hasTooltip ? () => setOpen(false) : undefined}
        onFocus={hasTooltip ? () => setOpen(true) : undefined}
        onBlur={hasTooltip ? () => setOpen(false) : undefined}
        className={cn(
          'flex items-start gap-2.5 rounded-xl border bg-surface/90 px-3 py-2.5 shadow-sm transition-all duration-200',
          tone.border,
          hasTooltip && 'lv-focus-ring cursor-help hover:-translate-y-0.5 hover:shadow-md',
        )}
      >
        <span className={cn('mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg', tone.chip)} aria-hidden>
          <Icon className="h-3.5 w-3.5" />
        </span>
        <span className="min-w-0">
          <span className="flex items-baseline gap-1.5">
            {index !== undefined ? (
              <span className={cn('text-caption font-bold tabular-nums', tone.text)}>{index}.</span>
            ) : null}
            <Text as="span" size="sm" className="font-semibold text-foreground">
              {item.label}
            </Text>
          </span>
          {!tooltip && item.description ? (
            <Text size="caption" className="mt-0.5 block leading-relaxed text-foreground-muted">
              {item.description}
            </Text>
          ) : null}
        </span>
      </div>

      <AnimatePresence>
        {hasTooltip && open ? (
          <motion.div
            id={`${item.id}-tip`}
            role="tooltip"
            initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-xl border border-border/70 bg-surface p-3 shadow-lg"
          >
            <Text size="caption" className="leading-relaxed text-foreground-secondary">
              {item.description}
            </Text>
            <span
              className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-border/70 bg-surface"
              aria-hidden
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
