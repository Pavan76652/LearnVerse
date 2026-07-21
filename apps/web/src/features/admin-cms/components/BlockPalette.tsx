import {
  BLOCK_DEFINITIONS,
  BLOCKS_BY_CATEGORY,
  type ContentBlockType,
  type BlockCategory,
} from '@learnverse/content-engine';
import { Input, Text, cn } from '@learnverse/ui';
import { Plus, SearchX } from 'lucide-react';
import { memo, useMemo, useState } from 'react';

const CATEGORY_LABELS: Record<BlockCategory, string> = {
  text: 'Text',
  media: 'Media',
  code: 'Code',
  diagram: 'Diagrams',
  interactive: 'Interactive',
  assessment: 'Assessment',
  meta: 'Meta',
  resources: 'Resources',
};

export interface BlockPaletteProps {
  onAdd: (type: ContentBlockType) => void;
  /** When provided, only these block types are shown. Empty array = none. */
  allowedTypes?: readonly ContentBlockType[];
}

export const BlockPalette = memo(function BlockPalette({ onAdd, allowedTypes }: BlockPaletteProps) {
  const [activeCategory, setActiveCategory] = useState<BlockCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const catalog = useMemo(
    () =>
      allowedTypes === undefined
        ? BLOCK_DEFINITIONS
        : BLOCK_DEFINITIONS.filter((block) => allowedTypes.includes(block.type)),
    [allowedTypes],
  );

  const categories = useMemo(
    () =>
      (Object.keys(BLOCKS_BY_CATEGORY) as BlockCategory[]).filter((category) =>
        catalog.some((block) => block.category === category),
      ),
    [catalog],
  );

  const normalizedQuery = query.trim().toLowerCase();
  const blocks = catalog.filter((block) => {
    if (activeCategory !== 'all' && block.category !== activeCategory) return false;
    if (!normalizedQuery) return true;
    return (
      block.label.toLowerCase().includes(normalizedQuery) ||
      block.description.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div className="space-y-3">
      <div>
        <Text size="sm" className="font-semibold">
          Add block
        </Text>
        <Text size="caption" className="mt-0.5 text-foreground-muted">
          Blocks allowed in the selected section.
        </Text>
      </div>
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search blocks"
        aria-label="Search blocks"
        className="h-9 text-body-sm"
      />
      {categories.length > 1 ? (
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter blocks by category">
          {(['all', ...categories] as const).map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={cn(
                'lv-focus-ring rounded-full border px-2.5 py-1 text-caption font-medium transition-colors duration-fast',
                activeCategory === category
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border text-foreground-muted hover:border-border-strong hover:text-foreground',
              )}
            >
              {category === 'all' ? 'All' : CATEGORY_LABELS[category]}
            </button>
          ))}
        </div>
      ) : null}
      {blocks.length === 0 ? (
        <div className="rounded-lv border border-dashed border-border/70 bg-background-subtle/40 px-3 py-5 text-center">
          <SearchX className="mx-auto h-5 w-5 text-foreground-muted" aria-hidden />
          <Text size="caption" className="mt-1.5 text-foreground-muted">
            No blocks match this search.
          </Text>
        </div>
      ) : (
        <div className="max-h-[46vh] space-y-1.5 overflow-y-auto pr-0.5">
          {blocks.map((block) => (
            <button
              key={block.type}
              type="button"
              onClick={() => onAdd(block.type)}
              title={block.description}
              className="lv-focus-ring group flex w-full items-center gap-2.5 rounded-lv border border-border bg-surface px-2.5 py-2 text-left transition-colors duration-fast hover:border-primary/40 hover:bg-primary/5"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-background-subtle text-foreground-muted transition-colors duration-fast group-hover:bg-primary/10 group-hover:text-primary">
                <Plus className="h-3.5 w-3.5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-body-sm font-medium">{block.label}</span>
                <span className="block truncate text-caption text-foreground-muted">
                  {block.description}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
});
