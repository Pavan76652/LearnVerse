import { useCallback, useEffect, useMemo, useState } from 'react';
import { cn } from '@learnverse/ui';
import { layoutSkillTree } from '@learnverse/skill-tree-engine';
import type { SkillTreeCourseDto, SkillTreeSkillDto, SkillTreeSkillStatus } from '@learnverse/types';
import { useReducedMotion } from 'framer-motion';
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
  type NodeMouseHandler,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { SkillTreeNode, type LvSkillTreeNode, type SkillTreeNodeData } from './SkillTreeNode';
import {
  COURSE_NODE_HEIGHT,
  COURSE_NODE_WIDTH,
  MODULE_NODE_HEIGHT,
  MODULE_NODE_WIDTH,
  SKILL_NODE_HEIGHT,
  SKILL_NODE_WIDTH,
  SKILL_STATUS_STYLES,
} from '../lib/skill-tree-styles';

export interface SkillTreeCanvasProps {
  course: SkillTreeCourseDto;
  height?: number;
  className?: string;
  onSkillHover?: (skill: SkillTreeSkillDto | null) => void;
  onSkillSelect?: (skill: SkillTreeSkillDto | null) => void;
  defaultCollapsedModuleIds?: string[];
}

const nodeTypes = { skillTreeNode: SkillTreeNode };

function useFlowTheme(): 'light' | 'dark' {
  const read = () => {
    const root = globalThis.document?.documentElement;
    if (!root) return 'light';
    const attr = root.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    return root.classList.contains('dark') ? 'dark' : 'light';
  };
  const [theme, setTheme] = useState<'light' | 'dark'>(read);
  useEffect(() => {
    const root = globalThis.document?.documentElement;
    if (!root) return;
    const observer = new MutationObserver(() => setTheme(read()));
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => observer.disconnect();
  }, []);
  return theme;
}

function findSkill(
  course: SkillTreeCourseDto,
  skillId: string,
): SkillTreeSkillDto | null {
  for (const mod of course.modules) {
    const skill = mod.skills.find((s) => s.id === skillId);
    if (skill) return skill;
  }
  return null;
}

function SkillTreeCanvasInner({
  course,
  height = 560,
  className,
  onSkillHover,
  onSkillSelect,
  defaultCollapsedModuleIds,
}: SkillTreeCanvasProps) {
  const theme = useFlowTheme();
  const reduceMotion = useReducedMotion();
  const { fitView } = useReactFlow();
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(
    () => new Set(defaultCollapsedModuleIds ?? []),
  );
  const canvasHeight = typeof height === 'number' ? `min(${height}px, 70dvh)` : height;

  const toggle = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const placed = useMemo(
    () => layoutSkillTree(course, { collapsedModuleIds: collapsed }),
    [course, collapsed],
  );

  const skillLookup = useMemo(() => {
    const map = new Map<string, SkillTreeSkillDto>();
    for (const mod of course.modules) {
      for (const skill of mod.skills) map.set(skill.id, skill);
    }
    return map;
  }, [course]);

  const moduleLookup = useMemo(() => {
    const map = new Map(course.modules.map((m) => [m.id, m]));
    return map;
  }, [course]);

  const nodes = useMemo<Node[]>(() => {
    return placed.map((item) => {
      let data: SkillTreeNodeData;
      if (item.kind === 'course') {
        data = {
          kind: 'course',
          label: course.title,
          description: course.subtitle,
          status: course.progressPct >= 100 ? 'completed' : course.progressPct > 0 ? 'in_progress' : 'upcoming',
          progressPct: course.progressPct,
          meta: `${course.completedSkills}/${course.totalSkills} skills`,
        };
      } else if (item.kind === 'module') {
        const mod = moduleLookup.get(item.id)!;
        data = {
          kind: 'module',
          label: mod.title,
          description: mod.description,
          status: mod.status,
          progressPct: mod.progressPct,
          meta: `${mod.completedSkills}/${mod.totalSkills}`,
          hasChildren: mod.skills.length > 0,
          collapsed: collapsed.has(mod.id),
          hiddenCount: mod.skills.length,
          onToggle: toggle,
        };
      } else {
        const skill = skillLookup.get(item.id)!;
        data = {
          kind: 'skill',
          label: skill.title,
          description: skill.description,
          status: skill.status,
          progressPct: skill.completionPct,
          meta: SKILL_STATUS_STYLES[skill.status].label,
          isNext: skill.isNext,
        };
      }

      const width =
        item.kind === 'course'
          ? COURSE_NODE_WIDTH
          : item.kind === 'module'
            ? MODULE_NODE_WIDTH
            : SKILL_NODE_WIDTH;
      const heightPx =
        item.kind === 'course'
          ? COURSE_NODE_HEIGHT
          : item.kind === 'module'
            ? MODULE_NODE_HEIGHT
            : SKILL_NODE_HEIGHT;

      return {
        id: item.id,
        type: 'skillTreeNode',
        position: { x: item.x - width / 2, y: item.y - heightPx / 2 },
        data,
        draggable: false,
      } satisfies LvSkillTreeNode;
    });
  }, [placed, course, moduleLookup, skillLookup, collapsed, toggle]);

  const edges = useMemo<Edge[]>(() => {
    return placed
      .filter((item) => item.parentId)
      .map((item) => {
        let status: SkillTreeSkillStatus = 'upcoming';
        if (item.kind === 'skill') {
          status = skillLookup.get(item.id)?.status ?? 'upcoming';
        } else if (item.kind === 'module') {
          status = moduleLookup.get(item.id)?.status ?? 'upcoming';
        }
        const color = SKILL_STATUS_STYLES[status].edge;
        return {
          id: `${item.parentId}-${item.id}`,
          source: item.parentId!,
          target: item.id,
          animated: !reduceMotion && (status === 'in_progress' || status === 'upcoming'),
          style: {
            stroke: color,
            strokeWidth: status === 'locked' ? 1.25 : 2,
            opacity: status === 'locked' ? 0.45 : 0.9,
          },
        } satisfies Edge;
      });
  }, [placed, skillLookup, moduleLookup, reduceMotion]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fitView({ padding: 0.18, duration: reduceMotion ? 0 : 400 });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [fitView, course.id, collapsed, reduceMotion]);

  const handleEnter: NodeMouseHandler = useCallback(
    (_event, node) => {
      if (node.data.kind !== 'skill') return;
      onSkillHover?.(findSkill(course, node.id));
    },
    [course, onSkillHover],
  );

  const handleLeave: NodeMouseHandler = useCallback(() => {
    onSkillHover?.(null);
  }, [onSkillHover]);

  const handleClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      if (node.data.kind === 'skill') {
        onSkillSelect?.(findSkill(course, node.id));
      } else {
        onSkillSelect?.(null);
      }
    },
    [course, onSkillSelect],
  );

  return (
    <div
      className={cn(
        'overflow-hidden rounded-3xl border border-border/60 bg-background-subtle/40 dark:bg-black/20',
        className,
      )}
      style={{ height: canvasHeight }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.35}
        maxZoom={1.6}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
        onNodeMouseEnter={handleEnter}
        onNodeMouseLeave={handleLeave}
        onNodeClick={handleClick}
        colorMode={theme}
      >
        <Background gap={22} size={1} />
        <Controls showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          nodeStrokeWidth={2}
          className="!bg-surface/90 !border-border/60"
        />
      </ReactFlow>
    </div>
  );
}

/** Interactive skill tree canvas with zoom, collapse, and animated edges. */
export function SkillTreeCanvas(props: SkillTreeCanvasProps) {
  return (
    <ReactFlowProvider>
      <SkillTreeCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
