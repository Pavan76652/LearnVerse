import { cn } from '@learnverse/ui';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function RecommendationSection({
  id,
  title,
  description,
  icon: Icon,
  action,
  children,
  className,
}: {
  id: string;
  title: string;
  description?: string;
  icon: LucideIcon;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn(
        'rounded-lv-2xl border border-border bg-surface p-5 sm:p-6',
        className,
      )}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lv bg-background-subtle text-foreground-secondary">
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 id={id} className="text-body-sm font-semibold tracking-tight text-foreground">
                {title}
              </h2>
              {description ? (
                <p className="mt-0.5 text-caption text-foreground-muted">{description}</p>
              ) : null}
            </div>
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function RecommendationEmpty({ message }: { message: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-border/80 bg-background-subtle/40 px-4 py-6 text-center text-caption text-foreground-muted">
      {message}
    </p>
  );
}
