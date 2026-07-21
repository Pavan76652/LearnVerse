import type { ContentBlockRecord } from '@learnverse/content-engine';
import { BlockShell } from '../components/BlockShell';
import { RichMarkdown } from '../components/RichMarkdown';

export function ParagraphBlock({ block }: { block: ContentBlockRecord<'paragraph'> }) {
  return (
    <BlockShell type="paragraph" title={block.title ?? undefined} status={block.status}>
      <RichMarkdown content={block.payload.markdown} />
    </BlockShell>
  );
}
