import { motion } from 'framer-motion';
import { VisualizationShell } from '../../core/VisualizationShell.js';
import { PlaybackControls, usePlayback } from '../../core/PlaybackControls.js';
import { useVisualizationTheme, useVizColors } from '../../core/useVisualizationTheme.js';
import type { HttpLifecycleVisualizerProps, TimelineVisualizerProps } from '../props.js';

export function TimelineVisualizer({ data, title, description, theme: forcedTheme, height, className }: TimelineVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const playback = usePlayback(data.events.length, 1200);

  return (
    <VisualizationShell
      title={title ?? 'Timeline'}
      description={description}
      theme={theme}
      height={height}
      className={className}
      controls={
        <PlaybackControls
          step={playback.step}
          totalSteps={data.events.length}
          onPrev={playback.onPrev}
          onNext={playback.onNext}
          onReset={playback.onReset}
          isPlaying={playback.isPlaying}
          onTogglePlay={playback.onTogglePlay}
        />
      }
    >
      <ol className="flex flex-col gap-4 p-4 md:flex-row md:items-start md:gap-0" aria-label="Timeline events">
        {data.events.map((event, index) => (
          <motion.li
            key={event.id}
            className="relative flex-1 rounded-lg border p-3"
            style={{
              borderColor: index <= playback.step ? colors.highlight : colors.border,
              background: index <= playback.step ? colors.nodeBg : colors.surface,
            }}
            initial={{ opacity: 0.4, y: 8 }}
            animate={{ opacity: index <= playback.step ? 1 : 0.45, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <time className="text-xs font-medium text-foreground-muted">{event.date}</time>
            <p className="mt-1 text-sm font-semibold text-foreground">{event.label}</p>
            {event.description ? <p className="mt-1 text-xs text-foreground-muted">{event.description}</p> : null}
          </motion.li>
        ))}
      </ol>
    </VisualizationShell>
  );
}

export function HttpLifecycleVisualizer({ data, title, description, theme: forcedTheme, height, className }: HttpLifecycleVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const active = data.activeStep ?? 0;
  const playback = usePlayback(data.steps.length, 1500);

  const current = data.activeStep !== undefined ? active : playback.step;

  return (
    <VisualizationShell
      title={title ?? 'HTTP Lifecycle'}
      description={description}
      theme={theme}
      height={height}
      className={className}
      controls={
        data.activeStep === undefined ? (
          <PlaybackControls
            step={playback.step}
            totalSteps={data.steps.length}
            onPrev={playback.onPrev}
            onNext={playback.onNext}
            onReset={playback.onReset}
            isPlaying={playback.isPlaying}
            onTogglePlay={playback.onTogglePlay}
          />
        ) : null
      }
    >
      <div className="space-y-3 p-4" role="list" aria-label="HTTP request lifecycle steps">
        {data.steps.map((step, index) => (
          <motion.div
            key={step.id}
            role="listitem"
            className="rounded-lg border p-3"
            style={{
              borderColor: index <= current ? colors.node : colors.border,
              background: index <= current ? colors.nodeBg : colors.surface,
            }}
            animate={{ scale: index === current ? 1.02 : 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <p className="text-sm font-semibold text-foreground">{step.label}</p>
            <p className="text-xs text-foreground-muted">{step.description}</p>
          </motion.div>
        ))}
      </div>
    </VisualizationShell>
  );
}
