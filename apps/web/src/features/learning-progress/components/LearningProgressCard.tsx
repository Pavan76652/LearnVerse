import { lazy, Suspense, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Badge, Button, Tabs, TabsContent, TabsList, TabsTrigger, Text } from '@learnverse/ui';
import type {
  AnalyticsPeriod,
  AnalyticsRange,
  MasteryLevel,
  StudentAnalytics,
} from '@learnverse/types';
import { BookOpen, Clock3, TrendingUp, Zap } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { PeriodTabs, RangeSelector } from './AnalyticsControls';
import { ProgressRing } from './dashboard-illustrations';
import { CountUp, EASE, Reveal } from './dashboard-motion';

const ActivityChart = lazy(() =>
  import('./charts/ActivityChart').then((m) => ({ default: m.ActivityChart })),
);
const XpTrendChart = lazy(() =>
  import('./charts/XpTrendChart').then((m) => ({ default: m.XpTrendChart })),
);
const CourseProgressChart = lazy(() =>
  import('./charts/CourseProgressChart').then((m) => ({ default: m.CourseProgressChart })),
);

const COURSE_BAR_COLORS = [
  'linear-gradient(90deg, #38bdf8, #6366f1)',
  'linear-gradient(90deg, #a78bfa, #8b5cf6)',
  'linear-gradient(90deg, #34d399, #10b981)',
  'linear-gradient(90deg, #fbbf24, #f59e0b)',
  'linear-gradient(90deg, #fb7185, #f43f5e)',
  'linear-gradient(90deg, #22d3ee, #0ea5e9)',
];

const MASTERY_STYLES: Record<MasteryLevel, { bar: string; badge: 'success' | 'warning' | 'error'; label: string }> = {
  strong: { bar: 'bg-emerald-500', badge: 'success', label: 'Strong' },
  learning: { bar: 'bg-amber-500', badge: 'warning', label: 'Learning' },
  weak: { bar: 'bg-rose-500', badge: 'error', label: 'Needs work' },
};

function ChartFallback({ height = 240 }: { height?: number }) {
  return (
    <div
      className="lv-skeleton-shimmer rounded-2xl"
      style={{ height }}
      role="status"
      aria-label="Loading chart"
    />
  );
}

function formatMinutes(total: number): string {
  if (total < 60) return `${total}m`;
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

/** Horizontal bar that fills from zero with a smooth eased sweep. */
function AnimatedBar({
  pct,
  delay,
  className,
  style,
}: {
  pct: number;
  delay: number;
  className?: string;
  style?: CSSProperties;
}) {
  const reduceMotion = useReducedMotion();
  const width = `${Math.max(0, Math.min(100, pct))}%`;
  return (
    <div className="h-2 overflow-hidden rounded-full bg-background-subtle">
      <motion.div
        className={`h-full rounded-full ${className ?? ''}`}
        style={style}
        initial={reduceMotion ? { width } : { width: '0%' }}
        animate={{ width }}
        transition={{ duration: reduceMotion ? 0 : 0.9, delay, ease: EASE }}
      />
    </div>
  );
}

/** Stat tile in the overview strip with a counting number. */
function StatTile({
  icon,
  label,
  value,
  suffix,
  index,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  suffix?: string;
  index: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + index * 0.08, duration: 0.35, ease: EASE }}
      className="flex min-w-0 flex-1 flex-col gap-1 rounded-2xl border border-border/60 bg-background/40 px-3 py-2.5"
    >
      <span className="flex items-center gap-1.5 text-caption font-semibold uppercase tracking-wide text-foreground-muted">
        {icon}
        {label}
      </span>
      <span className="text-lg font-bold tracking-tight">
        {value}
        {suffix ? <span className="ml-1 text-body-sm font-medium text-foreground-muted">{suffix}</span> : null}
      </span>
    </motion.div>
  );
}

/** Fade-and-rise wrapper so each tab's content animates in when selected. */
function TabReveal({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export interface LearningProgressCardProps {
  analytics: StudentAnalytics | undefined;
  /** True when the analytics query failed — shows a retryable error state. */
  isError?: boolean;
  onRetry?: () => void;
  range: AnalyticsRange;
  onRangeChange: (range: AnalyticsRange) => void;
  className?: string;
}

/**
 * Learning Progress command panel — overall completion ring, XP growth,
 * activity trends (daily/weekly/monthly), per-course animated bars, and
 * topic skill mastery, all in one animated card.
 */
export function LearningProgressCard({
  analytics,
  isError = false,
  onRetry,
  range,
  onRangeChange,
  className,
}: LearningProgressCardProps) {
  const [period, setPeriod] = useState<AnalyticsPeriod>('daily');

  const derived = useMemo(() => {
    if (!analytics) return null;
    const xpEarned = analytics.xpTrend.reduce((sum, p) => sum + p.xp, 0);
    const lessonsDone = analytics.activity.daily.reduce((sum, p) => sum + p.lessonsCompleted, 0);
    const skills = [...analytics.strongTopics, ...analytics.weakTopics]
      .sort((a, b) => b.avgScore - a.avgScore)
      .slice(0, 6);
    return {
      overallPct: Math.round(analytics.overview.courseProgressPct),
      xpEarned,
      lessonsDone,
      studyMinutes: analytics.overview.totalStudyMinutes,
      skills,
      courses: analytics.courseProgress.slice(0, 5),
      activityData:
        period === 'weekly'
          ? analytics.activity.weekly
          : period === 'monthly'
            ? analytics.activity.monthly
            : analytics.activity.daily,
    };
  }, [analytics, period]);

  return (
    <Reveal
      index={0}
      inView
      className={`rounded-3xl border border-border/60 bg-surface/70 p-6 shadow-sm backdrop-blur-xl ${className ?? ''}`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-sky-500" />
          <Text size="label" className="text-foreground-muted">
            Learning progress
          </Text>
        </div>
        <RangeSelector range={range} onRangeChange={onRangeChange} />
      </div>

      {isError && !derived ? (
        <div className="flex h-[280px] flex-col items-center justify-center gap-3 text-center">
          <Text size="sm" className="text-foreground-secondary">
            We couldn&apos;t load your analytics right now.
          </Text>
          {onRetry ? (
            <Button size="sm" variant="outline" onClick={onRetry}>
              Try again
            </Button>
          ) : null}
        </div>
      ) : !derived ? (
        <ChartFallback height={320} />
      ) : (
        <>
          {/* Overview strip: overall ring + counting stats */}
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3">
              <ProgressRing value={derived.overallPct} size={72} strokeWidth={7} tone="sky">
                <span className="text-base font-bold tracking-tight">
                  <CountUp value={derived.overallPct} format={(n) => String(n)} />%
                </span>
              </ProgressRing>
              <div>
                <Text size="sm" className="font-medium">
                  Overall completion
                </Text>
                <Text size="sm" className="text-foreground-muted">
                  Across all courses
                </Text>
              </div>
            </div>
            <div className="flex min-w-0 flex-1 flex-wrap gap-2">
              <StatTile
                index={0}
                icon={<Zap className="h-3.5 w-3.5 text-amber-500" aria-hidden />}
                label="XP growth"
                value={<CountUp value={derived.xpEarned} />}
                suffix="XP"
              />
              <StatTile
                index={1}
                icon={<BookOpen className="h-3.5 w-3.5 text-sky-500" aria-hidden />}
                label="Lessons"
                value={<CountUp value={derived.lessonsDone} />}
              />
              <StatTile
                index={2}
                icon={<Clock3 className="h-3.5 w-3.5 text-emerald-500" aria-hidden />}
                label="Study time"
                value={formatMinutes(derived.studyMinutes)}
              />
            </div>
          </div>

          <Tabs defaultValue="activity">
            <TabsList className="flex-wrap">
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="xp">XP growth</TabsTrigger>
              <TabsTrigger value="courses">Courses</TabsTrigger>
              <TabsTrigger value="skills">Skills</TabsTrigger>
            </TabsList>

            {/* Daily / weekly / monthly activity trend */}
            <TabsContent value="activity">
              <TabReveal>
                <Suspense fallback={<ChartFallback />}>
                  <PeriodTabs period={period} onPeriodChange={setPeriod}>
                    <ActivityChart data={derived.activityData} />
                  </PeriodTabs>
                </Suspense>
              </TabReveal>
            </TabsContent>

            {/* XP earned over the selected range */}
            <TabsContent value="xp">
              <TabReveal>
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant="outline" className="gap-1">
                    <Zap className="h-3 w-3 text-amber-500" /> +
                    <CountUp value={derived.xpEarned} /> XP this period
                  </Badge>
                </div>
                <Suspense fallback={<ChartFallback height={220} />}>
                  <XpTrendChart data={analytics!.xpTrend} />
                </Suspense>
              </TabReveal>
            </TabsContent>

            {/* Per-course animated progress bars + share donut */}
            <TabsContent value="courses">
              <TabReveal>
                {derived.courses.length === 0 ? (
                  <div className="flex h-[220px] items-center justify-center text-body-sm text-foreground-muted">
                    Enroll in a course to see progress here.
                  </div>
                ) : (
                  <div className="grid items-center gap-4 lg:grid-cols-[1fr_220px]">
                    <ol className="space-y-3">
                      {derived.courses.map((course, i) => {
                        const pct = Math.min(100, Math.round(course.progressPct));
                        return (
                          <li key={course.courseId}>
                            <div className="mb-1 flex items-baseline justify-between gap-2">
                              <Text size="sm" className="truncate font-medium">
                                {course.courseTitle}
                              </Text>
                              <Text size="sm" className="shrink-0 text-foreground-muted">
                                {course.lessonsCompleted}/{course.totalLessons} lessons ·{' '}
                                <span className="font-semibold text-foreground">
                                  <CountUp value={pct} format={(n) => String(n)} delay={0.2 + i * 0.1} />%
                                </span>
                              </Text>
                            </div>
                            <AnimatedBar
                              pct={pct}
                              delay={0.2 + i * 0.1}
                              style={{ background: COURSE_BAR_COLORS[i % COURSE_BAR_COLORS.length] }}
                            />
                          </li>
                        );
                      })}
                    </ol>
                    <div className="hidden lg:block">
                      <Suspense fallback={<ChartFallback height={220} />}>
                        <CourseProgressChart courses={analytics!.courseProgress} height={220} />
                      </Suspense>
                    </div>
                  </div>
                )}
              </TabReveal>
            </TabsContent>

            {/* Topic mastery bars */}
            <TabsContent value="skills">
              <TabReveal>
                {derived.skills.length === 0 ? (
                  <div className="flex h-[220px] items-center justify-center text-center text-body-sm text-foreground-muted">
                    Take quizzes and assignments to build your skill map.
                  </div>
                ) : (
                  <ol className="space-y-3">
                    {derived.skills.map((skill, i) => {
                      const styleFor = MASTERY_STYLES[skill.masteryLevel];
                      const pct = Math.round(skill.avgScore);
                      return (
                        <li key={skill.topicId}>
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="flex min-w-0 items-center gap-2">
                              <Text size="sm" className="truncate font-medium">
                                {skill.topicTitle}
                              </Text>
                              <Badge variant={styleFor.badge} className="shrink-0">
                                {styleFor.label}
                              </Badge>
                            </span>
                            <Text size="sm" className="shrink-0 text-foreground-muted">
                              {skill.attempts} {skill.attempts === 1 ? 'attempt' : 'attempts'} ·{' '}
                              <span className="font-semibold text-foreground">
                                <CountUp value={pct} format={(n) => String(n)} delay={0.2 + i * 0.08} />%
                              </span>
                            </Text>
                          </div>
                          <AnimatedBar pct={pct} delay={0.2 + i * 0.08} className={styleFor.bar} />
                        </li>
                      );
                    })}
                  </ol>
                )}
              </TabReveal>
            </TabsContent>
          </Tabs>
        </>
      )}
    </Reveal>
  );
}
