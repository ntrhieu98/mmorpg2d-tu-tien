import express, { type ErrorRequestHandler } from 'express';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server, matchMaker } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { WorldRoom } from './WorldRoom.js';
import { GameError } from './character.js';
import { healthcheck, ensureSchema } from './db.js';
import { authRouter } from './auth.js';
import { economyRouter } from './economy.js';
import { socialRouter } from './social.js';
import { progressionRouter } from './progression.js';
import { lifeRouter } from './life.js';
import { extrasRouter } from './extras.js';

const app = express();
// Number of reverse proxies in front (Render/Caddy: 1). Wrong values make every player share one login limit.
app.set('trust proxy', Number(process.env.TRUST_PROXY || 0));
app.use(express.json({ limit: '16kb' }));
app.use('/api/auth', authRouter);
app.use('/api/economy', economyRouter);
app.use('/api/social', socialRouter);
app.use('/api/progression', progressionRouter);
app.use('/api/life', lifeRouter);
app.use('/api/extras', extrasRouter);
app.use('/api', () => { throw new GameError('API không tồn tại', 404); });
app.get('/health', async (_req, res) => {
  try { res.json({ ok: true, db: await healthcheck() }); }
  catch (e) { console.error('[health]', e); res.status(503).json({ ok: false, db: false }); }
});
const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
app.use(express.static(distDir));
app.get(/^(?!\/api|\/health).*/, (_req, res) => res.sendFile(path.join(distDir, 'index.html')));
// Express 5 forwards rejected async handlers here, so the routers need no try/catch.
const onError: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) { next(err); return; }
  if (err instanceof GameError) { res.status(err.status).json({ error: err.message }); return; }
  if (err?.code === '22P02') { res.status(400).json({ error: 'Dữ liệu không hợp lệ' }); return; }
  if (err?.code === '23505') { res.status(409).json({ error: 'Dữ liệu đã tồn tại' }); return; }
  if (err?.status >= 400 && err.status < 500) { res.status(err.status).json({ error: 'Yêu cầu không hợp lệ' }); return; }
  console.error('[api]', err);
  res.status(500).json({ error: 'Lỗi máy chủ, hãy thử lại' });
};
app.use(onError);
const httpServer = createServer(app);
const gameServer = new Server({ transport: new WebSocketTransport({ server: httpServer }) });
gameServer.define('world', WorldRoom);
// Colyseus allows every origin on every route by default. The client is always served from the same origin
// (Vite proxies in development), so no CORS headers are sent.
Object.assign(matchMaker.controller, { DEFAULT_CORS_HEADERS: {}, getCorsHeaders: () => ({}) });
const port = Number(process.env.PORT || 2567);
await ensureSchema();
await gameServer.listen(port);
console.log(`Cửu Tiêu Tiên Cảnh Colyseus server: http://localhost:${port}`);
