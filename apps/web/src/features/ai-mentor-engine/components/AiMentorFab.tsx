import { cn } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';

export function AiMentorFab({
  open,
  onToggle,
}: {
  open: boolean;
  onToggle: () => void;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="fixed bottom-5 right-5 z-[57]">
      <motion.button
        type="button"
        onClick={onToggle}
        aria-label={open ? 'Close AI Mentor' : 'Open AI Mentor'}
        aria-expanded={open}
        aria-controls="ai-mentor-panel"
        whileHover={reduceMotion ? undefined : { scale: 1.03 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        className={cn(
          'lv-focus-ring relative flex h-12 w-12 items-center justify-center rounded-full',
          'bg-primary text-primary-foreground shadow-lv-lg',
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? 'close' : 'open'}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.15 }}
            className="flex items-center justify-center"
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <MessageCircle className="h-5 w-5" aria-hidden />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
