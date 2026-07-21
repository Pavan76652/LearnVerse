import type { ReactNode } from 'react';
import { Badge, Heading, Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { BookOpen, Check, Clock3, Gauge, Sparkles, Target } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT_EXPO } from '@learnverse/ui';

export interface LearningObjectivesProps {
  /** "What you'll learn" outcomes — the animated checklist. */
  objectives: string[];
  /** Skills gained, rendered as chips. */
  skills?: string[];
  /** Estimated completion time in minutes. */
  estimatedMinutes?: number;
  /** What students should already know. */
  prerequisites?: string[];
  /** What students should be able to do after the lesson. */
  expectedOutcome?: string;
  /** e.g. "beginner" | "intermediate" | "advanced" — any label works. */
  difficulty?: string;
  /** Card title. Defaults to "Learning objectives". */
  title?: string;
  className?: string;
}

const listContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};

const listItem = {
  hidden: { opacity: 0, x: -12 },
  show: { opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE_OUT_EXPO } },
};

const chipItem = {
  hidden: { opacity: 0, scale: 0.85 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.3, ease: EASE_OUT_EXPO } },
};

function PanelLabel({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-1.5">
      {icon}
      <Text
        size="caption"
        className="font-semibold uppercase tracking-wider text-foreground-muted"
      >
        {children}
      </Text>
    </div>
  );
}

/**
 * Reusable "what this lesson gives you" card: animated outcomes checklist,
 * skill chips, prerequisites, time, and difficulty — all driven by props so
 * any course/lesson can render it with its own data.
 */
export function LearningObjectives({
  objectives,
  skills,
  estimatedMinutes,
  prerequisites,
  expectedOutcome,
  difficulty,
  title = 'Learning objectives',
  className,
}: LearningObjectivesProps) {
  const reduceMotion = useReducedMotion();
  const outcomeList = objectives.filter(Boolean);
  const skillList = skills?.filter(Boolean) ?? [];
  const prereqList = prerequisites?.filter(Boolean) ?? [];
  const hasSidebar = skillList.length > 0 || prereqList.length > 0 || Boolean(expectedOutcome);

  return (
    <section
      aria-label={title}
      className={cn(
        'relative overflow-hidden rounded-3xl border border-border/60 bg-surface/70 p-5 shadow-sm backdrop-blur-xl sm:p-6',
        className,
      )}
    >
      {/* Soft corner glow so the glass card doesn't feel flat */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/10 blur-3xl"
      />

      {/* Header: title + meta badges */}
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/15 to-emerald-500/15 text-sky-600"
            aria-hidden
          >
            <Target className="h-4 w-4" />
          </span>
          <Heading level={3} className="text-h4 tracking-tight">
            {title}
          </Heading>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {difficulty ? (
            <Badge variant="outline" className="gap-1 capitalize">
              <Gauge className="h-3 w-3 text-sky-500" aria-hidden /> {difficulty}
            </Badge>
          ) : null}
          {estimatedMinutes != null ? (
            <Badge variant="outline" className="gap-1">
              <Clock3 className="h-3 w-3 text-emerald-500" aria-hidden /> ~{estimatedMinutes} min
            </Badge>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          'relative mt-5 grid gap-6',
          hasSidebar && 'md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]',
        )}
      >
        {/* Animated outcomes checklist */}
        <div>
          <PanelLabel icon={<Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden />}>
            What you&apos;ll learn
          </PanelLabel>
          <motion.ul
            variants={reduceMotion ? undefined : listContainer}
            initial={reduceMotion ? false : 'hidden'}
            whileInView="show"
            viewport={{ once: true, margin: '-40px' }}
            className="mt-3 space-y-2.5"
          >
            {outcomeList.map((objective) => (
              <motion.li
                key={objective}
                variants={reduceMotion ? undefined : listItem}
                className="flex items-start gap-2.5"
              >
                <motion.span
                  variants={
                    reduceMotion
                      ? undefined
                      : {
                          hidden: { scale: 0 },
                          show: {
                            scale: 1,
                            transition: { type: 'spring', stiffness: 400, damping: 18 },
                          },
                        }
                  }
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-subtle text-success"
                  aria-hidden
                >
                  <Check className="h-3 w-3" strokeWidth={3} />
                </motion.span>
                <Text size="sm" className="text-foreground-secondary">
                  {objective}
                </Text>
              </motion.li>
            ))}
          </motion.ul>
        </div>

        {hasSidebar ? (
          <div className="space-y-5 md:border-l md:border-border/50 md:pl-6">
            {/* Skill chips */}
            {skillList.length > 0 ? (
              <div>
                <PanelLabel icon={<Sparkles className="h-3.5 w-3.5 text-violet-500" aria-hidden />}>
                  Skills you&apos;ll gain
                </PanelLabel>
                <motion.div
                  variants={reduceMotion ? undefined : listContainer}
                  initial={reduceMotion ? false : 'hidden'}
                  whileInView="show"
                  viewport={{ once: true, margin: '-40px' }}
                  className="mt-3 flex flex-wrap gap-1.5"
                >
                  {skillList.map((skill) => (
                    <motion.span
                      key={skill}
                      variants={reduceMotion ? undefined : chipItem}
                      className="rounded-full border border-primary/25 bg-primary/[0.07] px-3 py-1 text-caption font-medium text-foreground"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </motion.div>
              </div>
            ) : null}

            {/* Prerequisites */}
            {prereqList.length > 0 ? (
              <div>
                <PanelLabel icon={<BookOpen className="h-3.5 w-3.5 text-amber-500" aria-hidden />}>
                  Before you start
                </PanelLabel>
                <ul className="mt-3 space-y-2">
                  {prereqList.map((prereq) => (
                    <li key={prereq} className="flex items-start gap-2">
                      <span
                        className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500/70"
                        aria-hidden
                      />
                      <Text size="sm" className="text-foreground-secondary">
                        {prereq}
                      </Text>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {expectedOutcome ? (
              <div>
                <PanelLabel icon={<Target className="h-3.5 w-3.5 text-sky-500" aria-hidden />}>
                  Expected outcome
                </PanelLabel>
                <Text size="sm" className="mt-3 text-foreground-secondary">
                  {expectedOutcome}
                </Text>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
