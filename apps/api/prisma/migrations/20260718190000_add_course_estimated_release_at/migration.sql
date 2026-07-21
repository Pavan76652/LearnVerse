-- Planned public release date for Coming Soon catalog teasers.
ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "estimated_release_at" TIMESTAMPTZ;
