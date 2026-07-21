import { CodeBlock } from '@learnverse/ui';
import type { ContentBlockRecord } from '@learnverse/content-engine';
import { BlockShell } from '../components/BlockShell';
import { TypingCode } from '../components/lesson-motion';

/** Short snippets type themselves out; long listings render instantly with line numbers. */
const TYPING_MAX_CHARS = 500;

export function CodeBlockBlock({ block }: { block: ContentBlockRecord<'code_block'> }) {
  const { language, code, filename, showLineNumbers } = block.payload;
  const useTyping = code.length > 0 && code.length <= TYPING_MAX_CHARS;

  return (
    <BlockShell type="code_block" title={filename ?? block.title ?? undefined} status={block.status} noPadding>
      {useTyping ? (
        <TypingCode code={code} language={language} />
      ) : (
        <CodeBlock code={code} language={language} showLineNumbers={showLineNumbers ?? true} />
      )}
    </BlockShell>
  );
}
