import { memo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AdminAnalyticsTrendPoint } from '@learnverse/types';

interface StudyTimeChartProps {
  data: AdminAnalyticsTrendPoint[];
  height?: number;
}

/** Bar chart of platform-wide study minutes with lessons completed overlay. */
function StudyTimeChartComponent({ data, height = 280 }: StudyTimeChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} minTickGap={24} />
        <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
        <Tooltip
          contentStyle={{
            background: 'hsl(var(--surface))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
            fontSize: '12px',
          }}
        />
        <Bar dataKey="studyMinutes" name="Study minutes" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
        <Bar dataKey="lessonsCompleted" name="Lessons completed" fill="hsl(142 76% 36%)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export const StudyTimeChart = memo(StudyTimeChartComponent);
