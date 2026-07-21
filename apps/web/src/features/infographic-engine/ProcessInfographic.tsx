import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { motion, useReducedMotion } from 'framer-motion';
import { InfographicFrame } from './InfographicFrame';
import { INFOGRAPHIC_TONES, resolveTone, type InfographicItem } from './types';

export interface ProcessInfographicProps {
  title?: string;
  steps: InfographicItem[];
  caption?: string;
  className?: string;
}

/**
 * Process infographic — numbered steps along a connecting line. Horizontal
 * on wide screens, vertical on small ones. Subtle staggered entrance.
 */
export function ProcessInfographic({ title, steps, caption, className }: ProcessInfographicProps) {
  const reduceMotion = useReducedMotion();
  return (
    <InfographicFrame eyebrow="Process" title={title} caption={caption} className={className}>
      <ol className="relative flex flex-col gap-5 sm:flex-row sm:gap-3">
        {/* Connecting line */}
        <span
          className="absolute left-[19px] top-5 h-[calc(100%-2.5rem)] w-px bg-border sm:left-10 sm:right-10 sm:top-[19px] sm:h-px sm:w-auto"
          aria-hidden
        />
        {steps.map((step, index) => {
          const tone = INFOGRAPHIC_TONES[resolveTone(step, index)];
          const Icon = step.icon;
          return (
            <motion.li
              key={step.id}
              className="relative flex gap-3 sm:flex-1 sm:flex-col sm:items-center sm:gap-2 sm:text-center"
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.35, delay: index * 0.09, ease: [0.32, 0.72, 0, 1] }}
            >
              <span
                className={cn(
                  'relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold shadow-sm ring-4 ring-surface',
                  tone.dot,
                )}
                aria-hidden
              >
                {Icon ? <Icon className="h-4 w-4" /> : index + 1}
              </span>
              <span className="min-w-0 pt-1 sm:pt-0">
                <Text as="span" size="sm" className="block font-semibold text-foreground">
                  {Icon ? `${index + 1}. ${step.label}` : step.label}
                </Text>
                {step.description ? (
                  <Text size="caption" className="mt-0.5 block leading-relaxed text-foreground-muted sm:mx-auto sm:max-w-[11rem]">
                    {step.description}
                  </Text>
                ) : null}
              </span>
            </motion.li>
          );
        })}
      </ol>
    </InfographicFrame>
  );
}
