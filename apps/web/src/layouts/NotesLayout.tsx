import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@learnverse/utils';
import { PageLayout } from './PageLayout';

export interface NotesLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Page header (title + description). */
  header?: ReactNode;
  /** Search/filter toolbar rendered between the header and the list. */
  toolbar?: ReactNode;
}

/**
 * Notes layout: comfortable reading-width column for note lists and
 * previews, with a dedicated toolbar slot so search/filters keep a
 * consistent position across notes surfaces.
 */
export function NotesLayout({ header, toolbar, className, children, ...props }: NotesLayoutProps) {
  return (
    <PageLayout width="content" gap="relaxed" header={header} className={cn(className)} {...props}>
      {toolbar}
      {children}
    </PageLayout>
  );
}
