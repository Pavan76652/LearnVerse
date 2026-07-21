import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Text } from '@learnverse/ui';

export function LessonBreadcrumbs({
  items,
}: {
  items: Array<{ label: string; to?: string }>;
}) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-1 text-caption text-foreground-muted">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1">
              {index > 0 ? <ChevronRight className="h-3 w-3 shrink-0 opacity-50" aria-hidden /> : null}
              {item.to && !isLast ? (
                <Link to={item.to} className="truncate hover:text-foreground hover:underline">
                  {item.label}
                </Link>
              ) : (
                <Text
                  size="caption"
                  className={`truncate ${isLast ? 'font-medium text-foreground' : ''}`}
                >
                  {item.label}
                </Text>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
