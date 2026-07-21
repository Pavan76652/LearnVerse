import { memo } from 'react';
import { cn } from '@learnverse/ui';
import type { SkillTreeSkillStatus } from '@learnverse/types';
import { Check, ChevronDown, Lock, Sparkles, BookOpen } from 'lucide-react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import {
  COURSE_NODE_HEIGHT,
  COURSE_NODE_WIDTH,
  MODULE_NODE_HEIGHT,
  MODULE_NODE_WIDTH,
  SKILL_NODE_HEIGHT,
  SKILL_NODE_WIDTH,
  SKILL_STATUS_STYLES,
} from '../lib/skill-tree-styles';

export interface SkillTreeNodeData extends Record<string, unknown> {
  kind: 'course' | 'module' | 'skill';
  label: string;
  description?: string | null;
  status: SkillTreeSkillStatus;
  progressPct: number;
  meta?: string;
  isNext?: boolean;
  hasChildren?: boolean;
  collapsed?: boolean;
  hiddenCount?: number;
  onToggle?: (id: string) => void;
}

export type LvSkillTreeNode = Node<SkillTreeNodeData, 'skillTreeNode'>;

const handleStyle = { opacity: 0, width: 1, height: 1 };

export const SkillTreeNode = memo(function SkillTreeNode({
  id,
  data,
  selected,
}: NodeProps<LvSkillTreeNode>) {
  const styles = SKILL_STATUS_STYLES[data.status];
  const width =
    data.kind === 'course'
      ? COURSE_NODE_WIDTH
      : data.kind === 'module'
        ? MODULE_NODE_WIDTH
        : SKILL_NODE_WIDTH;
  const height =
    data.kind === 'course'
      ? COURSE_NODE_HEIGHT
      : data.kind === 'module'
        ? MODULE_NODE_HEIGHT
        : SKILL_NODE_HEIGHT;

  const Icon =
    data.kind === 'course'
      ? Sparkles
      : data.kind === 'module'
        ? BookOpen
        : data.status === 'completed'
          ? Check
          : data.status === 'locked'
            ? Lock
            : Sparkles;

  return (
    <div
      style={{ width, minHeight: height }}
      className={cn(
        'group relative flex flex-col justify-center gap-1 rounded-2xl border px-3 py-2 shadow-sm backdrop-blur-sm transition-[transform,box-shadow] duration-200',
        'motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-md',
        data.kind === 'course'
          ? 'border-transparent bg-gradient-to-br from-teal-600 to-sky-600 text-white'
          : cn(styles.fill, styles.text),
        selected && 'shadow-md ring-2',
        selected && (data.kind === 'course' ? 'ring-white/50' : styles.ring),
        data.isNext && data.kind === 'skill' && 'ring-2 ring-orange-400/70',
      )}
      title={data.description ?? data.label}
      aria-label={`${data.kind}: ${data.label}, ${styles.label}`}
    >
      <Handle type="target" position={Position.Top} style={handleStyle} />
      <div className="flex items-start gap-2">
        <span
          className={cn(
            'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl',
            data.kind === 'course' ? 'bg-white/20 text-white' : 'bg-background/50 dark:bg-black/20',
          )}
          aria-hidden
        >
          <Icon className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              'truncate font-semibold leading-snug',
              data.kind === 'course' ? 'text-body text-white' : 'text-body-sm',
            )}
          >
            {data.label}
          </p>
          {data.meta ? (
            <p
              className={cn(
                'mt-0.5 truncate text-caption',
                data.kind === 'course' ? 'text-white/80' : 'opacity-80',
              )}
            >
              {data.meta}
            </p>
          ) : null}
        </div>
        {data.hasChildren ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              data.onToggle?.(id);
            }}
            aria-expanded={!data.collapsed}
            aria-label={data.collapsed ? `Expand ${data.hiddenCount ?? 0} skills` : 'Collapse skills'}
            className={cn(
              'lv-focus-ring flex shrink-0 items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold',
              data.kind === 'course'
                ? 'border-white/30 bg-white/15 text-white'
                : 'border-border/60 bg-surface/80 text-foreground-muted',
            )}
          >
            <ChevronDown
              className={cn('h-3 w-3 transition-transform duration-200', data.collapsed && '-rotate-90')}
              aria-hidden
            />
            {data.collapsed && data.hiddenCount ? `+${data.hiddenCount}` : null}
          </button>
        ) : null}
      </div>
      {data.kind !== 'skill' ? (
        <div
          className={cn(
            'mt-1 h-1.5 overflow-hidden rounded-full',
            data.kind === 'course' ? 'bg-white/25' : 'bg-foreground/10',
          )}
          role="progressbar"
          aria-valuenow={data.progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={cn(
              'h-full rounded-full transition-[width] duration-500',
              data.kind === 'course' ? 'bg-white' : 'bg-current opacity-70',
            )}
            style={{ width: `${Math.min(100, data.progressPct)}%` }}
          />
        </div>
      ) : null}
      <Handle type="source" position={Position.Bottom} style={handleStyle} />
    </div>
  );
});
