import type { ContentBlockRecord } from '@learnverse/content-engine';
import { BlockShell } from '../components/BlockShell';
import { RichMarkdown } from '../components/RichMarkdown';

export function FormulaBlock({ block }: { block: ContentBlockRecord<'formula'> }) {
  const { latex, displayMode, caption } = block.payload;
  const wrapped = displayMode ? `$$${latex}$$` : `$${latex}$`;

  return (
    <BlockShell type="formula" title={block.title ?? undefined} status={block.status}>
      <RichMarkdown content={wrapped} />
      {caption ? <p className="mt-2 text-center text-sm text-foreground-muted">{caption}</p> : null}
    </BlockShell>
  );
}
