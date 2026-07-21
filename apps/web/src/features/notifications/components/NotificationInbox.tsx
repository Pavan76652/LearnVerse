import { Badge, Text, cn } from '@learnverse/ui';
import { NotificationList } from './NotificationList';
import {
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationUnreadCount,
  useNotifications,
} from '../hooks/use-notifications';

export interface NotificationInboxProps {
  /** When false, queries stay idle (e.g. closed panel). */
  enabled?: boolean;
  className?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}

/**
 * Self-contained inbox: fetches, marks read, dismisses.
 * Drop into any shell (admin topbar, learner header) without layout changes.
 */
export function NotificationInbox({
  enabled = true,
  className,
  emptyTitle,
  emptyDescription,
}: NotificationInboxProps) {
  const listQuery = useNotifications({ limit: 30 }, enabled);
  const unreadQuery = useNotificationUnreadCount(enabled);
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const dismiss = useDeleteNotification();

  const unreadCount = unreadQuery.data?.unreadCount ?? listQuery.data?.unreadCount ?? 0;
  const isFetching = listQuery.isFetching && !listQuery.isLoading && Boolean(listQuery.data);

  return (
    <div className={cn('flex min-h-0 flex-1 flex-col', className)}>
      <div className="flex shrink-0 items-center gap-2 border-b border-border/50 px-4 py-2.5">
        <Text
          size="caption"
          className="font-semibold uppercase tracking-[0.08em] text-foreground-muted"
        >
          Inbox
        </Text>
        {unreadCount > 0 ? (
          <Badge variant="secondary" aria-live="polite">
            {unreadCount} unread
          </Badge>
        ) : (
          <Badge variant="outline">All caught up</Badge>
        )}
        {isFetching ? (
          <Text size="caption" className="ml-auto text-foreground-muted" aria-live="polite">
            Updating…
          </Text>
        ) : null}
      </div>

      <NotificationList
        items={listQuery.data?.items ?? []}
        loading={listQuery.isLoading}
        error={listQuery.isError && !listQuery.data}
        onRetry={() => void listQuery.refetch()}
        onMarkRead={(id) => markRead.mutate(id)}
        onMarkAllRead={() => markAll.mutate()}
        onDismiss={(id) => dismiss.mutate(id)}
        markAllPending={markAll.isPending}
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
      />
    </div>
  );
}
