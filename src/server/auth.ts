import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { pool } from './db.js';
import { GameError, text, tx } from './character.js';

const SECRET = loadSecret();
function loadSecret() {
  const secret = process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === 'production') {
    if (!secret || secret.length < 32 || secret === 'dev-secret-change-me') throw new Error('AUTH_SECRET must be set to at least 32 random characters');
    return secret;
  }
  if (secret) return secret;
  console.warn('[auth] AUTH_SECRET is not set: using a random one, all logins end when the server restarts');
  return crypto.randomBytes(32).toString('hex');
}

// Async scrypt runs in the thread pool; scryptSync froze every player for ~60 ms per login.
const scrypt = promisify(crypto.scrypt) as (pw: string, salt: string, len: number) => Promise<Buffer>;
async function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${(await scrypt(pw, salt, 64)).toString('hex')}`;
}
async function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(':');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), await scrypt(pw, salt, 64));
}
const DUMMY_HASH = await hashPassword(crypto.randomUUID());

const sign = (payload: string) => crypto.createHmac('sha256', SECRET).update(payload).digest();
export function signToken(userId: string) {
  const payload = Buffer.from(JSON.stringify({ sub: userId, exp: Date.now() + 7 * 86400000 })).toString('base64url');
  return `${payload}.${sign(payload).toString('base64url')}`;
}
export function verifyToken(token: string): string | null {
  const [payload, sig] = String(token || '').split('.');
  if (!payload || !sig) return null;
  const given = Buffer.from(sig, 'base64url');
  const expected = sign(payload);
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
  return data.exp < Date.now() ? null : data.sub;
}
export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  const userId = verifyToken(String(req.headers.authorization || '').replace('Bearer ', ''));
  if (!userId) throw new GameError('Phiên đăng nhập không hợp lệ hoặc đã hết hạn', 401);
  (req as any).userId = userId;
  next();
}

// shortcut: counters live in memory and use req.ip, use Redis when running more than one server process.
const attempts = new Map<string, { count: number; resetAt: number }>();
setInterval(() => { for (const [k, v] of attempts) if (v.resetAt < Date.now()) attempts.delete(k); }, 60_000).unref();
function limit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  let entry = attempts.get(key);
  if (!entry || entry.resetAt < now) attempts.set(key, entry = { count: 0, resetAt: now + windowMs });
  if (++entry.count > max) throw new GameError('Thử quá nhiều lần, vui lòng đợi ít phút', 429);
}
const WINDOW = 15 * 60_000;

function credentials(body: any) {
  const email = text(body?.email, 'Email', 254, 3).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new GameError('Email không hợp lệ');
  const password = body?.password;
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) throw new GameError('Mật khẩu phải dài 8–128 ký tự');
  return { email, password };
}
const conflict = (message: string) => (e: any) => { throw e?.code === '23505' || /unique|duplicate/i.test(e?.message) ? new GameError(message, 409) : e; };

export const authRouter = Router();
authRouter.post('/register', async (req, res) => {
  const { email, password } = credentials(req.body);
  limit(`signup|${req.ip}`, 100, WINDOW);
  const r = await pool.query('insert into users(email,password_hash) values($1,$2) returning id,email,is_guest', [email, await hashPassword(password)])
    .catch(conflict('Email đã được đăng ký'));
  res.status(201).json({ token: signToken(r.rows[0].id), user: r.rows[0] });
});
authRouter.post('/login', async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '').slice(0, 128);
  const key = `login|${req.ip}|${email}`;
  limit(`login|${req.ip}`, 100, WINDOW);
  limit(key, 10, WINDOW);
  const u = (await pool.query('select id,email,is_guest,password_hash from users where email=$1', [email])).rows[0];
  // Hash even for unknown emails so response time does not reveal which ones exist.
  const ok = await verifyPassword(password, u?.password_hash ?? DUMMY_HASH);
  if (!u?.password_hash || !ok) throw new GameError('Email hoặc mật khẩu không đúng', 401);
  attempts.delete(key);
  res.json({ token: signToken(u.id), user: { id: u.id, email: u.email, is_guest: u.is_guest } });
});
authRouter.post('/guest', async (req, res) => {
  limit(`signup|${req.ip}`, 100, WINDOW);
  const r = await pool.query('insert into users(is_guest) values(true) returning id,is_guest');
  res.status(201).json({ token: signToken(r.rows[0].id), user: r.rows[0] });
});
authRouter.post('/upgrade', authMiddleware, async (req, res) => {
  const { email, password } = credentials(req.body);
  const r = await pool.query('update users set email=$1,password_hash=$2,is_guest=false where id=$3 and is_guest returning id,email,is_guest',
    [email, await hashPassword(password), (req as any).userId]).catch(conflict('Email đã được đăng ký'));
  if (!r.rows[0]) throw new GameError('Chỉ tài khoản khách mới nâng cấp được', 403);
  res.json({ user: r.rows[0] });
});

const WEAPONS = ['Kiếm', 'Đao', 'Thương', 'Trượng', 'Quyền', 'Cung', 'Quạt', 'Bút'];
authRouter.post('/character', authMiddleware, async (req, res) => {
  const userId = (req as any).userId;
  const { gender, weapon } = req.body ?? {};
  const name = text(req.body?.name, 'Tên', 24, 2);
  if (!/^[\p{L}\p{M}\p{N} _-]+$/u.test(name)) throw new GameError('Tên chỉ gồm chữ, số, dấu cách, _ và -');
  const g = gender === 'male' ? 'nam' : gender === 'female' ? 'nữ' : gender;
  if (!['nam', 'nữ'].includes(g)) throw new GameError('Giới tính phải là nam hoặc nữ');
  if (!WEAPONS.includes(weapon)) throw new GameError('Vũ khí phải là một trong: ' + WEAPONS.join(', '));
  const character = await tx(async (client) => {
    // Locking the user row makes "one character per account" hold for simultaneous requests too.
    const user = await client.query('select id from users where id=$1 for update', [userId]);
    if (!user.rows[0]) throw new GameError('Tài khoản không tồn tại', 401);
    if ((await client.query('select id from characters where user_id=$1', [userId])).rows[0]) throw new GameError('Tài khoản đã có nhân vật', 409);
    const r = await client.query('insert into characters(user_id,name,gender,weapon,state) values($1,$2,$3,$4,$5) returning *',
      [userId, name, g, weapon, JSON.stringify({ inventory: { 'Linh Thảo': 1 }, daoAnh: ['Lâm Nghịch', 'Uyển Nhi'] })])
      .catch(conflict('Tên nhân vật đã có người dùng'));
    return r.rows[0];
  });
  res.status(201).json({ character });
});
authRouter.get('/character', authMiddleware, async (req, res) => {
  const userId = (req as any).userId;
  const r = await pool.query('select * from characters where user_id=$1 order by created_at limit 1', [userId]);
  const u = await pool.query('select is_guest from users where id=$1', [userId]);
  res.json({ character: r.rows[0] ?? null, guest: u.rows[0]?.is_guest ?? true });
});
