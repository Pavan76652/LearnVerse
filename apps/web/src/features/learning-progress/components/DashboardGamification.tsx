import type { ReactNode } from 'react';
import { Badge, Button, Heading, Text } from '@learnverse/ui';
import type {
  ChallengeItem,
  GamificationProfile,
  LeaderboardEntry,
  UserGoalItem,
} from '@learnverse/types';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Coins,
  Medal,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  AnimatedProgressBar,
  CountUp,
  EASE,
  Press,
  Reveal,
} from './dashboard-motion';
import { AchievementMedal } from './dashboard-illustrations';
import { XpHistoryPanel, useXpHistory } from '../../xp-engine';
import { LevelProgressRing } from '../../level-engine';
import { StreakEngineCard } from '../../streak-engine';
import { useStreakSnapshot } from '../hooks/use-progress';
import { missionPct } from '../lib/goal-progress';

const GLASS = 'border border-border/60 bg-surface/70 shadow-sm backdrop-blur-xl';

function challengePct(challenge: ChallengeItem) {
  const keys = Object.keys(challenge.target);
  if (keys.length === 0) return challenge.completed ? 100 : 0;
  const ratios = keys.map((k) => {
    const target = Math.max(1, Number(challenge.target[k] ?? 1));
    const progress = Number(challenge.progress[k] ?? 0);
    return Math.min(1, progress / target);
  });
  return Math.min(100, Math.round((ratios.reduce((a, b) => a + b, 0) / ratios.length) * 100));
}

function MissionCard({
  title,
  icon,
  goal,
  challenge,
  accent,
}: {
  title: string;
  icon: ReactNode;
  goal: UserGoalItem | null;
  challenge?: ChallengeItem | null;
  accent: string;
}) {
  const reduceMotion = useReducedMotion();
  const source = goal ?? null;
  const pct = source ? missionPct(source) : challenge ? challengePct(challenge) : 0;
  const done = source?.completed || challenge?.completed;

  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { y: -3 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className={`${GLASS} rounded-3xl p-5`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={accent}>{icon}</span>
          <Text size="label" className="text-foreground-muted">
            {title}
          </Text>
        </div>
        {done ? (
          <Badge variant="success" className="gap-1">
            <CheckCircle2 className="h-3 w-3" /> Done
          </Badge>
        ) : (
          <Badge variant="outline">{pct}%</Badge>
        )}
      </div>

      {source ? (
        <div className="mt-4 space-y-2.5">
          <AnimatedProgressBar
            label={`Lessons ${source.progressLessons}/${source.targetLessons}`}
            value={Math.min(100, (source.progressLessons / Math.max(1, source.targetLessons)) * 100)}
            delay={0.2}
          />
          <AnimatedProgressBar
            label={`Minutes ${source.progressMinutes}/${source.targetMinutes}`}
            value={Math.min(100, (source.progressMinutes / Math.max(1, source.targetMinutes)) * 100)}
            delay={0.3}
          />
          <AnimatedProgressBar
            label={`XP ${source.progressXp}/${source.targetXp}`}
            value={Math.min(100, (source.progressXp / Math.max(1, source.targetXp)) * 100)}
            delay={0.4}
          />
        </div>
      ) : challenge ? (
        <div className="mt-4 space-y-3">
          <Text className="font-medium leading-snug">{challenge.title}</Text>
          <Text size="sm" className="text-foreground-secondary">
            {challenge.description}
          </Text>
          <AnimatedProgressBar value={pct} showValue delay={0.25} />
          <Text size="sm" className="text-foreground-muted">
            Reward · +{challenge.xpReward} XP · +{challenge.coinReward} coins
          </Text>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <Text size="sm" className="text-foreground-secondary">
            Complete a lesson to unlock this mission.
          </Text>
          <Press>
            <Button asChild size="sm" variant="outline">
              <Link to="/learn/python">Start learning</Link>
            </Button>
          </Press>
        </div>
      )}
    </motion.div>
  );
}

export function DashboardGamification({
  profile,
  goals,
  challenges,
  leaderboard,
  recentBadges,
  recentAchievements,
}: {
  profile: GamificationProfile;
  goals: UserGoalItem[];
  challenges: ChallengeItem[];
  leaderboard: LeaderboardEntry[];
  recentBadges: Array<{ id: string; title: string; tier: string; earnedAt: string }>;
  recentAchievements: Array<{ id: string; title: string; unlockedAt: string }>;
  /** @deprecated Unused — streak board uses useStreakSnapshot. Kept for call-site compatibility. */
  activityDaily?: unknown;
}) {
  const reduceMotion = useReducedMotion();
  const xpHistory = useXpHistory(10);
  const streakQuery = useStreakSnapshot();
  const dailyGoal = goals.find((g) => g.period === 'daily') ?? null;
  const weeklyGoal = goals.find((g) => g.period === 'weekly') ?? null;
  const weeklyChallenge =
    challenges.find((c) => c.period === 'weekly' && !c.completed) ??
    challenges.find((c) => c.period === 'weekly') ??
    null;
  const preview = leaderboard.slice(0, 5);
  const badges = recentBadges.slice(0, 6);
  const achievements = recentAchievements.slice(0, 4);

  const tierTone = (tier: string): 'amber' | 'sky' | 'violet' | 'emerald' => {
    const t = tier.toLowerCase();
    if (t.includes('gold') || t.includes('legend')) return 'amber';
    if (t.includes('silver') || t.includes('pro')) return 'sky';
    if (t.includes('bronze') || t.includes('starter')) return 'emerald';
    return 'violet';
  };

  return (
    <Reveal index={0} inView className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-500" />
          <Heading level={2}>Gamification</Heading>
        </div>
        <Link to="/achievements" className="text-sm font-medium text-primary hover:underline">
          View all rewards
        </Link>
      </div>

      {/* XP · Level · Coins · XP Ring */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <motion.div
          whileHover={{ y: -3 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className={`${GLASS} relative overflow-hidden rounded-3xl p-5`}
        >
          <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-sky-500/15 blur-2xl" />
          <div className="flex items-center gap-2 text-foreground-muted">
            <Zap className="h-4 w-4 text-sky-500" />
            <Text size="label">Total XP</Text>
          </div>
          <Text className="mt-3 text-3xl font-bold tracking-tight">
            <CountUp value={profile.xpTotal} />
          </Text>
          <Text size="sm" className="mt-1 text-foreground-muted">
            Lifetime experience
          </Text>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className={`${GLASS} relative overflow-hidden rounded-3xl p-5`}
        >
          <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-amber-500/15 blur-2xl" />
          <div className="flex items-center gap-2 text-foreground-muted">
            <Trophy className="h-4 w-4 text-amber-500" />
            <Text size="label">Current level</Text>
          </div>
          <Text className="mt-3 text-3xl font-bold tracking-tight">
            <CountUp value={profile.level} format={(n) => String(n)} />
          </Text>
          <Text size="sm" className="mt-1 text-foreground-muted">
            Next unlock at level {profile.level + 1}
          </Text>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className={`${GLASS} relative overflow-hidden rounded-3xl p-5`}
        >
          <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-yellow-500/15 blur-2xl" />
          <div className="flex items-center gap-2 text-foreground-muted">
            <Coins className="h-4 w-4 text-yellow-500" />
            <Text size="label">Coins</Text>
          </div>
          <Text className="mt-3 text-3xl font-bold tracking-tight">
            <CountUp value={profile.coinsTotal} />
          </Text>
          <Text size="sm" className="mt-1 text-foreground-muted">
            Spend on rewards & boosts
          </Text>
        </motion.div>

        <motion.div
          whileHover={{ y: -3 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className={`${GLASS} flex items-center gap-4 rounded-3xl p-5`}
        >
          <LevelProgressRing xpTotal={profile.xpTotal} size={88} strokeWidth={9} />
          <div className="min-w-0">
            <Text size="label" className="text-foreground-muted">
              XP to next level
            </Text>
            <Text className="mt-1 font-semibold">
              <CountUp value={profile.xpToNextLevel.current} /> / {profile.xpToNextLevel.required}
            </Text>
            <Text size="sm" className="mt-1 text-foreground-muted">
              Keep stacking XP
            </Text>
          </div>
        </motion.div>
      </div>

      {/* Daily + Weekly missions */}
      <div className="grid gap-4 lg:grid-cols-2">
        <MissionCard
          title="Daily mission"
          icon={<Target className="h-4 w-4" />}
          goal={dailyGoal}
          accent="text-emerald-500"
        />
        <MissionCard
          title="Weekly mission"
          icon={<CalendarDays className="h-4 w-4" />}
          goal={weeklyGoal}
          challenge={weeklyGoal ? null : weeklyChallenge}
          accent="text-violet-500"
        />
      </div>

      {/* Streak board + Leaderboard preview */}
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {streakQuery.data ? (
            <StreakEngineCard streak={streakQuery.data} className="h-full" />
          ) : (
            <div className={`${GLASS} rounded-3xl p-5`}>
              <Text size="sm" className="text-foreground-muted">
                Loading streak…
              </Text>
            </div>
          )}
        </div>

        <motion.div
          whileHover={reduceMotion ? undefined : { y: -2 }}
          className={`${GLASS} rounded-3xl p-5 lg:col-span-2`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Medal className="h-4 w-4 text-primary" />
              <Text size="label" className="text-foreground-muted">
                Leaderboard
              </Text>
            </div>
            <Link to="/leaderboard" className="text-xs font-medium text-primary hover:underline">
              Full board
            </Link>
          </div>
          <div className="mt-3 space-y-2">
            {preview.length === 0 ? (
              <Text size="sm" className="text-foreground-muted">
                Leaderboard unlocks as learners earn XP.
              </Text>
            ) : (
              preview.map((entry, i) => (
                <motion.div
                  key={entry.userId}
                  initial={reduceMotion ? false : { opacity: 0, x: 8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.05 + i * 0.05, duration: 0.3, ease: EASE }}
                  className="flex items-center justify-between rounded-2xl border border-border/50 bg-background/40 px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        entry.rank === 1
                          ? 'bg-amber-500/20 text-amber-600'
                          : entry.rank === 2
                            ? 'bg-sky-500/15 text-sky-600'
                            : entry.rank === 3
                              ? 'bg-orange-500/15 text-orange-600'
                              : 'bg-background-subtle text-foreground-muted'
                      }`}
                    >
                      {entry.rank}
                    </span>
                    <Text className="truncate font-medium">{entry.displayName}</Text>
                  </div>
                  <Text size="sm" className="shrink-0 text-foreground-muted">
                    {entry.xpTotal.toLocaleString()} XP
                  </Text>
                </motion.div>
              ))
            )}
          </div>
          <Press className="mt-3 flex w-full">
            <Button asChild size="sm" variant="outline" className="w-full gap-1">
              <Link to="/leaderboard">
                Open leaderboard <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </Press>
        </motion.div>
      </div>

      {/* Achievement badges */}
      <motion.div whileHover={{ y: -2 }} className={`${GLASS} rounded-3xl p-5`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" />
            <Text size="label" className="text-foreground-muted">
              Achievement badges
            </Text>
          </div>
          <Link to="/achievements" className="text-xs font-medium text-primary hover:underline">
            All achievements
          </Link>
        </div>

        {badges.length === 0 && achievements.length === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-2 py-4 text-center">
            <div className="flex items-end gap-1 opacity-80">
              <AchievementMedal tone="sky" className="h-9 w-9 opacity-50" />
              <AchievementMedal tone="amber" className="h-12 w-12" />
              <AchievementMedal tone="violet" className="h-9 w-9 opacity-50" />
            </div>
            <Text size="sm" className="text-foreground-muted">
              Earn badges by completing lessons, quizzes, and streaks.
            </Text>
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {badges.map((badge, i) => (
              <motion.div
                key={badge.id}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05, duration: 0.35, ease: EASE }}
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-3 rounded-2xl border border-border/50 bg-background/40 p-3"
              >
                <AchievementMedal tone={tierTone(badge.tier)} className="h-11 w-11 shrink-0" />
                <div className="min-w-0">
                  <Text className="truncate font-medium">{badge.title}</Text>
                  <Text size="sm" className="capitalize text-foreground-muted">
                    {badge.tier} · {new Date(badge.earnedAt).toLocaleDateString()}
                  </Text>
                </div>
              </motion.div>
            ))}
            {achievements.map((item, i) => (
              <motion.div
                key={item.id}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (badges.length + i) * 0.05, duration: 0.35, ease: EASE }}
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-3 rounded-2xl border border-border/50 bg-background/40 p-3"
              >
                <AchievementMedal tone="violet" className="h-11 w-11 shrink-0" />
                <div className="min-w-0">
                  <Text className="truncate font-medium">{item.title}</Text>
                  <Text size="sm" className="text-foreground-muted">
                    Unlocked · {new Date(item.unlockedAt).toLocaleDateString()}
                  </Text>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      <XpHistoryPanel
        items={xpHistory.data ?? []}
        loading={xpHistory.isLoading}
        title="Recent XP"
        limit={8}
      />
    </Reveal>
  );
}
