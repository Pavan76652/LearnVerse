import { Text, cn } from '@learnverse/ui';
import type { SkillTreeSkillDto } from '@learnverse/types';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { SKILL_STATUS_STYLES } from '../lib/skill-tree-styles';

export interface SkillTreeHoverDetailsProps {
  skill: SkillTreeSkillDto | null;
  className?: string;
}

/** Hover / selection detail panel — reusable outside the canvas. */
export function SkillTreeHoverDetails({ skill, className }: SkillTreeHoverDetailsProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={cn(
        'rounded-3xl border border-border/60 bg-surface/80 p-5 shadow-sm backdrop-blur-xl',
        className,
      )}
    >
      <AnimatePresence mode="wait">
        {skill ? (
          <motion.div
            key={skill.id}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="space-y-3"
          >
            <div>
              <Text size="label" className="text-foreground-muted">
                {skill.moduleTitle}
              </Text>
              <Text className="mt-1 text-h4 font-semibold">{skill.title}</Text>
            </div>
            <span
              className={cn(
                'inline-flex rounded-full border px-2.5 py-1 text-caption font-semibold',
                SKILL_STATUS_STYLES[skill.status].fill,
                SKILL_STATUS_STYLES[skill.status].text,
              )}
            >
              {SKILL_STATUS_STYLES[skill.status].label}
              {skill.isNext ? ' · Next up' : ''}
            </span>
            {skill.description ? (
              <Text size="sm" className="text-foreground-secondary">
                {skill.description}
              </Text>
            ) : (
              <Text size="sm" className="text-foreground-muted">
                No description available for this skill.
              </Text>
            )}
            <div className="h-2 overflow-hidden rounded-full bg-foreground/10">
              <div
                className="h-full rounded-full bg-teal-500 transition-[width] duration-400 dark:bg-teal-400"
                style={{ width: `${skill.completionPct}%` }}
              />
            </div>
            <Text size="caption" className="tabular-nums text-foreground-muted">
              {skill.completionPct}% complete
            </Text>
          </motion.div>
        ) : (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Text size="sm" className="text-foreground-muted">
              Hover or select a skill to see status, module, and progress.
            </Text>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
