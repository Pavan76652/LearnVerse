import { existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';

const gitDir = join(process.cwd(), '.git');

if (existsSync(gitDir)) {
  execSync('husky', { stdio: 'inherit' });
}
