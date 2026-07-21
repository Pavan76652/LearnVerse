import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPython36Curriculum } from '../src/builder-v36.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const outDir = resolve(root, 'apps/api/prisma/data/curriculum');
const outFile = resolve(outDir, 'python-complete.json');

mkdirSync(outDir, { recursive: true });

const curriculum = buildPython36Curriculum();
writeFileSync(outFile, JSON.stringify(curriculum, null, 2), 'utf-8');

console.log(`Exported ${curriculum.totalLessons} lessons across ${curriculum.totalModules} modules to ${outFile}`);
