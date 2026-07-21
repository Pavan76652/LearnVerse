import { lazy, Suspense, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@learnverse/ui';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { PlaygroundConsole } from '../../playground/components/PlaygroundConsole';
import { PlaygroundOutput } from '../../playground/components/PlaygroundOutput';
import { ResizablePanels } from '../../playground/components/ResizablePanels';
import { PythonAiPanel } from './PythonAiPanel';
import { PythonExecutionHistory } from './PythonExecutionHistory';
import { PythonMonacoEditor } from './PythonMonacoEditor';
import { PythonPlaygroundToolbar } from './PythonPlaygroundToolbar';
import { PythonStdinPanel } from './PythonStdinPanel';
import { usePythonPlayground } from '../hooks/usePythonPlayground';

const PythonCodeTraceVisualizer = lazy(() =>
  import('@learnverse/visualization').then((module) => ({
    default: module.PythonCodeTraceVisualizer,
  })),
);

interface PythonPlaygroundIDEProps {
  initialSource?: string;
  className?: string;
}

function TraceFallback() {
  return <div className="lv-skeleton-shimmer h-full min-h-[200px] rounded-lv" aria-label="Loading visualizer" />;
}

export function PythonPlaygroundIDE({ initialSource, className }: PythonPlaygroundIDEProps) {
  const pg = usePythonPlayground(initialSource);
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const showTrace = pg.bottomTab === 'debug' || pg.bottomTab === 'memory';

  const traceVisualizerData = useMemo(
    () =>
      pg.traceData ?? {
        language: 'python' as const,
        source: pg.source,
        steps: [],
        error: pg.stderr || null,
      },
    [pg.traceData, pg.source, pg.stderr],
  );

  const editor = (
    <PythonMonacoEditor
      value={pg.source}
      errorLine={pg.errorLine}
      syntaxIssues={pg.syntaxIssues}
      onChange={pg.updateSource}
    />
  );

  const panels = (
    <Tabs
      value={pg.bottomTab}
      onValueChange={(value) => pg.setBottomTab(value as typeof pg.bottomTab)}
      className={isDesktop ? 'flex h-full flex-col' : 'flex min-h-[320px] flex-col border-t border-border'}
    >
      <TabsList className="mx-2 mt-2 shrink-0 flex-wrap">
        <TabsTrigger value="output">Output</TabsTrigger>
        <TabsTrigger value="console">Console</TabsTrigger>
        <TabsTrigger value="debug">Step Execution</TabsTrigger>
        <TabsTrigger value="memory">Variable Inspector</TabsTrigger>
        <TabsTrigger value="ai">AI</TabsTrigger>
        <TabsTrigger value="history">History</TabsTrigger>
      </TabsList>
      <div className="min-h-0 flex-1">
        <TabsContent value="output" className="mt-0 h-full">
          <PlaygroundOutput stdout={pg.stdout} stderr={pg.stderr} durationMs={pg.durationMs} />
        </TabsContent>
        <TabsContent value="console" className="mt-0 h-full">
          <PlaygroundConsole entries={pg.consoleEntries} />
        </TabsContent>
        <TabsContent value="debug" className="mt-0 h-full overflow-auto">
          {showTrace ? (
            <Suspense fallback={<TraceFallback />}>
              <PythonCodeTraceVisualizer data={traceVisualizerData} height="100%" />
            </Suspense>
          ) : null}
        </TabsContent>
        <TabsContent value="memory" className="mt-0 h-full overflow-auto">
          {showTrace ? (
            <Suspense fallback={<TraceFallback />}>
              <PythonCodeTraceVisualizer
                data={traceVisualizerData}
                title="Memory Visualizer"
                description={
                  isDesktop ? 'Stack, heap, variables, lists, and dictionaries per step' : undefined
                }
                height="100%"
              />
            </Suspense>
          ) : null}
        </TabsContent>
        <TabsContent value="ai" className="mt-0 h-full">
          <PythonAiPanel action={pg.aiAction} reply={pg.aiReply} isLoading={pg.isAiLoading} />
        </TabsContent>
        <TabsContent value="history" className="mt-0 h-full">
          <PythonExecutionHistory attempts={pg.history} />
        </TabsContent>
      </div>
    </Tabs>
  );

  return (
    <div
      ref={pg.containerRef}
      className={`flex flex-col overflow-hidden rounded-lv border border-border bg-surface ${
        pg.isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'h-[min(85vh,800px)]'
      } ${className ?? ''}`}
    >
      <PythonPlaygroundToolbar
        isRunning={pg.isRunning}
        isTracing={pg.isTracing}
        isAiLoading={pg.isAiLoading}
        isFullscreen={pg.isFullscreen}
        isCopied={pg.isCopied}
        onRun={() => void pg.run()}
        onStepExecution={() => void pg.debug()}
        onExplain={() => void pg.askAi('explain')}
        onOptimize={() => void pg.askAi('optimize')}
        onAiDebug={() => void pg.askAi('debug')}
        onCopy={() => void pg.copy()}
        onReset={pg.reset}
        onToggleFullscreen={() => void pg.toggleFullscreen()}
      />

      {isDesktop ? (
        <div className="flex min-h-0 flex-1">
          <ResizablePanels
            direction="horizontal"
            defaultSizes={[52, 48]}
            className="flex-1"
            left={
              <div className="flex h-full min-h-0 flex-col">
                <div className="min-h-0 flex-1">{editor}</div>
                <PythonStdinPanel value={pg.stdin} onChange={pg.setStdin} />
              </div>
            }
            right={panels}
          />
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-[280px] flex-1">{editor}</div>
          <PythonStdinPanel value={pg.stdin} onChange={pg.setStdin} />
          {panels}
        </div>
      )}
    </div>
  );
}
