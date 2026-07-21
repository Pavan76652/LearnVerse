import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@learnverse/utils';
import { Heading, Text } from '@learnverse/ui';

/**
 * Shared width scale for every page layout.
 *
 * - reading:   optimal line length for long-form text (~72ch)
 * - narrow:    focused single-task surfaces (quiz, auth-like flows)
 * - content:   forms + medium-density pages (profile, settings)
 * - wide:      data-dense pages (dashboard, catalogs)
 * - workspace: edge-to-edge tool surfaces (playgrounds, editors)
 */
export const PAGE_WIDTHS = {
  narrow: 'max-w-2xl',
  reading: 'max-w-3xl',
  content: 'max-w-4xl',
  wide: 'max-w-7xl',
  workspace: 'max-w-screen-2xl',
} as const;

export type PageWidth = keyof typeof PAGE_WIDTHS;

export interface PageLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Maximum content width. Defaults to `wide`. */
  width?: PageWidth;
  /** Optional page header rendered above the content with consistent spacing. */
  header?: ReactNode;
  /** Vertical rhythm between top-level sections. Defaults to `relaxed`. */
  gap?: 'compact' | 'relaxed' | 'spacious';
}

const GAP_STYLES = {
  compact: 'space-y-6',
  relaxed: 'space-y-8 lg:space-y-10',
  spacious: 'space-y-10 lg:space-y-12',
} as const;

/**
 * Base page container: centered column, responsive gutters, generous
 * vertical padding, and a consistent section rhythm. Every page layout
 * (dashboard, notes, profile, ...) builds on this.
 */
export function PageLayout({
  width = 'wide',
  header,
  gap = 'relaxed',
  className,
  children,
  ...props
}: PageLayoutProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 lg:py-12',
        PAGE_WIDTHS[width],
        className,
      )}
      {...props}
    >
      {header ? <div className="mb-8 lg:mb-10">{header}</div> : null}
      <div className={GAP_STYLES[gap]}>{children}</div>
    </div>
  );
}

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Small uppercase kicker above the title. */
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Right-aligned actions (buttons, links). Wrap below the title on mobile. */
  actions?: ReactNode;
}

/** Standard page header: eyebrow, h1, supporting text, and actions. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
  children,
  ...props
}: PageHeaderProps) {
  return (
    <header
      className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}
      {...props}
    >
      <div className="min-w-0 space-y-2">
        {eyebrow ? (
          <Text size="caption" className="font-semibold uppercase tracking-wider text-primary">
            {eyebrow}
          </Text>
        ) : null}
        <Heading level={1} className="text-balance">
          {title}
        </Heading>
        {description ? (
          <Text className="max-w-2xl text-foreground-secondary">{description}</Text>
        ) : null}
        {children}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export interface StickyBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Which edge the bar sticks to. Defaults to `top` (below the 3.5rem shell header). */
  edge?: 'top' | 'bottom';
}

/** Frosted sticky bar for progress headers and action footers. */
export function StickyBar({ edge = 'top', className, children, ...props }: StickyBarProps) {
  return (
    <div
      className={cn(
        'sticky z-20 bg-surface/80 backdrop-blur-xl',
        edge === 'top' ? 'top-14 border-b border-border/60' : 'bottom-0 border-t border-border/60',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
