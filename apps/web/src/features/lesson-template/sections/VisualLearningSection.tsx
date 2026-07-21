import { Text } from '@learnverse/ui';
import {
  Eye,
  GitBranch,
  Network,
  Clock3,
  Cpu,
  Shapes,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { VisualLearningContainer } from '../../visual-learning';
import type { VisualLearningItem } from '../../visual-learning';
import { InteractiveDiagram } from '../../interactive-diagram';
import type { InteractiveDiagramData } from '../../interactive-diagram';
import type { MasterLessonVisualConfig, VisualKind } from '../types/master-lesson-document';

const KIND_ICON: Record<VisualKind, LucideIcon> = {
  flowchart: GitBranch,
  mindmap: Network,
  timeline: Clock3,
  memory: Cpu,
  diagram: Shapes,
};

function asStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, i) => {
    if (typeof item === 'string') return item;
    if (item && typeof item === 'object' && 'label' in item) {
      return String((item as { label: unknown }).label);
    }
    return `Item ${i + 1}`;
  });
}

function FlowchartView({ nodes }: { nodes: string[] }) {
  const reduceMotion = useReducedMotion();
  if (nodes.length === 0) {
    return <EmptyViz label="Add flowchart nodes in the lesson document." />;
  }
  return (
    <div className="overflow-x-auto rounded-2xl border border-border/60 bg-gradient-to-br from-sky-500/[0.06] via-surface to-emerald-500/[0.05] p-5">
      <div className="flex min-w-max flex-col items-center gap-0 sm:flex-row sm:items-stretch sm:justify-center sm:gap-0">
        {nodes.map((node, i) => (
          <div key={`${node}-${i}`} className="flex flex-col items-center sm:flex-row sm:items-center">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.06, duration: 0.28 }}
              className="flex min-w-[7.5rem] max-w-[11rem] items-center justify-center rounded-2xl border border-sky-500/30 bg-background/80 px-3 py-3 text-center shadow-sm backdrop-blur-sm"
            >
              <Text size="sm" className="font-medium text-foreground">
                {node}
              </Text>
            </motion.div>
            {i < nodes.length - 1 ? (
              <>
                <div
                  aria-hidden
                  className="my-1 h-5 w-px bg-gradient-to-b from-sky-500/50 to-emerald-500/40 sm:hidden"
                />
                <div
                  aria-hidden
                  className="mx-1 hidden h-px w-8 bg-gradient-to-r from-sky-500/50 to-emerald-500/40 sm:block"
                />
              </>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function MindMapView({ items, center }: { items: string[]; center?: string }) {
  const reduceMotion = useReducedMotion();
  const hub = center?.trim() || 'Lesson';
  if (items.length === 0) {
    return <EmptyViz label="Add mind map branches in the lesson document." />;
  }
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-violet-500/[0.07] via-surface to-sky-500/[0.05] p-6">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-5">
        <motion.div
          initial={reduceMotion ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-full border border-violet-500/35 bg-violet-500/10 px-5 py-3 shadow-sm"
        >
          <Text className="font-semibold tracking-tight text-foreground">{hub}</Text>
        </motion.div>
        <div className="flex flex-wrap justify-center gap-2.5">
          {items.map((item, i) => (
            <motion.div
              key={`${item}-${i}`}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + i * 0.05 }}
              className="rounded-2xl border border-border/60 bg-background/70 px-3.5 py-2 shadow-sm backdrop-blur-sm"
            >
              <Text size="sm" className="text-foreground-secondary">
                {item}
              </Text>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TimelineView({ steps }: { steps: string[] }) {
  const reduceMotion = useReducedMotion();
  if (steps.length === 0) {
    return <EmptyViz label="Add timeline steps in the lesson document." />;
  }
  return (
    <ol className="space-y-0 rounded-2xl border border-border/60 bg-gradient-to-b from-emerald-500/[0.05] via-surface to-transparent p-5">
      {steps.map((step, i) => (
        <li key={`${step}-${i}`} className="relative flex gap-3 pb-5 last:pb-0">
          {i < steps.length - 1 ? (
            <span
              aria-hidden
              className="absolute left-[11px] top-7 h-[calc(100%-1.25rem)] w-px bg-emerald-500/30"
            />
          ) : null}
          <motion.span
            initial={reduceMotion ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.05, type: 'spring', stiffness: 360, damping: 20 }}
            className="relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-[10px] font-bold text-emerald-700"
          >
            {i + 1}
          </motion.span>
          <div className="min-w-0 rounded-xl border border-border/50 bg-background/60 px-3 py-2">
            <Text size="sm" className="text-foreground-secondary">
              {step}
            </Text>
          </div>
        </li>
      ))}
    </ol>
  );
}

function MemoryView({ items }: { items: string[] }) {
  const reduceMotion = useReducedMotion();
  if (items.length === 0) {
    return <EmptyViz label="Add memory slots in the lesson document." />;
  }
  return (
    <div className="grid gap-3 rounded-2xl border border-border/60 bg-gradient-to-br from-amber-500/[0.06] via-surface to-rose-500/[0.04] p-5 sm:grid-cols-3">
      {items.map((item, i) => (
        <motion.div
          key={`${item}-${i}`}
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          className="relative overflow-hidden rounded-2xl border border-amber-500/25 bg-background/70 p-4 shadow-sm"
        >
          <Text size="caption" className="font-semibold uppercase tracking-wider text-amber-700/80 dark:text-amber-300/80">
            Slot {i + 1}
          </Text>
          <Text size="sm" className="mt-2 font-medium text-foreground">
            {item}
          </Text>
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-4 -right-4 h-16 w-16 rounded-full bg-amber-400/10 blur-xl"
          />
        </motion.div>
      ))}
    </div>
  );
}

function isDiagramData(payload: Record<string, unknown>): payload is InteractiveDiagramData & Record<string, unknown> {
  return Array.isArray(payload.viewBox) && Array.isArray(payload.parts);
}

function DiagramView({ payload }: { payload: Record<string, unknown> }) {
  if (isDiagramData(payload)) {
    return (
      <div className="rounded-2xl border border-border/60 bg-surface/60 p-3 sm:p-4">
        <InteractiveDiagram data={payload} className="min-h-[220px]" />
      </div>
    );
  }

  const nodes = asStringList(payload.nodes);
  const summary = typeof payload.summary === 'string' ? payload.summary : null;
  if (nodes.length === 0 && !summary) {
    return <EmptyViz label="Add diagram nodes or an InteractiveDiagram payload." />;
  }

  const chain = summary
    ? summary.split(/\s*→\s*|\s*->\s*/).map((s) => s.trim()).filter(Boolean)
    : nodes;

  return <FlowchartView nodes={chain} />;
}

function EmptyViz({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-dashed border-border/70 bg-background/40 px-4 py-8 text-foreground-muted">
      <Eye className="h-4 w-4 shrink-0" aria-hidden />
      <Text size="sm">{label}</Text>
    </div>
  );
}

function VisualPayloadView({
  kind,
  payload,
}: {
  kind: VisualKind;
  payload: Record<string, unknown>;
}) {
  if (kind === 'flowchart') {
    return <FlowchartView nodes={asStringList(payload.nodes)} />;
  }
  if (kind === 'mindmap') {
    return (
      <MindMapView
        items={asStringList(payload.items ?? payload.nodes)}
        center={typeof payload.center === 'string' ? payload.center : undefined}
      />
    );
  }
  if (kind === 'timeline') {
    return <TimelineView steps={asStringList(payload.steps ?? payload.nodes)} />;
  }
  if (kind === 'memory') {
    return <MemoryView items={asStringList(payload.items ?? payload.slots)} />;
  }
  return <DiagramView payload={payload} />;
}

/** Tabbed visuals — one visualization at a time (flowchart, mind map, timeline, …). */
export function VisualLearningSection({ config }: { config: MasterLessonVisualConfig }) {
  const items: VisualLearningItem[] = config.tabs.map((tab) => ({
    id: tab.id,
    label: tab.label,
    description: tab.description,
    icon: KIND_ICON[tab.kind] ?? Shapes,
    content: <VisualPayloadView kind={tab.kind} payload={tab.payload} />,
  }));

  if (items.length === 0) {
    return (
      <Text size="sm" className="text-foreground-muted">
        No visualizations configured.
      </Text>
    );
  }

  return (
    <VisualLearningContainer
      items={items}
      storageKey={config.storageKey ?? `master-visual:${config.title ?? 'lesson'}`}
      defaultItemId={items[0]?.id}
    />
  );
}
