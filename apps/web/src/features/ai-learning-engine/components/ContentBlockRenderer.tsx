import type { EngineContentBlock, LessonBlockKey, LessonEngineWorkspace } from '@learnverse/types';
import { AiTutorBlock } from './blocks/AiTutorBlock';
import { CodePlaygroundBlock } from './blocks/CodePlaygroundBlock';
import { FlashcardsBlock } from './blocks/FlashcardsBlock';
import {
  AnimationBlock,
  FlowchartBlock,
  ImageBlock,
  InteractiveDiagramBlock,
  MarkdownContentBlock,
  VideoBlock,
} from './blocks/MediaBlocks';
import { AssignmentBlock, ProjectBlock, QuizBlock } from './blocks/PracticeBlocks';
import { NextLessonBlock, RevisionSummaryBlock } from './blocks/RevisionBlocks';

const BLOCK_KEY_LABELS: Record<LessonBlockKey, string> = {
  Introduction: 'Introduction',
  LearningObjectives: 'Learning Objectives',
  Prerequisites: 'Prerequisites',
  RealWorldStory: 'Story',
  RealWorldExample: 'Real-World Example',
  AnimatedExplanation: 'Animation',
  VisualFlowchart: 'Flowchart',
  ConceptDiagram: 'Concept Diagram',
  MindMap: 'Mind Map',
  MemoryTrick: 'Memory Trick',
  SyntaxExplanation: 'Syntax',
  InteractiveExamples: 'Interactive Playground',
  CodeExecution: 'Code Example',
  CodeVisualizer: 'Code Visualizer',
  PracticeProblems: 'Practice Problems',
  Quiz: 'Quiz',
  Assignment: 'Assignment',
  MiniProject: 'Mini Project',
  CapstoneProject: 'Capstone Project',
  InterviewQuestions: 'Interview Questions',
  CheatSheet: 'Cheat Sheet',
  Flashcards: 'Flashcards',
  RevisionNotes: 'Revision Notes',
  Summary: 'Summary',
  AiTutor: 'AI Tutor',
  Discussion: 'Discussion',
  Resources: 'Resources',
  NextLesson: 'Next Lesson',
};

function renderByType(block: EngineContentBlock, workspace: LessonEngineWorkspace) {
  switch (block.type) {
    case 'image':
      return <ImageBlock block={block} />;
    case 'video':
      return <VideoBlock block={block} />;
    case 'animation':
      return <AnimationBlock block={block} />;
    case 'flowchart':
    case 'mind_map':
      return <FlowchartBlock block={block} />;
    case 'interactive_diagram':
      return <InteractiveDiagramBlock block={block} />;
    case 'code_editor':
      return <CodePlaygroundBlock block={block} lessonId={workspace.lesson.id} />;
    case 'ai_tutor':
      return (
        <AiTutorBlock
          block={block}
          courseId={workspace.courseId}
          lessonId={workspace.lesson.id}
          lessonContext={block.content ?? undefined}
        />
      );
    default:
      return <MarkdownContentBlock block={block} />;
  }
}

function renderByBlockKey(blockKey: LessonBlockKey, workspace: LessonEngineWorkspace, blocks: EngineContentBlock[]) {
  switch (blockKey) {
    case 'Quiz':
      return <QuizBlock workspace={workspace} />;
    case 'Assignment':
      return <AssignmentBlock workspace={workspace} />;
    case 'MiniProject':
      return <ProjectBlock workspace={workspace} variant="mini" />;
    case 'CapstoneProject':
      return <ProjectBlock workspace={workspace} variant="capstone" />;
    case 'Flashcards':
      return <FlashcardsBlock sets={workspace.flashcardSets} />;
    case 'RevisionNotes':
      return <RevisionSummaryBlock workspace={workspace} />;
    case 'NextLesson':
      return <NextLessonBlock workspace={workspace} />;
    case 'AiTutor': {
      const tutorBlock = blocks.find((block) => block.type === 'ai_tutor') ?? blocks[0];
      return tutorBlock ? (
        <AiTutorBlock
          block={tutorBlock}
          courseId={workspace.courseId}
          lessonId={workspace.lesson.id}
          lessonContext={tutorBlock.content ?? undefined}
        />
      ) : (
        <AiTutorBlock
          block={{
            id: 'virtual-tutor',
            topicId: '',
            blockKey: 'AiTutor',
            type: 'ai_tutor',
            title: 'AI Tutor',
            content: null,
            contentJson: null,
            assetUrl: null,
            metadata: null,
            sortOrder: 0,
          }}
          courseId={workspace.courseId}
          lessonId={workspace.lesson.id}
        />
      );
    }
    case 'CodeExecution': {
      const codeBlock =
        blocks.find((block) => block.type === 'code_editor' || block.type === 'code_block' || block.type === 'code') ??
        blocks[0];
      return codeBlock ? (
        <CodePlaygroundBlock block={codeBlock} lessonId={workspace.lesson.id} />
      ) : (
        <p className="text-sm text-foreground-muted">No code example configured.</p>
      );
    }
    case 'InteractiveExamples': {
      const playground = blocks.find((block) => block.type === 'code_editor' || block.type === 'playground') ?? blocks[0];
      return playground ? (
        <CodePlaygroundBlock block={playground} lessonId={workspace.lesson.id} />
      ) : (
        <p className="text-sm text-foreground-muted">No interactive playground configured.</p>
      );
    }
    case 'CodeVisualizer':
      return blocks.length > 0 ? (
        <div className="space-y-4">
          {blocks.map((block) => (
            <div key={block.id}>{renderByType(block, workspace)}</div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-foreground-muted">Code visualizer content coming soon.</p>
      );
    case 'Discussion':
    case 'RealWorldExample':
    case 'Summary':
      return (
        <div className="space-y-4">
          {blocks.map((block) => (
            <div key={block.id}>{renderByType(block, workspace)}</div>
          ))}
        </div>
      );
    case 'Resources':
      return (
        <div className="space-y-4">
          {blocks.map((block) => (
            <div key={block.id}>{renderByType(block, workspace)}</div>
          ))}
        </div>
      );
    case 'MindMap':
      return blocks.length > 0 ? (
        <div className="space-y-4">
          {blocks.map((block) => (
            <div key={block.id}>{renderByType(block, workspace)}</div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-foreground-muted">Mind map not configured.</p>
      );
    default:
      return (
        <div className="space-y-4">
          {blocks.map((block) => (
            <div key={block.id}>{renderByType(block, workspace)}</div>
          ))}
        </div>
      );
  }
}

export function ContentBlockRenderer({
  blockKey,
  blocks,
  workspace,
}: {
  blockKey: LessonBlockKey;
  blocks: EngineContentBlock[];
  workspace: LessonEngineWorkspace;
}) {
  if (blocks.length === 0 && !['Quiz', 'Assignment', 'MiniProject', 'CapstoneProject', 'Flashcards', 'NextLesson', 'AiTutor'].includes(blockKey)) {
    return null;
  }

  return (
    <section aria-labelledby={`section-${blockKey}`} className="scroll-mt-24">
      <h2 id={`section-${blockKey}`} className="mb-4 text-h3 font-semibold text-foreground">
        {BLOCK_KEY_LABELS[blockKey]}
      </h2>
      {renderByBlockKey(blockKey, workspace, blocks)}
    </section>
  );
}
