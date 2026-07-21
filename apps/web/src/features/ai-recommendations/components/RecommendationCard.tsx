import { Badge, Button, Text, cn } from '@learnverse/ui';
import type { AiRecommendationItem, RecommendationReason } from '@learnverse/types';
import {
  BookOpen,
  Brain,
  Flame,
  Lightbulb,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

const REASON_LABELS: Record<RecommendationReason, string> = {
  weak_topic: 'Weak topic',
  current_progress: 'In progress',
  quiz_performance: 'Quiz performance',
  daily_goal: 'Daily goal',
  incomplete_lesson: 'Incomplete lesson',
  recently_viewed: 'Recently viewed',
};

function resolveHref(item: AiRecommendationItem): string | undefined {
  return (
    item.href ??
    (typeof item.metadata.href === 'string' ? item.metadata.href : undefined) ??
    (typeof item.metadata.lessonId === 'string'
      ? `/learn/lessons/${item.metadata.lessonId}`
      : undefined) ??
    (typeof item.metadata.slug === 'string' ? `/courses/${item.metadata.slug}` : undefined) ??
    (item.type === 'revision' ? '/learn/revision' : undefined)
  );
}

function TypeIcon({ type }: { type: AiRecommendationItem['type'] }) {
  const className = 'h-4 w-4 shrink-0 text-primary';
  switch (type) {
    case 'next_lesson':
    case 'lesson':
      return <BookOpen className={className} aria-hidden />;
    case 'revision':
      return <Brain className={className} aria-hidden />;
    case 'practice_question':
    case 'interview_question':
      return <Lightbulb className={className} aria-hidden />;
    case 'project':
    case 'challenge':
      return <Target className={className} aria-hidden />;
    case 'daily_goal':
      return <Flame className={className} aria-hidden />;
    default:
      return <Sparkles className={className} aria-hidden />;
  }
}

export interface RecommendationCardProps {
  item: AiRecommendationItem;
  featured?: boolean;
  onDismiss?: (id: string) => void;
  className?: string;
  actionLabel?: string;
}

/** Reusable recommendation card for dashboard, hub, and future surfaces. */
export function RecommendationCard({
  item,
  featured = false,
  onDismiss,
  className,
  actionLabel = 'Start',
}: RecommendationCardProps) {
  const href = resolveHref(item);
  const reason =
    item.reason ??
    (typeof item.metadata.reason === 'string'
      ? (item.metadata.reason as RecommendationReason)
      : undefined);
  const id = typeof item.metadata.id === 'string' ? item.metadata.id : undefined;

  const titleNode: ReactNode = href ? (
    <Link to={href} className="font-semibold text-foreground hover:text-primary">
      {item.title}
    </Link>
  ) : (
    <Text className="font-semibold text-foreground">{item.title}</Text>
  );

  return (
    <article
      className={cn(
        'group relative rounded-2xl border border-border/70 bg-surface/80 p-4 shadow-lv-sm',
        featured && 'border-primary/30 bg-primary/5',
        className,
      )}
    >
      <div className="flex items-start gap-3 pr-8">
        <span
          className={cn(
            'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
            featured ? 'bg-primary/15 text-primary' : 'bg-background-subtle text-foreground-muted',
          )}
        >
          <TypeIcon type={item.type} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {titleNode}
            {reason ? (
              <Badge variant="outline" className="capitalize">
                {REASON_LABELS[reason] ?? reason.replaceAll('_', ' ')}
              </Badge>
            ) : null}
            {featured ? <Badge variant="success">Next best</Badge> : null}
          </div>
          <Text size="sm" className="mt-1 leading-relaxed text-foreground-secondary">
            {item.description}
          </Text>
          {href ? (
            <Link to={href} className="mt-3 inline-flex">
              <Button size="sm" variant={featured ? 'primary' : 'outline'}>
                {actionLabel}
              </Button>
            </Link>
          ) : null}
        </div>
      </div>
      {onDismiss && id ? (
        <Button
          variant="ghost"
          size="icon-sm"
          className="absolute right-2 top-2 opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100"
          onClick={() => onDismiss(id)}
          aria-label="Dismiss recommendation"
        >
          <X className="h-4 w-4" aria-hidden />
        </Button>
      ) : null}
    </article>
  );
}

export interface RecommendationCardListProps {
  items: AiRecommendationItem[];
  onDismiss?: (id: string) => void;
  emptyMessage?: string;
  className?: string;
}

export function RecommendationCardList({
  items,
  onDismiss,
  emptyMessage = 'Complete more lessons to unlock personalized recommendations.',
  className,
}: RecommendationCardListProps) {
  if (items.length === 0) {
    return (
      <Text size="sm" className="rounded-xl border border-dashed border-border p-4 text-center text-foreground-muted">
        {emptyMessage}
      </Text>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      {items.map((item, index) => (
        <RecommendationCard
          key={String(item.metadata.id ?? `${item.type}-${item.title}-${index}`)}
          item={item}
          onDismiss={onDismiss}
        />
      ))}
    </div>
  );
}
