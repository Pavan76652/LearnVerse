import { Badge, Button, cn } from '@learnverse/ui';
import { Bell } from 'lucide-react';
import { useNotificationUnreadCount } from '../hooks/use-notifications';

export interface StudentNotificationBellProps {
  open: boolean;
  onToggle: () => void;
  className?: string;
}

/** Header bell with live unread badge for the Student Notification Center. */
export function StudentNotificationBell({
  open,
  onToggle,
  className,
}: StudentNotificationBellProps) {
  const unreadQuery = useNotificationUnreadCount(true);
  const count = unreadQuery.data?.unreadCount ?? 0;
  const label =
    count > 0
      ? `Notifications, ${count} unread`
      : 'Notifications';

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={onToggle}
      aria-label={label}
      aria-pressed={open}
      aria-expanded={open}
      aria-haspopup="dialog"
      className={cn('relative', className)}
    >
      <Bell className="h-4 w-4" aria-hidden />
      {count > 0 ? (
        <>
          <Badge
            variant="error"
            className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none"
            aria-hidden
          >
            {count > 99 ? '99+' : count}
          </Badge>
          <span className="sr-only">{count} unread</span>
        </>
      ) : null}
    </Button>
  );
}
