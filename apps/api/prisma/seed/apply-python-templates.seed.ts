import type { PrismaClient } from '@prisma/client';
import { applyPythonTemplateToCourse } from '../../src/modules/lesson-templates/lesson-templates.service.js';

export async function applyPythonTemplatesSeed(
  prisma: PrismaClient,
  courseSlug = 'python-complete',
): Promise<{ lessonsProcessed: number; blocksCreated: number }> {
  void prisma;
  const result = await applyPythonTemplateToCourse(courseSlug, { force: true });
  return { lessonsProcessed: result.lessonsProcessed, blocksCreated: result.blocksCreated };
}
