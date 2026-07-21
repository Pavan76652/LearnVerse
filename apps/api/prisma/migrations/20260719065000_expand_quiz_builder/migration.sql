-- Persist no-code Quiz Builder settings alongside typed question JSON.
ALTER TABLE "quiz_blocks"
  ADD COLUMN IF NOT EXISTS "xp_reward" INTEGER NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS "shuffle_questions" BOOLEAN NOT NULL DEFAULT false;
