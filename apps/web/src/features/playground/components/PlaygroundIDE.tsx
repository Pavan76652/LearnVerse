import { Tabs, TabsContent, TabsList, TabsTrigger } from '@learnverse/ui';
import type { PlaygroundIDEProps } from '@learnverse/playground';
import { PlaygroundAiPanel } from './PlaygroundAiPanel';
import { PlaygroundComparePanel } from './PlaygroundComparePanel';
import { PlaygroundConsole } from './PlaygroundConsole';
import { PlaygroundEditor } from './PlaygroundEditor';
import { PlaygroundFileTabs } from './PlaygroundFileTabs';
import { PlaygroundOutput } from './PlaygroundOutput';
import { PlaygroundPreview } from './PlaygroundPreview';
import { PlaygroundSqlTable } from './PlaygroundSqlTable';
import { PlaygroundToolbar } from './PlaygroundToolbar';
import { ResizablePanels } from './ResizablePanels';
import { usePlaygroundIDE } from '../hooks/usePlaygroundIDE';

export function PlaygroundIDE(props: PlaygroundIDEProps) {
  const { readOnly, compact, className, features } = props;
  const enabled = {
    aiExplanation: features?.aiExplanation ?? true,
    compareOutput: features?.compareOutput ?? true,
    console: features?.console ?? true,
    fullscreen: features?.fullscreen ?? true,
    persistence: features?.persistence ?? true,
    themeSwitch: features?.themeSwitch ?? true,
  };
  const {
    state,
    activeFile,
    previewHtml,
    sqlResult,
    errorLine,
    isFullscreen,
    bottomTab,
    containerRef,
    updateState,
    setFileContent,
    addFile,
    closeFile,
    changeMode,
    changeLanguage,
    reset,
    run,
    download,
    share,
    copy,
    saveNow,
    explainCode,
    setOutputBaseline,
    toggleFullscreen,
    setBottomTab,
    handlePreviewConsole,
    comparisonOutput,
    isSaving,
    savedAt,
    aiReply,
    aiError,
    isAiLoading,
  } = usePlaygroundIDE(props);

  if (!activeFile) return null;

  const showPreview = state.mode === 'web' || previewHtml;
  const showSql = state.mode === 'sql' && sqlResult;

  return (
    <div
      ref={containerRef}
      className={`flex flex-col overflow-hidden rounded-lv border border-border bg-surface ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : compact ? 'min-h-[420px]' : 'h-[min(80vh,720px)]'
      } ${className ?? ''}`}
    >
      <PlaygroundToolbar
        title={state.title}
        mode={state.mode}
        language={activeFile.language}
        isRunning={state.isRunning}
        isSaving={isSaving}
        savedAt={savedAt}
        isFullscreen={isFullscreen}
        readOnly={readOnly}
        compact={compact}
        onTitleChange={readOnly ? undefined : (title) => updateState({ title })}
        onModeChange={readOnly || compact ? undefined : changeMode}
        onLanguageChange={readOnly ? undefined : changeLanguage}
        onRun={() => void run()}
        onReset={reset}
        onSave={() => void saveNow().catch(() => undefined)}
        onExplain={() => void explainCode()}
        onCompare={setOutputBaseline}
        onDownload={download}
        onShare={() => void share()}
        onCopy={() => void copy()}
        onToggleFullscreen={() => void toggleFullscreen()}
        showAi={enabled.aiExplanation}
        showCompare={enabled.compareOutput}
        showPersistence={enabled.persistence}
        showFullscreen={enabled.fullscreen}
        showTheme={enabled.themeSwitch}
      />

      <ResizablePanels
        direction={compact ? 'vertical' : 'horizontal'}
        defaultSizes={compact ? [55, 45] : [58, 42]}
        className="flex-1"
        left={
          <div className="flex h-full min-h-0 flex-col">
            <PlaygroundFileTabs
              files={state.files}
              activeFileId={state.activeFileId}
              readOnly={readOnly}
              onSelect={(id) => updateState({ activeFileId: id })}
              onAdd={addFile}
              onClose={closeFile}
            />
            <div className="min-h-0 flex-1">
              <PlaygroundEditor
                file={activeFile}
                readOnly={readOnly}
                compact={compact}
                errorLine={errorLine}
                onChange={(content) => setFileContent(activeFile.id, content)}
              />
            </div>
          </div>
        }
        right={
          <div className="flex h-full min-h-0 flex-col">
            <Tabs
              value={bottomTab}
              onValueChange={(v) => setBottomTab(v as typeof bottomTab)}
              className="flex h-full flex-col"
            >
              <TabsList className="mx-2 mt-2 shrink-0">
                {showPreview ? <TabsTrigger value="preview">Preview</TabsTrigger> : null}
                <TabsTrigger value="output">Output</TabsTrigger>
                {enabled.console ? <TabsTrigger value="console">Console</TabsTrigger> : null}
                {showSql ? <TabsTrigger value="results">Results</TabsTrigger> : null}
                {enabled.compareOutput ? <TabsTrigger value="compare">Compare</TabsTrigger> : null}
                {enabled.aiExplanation ? <TabsTrigger value="ai">AI Explain</TabsTrigger> : null}
              </TabsList>

              <div className="min-h-0 flex-1">
                {showPreview ? (
                  <TabsContent value="preview" className="mt-0 h-full">
                    <PlaygroundPreview
                      html={previewHtml || ''}
                      onConsoleMessage={handlePreviewConsole}
                    />
                  </TabsContent>
                ) : null}
                <TabsContent value="output" className="mt-0 h-full">
                  <PlaygroundOutput stdout={state.output} stderr={state.stderr} />
                </TabsContent>
                {enabled.console ? (
                  <TabsContent value="console" className="mt-0 h-full">
                    <PlaygroundConsole entries={state.console} />
                  </TabsContent>
                ) : null}
                {showSql && sqlResult ? (
                  <TabsContent value="results" className="mt-0 h-full">
                    <PlaygroundSqlTable result={sqlResult} />
                  </TabsContent>
                ) : null}
                {enabled.compareOutput ? (
                  <TabsContent value="compare" className="mt-0 h-full">
                    <PlaygroundComparePanel expected={comparisonOutput} actual={state.output} />
                  </TabsContent>
                ) : null}
                {enabled.aiExplanation ? (
                  <TabsContent value="ai" className="mt-0 h-full">
                    <PlaygroundAiPanel
                      reply={aiReply}
                      isLoading={isAiLoading}
                      error={aiError}
                    />
                  </TabsContent>
                ) : null}
              </div>
            </Tabs>
          </div>
        }
      />
    </div>
  );
}
