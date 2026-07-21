import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@learnverse/utils';
import { PageLayout } from './PageLayout';

export interface DashboardLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Full-width hero banner rendered above the section grid. */
  hero?: ReactNode;
}

/**
 * Dashboard layout: wide container with a hero slot and a spacious
 * section rhythm so dense analytics/gamification panels never feel cramped.
 */
export function DashboardLayout({ hero, className, children, ...props }: DashboardLayoutProps) {
  return (
    <PageLayout width="wide" gap="spacious" className={cn(className)} {...props}>
      {hero}
      {children}
    </PageLayout>
  );
}
