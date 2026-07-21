import { useEffect, useMemo, useState } from 'react';
import { Badge, ProgressBar, Text } from '@learnverse/ui';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock3,
  Gauge,
  Lock,
  Play,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import type {
  CurriculumStructureLesson,
  CurriculumStructureModule,
  ModuleProgressItem,
} from '../api/curriculum-api';

export type LessonNavStatus = 'locked' | 'available' | 'current' | 'completed';

export interface ModuleNavCardModel {
  module: CurriculumStructureModule;
  number: number;
  progressPct: number;
  completedLessons: number;
  isCompleted: boolean;
  isLocked: boolean;
}

function formatMinutes(minutes: number): string {
  if (minutes <= 0) return '—';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round((minutes / 60) * 10) / 10;
  return `${hours}h`;
}

function buildNavModels(
  modules: CurriculumStructureModule[],
  progress: ModuleProgressItem[] | undefined,
): ModuleNavCardModel[] {
  const byId = new Map((progress ?? []).map((p) => [p.moduleId, p]));
  const ordered = [...modules].sort((a, b) => a.sortOrder - b.sortOrder);

  return ordered.map((module, index) => {
    const row = byId.get(module.id);
    const progressPct = row?.progressPct ?? 0;
    const completedLessons = row?.completedLessons ?? 0;
    const isCompleted = module.lessonCount > 0 && completedLessons >= module.lessonCount;
    const prev = index > 0 ? ordered[index - 1] : null;
    const prevRow = prev ? byId.get(prev.id) : null;
    const prevComplete =
      !prev ||
      (prev.lessonCount > 0 && (prevRow?.completedLessons ?? 0) >= prev.lessonCount);
    const isLocked = Boolean(
      progress && progress.length > 0 && index > 0 && !prevComplete && !isCompleted,
    );

    return {
      module,
      number: index + 1,
      progressPct,
      completedLessons,
      isCompleted,
      isLocked,
    };
  });
}

function LessonStatusIcon({ status }: { status: LessonNavStatus }) {
  if (status === 'completed') {
    return <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden />;
  }
  if (status === 'locked') {
    return <Lock className="h-3.5 w-3.5 text-foreground-muted" aria-hidden />;
  }
  if (status === 'current') {
    return <Play className="h-3.5 w-3.5 text-sky-600" aria-hidden />;
  }
  return <Circle className="h-3.5 w-3.5 text-foreground-muted" aria-hidden />;
}

function LessonRow({
  lesson,
  index,
  status,
}: {
  lesson: CurriculumStructureLesson;
  index: number;
  status: LessonNavStatus;
}) {
  const locked = status === 'locked';
  const content = (
    <div
      className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors ${
        locked
          ? 'border-border/40 bg-background/30 text-foreground-muted'
          : status === 'current'
            ? 'border-sky-500/35 bg-sky-500/[0.07] text-foreground'
            : status === 'completed'
              ? 'border-emerald-500/25 bg-emerald-500/[0.04] text-foreground'
              : 'border-border/60 bg-background/60 text-foreground hover:border-sky-500/30 hover:bg-sky-500/[0.04]'
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <LessonStatusIcon status={status} />
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-surface text-[11px] font-semibold tabular-nums text-foreground-muted">
          {String(index + 1).padStart(2, '0')}
        </span>
        <Text size="sm" className="truncate font-medium">
          {lesson.title}
        </Text>
      </div>
      <div className="flex shrink-0 items-center gap-2 text-foreground-muted">
        <Clock3 className="h-3.5 w-3.5" aria-hidden />
        <span className="tabular-nums text-caption">{formatMinutes(lesson.estimatedMinutes)}</span>
      </div>
    </div>
  );

  if (locked || lesson.id.startsWith('planned-')) {
    return (
      <li>
        <div aria-disabled="true" title="Complete previous lessons to unlock">
          {content}
        </div>
      </li>
    );
  }

  return (
    <li>
      <Link
        to={`/learn/lessons/${lesson.id}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:ring-offset-2"
        aria-current={status === 'current' ? 'page' : undefined}
      >
        {content}
      </Link>
    </li>
  );
}

function ModuleCard({
  model,
  expanded,
  onToggle,
  lessonStatusById,
  animateEntrance,
}: {
  model: ModuleNavCardModel;
  expanded: boolean;
  onToggle: () => void;
  lessonStatusById: Record<string, LessonNavStatus>;
  animateEntrance: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const { module, number, progressPct, completedLessons, isCompleted, isLocked } = model;
  const panelId = `module-panel-${module.id}`;
  const buttonId = `module-trigger-${module.id}`;
  const estimated =
    module.estimatedMinutes > 0
      ? module.estimatedMinutes
      : module.lessons.reduce((s, l) => s + l.estimatedMinutes, 0);

  return (
    <motion.article
      id={`module-${module.id}`}
      layout={!reduceMotion}
      initial={animateEntrance && !reduceMotion ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      className={`scroll-mt-28 overflow-hidden rounded-2xl border shadow-sm backdrop-blur-xl transition-colors ${
        isLocked
          ? 'border-border/50 bg-surface/50'
          : isCompleted
            ? 'border-emerald-500/25 bg-emerald-500/[0.04]'
            : expanded
              ? 'border-sky-500/30 bg-surface/90'
              : 'border-border/60 bg-surface/80'
      }`}
    >
      <button
        type="button"
        id={buttonId}
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={panelId}
        className="w-full p-5 text-left transition-colors hover:bg-background/20 sm:p-6"
      >
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl border text-center ${
              isCompleted
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700'
                : isLocked
                  ? 'border-border bg-background/50 text-foreground-muted'
                  : 'border-sky-500/30 bg-sky-500/10 text-sky-700'
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-5 w-5" aria-hidden />
            ) : isLocked ? (
              <Lock className="h-4 w-4" aria-hidden />
            ) : (
              <>
                <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70">
                  Mod
                </span>
                <span className="text-sm font-bold tabular-nums leading-none">
                  {String(number).padStart(2, '0')}
                </span>
              </>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Text className="text-lg font-semibold tracking-tight text-foreground">
                    {module.title}
                  </Text>
                  {isCompleted ? (
                    <Badge variant="secondary" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" aria-hidden /> Completed
                    </Badge>
                  ) : null}
                  {isLocked ? (
                    <Badge variant="outline" className="gap-1">
                      <Lock className="h-3 w-3" aria-hidden /> Locked
                    </Badge>
                  ) : null}
                </div>
                {module.description ? (
                  <Text size="sm" className="max-w-2xl leading-relaxed text-foreground-secondary">
                    {module.description}
                  </Text>
                ) : null}
              </div>
              <span
                className={`mt-1 text-foreground-muted transition-transform duration-200 ${
                  expanded ? 'rotate-180' : ''
                } ${reduceMotion ? 'transition-none' : ''}`}
              >
                <ChevronDown className="h-5 w-5" aria-hidden />
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-sky-600" aria-hidden />
                {module.lessonCount} lessons
              </Badge>
              <Badge variant="outline" className="gap-1.5">
                <Clock3 className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
                {formatMinutes(estimated)}
              </Badge>
              {module.difficulty ? (
                <Badge variant="outline" className="gap-1.5 capitalize">
                  <Gauge className="h-3.5 w-3.5 text-amber-600" aria-hidden />
                  {module.difficulty.replace(/_/g, ' ')}
                </Badge>
              ) : null}
            </div>

            <div className="max-w-md space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Text size="caption" className="text-foreground-muted">
                  Progress
                </Text>
                <Text size="caption" className="tabular-nums text-foreground-muted">
                  {completedLessons}/{module.lessonCount} · {Math.round(progressPct)}%
                </Text>
              </div>
              <ProgressBar value={progressPct} aria-label={`${module.title} progress`} />
            </div>
          </div>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            key="lessons"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border/50"
          >
            <div className="space-y-2 px-5 py-4 sm:px-6">
              <Text
                size="caption"
                className="font-semibold uppercase tracking-wider text-foreground-muted"
              >
                Lessons
              </Text>
              {module.lessons.length === 0 ? (
                <Text size="sm" className="text-foreground-muted">
                  Lessons will appear here from the CMS.
                </Text>
              ) : (
                <ul className="space-y-2">
                  {module.lessons.map((lesson, i) => (
                    <LessonRow
                      key={lesson.id}
                      lesson={lesson}
                      index={i}
                      status={
                        isLocked
                          ? 'locked'
                          : lessonStatusById[lesson.id] ?? 'available'
                      }
                    />
                  ))}
                </ul>
              )}
              {isLocked ? (
                <Text size="sm" className="pt-1 text-foreground-muted">
                  Complete the previous module to unlock these lessons.
                </Text>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}

function buildLessonStatusMap(
  modules: CurriculumStructureModule[],
  progressByLesson: Record<string, { status: string; completionPct?: number }> | undefined,
): Record<string, LessonNavStatus> {
  const flat = [...modules]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .flatMap((m) => m.lessons.filter((l) => !l.id.startsWith('planned-')));

  const statusById: Record<string, LessonNavStatus> = {};
  let firstIncomplete = flat.length;

  for (let i = 0; i < flat.length; i += 1) {
    const lesson = flat[i]!;
    const row = progressByLesson?.[lesson.id];
    const done = row?.status === 'completed' || (row?.completionPct ?? 0) >= 100;
    if (done) {
      statusById[lesson.id] = 'completed';
      continue;
    }
    if (firstIncomplete === flat.length) firstIncomplete = i;
    statusById[lesson.id] = i <= firstIncomplete ? (i === firstIncomplete ? 'current' : 'available') : 'locked';
  }

  return statusById;
}

/** CMS-driven Python module navigation — cards with expand-to-lessons. */
export function PythonModuleNavigation({
  modules,
  progress,
  progressByLesson,
  resumeLessonId,
}: {
  modules: CurriculumStructureModule[];
  progress?: ModuleProgressItem[];
  progressByLesson?: Record<string, { status: string; completionPct?: number }>;
  resumeLessonId?: string | null;
}) {
  const models = useMemo(() => buildNavModels(modules, progress), [modules, progress]);
  const lessonStatusById = useMemo(
    () => buildLessonStatusMap(modules, progressByLesson),
    [modules, progressByLesson],
  );

  const defaultExpandedId = useMemo(() => {
    const firstIncomplete = models.find((m) => !m.isCompleted && !m.isLocked);
    if (resumeLessonId) {
      const withResume = models.find((m) =>
        m.module.lessons.some((l) => l.id === resumeLessonId),
      );
      if (withResume && !withResume.isLocked) return withResume.module.id;
    }
    return firstIncomplete?.module.id ?? models[0]?.module.id ?? null;
  }, [models, resumeLessonId]);

  const [expandedId, setExpandedId] = useState<string | null>(defaultExpandedId);

  useEffect(() => {
    setExpandedId(defaultExpandedId);
  }, [defaultExpandedId]);

  useEffect(() => {
    if (!defaultExpandedId) return;
    const hash = window.location.hash.replace('#', '');
    if (hash.startsWith('module-')) {
      const id = hash.slice('module-'.length);
      if (models.some((m) => m.module.id === id)) {
        setExpandedId(id);
        requestAnimationFrame(() => {
          document.getElementById(`module-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    }
  }, [defaultExpandedId, models]);

  if (models.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border/70 px-4 py-10 text-center">
        <Circle className="mx-auto h-6 w-6 text-foreground-muted" aria-hidden />
        <Text size="sm" className="mt-2 text-foreground-muted">
          No modules published yet.
        </Text>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {models.map((model, i) => (
        <ModuleCard
          key={model.module.id}
          model={model}
          expanded={expandedId === model.module.id}
          onToggle={() =>
            setExpandedId((current) => (current === model.module.id ? null : model.module.id))
          }
          lessonStatusById={lessonStatusById}
          animateEntrance={i < 8}
        />
      ))}
    </div>
  );
}
