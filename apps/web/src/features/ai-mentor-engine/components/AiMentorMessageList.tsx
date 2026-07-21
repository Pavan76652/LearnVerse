import { useEffect, useRef } from 'react';
import type { MentorUiMessage } from '../lib/mentor-ui-content';
import { AiMentorMessageBubble } from './AiMentorMessageBubble';
import { AiMentorTypingIndicator } from './AiMentorTypingIndicator';

export function AiMentorMessageList({
  messages,
  typing,
}: {
  messages: MentorUiMessage[];
  typing: boolean;
}) {
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, typing]);

  if (messages.length === 0 && !typing) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
        <p className="text-body-sm font-medium text-foreground">Start a conversation</p>
        <p className="mt-1 max-w-[260px] text-caption text-foreground-muted">
          Ask a learning question, paste code, or pick a quick action below.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4" role="log" aria-live="polite">
      {messages.map((message) => (
        <AiMentorMessageBubble key={message.id} message={message} />
      ))}
      {typing ? <AiMentorTypingIndicator /> : null}
      <div ref={endRef} />
    </div>
  );
}
