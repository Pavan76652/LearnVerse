import { useState, type ReactNode } from 'react';
import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ConceptFrame } from './ConceptFrame';
import { CONCEPT_TONES, type ConceptTone } from './types';

export interface IllustrationHotspot {
  id: string;
  /** Position as a percentage of the illustration, 0–100. */
  x: number;
  y: number;
  label: string;
  explanation: string;
  tone?: ConceptTone;
}

export interface LabeledIllustrationProps {
  title?: string;
  /** The illustration (ideally an inline SVG) the labels sit on top of. */
  children: ReactNode;
  hotspots: IllustrationHotspot[];
  /** Height of the illustration stage in px. Defaults to 240. */
  height?: number;
  caption?: string;
  className?: string;
}

/**
 * Interactive labels — numbered markers pinned over any illustration.
 * Hover, focus, or tap a marker to reveal its explanation; a numbered
 * legend below keeps everything readable on touch and for screen readers.
 */
export function LabeledIllustration({
  title,
  children,
  hotspots,
  height = 240,
  caption,
  className,
}: LabeledIllustrationProps) {
  const reduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <ConceptFrame eyebrow="Interactive labels" title={title} caption={caption} className={className}>
      <div
        className="relative overflow-hidden rounded-xl border border-border/60 bg-background/40"
        style={{ height }}
      >
        <div className="absolute inset-0 flex items-center justify-center" aria-hidden>
          {children}
        </div>

        {hotspots.map((spot, index) => {
          const tone = CONCEPT_TONES[spot.tone ?? 'primary'];
          const active = activeId === spot.id;
          // Keep tooltips inside the frame near the edges.
          const align = spot.x < 30 ? 'left' : spot.x > 70 ? 'right' : 'center';
          return (
            <div
              key={spot.id}
              className="absolute z-10"
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            >
              <button
                type="button"
                onMouseEnter={() => setActiveId(spot.id)}
                onMouseLeave={() => setActiveId((prev) => (prev === spot.id ? null : prev))}
                onFocus={() => setActiveId(spot.id)}
                onBlur={() => setActiveId((prev) => (prev === spot.id ? null : prev))}
                onClick={() => setActiveId((prev) => (prev === spot.id ? null : spot.id))}
                aria-label={`${index + 1}: ${spot.label}`}
                aria-describedby={active ? `${spot.id}-tip` : undefined}
                className={cn(
                  'lv-focus-ring relative flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full',
                  'text-caption font-bold text-white shadow-md transition-transform duration-200 hover:scale-110',
                  tone.dot,
                )}
              >
                {!reduceMotion ? (
                  <motion.span
                    className={cn('absolute inset-0 rounded-full', tone.dot)}
                    animate={{ scale: [1, 1.6], opacity: [0.45, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut', delay: index * 0.3 }}
                    aria-hidden
                  />
                ) : null}
                <span className="relative">{index + 1}</span>
              </button>

              <AnimatePresence>
                {active ? (
                  <motion.div
                    id={`${spot.id}-tip`}
                    role="tooltip"
                    initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className={cn(
                      'absolute bottom-full z-20 mb-3 w-52 rounded-xl border border-border/70 bg-surface p-3 shadow-lg',
                      align === 'left' && '-left-3',
                      align === 'center' && 'left-1/2 -translate-x-1/2',
                      align === 'right' && '-right-3',
                    )}
                  >
                    <Text size="caption" className={cn('font-semibold', tone.text)}>
                      {spot.label}
                    </Text>
                    <Text size="caption" className="mt-0.5 leading-relaxed text-foreground-secondary">
                      {spot.explanation}
                    </Text>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Legend keeps explanations accessible on touch and for screen readers. */}
      <ol className="mt-3 grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
        {hotspots.map((spot, index) => {
          const tone = CONCEPT_TONES[spot.tone ?? 'primary'];
          return (
            <li key={spot.id} className="flex items-start gap-2">
              <span
                className={cn(
                  'mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white',
                  tone.dot,
                )}
                aria-hidden
              >
                {index + 1}
              </span>
              <Text size="caption" className="leading-relaxed text-foreground-secondary">
                <span className="font-semibold text-foreground">{spot.label}.</span> {spot.explanation}
              </Text>
            </li>
          );
        })}
      </ol>
    </ConceptFrame>
  );
}
