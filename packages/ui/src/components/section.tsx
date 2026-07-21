import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { SectionHeader } from '../composites/section-header';

export interface SectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Optional eyebrow label rendered above the title. */
  eyebrow?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** Right-aligned header actions (buttons, links). */
  actions?: ReactNode;
}

/**
 * Section — page section with consistent vertical rhythm driven by the
 * `--lv-section-gap` token, plus an optional standard header row.
 */
export const Section = forwardRef<HTMLElement, SectionProps>(
  ({ eyebrow, title, description, actions, className, children, ...props }, ref) => (
    <section ref={ref} className={cn('scroll-mt-24 [&+&]:mt-section', className)} {...props}>
      <SectionHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={actions}
        className="mb-6"
      />
      {children}
    </section>
  ),
);

Section.displayName = 'Section';
