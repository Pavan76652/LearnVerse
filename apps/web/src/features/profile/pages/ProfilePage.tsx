import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Skeleton, Text } from '@learnverse/ui';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { useTheme, resolveTheme } from '../../../hooks/useTheme';
import { useAuth } from '../../auth/hooks/useAuth';
import { useMyEnrollments } from '../../course-engine/hooks/use-courses';
import { ContinueLearningCard } from '../../learning-progress/components/ContinueLearningCard';
import { RecentActivityTimeline } from '../../learning-progress/components/RecentActivityTimeline';
import { useStudentAnalytics } from '../../learning-progress/hooks/use-analytics';
import {
  useAchievements,
  useBadges,
  useStudentDashboard,
} from '../../learning-progress/hooks/use-progress';
import { PageErrorState } from '../../app-shell/PageStates';
import { ProfileAccountPanel } from '../components/ProfileAccountPanel';
import { ProfileAchievementShowcase } from '../components/ProfileAchievementShowcase';
import { ProfileBadgeShowcase } from '../components/ProfileBadgeShowcase';
import { ProfileCertificatesPlaceholder } from '../components/ProfileCertificatesPlaceholder';
import { ProfileHero } from '../components/ProfileHero';
import { ProfileSkillsSection } from '../components/ProfileSkillsSection';
import { ProfileStatGrid } from '../components/ProfileStatGrid';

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

export function ProfilePage() {
  useDocumentTitle('Profile');
  const navigate = useNavigate();
  const { user, logout, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();

  const dashboard = useStudentDashboard();
  const analytics = useStudentAnalytics('30d');
  const badgesQuery = useBadges();
  const achievementsQuery = useAchievements();
  const enrollmentsQuery = useMyEnrollments();

  const enrollments = useMemo(
    () => ((enrollmentsQuery.data as EnrollmentItem[] | undefined) ?? []).filter((e) => e.course),
    [enrollmentsQuery.data],
  );

  const continueCourse =
    enrollments.find((e) => Number(e.progressPct) < 100) ?? enrollments[0] ?? null;

  if (!user) return null;

  const profile = dashboard.data?.profile;
  const stats = dashboard.data?.stats;
  const isLoading = dashboard.isLoading;

  if (dashboard.isError) {
    return (
      <Container className="py-8">
        <PageErrorState
          title="Profile unavailable"
          message="We could not load your learner profile. Check the API connection and try again."
          onRetry={() => void dashboard.refetch()}
        />
      </Container>
    );
  }

  return (
    <Container className="space-y-8 py-8">
      {isLoading || !profile || !stats ? (
        <div className="space-y-4">
          <Skeleton className="h-56 w-full rounded-3xl" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <ProfileHero
            displayName={user.displayName}
            email={user.email}
            bio={user.bio}
            role={user.role}
            emailVerified={user.emailVerified}
            avatarUrl={user.avatarUrl}
            profile={profile}
            theme={theme}
            onThemeChange={setTheme}
            onLogout={() => {
              void logout().then(() => navigate('/login'));
            }}
          />

          <ProfileStatGrid
            stats={stats}
            overview={
              analytics.data
                ? {
                    lessonProgressPct: analytics.data.overview.lessonProgressPct,
                    quizAccuracy: analytics.data.overview.quizAccuracy,
                    xpTotal: analytics.data.overview.xpTotal,
                    level: analytics.data.overview.level,
                  }
                : undefined
            }
          />

          <section className="space-y-3">
            <div>
              <Text className="font-semibold">Current course &amp; lesson</Text>
              <Text size="sm" className="text-foreground-muted">
                Pick up where you left off.
              </Text>
            </div>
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
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <ProfileBadgeShowcase badges={badgesQuery.data ?? []} />
            <ProfileAchievementShowcase achievements={achievementsQuery.data ?? []} />
          </div>

          <ProfileSkillsSection
            strongTopics={analytics.data?.strongTopics ?? []}
            weakTopics={analytics.data?.weakTopics ?? []}
          />

          <ProfileCertificatesPlaceholder earnedCount={stats.certificatesEarned} />

          <section className="space-y-3">
            <div>
              <Text className="font-semibold">Activity timeline</Text>
              <Text size="sm" className="text-foreground-muted">
                Recent learning moments across courses, badges, and XP.
              </Text>
            </div>
            <RecentActivityTimeline
              activityDaily={analytics.data?.activity.daily ?? []}
              badges={analytics.data?.recentBadges ?? []}
              achievements={dashboard.data?.recentAchievements ?? []}
              certificates={dashboard.data?.certificates ?? []}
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
            />
          </section>
        </>
      )}

      <section className="space-y-3 border-t border-border/50 pt-8">
        <div>
          <Text className="font-semibold">Account settings</Text>
          <Text size="sm" className="text-foreground-muted">
            Update your identity and security preferences.
          </Text>
        </div>
        <ProfileAccountPanel
          displayName={user.displayName}
          username={user.username ?? ''}
          bio={user.bio ?? ''}
          emailVerified={user.emailVerified}
          theme={theme}
          onProfileSaved={async ({ displayName, username, bio }) => {
            await updateProfile({
              displayName,
              username: username || null,
              bio: bio || null,
              theme: theme === 'system' ? 'system' : resolveTheme(theme),
            });
          }}
        />
      </section>
    </Container>
  );
}
