import { InteractiveDiagram } from '../interactive-diagram';
import { InteractionShell } from './InteractionShell';
import { ActivityConfigEmpty } from './InteractionStates';
import type { InteractiveDiagramLearningBlock } from './types';

type ProgressReporter = (progress: number, completed: boolean) => void;

/** Thin adapter around the reusable Interactive Diagram / Visual Engine. */
export function InteractiveDiagramActivity({
  block,
  onProgress,
}: {
  block: InteractiveDiagramLearningBlock;
  onProgress?: ProgressReporter;
}) {
  if (!block.data) {
    return (
      <InteractionShell title={block.title} instructions={block.instructions}>
        <ActivityConfigEmpty message="No diagram data configured for this activity." />
      </InteractionShell>
    );
  }

  return (
    <InteractionShell title={block.title} instructions={block.instructions}>
      <InteractiveDiagram
        data={block.data}
        onPartSelect={() => onProgress?.(100, true)}
        className="border-0 bg-transparent p-0 shadow-none"
      />
    </InteractionShell>
  );
}
