import type { ReactNode } from 'react';
import { Bot } from 'lucide-react';
import { cn } from '../lib/cn.js';
import {
  motion,
  useReducedMotion,
  TypingDots,
  DURATION,
  EASE_OUT_EXPO,
  type MotionDivProps,
} from './motion-utils.js';

export interface AiChatBubbleProps extends MotionDivProps {
  role?: 'assistant' | 'user';
  /** Custom avatar node; assistant defaults to a bot icon. */
  avatar?: ReactNode;
  name?: ReactNode;
  timestamp?: ReactNode;
  /** Shows an animated typing indicator instead of content. */
  isTyping?: boolean;
  animated?: boolean;
}

/** Chat message bubble for AI tutor conversations. */
export function AiChatBubble({
  role = 'assistant',
  avatar,
  name,
  timestamp,
  isTyping = false,
  animated = true,
  className,
  children,
  ...props
}: AiChatBubbleProps) {
  const reduce = useReducedMotion();
  const isUser = role === 'user';
  return (
    <motion.div
      initial={animated ? { opacity: 0, y: reduce ? 0 : 10 } : undefined}
      animate={animated ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: DURATION.normal, ease: EASE_OUT_EXPO }}
      className={cn('flex w-full gap-2.5', isUser ? 'flex-row-reverse' : 'flex-row', className)}
      {...props}
    >
      <span
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full',
          isUser ? 'bg-secondary text-secondary-foreground' : 'bg-gradient-brand text-primary-foreground',
        )}
        aria-hidden
      >
        {avatar ?? (isUser ? <span className="text-caption font-bold">You</span> : <Bot className="h-4 w-4" />)}
      </span>
      <div className={cn('flex min-w-0 max-w-[85%] flex-col sm:max-w-[75%]', isUser && 'items-end')}>
        {name || timestamp ? (
          <p className={cn('mb-1 flex items-baseline gap-2 text-caption text-foreground-muted', isUser && 'flex-row-reverse')}>
            {name ? <span className="font-semibold text-foreground-secondary">{name}</span> : null}
            {timestamp}
          </p>
        ) : null}
        <div
          className={cn(
            'rounded-lv-xl px-4 py-2.5 text-body-sm leading-relaxed',
            isUser
              ? 'rounded-br-md bg-primary text-primary-foreground'
              : 'rounded-bl-md border border-border bg-surface text-foreground-secondary shadow-lv-sm',
          )}
        >
          {isTyping ? <TypingDots /> : children}
        </div>
      </div>
    </motion.div>
  );
}
