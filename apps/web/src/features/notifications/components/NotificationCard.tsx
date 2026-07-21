import { Badge, Button, Text, cn } from '@learnverse/ui';
import type { NotificationItem } from '@learnverse/types';
import { memo } from 'react';
import { Link } from 'react-router-dom';
import {
  CATEGORY_ACCENT,
  CATEGORY_ICONS,
  PRIORITY_LABEL,
  formatNotificationTime,
} from '../lib/notification-meta';
import {
  NOTIFICATION_CARD_HOVER,
  NOTIFICATION_CARD_SHELL,
  NOTIFICATION_CARD_UNREAD,
} from '../lib/notification-motion';
import { safeNotificationHref } from '../lib/safe-notification-href';

export interface NotificationCardProps {
  notification: NotificationItem;
  onMarkRead?: (id: string) => void;
  onDismiss?: (id: string) => void;
  className?: string;
}

/**
 * Reusable notification card — title, message, icon, timestamp,
 * read status, priority, and optional action button.
 */
function NotificationCardComponent({
  notification,
  onMarkRead,
  onDismiss,
  className,
}: NotificationCardProps) {
  const Icon = CATEGORY_ICONS[notification.category];
  const accent = CATEGORY_ACCENT[notification.category];
  const unread = !notification.isRead;
  const titleId = `notification-card-title-${notification.id}`;

  return (
    <article
      className={cn(
        'relative',
        NOTIFICATION_CARD_SHELL,
        NOTIFICATION_CARD_HOVER,
        unread && NOTIFICATION_CARD_UNREAD,
        className,
      )}
      data-priority={notification.priority}
      data-category={notification.category}
      data-read={notification.isRead}
      aria-labelledby={titleId}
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
            'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lv',
            accent,
          )}
          aria-hidden
        >
          <Icon className="h-4 w-4" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start gap-2">
            <Text
              as="span"
              id={titleId}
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
            {notification.priority !== 'normal' ? (
              <Badge
                variant={notification.priority === 'urgent' ? 'error' : 'outline'}
                className="capitalize"
              >
                {PRIORITY_LABEL[notification.priority]}
              </Badge>
            ) : null}
            <Badge variant="outline" className="capitalize">
              {notification.category.replaceAll('_', ' ')}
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
                  variant="outline"
                  onClick={() => {
                    if (unread) onMarkRead?.(notification.id);
                  }}
                >
                  {notification.action.label}
                </Button>
              </Link>
            ) : null}
            {unread && onMarkRead ? (
              <Button size="sm" variant="ghost" onClick={() => onMarkRead(notification.id)}>
                Mark read
              </Button>
            ) : null}
            {onDismiss ? (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onDismiss(notification.id)}
                aria-label={`Dismiss ${notification.title}`}
              >
                Dismiss
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

export const NotificationCard = memo(NotificationCardComponent);
