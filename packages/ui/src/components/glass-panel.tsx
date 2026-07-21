import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Corner rounding preset. */
  rounded?: 'lg' | 'xl' | '2xl';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const roundedStyles = { lg: 'rounded-lv', xl: 'rounded-lv-xl', '2xl': 'rounded-lv-2xl' } as const;
const paddingStyles = { none: '', sm: 'p-4', md: 'p-6', lg: 'p-8' } as const;

/**
 * GlassPanel — frosted, theme-aware glass surface built on the
 * `--lv-glass-*` tokens. Use for floating panels, heros, and overlays.
 */
export const GlassPanel = forwardRef<HTMLDivElement, GlassPanelProps>(
  ({ className, rounded = 'xl', padding = 'md', ...props }, ref) => (
    <div
      ref={ref}
      className={cn('lv-glass text-foreground', roundedStyles[rounded], paddingStyles[padding], className)}
      {...props}
    />
  ),
);

GlassPanel.displayName = 'GlassPanel';
