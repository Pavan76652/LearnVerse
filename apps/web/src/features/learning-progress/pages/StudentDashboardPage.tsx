import { useMemo, useState } from 'react';
import { Button, Text, toast } from '@learnverse/ui';
import type { AnalyticsRange } from '@learnverse/types';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../auth/hooks/useAuth';
import { PageErrorState } from '../../app-shell/PageStates';
import { useMyEnrollments } from '../../course-engine/hooks/use-courses';
import { getApiErrorMessage } from '../../../lib/api-client';
import { ContinueLearningCard } from '../components/ContinueLearningCard';
import { DashboardHero } from '../components/DashboardHero';
import { LearningProgressCard } from '../components/LearningProgressCard';
import { RecentActivityTimeline } from '../components/RecentActivityTimeline';
import { DashboardSkeleton, EASE } from '../components/dashboard-motion';
import { DailyMissionBoardCard } from '../../daily-mission-engine';
import { DashboardLayout } from '../../../layouts';
import { useStudentAnalytics } from '../hooks/use-analytics';
import { useClaimDailyReward, useDailyMissions, useStudentDashboard } from '../hooks/use-progress';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';

type EnrollmentItem = {
  courseId: string;
  progressPct: number | string;
  status: string;
  updatedAt: string;
  course: {
    slug: string;
    title: string;
    subtitle?: string | null;
    difficulty?: string | null;
    estimatedMinutes?: number | null;
  };
};

/**
 * V1 student dashboard — one clear purpose: continue learning and stay on track.
 * Deep analytics, coaching, and AI chat live on dedicated routes.
 */
export function StudentDashboardPage() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const [range, setRange] = useState<AnalyticsRange>('30d');

  const { data, isLoading, isError, refetch } = useStudentDashboard();
  const analytics = useStudentAnalytics(range);
  const enrollmentsQuery = useMyEnrollments();
  const claimReward = useClaimDailyReward();
  const dailyMissionsQuery = useDailyMissions();

  const enrollments = useMemo(
    () => ((enrollmentsQuery.data as EnrollmentItem[] | undefined) ?? []).filter((e) => e.course),
    [enrollmentsQuery.data],
  );

  const handleClaim = async () => {
    try {
      await claimReward.mutateAsync();
      toast.success('Daily reward claimed!');
      await refetch();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <DashboardSkeleton />
        </motion.div>
      </DashboardLayout>
    );
  }

  if (isError || !data) {
    return (
      <PageErrorState
        title="Dashboard unavailable"
        message="We could not load your progress. Check the API connection and try again."
        onRetry={() => void refetch()}
      />
    );
  }

  const firstName = user?.displayName?.split(' ')[0] ?? 'Learner';
  const { profile, dailyReward } = data;
  const continueCourse = enrollments.find((e) => Number(e.progressPct) < 100) ?? enrollments[0] ?? null;
  const dailyGoal = data.goals.find((g) => g.period === 'daily') ?? null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      <DashboardLayout
        hero={
          <DashboardHero
            firstName={firstName}
            profile={profile}
            dailyReward={dailyReward}
            dailyGoal={dailyGoal}
            continueTarget={
              continueCourse
                ? {
                    title: continueCourse.course.title,
                    to:
                      continueCourse.course.slug === 'python-complete'
                        ? '/learn/python'
                        : `/courses/${continueCourse.course.slug}`,
                  }
                : null
            }
            onClaim={() => void handleClaim()}
            claimPending={claimReward.isPending}
          />
        }
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <ContinueLearningCard
            enrollment={
              continueCourse
                ? { ...continueCourse, progressPct: Number(continueCourse.progressPct) }
                : null
            }
            otherEnrollments={
              continueCourse
                ? enrollments
                    .filter((e) => e.courseId !== continueCourse.courseId)
                    .map((e) => ({ ...e, progressPct: Number(e.progressPct) }))
                : []
            }
          />

          <DailyMissionBoardCard
            board={dailyMissionsQuery.data}
            rewardClaimed={dailyReward.claimedToday}
            nextReward={dailyReward.nextReward}
            onClaim={() => void handleClaim()}
            claimPending={claimReward.isPending}
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-5">
          <LearningProgressCard
            analytics={analytics.data}
            isError={analytics.isError}
            onRetry={() => void analytics.refetch()}
            range={range}
            onRangeChange={setRange}
            className="xl:col-span-3"
          />

          <RecentActivityTimeline
            activityDaily={analytics.data?.activity.daily ?? []}
            badges={analytics.data?.recentBadges ?? []}
            achievements={data.recentAchievements}
            certificates={data.certificates}
            continuePoints={enrollments
              .filter((e) => Number(e.progressPct) < 100)
              .map((e) => ({
                courseId: e.courseId,
                title: e.course.title,
                progressPct: Number(e.progressPct),
                updatedAt: e.updatedAt,
                to:
                  e.course.slug === 'python-complete'
                    ? '/learn/python'
                    : `/courses/${e.course.slug}`,
              }))}
            className="xl:col-span-2"
          />
        </div>

        <nav
          aria-label="More"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/60 pt-6"
        >
          <Text size="sm" className="text-foreground-muted">
            Go to
          </Text>
          {(
            [
              ['Python', '/learn/python'],
              ['Practice', '/playground/python'],
              ['Achievements', '/achievements'],
              ['Profile', '/profile'],
            ] as const
          ).map(([label, to]) => (
            <Button key={to} asChild variant="ghost" size="sm" className="h-auto px-0 text-body-sm">
              <Link to={to} className="inline-flex items-center gap-1 text-foreground-secondary hover:text-foreground">
                {label}
                <ArrowRight className="h-3.5 w-3.5 opacity-50" aria-hidden />
              </Link>
            </Button>
          ))}
        </nav>
      </DashboardLayout>
    </motion.div>
  );
}
