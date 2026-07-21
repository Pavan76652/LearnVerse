import { Badge, Card, CardContent, CardHeader, CardTitle, Skeleton, Text } from '@learnverse/ui';
import type { AdminCurriculumOverview } from '../api/curriculum-api';

interface CurriculumStructurePanelProps {
  data: AdminCurriculumOverview | undefined;
  isLoading?: boolean;
}

export function CurriculumStructurePanel({ data, isLoading }: CurriculumStructurePanelProps) {
  if (isLoading || !data) {
    return (
      <Card>
        <CardContent className="space-y-4 py-8" role="status" aria-label="Loading curriculum structure">
          <Skeleton height={24} width="40%" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} height={64} className="rounded-lv" />
            ))}
          </div>
          <Skeleton height={48} className="rounded-lv" />
          <Skeleton height={48} className="rounded-lv" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{data.course.title}</CardTitle>
          <Text size="sm" className="text-foreground-muted">
            {data.course.subtitle}
          </Text>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Modules" value={String(data.course.totalModules)} />
            <Stat label="Chapters" value={String(data.course.totalChapters)} />
            <Stat label="Lessons" value={String(data.course.totalLessons)} />
            <Stat label="Enrollments" value={String(data.stats.enrollments)} />
          </div>
          <div className="mt-3">
            <Badge variant="warning">{data.stats.contentStatus.replace(/_/g, ' ')}</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>36 Module Structure</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {data.modules.map((module) => (
            <div
              key={module.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lv border border-border p-3"
            >
              <div>
                <Text className="font-medium">
                  {module.sortOrder + 1}. {module.title}
                </Text>
                <Text size="sm" className="text-foreground-muted">
                  {module.chapterCount} chapters · {module.lessonCount} lessons
                </Text>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary">{module.draftLessons} draft</Badge>
                <Badge variant="success">{module.publishedLessons} published</Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lv border border-border p-3">
      <Text size="sm" className="text-foreground-muted">
        {label}
      </Text>
      <Text className="text-xl font-bold">{value}</Text>
    </div>
  );
}
