export { buildPythonCurriculum } from './builder.js';
export { buildCurriculumFromModules } from './builder-core.js';
export { buildPython36Curriculum } from './builder-v36.js';
export { PYTHON_MODULES } from './modules-data.js';
export { PYTHON_36_MODULES, PYTHON_36_MODULE_DEFS } from './modules-v36.js';
export type {
  CurriculumAssessmentShell,
  CurriculumAudienceLevel,
  CurriculumChapter,
  CurriculumLesson,
  CurriculumLessonComponents,
  CurriculumModule,
  LessonDifficulty,
  PythonCurriculum,
  RawChapterDef,
  RawModuleDef,
} from './types.js';

import { buildCurriculumFromModules } from './builder-core.js';
import { buildPythonCurriculum } from './builder.js';
import { buildPython36Curriculum } from './builder-v36.js';

export const PYTHON_CURRICULUM = buildPythonCurriculum();
export const PYTHON_36_CURRICULUM = buildPython36Curriculum();
