import type { HTMLAttributes, ReactNode } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { Fragment } from 'react';
import { motion, staggerParent, staggerChild, useReducedMotion, VIEWPORT_ONCE } from './motion-utils.js';

export interface FlowStep {
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
}

export interface FlowchartCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  steps: FlowStep[];
  /** Stacks vertically on all breakpoints instead of going horizontal on sm+. */
  vertical?: boolean;
  animated?: boolean;
}

/** Simple process flow: nodes joined by arrows, revealed in sequence. */
export function FlowchartCard({
  title,
  steps,
  vertical = false,
  animated = true,
  className,
  ...props
}: FlowchartCardProps) {
  const reduce = useReducedMotion();
  const child = staggerChild(reduce);
  return (
    <div
      className={cn('rounded-lv-xl border border-border bg-surface p-5 shadow-lv sm:p-6', className)}
      {...props}
    >
      {title ? <h3 className="mb-4 text-h4 text-foreground">{title}</h3> : null}
      <motion.ol
        className={cn(
          'flex flex-col items-stretch gap-2',
          !vertical && 'sm:flex-row sm:items-center sm:gap-3',
        )}
        initial={animated ? 'hidden' : false}
        whileInView="show"
        viewport={VIEWPORT_ONCE}
        variants={staggerParent}
        aria-label={typeof title === 'string' ? title : 'Process steps'}
      >
        {steps.map((step, i) => (
          <Fragment key={i}>
            {i > 0 ? (
              <motion.li aria-hidden className="flex items-center justify-center" variants={child}>
                <ArrowDown className={cn('h-4 w-4 text-foreground-muted', !vertical && 'sm:hidden')} />
                {!vertical ? <ArrowRight className="hidden h-4 w-4 text-foreground-muted sm:block" /> : null}
              </motion.li>
            ) : null}
            <motion.li
              className={cn(
                'flex flex-1 items-center gap-3 rounded-lv border border-border bg-background-subtle/60 p-3',
                !vertical && 'sm:flex-col sm:gap-2 sm:p-4 sm:text-center',
              )}
              variants={child}
            >
              {step.icon ? (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lv bg-primary-subtle text-primary" aria-hidden>
                  {step.icon}
                </span>
              ) : (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-caption font-bold text-primary-foreground" aria-hidden>
                  {i + 1}
                </span>
              )}
              <div className="min-w-0">
                <p className="text-body-sm font-semibold text-foreground">{step.label}</p>
                {step.description ? (
                  <p className="mt-0.5 text-caption text-foreground-muted">{step.description}</p>
                ) : null}
              </div>
            </motion.li>
          </Fragment>
        ))}
      </motion.ol>
    </div>
  );
}
