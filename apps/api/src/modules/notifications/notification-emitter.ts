import type {
  NotificationEventType,
  NotificationGeneratorContext,
  NotificationItem,
} from '@learnverse/types';
import { draftToCreateInput, prepareNotification } from './notification-generator.js';
import {
  createNotification,
  createNotificationsForUsers,
} from './notifications.service.js';

export interface EmitNotificationInput {
  userId: string;
  eventType: NotificationEventType;
  context?: NotificationGeneratorContext;
}

export interface EmitNotificationBatchInput {
  userIds: string[];
  eventType: NotificationEventType;
  context?: NotificationGeneratorContext;
}

/**
 * Prepare + persist a single notification for a user.
 * Domain modules should call this instead of hand-building payloads.
 */
export async function emitNotification(
  input: EmitNotificationInput,
): Promise<NotificationItem> {
  const draft = prepareNotification({
    eventType: input.eventType,
    context: input.context,
  });
  return createNotification(draftToCreateInput(input.userId, draft));
}

/**
 * Fan-out the same generated notification to many users
 * (e.g. new course publish, admin announcement).
 */
export async function emitNotificationBatch(
  input: EmitNotificationBatchInput,
): Promise<{ created: number }> {
  const draft = prepareNotification({
    eventType: input.eventType,
    context: input.context,
  });
  return createNotificationsForUsers({
    userIds: input.userIds,
    category: draft.category,
    title: draft.title,
    message: draft.message,
    icon: draft.icon,
    priority: draft.priority,
    actionLabel: draft.actionLabel,
    actionUrl: draft.actionUrl,
    metadata: draft.metadata,
    expiresAt: draft.expiresAt,
  });
}

/** Convenience emitters — one function per supported event. */
export const NotificationGenerator = {
  prepare: prepareNotification,
  emit: emitNotification,
  emitBatch: emitNotificationBatch,

  lessonCompleted(userId: string, context?: NotificationGeneratorContext) {
    return emitNotification({ userId, eventType: 'lesson_completed', context });
  },
  quizPassed(userId: string, context?: NotificationGeneratorContext) {
    return emitNotification({ userId, eventType: 'quiz_passed', context });
  },
  newBadge(userId: string, context?: NotificationGeneratorContext) {
    return emitNotification({ userId, eventType: 'new_badge', context });
  },
  newCourse(userIds: string[], context?: NotificationGeneratorContext) {
    return emitNotificationBatch({ userIds, eventType: 'new_course', context });
  },
  dailyReminder(userId: string, context?: NotificationGeneratorContext) {
    return emitNotification({ userId, eventType: 'daily_reminder', context });
  },
  streak(userId: string, context?: NotificationGeneratorContext) {
    return emitNotification({ userId, eventType: 'streak', context });
  },
  missionCompleted(userId: string, context?: NotificationGeneratorContext) {
    return emitNotification({ userId, eventType: 'mission_completed', context });
  },
  adminAnnouncement(userIds: string[], context?: NotificationGeneratorContext) {
    return emitNotificationBatch({
      userIds,
      eventType: 'admin_announcement',
      context,
    });
  },
} as const;
