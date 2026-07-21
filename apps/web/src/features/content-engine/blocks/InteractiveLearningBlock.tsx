import type { ContentBlockRecord, InteractiveLearningPayload } from '@learnverse/content-engine';
import { BlockShell } from '../components/BlockShell';
import {
  InteractiveLearningEngine,
  isInteractiveLearningBlock,
  type InteractiveLearningBlock,
} from '../../interactive-learning';

export function InteractiveLearningBlock({
  block,
}: {
  block: ContentBlockRecord<'interactive_learning'>;
}) {
  const payload = block.payload as InteractiveLearningPayload;
  const rawBlocks: unknown[] = payload.blocks ?? [];
  const blocks = rawBlocks.filter(isInteractiveLearningBlock);

  return (
    <BlockShell
      type="interactive_learning"
      title={payload.title ?? block.title ?? undefined}
      status={block.status}
      noPadding
    >
      <div className="p-4 sm:p-5">
        <InteractiveLearningEngine
          blocks={blocks}
          title={null}
          description={payload.instructions ?? null}
          emptyTitle="No activities configured"
          emptyDescription="Add interactive learning activities in the lesson builder to unlock this block."
        />
      </div>
    </BlockShell>
  );
}
