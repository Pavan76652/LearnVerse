import { Badge, Button, cn } from '@learnverse/ui';
import type { AiRecommendationItem, RecommendationReason } from '@learnverse/types';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Brain,
  Dumbbell,
  Flame,
  Lightbulb,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { resolveRecommendationHref } from '../../lib/recommendation-ui-model';

const REASON_LABELS: Record<RecommendationReason, string> = {
  weak_topic: 'Weak topic',
  current_progress: 'In progress',
  quiz_performance: 'Quiz',
  daily_goal: 'Daily goal',
  incomplete_lesson: 'Incomplete',
  recently_viewed: 'Recent',
};

function TypeIcon({ type }: { type: AiRecommendationItem['type'] }) {
  const className = 'h-4 w-4';
  switch (type) {
    case 'next_lesson':
    case 'lesson':
    case 'course':
      return <BookOpen className={className} aria-hidden />;
    case 'revision':
      return <Brain className={className} aria-hidden />;
    case 'practice_question':
      return <Dumbbell className={className} aria-hidden />;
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

export interface SuggestionCardProps {
  item: AiRecommendationItem;
  variant?: 'default' | 'featured' | 'compact';
  onDismiss?: (id: string) => void;
  actionLabel?: string;
  className?: string;
}

/** Beautiful reusable recommendation / suggestion card. */
export function SuggestionCard({
  item,
  variant = 'default',
  onDismiss,
  actionLabel = 'Open',
  className,
}: SuggestionCardProps) {
  const reduceMotion = useReducedMotion();
  const href = resolveRecommendationHref(item);
  const reason =
    item.reason ??
    (typeof item.metadata.reason === 'string'
      ? (item.metadata.reason as RecommendationReason)
      : undefined);
  const id = typeof item.metadata.id === 'string' ? item.metadata.id : undefined;
  const featured = variant === 'featured';
  const compact = variant === 'compact';

  const body = (
    <>
      <span
        className={cn(
          'flex shrink-0 items-center justify-center rounded-2xl',
          featured
            ? 'h-11 w-11 bg-gradient-brand text-primary-foreground shadow-glow-primary'
            : 'h-9 w-9 bg-primary/10 text-primary',
        )}
      >
        <TypeIcon type={item.type} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'font-semibold tracking-tight text-foreground',
              featured ? 'text-body' : 'text-body-sm',
            )}
          >
            {item.title}
          </span>
          {reason ? (
            <Badge variant="outline" className="capitalize">
              {REASON_LABELS[reason] ?? reason.replaceAll('_', ' ')}
            </Badge>
          ) : null}
          {featured ? <Badge variant="success">Recommended</Badge> : null}
        </span>
        <span
          className={cn(
            'mt-1 block leading-relaxed text-foreground-secondary',
            compact ? 'line-clamp-2 text-caption' : 'text-body-sm',
          )}
        >
          {item.description}
        </span>
        {href && !compact ? (
          <span
            className={cn(
              'mt-3 inline-flex items-center gap-1.5 rounded-lv px-3 py-1.5 text-caption font-semibold transition',
              featured
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-surface text-foreground group-hover:border-primary/40 group-hover:text-primary',
            )}
          >
            {actionLabel}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </span>
        ) : null}
      </span>
    </>
  );

  const cardClass = cn(
    'group relative flex w-full items-start gap-3 overflow-hidden rounded-2xl border p-4 text-left shadow-lv-sm transition',
    featured
      ? 'border-primary/30 bg-primary/[0.06]'
      : 'border-border/70 bg-background-subtle/35 hover:border-primary/25 hover:bg-primary/[0.04]',
    className,
  );

  const content = href ? (
    <Link to={href} className={cn(cardClass, 'lv-focus-ring')}>
      {featured ? (
        <span
          className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-primary/20 blur-3xl"
          aria-hidden
        />
      ) : null}
      <span className="relative flex w-full items-start gap-3">{body}</span>
    </Link>
  ) : (
    <article className={cardClass}>
      {body}
    </article>
  );

  return (
    <motion.div
      className="relative"
      whileHover={reduceMotion ? undefined : { y: featured ? -3 : -1.5 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
    >
      {content}
      {onDismiss && id ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="absolute right-2 top-2 z-10 opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDismiss(id);
          }}
          aria-label="Dismiss recommendation"
        >
          <X className="h-4 w-4" aria-hidden />
        </Button>
      ) : null}
    </motion.div>
  );
}

export function SuggestionCardGrid({
  items,
  onDismiss,
  emptyMessage,
  columns = 1,
  actionLabel,
}: {
  items: AiRecommendationItem[];
  onDismiss?: (id: string) => void;
  emptyMessage: string;
  columns?: 1 | 2;
  actionLabel?: string;
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border/80 bg-background-subtle/40 px-4 py-6 text-center text-caption text-foreground-muted">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className={cn('grid gap-3', columns === 2 && 'sm:grid-cols-2')}>
      {items.map((item, index) => (
        <SuggestionCard
          key={String(item.metadata.id ?? `${item.type}-${item.title}-${index}`)}
          item={item}
          onDismiss={onDismiss}
          actionLabel={actionLabel}
          variant="compact"
        />
      ))}
    </div>
  );
}
