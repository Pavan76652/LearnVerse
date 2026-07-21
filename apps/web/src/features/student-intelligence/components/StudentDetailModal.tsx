import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
  Skeleton,
  Text,
} from '@learnverse/ui';
import type { AnalyticsRange, StudentIntelligenceListItem } from '@learnverse/types';
import {
  BookOpen,
  Clock3,
  Flame,
  Target,
  TerminalSquare,
  TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AnalyticsPanel } from '../../admin-analytics/components/AnalyticsPanel';
import { PageErrorState } from '../../app-shell/PageStates';
import {
  useStudentIntelligenceDetail,
  useStudentLearningProfile,
} from '../hooks/use-student-intelligence';
import { formatMinutes, formatRelativeTime, studentInitials } from '../lib/format';
import { ChartDataTable, StreakHeatline } from './ChartAccessibility';
import { MetricTile } from './MetricTile';
import { LearningProfilePanel } from './profile/LearningProfilePanel';

const RANGE_OPTIONS: Array<{ value: AnalyticsRange; label: string }> = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
];

const CHART_TOOLTIP_STYLE = {
  background: 'hsl(var(--surface))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '8px',
  fontSize: '12px',
} as const;

export interface StudentDetailModalProps {
  student: StudentIntelligenceListItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Drill-down view of one student's learning intelligence, admin-only. */
export function StudentDetailModal({ student, open, onOpenChange }: StudentDetailModalProps) {
  const [range, setRange] = useState<AnalyticsRange>('30d');
  const { data, isLoading, isError, refetch } = useStudentIntelligenceDetail(
    open ? (student?.userId ?? null) : null,
    range,
  );
  const profileQuery = useStudentLearningProfile(
    open ? (student?.userId ?? null) : null,
    range,
  );

  const metrics = data?.metrics;

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="flex max-h-[90vh] max-w-4xl flex-col overflow-hidden border-border/60 bg-gradient-to-b from-surface via-surface to-background-subtle/40 p-0 sm:rounded-3xl">
        <div className="sticky top-0 z-10 shrink-0 border-b border-border/60 bg-surface/95 px-6 pb-4 pt-6 backdrop-blur-md">
          <ModalHeader className="space-y-0 p-0">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-center gap-3">
                <Avatar size="md" className="ring-2 ring-teal-500/20 ring-offset-2 ring-offset-surface">
                  {student?.avatarUrl ? <AvatarImage src={student.avatarUrl} alt="" /> : null}
                  <AvatarFallback>
                    {student ? studentInitials(student.displayName, student.email) : '–'}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <ModalTitle className="truncate">{student?.displayName ?? 'Student'}</ModalTitle>
                  <ModalDescription className="truncate">
                    {student?.email}
                    {metrics?.lastActiveAt
                      ? ` · Last active ${formatRelativeTime(metrics.lastActiveAt)}`
                      : ''}
                  </ModalDescription>
                </div>
              </div>

              <div
                className="flex flex-wrap items-center gap-1 rounded-full border border-border/70 bg-background-subtle/50 p-1 self-start"
                role="group"
                aria-label="Analytics date range"
              >
                {RANGE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setRange(option.value)}
                    aria-pressed={range === option.value}
                    className={
                      range === option.value
                        ? 'lv-focus-ring rounded-full bg-surface px-3 py-1 text-caption font-semibold text-primary shadow-sm'
                        : 'lv-focus-ring rounded-full px-3 py-1 text-caption font-medium text-foreground-muted'
                    }
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </ModalHeader>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {isError ? (
            <PageErrorState
              title="Could not load student analytics"
              message="The intelligence data for this student could not be loaded."
              onRetry={() => void refetch()}
            />
          ) : isLoading || !data ? (
            <div className="space-y-3" aria-busy aria-label="Loading student analytics">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} variant="rectangular" height={96} className="rounded-2xl" />
                ))}
              </div>
              <Skeleton variant="rectangular" height={220} className="rounded-xl" />
            </div>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <MetricTile
                  label="Learning time"
                  value={formatMinutes(data.metrics.totalStudyMinutes)}
                  hint={`Today ${formatMinutes(data.metrics.dailyStudyMinutes)} · Week ${formatMinutes(data.metrics.weeklyStudyMinutes)}`}
                  icon={Clock3}
                  accent="teal"
                />
                <MetricTile
                  label="Learning progress"
                  value={String(data.metrics.completedLessons)}
                  hint={data.metrics.currentLessonTitle ?? 'No lesson in progress'}
                  icon={TrendingUp}
                  accent="emerald"
                />
                <MetricTile
                  label="Quiz accuracy"
                  value={
                    data.metrics.quizAttempts > 0
                      ? `${data.metrics.quizAccuracy}%`
                      : '—'
                  }
                  hint={
                    data.metrics.quizAttempts > 0
                      ? `${data.metrics.quizAttempts} attempts`
                      : 'No attempts yet'
                  }
                  icon={Target}
                  accent="amber"
                />
                <MetricTile
                  label="Current lesson"
                  value={
                    <span className="block truncate text-lg sm:text-xl">
                      {data.metrics.currentLessonTitle ?? 'None'}
                    </span>
                  }
                  hint="Most recently visited"
                  icon={BookOpen}
                  accent="sky"
                />
                <MetricTile
                  label="Playground"
                  value={`${data.metrics.playgroundRuns}`}
                  hint={`${data.metrics.playgroundSessions} saved sessions · ${data.metrics.practiceAttempts} practice`}
                  icon={TerminalSquare}
                  accent="slate"
                />
                <MetricTile
                  label="Streak"
                  value={`${data.metrics.streakCurrent} days`}
                  hint={`Longest ${data.metrics.streakLongest} days`}
                  icon={Flame}
                  accent="rose"
                />
              </div>

              <AnalyticsPanel
                title="Dynamic learning profile"
                description="Strengths, confidence, and behavioral signals"
              >
                <LearningProfilePanel
                  profile={profileQuery.data}
                  loading={profileQuery.isLoading}
                  error={profileQuery.isError}
                  onRetry={() => void profileQuery.refetch()}
                />
              </AnalyticsPanel>

              <AnalyticsPanel title="Daily learning time" description="Minutes studied each day">
                <div
                  role="img"
                  aria-label="Bar chart of daily learning minutes"
                  aria-describedby="si-daily-chart-desc"
                >
                  <p id="si-daily-chart-desc" className="sr-only">
                    Daily study minutes for the selected range. A data table follows.
                  </p>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={data.dailyTime} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} minTickGap={24} />
                      <YAxis
                        tick={{ fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        width={36}
                        unit="m"
                      />
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                      <Bar
                        dataKey="minutes"
                        name="Minutes"
                        fill="hsl(var(--primary))"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                  <ChartDataTable caption="Daily learning minutes" points={data.dailyTime} />
                </div>
              </AnalyticsPanel>

              <AnalyticsPanel title="Weekly learning time" description="Minutes rolled up by week">
                <div
                  role="img"
                  aria-label="Bar chart of weekly learning minutes"
                  aria-describedby="si-weekly-chart-desc"
                >
                  <p id="si-weekly-chart-desc" className="sr-only">
                    Weekly study minutes for the selected range. A data table follows.
                  </p>
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={data.weeklyTime} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} minTickGap={16} />
                      <YAxis
                        tick={{ fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        width={36}
                        unit="m"
                      />
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                      <Bar
                        dataKey="minutes"
                        name="Minutes"
                        fill="hsl(173 58% 39%)"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                  <ChartDataTable caption="Weekly learning minutes" points={data.weeklyTime} />
                </div>
              </AnalyticsPanel>

              <AnalyticsPanel title="Streak history" description="Daily activity intensity">
                <StreakHeatline history={data.streakHistory} />
              </AnalyticsPanel>

              <div className="grid gap-4 lg:grid-cols-2">
                <AnalyticsPanel title="Recent quiz attempts">
                  {data.recentQuizAttempts.length === 0 ? (
                    <Text
                      size="sm"
                      className="rounded-xl border border-dashed border-border p-3 text-center text-foreground-muted"
                    >
                      No quiz attempts yet.
                    </Text>
                  ) : (
                    <ul className="space-y-1.5">
                      {data.recentQuizAttempts.map((attempt) => (
                        <li
                          key={attempt.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-border/60 px-3 py-2"
                        >
                          <Text size="sm" className="min-w-0 truncate text-foreground-secondary">
                            {attempt.lessonTitle}
                          </Text>
                          <span className="flex shrink-0 items-center gap-2">
                            <Badge
                              variant={
                                attempt.score >= 85
                                  ? 'success'
                                  : attempt.score >= 60
                                    ? 'outline'
                                    : 'warning'
                              }
                            >
                              {Math.round(attempt.score)}%
                            </Badge>
                            <Text size="caption" className="text-foreground-muted">
                              {formatRelativeTime(attempt.attemptedAt)}
                            </Text>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </AnalyticsPanel>

                <AnalyticsPanel title="Recent playground runs">
                  {data.recentPlaygroundRuns.length === 0 ? (
                    <Text
                      size="sm"
                      className="rounded-xl border border-dashed border-border p-3 text-center text-foreground-muted"
                    >
                      No playground activity yet.
                    </Text>
                  ) : (
                    <ul className="space-y-1.5">
                      {data.recentPlaygroundRuns.map((run) => (
                        <li
                          key={run.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-border/60 px-3 py-2"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <Badge variant="outline" className="capitalize">
                              {run.language}
                            </Badge>
                            <Text size="caption" className="text-foreground-muted">
                              {run.durationMs}ms
                            </Text>
                          </span>
                          <span className="flex shrink-0 items-center gap-2">
                            <Badge variant={run.exitCode === 0 ? 'success' : 'warning'}>
                              {run.exitCode === 0 ? 'OK' : `Exit ${run.exitCode ?? '?'}`}
                            </Badge>
                            <Text size="caption" className="text-foreground-muted">
                              {formatRelativeTime(run.createdAt)}
                            </Text>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </AnalyticsPanel>
              </div>
            </>
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
