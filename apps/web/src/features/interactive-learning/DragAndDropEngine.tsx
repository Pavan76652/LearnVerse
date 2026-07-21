import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Button,
  DURATION,
  EASE_OUT_EXPO,
  Text,
  cn,
} from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  CircleAlert,
  GripVertical,
  PackageOpen,
  RotateCcw,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { InteractionShell } from './InteractionShell';
import { ActivityConfigEmpty } from './InteractionStates';
import { ratioProgress } from './interaction-utils';
import type {
  DragDropBlock,
  DragDropItem,
  DropTarget,
} from './types';

type FeedbackStatus = 'success' | 'error';
type Feedback = { itemId: string; status: FeedbackStatus } | null;

export interface DragAndDropResult {
  order: string[];
  placements: Record<string, string>;
  correctCount: number;
  completed: boolean;
}

export interface DragAndDropEngineProps {
  block: DragDropBlock;
  onProgress?: (progress: number, completed: boolean) => void;
  onChange?: (result: DragAndDropResult) => void;
  onComplete?: (result: DragAndDropResult) => void;
  onReset?: () => void;
  className?: string;
}

export interface DragItemProps {
  item: DragDropItem;
  selected?: boolean;
  feedback?: FeedbackStatus;
  disabled?: boolean;
  onSelect?: () => void;
}

export function DragItem({
  item,
  selected,
  feedback,
  disabled,
  onSelect,
}: DragItemProps) {
  const draggable = useDraggable({ id: item.id, disabled });
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      ref={draggable.setNodeRef}
      type="button"
      style={{ transform: CSS.Translate.toString(draggable.transform) }}
      onClick={onSelect}
      disabled={disabled}
      {...draggable.attributes}
      {...draggable.listeners}
      aria-pressed={selected}
      animate={
        reduceMotion
          ? undefined
          : feedback === 'error'
            ? { x: [0, -6, 6, -4, 4, 0] }
            : feedback === 'success'
              ? { scale: [1, 1.04, 1] }
              : undefined
      }
      transition={{ duration: reduceMotion ? 0 : DURATION.normal, ease: EASE_OUT_EXPO }}
      className={cn(
        'lv-focus-ring flex w-full touch-none items-center gap-3 rounded-xl border bg-surface px-3 py-2.5 text-left text-body-sm font-medium shadow-sm transition-colors',
        selected && 'border-primary bg-primary/10 text-primary',
        feedback === 'success' && 'border-success/60 bg-success/5 text-success',
        feedback === 'error' && 'border-error/60 bg-error/5 text-error',
        !selected && !feedback && 'border-border/70 hover:border-primary/30',
        draggable.isDragging && 'opacity-35',
      )}
    >
      <GripVertical className="h-4 w-4 shrink-0 text-foreground-muted" aria-hidden />
      {item.image ? (
        <img
          src={item.image.src}
          alt={item.image.alt}
          className="h-9 w-9 shrink-0 rounded-lg object-cover"
          draggable={false}
        />
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block">{item.label}</span>
        {item.description ? (
          <span className="mt-0.5 block text-caption font-normal text-foreground-muted">
            {item.description}
          </span>
        ) : null}
      </span>
      {feedback === 'success' ? <Check className="h-4 w-4 shrink-0" aria-hidden /> : null}
      {feedback === 'error' ? <CircleAlert className="h-4 w-4 shrink-0" aria-hidden /> : null}
    </motion.button>
  );
}

interface SortableDragItemProps extends Omit<DragItemProps, 'overlay'> {
  position: number;
}

function SortableDragItem({
  item,
  position,
  feedback,
}: SortableDragItemProps) {
  const sortable = useSortable({ id: item.id });
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      ref={sortable.setNodeRef}
      style={{
        transform: CSS.Transform.toString(sortable.transform),
        transition: sortable.transition,
      }}
      layout={!reduceMotion}
      animate={
        reduceMotion
          ? undefined
          : feedback === 'error'
            ? { x: [0, -6, 6, -4, 4, 0] }
            : feedback === 'success'
              ? { scale: [1, 1.025, 1] }
              : undefined
      }
      className={cn(
        'flex items-center gap-3 rounded-xl border bg-surface px-3 py-2.5 shadow-sm',
        feedback === 'success' && 'border-success/60 bg-success/5',
        feedback === 'error' && 'border-error/60 bg-error/5',
        !feedback && 'border-border/70',
        sortable.isDragging && 'z-10 opacity-35',
      )}
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background-subtle text-caption font-bold text-foreground-muted">
        {position + 1}
      </span>
      <button
        type="button"
        {...sortable.attributes}
        {...sortable.listeners}
        className="lv-focus-ring flex min-w-0 flex-1 touch-none items-center gap-3 rounded-lg text-left"
        aria-label={`Move ${item.label}, currently position ${position + 1}`}
      >
        <GripVertical className="h-4 w-4 shrink-0 text-foreground-muted" aria-hidden />
        {item.image ? (
          <img
            src={item.image.src}
            alt={item.image.alt}
            className="h-9 w-9 shrink-0 rounded-lg object-cover"
            draggable={false}
          />
        ) : null}
        <span className="min-w-0 flex-1 text-body-sm font-medium">{item.label}</span>
      </button>
      {feedback === 'success' ? <Check className="h-4 w-4 text-success" aria-hidden /> : null}
      {feedback === 'error' ? <CircleAlert className="h-4 w-4 text-error" aria-hidden /> : null}
    </motion.div>
  );
}

export interface DropContainerProps {
  target: DropTarget;
  items: DragDropItem[];
  selectedItem?: DragDropItem;
  feedback?: Feedback;
  onPlaceSelected?: () => void;
  renderItem?: (item: DragDropItem) => ReactNode;
}

export function DropContainer({
  target,
  items,
  selectedItem,
  feedback,
  onPlaceSelected,
  renderItem,
}: DropContainerProps) {
  const reduceMotion = useReducedMotion();
  const droppable = useDroppable({ id: target.id });
  const atCapacity = typeof target.capacity === 'number' && items.length >= target.capacity;

  return (
    <motion.div
      ref={droppable.setNodeRef}
      role="button"
      tabIndex={selectedItem && !atCapacity ? 0 : -1}
      onClick={(event) => {
        if ((event.target as Element).closest('button')) return;
        if (selectedItem && !atCapacity) onPlaceSelected?.();
      }}
      onKeyDown={(event) => {
        if (selectedItem && !atCapacity && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          onPlaceSelected?.();
        }
      }}
      aria-label={`${target.label} drop container${atCapacity ? ', full' : ''}`}
      animate={
        reduceMotion || !droppable.isOver ? { scale: 1 } : { scale: 1.01 }
      }
      transition={{ duration: reduceMotion ? 0 : DURATION.fast }}
      className={cn(
        'min-h-36 rounded-2xl border-2 border-dashed p-3 transition-colors',
        droppable.isOver && !atCapacity
          ? 'border-primary bg-primary/5'
          : 'border-border-strong bg-background-subtle/40',
        selectedItem && !atCapacity && 'cursor-pointer border-primary/50',
        atCapacity && 'opacity-75',
      )}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <Text size="sm" className="font-semibold">{target.label}</Text>
          {target.description ? (
            <Text size="caption" className="mt-0.5 text-foreground-muted">
              {target.description}
            </Text>
          ) : null}
        </div>
        {typeof target.capacity === 'number' ? (
          <span className="rounded-full bg-background px-2 py-1 text-caption tabular-nums text-foreground-muted">
            {items.length}/{target.capacity}
          </span>
        ) : null}
      </div>
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout={!reduceMotion}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
            >
              {renderItem ? renderItem(item) : (
                <DragItem
                  item={item}
                  feedback={feedback?.itemId === item.id ? feedback.status : undefined}
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        {items.length === 0 ? (
          <div className="flex min-h-16 items-center justify-center gap-2 rounded-xl border border-dashed border-border/60 text-caption text-foreground-muted">
            <PackageOpen className="h-4 w-4" aria-hidden />
            Drop items here
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}

export function DragAndDropEngine({
  block,
  onProgress,
  onChange,
  onComplete,
  onReset,
  className,
}: DragAndDropEngineProps) {
  const mode = block.mode ?? 'categorize';
  const isOrdering = mode === 'sort' || mode === 'arrange_steps';
  const targets = block.targets ?? [];
  const expectedOrder = block.correctOrder ?? block.items.map((item) => item.id);
  const [order, setOrder] = useState(() => block.items.map((item) => item.id));
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const completionReported = useRef(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(
    () => () => {
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    },
    [],
  );

  const itemById = useMemo(
    () => new Map(block.items.map((item) => [item.id, item])),
    [block.items],
  );
  const orderedItems = order.flatMap((id) => {
    const item = itemById.get(id);
    return item ? [item] : [];
  });
  const availableItems = block.items.filter((item) => !placements[item.id]);
  const correctCount = isOrdering
    ? order.filter((id, index) => expectedOrder[index] === id).length
    : block.items.filter((item) => placements[item.id] === item.targetId).length;
  const completed = block.items.length > 0 && correctCount === block.items.length;
  const progress = ratioProgress(correctCount, block.items.length);

  const showFeedback = (itemId: string, status: FeedbackStatus) => {
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    setFeedback({ itemId, status });
    feedbackTimer.current = setTimeout(() => setFeedback(null), 900);
  };

  const emit = (nextOrder: string[], nextPlacements: Record<string, string>) => {
    const nextCorrectCount = isOrdering
      ? nextOrder.filter((id, index) => expectedOrder[index] === id).length
      : block.items.filter((item) => nextPlacements[item.id] === item.targetId).length;
    const nextCompleted = block.items.length > 0 && nextCorrectCount === block.items.length;
    const result: DragAndDropResult = {
      order: nextOrder,
      placements: nextPlacements,
      correctCount: nextCorrectCount,
      completed: nextCompleted,
    };
    onProgress?.(ratioProgress(nextCorrectCount, block.items.length), nextCompleted);
    onChange?.(result);
    if (nextCompleted && !completionReported.current) {
      completionReported.current = true;
      onComplete?.(result);
    }
  };

  const place = (itemId: string, targetId: string) => {
    const item = itemById.get(itemId);
    const target = targets.find((candidate) => candidate.id === targetId);
    if (!item || !target) return;

    const targetCount = Object.values(placements).filter((id) => id === targetId).length;
    const movingWithinTarget = placements[itemId] === targetId;
    if (
      typeof target.capacity === 'number' &&
      targetCount >= target.capacity &&
      !movingWithinTarget
    ) {
      showFeedback(itemId, 'error');
      return;
    }

    const correct = item.targetId === targetId;
    showFeedback(itemId, correct ? 'success' : 'error');
    setSelectedId(null);
    if (!correct && block.validateOnDrop !== false) return;

    const next = { ...placements, [itemId]: targetId };
    setPlacements(next);
    emit(order, next);
  };

  const handleDragStart = (event: DragStartEvent) => setActiveId(String(event.active.id));
  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    if (!event.over || event.active.id === event.over.id) return;
    const itemId = String(event.active.id);

    if (isOrdering) {
      const from = order.indexOf(itemId);
      const to = order.indexOf(String(event.over.id));
      if (from < 0 || to < 0) return;
      const next = arrayMove(order, from, to);
      const correct = expectedOrder[to] === itemId;
      setOrder(next);
      showFeedback(itemId, correct ? 'success' : 'error');
      emit(next, placements);
      return;
    }

    place(itemId, String(event.over.id));
  };

  const reset = () => {
    const initialOrder = block.items.map((item) => item.id);
    setOrder(initialOrder);
    setPlacements({});
    setSelectedId(null);
    setActiveId(null);
    setFeedback(null);
    completionReported.current = false;
    onProgress?.(0, false);
    onChange?.({ order: initialOrder, placements: {}, correctCount: 0, completed: false });
    onReset?.();
  };

  const activeItem = activeId ? itemById.get(activeId) : undefined;
  const selectedItem = selectedId ? itemById.get(selectedId) : undefined;

  if (block.items.length === 0) {
    return (
      <InteractionShell title={block.title} instructions={block.instructions} className={className}>
        <ActivityConfigEmpty message="No drag-and-drop items configured for this activity." />
      </InteractionShell>
    );
  }

  return (
    <InteractionShell
      title={block.title}
      instructions={block.instructions}
      progress={progress}
      completed={completed}
      className={className}
    >
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragCancel={() => setActiveId(null)}
        onDragEnd={handleDragEnd}
      >
        {isOrdering ? (
          <SortableContext items={order} strategy={verticalListSortingStrategy}>
            <div className="mx-auto max-w-2xl space-y-2">
              {orderedItems.map((item, index) => (
                <SortableDragItem
                  key={item.id}
                  item={item}
                  position={index}
                  feedback={feedback?.itemId === item.id ? feedback.status : undefined}
                />
              ))}
            </div>
          </SortableContext>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(14rem,0.65fr)_minmax(0,1.35fr)]">
            <div>
              <Text size="caption" className="mb-2 font-semibold uppercase tracking-wide text-foreground-muted">
                Items
              </Text>
              <div className="space-y-2">
                {availableItems.map((item) => (
                  <DragItem
                    key={item.id}
                    item={item}
                    selected={selectedId === item.id}
                    feedback={feedback?.itemId === item.id ? feedback.status : undefined}
                    onSelect={() => setSelectedId((current) => current === item.id ? null : item.id)}
                  />
                ))}
                {availableItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border p-4 text-center">
                    <Check className="mx-auto h-5 w-5 text-success" aria-hidden />
                    <Text size="sm" className="mt-1 text-foreground-muted">All items placed</Text>
                  </div>
                ) : null}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {targets.map((target) => (
                <DropContainer
                  key={target.id}
                  target={target}
                  selectedItem={selectedItem}
                  feedback={feedback}
                  onPlaceSelected={() => selectedItem && place(selectedItem.id, target.id)}
                  items={block.items.filter((item) => placements[item.id] === target.id)}
                  renderItem={(item) => (
                    <DragItem
                      item={item}
                      selected={selectedId === item.id}
                      feedback={feedback?.itemId === item.id ? feedback.status : undefined}
                      onSelect={() => setSelectedId(item.id)}
                    />
                  )}
                />
              ))}
            </div>
          </div>
        )}
        <DragOverlay>
          {activeItem ? (
            <div className="flex cursor-grabbing items-center gap-3 rounded-xl border border-primary/50 bg-surface px-3 py-2.5 text-body-sm font-medium shadow-lv-lg">
              <GripVertical className="h-4 w-4 text-foreground-muted" aria-hidden />
              {activeItem.image ? (
                <img
                  src={activeItem.image.src}
                  alt=""
                  className="h-9 w-9 rounded-lg object-cover"
                  draggable={false}
                />
              ) : null}
              {activeItem.label}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Text size="caption" className="text-foreground-muted" role="status" aria-live="polite">
          {feedback?.status === 'success'
            ? 'Correct placement'
            : feedback?.status === 'error'
              ? 'Try another position'
              : completed
                ? 'Activity completed'
                : `${correctCount} of ${block.items.length} correct`}
        </Text>
        <Button
          size="sm"
          variant="ghost"
          onClick={reset}
          disabled={!isOrdering && Object.keys(placements).length === 0}
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          {block.resetLabel ?? 'Reset activity'}
        </Button>
      </div>
    </InteractionShell>
  );
}

/** Backward-compatible concise name for the drag-and-drop engine. */
export const DragDrop = DragAndDropEngine;
