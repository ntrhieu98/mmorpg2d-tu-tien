import type { Request } from 'express';
import type { PoolClient } from 'pg';
import { pool } from './db.js';

/** An error whose message is safe to show to the player. Everything else becomes a generic 500. */
export class GameError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

export interface Character {
  id: string; user_id: string; name: string; gender: string; weapon: string;
  map: string; x: number; y: number; realm: string; layer: number;
  cultivation: number; spirit_stones: number; state: any;
}

/**
 * Hooks of characters currently in the world, by character id. REST calls flush the room's unsaved
 * gains before reading the row and make the room reload it afterwards, so neither overwrites the other.
 * shortcut: works for one server process, move to Redis pub/sub when running more than one.
 */
export const onlineCharacters = new Map<string, { flush(): Promise<void>; reload(): Promise<void>; heal(): void; isFull(): boolean }>();

export async function tx<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const out = await fn(client);
    await client.query('commit');
    return out;
  } catch (e) {
    await client.query('rollback');
    throw e;
  } finally { client.release(); }
}

/** Day and ISO-week stamps in Vietnam time, so quests reset at local midnight / Monday. */
export function periodStamps(now = Date.now()) {
  const d = new Date(now + 7 * 3600_000);
  const day = d.toISOString().slice(0, 10);
  const thursday = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 4 - (d.getUTCDay() || 7)));
  const week = Math.ceil(((thursday.getTime() - Date.UTC(thursday.getUTCFullYear(), 0, 1)) / 86400_000 + 1) / 7);
  return { daily: day, weekly: `${thursday.getUTCFullYear()}-W${String(week).padStart(2, '0')}` };
}

/** Fills missing state keys and starts a new quest period (baseline = counters at that moment). */
export function withDefaults(c: Character): Character {
  const s = (c.state ??= {});
  for (const key of ['inventory', 'stats', 'quests', 'cooldowns']) s[key] ??= {};
  for (const key of ['titles', 'mounts', 'wings', 'friends', 'origins', 'hoaPhamDone']) s[key] ??= [];
  s.equipment ??= {
    weapon: { name: 'Thanh Phong Kiếm', grade: 'Phàm Khí', plus: 0, atk: 5 },
    armor: { name: 'Thanh Sam Giáp', grade: 'Phàm Khí', plus: 0, hp: 20 },
    boots: { name: 'Linh Phong Ngoa', grade: 'Phàm Khí', plus: 0 },
    ring: { name: 'Ngưng Khí Giới', grade: 'Phàm Khí', plus: 0, atk: 2 },
  };
  s.daoAnh ??= ['Lâm Nghịch', 'Uyển Nhi'];
  s.story ??= { chapter: 1 };
  s.beasts ??= [
    { name: 'Văn Thú', stage: 'Ấu niên', level: 1, intimacy: 20 },
    { name: 'Lôi Oa', stage: 'Ấu niên', level: 1, intimacy: 10 },
  ];
  s.activeBeast ??= 'Văn Thú';
  s.cave ??= { level: 1, plots: [null, null, null, null] };
  s.stats.kills ??= 0; s.stats.herbs ??= 0;
  const stamps = periodStamps();
  for (const kind of ['daily', 'weekly'] as const) {
    if (s.quests[kind]?.stamp !== stamps[kind]) {
      s.quests[kind] = { stamp: stamps[kind], kills: s.stats.kills, herbs: s.stats.herbs, claimed: false };
    }
  }
  return c;
}

export async function myCharacterId(userId: string): Promise<string> {
  const { rows } = await pool.query('select id from characters where user_id=$1 order by created_at limit 1', [userId]);
  if (!rows[0]) throw new GameError('Chưa có nhân vật', 404);
  return rows[0].id;
}

/** Locks rows in id order so two concurrent transfers cannot deadlock. */
export async function lockCharacters(client: PoolClient, ids: string[]): Promise<Map<string, Character>> {
  const found = new Map<string, Character>();
  for (const id of [...new Set(ids)].sort()) {
    const { rows } = await client.query('select * from characters where id=$1 for update', [id]);
    if (!rows[0]) throw new GameError('Không tìm thấy nhân vật', 404);
    found.set(id, withDefaults(rows[0]));
  }
  return found;
}

/** Only call with a row obtained from lockCharacters in the same transaction. */
export async function saveCharacter(client: PoolClient, c: Character) {
  await client.query(
    'update characters set realm=$1,layer=$2,cultivation=$3,spirit_stones=$4,state=$5,updated_at=now() where id=$6',
    [c.realm, c.layer, c.cultivation, c.spirit_stones, JSON.stringify(c.state), c.id]);
}

/** Runs fn with the player's row locked, then saves it. */
export async function withMyCharacter<T>(req: Request, fn: (c: Character, client: PoolClient) => T | Promise<T>): Promise<T> {
  const id = await myCharacterId((req as any).userId);
  return withCharacters([id], async (chars, client) => fn(chars.get(id)!, client));
}

/** Flushes online sessions, locks and saves all given characters, then lets the sessions it changed reload. */
export async function withCharacters<T>(ids: string[], fn: (chars: Map<string, Character>, client: PoolClient) => Promise<T>): Promise<T> {
  for (const id of new Set(ids)) await onlineCharacters.get(id)?.flush();
  // Reads must not trigger a reload: the client answers the room's syncState with GET /story, which would loop.
  const changed: string[] = [];
  const out = await tx(async (client) => {
    const chars = await lockCharacters(client, ids);
    const before = new Map([...chars].map(([id, c]) => [id, JSON.stringify(c)]));
    const result = await fn(chars, client);
    for (const [id, c] of chars) {
      await saveCharacter(client, c);
      if (JSON.stringify(c) !== before.get(id)) changed.push(id);
    }
    return result;
  });
  for (const id of changed) await onlineCharacters.get(id)?.reload();
  return out;
}

export function amount(value: unknown, min = 1): number {
  if (!Number.isSafeInteger(value) || (value as number) < min || (value as number) > 1_000_000_000) {
    throw new GameError(`Số lượng phải là số nguyên từ ${min}`);
  }
  return value as number;
}

export function uuid(value: unknown): string {
  if (typeof value !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) throw new GameError('id không hợp lệ');
  return value.toLowerCase();
}

export function text(value: unknown, label: string, max: number, min = 1): string {
  const s = typeof value === 'string' ? value.normalize('NFC').trim() : '';
  if (s.length < min || s.length > max) throw new GameError(`${label} phải dài ${min}–${max} ký tự`);
  return s;
}

/** Table lookup by client-supplied key that cannot reach Object.prototype. */
export function pick<T>(table: Record<string, T>, key: unknown, label: string): T {
  if (typeof key !== 'string' || !Object.hasOwn(table, key)) throw new GameError(`${label} không hợp lệ`);
  return table[key];
}

export function giveItem(c: Character, item: string, n = 1) {
  c.state.inventory[item] = (c.state.inventory[item] ?? 0) + n;
}

export function takeItem(c: Character, item: unknown, n = 1): string {
  if (typeof item !== 'string' || !Object.hasOwn(c.state.inventory, item) || c.state.inventory[item] < n) {
    throw new GameError(`Không đủ ${typeof item === 'string' ? item.slice(0, 40) : 'vật phẩm'} (cần ${n})`);
  }
  c.state.inventory[item] -= n;
  return item;
}

export function spendStones(c: Character, cost: number) {
  if (c.spirit_stones < cost) throw new GameError(`Không đủ linh thạch (cần ${cost})`);
  c.spirit_stones -= cost;
}

export const season = () => ['Xuân', 'Hạ', 'Thu', 'Đông'][Math.floor(Date.now() / (7 * 86400_000)) % 4];

/** Throws while the named action is cooling down, otherwise starts its cooldown. */
export function cooldown(c: Character, action: string, ms: number) {
  const left = (c.state.cooldowns[action] ?? 0) - Date.now();
  if (left > 0) throw new GameError(`Còn ${Math.ceil(left / 1000)} giây mới làm lại được`, 429);
  c.state.cooldowns[action] = Date.now() + ms;
}
