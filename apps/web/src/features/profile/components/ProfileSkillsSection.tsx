import { Badge, ProgressBar, Text, cn } from '@learnverse/ui';
import type { TopicSkillItem } from '@learnverse/types';
import { motion, useReducedMotion } from 'framer-motion';

export interface ProfileSkillsSectionProps {
  strongTopics: TopicSkillItem[];
  weakTopics: TopicSkillItem[];
  className?: string;
}

function SkillChip({
  topic,
  variant,
  index,
}: {
  topic: TopicSkillItem;
  variant: 'strong' | 'focus';
  index: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.04, duration: 0.28 }}
      className={cn(
        'rounded-2xl border p-3',
        variant === 'strong'
          ? 'border-emerald-500/25 bg-emerald-500/8'
          : 'border-amber-500/25 bg-amber-500/8',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <Text className="font-medium leading-snug">{topic.topicTitle}</Text>
        <Badge variant={variant === 'strong' ? 'success' : 'warning'} className="shrink-0">
          {Math.round(topic.avgScore)}%
        </Badge>
      </div>
      <Text size="caption" className="mt-1 text-foreground-muted">
        {topic.courseTitle} · {topic.masteryLevel}
      </Text>
      <div className="mt-2">
        <ProgressBar value={Math.min(100, topic.avgScore)} />
      </div>
    </motion.div>
  );
}

export function ProfileSkillsSection({
  strongTopics,
  weakTopics,
  className,
}: ProfileSkillsSectionProps) {
  const strong = strongTopics.slice(0, 4);
  const weak = weakTopics.slice(0, 4);

  return (
    <section className={cn('space-y-4', className)}>
      <div className="flex items-end justify-between gap-3">
        <div>
          <Text className="font-semibold">Skills</Text>
          <Text size="sm" className="text-foreground-muted">
            Topic mastery from your learning analytics.
          </Text>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2 rounded-3xl border border-border/60 bg-surface/70 p-4 backdrop-blur-xl">
          <Text size="label" className="text-emerald-700 dark:text-emerald-300">
            Strong skills
          </Text>
          {strong.length === 0 ? (
            <Text size="sm" className="text-foreground-muted">
              Complete quizzes to reveal strong skills.
            </Text>
          ) : (
            <div className="space-y-2">
              {strong.map((topic, i) => (
                <SkillChip key={topic.topicId} topic={topic} variant="strong" index={i} />
              ))}
            </div>
          )}
        </div>
        <div className="space-y-2 rounded-3xl border border-border/60 bg-surface/70 p-4 backdrop-blur-xl">
          <Text size="label" className="text-amber-700 dark:text-amber-300">
            Focus skills
          </Text>
          {weak.length === 0 ? (
            <Text size="sm" className="text-foreground-muted">
              No weak topics detected — keep going!
            </Text>
          ) : (
            <div className="space-y-2">
              {weak.map((topic, i) => (
                <SkillChip key={topic.topicId} topic={topic} variant="focus" index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
