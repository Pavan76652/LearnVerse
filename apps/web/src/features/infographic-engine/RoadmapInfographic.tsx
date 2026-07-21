import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Circle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { InfographicFrame } from './InfographicFrame';
import { INFOGRAPHIC_TONES, resolveTone, type InfographicItem } from './types';

export interface RoadmapMilestone extends InfographicItem {
  /** Small phase label above the title, e.g. "Phase 1" or "Week 3". */
  phase?: string;
}

export interface RoadmapInfographicProps {
  title?: string;
  milestones: RoadmapMilestone[];
  caption?: string;
  className?: string;
}

/**
 * Roadmap infographic — milestones alternating left and right of a central
 * spine on wide screens, collapsing to a single-sided list on phones.
 */
export function RoadmapInfographic({ title, milestones, caption, className }: RoadmapInfographicProps) {
  const reduceMotion = useReducedMotion();
  return (
    <InfographicFrame eyebrow="Roadmap" title={title} caption={caption} className={className}>
      <ol className="relative space-y-6">
        {/* Spine */}
        <span
          className="absolute bottom-2 left-[19px] top-2 w-px bg-border md:left-1/2 md:-translate-x-1/2"
          aria-hidden
        />
        {milestones.map((milestone, index) => {
          const tone = INFOGRAPHIC_TONES[resolveTone(milestone, index)];
          const Icon = milestone.icon ?? Circle;
          const rightSide = index % 2 === 1;
          return (
            <motion.li
              key={milestone.id}
              className="relative"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.35, delay: Math.min(index, 5) * 0.08, ease: [0.32, 0.72, 0, 1] }}
            >
              {/* Node on the spine */}
              <span
                className={cn(
                  'absolute left-[19px] top-1 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full shadow-sm ring-4 ring-surface',
                  'md:left-1/2',
                  tone.dot,
                )}
                aria-hidden
              >
                <Icon className="h-4 w-4" />
              </span>

              <div
                className={cn(
                  'ml-12 rounded-xl border border-border/60 bg-surface/90 p-3.5 shadow-sm md:ml-0 md:w-[calc(50%-2.25rem)]',
                  rightSide ? 'md:ml-auto' : 'md:mr-auto',
                )}
              >
                {milestone.phase ? (
                  <Text size="caption" className={cn('font-semibold uppercase tracking-wide', tone.text)}>
                    {milestone.phase}
                  </Text>
                ) : null}
                <Text size="sm" className="mt-0.5 font-semibold text-foreground">
                  {milestone.label}
                </Text>
                {milestone.description ? (
                  <Text size="caption" className="mt-1 leading-relaxed text-foreground-muted">
                    {milestone.description}
                  </Text>
                ) : null}
              </div>
            </motion.li>
          );
        })}
      </ol>
    </InfographicFrame>
  );
}
