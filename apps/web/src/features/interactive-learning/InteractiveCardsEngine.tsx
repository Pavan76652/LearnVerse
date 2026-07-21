import { Button, DURATION, EASE_OUT_EXPO, Text, cn } from '@learnverse/ui';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type PanInfo,
} from 'framer-motion';
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Repeat,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { EXPLORE_ICONS } from './ClickToExploreEngine';
import { InteractionShell } from './InteractionShell';
import { ActivityConfigEmpty } from './InteractionStates';
import { ratioProgress } from './interaction-utils';
import type {
  InteractiveCardsBlock,
  InteractiveCardVariant,
  LearningCard,
} from './types';

export interface InteractiveCardsEngineProps {
  block: InteractiveCardsBlock;
  onProgress?: (progress: number, completed: boolean) => void;
  onCardView?: (card: LearningCard, index: number) => void;
  onReset?: () => void;
  className?: string;
}

const SWIPE_THRESHOLD = 90;

function CardBadge({ card }: { card: LearningCard }) {
  const Icon = card.icon ? EXPLORE_ICONS[card.icon] : Sparkles;
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
      <Icon className="h-4 w-4" aria-hidden />
    </span>
  );
}

function CardImage({ card }: { card: LearningCard }) {
  if (!card.image) return null;
  return (
    <img
      src={card.image.src}
      alt={card.image.alt}
      className="mb-3 aspect-video w-full rounded-xl object-cover"
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  );
}

function CardHeading({ card }: { card: LearningCard }) {
  return (
    <div className="flex items-start gap-3">
      <CardBadge card={card} />
      <div className="min-w-0">
        {card.eyebrow ? (
          <Text size="caption" className="font-semibold uppercase tracking-wide text-primary">
            {card.eyebrow}
          </Text>
        ) : null}
        <Text className="font-semibold">{card.title}</Text>
      </div>
    </div>
  );
}

function FlipCard({
  card,
  flipped,
  reduceMotion,
  onFlip,
}: {
  card: LearningCard;
  flipped: boolean;
  reduceMotion: boolean | null;
  onFlip: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onFlip}
      aria-pressed={flipped}
      aria-label={`${card.title}, ${flipped ? 'showing details' : 'showing summary'}, activate to flip`}
      className="lv-focus-ring group relative min-h-52 w-full rounded-2xl text-left [perspective:1200px]"
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 260, damping: 24 }
        }
        className="relative h-full min-h-52 w-full [transform-style:preserve-3d]"
      >
        <div
          className={cn(
            'absolute inset-0 flex flex-col rounded-2xl border border-border/70 bg-surface p-4 shadow-lv-sm transition-shadow [backface-visibility:hidden]',
            'group-hover:shadow-lv-md',
          )}
        >
          <CardImage card={card} />
          <CardHeading card={card} />
          <Text size="sm" className="mt-2 flex-1 text-foreground-secondary">
            {card.summary}
          </Text>
          <span className="mt-3 inline-flex items-center gap-1.5 text-caption font-semibold text-primary">
            <Repeat className="h-3.5 w-3.5" aria-hidden />
            Flip for details
          </span>
        </div>
        <div
          className="absolute inset-0 flex flex-col rounded-2xl border border-primary/40 bg-primary/5 p-4 shadow-lv-sm [backface-visibility:hidden] [transform:rotateY(180deg)]"
        >
          <Text size="caption" className="font-semibold uppercase tracking-wide text-primary">
            Details
          </Text>
          <Text size="sm" className="mt-2 flex-1 leading-relaxed text-foreground-secondary">
            {card.details}
          </Text>
          <span className="mt-3 inline-flex items-center gap-1.5 text-caption font-semibold text-primary">
            <Repeat className="h-3.5 w-3.5" aria-hidden />
            Flip back
          </span>
        </div>
      </motion.div>
    </button>
  );
}

function ExpandCard({
  card,
  expanded,
  reduceMotion,
  onToggle,
}: {
  card: LearningCard;
  expanded: boolean;
  reduceMotion: boolean | null;
  onToggle: () => void;
}) {
  return (
    <motion.div
      layout={!reduceMotion}
      className={cn(
        'overflow-hidden rounded-2xl border bg-surface transition-colors',
        expanded ? 'border-primary/50 shadow-lv-sm' : 'border-border/70 hover:border-primary/30',
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="lv-focus-ring flex w-full items-start gap-3 p-4 text-left"
      >
        <CardBadge card={card} />
        <span className="min-w-0 flex-1">
          {card.eyebrow ? (
            <span className="block text-caption font-semibold uppercase tracking-wide text-primary">
              {card.eyebrow}
            </span>
          ) : null}
          <span className="block font-semibold text-foreground">{card.title}</span>
          <span className="mt-1 block text-body-sm text-foreground-secondary">{card.summary}</span>
        </span>
        <motion.span
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: reduceMotion ? 0 : DURATION.fast, ease: EASE_OUT_EXPO }}
          className="mt-1 shrink-0 text-foreground-muted"
        >
          <ChevronDown className="h-4 w-4" aria-hidden />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0 : DURATION.normal, ease: EASE_OUT_EXPO }}
            className="overflow-hidden"
          >
            <div className="border-t border-border/60 px-4 pb-4 pt-3">
              <CardImage card={card} />
              <Text size="sm" className="leading-relaxed text-foreground-secondary">
                {card.details}
              </Text>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}

function HoverCard({
  card,
  revealed,
  reduceMotion,
  onReveal,
  onToggle,
}: {
  card: LearningCard;
  revealed: boolean;
  reduceMotion: boolean | null;
  onReveal: () => void;
  onToggle: () => void;
}) {
  const [hovering, setHovering] = useState(false);
  const showDetails = hovering || revealed;

  return (
    <button
      type="button"
      onMouseEnter={() => {
        setHovering(true);
        onReveal();
      }}
      onMouseLeave={() => setHovering(false)}
      onFocus={onReveal}
      onClick={onToggle}
      aria-pressed={revealed}
      className="lv-focus-ring group relative min-h-48 w-full overflow-hidden rounded-2xl border border-border/70 bg-surface p-4 text-left shadow-lv-sm transition-shadow hover:shadow-lv-md"
    >
      <CardImage card={card} />
      <CardHeading card={card} />
      <Text size="sm" className="mt-2 text-foreground-secondary">
        {card.summary}
      </Text>
      <AnimatePresence>
        {showDetails ? (
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: '30%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: '30%' }}
            transition={{ duration: reduceMotion ? 0 : DURATION.normal, ease: EASE_OUT_EXPO }}
            className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-background via-background/95 to-background/60 p-4"
          >
            <Text size="caption" className="font-semibold uppercase tracking-wide text-primary">
              {card.title}
            </Text>
            <Text size="sm" className="mt-1.5 leading-relaxed text-foreground-secondary">
              {card.details}
            </Text>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </button>
  );
}

function ComparisonCard({
  card,
  reduceMotion,
  onBothSidesSeen,
}: {
  card: LearningCard;
  reduceMotion: boolean | null;
  onBothSidesSeen: () => void;
}) {
  const [side, setSide] = useState<'left' | 'right'>('left');
  const seenRight = useRef(false);
  const compare = card.compare;

  if (!compare) {
    return (
      <div className="rounded-2xl border border-border/70 bg-surface p-4">
        <CardHeading card={card} />
        <Text size="sm" className="mt-2 text-foreground-secondary">
          {card.summary}
        </Text>
      </div>
    );
  }

  const active = compare[side];
  const choose = (value: 'left' | 'right') => {
    setSide(value);
    if (value === 'right' && !seenRight.current) {
      seenRight.current = true;
      onBothSidesSeen();
    }
  };

  return (
    <div className="rounded-2xl border border-border/70 bg-surface p-4 shadow-lv-sm">
      <div className="flex items-start justify-between gap-3">
        <CardHeading card={card} />
        <ArrowLeftRight className="mt-2 h-4 w-4 shrink-0 text-foreground-muted" aria-hidden />
      </div>
      <div className="mt-3 grid grid-cols-2 rounded-xl border border-border/70 bg-background-subtle p-1" role="tablist" aria-label={`${card.title} comparison`}>
        {(['left', 'right'] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={side === value}
            onClick={() => choose(value)}
            className={cn(
              'lv-focus-ring rounded-lg px-3 py-1.5 text-body-sm font-semibold transition-colors',
              side === value ? 'bg-surface text-primary shadow-sm' : 'text-foreground-muted',
            )}
          >
            {compare[value].label ?? compare[value].title}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={side}
          initial={reduceMotion ? false : { opacity: 0, x: side === 'right' ? 14 : -14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, x: side === 'right' ? -14 : 14 }}
          transition={{ duration: reduceMotion ? 0 : DURATION.normal, ease: EASE_OUT_EXPO }}
          className="mt-3 min-h-24 rounded-xl border border-border/60 bg-background-subtle/45 p-4"
        >
          <Text size="sm" className="font-semibold">{active.title}</Text>
          <Text size="sm" className="mt-1.5 leading-relaxed text-foreground-secondary">
            {active.content}
          </Text>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function SwipeDeck({
  cards,
  reduceMotion,
  onCardDone,
  onRestart,
}: {
  cards: LearningCard[];
  reduceMotion: boolean | null;
  onCardDone: (card: LearningCard, index: number) => void;
  onRestart: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [exitDirection, setExitDirection] = useState(1);
  const finished = index >= cards.length;

  const advance = (direction: number) => {
    const card = cards[index];
    if (!card) return;
    setExitDirection(direction);
    onCardDone(card, index);
    setIndex((value) => value + 1);
  };

  const goBack = () => setIndex((value) => Math.max(0, value - 1));

  const handleDragEnd = (_event: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > SWIPE_THRESHOLD || Math.abs(info.velocity.x) > 600) {
      advance(info.offset.x >= 0 ? 1 : -1);
    }
  };

  return (
    <div>
      <div className="relative mx-auto min-h-64 max-w-md" aria-live="polite">
        <AnimatePresence>
          {finished ? (
            <motion.div
              key="deck-complete"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-success/30 bg-success/5 p-6 text-center"
            >
              <Sparkles className="h-7 w-7 text-success" aria-hidden />
              <Text className="mt-2 font-semibold">Deck complete</Text>
              <Text size="sm" className="mt-1 text-foreground-muted">
                You explored every card.
              </Text>
              <Button size="sm" variant="outline" className="mt-4" onClick={() => { setIndex(0); onRestart(); }}>
                <RotateCcw className="h-4 w-4" aria-hidden />
                Restart deck
              </Button>
            </motion.div>
          ) : (
            cards
              .slice(index, index + 3)
              .reverse()
              .map((card, reversedPosition, visible) => {
                const position = visible.length - 1 - reversedPosition;
                const isTop = position === 0;
                return (
                  <motion.div
                    key={card.id}
                    drag={isTop && !reduceMotion ? 'x' : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.8}
                    onDragEnd={isTop ? handleDragEnd : undefined}
                    initial={false}
                    animate={{
                      scale: 1 - position * 0.045,
                      y: position * 14,
                      opacity: 1 - position * 0.25,
                    }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : {
                            x: exitDirection * 360,
                            rotate: exitDirection * 12,
                            opacity: 0,
                            transition: { duration: DURATION.normal, ease: EASE_OUT_EXPO },
                          }
                    }
                    transition={{ duration: reduceMotion ? 0 : DURATION.normal, ease: EASE_OUT_EXPO }}
                    style={{ zIndex: 10 - position }}
                    className={cn(
                      'absolute inset-0 flex flex-col rounded-2xl border border-border/70 bg-surface p-5 shadow-lv-md',
                      isTop && !reduceMotion && 'cursor-grab active:cursor-grabbing',
                    )}
                  >
                    <CardImage card={card} />
                    <CardHeading card={card} />
                    <Text size="sm" className="mt-2 text-foreground-secondary">
                      {card.summary}
                    </Text>
                    <Text size="sm" className="mt-2 flex-1 leading-relaxed text-foreground-muted">
                      {card.details}
                    </Text>
                    {isTop ? (
                      <Text size="caption" className="mt-3 text-center text-foreground-muted">
                        Swipe or use the buttons to continue
                      </Text>
                    ) : null}
                  </motion.div>
                );
              })
          )}
        </AnimatePresence>
      </div>
      <div className="mt-4 flex items-center justify-center gap-3">
        <Button size="sm" variant="outline" disabled={index === 0} onClick={goBack} aria-label="Previous card">
          <ChevronLeft className="h-4 w-4" aria-hidden />
        </Button>
        <div className="flex items-center gap-1.5" aria-hidden>
          {cards.map((card, cardIndex) => (
            <span
              key={card.id}
              className={cn(
                'h-1.5 rounded-full transition-all',
                cardIndex < index
                  ? 'w-1.5 bg-success'
                  : cardIndex === index
                    ? 'w-5 bg-primary'
                    : 'w-1.5 bg-border',
              )}
            />
          ))}
        </div>
        <Button size="sm" disabled={finished} onClick={() => advance(1)} aria-label="Next card">
          <ChevronRight className="h-4 w-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}

/**
 * Reusable interactive card engine supporting flip, expand, hover, swipe,
 * and comparison presentations of the same data-driven card model.
 */
export function InteractiveCardsEngine({
  block,
  onProgress,
  onCardView,
  onReset,
  className,
}: InteractiveCardsEngineProps) {
  const variant: InteractiveCardVariant = block.variant ?? 'expand';
  const reduceMotion = useReducedMotion();
  const [viewed, setViewed] = useState<Set<string>>(new Set());
  const [active, setActive] = useState<Set<string>>(new Set());
  const [deckKey, setDeckKey] = useState(0);
  const progress = ratioProgress(viewed.size, block.cards.length);

  const markViewed = (card: LearningCard, index: number) => {
    setViewed((current) => {
      if (current.has(card.id)) return current;
      const next = new Set(current).add(card.id);
      const nextProgress = ratioProgress(next.size, block.cards.length);
      onProgress?.(nextProgress, nextProgress === 100);
      onCardView?.(card, index);
      return next;
    });
  };

  const toggleActive = (card: LearningCard, index: number) => {
    setActive((current) => {
      const next = new Set(current);
      if (next.has(card.id)) next.delete(card.id);
      else next.add(card.id);
      return next;
    });
    markViewed(card, index);
  };

  const reset = () => {
    setViewed(new Set());
    setActive(new Set());
    setDeckKey((value) => value + 1);
    onProgress?.(0, false);
    onReset?.();
  };

  if (block.cards.length === 0) {
    return (
      <InteractionShell title={block.title} instructions={block.instructions} className={className}>
        <ActivityConfigEmpty message="No interactive cards configured for this activity." />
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
      {variant === 'swipe' ? (
        <SwipeDeck
          key={deckKey}
          cards={block.cards}
          reduceMotion={reduceMotion}
          onCardDone={markViewed}
          onRestart={() => undefined}
        />
      ) : variant === 'comparison' ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {block.cards.map((card, index) => (
            <ComparisonCard
              key={card.id}
              card={card}
              reduceMotion={reduceMotion}
              onBothSidesSeen={() => markViewed(card, index)}
            />
          ))}
        </div>
      ) : variant === 'flip' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {block.cards.map((card, index) => (
            <FlipCard
              key={card.id}
              card={card}
              flipped={active.has(card.id)}
              reduceMotion={reduceMotion}
              onFlip={() => toggleActive(card, index)}
            />
          ))}
        </div>
      ) : variant === 'hover' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {block.cards.map((card, index) => (
            <HoverCard
              key={card.id}
              card={card}
              revealed={active.has(card.id)}
              reduceMotion={reduceMotion}
              onReveal={() => markViewed(card, index)}
              onToggle={() => toggleActive(card, index)}
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {block.cards.map((card, index) => (
            <ExpandCard
              key={card.id}
              card={card}
              expanded={active.has(card.id)}
              reduceMotion={reduceMotion}
              onToggle={() => toggleActive(card, index)}
            />
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Text size="caption" className="text-foreground-muted" role="status" aria-live="polite">
          {progress === 100
            ? 'All cards explored'
            : `${viewed.size} of ${block.cards.length} cards explored`}
        </Text>
        <Button size="sm" variant="ghost" disabled={viewed.size === 0 && active.size === 0} onClick={reset}>
          <RotateCcw className="h-4 w-4" aria-hidden />
          {block.resetLabel ?? 'Reset cards'}
        </Button>
      </div>
    </InteractionShell>
  );
}

/** Backward-compatible concise name for the interactive cards engine. */
export const InteractiveCards = InteractiveCardsEngine;
