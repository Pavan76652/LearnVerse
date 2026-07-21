import { memo } from 'react';
import { cn } from '@learnverse/utils';
import type { LucideIcon } from 'lucide-react';
import {
  ChevronDown,
  Database,
  Diamond,
  Flag,
  FlagTriangleRight,
  Workflow,
} from 'lucide-react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { NODE_WIDTH } from './layout';
import type { FlowNodeKind } from './types';

interface KindStyle {
  icon: LucideIcon;
  /** Icon chip tint + text. */
  chip: string;
  /** Left accent bar. */
  accent: string;
  /** Card shape tweaks per kind. */
  shape: string;
}

const KIND_STYLES: Record<FlowNodeKind, KindStyle> = {
  start: {
    icon: Flag,
    chip: 'bg-emerald-500/12 text-emerald-500',
    accent: 'bg-emerald-500/70',
    shape: 'rounded-full',
  },
  process: {
    icon: Workflow,
    chip: 'bg-sky-500/12 text-sky-500',
    accent: 'bg-sky-500/70',
    shape: 'rounded-2xl',
  },
  decision: {
    icon: Diamond,
    chip: 'bg-amber-500/12 text-amber-500',
    accent: 'bg-amber-500/70',
    shape: 'rounded-2xl',
  },
  data: {
    icon: Database,
    chip: 'bg-violet-500/12 text-violet-500',
    accent: 'bg-violet-500/70',
    shape: 'rounded-2xl',
  },
  end: {
    icon: FlagTriangleRight,
    chip: 'bg-rose-500/12 text-rose-500',
    accent: 'bg-rose-500/70',
    shape: 'rounded-full',
  },
};

export interface FlowchartNodeData extends Record<string, unknown> {
  label: string;
  description?: string;
  kind: FlowNodeKind;
  hasChildren: boolean;
  collapsed: boolean;
  /** Descendants hidden while collapsed (shown on the expand chip). */
  hiddenCount: number;
  /** Externally-driven "you are here" highlight. */
  isCurrent: boolean;
  onToggle: (id: string) => void;
}

export type LvFlowNode = Node<FlowchartNodeData, 'lvFlowNode'>;

/**
 * Custom React Flow node: kind-tinted glass card with hover lift, expand /
 * collapse chip, selection border, and a pulsing "current" ring.
 */
export const FlowchartNode = memo(function FlowchartNode({
  id,
  data,
  selected,
}: NodeProps<LvFlowNode>) {
  const style = KIND_STYLES[data.kind];
  const Icon = style.icon;

  return (
    <div
      style={{ width: NODE_WIDTH }}
      className={cn(
        'group relative border bg-surface/95 px-3 py-2.5 shadow-sm backdrop-blur-sm',
        'transition-[transform,box-shadow,border-color] duration-200',
        'hover:-translate-y-0.5 hover:shadow-md',
        style.shape,
        selected ? 'border-primary/70 shadow-md' : 'border-border/70',
        data.isCurrent && 'ring-2 ring-primary/60 ring-offset-2 ring-offset-background',
      )}
      aria-label={`${data.kind} step: ${data.label}${data.description ? '. Click for details' : ''}`}
    >
      {/* Accent bar */}
      <span
        className={cn(
          'absolute bottom-3 left-0 top-3 w-1 rounded-r-full',
          style.accent,
          data.kind === 'start' || data.kind === 'end' ? 'hidden' : '',
        )}
        aria-hidden
      />

      <div className="flex items-center gap-2.5 pl-1">
        <span
          className={cn(
            'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
            style.chip,
          )}
          aria-hidden
        >
          <Icon className="h-3.5 w-3.5" />
        </span>
        <span className="min-w-0 flex-1 text-left text-body-sm font-semibold leading-snug text-foreground">
          {data.label}
        </span>
      </div>

      {/* Expand / collapse chip */}
      {data.hasChildren ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            data.onToggle(id);
          }}
          aria-expanded={!data.collapsed}
          aria-label={
            data.collapsed
              ? `Expand ${data.hiddenCount} hidden step${data.hiddenCount === 1 ? '' : 's'}`
              : 'Collapse steps'
          }
          className={cn(
            'lv-focus-ring absolute -bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-0.5',
            'rounded-full border border-border/70 bg-surface px-1.5 py-0.5 text-[10px] font-semibold',
            'text-foreground-muted shadow-sm transition-colors hover:border-primary/50 hover:text-foreground',
          )}
        >
          <ChevronDown
            className={cn('h-3 w-3 transition-transform duration-200', data.collapsed && '-rotate-90')}
            aria-hidden
          />
          {data.collapsed ? `+${data.hiddenCount}` : null}
        </button>
      ) : null}

      <Handle type="target" position={Position.Top} className="!h-1.5 !w-1.5 !border-0 !bg-transparent" />
      <Handle type="source" position={Position.Bottom} className="!h-1.5 !w-1.5 !border-0 !bg-transparent" />
    </div>
  );
});
