/** Shared DTOs for the Skill Tree Engine API / web clients. */

export type SkillTreeSkillStatus = 'completed' | 'in_progress' | 'upcoming' | 'locked';

export interface SkillTreeSkillDto {
  id: string;
  title: string;
  description: string | null;
  sortOrder: number;
  status: SkillTreeSkillStatus;
  completionPct: number;
  isNext: boolean;
  moduleId: string;
  moduleTitle: string;
}

export interface SkillTreeModuleDto {
  id: string;
  title: string;
  description: string | null;
  sortOrder: number;
  status: SkillTreeSkillStatus;
  progressPct: number;
  completedSkills: number;
  totalSkills: number;
  lockedSkills: number;
  upcomingSkills: number;
  skills: SkillTreeSkillDto[];
}

export interface SkillTreeCourseDto {
  id: string;
  title: string;
  subtitle: string | null;
  slug: string | null;
  progressPct: number;
  completedSkills: number;
  totalSkills: number;
  lockedSkills: number;
  upcomingSkills: number;
  inProgressSkills: number;
  modules: SkillTreeModuleDto[];
}

export interface SkillTreeProgressDto {
  progressPct: number;
  completedSkills: number;
  inProgressSkills: number;
  upcomingSkills: number;
  lockedSkills: number;
  totalSkills: number;
  completedModules: number;
  totalModules: number;
}

export interface SkillTreeCatalogItem {
  courseId: string;
  title: string;
  slug: string;
  progressPct: number;
  totalSkills: number;
  completedSkills: number;
}

export interface SkillTreeResponse {
  course: SkillTreeCourseDto;
  progress: SkillTreeProgressDto;
  completed: SkillTreeSkillDto[];
  locked: SkillTreeSkillDto[];
  upcoming: SkillTreeSkillDto[];
  inProgress: SkillTreeSkillDto[];
  nextSkillId: string | null;
  catalog: SkillTreeCatalogItem[];
}
