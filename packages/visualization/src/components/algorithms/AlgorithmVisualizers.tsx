import { motion } from 'framer-motion';
import { VisualizationShell } from '../../core/VisualizationShell.js';
import { PlaybackControls, usePlayback } from '../../core/PlaybackControls.js';
import { useVisualizationTheme, useVizColors } from '../../core/useVisualizationTheme.js';
import type { SearchingVisualizerProps, SortingVisualizerProps } from '../props.js';

function ArrayBars({ values, comparing, sorted, colors }: {
  values: number[];
  comparing?: [number, number];
  sorted?: number[];
  colors: ReturnType<typeof useVizColors>;
}) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex h-48 items-end justify-center gap-1 p-4" role="img" aria-label="Sorting bars">
      {values.map((value, index) => {
        const isComparing = comparing && (comparing[0] === index || comparing[1] === index);
        const isSorted = sorted?.includes(index);
        return (
          <motion.div
            key={`${index}-${value}`}
            className="w-6 rounded-t"
            style={{
              background: isSorted ? colors.success : isComparing ? colors.highlight : colors.node,
            }}
            animate={{ height: `${(value / max) * 100}%` }}
            transition={{ type: 'spring', stiffness: 180, damping: 16 }}
            title={`${index}: ${value}`}
          />
        );
      })}
    </div>
  );
}

export function SortingVisualizer({ data, title, description, theme: forcedTheme, height, className }: SortingVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const playback = usePlayback(data.frames.length, 800);
  const frame = data.frames[playback.step] ?? { values: data.values };

  return (
    <VisualizationShell
      title={title ?? `${data.algorithm} Sort`}
      description={description}
      theme={theme}
      height={height}
      className={className}
      controls={
        <PlaybackControls
          step={playback.step}
          totalSteps={data.frames.length}
          onPrev={playback.onPrev}
          onNext={playback.onNext}
          onReset={playback.onReset}
          isPlaying={playback.isPlaying}
          onTogglePlay={playback.onTogglePlay}
        />
      }
    >
      <ArrayBars values={frame.values} comparing={frame.comparing} sorted={frame.sorted} colors={colors} />
    </VisualizationShell>
  );
}

export function SearchingVisualizer({ data, title, description, theme: forcedTheme, height, className }: SearchingVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const playback = usePlayback(data.frames.length, 700);
  const frame = data.frames[playback.step];

  return (
    <VisualizationShell
      title={title ?? `${data.algorithm} Search`}
      description={description ?? `Target: ${data.target}`}
      theme={theme}
      height={height}
      className={className}
      controls={
        <PlaybackControls
          step={playback.step}
          totalSteps={data.frames.length}
          onPrev={playback.onPrev}
          onNext={playback.onNext}
          onReset={playback.onReset}
          isPlaying={playback.isPlaying}
          onTogglePlay={playback.onTogglePlay}
        />
      }
    >
      <div className="flex flex-wrap justify-center gap-2 p-6" role="list" aria-label="Search visualization">
        {data.values.map((value, index) => {
          const active = frame && frame.index === index;
          const inRange = frame?.range ? index >= frame.range[0] && index <= frame.range[1] : true;
          return (
            <motion.div
              key={index}
              role="listitem"
              className="flex h-12 w-12 items-center justify-center rounded-lg border text-sm font-semibold"
              style={{
                borderColor: active ? colors.highlight : colors.border,
                background: frame?.found && active ? colors.success : inRange ? colors.nodeBg : colors.surface,
                opacity: inRange ? 1 : 0.35,
              }}
              animate={{ scale: active ? 1.08 : 1 }}
            >
              {value}
            </motion.div>
          );
        })}
      </div>
    </VisualizationShell>
  );
}
