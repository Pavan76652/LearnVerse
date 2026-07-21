import type { ReactNode } from 'react';
import { StatisticsCard } from '@learnverse/ui';

export interface AnalyticsStat {
  id: string;
  label: string;
  value: number;
  icon?: ReactNode;
  suffix?: string;
  decimals?: number;
  hint?: string;
}

/** Responsive KPI grid built on the design-system StatisticsCard. */
export function AnalyticsStatGrid({ stats }: { stats: AnalyticsStat[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {stats.map((stat) => (
        <StatisticsCard
          key={stat.id}
          label={stat.label}
          value={stat.value}
          icon={stat.icon}
          suffix={stat.suffix}
          decimals={stat.decimals ?? 0}
          hint={stat.hint}
        />
      ))}
    </div>
  );
}
