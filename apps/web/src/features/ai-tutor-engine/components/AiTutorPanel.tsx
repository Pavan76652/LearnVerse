import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Text,
  Textarea,
} from '@learnverse/ui';
import type { ExplanationLevel, TutorContext, TutorMessageItem, TutorMode } from '@learnverse/types';
import { SUGGESTED_PROMPTS } from '@learnverse/types';
import { getApiErrorMessage } from '../../../lib/api-client';
import {
  useCompleteTutor,
  useTutorSession,
  useTutorSessions,
  useUpdateTutorSession,
} from '../hooks/use-ai-tutor';
import { TutorMessageList } from './TutorMessageList';
import { TutorModeSelect } from './TutorModeSelect';
import { TutorSessionList } from './TutorSessionList';
import { TutorUsageBadge } from './TutorUsageBadge';

export interface AiTutorPanelProps {
  title?: string;
  courseId: string;
  lessonId: string;
  contentBlockId?: string;
  lessonContext?: string;
  initialContext?: TutorContext;
  initialSessionId?: string;
}

export function AiTutorPanel({
  title = 'AI Tutor',
  courseId,
  lessonId,
  contentBlockId,
  lessonContext,
  initialContext,
  initialSessionId,
}: AiTutorPanelProps) {
  const [sessionId, setSessionId] = useState<string | undefined>(initialSessionId);
  const [mode, setMode] = useState<TutorMode>('chat');
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>('intermediate');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<TutorMessageItem[]>([]);

  const complete = useCompleteTutor();
  const updateSession = useUpdateTutorSession();
  const sessionsQuery = useTutorSessions(lessonId, contentBlockId);
  const sessionQuery = useTutorSession(sessionId);

  useEffect(() => {
    if (!sessionQuery.data) return;
    setMode(sessionQuery.data.mode);
    setExplanationLevel(sessionQuery.data.explanationLevel);
    setMessages(sessionQuery.data.messages);
  }, [sessionQuery.data]);

  const suggestedPrompts = useMemo(() => SUGGESTED_PROMPTS[mode] ?? [], [mode]);

  const handleModeChange = (nextMode: TutorMode) => {
    setMode(nextMode);
    if (sessionId) {
      void updateSession.mutateAsync({ sessionId, mode: nextMode });
    }
  };

  const handleLevelChange = (nextLevel: ExplanationLevel) => {
    setExplanationLevel(nextLevel);
    if (sessionId) {
      void updateSession.mutateAsync({ sessionId, explanationLevel: nextLevel });
    }
  };

  const handleSend = async (messageText?: string) => {
    const text = (messageText ?? input).trim();
    if (!text) return;
    setInput('');

    const optimisticUser: TutorMessageItem = {
      id: crypto.randomUUID(),
      sessionId: sessionId ?? 'pending',
      role: 'user',
      mode,
      content: text,
      metadata: null,
      promptTokens: 0,
      completionTokens: 0,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);

    try {
      const result = await complete.mutateAsync({
        sessionId,
        courseId,
        lessonId,
        contentBlockId,
        message: text,
        mode,
        explanationLevel,
        lessonContext,
        context: initialContext,
      });
      setSessionId(result.sessionId);
      setMessages((prev) => [
        ...prev.filter((item) => item.id !== optimisticUser.id),
        result.userMessage,
        result.assistantMessage,
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev.filter((item) => item.id !== optimisticUser.id),
        {
          id: crypto.randomUUID(),
          sessionId: sessionId ?? 'error',
          role: 'assistant',
          mode,
          content: getApiErrorMessage(error),
          metadata: null,
          promptTokens: 0,
          completionTokens: 0,
          createdAt: new Date().toISOString(),
        },
      ]);
    }
  };

  const startNewSession = () => {
    setSessionId(undefined);
    setMessages([]);
    setInput('');
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <CardTitle>{title}</CardTitle>
        <TutorUsageBadge />
      </CardHeader>
      <CardContent className="space-y-4">
        <TutorModeSelect
          mode={mode}
          explanationLevel={explanationLevel}
          onModeChange={handleModeChange}
          onExplanationLevelChange={handleLevelChange}
        />

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Text size="sm" className="font-medium">
              Conversation history
            </Text>
            <Button size="sm" variant="ghost" onClick={startNewSession}>
              New chat
            </Button>
          </div>
          <TutorSessionList
            sessions={sessionsQuery.data ?? []}
            activeSessionId={sessionId}
            onSelect={setSessionId}
            isLoading={sessionsQuery.isLoading}
          />
        </div>

        <div
          className="max-h-80 space-y-3 overflow-y-auto rounded-lv border border-border p-3"
          role="log"
          aria-live="polite"
          aria-label="Tutor conversation"
        >
          <TutorMessageList
            messages={messages}
            isLoading={sessionQuery.isLoading && Boolean(sessionId)}
          />
        </div>

        {suggestedPrompts.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {suggestedPrompts.map((prompt) => (
              <Button
                key={prompt}
                size="sm"
                variant="outline"
                onClick={() => void handleSend(prompt)}
                disabled={complete.isPending}
              >
                {prompt}
              </Button>
            ))}
          </div>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Textarea
            label="Message"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                void handleSend();
              }
            }}
            aria-label="Tutor message"
            rows={3}
          />
          <Button onClick={() => void handleSend()} disabled={complete.isPending} className="sm:self-end">
            {complete.isPending ? 'Thinking...' : 'Send'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
