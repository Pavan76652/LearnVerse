import { Button, EmptyState, Text } from '@learnverse/ui';
import type { NotificationItem } from '@learnverse/types';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BellOff, CheckCheck } from 'lucide-react';
import { notificationItemTransition } from '../lib/notification-motion';
import { NotificationCard } from './NotificationCard';
import { NotificationListSkeleton } from './NotificationSkeleton';

export interface NotificationListProps {
  items: NotificationItem[];
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  onMarkRead?: (id: string) => void;
  onMarkAllRead?: () => void;
  onDismiss?: (id: string) => void;
  markAllPending?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

/** Scrollable reusable notification list with empty / loading / error states. */
export function NotificationList({
  items,
  loading,
  error,
  onRetry,
  onMarkRead,
  onMarkAllRead,
  onDismiss,
  markAllPending,
  emptyTitle = "You're all caught up",
  emptyDescription = 'New alerts will appear here when something needs your attention.',
}: NotificationListProps) {
  const reduceMotion = useReducedMotion();

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
        <Text size="sm" className="text-foreground-secondary">
          Notifications could not be loaded.
        </Text>
        {onRetry ? (
          <Button size="sm" variant="outline" onClick={onRetry}>
            Try again
          </Button>
        ) : null}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-3">
        <NotificationListSkeleton count={4} />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<BellOff className="h-5 w-5" aria-hidden />}
        title={emptyTitle}
        description={emptyDescription}
        className="min-h-48 flex-1 border-0 bg-transparent"
      />
    );
  }

  const hasUnread = items.some((item) => !item.isRead);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {hasUnread && onMarkAllRead ? (
        <div className="flex shrink-0 justify-end border-b border-border/50 px-4 py-2">
          <Button
            size="sm"
            variant="ghost"
            disabled={markAllPending}
            aria-busy={markAllPending || undefined}
            onClick={onMarkAllRead}
          >
            <CheckCheck className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            {markAllPending ? 'Marking…' : 'Mark all read'}
          </Button>
        </div>
      ) : null}
      <ul
        className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        aria-label="Notification list"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item, index) => (
            <motion.li
              key={item.id}
              layout={!reduceMotion}
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
              transition={notificationItemTransition(index, reduceMotion)}
            >
              <NotificationCard
                notification={item}
                onMarkRead={onMarkRead}
                onDismiss={onDismiss}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
