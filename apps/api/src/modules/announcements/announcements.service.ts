import type {
  AnnouncementItem,
  AnnouncementListQuery,
  AnnouncementListResult,
  AnnouncementPreview,
  CreateAnnouncementInput,
  ScheduleAnnouncementInput,
  SendAnnouncementResult,
  UpdateAnnouncementInput,
} from '@learnverse/types';
import type { Announcement, AnnouncementStatus, AnnouncementTarget, Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { NotFoundError, ValidationError } from '../../lib/errors.js';
import { NotificationGenerator } from '../notifications/notification-emitter.js';
import { prepareNotification } from '../notifications/notification-generator.js';

type AnnouncementRow = Announcement & {
  course: { id: string; title: string } | null;
  targetUser: { id: string; displayName: string; email: string } | null;
  createdBy: { id: string; displayName: string } | null;
};

const includeRelations = {
  course: { select: { id: true, title: true } },
  targetUser: { select: { id: true, displayName: true, email: true } },
  createdBy: { select: { id: true, displayName: true } },
} as const;

function mapAnnouncement(row: AnnouncementRow): AnnouncementItem {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    status: row.status,
    targetType: row.targetType,
    courseId: row.courseId,
    courseTitle: row.course?.title ?? null,
    userId: row.userId,
    userDisplayName: row.targetUser?.displayName ?? null,
    userEmail: row.targetUser?.email ?? null,
    href: row.href,
    actionLabel: row.actionLabel,
    scheduleAt: row.scheduleAt?.toISOString() ?? null,
    sentAt: row.sentAt?.toISOString() ?? null,
    recipientCount: row.recipientCount,
    createdById: row.createdById,
    createdByName: row.createdBy?.displayName ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function assertTargetFields(
  targetType: AnnouncementTarget,
  courseId?: string | null,
  userId?: string | null,
): void {
  if (targetType === 'course' && !courseId) {
    throw new ValidationError('Course is required when targeting a course', {
      courseId: ['Required for course targeting'],
    });
  }
  if (targetType === 'user' && !userId) {
    throw new ValidationError('User is required when targeting a specific user', {
      userId: ['Required for user targeting'],
    });
  }
}

async function resolveRecipientIds(announcement: Announcement): Promise<string[]> {
  if (announcement.targetType === 'all_students') {
    const students = await prisma.user.findMany({
      where: { role: 'student', deletedAt: null, isActive: true },
      select: { id: true },
    });
    return students.map((s) => s.id);
  }

  if (announcement.targetType === 'course') {
    if (!announcement.courseId) return [];
    const enrollments = await prisma.courseEnrollment.findMany({
      where: {
        courseId: announcement.courseId,
        user: { role: 'student', deletedAt: null, isActive: true },
      },
      select: { userId: true },
      distinct: ['userId'],
    });
    return enrollments.map((e) => e.userId);
  }

  return announcement.userId ? [announcement.userId] : [];
}

function targetLabel(row: AnnouncementRow): string {
  if (row.targetType === 'all_students') return 'All students';
  if (row.targetType === 'course') return row.course?.title ? `Course: ${row.course.title}` : 'Specific course';
  if (row.targetUser) return `${row.targetUser.displayName} (${row.targetUser.email})`;
  return 'Specific user';
}

export async function listAnnouncements(
  query: AnnouncementListQuery = {},
): Promise<AnnouncementListResult> {
  const page = query.page ?? 1;
  const limit = Math.min(query.limit ?? 20, 50);

  const where: Prisma.AnnouncementWhereInput = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.search
      ? {
          OR: [
            { title: { contains: query.search, mode: 'insensitive' } },
            { body: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.announcement.findMany({
      where,
      include: includeRelations,
      orderBy: [{ createdAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.announcement.count({ where }),
  ]);

  return {
    items: rows.map((row) => mapAnnouncement(row as AnnouncementRow)),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getAnnouncement(id: string): Promise<AnnouncementItem> {
  const row = await prisma.announcement.findUnique({
    where: { id },
    include: includeRelations,
  });
  if (!row) throw new NotFoundError('Announcement', id);
  return mapAnnouncement(row as AnnouncementRow);
}

export async function createAnnouncement(
  createdById: string,
  input: CreateAnnouncementInput,
): Promise<AnnouncementItem | SendAnnouncementResult> {
  assertTargetFields(input.targetType, input.courseId, input.userId);

  const scheduleAt = input.scheduleAt ? new Date(input.scheduleAt) : null;
  let status: AnnouncementStatus = 'draft';
  if (input.sendImmediately) {
    status = 'draft';
  } else if (scheduleAt) {
    status = 'scheduled';
  }

  const row = await prisma.announcement.create({
    data: {
      title: input.title.slice(0, 200),
      body: input.body,
      status,
      targetType: input.targetType,
      courseId: input.targetType === 'course' ? input.courseId! : null,
      userId: input.targetType === 'user' ? input.userId! : null,
      href: input.href ?? null,
      actionLabel: input.actionLabel ?? null,
      scheduleAt: input.sendImmediately ? null : scheduleAt,
      createdById,
    },
    include: includeRelations,
  });

  if (input.sendImmediately) {
    return sendAnnouncement(row.id);
  }

  return mapAnnouncement(row as AnnouncementRow);
}

export async function updateAnnouncement(
  id: string,
  input: UpdateAnnouncementInput,
): Promise<AnnouncementItem> {
  const existing = await prisma.announcement.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Announcement', id);
  if (existing.status === 'sent') {
    throw new ValidationError('Sent announcements cannot be edited', {
      status: ['Already sent'],
    });
  }

  const targetType = input.targetType ?? existing.targetType;
  const courseId =
    input.courseId !== undefined
      ? input.courseId
      : existing.courseId;
  const userId = input.userId !== undefined ? input.userId : existing.userId;
  assertTargetFields(targetType, courseId, userId);

  let scheduleAt = existing.scheduleAt;
  let status: AnnouncementStatus = existing.status;

  if (input.clearSchedule) {
    scheduleAt = null;
    status = 'draft';
  } else if (input.scheduleAt !== undefined) {
    scheduleAt = input.scheduleAt ? new Date(input.scheduleAt) : null;
    status = scheduleAt ? 'scheduled' : 'draft';
  }

  const row = await prisma.announcement.update({
    where: { id },
    data: {
      ...(input.title != null ? { title: input.title.slice(0, 200) } : {}),
      ...(input.body != null ? { body: input.body } : {}),
      targetType,
      courseId: targetType === 'course' ? courseId : null,
      userId: targetType === 'user' ? userId : null,
      ...(input.href !== undefined ? { href: input.href } : {}),
      ...(input.actionLabel !== undefined ? { actionLabel: input.actionLabel } : {}),
      scheduleAt,
      status,
    },
    include: includeRelations,
  });

  return mapAnnouncement(row as AnnouncementRow);
}

export async function scheduleAnnouncement(
  id: string,
  input: ScheduleAnnouncementInput,
): Promise<AnnouncementItem> {
  const existing = await prisma.announcement.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Announcement', id);
  if (existing.status === 'sent') {
    throw new ValidationError('Sent announcements cannot be rescheduled', {
      status: ['Already sent'],
    });
  }

  const scheduleAt = new Date(input.scheduleAt);
  if (Number.isNaN(scheduleAt.getTime())) {
    throw new ValidationError('Invalid schedule time', {
      scheduleAt: ['Must be a valid datetime'],
    });
  }

  const row = await prisma.announcement.update({
    where: { id },
    data: { scheduleAt, status: 'scheduled' },
    include: includeRelations,
  });

  return mapAnnouncement(row as AnnouncementRow);
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const existing = await prisma.announcement.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Announcement', id);
  if (existing.status === 'sent') {
    throw new ValidationError('Sent announcements cannot be deleted', {
      status: ['Already sent'],
    });
  }
  await prisma.announcement.delete({ where: { id } });
}

export async function previewAnnouncement(id: string): Promise<AnnouncementPreview> {
  const row = await prisma.announcement.findUnique({
    where: { id },
    include: includeRelations,
  });
  if (!row) throw new NotFoundError('Announcement', id);

  const recipients = await resolveRecipientIds(row);
  const draft = prepareNotification({
    eventType: 'admin_announcement',
    context: {
      announcementTitle: row.title,
      announcementBody: row.body,
      href: row.href ?? '/dashboard',
      actionLabel: row.actionLabel ?? 'Learn more',
    },
  });

  return {
    announcementId: row.id,
    title: draft.title,
    message: draft.message,
    category: 'system',
    icon: draft.icon,
    priority: 'high',
    actionLabel: draft.actionLabel,
    actionUrl: draft.actionUrl,
    recipientCount: recipients.length,
    targetType: row.targetType,
    targetLabel: targetLabel(row as AnnouncementRow),
  };
}

export async function sendAnnouncement(id: string): Promise<SendAnnouncementResult> {
  const existing = await prisma.announcement.findUnique({
    where: { id },
    include: includeRelations,
  });
  if (!existing) throw new NotFoundError('Announcement', id);
  if (existing.status === 'sent') {
    throw new ValidationError('Announcement was already sent', {
      status: ['Already sent'],
    });
  }

  const recipientIds = await resolveRecipientIds(existing);
  const { created } = await NotificationGenerator.adminAnnouncement(recipientIds, {
    announcementTitle: existing.title,
    announcementBody: existing.body,
    href: existing.href ?? '/dashboard',
    actionLabel: existing.actionLabel ?? 'Learn more',
    metadata: {
      announcementId: existing.id,
      targetType: existing.targetType,
      ...(existing.courseId ? { courseId: existing.courseId } : {}),
    },
  });

  const row = await prisma.announcement.update({
    where: { id },
    data: {
      status: 'sent',
      sentAt: new Date(),
      scheduleAt: null,
      recipientCount: created,
    },
    include: includeRelations,
  });

  return {
    announcement: mapAnnouncement(row as AnnouncementRow),
    recipientCount: recipientIds.length,
    notificationsCreated: created,
  };
}

/** Dispatch scheduled announcements whose scheduleAt is due (callable by jobs). */
export async function dispatchDueAnnouncements(): Promise<{ sent: number }> {
  const due = await prisma.announcement.findMany({
    where: {
      status: 'scheduled',
      scheduleAt: { lte: new Date() },
    },
    select: { id: true },
    take: 50,
  });

  let sent = 0;
  for (const item of due) {
    try {
      await sendAnnouncement(item.id);
      sent += 1;
    } catch {
      // Continue remaining due items; individual failures are logged by caller if needed.
    }
  }
  return { sent };
}
