CREATE TYPE "MediaKind" AS ENUM (
  'image',
  'svg',
  'animation',
  'video',
  'icon',
  'pdf',
  'attachment'
);

CREATE TABLE "media_folders" (
  "id" UUID NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "parent_id" UUID,
  "created_by_id" UUID NOT NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ NOT NULL,
  CONSTRAINT "media_folders_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "media_assets" (
  "id" UUID NOT NULL,
  "name" VARCHAR(255) NOT NULL,
  "original_filename" VARCHAR(255) NOT NULL,
  "kind" "MediaKind" NOT NULL,
  "mime_type" VARCHAR(120) NOT NULL,
  "extension" VARCHAR(20) NOT NULL,
  "size_bytes" BIGINT NOT NULL,
  "storage_key" VARCHAR(500) NOT NULL,
  "folder_id" UUID,
  "uploaded_by_id" UUID NOT NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ NOT NULL,
  "deleted_at" TIMESTAMPTZ,
  CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "media_folders_parent_id_name_key" ON "media_folders"("parent_id", "name");
CREATE INDEX "media_folders_parent_id_idx" ON "media_folders"("parent_id");
CREATE INDEX "media_folders_created_by_id_idx" ON "media_folders"("created_by_id");
CREATE UNIQUE INDEX "media_assets_storage_key_key" ON "media_assets"("storage_key");
CREATE INDEX "media_assets_folder_id_created_at_idx" ON "media_assets"("folder_id", "created_at");
CREATE INDEX "media_assets_kind_created_at_idx" ON "media_assets"("kind", "created_at");
CREATE INDEX "media_assets_uploaded_by_id_idx" ON "media_assets"("uploaded_by_id");
CREATE INDEX "media_assets_deleted_at_idx" ON "media_assets"("deleted_at");

ALTER TABLE "media_folders"
  ADD CONSTRAINT "media_folders_parent_id_fkey"
  FOREIGN KEY ("parent_id") REFERENCES "media_folders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "media_folders"
  ADD CONSTRAINT "media_folders_created_by_id_fkey"
  FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "media_assets"
  ADD CONSTRAINT "media_assets_folder_id_fkey"
  FOREIGN KEY ("folder_id") REFERENCES "media_folders"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "media_assets"
  ADD CONSTRAINT "media_assets_uploaded_by_id_fkey"
  FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
