import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { PlaybackControls, usePlayback } from '../../core/PlaybackControls.js';
import { VisualizationShell } from '../../core/VisualizationShell.js';
import { cn } from '../../lib/cn.js';
import { useVisualizationTheme, useVizColors } from '../../core/useVisualizationTheme.js';
import type { PythonCodeTraceData, PythonTracePanel } from '../../types/python-code-trace.js';
import type { PythonCodeTraceVisualizerProps } from '../props.js';

const PANELS: PythonTracePanel[] = [
  'variables',
  'memory',
  'objects',
  'loops',
  'functions',
  'stack',
  'heap',
  'recursion',
  'lists',
  'dictionaries',
  'execution-flow',
  'errors',
  'exceptions',
  'function-calls',
];

const PANEL_LABELS: Record<PythonTracePanel, string> = {
  variables: 'Variables',
  memory: 'Memory',
  objects: 'Objects',
  loops: 'Loops',
  functions: 'Functions',
  stack: 'Stack',
  heap: 'Heap',
  recursion: 'Recursion',
  lists: 'Lists',
  dictionaries: 'Dictionaries',
  'execution-flow': 'Execution Flow',
  errors: 'Errors',
  exceptions: 'Exceptions',
  'function-calls': 'Function Calls',
};

function EmptyState({ message }: { message: string }) {
  return <p className="text-sm text-foreground-muted">{message}</p>;
}

function PanelContent({
  panel,
  step,
  colors,
}: {
  panel: PythonTracePanel;
  step: PythonCodeTraceData['steps'][number];
  colors: ReturnType<typeof useVizColors>;
}) {
  switch (panel) {
    case 'variables':
      return step.variables.length ? (
        <table className="w-full text-sm" aria-label="Variables">
          <thead>
            <tr className="border-b text-left text-xs uppercase text-foreground-muted" style={{ borderColor: colors.border }}>
              <th className="py-1.5">Name</th>
              <th>Type</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            {step.variables.map((v) => (
              <motion.tr
                key={v.name}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className="border-b"
                style={{ borderColor: colors.border }}
              >
                <td className="py-1.5 font-medium">{v.name}</td>
                <td className="text-foreground-muted">{v.type}</td>
                <td className="font-mono text-xs">{v.value}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      ) : (
        <EmptyState message="No local variables at this step." />
      );

    case 'memory':
      return (
        <div className="grid gap-3 md:grid-cols-2">
          <section>
            <h5 className="mb-2 text-xs font-semibold uppercase text-foreground-muted">Stack Frames</h5>
            {step.stack.length ? (
              <div className="space-y-2">
                {step.stack.map((frame) => (
                  <div key={`${frame.name}-${frame.line}`} className="rounded border p-2 text-xs" style={{ borderColor: colors.border, background: colors.nodeBg }}>
                    <p className="font-semibold">{frame.name}() — line {frame.line}</p>
                    <p className="text-foreground-muted">{frame.variables.length} variable(s)</p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState message="Stack is empty." />
            )}
          </section>
          <section>
            <h5 className="mb-2 text-xs font-semibold uppercase text-foreground-muted">Heap Objects</h5>
            {step.heap.length ? (
              <div className="space-y-2">
                {step.heap.map((obj) => (
                  <div key={obj.id} className="rounded border p-2 text-xs font-mono" style={{ borderColor: colors.border }}>
                    <span className="text-foreground-muted">{obj.id}</span> {obj.type}: {obj.value}
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState message="No heap objects yet." />
            )}
          </section>
        </div>
      );

    case 'objects':
      return step.objects.length ? (
        <div className="space-y-2">
          {step.objects.map((obj) => (
            <motion.div
              key={obj.id}
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="rounded border p-2 text-sm"
              style={{ borderColor: colors.border, background: colors.surface }}
            >
              <p className="font-mono text-xs text-foreground-muted">{obj.id}</p>
              <p>
                <span className="font-semibold">{obj.type}</span> = {obj.value}
              </p>
              {obj.refs.length ? (
                <p className="mt-1 text-xs text-foreground-muted">Referenced by: {obj.refs.join(', ')}</p>
              ) : null}
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState message="No tracked objects." />
      );

    case 'loops':
      return step.loopInfo ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded border p-3 text-sm"
          style={{ borderColor: colors.border, background: colors.nodeBg }}
        >
          <p className="font-semibold">Loop iteration #{step.loopInfo.iteration}</p>
          <p className="text-foreground-muted">{step.loopInfo.label}</p>
        </motion.div>
      ) : (
        <EmptyState message="Not inside a loop iteration at this step." />
      );

    case 'functions':
      return step.callStack.length ? (
        <ol className="space-y-1 text-sm">
          {step.callStack.map((name, i) => (
            <motion.li
              key={`${name}-${i}`}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="rounded border px-2 py-1 font-mono"
              style={{ borderColor: colors.border }}
            >
              {name}()
            </motion.li>
          ))}
        </ol>
      ) : (
        <EmptyState message="No active functions." />
      );

    case 'stack':
      return step.stack.length ? (
        <div className="flex flex-col-reverse gap-2">
          {step.stack.map((frame, i) => (
            <motion.div
              key={`${frame.name}-${frame.line}-${i}`}
              layout
              className="rounded border p-2 text-sm"
              style={{ borderColor: colors.border, background: i === step.stack.length - 1 ? colors.nodeBg : colors.surface }}
            >
              <p className="font-semibold">{frame.name}()</p>
              <p className="text-xs text-foreground-muted">Line {frame.line}</p>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState message="Call stack is empty." />
      );

    case 'heap':
      return step.heap.length ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {step.heap.map((obj) => (
            <div key={obj.id} className="rounded border p-2 text-xs" style={{ borderColor: colors.border }}>
              <p className="font-mono text-foreground-muted">{obj.id}</p>
              <p className="font-semibold">{obj.type}</p>
              <p className="font-mono">{obj.value}</p>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState message="Heap is empty." />
      );

    case 'recursion':
      return (
        <div className="space-y-2 text-sm">
          <p>
            Recursion detected: <strong>{step.isRecursion ? 'Yes' : 'No'}</strong>
          </p>
          <p>Max depth on stack: {step.recursionDepth}</p>
          {step.isRecursion ? (
            <p className="rounded border border-amber-500/40 bg-amber-500/10 p-2 text-amber-700 dark:text-amber-300">
              The same function appears multiple times on the call stack.
            </p>
          ) : null}
        </div>
      );

    case 'lists':
      return step.lists.length ? (
        <div className="space-y-3">
          {step.lists.map((list) => (
            <div key={list.name}>
              <p className="mb-1 text-xs font-semibold uppercase text-foreground-muted">
                {list.name} (len={list.length})
              </p>
              <div className="flex flex-wrap gap-1">
                {list.items.map((item, i) => (
                  <motion.span
                    key={`${list.name}-${i}`}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="rounded border px-2 py-1 font-mono text-xs"
                    style={{ borderColor: colors.border, background: colors.nodeBg }}
                  >
                    [{i}] {item}
                  </motion.span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState message="No list variables in scope." />
      );

    case 'dictionaries':
      return step.dictionaries.length ? (
        <div className="space-y-3">
          {step.dictionaries.map((dict) => (
            <div key={dict.name}>
              <p className="mb-1 text-xs font-semibold uppercase text-foreground-muted">
                {dict.name} (len={dict.length})
              </p>
              <table className="w-full text-xs">
                <tbody>
                  {dict.entries.map((entry, i) => (
                    <tr key={`${dict.name}-${i}`} className="border-b" style={{ borderColor: colors.border }}>
                      <td className="py-1 pr-2 font-mono">{entry.key}</td>
                      <td className="py-1 font-mono text-foreground-muted">→</td>
                      <td className="py-1 font-mono">{entry.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState message="No dictionary variables in scope." />
      );

    case 'execution-flow':
      return (
        <div className="space-y-2">
          <p className="rounded border p-2 font-mono text-xs" style={{ borderColor: colors.border }}>
            {step.executionFlow}
          </p>
          <p className="text-sm text-foreground-muted">{step.description}</p>
          <p className="text-xs uppercase text-foreground-muted">Event: {step.event}</p>
        </div>
      );

    case 'errors':
      return step.event === 'error' && step.exception ? (
        <div className="rounded border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
          <p className="font-semibold">{step.exception.type}</p>
          <p>{step.exception.message}</p>
          <p className="text-xs">Line {step.exception.line}</p>
        </div>
      ) : (
        <EmptyState message="No runtime error at this step." />
      );

    case 'exceptions':
      return step.exception ? (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded border border-red-500/40 bg-red-500/10 p-3 text-sm"
        >
          <p className="font-semibold text-red-700 dark:text-red-300">{step.exception.type}</p>
          <p>{step.exception.message}</p>
          <p className="text-xs text-foreground-muted">Line {step.exception.line}</p>
        </motion.div>
      ) : (
        <EmptyState message="No exception at this step." />
      );

    case 'function-calls':
      return step.functionCalls.length ? (
        <ol className="list-decimal space-y-1 pl-5 text-sm font-mono">
          {step.functionCalls.map((call, i) => (
            <motion.li key={`${call}-${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {call}()
            </motion.li>
          ))}
        </ol>
      ) : (
        <EmptyState message="No pending function calls." />
      );

    default:
      return null;
  }
}

export function PythonCodeTraceVisualizer({
  data,
  title,
  description,
  theme: forcedTheme,
  height,
  className,
}: PythonCodeTraceVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const totalSteps = Math.max(data.steps.length, 1);
  const playback = usePlayback(totalSteps, 900);
  const step = data.steps[playback.step];
  const [activePanel, setActivePanel] = useState<PythonTracePanel>('variables');

  const sourceLines = useMemo(() => data.source.split('\n'), [data.source]);

  if (!data.steps.length) {
    return (
      <VisualizationShell
        title={title ?? 'Python Code Visualizer'}
        description={description ?? 'Step-by-step execution trace'}
        theme={theme}
        height={height}
        className={className}
      >
        <div className="p-4">
          <pre className="overflow-auto rounded-lg border p-3 font-mono text-xs" style={{ borderColor: colors.border }}>
            {data.source}
          </pre>
          {data.error ? (
            <p className="mt-3 rounded border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
              {data.error}
            </p>
          ) : (
            <p className="mt-3 text-sm text-foreground-muted">No trace steps generated. Run trace to visualize execution.</p>
          )}
        </div>
      </VisualizationShell>
    );
  }

  return (
    <VisualizationShell
      title={title ?? 'Python Code Visualizer'}
      description={description ?? `Language: ${data.language}`}
      theme={theme}
      height={height}
      className={className}
      controls={
        <PlaybackControls
          step={playback.step}
          totalSteps={totalSteps}
          onPrev={playback.onPrev}
          onNext={playback.onNext}
          onReset={playback.onReset}
          isPlaying={playback.isPlaying}
          onTogglePlay={playback.onTogglePlay}
          extra={
            data.truncated ? (
              <span className="text-xs text-amber-600 dark:text-amber-400">Trace truncated</span>
            ) : null
          }
        />
      }
    >
      <div className="grid gap-4 p-4 lg:grid-cols-2">
        <section aria-label="Source code">
          <p className="mb-2 text-xs font-semibold uppercase text-foreground-muted">Code</p>
          <pre
            className="max-h-[420px] overflow-auto rounded-lg border p-3 font-mono text-xs"
            style={{ borderColor: colors.border, background: colors.surface }}
          >
            {sourceLines.map((line, i) => {
              const lineNo = i + 1;
              const active = step?.line === lineNo;
              return (
                <motion.div
                  key={lineNo}
                  animate={{
                    backgroundColor: active ? colors.nodeBg : 'transparent',
                    color: active ? colors.highlight : colors.text,
                  }}
                  transition={{ duration: 0.2 }}
                  className={cn(active && 'rounded-sm')}
                >
                  <span className="mr-3 inline-block w-6 select-none text-foreground-muted">{lineNo}</span>
                  {line || ' '}
                </motion.div>
              );
            })}
          </pre>
          {step?.stdout ? (
            <div className="mt-3">
              <p className="mb-1 text-xs font-semibold uppercase text-foreground-muted">Output</p>
              <pre className="rounded border p-2 font-mono text-xs" style={{ borderColor: colors.border }}>
                {step.stdout}
              </pre>
            </div>
          ) : null}
        </section>

        <section aria-label="Execution panels">
          <p className="mb-2 text-xs font-semibold uppercase text-foreground-muted">
            Step {playback.step + 1}: {step?.description}
          </p>
          <div className="mb-3 flex flex-wrap gap-1" role="tablist" aria-label="Visualization panels">
            {PANELS.map((panel) => (
              <button
                key={panel}
                type="button"
                role="tab"
                aria-selected={activePanel === panel}
                onClick={() => setActivePanel(panel)}
                className={cn(
                  'rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors',
                  activePanel === panel
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-foreground-muted hover:bg-background-subtle',
                )}
              >
                {PANEL_LABELS[panel]}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={`${playback.step}-${activePanel}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="min-h-[240px] rounded-lg border p-3"
              style={{ borderColor: colors.border, background: colors.surface }}
              role="tabpanel"
            >
              {step ? <PanelContent panel={activePanel} step={step} colors={colors} /> : null}
            </motion.div>
          </AnimatePresence>
        </section>
      </div>
    </VisualizationShell>
  );
}
