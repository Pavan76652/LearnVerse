/**
 * Notification System — reusable service API for domain emitters.
 * Prefer NotificationGenerator / emitNotification over hand-built payloads.
 */
export {
  createNotification,
  createNotificationsForUsers,
  deleteNotification,
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from './notifications.service.js';

export {
  NotificationTemplates,
  draftToCreateInput,
  prepareNotification,
} from './notification-generator.js';

export {
  NotificationGenerator,
  emitNotification,
  emitNotificationBatch,
  type EmitNotificationBatchInput,
  type EmitNotificationInput,
} from './notification-emitter.js';
