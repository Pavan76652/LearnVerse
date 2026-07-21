import type { TutorMessageItem } from '@learnverse/types';
import { Skeleton, Text } from '@learnverse/ui';

export interface TutorMessageListProps {
  messages: TutorMessageItem[];
  isLoading?: boolean;
}

export function TutorMessageList({ messages, isLoading }: TutorMessageListProps) {
  if (isLoading) {
    return (
      <div className="space-y-2" role="status" aria-label="Loading conversation">
        <Skeleton height={48} className="rounded-lv" />
        <Skeleton height={64} className="ml-6 rounded-lv" />
        <Skeleton height={48} className="rounded-lv" />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <Text size="sm" className="text-foreground-muted">
        Ask a question or pick a suggested prompt to start.
      </Text>
    );
  }

  return (
    <>
      {messages.map((message) => (
        <div
          key={message.id}
          className={`rounded-lv p-2 text-sm ${
            message.role === 'user' ? 'bg-primary/10' : 'bg-background-subtle'
          }`}
        >
          <span className="sr-only">{message.role === 'user' ? 'You' : 'Tutor'}:</span>{' '}
          {message.content}
        </div>
      ))}
    </>
  );
}
