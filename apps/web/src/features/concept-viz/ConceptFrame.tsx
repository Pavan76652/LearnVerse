import type { ReactNode } from 'react';
import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';

export interface ConceptFrameProps {
  /** Small eyebrow naming the visualization pattern (e.g. "Before vs After"). */
  eyebrow?: string;
  title?: string;
  caption?: string;
  children: ReactNode;
  className?: string;
}

/** Shared glass shell every concept visualization card renders inside. */
export function ConceptFrame({ eyebrow, title, caption, children, className }: ConceptFrameProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border/60 bg-surface/70 p-5 shadow-sm backdrop-blur-sm',
        className,
      )}
    >
      {eyebrow || title ? (
        <div className="mb-4">
          {eyebrow ? (
            <Text size="caption" className="font-semibold uppercase tracking-[0.14em] text-foreground-muted">
              {eyebrow}
            </Text>
          ) : null}
          {title ? <Text className="mt-0.5 font-semibold text-foreground">{title}</Text> : null}
        </div>
      ) : null}
      {children}
      {caption ? (
        <Text size="sm" className="mt-4 leading-relaxed text-foreground-secondary">
          {caption}
        </Text>
      ) : null}
    </div>
  );
}
