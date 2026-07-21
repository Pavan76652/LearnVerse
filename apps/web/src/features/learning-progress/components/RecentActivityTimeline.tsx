import { useMemo } from 'react';
import { Button, Text } from '@learnverse/ui';
import type { ActivityTrendPoint } from '@learnverse/types';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Award,
  BookOpen,
  GraduationCap,
  History,
  ListChecks,
  Play,
  Rocket,
  Trophy,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { EmptyStateIllustration } from './dashboard-illustrations';
import { EASE, Press, Reveal } from './dashboard-motion';

interface TimelineEvent {
  id: string;
  at: string;
  icon: LucideIcon;
  /** Icon chip background/text classes. */
  tone: string;
  /** Timeline dot ring color. */
  ring: string;
  title: string;
  detail?: string;
  xp?: number;
  to?: string;
}

export interface RecentActivityTimelineProps {
  activityDaily: ActivityTrendPoint[];
  badges: Array<{ id: string; title: string; tier: string; earnedAt: string }>;
  achievements: Array<{ id: string; title: string; unlockedAt: string | null }>;
  certificates: Array<{ id: string; title: string; courseTitle?: string; issuedAt: string }>;
  continuePoints: Array<{
    courseId: string;
    title: string;
    progressPct: number;
    updatedAt: string;
    to: string;
  }>;
  className?: string;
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

function buildEvents({
  activityDaily,
  badges,
  achievements,
  certificates,
  continuePoints,
}: Omit<RecentActivityTimelineProps, 'className'>): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  for (const b of badges) {
    events.push({
      id: `badge-${b.id}`,
      at: b.earnedAt,
      icon: Award,
      tone: 'bg-violet-500/15 text-violet-500',
      ring: 'ring-violet-500/40',
      title: `Badge unlocked · ${b.title}`,
      detail: `${b.tier} tier`,
    });
  }

  for (const a of achievements) {
    events.push({
      id: `ach-${a.id}`,
      at: a.unlockedAt ?? new Date().toISOString(),
      icon: Trophy,
      tone: 'bg-amber-500/15 text-amber-500',
      ring: 'ring-amber-500/40',
      title: `Achievement · ${a.title}`,
    });
  }

  for (const c of certificates) {
    events.push({
      id: `cert-${c.id}`,
      at: c.issuedAt,
      icon: GraduationCap,
      tone: 'bg-emerald-500/15 text-emerald-500',
      ring: 'ring-emerald-500/40',
      title: `Certificate earned · ${c.title}`,
      detail: c.courseTitle,
    });
  }

  for (const cp of continuePoints.slice(0, 3)) {
    events.push({
      id: `continue-${cp.courseId}`,
      at: cp.updatedAt,
      icon: Play,
      tone: 'bg-sky-500/15 text-sky-500',
      ring: 'ring-sky-500/40',
      title: `Continue point · ${cp.title}`,
      detail: `Saved at ${Math.min(100, Math.round(cp.progressPct))}%`,
      to: cp.to,
    });
  }

  // Study sessions from daily activity, most recent active days first.
  const activeDays = [...activityDaily].reverse().filter((d) => d.active);
  for (const day of activeDays.slice(0, 5)) {
    if (day.lessonsCompleted > 0) {
      events.push({
        id: `lessons-${day.date}`,
        at: day.date,
        icon: BookOpen,
        tone: 'bg-sky-500/15 text-sky-500',
        ring: 'ring-sky-500/40',
        title:
          day.lessonsCompleted === 1
            ? 'Completed a lesson'
            : `Completed ${day.lessonsCompleted} lessons`,
        xp: day.xpEarned > 0 ? day.xpEarned : undefined,
      });
    } else if (day.xpEarned > 0) {
      events.push({
        id: `xp-${day.date}`,
        at: day.date,
        icon: Zap,
        tone: 'bg-amber-500/15 text-amber-500',
        ring: 'ring-amber-500/40',
        title: `Earned ${day.xpEarned} XP`,
      });
    }
    if (day.quizzesTaken > 0) {
      events.push({
        id: `quiz-${day.date}`,
        at: day.date,
        icon: ListChecks,
        tone: 'bg-rose-500/15 text-rose-500',
        ring: 'ring-rose-500/40',
        title: day.quizzesTaken === 1 ? 'Quiz completed' : `${day.quizzesTaken} quizzes completed`,
        detail: `Score ${Math.round(day.quizAccuracy)}%`,
      });
    }
    if (day.projectsCompleted > 0) {
      events.push({
        id: `project-${day.date}`,
        at: day.date,
        icon: Rocket,
        tone: 'bg-emerald-500/15 text-emerald-500',
        ring: 'ring-emerald-500/40',
        title:
          day.projectsCompleted === 1
            ? 'Project finished'
            : `${day.projectsCompleted} projects finished`,
      });
    }
  }

  return events
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 8);
}

function TimelineRow({ event, index }: { event: TimelineEvent; index: number }) {
  const reduceMotion = useReducedMotion();
  const Icon = event.icon;

  const body = (
    <>
      <motion.span
        initial={reduceMotion ? false : { scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ type: 'spring', stiffness: 340, damping: 18, delay: 0.15 + index * 0.08 }}
        className={`relative z-10 h-9 w-9 shrink-0 rounded-full bg-surface ring-2 ${event.ring}`}
        aria-hidden
      >
        <span
          className={`flex h-full w-full items-center justify-center rounded-full ${event.tone}`}
        >
          <Icon className="h-4 w-4" />
        </span>
      </motion.span>
      <motion.span
        initial={reduceMotion ? false : { opacity: 0, x: 14 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2 + index * 0.08, duration: 0.35, ease: EASE }}
        className="flex min-w-0 flex-1 items-center justify-between gap-2 py-1"
      >
        <span className="min-w-0">
          <Text size="sm" className="truncate font-medium">
            {event.title}
          </Text>
          <span className="flex items-center gap-1.5">
            {event.detail ? (
              <Text size="sm" className="truncate text-foreground-muted">
                {event.detail}
              </Text>
            ) : null}
            {event.xp ? (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-caption font-semibold text-amber-600 dark:text-amber-400">
                <Zap className="h-3 w-3" aria-hidden /> +{event.xp} XP
              </span>
            ) : null}
          </span>
        </span>
        <Text size="sm" className="shrink-0 text-foreground-muted">
          {relativeTime(event.at)}
        </Text>
      </motion.span>
    </>
  );

  const rowClass =
    'relative flex items-start gap-3 rounded-2xl px-2 py-1.5 transition-colors hover:bg-background-subtle';

  return (
    <li>
      {event.to ? (
        <Link to={event.to} className={`lv-focus-ring ${rowClass}`}>
          {body}
        </Link>
      ) : (
        <div className={rowClass}>{body}</div>
      )}
    </li>
  );
}

/**
 * Recent Activity as an animated vertical timeline — lessons, XP, quizzes,
 * projects, badges, certificates, and continue points on one gradient rail.
 */
export function RecentActivityTimeline({
  activityDaily,
  badges,
  achievements,
  certificates,
  continuePoints,
  className,
}: RecentActivityTimelineProps) {
  const reduceMotion = useReducedMotion();
  const events = useMemo(
    () => buildEvents({ activityDaily, badges, achievements, certificates, continuePoints }),
    [activityDaily, badges, achievements, certificates, continuePoints],
  );

  return (
    <Reveal
      index={1}
      inView
      className={`rounded-3xl border border-border/60 bg-surface/70 p-6 shadow-sm backdrop-blur-xl ${className ?? ''}`}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-orange-500" />
          <Text size="label" className="text-foreground-muted">
            Recent activity
          </Text>
        </div>
        <Link
          to="/achievements"
          className="lv-focus-ring rounded-lv text-sm font-medium text-primary hover:underline"
        >
          View all
        </Link>
      </div>

      {events.length > 0 ? (
        <div className="relative">
          {/* Gradient rail that grows downward as the timeline reveals */}
          <motion.div
            aria-hidden
            initial={reduceMotion ? false : { scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
            className="absolute bottom-3 left-[25px] top-3 w-0.5 origin-top rounded-full bg-gradient-to-b from-sky-400/60 via-violet-400/40 to-transparent"
          />
          <ol className="space-y-1">
            {events.map((event, i) => (
              <TimelineRow key={event.id} event={event} index={i} />
            ))}
          </ol>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <EmptyStateIllustration className="w-44" />
          <Text size="sm" className="text-foreground-secondary">
            Complete lessons, quizzes, and projects — your journey will appear here as a timeline.
          </Text>
          <Press className="inline-flex">
            <Button asChild size="sm" className="gap-1">
              <Link to="/courses">
                Explore courses <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </Press>
        </div>
      )}
    </Reveal>
  );
}
