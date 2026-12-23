// Boots the built server against a throwaway database on a real PostgreSQL, because row locks
// and transactions are exactly what these tests check.
import crypto from 'node:crypto';
import net from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import pg from 'pg';

const ADMIN_URL = process.env.TEST_DATABASE_URL || 'postgres://cuutieu:cuutieu_dev@127.0.0.1:5432/cuutieu';
// TEST_DIST lets the same tests run against another build, for example the code before the fixes.
const DIST = path.resolve(process.env.TEST_DIST || 'dist-server');

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function waitFor(cond, label, timeoutMs = 5000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const v = await cond();
    if (v) return v;
    await sleep(25);
  }
  throw new Error(`timeout waiting for: ${label}`);
}

export async function boot() {
  const name = 'cttc_test_' + crypto.randomBytes(6).toString('hex');
  const admin = new pg.Client({ connectionString: ADMIN_URL });
  await admin.connect().catch((e) => {
    throw new Error(`Cần PostgreSQL để chạy test (docker compose up -d postgres, hoặc đặt TEST_DATABASE_URL): ${e.message}`);
  });
  await admin.query(`create database ${name}`);
  const url = new URL(ADMIN_URL); url.pathname = '/' + name;
  const port = await new Promise((resolve) => {
    const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); });
  });
  Object.assign(process.env, { DATABASE_URL: url.href, PORT: String(port), AUTH_SECRET: 'test-only-secret-that-is-long-enough-0123456789' });
  const { pool } = await import(pathToFileURL(path.join(DIST, 'db.js')).href);
  await import(pathToFileURL(path.join(DIST, 'index.js')).href);
  /** Drops the database. Not a hook here because load.mjs is a plain script without node:test. */
  const close = async () => { await admin.query(`drop database ${name} with (force)`); await admin.end(); };

  const call = async (method, route, token, body) => {
    const r = await fetch(`http://127.0.0.1:${port}${route}`, {
      method, body: body === undefined ? undefined : JSON.stringify(body),
      headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) },
    });
    return { status: r.status, data: await r.json().catch(() => ({})) };
  };
  const post = (route, token, body = {}) => call('POST', route, token, body);
  const get = (route, token) => call('GET', route, token);
  let n = 0;
  /** A guest with a character; `set` writes columns directly, `state` replaces the state column. */
  const player = async (set = {}, state) => {
    const { data: { token } } = await post('/api/auth/guest');
    const charName = `Hero ${++n}`;
    const made = await post('/api/auth/character', token, { name: charName, gender: 'nam', weapon: 'Kiếm' });
    if (made.status !== 201) throw new Error('character: ' + JSON.stringify(made));
    const cols = { ...set, ...(state ? { state: JSON.stringify(state) } : {}) };
    const keys = Object.keys(cols);
    if (keys.length) await pool.query(`update characters set ${keys.map((k, i) => `${k}=$${i + 2}`).join(',')} where name=$1`, [charName, ...Object.values(cols)]);
    const me = async () => {
      const c = (await pool.query('select * from characters where name=$1', [charName])).rows[0];
      return { ...c, spirit_stones: Number(c.spirit_stones), cultivation: Number(c.cultivation) };
    };
    return { token, name: charName, me, post: (route, body) => post(route, token, body), get: (route) => get(route, token) };
  };
  /** Total spirit stones held by characters: no player action may raise it unless it is meant to. */
  const totalStones = async () => Number((await pool.query('select coalesce(sum(spirit_stones),0) s from characters')).rows[0].s);
  return { port, pool, post, get, player, totalStones, close, ws: `ws://127.0.0.1:${port}` };
}
