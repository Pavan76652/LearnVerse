import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { CourseProgressItem } from '@learnverse/types';
import { memo } from 'react';

const COLORS = [
  'hsl(var(--primary))',
  'hsl(262 83% 58%)',
  'hsl(142 76% 36%)',
  'hsl(38 92% 50%)',
  'hsl(0 84% 60%)',
  'hsl(199 89% 48%)',
];

interface CourseProgressChartProps {
  courses: CourseProgressItem[];
  height?: number;
}

function CourseProgressChartComponent({ courses, height = 260 }: CourseProgressChartProps) {
  const data = courses.slice(0, 6).map((c) => ({
    name: c.courseTitle.length > 18 ? `${c.courseTitle.slice(0, 18)}…` : c.courseTitle,
    value: Math.round(c.progressPct),
  }));

  if (data.length === 0) {
    return (
      <div className="flex h-[260px] items-center justify-center text-body-sm text-foreground-muted">
        Enroll in a course to see progress
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={90}
          paddingAngle={3}
        >
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: 'hsl(var(--surface))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
            fontSize: '12px',
          }}
          formatter={(value: number) => [`${value}%`, 'Progress']}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export const CourseProgressChart = memo(CourseProgressChartComponent);
