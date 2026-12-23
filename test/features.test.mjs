// The normal path and the main refusal of every other API group and of the room's instanced content.
import assert from 'node:assert';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { after, test } from 'node:test';
import { Client } from '@colyseus/sdk';
import { boot, sleep, waitFor } from './helpers.mjs';

const { pool, port, get, post, player, ws, close } = await boot();
after(close);
const ok = async (promise) => { const r = await promise; assert.ok(r.status < 300, JSON.stringify(r)); return r.data; };
const refused = async (promise, status = 400) => { const r = await promise; assert.equal(r.status, status, JSON.stringify(r)); assert.ok(r.data.error); };
async function enter(token) {
  const room = await new Client(ws).joinOrCreate('world', token ? { token } : { name: 'Lữ khách' });
  const toasts = [];
  for (const type of ['vfx', 'chat', 'syncState']) room.onMessage(type, () => {});
  room.onMessage('toast', (m) => toasts.push(m));
  const self = () => room.state?.players?.get(room.sessionId);
  await waitFor(self, 'join');
  return { room, self, toasts, mobs: () => [...room.state.monsters].filter((m) => m.map.startsWith('bicanh:')) };
}

test('features', async (t) => {
  await t.test('http: health, unknown API, broken JSON and bad ids answer cleanly', async () => {
    assert.equal((await get('/health')).status, 200);
    await refused(get('/api/nope'), 404);
    const r = await fetch(`http://127.0.0.1:${port}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
    assert.equal(r.status, 400);
    const a = await player();
    await refused(a.post('/api/economy/market/buy', { id: 'x' }));
    await refused(get('/api/economy/market'), 401);
    await refused(get('/api/economy/market', 'forged.token'), 401);
  });

  await t.test('http: other sites get no CORS permission', async () => {
    for (const [method, route] of [['GET', '/api/economy/market'], ['POST', '/matchmake/joinOrCreate/world'], ['OPTIONS', '/matchmake/joinOrCreate/world']]) {
      const r = await fetch(`http://127.0.0.1:${port}${route}`, { method, headers: { origin: 'http://other.test' } });
      assert.equal(r.headers.get('access-control-allow-origin'), null, `${method} ${route}`);
    }
  });

  await t.test('auth: production refuses to start without a strong AUTH_SECRET', async () => {
    for (const AUTH_SECRET of ['', 'short']) {
      const env = { ...process.env, NODE_ENV: 'production', AUTH_SECRET, PORT: '0' };
      // Not spawnSync: it would freeze the server in this process and let its idle connections expire.
      const err = await promisify(execFile)(process.execPath, ['dist-server/index.js'], { env, timeout: 10000 }).then(() => null, (e) => e);
      assert.ok(err, 'the server started'); assert.equal(err.signal, null);
      assert.match(err.stderr, /AUTH_SECRET/);
    }
  });

  await t.test('auth: register, login, one character per account, unique names', async () => {
    const body = { email: 'a@example.test', password: 'long enough' };
    await ok(post('/api/auth/register', undefined, body));
    await refused(post('/api/auth/register', undefined, body), 409);
    const { token } = await ok(post('/api/auth/login', undefined, body));
    const hero = { name: 'Độc Nhất', gender: 'female', weapon: 'Thương' };
    await refused(post('/api/auth/character', token, { ...hero, name: '<img src=x>' }));
    await ok(post('/api/auth/character', token, hero));
    await refused(post('/api/auth/character', token, { ...hero, name: 'Khác' }), 409);
    const guest = await ok(post('/api/auth/guest'));
    await refused(post('/api/auth/character', guest.token, hero), 409);
  });

  await t.test('market and auction: cancelling returns the item, an expired auction settles itself', async () => {
    const [a, b] = [await player({}, { inventory: { 'Linh Thảo': 2 } }), await player({ spirit_stones: 100 }, { inventory: {} })];
    const { listing } = await ok(a.post('/api/economy/market/list', { item: 'Linh Thảo', price: 10 }));
    await refused(b.post('/api/economy/market/cancel', { id: listing.id }), 403);
    await ok(a.post('/api/economy/market/cancel', { id: listing.id }));
    await refused(b.post('/api/economy/market/buy', { id: listing.id }), 404);
    assert.equal((await a.me()).state.inventory['Linh Thảo'], 2);
    const { auction } = await ok(a.post('/api/economy/auction/create', { item: 'Linh Thảo', startPrice: 10 }));
    await ok(b.post('/api/economy/auction/bid', { id: auction.id, amount: 40 }));
    await pool.query("update auctions set ends_at = now() - interval '1 minute' where id=$1", [auction.id]);
    await ok(b.get('/api/economy/auctions'));
    assert.equal((await b.me()).state.inventory['Linh Thảo'], 1);
    assert.equal((await b.me()).spirit_stones, 60);
  });

  await t.test('social: sect, guild and party', async () => {
    const [a, b] = [await player({ spirit_stones: 5000 }), await player({ spirit_stones: 100 })];
    await refused(a.post('/api/social/sect/join', { sect: 'Không có' }));
    const { guild } = await ok(a.post('/api/social/guild/create', { name: 'Bang Thử' }));
    await refused(a.post('/api/social/guild/create', { name: 'Bang Hai' }));
    await ok(b.post('/api/social/guild/join', { id: guild.id }));
    await ok(b.post('/api/social/guild/contribute'));
    assert.equal(Number((await pool.query('select fund from guilds where id=$1', [guild.id])).rows[0].fund), 20);
    assert.equal((await b.me()).spirit_stones, 80);
    await ok(b.post('/api/social/guild/leave'));
    const { party } = await ok(a.post('/api/social/party/create'));
    const others = await Promise.all([1, 2, 3, 4, 5, 6].map(() => player()));
    const joins = await Promise.all(others.map((p) => p.post('/api/social/party/join', { id: party.id })));
    assert.equal(joins.filter((r) => r.status === 200).length, 4, 'a party holds 5 including its leader');
  });

  await t.test('progression: story, Đạo Ảnh and tribulation limits', async () => {
    const a = await player({ spirit_stones: 200 });
    await ok(a.post('/api/progression/story/claim'));
    await refused(a.post('/api/progression/story/claim'));
    await refused(a.post('/api/progression/daoanh/unlock', { name: 'Thanh Lôi' })); // story only
    await ok(a.post('/api/progression/daoanh/unlock', { name: 'Tử Mị Nhi' }));
    await ok(a.post('/api/progression/daoanh/activate', { name: 'Tử Mị Nhi' }));
    assert.equal((await a.me()).spirit_stones, 200 + 50 - 160);
    await refused(a.post('/api/progression/tribulation'));
    const top = await player({ realm: 'Đại Thiên Tôn', cultivation: 1e6 });
    await refused(top.post('/api/progression/tribulation'));
  });

  await t.test('life and extras: garden, alchemy, gear, mounts, check-in, leaderboard', async () => {
    const a = await player({ spirit_stones: 100000 }, { inventory: { 'Linh Thảo': 50, 'Linh Ngư': 5 } });
    await ok(a.post('/api/life/cave/plant'));
    await refused(a.post('/api/life/cave/harvest'));
    await ok(a.post('/api/life/alchemy/craft', { pill: 'Ngưng Khí Đan' }));
    await ok(a.post('/api/life/alchemy/use', { pill: 'Ngưng Khí Đan' }));
    assert.equal((await a.me()).cultivation, 50);
    await ok(a.post('/api/life/beasts/feed'));
    await ok(a.post('/api/extras/equipment/enhance', { slot: 'weapon' }));
    await ok(a.post('/api/extras/checkin'));
    await refused(a.post('/api/extras/checkin'));
    const { mounts } = await ok(a.get('/api/extras/mounts'));
    await ok(a.post('/api/extras/mounts/buy', { name: Object.keys(mounts)[0] }));
    assert.ok((await ok(a.get('/api/extras/leaderboard'))).leaderboard.length > 0);
  });

  await t.test('room: realm and gear decide HP, and damage scales with the realm', async () => {
    const a = await player({ realm: 'Kết Đan', x: 1200, y: 650 });
    const { room, self } = await enter(a.token);
    assert.equal(self().maxHp, 288 + 2 * 80 + 20);
    const mob = () => [...room.state.monsters].find((m) => m.id === 'mob-0');
    room.send('skill', 'normal');
    await waitFor(() => !mob().alive, 'one hit kills a level 1 monster');
    await room.leave();
  });

  await t.test('room: dungeon keeps the return point, cleans up and survives a second login', async () => {
    const a = await player({ map: 'sea', x: 500, y: 500, realm: 'Toái Niết' });
    const one = await enter(a.token);
    one.room.send('dungeon', 'enter');
    await waitFor(() => one.mobs().length === 3, 'dungeon monsters');
    one.room.send('dungeon', 'enter');
    one.room.send('dungeon', 'chest');
    await waitFor(() => one.toasts.some((m) => m.includes('Còn 3 quái')), 'the chest stays shut');
    const two = await enter(a.token);
    assert.ok(two.self().map.startsWith('bicanh:'));
    assert.equal(two.mobs().length, 3);
    const target = () => two.mobs().find((m) => m.alive);
    await waitFor(async () => {
      const m = target(); if (!m) return true;
      if (Math.hypot(m.x - two.self().x, m.y - two.self().y) > 100) two.room.send('move', { x: m.x, y: m.y });
      else two.room.send('skill', 'normal');
      await sleep(40);
    }, 'dungeon cleared', 30000);
    two.room.send('dungeon', 'chest');
    await waitFor(async () => (await a.me()).state.inventory['Ngưng Khí Đan'] >= 3, 'the promised pills');
    two.room.send('dungeon', 'leave');
    await waitFor(() => two.self().map === 'sea' && two.mobs().length === 0, 'back at the entrance');
    two.room.send('dungeon', 'enter');
    await waitFor(() => two.toasts.some((m) => m.includes('đang hồi phục')), 'cooldown');
    await two.room.leave();
  });

  await t.test('room: PvP rewards one win per opponent, guests are not saved', async () => {
    const [a, guest] = [await player({ realm: 'Không Kiếp', x: 800, y: 620 }), await enter()];
    const { room, self } = await enter(a.token);
    room.send('pvp', true); guest.room.send('pvp', true);
    await waitFor(() => self().pvp && guest.self().pvp, 'both in PvP');
    const wins = () => guest.toasts.filter((m) => m.includes('thắng luận kiếm')).length;
    for (let i = 1; i <= 2; i++) while (wins() < i) { room.send('skill', 'normal'); await sleep(100); }
    assert.equal(self().honor, 20);
    assert.match(guest.self().name, /^Khách /);
    await room.leave(); await guest.room.leave();
  });
});
