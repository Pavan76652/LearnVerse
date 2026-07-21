import { Badge, Button, Text, cn } from '@learnverse/ui';
import type { AnnouncementItem } from '@learnverse/types';
import { useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  CalendarClock,
  Megaphone,
  Pencil,
  Send,
  Trash2,
  User,
  Users,
} from 'lucide-react';

function formatWhen(iso: string | null): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

const STATUS_VARIANT: Record<AnnouncementItem['status'], 'outline' | 'warning' | 'success'> = {
  draft: 'outline',
  scheduled: 'warning',
  sent: 'success',
};

export interface AnnouncementCardProps {
  announcement: AnnouncementItem;
  onEdit: (item: AnnouncementItem) => void;
  onPreview: (item: AnnouncementItem) => void;
  onSend: (item: AnnouncementItem) => void;
  onSchedule: (item: AnnouncementItem) => void;
  onDelete: (item: AnnouncementItem) => void;
  busy?: boolean;
}

/** Modern admin announcement card. */
export function AnnouncementCard({
  announcement,
  onEdit,
  onPreview,
  onSend,
  onSchedule,
  onDelete,
  busy,
}: AnnouncementCardProps) {
  const reduceMotion = useReducedMotion();
  const sent = announcement.status === 'sent';
  const targetIcon =
    announcement.targetType === 'all_students' ? (
      <Users className="h-3.5 w-3.5" aria-hidden />
    ) : announcement.targetType === 'course' ? (
      <BookOpen className="h-3.5 w-3.5" aria-hidden />
    ) : (
      <User className="h-3.5 w-3.5" aria-hidden />
    );

  const targetLabel =
    announcement.targetType === 'all_students'
      ? 'All students'
      : announcement.targetType === 'course'
        ? announcement.courseTitle ?? 'Course'
        : announcement.userDisplayName ?? announcement.userEmail ?? 'User';

  return (
    <article
      className={cn(
        'group relative overflow-hidden rounded-lv-xl border border-border/70 bg-surface p-5 shadow-lv-sm',
        'transition-[transform,box-shadow,border-color] duration-fast',
        !reduceMotion && 'hover:-translate-y-0.5 hover:shadow-lv',
        'hover:border-border-strong',
      )}
    >
      <div
        className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-primary/10 blur-2xl dark:bg-primary/15"
        aria-hidden
      />

      <div className="relative flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lv bg-primary/10 text-primary">
          <Megaphone className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Text
              className="truncate text-body-sm font-semibold leading-snug text-foreground"
            >
              {announcement.title}
            </Text>
            <Badge variant={STATUS_VARIANT[announcement.status]} className="capitalize">
              {announcement.status}
            </Badge>
          </div>
          <Text size="sm" className="mt-1.5 line-clamp-2 leading-relaxed text-foreground-secondary">
            {announcement.body}
          </Text>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-caption text-foreground-muted">
            <span className="inline-flex items-center gap-1.5">
              {targetIcon}
              {targetLabel}
            </span>
            {announcement.scheduleAt ? (
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="h-3.5 w-3.5" aria-hidden />
                {formatWhen(announcement.scheduleAt)}
              </span>
            ) : null}
            {sent ? (
              <span>
                Sent {formatWhen(announcement.sentAt)} · {announcement.recipientCount} recipients
              </span>
            ) : (
              <span>Updated {formatWhen(announcement.updatedAt)}</span>
            )}
          </div>
        </div>
      </div>

      <div className="relative mt-4 flex flex-wrap gap-2 border-t border-border/50 pt-3">
        <Button size="sm" variant="outline" onClick={() => onPreview(announcement)} disabled={busy}>
          Preview
        </Button>
        {!sent ? (
          <>
            <Button size="sm" variant="ghost" onClick={() => onEdit(announcement)} disabled={busy}>
              <Pencil className="mr-1.5 h-3.5 w-3.5" aria-hidden />
              Edit
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onSchedule(announcement)} disabled={busy}>
              <CalendarClock className="mr-1.5 h-3.5 w-3.5" aria-hidden />
              Schedule
            </Button>
            <Button size="sm" variant="primary" onClick={() => onSend(announcement)} disabled={busy}>
              <Send className="mr-1.5 h-3.5 w-3.5" aria-hidden />
              Send now
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-error hover:text-error"
              onClick={() => onDelete(announcement)}
              disabled={busy}
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" aria-hidden />
              Delete
            </Button>
          </>
        ) : null}
      </div>
    </article>
  );
}
