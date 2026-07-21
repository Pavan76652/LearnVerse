import { cn } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';

export function AiMentorTypingIndicator({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-background-subtle px-3.5 py-2.5',
        className,
      )}
      role="status"
      aria-live="polite"
      aria-label="Mentor is typing"
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-foreground-muted"
          animate={
            reduceMotion
              ? { opacity: 0.55 }
              : { opacity: [0.35, 1, 0.35], y: [0, -2, 0] }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }
          }
        />
      ))}
    </div>
  );
}
