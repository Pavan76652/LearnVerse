import {
  Button,
  DURATION,
  EASE_OUT_EXPO,
  Text,
  cn,
} from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Check,
  Eye,
  Info,
  Lightbulb,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { InteractionShell } from './InteractionShell';
import { ActivityConfigEmpty } from './InteractionStates';
import { ratioProgress } from './interaction-utils';
import type {
  ClickToExploreBlock,
  ExploreIconName,
  ExploreItem,
} from './types';

export const EXPLORE_ICONS: Record<ExploreIconName, LucideIcon> = {
  book: BookOpen,
  eye: Eye,
  info: Info,
  lightbulb: Lightbulb,
  search: Search,
  sparkles: Sparkles,
  target: Target,
  zap: Zap,
};

export interface ClickToExploreEngineProps {
  block: ClickToExploreBlock;
  onProgress?: (progress: number, completed: boolean) => void;
  onItemExplore?: (item: ExploreItem, index: number) => void;
  onReset?: () => void;
  className?: string;
}

function ExploreIcon({
  item,
  explored,
}: {
  item: ExploreItem;
  explored: boolean;
}) {
  const Icon = explored ? Check : EXPLORE_ICONS[item.icon ?? 'eye'];
  return (
    <span
      className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors',
        explored
          ? 'bg-success/10 text-success'
          : 'bg-primary/10 text-primary',
      )}
    >
      <Icon className="h-4 w-4" aria-hidden />
    </span>
  );
}

function DetailContent({ item }: { item: ExploreItem }) {
  return (
    <>
      {item.image ? (
        <figure className="mb-4 overflow-hidden rounded-xl border border-border/60 bg-background-subtle">
          <img
            src={item.image.src}
            alt={item.image.alt}
            className="aspect-video w-full object-cover"
            loading="lazy"
            decoding="async"
          />
          {item.image.caption ? (
            <figcaption className="px-3 py-2 text-caption text-foreground-muted">
              {item.image.caption}
            </figcaption>
          ) : null}
        </figure>
      ) : null}
      <Text size="sm" className="leading-relaxed text-foreground-secondary">
        {item.description}
      </Text>
    </>
  );
}

function ExplorationCard({
  item,
  active,
  explored,
  locked,
  reduceMotion,
  onSelect,
}: {
  item: ExploreItem;
  active: boolean;
  explored: boolean;
  locked: boolean;
  reduceMotion: boolean | null;
  onSelect: () => void;
}) {
  return (
    <motion.article
      layout={!reduceMotion}
      className={cn(
        'overflow-hidden rounded-2xl border bg-surface transition-colors',
        active
          ? 'border-primary/50 shadow-lv-sm'
          : 'border-border/70 hover:border-primary/30',
        locked && 'opacity-55',
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        disabled={locked}
        aria-expanded={active}
        className="lv-focus-ring flex min-h-24 w-full items-start gap-3 p-4 text-left disabled:cursor-not-allowed"
      >
        <ExploreIcon item={item} explored={explored} />
        <span className="min-w-0 flex-1">
          {item.eyebrow ? (
            <span className="block text-caption font-semibold uppercase tracking-wide text-primary">
              {item.eyebrow}
            </span>
          ) : null}
          <span className="mt-0.5 block font-semibold text-foreground">{item.label}</span>
          {locked ? (
            <span className="mt-1 block text-caption text-foreground-muted">
              Explore the previous item first
            </span>
          ) : null}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {active ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0 : DURATION.normal, ease: EASE_OUT_EXPO }}
            className="overflow-hidden"
          >
            <div className="border-t border-border/60 px-4 pb-4 pt-3">
              <DetailContent item={item} />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}

export function ClickToExploreEngine({
  block,
  onProgress,
  onItemExplore,
  onReset,
  className,
}: ClickToExploreEngineProps) {
  const reduceMotion = useReducedMotion();
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [activeIds, setActiveIds] = useState<Set<string>>(new Set());
  const progress = ratioProgress(visited.size, block.items.length);
  const nextIndex = block.items.findIndex((item) => !visited.has(item.id));
  const useHotspots =
    block.layout !== 'cards' &&
    Boolean(block.stageImage) &&
    block.items.length > 0 &&
    block.items.every((item) => item.hotspot);

  const itemIndex = useMemo(
    () => new Map(block.items.map((item, index) => [item.id, index])),
    [block.items],
  );

  const isLocked = (index: number) =>
    Boolean(block.sequential && nextIndex >= 0 && index > nextIndex);

  const select = (item: ExploreItem, index: number) => {
    if (isLocked(index)) return;

    const wasVisited = visited.has(item.id);
    const nextVisited = new Set(visited).add(item.id);
    setVisited(nextVisited);
    setActiveIds((current) => {
      const next = new Set(block.allowMultiple ? current : []);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });

    const nextProgress = ratioProgress(nextVisited.size, block.items.length);
    onProgress?.(nextProgress, nextProgress === 100);
    if (!wasVisited) onItemExplore?.(item, index);
  };

  const reset = () => {
    setVisited(new Set());
    setActiveIds(new Set());
    onProgress?.(0, false);
    onReset?.();
  };

  const activeItem = block.items.find((item) => activeIds.has(item.id));

  if (block.items.length === 0) {
    return (
      <InteractionShell title={block.title} instructions={block.instructions} className={className}>
        <ActivityConfigEmpty message="No explore items configured for this activity." />
      </InteractionShell>
    );
  }

  return (
    <InteractionShell
      title={block.title}
      instructions={block.instructions}
      progress={progress}
      completed={progress === 100}
      className={className}
    >
      {useHotspots && block.stageImage ? (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.6fr)]">
          <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-background-subtle">
            <img
              src={block.stageImage.src}
              alt={block.stageImage.alt}
              className="block h-auto w-full"
              loading="lazy"
              decoding="async"
            />
            {block.items.map((item, index) => {
              if (!item.hotspot) return null;
              const active = activeIds.has(item.id);
              const explored = visited.has(item.id);
              const locked = isLocked(index);
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => select(item, index)}
                  disabled={locked}
                  aria-label={`${item.label}${locked ? ', locked' : ''}`}
                  aria-pressed={active}
                  initial={reduceMotion ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={reduceMotion || locked ? undefined : { scale: 1.08 }}
                  whileTap={reduceMotion || locked ? undefined : { scale: 0.94 }}
                  transition={{ duration: reduceMotion ? 0 : DURATION.fast, ease: EASE_OUT_EXPO }}
                  style={{
                    left: `${Math.max(0, Math.min(100, item.hotspot.x))}%`,
                    top: `${Math.max(0, Math.min(100, item.hotspot.y))}%`,
                  }}
                  className={cn(
                    'lv-focus-ring absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 shadow-lv-md',
                    explored
                      ? 'border-success bg-success text-white'
                      : 'border-white bg-primary text-white',
                    active && 'ring-4 ring-primary/25',
                    locked && 'cursor-not-allowed grayscale opacity-55',
                  )}
                >
                  {explored ? (
                    <Check className="h-4 w-4" aria-hidden />
                  ) : (
                    <span className="text-body-sm font-bold">{index + 1}</span>
                  )}
                </motion.button>
              );
            })}
            {block.stageImage.caption ? (
              <div className="absolute inset-x-0 bottom-0 bg-black/60 px-3 py-2 text-caption text-white">
                {block.stageImage.caption}
              </div>
            ) : null}
          </div>

          <div className="min-h-40 rounded-2xl border border-border/70 bg-surface p-4" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              {activeItem ? (
                <motion.div
                  key={activeItem.id}
                  initial={reduceMotion ? false : { opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, x: -10 }}
                  transition={{ duration: reduceMotion ? 0 : DURATION.normal, ease: EASE_OUT_EXPO }}
                >
                  <div className="mb-3 flex items-start gap-3">
                    <ExploreIcon item={activeItem} explored />
                    <div>
                      {activeItem.eyebrow ? (
                        <Text size="caption" className="font-semibold uppercase tracking-wide text-primary">
                          {activeItem.eyebrow}
                        </Text>
                      ) : null}
                      <Text className="font-semibold">{activeItem.label}</Text>
                    </div>
                  </div>
                  <DetailContent item={activeItem} />
                </motion.div>
              ) : (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Target className="h-7 w-7 text-primary" aria-hidden />
                  <Text className="mt-3 font-semibold">Choose a hotspot</Text>
                  <Text size="sm" className="mt-1 text-foreground-muted">
                    Select an available marker to reveal its details.
                  </Text>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {block.items.map((item, index) => (
            <ExplorationCard
              key={item.id}
              item={item}
              active={activeIds.has(item.id)}
              explored={visited.has(item.id)}
              locked={isLocked(index)}
              reduceMotion={reduceMotion}
              onSelect={() => select(item, index)}
            />
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Text size="caption" className="text-foreground-muted" role="status" aria-live="polite">
          {progress === 100
            ? 'Exploration complete'
            : block.sequential && nextIndex >= 0
              ? `Next: ${block.items[nextIndex]?.label}`
              : `${visited.size} of ${block.items.length} explored`}
        </Text>
        <Button
          size="sm"
          variant="ghost"
          disabled={visited.size === 0 && activeIds.size === 0}
          onClick={reset}
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          {block.resetLabel ?? 'Reset exploration'}
        </Button>
      </div>
    </InteractionShell>
  );
}

/** Backward-compatible concise name for the exploration engine. */
export const ClickToExplore = ClickToExploreEngine;
