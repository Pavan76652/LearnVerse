/**
 * Admin Announcement module — inbox fan-out only (no email).
 */

export type AnnouncementStatus = 'draft' | 'scheduled' | 'sent';

export type AnnouncementTarget = 'all_students' | 'course' | 'user';

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  status: AnnouncementStatus;
  targetType: AnnouncementTarget;
  courseId: string | null;
  courseTitle: string | null;
  userId: string | null;
  userDisplayName: string | null;
  userEmail: string | null;
  href: string | null;
  actionLabel: string | null;
  scheduleAt: string | null;
  sentAt: string | null;
  recipientCount: number;
  createdById: string;
  createdByName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AnnouncementListQuery {
  page?: number;
  limit?: number;
  status?: AnnouncementStatus;
  search?: string;
}

export interface AnnouncementListResult {
  items: AnnouncementItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateAnnouncementInput {
  title: string;
  body: string;
  targetType: AnnouncementTarget;
  courseId?: string | null;
  userId?: string | null;
  href?: string | null;
  actionLabel?: string | null;
  /** When set, status becomes scheduled (unless sendImmediately). */
  scheduleAt?: string | null;
  /** Persist then fan-out inbox notifications immediately. */
  sendImmediately?: boolean;
}

export interface UpdateAnnouncementInput {
  title?: string;
  body?: string;
  targetType?: AnnouncementTarget;
  courseId?: string | null;
  userId?: string | null;
  href?: string | null;
  actionLabel?: string | null;
  scheduleAt?: string | null;
  /** Clear schedule and return to draft when true. */
  clearSchedule?: boolean;
}

export interface ScheduleAnnouncementInput {
  scheduleAt: string;
}

/** Preview of the inbox notification that would be delivered. */
export interface AnnouncementPreview {
  announcementId: string;
  title: string;
  message: string;
  category: 'system';
  icon: string;
  priority: 'high';
  actionLabel: string | null;
  actionUrl: string | null;
  recipientCount: number;
  targetType: AnnouncementTarget;
  targetLabel: string;
}

export interface SendAnnouncementResult {
  announcement: AnnouncementItem;
  recipientCount: number;
  notificationsCreated: number;
}
