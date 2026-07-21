import type { ReactNode } from 'react';
import { Pin } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { motion, useEntrance, type MotionDivProps } from './motion-utils.js';

export interface NotesCardProps extends MotionDivProps {
  title?: ReactNode;
  /** Tag chips shown below the content. */
  tags?: string[];
  /** Timestamp or context line, e.g. "Edited 2h ago · Lesson 4". */
  meta?: ReactNode;
  pinned?: boolean;
  /** Edit/delete buttons, top-right. */
  actions?: ReactNode;
  animated?: boolean;
}

/** Student note card with warm accent, tags, and pinned state. */
export function NotesCard({
  title,
  tags,
  meta,
  pinned = false,
  actions,
  animated = true,
  className,
  children,
  ...props
}: NotesCardProps) {
  const entrance = useEntrance(animated);
  return (
    <motion.div
      {...entrance}
      className={cn(
        'group relative rounded-lv-xl border border-border border-l-4 border-l-warning bg-surface p-5 shadow-lv',
        className,
      )}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {title ? <p className="text-body-sm font-semibold text-foreground">{title}</p> : null}
          {meta ? <p className="mt-0.5 text-caption text-foreground-muted">{meta}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {pinned ? (
            <span className="text-warning" title="Pinned">
              <Pin className="h-4 w-4 fill-current" aria-hidden />
              <span className="sr-only">Pinned</span>
            </span>
          ) : null}
          {actions}
        </div>
      </div>
      {children ? (
        <div className="mt-2 text-body-sm leading-relaxed text-foreground-secondary">{children}</div>
      ) : null}
      {tags && tags.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span key={tag} className="rounded-full bg-background-subtle px-2 py-0.5 text-caption text-foreground-muted">
              #{tag}
            </span>
          ))}
        </div>
      ) : null}
    </motion.div>
  );
}
