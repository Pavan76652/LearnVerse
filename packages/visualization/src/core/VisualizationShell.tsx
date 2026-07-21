import { cn } from '../lib/cn.js';
import type { ReactNode } from 'react';
import type { BaseVisualizationProps } from '../types/index.js';
import { useVisualizationTheme } from './useVisualizationTheme.js';

export interface VisualizationShellProps extends BaseVisualizationProps {
  children: ReactNode;
  controls?: ReactNode;
  footer?: ReactNode;
}

export function VisualizationShell({
  children,
  controls,
  footer,
  className,
  title,
  description,
  'aria-label': ariaLabel,
  theme: forcedTheme,
  height = 360,
}: VisualizationShellProps) {
  const theme = useVisualizationTheme(forcedTheme);

  return (
    <figure
      className={cn(
        'overflow-hidden rounded-xl border border-border bg-background-subtle',
        className,
      )}
      role="figure"
      aria-label={ariaLabel ?? title ?? 'Learning visualization'}
      data-viz-theme={theme}
    >
      {(title ?? description) && (
        <figcaption className="border-b border-border px-4 py-3">
          {title ? <h3 className="text-sm font-semibold text-foreground">{title}</h3> : null}
          {description ? <p className="mt-0.5 text-xs text-foreground-muted">{description}</p> : null}
        </figcaption>
      )}
      {controls ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2">{controls}</div>
      ) : null}
      <div className="w-full overflow-auto" style={{ minHeight: typeof height === 'number' ? `${height}px` : height }}>
        {children}
      </div>
      {footer ? <div className="border-t border-border px-4 py-2 text-xs text-foreground-muted">{footer}</div> : null}
    </figure>
  );
}
