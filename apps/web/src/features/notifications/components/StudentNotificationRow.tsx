import { Badge, Button, Text, cn } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { memo } from 'react';
import { Link } from 'react-router-dom';
import { formatNotificationTime } from '../lib/notification-meta';
import {
  NOTIFICATION_CARD_HOVER,
  NOTIFICATION_CARD_SHELL,
  NOTIFICATION_CARD_UNREAD,
  notificationItemTransition,
} from '../lib/notification-motion';
import { safeNotificationHref } from '../lib/safe-notification-href';
import {
  STUDENT_CATEGORY_ACCENT,
  STUDENT_CATEGORY_ICON,
  type StudentNotificationView,
} from '../lib/student-notification-model';

export interface StudentNotificationRowProps {
  notification: StudentNotificationView;
  index?: number;
  onMarkRead?: (item: StudentNotificationView) => void;
  onDelete?: (item: StudentNotificationView) => void;
}

function StudentNotificationRowComponent({
  notification,
  index = 0,
  onMarkRead,
  onDelete,
}: StudentNotificationRowProps) {
  const reduceMotion = useReducedMotion();
  const Icon = STUDENT_CATEGORY_ICON[notification.filterKey];
  const accent = STUDENT_CATEGORY_ACCENT[notification.filterKey];
  const unread = !notification.isRead;

  return (
    <motion.article
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, x: 20, height: 0, marginBottom: 0 }}
      transition={notificationItemTransition(index, reduceMotion)}
      className={cn(
        'group relative overflow-hidden',
        NOTIFICATION_CARD_SHELL,
        NOTIFICATION_CARD_HOVER,
        unread && NOTIFICATION_CARD_UNREAD,
      )}
      aria-labelledby={`notif-title-${notification.id}`}
    >
      {unread ? (
        <span
          className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full bg-primary"
          aria-hidden
        />
      ) : null}

      <div className="flex gap-3">
        <span
          className={cn(
            'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lv',
            accent,
          )}
          aria-hidden
        >
          <Icon className="h-[1.125rem] w-[1.125rem]" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <Text
              as="span"
              id={`notif-title-${notification.id}`}
              size="sm"
              className={cn(
                'min-w-0 flex-1 leading-snug text-foreground',
                unread ? 'font-semibold' : 'font-medium',
              )}
            >
              {notification.title}
            </Text>
            {unread ? (
              <>
                <span
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary"
                  aria-hidden
                />
                <span className="sr-only">Unread</span>
              </>
            ) : (
              <span className="sr-only">Read</span>
            )}
          </div>

          <Text size="sm" className="mt-1 leading-relaxed text-foreground-secondary">
            {notification.message}
          </Text>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Text size="caption" className="text-foreground-muted">
              <time dateTime={notification.createdAt}>
                {formatNotificationTime(notification.createdAt)}
              </time>
            </Text>
            <Badge variant="outline" className="capitalize">
              {notification.filterKey.replaceAll('_', ' ')}
            </Badge>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {notification.action && safeNotificationHref(notification.action.href) ? (
              <Link
                to={safeNotificationHref(notification.action.href)!}
                className="inline-flex"
              >
                <Button
                  size="sm"
                  variant={unread ? 'primary' : 'outline'}
                  onClick={() => {
                    if (unread) onMarkRead?.(notification);
                  }}
                >
                  {notification.action.label}
                </Button>
              </Link>
            ) : null}
            {unread && notification.source === 'inbox' && onMarkRead ? (
              <Button size="sm" variant="ghost" onClick={() => onMarkRead(notification)}>
                Mark read
              </Button>
            ) : null}
            {onDelete ? (
              <Button
                size="sm"
                variant="ghost"
                className="text-foreground-muted hover:text-error"
                onClick={() => onDelete(notification)}
                aria-label={`Delete ${notification.title}`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
                <span className="ml-1.5">Delete</span>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export const StudentNotificationRow = memo(StudentNotificationRowComponent);
