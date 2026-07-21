import { Button, Text, cn } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PartyPopper, X } from 'lucide-react';
import { useEffect } from 'react';
import { getMissionIcon } from '../lib/mission-styles';
import { useDailyMissionCompleteStore } from '../store/mission-complete.store';

/** Full-screen daily mission completion celebration. */
export function DailyMissionCompleteOverlay({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const active = useDailyMissionCompleteStore((state) => state.active);
  const dismiss = useDailyMissionCompleteStore((state) => state.dismiss);
  const Icon = getMissionIcon(active?.icon);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    document.addEventListener('keydown', onKey);
    const timer = window.setTimeout(() => dismiss(), 4200);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
    };
  }, [active, dismiss]);

  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          className={cn(
            'fixed inset-0 z-[74] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm dark:bg-black/55',
            className,
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="daily-mission-complete-title"
          onClick={dismiss}
        >
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.82, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="relative w-full max-w-sm overflow-hidden rounded-lv-2xl border border-emerald-500/35 bg-surface p-6 shadow-lv-xl"
            onClick={(event) => event.stopPropagation()}
          >
            {!reduceMotion ? (
              <motion.div
                className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-emerald-400/25 blur-3xl"
                animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0.85, 0.45] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                aria-hidden
              />
            ) : null}

            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute right-3 top-3"
              onClick={dismiss}
              aria-label="Dismiss mission complete"
            >
              <X className="h-4 w-4" />
            </Button>

            <div className="relative flex flex-col items-center text-center">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                <PartyPopper className="h-6 w-6" aria-hidden />
              </span>
              <Text
                size="caption"
                className="font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400"
              >
                Mission complete
              </Text>
              <motion.div
                className="mt-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                initial={reduceMotion ? false : { scale: 0.4, rotate: -12, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 14, delay: 0.05 }}
                aria-hidden
              >
                <Icon className="h-8 w-8" />
              </motion.div>
              <Text
                id="daily-mission-complete-title"
                className="mt-3 text-h3 font-bold tracking-tight text-foreground"
              >
                {active.title}
              </Text>
              <Text size="sm" className="mt-2 text-foreground-secondary">
                {active.description}
              </Text>
              {(active.xpReward > 0 || active.coinReward > 0) && (
                <Text className="mt-4 font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {active.xpReward > 0 ? `+${active.xpReward} XP` : null}
                  {active.xpReward > 0 && active.coinReward > 0 ? ' · ' : null}
                  {active.coinReward > 0 ? `+${active.coinReward} coins` : null}
                </Text>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
