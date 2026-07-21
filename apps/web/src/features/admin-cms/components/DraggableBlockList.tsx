import {
  DndContext,
  closestCenter,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { ContentBlockRecord } from '@learnverse/content-engine';
import { getBlockDefinition } from '@learnverse/content-engine';
import { Badge, Button, Text, cn } from '@learnverse/ui';
import { Copy, GripVertical, Trash2 } from 'lucide-react';
import { useAdminSortableSensors } from '../lib/dnd-sensors';

export interface DraggableBlockListProps {
  blocks: ContentBlockRecord[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onReorder: (blocks: ContentBlockRecord[]) => void;
  onDelete?: (id: string) => void;
  onDuplicate?: (id: string) => void;
}

function blockPreview(block: ContentBlockRecord): string {
  return (
    block.title ??
    (block.payload as { markdown?: string }).markdown?.slice(0, 60) ??
    'Empty block'
  );
}

function SortableBlockRow({
  block,
  index,
  selected,
  onSelect,
  onDelete,
  onDuplicate,
}: {
  block: ContentBlockRecord;
  index: number;
  selected: boolean;
  onSelect: () => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
}) {
  const sortable = useSortable({ id: block.id });
  const label = getBlockDefinition(block.type).label;
  return (
    <div
      ref={sortable.setNodeRef}
      role="listitem"
      style={{
        transform: CSS.Transform.toString(sortable.transform),
        transition: sortable.transition,
      }}
      className={cn(
        'group flex items-center gap-1.5 rounded-lv border py-2 pl-1.5 pr-2.5 transition-[border-color,box-shadow,opacity] duration-fast',
        selected ? 'border-primary bg-primary/5' : 'border-border bg-surface hover:border-border-strong',
        sortable.isDragging && 'z-10 opacity-60 shadow-lv-lg',
      )}
    >
      <button
        type="button"
        className="lv-focus-ring cursor-grab touch-none rounded-md p-1 text-foreground-muted hover:bg-background-subtle hover:text-foreground active:cursor-grabbing"
        aria-label={`Reorder block ${index + 1}: ${label}`}
        {...sortable.attributes}
        {...sortable.listeners}
      >
        <GripVertical className="h-4 w-4" aria-hidden />
      </button>
      <button
        type="button"
        className="lv-focus-ring min-w-0 flex-1 rounded-md text-left"
        onClick={onSelect}
        aria-current={selected ? 'true' : undefined}
      >
        <span className="flex items-center gap-2">
          <Text size="sm" className="truncate font-medium">
            {label}
          </Text>
          {block.status === 'draft' ? (
            <Badge variant="warning" className="shrink-0 px-1.5 py-0 text-[10px]">
              draft
            </Badge>
          ) : null}
        </span>
        <Text size="caption" className="line-clamp-1 text-foreground-muted">
          {blockPreview(block)}
        </Text>
      </button>
      <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        {onDuplicate ? (
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={onDuplicate}
            aria-label={`Duplicate ${label}`}
            title="Duplicate block"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden />
          </Button>
        ) : null}
        {onDelete ? (
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={onDelete}
            aria-label={`Delete ${label}`}
            title="Delete block"
          >
            <Trash2 className="h-3.5 w-3.5 text-error" aria-hidden />
          </Button>
        ) : null}
      </div>
      <Text size="caption" className="w-6 shrink-0 text-right tabular-nums text-foreground-muted" aria-hidden>
        {index + 1}
      </Text>
    </div>
  );
}

/**
 * Sortable block list with pointer, touch, and keyboard reordering —
 * shares the same @dnd-kit interaction model as sections.
 */
export function DraggableBlockList({
  blocks,
  selectedId,
  onSelect,
  onReorder,
  onDelete,
  onDuplicate,
}: DraggableBlockListProps) {
  const sensors = useAdminSortableSensors();

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = blocks.findIndex((block) => block.id === active.id);
    const to = blocks.findIndex((block) => block.id === over.id);
    if (from < 0 || to < 0) return;
    onReorder(arrayMove(blocks, from, to).map((block, index) => ({ ...block, sortOrder: index })));
  };

  if (blocks.length === 0) {
    return (
      <div className="rounded-lv border border-dashed border-border/70 bg-background-subtle/40 px-3 py-4 text-center">
        <Text size="sm" className="text-foreground-muted">
          No blocks yet. Add one from the palette.
        </Text>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={blocks.map((block) => block.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2" role="list" aria-label="Section blocks">
          {blocks.map((block, index) => (
            <SortableBlockRow
              key={block.id}
              block={block}
              index={index}
              selected={selectedId === block.id}
              onSelect={() => onSelect(block.id)}
              onDelete={onDelete ? () => onDelete(block.id) : undefined}
              onDuplicate={onDuplicate ? () => onDuplicate(block.id) : undefined}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
