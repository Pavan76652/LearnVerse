import { Text } from '@learnverse/ui';
import { Zap } from 'lucide-react';

export interface ActivityFeedItem {
  type: string;
  userId: string;
  displayName: string;
  description: string;
  createdAt: string;
}

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/** Timeline-style feed of the latest platform activity. */
export function RecentActivityFeed({ items }: { items: ActivityFeedItem[] }) {
  if (items.length === 0) {
    return (
      <Text size="sm" className="py-6 text-center text-foreground-muted">
        No recent activity.
      </Text>
    );
  }

  return (
    <ol className="space-y-1">
      {items.map((item, index) => (
        <li
          key={`${item.userId}-${item.createdAt}-${index}`}
          className="flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-background-subtle/60"
        >
          <span
            className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-warning-subtle text-warning"
            aria-hidden
          >
            <Zap className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-body-sm text-foreground">
              <span className="font-medium">{item.displayName}</span>{' '}
              <span className="text-foreground-secondary">{item.description}</span>
            </p>
          </div>
          <time
            dateTime={item.createdAt}
            className="shrink-0 pt-0.5 text-caption tabular-nums text-foreground-muted"
            title={new Date(item.createdAt).toLocaleString()}
          >
            {timeAgo(item.createdAt)}
          </time>
        </li>
      ))}
    </ol>
  );
}
