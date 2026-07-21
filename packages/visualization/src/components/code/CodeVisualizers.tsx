import { motion } from 'framer-motion';
import { VisualizationShell } from '../../core/VisualizationShell.js';
import { PlaybackControls, usePlayback } from '../../core/PlaybackControls.js';
import { useVisualizationTheme, useVizColors } from '../../core/useVisualizationTheme.js';
import type {
  CodeExecutionVisualizerProps,
  PythonMemoryVisualizerProps,
  VariableStateVisualizerProps,
} from '../props.js';

export function CodeExecutionVisualizer({ data, title, description, theme: forcedTheme, height, className }: CodeExecutionVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const playback = usePlayback(data.steps.length, 1000);
  const step = data.steps[playback.step];

  return (
    <VisualizationShell
      title={title ?? 'Code Execution'}
      description={description ?? `Language: ${data.language}`}
      theme={theme}
      height={height}
      className={className}
      controls={
        <PlaybackControls
          step={playback.step}
          totalSteps={data.steps.length}
          onPrev={playback.onPrev}
          onNext={playback.onNext}
          onReset={playback.onReset}
          isPlaying={playback.isPlaying}
          onTogglePlay={playback.onTogglePlay}
        />
      }
    >
      <div className="grid gap-4 p-4 md:grid-cols-2">
        <pre className="overflow-auto rounded-lg border p-3 font-mono text-xs" style={{ borderColor: colors.border, background: colors.surface }}>
          {data.source.split('\n').map((line, i) => (
            <div
              key={i}
              style={{
                background: step && step.line === i + 1 ? colors.nodeBg : 'transparent',
                color: step && step.line === i + 1 ? colors.highlight : colors.text,
              }}
            >
              <span className="mr-3 inline-block w-6 text-foreground-muted">{i + 1}</span>
              {line}
            </div>
          ))}
        </pre>
        <div className="space-y-3">
          {step?.variables ? (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-foreground-muted">Variables</p>
              <dl className="space-y-1 text-sm">
                {Object.entries(step.variables).map(([k, v]) => (
                  <div key={k} className="flex justify-between rounded border px-2 py-1" style={{ borderColor: colors.border }}>
                    <dt>{k}</dt>
                    <dd className="font-mono">{String(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
          {step?.stdout ? (
            <div>
              <p className="mb-1 text-xs font-semibold uppercase text-foreground-muted">Output</p>
              <pre className="rounded border p-2 font-mono text-xs" style={{ borderColor: colors.border }}>{step.stdout}</pre>
            </div>
          ) : null}
        </div>
      </div>
    </VisualizationShell>
  );
}

export function VariableStateVisualizer({ data, title, description, theme: forcedTheme, height, className }: VariableStateVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const playback = usePlayback(data.frames.length, 900);
  const frameIndex = data.stepIndex ?? playback.step;
  const frame = data.frames[frameIndex];

  return (
    <VisualizationShell
      title={title ?? 'Variable State'}
      description={description}
      theme={theme}
      height={height}
      className={className}
      controls={
        data.stepIndex === undefined ? (
          <PlaybackControls
            step={playback.step}
            totalSteps={data.frames.length}
            onPrev={playback.onPrev}
            onNext={playback.onNext}
            onReset={playback.onReset}
          />
        ) : null
      }
    >
      <div className="p-4">
        <p className="mb-3 text-sm font-semibold text-foreground">Frame: {frame?.name}</p>
        <table className="w-full text-sm" aria-label="Variable state table">
          <thead>
            <tr className="border-b text-left text-xs uppercase text-foreground-muted" style={{ borderColor: colors.border }}>
              <th className="py-2">Name</th>
              <th>Type</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            {frame?.variables.map((v) => (
              <motion.tr
                key={v.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="border-b"
                style={{ borderColor: colors.border }}
              >
                <td className="py-2 font-medium">{v.name}</td>
                <td className="text-foreground-muted">{v.type}</td>
                <td className="font-mono">{v.value}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </VisualizationShell>
  );
}

export function PythonMemoryVisualizer({ data, title, description, theme: forcedTheme, height, className }: PythonMemoryVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);

  return (
    <VisualizationShell title={title ?? 'Python Memory'} description={description} theme={theme} height={height} className={className}>
      <div className="grid gap-4 p-4 md:grid-cols-2">
        <section aria-label="Call stack">
          <h4 className="mb-2 text-xs font-semibold uppercase text-foreground-muted">Stack</h4>
          <div className="space-y-2">
            {data.stack.map((item) => (
              <div key={item.name} className="rounded border p-2 text-sm" style={{ borderColor: colors.border, background: colors.nodeBg }}>
                <span className="font-medium">{item.name}</span>
                <span className="mx-2 text-foreground-muted">:</span>
                <span className="font-mono">{item.value}</span>
                <span className="ml-2 text-xs text-foreground-muted">({item.type})</span>
              </div>
            ))}
          </div>
        </section>
        <section aria-label="Heap objects">
          <h4 className="mb-2 text-xs font-semibold uppercase text-foreground-muted">Heap</h4>
          <div className="space-y-2">
            {data.heap.map((obj) => (
              <div key={obj.id} className="rounded border p-2 text-sm" style={{ borderColor: colors.border }}>
                <p className="font-mono text-xs text-foreground-muted">{obj.id} ({obj.type})</p>
                <p className="font-medium">{obj.value}</p>
                {obj.refs.length > 0 ? <p className="text-xs text-foreground-muted">refs: {obj.refs.join(', ')}</p> : null}
              </div>
            ))}
          </div>
        </section>
      </div>
    </VisualizationShell>
  );
}
