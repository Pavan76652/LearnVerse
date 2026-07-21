import { Text, cn } from '@learnverse/ui';
import type { SkillTreeSkillDto } from '@learnverse/types';
import { SKILL_STATUS_STYLES } from '../lib/skill-tree-styles';

export interface SkillTreeSkillListProps {
  title: string;
  skills: SkillTreeSkillDto[];
  selectedId?: string | null;
  onSelect?: (skill: SkillTreeSkillDto) => void;
  className?: string;
  emptyLabel?: string;
}

/** Reusable list of completed / locked / upcoming skills. */
export function SkillTreeSkillList({
  title,
  skills,
  selectedId,
  onSelect,
  className,
  emptyLabel = 'None yet',
}: SkillTreeSkillListProps) {
  return (
    <section className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between gap-2">
        <Text className="font-semibold">{title}</Text>
        <Text size="caption" className="tabular-nums text-foreground-muted">
          {skills.length}
        </Text>
      </div>
      {skills.length === 0 ? (
        <Text size="sm" className="text-foreground-muted">
          {emptyLabel}
        </Text>
      ) : (
        <ul className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
          {skills.map((skill) => {
            const style = SKILL_STATUS_STYLES[skill.status];
            return (
              <li key={skill.id}>
                <button
                  type="button"
                  onClick={() => onSelect?.(skill)}
                  className={cn(
                    'flex w-full items-start gap-2 rounded-xl border px-2.5 py-2 text-left transition-colors',
                    selectedId === skill.id
                      ? cn('border-primary/50 bg-primary/5', style.ring)
                      : 'border-transparent hover:border-border hover:bg-background/40',
                  )}
                >
                  <span className={cn('mt-1 h-2 w-2 shrink-0 rounded-full border', style.fill)} />
                  <span className="min-w-0">
                    <span className="block truncate text-body-sm font-medium">{skill.title}</span>
                    <span className="block truncate text-caption text-foreground-muted">
                      {skill.moduleTitle}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
