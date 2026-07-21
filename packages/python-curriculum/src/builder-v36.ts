import type { PythonCurriculum } from './types.js';
import { buildCurriculumFromModules } from './builder-core.js';
import { PYTHON_36_MODULE_DEFS } from './modules-v36.js';

export function buildPython36Curriculum(): PythonCurriculum {
  return buildCurriculumFromModules({
    slug: 'python-complete',
    title: 'Complete Python Course',
    subtitle: '36 modules from Introduction to Project Architecture',
    description:
      'A structured Python curriculum with 36 modules covering every fundamental topic — from your first program through professional project architecture. Metadata and structure only; lesson content to be authored.',
    tags: ['python', 'beginner', 'intermediate', 'advanced', 'professional', 'complete'],
    courseDifficulty: 'beginner',
    learningObjectives: [
      'Master all 36 core Python topic areas in structured order',
      'Progress from absolute beginner to professional developer',
      'Build real skills through planned lessons, quizzes, and projects',
      'Understand Python architecture and best practices',
    ],
    audiencePath: ['absolute_beginner', 'beginner', 'intermediate', 'advanced', 'professional'],
    modules: PYTHON_36_MODULE_DEFS,
  });
}
