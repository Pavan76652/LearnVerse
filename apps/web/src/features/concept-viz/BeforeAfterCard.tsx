import { useState, type ReactNode } from 'react';
import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { ChevronsLeftRight } from 'lucide-react';
import { ConceptFrame } from './ConceptFrame';

export interface BeforeAfterPane {
  label: string;
  /** Illustration or any JSX for this state. */
  content: ReactNode;
  description?: string;
}

export interface BeforeAfterCardProps {
  title?: string;
  before: BeforeAfterPane;
  after: BeforeAfterPane;
  /** Initial reveal position, 0–100. Defaults to 50. */
  defaultPosition?: number;
  /** Height of the comparison stage in px. Defaults to 220. */
  height?: number;
  caption?: string;
  className?: string;
}

/**
 * Before vs After — two stacked panes with a draggable reveal divider.
 * Drag (or use arrow keys) to wipe between the two states.
 */
export function BeforeAfterCard({
  title,
  before,
  after,
  defaultPosition = 50,
  height = 220,
  caption,
  className,
}: BeforeAfterCardProps) {
  const [position, setPosition] = useState(() => Math.min(100, Math.max(0, defaultPosition)));

  return (
    <ConceptFrame eyebrow="Before vs After" title={title} caption={caption} className={className}>
      <div
        className="relative overflow-hidden rounded-xl border border-border/60 bg-background/40 select-none"
        style={{ height }}
      >
        <div className="absolute inset-0 flex items-center justify-center">{before.content}</div>
        <div
          className="absolute inset-0 flex items-center justify-center bg-surface"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        >
          {after.content}
        </div>

        {/* Divider + handle (visual only; the range input drives it). */}
        <div
          className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-primary/80"
          style={{ left: `${position}%` }}
          aria-hidden
        >
          <span className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-primary/50 bg-surface text-primary shadow-md">
            <ChevronsLeftRight className="h-4 w-4" />
          </span>
        </div>

        <span className="pointer-events-none absolute left-2 top-2 z-10 rounded-full bg-background/80 px-2 py-0.5 text-caption font-semibold text-foreground-secondary backdrop-blur-sm">
          {before.label}
        </span>
        <span className="pointer-events-none absolute right-2 top-2 z-10 rounded-full bg-primary/12 px-2 py-0.5 text-caption font-semibold text-primary backdrop-blur-sm">
          {after.label}
        </span>

        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label={`Reveal ${after.label}: ${Math.round(position)}%`}
          className="lv-focus-ring absolute inset-0 z-20 h-full w-full cursor-ew-resize appearance-none rounded-xl bg-transparent opacity-0"
        />
      </div>

      {before.description || after.description ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {[before, after].map((pane, i) =>
            pane.description ? (
              <div key={pane.label} className="min-w-0">
                <Text size="caption" className={cn('font-semibold uppercase tracking-wide', i === 0 ? 'text-foreground-muted' : 'text-primary')}>
                  {pane.label}
                </Text>
                <Text size="sm" className="mt-0.5 leading-relaxed text-foreground-secondary">
                  {pane.description}
                </Text>
              </div>
            ) : null,
          )}
        </div>
      ) : null}
    </ConceptFrame>
  );
}
