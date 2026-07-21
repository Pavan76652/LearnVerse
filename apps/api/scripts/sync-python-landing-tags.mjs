/**
 * Sync CMS landing tags for python-complete without a full reseed.
 * Safe to run while the API is up.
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

const landingTags = [
  'icon:python',
  'certificate:available',
  'skill:Python syntax & control flow',
  'skill:Data structures',
  'skill:Object-oriented design',
  'skill:Async & concurrency',
  'skill:Testing & architecture',
  'skill:Problem solving',
  'career:Software Engineer',
  'career:Backend Developer',
  'career:Data Analyst',
  'career:Automation Engineer',
  'career:AI / ML Engineer (foundation)',
  'prereq:No prior programming experience required',
  'prereq:A laptop and curiosity',
  'prereq:About 30–60 minutes per focused session',
  'mentorTitle:AI Mentor',
  'mentorBlurb:Get concise explanations, hints, and examples while you learn — without leaving the lesson.',
];

try {
  const course = await prisma.course.findFirst({
    where: { slug: 'python-complete', deletedAt: null },
    select: { id: true, tags: true },
  });
  if (!course) {
    console.error('python-complete not found');
    process.exit(1);
  }
  const tags = [...new Set([...course.tags, ...landingTags])];
  await prisma.course.update({ where: { id: course.id }, data: { tags } });
  console.log('Updated landing tags for python-complete:', tags.length);
} finally {
  await prisma.$disconnect();
}
