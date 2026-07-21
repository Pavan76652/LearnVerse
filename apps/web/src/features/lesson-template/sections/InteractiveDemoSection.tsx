import { useState } from 'react';
import { Badge, Button, Text } from '@learnverse/ui';
import { ArrowDown, CheckCircle2, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { MasterLessonDemoConfig } from '../types/master-lesson-document';

/** Click-through interactive demo — Step → Step → Final Result. */
export function InteractiveDemoSection({ config }: { config: MasterLessonDemoConfig }) {
  const reduceMotion = useReducedMotion();
  const steps = config.steps;
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const isLast = index === steps.length - 1;
  const progressPct = Math.round(((index + 1) / Math.max(steps.length, 1)) * 100);

  if (!step || steps.length === 0) {
    return (
      <Text size="sm" className="text-foreground-muted">
        No demo steps configured.
      </Text>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Text size="caption" className="font-semibold uppercase tracking-wider text-foreground-muted">
          {config.title ?? 'Interactive demo'}
        </Text>
        <Badge variant="secondary" className="tabular-nums">
          Step {index + 1} of {steps.length}
        </Badge>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-border/60">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500"
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.35 }}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* Vertical step rail */}
        <ol className="space-y-0">
          {steps.map((s, i) => {
            const active = i === index;
            const done = i < index;
            return (
              <li key={s.id} className="relative flex gap-3 pb-4 last:pb-0">
                {i < steps.length - 1 ? (
                  <span
                    aria-hidden
                    className={`absolute left-[15px] top-8 h-[calc(100%-1.25rem)] w-px ${
                      done ? 'bg-emerald-500/50' : 'bg-border'
                    }`}
                  />
                ) : null}
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-caption font-semibold transition-colors ${
                    active
                      ? 'border-sky-500 bg-sky-500 text-white'
                      : done
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700'
                        : 'border-border bg-surface text-foreground-muted'
                  }`}
                  aria-current={active ? 'step' : undefined}
                >
                  {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                </button>
                <div className={`min-w-0 pt-1 ${active ? '' : 'opacity-55'}`}>
                  <Text size="sm" className="font-medium text-foreground">
                    {s.title}
                  </Text>
                </div>
              </li>
            );
          })}
        </ol>

        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="space-y-4"
          >
            {/* Animated demo stage */}
            <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-sky-500/10 via-surface to-emerald-500/10 p-5 shadow-sm">
              <motion.div
                aria-hidden
                className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-sky-400/20 blur-2xl"
                animate={reduceMotion ? undefined : { scale: [1, 1.15, 1], opacity: [0.35, 0.55, 0.35] }}
                transition={{ duration: 4, repeat: Infinity }}
              />
              <Text size="caption" className="relative font-semibold uppercase tracking-wider text-sky-700/80 dark:text-sky-300/80">
                {step.stageLabel ?? `Stage ${index + 1}`}
              </Text>
              {step.stageCode ? (
                <motion.pre
                  initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative mt-3 overflow-x-auto rounded-xl border border-white/10 bg-slate-950 p-3 font-mono text-[12px] leading-relaxed text-sky-100"
                >
                  {step.stageCode}
                </motion.pre>
              ) : (
                <motion.div
                  initial={reduceMotion ? false : { scale: 0.96, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="relative mt-4 flex min-h-[88px] items-center justify-center rounded-xl border border-dashed border-sky-500/30 bg-background/50 px-4 py-6"
                >
                  <Text className="text-center text-lg font-semibold tracking-tight text-foreground">
                    {step.title.replace(/^Step\s*\d+\s*[—–-]?\s*/i, '') || step.title}
                  </Text>
                </motion.div>
              )}
            </div>

            <div className="rounded-2xl border border-border/60 bg-surface/80 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <Text className="text-lg font-semibold tracking-tight">{step.title}</Text>
              <Text size="sm" className="mt-2 leading-relaxed text-foreground-secondary">
                {step.body}
              </Text>
              {step.resultHint ? (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-sky-500/20 bg-sky-500/[0.06] px-3 py-2.5">
                  <ArrowDown className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" aria-hidden />
                  <Text size="sm" className="text-foreground-secondary">
                    {step.resultHint}
                  </Text>
                </div>
              ) : null}
              {isLast ? (
                <div className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] px-3 py-2.5">
                  <Text size="sm" className="font-medium text-emerald-800 dark:text-emerald-300">
                    Final result — you completed the demonstration.
                  </Text>
                </div>
              ) : null}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="ghost" size="sm" className="gap-1" onClick={() => setIndex(0)}>
          <RotateCcw className="h-3.5 w-3.5" />
          Restart
        </Button>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={index === 0}
            onClick={() => setIndex((v) => Math.max(0, v - 1))}
            className="gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={isLast}
            onClick={() => setIndex((v) => Math.min(steps.length - 1, v + 1))}
            className="gap-1"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
