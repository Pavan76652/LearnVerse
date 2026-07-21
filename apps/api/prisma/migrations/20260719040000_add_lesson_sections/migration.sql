-- Lesson Section architecture: Course → Module → Lesson → Section → Blocks.
-- Adds the typed section table and an optional section link on content blocks.

-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "LessonSectionType" AS ENUM (
    'hero',
    'story',
    'visual',
    'flowchart',
    'mind_map',
    'timeline',
    'interactive_demo',
    'playground',
    'practice',
    'quiz',
    'summary',
    'xp_reward'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- CreateTable
CREATE TABLE IF NOT EXISTS "lesson_sections" (
  "id" UUID NOT NULL,
  "lesson_id" UUID NOT NULL,
  "type" "LessonSectionType" NOT NULL,
  "title" VARCHAR(255),
  "description" TEXT,
  "status" "ContentBlockStatus" NOT NULL DEFAULT 'draft',
  "settings_json" JSONB,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ NOT NULL,

  CONSTRAINT "lesson_sections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "lesson_sections_lesson_id_idx" ON "lesson_sections"("lesson_id");
CREATE INDEX IF NOT EXISTS "lesson_sections_lesson_id_sort_order_idx" ON "lesson_sections"("lesson_id", "sort_order");

-- AddForeignKey
DO $$ BEGIN
  ALTER TABLE "lesson_sections"
    ADD CONSTRAINT "lesson_sections_lesson_id_fkey"
    FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- AlterTable: optional section assignment for existing content blocks
ALTER TABLE "lesson_content_blocks" ADD COLUMN IF NOT EXISTS "section_id" UUID;

CREATE INDEX IF NOT EXISTS "lesson_content_blocks_section_id_idx" ON "lesson_content_blocks"("section_id");

DO $$ BEGIN
  ALTER TABLE "lesson_content_blocks"
    ADD CONSTRAINT "lesson_content_blocks_section_id_fkey"
    FOREIGN KEY ("section_id") REFERENCES "lesson_sections"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
