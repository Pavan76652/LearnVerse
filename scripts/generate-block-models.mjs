/**
 * Generates Prisma model definitions for all 30 content block types.
 * Run: node scripts/generate-block-models.mjs
 */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const BLOCK_MODELS = [
  { type: 'heading', table: 'heading_blocks', model: 'HeadingBlock', fields: 'level Int @default(2)\n  text String\n  anchor String?' },
  { type: 'paragraph', table: 'paragraph_blocks', model: 'ParagraphBlock', fields: 'markdown String @db.Text' },
  { type: 'callout', table: 'callout_blocks', model: 'CalloutBlock', fields: 'variant String @default("info") @db.VarChar(32)\n  title String?\n  markdown String @db.Text' },
  { type: 'tip', table: 'tip_blocks', model: 'TipBlock', fields: 'title String?\n  markdown String @db.Text' },
  { type: 'warning', table: 'warning_blocks', model: 'WarningBlock', fields: 'title String?\n  markdown String @db.Text' },
  { type: 'formula', table: 'formula_blocks', model: 'FormulaBlock', fields: 'latex String @db.Text\n  displayMode Boolean @default(true) @map("display_mode")\n  caption String?' },
  { type: 'code_block', table: 'code_block_contents', model: 'CodeBlockContent', fields: 'language String @default("javascript") @db.VarChar(64)\n  code String @db.Text\n  filename String?\n  showLineNumbers Boolean @default(true) @map("show_line_numbers")' },
  { type: 'code_playground', table: 'code_playground_blocks', model: 'CodePlaygroundBlock', fields: 'language String @default("javascript") @db.VarChar(32)\n  starterCode String @map("starter_code") @db.Text\n  solutionCode String? @map("solution_code") @db.Text\n  instructions String? @db.Text\n  readOnly Boolean @default(false) @map("read_only")' },
  { type: 'image', table: 'image_blocks', model: 'ImageBlock', fields: 'url String\n  alt String\n  caption String?\n  width Int?\n  height Int?' },
  { type: 'video', table: 'video_blocks', model: 'VideoBlock', fields: 'url String\n  title String?\n  posterUrl String? @map("poster_url")\n  captionsUrl String? @map("captions_url")' },
  { type: 'audio', table: 'audio_blocks', model: 'AudioBlock', fields: 'url String\n  title String?\n  transcript String? @db.Text' },
  { type: 'animation', table: 'animation_blocks', model: 'AnimationBlock', fields: 'markdown String? @db.Text\n  assetUrl String? @map("asset_url")\n  autoplay Boolean @default(false)' },
  { type: 'flowchart', table: 'flowchart_blocks', model: 'FlowchartBlock', fields: 'mermaid String @db.Text\n  title String?' },
  { type: 'mind_map', table: 'mind_map_blocks', model: 'MindMapBlock', fields: 'mermaid String @db.Text\n  title String?' },
  { type: 'timeline', table: 'timeline_blocks', model: 'TimelineBlock', fields: 'title String?\n  eventsJson Json @map("events_json")' },
  { type: 'interactive_diagram', table: 'interactive_diagram_blocks', model: 'InteractiveDiagramBlock', fields: 'kind String? @db.VarChar(64)\n  dataJson Json? @map("data_json")\n  title String?\n  description String? @db.Text\n  mermaid String? @db.Text' },
  { type: 'table', table: 'table_blocks', model: 'TableBlock', fields: 'title String?\n  columnsJson Json @map("columns_json")\n  rowsJson Json @map("rows_json")\n  caption String?' },
  { type: 'quiz', table: 'quiz_blocks', model: 'QuizBlock', fields: 'title String\n  passingScore Int @default(70) @map("passing_score")\n  questionsJson Json @map("questions_json")' },
  { type: 'assignment', table: 'assignment_blocks', model: 'AssignmentBlock', fields: 'title String\n  instructions String @db.Text\n  maxScore Int @default(100) @map("max_score")\n  dueInDays Int? @map("due_in_days")' },
  { type: 'flashcards', table: 'flashcards_blocks', model: 'FlashcardsBlock', fields: 'title String\n  cardsJson Json @map("cards_json")' },
  { type: 'cheat_sheet', table: 'cheat_sheet_blocks', model: 'CheatSheetBlock', fields: 'title String?\n  markdown String @db.Text' },
  { type: 'interview_questions', table: 'interview_questions_blocks', model: 'InterviewQuestionsBlock', fields: 'title String?\n  questionsJson Json @map("questions_json")' },
  { type: 'mini_project', table: 'mini_project_blocks', model: 'MiniProjectBlock', fields: 'title String\n  brief String @db.Text\n  rubric String? @db.Text\n  maxScore Int @default(100) @map("max_score")' },
  { type: 'capstone_project', table: 'capstone_project_blocks', model: 'CapstoneProjectBlock', fields: 'title String\n  brief String @db.Text\n  rubric String? @db.Text\n  maxScore Int @default(100) @map("max_score")' },
  { type: 'ai_tutor', table: 'ai_tutor_blocks', model: 'AiTutorBlock', fields: 'title String?\n  prompt String? @db.Text\n  context String? @db.Text\n  suggestedPromptsJson Json? @map("suggested_prompts_json")' },
  { type: 'download_resources', table: 'download_resources_blocks', model: 'DownloadResourcesBlock', fields: 'title String?\n  resourcesJson Json @map("resources_json")' },
  { type: 'external_links', table: 'external_links_blocks', model: 'ExternalLinksBlock', fields: 'title String?\n  linksJson Json @map("links_json")' },
  { type: 'learning_objectives', table: 'learning_objectives_blocks', model: 'LearningObjectivesBlock', fields: 'title String?\n  objectives String[] @default([])' },
  { type: 'prerequisites', table: 'prerequisites_blocks', model: 'PrerequisitesBlock', fields: 'title String?\n  items String[] @default([])' },
  { type: 'summary', table: 'summary_blocks', model: 'SummaryBlock', fields: 'title String?\n  markdown String @db.Text' },
];

const relationName = (model) => {
  const map = {
    CodeBlockContent: 'codeBlockContent',
    AiTutorBlock: 'aiTutorBlockContent',
  };
  return map[model] ?? model.charAt(0).toLowerCase() + model.slice(1);
};

const lessonContentBlockRelations = BLOCK_MODELS.map(
  (b) => `  ${relationName(b.model)} ${b.model}?`,
).join('\n');

const models = BLOCK_MODELS.map(
  (b) => `
model ${b.model} {
  id             String   @id @default(uuid()) @db.Uuid
  contentBlockId String   @unique @map("content_block_id") @db.Uuid
  ${b.fields}
  createdAt      DateTime @default(now()) @map("created_at") @db.Timestamptz
  updatedAt      DateTime @updatedAt @map("updated_at") @db.Timestamptz

  contentBlock LessonContentBlock @relation(fields: [contentBlockId], references: [id], onDelete: Cascade)

  @@map("${b.table}")
}`,
).join('\n');

const output = `
// ─── Content Engine Block Models (auto-generated) ───────────────────────────

enum ContentBlockStatus {
  draft
  published
}

model ReusableContentBlock {
  id          String           @id @default(uuid()) @db.Uuid
  type        ContentBlockType
  name        String           @db.VarChar(255)
  description String?
  tags        String[]         @default([])
  payloadJson Json             @map("payload_json")
  usageCount  Int              @default(0) @map("usage_count")
  createdById String           @map("created_by_id") @db.Uuid
  createdAt   DateTime         @default(now()) @map("created_at") @db.Timestamptz
  updatedAt   DateTime         @updatedAt @map("updated_at") @db.Timestamptz

  createdBy User @relation("ReusableBlockCreator", fields: [createdById], references: [id], onDelete: Cascade)
  instances LessonContentBlock[] @relation("LibrarySource")

  @@index([type])
  @@index([createdById])
  @@map("reusable_content_blocks")
}

model ContentBlockVersion {
  id             String   @id @default(uuid()) @db.Uuid
  contentBlockId String   @map("content_block_id") @db.Uuid
  version        Int
  label          String?  @db.VarChar(255)
  snapshotJson   Json     @map("snapshot_json")
  createdById    String   @map("created_by_id") @db.Uuid
  createdAt      DateTime @default(now()) @map("created_at") @db.Timestamptz

  contentBlock LessonContentBlock @relation(fields: [contentBlockId], references: [id], onDelete: Cascade)
  createdBy    User               @relation("BlockVersionCreator", fields: [createdById], references: [id], onDelete: Cascade)

  @@unique([contentBlockId, version])
  @@index([contentBlockId, createdAt])
  @@map("content_block_versions")
}

// LessonContentBlock additional relations:
// ${lessonContentBlockRelations}
${models}
`;

writeFileSync(join(root, 'apps/api/prisma/content-block-models.prisma'), output.trim() + '\n');
console.log('Generated apps/api/prisma/content-block-models.prisma');
