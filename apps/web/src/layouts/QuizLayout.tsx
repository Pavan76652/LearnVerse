import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@learnverse/utils';
import { StickyBar } from './PageLayout';

export interface QuizLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Progress indicator or quiz meta pinned above the questions. */
  progress?: ReactNode;
  /** Sticky action bar (submit, next question) pinned to the bottom. */
  footer?: ReactNode;
}

/**
 * Quiz layout: narrow, distraction-free column that keeps one question
 * comfortably in view, with an optional sticky footer so the primary
 * action is always reachable without scrolling past long questions.
 */
export function QuizLayout({ progress, footer, className, children, ...props }: QuizLayoutProps) {
  return (
    <div className={cn('mx-auto w-full max-w-2xl', className)} {...props}>
      {progress ? <div className="mb-6">{progress}</div> : null}
      <div className="space-y-6">{children}</div>
      {footer ? (
        <StickyBar edge="bottom" className="mt-8 py-3">
          <div className="flex items-center justify-between gap-3">{footer}</div>
        </StickyBar>
      ) : null}
    </div>
  );
}
