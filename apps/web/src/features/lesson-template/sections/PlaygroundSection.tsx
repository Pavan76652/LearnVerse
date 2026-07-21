import { useCallback, useEffect, useState } from 'react';
import { Button, Text } from '@learnverse/ui';
import { Lightbulb, Maximize2, Minimize2, Play, RotateCcw } from 'lucide-react';
import type { MasterLessonPlaygroundConfig } from '../types/master-lesson-document';

/** Split playground — editor, output, AI hint placeholder, run / reset / fullscreen. */
export function PlaygroundSection({ config }: { config: MasterLessonPlaygroundConfig }) {
  const [code, setCode] = useState(config.initialCode);
  const [output, setOutput] = useState<string | null>(null);
  const [ran, setRan] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);

  const run = useCallback(() => {
    setRan(true);
    const sample = config.sampleOutput?.trim();
    if (sample) {
      setOutput(sample);
      return;
    }
    setOutput(
      [
        '// Preview runtime',
        '// Connect a language runtime to execute this playground for real.',
        '// Until then, CMS can supply sampleOutput for demos.',
      ].join('\n'),
    );
  }, [config.sampleOutput]);

  const reset = useCallback(() => {
    setCode(config.initialCode);
    setOutput(null);
    setRan(false);
    setHintOpen(false);
  }, [config.initialCode]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [fullscreen]);

  const lineCount = Math.max(code.split('\n').length, 8);

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-border/60 bg-slate-950 text-slate-100 shadow-sm ${
        fullscreen ? 'fixed inset-3 z-50 sm:inset-6' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <Text size="caption" className="font-semibold uppercase tracking-wider text-slate-400">
            {config.title ?? 'Playground'}
          </Text>
          <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] text-sky-300">
            {config.language}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8 gap-1 text-slate-200 hover:bg-white/10 hover:text-white"
            onClick={() => setHintOpen((v) => !v)}
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
            Hint
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8 gap-1 text-slate-200 hover:bg-white/10 hover:text-white"
            onClick={reset}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {config.resetLabel ?? 'Reset'}
          </Button>
          <Button
            type="button"
            size="sm"
            className="h-8 gap-1 bg-sky-500 text-white hover:bg-sky-400"
            onClick={run}
          >
            <Play className="h-3.5 w-3.5" />
            {config.runLabel ?? 'Run'}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8 text-slate-200 hover:bg-white/10"
            aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            onClick={() => setFullscreen((v) => !v)}
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>

      {hintOpen ? (
        <div className="border-b border-amber-400/20 bg-amber-400/10 px-4 py-3">
          <Text size="sm" className="text-amber-100/90">
            {config.hintPlaceholder ?? 'AI Hint — connect a mentor provider to unlock contextual help.'}
          </Text>
        </div>
      ) : null}

      <div className={`grid ${fullscreen ? 'h-[calc(100%-3rem)]' : 'min-h-[300px]'} lg:grid-cols-2`}>
        <div className="flex min-h-[220px] border-b border-white/10 lg:border-b-0 lg:border-r">
          <div
            aria-hidden
            className="select-none border-r border-white/5 bg-black/20 px-2 py-4 text-right font-mono text-[11px] leading-relaxed text-slate-600"
          >
            {Array.from({ length: lineCount }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <label className="flex min-w-0 flex-1 flex-col">
            <span className="sr-only">Code editor</span>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="min-h-[220px] flex-1 resize-none bg-transparent p-4 font-mono text-[13px] leading-relaxed text-sky-100 outline-none"
            />
          </label>
        </div>
        <div className="flex flex-col bg-black/30">
          <Text
            size="caption"
            className="border-b border-white/10 px-4 py-2 font-semibold uppercase tracking-wider text-slate-500"
          >
            Output
          </Text>
          <pre className="flex-1 overflow-auto p-4 font-mono text-[13px] leading-relaxed text-emerald-200/90 whitespace-pre-wrap">
            {output ?? (ran ? '' : 'Press Run to see output.')}
          </pre>
        </div>
      </div>
    </div>
  );
}
