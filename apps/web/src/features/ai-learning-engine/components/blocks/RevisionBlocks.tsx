import { useRef, useState } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@learnverse/ui';
import type { LessonEngineWorkspace } from '@learnverse/types';
import { NotesEditor } from '../../../notes-revision/components/NotesEditor';
import { useEndRevisionSession, useNotes, useStartRevisionSession } from '../../../notes-revision/hooks/use-notes-revision';
import { getApiErrorMessage } from '../../../../lib/api-client';

export function RevisionModeToggle({
  enabled,
  onChange,
}: {
  enabled: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Button
      variant={enabled ? 'primary' : 'outline'}
      onClick={() => onChange(!enabled)}
      aria-pressed={enabled}
      aria-label="Toggle revision mode"
    >
      {enabled ? 'Revision Mode On' : 'Revision Mode Off'}
    </Button>
  );
}

export function RevisionNotesBlock({
  workspace,
  onSaved,
}: {
  workspace: LessonEngineWorkspace;
  onSaved?: () => void;
}) {
  const revisionNotes = useNotes({ lessonId: workspace.lesson.id, isRevision: true });
  const startSession = useStartRevisionSession();
  const endSession = useEndRevisionSession();
  const sessionIdRef = useRef<string | null>(null);
  const [timing, setTiming] = useState(false);

  const handleStart = async () => {
    try {
      const session = await startSession.mutateAsync({
        courseId: workspace.courseId,
        lessonId: workspace.lesson.id,
      });
      sessionIdRef.current = session.id;
      setTiming(true);
    } catch (error) {
      console.error(getApiErrorMessage(error));
    }
  };

  const handleEnd = async () => {
    if (!sessionIdRef.current) return;
    try {
      const note = revisionNotes.data?.[0];
      await endSession.mutateAsync({
        sessionId: sessionIdRef.current,
        notes: note?.content,
      });
      sessionIdRef.current = null;
      setTiming(false);
      onSaved?.();
    } catch (error) {
      console.error(getApiErrorMessage(error));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revision Notes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <NotesEditor
          lessonId={workspace.lesson.id}
          courseId={workspace.courseId}
          initialNote={revisionNotes.data?.[0] ?? null}
          isRevision
          onSaved={() => {
            void revisionNotes.refetch();
            onSaved?.();
          }}
        />
        <div className="flex flex-wrap gap-2">
          {!timing ? (
            <Button variant="outline" onClick={() => void handleStart()}>
              Start revision session
            </Button>
          ) : (
            <Button onClick={() => void handleEnd()}>End session</Button>
          )}
        </div>
        {workspace.revisionSessions.length > 0 ? (
          <ul className="space-y-2 text-sm text-foreground-muted">
            {workspace.revisionSessions.map((session) => (
              <li key={session.id}>
                {session.durationSeconds}s — {new Date(session.startedAt).toLocaleString()}
              </li>
            ))}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function NextLessonBlock({ workspace }: { workspace: LessonEngineWorkspace }) {
  const next = workspace.nextLesson;
  if (!next) {
    return <p className="text-sm text-foreground-muted">You have reached the end of this course.</p>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Next Lesson</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-body font-medium">{next.title}</p>
        <a
          href={`/learn/lessons/${next.id}`}
          className="inline-flex items-center rounded-lv bg-primary px-4 py-2 text-sm font-medium text-primary-foreground lv-focus-ring"
        >
          Continue to next lesson
        </a>
      </CardContent>
    </Card>
  );
}

export function RevisionSummaryBlock({ workspace }: { workspace: LessonEngineWorkspace }) {
  return (
    <div className="space-y-3">
      <RevisionNotesBlock workspace={workspace} />
    </div>
  );
}
