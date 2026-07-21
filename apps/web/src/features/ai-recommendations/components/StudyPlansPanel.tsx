import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Text } from '@learnverse/ui';
import type { StudyPlan } from '@learnverse/types';
import { Calendar, CalendarDays } from 'lucide-react';

interface StudyPlansPanelProps {
  weeklyPlan: StudyPlan | null;
  monthlyPlan: StudyPlan | null;
}

export function StudyPlansPanel({ weeklyPlan, monthlyPlan }: StudyPlansPanelProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <StudyPlanCard
        icon={<Calendar className="h-5 w-5 text-primary" />}
        title="Weekly study plan"
        plan={weeklyPlan}
        emptyMessage="Refresh recommendations to generate your weekly plan."
      />
      <StudyPlanCard
        icon={<CalendarDays className="h-5 w-5 text-warning" />}
        title="Monthly study plan"
        plan={monthlyPlan}
        emptyMessage="Refresh recommendations to generate your monthly plan."
      />
    </div>
  );
}

function StudyPlanCard({
  icon,
  title,
  plan,
  emptyMessage,
}: {
  icon: ReactNode;
  title: string;
  plan: StudyPlan | null;
  emptyMessage: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
        {plan ? (
          <Text size="sm" className="text-foreground-muted">
            {new Date(plan.startsAt).toLocaleDateString()} –{' '}
            {new Date(plan.endsAt).toLocaleDateString()}
          </Text>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-3">
        {!plan || plan.items.length === 0 ? (
          <Text size="sm" className="text-foreground-muted">
            {emptyMessage}
          </Text>
        ) : (
          plan.items.map((item) => (
            <div key={item.day} className="rounded-lv border border-border p-3">
              <Text className="font-medium">{item.label}</Text>
              <ul className="mt-2 space-y-2">
                {item.tasks.map((task, index) => (
                  <li key={`${item.day}-${index}`} className="text-sm text-foreground-muted">
                    <span className="font-medium text-foreground">{task.title}</span>
                    {' — '}
                    {task.description} ({task.durationMinutes} min)
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
