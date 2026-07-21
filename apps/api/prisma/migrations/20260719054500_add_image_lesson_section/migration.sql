-- Add the reusable Image section to the lesson section registry.
ALTER TYPE "LessonSectionType" ADD VALUE IF NOT EXISTS 'image' AFTER 'story';
