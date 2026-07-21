import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ActivityTrendPoint } from '@learnverse/types';
import { memo } from 'react';

interface ActivityChartProps {
  data: ActivityTrendPoint[];
  dataKey?: 'studyMinutes' | 'lessonsCompleted' | 'xpEarned';
  color?: string;
  label?: string;
  height?: number;
}

function ActivityChartComponent({
  data,
  dataKey = 'studyMinutes',
  color = 'hsl(var(--primary))',
  label = 'Study minutes',
  height = 260,
}: ActivityChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.35} />
            <stop offset="95%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} className="text-foreground-muted" tickLine={false} />
        <YAxis tick={{ fontSize: 11 }} className="text-foreground-muted" tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            background: 'hsl(var(--surface))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
            fontSize: '12px',
          }}
          formatter={(value: number) => [value, label]}
        />
        <Area
          type="monotone"
          dataKey={dataKey}
          stroke={color}
          fill={`url(#gradient-${dataKey})`}
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export const ActivityChart = memo(ActivityChartComponent);
