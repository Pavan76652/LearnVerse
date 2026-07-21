import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Feather } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

export interface NarrationPanelProps {
  text: string;
  /** Stagger index inside the scene. */
  index?: number;
  className?: string;
}

/**
 * Narrator voice: a soft, centered panel visually distinct from dialogue,
 * used for scene-setting text between speech bubbles.
 */
export function NarrationPanel({ text, index = 0, className }: NarrationPanelProps) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: reduceMotion ? 0 : 0.1 + Math.min(index, 5) * 0.11,
        duration: 0.45,
        ease: 'easeOut',
      }}
      className={cn(
        'relative mx-auto w-full max-w-xl rounded-2xl border border-border/50 bg-background/50 px-5 py-3.5 text-center backdrop-blur-sm',
        className,
      )}
    >
      <span
        className="absolute -top-2.5 left-1/2 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border border-border/60 bg-surface text-foreground-muted"
        aria-hidden
      >
        <Feather className="h-3 w-3" />
      </span>
      <Text size="sm" className="italic leading-relaxed text-foreground-secondary">
        {text}
      </Text>
    </motion.div>
  );
}
