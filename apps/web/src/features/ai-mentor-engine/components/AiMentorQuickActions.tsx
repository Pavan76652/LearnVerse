import { cn } from '@learnverse/ui';
import {
  Code2,
  GraduationCap,
  Lightbulb,
  MessageCircleQuestion,
  Sparkles,
  Target,
} from 'lucide-react';
import type { MentorQuickAction, MentorQuickActionId } from '../lib/mentor-ui-content';

const ICONS: Record<MentorQuickActionId, typeof Sparkles> = {
  explain: Lightbulb,
  hint: MessageCircleQuestion,
  code: Code2,
  learn: GraduationCap,
  practice: Target,
  motivate: Sparkles,
};

export function AiMentorQuickActions({
  actions,
  onSelect,
}: {
  actions: MentorQuickAction[];
  onSelect: (id: MentorQuickActionId) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="list" aria-label="Quick actions">
      {actions.map((action) => {
        const Icon = ICONS[action.id];
        return (
          <button
            key={action.id}
            type="button"
            role="listitem"
            onClick={() => onSelect(action.id)}
            className={cn(
              'group flex flex-col items-start gap-1 rounded-2xl border border-border/80 bg-background-subtle/60 p-3 text-left',
              'transition duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/5 hover:shadow-lv-sm',
              'lv-focus-ring',
            )}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <span className="text-body-sm font-semibold text-foreground">{action.label}</span>
            <span className="text-caption leading-snug text-foreground-muted">{action.description}</span>
          </button>
        );
      })}
    </div>
  );
}
