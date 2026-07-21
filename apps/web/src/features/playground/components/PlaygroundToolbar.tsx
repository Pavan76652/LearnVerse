import { Button, ThemeSwitcher } from '@learnverse/ui';
import {
  Bot,
  Copy,
  Download,
  GitCompareArrows,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Save,
  Share2,
} from 'lucide-react';
import type { PlaygroundLanguage, PlaygroundMode } from '@learnverse/playground';
import { useTheme } from '../../../hooks/useTheme';

interface PlaygroundToolbarProps {
  title: string;
  mode: PlaygroundMode;
  language: PlaygroundLanguage;
  isRunning: boolean;
  isSaving: boolean;
  savedAt: string | null;
  isFullscreen: boolean;
  readOnly?: boolean;
  compact?: boolean;
  onTitleChange?: (title: string) => void;
  onModeChange?: (mode: PlaygroundMode) => void;
  onLanguageChange?: (language: PlaygroundLanguage) => void;
  onRun: () => void;
  onReset: () => void;
  onSave: () => void;
  onExplain: () => void;
  onCompare: () => void;
  onDownload: () => void;
  onShare: () => void;
  onCopy: () => void;
  onToggleFullscreen: () => void;
  showAi?: boolean;
  showCompare?: boolean;
  showPersistence?: boolean;
  showFullscreen?: boolean;
  showTheme?: boolean;
}

const MODES: { value: PlaygroundMode; label: string }[] = [
  { value: 'web', label: 'Web' },
  { value: 'script', label: 'Script' },
  { value: 'sql', label: 'SQL' },
];

export function PlaygroundToolbar({
  title,
  mode,
  language,
  isRunning,
  isSaving,
  savedAt,
  isFullscreen,
  readOnly,
  compact,
  onTitleChange,
  onModeChange,
  onLanguageChange,
  onRun,
  onReset,
  onSave,
  onExplain,
  onCompare,
  onDownload,
  onShare,
  onCopy,
  onToggleFullscreen,
  showAi = true,
  showCompare = true,
  showPersistence = true,
  showFullscreen = true,
  showTheme = true,
}: PlaygroundToolbarProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border bg-surface px-3 py-2">
      <input
        type="text"
        value={title}
        onChange={(e) => onTitleChange?.(e.target.value)}
        readOnly={readOnly || !onTitleChange}
        className="min-w-0 flex-1 bg-transparent text-body font-medium text-foreground outline-none"
        aria-label="Playground title"
      />

      {!compact && onModeChange ? (
        <div className="flex rounded-lv bg-background-subtle p-0.5">
          {MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => onModeChange(m.value)}
              aria-pressed={mode === m.value}
              className={`lv-focus-ring rounded-lv px-2 py-1 text-body-sm ${
                mode === m.value ? 'bg-surface shadow-lv' : 'text-foreground-muted'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-1">
        {mode === 'script' && onLanguageChange ? (
          <select
            value={language}
            onChange={(event) => onLanguageChange(event.target.value as PlaygroundLanguage)}
            className="lv-focus-ring h-8 rounded-lv border border-border bg-surface px-2 text-body-sm text-foreground"
            aria-label="Programming language"
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
          </select>
        ) : null}
        {!readOnly ? (
          <Button size="sm" onClick={onRun} disabled={isRunning} leftIcon={<Play className="h-4 w-4" />}>
            {isRunning ? 'Running…' : 'Run'}
          </Button>
        ) : null}
        <Button variant="ghost" size="sm" onClick={onReset} leftIcon={<RotateCcw className="h-4 w-4" />}>
          Reset
        </Button>
        {!readOnly && showPersistence ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={onSave}
            disabled={isSaving}
            leftIcon={<Save className="h-4 w-4" />}
            title={savedAt ? `Last saved ${new Date(savedAt).toLocaleTimeString()}` : 'Save practice'}
          >
            {isSaving ? 'Saving…' : 'Save'}
          </Button>
        ) : null}
        {!readOnly && showAi ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={onExplain}
            leftIcon={<Bot className="h-4 w-4" />}
          >
            {!compact && 'Explain'}
          </Button>
        ) : null}
        {showCompare ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={onCompare}
            leftIcon={<GitCompareArrows className="h-4 w-4" />}
            aria-label="Compare output"
          >
            {!compact && 'Compare'}
          </Button>
        ) : null}
        <Button
          variant="ghost"
          size="sm"
          onClick={onDownload}
          leftIcon={<Download className="h-4 w-4" />}
          aria-label="Download"
        >
          {!compact && 'Download'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onShare}
          leftIcon={<Share2 className="h-4 w-4" />}
          aria-label="Share"
        >
          {!compact && 'Share'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onCopy}
          leftIcon={<Copy className="h-4 w-4" />}
          aria-label="Copy"
        >
          {!compact && 'Copy'}
        </Button>
        {showFullscreen ? (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        ) : null}
        {showTheme ? <ThemeSwitcher theme={theme} onThemeChange={setTheme} variant="icon" /> : null}
      </div>
    </div>
  );
}
