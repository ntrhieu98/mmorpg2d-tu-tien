import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// bigint (oid 20) arrives as a string by default, which turns "50" + 25 into "5025".
pg.types.setTypeParser(20, Number);

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
// Without a listener, a dropped idle connection would crash the whole server.
pool.on('error', (e) => console.error('[db] idle client error:', e.message));

const configured = () => Boolean(process.env.DATABASE_URL);
export async function healthcheck() {
  if (!configured()) return { ok: false, reason: 'DATABASE_URL not set' };
  await pool.query('select 1');
  return { ok: true };
}

// schema.sql is idempotent, so it runs on every start and also upgrades an older database.
// The create extension line is dropped: gen_random_uuid() is built in since PostgreSQL 13.
export async function ensureSchema(retries = 10) {
  if (!configured()) return { skipped: true };
  const here = path.dirname(fileURLToPath(import.meta.url));
  const file = [path.join(process.cwd(), 'db', 'schema.sql'), path.join(here, '..', 'db', 'schema.sql'), path.join(here, '..', '..', 'db', 'schema.sql')]
    .find((c) => fs.existsSync(c));
  if (!file) throw new Error('db/schema.sql not found');
  const sql = fs.readFileSync(file, 'utf8').replace(/create extension[^;]+;/i, '');
  for (let attempt = 1; ; attempt++) {
    try {
      await pool.query(sql);
      return { ok: true, attempt };
    } catch (e) {
      if (attempt >= retries) throw e;
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}
