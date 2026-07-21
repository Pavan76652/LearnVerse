import { cn } from '@learnverse/ui';
import { Bot, Focus, RotateCcw, Sparkles, Dumbbell } from 'lucide-react';
import type { AiAdviceItem } from '../types';
import { DashboardShellCard } from './DashboardShellCard';

const TONE: Record<
  AiAdviceItem['tone'],
  { icon: typeof Sparkles; chip: string; border: string }
> = {
  encourage: {
    icon: Sparkles,
    chip: 'bg-primary/10 text-primary',
    border: 'hover:border-primary/30',
  },
  focus: {
    icon: Focus,
    chip: 'bg-warning/15 text-warning',
    border: 'hover:border-warning/35',
  },
  practice: {
    icon: Dumbbell,
    chip: 'bg-success/15 text-success',
    border: 'hover:border-success/35',
  },
  revise: {
    icon: RotateCcw,
    chip: 'bg-secondary/20 text-foreground',
    border: 'hover:border-border',
  },
};

export function AiAdviceCard({
  advice,
  className,
}: {
  advice: AiAdviceItem[];
  className?: string;
}) {
  return (
    <DashboardShellCard
      id="ai-advice"
      title="AI advice"
      description="Guidance stubs — provider wiring comes later"
      icon={Bot}
      className={className}
    >
      <div className="grid gap-3 md:grid-cols-2">
        {advice.map((item) => {
          const tone = TONE[item.tone];
          const Icon = tone.icon;
          return (
            <article
              key={item.id}
              className={cn(
                'rounded-2xl border border-border/70 bg-background-subtle/40 p-4 transition',
                tone.border,
              )}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-xl',
                    tone.chip,
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <h3 className="text-body-sm font-semibold text-foreground">{item.title}</h3>
              </div>
              <p className="mt-2 text-body-sm leading-relaxed text-foreground-secondary">
                {item.body}
              </p>
            </article>
          );
        })}
      </div>
    </DashboardShellCard>
  );
}
