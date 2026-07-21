import type { Request, Response } from 'express';
import type { NotificationCategory, NotificationPriority } from '@learnverse/types';
import { successResponse } from '../../lib/response.js';
import * as notifications from './notifications.service.js';

export async function listHandler(req: Request, res: Response): Promise<void> {
  const query = req.query as {
    page?: number;
    limit?: number;
    category?: NotificationCategory;
    isRead?: boolean;
    priority?: NotificationPriority;
  };
  const data = await notifications.listNotifications(req.user!.sub, {
    page: query.page ?? 1,
    limit: query.limit ?? 20,
    category: query.category,
    isRead: query.isRead,
    priority: query.priority,
  });
  res.json(successResponse(data, req.requestId));
}

export async function unreadCountHandler(req: Request, res: Response): Promise<void> {
  const data = await notifications.getUnreadCount(req.user!.sub);
  res.json(successResponse(data, req.requestId));
}

export async function markReadHandler(req: Request, res: Response): Promise<void> {
  const data = await notifications.markNotificationRead(req.user!.sub, req.params.id!);
  res.json(successResponse(data, req.requestId));
}

export async function markAllReadHandler(req: Request, res: Response): Promise<void> {
  const data = await notifications.markAllNotificationsRead(req.user!.sub);
  res.json(successResponse(data, req.requestId));
}

export async function deleteHandler(req: Request, res: Response): Promise<void> {
  await notifications.deleteNotification(req.user!.sub, req.params.id!);
  res.json(successResponse({ id: req.params.id }, req.requestId));
}

/**
 * Admin create via HTTP — domain services should prefer `createNotification` for emits.
 */
export async function createHandler(req: Request, res: Response): Promise<void> {
  const body = req.body as {
    userId?: string;
    category: NotificationCategory;
    title: string;
    message: string;
    icon?: string | null;
    priority?: NotificationPriority;
    actionLabel?: string | null;
    actionUrl?: string | null;
    metadata?: Record<string, unknown>;
    expiresAt?: string | null;
  };

  const data = await notifications.createNotification({
    userId: body.userId ?? req.user!.sub,
    category: body.category,
    title: body.title,
    message: body.message,
    icon: body.icon,
    priority: body.priority,
    actionLabel: body.actionLabel,
    actionUrl: body.actionUrl,
    metadata: body.metadata,
    expiresAt: body.expiresAt,
  });
  res.status(201).json(successResponse(data, req.requestId));
}
