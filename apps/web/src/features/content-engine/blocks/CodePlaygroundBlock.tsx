import type { ContentBlockRecord } from '@learnverse/content-engine';
import { PlaygroundIDE, filesFromStarterCode } from '../../playground';
import { PythonPlaygroundIDE } from '../../python-playground/components/PythonPlaygroundIDE';
import { BlockShell } from '../components/BlockShell';
import { RichMarkdown } from '../components/RichMarkdown';

export function CodePlaygroundBlock({
  block,
  lessonId,
}: {
  block: ContentBlockRecord<'code_playground'>;
  lessonId?: string;
}) {
  const { language, starterCode, instructions, readOnly, mode, files } = block.payload;

  if (language === 'python') {
    return (
      <BlockShell type="code_playground" title={block.title ?? 'Python Playground'} status={block.status}>
        {instructions ? <RichMarkdown content={instructions} className="mb-4" /> : null}
        <PythonPlaygroundIDE initialSource={starterCode || '# Start coding\n'} className="min-h-[520px]" />
      </BlockShell>
    );
  }

  const playgroundMode =
    mode ?? (language === 'sql' ? 'sql' : language === 'html' || language === 'css' ? 'web' : 'script');
  const scriptLanguage =
    language === 'html' || language === 'css'
      ? 'javascript'
      : language === 'sql' || language === 'typescript' || language === 'javascript'
        ? language
        : 'javascript';
  const initialFiles =
    files?.map((f) => ({
      id: crypto.randomUUID(),
      name: f.name,
      language: f.language,
      content: f.content,
      isEntry: f.isEntry,
    })) ?? filesFromStarterCode(scriptLanguage, starterCode);

  return (
    <BlockShell type="code_playground" title={block.title ?? 'Code Playground'} status={block.status}>
      {instructions ? <RichMarkdown content={instructions} className="mb-4" /> : null}
      <PlaygroundIDE
        initialMode={playgroundMode}
        initialFiles={initialFiles}
        title={block.title ?? 'Code Playground'}
        lessonId={lessonId}
        contentBlockId={block.id}
        readOnly={readOnly ?? false}
        compact
      />
    </BlockShell>
  );
}
