import { useState } from 'react';
import { Badge, Skeleton } from '@learnverse/ui';
import type { AdminLearningAnalytics, AnalyticsPeriod, AnalyticsRange } from '@learnverse/types';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  UserPlus,
  Users,
  WifiOff,
} from 'lucide-react';
import { PeriodTabs, RangeSelector } from '../components/AnalyticsControls';
import { useAdminLearningAnalytics } from '../hooks/use-analytics';
import { AdminPageHeader } from '../../admin-panel';
import { AnalyticsPanel } from '../../admin-analytics/components/AnalyticsPanel';
import { AnalyticsStatGrid, type AnalyticsStat } from '../../admin-analytics/components/AnalyticsStatGrid';
import { RecentActivityFeed } from '../../admin-analytics/components/RecentActivityFeed';
import { TopCoursesTable } from '../../admin-analytics/components/TopCoursesTable';
import { TopLessonsList } from '../../admin-analytics/components/TopLessonsList';
import { ActiveUsersChart } from '../../admin-analytics/components/charts/ActiveUsersChart';
import { StudyTimeChart } from '../../admin-analytics/components/charts/StudyTimeChart';
import { SAMPLE_ADMIN_ANALYTICS } from '../../admin-analytics/data/sample-analytics';

const RANGE_LABEL: Record<AnalyticsRange, string> = {
  '7d': 'last 7 days',
  '30d': 'last 30 days',
  '90d': 'last 90 days',
  '365d': 'last year',
};

function buildStats(data: AdminLearningAnalytics, range: AnalyticsRange): AnalyticsStat[] {
  const { totals } = data;
  return [
    {
      id: 'users',
      label: 'Total Users',
      value: totals.users,
      icon: <Users className="h-4 w-4" />,
      hint: 'All registered learners',
    },
    {
      id: 'dau',
      label: 'Daily Active Users',
      value: totals.activeUsersToday,
      icon: <Activity className="h-4 w-4" />,
      hint: `${totals.activeUsers7d.toLocaleString()} active this week`,
    },
    {
      id: 'registrations',
      label: 'New Registrations',
      value: totals.newRegistrations,
      icon: <UserPlus className="h-4 w-4" />,
      hint: `Joined in the ${RANGE_LABEL[range]}`,
    },
    {
      id: 'courses',
      label: 'Courses',
      value: totals.courses,
      icon: <GraduationCap className="h-4 w-4" />,
      hint: `${totals.enrollments.toLocaleString()} total enrollments`,
    },
    {
      id: 'lessons',
      label: 'Lessons',
      value: totals.lessons,
      icon: <BookOpen className="h-4 w-4" />,
      hint: `${totals.completedLessons.toLocaleString()} completions`,
    },
    {
      id: 'completion',
      label: 'Completion Rate',
      value: totals.completionRate,
      suffix: '%',
      decimals: 1,
      icon: <CheckCircle2 className="h-4 w-4" />,
      hint: 'Course completions vs enrollments',
    },
    {
      id: 'study-time',
      label: 'Avg Study Time',
      value: totals.avgStudyMinutesPerLearner,
      suffix: ' min',
      icon: <Clock className="h-4 w-4" />,
      hint: 'Per active learner, last 30 days',
    },
    {
      id: 'study-hours',
      label: 'Total Study Hours',
      value: totals.totalStudyHours,
      icon: <Clock className="h-4 w-4" />,
      hint: 'Across the whole platform',
    },
  ];
}

/** Admin analytics dashboard: platform KPIs, trends, top content, and activity. */
export function AdminAnalyticsPage() {
  const [range, setRange] = useState<AnalyticsRange>('30d');
  const [period, setPeriod] = useState<AnalyticsPeriod>('daily');
  const { data: liveData, isLoading, isError } = useAdminLearningAnalytics(range);

  if (isLoading) {
    return (
      <div className="space-y-8" aria-busy aria-label="Loading analytics">
        <div className="space-y-2">
          <Skeleton variant="text" width={180} height={32} />
          <Skeleton variant="text" width={320} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} variant="rectangular" height={108} className="rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          <Skeleton variant="rectangular" height={300} className="rounded-2xl" />
          <Skeleton variant="rectangular" height={300} className="rounded-2xl" />
        </div>
        <span className="sr-only" role="status">
          Loading analytics…
        </span>
      </div>
    );
  }

  // Sample fallback is development-only so production never shows mock KPIs.
  const allowSampleFallback = import.meta.env.DEV;
  const offline = (isError || !liveData) && allowSampleFallback;
  const data = offline ? SAMPLE_ADMIN_ANALYTICS : liveData;

  if (!data) {
    return (
      <div className="space-y-4">
        <AdminPageHeader
          title="Analytics"
          description="Platform health, learning activity, and top-performing content."
        />
        <div className="rounded-lv-xl border border-border/70 bg-surface p-8 text-center">
          <p className="text-body-sm text-foreground-secondary">
            Analytics could not be loaded. Check the API and try again.
          </p>
        </div>
      </div>
    );
  }

  const trendData =
    period === 'weekly'
      ? data.trends.weekly
      : period === 'monthly'
        ? data.trends.monthly
        : data.trends.daily;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Analytics"
        description="Platform health, learning activity, and top-performing content."
        actions={
          <>
            {offline ? (
              <Badge variant="warning" className="gap-1.5">
                <WifiOff className="h-3.5 w-3.5" aria-hidden />
                Offline preview — sample data
              </Badge>
            ) : null}
            <RangeSelector range={range} onRangeChange={setRange} />
          </>
        }
      />

      <AnalyticsStatGrid stats={buildStats(data, range)} />

      <div className="grid gap-6 xl:grid-cols-2">
        <AnalyticsPanel
          title="Active users"
          description={`Distinct learners per day over the ${RANGE_LABEL[range]}.`}
        >
          <ActiveUsersChart data={data.trends.daily} />
        </AnalyticsPanel>

        <AnalyticsPanel
          title="Study activity"
          description="Study minutes and lessons completed across the platform."
        >
          <PeriodTabs period={period} onPeriodChange={setPeriod}>
            <StudyTimeChart data={trendData} />
          </PeriodTabs>
        </AnalyticsPanel>
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <AnalyticsPanel
          title="Top Courses"
          description="Ranked by total enrollments."
          className="xl:col-span-3"
        >
          <TopCoursesTable courses={data.topCourses} />
        </AnalyticsPanel>

        <AnalyticsPanel
          title="Top Lessons"
          description="Most completed lessons."
          className="xl:col-span-2"
        >
          <TopLessonsList lessons={data.topLessons} />
        </AnalyticsPanel>
      </div>

      <AnalyticsPanel
        title="Recent Activity"
        description="Latest learner events across the platform."
      >
        <RecentActivityFeed items={data.recentActivity} />
      </AnalyticsPanel>
    </div>
  );
}
