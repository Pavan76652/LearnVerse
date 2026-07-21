import { cn } from '@learnverse/ui';
import { AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { WeakTopicItem } from '../../lib/recommendation-ui-model';
import { RecommendationEmpty, RecommendationSection } from './RecommendationSection';

function scoreTone(score: number): string {
  if (score < 50) return 'text-error';
  if (score < 70) return 'text-warning';
  return 'text-foreground-muted';
}

export function WeakTopicsSection({
  topics,
  className,
}: {
  topics: WeakTopicItem[];
  className?: string;
}) {
  return (
    <RecommendationSection
      id="rec-weak-topics"
      title="Weak topics"
      description="Areas that need extra attention"
      icon={AlertTriangle}
      className={className}
    >
      {topics.length === 0 ? (
        <RecommendationEmpty message="No weak topics detected yet — keep practicing." />
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {topics.map((topic) => (
            <li key={topic.topicId}>
              <Link
                to="/learn/revision"
                className={cn(
                  'lv-focus-ring flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background-subtle/40 px-3.5 py-3',
                  'transition hover:border-warning/35 hover:bg-warning/[0.06]',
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
                    scoreTone(topic.avgScore),
                  )}
                >
                  {Math.round(topic.avgScore)}%
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </RecommendationSection>
  );
}
