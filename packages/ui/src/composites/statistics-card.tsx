import { useEffect, useRef, useState, type ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { useInView, useMotionValue, useSpring } from 'framer-motion';
import { cn } from '../lib/cn.js';
import { motion, useEntrance, useReducedMotion, type MotionDivProps } from './motion-utils.js';

export interface StatisticsCardProps extends MotionDivProps {
  label: ReactNode;
  /** Numeric value; counts up when scrolled into view. */
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  icon?: ReactNode;
  /** Percentage change vs previous period; sign controls the trend arrow. */
  delta?: number;
  /** Context under the value, e.g. "vs last week". */
  hint?: ReactNode;
  animated?: boolean;
}

function formatNumber(n: number, decimals: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: decimals, minimumFractionDigits: decimals });
}

function useCountUp(target: number, decimals: number, run: boolean, enabled: boolean) {
  const reduce = useReducedMotion();
  const animate = enabled && !reduce;
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { duration: 1000, bounce: 0 });
  const [display, setDisplay] = useState(() => formatNumber(animate ? 0 : target, decimals));

  useEffect(() => {
    if (!animate) {
      setDisplay(formatNumber(target, decimals));
      return;
    }
    if (run) mv.set(target);
  }, [run, target, animate, decimals, mv]);

  useEffect(() => {
    if (!animate) return;
    return spring.on('change', (latest) => setDisplay(formatNumber(latest, decimals)));
  }, [spring, animate, decimals]);

  return display;
}

/** KPI card with animated count-up value and trend indicator. */
export function StatisticsCard({
  label,
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  icon,
  delta,
  hint,
  animated = true,
  className,
  ...props
}: StatisticsCardProps) {
  const entrance = useEntrance(animated);
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const display = useCountUp(value, decimals, inView, animated);
  const trendUp = (delta ?? 0) >= 0;

  return (
    <motion.div
      {...entrance}
      ref={ref}
      className={cn('rounded-lv-xl border border-border bg-surface p-5 shadow-lv', className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-body-sm font-medium text-foreground-muted">{label}</p>
        {icon ? (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lv bg-primary-subtle text-primary" aria-hidden>
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-h1 font-bold tabular-nums tracking-tight text-foreground">
        {prefix}
        {display}
        {suffix}
      </p>
      {delta != null || hint ? (
        <p className="mt-1.5 flex items-center gap-1.5 text-caption text-foreground-muted">
          {delta != null ? (
            <span className={cn('inline-flex items-center gap-0.5 font-semibold', trendUp ? 'text-success' : 'text-error')}>
              {trendUp ? <TrendingUp className="h-3.5 w-3.5" aria-hidden /> : <TrendingDown className="h-3.5 w-3.5" aria-hidden />}
              {Math.abs(delta)}%
              <span className="sr-only">{trendUp ? 'increase' : 'decrease'}</span>
            </span>
          ) : null}
          {hint}
        </p>
      ) : null}
    </motion.div>
  );
}
