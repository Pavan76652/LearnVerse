import { cn } from '@learnverse/utils';
import { parseHighlights } from './highlight-utils';

export interface HighlightedTextProps {
  /**
   * Plain text with optional **double-asterisk** markers around words that
   * should be emphasized. Unmatched markers are left as-is.
   */
  text: string;
  /** How many characters of `text` to reveal (for typing). Defaults to all. */
  visibleLength?: number;
  className?: string;
  highlightClassName?: string;
}

/**
 * Renders dialogue text with **highlighted** words. When `visibleLength` is
 * set, only the first N source characters are shown (typing animation).
 */
export function HighlightedText({
  text,
  visibleLength,
  className,
  highlightClassName,
}: HighlightedTextProps) {
  const limit = visibleLength ?? text.length;
  const clipped = text.slice(0, Math.max(0, limit));
  // Close a dangling ** so partial highlights still render cleanly mid-type.
  const balanced =
    (clipped.match(/\*\*/g)?.length ?? 0) % 2 === 1 ? `${clipped}**` : clipped;
  const segments = parseHighlights(balanced);

  return (
    <span className={className}>
      {segments.map((seg, i) =>
        seg.highlight ? (
          <mark
            key={i}
            className={cn(
              'rounded-sm bg-amber-400/25 px-0.5 font-semibold text-foreground not-italic',
              highlightClassName,
            )}
          >
            {seg.text}
          </mark>
        ) : (
          <span key={i}>{seg.text}</span>
        ),
      )}
    </span>
  );
}
