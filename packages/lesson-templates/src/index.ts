export type {
  LessonTemplateBlockSpec,
  LessonTemplateDefinition,
  LessonTemplateSectionDef,
  PythonLessonBlockKey,
  PythonLessonTemplateContext,
} from './types.js';

export {
  PYTHON_LESSON_BLOCK_KEY_ORDER,
  PYTHON_LESSON_TEMPLATE_SECTIONS,
  PYTHON_STANDARD_LESSON_TEMPLATE,
  PYTHON_VISUALIZER_STARTER,
  buildPythonLessonBlocks,
  getLessonTemplate,
  listLessonTemplates,
} from './python-lesson-template.js';

export {
  classifyTopic,
  generateLessonContent,
  newContentId,
} from './python-content-generator.js';
export type { LessonContentBundle, TopicKind } from './python-content-generator.js';

export {
  buildM01L01IntroductionToPythonBlocks,
  M01_L01_SLUG,
} from './lessons/m01-l01-introduction-to-python.js';
