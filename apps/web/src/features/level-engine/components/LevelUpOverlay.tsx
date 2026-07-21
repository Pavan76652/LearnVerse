import { Text, Button, cn } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PartyPopper, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import { LevelBadge } from './LevelBadge';
import { useLevelUpStore } from '../store/level-up.store';

/** Full-screen level-up celebration overlay. */
export function LevelUpOverlay({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const active = useLevelUpStore((state) => state.active);
  const dismiss = useLevelUpStore((state) => state.dismiss);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(Boolean(active), panelRef);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    document.addEventListener('keydown', onKey);
    const timer = window.setTimeout(() => dismiss(), 5200);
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
            'fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm dark:bg-black/55',
            className,
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="level-up-title"
          onClick={dismiss}
        >
          <motion.div
            ref={panelRef}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.86, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="relative w-full max-w-sm overflow-hidden rounded-lv-2xl border border-primary/30 bg-surface p-6 shadow-lv-xl"
            onClick={(event) => event.stopPropagation()}
          >
            {!reduceMotion ? (
              <motion.div
                className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-primary/20 blur-3xl"
                animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.85, 0.5] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                aria-hidden
              />
            ) : null}

            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute right-3 top-3"
              onClick={dismiss}
              aria-label="Dismiss level up"
            >
              <X className="h-4 w-4" />
            </Button>

            <div className="relative flex flex-col items-center text-center">
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
                <PartyPopper className="h-7 w-7" aria-hidden />
              </span>
              <Text id="level-up-title" className="text-h3 font-bold tracking-tight text-foreground">
                Level up!
              </Text>
              <motion.p
                className="mt-2 font-sans text-display-md font-bold tabular-nums text-primary"
                initial={reduceMotion ? false : { scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 16, delay: 0.08 }}
              >
                {active.newLevel}
              </motion.p>
              <Text size="sm" className="mt-1 text-foreground-secondary">
                You climbed from level {active.previousLevel}
                {active.levelsGained > 1 ? ` (+${active.levelsGained})` : ''}
              </Text>

              {active.unlockedBadges.length > 0 ? (
                <div className="mt-5 w-full space-y-2 text-left">
                  <Text
                    size="caption"
                    className="font-semibold uppercase tracking-wide text-foreground-muted"
                  >
                    New badges
                  </Text>
                  {active.unlockedBadges.map((badge) => (
                    <LevelBadge key={badge.code} badge={badge} unlocked showDescription size="sm" />
                  ))}
                </div>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
