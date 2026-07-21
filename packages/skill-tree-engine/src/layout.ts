import type { LaidOutSkillTreeNode, SkillTreeLayoutOptions } from './types.js';

const DEFAULTS = {
  courseWidth: 280,
  moduleGapX: 280,
  skillGapX: 168,
  levelGapY: 140,
} as const;

/** Minimal shape required for hierarchical placement. */
export interface LayoutableSkillTree {
  id: string;
  modules: Array<{
    id: string;
    skills: Array<{ id: string }>;
  }>;
}

/**
 * Top-down hierarchical layout:
 * Course (y=0) → Modules (y=1) → Skills (y=2), respecting collapsed modules.
 */
export function layoutSkillTree(
  course: LayoutableSkillTree,
  options: SkillTreeLayoutOptions = {},
): LaidOutSkillTreeNode[] {
  const courseWidth = options.courseWidth ?? DEFAULTS.courseWidth;
  const moduleGapX = options.moduleGapX ?? DEFAULTS.moduleGapX;
  const skillGapX = options.skillGapX ?? DEFAULTS.skillGapX;
  const levelGapY = options.levelGapY ?? DEFAULTS.levelGapY;
  const collapsed = options.collapsedModuleIds ?? new Set<string>();

  const placed: LaidOutSkillTreeNode[] = [];
  const modules = course.modules;

  const moduleWidths = modules.map((mod) => {
    if (collapsed.has(mod.id) || mod.skills.length === 0) return moduleGapX * 0.75;
    return Math.max(moduleGapX * 0.75, mod.skills.length * skillGapX);
  });

  const totalWidth = moduleWidths.reduce((sum, w) => sum + w, 0);
  const startX = -totalWidth / 2;

  placed.push({
    id: course.id,
    kind: 'course',
    parentId: null,
    x: 0,
    y: 0,
    depth: 0,
  });

  let cursor = startX;
  modules.forEach((mod, index) => {
    const width = moduleWidths[index]!;
    const moduleX = cursor + width / 2;
    placed.push({
      id: mod.id,
      kind: 'module',
      parentId: course.id,
      x: moduleX,
      y: levelGapY,
      depth: 1,
    });

    if (!collapsed.has(mod.id)) {
      const skillCount = mod.skills.length;
      const skillsSpan = Math.max(0, (skillCount - 1) * skillGapX);
      const skillStart = moduleX - skillsSpan / 2;
      mod.skills.forEach((skill, skillIndex) => {
        placed.push({
          id: skill.id,
          kind: 'skill',
          parentId: mod.id,
          x: skillStart + skillIndex * skillGapX,
          y: levelGapY * 2,
          depth: 2,
        });
      });
    }

    cursor += width;
  });

  void courseWidth;
  return placed;
}

export function skillTreeBounds(nodes: LaidOutSkillTreeNode[]): {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
} {
  if (nodes.length === 0) {
    return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const node of nodes) {
    minX = Math.min(minX, node.x);
    maxX = Math.max(maxX, node.x);
    minY = Math.min(minY, node.y);
    maxY = Math.max(maxY, node.y);
  }
  return { minX, maxX, minY, maxY };
}
