import { Badge, Card, CardContent, CardHeader, CardTitle, Text } from '@learnverse/ui';
import type { AiRecommendationItem, LearningRoadmap } from '@learnverse/types';
import { CheckCircle2, Circle, Map } from 'lucide-react';

interface LearningRoadmapPanelProps {
  roadmap: LearningRoadmap | null;
}

export function LearningRoadmapPanel({ roadmap }: LearningRoadmapPanelProps) {
  if (!roadmap) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Map className="h-5 w-5 text-primary" />
            Personal learning roadmap
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Text size="sm" className="text-foreground-muted">
            Complete lessons to generate your personalized roadmap.
          </Text>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Map className="h-5 w-5 text-primary" />
          {roadmap.title}
        </CardTitle>
        {roadmap.summary ? (
          <Text size="sm" className="text-foreground-muted">
            {roadmap.summary}
          </Text>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-3">
        {roadmap.milestones.map((milestone) => (
          <div key={milestone.id} className="flex gap-3 rounded-lv border border-border p-3">
            {milestone.status === 'completed' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
            ) : (
              <Circle className="mt-0.5 h-5 w-5 shrink-0 text-foreground-muted" />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Text className="font-medium">{milestone.title}</Text>
                <Badge variant={milestone.status === 'in_progress' ? 'warning' : 'secondary'}>
                  {milestone.status.replace('_', ' ')}
                </Badge>
              </div>
              <Text size="sm" className="mt-1 text-foreground-muted">
                {milestone.description}
              </Text>
              {milestone.targetDate ? (
                <Text size="sm" className="mt-1 text-foreground-muted">
                  Target: {new Date(milestone.targetDate).toLocaleDateString()}
                </Text>
              ) : null}
            </div>
          </div>
        ))}
        {roadmap.aiFeedback ? (
          <div className="rounded-lv bg-muted/50 p-3">
            <Text size="sm" className="font-medium">
              AI feedback
            </Text>
            <Text size="sm" className="mt-1 text-foreground-muted">
              {roadmap.aiFeedback}
            </Text>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
