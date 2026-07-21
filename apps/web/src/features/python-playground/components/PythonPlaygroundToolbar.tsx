import { Button, ThemeSwitcher } from '@learnverse/ui';
import {
  Bug,
  Check,
  Copy,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useTheme } from '../../../hooks/useTheme';
import type { PythonAiAction } from '../hooks/usePythonPlayground';

interface PythonPlaygroundToolbarProps {
  isRunning: boolean;
  isTracing: boolean;
  isAiLoading: boolean;
  isFullscreen: boolean;
  isCopied: boolean;
  onRun: () => void;
  onStepExecution: () => void;
  onExplain: () => void;
  onOptimize: () => void;
  onAiDebug: () => void;
  onCopy: () => void;
  onReset: () => void;
  onToggleFullscreen: () => void;
}

const AI_ACTIONS: Array<{ action: PythonAiAction; label: string; icon: typeof Sparkles }> = [
  { action: 'explain', label: 'Explain Code', icon: Sparkles },
  { action: 'debug', label: 'AI Debug', icon: Bug },
  { action: 'optimize', label: 'AI Optimize', icon: Zap },
];

export function PythonPlaygroundToolbar({
  isRunning,
  isTracing,
  isAiLoading,
  isFullscreen,
  isCopied,
  onRun,
  onStepExecution,
  onExplain,
  onOptimize,
  onAiDebug,
  onCopy,
  onReset,
  onToggleFullscreen,
}: PythonPlaygroundToolbarProps) {
  const { theme, setTheme } = useTheme();
  const aiHandlers = { explain: onExplain, debug: onAiDebug, optimize: onOptimize };

  return (
    <div className="flex flex-col gap-2 border-b border-border bg-surface px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="truncate text-body font-semibold text-foreground">Python Playground</p>
        <p className="text-body-sm text-foreground-muted">Run, debug, and learn with AI assistance</p>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        <Button size="sm" onClick={onRun} disabled={isRunning} leftIcon={<Play className="h-4 w-4" />}>
          {isRunning ? 'Running…' : 'Run'}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={onStepExecution}
          disabled={isTracing}
          leftIcon={<Bug className="h-4 w-4" />}
        >
          {isTracing ? 'Tracing…' : 'Step Execution'}
        </Button>

        {AI_ACTIONS.map(({ action, label, icon: Icon }) => (
          <Button
            key={action}
            size="sm"
            variant="ghost"
            disabled={isAiLoading}
            onClick={aiHandlers[action]}
            leftIcon={<Icon className="h-4 w-4" />}
            className="transition-transform active:scale-95"
          >
            {label}
          </Button>
        ))}

        <Button
          variant="ghost"
          size="sm"
          onClick={onCopy}
          leftIcon={isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          aria-label={isCopied ? 'Code copied' : 'Copy code'}
        >
          <span className="hidden sm:inline">{isCopied ? 'Copied' : 'Copy'}</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          leftIcon={<RotateCcw className="h-4 w-4" />}
          aria-label="Reset"
        >
          <span className="hidden sm:inline">Reset</span>
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </Button>
        <ThemeSwitcher theme={theme} onThemeChange={setTheme} variant="icon" />
      </div>
    </div>
  );
}
