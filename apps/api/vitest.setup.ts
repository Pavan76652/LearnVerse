import { config } from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
config({ path: resolve(rootDir, '.env') });

process.env.NODE_ENV ??= 'test';
process.env.DATABASE_URL ??=
  'postgresql://learnverse:learnverse@localhost:5432/learnverse?schema=public';
process.env.JWT_ACCESS_SECRET ??= 'test-access-secret-minimum-32-characters-long';
process.env.JWT_REFRESH_SECRET ??= 'test-refresh-secret-minimum-32-characters-long';
process.env.AI_SERVICE_SECRET ??= 'test-ai-service-secret-min-16';
