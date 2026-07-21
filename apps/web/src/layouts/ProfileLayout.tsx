import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@learnverse/utils';
import { PageLayout } from './PageLayout';

export interface ProfileLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Identity header: avatar, name, badges, account actions. */
  header?: ReactNode;
}

/**
 * Profile layout: medium-width column sized for forms and settings —
 * wide enough for two-column form rows, narrow enough that inputs
 * never stretch into unreadable widths.
 */
export function ProfileLayout({ header, className, children, ...props }: ProfileLayoutProps) {
  return (
    <PageLayout width="content" gap="relaxed" header={header} className={cn(className)} {...props}>
      {children}
    </PageLayout>
  );
}
