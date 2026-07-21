import { motion, useReducedMotion } from 'framer-motion';
import { Badge, Button, ProgressBar, Text } from '@learnverse/ui';
import { Clock, Sparkles, Trophy, Zap } from 'lucide-react';
import { ASSETS, FLOATING_SNIPPETS, M01_L01_META } from '../data/m01-l01';
import { Typewriter } from './Typewriter';
import type { MasterLessonProgress } from '../store/master-lesson-progress';

const HERO_PHRASES = [
  'Learn by playing - not by memorizing.',
  'Write your first Python program today.',
  'From curiosity to print("Hello").',
];

export function MasterLessonHero({
  progress,
  onStart,
}: {
  progress: MasterLessonProgress;
  onStart: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const completion =
    Number(progress.quizPassed) + Number(progress.challengeDone) + Number(progress.projectDone);
  const pct = Math.round((completion / 3) * 100);

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden rounded-none border-b border-border bg-gradient-to-b from-slate-950 via-slate-900 to-background dark:from-[#060b14] dark:via-[#0a1220] dark:to-background">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(56,189,248,0.18),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(16,185,129,0.12),_transparent_45%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:48px_48px]" />

      {!reduceMotion
        ? FLOATING_SNIPPETS.map((snippet, i) => (
            <motion.code
              key={snippet}
              className="pointer-events-none absolute hidden rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-xs text-sky-100/80 backdrop-blur-md md:block"
              style={{
                left: `${8 + (i % 3) * 28}%`,
                top: `${18 + Math.floor(i / 3) * 22}%`,
              }}
              animate={{ y: [0, -12, 0], opacity: [0.35, 0.85, 0.35] }}
              transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}
            >
              {snippet}
            </motion.code>
          ))
        : null}

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col items-center justify-center px-4 py-16 text-center">
        <motion.img
          src={ASSETS.logo}
          alt="Python"
          className="mb-6 h-28 w-28 rounded-3xl shadow-[0_0_60px_rgba(56,189,248,0.35)]"
          initial={reduceMotion ? false : { scale: 0.8, opacity: 0 }}
          animate={
            reduceMotion
              ? { scale: 1, opacity: 1 }
              : { scale: 1, opacity: 1, rotate: [0, -3, 3, 0] }
          }
          transition={{ duration: reduceMotion ? 0 : 1.2 }}
        />

        <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
          <Badge variant="secondary">{M01_L01_META.moduleTitle}</Badge>
          <Badge variant="outline" className="border-sky-400/40 text-sky-200">
            {M01_L01_META.difficulty}
          </Badge>
          <Badge variant="outline" className="gap-1 border-amber-400/40 text-amber-200">
            <Clock className="h-3 w-3" /> {M01_L01_META.estimatedMinutes} min
          </Badge>
          <Badge variant="outline" className="gap-1 border-emerald-400/40 text-emerald-200">
            <Zap className="h-3 w-3" /> +{M01_L01_META.xpReward} XP
          </Badge>
        </div>

        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          {M01_L01_META.title}
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-sky-100/80">
          {reduceMotion ? HERO_PHRASES[0] : <Typewriter phrases={HERO_PHRASES} />}
        </p>

        <div className="mt-8 w-full max-w-md">
          <ProgressBar value={pct} label="Lesson quest progress" showValue />
          <Text size="sm" className="mt-2 text-sky-100/60">
            XP earned: {progress.xpEarned}
            {progress.badgeUnlocked ? ` · Badge: ${M01_L01_META.badgeName}` : ''}
          </Text>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" onClick={onStart} className="gap-2 shadow-lg shadow-sky-500/20">
            <Sparkles className="h-4 w-4" /> Start Learning
          </Button>
          {progress.badgeUnlocked ? (
            <Badge variant="success" className="gap-1 px-3 py-2">
              <Trophy className="h-3.5 w-3.5" /> {M01_L01_META.badgeName} unlocked
            </Badge>
          ) : null}
        </div>
      </div>
    </section>
  );
}
