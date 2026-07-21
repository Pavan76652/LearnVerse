import { Badge, Button, Heading, Text } from '@learnverse/ui';
import type { GamificationProfile, UserGoalItem } from '@learnverse/types';
import { Flame, Play, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { CountUp, EASE, Press } from './dashboard-motion';
import { ProgressRing } from './dashboard-illustrations';

interface ContinueTarget {
  title: string;
  to: string;
}

interface DailyRewardInfo {
  claimedToday: boolean;
  streakDay: number;
  nextReward: { xp: number; coins: number };
}

export interface DashboardHeroProps {
  firstName: string;
  profile: GamificationProfile;
  dailyReward: DailyRewardInfo;
  dailyGoal: UserGoalItem | null;
  continueTarget: ContinueTarget | null;
  onClaim: () => void;
  claimPending: boolean;
}

function greetingForNow() {
  const hour = new Date().getHours();
  if (hour < 5) return 'Good evening';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Calm V1 dashboard hero — greeting, key stats, one primary CTA.
 * Claim/mission detail lives on the mission card below.
 */
export function DashboardHero({
  firstName,
  profile,
  continueTarget,
}: DashboardHeroProps) {
  const reduceMotion = useReducedMotion();
  const xpPct = Math.min(100, Math.round(profile.xpToNextLevel.progress ?? 0));

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="rounded-lv-2xl border border-border/70 bg-surface p-6 sm:p-8"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-3">
          <p className="text-caption font-medium text-foreground-muted">{greetingForNow()}</p>
          <Heading level={1} className="tracking-tight">
            Hi, {firstName}
          </Heading>
          <Text className="max-w-md text-foreground-secondary">
            {continueTarget
              ? `Continue with ${continueTarget.title}.`
              : 'Pick a course and start your next lesson.'}
          </Text>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Badge variant="outline" className="gap-1.5 font-normal">
              <Zap className="h-3.5 w-3.5 text-foreground-muted" aria-hidden />
              <CountUp value={profile.xpTotal} /> XP
            </Badge>
            <Badge variant="outline" className="gap-1.5 font-normal">
              <Flame className="h-3.5 w-3.5 text-foreground-muted" aria-hidden />
              <CountUp value={profile.streakCurrent} format={(n) => String(n)} />
              -day streak
            </Badge>
            <Badge variant="outline" className="font-normal">
              Level {profile.level}
            </Badge>
          </div>

          <div className="pt-2">
            <Press>
              <Button asChild size="md" className="gap-2">
                <Link to={continueTarget?.to ?? '/courses'}>
                  <Play className="h-4 w-4" aria-hidden />
                  {continueTarget ? 'Continue learning' : 'Browse courses'}
                </Link>
              </Button>
            </Press>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-4 self-start sm:self-center">
          <ProgressRing value={xpPct} size={88} strokeWidth={6} tone="sky">
            <span className="text-center">
              <span className="block text-caption text-foreground-muted">Level</span>
              <span className="block text-body font-semibold tabular-nums">{profile.level}</span>
            </span>
          </ProgressRing>
        </div>
      </div>
    </motion.section>
  );
}
