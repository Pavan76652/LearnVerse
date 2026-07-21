import { useEffect, useId, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type remarkMath from 'remark-math';
import type rehypeKatex from 'rehype-katex';
import { CodeBlock } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { useTheme, resolveTheme } from '../../../hooks/useTheme';

type MathPlugins = {
  remark: typeof remarkMath;
  rehype: typeof rehypeKatex;
};

export interface RichMarkdownProps {
  content: string;
  className?: string;
}

function MermaidDiagram({ chart }: { chart: string }) {
  const id = useId().replace(/:/g, '');
  const ref = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const resolvedTheme = resolveTheme(theme);

  useEffect(() => {
    let cancelled = false;
    void import('mermaid')
      .then(({ default: mermaid }) => {
        if (cancelled) return undefined;
        mermaid.initialize({
          startOnLoad: false,
          theme: resolvedTheme === 'dark' ? 'dark' : 'default',
          securityLevel: 'strict',
        });
        return mermaid.render(`mermaid-${id}`, chart);
      })
      .then((result) => {
        if (!cancelled && ref.current && result) {
          ref.current.replaceChildren();
          const container = document.createElement('div');
          container.innerHTML = result.svg;
          const svg = container.querySelector('svg');
          if (svg) ref.current.appendChild(svg);
          else ref.current.textContent = 'Unable to render diagram.';
        }
      })
      .catch(() => {
        if (!cancelled && ref.current) ref.current.textContent = 'Unable to render diagram.';
      });
    return () => {
      cancelled = true;
    };
  }, [chart, id, resolvedTheme]);

  return (
    <div
      ref={ref}
      className="my-4 overflow-x-auto rounded-lv border border-border bg-background-subtle p-4"
      role="img"
      aria-label="Diagram"
    />
  );
}

export function RichMarkdown({ content, className }: RichMarkdownProps) {
  const hasMath = /(^|[^\\])\$(?:\$|[^$\n])/.test(content);
  const [mathPlugins, setMathPlugins] = useState<MathPlugins | null>(null);

  useEffect(() => {
    if (!hasMath || mathPlugins) return;
    let cancelled = false;
    void Promise.all([
      import('remark-math'),
      import('rehype-katex'),
      import('katex/dist/katex.min.css'),
    ]).then(([remark, rehype]) => {
      if (!cancelled) setMathPlugins({ remark: remark.default, rehype: rehype.default });
    });
    return () => {
      cancelled = true;
    };
  }, [hasMath, mathPlugins]);

  if (hasMath && !mathPlugins) {
    return <div className={cn('lv-skeleton-shimmer h-20 rounded-lv', className)} aria-label="Loading formula" />;
  }

  return (
    <div className={cn('prose-lv max-w-none', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, ...(mathPlugins ? [mathPlugins.remark] : [])]}
        rehypePlugins={mathPlugins ? [mathPlugins.rehype] : []}
        components={{
          code: ({ className: codeClassName, children }) => {
            const match = /language-(\w+)/.exec(codeClassName ?? '');
            const codeString = String(children).replace(/\n$/, '');
            if (match?.[1] === 'mermaid') {
              return <MermaidDiagram chart={codeString} />;
            }
            if (match) {
              return (
                <div className="my-6">
                  <CodeBlock code={codeString} language={match[1]} />
                </div>
              );
            }
            return <code>{children}</code>;
          },
          pre: ({ children }) => <>{children}</>,
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto rounded-lv border border-border [&_table]:my-0">
              <table>{children}</table>
            </div>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target={href?.startsWith('http') ? '_blank' : undefined}
              rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
