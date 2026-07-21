import type { TutorSessionSummary } from '@learnverse/types';
import { Button, Skeleton, Text } from '@learnverse/ui';
import { TUTOR_MODE_LABELS } from '@learnverse/types';

export interface TutorSessionListProps {
  sessions: TutorSessionSummary[];
  activeSessionId?: string;
  onSelect: (sessionId: string) => void;
  isLoading?: boolean;
}

export function TutorSessionList({
  sessions,
  activeSessionId,
  onSelect,
  isLoading,
}: TutorSessionListProps) {
  if (isLoading) {
    return (
      <div className="flex flex-wrap gap-2" role="status" aria-label="Loading sessions">
        <Skeleton height={32} width={96} className="rounded-full" />
        <Skeleton height={32} width={112} className="rounded-full" />
        <Skeleton height={32} width={88} className="rounded-full" />
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <Text size="sm" className="text-foreground-muted">
        No previous sessions for this lesson.
      </Text>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {sessions.map((session) => (
        <Button
          key={session.id}
          size="sm"
          variant={session.id === activeSessionId ? 'primary' : 'outline'}
          onClick={() => onSelect(session.id)}
          aria-pressed={session.id === activeSessionId}
        >
          {session.title ?? TUTOR_MODE_LABELS[session.mode]}
        </Button>
      ))}
    </div>
  );
}
