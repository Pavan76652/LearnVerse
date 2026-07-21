/**
 * Notification System — shared contracts.
 * Persistent inbox model (not ephemeral toasts).
 */

export type NotificationCategory =
  | 'success'
  | 'warning'
  | 'error'
  | 'achievement'
  | 'course'
  | 'ai_tutor'
  | 'system';

export type NotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

/** Action button attached to a notification. */
export interface NotificationAction {
  label: string;
  href: string;
}

/**
 * Canonical notification item for API + UI.
 * Timestamps are ISO-8601 strings.
 */
export interface NotificationItem {
  id: string;
  userId: string;
  category: NotificationCategory;
  title: string;
  message: string;
  /** Lucide icon key or custom asset id; null = use category default. */
  icon: string | null;
  priority: NotificationPriority;
  isRead: boolean;
  action: NotificationAction | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  readAt: string | null;
  expiresAt: string | null;
}

export interface NotificationListQuery {
  page?: number;
  limit?: number;
  category?: NotificationCategory;
  isRead?: boolean;
  priority?: NotificationPriority;
}

export interface NotificationListResult {
  items: NotificationItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  unreadCount: number;
}

export interface NotificationUnreadCount {
  unreadCount: number;
}

/** Input for creating a notification (service / internal emitters). */
export interface CreateNotificationInput {
  userId: string;
  category: NotificationCategory;
  title: string;
  message: string;
  icon?: string | null;
  priority?: NotificationPriority;
  actionLabel?: string | null;
  actionUrl?: string | null;
  metadata?: Record<string, unknown>;
  expiresAt?: string | null;
}

/** Batch create for scalable fan-out (e.g. course publish to many learners). */
export interface CreateNotificationBatchInput {
  userIds: string[];
  category: NotificationCategory;
  title: string;
  message: string;
  icon?: string | null;
  priority?: NotificationPriority;
  actionLabel?: string | null;
  actionUrl?: string | null;
  metadata?: Record<string, unknown>;
  expiresAt?: string | null;
}

export const NOTIFICATION_CATEGORIES: NotificationCategory[] = [
  'success',
  'warning',
  'error',
  'achievement',
  'course',
  'ai_tutor',
  'system',
];

export const NOTIFICATION_PRIORITIES: NotificationPriority[] = [
  'low',
  'normal',
  'high',
  'urgent',
];

/** Domain events the Notification Generator can prepare. */
export type NotificationEventType =
  | 'lesson_completed'
  | 'quiz_passed'
  | 'new_badge'
  | 'new_course'
  | 'daily_reminder'
  | 'streak'
  | 'mission_completed'
  | 'admin_announcement';

export const NOTIFICATION_EVENT_TYPES: NotificationEventType[] = [
  'lesson_completed',
  'quiz_passed',
  'new_badge',
  'new_course',
  'daily_reminder',
  'streak',
  'mission_completed',
  'admin_announcement',
];

/** Payload fields accepted by the generator (event-specific extras live in `context`). */
export interface NotificationGeneratorContext {
  lessonId?: string;
  lessonTitle?: string;
  courseId?: string;
  courseTitle?: string;
  courseSlug?: string;
  quizId?: string;
  quizScore?: number;
  badgeId?: string;
  badgeTitle?: string;
  streakDays?: number;
  missionId?: string;
  missionTitle?: string;
  announcementBody?: string;
  announcementTitle?: string;
  href?: string;
  actionLabel?: string;
  expiresAt?: string | null;
  /** Extra metadata merged into the notification. */
  metadata?: Record<string, unknown>;
}

/** Draft ready to persist — includes everything except `userId`. */
export interface NotificationDraft {
  eventType: NotificationEventType;
  category: NotificationCategory;
  title: string;
  message: string;
  icon: string;
  priority: NotificationPriority;
  actionLabel: string | null;
  actionUrl: string | null;
  metadata: Record<string, unknown>;
  expiresAt: string | null;
}

export interface PrepareNotificationInput {
  eventType: NotificationEventType;
  context?: NotificationGeneratorContext;
}
