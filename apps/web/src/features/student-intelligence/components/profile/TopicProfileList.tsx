import { Badge, EmptyState, Text } from '@learnverse/ui';
import type { LearningProfileTopic } from '@learnverse/types';
import { Target } from 'lucide-react';

export interface TopicProfileListProps {
  title: string;
  topics: LearningProfileTopic[];
  tone: 'strong' | 'weak';
}

/** Reusable ranked topic list for strength and weakness signals. */
export function TopicProfileList({ title, topics, tone }: TopicProfileListProps) {
  return (
    <section aria-label={title}>
      <Text size="sm" className="mb-2 font-semibold text-foreground">
        {title}
      </Text>
      {topics.length === 0 ? (
        <EmptyState
          icon={<Target className="h-5 w-5" aria-hidden />}
          title={`No ${tone} topics yet`}
          description="Topic confidence appears after scored learning attempts."
          className="min-h-36 rounded-xl border border-dashed border-border/70 bg-background-subtle/30 py-5"
        />
      ) : (
        <ul className="space-y-2">
          {topics.map((topic) => (
            <li
              key={topic.topicId}
              className="flex items-center justify-between gap-3 rounded-xl border border-border/60 px-3 py-2.5"
            >
              <div className="min-w-0">
                <Text size="sm" className="truncate font-medium text-foreground">
                  {topic.title}
                </Text>
                <Text size="caption" className="truncate text-foreground-muted">
                  {topic.courseTitle} · {topic.attempts}{' '}
                  {topic.attempts === 1 ? 'attempt' : 'attempts'}
                </Text>
              </div>
              <Badge variant={tone === 'strong' ? 'success' : 'warning'}>
                {topic.accuracy}%
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
