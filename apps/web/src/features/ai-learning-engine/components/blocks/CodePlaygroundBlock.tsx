import type { EngineContentBlock } from '@learnverse/types';
import { Card, CardContent, CardHeader, CardTitle } from '@learnverse/ui';
import { PlaygroundIDE, filesFromStarterCode } from '../../../playground';

export interface CodePlaygroundBlockProps {
  block: EngineContentBlock;
  lessonId: string;
}

export function CodePlaygroundBlock({ block, lessonId }: CodePlaygroundBlockProps) {
  const metadata = (block.metadata ?? {}) as {
    language?: 'python' | 'javascript' | 'typescript' | 'sql';
    starterCode?: string;
    mode?: 'web' | 'script' | 'sql';
    readOnly?: boolean;
  };
  const language = metadata.language ?? 'python';
  const starterCode = metadata.starterCode ?? block.content ?? '';
  const mode = metadata.mode ?? (language === 'sql' ? 'sql' : 'script');

  return (
    <Card>
      <CardHeader>
        <CardTitle>{block.title ?? 'Code Playground'}</CardTitle>
      </CardHeader>
      <CardContent>
        <PlaygroundIDE
          initialMode={mode}
          initialFiles={filesFromStarterCode(language, starterCode)}
          title={block.title ?? 'Code Playground'}
          lessonId={lessonId}
          contentBlockId={block.id}
          readOnly={metadata.readOnly ?? false}
          compact
        />
      </CardContent>
    </Card>
  );
}
