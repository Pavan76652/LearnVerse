import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Circle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { InfographicFrame } from './InfographicFrame';
import { INFOGRAPHIC_TONES, resolveTone, type InfographicItem } from './types';

export interface CircularInfographicProps {
  title?: string;
  /** Center label, e.g. the cycle's name. */
  center: string;
  /** Segments arranged clockwise around the center. */
  items: InfographicItem[];
  caption?: string;
  className?: string;
}

const RING_RADIUS = 118;
const STAGE = 340;

/**
 * Circular infographic — a cycle of segments arranged around a central hub
 * with a dashed ring. Falls back to a numbered legend on small screens
 * (which also serves screen readers).
 */
export function CircularInfographic({
  title,
  center,
  items,
  caption,
  className,
}: CircularInfographicProps) {
  const reduceMotion = useReducedMotion();
  const half = STAGE / 2;

  return (
    <InfographicFrame eyebrow="Cycle" title={title} caption={caption} className={className}>
      {/* Ring view (desktop/tablet) */}
      <div className="hidden justify-center sm:flex" aria-hidden>
        <div className="relative" style={{ width: STAGE, height: STAGE }}>
          <svg className="absolute inset-0 h-full w-full text-border" role="presentation">
            <circle
              cx={half}
              cy={half}
              r={RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="4 6"
            />
          </svg>

          <motion.div
            className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-primary to-violet-500 p-2 text-center shadow-md"
            initial={reduceMotion ? false : { scale: 0.85, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
          >
            <span className="text-body-sm font-bold leading-snug text-white">{center}</span>
          </motion.div>

          {items.map((item, index) => {
            const tone = INFOGRAPHIC_TONES[resolveTone(item, index)];
            const Icon = item.icon ?? Circle;
            const angle = -Math.PI / 2 + (index * 2 * Math.PI) / items.length;
            const x = half + Math.cos(angle) * RING_RADIUS;
            const y = half + Math.sin(angle) * RING_RADIUS;
            return (
              <motion.div
                key={item.id}
                className="absolute flex w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center"
                style={{ left: x, top: y }}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.3, delay: 0.1 + index * 0.08, ease: [0.32, 0.72, 0, 1] }}
              >
                <span
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full shadow-sm ring-4 ring-surface',
                    tone.dot,
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="mt-1 rounded-md bg-surface/90 px-1.5 py-0.5 text-caption font-semibold text-foreground shadow-sm">
                  {item.label}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Legend (always for screen readers; the only view on phones) */}
      <ol className={cn('space-y-2 sm:mt-4 sm:grid sm:grid-cols-2 sm:gap-x-5 sm:space-y-0 sm:gap-y-2')}>
        {items.map((item, index) => {
          const tone = INFOGRAPHIC_TONES[resolveTone(item, index)];
          return (
            <li key={item.id} className="flex items-start gap-2">
              <span
                className={cn(
                  'mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[10px] font-bold',
                  tone.dot,
                )}
                aria-hidden
              >
                {index + 1}
              </span>
              <Text size="caption" className="leading-relaxed text-foreground-secondary">
                <span className="font-semibold text-foreground">{item.label}.</span>{' '}
                {item.description}
              </Text>
            </li>
          );
        })}
      </ol>
    </InfographicFrame>
  );
}
