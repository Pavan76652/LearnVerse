-- Add the 'review' course status. Ordered right after 'draft' to reflect the
-- editorial pipeline (draft -> review -> coming_soon -> published -> archived).
ALTER TYPE "CourseStatus" ADD VALUE IF NOT EXISTS 'review' AFTER 'draft';
