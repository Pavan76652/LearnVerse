import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ActivityTrendPoint } from '@learnverse/types';
import { memo } from 'react';

interface AccuracyChartProps {
  data: ActivityTrendPoint[];
  height?: number;
}

function AccuracyChartComponent({ data, height = 260 }: AccuracyChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            background: 'hsl(var(--surface))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
            fontSize: '12px',
          }}
          formatter={(value: number) => [`${value}%`, '']}
        />
        <Legend />
        <Bar dataKey="quizAccuracy" name="Quiz" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
        <Bar dataKey="assignmentAccuracy" name="Assignment" fill="hsl(142 76% 36%)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export const AccuracyChart = memo(AccuracyChartComponent);
