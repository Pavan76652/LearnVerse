import {
  DndContext,
  closestCenter,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { LessonSectionRecord } from '@learnverse/content-engine';
import { EmptyState } from '@learnverse/ui';
import { Layers3 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useAdminSortableSensors } from '../lib/dnd-sensors';
import { SortableSectionCard } from './SortableSectionCard';

export interface SectionBuilderProps {
  sections: LessonSectionRecord[];
  expandedSectionId?: string;
  onExpandedSectionChange: (sectionId: string | undefined) => void;
  onReorder: (sections: LessonSectionRecord[]) => void;
  onDuplicate: (section: LessonSectionRecord) => void;
  onDelete: (section: LessonSectionRecord) => void;
  /** Renders the reusable editor body for an expanded section card. */
  renderSection: (section: LessonSectionRecord) => ReactNode;
  emptyAction?: ReactNode;
}

function normalizeOrder(sections: LessonSectionRecord[]): LessonSectionRecord[] {
  return sections.map((section, sortOrder) => ({ ...section, sortOrder }));
}

/**
 * Reusable section document canvas.
 * Supports pointer, touch, and keyboard reordering plus controlled
 * collapse/expand state. It is independent of lesson-specific content.
 */
export function SectionBuilder({
  sections,
  expandedSectionId,
  onExpandedSectionChange,
  onReorder,
  onDuplicate,
  onDelete,
  renderSection,
  emptyAction,
}: SectionBuilderProps) {
  const sensors = useAdminSortableSensors();

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const oldIndex = sections.findIndex((section) => section.id === active.id);
    const newIndex = sections.findIndex((section) => section.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    onReorder(normalizeOrder(arrayMove(sections, oldIndex, newIndex)));
  };

  if (sections.length === 0) {
    return (
      <EmptyState
        icon={<Layers3 className="h-7 w-7" />}
        title="No sections yet"
        description="Add a reusable section to start composing this lesson."
        action={emptyAction}
        className="rounded-2xl border border-dashed border-border/70 bg-surface/40"
      />
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext
        items={sections.map((section) => section.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3" aria-label="Lesson sections">
          {sections.map((section) => {
            const expanded = expandedSectionId === section.id;
            return (
              <SortableSectionCard
                key={section.id}
                section={section}
                selected={expanded}
                onSelect={() => onExpandedSectionChange(expanded ? undefined : section.id)}
                onDuplicate={() => onDuplicate(section)}
                onDelete={() => onDelete(section)}
              >
                {renderSection(section)}
              </SortableSectionCard>
            );
          })}
        </div>
      </SortableContext>
    </DndContext>
  );
}
