import { type HTMLAttributes } from 'react';
import { X } from 'lucide-react';
import { cn } from '../lib/cn';

export type TagTone = 'neutral' | 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error';

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: TagTone;
  /** Renders a remove button and calls back when pressed. */
  onRemove?: () => void;
}

const toneStyles: Record<TagTone, string> = {
  neutral: 'border-border bg-background-subtle text-foreground-secondary',
  primary: 'border-primary/25 bg-primary-subtle text-primary',
  secondary: 'border-secondary/25 bg-secondary-subtle text-secondary',
  accent: 'border-accent/25 bg-accent-subtle text-accent',
  success: 'border-success/25 bg-success-subtle text-success',
  warning: 'border-warning/25 bg-warning-subtle text-warning',
  error: 'border-error/25 bg-error-subtle text-error',
};

/**
 * Tag — compact labelled chip for topics, filters, and metadata.
 * Unlike Badge (status), Tag supports removal for editable collections.
 */
export function Tag({ tone = 'neutral', onRemove, className, children, ...props }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-caption font-medium transition-colors duration-fast',
        toneStyles[tone],
        className,
      )}
      {...props}
    >
      {children}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove tag"
          className="lv-focus-ring -mr-1 rounded-full p-0.5 opacity-60 transition-opacity duration-fast hover:opacity-100"
        >
          <X className="h-3 w-3" />
        </button>
      ) : null}
    </span>
  );
}
