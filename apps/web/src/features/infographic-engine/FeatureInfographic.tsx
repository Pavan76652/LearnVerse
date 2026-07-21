import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Circle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { InfographicFrame } from './InfographicFrame';
import { INFOGRAPHIC_TONES, resolveTone, type InfographicItem } from './types';

export interface FeatureInfographicProps {
  title?: string;
  features: InfographicItem[];
  /** Grid columns on desktop: 2 or 3. Defaults to 3. */
  columns?: 2 | 3;
  caption?: string;
  className?: string;
}

/**
 * Feature infographic — a tidy grid of tinted feature tiles with icons and
 * short descriptions. Subtle hover lift, staggered entrance.
 */
export function FeatureInfographic({
  title,
  features,
  columns = 3,
  caption,
  className,
}: FeatureInfographicProps) {
  const reduceMotion = useReducedMotion();
  return (
    <InfographicFrame eyebrow="Features" title={title} caption={caption} className={className}>
      <div className={cn('grid gap-3 sm:grid-cols-2', columns === 3 && 'lg:grid-cols-3')}>
        {features.map((feature, index) => {
          const tone = INFOGRAPHIC_TONES[resolveTone(feature, index)];
          const Icon = feature.icon ?? Circle;
          return (
            <motion.div
              key={feature.id}
              className={cn(
                'rounded-xl border border-border/60 bg-surface/90 p-4 shadow-sm',
                'transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md',
              )}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.3, delay: index * 0.06, ease: [0.32, 0.72, 0, 1] }}
            >
              <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', tone.chip)} aria-hidden>
                <Icon className="h-4 w-4" />
              </span>
              <Text size="sm" className="mt-2.5 font-semibold text-foreground">
                {feature.label}
              </Text>
              {feature.description ? (
                <Text size="caption" className="mt-1 leading-relaxed text-foreground-muted">
                  {feature.description}
                </Text>
              ) : null}
            </motion.div>
          );
        })}
      </div>
    </InfographicFrame>
  );
}
