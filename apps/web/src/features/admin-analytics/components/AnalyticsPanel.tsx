import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Text, cn } from '@learnverse/ui';

export interface AnalyticsPanelProps {
  title: string;
  description?: string;
  /** Right-aligned header content (filters, tabs, badges). */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

/** Consistent card shell for analytics charts, tables, and lists. */
export function AnalyticsPanel({
  title,
  description,
  actions,
  children,
  className,
  contentClassName,
}: AnalyticsPanelProps) {
  return (
    <Card className={cn('border-border/70 bg-surface/80', className)}>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle className="text-h4">{title}</CardTitle>
          {description ? (
            <Text size="sm" className="mt-1 text-foreground-secondary">
              {description}
            </Text>
          ) : null}
        </div>
        {actions}
      </CardHeader>
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  );
}
