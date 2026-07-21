import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { motion, useReducedMotion } from 'framer-motion';
import { CountUp } from '../../lib/motion';
import { InfographicFrame } from './InfographicFrame';
import { INFOGRAPHIC_TONES, resolveTone, type InfographicStat } from './types';

export interface StatisticsInfographicProps {
  title?: string;
  stats: InfographicStat[];
  caption?: string;
  className?: string;
}

/**
 * Statistics infographic — a grid of stat tiles with subtle count-up
 * numbers, tinted icons, and staggered entrances.
 */
export function StatisticsInfographic({
  title,
  stats,
  caption,
  className,
}: StatisticsInfographicProps) {
  const reduceMotion = useReducedMotion();
  return (
    <InfographicFrame eyebrow="Statistics" title={title} caption={caption} className={className}>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat, index) => {
          const tone = INFOGRAPHIC_TONES[resolveTone(stat, index)];
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.id}
              className={cn('rounded-xl border p-3.5 shadow-sm', tone.border, tone.soft)}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.3, delay: index * 0.07, ease: [0.32, 0.72, 0, 1] }}
            >
              {Icon ? (
                <span className={cn('mb-2 flex h-8 w-8 items-center justify-center rounded-lg', tone.chip)} aria-hidden>
                  <Icon className="h-4 w-4" />
                </span>
              ) : null}
              <div className={cn('text-h3 font-bold tabular-nums', tone.text)}>
                <CountUp
                  value={stat.value}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  decimals={stat.decimals}
                />
              </div>
              <Text size="sm" className="mt-0.5 font-medium text-foreground">
                {stat.label}
              </Text>
              {stat.description ? (
                <Text size="caption" className="mt-0.5 leading-relaxed text-foreground-muted">
                  {stat.description}
                </Text>
              ) : null}
            </motion.div>
          );
        })}
      </div>
    </InfographicFrame>
  );
}
