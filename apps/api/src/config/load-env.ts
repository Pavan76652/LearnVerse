import { config } from 'dotenv';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const monorepoRoot = resolve(currentDir, '../../../..');
const envPath = resolve(monorepoRoot, '.env');

if (existsSync(envPath)) {
  config({ path: envPath });
} else {
  config();
}
