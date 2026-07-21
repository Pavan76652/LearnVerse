/** Supported playground languages */
export const PLAYGROUND_LANGUAGES = [
  'html',
  'css',
  'javascript',
  'typescript',
  'python',
  'sql',
] as const;

export type PlaygroundLanguage = (typeof PLAYGROUND_LANGUAGES)[number];

export type PlaygroundMode = 'web' | 'script' | 'sql';

export interface PlaygroundFile {
  id: string;
  name: string;
  language: PlaygroundLanguage;
  content: string;
  isEntry?: boolean;
}

export interface PlaygroundConsoleEntry {
  id: string;
  type: 'log' | 'error' | 'info' | 'warn' | 'result';
  message: string;
  timestamp: string;
}

export interface PlaygroundExecutionResult {
  attemptId?: string;
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  previewHtml?: string;
  tableResult?: SqlTableResult;
  /** Present when the XP Engine awarded playground XP. */
  xpAward?: {
    awarded: boolean;
    amount: number;
    coins: number;
    description: string | null;
    leveledUp: boolean;
    level: number;
    previousLevel: number;
  } | null;
}

export interface SqlTableResult {
  columns: string[];
  rows: string[][];
}

export interface PlaygroundState {
  id?: string;
  title: string;
  mode: PlaygroundMode;
  activeFileId: string;
  files: PlaygroundFile[];
  console: PlaygroundConsoleEntry[];
  output: string;
  stderr: string;
  isRunning: boolean;
  lastRunAt?: string;
}

export interface PlaygroundSessionRecord {
  id: string;
  userId: string;
  title: string;
  mode: PlaygroundMode;
  filesJson: PlaygroundFile[];
  lessonId: string | null;
  contentBlockId: string | null;
  shareSlug: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlaygroundShareRecord {
  id: string;
  slug: string;
  title: string;
  mode: PlaygroundMode;
  filesJson: PlaygroundFile[];
  viewCount: number;
  createdAt: string;
}

export interface ExecutePlaygroundRequest {
  mode: PlaygroundMode;
  files: PlaygroundFile[];
  activeFileId?: string;
  stdin?: string;
  lessonId?: string;
  contentBlockId?: string;
  sessionId?: string;
}

export interface SavePlaygroundSessionRequest {
  title?: string;
  mode: PlaygroundMode;
  files: PlaygroundFile[];
  lessonId?: string;
  contentBlockId?: string;
}

export interface CreatePlaygroundShareRequest {
  title: string;
  mode: PlaygroundMode;
  files: PlaygroundFile[];
}

export interface PlaygroundFeatureFlags {
  aiExplanation: boolean;
  compareOutput: boolean;
  console: boolean;
  fullscreen: boolean;
  persistence: boolean;
  themeSwitch: boolean;
}

export interface PlaygroundIDEProps {
  initialMode?: PlaygroundMode;
  initialFiles?: PlaygroundFile[];
  title?: string;
  lessonId?: string;
  contentBlockId?: string;
  sessionId?: string;
  readOnly?: boolean;
  compact?: boolean;
  className?: string;
  /** Optional expected output used by the comparison panel. */
  expectedOutput?: string;
  /** Override individual engine features for embedded contexts. */
  features?: Partial<PlaygroundFeatureFlags>;
  onSessionChange?: (sessionId: string) => void;
}
