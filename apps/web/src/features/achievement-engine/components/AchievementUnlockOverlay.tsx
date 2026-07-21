import { Button, Text, cn } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import { getAchievementIcon } from '../lib/achievement-icons';
import { useAchievementUnlockStore } from '../store/achievement-unlock.store';

/** Full-screen achievement unlock celebration overlay. */
export function AchievementUnlockOverlay({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const active = useAchievementUnlockStore((state) => state.active);
  const dismiss = useAchievementUnlockStore((state) => state.dismiss);
  const Icon = getAchievementIcon(active?.icon);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(Boolean(active), panelRef);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    document.addEventListener('keydown', onKey);
    const timer = window.setTimeout(() => dismiss(), 4800);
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
            'fixed inset-0 z-[72] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm dark:bg-black/55',
            className,
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="achievement-unlock-title"
          onClick={dismiss}
        >
          <motion.div
            ref={panelRef}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 14 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="relative w-full max-w-sm overflow-hidden rounded-lv-2xl border border-amber-500/35 bg-surface p-6 shadow-lv-xl"
            onClick={(event) => event.stopPropagation()}
          >
            {!reduceMotion ? (
              <>
                <motion.div
                  className="pointer-events-none absolute -left-8 -top-10 h-32 w-32 rounded-full bg-amber-400/25 blur-3xl"
                  animate={{ scale: [1, 1.2, 1], opacity: [0.45, 0.85, 0.45] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  aria-hidden
                />
                <motion.div
                  className="pointer-events-none absolute -bottom-10 -right-8 h-28 w-28 rounded-full bg-violet-400/20 blur-3xl"
                  animate={{ scale: [1.1, 1, 1.1], opacity: [0.35, 0.7, 0.35] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  aria-hidden
                />
              </>
            ) : null}

            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute right-3 top-3"
              onClick={dismiss}
              aria-label="Dismiss achievement unlock"
            >
              <X className="h-4 w-4" />
            </Button>

            <div className="relative flex flex-col items-center text-center">
              <Text
                size="caption"
                className="mb-3 flex items-center gap-1.5 font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                Achievement unlocked
              </Text>

              <motion.div
                className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400/35 to-amber-600/20 text-amber-600 shadow-inner dark:text-amber-400"
                initial={reduceMotion ? false : { scale: 0.4, rotate: -18, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 14, delay: 0.05 }}
                aria-hidden
              >
                <Icon className="h-10 w-10" />
              </motion.div>

              <Text
                id="achievement-unlock-title"
                className="text-h3 font-bold tracking-tight text-foreground"
              >
                {active.title}
              </Text>
              <Text size="sm" className="mt-2 text-foreground-secondary">
                {active.description}
              </Text>

              {active.xpReward > 0 ? (
                <motion.p
                  className="mt-4 font-sans text-h4 font-bold tabular-nums text-amber-600 dark:text-amber-400"
                  initial={reduceMotion ? false : { y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.15 }}
                >
                  +{active.xpReward} XP
                </motion.p>
              ) : null}

              {active.kind === 'secret' || active.kind === 'milestone' ? (
                <Text
                  size="caption"
                  className="mt-3 rounded-full border border-border/60 px-2.5 py-0.5 font-semibold uppercase tracking-wide text-foreground-muted"
                >
                  {active.kind}
                </Text>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
