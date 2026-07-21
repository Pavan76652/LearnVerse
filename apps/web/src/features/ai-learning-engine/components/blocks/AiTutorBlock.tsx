import type { EngineContentBlock } from '@learnverse/types';
import { AiTutorPanel } from '../../../ai-tutor-engine';

export interface AiTutorBlockProps {
  block: EngineContentBlock;
  courseId: string;
  lessonId: string;
  lessonContext?: string;
}

export function AiTutorBlock({ block, courseId, lessonId, lessonContext }: AiTutorBlockProps) {
  const blockContent =
    typeof block.content === 'string'
      ? block.content
      : block.contentJson
        ? JSON.stringify(block.contentJson)
        : undefined;

  return (
    <AiTutorPanel
      title={block.title ?? 'AI Tutor'}
      courseId={courseId}
      lessonId={lessonId}
      contentBlockId={block.id}
      lessonContext={lessonContext}
      initialContext={{
        blockContent,
        lessonTitle: block.title ?? undefined,
      }}
    />
  );
}
