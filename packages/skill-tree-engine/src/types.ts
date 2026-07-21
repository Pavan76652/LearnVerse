/** Visual / gating state for a skill node. */
export type SkillNodeStatus = 'completed' | 'in_progress' | 'upcoming' | 'locked';

export type SkillTreeNodeKind = 'course' | 'module' | 'skill';

export interface SkillProgressInput {
  /** Raw progress from the learner store. */
  status: 'not_started' | 'in_progress' | 'completed';
  completionPct?: number;
}

export interface SkillInput {
  id: string;
  title: string;
  description?: string | null;
  sortOrder: number;
  progress: SkillProgressInput;
}

export interface ModuleInput {
  id: string;
  title: string;
  description?: string | null;
  sortOrder: number;
  skills: SkillInput[];
}

export interface CourseInput {
  id: string;
  title: string;
  subtitle?: string | null;
  slug?: string;
  modules: ModuleInput[];
}

export interface SkillTreeSkillNode {
  id: string;
  kind: 'skill';
  parentId: string;
  title: string;
  description: string | null;
  sortOrder: number;
  status: SkillNodeStatus;
  completionPct: number;
  /** True when this is the next recommended skill. */
  isNext: boolean;
}

export interface SkillTreeModuleNode {
  id: string;
  kind: 'module';
  parentId: string;
  title: string;
  description: string | null;
  sortOrder: number;
  status: SkillNodeStatus;
  progressPct: number;
  completedSkills: number;
  totalSkills: number;
  lockedSkills: number;
  upcomingSkills: number;
  skills: SkillTreeSkillNode[];
}

export interface SkillTreeCourseNode {
  id: string;
  kind: 'course';
  title: string;
  subtitle: string | null;
  slug: string | null;
  progressPct: number;
  completedSkills: number;
  totalSkills: number;
  lockedSkills: number;
  upcomingSkills: number;
  inProgressSkills: number;
  modules: SkillTreeModuleNode[];
}

export interface SkillTreeProgressSummary {
  progressPct: number;
  completedSkills: number;
  inProgressSkills: number;
  upcomingSkills: number;
  lockedSkills: number;
  totalSkills: number;
  completedModules: number;
  totalModules: number;
}

export interface SkillTreeSnapshot {
  course: SkillTreeCourseNode;
  progress: SkillTreeProgressSummary;
  /** Flat lists for side panels / filters. */
  completed: SkillTreeSkillNode[];
  locked: SkillTreeSkillNode[];
  upcoming: SkillTreeSkillNode[];
  inProgress: SkillTreeSkillNode[];
  nextSkillId: string | null;
}

export interface LaidOutSkillTreeNode {
  id: string;
  kind: SkillTreeNodeKind;
  parentId: string | null;
  x: number;
  y: number;
  depth: number;
}

export interface SkillTreeLayoutOptions {
  courseWidth?: number;
  moduleGapX?: number;
  skillGapX?: number;
  levelGapY?: number;
  /** Module ids whose skills should be hidden. */
  collapsedModuleIds?: ReadonlySet<string>;
}
