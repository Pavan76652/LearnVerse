import { DEFAULT_SCRIPT_FILES } from '@learnverse/playground';
import type { PlaygroundConsoleEntry } from '@learnverse/playground';
import type { PythonCodeTraceData } from '@learnverse/visualization';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { getApiErrorMessage } from '../../../lib/api-client';
import { detectPythonSyntaxIssues } from '../lib/python-completions';
import {
  listPlaygroundAttempts,
  type PlaygroundAttemptRecord,
} from '../../playground/api/playground-api';
import {
  ensurePythonPlaygroundSession,
  persistPythonPlaygroundSession,
  requestPythonAiAssist,
  runPythonPlayground,
  tracePythonPlayground,
} from '../api/python-playground-api';

const DEFAULT_SOURCE = DEFAULT_SCRIPT_FILES.python[0]!.content;
const SESSION_TITLE = 'Python Playground';
const LOCAL_AUTOSAVE_MS = 400;
const REMOTE_AUTOSAVE_MS = 1500;

function uid(): string {
  return crypto.randomUUID();
}

function consoleEntry(type: PlaygroundConsoleEntry['type'], message: string): PlaygroundConsoleEntry {
  return { id: uid(), type, message, timestamp: new Date().toISOString() };
}

function parseErrorLine(stderr: string): number | null {
  const patterns = [/line (\d+)/i, /File ".*?", line (\d+)/, /:(\d+):\d+/, /at line (\d+)/i];
  for (const pattern of patterns) {
    const match = stderr.match(pattern);
    if (match?.[1]) return Number.parseInt(match[1], 10);
  }
  return null;
}

export type PythonBottomTab = 'output' | 'console' | 'debug' | 'memory' | 'ai' | 'history';
export type PythonAiAction = 'explain' | 'optimize' | 'debug';

export interface LocalHistoryEntry {
  id: string;
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  createdAt: string;
}

export function usePythonPlayground(initialSource?: string) {
  const [source, setSource] = useState(initialSource ?? DEFAULT_SOURCE);
  const [stdin, setStdin] = useState('');
  const [stdout, setStdout] = useState('');
  const [stderr, setStderr] = useState('');
  const [durationMs, setDurationMs] = useState<number | undefined>();
  const [exitCode, setExitCode] = useState<number | null>(null);
  const [consoleEntries, setConsoleEntries] = useState<PlaygroundConsoleEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isTracing, setIsTracing] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [errorLine, setErrorLine] = useState<number | null>(null);
  const [bottomTab, setBottomTab] = useState<PythonBottomTab>('output');
  const [traceData, setTraceData] = useState<PythonCodeTraceData | null>(null);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [attempts, setAttempts] = useState<PlaygroundAttemptRecord[]>([]);
  const [localHistory, setLocalHistory] = useState<LocalHistoryEntry[]>([]);
  const [aiReply, setAiReply] = useState('');
  const [aiAction, setAiAction] = useState<PythonAiAction | null>(null);
  const [tutorSessionId, setTutorSessionId] = useState<string | undefined>();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const localAutosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remoteAutosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bootstrapSourceRef = useRef(source);
  const deferredSource = useDeferredValue(source);

  const syntaxIssues = useMemo(
    () => detectPythonSyntaxIssues(deferredSource),
    [deferredSource],
  );

  useEffect(() => {
    const saved = localStorage.getItem('python-playground-source');
    if (saved && !initialSource) setSource(saved);
  }, [initialSource]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const id = await ensurePythonPlaygroundSession(SESSION_TITLE, bootstrapSourceRef.current);
        if (cancelled) return;
        setSessionId(id);
        const serverAttempts = await listPlaygroundAttempts(id);
        if (!cancelled) setAttempts(serverAttempts);
      } catch {
        // session/history optional when offline
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persistSource = useCallback(
    (nextSource: string) => {
      if (localAutosaveTimer.current) clearTimeout(localAutosaveTimer.current);
      if (remoteAutosaveTimer.current) clearTimeout(remoteAutosaveTimer.current);

      localAutosaveTimer.current = setTimeout(() => {
        localStorage.setItem('python-playground-source', nextSource);
      }, LOCAL_AUTOSAVE_MS);

      if (!sessionId) return;
      remoteAutosaveTimer.current = setTimeout(() => {
        void persistPythonPlaygroundSession(sessionId, SESSION_TITLE, nextSource).catch(() => undefined);
      }, REMOTE_AUTOSAVE_MS);
    },
    [sessionId],
  );

  const updateSource = useCallback(
    (next: string) => {
      setSource(next);
      persistSource(next);
    },
    [persistSource],
  );

  useEffect(
    () => () => {
      if (localAutosaveTimer.current) clearTimeout(localAutosaveTimer.current);
      if (remoteAutosaveTimer.current) clearTimeout(remoteAutosaveTimer.current);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    },
    [],
  );

  const appendConsole = useCallback((type: PlaygroundConsoleEntry['type'], message: string) => {
    setConsoleEntries((prev) => [...prev, consoleEntry(type, message)]);
  }, []);

  const refreshHistory = useCallback(async () => {
    if (!sessionId) return;
    try {
      const serverAttempts = await listPlaygroundAttempts(sessionId);
      setAttempts(serverAttempts);
    } catch {
      // ignore
    }
  }, [sessionId]);

  const run = useCallback(async () => {
    setIsRunning(true);
    setStdout('');
    setStderr('');
    setErrorLine(null);
    setConsoleEntries([]);
    setBottomTab('output');

    try {
      const result = await runPythonPlayground({ sourceCode: source, stdin: stdin || undefined, sessionId });
      setStdout(result.stdout);
      setStderr(result.stderr);
      setDurationMs(result.durationMs);
      setExitCode(result.exitCode);

      const entries: PlaygroundConsoleEntry[] = [];
      if (result.stdout) {
        result.stdout.split('\n').forEach((line) => {
          if (line) entries.push(consoleEntry('result', line));
        });
      }
      if (result.stderr) {
        result.stderr.split('\n').forEach((line) => {
          if (line) entries.push(consoleEntry('error', line));
        });
      }
      setConsoleEntries(entries);

      if (result.stderr) {
        setErrorLine(parseErrorLine(result.stderr));
        appendConsole('error', 'Runtime error detected');
      } else {
        appendConsole('info', `Finished in ${result.durationMs}ms (exit ${result.exitCode})`);
      }

      const historyEntry: LocalHistoryEntry = {
        id: uid(),
        stdout: result.stdout,
        stderr: result.stderr,
        exitCode: result.exitCode,
        durationMs: result.durationMs,
        createdAt: new Date().toISOString(),
      };
      setLocalHistory((prev) => [historyEntry, ...prev].slice(0, 30));
      await refreshHistory();
    } catch (error) {
      const message = getApiErrorMessage(error);
      setStderr(message);
      setConsoleEntries([consoleEntry('error', message)]);
      setErrorLine(parseErrorLine(message));
    } finally {
      setIsRunning(false);
    }
  }, [appendConsole, refreshHistory, sessionId, source, stdin]);

  const debug = useCallback(async () => {
    setIsTracing(true);
    setBottomTab('debug');
    try {
      const data = await tracePythonPlayground(source);
      setTraceData(data);
      if (data.error && !data.steps.length) {
        setStderr(data.error);
        setErrorLine(parseErrorLine(data.error));
        appendConsole('error', data.error);
      } else {
        appendConsole('info', `Trace captured ${data.steps.length} step(s)`);
      }
    } catch (error) {
      const message = getApiErrorMessage(error);
      setStderr(message);
      appendConsole('error', message);
    } finally {
      setIsTracing(false);
    }
  }, [appendConsole, source]);

  const askAi = useCallback(
    async (action: PythonAiAction) => {
      setIsAiLoading(true);
      setAiAction(action);
      setBottomTab('ai');
      try {
        const result = await requestPythonAiAssist({
          action,
          sourceCode: source,
          stderr: stderr || undefined,
          tutorSessionId,
        });
        setAiReply(result.reply);
        setTutorSessionId(result.sessionId);
        appendConsole('info', `AI ${action} ready`);
      } catch (error) {
        const message = getApiErrorMessage(error);
        setAiReply(message);
        appendConsole('error', message);
      } finally {
        setIsAiLoading(false);
      }
    },
    [appendConsole, source, stderr, tutorSessionId],
  );

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(source);
      setIsCopied(true);
      appendConsole('info', 'Code copied to clipboard');
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setIsCopied(false), 1800);
    } catch {
      appendConsole('error', 'Could not copy code to clipboard');
    }
  }, [appendConsole, source]);

  const reset = useCallback(() => {
    const next = initialSource ?? DEFAULT_SOURCE;
    setSource(next);
    setStdin('');
    setStdout('');
    setStderr('');
    setDurationMs(undefined);
    setExitCode(null);
    setConsoleEntries([]);
    setErrorLine(null);
    setTraceData(null);
    setAiReply('');
    setAiAction(null);
    setIsCopied(false);
    persistSource(next);
  }, [initialSource, persistSource]);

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

  const history = attempts.length ? attempts : localHistory;

  return {
    source,
    stdin,
    stdout,
    stderr,
    durationMs,
    exitCode,
    consoleEntries,
    isRunning,
    isTracing,
    isAiLoading,
    errorLine,
    syntaxIssues,
    bottomTab,
    traceData,
    aiReply,
    aiAction,
    history,
    isFullscreen,
    isCopied,
    containerRef,
    updateSource,
    setStdin,
    run,
    debug,
    askAi,
    copy,
    reset,
    toggleFullscreen,
    setBottomTab,
  };
}
