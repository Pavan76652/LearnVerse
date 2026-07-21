import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { motion, useReducedMotion } from 'framer-motion';

export interface SceneProgressProps {
  /** 0-based index of the current scene. */
  current: number;
  total: number;
  /** Jump directly to a scene (dots become buttons when provided). */
  onSelect?: (index: number) => void;
  className?: string;
}

/**
 * Scene progress: "Scene 2 of 5" counter, clickable dots, and a thin
 * animated fill bar.
 */
export function SceneProgress({ current, total, onSelect, className }: SceneProgressProps) {
  const reduceMotion = useReducedMotion();
  const pct = total > 1 ? (current / (total - 1)) * 100 : 100;

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between gap-3">
        <Text size="caption" className="font-semibold text-foreground-muted" aria-hidden>
          Scene {current + 1} of {total}
        </Text>
        <div className="flex items-center gap-1.5" role="group" aria-label="Story scenes">
          {Array.from({ length: total }, (_, i) => {
            const isCurrent = i === current;
            const isDone = i < current;
            const dot = (
              <motion.span
                layout
                className={cn(
                  'block h-2 rounded-full transition-colors',
                  isCurrent ? 'w-6 bg-primary' : 'w-2',
                  isDone && !isCurrent && 'bg-primary/50',
                  !isDone && !isCurrent && 'bg-background-subtle',
                )}
                transition={
                  reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 30 }
                }
              />
            );
            return onSelect ? (
              <button
                key={i}
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Go to scene ${i + 1} of ${total}`}
                onClick={() => onSelect(i)}
                className="lv-focus-ring rounded-full p-1 transition-transform hover:scale-110"
              >
                {dot}
              </button>
            ) : (
              <span key={i} aria-hidden className="p-0.5">
                {dot}
              </span>
            );
          })}
        </div>
      </div>
      <div
        className="h-1 overflow-hidden rounded-full bg-background-subtle"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current + 1}
        aria-label={`Scene ${current + 1} of ${total}`}
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-primary to-violet-500"
          animate={{ width: `${pct}%` }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
