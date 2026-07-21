/**
 * Generates render and editor components for all 30 content block types.
 */
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const blocksDir = join(root, 'apps/web/src/features/content-engine/blocks');
const editorsDir = join(root, 'apps/web/src/features/content-engine/editors');

mkdirSync(blocksDir, { recursive: true });
mkdirSync(editorsDir, { recursive: true });

const TYPES = [
  'heading', 'paragraph', 'callout', 'tip', 'warning', 'formula', 'code_block',
  'code_playground', 'image', 'video', 'audio', 'animation', 'flowchart', 'mind_map',
  'timeline', 'interactive_diagram', 'table', 'quiz', 'assignment', 'flashcards',
  'cheat_sheet', 'interview_questions', 'mini_project', 'capstone_project', 'ai_tutor',
  'download_resources', 'external_links', 'learning_objectives', 'prerequisites', 'summary',
];

function pascalCase(type) {
  return type.split('_').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join('');
}

function kebabCase(type) {
  return type.replace(/_/g, '-');
}

for (const type of TYPES) {
  const name = pascalCase(type);
  const renderPath = join(blocksDir, `${name}Block.tsx`);
  const editorPath = join(editorsDir, `${name}Editor.tsx`);

  if (!existsSync(renderPath)) {
    writeFileSync(renderPath, `import type { ContentBlockRecord, ${name}Payload } from '@learnverse/content-engine';
import { BlockShell } from '../components/BlockShell';

export interface ${name}BlockProps {
  block: ContentBlockRecord<'${type}'>;
  lessonId?: string;
  courseId?: string;
}

export function ${name}Block({ block, lessonId, courseId }: ${name}BlockProps) {
  const payload = block.payload as ${name}Payload;
  return (
    <BlockShell type="${type}" title={block.title ?? undefined} status={block.status}>
      <div className="text-sm text-foreground-muted" data-block-type="${type}">
        {/* ${name} renderer — wired via ContentEngineRenderer registry */}
        <pre className="overflow-x-auto rounded-lv bg-background-subtle p-3 text-xs">
          {JSON.stringify(payload, null, 2)}
        </pre>
      </div>
    </BlockShell>
  );
}
`);
  }

  if (!existsSync(editorPath)) {
    writeFileSync(editorPath, `import type { ContentBlockRecord, ${name}Payload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface ${name}EditorProps {
  block: ContentBlockRecord<'${type}'>;
  onChange: (payload: ${name}Payload) => void;
}

export function ${name}Editor({ block, onChange }: ${name}EditorProps) {
  const payload = block.payload as ${name}Payload;

  return (
    <div className="space-y-3" data-editor-type="${type}">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as ${name}Payload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
`);
  }
}

// Generate registry index files
const renderExports = TYPES.map((t) => {
  const name = pascalCase(t);
  return `export { ${name}Block } from './${name}Block.js';`;
}).join('\n');

const editorExports = TYPES.map((t) => {
  const name = pascalCase(t);
  return `export { ${name}Editor } from './${name}Editor.js';`;
}).join('\n');

writeFileSync(join(blocksDir, 'index.ts'), renderExports + '\n');
writeFileSync(join(editorsDir, 'index.ts'), editorExports + '\n');

// Generate renderer registry
const registryImports = TYPES.map((t) => {
  const name = pascalCase(t);
  return `import { ${name}Block } from './blocks/${name}Block.js';`;
}).join('\n');

const registryMap = TYPES.map((t) => {
  const name = pascalCase(t);
  return `  ${t}: ${name}Block,`;
}).join('\n');

const editorImports = TYPES.map((t) => {
  const name = pascalCase(t);
  return `import { ${name}Editor } from './editors/${name}Editor.js';`;
}).join('\n');

const editorMap = TYPES.map((t) => {
  const name = pascalCase(t);
  return `  ${t}: ${name}Editor,`;
}).join('\n');

writeFileSync(
  join(root, 'apps/web/src/features/content-engine/registry.ts'),
  `import type { ComponentType } from 'react';
import type { ContentBlockRecord, ContentBlockType, ContentBlockPayloadMap } from '@learnverse/content-engine';
${registryImports}
${editorImports}

type BlockRendererProps = {
  block: ContentBlockRecord;
  lessonId?: string;
  courseId?: string;
};

type BlockEditorProps<T extends ContentBlockType = ContentBlockType> = {
  block: ContentBlockRecord<T>;
  onChange: (payload: ContentBlockPayloadMap[T]) => void;
};

export const BLOCK_RENDERERS: Record<ContentBlockType, ComponentType<BlockRendererProps>> = {
${registryMap}
};

export const BLOCK_EDITORS: Record<ContentBlockType, ComponentType<BlockEditorProps>> = {
${editorMap}
};
`,
);

console.log('Generated', TYPES.length, 'block components and registry');
