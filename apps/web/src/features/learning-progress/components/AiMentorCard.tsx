import { useMemo } from 'react';
import { Heading, Text } from '@learnverse/ui';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  BookOpen,
  Flame,
  HelpCircle,
  Lightbulb,
  ListChecks,
  MessageCircleQuestion,
  Sparkles,
  TerminalSquare,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { MentorIllustration } from './dashboard-illustrations';
import { EASE, Reveal } from './dashboard-motion';
import { findNextLesson } from '../lib/next-lesson';

const TIPS = [
  'Name variables after what they hold — future you will thank present you.',
  'Read error messages bottom-up: the last line usually names the real problem.',
  'f-strings beat concatenation: f"Hi {name}" is cleaner than "Hi " + name.',
  'A list holds order, a set holds uniqueness, a dict holds meaning.',
  'When a loop feels confusing, print the variable every iteration.',
  'Functions should do one thing. If you need "and" to describe it, split it.',
  'enumerate(items) gives you the index and the value — no counters needed.',
  'Slicing is a superpower: text[::-1] reverses a string in one move.',
  'try/except is a safety net, not a blindfold — catch specific errors.',
  'Write the test case in your head before you write the code.',
  'Small commits, small functions, small steps — momentum beats marathons.',
  'If you copy-paste code twice, it wants to become a function.',
] as const;

function greetingForHour(hour: number): string {
  if (hour < 5) return 'Burning the midnight oil';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function motivationFor(streak: number): string {
  if (streak >= 14) return `${streak} days straight — you're not learning Python anymore, you're mastering it.`;
  if (streak >= 7) return `A full week of showing up. That ${streak}-day flame is how experts are made.`;
  if (streak >= 3) return `${streak} days in a row — consistency is quietly compounding for you.`;
  if (streak >= 1) return 'Every streak starts with one day. You already have it — protect it today.';
  return 'The best day to start was yesterday. The second best is right now.';
}

interface QuickAction {
  label: string;
  to: string;
  icon: LucideIcon;
  tone: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  { label: 'Explain concept', to: '/ai-tutor', icon: Lightbulb, tone: 'text-amber-500' },
  { label: 'Generate quiz', to: '/ai-tutor', icon: ListChecks, tone: 'text-emerald-500' },
  { label: 'Open playground', to: '/playground/python', icon: TerminalSquare, tone: 'text-sky-500' },
  { label: 'Ask question', to: '/ai-tutor', icon: MessageCircleQuestion, tone: 'text-violet-500' },
];

export interface AiMentorCardProps {
  firstName: string;
  streakCurrent: number;
  /** Slug of the course in progress, used to suggest the next lesson. */
  courseSlug?: string | null;
  className?: string;
}

/**
 * AI Mentor card — a personal mentor presence on the dashboard with a
 * greeting, suggested next lesson, daily tip, motivation, and quick actions.
 * Intentionally not a chat interface.
 */
export function AiMentorCard({ firstName, streakCurrent, courseSlug, className }: AiMentorCardProps) {
  const reduceMotion = useReducedMotion();

  const { greeting, tip, motivation, nextLesson } = useMemo(() => {
    const now = new Date();
    const dayOfYear = Math.floor(
      (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86_400_000,
    );
    return {
      greeting: greetingForHour(now.getHours()),
      tip: TIPS[dayOfYear % TIPS.length]!,
      motivation: motivationFor(streakCurrent),
      nextLesson: courseSlug ? findNextLesson(courseSlug) : null,
    };
  }, [streakCurrent, courseSlug]);

  return (
    <Reveal
      index={3}
      hover
      className={`relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-violet-500/15 via-surface/80 to-sky-500/10 p-6 shadow-sm backdrop-blur-xl ${className ?? ''}`}
    >
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-violet-500/15 blur-3xl" aria-hidden />

      <div className="relative flex h-full flex-col gap-4">
        {/* Header: label + presence dot */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-500" aria-hidden />
            <Text size="label" className="text-foreground-muted">
              AI Mentor
            </Text>
          </div>
          <span className="flex items-center gap-1.5 text-caption font-medium text-emerald-500">
            <span className="relative flex h-2 w-2" aria-hidden>
              {!reduceMotion ? (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              ) : null}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Online
          </span>
        </div>

        {/* Mentor + greeting */}
        <div className="flex items-center gap-3">
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className="h-16 w-16 shrink-0"
            aria-hidden
          >
            <MentorIllustration className="h-full w-full" />
          </motion.div>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25, duration: 0.4, ease: EASE }}
            className="min-w-0"
          >
            <Heading level={3} className="leading-snug">
              {greeting}, {firstName}!
            </Heading>
            <Text size="sm" className="text-foreground-secondary">
              I&apos;ve lined up your next step.
            </Text>
          </motion.div>
        </div>

        {/* Suggested next lesson */}
        {nextLesson ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.4, ease: EASE }}
          >
            <Link
              to={nextLesson.to}
              className="lv-focus-ring group flex items-center gap-2.5 rounded-2xl border border-primary/25 bg-primary/[0.06] px-3 py-2.5 transition-colors hover:border-primary/45 hover:bg-primary/10"
            >
              <BookOpen className="h-4 w-4 shrink-0 text-primary" aria-hidden />
              <span className="min-w-0 flex-1">
                <Text size="sm" className="text-caption font-semibold uppercase tracking-wide text-foreground-muted">
                  Suggested next
                </Text>
                <Text size="sm" className="truncate font-medium">
                  {nextLesson.title}
                </Text>
              </span>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-primary transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </motion.div>
        ) : null}

        {/* Today's tip */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.4, ease: EASE }}
          className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] px-3 py-2.5"
        >
          <div className="flex items-center gap-1.5">
            <Lightbulb className="h-3.5 w-3.5 text-amber-500" aria-hidden />
            <Text size="sm" className="text-caption font-semibold uppercase tracking-wide text-foreground-muted">
              Today&apos;s tip
            </Text>
          </div>
          <Text size="sm" className="mt-1 text-foreground-secondary">
            {tip}
          </Text>
        </motion.div>

        {/* Motivation */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.4, ease: EASE }}
          className="flex items-start gap-1.5"
        >
          <Flame className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-500" aria-hidden />
          <Text size="sm" className="italic text-foreground-secondary">
            {motivation}
          </Text>
        </motion.div>

        {/* Quick actions */}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-1 md:grid-cols-4 xl:grid-cols-2">
          {QUICK_ACTIONS.map((action, i) => {
            const Icon = action.icon;
            return (
              <motion.div
                key={action.label}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.06, duration: 0.35, ease: EASE }}
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              >
                <Link
                  to={action.to}
                  className="lv-focus-ring flex h-full flex-col items-start gap-1.5 rounded-2xl border border-border/60 bg-background/50 px-3 py-2.5 transition-colors hover:border-violet-400/40 hover:bg-background-subtle"
                >
                  <Icon className={`h-4 w-4 ${action.tone}`} aria-hidden />
                  <Text size="sm" className="font-medium leading-tight">
                    {action.label}
                  </Text>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <Link
          to="/learn/recommendations"
          className="lv-focus-ring flex items-center justify-center gap-1 rounded-lv text-body-sm text-foreground-muted transition-colors hover:text-primary"
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden /> See all AI recommendations
        </Link>
      </div>
    </Reveal>
  );
}
