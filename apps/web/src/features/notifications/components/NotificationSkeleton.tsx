import { Skeleton, cn } from '@learnverse/ui';
import { NOTIFICATION_CARD_SHELL } from '../lib/notification-motion';

/** Card-shaped skeleton matching notification row layout. */
export function NotificationRowSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(NOTIFICATION_CARD_SHELL, 'flex gap-3', className)}
      aria-hidden
    >
      <Skeleton variant="rectangular" width={40} height={40} className="shrink-0 rounded-lv" />
      <div className="min-w-0 flex-1 space-y-2 pt-0.5">
        <Skeleton variant="text" width="72%" className="h-4" />
        <Skeleton variant="text" width="100%" className="h-3" />
        <Skeleton variant="text" width="36%" className="h-3" />
      </div>
    </div>
  );
}

export function NotificationListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy aria-label="Loading notifications">
      {Array.from({ length: count }).map((_, index) => (
        <NotificationRowSkeleton key={index} />
      ))}
    </div>
  );
}
