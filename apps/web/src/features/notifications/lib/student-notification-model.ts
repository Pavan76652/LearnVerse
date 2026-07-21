import type { NotificationCategory, NotificationItem, RevisionReminderItem } from '@learnverse/types';
import type { LucideIcon } from 'lucide-react';
import { Award, Bell, BookOpen, Bot, Clock } from 'lucide-react';

/** Student-facing filter chips (UI taxonomy). */
export type StudentNotificationFilter =
  | 'all'
  | 'achievements'
  | 'courses'
  | 'ai_tutor'
  | 'reminders'
  | 'system';

export type StudentNotificationGroup = 'Today' | 'Yesterday' | 'This week' | 'Earlier';

export interface StudentNotificationView {
  id: string;
  source: 'inbox' | 'reminder';
  filterKey: Exclude<StudentNotificationFilter, 'all'>;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  action: { label: string; href: string } | null;
  /** Present when sourced from the notifications inbox API. */
  inboxId?: string;
  /** Present when sourced from revision reminders. */
  reminderId?: string;
}

export const STUDENT_FILTERS: Array<{
  id: StudentNotificationFilter;
  label: string;
  icon: LucideIcon;
}> = [
  { id: 'all', label: 'All', icon: Bell },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'ai_tutor', label: 'AI Tutor', icon: Bot },
  { id: 'reminders', label: 'Reminders', icon: Clock },
  { id: 'system', label: 'System', icon: Bell },
];

function mapInboxCategory(category: NotificationCategory): Exclude<StudentNotificationFilter, 'all'> {
  if (category === 'achievement') return 'achievements';
  if (category === 'course') return 'courses';
  if (category === 'ai_tutor') return 'ai_tutor';
  if (category === 'system') return 'system';
  // success / warning / error — treat as system unless marked as reminder
  return 'system';
}

function isReminderMetadata(item: NotificationItem): boolean {
  const meta = item.metadata ?? {};
  const type = typeof meta.type === 'string' ? meta.type.toLowerCase() : '';
  const source = typeof meta.source === 'string' ? meta.source.toLowerCase() : '';
  return type === 'reminder' || source === 'reminder' || source === 'revision_reminder';
}

export function inboxToStudentView(item: NotificationItem): StudentNotificationView {
  const reminder = isReminderMetadata(item);
  return {
    id: `inbox:${item.id}`,
    source: 'inbox',
    filterKey: reminder ? 'reminders' : mapInboxCategory(item.category),
    title: item.title,
    message: item.message,
    createdAt: item.createdAt,
    isRead: item.isRead,
    action: item.action,
    inboxId: item.id,
  };
}

export function reminderToStudentView(item: RevisionReminderItem): StudentNotificationView {
  return {
    id: `reminder:${item.id}`,
    source: 'reminder',
    filterKey: 'reminders',
    title: item.title,
    message: item.message ?? `Scheduled ${item.period} revision reminder`,
    createdAt: item.remindAt,
    isRead: false,
    action: { label: 'Open revision', href: '/learn/revision' },
    reminderId: item.id,
  };
}

export function filterStudentNotifications(
  items: StudentNotificationView[],
  filter: StudentNotificationFilter,
  search: string,
): StudentNotificationView[] {
  const q = search.trim().toLowerCase();
  return items.filter((item) => {
    if (filter !== 'all' && item.filterKey !== filter) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.message.toLowerCase().includes(q) ||
      item.filterKey.replaceAll('_', ' ').includes(q)
    );
  });
}

function startOfLocalDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function groupLabelForDate(iso: string, now = new Date()): StudentNotificationGroup {
  const then = new Date(iso);
  const today = startOfLocalDay(now);
  const day = startOfLocalDay(then);
  const diffDays = Math.round((today - day) / 86_400_000);
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return 'This week';
  return 'Earlier';
}

export function groupStudentNotifications(
  items: StudentNotificationView[],
): Array<{ label: StudentNotificationGroup; items: StudentNotificationView[] }> {
  const order: StudentNotificationGroup[] = ['Today', 'Yesterday', 'This week', 'Earlier'];
  const buckets = new Map<StudentNotificationGroup, StudentNotificationView[]>();
  for (const label of order) buckets.set(label, []);

  const sorted = [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  for (const item of sorted) {
    const label = groupLabelForDate(item.createdAt);
    buckets.get(label)!.push(item);
  }

  return order
    .map((label) => ({ label, items: buckets.get(label) ?? [] }))
    .filter((group) => group.items.length > 0);
}

export const STUDENT_CATEGORY_ACCENT: Record<
  Exclude<StudentNotificationFilter, 'all'>,
  string
> = {
  achievements:
    'text-amber-700 bg-amber-500/15 dark:text-amber-300 dark:bg-amber-400/15',
  courses: 'text-sky-700 bg-sky-500/12 dark:text-sky-300 dark:bg-sky-400/15',
  ai_tutor: 'text-teal-700 bg-teal-500/12 dark:text-teal-300 dark:bg-teal-400/15',
  reminders:
    'text-violet-700 bg-violet-500/12 dark:text-violet-300 dark:bg-violet-400/15',
  system: 'text-foreground-secondary bg-background-subtle dark:text-foreground-muted',
};

export const STUDENT_CATEGORY_ICON: Record<
  Exclude<StudentNotificationFilter, 'all'>,
  LucideIcon
> = {
  achievements: Award,
  courses: BookOpen,
  ai_tutor: Bot,
  reminders: Clock,
  system: Bell,
};
