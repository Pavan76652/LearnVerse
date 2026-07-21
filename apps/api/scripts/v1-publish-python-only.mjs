/**
 * One-shot V1 launch sync: only python-complete stays published.
 * Future courses keep their rows; status becomes coming_soon (or draft for python-foundations).
 */
import { config } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.resolve(__dirname, '../../../.env') });

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL =
    'postgresql://learnverse:learnverse@localhost:5432/learnverse?schema=public';
}

const prisma = new PrismaClient();
const PUBLISHED_SLUG = 'python-complete';

try {
  const before = await prisma.course.findMany({
    where: { deletedAt: null },
    select: { slug: true, status: true },
    orderBy: { slug: 'asc' },
  });
  console.log('Before:', before);

  await prisma.course.updateMany({
    where: { deletedAt: null, slug: { not: PUBLISHED_SLUG } },
    data: { status: 'coming_soon', publishedAt: null },
  });

  await prisma.course.updateMany({
    where: { deletedAt: null, slug: 'python-foundations' },
    data: { status: 'draft', publishedAt: null, estimatedReleaseAt: null },
  });

  await prisma.course.updateMany({
    where: { deletedAt: null, slug: PUBLISHED_SLUG },
    data: { status: 'published', publishedAt: new Date() },
  });

  const after = await prisma.course.findMany({
    where: { deletedAt: null },
    select: { slug: true, status: true },
    orderBy: { slug: 'asc' },
  });
  console.log('After:', after);
} finally {
  await prisma.$disconnect();
}
