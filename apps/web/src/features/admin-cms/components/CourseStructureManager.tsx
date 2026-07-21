import {
  DndContext,
  closestCenter,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SECTION_REGISTRY } from '@learnverse/content-engine';
import type { CmsCourseWorkspace } from '@learnverse/types';
import { Badge, Button, Card, CardContent, Text, cn, toast } from '@learnverse/ui';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  FileText,
  FolderKanban,
  GripVertical,
  Layers3,
} from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { getApiErrorMessage } from '../../../lib/api-client';
import { reorderEntities } from '../api/cms-api';
import { reorderLessonSections } from '../../content-engine/api/content-engine-api';
import { useAdminSortableSensors } from '../lib/dnd-sensors';

type ModuleNode = CmsCourseWorkspace['modules'][number];
type ChapterNode = ModuleNode['chapters'][number];
type LessonNode = ChapterNode['lessons'][number];
type SectionNode = LessonNode['sections'][number];

function completion(published: number, total: number, fallback = 0) {
  return total > 0 ? Math.round((published / total) * 100) : fallback;
}

function Progress({ value, label }: { value: number; label: string }) {
  return (
    <div className="hidden min-w-[112px] items-center gap-2 sm:flex" aria-label={`${label}: ${value}%`}>
      <div className="h-1.5 min-w-16 flex-1 overflow-hidden rounded-full bg-background-subtle">
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-[width] duration-slow"
          style={{ width: `${value}%` }}
        />
      </div>
      <Text size="caption" className="w-8 text-right font-semibold text-foreground-muted">
        {value}%
      </Text>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return status === 'published' ? (
    <Badge variant="success" className="gap-1">
      <CheckCircle2 className="h-3 w-3" aria-hidden />
      Published
    </Badge>
  ) : status === 'draft' ? (
    <Badge variant="secondary" className="gap-1">
      <CircleDashed className="h-3 w-3" aria-hidden />
      Draft
    </Badge>
  ) : (
    <Badge variant="warning" className="gap-1 capitalize">
      <CircleDashed className="h-3 w-3" aria-hidden />
      {status.replaceAll('_', ' ')}
    </Badge>
  );
}

function SortableNode({
  id,
  level,
  expanded,
  onToggle,
  icon,
  title,
  meta,
  actions,
  children,
}: {
  id: string;
  level: 'module' | 'lesson' | 'section';
  expanded?: boolean;
  onToggle?: () => void;
  icon: ReactNode;
  title: string;
  meta?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  const sortable = useSortable({ id });
  return (
    <div
      ref={sortable.setNodeRef}
      style={{
        transform: CSS.Transform.toString(sortable.transform),
        transition: sortable.transition,
      }}
      className={cn(
        'relative rounded-xl border bg-surface transition-shadow',
        level === 'module' && 'border-border-strong shadow-lv-sm',
        level === 'lesson' && 'border-border/80',
        level === 'section' && 'border-border/60 bg-background-subtle/45',
        sortable.isDragging && 'z-30 opacity-70 shadow-lv-xl',
      )}
    >
      <div className={cn('flex items-center gap-2', level === 'module' ? 'p-4' : 'p-3')}>
        <button
          type="button"
          className="lv-focus-ring cursor-grab touch-none rounded-md p-1.5 text-foreground-muted hover:bg-background-subtle"
          aria-label={`Reorder ${level} ${title}`}
          {...sortable.attributes}
          {...sortable.listeners}
        >
          <GripVertical className="h-4 w-4" aria-hidden />
        </button>
        {onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            className="lv-focus-ring flex min-w-0 flex-1 items-center gap-2 rounded-md text-left"
            aria-expanded={expanded}
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4 shrink-0 text-foreground-muted" aria-hidden />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0 text-foreground-muted" aria-hidden />
            )}
            {icon}
            <span className="min-w-0 flex-1">
              <Text className={cn('truncate font-semibold', level !== 'module' && 'text-body-sm')}>
                {title}
              </Text>
              {meta}
            </span>
          </button>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="ml-6">{icon}</span>
            <span className="min-w-0 flex-1">
              <Text size="sm" className="truncate font-medium">{title}</Text>
              {meta}
            </span>
          </div>
        )}
        {actions}
      </div>
      {expanded && children ? <div className="px-3 pb-3">{children}</div> : null}
    </div>
  );
}

export interface CourseStructureManagerProps {
  workspace: CmsCourseWorkspace;
  onRefresh?: () => Promise<unknown> | void;
}

/** Sortable Course → Module → Lesson → Section authoring tree. */
export function CourseStructureManager({ workspace, onRefresh }: CourseStructureManagerProps) {
  const [modules, setModules] = useState(workspace.modules);
  const [courseOpen, setCourseOpen] = useState(true);
  const [openModules, setOpenModules] = useState<Set<string>>(
    () => new Set(workspace.modules.map((module) => module.id)),
  );
  const [openLessons, setOpenLessons] = useState<Set<string>>(new Set());
  const sensors = useAdminSortableSensors();

  useEffect(() => setModules(workspace.modules), [workspace.modules]);

  const allLessons = useMemo(
    () => modules.flatMap((module) => module.chapters.flatMap((chapter) => chapter.lessons)),
    [modules],
  );
  const allSections = useMemo(
    () => allLessons.flatMap((lesson) => lesson.sections),
    [allLessons],
  );
  const courseProgress = completion(
    allSections.filter((section) => section.status === 'published').length,
    allSections.length,
    completion(
      allLessons.filter((lesson) => lesson.publishStatus === 'published').length,
      allLessons.length,
      workspace.status === 'published' ? 100 : 0,
    ),
  );

  const persist = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      toast.success(success);
      await onRefresh?.();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
      setModules(workspace.modules);
    }
  };

  const reorderModules = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = modules.findIndex((module) => module.id === active.id);
    const to = modules.findIndex((module) => module.id === over.id);
    if (from < 0 || to < 0) return;
    const next = arrayMove(modules, from, to);
    setModules(next);
    void persist(
      () => reorderEntities('module', next.map((module, sortOrder) => ({ id: module.id, sortOrder }))),
      'Module order saved',
    );
  };

  const reorderLessons = (
    moduleId: string,
    chapterId: string,
    lessons: LessonNode[],
    event: DragEndEvent,
  ) => {
    if (!event.over || event.active.id === event.over.id) return;
    const from = lessons.findIndex((lesson) => lesson.id === event.active.id);
    const to = lessons.findIndex((lesson) => lesson.id === event.over?.id);
    if (from < 0 || to < 0) return;
    const next = arrayMove(lessons, from, to);
    setModules((current) =>
      current.map((module) =>
        module.id === moduleId
          ? {
              ...module,
              chapters: module.chapters.map((chapter) =>
                chapter.id === chapterId ? { ...chapter, lessons: next } : chapter,
              ),
            }
          : module,
      ),
    );
    void persist(
      () => reorderEntities('lesson', next.map((lesson, sortOrder) => ({ id: lesson.id, sortOrder }))),
      'Lesson order saved',
    );
  };

  const reorderSections = (
    moduleId: string,
    chapterId: string,
    lesson: LessonNode,
    event: DragEndEvent,
  ) => {
    if (!event.over || event.active.id === event.over.id) return;
    const from = lesson.sections.findIndex((section) => section.id === event.active.id);
    const to = lesson.sections.findIndex((section) => section.id === event.over?.id);
    if (from < 0 || to < 0) return;
    const next = arrayMove(lesson.sections, from, to);
    setModules((current) =>
      current.map((module) =>
        module.id === moduleId
          ? {
              ...module,
              chapters: module.chapters.map((chapter) =>
                chapter.id === chapterId
                  ? {
                      ...chapter,
                      lessons: chapter.lessons.map((item) =>
                        item.id === lesson.id ? { ...item, sections: next } : item,
                      ),
                    }
                  : chapter,
              ),
            }
          : module,
      ),
    );
    void persist(
      () =>
        reorderLessonSections({
          lessonId: lesson.id,
          items: next.map((section, sortOrder) => ({ id: section.id, sortOrder })),
        }),
      'Section order saved',
    );
  };

  const toggleSet = (
    setter: React.Dispatch<React.SetStateAction<Set<string>>>,
    id: string,
  ) =>
    setter((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const expandAll = () => {
    setCourseOpen(true);
    setOpenModules(new Set(modules.map((module) => module.id)));
    setOpenLessons(new Set(allLessons.map((lesson) => lesson.id)));
  };

  const collapseAll = () => {
    setOpenModules(new Set());
    setOpenLessons(new Set());
  };

  return (
    <Card className="overflow-hidden border-border/70">
      <div className="border-b border-border bg-gradient-to-r from-primary/8 via-surface to-accent/8 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Layers3 className="h-5 w-5 text-primary" aria-hidden />
              <Text className="font-semibold">Course Structure Manager</Text>
            </div>
            <Text size="sm" className="mt-1 text-foreground-muted">
              Drag items to reorder the learning hierarchy. Changes save automatically.
            </Text>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={collapseAll}>Collapse all</Button>
            <Button variant="outline" size="sm" onClick={expandAll}>Expand all</Button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Modules', modules.length],
            ['Lessons', allLessons.length],
            ['Sections', allSections.length],
            ['Progress', `${courseProgress}%`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-border/60 bg-surface/75 px-3 py-2 backdrop-blur">
              <Text size="caption" className="text-foreground-muted">{label}</Text>
              <Text className="font-bold">{value}</Text>
            </div>
          ))}
        </div>
      </div>

      <CardContent className="p-4 sm:p-5">
        <div className="rounded-xl border border-primary/25 bg-primary/5">
          <div className="flex flex-wrap items-center gap-3 p-4">
            <button
              type="button"
              onClick={() => setCourseOpen((open) => !open)}
              className="lv-focus-ring flex min-w-0 flex-1 items-center gap-2 rounded-md text-left"
              aria-expanded={courseOpen}
            >
              {courseOpen ? (
                <ChevronDown className="h-4 w-4" aria-hidden />
              ) : (
                <ChevronRight className="h-4 w-4" aria-hidden />
              )}
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <BookOpen className="h-4 w-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <Text className="truncate font-bold">{workspace.title}</Text>
                <Text size="caption" className="text-foreground-muted">
                  {allLessons.length} {allLessons.length === 1 ? 'lesson' : 'lessons'}
                </Text>
              </span>
            </button>
            <Progress value={courseProgress} label="Course progress" />
            <StatusBadge status={workspace.status} />
          </div>

          {courseOpen ? (
            <div className="space-y-3 border-t border-primary/15 p-3 sm:p-4">
              {modules.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-8 text-center">
                  <FolderKanban className="mx-auto h-8 w-8 text-foreground-muted" aria-hidden />
                  <Text className="mt-2 font-medium">No modules yet</Text>
                  <Text size="sm" className="text-foreground-muted">
                    Add a module to begin building the course tree.
                  </Text>
                </div>
              ) : (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={reorderModules}>
                  <SortableContext
                    items={modules.map((module) => module.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-3">
                      {modules.map((module) => {
                        const lessons = module.chapters.flatMap((chapter) => chapter.lessons);
                        const sections = lessons.flatMap((lesson) => lesson.sections);
                        const moduleProgress = completion(
                          sections.filter((section) => section.status === 'published').length,
                          sections.length,
                          completion(
                            lessons.filter((lesson) => lesson.publishStatus === 'published').length,
                            lessons.length,
                          ),
                        );
                        return (
                          <SortableNode
                            key={module.id}
                            id={module.id}
                            level="module"
                            title={module.title}
                            expanded={openModules.has(module.id)}
                            onToggle={() => toggleSet(setOpenModules, module.id)}
                            icon={
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                                <FolderKanban className="h-4 w-4" aria-hidden />
                              </span>
                            }
                            meta={
                              <Text size="caption" className="text-foreground-muted">
                                {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'}
                              </Text>
                            }
                            actions={<Progress value={moduleProgress} label={`${module.title} progress`} />}
                          >
                            <div className="ml-4 space-y-2 border-l border-border pl-4">
                              {module.chapters.map((chapter) => (
                                <ChapterLessons
                                  key={chapter.id}
                                  courseId={workspace.id}
                                  module={module}
                                  chapter={chapter}
                                  openLessons={openLessons}
                                  sensors={sensors}
                                  onToggleLesson={(lessonId) => toggleSet(setOpenLessons, lessonId)}
                                  onReorderLessons={(event) =>
                                    reorderLessons(module.id, chapter.id, chapter.lessons, event)
                                  }
                                  onReorderSections={(lesson, event) =>
                                    reorderSections(module.id, chapter.id, lesson, event)
                                  }
                                />
                              ))}
                              {lessons.length === 0 ? (
                                <Text size="sm" className="py-3 text-foreground-muted">No lessons in this module.</Text>
                              ) : null}
                            </div>
                          </SortableNode>
                        );
                      })}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

function ChapterLessons({
  courseId,
  module,
  chapter,
  openLessons,
  sensors,
  onToggleLesson,
  onReorderLessons,
  onReorderSections,
}: {
  courseId: string;
  module: ModuleNode;
  chapter: ChapterNode;
  openLessons: Set<string>;
  sensors: ReturnType<typeof useAdminSortableSensors>;
  onToggleLesson: (lessonId: string) => void;
  onReorderLessons: (event: DragEndEvent) => void;
  onReorderSections: (lesson: LessonNode, event: DragEndEvent) => void;
}) {
  if (chapter.lessons.length === 0) return null;
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onReorderLessons}>
      <SortableContext
        items={chapter.lessons.map((lesson) => lesson.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2">
          {chapter.lessons.map((lesson) => {
            const lessonProgress = completion(
              lesson.sections.filter((section) => section.status === 'published').length,
              lesson.sections.length,
              lesson.publishStatus === 'published' ? 100 : 0,
            );
            return (
              <SortableNode
                key={lesson.id}
                id={lesson.id}
                level="lesson"
                title={lesson.title}
                expanded={openLessons.has(lesson.id)}
                onToggle={() => onToggleLesson(lesson.id)}
                icon={
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <FileText className="h-3.5 w-3.5" aria-hidden />
                  </span>
                }
                meta={
                  <Text size="caption" className="text-foreground-muted">
                    {lesson.sections.length} sections · {chapter.title}
                  </Text>
                }
                actions={
                  <div className="flex items-center gap-2">
                    <Progress value={lessonProgress} label={`${lesson.title} progress`} />
                    <StatusBadge status={lesson.publishStatus} />
                    <Link
                      to={`/admin/courses/${courseId}/lessons/${lesson.id}/builder`}
                      className="lv-focus-ring rounded-md px-2 py-1 text-caption font-semibold text-primary hover:bg-primary/10"
                    >
                      Edit
                    </Link>
                  </div>
                }
              >
                <div className="ml-4 space-y-1.5 border-l border-border pl-4">
                  {lesson.sections.length > 0 ? (
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={(event) => onReorderSections(lesson, event)}
                    >
                      <SortableContext
                        items={lesson.sections.map((section) => section.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        <div className="space-y-1.5">
                          {lesson.sections.map((section) => (
                            <SectionRow key={section.id} section={section} />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  ) : (
                    <Text size="caption" className="py-2 text-foreground-muted">No sections yet.</Text>
                  )}
                </div>
              </SortableNode>
            );
          })}
        </div>
      </SortableContext>
    </DndContext>
  );
}

function SectionRow({ section }: { section: SectionNode }) {
  const label = section.title || SECTION_REGISTRY[section.type].label;
  return (
    <SortableNode
      id={section.id}
      level="section"
      title={label}
      icon={
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-background text-foreground-muted">
          <Layers3 className="h-3 w-3" aria-hidden />
        </span>
      }
      meta={
        <Text size="caption" className="text-foreground-muted">
          {section.blockCount} {section.blockCount === 1 ? 'block' : 'blocks'}
        </Text>
      }
      actions={<StatusBadge status={section.status} />}
    />
  );
}
