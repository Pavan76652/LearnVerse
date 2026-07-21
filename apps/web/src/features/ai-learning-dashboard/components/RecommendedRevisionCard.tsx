import { Badge, cn } from '@learnverse/ui';
import { RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { RecommendedRevisionStub } from '../types';
import { DashboardShellCard } from './DashboardShellCard';

const URGENCY: Record<
  RecommendedRevisionStub['urgency'],
  { label: string; className: string }
> = {
  high: { label: 'High', className: 'border-error/30 text-error' },
  medium: { label: 'Medium', className: 'border-warning/30 text-warning' },
  low: { label: 'Low', className: 'border-border text-foreground-muted' },
};

export function RecommendedRevisionCard({
  items,
  className,
}: {
  items: RecommendedRevisionStub[];
  className?: string;
}) {
  return (
    <DashboardShellCard
      id="ai-revision"
      title="Recommended revision"
      description="Short reviews before knowledge fades"
      icon={RotateCcw}
      className={className}
    >
      <ul className="space-y-2.5">
        {items.map((item) => {
          const urgency = URGENCY[item.urgency];
          return (
            <li key={item.id}>
              <Link
                to={item.href}
                className={cn(
                  'lv-focus-ring block rounded-2xl border border-border/70 bg-background-subtle/40 p-3.5',
                  'transition hover:border-primary/30 hover:bg-primary/[0.04]',
                )}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-body-sm font-semibold text-foreground">{item.title}</span>
                  <Badge variant="outline" className={urgency.className}>
                    {urgency.label}
                  </Badge>
                </div>
                <p className="mt-1 text-caption text-primary">{item.topic}</p>
                <p className="mt-1 text-body-sm leading-relaxed text-foreground-secondary">
                  {item.description}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </DashboardShellCard>
  );
}
