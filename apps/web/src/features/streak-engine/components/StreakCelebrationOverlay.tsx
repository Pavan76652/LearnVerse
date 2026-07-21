import { Button, Text, cn } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import { StreakFlame } from './StreakFlame';
import { useStreakCelebrationStore } from '../store/streak-celebration.store';

/** Celebration overlay when a streak continues or hits a milestone. */
export function StreakCelebrationOverlay({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const active = useStreakCelebrationStore((state) => state.active);
  const dismiss = useStreakCelebrationStore((state) => state.dismiss);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(Boolean(active), panelRef);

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
            'fixed inset-0 z-[76] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm dark:bg-black/55',
            className,
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="streak-celebration-title"
          onClick={dismiss}
        >
          <motion.div
            ref={panelRef}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="relative w-full max-w-sm overflow-hidden rounded-lv-2xl border border-orange-500/35 bg-surface p-6 shadow-lv-xl"
            onClick={(event) => event.stopPropagation()}
          >
            {!reduceMotion ? (
              <motion.div
                className="pointer-events-none absolute -left-8 -top-10 h-36 w-36 rounded-full bg-orange-400/30 blur-3xl"
                animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.85, 0.4] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                aria-hidden
              />
            ) : null}

            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute right-3 top-3"
              onClick={dismiss}
              aria-label="Dismiss streak celebration"
            >
              <X className="h-4 w-4" />
            </Button>

            <div className="relative flex flex-col items-center text-center">
              <StreakFlame size="lg" />
              <Text
                id="streak-celebration-title"
                className="mt-4 text-h3 font-bold tracking-tight text-foreground"
              >
                {active.milestone
                  ? `${active.milestone}-day milestone!`
                  : `${active.current}-day streak!`}
              </Text>
              <Text size="sm" className="mt-2 text-foreground-secondary">
                {active.previous > 0
                  ? `You climbed from ${active.previous} to ${active.current} days.`
                  : 'Your flame is lit — keep learning tomorrow.'}
              </Text>
              <Text size="caption" className="mt-3 text-foreground-muted">
                Best: {active.longest} days
              </Text>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
