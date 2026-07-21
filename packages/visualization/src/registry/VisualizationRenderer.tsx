import { Suspense, type ComponentType, type ReactNode } from 'react';
import { getLazyVisualizer } from './lazy-visualizers.js';
import type { VisualizationKind, VisualizationDataMap, BaseVisualizationProps } from '../types/index.js';

export interface VisualizationRendererProps<K extends VisualizationKind = VisualizationKind>
  extends BaseVisualizationProps {
  kind: K;
  data: VisualizationDataMap[K];
  fallback?: ReactNode;
}

export function VisualizationRenderer<K extends VisualizationKind>({
  kind,
  data,
  fallback,
  ...shellProps
}: VisualizationRendererProps<K>) {
  const Component = getLazyVisualizer(kind) as ComponentType<
    BaseVisualizationProps & { data: VisualizationDataMap[K] }
  >;

  return (
    <Suspense
      fallback={
        fallback ?? (
          <div className="flex h-48 items-center justify-center text-sm text-foreground-muted" role="status">
            Loading visualization...
          </div>
        )
      }
    >
      <Component data={data} {...shellProps} />
    </Suspense>
  );
}
