import type { PlaygroundFile, PlaygroundLanguage, SqlTableResult } from './types.js';

export function monacoLanguageFor(file: PlaygroundFile): string {
  const map: Record<PlaygroundLanguage, string> = {
    html: 'html',
    css: 'css',
    javascript: 'javascript',
    typescript: 'typescript',
    python: 'python',
    sql: 'sql',
  };
  return map[file.language] ?? 'plaintext';
}

export function languageFromFilename(name: string): PlaygroundLanguage {
  const ext = name.split('.').pop()?.toLowerCase();
  const map: Record<string, PlaygroundLanguage> = {
    html: 'html',
    htm: 'html',
    css: 'css',
    js: 'javascript',
    mjs: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    py: 'python',
    sql: 'sql',
  };
  return map[ext ?? ''] ?? 'javascript';
}

export function buildWebPreviewHtml(files: PlaygroundFile[]): string {
  const htmlFile = files.find((f) => f.language === 'html') ?? files.find((f) => f.name.endsWith('.html'));
  const cssFile = files.find((f) => f.language === 'css');
  const jsFile = files.find((f) => f.language === 'javascript' || f.name.endsWith('.js'));
  const tsFile = files.find((f) => f.language === 'typescript' || f.name.endsWith('.ts'));

  let html = htmlFile?.content ?? '<!DOCTYPE html><html><body><p>No HTML file</p></body></html>';
  const css = cssFile?.content ?? '';
  const script = jsFile?.content ?? tsFile?.content ?? '';

  if (css && !html.includes('<style')) {
    html = html.replace('</head>', `<style>\n${css}\n</style>\n</head>`);
    if (!html.includes('</head>')) {
      html = html.replace('<body', `<style>\n${css}\n</style>\n<body`);
    }
  }

  if (script && !html.includes('<script')) {
    const wrappedScript = tsFile
      ? `// TypeScript transpiled client-side\n${script}`
      : script;
    const consoleCapture = `
<script>
(function() {
  const _log = console.log, _err = console.error, _warn = console.warn;
  function send(type, args) {
    parent.postMessage({ type: 'playground-console', level: type, message: args.map(a => String(a)).join(' ') }, '*');
  }
  console.log = (...a) => { send('log', a); _log.apply(console, a); };
  console.error = (...a) => { send('error', a); _err.apply(console, a); };
  console.warn = (...a) => { send('warn', a); _warn.apply(console, a); };
  window.onerror = (msg) => { send('error', [msg]); };
})();
</script>`;
    html = html.replace('</body>', `${consoleCapture}<script>\n${wrappedScript}\n</script>\n</body>`);
    if (!html.includes('</body>')) {
      html += `${consoleCapture}<script>\n${wrappedScript}\n</script>`;
    }
  }

  return html;
}

export function downloadProject(files: PlaygroundFile[], title: string): void {
  if (files.length === 1) {
    const file = files[0]!;
    const blob = new Blob([file.content], { type: 'text/plain' });
    triggerDownload(blob, file.name);
    return;
  }

  const content = files.map((f) => `// === ${f.name} ===\n${f.content}`).join('\n\n');
  const blob = new Blob([content], { type: 'text/plain' });
  triggerDownload(blob, `${slugify(title)}.txt`);
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'playground';
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export function parseSqlTableOutput(stdout: string): SqlTableResult | null {
  const lines = stdout.trim().split('\n').filter(Boolean);
  if (lines.length < 2) return null;

  const headerLine = lines.find((l) => l.includes('|'));
  if (!headerLine) return null;

  const headerIndex = lines.indexOf(headerLine);
  const columns = headerLine.split('|').map((c) => c.trim());
  const separatorIndex = headerIndex + 1;
  if (!lines[separatorIndex]?.includes('---')) return null;

  const rows = lines.slice(separatorIndex + 1).map((line) =>
    line.split('|').map((c) => c.trim()),
  );

  return { columns, rows };
}

export function getActiveFile(files: PlaygroundFile[], activeFileId: string): PlaygroundFile | undefined {
  return files.find((f) => f.id === activeFileId) ?? files[0];
}

export function getEntryFile(files: PlaygroundFile[]): PlaygroundFile {
  return files.find((f) => f.isEntry) ?? files[0]!;
}

/** Client-side JS execution for simple scripts */
export function executeJavaScriptClient(code: string): { stdout: string; stderr: string; exitCode: number } {
  const logs: string[] = [];
  const errors: string[] = [];

  const mockConsole = {
    log: (...args: unknown[]) => logs.push(args.map(String).join(' ')),
    error: (...args: unknown[]) => errors.push(args.map(String).join(' ')),
    warn: (...args: unknown[]) => logs.push(`[warn] ${args.map(String).join(' ')}`),
    info: (...args: unknown[]) => logs.push(args.map(String).join(' ')),
  };

  try {
    const fn = new Function('console', code);
    fn(mockConsole);
    return {
      stdout: logs.join('\n'),
      stderr: errors.join('\n'),
      exitCode: errors.length > 0 ? 1 : 0,
    };
  } catch (err) {
    return {
      stdout: logs.join('\n'),
      stderr: err instanceof Error ? err.message : String(err),
      exitCode: 1,
    };
  }
}
