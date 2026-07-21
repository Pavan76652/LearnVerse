import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Heading,
  Input,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
  toast,
} from '@learnverse/ui';
import { getApiErrorMessage } from '../../../lib/api-client';
import { PageErrorState, PageLoadingState } from '../../app-shell/PageStates';
import {
  createChapter,
  createLesson,
  createModule,
  createTopic,
} from '../../course-engine/api/courses-api';
import {
  useCategories,
  useCertificates,
  useCourseWorkspace,
  useCreateCertificate,
  usePublishCourse,
  useUnpublishCourse,
  useUpdateCmsCourse,
} from '../hooks/use-cms';
import { CurriculumStructurePanel } from '../../curriculum/components/CurriculumStructurePanel';
import { useAdminCurriculumOverview } from '../../curriculum/hooks/use-curriculum';
import { applyCourseTemplate } from '../../lesson-templates/api/lesson-templates-api';
import { CourseStructureManager } from '../components/CourseStructureManager';

export function CmsCourseEditorPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const { data: workspace, refetch, isLoading, isError } = useCourseWorkspace(courseId ?? '');
  const categories = useCategories();
  const updateCourse = useUpdateCmsCourse(courseId ?? '');
  const publishCourse = usePublishCourse(courseId ?? '');
  const unpublishCourse = useUnpublishCourse(courseId ?? '');
  const certificates = useCertificates(courseId ?? '');
  const createCertificate = useCreateCertificate(courseId ?? '');
  const curriculumOverview = useAdminCurriculumOverview();

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [objectives, setObjectives] = useState('');
  const [difficulty, setDifficulty] = useState('intermediate');
  const [estimatedMinutes, setEstimatedMinutes] = useState('0');
  const [categoryId, setCategoryId] = useState('');
  const [moduleTitle, setModuleTitle] = useState('');
  const [chapterModuleId, setChapterModuleId] = useState('');
  const [chapterTitle, setChapterTitle] = useState('');
  const [lessonChapterId, setLessonChapterId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonSlug, setLessonSlug] = useState('');
  const [topicLessonId, setTopicLessonId] = useState('');
  const [topicTitle, setTopicTitle] = useState('');
  const [certTitle, setCertTitle] = useState('');

  useEffect(() => {
    if (!workspace) return;
    setTitle(workspace.title);
    setSubtitle(workspace.subtitle ?? '');
    setDescription(workspace.description ?? '');
    setTags(workspace.tags.join(', '));
    setObjectives(workspace.learningObjectives.join('\n'));
    setDifficulty(workspace.difficulty ?? 'intermediate');
    setEstimatedMinutes(String(workspace.estimatedMinutes));
    setCategoryId(workspace.categoryId ?? '');
  }, [workspace]);

  const allChapters = useMemo(
    () => workspace?.modules.flatMap((module) => module.chapters.map((chapter) => ({ ...chapter, moduleId: module.id }))) ?? [],
    [workspace],
  );
  const allLessons = useMemo(
    () => allChapters.flatMap((chapter) => chapter.lessons.map((lesson) => ({ ...lesson, chapterId: chapter.id }))),
    [allChapters],
  );

  const withToast = async (action: () => Promise<unknown>, message: string) => {
    try {
      await action();
      toast.success(message);
      await refetch();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  if (!courseId) {
    return (
      <PageErrorState
        title="Course not found"
        message="This course editor link is missing a course id."
      />
    );
  }

  if (isError) {
    return (
      <PageErrorState
        title="Could not load course CMS"
        message="The course workspace could not be loaded. Check your connection and try again."
        onRetry={() => void refetch()}
      />
    );
  }

  if (isLoading || !workspace) {
    return <PageLoadingState label="Loading course CMS…" />;
  }

  const isPythonComplete = workspace.slug === 'python-complete';
  const selectClass =
    'lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm text-foreground disabled:opacity-50';

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <Link
              to="/admin/courses"
              className="lv-focus-ring inline-flex items-center gap-1 rounded-lv text-body-sm text-primary hover:underline"
            >
              ← All courses
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <Heading level={1} className="text-h3 tracking-tight">
                {workspace.title}
              </Heading>
              <Badge
                variant={workspace.status === 'published' ? 'success' : 'secondary'}
                className="capitalize"
              >
                {workspace.status.replaceAll('_', ' ')}
              </Badge>
            </div>
          </div>
          <div className="flex gap-2">
            {workspace.status === 'published' ? (
              <Button
                variant="outline"
                isLoading={unpublishCourse.isPending}
                onClick={() => withToast(() => unpublishCourse.mutateAsync(), 'Unpublished')}
              >
                Unpublish
              </Button>
            ) : (
              <Button
                isLoading={publishCourse.isPending}
                onClick={() => withToast(() => publishCourse.mutateAsync(), 'Published')}
              >
                Publish course
              </Button>
            )}
          </div>
        </div>

        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="structure">Structure</TabsTrigger>
            {isPythonComplete ? <TabsTrigger value="curriculum">Curriculum</TabsTrigger> : null}
            <TabsTrigger value="certificates">Certificates</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card>
              <CardHeader>
                <CardTitle>Course metadata</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-2">
                <Input label="Title" value={title} onChange={(event) => setTitle(event.target.value)} />
                <Input label="Subtitle" value={subtitle} onChange={(event) => setSubtitle(event.target.value)} />
                <Textarea
                  label="Description"
                  className="md:col-span-2"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
                <Input label="Tags (comma-separated)" value={tags} onChange={(event) => setTags(event.target.value)} />
                <Input
                  label="Estimated minutes"
                  type="number"
                  value={estimatedMinutes}
                  onChange={(event) => setEstimatedMinutes(event.target.value)}
                />
                <label className="space-y-1.5">
                  <Text size="sm" className="font-medium">Difficulty</Text>
                  <select
                    className={selectClass}
                    value={difficulty}
                    onChange={(event) => setDifficulty(event.target.value)}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </label>
                <label className="space-y-1.5">
                  <Text size="sm" className="font-medium">Category</Text>
                  <select
                    className={selectClass}
                    value={categoryId}
                    onChange={(event) => setCategoryId(event.target.value)}
                  >
                    <option value="">None</option>
                    {(categories.data ?? []).map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
                <Textarea
                  label="Learning objectives (one per line)"
                  className="md:col-span-2"
                  value={objectives}
                  onChange={(event) => setObjectives(event.target.value)}
                />
                <Button
                  className="md:col-span-2"
                  isLoading={updateCourse.isPending}
                  onClick={() =>
                    withToast(
                      () =>
                        updateCourse.mutateAsync({
                          title,
                          subtitle,
                          description,
                          tags: tags
                            .split(',')
                            .map((tag) => tag.trim())
                            .filter(Boolean),
                          learningObjectives: objectives
                            .split('\n')
                            .map((line) => line.trim())
                            .filter(Boolean),
                          difficulty: difficulty as 'beginner' | 'intermediate' | 'advanced' | 'expert',
                          estimatedMinutes: Number(estimatedMinutes),
                          categoryId: categoryId || null,
                        }),
                      'Course metadata saved',
                    )
                  }
                >
                  Save metadata
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="structure" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Add module</CardTitle>
                </CardHeader>
                <CardContent className="flex gap-2">
                  <Input label="Module title" value={moduleTitle} onChange={(event) => setModuleTitle(event.target.value)} />
                  <Button
                    className="self-end"
                    disabled={!moduleTitle.trim()}
                    onClick={() =>
                      withToast(async () => {
                        await createModule(courseId, { title: moduleTitle, sortOrder: workspace.modules.length });
                        setModuleTitle('');
                      }, 'Module created')
                    }
                  >
                    Add
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Add chapter</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <select
                    className={selectClass}
                    aria-label="Select module for the new chapter"
                    value={chapterModuleId}
                    onChange={(event) => setChapterModuleId(event.target.value)}
                  >
                    <option value="">Select module</option>
                    {workspace.modules.map((module) => (
                      <option key={module.id} value={module.id}>
                        {module.title}
                      </option>
                    ))}
                  </select>
                  <Input label="Chapter title" value={chapterTitle} onChange={(event) => setChapterTitle(event.target.value)} />
                  <Button
                    disabled={!chapterModuleId || !chapterTitle.trim()}
                    onClick={() =>
                      withToast(async () => {
                        await createChapter(courseId, {
                          moduleId: chapterModuleId,
                          title: chapterTitle,
                          sortOrder: 0,
                        });
                        setChapterTitle('');
                      }, 'Chapter created')
                    }
                  >
                    Add chapter
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Add lesson</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <select
                    className={selectClass}
                    aria-label="Select chapter for the new lesson"
                    value={lessonChapterId}
                    onChange={(event) => setLessonChapterId(event.target.value)}
                  >
                    <option value="">Select chapter</option>
                    {allChapters.map((chapter) => (
                      <option key={chapter.id} value={chapter.id}>
                        {chapter.title}
                      </option>
                    ))}
                  </select>
                  <Input label="Lesson title" value={lessonTitle} onChange={(event) => setLessonTitle(event.target.value)} />
                  <Input label="Slug" value={lessonSlug} onChange={(event) => setLessonSlug(event.target.value)} />
                  <Button
                    disabled={!lessonChapterId || !lessonTitle.trim() || !lessonSlug.trim()}
                    onClick={() =>
                      withToast(async () => {
                        await createLesson(courseId, {
                          chapterId: lessonChapterId,
                          title: lessonTitle,
                          slug: lessonSlug,
                          estimatedMinutes: 0,
                          revisionEnabled: true,
                          sortOrder: 0,
                        });
                        setLessonTitle('');
                        setLessonSlug('');
                      }, 'Lesson created')
                    }
                  >
                    Add lesson
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Add topic</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <select
                    className={selectClass}
                    aria-label="Select lesson for the new topic"
                    value={topicLessonId}
                    onChange={(event) => setTopicLessonId(event.target.value)}
                  >
                    <option value="">Select lesson</option>
                    {allLessons.map((lesson) => (
                      <option key={lesson.id} value={lesson.id}>
                        {lesson.title}
                      </option>
                    ))}
                  </select>
                  <Input label="Topic title" value={topicTitle} onChange={(event) => setTopicTitle(event.target.value)} />
                  <Button
                    disabled={!topicLessonId || !topicTitle.trim()}
                    onClick={() =>
                      withToast(async () => {
                        await createTopic(courseId, {
                          lessonId: topicLessonId,
                          title: topicTitle,
                          sortOrder: 0,
                        });
                        setTopicTitle('');
                      }, 'Topic created')
                    }
                  >
                    Add topic
                  </Button>
                </CardContent>
              </Card>
            </div>

            <CourseStructureManager workspace={workspace} onRefresh={refetch} />
          </TabsContent>

          {isPythonComplete ? (
            <TabsContent value="curriculum">
              <div className="mb-4 flex justify-end">
                <Button
                  variant="outline"
                  onClick={() =>
                    void withToast(
                      () => applyCourseTemplate('python-complete', { force: false }),
                      'Python lesson templates applied',
                    )
                  }
                >
                  Apply Python Templates to All Lessons
                </Button>
              </div>
              <CurriculumStructurePanel
                data={curriculumOverview.data}
                isLoading={curriculumOverview.isLoading}
              />
            </TabsContent>
          ) : null}

          <TabsContent value="certificates">
            <Card>
              <CardHeader>
                <CardTitle>Certificate templates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <Input label="Title" value={certTitle} onChange={(event) => setCertTitle(event.target.value)} />
                  <Button
                    className="self-end"
                    disabled={!certTitle.trim()}
                    isLoading={createCertificate.isPending}
                    onClick={() =>
                      withToast(async () => {
                        await createCertificate.mutateAsync({ title: certTitle });
                        setCertTitle('');
                      }, 'Certificate created')
                    }
                  >
                    Add certificate
                  </Button>
                </div>
                {(certificates.data ?? []).length === 0 ? (
                  <div className="rounded-lv border border-dashed border-border/70 bg-background-subtle/40 px-4 py-6 text-center">
                    <Text size="sm" className="text-foreground-muted">
                      No certificate templates yet. Add one to award completion certificates.
                    </Text>
                  </div>
                ) : (
                  (certificates.data ?? []).map((cert) => (
                    <div key={cert.id} className="rounded-lv border border-border/70 bg-surface p-3">
                      <Text className="font-medium">{cert.title}</Text>
                      <Text size="sm" className="text-foreground-muted">
                        Min completion: {cert.minCompletionPct}%
                      </Text>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
