import type { ReactNode } from 'react';
import { Heading, Text, cn } from '@learnverse/ui';

export interface AdminPageHeaderProps {
  title: string;
  description?: string;
  /** Right-aligned header content: counters, filters, primary actions. */
  actions?: ReactNode;
  className?: string;
}

/** Standard admin page header — one h1 per page, consistent type scale. */
export function AdminPageHeader({ title, description, actions, className }: AdminPageHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="min-w-0">
        <Heading level={1} className="text-h3 tracking-tight">
          {title}
        </Heading>
        {description ? (
          <Text size="sm" className="mt-1 max-w-xl text-foreground-secondary">
            {description}
          </Text>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
