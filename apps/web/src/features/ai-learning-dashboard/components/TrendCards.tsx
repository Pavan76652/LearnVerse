import { cn } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';
import { Activity, Code2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { TrendSeries } from '../types';
import { DashboardShellCard } from './DashboardShellCard';

function TrendBars({ series }: { series: TrendSeries }) {
  const reduceMotion = useReducedMotion();
  const max = Math.max(...series.points.map((p) => p.value), 1);

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-2">
        <p className="text-caption text-foreground-muted">{series.description}</p>
        <p className="shrink-0 text-caption font-semibold text-foreground">{series.latestLabel}</p>
      </div>
      <div
        className="flex h-36 items-end gap-2 sm:gap-3"
        role="img"
        aria-label={`${series.title}: ${series.points.map((p) => `${p.label} ${p.value}${series.unit}`).join(', ')}`}
      >
        {series.points.map((point, index) => {
          const height = Math.max(8, Math.round((point.value / max) * 100));
          return (
            <div key={point.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
              <span className="text-caption font-medium tabular-nums text-foreground-muted">
                {point.value}
                {series.unit === '%' ? '%' : ''}
              </span>
              <div className="flex h-24 w-full items-end justify-center rounded-xl bg-background-subtle/60 px-1 pb-1">
                <motion.div
                  className={cn(
                    'w-full max-w-[28px] rounded-lg bg-gradient-brand',
                    'shadow-[0_0_16px_color-mix(in_srgb,var(--lv-primary)_25%,transparent)]',
                  )}
                  initial={reduceMotion ? false : { height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{
                    duration: 0.55,
                    delay: reduceMotion ? 0 : index * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                />
              </div>
              <span className="text-caption text-foreground-muted">{point.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TrendCard({
  series,
  icon,
  className,
}: {
  series: TrendSeries;
  icon: LucideIcon;
  className?: string;
}) {
  return (
    <DashboardShellCard
      id={`ai-trend-${series.id}`}
      title={series.title}
      description="Stub trends — live AI analytics later"
      icon={icon}
      className={className}
    >
      <TrendBars series={series} />
    </DashboardShellCard>
  );
}

export function QuizTrendsCard({
  series,
  className,
}: {
  series: TrendSeries;
  className?: string;
}) {
  return <TrendCard series={series} icon={Activity} className={className} />;
}

export function CodingTrendsCard({
  series,
  className,
}: {
  series: TrendSeries;
  className?: string;
}) {
  return <TrendCard series={series} icon={Code2} className={className} />;
}
