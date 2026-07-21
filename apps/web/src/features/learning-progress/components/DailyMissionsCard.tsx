import { useMemo } from 'react';
import { Badge, Button, Text } from '@learnverse/ui';
import type { UserGoalItem } from '@learnverse/types';
import { XP_VALUES } from '@learnverse/utils';
import type { LucideIcon } from 'lucide-react';
import { BookOpen, Check, Clock3, Flame, Gift, Swords, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CountUp, EASE, Press, Reveal } from './dashboard-motion';
import { ProgressRing } from './dashboard-illustrations';

interface Mission {
  id: string;
  title: string;
  icon: LucideIcon;
  tone: string;
  /** 0–100 */
  pct: number;
  /** e.g. "2/3 lessons" */
  progressLabel: string;
  reward: string;
  done: boolean;
}

export interface DailyMissionsCardProps {
  dailyGoal: UserGoalItem | null;
  streakCurrent: number;
  rewardClaimed: boolean;
  nextReward: { xp: number; coins: number };
  onClaim: () => void;
  claimPending: boolean;
  className?: string;
}

function clampPct(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function buildMissions({
  dailyGoal,
  streakCurrent,
  rewardClaimed,
  nextReward,
}: Pick<DailyMissionsCardProps, 'dailyGoal' | 'streakCurrent' | 'rewardClaimed' | 'nextReward'>): Mission[] {
  const missions: Mission[] = [];

  if (dailyGoal) {
    missions.push({
      id: 'lessons',
      title:
        dailyGoal.targetLessons === 1
          ? 'Complete a lesson'
          : `Complete ${dailyGoal.targetLessons} lessons`,
      icon: BookOpen,
      tone: 'bg-sky-500/15 text-sky-500',
      pct: clampPct((dailyGoal.progressLessons / Math.max(1, dailyGoal.targetLessons)) * 100),
      progressLabel: `${dailyGoal.progressLessons}/${dailyGoal.targetLessons} lessons`,
      reward: `+${XP_VALUES.lessonComplete} XP each`,
      done: dailyGoal.progressLessons >= dailyGoal.targetLessons,
    });
    missions.push({
      id: 'minutes',
      title: `Study for ${dailyGoal.targetMinutes} minutes`,
      icon: Clock3,
      tone: 'bg-emerald-500/15 text-emerald-500',
      pct: clampPct((dailyGoal.progressMinutes / Math.max(1, dailyGoal.targetMinutes)) * 100),
      progressLabel: `${dailyGoal.progressMinutes}/${dailyGoal.targetMinutes} min`,
      reward: 'Goal bonus +25 XP',
      done: dailyGoal.progressMinutes >= dailyGoal.targetMinutes,
    });
    missions.push({
      id: 'xp',
      title: `Earn ${dailyGoal.targetXp} XP`,
      icon: Zap,
      tone: 'bg-amber-500/15 text-amber-500',
      pct: clampPct((dailyGoal.progressXp / Math.max(1, dailyGoal.targetXp)) * 100),
      progressLabel: `${dailyGoal.progressXp}/${dailyGoal.targetXp} XP`,
      reward: 'Level progress',
      done: dailyGoal.progressXp >= dailyGoal.targetXp,
    });
  }

  const activeToday = dailyGoal
    ? dailyGoal.progressLessons > 0 || dailyGoal.progressMinutes > 0 || dailyGoal.progressXp > 0
    : false;
  missions.push({
    id: 'streak',
    title: 'Maintain your streak',
    icon: Flame,
    tone: 'bg-orange-500/15 text-orange-500',
    pct: activeToday ? 100 : 0,
    progressLabel: streakCurrent > 0 ? `${streakCurrent}-day flame` : 'Start today',
    reward: `+${XP_VALUES.streakBonusPerDay} XP/day`,
    done: activeToday,
  });

  missions.push({
    id: 'chest',
    title: 'Claim the daily chest',
    icon: Gift,
    tone: 'bg-violet-500/15 text-violet-500',
    pct: rewardClaimed ? 100 : 0,
    progressLabel: rewardClaimed ? 'Opened' : 'Ready to open',
    reward: `+${nextReward.xp} XP · +${nextReward.coins} coins`,
    done: rewardClaimed,
  });

  return missions;
}

/** Animated check that pops in when a mission completes. */
function MissionStatus({ done, pct }: { done: boolean; pct: number }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {done ? (
        <motion.span
          key="done"
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 18 }}
          className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm shadow-emerald-500/40"
          role="img"
          aria-label="Mission complete"
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </motion.span>
      ) : (
        <motion.span
          key="pct"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="text-caption font-semibold text-foreground-muted"
        >
          {pct}%
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function MissionRow({ mission, index }: { mission: Mission; index: number }) {
  const reduceMotion = useReducedMotion();
  const Icon = mission.icon;

  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + index * 0.08, duration: 0.35, ease: EASE }}
      whileHover={reduceMotion ? undefined : { x: 3 }}
      className={`relative overflow-hidden rounded-2xl border p-3 transition-colors duration-300 ${
        mission.done
          ? 'border-emerald-500/30 bg-emerald-500/[0.07]'
          : 'border-border/60 bg-background/40 hover:border-border'
      }`}
    >
      {/* Completion sheen sweeps across when done */}
      {mission.done && !reduceMotion ? (
        <motion.div
          aria-hidden
          initial={{ x: '-120%' }}
          animate={{ x: '130%' }}
          transition={{ duration: 0.9, delay: 0.2 + index * 0.08, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-12 bg-gradient-to-r from-transparent via-emerald-400/20 to-transparent"
        />
      ) : null}

      <div className="flex items-center gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${mission.tone}`}
          aria-hidden
        >
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <Text size="sm" className={`truncate font-medium ${mission.done ? 'text-emerald-600 dark:text-emerald-400' : ''}`}>
              <span className="mr-1.5 text-caption font-semibold uppercase tracking-wide text-foreground-muted">
                M{index + 1}
              </span>
              {mission.title}
            </Text>
            <MissionStatus done={mission.done} pct={mission.pct} />
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-background-subtle">
            <motion.div
              className={`h-full rounded-full ${mission.done ? 'bg-emerald-500' : 'bg-primary'}`}
              initial={reduceMotion ? { width: `${mission.pct}%` } : { width: '0%' }}
              animate={{ width: `${mission.pct}%` }}
              transition={{ duration: reduceMotion ? 0 : 0.8, delay: 0.3 + index * 0.08, ease: EASE }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <Text size="sm" className="truncate text-foreground-muted">
              {mission.progressLabel}
            </Text>
            <Text size="sm" className="flex shrink-0 items-center gap-1 text-foreground-muted">
              <Gift className="h-3 w-3 text-violet-500" aria-hidden /> {mission.reward}
            </Text>
          </div>
        </div>
      </div>
    </motion.li>
  );
}

/**
 * Daily mission board — the day's goals presented as game missions with
 * progress fills, reward previews, and completion celebrations.
 */
export function DailyMissionsCard({
  dailyGoal,
  streakCurrent,
  rewardClaimed,
  nextReward,
  onClaim,
  claimPending,
  className,
}: DailyMissionsCardProps) {
  const missions = useMemo(
    () => buildMissions({ dailyGoal, streakCurrent, rewardClaimed, nextReward }),
    [dailyGoal, streakCurrent, rewardClaimed, nextReward],
  );
  const doneCount = missions.filter((m) => m.done).length;
  const overallPct = clampPct((doneCount / Math.max(1, missions.length)) * 100);
  const allDone = doneCount === missions.length;

  return (
    <Reveal
      index={2}
      hover
      className={`relative overflow-hidden rounded-3xl border border-border/60 bg-surface/70 p-6 shadow-sm backdrop-blur-xl ${className ?? ''}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Swords className="h-4 w-4 text-emerald-500" />
          <Text size="label" className="text-foreground-muted">
            Daily missions
          </Text>
        </div>
        <div className="flex items-center gap-2">
          {allDone ? (
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 16 }}
            >
              <Badge variant="success">All missions clear!</Badge>
            </motion.div>
          ) : (
            <Text size="sm" className="text-foreground-muted">
              {doneCount}/{missions.length} complete
            </Text>
          )}
          <ProgressRing value={overallPct} size={40} strokeWidth={4} tone="emerald">
            <span className="text-[10px] font-bold">
              <CountUp value={overallPct} format={(n) => String(n)} />%
            </span>
          </ProgressRing>
        </div>
      </div>

      {dailyGoal || missions.length > 0 ? (
        <ol className="mt-4 space-y-2">
          {missions.map((mission, i) => (
            <MissionRow key={mission.id} mission={mission} index={i} />
          ))}
        </ol>
      ) : null}

      {!dailyGoal ? (
        <Text size="sm" className="mt-3 text-foreground-secondary">
          Complete a lesson to unlock today&apos;s full mission board.
        </Text>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        {!rewardClaimed ? (
          <Press className="flex-1">
            <Button
              size="sm"
              variant="secondary"
              className="w-full gap-1"
              onClick={onClaim}
              disabled={claimPending}
              leftIcon={<Gift className="h-4 w-4" />}
            >
              Open daily chest · +{nextReward.xp} XP
            </Button>
          </Press>
        ) : (
          <Press className="flex-1">
            <Button asChild size="sm" variant="outline" className="w-full">
              <Link to="/learn/python">Keep the run going</Link>
            </Button>
          </Press>
        )}
      </div>
    </Reveal>
  );
}
