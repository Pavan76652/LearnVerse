import type { ReactNode } from 'react';
import { Badge, Button, Text } from '@learnverse/ui';
import { Check, Coins, Trophy, Zap } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CountUp, Pressable } from '../../lib/motion';

export interface XpRewardPanelProps {
  xp: number;
  coins?: number;
  /** Marks the reward as already collected. */
  claimed?: boolean;
  claimPending?: boolean;
  /** Omit to hide the claim button (e.g. reward granted automatically). */
  onClaim?: () => void;
  /** Extra actions, e.g. a "Next lesson" link. */
  actions?: ReactNode;
  /** Supporting copy under the headline. */
  message?: string;
}

/**
 * Course-agnostic XP reward block for the final template section: bouncing
 * trophy, counting reward numbers, claim state, and a slot for follow-up
 * actions like "Next lesson".
 */
export function XpRewardPanel({
  xp,
  coins,
  claimed = false,
  claimPending = false,
  onClaim,
  actions,
  message,
}: XpRewardPanelProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500/10 via-transparent to-violet-500/10 p-6 text-center sm:p-8">
      {/* Radiating glow behind the trophy */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-8 h-28 w-28 -translate-x-1/2 rounded-full bg-amber-400/20 blur-2xl"
      />

      <motion.div
        initial={reduceMotion ? false : { scale: 0, rotate: -12 }}
        whileInView={{ scale: 1, rotate: 0 }}
        viewport={{ once: true, margin: '-48px' }}
        transition={{ type: 'spring', stiffness: 260, damping: 15, delay: 0.1 }}
        className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-400/30 to-amber-600/15 shadow-inner"
        aria-hidden
      >
        <Trophy className="h-9 w-9 text-amber-500" />
      </motion.div>

      <Text size="caption" className="mt-4 font-semibold uppercase tracking-wider text-foreground-muted">
        Lesson reward
      </Text>
      <div className="mt-1 flex items-center justify-center gap-3 text-2xl font-bold tracking-tight">
        <span className="flex items-center gap-1.5">
          <Zap className="h-5 w-5 text-amber-500" aria-hidden />
          +<CountUp value={xp} /> XP
        </span>
        {coins != null && coins > 0 ? (
          <span className="flex items-center gap-1.5">
            <Coins className="h-5 w-5 text-yellow-500" aria-hidden />
            +<CountUp value={coins} />
          </span>
        ) : null}
      </div>

      {message ? (
        <Text size="sm" className="mx-auto mt-2 max-w-md text-foreground-secondary">
          {message}
        </Text>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <AnimatePresence mode="wait" initial={false}>
          {claimed ? (
            <motion.div
              key="claimed"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 16 }}
            >
              <Badge variant="success" className="gap-1 px-3 py-1.5">
                <Check className="h-3.5 w-3.5" aria-hidden /> Reward collected
              </Badge>
            </motion.div>
          ) : onClaim ? (
            <motion.div key="claim" exit={{ opacity: 0, scale: 0.9 }}>
              <Pressable>
                <Button onClick={onClaim} disabled={claimPending} leftIcon={<Zap className="h-4 w-4" />}>
                  Collect reward
                </Button>
              </Pressable>
            </motion.div>
          ) : null}
        </AnimatePresence>
        {actions}
      </div>
    </div>
  );
}
