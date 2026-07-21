/**
 * Starts an embedded PostgreSQL for local development when Docker/system Postgres
 * is unavailable. Data is stored under apps/api/.embedded-pg
 */
import EmbeddedPostgres from 'embedded-postgres';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../.embedded-pg');
const port = Number(process.env.EMBEDDED_PG_PORT ?? 5432);

mkdirSync(dataDir, { recursive: true });

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: 'learnverse',
  password: 'learnverse',
  port,
  persistent: true,
  onLog: (message) => console.log('[embedded-pg]', message),
  onError: (message) => console.error('[embedded-pg]', message),
});

async function main() {
  console.log(`Starting embedded PostgreSQL in ${dataDir} on port ${port}...`);
  const alreadyInitialized = existsSync(path.join(dataDir, 'PG_VERSION'));
  if (!alreadyInitialized) {
    await pg.initialise();
  } else {
    console.log('Existing data directory detected — skipping initdb');
  }
  await pg.start();
  try {
    await pg.createDatabase('learnverse');
    console.log('Database "learnverse" ready');
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/already exists/i.test(message)) {
      console.log('Database "learnverse" already exists');
    } else {
      console.warn('createDatabase note:', message);
    }
  }
  console.log(`Embedded PostgreSQL listening on localhost:${port}`);
  console.log('Keep this process running while using the API.');

  const shutdown = async () => {
    console.log('Stopping embedded PostgreSQL...');
    await pg.stop();
    process.exit(0);
  };
  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
