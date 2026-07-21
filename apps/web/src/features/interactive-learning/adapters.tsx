import type { ReactNode } from 'react';
import { InteractiveLearningEngine, type InteractiveLearningEngineProps } from './InteractiveLearningEngine';
import type { InteractiveLearningBlock, InteractionProgress } from './types';

/**
 * Embed Interactive Learning Engine content as a Story Engine scene visual.
 * Story scenes accept `visual?: ReactNode` — this helper keeps wiring consistent.
 */
export function toStorySceneVisual(
  props: InteractiveLearningEngineProps,
): ReactNode {
  return <InteractiveLearningEngine {...props} />;
}

/**
 * Build a Visual Learning Container item that hosts Interactive Learning activities.
 * VisualLearningItem.content is engine-agnostic ReactNode.
 */
export function toVisualLearningItem(options: {
  id: string;
  label: string;
  description?: string;
  blocks: InteractiveLearningBlock[];
  title?: string;
  onBlockProgress?: (progress: InteractionProgress) => void;
  onComplete?: () => void;
}): {
  id: string;
  label: string;
  description?: string;
  content: ReactNode;
} {
  return {
    id: options.id,
    label: options.label,
    description: options.description,
    content: (
      <InteractiveLearningEngine
        blocks={options.blocks}
        title={options.title}
        onBlockProgress={options.onBlockProgress}
        onComplete={options.onComplete}
        className="p-1"
      />
    ),
  };
}
