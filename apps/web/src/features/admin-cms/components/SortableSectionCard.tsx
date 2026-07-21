import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  SECTION_REGISTRY,
  type LessonSectionRecord,
} from '@learnverse/content-engine';
import { Badge, Button, Card, Text, cn } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronRight, Copy, GripVertical, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';

export function SortableSectionCard({
  section,
  selected,
  onSelect,
  onDuplicate,
  onDelete,
  children,
}: {
  section: LessonSectionRecord;
  selected: boolean;
  onSelect: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  children?: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const sortable = useSortable({ id: section.id });
  const definition = SECTION_REGISTRY[section.type];

  return (
    <Card
      ref={sortable.setNodeRef}
      style={{
        transform: CSS.Transform.toString(sortable.transform),
        transition: sortable.transition,
      }}
      className={cn(
        'overflow-hidden border-border/70 bg-surface/85 transition-[border-color,box-shadow,opacity] duration-fast',
        selected && 'border-primary/50 shadow-lv-md',
        sortable.isDragging && 'z-20 opacity-60 shadow-lv-xl',
      )}
    >
      <div className="flex items-center gap-2 px-3 py-2.5">
        <button
          type="button"
          className="lv-focus-ring cursor-grab touch-none rounded-md p-1.5 text-foreground-muted hover:bg-background-subtle hover:text-foreground active:cursor-grabbing"
          aria-label={`Reorder ${definition.label}`}
          {...sortable.attributes}
          {...sortable.listeners}
        >
          <GripVertical className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={onSelect}
          className="lv-focus-ring flex min-w-0 flex-1 items-center gap-2 rounded-md text-left"
          aria-expanded={selected}
        >
          {selected ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-foreground-muted" aria-hidden />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-foreground-muted" aria-hidden />
          )}
          <span className="min-w-0">
            <Text className="truncate font-semibold">{section.title || definition.label}</Text>
            <Text size="caption" className="truncate text-foreground-muted">
              {definition.description}
            </Text>
          </span>
        </button>
        <Badge variant="outline" className="hidden shrink-0 sm:inline-flex">
          {section.blocks.length} {section.blocks.length === 1 ? 'block' : 'blocks'}
        </Badge>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onDuplicate}
          aria-label={`Duplicate ${definition.label}`}
          title="Duplicate section"
        >
          <Copy className="h-4 w-4" aria-hidden />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onDelete}
          aria-label={`Delete ${definition.label}`}
          title="Delete section"
        >
          <Trash2 className="h-4 w-4 text-error" aria-hidden />
        </Button>
      </div>
      <AnimatePresence initial={false}>
        {selected ? (
          <motion.div
            key="content"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: 'easeOut' }}
            className="overflow-hidden border-t border-border/60"
          >
            <div className="p-4">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Card>
  );
}
