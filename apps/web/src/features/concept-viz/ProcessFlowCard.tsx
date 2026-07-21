import { Fragment } from 'react';
import { ConceptFrame } from './ConceptFrame';
import { ConceptItemCard, FlowArrow } from './flow-parts';
import type { ConceptItem } from './types';

export interface ProcessFlowCardProps {
  title?: string;
  /** Ordered stages, e.g. Input → Process → Output. Any count works. */
  stages: ConceptItem[];
  caption?: string;
  className?: string;
}

/**
 * Input → Process → Output — ordered stages joined by animated arrows.
 * Hover or focus a stage to see its explanation. Stacks vertically on
 * small screens.
 */
export function ProcessFlowCard({ title, stages, caption, className }: ProcessFlowCardProps) {
  return (
    <ConceptFrame eyebrow="Input → Process → Output" title={title} caption={caption} className={className}>
      <div
        className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-center sm:gap-3"
        role="list"
        aria-label="Process stages"
      >
        {stages.map((stage, index) => (
          <Fragment key={stage.id}>
            {index > 0 ? (
              <>
                <span className="self-center sm:hidden">
                  <FlowArrow vertical />
                </span>
                <span className="hidden shrink-0 sm:block">
                  <FlowArrow />
                </span>
              </>
            ) : null}
            <div role="listitem" className="sm:min-w-0 sm:flex-1">
              <ConceptItemCard item={stage} index={index + 1} tooltip delay={index * 0.08} />
            </div>
          </Fragment>
        ))}
      </div>
    </ConceptFrame>
  );
}
