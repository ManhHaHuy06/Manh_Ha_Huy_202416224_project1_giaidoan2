import { required } from './config';
import { createDatabase } from './database';

async function migrate() {
  const db = await createDatabase(required('DATABASE_URL')).initialize();
  try {
    const applied = await db.runMigrations();
    console.log(`Migrations applied: ${applied.length}`);
  } finally {
    await db.destroy();
  }
}

void migrate().catch(() => {
  console.error('Không thể áp dụng migration PostgreSQL.');
  process.exitCode = 1;
});
