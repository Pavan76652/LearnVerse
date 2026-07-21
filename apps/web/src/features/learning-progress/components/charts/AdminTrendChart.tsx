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
import type { AdminAnalyticsTrendPoint } from '@learnverse/types';

interface AdminTrendChartProps {
  data: AdminAnalyticsTrendPoint[];
  height?: number;
}

export function AdminTrendChart({ data, height = 300 }: AdminTrendChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} />
        <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            background: 'hsl(var(--surface))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
            fontSize: '12px',
          }}
        />
        <Legend />
        <Bar dataKey="studyMinutes" name="Study min" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
        <Bar dataKey="lessonsCompleted" name="Lessons" fill="hsl(142 76% 36%)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="xpAwarded" name="XP" fill="hsl(38 92% 50%)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
