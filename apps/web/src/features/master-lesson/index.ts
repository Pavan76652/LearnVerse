export { MasterLessonPlayer } from './components/MasterLessonPlayer';
export { MasterLessonHero } from './components/MasterLessonHero';
export { M01_L01_META, IMAGE_PROMPTS } from './data/m01-l01';
export { useMasterLessonStore } from './store/master-lesson-progress';

export function isMasterLessonOne(lesson: { slug?: string; title?: string; id?: string }) {
  return (
    lesson.slug === 'introduction-what-is-python-and-why-learn-it' ||
    lesson.title === 'Introduction to Python' ||
    lesson.id === '619786b5-2785-44e3-a253-74e86625c908'
  );
}
