import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@learnverse/utils';
import { StickyBar } from './PageLayout';

export interface LessonLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Left lesson navigation (its own component controls collapse). */
  sidebar?: ReactNode;
  /** Content of the sticky progress/navigation header. */
  stickyHeader?: ReactNode;
  /** Right rail (AI tutor). Sticky, independently scrollable, hidden below xl. */
  aside?: ReactNode;
  /** Floating elements (notes button, slide-overs) rendered outside the flow. */
  floating?: ReactNode;
}

/**
 * Lesson layout: three-column learning shell.
 *
 * - Left: lesson navigation
 * - Center: reading column capped at reading width (~72ch)
 * - Right: sticky AI tutor rail with its own scroll area
 *
 * The sticky header sits below the 3.5rem app-shell header; the right rail
 * sticks below the sticky header and scrolls independently so long tutor
 * conversations never stretch the page.
 */
export function LessonLayout({
  sidebar,
  stickyHeader,
  aside,
  floating,
  className,
  children,
  ...props
}: LessonLayoutProps) {
  return (
    <>
      <div className={cn('flex min-h-[calc(100vh-3.5rem)]', className)} {...props}>
        {sidebar}

        <div className="min-w-0 flex-1">
          {stickyHeader ? <StickyBar edge="top">{stickyHeader}</StickyBar> : null}

          <div className="flex items-start gap-8 px-4 py-8 sm:px-6 lg:px-10 lg:py-10 2xl:gap-12">
            <main className="mx-auto w-full min-w-0 max-w-3xl space-y-8">{children}</main>

            {aside ? (
              <aside className="sticky top-[7.5rem] hidden w-[340px] shrink-0 xl:block">
                <div className="max-h-[calc(100vh-9rem)] overflow-y-auto overscroll-contain rounded-3xl border border-border/60 bg-surface/70 p-3 shadow-sm backdrop-blur-xl">
                  {aside}
                </div>
              </aside>
            ) : null}
          </div>
        </div>
      </div>
      {floating}
    </>
  );
}
