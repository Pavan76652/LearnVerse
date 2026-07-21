import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn.js';

export interface SectionHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Small uppercase label above the title. */
  eyebrow?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** Right-aligned actions (buttons, links). */
  actions?: ReactNode;
  align?: 'start' | 'center';
  /** Heading element to render the title as. */
  as?: 'h1' | 'h2' | 'h3';
}

/** Standard section header: eyebrow, title, description, and actions row. */
export function SectionHeader({
  eyebrow,
  title,
  description,
  actions,
  align = 'start',
  as: HeadingTag = 'h2',
  className,
  ...props
}: SectionHeaderProps) {
  if (!eyebrow && !title && !description && !actions) return null;
  const centered = align === 'center';
  return (
    <div
      className={cn(
        'flex flex-wrap gap-3',
        centered ? 'flex-col items-center text-center' : 'items-end justify-between',
        className,
      )}
      {...props}
    >
      <div className={cn('min-w-0 space-y-1', centered && 'flex flex-col items-center')}>
        {eyebrow ? (
          <p className="text-caption font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>
        ) : null}
        {title ? <HeadingTag className="text-h2 text-foreground">{title}</HeadingTag> : null}
        {description ? (
          <p className="max-w-2xl text-body-sm text-foreground-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}
