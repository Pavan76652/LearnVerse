import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { motion, useReducedMotion } from 'framer-motion';
import { InfographicFrame } from './InfographicFrame';
import { INFOGRAPHIC_TONES, resolveTone, type InfographicItem } from './types';

export interface PyramidInfographicProps {
  title?: string;
  /** Levels from the top (narrowest) to the base (widest). */
  levels: InfographicItem[];
  caption?: string;
  className?: string;
}

const MIN_WIDTH_PCT = 42;

/**
 * Pyramid infographic — stacked levels widening toward the base, with a
 * numbered legend of descriptions beside it on wide screens.
 */
export function PyramidInfographic({ title, levels, caption, className }: PyramidInfographicProps) {
  const reduceMotion = useReducedMotion();
  const span = levels.length > 1 ? (100 - MIN_WIDTH_PCT) / (levels.length - 1) : 0;

  return (
    <InfographicFrame eyebrow="Pyramid" title={title} caption={caption} className={className}>
      <div className="grid items-center gap-5 md:grid-cols-[3fr_2fr]">
        <div className="flex flex-col items-center gap-1.5">
          {levels.map((level, index) => {
            const tone = INFOGRAPHIC_TONES[resolveTone(level, index)];
            const width = MIN_WIDTH_PCT + span * index;
            return (
              <motion.div
                key={level.id}
                className={cn(
                  'flex h-11 items-center justify-center gap-1.5 rounded-lg border px-2 shadow-sm',
                  tone.border,
                  tone.soft,
                )}
                style={{ width: `${width}%` }}
                initial={reduceMotion ? false : { opacity: 0, scaleX: 0.7 }}
                whileInView={{ opacity: 1, scaleX: 1 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: index * 0.08, ease: [0.32, 0.72, 0, 1] }}
              >
                <span
                  className={cn(
                    'flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[10px] font-bold',
                    tone.dot,
                  )}
                  aria-hidden
                >
                  {index + 1}
                </span>
                <Text as="span" size="caption" className="truncate font-semibold text-foreground">
                  {level.label}
                </Text>
              </motion.div>
            );
          })}
        </div>

        <ol className="space-y-2">
          {levels.map((level, index) => {
            const tone = INFOGRAPHIC_TONES[resolveTone(level, index)];
            return (
              <li key={level.id} className="flex items-start gap-2">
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
                  <span className="font-semibold text-foreground">{level.label}.</span>{' '}
                  {level.description}
                </Text>
              </li>
            );
          })}
        </ol>
      </div>
    </InfographicFrame>
  );
}
