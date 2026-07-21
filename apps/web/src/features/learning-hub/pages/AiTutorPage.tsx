import { useMemo, useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  Container,
  Heading,
  Text,
  Textarea,
  toast,
} from '@learnverse/ui';
import type { EnrollmentSummary } from '@learnverse/types';
import { Bot } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AiTutorPanel, TutorUsageBadge } from '../../ai-tutor-engine';
import { useCourse, useCourses, useMyEnrollments } from '../../course-engine/hooks/use-courses';
import { getApiErrorMessage } from '../../../lib/api-client';
import { useCompleteTutor } from '../../ai-tutor-engine/hooks/use-ai-tutor';
import { PageErrorState, PageLoadingState } from '../../app-shell/PageStates';

type CourseDetailResponse = {
  id: string;
  modules: Array<{
    chapters: Array<{
      lessons: Array<{ id: string }>;
    }>;
  }>;
};

export function AiTutorPage() {
  const enrollmentsQuery = useMyEnrollments();
  const coursesQuery = useCourses({ limit: 100 });
  const complete = useCompleteTutor();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);

  const firstEnrollment = useMemo(() => {
    const enrollments = (enrollmentsQuery.data ?? []) as EnrollmentSummary[];
    if (enrollments.length === 0) return null;
    const courseMap = new Map((coursesQuery.data?.items ?? []).map((c) => [c.id, c]));
    const enrollment = enrollments[0]!;
    const course = courseMap.get(enrollment.courseId);
    return course
      ? { courseId: course.id, slug: course.slug }
      : { courseId: enrollment.courseId, slug: 'python-complete' };
  }, [enrollmentsQuery.data, coursesQuery.data?.items]);

  const pythonCourse = useCourse(firstEnrollment?.slug ?? 'python-complete');
  const courseDetail = pythonCourse.data as CourseDetailResponse | undefined;

  const lessonId = useMemo(() => {
    const modules = courseDetail?.modules ?? [];
    const firstModule = modules[0];
    const firstChapter = firstModule?.chapters?.[0];
    const firstLesson = firstChapter?.lessons?.[0];
    return firstLesson?.id ?? '';
  }, [courseDetail]);

  const courseId = firstEnrollment?.courseId ?? courseDetail?.id ?? '';

  const isLoading = enrollmentsQuery.isLoading || coursesQuery.isLoading || pythonCourse.isLoading;

  const send = async () => {
    const text = input.trim();
    if (!text || !courseId) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', content: text }]);
    try {
      const result = await complete.mutateAsync({
        courseId,
        lessonId: lessonId || undefined,
        message: text,
        mode: 'chat',
      });
      const reply = result.assistantMessage?.content ?? 'I received your question. Keep exploring your lessons!';
      setMessages((m) => [...m, { role: 'assistant', content: reply }]);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          content: 'Tutor is temporarily unavailable. Try again from a lesson workspace or check your connection.',
        },
      ]);
    }
  };

  if (isLoading) {
    return <PageLoadingState label="Loading AI tutor…" />;
  }

  if ((enrollmentsQuery.isError || coursesQuery.isError) && !courseId) {
    return (
      <PageErrorState
        title="Could not load AI tutor"
        message="We could not load your enrollment. Check your connection and try again."
        onRetry={() => {
          void enrollmentsQuery.refetch();
          void coursesQuery.refetch();
        }}
      />
    );
  }

  if (!courseId) {
    return (
      <Container className="space-y-8 py-8">
        <div>
          <Heading level={1}>AI Tutor</Heading>
          <Text className="mt-2 text-foreground-secondary">
            Get personalized help while you learn — explanations, quizzes, and code review.
          </Text>
        </div>
        <Card className="border-border bg-surface">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <Bot className="mb-4 h-12 w-12 text-primary" />
            <Heading level={3} className="mb-2">
              Enroll to unlock your tutor
            </Heading>
            <Text className="mb-6 max-w-md text-foreground-muted">
              Start with Python Complete to access the AI tutor across your lessons and projects.
            </Text>
            <Button asChild>
              <Link to="/courses/python-complete">Open Python Complete</Link>
            </Button>
          </CardContent>
        </Card>
      </Container>
    );
  }

  return (
    <>
      <Container className="space-y-6 py-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Heading level={1}>AI Tutor</Heading>
            <Text className="mt-2 text-foreground-secondary">
              Ask questions, get explanations, and practice with your personal AI learning assistant.
            </Text>
          </div>
          <TutorUsageBadge />
        </div>

        {lessonId ? (
          <AiTutorPanel title="LearnVerse AI Tutor" courseId={courseId} lessonId={lessonId} />
        ) : (
          <Card className="border-border bg-surface">
            <CardContent className="space-y-4 p-6">
              <div className="max-h-80 space-y-3 overflow-y-auto">
                {messages.length === 0 ? (
                  <Text size="sm" className="text-foreground-muted">
                    Ask anything about your courses — concepts, code, or study plans.
                  </Text>
                ) : (
                  messages.map((msg, i) => (
                    <div
                      key={i}
                      className={`rounded-xl px-3 py-2 text-sm ${
                        msg.role === 'user' ? 'ml-8 bg-primary/10' : 'mr-8 bg-background-subtle'
                      }`}
                    >
                      {msg.content}
                    </div>
                  ))
                )}
              </div>
              <Textarea
                label="Message"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Explain list comprehensions…"
              />
              <Button onClick={() => void send()} disabled={complete.isPending || !input.trim()}>
                Send
              </Button>
            </CardContent>
          </Card>
        )}
      </Container>
    </>
  );
}
