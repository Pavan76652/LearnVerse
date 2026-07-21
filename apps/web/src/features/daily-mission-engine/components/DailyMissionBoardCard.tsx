import { Badge, Button, Text } from '@learnverse/ui';
import type { DailyMissionBoard } from '@learnverse/types';
import { Gift, Swords } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CountUp, Press, Reveal } from '../../learning-progress/components/dashboard-motion';
import { ProgressRing } from '../../learning-progress/components/dashboard-illustrations';
import { DailyMissionCard } from './DailyMissionCard';

export interface DailyMissionBoardCardProps {
  board: DailyMissionBoard | null | undefined;
  rewardClaimed: boolean;
  nextReward: { xp: number; coins: number };
  onClaim: () => void;
  claimPending: boolean;
  className?: string;
}

/** Dashboard board for today's Daily Mission Engine missions + daily chest. */
export function DailyMissionBoardCard({
  board,
  rewardClaimed,
  nextReward,
  onClaim,
  claimPending,
  className,
}: DailyMissionBoardCardProps) {
  const missions = board?.missions ?? [];
  const doneCount = board?.completedCount ?? 0;
  const overallPct = board?.overallPercent ?? 0;
  const allDone = board?.allComplete ?? false;
  const resetsLabel = board?.resetsAt
    ? new Date(board.resetsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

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
              {doneCount}/{missions.length || 5} complete
            </Text>
          )}
          <ProgressRing value={overallPct} size={40} strokeWidth={4} tone="emerald">
            <span className="text-[10px] font-bold">
              <CountUp value={overallPct} format={(n) => String(n)} />%
            </span>
          </ProgressRing>
        </div>
      </div>

      {resetsLabel ? (
        <Text size="caption" className="mt-2 text-foreground-muted">
          Resets at {resetsLabel} UTC
        </Text>
      ) : null}

      {missions.length > 0 ? (
        <ol className="mt-4 space-y-2">
          {missions.map((mission, i) => (
            <DailyMissionCard key={mission.code} mission={mission} index={i} />
          ))}
        </ol>
      ) : (
        <Text size="sm" className="mt-3 text-foreground-secondary">
          Loading today&apos;s missions…
        </Text>
      )}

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
