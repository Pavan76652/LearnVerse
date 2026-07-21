import { Check, Copy } from 'lucide-react';
import { useCallback, useState, type HTMLAttributes } from 'react';
import { cn } from '../lib/cn';
import { Button } from './button';

export interface CodeBlockProps extends HTMLAttributes<HTMLPreElement> {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
  copyable?: boolean;
}

export function CodeBlock({
  code,
  language,
  showLineNumbers = false,
  copyable = true,
  className,
  ...props
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.split('\n');

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [code]);

  return (
    <div className="group relative overflow-hidden rounded-lv-xl border border-border bg-code-bg">
      {(language ?? copyable) && (
        <div className="flex items-center justify-between border-b border-border px-4 py-2">
          {language && (
            <span className="text-caption font-medium uppercase tracking-wider text-foreground-muted">
              {language}
            </span>
          )}
          {copyable && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleCopy}
              aria-label={copied ? 'Copied' : 'Copy code'}
              className="ml-auto opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
            >
              {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
            </Button>
          )}
        </div>
      )}
      <pre
        className={cn(
          'overflow-x-auto p-4 font-mono text-body-sm leading-[1.7] text-code-fg',
          className,
        )}
        {...props}
      >
        <code>
          {showLineNumbers
            ? lines.map((line, i) => (
                <div key={i} className="table-row">
                  <span
                    className="table-cell select-none pr-4 text-right text-foreground-disabled"
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <span className="table-cell">{line}</span>
                </div>
              ))
            : code}
        </code>
      </pre>
    </div>
  );
}
