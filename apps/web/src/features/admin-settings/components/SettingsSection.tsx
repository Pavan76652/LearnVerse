import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Text, cn } from '@learnverse/ui';

export interface SettingsSectionProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

/** Grouped card section used across platform settings forms. */
export function SettingsSection({
  title,
  description,
  icon,
  children,
  className,
  contentClassName,
}: SettingsSectionProps) {
  return (
    <Card className={cn('border-border/70 bg-surface/80', className)}>
      <CardHeader className="space-y-1">
        <CardTitle className="flex items-center gap-2 text-h4">
          {icon ? (
            <span className="flex h-8 w-8 items-center justify-center rounded-lv bg-primary-subtle text-primary" aria-hidden>
              {icon}
            </span>
          ) : null}
          {title}
        </CardTitle>
        {description ? (
          <Text size="sm" className="text-foreground-secondary">
            {description}
          </Text>
        ) : null}
      </CardHeader>
      <CardContent className={cn('space-y-4', contentClassName)}>{children}</CardContent>
    </Card>
  );
}
