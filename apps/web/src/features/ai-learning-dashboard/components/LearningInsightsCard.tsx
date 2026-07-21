import { cn } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';
import { BookOpenCheck, Clock3, Flame, Target, TrendingDown, TrendingUp } from 'lucide-react';
import type { LearningInsightStat } from '../types';
import { DashboardShellCard } from './DashboardShellCard';

const ICONS = [Flame, Clock3, Target, BookOpenCheck] as const;

export function LearningInsightsCard({
  insights,
  className,
}: {
  insights: LearningInsightStat[];
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <DashboardShellCard
      id="ai-insights"
      title="Learning insights"
      description="A quick pulse on how you are learning"
      icon={Target}
      className={className}
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {insights.map((insight, index) => {
          const Icon = ICONS[index % ICONS.length]!;
          const up = (insight.delta ?? 0) >= 0;
          return (
            <motion.article
              key={insight.id}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              className="rounded-2xl border border-border/70 bg-background-subtle/45 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                {insight.delta != null ? (
                  <span
                    className={cn(
                      'inline-flex items-center gap-0.5 text-caption font-semibold tabular-nums',
                      up ? 'text-success' : 'text-error',
                    )}
                  >
                    {up ? (
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden />
                    ) : (
                      <TrendingDown className="h-3.5 w-3.5" aria-hidden />
                    )}
                    {up ? '+' : ''}
                    {insight.delta}%
                  </span>
                ) : null}
              </div>
              <p className="mt-3 text-caption text-foreground-muted">{insight.label}</p>
              <p className="mt-1 text-h4 font-bold tabular-nums tracking-tight text-foreground">
                {insight.value}
                {insight.suffix ?? ''}
              </p>
              <p className="mt-1 text-caption text-foreground-muted">{insight.hint}</p>
            </motion.article>
          );
        })}
      </div>
    </DashboardShellCard>
  );
}
