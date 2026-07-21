import type { CourseLandingModule } from '@learnverse/types';
import { Text } from '@learnverse/ui';
import { CheckCircle2, Circle, Play } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';

export function CourseJourneyRoadmap({
  modules,
  progressPct,
  moduleHref,
}: {
  modules: CourseLandingModule[];
  progressPct?: number | null;
  /** Optional deep-link builder, e.g. (id) => `/learn/python#module-${id}` */
  moduleHref?: (moduleId: string) => string;
}) {
  const reduceMotion = useReducedMotion();

  if (modules.length === 0) {
    return (
      <Text size="sm" className="text-foreground-muted">
        Modules will appear here once published in the CMS.
      </Text>
    );
  }

  const filledCount =
    progressPct == null || progressPct <= 0
      ? 0
      : Math.min(modules.length, Math.max(1, Math.ceil((progressPct / 100) * modules.length)));

  return (
    <ol className="relative mx-auto max-w-2xl space-y-0">
      {modules.map((mod, index) => {
        const done = index < filledCount;
        const current = progressPct != null && index === filledCount && progressPct < 100;
        const active = done || current;
        const statusLabel = done ? 'Completed' : current ? 'In progress' : 'Upcoming';
        const href = moduleHref?.(mod.id);

        const body = (
          <div
            className={`min-w-0 flex-1 rounded-2xl border px-4 py-3.5 transition-colors ${
              active
                ? 'border-sky-500/30 bg-sky-500/[0.05]'
                : 'border-border/60 bg-surface/60'
            } ${href ? 'hover:border-sky-500/40 hover:bg-sky-500/[0.07]' : ''}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Text className="font-semibold tracking-tight text-foreground">{mod.title}</Text>
              <Text size="caption" className="tabular-nums text-foreground-muted">
                {mod.lessonCount} lessons
                {mod.estimatedMinutes > 0
                  ? ` · ${Math.round(mod.estimatedMinutes / 60) || 1}h`
                  : ''}
              </Text>
            </div>
            {mod.description ? (
              <Text size="sm" className="mt-1 text-foreground-secondary">
                {mod.description}
              </Text>
            ) : null}
            <div className="mt-2 flex items-center gap-2">
              {done ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
              ) : current ? (
                <Play className="h-3.5 w-3.5 text-sky-600" aria-hidden />
              ) : (
                <Circle className="h-3.5 w-3.5 text-foreground-muted" aria-hidden />
              )}
              <Text size="caption" className="text-foreground-muted">
                {statusLabel}
                {href ? ' · Open in modules' : ''}
              </Text>
            </div>
            {current ? (
              <div
                className="mt-3 h-1.5 overflow-hidden rounded-full bg-border/70"
                role="progressbar"
                aria-valuenow={Math.round(progressPct ?? 0)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${mod.title} progress`}
              >
                <motion.div
                  className="h-full rounded-full bg-sky-500"
                  initial={reduceMotion ? false : { width: 0 }}
                  animate={{
                    width: `${Math.max(
                      8,
                      Math.round(((progressPct ?? 0) / 100) * modules.length * 100) % 100 || 35,
                    )}%`,
                  }}
                  transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            ) : null}
          </div>
        );

        return (
          <li key={mod.id} className="relative flex gap-4 pb-8 last:pb-0">
            {index < modules.length - 1 ? (
              <span
                aria-hidden
                className={`absolute left-[15px] top-9 h-[calc(100%-1.5rem)] w-px ${
                  done ? 'bg-emerald-500/45' : 'bg-border'
                }`}
              />
            ) : null}
            <div
              className={`relative z-10 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold tabular-nums ${
                done
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-700'
                  : current
                    ? 'border-sky-500 bg-sky-500 text-white shadow-sm shadow-sky-500/30'
                    : 'border-border bg-surface text-foreground-muted'
              }`}
              aria-hidden
            >
              {done ? <CheckCircle2 className="h-4 w-4" /> : String(index + 1).padStart(2, '0')}
            </div>
            {href ? (
              <Link to={href} className="min-w-0 flex-1" aria-label={`${mod.title}, ${statusLabel}`}>
                {body}
              </Link>
            ) : (
              <div className="min-w-0 flex-1" aria-label={`${mod.title}, ${statusLabel}`}>
                {body}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
