import type { ContentBlockRecord } from '@learnverse/content-engine';
import { normalizeBlockType } from '@learnverse/content-engine';
import { Text } from '@learnverse/ui';
import { AlertTriangle } from 'lucide-react';
import { BLOCK_RENDERERS } from '../registry';
import { LessonReveal } from './lesson-motion';

export interface ContentEngineRendererProps {
  blocks: ContentBlockRecord[];
  lessonId?: string;
  courseId?: string;
  className?: string;
}

function UnsupportedBlock({ type }: { type: string }) {
  return (
    <div
      className="flex items-start gap-3 rounded-2xl border border-dashed border-border/70 bg-background-subtle/50 px-4 py-3"
      role="status"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
      <div>
        <Text size="sm" className="font-medium">
          Unsupported block
        </Text>
        <Text size="caption" className="text-foreground-muted">
          This lesson contains a “{type.replaceAll('_', ' ')}” block that is not available in the
          current renderer. Content authors can replace it in the lesson builder.
        </Text>
      </div>
    </div>
  );
}

export function ContentEngineRenderer({
  blocks,
  lessonId,
  courseId,
  className,
}: ContentEngineRendererProps) {
  const sorted = [...blocks].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className={className ?? 'space-y-4 md:space-y-6'}>
      {sorted.map((block) => {
        const type = normalizeBlockType(block.type);
        const Renderer = BLOCK_RENDERERS[type];
        return (
          <LessonReveal key={block.id}>
            <div id={`block-${block.id}`} className="scroll-mt-20">
              {Renderer ? (
                <Renderer block={{ ...block, type }} lessonId={lessonId} courseId={courseId} />
              ) : (
                <UnsupportedBlock type={String(block.type)} />
              )}
            </div>
          </LessonReveal>
        );
      })}
    </div>
  );
}
