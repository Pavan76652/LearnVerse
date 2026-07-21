import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { memo } from 'react';

interface XpTrendChartProps {
  data: Array<{ label: string; xp: number }>;
  height?: number;
}

function XpTrendChartComponent({ data, height = 220 }: XpTrendChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
          formatter={(value: number) => [`+${value} XP`, 'Earned']}
        />
        <Line
          type="monotone"
          dataKey="xp"
          stroke="hsl(38 92% 50%)"
          strokeWidth={2}
          dot={{ r: 3, fill: 'hsl(38 92% 50%)' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export const XpTrendChart = memo(XpTrendChartComponent);
