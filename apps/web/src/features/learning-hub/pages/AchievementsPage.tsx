import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Badge, Container, Heading, Skeleton, Text } from '@learnverse/ui';
import { Sparkles, Trophy } from 'lucide-react';
import { AchievementCard } from '../../achievement-engine';
import { BadgeCard, getBadgeIcon, resolveBadgeAccentStyle } from '../../badge-engine';
import { useAchievements, useBadges } from '../../learning-progress/hooks/use-progress';
import { ProgressRing } from '../../learning-progress/components/dashboard-illustrations';
import { CountUp, EASE, Reveal } from '../../learning-progress/components/dashboard-motion';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';

const TIER_ORDER = ['bronze', 'silver', 'gold', 'platinum', 'diamond'];

function tierRank(tier: string): number {
  const index = TIER_ORDER.indexOf(tier.toLowerCase());
  return index === -1 ? TIER_ORDER.length : index;
}

export function AchievementsPage() {
  useDocumentTitle('Achievements');
  const reduceMotion = useReducedMotion();
  const achievementsQuery = useAchievements();
  const badgesQuery = useBadges();

  const isLoading = achievementsQuery.isLoading || badgesQuery.isLoading;
  const achievements = useMemo(() => achievementsQuery.data ?? [], [achievementsQuery.data]);
  const badges = useMemo(() => badgesQuery.data ?? [], [badgesQuery.data]);

  const { unlockedCount, earnedBadges, nextBadge, achievementPct, sortedBadges } =
    useMemo(() => {
      const unlocked = achievements.filter((a) => a.unlocked).length;
      const earned = badges.filter((b) => b.earned).length;
      const ordered = [...badges].sort((a, b) => {
        if (a.progress && b.progress && !a.earned && !b.earned) {
          return b.progress.percent - a.progress.percent;
        }
        return tierRank(a.tier) - tierRank(b.tier);
      });
      return {
        unlockedCount: unlocked,
        earnedBadges: earned,
        nextBadge: ordered.find((b) => !b.earned) ?? null,
        achievementPct:
          achievements.length > 0 ? Math.round((unlocked / achievements.length) * 100) : 0,
        sortedBadges: [...ordered.filter((b) => b.earned), ...ordered.filter((b) => !b.earned)],
      };
    }, [achievements, badges]);

  const sortedAchievements = useMemo(
    () => [...achievements.filter((a) => a.unlocked), ...achievements.filter((a) => !a.unlocked)],
    [achievements],
  );

  const nextBadgeAccent = nextBadge
    ? resolveBadgeAccentStyle(nextBadge.accent, nextBadge.tier)
    : null;
  const NextBadgeIcon = getBadgeIcon(nextBadge?.icon);

  return (
    <Container className="space-y-8 py-8">
      <Reveal
        index={0}
        className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-amber-500/10 via-surface/80 to-violet-500/10 p-6 shadow-sm backdrop-blur-xl sm:p-8"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-amber-400/15 blur-3xl"
        />
        <div className="relative flex flex-wrap items-center gap-6">
          <div className="min-w-0 flex-1">
            <Heading level={1} className="flex items-center gap-2">
              <Trophy className="h-7 w-7 text-amber-500" aria-hidden /> Achievements &amp; badges
            </Heading>
            <Text className="mt-2 text-foreground-secondary">
              Milestones you&apos;ve unlocked and badges earned on your learning journey.
            </Text>
            {!isLoading ? (
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="secondary">
                  <CountUp value={unlockedCount} format={(n) => String(n)} />
                  /{achievements.length} achievements
                </Badge>
                <Badge variant="secondary">
                  <CountUp value={earnedBadges} format={(n) => String(n)} />
                  /{badges.length} badges
                </Badge>
              </div>
            ) : null}
          </div>

          {!isLoading ? (
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex flex-col items-center gap-1">
                <ProgressRing value={achievementPct} size={84} strokeWidth={8} tone="amber">
                  <span className="text-lg font-bold tracking-tight">
                    <CountUp value={achievementPct} format={(n) => String(n)} />%
                  </span>
                </ProgressRing>
                <Text size="sm" className="text-foreground-muted">
                  Unlocked
                </Text>
              </div>

              {nextBadge && nextBadgeAccent ? (
                <div className="w-64 max-w-full rounded-2xl border border-border/60 bg-background/40 p-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-violet-500" aria-hidden />
                    <Text
                      size="sm"
                      className="text-caption font-semibold uppercase tracking-wide text-foreground-muted"
                    >
                      Next badge
                    </Text>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-background-subtle"
                      aria-hidden
                    >
                      <NextBadgeIcon className="h-5 w-5 opacity-40 grayscale" />
                    </span>
                    <span className="min-w-0">
                      <Text size="sm" className="truncate font-medium">
                        {nextBadge.title}
                      </Text>
                      <Text size="sm" className={`capitalize ${nextBadgeAccent.text}`}>
                        {nextBadge.tier} tier
                      </Text>
                    </span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-background-subtle">
                    <motion.div
                      className={`h-full rounded-full bg-gradient-to-r ${nextBadgeAccent.bar}`}
                      initial={
                        reduceMotion
                          ? { width: `${nextBadge.progress?.percent ?? 0}%` }
                          : { width: '0%' }
                      }
                      animate={{ width: `${nextBadge.progress?.percent ?? 0}%` }}
                      transition={{ duration: reduceMotion ? 0 : 1, delay: 0.4, ease: EASE }}
                    />
                  </div>
                  <Text size="sm" className="mt-1.5 text-foreground-muted">
                    {earnedBadges} of {badges.length} badges earned
                    {nextBadge.progress
                      ? ` · ${nextBadge.progress.current}/${nextBadge.progress.target}`
                      : null}
                  </Text>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </Reveal>

      {isLoading ? (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          role="status"
          aria-label="Loading achievements"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-3xl" />
          ))}
        </div>
      ) : (
        <>
          <section className="space-y-4">
            <Heading level={2}>Achievements</Heading>
            {achievements.length === 0 ? (
              <Text className="text-foreground-muted">No achievements available yet.</Text>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {sortedAchievements.map((item, index) => (
                  <AchievementCard key={item.id} item={item} index={index} />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <Heading level={2}>Badges</Heading>
            {badges.length === 0 ? (
              <Text className="text-foreground-muted">No badges available yet.</Text>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {sortedBadges.map((item, index) => (
                  <BadgeCard key={item.id} item={item} index={index} />
                ))}
              </div>
            )}
          </section>

          {unlockedCount === 0 && earnedBadges === 0 && achievements.length + badges.length > 0 ? (
            <div className="flex items-center gap-4 rounded-3xl border border-border/60 bg-surface/70 p-6 shadow-sm">
              <Trophy className="h-10 w-10 shrink-0 text-primary" aria-hidden />
              <div>
                <Text className="font-medium">Keep learning to unlock rewards</Text>
                <Text size="sm" className="text-foreground-muted">
                  Complete lessons, maintain streaks, and finish courses to earn achievements and
                  badges.
                </Text>
              </div>
            </div>
          ) : null}
        </>
      )}
    </Container>
  );
}
