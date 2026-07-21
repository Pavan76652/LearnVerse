import { cn } from '@learnverse/ui';
import type { MentorSuggestion } from '@learnverse/types';

export function AiMentorSuggestedPrompts({
  suggestions,
  tab,
  onTabChange,
  onSelect,
}: {
  suggestions: MentorSuggestion[];
  tab: 'suggested' | 'learning' | 'code';
  onTabChange: (tab: 'suggested' | 'learning' | 'code') => void;
  onSelect: (suggestion: MentorSuggestion) => void;
}) {
  const tabs: Array<{ id: typeof tab; label: string }> = [
    { id: 'suggested', label: 'Suggested' },
    { id: 'learning', label: 'Learning' },
    { id: 'code', label: 'Code' },
  ];

  return (
    <div className="space-y-3">
      <div
        className="flex gap-1 rounded-full border border-border bg-background-subtle/70 p-1"
        role="tablist"
        aria-label="Prompt categories"
      >
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              'flex-1 rounded-full px-3 py-1.5 text-caption font-medium transition',
              tab === item.id
                ? 'bg-surface text-foreground shadow-lv-sm'
                : 'text-foreground-muted hover:text-foreground',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2" role="list" aria-label="Suggested prompts">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion.id}
            type="button"
            role="listitem"
            onClick={() => onSelect(suggestion)}
            className={cn(
              'rounded-2xl border border-border/70 bg-surface px-3.5 py-3 text-left',
              'transition hover:border-primary/35 hover:bg-primary/[0.04]',
              'lv-focus-ring',
            )}
          >
            <span className="block text-body-sm font-medium text-foreground">{suggestion.title}</span>
            {suggestion.description || suggestion.prompt ? (
              <span className="mt-0.5 line-clamp-2 block text-caption text-foreground-muted">
                {suggestion.description ?? suggestion.prompt}
              </span>
            ) : null}
          </button>
        ))}
      </div>
    </div>
  );
}
