import type { ReactNode } from 'react';
import { cn } from '@learnverse/utils';
import { motion, useReducedMotion } from 'framer-motion';
import { MEMORY_TONES, type MemoryEntity, type MemoryValue } from './types';

export interface RenderContext {
  /** Ids highlighted in the current step. */
  highlights: ReadonlySet<string>;
}

/**
 * A value chip. `layoutId` (namespaced by the surrounding LayoutGroup) makes
 * the chip physically travel when the same value id appears in a different
 * location on the next step.
 */
export function ValueChip({ value, ctx }: { value: MemoryValue; ctx: RenderContext }) {
  const reduceMotion = useReducedMotion();
  const tone = MEMORY_TONES[value.tone ?? 'primary'];
  const highlighted = ctx.highlights.has(value.id);
  return (
    <motion.span
      layoutId={value.id}
      layout
      transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 350, damping: 28 }}
      animate={highlighted && !reduceMotion ? { scale: [1, 1.12, 1] } : { scale: 1 }}
      className={cn(
        'relative z-10 inline-flex h-6 min-w-[2.5rem] items-center justify-center rounded-md border px-1.5',
        'font-mono text-xs font-semibold shadow-sm',
        tone.chip,
        tone.border,
        highlighted && 'ring-2 ring-amber-400/80',
      )}
    >
      {value.label}
    </motion.span>
  );
}

/** Dashed placeholder for an empty slot. */
export function EmptySlot() {
  return (
    <span
      className="inline-flex h-6 min-w-[2.5rem] items-center justify-center rounded-md border border-dashed border-border/80 px-1.5 font-mono text-xs text-foreground-muted/60"
      aria-label="empty"
    >
      &mdash;
    </span>
  );
}

function Cell({ value, ctx }: { value: MemoryValue | null; ctx: RenderContext }) {
  return value ? <ValueChip value={value} ctx={ctx} /> : <EmptySlot />;
}

/** Shared entity shell: label, optional note, highlighted border. */
export function EntityShell({
  entity,
  ctx,
  children,
}: {
  entity: MemoryEntity;
  ctx: RenderContext;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const tone = MEMORY_TONES[entity.tone ?? 'primary'];
  const highlighted = ctx.highlights.has(entity.id);
  return (
    <motion.div
      layout
      initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
      className={cn(
        'rounded-xl border bg-surface/90 p-3 shadow-sm transition-colors duration-300',
        highlighted ? 'border-amber-400/70' : 'border-border/60',
      )}
    >
      <div className="mb-2 flex items-baseline gap-2">
        <span className={cn('font-mono text-xs font-bold', tone.text)}>{entity.label}</span>
        {entity.note ? (
          <span className="text-[10px] uppercase tracking-wide text-foreground-muted">{entity.note}</span>
        ) : null}
      </div>
      {children}
    </motion.div>
  );
}

export function VariableView({ entity, ctx }: { entity: Extract<MemoryEntity, { kind: 'variable' }>; ctx: RenderContext }) {
  return (
    <EntityShell entity={entity} ctx={ctx}>
      <Cell value={entity.value} ctx={ctx} />
    </EntityShell>
  );
}

export function BoxView({ entity, ctx }: { entity: Extract<MemoryEntity, { kind: 'box' }>; ctx: RenderContext }) {
  return (
    <EntityShell entity={entity} ctx={ctx}>
      <div className="flex flex-col items-start gap-1">
        <Cell value={entity.value} ctx={ctx} />
        {entity.address ? (
          <span className="font-mono text-[10px] text-foreground-muted">{entity.address}</span>
        ) : null}
      </div>
    </EntityShell>
  );
}

export function ArrayView({ entity, ctx }: { entity: Extract<MemoryEntity, { kind: 'array' }>; ctx: RenderContext }) {
  return (
    <EntityShell entity={entity} ctx={ctx}>
      <div className="flex" role="list" aria-label={entity.label}>
        {entity.items.map((item, index) => (
          <div key={index} role="listitem" className="flex flex-col items-center">
            <span
              className={cn(
                'flex h-9 min-w-[3rem] items-center justify-center border border-border/70 bg-background/40 px-1',
                index === 0 && 'rounded-l-lg',
                index === entity.items.length - 1 && 'rounded-r-lg',
                index > 0 && '-ml-px',
              )}
            >
              <Cell value={item} ctx={ctx} />
            </span>
            <span className="mt-1 font-mono text-[10px] tabular-nums text-foreground-muted">{index}</span>
          </div>
        ))}
      </div>
    </EntityShell>
  );
}

export function ObjectView({ entity, ctx }: { entity: Extract<MemoryEntity, { kind: 'object' }>; ctx: RenderContext }) {
  return (
    <EntityShell entity={entity} ctx={ctx}>
      <div className="space-y-1">
        {entity.fields.map((field) => (
          <div key={field.key} className="flex items-center gap-2">
            <span className="min-w-[3.5rem] font-mono text-xs text-foreground-secondary">{field.key}</span>
            <span className="text-foreground-muted" aria-hidden>
              :
            </span>
            <Cell value={field.value} ctx={ctx} />
          </div>
        ))}
      </div>
    </EntityShell>
  );
}

export function StackView({ entity, ctx }: { entity: Extract<MemoryEntity, { kind: 'stack' }>; ctx: RenderContext }) {
  // Top of the stack renders first (highest).
  const items = [...entity.items].reverse();
  return (
    <EntityShell entity={entity} ctx={ctx}>
      <div className="flex flex-col items-center gap-1" aria-label={`${entity.label} (top first)`}>
        <span className="text-[10px] uppercase tracking-wide text-foreground-muted">top</span>
        <div className="flex min-h-[2rem] flex-col gap-1 rounded-lg border border-border/70 bg-background/40 p-1.5">
          {items.length === 0 ? <EmptySlot /> : items.map((item) => <ValueChip key={item.id} value={item} ctx={ctx} />)}
        </div>
      </div>
    </EntityShell>
  );
}

export function PointerView({ entity, ctx }: { entity: Extract<MemoryEntity, { kind: 'pointer' }>; ctx: RenderContext }) {
  return (
    <EntityShell entity={entity} ctx={ctx}>
      <div className="flex items-center gap-1.5">
        {entity.value ? (
          <ValueChip value={entity.value} ctx={ctx} />
        ) : (
          <span
            className="inline-flex h-6 min-w-[2.5rem] items-center justify-center rounded-md border border-dashed border-border/80 px-1.5 font-mono text-xs text-foreground-muted"
            aria-label={entity.targetId ? `points to ${entity.targetId}` : 'unset pointer'}
          >
            {entity.targetId ? '\u2192' : 'null'}
          </span>
        )}
      </div>
    </EntityShell>
  );
}

export function QueueView({ entity, ctx }: { entity: Extract<MemoryEntity, { kind: 'queue' }>; ctx: RenderContext }) {
  return (
    <EntityShell entity={entity} ctx={ctx}>
      <div className="flex items-center gap-1.5" aria-label={`${entity.label} (front to back)`}>
        <span className="text-[10px] uppercase tracking-wide text-foreground-muted">front</span>
        <div className="flex min-w-[3rem] items-center gap-1 rounded-lg border border-border/70 bg-background/40 p-1.5">
          {entity.items.length === 0 ? (
            <EmptySlot />
          ) : (
            entity.items.map((item) => <ValueChip key={item.id} value={item} ctx={ctx} />)
          )}
        </div>
        <span className="text-[10px] uppercase tracking-wide text-foreground-muted">back</span>
      </div>
    </EntityShell>
  );
}
