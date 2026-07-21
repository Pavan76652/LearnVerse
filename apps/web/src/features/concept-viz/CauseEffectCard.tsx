import { Text } from '@learnverse/ui';
import { ConceptFrame } from './ConceptFrame';
import { ConceptItemCard, FlowArrow } from './flow-parts';
import type { ConceptItem } from './types';

export interface CauseEffectCardProps {
  title?: string;
  causes: ConceptItem[];
  effects: ConceptItem[];
  /** Column headings. Default "Cause" / "Effect". */
  causeLabel?: string;
  effectLabel?: string;
  caption?: string;
  className?: string;
}

/**
 * Cause → Effect — two columns joined by an animated arrow, showing how one
 * side produces the other. Stacks vertically on small screens.
 */
export function CauseEffectCard({
  title,
  causes,
  effects,
  causeLabel = 'Cause',
  effectLabel = 'Effect',
  caption,
  className,
}: CauseEffectCardProps) {
  return (
    <ConceptFrame eyebrow="Cause → Effect" title={title} caption={caption} className={className}>
      <div className="grid items-center gap-3 md:grid-cols-[1fr_auto_1fr] md:gap-4">
        <div>
          <Text size="caption" className="mb-2 font-semibold uppercase tracking-wide text-foreground-muted">
            {causeLabel}
          </Text>
          <div className="space-y-2" role="list" aria-label={causeLabel}>
            {causes.map((cause, index) => (
              <div role="listitem" key={cause.id}>
                <ConceptItemCard item={cause} delay={index * 0.08} />
              </div>
            ))}
          </div>
        </div>

        <span className="justify-self-center md:hidden">
          <FlowArrow vertical />
        </span>
        <span className="hidden md:block">
          <FlowArrow />
        </span>

        <div>
          <Text size="caption" className="mb-2 font-semibold uppercase tracking-wide text-foreground-muted">
            {effectLabel}
          </Text>
          <div className="space-y-2" role="list" aria-label={effectLabel}>
            {effects.map((effect, index) => (
              <div role="listitem" key={effect.id}>
                <ConceptItemCard item={effect} delay={0.16 + index * 0.08} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </ConceptFrame>
  );
}
