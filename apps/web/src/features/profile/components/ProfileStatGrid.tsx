import { Text, cn } from '@learnverse/ui';
import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  ClipboardCheck,
  Clock3,
  FolderKanban,
  GraduationCap,
  Target,
  Trophy,
  Award,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { CountUp } from '../../learning-progress/components/dashboard-motion';

export interface ProfileStatItem {
  label: string;
  value: number | string;
  hint?: string;
  icon: LucideIcon;
  tone: string;
}

export interface ProfileStatGridProps {
  stats: {
    enrolledCourses: number;
    completedCourses: number;
    completedLessons: number;
    totalTimeSpentSeconds: number;
    averageQuizScore: number;
    averageAssignmentScore: number;
    projectsCompleted: number;
    certificatesEarned: number;
  };
  overview?: {
    lessonProgressPct?: number;
    quizAccuracy?: number;
    xpTotal?: number;
    level?: number;
  };
  className?: string;
}

export function ProfileStatGrid({ stats, overview, className }: ProfileStatGridProps) {
  const reduceMotion = useReducedMotion();
  const studyHours = Math.round((stats.totalTimeSpentSeconds / 3600) * 10) / 10;

  const items: ProfileStatItem[] = [
    {
      label: 'Lessons done',
      value: stats.completedLessons,
      icon: BookOpen,
      tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/10',
    },
    {
      label: 'Courses',
      value: `${stats.completedCourses}/${stats.enrolledCourses}`,
      hint: 'completed / enrolled',
      icon: GraduationCap,
      tone: 'text-teal-600 dark:text-teal-400 bg-teal-500/10',
    },
    {
      label: 'Study time',
      value: studyHours,
      hint: 'hours',
      icon: Clock3,
      tone: 'text-violet-600 dark:text-violet-400 bg-violet-500/10',
    },
    {
      label: 'Quiz avg',
      value: overview?.quizAccuracy ?? stats.averageQuizScore,
      hint: '%',
      icon: Target,
      tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
    },
    {
      label: 'Assignments',
      value: stats.averageAssignmentScore,
      hint: '% avg',
      icon: ClipboardCheck,
      tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
    },
    {
      label: 'Projects',
      value: stats.projectsCompleted,
      icon: FolderKanban,
      tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/10',
    },
    {
      label: 'Lesson progress',
      value: overview?.lessonProgressPct ?? 0,
      hint: '%',
      icon: Trophy,
      tone: 'text-orange-600 dark:text-orange-400 bg-orange-500/10',
    },
    {
      label: 'Certificates',
      value: stats.certificatesEarned,
      icon: Award,
      tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10',
    },
  ];

  return (
    <section className={cn('space-y-3', className)}>
      <div>
        <Text className="font-semibold">Learning statistics</Text>
        <Text size="sm" className="text-foreground-muted">
          A snapshot of how far you&apos;ve come.
        </Text>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => (
          <motion.div
            key={item.label}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ delay: index * 0.04, duration: 0.3 }}
            className="rounded-2xl border border-border/60 bg-surface/80 p-4 shadow-sm backdrop-blur-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <Text size="caption" className="text-foreground-muted">
                {item.label}
              </Text>
              <span
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-xl',
                  item.tone,
                )}
              >
                <item.icon className="h-4 w-4" aria-hidden />
              </span>
            </div>
            <Text className="mt-2 text-h4 font-bold tabular-nums">
              {typeof item.value === 'number' ? (
                <CountUp value={item.value} format={(n) => String(Math.round(n * 10) / 10)} />
              ) : (
                item.value
              )}
              {item.hint && typeof item.value === 'number' ? (
                <span className="ml-1 text-body-sm font-normal text-foreground-muted">
                  {item.hint}
                </span>
              ) : null}
            </Text>
            {item.hint && typeof item.value === 'string' ? (
              <Text size="caption" className="text-foreground-muted">
                {item.hint}
              </Text>
            ) : null}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
