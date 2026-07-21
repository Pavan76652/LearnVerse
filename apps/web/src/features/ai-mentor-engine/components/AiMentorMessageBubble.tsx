import { Markdown, cn } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';
import type { MentorUiMessage } from '../lib/mentor-ui-content';

export function AiMentorMessageBubble({ message }: { message: MentorUiMessage }) {
  const reduceMotion = useReducedMotion();
  const isUser = message.role === 'user';

  return (
    <motion.div
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className={cn('flex w-full', isUser ? 'justify-end' : 'justify-start')}
    >
      <div
        className={cn(
          'max-w-[92%] text-body-sm leading-relaxed',
          isUser
            ? 'rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-primary-foreground shadow-lv-sm'
            : 'rounded-2xl rounded-bl-md border border-border/70 bg-surface px-3.5 py-2.5 text-foreground shadow-lv-sm',
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        ) : (
          <Markdown
            content={message.content}
            className="prose-lv max-w-none text-body-sm [&_pre]:my-3 [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 [&_ul]:my-2 [&_ol]:my-2 [&_blockquote]:my-2"
          />
        )}
      </div>
    </motion.div>
  );
}
