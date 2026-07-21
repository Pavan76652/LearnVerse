import { Badge, Card, CardContent, Heading, ProgressBar, Text, cn, DURATION, EASE_OUT_EXPO } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

export interface InteractionShellProps {
  title?: string;
  instructions?: string;
  progress?: number;
  completed?: boolean;
  loading?: boolean;
  children: ReactNode;
  className?: string;
  /** Extra header actions (reset, etc.). */
  actions?: ReactNode;
  footer?: ReactNode;
}

export function InteractionShell({
  title,
  instructions,
  progress,
  completed,
  loading,
  children,
  className,
  actions,
  footer,
}: InteractionShellProps) {
  const reduceMotion = useReducedMotion();
  const hasHeader = Boolean(title || instructions || typeof progress === 'number' || actions || completed);

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : DURATION.normal, ease: EASE_OUT_EXPO }}
      className={cn('scroll-mt-24', className)}
      aria-label={title ?? 'Interactive learning activity'}
      aria-busy={loading || undefined}
    >
      <Card className="overflow-hidden border-border/70 bg-surface/90 shadow-lv-sm">
        {hasHeader ? (
          <header className="border-b border-border/60 bg-background-subtle/45 px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                {title ? (
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                    <Heading level={3} className="text-body font-semibold leading-snug tracking-tight">
                      {title}
                    </Heading>
                  </div>
                ) : null}
                {instructions ? (
                  <Text size="sm" className="mt-1.5 max-w-3xl leading-relaxed text-foreground-secondary">
                    {instructions}
                  </Text>
                ) : null}
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {actions}
                {completed ? (
                  <Badge variant="success" aria-live="polite">
                    Completed
                  </Badge>
                ) : null}
              </div>
            </div>
            {typeof progress === 'number' ? (
              <ProgressBar
                value={Math.max(0, Math.min(100, progress))}
                label={title ? `${title} progress` : 'Activity progress'}
                showValue
                className="mt-3"
              />
            ) : null}
          </header>
        ) : null}
        <CardContent className="p-4 sm:p-5">{children}</CardContent>
        {footer ? (
          <footer className="border-t border-border/60 px-4 py-3 sm:px-5">{footer}</footer>
        ) : null}
      </Card>
    </motion.section>
  );
}
