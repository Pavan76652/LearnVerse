import type {
  CourseInput,
  ModuleInput,
  SkillInput,
  SkillNodeStatus,
  SkillProgressInput,
  SkillTreeCourseNode,
  SkillTreeModuleNode,
  SkillTreeProgressSummary,
  SkillTreeSkillNode,
  SkillTreeSnapshot,
} from './types.js';

function clampPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value * 10) / 10));
}

function progressPctFrom(progress: SkillProgressInput): number {
  if (progress.status === 'completed') return 100;
  if (typeof progress.completionPct === 'number') return clampPct(progress.completionPct);
  if (progress.status === 'in_progress') return 25;
  return 0;
}

/**
 * Sequential unlock within a module; module N unlocks after module N-1 is complete.
 * Raw progress still wins when already started/completed (never lock progress away).
 */
export function classifySkillStatus(
  progress: SkillProgressInput,
  unlocked: boolean,
): SkillNodeStatus {
  if (progress.status === 'completed') return 'completed';
  if (progress.status === 'in_progress') return 'in_progress';
  if (!unlocked) return 'locked';
  return 'upcoming';
}

function moduleUnlocked(previous: SkillTreeModuleNode | null): boolean {
  if (!previous) return true;
  return previous.completedSkills === previous.totalSkills && previous.totalSkills > 0;
}

function buildSkills(
  moduleId: string,
  skills: SkillInput[],
  moduleIsUnlocked: boolean,
): SkillTreeSkillNode[] {
  const sorted = [...skills].sort((a, b) => a.sortOrder - b.sortOrder);
  const nodes: SkillTreeSkillNode[] = [];

  for (let i = 0; i < sorted.length; i += 1) {
    const skill = sorted[i]!;
    const previous = nodes[i - 1] ?? null;
    const unlocked =
      moduleIsUnlocked && (previous === null || previous.status === 'completed');
    const status = classifySkillStatus(skill.progress, unlocked);
    nodes.push({
      id: skill.id,
      kind: 'skill',
      parentId: moduleId,
      title: skill.title,
      description: skill.description ?? null,
      sortOrder: skill.sortOrder,
      status,
      completionPct: progressPctFrom(skill.progress),
      isNext: false,
    });
  }

  return nodes;
}

function summarizeModule(
  module: ModuleInput,
  skills: SkillTreeSkillNode[],
): Omit<SkillTreeModuleNode, 'skills'> & { skills: SkillTreeSkillNode[] } {
  const completedSkills = skills.filter((s) => s.status === 'completed').length;
  const lockedSkills = skills.filter((s) => s.status === 'locked').length;
  const upcomingSkills = skills.filter((s) => s.status === 'upcoming').length;
  const inProgressSkills = skills.filter((s) => s.status === 'in_progress').length;
  const totalSkills = skills.length;
  const progressPct =
    totalSkills > 0 ? clampPct((completedSkills / totalSkills) * 100) : 0;

  let status: SkillNodeStatus = 'upcoming';
  if (totalSkills === 0) status = 'locked';
  else if (completedSkills === totalSkills) status = 'completed';
  else if (lockedSkills === totalSkills) status = 'locked';
  else if (inProgressSkills > 0 || completedSkills > 0) status = 'in_progress';

  return {
    id: module.id,
    kind: 'module',
    parentId: '', // filled by caller
    title: module.title,
    description: module.description ?? null,
    sortOrder: module.sortOrder,
    status,
    progressPct,
    completedSkills,
    totalSkills,
    lockedSkills,
    upcomingSkills,
    skills,
  };
}

function markNextSkill(modules: SkillTreeModuleNode[]): string | null {
  for (const mod of modules) {
    const next = mod.skills.find((s) => s.status === 'in_progress' || s.status === 'upcoming');
    if (next) {
      next.isNext = true;
      return next.id;
    }
  }
  return null;
}

function buildProgress(course: SkillTreeCourseNode): SkillTreeProgressSummary {
  const skills = course.modules.flatMap((m) => m.skills);
  const completedSkills = skills.filter((s) => s.status === 'completed').length;
  const inProgressSkills = skills.filter((s) => s.status === 'in_progress').length;
  const upcomingSkills = skills.filter((s) => s.status === 'upcoming').length;
  const lockedSkills = skills.filter((s) => s.status === 'locked').length;
  const totalSkills = skills.length;
  const completedModules = course.modules.filter((m) => m.status === 'completed').length;

  return {
    progressPct: totalSkills > 0 ? clampPct((completedSkills / totalSkills) * 100) : 0,
    completedSkills,
    inProgressSkills,
    upcomingSkills,
    lockedSkills,
    totalSkills,
    completedModules,
    totalModules: course.modules.length,
  };
}

/** Pure builder: course → modules → skills with lock/upcoming/completed states. */
export function buildSkillTree(course: CourseInput): SkillTreeSnapshot {
  const sortedModules = [...course.modules].sort((a, b) => a.sortOrder - b.sortOrder);
  const modules: SkillTreeModuleNode[] = [];

  for (const mod of sortedModules) {
    const previous = modules[modules.length - 1] ?? null;
    const unlocked = moduleUnlocked(previous);
    const skills = buildSkills(mod.id, mod.skills, unlocked);
    const node = summarizeModule(mod, skills);
    node.parentId = course.id;
    modules.push(node);
  }

  const nextSkillId = markNextSkill(modules);
  const allSkills = modules.flatMap((m) => m.skills);

  const courseNode: SkillTreeCourseNode = {
    id: course.id,
    kind: 'course',
    title: course.title,
    subtitle: course.subtitle ?? null,
    slug: course.slug ?? null,
    progressPct: 0,
    completedSkills: 0,
    totalSkills: 0,
    lockedSkills: 0,
    upcomingSkills: 0,
    inProgressSkills: 0,
    modules,
  };

  const progress = buildProgress(courseNode);
  courseNode.progressPct = progress.progressPct;
  courseNode.completedSkills = progress.completedSkills;
  courseNode.totalSkills = progress.totalSkills;
  courseNode.lockedSkills = progress.lockedSkills;
  courseNode.upcomingSkills = progress.upcomingSkills;
  courseNode.inProgressSkills = progress.inProgressSkills;

  return {
    course: courseNode,
    progress,
    completed: allSkills.filter((s) => s.status === 'completed'),
    locked: allSkills.filter((s) => s.status === 'locked'),
    upcoming: allSkills.filter((s) => s.status === 'upcoming' || s.status === 'in_progress'),
    inProgress: allSkills.filter((s) => s.status === 'in_progress'),
    nextSkillId,
  };
}
