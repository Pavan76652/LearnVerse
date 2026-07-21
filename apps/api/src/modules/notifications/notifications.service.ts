import type {
  CreateNotificationBatchInput,
  CreateNotificationInput,
  NotificationItem,
  NotificationListQuery,
  NotificationListResult,
  NotificationUnreadCount,
} from '@learnverse/types';
import type { Notification, Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { NotFoundError } from '../../lib/errors.js';

function mapNotification(row: Notification): NotificationItem {
  const metadata =
    row.metadata && typeof row.metadata === 'object' && !Array.isArray(row.metadata)
      ? (row.metadata as Record<string, unknown>)
      : {};

  return {
    id: row.id,
    userId: row.userId,
    category: row.category,
    title: row.title,
    message: row.message,
    icon: row.icon,
    priority: row.priority,
    isRead: row.isRead,
    action:
      row.actionLabel && row.actionUrl
        ? { label: row.actionLabel, href: row.actionUrl }
        : null,
    metadata,
    createdAt: row.createdAt.toISOString(),
    readAt: row.readAt?.toISOString() ?? null,
    expiresAt: row.expiresAt?.toISOString() ?? null,
  };
}

function notExpiredFilter(): Prisma.NotificationWhereInput {
  return {
    OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
  };
}

/**
 * Create a single notification. Safe for any domain emitter
 * (gamification, course publish, AI tutor, system jobs).
 */
export async function createNotification(
  input: CreateNotificationInput,
): Promise<NotificationItem> {
  const row = await prisma.notification.create({
    data: {
      userId: input.userId,
      category: input.category,
      title: input.title.slice(0, 200),
      message: input.message,
      icon: input.icon ?? null,
      priority: input.priority ?? 'normal',
      actionLabel: input.actionLabel ?? null,
      actionUrl: input.actionUrl ?? null,
      metadata: (input.metadata ?? {}) as Prisma.InputJsonValue,
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
    },
  });
  return mapNotification(row);
}

/**
 * Fan-out create for many recipients — one round-trip via createMany + fetch.
 * Caps batch size to keep payloads bounded.
 */
export async function createNotificationsForUsers(
  input: CreateNotificationBatchInput,
): Promise<{ created: number }> {
  const userIds = [...new Set(input.userIds)].slice(0, 5_000);
  if (userIds.length === 0) return { created: 0 };

  const result = await prisma.notification.createMany({
    data: userIds.map((userId) => ({
      userId,
      category: input.category,
      title: input.title.slice(0, 200),
      message: input.message,
      icon: input.icon ?? null,
      priority: input.priority ?? 'normal',
      actionLabel: input.actionLabel ?? null,
      actionUrl: input.actionUrl ?? null,
      metadata: (input.metadata ?? {}) as Prisma.InputJsonValue,
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
    })),
  });

  return { created: result.count };
}

export async function listNotifications(
  userId: string,
  query: NotificationListQuery = {},
): Promise<NotificationListResult> {
  const page = query.page ?? 1;
  const limit = Math.min(query.limit ?? 20, 50);

  const where: Prisma.NotificationWhereInput = {
    userId,
    ...notExpiredFilter(),
    ...(query.category ? { category: query.category } : {}),
    ...(typeof query.isRead === 'boolean' ? { isRead: query.isRead } : {}),
    ...(query.priority ? { priority: query.priority } : {}),
  };

  const [rows, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({
      where: { userId, isRead: false, ...notExpiredFilter() },
    }),
  ]);

  return {
    items: rows.map(mapNotification),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    unreadCount,
  };
}

export async function getUnreadCount(userId: string): Promise<NotificationUnreadCount> {
  const unreadCount = await prisma.notification.count({
    where: { userId, isRead: false, ...notExpiredFilter() },
  });
  return { unreadCount };
}

export async function markNotificationRead(
  userId: string,
  notificationId: string,
): Promise<NotificationItem> {
  const existing = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
  });
  if (!existing) throw new NotFoundError('Notification', notificationId);

  if (existing.isRead) return mapNotification(existing);

  const row = await prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true, readAt: new Date() },
  });
  return mapNotification(row);
}

export async function markAllNotificationsRead(
  userId: string,
): Promise<{ updated: number }> {
  const result = await prisma.notification.updateMany({
    where: { userId, isRead: false, ...notExpiredFilter() },
    data: { isRead: true, readAt: new Date() },
  });
  return { updated: result.count };
}

export async function deleteNotification(
  userId: string,
  notificationId: string,
): Promise<void> {
  const result = await prisma.notification.deleteMany({
    where: { id: notificationId, userId },
  });
  if (result.count === 0) throw new NotFoundError('Notification', notificationId);
}
