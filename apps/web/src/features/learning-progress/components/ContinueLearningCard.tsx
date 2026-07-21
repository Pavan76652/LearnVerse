import { useMemo } from 'react';
import { Badge, Button, Heading, Text } from '@learnverse/ui';
import { XP_VALUES } from '@learnverse/utils';
import { ArrowRight, BookOpen, Clock3, Gauge, History, Play, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { getCatalogCourse } from '../../catalog/data/courses';
import { findNextLesson } from '../lib/next-lesson';
import { ProgressRing } from './dashboard-illustrations';
import { Press, Reveal } from './dashboard-motion';

export interface ContinueEnrollment {
  courseId: string;
  progressPct: number;
  updatedAt: string;
  course: {
    slug: string;
    title: string;
    subtitle?: string | null;
    difficulty?: string | null;
    estimatedMinutes?: number | null;
  };
}

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.max(0, Math.floor(diffMs / 60_000));
  if (minutes < 60) return minutes <= 1 ? 'just now' : `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

function formatTimeLeft(totalMinutes: number, progressPct: number): string {
  const remaining = Math.max(0, Math.round(totalMinutes * (1 - progressPct / 100)));
  if (remaining <= 0) return 'Almost done';
  if (remaining < 60) return `≈ ${remaining} min left`;
  const hours = Math.floor(remaining / 60);
  const mins = remaining % 60;
  return mins > 0 ? `≈ ${hours}h ${mins}m left` : `≈ ${hours}h left`;
}

/**
 * Premium "Continue learning" card — the primary action after the hero.
 * Course identity tile, current lesson, progress ring, time remaining,
 * XP reward, difficulty, and last-opened metadata with hover choreography.
 */
export function ContinueLearningCard({
  enrollment,
  otherEnrollments = [],
  className,
}: {
  enrollment: ContinueEnrollment | null;
  otherEnrollments?: ContinueEnrollment[];
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  const derived = useMemo(() => {
    if (!enrollment) return null;
    const slug = enrollment.course.slug;
    const catalog = getCatalogCourse(slug);
    const nextLesson = findNextLesson(slug);
    const courseTo = slug === 'python-complete' ? '/learn/python' : `/courses/${slug}`;
    const totalMinutes =
      enrollment.course.estimatedMinutes ?? (catalog ? catalog.durationHours * 60 : 0);
    return {
      accent: catalog?.accent ?? '#3B82F6',
      emoji: catalog?.emoji ?? '📘',
      difficulty: enrollment.course.difficulty ?? catalog?.difficulty ?? null,
      nextLesson,
      resumeTo: nextLesson?.to ?? courseTo,
      timeLeft: totalMinutes > 0 ? formatTimeLeft(totalMinutes, enrollment.progressPct) : null,
    };
  }, [enrollment]);

  if (!enrollment || !derived) {
    return (
      <Reveal
        index={1}
        hover
        className={`group relative overflow-hidden rounded-3xl border border-border/60 bg-surface/70 p-6 shadow-sm backdrop-blur-xl ${className ?? ''}`}
      >
        <div className="flex items-center gap-2">
          <Play className="h-4 w-4 text-primary" />
          <Text size="label" className="text-foreground-muted">
            Continue learning
          </Text>
        </div>
        <div className="mt-3 space-y-3">
          <Heading level={3}>Start your first course</Heading>
          <Text size="sm" className="text-foreground-secondary">
            The complete Python path is a great place to begin — interactive lessons, playground,
            and projects.
          </Text>
          <Press>
            <Button asChild size="sm" className="gap-1">
              <Link to="/learn/python">
                Start Python <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </Press>
        </div>
      </Reveal>
    );
  }

  const pct = Math.min(100, Math.round(Number(enrollment.progressPct)));

  return (
    <Reveal
      index={1}
      hover
      className={`group relative overflow-hidden rounded-3xl border border-border/60 bg-surface/70 p-6 shadow-sm backdrop-blur-xl transition-shadow duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 ${className ?? ''}`}
    >
      {/* Accent glow that breathes on hover */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-40 blur-3xl transition-opacity duration-300 group-hover:opacity-70"
        style={{ backgroundColor: `${derived.accent}55` }}
      />

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Play className="h-4 w-4 text-primary" />
          <Text size="label" className="text-foreground-muted">
            Continue learning
          </Text>
        </div>
        <Text size="sm" className="flex items-center gap-1 text-foreground-muted">
          <History className="h-3.5 w-3.5" aria-hidden /> {relativeTime(enrollment.updatedAt)}
        </Text>
      </div>

      {/* Course identity + progress ring */}
      <div className="mt-4 flex items-start gap-4">
        <motion.div
          aria-hidden
          whileHover={reduceMotion ? undefined : { scale: 1.06, rotate: -3 }}
          transition={{ type: 'spring', stiffness: 300, damping: 18 }}
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-4xl shadow-inner"
          style={{
            background: `linear-gradient(135deg, ${derived.accent}cc 0%, ${derived.accent}44 100%)`,
          }}
        >
          {derived.emoji}
        </motion.div>

        <div className="min-w-0 flex-1">
          <Heading level={3} className="line-clamp-2 leading-snug">
            {enrollment.course.title}
          </Heading>
          {derived.nextLesson ? (
            <Link
              to={derived.nextLesson.to}
              className="lv-focus-ring mt-1.5 flex items-center gap-1.5 rounded-lv text-body-sm text-foreground-secondary transition-colors hover:text-primary"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
              <span className="truncate">Up next: {derived.nextLesson.title}</span>
              <span className="shrink-0 text-foreground-muted">· {derived.nextLesson.minutes} min</span>
            </Link>
          ) : enrollment.course.subtitle ? (
            <Text size="sm" className="mt-1.5 truncate text-foreground-secondary">
              {enrollment.course.subtitle}
            </Text>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {derived.difficulty ? (
              <Badge variant="outline" className="gap-1 capitalize">
                <Gauge className="h-3 w-3 text-sky-500" /> {derived.difficulty}
              </Badge>
            ) : null}
            <Badge variant="outline" className="gap-1">
              <Zap className="h-3 w-3 text-amber-500" /> +{XP_VALUES.lessonComplete} XP per lesson
            </Badge>
            {derived.timeLeft ? (
              <Badge variant="outline" className="gap-1">
                <Clock3 className="h-3 w-3 text-emerald-500" /> {derived.timeLeft}
              </Badge>
            ) : null}
          </div>
        </div>

        <div className="hidden shrink-0 sm:block">
          <ProgressRing value={pct} size={76} strokeWidth={7} tone="sky">
            <span className="text-base font-bold tracking-tight">{pct}%</span>
          </ProgressRing>
        </div>
      </div>

      {/* Resume actions */}
      <div className="mt-4 flex flex-wrap gap-2">
        <Press className="flex-1 sm:flex-none">
          <Button asChild className="w-full gap-1 sm:w-auto">
            <Link to={derived.resumeTo}>
              Resume
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </Button>
        </Press>
        <Press>
          <Button asChild variant="outline">
            <Link to="/my-learning">My learning</Link>
          </Button>
        </Press>
      </div>

      {/* Other in-progress courses */}
      {otherEnrollments.length > 0 ? (
        <div className="mt-4 space-y-1.5 border-t border-border/60 pt-3">
          {otherEnrollments.slice(0, 2).map((e) => (
            <Link
              key={e.courseId}
              to={e.course.slug === 'python-complete' ? '/learn/python' : `/courses/${e.course.slug}`}
              className="lv-focus-ring flex items-center justify-between gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-background-subtle"
            >
              <span className="flex min-w-0 items-center gap-2">
                <BookOpen className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
                <Text size="sm" className="truncate">
                  {e.course.title}
                </Text>
              </span>
              <Text size="sm" className="shrink-0 text-foreground-muted">
                {Math.min(100, Math.round(Number(e.progressPct)))}%
              </Text>
            </Link>
          ))}
        </div>
      ) : null}
    </Reveal>
  );
}
