import { useState } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, toast } from '@learnverse/ui';
import type { LessonEngineWorkspace } from '@learnverse/types';
import {
  submitAssignment,
  submitProject,
  submitQuizAttempt,
} from '../../../course-engine/api/courses-api';
import { getApiErrorMessage } from '../../../../lib/api-client';
import { showXpGain } from '../../../xp-engine';

export function QuizBlock({
  workspace,
  onSuccess,
}: {
  workspace: LessonEngineWorkspace;
  onSuccess?: () => void;
}) {
  const quiz = workspace.lesson.quizzes[0];
  const [score, setScore] = useState(80);

  if (!quiz) {
    return <p className="text-sm text-foreground-muted">No quiz configured.</p>;
  }

  const handleSubmit = async () => {
    try {
      const result = await submitQuizAttempt({
        lessonId: workspace.lesson.id,
        quizId: quiz.id,
        score,
        answersJson: {},
      });
      if (result.xpAward) showXpGain(result.xpAward);
      toast.success('Quiz submitted');
      onSuccess?.();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{quiz.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input label="Score" type="number" value={score} onChange={(e) => setScore(Number(e.target.value))} />
        <Button onClick={handleSubmit}>Submit Quiz Attempt</Button>
      </CardContent>
    </Card>
  );
}

export function AssignmentBlock({
  workspace,
  onSuccess,
}: {
  workspace: LessonEngineWorkspace;
  onSuccess?: () => void;
}) {
  const assignment = workspace.lesson.assignments[0];
  const [content, setContent] = useState('');

  if (!assignment) {
    return <p className="text-sm text-foreground-muted">No assignment configured.</p>;
  }

  const handleSubmit = async () => {
    try {
      await submitAssignment({
        lessonId: workspace.lesson.id,
        assignmentId: assignment.id,
        content,
      });
      toast.success('Assignment submitted');
      onSuccess?.();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{assignment.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm">{assignment.instructions}</p>
        <textarea
          className="min-h-28 w-full rounded-lv border border-border bg-background p-3 text-sm"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          aria-label="Assignment response"
        />
        <Button onClick={handleSubmit}>Submit Assignment</Button>
      </CardContent>
    </Card>
  );
}

export function ProjectBlock({
  workspace,
  variant,
  onSuccess,
}: {
  workspace: LessonEngineWorkspace;
  variant: 'mini' | 'capstone';
  onSuccess?: () => void;
}) {
  const project =
    variant === 'mini' ? workspace.lesson.miniProjects[0] : workspace.lesson.capstoneProjects[0];
  const [repo, setRepo] = useState('');

  if (!project) {
    return <p className="text-sm text-foreground-muted">No project configured.</p>;
  }

  const handleSubmit = async () => {
    try {
      await submitProject({
        lessonId: workspace.lesson.id,
        ...(variant === 'mini'
          ? { miniProjectId: project.id }
          : { capstoneProjectId: project.id }),
        repositoryUrl: repo,
      });
      toast.success('Project submitted');
      onSuccess?.();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{project.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm">{'brief' in project ? project.brief : ''}</p>
        <Input label="Repository URL" value={repo} onChange={(e) => setRepo(e.target.value)} />
        <Button onClick={handleSubmit}>Submit Project</Button>
      </CardContent>
    </Card>
  );
}
