import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPythonCurriculum } from '../src/builder.js';
import type { CurriculumLesson, PythonCurriculum } from '../src/types.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const outDir = resolve(root, 'apps/api/prisma/data/curriculum');
const outFile = resolve(outDir, 'python-mastery.md');

function formatLesson(lesson: CurriculumLesson, index: number): string {
  const lines = [
    `### ${index}. ${lesson.title}`,
    '',
    `| Field | Value |`,
    `|-------|-------|`,
    `| **Slug** | \`${lesson.slug}\` |`,
    `| **Difficulty** | ${lesson.difficulty} |`,
    `| **Audience** | ${lesson.audienceLevel} |`,
    `| **Estimated Time** | ${lesson.estimatedMinutes} min |`,
    `| **Content Status** | ${lesson.contentStatus} |`,
    '',
    `**Summary:** ${lesson.summary}`,
    '',
    '**Learning Objectives:**',
    ...lesson.learningObjectives.map((o) => `- ${o}`),
    '',
    '**Prerequisites:**',
    ...(lesson.prerequisites.length > 0
      ? lesson.prerequisites.map((p) => `- ${p}`)
      : ['- None']),
    '',
    '**Skills Gained:**',
    ...lesson.skillsGained.map((s) => `- ${s}`),
    '',
    '**Topics:**',
    ...lesson.topics.map((t) => `- **${t.title}:** ${t.description}`),
    '',
    '**Lesson Components (planned):**',
    `- Mini Quiz: ${lesson.components.miniQuiz.title}`,
    `- Assignment: ${lesson.components.assignment.title}`,
    `- Practice Questions: ${lesson.components.practiceQuestions.title}`,
    `- Mini Project: ${lesson.components.miniProject.title}`,
    `- Interview Questions: ${lesson.components.interviewQuestions.title}`,
    `- Revision Notes: ${lesson.components.revisionNotes.title}`,
    `- Cheat Sheet: ${lesson.components.cheatSheet.title}`,
    `- AI Tutor: ${lesson.components.aiTutorSupport.description}`,
    '',
    '---',
    '',
  ];
  return lines.join('\n');
}

function formatCurriculum(curriculum: PythonCurriculum): string {
  const lines: string[] = [
    `# ${curriculum.title}`,
    '',
    `> ${curriculum.subtitle}`,
    '',
    curriculum.description,
    '',
    '## Course Overview',
    '',
    `| Metric | Value |`,
    `|--------|-------|`,
    `| **Slug** | \`${curriculum.slug}\` |`,
    `| **Version** | ${curriculum.version} |`,
    `| **Total Modules** | ${curriculum.totalModules} |`,
    `| **Total Chapters** | ${curriculum.totalChapters} |`,
    `| **Total Lessons** | ${curriculum.totalLessons} |`,
    `| **Estimated Hours** | ~${Math.round(curriculum.estimatedMinutes / 60)} hours |`,
    `| **Generated** | ${curriculum.generatedAt} |`,
    '',
    '## Audience Path',
    '',
    ...curriculum.audiencePath.map(
      (level, i) => `${i + 1}. **${level.replace(/_/g, ' ')}**`,
    ),
    '',
    '## Course Learning Objectives',
    '',
    ...curriculum.learningObjectives.map((o) => `- ${o}`),
    '',
    '## Tags',
    '',
    curriculum.tags.map((t) => `\`${t}\``).join(' · '),
    '',
    '---',
    '',
  ];

  let lessonIndex = 1;
  for (const module of curriculum.modules) {
    lines.push(`# Module ${module.sortOrder + 1}: ${module.title}`);
    lines.push('');
    lines.push(`**Audience:** ${module.audienceLevel.replace(/_/g, ' ')}`);
    lines.push('');
    lines.push(module.description);
    lines.push('');

    for (const chapter of module.chapters) {
      lines.push(`## Chapter: ${chapter.title}`);
      lines.push('');
      for (const lesson of chapter.lessons) {
        lines.push(formatLesson(lesson, lessonIndex));
        lessonIndex += 1;
      }
    }
  }

  lines.push('');
  lines.push(`*Total lessons: ${curriculum.totalLessons}*`);
  return lines.join('\n');
}

mkdirSync(outDir, { recursive: true });

const curriculum = buildPythonCurriculum();
writeFileSync(outFile, formatCurriculum(curriculum), 'utf-8');

console.log(`Exported ${curriculum.totalLessons} lessons to ${outFile}`);
