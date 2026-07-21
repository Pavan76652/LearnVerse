import type { ReactNode } from 'react';
import { cn } from '../lib/cn.js';
import { motion, useEntrance, type MotionDivProps } from './motion-utils.js';

export interface PlaygroundContainerProps extends MotionDivProps {
  /** Filename or playground title shown in the header. */
  title?: ReactNode;
  /** Language chip next to the title. */
  language?: string;
  /** Run/reset/copy buttons etc., right-aligned in the header. */
  toolbar?: ReactNode;
  /** Output/console area rendered below the editor. */
  console?: ReactNode;
  /** Label above the console area. */
  consoleLabel?: ReactNode;
  footer?: ReactNode;
  animated?: boolean;
}

/** IDE-style frame for embedded code playgrounds: header, editor, console. */
export function PlaygroundContainer({
  title,
  language,
  toolbar,
  console: consoleSlot,
  consoleLabel = 'Output',
  footer,
  animated = true,
  className,
  children,
  ...props
}: PlaygroundContainerProps) {
  const entrance = useEntrance(animated);
  return (
    <motion.div
      {...entrance}
      className={cn('overflow-hidden rounded-lv-xl border border-border bg-surface shadow-lv-lg', className)}
      {...props}
    >
      <div className="flex min-h-11 flex-wrap items-center gap-3 border-b border-border bg-background-subtle/60 px-4 py-2">
        <span className="flex items-center gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-error/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
        </span>
        {title ? <span className="truncate text-body-sm font-medium text-foreground">{title}</span> : null}
        {language ? (
          <span className="rounded-full bg-primary-subtle px-2 py-0.5 text-caption font-semibold uppercase tracking-wider text-primary">
            {language}
          </span>
        ) : null}
        {toolbar ? <div className="ml-auto flex items-center gap-2">{toolbar}</div> : null}
      </div>

      <div className="min-h-[8rem] bg-code-bg">{children}</div>

      {consoleSlot != null ? (
        <div className="border-t border-border">
          <p className="border-b border-border/60 bg-background-subtle/60 px-4 py-1.5 text-caption font-semibold uppercase tracking-wider text-foreground-muted">
            {consoleLabel}
          </p>
          <div
            className="max-h-56 overflow-y-auto bg-code-bg p-4 font-mono text-body-sm text-code-fg"
            role="log"
            aria-live="polite"
            aria-label="Console output"
          >
            {consoleSlot}
          </div>
        </div>
      ) : null}

      {footer ? <div className="border-t border-border px-4 py-2">{footer}</div> : null}
    </motion.div>
  );
}
