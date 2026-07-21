import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Text,
} from '@learnverse/ui';
import type { AiRecommendationItem, StudentInsightItem } from '@learnverse/types';
import {
  Brain,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { RecommendationCardList } from './RecommendationCard';

interface RecommendationsListProps {
  recommendations: AiRecommendationItem[];
  onDismiss?: (id: string) => void;
}

export function RecommendationsList({ recommendations, onDismiss }: RecommendationsListProps) {
  return <RecommendationCardList items={recommendations} onDismiss={onDismiss} />;
}

interface StudentInsightsPanelProps {
  insights: StudentInsightItem[];
  aiFeedback: string;
}

export function StudentInsightsPanel({ insights, aiFeedback }: StudentInsightsPanelProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-warning" />
            AI feedback
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Text size="sm" className="text-foreground-muted">
            {aiFeedback}
          </Text>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Student insights</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {insights.length === 0 ? (
            <Text size="sm" className="text-foreground-muted">
              Insights appear as you learn more.
            </Text>
          ) : (
            insights.map((insight) => (
              <div key={insight.id} className="flex gap-2 rounded-lv border border-border p-3">
                <InsightIcon category={insight.category} />
                <div>
                  <Text className="font-medium">{insight.title}</Text>
                  <Text size="sm" className="mt-1 text-foreground-muted">
                    {insight.content}
                  </Text>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function InsightIcon({ category }: { category: StudentInsightItem['category'] }) {
  const className = 'mt-0.5 h-4 w-4 shrink-0';
  switch (category) {
    case 'strength':
      return <TrendingUp className={`${className} text-success`} />;
    case 'weakness':
      return <TrendingDown className={`${className} text-error`} />;
    case 'goal':
      return <Target className={`${className} text-primary`} />;
    case 'milestone':
      return <Sparkles className={`${className} text-warning`} />;
    default:
      return <Brain className={`${className} text-foreground-muted`} />;
  }
}

interface LearnerProfileSummaryProps {
  profile: {
    completedLessons: number;
    averageQuizScore: number;
    projectsCompleted: number;
    totalStudyMinutes: number;
    streakCurrent: number;
    weakTopics: Array<{ title: string }>;
    strongTopics: Array<{ title: string }>;
  };
}

export function LearnerProfileSummary({ profile }: LearnerProfileSummaryProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Stat label="Lessons completed" value={String(profile.completedLessons)} />
      <Stat label="Quiz average" value={`${Math.round(profile.averageQuizScore)}%`} />
      <Stat label="Study time" value={`${profile.totalStudyMinutes} min`} />
      <Stat label="Streak" value={`${profile.streakCurrent} days`} />
      <Stat label="Projects" value={String(profile.projectsCompleted)} />
      <Stat label="Weak areas" value={String(profile.weakTopics.length)} />
      <Stat label="Strong areas" value={String(profile.strongTopics.length)} />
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
