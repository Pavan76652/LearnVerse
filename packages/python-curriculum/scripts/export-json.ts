import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPythonCurriculum } from '../src/builder.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const outDir = resolve(root, 'apps/api/prisma/data/curriculum');
const outFile = resolve(outDir, 'python-mastery.json');

mkdirSync(outDir, { recursive: true });

const curriculum = buildPythonCurriculum();
writeFileSync(outFile, JSON.stringify(curriculum, null, 2), 'utf-8');

console.log(`Exported ${curriculum.totalLessons} lessons to ${outFile}`);
