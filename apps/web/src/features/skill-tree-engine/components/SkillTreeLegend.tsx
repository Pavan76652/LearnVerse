import { Text, cn } from '@learnverse/ui';
import { SKILL_STATUS_STYLES } from '../lib/skill-tree-styles';

export interface SkillTreeLegendProps {
  className?: string;
}

export function SkillTreeLegend({ className }: SkillTreeLegendProps) {
  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      {(Object.keys(SKILL_STATUS_STYLES) as Array<keyof typeof SKILL_STATUS_STYLES>).map((key) => {
        const style = SKILL_STATUS_STYLES[key];
        return (
          <span key={key} className="inline-flex items-center gap-1.5 text-caption text-foreground-muted">
            <span className={cn('h-2.5 w-2.5 rounded-sm border', style.fill)} aria-hidden />
            {style.label}
          </span>
        );
      })}
      <Text size="caption" className="text-foreground-muted">
        Orange ring = next skill · Scroll / pinch to zoom
      </Text>
    </div>
  );
}
