import { Navigate, useParams } from 'react-router-dom';
import { LessonBuilder } from '../components/LessonBuilder';

export function CmsLessonBuilderPage() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  if (!courseId || !lessonId) {
    return <Navigate to="/admin/lessons" replace />;
  }
  return <LessonBuilder courseId={courseId} lessonId={lessonId} />;
}
