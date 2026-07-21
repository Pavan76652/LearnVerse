import { Badge, Card, CardContent, Skeleton, Text } from '@learnverse/ui';
import type {
  LearningImprovementTrend,
  PreferredLearningStyle,
  StudentLearningProfile,
} from '@learnverse/types';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  Clock,
  Code2,
  Target,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageErrorState } from '../../../app-shell/PageStates';
import { ConfidenceCard } from './ConfidenceCard';
import { TopicProfileList } from './TopicProfileList';

const STYLE_LABELS: Record<PreferredLearningStyle, string> = {
  hands_on: 'Hands-on',
  assessment_driven: 'Assessment-driven',
  guided: 'Guided learning',
  balanced: 'Balanced',
  insufficient_data: 'Not enough data',
};

function ImprovementIcon({
  direction,
}: {
  direction: LearningImprovementTrend['direction'];
}) {
  if (direction === 'improving') {
    return <ArrowUpRight className="h-4 w-4 text-success" aria-hidden />;
  }
  if (direction === 'declining') {
    return <ArrowDownRight className="h-4 w-4 text-warning" aria-hidden />;
  }
  return <ArrowRight className="h-4 w-4 text-foreground-muted" aria-hidden />;
}

export interface LearningProfilePanelProps {
  profile?: StudentLearningProfile;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
}

/**
 * Reusable learning profile visualization. It accepts only the shared profile
 * contract, so it can be embedded in any future admin or recommendation UI.
 */
export function LearningProfilePanel({
  profile,
  loading,
  error,
  onRetry,
}: LearningProfilePanelProps) {
  if (error) {
    return (
      <PageErrorState
        title="Could not load learning profile"
        message="The dynamic profile could not be calculated."
        onRetry={onRetry}
      />
    );
  }

  if (loading || !profile) {
    return (
      <div className="space-y-3" aria-busy aria-label="Loading learning profile">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} variant="rectangular" height={104} className="rounded-xl" />
          ))}
        </div>
        <Skeleton variant="rectangular" height={220} className="rounded-xl" />
      </div>
    );
  }

  const observedAccuracy = profile.accuracyTrend.filter((point) => point.attempts > 0);
  const improvement = profile.improvementTrend;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/60 bg-background-subtle/30 shadow-none">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" aria-hidden />
              <Text size="sm" className="font-semibold text-foreground">
                Avg lesson completion
              </Text>
            </div>
            <Text className="mt-2 font-semibold tabular-nums text-foreground">
              {profile.completedLessonSampleSize > 0
                ? `${profile.averageLessonCompletionMinutes} min`
                : 'Not enough data'}
            </Text>
            <Text size="caption" className="mt-1 text-foreground-muted">
              {profile.completedLessonSampleSize} completed lessons sampled
            </Text>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-background-subtle/30 shadow-none">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" aria-hidden />
              <Text size="sm" className="font-semibold text-foreground">
                Preferred style
              </Text>
            </div>
            <Text className="mt-2 font-semibold text-foreground">
              {STYLE_LABELS[profile.preferredLearningStyle.style]}
            </Text>
            <Text size="caption" className="mt-1 text-foreground-muted">
              {profile.preferredLearningStyle.style === 'insufficient_data'
                ? 'More behavior is needed'
                : `${profile.preferredLearningStyle.confidence}% inference confidence`}
            </Text>
          </CardContent>
        </Card>

        <ConfidenceCard
          title="Coding confidence"
          confidence={profile.codingConfidence}
          icon={<Code2 className="h-4 w-4 text-primary" aria-hidden />}
        />
        <ConfidenceCard
          title="Quiz confidence"
          confidence={profile.quizConfidence}
          icon={<Target className="h-4 w-4 text-primary" aria-hidden />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TopicProfileList title="Strong topics" topics={profile.strongTopics} tone="strong" />
        <TopicProfileList title="Weak topics" topics={profile.weakTopics} tone="weak" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(16rem,0.5fr)]">
        <section
          className="rounded-xl border border-border/60 bg-background-subtle/20 p-4"
          aria-label="Accuracy trend"
        >
          <Text size="sm" className="mb-3 font-semibold text-foreground">
            Accuracy trend
          </Text>
          {observedAccuracy.length === 0 ? (
            <div className="flex min-h-44 items-center justify-center text-center">
              <Text size="sm" className="max-w-xs text-foreground-muted">
                Quiz accuracy appears here after scored attempts in the selected range.
              </Text>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart
                data={observedAccuracy}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-border/50"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  minTickGap={20}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--surface))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="accuracy"
                  name="Accuracy"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary) / 0.16)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </section>

        <section
          className="rounded-xl border border-border/60 bg-background-subtle/20 p-4"
          aria-label="Improvement trend"
        >
          <div className="flex items-center gap-2">
            <BrainCircuit className="h-4 w-4 text-primary" aria-hidden />
            <Text size="sm" className="font-semibold text-foreground">
              Improvement trend
            </Text>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <ImprovementIcon direction={improvement.direction} />
            <Text className="font-semibold capitalize text-foreground">
              {improvement.direction.replaceAll('_', ' ')}
            </Text>
          </div>
          {improvement.direction !== 'insufficient_data' ? (
            <>
              <Text className="mt-2 text-h4 font-semibold tabular-nums text-foreground">
                {improvement.delta > 0 ? '+' : ''}
                {improvement.delta} pts
              </Text>
              <Text size="caption" className="mt-1 text-foreground-muted">
                {improvement.previousAccuracy}% previous → {improvement.recentAccuracy}% recent
              </Text>
              <Badge variant="outline" className="mt-3">
                {improvement.sampleSize} attempts sampled
              </Badge>
            </>
          ) : (
            <Text size="sm" className="mt-3 text-foreground-muted">
              At least four quiz attempts are needed to calculate improvement reliably.
            </Text>
          )}
        </section>
      </div>
    </div>
  );
}
