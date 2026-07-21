import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Text,
  ThemeSwitcher,
  applyTheme,
  cn,
} from '@learnverse/ui';
import type { Theme } from '@learnverse/ui';
import type { GamificationProfile } from '@learnverse/types';
import { Flame, Zap } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { StreakFlame } from '../../streak-engine';
import { LevelProgressRing } from '../../level-engine';
import { CountUp } from '../../learning-progress/components/dashboard-motion';

export interface ProfileHeroProps {
  displayName: string;
  email: string;
  bio?: string | null;
  role: string;
  emailVerified: boolean;
  avatarUrl?: string | null;
  profile: GamificationProfile;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  onLogout: () => void;
  className?: string;
}

export function ProfileHero({
  displayName,
  email,
  bio,
  role,
  emailVerified,
  avatarUrl,
  profile,
  theme,
  onThemeChange,
  onLogout,
  className,
}: ProfileHeroProps) {
  const reduceMotion = useReducedMotion();
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        'relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-teal-500/12 via-surface/85 to-amber-500/10 p-6 shadow-sm backdrop-blur-xl sm:p-8',
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl dark:bg-teal-400/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl"
      />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative mx-auto sm:mx-0">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-teal-400/40 to-amber-400/30 blur-md" />
            <Avatar size="xl" className="relative h-24 w-24 ring-4 ring-surface sm:h-28 sm:w-28">
              <AvatarImage src={avatarUrl ?? undefined} alt={displayName} />
              <AvatarFallback className="text-xl font-semibold">{initials}</AvatarFallback>
            </Avatar>
            <span className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-surface text-caption font-bold shadow-sm">
              L{profile.level}
            </span>
          </div>

          <div className="min-w-0 text-center sm:text-left">
            <h1 className="text-h2 font-bold tracking-tight text-foreground sm:text-h1">
              {displayName}
            </h1>
            <Text size="sm" className="mt-1 text-foreground-secondary">
              {email}
            </Text>
            {bio ? (
              <Text size="sm" className="mt-2 max-w-lg text-foreground-muted">
                {bio}
              </Text>
            ) : null}
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <Badge variant="default">{role.replace('_', ' ')}</Badge>
              {emailVerified ? (
                <Badge variant="success">Verified</Badge>
              ) : (
                <Badge variant="warning">Unverified</Badge>
              )}
              <Badge variant="secondary" className="gap-1">
                <Zap className="h-3 w-3" aria-hidden />
                <CountUp value={profile.xpTotal} format={(n) => n.toLocaleString()} /> XP
              </Badge>
              <Badge variant="secondary" className="gap-1">
                <Flame className="h-3 w-3 text-orange-500" aria-hidden />
                <CountUp value={profile.streakCurrent} format={(n) => String(n)} /> day streak
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
          <div className="flex items-center gap-4 rounded-2xl border border-border/50 bg-background/40 px-4 py-3 dark:bg-black/20">
            <LevelProgressRing xpTotal={profile.xpTotal} size={88} strokeWidth={9} />
            <div>
              <Text size="caption" className="text-foreground-muted">
                Level
              </Text>
              <Text className="text-h4 font-bold tabular-nums">{profile.level}</Text>
              <Text size="caption" className="tabular-nums text-foreground-muted">
                {profile.xpToNextLevel.current}/{profile.xpToNextLevel.required} XP
              </Text>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-border/50 bg-background/40 px-4 py-3 dark:bg-black/20">
            <StreakFlame active={profile.streakCurrent > 0} size="md" />
            <div>
              <Text size="caption" className="text-foreground-muted">
                Streak
              </Text>
              <Text className="font-bold tabular-nums">
                {profile.streakCurrent}d
                <span className="ml-1 font-normal text-foreground-muted">
                  · best {profile.streakLongest}d
                </span>
              </Text>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-4">
        <Text size="caption" className="text-foreground-muted">
          {profile.lessonsCompleted} lessons · {profile.coursesCompleted} courses ·{' '}
          {profile.totalStudyMinutes}m studied
        </Text>
        <div className="flex gap-2">
          <ThemeSwitcher
            theme={theme}
            onThemeChange={(t) => {
              onThemeChange(t);
              applyTheme(t);
            }}
            variant="icon"
          />
          <Button variant="outline" size="sm" onClick={onLogout}>
            Sign out
          </Button>
        </div>
      </div>
    </motion.section>
  );
}
