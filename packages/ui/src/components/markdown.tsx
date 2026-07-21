import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { type HTMLAttributes } from 'react';
import { cn } from '../lib/cn';
import { CodeBlock } from './code-block';

export interface MarkdownProps extends HTMLAttributes<HTMLDivElement> {
  content: string;
}

/**
 * Markdown — long-form text rendered with the `.prose-lv` reading system
 * (headings, paragraphs, lists, tables, blockquotes, inline code are all
 * styled by the shared stylesheet so typography stays identical everywhere).
 */
export function Markdown({ content, className, ...props }: MarkdownProps) {
  return (
    <div className={cn('prose-lv max-w-none', className)} {...props}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a
              href={href}
              target={href?.startsWith('http') ? '_blank' : undefined}
              rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              {children}
            </a>
          ),
          code: ({ className: codeClassName, children }) => {
            const match = /language-(\w+)/.exec(codeClassName ?? '');
            const codeString = String(children).replace(/\n$/, '');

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
          img: ({ src, alt }) => <img src={src} alt={alt ?? ''} loading="lazy" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
