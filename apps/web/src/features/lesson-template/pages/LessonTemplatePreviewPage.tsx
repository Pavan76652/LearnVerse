import { Container, Text } from '@learnverse/ui';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { MasterLessonTemplate } from '../MasterLessonTemplate';
import { SAMPLE_MASTER_LESSON } from '../data/sample-master-lesson';

/**
 * DEV / QA preview of the Master Lesson Template.
 * Uses a language-agnostic sample document — not a real course lesson.
 */
export function LessonTemplatePreviewPage() {
  useDocumentTitle('Master Lesson Template');

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border/60 bg-surface/70 backdrop-blur-xl">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div>
            <Text size="caption" className="font-semibold uppercase tracking-wider text-foreground-muted">
              Preview
            </Text>
            <Text className="font-semibold tracking-tight">Master Lesson Template</Text>
          </div>
          <Link to="/dashboard" className="text-sm font-medium text-sky-600 hover:underline">
            Exit preview
          </Link>
        </Container>
      </div>

      <MasterLessonTemplate document={SAMPLE_MASTER_LESSON} />
    </div>
  );
}
