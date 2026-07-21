import type { AnalyticsPeriod, AnalyticsRange } from '@learnverse/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@learnverse/ui';
import type { ReactNode } from 'react';

interface PeriodTabsProps {
  period: AnalyticsPeriod;
  onPeriodChange: (period: AnalyticsPeriod) => void;
  children: ReactNode;
}

export function PeriodTabs({ period, onPeriodChange, children }: PeriodTabsProps) {
  return (
    <Tabs value={period} onValueChange={(v) => onPeriodChange(v as AnalyticsPeriod)}>
      <TabsList>
        <TabsTrigger value="daily">Daily</TabsTrigger>
        <TabsTrigger value="weekly">Weekly</TabsTrigger>
        <TabsTrigger value="monthly">Monthly</TabsTrigger>
      </TabsList>
      <TabsContent value={period} className="mt-4">
        {children}
      </TabsContent>
    </Tabs>
  );
}

interface RangeSelectorProps {
  range: AnalyticsRange;
  onRangeChange: (range: AnalyticsRange) => void;
}

const RANGES: { value: AnalyticsRange; label: string }[] = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: '365d', label: '1 year' },
];

export function RangeSelector({ range, onRangeChange }: RangeSelectorProps) {
  return (
    <div className="flex flex-wrap gap-1 rounded-lv bg-background-subtle p-1">
      {RANGES.map((item) => (
        <button
          key={item.value}
          type="button"
          onClick={() => onRangeChange(item.value)}
          aria-pressed={range === item.value}
          className={`lv-focus-ring rounded-lv px-3 py-1.5 text-body-sm font-medium transition-colors ${
            range === item.value
              ? 'bg-surface text-foreground shadow-lv'
              : 'text-foreground-muted hover:text-foreground'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
