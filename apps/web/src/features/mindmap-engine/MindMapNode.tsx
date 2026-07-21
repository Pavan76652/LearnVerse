import { memo } from 'react';
import { cn } from '@learnverse/utils';
import type { LucideIcon } from 'lucide-react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { NODE_WIDTH, ROOT_WIDTH } from './layout';
import { MINDMAP_TONES, type MindMapTone } from './types';

export interface MindMapNodeData extends Record<string, unknown> {
  label: string;
  description?: string;
  icon?: LucideIcon;
  tone: MindMapTone;
  isRoot: boolean;
  hasChildren: boolean;
  collapsed: boolean;
  hiddenCount: number;
  /** Matches the active search query. */
  searchMatch: boolean;
  /** Dimmed by focus mode or a non-matching search. */
  dimmed: boolean;
  onToggle: (id: string) => void;
}

export type LvMindMapNode = Node<MindMapNodeData, 'lvMindMapNode'>;

const centeredHandle = { opacity: 0, left: '50%', top: '50%', transform: 'translate(-50%, -50%)' };

/**
 * Mind map node: central topic pill or tone-tinted branch pill with icon,
 * collapse chip, search highlight, and focus-mode dimming.
 */
export const MindMapNode = memo(function MindMapNode({
  id,
  data,
  selected,
}: NodeProps<LvMindMapNode>) {
  const tone = MINDMAP_TONES[data.tone];
  const Icon = data.icon ?? (data.isRoot ? Sparkles : undefined);

  return (
    <div
      style={{ width: data.isRoot ? ROOT_WIDTH : NODE_WIDTH }}
      className={cn(
        'group relative flex items-center gap-2 border px-3 py-2 shadow-sm backdrop-blur-sm',
        'transition-[opacity,transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-md',
        data.isRoot
          ? 'rounded-2xl bg-gradient-to-br from-primary to-violet-500 py-3 text-white'
          : cn('rounded-full bg-surface/95', tone.border),
        !data.isRoot && selected && 'shadow-md ring-1 ring-primary/50',
        data.searchMatch && 'ring-2 ring-amber-400/80',
        data.dimmed && 'opacity-25',
      )}
      aria-label={`${data.isRoot ? 'Central topic' : 'Concept'}: ${data.label}`}
    >
      {Icon ? (
        <span
          className={cn(
            'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
            data.isRoot ? 'bg-white/20 text-white' : tone.chip,
          )}
          aria-hidden
        >
          <Icon className="h-3.5 w-3.5" />
        </span>
      ) : null}
      <span
        className={cn(
          'min-w-0 flex-1 truncate text-left font-semibold leading-snug',
          data.isRoot ? 'text-body text-white' : 'text-body-sm text-foreground',
        )}
      >
        {data.label}
      </span>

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
              ? `Expand ${data.hiddenCount} hidden concept${data.hiddenCount === 1 ? '' : 's'}`
              : 'Collapse branch'
          }
          className={cn(
            'lv-focus-ring flex shrink-0 items-center gap-0.5 rounded-full border px-1 py-0.5 text-[10px] font-semibold shadow-sm transition-colors',
            data.isRoot
              ? 'border-white/30 bg-white/15 text-white hover:bg-white/25'
              : 'border-border/70 bg-surface text-foreground-muted hover:border-primary/50 hover:text-foreground',
          )}
        >
          <ChevronDown
            className={cn('h-3 w-3 transition-transform duration-200', data.collapsed && '-rotate-90')}
            aria-hidden
          />
          {data.collapsed ? `+${data.hiddenCount}` : null}
        </button>
      ) : null}

      <Handle type="target" position={Position.Top} style={centeredHandle} isConnectable={false} />
      <Handle type="source" position={Position.Bottom} style={centeredHandle} isConnectable={false} />
    </div>
  );
});
