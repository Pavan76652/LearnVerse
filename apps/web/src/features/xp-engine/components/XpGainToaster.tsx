import { Button, Text, cn } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles, Trophy, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useXpGainStore } from '../store/xp-gain.store';

/** Floating animated XP gain toasts — mount once near the app root. */
export function XpGainToaster({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const queue = useXpGainStore((state) => state.queue);
  const dismiss = useXpGainStore((state) => state.dismiss);
  const timersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const timers = timersRef.current;
    for (const item of queue) {
      if (timers.has(item.id)) continue;
      timers.set(
        item.id,
        window.setTimeout(() => {
          dismiss(item.id);
          timers.delete(item.id);
        }, 3200),
      );
    }
    for (const id of [...timers.keys()]) {
      if (!queue.some((item) => item.id === id)) {
        window.clearTimeout(timers.get(id));
        timers.delete(id);
      }
    }
  }, [queue, dismiss]);

  useEffect(
    () => () => {
      for (const timer of timersRef.current.values()) window.clearTimeout(timer);
      timersRef.current.clear();
    },
    [],
  );

  return (
    <div
      className={cn(
        'pointer-events-none fixed bottom-20 right-4 z-[60] flex w-[min(100%-2rem,20rem)] flex-col gap-2 sm:bottom-6',
        className,
      )}
      aria-live="polite"
      aria-relevant="additions"
    >
      <AnimatePresence mode="popLayout">
        {queue.map((item) => {
          const announcement = [
            `Plus ${item.amount} XP`,
            item.description,
            item.coins > 0 ? `Plus ${item.coins} coins` : null,
            item.leveledUp ? `Level up to level ${item.level}` : null,
          ]
            .filter(Boolean)
            .join('. ');

          return (
            <motion.div
              key={item.id}
              layout={!reduceMotion}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              className={cn(
                'pointer-events-auto relative overflow-hidden rounded-lv-xl border border-primary/30',
                'bg-surface/95 p-3.5 shadow-lv-lg backdrop-blur-md dark:bg-surface/90',
              )}
              role="status"
            >
              <span className="sr-only">{announcement}</span>
              <div className="flex items-start gap-3" aria-hidden={Boolean(announcement)}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lv bg-primary/15 text-primary">
                  {item.leveledUp ? (
                    <Trophy className="h-5 w-5" aria-hidden />
                  ) : (
                    <Sparkles className="h-5 w-5" aria-hidden />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <motion.p
                    className="font-sans text-h4 font-bold tabular-nums tracking-tight text-primary"
                    initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.05 }}
                  >
                    +{item.amount} XP
                  </motion.p>
                  {item.description ? (
                    <Text size="caption" className="mt-0.5 text-foreground-secondary">
                      {item.description}
                    </Text>
                  ) : null}
                  {item.coins > 0 ? (
                    <Text
                      size="caption"
                      className="mt-1 font-semibold text-amber-600 dark:text-amber-300"
                    >
                      +{item.coins} coins
                    </Text>
                  ) : null}
                  {item.leveledUp ? (
                    <Text size="sm" className="mt-1.5 font-semibold text-foreground">
                      Level up! You reached level {item.level}
                    </Text>
                  ) : null}
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="shrink-0"
                  aria-label="Dismiss XP notification"
                  onClick={() => dismiss(item.id)}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
              {!reduceMotion ? (
                <motion.div
                  className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary/70"
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: 3, ease: 'linear' }}
                  aria-hidden
                />
              ) : null}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
