import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn.js';
import { motion, staggerParent, staggerChild, useReducedMotion, VIEWPORT_ONCE } from './motion-utils.js';

export interface TimelineEntry {
  title: ReactNode;
  description?: ReactNode;
  /** Time/date label shown on the right. */
  time?: ReactNode;
  icon?: ReactNode;
}

export interface TimelineCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  items: TimelineEntry[];
  animated?: boolean;
  /** Render without the card frame (list only). */
  bare?: boolean;
}

/** Vertical timeline with staggered entrances and popping dot markers. */
export function TimelineCard({
  title,
  items,
  animated = true,
  bare = false,
  className,
  ...props
}: TimelineCardProps) {
  const reduce = useReducedMotion();
  const child = staggerChild(reduce);
  return (
    <div
      className={cn(!bare && 'rounded-lv-xl border border-border bg-surface p-5 shadow-lv sm:p-6', className)}
      {...props}
    >
      {title ? <h3 className="mb-4 text-h4 text-foreground">{title}</h3> : null}
      <motion.ol
        className="relative space-y-5 border-l border-border pl-6"
        initial={animated ? 'hidden' : false}
        whileInView="show"
        viewport={VIEWPORT_ONCE}
        variants={staggerParent}
      >
        {items.map((item, i) => (
          <motion.li key={i} className="relative" variants={child}>
            <motion.span
              aria-hidden
              className="absolute -left-[1.83rem] top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] text-primary-foreground ring-4 ring-surface"
              variants={{
                hidden: { scale: reduce ? 1 : 0 },
                show: { scale: 1, transition: { type: 'spring', stiffness: 420, damping: 22 } },
              }}
            >
              {item.icon}
            </motion.span>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="text-body-sm font-semibold text-foreground">{item.title}</p>
              {item.time ? <span className="text-caption tabular-nums text-foreground-muted">{item.time}</span> : null}
            </div>
            {item.description ? (
              <p className="mt-0.5 text-body-sm text-foreground-muted">{item.description}</p>
            ) : null}
          </motion.li>
        ))}
      </motion.ol>
    </div>
  );
}
