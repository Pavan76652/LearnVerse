import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Text,
} from '@learnverse/ui';
import type { AdminUserListItem } from '@learnverse/types';
import { Ban, CheckCircle2, Sparkles } from 'lucide-react';
import {
  useStudentIntelligenceDetail,
  useStudentLearningProfile,
} from '../../student-intelligence/hooks/use-student-intelligence';
import { UserLearningAnalyticsGrid } from './UserAnalyticsCards';

function roleLabel(role: string): string {
  return role.replaceAll('_', ' ');
}

function initials(name: string, email: string): string {
  const source = name.trim() || email;
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function formatJoined(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

export interface UserProfileModalProps {
  user: AdminUserListItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleStatus: (user: AdminUserListItem) => void;
  statusPending?: boolean;
}

/**
 * Admin User Details — identity strip plus premium learning analytics cards.
 */
export function UserProfileModal({
  user,
  open,
  onOpenChange,
  onToggleStatus,
  statusPending,
}: UserProfileModalProps) {
  const userId = open && user && user.role === 'student' ? user.id : null;
  const isStudent = user?.role === 'student';
  const detailQuery = useStudentIntelligenceDetail(userId, '30d');
  const profileQuery = useStudentLearningProfile(userId, '30d');

  if (!user) return null;

  const metrics = detailQuery.data?.metrics;
  const profile = profileQuery.data;
  const detailFailed = detailQuery.isError && !detailQuery.data;

  const currentCourse = user.currentCourseTitle;
  const currentLesson =
    metrics?.currentLessonTitle ?? user.currentLessonTitle ?? null;
  const lastLoginAt = detailQuery.data?.student.lastLoginAt ?? user.lastLoginAt;

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-h-[90vh] max-w-4xl overflow-y-auto border-border/60 bg-gradient-to-b from-surface via-surface to-background-subtle/40 p-0 sm:rounded-3xl">
        <div className="relative overflow-hidden border-b border-border/60 px-6 pb-5 pt-6">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-teal-500/10 blur-3xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-sky-500/10 blur-3xl"
            aria-hidden
          />

          <ModalHeader className="relative space-y-0 p-0">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar
                  size="lg"
                  className="ring-2 ring-teal-500/20 ring-offset-2 ring-offset-surface"
                >
                  {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt="" /> : null}
                  <AvatarFallback>{initials(user.displayName, user.email)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <ModalTitle className="truncate text-xl sm:text-2xl">{user.displayName}</ModalTitle>
                  <ModalDescription className="truncate">{user.email}</ModalDescription>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="capitalize">
                      {roleLabel(user.role)}
                    </Badge>
                    <Badge variant={user.isActive ? 'success' : 'error'}>
                      {user.isActive ? 'Active' : 'Disabled'}
                    </Badge>
                    <Badge variant="secondary">{user.xp.toLocaleString()} XP</Badge>
                    {user.username ? (
                      <Text size="caption" className="text-foreground-muted">
                        @{user.username}
                      </Text>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border/60 bg-surface/70 px-3 py-2 text-left sm:text-right">
                <Text
                  size="caption"
                  className="font-semibold uppercase tracking-wide text-foreground-muted"
                >
                  Joined
                </Text>
                <Text size="sm" className="font-medium text-foreground">
                  {formatJoined(user.createdAt)}
                </Text>
              </div>
            </div>
          </ModalHeader>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles className="h-4 w-4 text-teal-600 dark:text-teal-300" aria-hidden />
            <Text size="sm" className="font-semibold text-foreground">
              Learning analytics
            </Text>
            <Text size="caption" className="text-foreground-muted">
              Last 30 days
            </Text>
          </div>

          {isStudent ? (
            <UserLearningAnalyticsGrid
              loading={detailQuery.isLoading}
              error={detailFailed}
              onRetry={() => void detailQuery.refetch()}
              learningTimeMinutes={metrics?.totalStudyMinutes ?? 0}
              dailyStudyMinutes={metrics?.dailyStudyMinutes ?? 0}
              weeklyStudyMinutes={metrics?.weeklyStudyMinutes ?? 0}
              currentCourse={currentCourse}
              currentLesson={currentLesson}
              completedLessons={metrics?.completedLessons ?? 0}
              quizAccuracy={metrics?.quizAccuracy ?? 0}
              quizAttempts={metrics?.quizAttempts ?? 0}
              streakCurrent={metrics?.streakCurrent ?? 0}
              streakLongest={metrics?.streakLongest ?? 0}
              lastLoginAt={lastLoginAt}
              lastActiveAt={metrics?.lastActiveAt ?? null}
              weakTopics={profile?.weakTopics ?? []}
              strongTopics={profile?.strongTopics ?? []}
              profileLoading={profileQuery.isLoading}
            />
          ) : (
            <Text
              size="sm"
              className="rounded-2xl border border-dashed border-border/70 p-4 text-center text-foreground-muted"
            >
              Learning analytics are available for student accounts. Current course:{' '}
              {currentCourse ?? '—'} · Lesson: {user.currentLessonTitle ?? '—'} · Last login:{' '}
              {lastLoginAt
                ? new Intl.DateTimeFormat(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  }).format(new Date(lastLoginAt))
                : '—'}
            </Text>
          )}

          {user.bio ? (
            <div className="rounded-2xl border border-border/60 bg-surface/70 p-4">
              <Text
                size="caption"
                className="font-semibold uppercase tracking-wide text-foreground-muted"
              >
                Bio
              </Text>
              <Text size="sm" className="mt-1 text-foreground-secondary">
                {user.bio}
              </Text>
            </div>
          ) : null}
        </div>

        <ModalFooter className="sticky bottom-0 border-t border-border/60 bg-surface/90 px-6 py-4 backdrop-blur-md">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button
            variant={user.isActive ? 'danger' : 'secondary'}
            disabled={statusPending}
            onClick={() => onToggleStatus(user)}
          >
            {user.isActive ? (
              <>
                <Ban className="h-4 w-4" />
                <span className="ml-2">Disable account</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span className="ml-2">Enable account</span>
              </>
            )}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
