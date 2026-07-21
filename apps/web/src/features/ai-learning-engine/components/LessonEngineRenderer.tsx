import { useMemo, useState } from 'react';
import type { LessonEngineWorkspace } from '@learnverse/types';
import { LESSON_BLOCK_KEY_ORDER } from '@learnverse/types';
import { ContentEngineRenderer } from '../../content-engine/components/ContentEngineRenderer';
import { LessonReveal } from '../../content-engine/components/lesson-motion';
import { workspaceBlocksToContentRecords } from '../../content-engine/lib/adapters';
import { RevisionModeToggle } from './blocks/RevisionBlocks';
import { ContentBlockRenderer } from './ContentBlockRenderer';

export interface LessonEngineRendererProps {
  workspace: LessonEngineWorkspace;
}

export function LessonEngineRenderer({ workspace }: LessonEngineRendererProps) {
  const [revisionMode, setRevisionMode] = useState(false);
  const [viewMode, setViewMode] = useState<'modular' | 'sections'>('modular');

  const modularBlocks = useMemo(() => workspaceBlocksToContentRecords(workspace), [workspace]);

  const sectionsToRender = revisionMode
    ? workspace.sections.filter(
        (section) =>
          section.blockKey === 'RevisionNotes' ||
          section.blockKey === 'Flashcards' ||
          section.blockKey === 'CheatSheet' ||
          section.blockKey === 'MemoryTrick',
      )
    : workspace.sections;

  const orderedSections =
    sectionsToRender.length > 0
      ? sectionsToRender
      : LESSON_BLOCK_KEY_ORDER.map((blockKey) => ({ blockKey, blocks: [] as typeof workspace.sections[number]['blocks'] }));

  const useModular = viewMode === 'modular' && modularBlocks.length > 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {workspace.lesson.revisionEnabled ? (
          <RevisionModeToggle enabled={revisionMode} onChange={setRevisionMode} />
        ) : (
          <span />
        )}
        <div className="flex gap-2 text-sm">
          <button
            type="button"
            aria-pressed={viewMode === 'modular'}
            className={`lv-focus-ring rounded-lv px-2 py-1 ${
              viewMode === 'modular' ? 'font-semibold text-primary' : 'text-foreground-muted'
            }`}
            onClick={() => setViewMode('modular')}
          >
            Blocks
          </button>
          <span className="text-foreground-muted" aria-hidden>
            |
          </span>
          <button
            type="button"
            aria-pressed={viewMode === 'sections'}
            className={`lv-focus-ring rounded-lv px-2 py-1 ${
              viewMode === 'sections' ? 'font-semibold text-primary' : 'text-foreground-muted'
            }`}
            onClick={() => setViewMode('sections')}
          >
            Sections
          </button>
        </div>
      </div>

      {useModular ? (
        <ContentEngineRenderer
          blocks={modularBlocks}
          courseId={workspace.courseId}
          lessonId={workspace.lesson.id}
        />
      ) : (
        <div className="grid grid-cols-1 gap-8">
          {orderedSections.map((section) => (
            <LessonReveal key={section.blockKey}>
              <ContentBlockRenderer
                blockKey={section.blockKey}
                blocks={section.blocks}
                workspace={workspace}
              />
            </LessonReveal>
          ))}
        </div>
      )}
    </div>
  );
}
