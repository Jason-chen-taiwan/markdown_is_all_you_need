import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema.js';

let db: ReturnType<typeof drizzle<typeof schema>> | null = null;
let pool: pg.Pool | null = null;

export function getDb() {
  if (!db) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is required for postgres storage');
    }

    pool = new pg.Pool({ connectionString });
    db = drizzle(pool, { schema });
  }
  return db;
}

export async function closeDb() {
  await pool?.end();
  pool = null;
  db = null;
}

export { schema };
