import { cn } from '@learnverse/ui';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { TopicStrengthItem } from '../types';
import { DashboardShellCard } from './DashboardShellCard';

function scoreTone(score: number, mode: 'weak' | 'strong'): string {
  if (mode === 'strong') return 'text-success';
  if (score < 50) return 'text-error';
  if (score < 70) return 'text-warning';
  return 'text-foreground-muted';
}

function TopicList({
  topics,
  mode,
}: {
  topics: TopicStrengthItem[];
  mode: 'weak' | 'strong';
}) {
  return (
    <ul className="space-y-2">
      {topics.map((topic) => (
        <li key={topic.id}>
          <Link
            to={mode === 'weak' ? '/learn/revision' : '/skill-tree'}
            className={cn(
              'lv-focus-ring flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background-subtle/40 px-3.5 py-3',
              'transition',
              mode === 'weak'
                ? 'hover:border-warning/35 hover:bg-warning/[0.06]'
                : 'hover:border-success/35 hover:bg-success/[0.06]',
            )}
          >
            <span className="min-w-0">
              <span className="block truncate text-body-sm font-medium text-foreground">
                {topic.title}
              </span>
              <span className="mt-0.5 block truncate text-caption text-foreground-muted">
                {topic.courseTitle}
              </span>
            </span>
            <span
              className={cn(
                'shrink-0 rounded-full border border-border bg-surface px-2.5 py-1 text-caption font-semibold tabular-nums',
                scoreTone(topic.score, mode),
              )}
            >
              {Math.round(topic.score)}%
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function WeakTopicsCard({
  topics,
  className,
}: {
  topics: TopicStrengthItem[];
  className?: string;
}) {
  return (
    <DashboardShellCard
      id="ai-weak-topics"
      title="Weak topics"
      description="Prioritize these for revision"
      icon={AlertTriangle}
      className={className}
    >
      <TopicList topics={topics} mode="weak" />
    </DashboardShellCard>
  );
}

export function StrongTopicsCard({
  topics,
  className,
}: {
  topics: TopicStrengthItem[];
  className?: string;
}) {
  return (
    <DashboardShellCard
      id="ai-strong-topics"
      title="Strong topics"
      description="Keep momentum on what you own"
      icon={Sparkles}
      className={className}
    >
      <TopicList topics={topics} mode="strong" />
    </DashboardShellCard>
  );
}
