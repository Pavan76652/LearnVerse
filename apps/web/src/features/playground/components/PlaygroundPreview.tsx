import { useEffect, useRef } from 'react';

interface PlaygroundPreviewProps {
  html: string;
  onConsoleMessage?: (level: 'log' | 'error' | 'warn', message: string) => void;
}

export function PlaygroundPreview({ html, onConsoleMessage }: PlaygroundPreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.data?.type !== 'playground-console') return;
      onConsoleMessage?.(event.data.level, event.data.message);
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onConsoleMessage]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    iframe.srcdoc = html;
  }, [html]);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-3 py-2 text-label uppercase tracking-wide text-foreground-muted">
        Preview
      </div>
      <iframe
        ref={iframeRef}
        title="HTML preview"
        sandbox="allow-scripts allow-modals allow-forms"
        className="h-full w-full flex-1 border-0 bg-white"
      />
    </div>
  );
}
