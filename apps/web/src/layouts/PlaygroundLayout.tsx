import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@learnverse/utils';
import { PageLayout } from './PageLayout';

export interface PlaygroundLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Page header (title, description, links). */
  header?: ReactNode;
}

/**
 * Playground layout: near-full-width workspace container so editors and
 * consoles get maximum room, with a compact header and tighter rhythm
 * than reading pages (tools want space, not whitespace).
 */
export function PlaygroundLayout({ header, className, children, ...props }: PlaygroundLayoutProps) {
  return (
    <PageLayout
      width="workspace"
      gap="compact"
      header={header}
      className={cn('lg:py-8 [&>div:first-child]:mb-6', className)}
      {...props}
    >
      {children}
    </PageLayout>
  );
}
