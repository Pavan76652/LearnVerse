import type { ContentBlockRecord } from '@learnverse/content-engine';
import { BlockShell } from '../components/BlockShell';

const LEVEL_CLASSES = {
  1: 'text-h1',
  2: 'text-h2',
  3: 'text-h3',
  4: 'text-h4',
  5: 'text-body-lg font-semibold',
  6: 'text-body font-semibold',
} as const;

const HEADING_TAGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;

export function HeadingBlock({ block }: { block: ContentBlockRecord<'heading'> }) {
  const { level, text, anchor } = block.payload;
  const Tag = HEADING_TAGS[level - 1] ?? 'h2';
  return (
    <BlockShell type="heading" status={block.status} noPadding>
      <Tag id={anchor ?? undefined} className={`${LEVEL_CLASSES[level]} px-4 py-3 md:px-6`}>
        {text}
      </Tag>
    </BlockShell>
  );
}
