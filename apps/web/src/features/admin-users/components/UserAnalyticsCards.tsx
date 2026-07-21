import { Skeleton, Text } from '@learnverse/ui';
import type { LearningProfileTopic } from '@learnverse/types';
import {
  Activity,
  BookOpen,
  Clock3,
  Flame,
  GraduationCap,
  LogIn,
  Target,
  TrendingUp,
} from 'lucide-react';
import { MetricMeter, MetricTile } from '../../student-intelligence/components/MetricTile';
import { TopicProfileList } from '../../student-intelligence/components/profile/TopicProfileList';
import { formatMinutes, formatRelativeTime } from '../../student-intelligence/lib/format';

/** @deprecated Prefer MetricTile from student-intelligence — kept as alias for admin-users. */
export { MetricTile as AnalyticsMetricCard } from '../../student-intelligence/components/MetricTile';

export interface UserLearningAnalyticsProps {
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  learningTimeMinutes: number;
  dailyStudyMinutes?: number;
  weeklyStudyMinutes?: number;
  currentCourse: string | null;
  currentLesson: string | null;
  completedLessons: number;
  quizAccuracy: number;
  quizAttempts: number;
  streakCurrent: number;
  streakLongest?: number;
  lastLoginAt: string | null;
  lastActiveAt: string | null;
  weakTopics: LearningProfileTopic[];
  strongTopics: LearningProfileTopic[];
  profileLoading?: boolean;
}

function formatAbsolute(value: string | null): string {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function UserLearningAnalyticsGrid({
  loading,
  error,
  onRetry,
  learningTimeMinutes,
  dailyStudyMinutes = 0,
  weeklyStudyMinutes = 0,
  currentCourse,
  currentLesson,
  completedLessons,
  quizAccuracy,
  quizAttempts,
  streakCurrent,
  streakLongest = 0,
  lastLoginAt,
  lastActiveAt,
  weakTopics,
  strongTopics,
  profileLoading,
}: UserLearningAnalyticsProps) {
  if (error) {
    return (
      <div className="rounded-2xl border border-dashed border-border/70 bg-background-subtle/40 p-6 text-center">
        <Text size="sm" className="text-foreground-secondary">
          Learning analytics could not be loaded for this user.
        </Text>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="lv-focus-ring mt-3 text-sm font-semibold text-teal-700 underline-offset-2 hover:underline dark:text-teal-300"
          >
            Try again
          </button>
        ) : null}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4" aria-busy aria-label="Loading learning analytics">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} variant="rectangular" height={108} className="rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          <Skeleton variant="rectangular" height={180} className="rounded-2xl" />
          <Skeleton variant="rectangular" height={180} className="rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <MetricTile
          label="Learning time"
          value={formatMinutes(learningTimeMinutes)}
          hint={`Today ${formatMinutes(dailyStudyMinutes)} · This week ${formatMinutes(weeklyStudyMinutes)}`}
          icon={Clock3}
          accent="teal"
        />
        <MetricTile
          label="Current course"
          value={
            <span className="block truncate text-lg sm:text-xl">{currentCourse ?? 'Not enrolled'}</span>
          }
          hint={currentCourse ? 'Active enrollment' : 'No in-progress course'}
          icon={GraduationCap}
          accent="sky"
        />
        <MetricTile
          label="Current lesson"
          value={
            <span className="block truncate text-lg sm:text-xl">{currentLesson ?? 'None'}</span>
          }
          hint={currentLesson ? 'In progress' : 'No lesson started'}
          icon={BookOpen}
          accent="sky"
        />
        <MetricTile
          label="Learning progress"
          value={completedLessons.toLocaleString()}
          hint="Lessons completed"
          icon={TrendingUp}
          accent="emerald"
        >
          <MetricMeter
            value={Math.min(100, completedLessons * 4)}
            label="Approximate lesson completion intensity"
            tone="emerald"
          />
        </MetricTile>
        <MetricTile
          label="Quiz accuracy"
          value={quizAttempts > 0 ? `${Math.round(quizAccuracy)}%` : '—'}
          hint={
            quizAttempts > 0
              ? `${quizAttempts} attempt${quizAttempts === 1 ? '' : 's'}`
              : 'No quiz attempts yet'
          }
          icon={Target}
          accent="amber"
        >
          {quizAttempts > 0 ? (
            <MetricMeter value={quizAccuracy} label="Quiz accuracy" tone="amber" />
          ) : null}
        </MetricTile>
        <MetricTile
          label="Streak"
          value={`${streakCurrent} day${streakCurrent === 1 ? '' : 's'}`}
          hint={streakLongest > 0 ? `Longest ${streakLongest} days` : 'Build a daily habit'}
          icon={Flame}
          accent="rose"
        />
        <MetricTile
          label="Last login"
          value={<span className="block text-lg sm:text-xl">{formatRelativeTime(lastLoginAt)}</span>}
          hint={formatAbsolute(lastLoginAt)}
          icon={LogIn}
          accent="slate"
        />
        <MetricTile
          label="Last activity"
          value={<span className="block text-lg sm:text-xl">{formatRelativeTime(lastActiveAt)}</span>}
          hint={formatAbsolute(lastActiveAt)}
          icon={Activity}
          accent="slate"
          className="sm:col-span-2 xl:col-span-1"
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border border-border/60 bg-surface/80 p-4 shadow-sm backdrop-blur-sm">
          {profileLoading ? (
            <Skeleton variant="rectangular" height={160} className="rounded-xl" />
          ) : (
            <TopicProfileList title="Weak topics" topics={weakTopics} tone="weak" />
          )}
        </div>
        <div className="rounded-2xl border border-border/60 bg-surface/80 p-4 shadow-sm backdrop-blur-sm">
          {profileLoading ? (
            <Skeleton variant="rectangular" height={160} className="rounded-xl" />
          ) : (
            <TopicProfileList title="Strong topics" topics={strongTopics} tone="strong" />
          )}
        </div>
      </div>
    </div>
  );
}
