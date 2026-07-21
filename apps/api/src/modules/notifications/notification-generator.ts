import type {
  CreateNotificationInput,
  NotificationDraft,
  NotificationEventType,
  NotificationGeneratorContext,
  PrepareNotificationInput,
} from '@learnverse/types';

/**
 * Pure Notification Generator — builds reusable drafts from domain events.
 * No database access. Callers persist via createNotification / emit helpers.
 */
export function prepareNotification(input: PrepareNotificationInput): NotificationDraft {
  const context = input.context ?? {};
  switch (input.eventType) {
    case 'lesson_completed':
      return prepareLessonCompleted(context);
    case 'quiz_passed':
      return prepareQuizPassed(context);
    case 'new_badge':
      return prepareNewBadge(context);
    case 'new_course':
      return prepareNewCourse(context);
    case 'daily_reminder':
      return prepareDailyReminder(context);
    case 'streak':
      return prepareStreak(context);
    case 'mission_completed':
      return prepareMissionCompleted(context);
    case 'admin_announcement':
      return prepareAdminAnnouncement(context);
    default: {
      const exhaustive: never = input.eventType;
      throw new Error(`Unsupported notification event: ${String(exhaustive)}`);
    }
  }
}

/** Attach a userId so the draft can be passed straight to createNotification. */
export function draftToCreateInput(
  userId: string,
  draft: NotificationDraft,
): CreateNotificationInput {
  return {
    userId,
    category: draft.category,
    title: draft.title,
    message: draft.message,
    icon: draft.icon,
    priority: draft.priority,
    actionLabel: draft.actionLabel,
    actionUrl: draft.actionUrl,
    metadata: draft.metadata,
    expiresAt: draft.expiresAt,
  };
}

function baseMetadata(
  eventType: NotificationEventType,
  context: NotificationGeneratorContext,
): Record<string, unknown> {
  return {
    eventType,
    ...(context.lessonId ? { lessonId: context.lessonId } : {}),
    ...(context.courseId ? { courseId: context.courseId } : {}),
    ...(context.courseSlug ? { courseSlug: context.courseSlug } : {}),
    ...(context.quizId ? { quizId: context.quizId } : {}),
    ...(context.badgeId ? { badgeId: context.badgeId } : {}),
    ...(context.missionId ? { missionId: context.missionId } : {}),
    ...(context.streakDays != null ? { streakDays: context.streakDays } : {}),
    ...(context.quizScore != null ? { quizScore: context.quizScore } : {}),
    ...(context.metadata ?? {}),
  };
}

function prepareLessonCompleted(context: NotificationGeneratorContext): NotificationDraft {
  const lesson = context.lessonTitle?.trim() || 'your lesson';
  const course = context.courseTitle?.trim();
  const href =
    context.href ??
    (context.lessonId ? `/learn/lessons/${context.lessonId}` : '/dashboard');

  return {
    eventType: 'lesson_completed',
    category: 'success',
    title: 'Lesson completed',
    message: course
      ? `You finished “${lesson}” in ${course}. Keep the momentum going.`
      : `You finished “${lesson}”. Great progress!`,
    icon: 'check-circle',
    priority: 'normal',
    actionLabel: context.actionLabel ?? 'Continue learning',
    actionUrl: href,
    metadata: {
      ...baseMetadata('lesson_completed', context),
      type: 'lesson_completed',
    },
    expiresAt: context.expiresAt ?? null,
  };
}

function prepareQuizPassed(context: NotificationGeneratorContext): NotificationDraft {
  const score =
    context.quizScore != null ? Math.round(context.quizScore) : null;
  const lesson = context.lessonTitle?.trim();
  const href =
    context.href ??
    (context.lessonId ? `/learn/lessons/${context.lessonId}` : '/dashboard');

  return {
    eventType: 'quiz_passed',
    category: 'success',
    title: 'Quiz passed',
    message:
      score != null
        ? lesson
          ? `You scored ${score}% on the quiz for “${lesson}”.`
          : `You scored ${score}% — quiz passed!`
        : lesson
          ? `You passed the quiz for “${lesson}”.`
          : 'You passed your quiz. Nice work!',
    icon: 'target',
    priority: 'normal',
    actionLabel: context.actionLabel ?? 'View results',
    actionUrl: href,
    metadata: {
      ...baseMetadata('quiz_passed', context),
      type: 'quiz_passed',
    },
    expiresAt: context.expiresAt ?? null,
  };
}

function prepareNewBadge(context: NotificationGeneratorContext): NotificationDraft {
  const badge = context.badgeTitle?.trim() || 'a new badge';
  const href = context.href ?? '/dashboard';

  return {
    eventType: 'new_badge',
    category: 'achievement',
    title: 'New badge unlocked',
    message: `You earned “${badge}”. Wear it with pride.`,
    icon: 'award',
    priority: 'high',
    actionLabel: context.actionLabel ?? 'View badges',
    actionUrl: href,
    metadata: {
      ...baseMetadata('new_badge', context),
      type: 'new_badge',
    },
    expiresAt: context.expiresAt ?? null,
  };
}

function prepareNewCourse(context: NotificationGeneratorContext): NotificationDraft {
  const course = context.courseTitle?.trim() || 'a new course';
  const href =
    context.href ??
    (context.courseSlug
      ? `/courses/${context.courseSlug}`
      : context.courseId
        ? `/courses/${context.courseId}`
        : '/courses');

  return {
    eventType: 'new_course',
    category: 'course',
    title: 'New course available',
    message: `“${course}” is ready for you. Start exploring when you’re ready.`,
    icon: 'book-open',
    priority: 'normal',
    actionLabel: context.actionLabel ?? 'Open course',
    actionUrl: href,
    metadata: {
      ...baseMetadata('new_course', context),
      type: 'new_course',
    },
    expiresAt: context.expiresAt ?? null,
  };
}

function prepareDailyReminder(context: NotificationGeneratorContext): NotificationDraft {
  const course = context.courseTitle?.trim();
  const href = context.href ?? '/dashboard';
  const tomorrow = new Date();
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  tomorrow.setUTCHours(23, 59, 59, 999);

  return {
    eventType: 'daily_reminder',
    category: 'system',
    title: 'Daily learning reminder',
    message: course
      ? `A short session in ${course} keeps your streak alive.`
      : 'Take a few minutes today to keep learning. Consistency compounds.',
    icon: 'clock',
    priority: 'normal',
    actionLabel: context.actionLabel ?? 'Start session',
    actionUrl: href,
    metadata: {
      ...baseMetadata('daily_reminder', context),
      type: 'reminder',
      source: 'reminder',
    },
    expiresAt: context.expiresAt ?? tomorrow.toISOString(),
  };
}

function prepareStreak(context: NotificationGeneratorContext): NotificationDraft {
  const days = context.streakDays ?? 0;
  const href = context.href ?? '/dashboard';

  return {
    eventType: 'streak',
    category: 'achievement',
    title: days > 0 ? `${days}-day streak` : 'Streak update',
    message:
      days > 0
        ? `You’re on a ${days}-day learning streak. Don’t break the chain!`
        : 'Your streak is ready to start — complete a lesson today.',
    icon: 'flame',
    priority: days >= 7 ? 'high' : 'normal',
    actionLabel: context.actionLabel ?? 'Keep it going',
    actionUrl: href,
    metadata: {
      ...baseMetadata('streak', context),
      type: 'streak',
    },
    expiresAt: context.expiresAt ?? null,
  };
}

function prepareMissionCompleted(context: NotificationGeneratorContext): NotificationDraft {
  const mission = context.missionTitle?.trim() || 'your mission';
  const href = context.href ?? '/dashboard';

  return {
    eventType: 'mission_completed',
    category: 'achievement',
    title: 'Mission completed',
    message: `You completed “${mission}”. Rewards unlocked.`,
    icon: 'trophy',
    priority: 'high',
    actionLabel: context.actionLabel ?? 'View progress',
    actionUrl: href,
    metadata: {
      ...baseMetadata('mission_completed', context),
      type: 'mission_completed',
    },
    expiresAt: context.expiresAt ?? null,
  };
}

function prepareAdminAnnouncement(context: NotificationGeneratorContext): NotificationDraft {
  const title = context.announcementTitle?.trim() || 'Announcement';
  const body =
    context.announcementBody?.trim() ||
    'There’s a new update from the Learnverse team.';
  const href = context.href ?? '/dashboard';

  return {
    eventType: 'admin_announcement',
    category: 'system',
    title,
    message: body,
    icon: 'megaphone',
    priority: 'high',
    actionLabel: context.actionLabel ?? 'Learn more',
    actionUrl: href,
    metadata: {
      ...baseMetadata('admin_announcement', context),
      type: 'admin_announcement',
      source: 'admin',
    },
    expiresAt: context.expiresAt ?? null,
  };
}

/** Named helpers for call sites that prefer explicit APIs. */
export const NotificationTemplates = {
  lessonCompleted: prepareLessonCompleted,
  quizPassed: prepareQuizPassed,
  newBadge: prepareNewBadge,
  newCourse: prepareNewCourse,
  dailyReminder: prepareDailyReminder,
  streak: prepareStreak,
  missionCompleted: prepareMissionCompleted,
  adminAnnouncement: prepareAdminAnnouncement,
} as const;
