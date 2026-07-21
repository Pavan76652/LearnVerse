import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildWebPreviewHtml,
  copyToClipboard,
  createFile,
  createInitialState,
  downloadProject,
  executeJavaScriptClient,
  getActiveFile,
  getDefaultFiles,
  languageFromFilename,
  type PlaygroundConsoleEntry,
  type PlaygroundFile,
  type PlaygroundIDEProps,
  type PlaygroundLanguage,
  type PlaygroundMode,
  type SqlTableResult,
} from '@learnverse/playground';
import { getApiErrorMessage } from '../../../lib/api-client';
import { showXpGain } from '../../xp-engine';
import {
  createPlaygroundSession,
  createPlaygroundShare,
  executePlayground,
  requestPlaygroundAiExplanation,
  savePlaygroundSession,
} from '../api/playground-api';

function uid(): string {
  return crypto.randomUUID();
}

function consoleEntry(type: PlaygroundConsoleEntry['type'], message: string): PlaygroundConsoleEntry {
  return { id: uid(), type, message, timestamp: new Date().toISOString() };
}

function parseErrorLine(stderr: string): number | null {
  const patterns = [
    /line (\d+)/i,
    /File ".*?", line (\d+)/,
    /:(\d+):\d+/,
    /at line (\d+)/i,
  ];
  for (const pattern of patterns) {
    const match = stderr.match(pattern);
    if (match?.[1]) return Number.parseInt(match[1], 10);
  }
  return null;
}

function autosaveKey(sessionId?: string): string {
  return `playground-autosave-${sessionId ?? 'draft'}`;
}

export function usePlaygroundIDE(props: PlaygroundIDEProps) {
  const {
    initialMode = 'web',
    initialFiles,
    title: initialTitle = 'Untitled Playground',
    lessonId,
    contentBlockId,
    sessionId: initialSessionId,
    readOnly,
    expectedOutput,
    onSessionChange,
  } = props;

  const initial = useMemo(() => {
    if (initialFiles?.length) {
      const files = initialFiles.map((f) => ({ ...f, id: f.id || uid() }));
      return {
        ...createInitialState(initialMode, initialTitle),
        files,
        activeFileId: files.find((f) => f.isEntry)?.id ?? files[0]!.id,
        title: initialTitle,
        mode: initialMode,
      };
    }
    return createInitialState(initialMode, initialTitle);
  }, []);

  const [state, setState] = useState(initial);
  const [sessionId, setSessionId] = useState(initialSessionId);
  const [previewHtml, setPreviewHtml] = useState('');
  const [sqlResult, setSqlResult] = useState<SqlTableResult | null>(null);
  const [errorLine, setErrorLine] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [bottomTab, setBottomTab] = useState<
    'ai' | 'compare' | 'console' | 'output' | 'preview' | 'results'
  >('output');
  const [comparisonOutput, setComparisonOutput] = useState(expectedOutput ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [aiReply, setAiReply] = useState('');
  const [aiError, setAiError] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [tutorSessionId, setTutorSessionId] = useState<string>();
  const containerRef = useRef<HTMLDivElement>(null);
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeFile = getActiveFile(state.files, state.activeFileId);

  useEffect(() => {
    const saved = localStorage.getItem(autosaveKey(sessionId));
    if (saved && !initialFiles?.length) {
      try {
        const parsed = JSON.parse(saved) as typeof state;
        setState((prev) => ({ ...prev, ...parsed }));
      } catch {
        // ignore corrupt autosave
      }
    }
  }, [initialFiles?.length, sessionId]);

  const persistAutosave = useCallback(
    (next: typeof state) => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);

      // Debounce both localStorage and network writes so typing never blocks the main thread.
      autosaveTimer.current = setTimeout(() => {
        try {
          localStorage.setItem(
            autosaveKey(sessionId),
            JSON.stringify({
              title: next.title,
              mode: next.mode,
              files: next.files,
              activeFileId: next.activeFileId,
            }),
          );
        } catch {
          // Quota / private mode — ignore local autosave failures.
        }

        void (async () => {
          try {
            if (sessionId) {
              await savePlaygroundSession(sessionId, {
                title: next.title,
                mode: next.mode,
                files: next.files,
                lessonId,
                contentBlockId,
              });
            } else if (!readOnly) {
              const session = await createPlaygroundSession({
                title: next.title,
                mode: next.mode,
                files: next.files,
                lessonId,
                contentBlockId,
              });
              setSessionId(session.id);
              onSessionChange?.(session.id);
            }
          } catch {
            // autosave is best-effort
          }
        })();
      }, 500);
    },
    [contentBlockId, lessonId, onSessionChange, readOnly, sessionId],
  );

  const updateState = useCallback(
    (patch: Partial<typeof state> | ((prev: typeof state) => Partial<typeof state>)) => {
      setState((prev) => {
        const next = { ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) };
        if (!readOnly) persistAutosave(next);
        return next;
      });
    },
    [persistAutosave, readOnly],
  );

  useEffect(
    () => () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    },
    [],
  );

  const setFileContent = useCallback(
    (fileId: string, content: string) => {
      updateState((prev) => ({
        files: prev.files.map((f) => (f.id === fileId ? { ...f, content } : f)),
      }));
    },
    [updateState],
  );

  const addFile = useCallback(() => {
    const name = state.mode === 'web' ? 'new.html' : state.mode === 'sql' ? 'query.sql' : 'new.js';
    const file = createFile(name, languageFromFilename(name), '// New file\n', false);
    updateState((prev) => ({
      files: [...prev.files, file],
      activeFileId: file.id,
    }));
  }, [state.mode, updateState]);

  const closeFile = useCallback(
    (fileId: string) => {
      updateState((prev) => {
        if (prev.files.length <= 1) return prev;
        const files = prev.files.filter((f) => f.id !== fileId);
        const activeFileId = prev.activeFileId === fileId ? files[0]!.id : prev.activeFileId;
        return { files, activeFileId };
      });
    },
    [updateState],
  );

  const changeMode = useCallback(
    (mode: PlaygroundMode) => {
      const files = getDefaultFiles(mode);
      updateState({
        mode,
        files,
        activeFileId: files.find((f) => f.isEntry)?.id ?? files[0]!.id,
        console: [],
        output: '',
        stderr: '',
      });
      setSqlResult(null);
      setPreviewHtml('');
      setBottomTab(mode === 'web' ? 'preview' : mode === 'sql' ? 'results' : 'output');
    },
    [updateState],
  );

  const changeLanguage = useCallback(
    (language: PlaygroundLanguage) => {
      if (
        state.mode !== 'script' ||
        (language !== 'javascript' && language !== 'typescript' && language !== 'python')
      ) {
        return;
      }
      const files = getDefaultFiles('script', language);
      updateState({
        files,
        activeFileId: files.find((file) => file.isEntry)?.id ?? files[0]!.id,
        console: [],
        output: '',
        stderr: '',
      });
      setErrorLine(null);
      setSqlResult(null);
      setPreviewHtml('');
      setAiReply('');
      setBottomTab('output');
    },
    [state.mode, updateState],
  );

  const reset = useCallback(() => {
    const files = initialFiles?.length
      ? initial.files.map((file) => ({ ...file }))
      : getDefaultFiles(state.mode, activeFile?.language);
    updateState({
      files,
      activeFileId: files.find((f) => f.isEntry)?.id ?? files[0]!.id,
      console: [],
      output: '',
      stderr: '',
      isRunning: false,
    });
    setSqlResult(null);
    setPreviewHtml('');
    setErrorLine(null);
  }, [activeFile?.language, initial.files, initialFiles?.length, state.mode, updateState]);

  const appendConsole = useCallback(
    (type: PlaygroundConsoleEntry['type'], message: string) => {
      updateState((prev) => ({
        console: [...prev.console, consoleEntry(type, message)],
      }));
    },
    [updateState],
  );

  const run = useCallback(async () => {
    updateState({ isRunning: true, console: [], output: '', stderr: '' });
    setErrorLine(null);
    setSqlResult(null);

    try {
      if (state.mode === 'web') {
        const html = buildWebPreviewHtml(state.files);
        setPreviewHtml(html);
        setBottomTab('preview');
        updateState({
          isRunning: false,
          lastRunAt: new Date().toISOString(),
          output: 'Preview updated. Check console for logs.',
        });
        return;
      }

      const entry = state.files.find((f) => f.isEntry) ?? state.files[0]!;
      const isClientJs =
        state.mode === 'script' && (entry.language === 'javascript' || entry.language === 'typescript');

      if (isClientJs && entry.language === 'javascript') {
        const result = executeJavaScriptClient(entry.content);
        const entries: PlaygroundConsoleEntry[] = [];
        if (result.stdout) {
          result.stdout.split('\n').forEach((line) => {
            if (line) entries.push(consoleEntry('log', line));
          });
        }
        updateState({
          isRunning: false,
          output: result.stdout,
          stderr: result.stderr,
          console: entries,
          lastRunAt: new Date().toISOString(),
        });
        if (result.stderr) setErrorLine(parseErrorLine(result.stderr));
        setBottomTab('output');
        return;
      }

      const result = await executePlayground({
        mode: state.mode,
        files: state.files,
        activeFileId: state.activeFileId,
        lessonId,
        contentBlockId,
        sessionId,
      });

      const entries: PlaygroundConsoleEntry[] = [];
      if (result.stdout) {
        result.stdout.split('\n').forEach((line) => {
          if (line) entries.push(consoleEntry('result', line));
        });
      }

      updateState({
        isRunning: false,
        output: result.stdout,
        stderr: result.stderr,
        console: entries,
        lastRunAt: new Date().toISOString(),
      });

      if (result.stderr) setErrorLine(parseErrorLine(result.stderr));
      if (result.tableResult) {
        setSqlResult(result.tableResult);
        setBottomTab('results');
      } else if (result.previewHtml) {
        setPreviewHtml(result.previewHtml);
        setBottomTab('preview');
      } else {
        setBottomTab('output');
      }
      if (result.xpAward) showXpGain(result.xpAward);
    } catch (error) {
      const message = getApiErrorMessage(error);
      updateState({
        isRunning: false,
        stderr: message,
        console: [consoleEntry('error', message)],
      });
      setBottomTab('output');
    }
  }, [contentBlockId, lessonId, sessionId, state.activeFileId, state.files, state.mode, updateState]);

  const download = useCallback(() => {
    downloadProject(state.files, state.title);
  }, [state.files, state.title]);

  const share = useCallback(async () => {
    try {
      const result = await createPlaygroundShare({
        title: state.title,
        mode: state.mode,
        files: state.files,
      });
      const url = `${window.location.origin}${result.url}`;
      await copyToClipboard(url);
      appendConsole('info', `Share link copied: ${url}`);
    } catch (error) {
      appendConsole('error', getApiErrorMessage(error));
    }
  }, [appendConsole, state.files, state.mode, state.title]);

  const copy = useCallback(async () => {
    const content = activeFile?.content ?? '';
    await copyToClipboard(content);
    appendConsole('info', `Copied ${activeFile?.name ?? 'file'} to clipboard`);
  }, [activeFile, appendConsole]);

  const saveNow = useCallback(async () => {
    if (readOnly) return;
    setIsSaving(true);
    try {
      if (sessionId) {
        await savePlaygroundSession(sessionId, {
          title: state.title,
          mode: state.mode,
          files: state.files,
          lessonId,
          contentBlockId,
        });
      } else {
        const session = await createPlaygroundSession({
          title: state.title,
          mode: state.mode,
          files: state.files,
          lessonId,
          contentBlockId,
        });
        setSessionId(session.id);
        onSessionChange?.(session.id);
      }
      setSavedAt(new Date().toISOString());
      appendConsole('info', 'Practice saved');
    } catch (error) {
      appendConsole('error', getApiErrorMessage(error));
      throw error;
    } finally {
      setIsSaving(false);
    }
  }, [
    appendConsole,
    contentBlockId,
    lessonId,
    onSessionChange,
    readOnly,
    sessionId,
    state.files,
    state.mode,
    state.title,
  ]);

  const explainCode = useCallback(async () => {
    if (!activeFile?.content.trim()) return;
    setIsAiLoading(true);
    setAiError('');
    setBottomTab('ai');
    try {
      const result = await requestPlaygroundAiExplanation({
        sourceCode: activeFile.content,
        language: activeFile.language,
        stderr: state.stderr || undefined,
        tutorSessionId,
      });
      setAiReply(result.reply);
      setTutorSessionId(result.sessionId);
    } catch (error) {
      setAiError(getApiErrorMessage(error));
    } finally {
      setIsAiLoading(false);
    }
  }, [activeFile, state.stderr, tutorSessionId]);

  const setOutputBaseline = useCallback(() => {
    setComparisonOutput((current) => current || state.output);
    setBottomTab('compare');
  }, [state.output]);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const handlePreviewConsole = useCallback(
    (level: 'log' | 'error' | 'warn', message: string) => {
      appendConsole(level === 'warn' ? 'warn' : level === 'error' ? 'error' : 'log', message);
      setBottomTab('console');
    },
    [appendConsole],
  );

  return {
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
  };
}

export function filesFromStarterCode(
  language: 'python' | 'javascript' | 'typescript' | 'sql',
  starterCode: string,
): PlaygroundFile[] {
  const extMap = { python: 'py', javascript: 'js', typescript: 'ts', sql: 'sql' } as const;
  return [createFile(`main.${extMap[language]}`, language, starterCode, true)];
}
