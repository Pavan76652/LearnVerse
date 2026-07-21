import { Card, CardContent, CardHeader, CardTitle, Text } from '@learnverse/ui';
import type { ModuleProgressItem } from '../api/curriculum-api';

interface ModuleProgressPanelProps {
  modules: ModuleProgressItem[];
  title?: string;
}

export function ModuleProgressPanel({ modules, title = 'Module progress' }: ModuleProgressPanelProps) {
  if (modules.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <Text size="sm" className="text-foreground-muted">
            Enroll in the course to track module progress.
          </Text>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {modules.map((module) => (
          <div key={module.moduleId} className="space-y-1 rounded-lv border border-border p-3">
            <div className="flex items-center justify-between gap-2">
              <Text className="font-medium">
                {module.sortOrder + 1}. {module.moduleTitle}
              </Text>
              <Text size="sm" className="text-foreground-muted">
                {module.progressPct}%
              </Text>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${module.progressPct}%` }}
              />
            </div>
            <Text size="sm" className="text-foreground-muted">
              {module.completedLessons}/{module.totalLessons} lessons
              {module.inProgressLessons > 0 ? ` · ${module.inProgressLessons} in progress` : ''}
            </Text>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
