import type { NotificationCategory, NotificationPriority } from '@learnverse/types';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  Info,
  XCircle,
} from 'lucide-react';

/** Default icon per category — override via notification.icon when set. */
export const CATEGORY_ICONS: Record<NotificationCategory, LucideIcon> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
  achievement: Award,
  course: BookOpen,
  ai_tutor: Bot,
  system: Info,
};

/** Category accent tiles — light + dark for design-system consistency. */
export const CATEGORY_ACCENT: Record<NotificationCategory, string> = {
  success:
    'text-success bg-success/10 dark:text-success dark:bg-success/15',
  warning:
    'text-warning bg-warning/10 dark:text-warning dark:bg-warning/15',
  error: 'text-error bg-error/10 dark:text-error dark:bg-error/15',
  achievement:
    'text-amber-700 bg-amber-500/15 dark:text-amber-300 dark:bg-amber-400/15',
  course: 'text-sky-700 bg-sky-500/12 dark:text-sky-300 dark:bg-sky-400/15',
  ai_tutor: 'text-teal-700 bg-teal-500/12 dark:text-teal-300 dark:bg-teal-400/15',
  system: 'text-foreground-secondary bg-background-subtle dark:text-foreground-muted',
};

export const PRIORITY_LABEL: Record<NotificationPriority, string> = {
  low: 'Low',
  normal: 'Normal',
  high: 'High',
  urgent: 'Urgent',
};

export function formatNotificationTime(iso: string): string {
  const then = new Date(iso).getTime();
  const diffMs = Date.now() - then;
  if (diffMs < 0) return 'Just now';
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(iso));
}
