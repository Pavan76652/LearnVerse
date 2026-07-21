import { Text, cn } from '@learnverse/ui';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

const ACCENT = {
  teal: 'from-teal-500/15 via-transparent to-transparent text-teal-700 dark:text-teal-300',
  sky: 'from-sky-500/15 via-transparent to-transparent text-sky-700 dark:text-sky-300',
  amber: 'from-amber-500/15 via-transparent to-transparent text-amber-700 dark:text-amber-300',
  rose: 'from-rose-500/12 via-transparent to-transparent text-rose-700 dark:text-rose-300',
  emerald:
    'from-emerald-500/15 via-transparent to-transparent text-emerald-700 dark:text-emerald-300',
  slate: 'from-slate-500/12 via-transparent to-transparent text-slate-700 dark:text-slate-300',
} as const;

export type MetricTileAccent = keyof typeof ACCENT;

export interface MetricTileProps {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: LucideIcon;
  accent?: MetricTileAccent;
  className?: string;
  children?: ReactNode;
}

/**
 * Shared premium KPI tile for Student Intelligence surfaces
 * (detail modal, overview embeds, admin user analytics).
 */
export function MetricTile({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'teal',
  className,
  children,
}: MetricTileProps) {
  return (
    <article
      className={cn(
        'relative overflow-hidden rounded-2xl border border-border/60 bg-surface/80 p-4 shadow-sm backdrop-blur-sm',
        'transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md',
        className,
      )}
    >
      <div
        className={cn('pointer-events-none absolute inset-0 bg-gradient-to-br opacity-90', ACCENT[accent])}
        aria-hidden
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Text
            size="caption"
            className="font-semibold uppercase tracking-[0.08em] text-foreground-muted"
          >
            {label}
          </Text>
          <div className="mt-1.5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {value}
          </div>
          {hint ? (
            <Text size="caption" className="mt-1 line-clamp-2 text-foreground-muted">
              {hint}
            </Text>
          ) : null}
        </div>
        {Icon ? (
          <span
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/50 bg-surface/70',
              ACCENT[accent].split(' ').slice(-1)[0],
            )}
          >
            <Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden />
          </span>
        ) : null}
      </div>
      {children ? <div className="relative mt-3">{children}</div> : null}
    </article>
  );
}

export function MetricMeter({
  value,
  label,
  tone = 'teal',
}: {
  value: number;
  label: string;
  tone?: 'teal' | 'amber' | 'emerald';
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const bar =
    tone === 'amber' ? 'bg-amber-500' : tone === 'emerald' ? 'bg-emerald-500' : 'bg-teal-500';
  return (
    <div
      className="h-1.5 overflow-hidden rounded-full bg-border/60"
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500', bar)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
