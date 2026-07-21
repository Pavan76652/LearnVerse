import { Badge, Card, CardContent, CardHeader, CardTitle, ProgressBar, Text } from '@learnverse/ui';
import type { StudentAnalytics } from '@learnverse/types';

interface AnalyticsOverviewCardsProps {
  overview: StudentAnalytics['overview'];
}

export function AnalyticsOverviewCards({ overview }: AnalyticsOverviewCardsProps) {
  const items = [
    { label: 'Lesson progress', value: `${overview.lessonProgressPct}%`, progress: overview.lessonProgressPct },
    { label: 'Course progress', value: `${overview.courseProgressPct}%`, progress: overview.courseProgressPct },
    { label: 'Study time', value: `${overview.totalStudyMinutes}m` },
    { label: 'Quiz accuracy', value: `${overview.quizAccuracy}%`, progress: overview.quizAccuracy },
    { label: 'Assignment accuracy', value: `${overview.assignmentAccuracy}%`, progress: overview.assignmentAccuracy },
    { label: 'Projects done', value: String(overview.projectsCompleted) },
    { label: 'Badges', value: String(overview.badgesEarned) },
    { label: 'Achievements', value: String(overview.achievementsUnlocked) },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="pt-4">
            <Text size="sm" className="text-foreground-muted">
              {item.label}
            </Text>
            <Text className="text-2xl font-bold">{item.value}</Text>
            {item.progress !== undefined ? (
              <div className="mt-2">
                <ProgressBar value={item.progress} />
              </div>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

interface TopicSkillsPanelProps {
  weakTopics: StudentAnalytics['weakTopics'];
  strongTopics: StudentAnalytics['strongTopics'];
}

export function TopicSkillsPanel({ weakTopics, strongTopics }: TopicSkillsPanelProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Weak topics
            <Badge variant="error">Focus</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {weakTopics.length === 0 ? (
            <Text size="sm" className="text-foreground-muted">
              No weak topics detected yet. Keep learning!
            </Text>
          ) : (
            weakTopics.map((topic) => (
              <div key={topic.topicId} className="rounded-lv border border-destructive/20 bg-destructive/5 p-3">
                <Text className="font-medium">{topic.topicTitle}</Text>
                <Text size="sm" className="text-foreground-muted">
                  {topic.courseTitle} · {Math.round(topic.avgScore)}% avg
                </Text>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Strong topics
            <Badge variant="success">Mastered</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {strongTopics.length === 0 ? (
            <Text size="sm" className="text-foreground-muted">
              Score 85%+ on quizzes to build strong topics.
            </Text>
          ) : (
            strongTopics.map((topic) => (
              <div key={topic.topicId} className="rounded-lv border border-success/20 bg-success/5 p-3">
                <Text className="font-medium">{topic.topicTitle}</Text>
                <Text size="sm" className="text-foreground-muted">
                  {topic.courseTitle} · {Math.round(topic.avgScore)}% avg
                </Text>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
