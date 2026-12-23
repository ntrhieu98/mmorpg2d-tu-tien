// One test per finding of the review; each failed on the code before the fixes (see FIXES.md).
import assert from 'node:assert';
import { after, test } from 'node:test';
import { Client } from '@colyseus/sdk';
import { boot, sleep, waitFor } from './helpers.mjs';

const { pool, get, post, player, totalStones, ws, close } = await boot();
after(close);
const herbs = (n) => ({ inventory: { 'Linh Thảo': n } });
async function enter(p) {
  const room = await new Client(ws).joinOrCreate('world', { token: p.token });
  for (const type of ['vfx', 'toast', 'chat', 'syncState']) room.onMessage(type, () => {});
  const self = () => room.state?.players?.get(room.sessionId);
  await waitFor(self, 'join');
  return { room, self };
}

test('review findings', async (t) => {
  await t.test('1. negative auction price and bid are refused', async () => {
    const [a, b] = [await player({}, herbs(3)), await player({ spirit_stones: 100 })];
    const before = await totalStones();
    assert.equal((await a.post('/api/economy/auction/create', { item: 'Linh Thảo', startPrice: -1000 })).status, 400);
    const { data: { auction } } = await a.post('/api/economy/auction/create', { item: 'Linh Thảo', startPrice: 10 });
    assert.equal((await b.post('/api/economy/auction/bid', { id: auction.id, amount: -500 })).status, 400);
    assert.equal(await totalStones(), before);
  });

  await t.test('2. buying your own listing is refused', async () => {
    const a = await player({ spirit_stones: 1000 }, herbs(1));
    const { data: { listing } } = await a.post('/api/economy/market/list', { item: 'Linh Thảo', price: 500 });
    assert.equal((await a.post('/api/economy/market/buy', { id: listing.id })).status, 400);
    assert.equal((await a.me()).spirit_stones, 1000);
  });

  await t.test('3. trading with yourself is refused', async () => {
    const a = await player({ spirit_stones: 1000 }, herbs(1));
    assert.equal((await a.post('/api/economy/trade/offer', { item: 'Linh Thảo', to: a.name, price: 500 })).status, 400);
    assert.equal((await a.me()).spirit_stones, 1000);
  });

  await t.test('4. mail money arrives exactly once, unknown recipients are refused', async () => {
    const [a, b] = [await player({ spirit_stones: 100 }), await player({ spirit_stones: 0 })];
    assert.equal((await a.post('/api/extras/mail/send', { to: 'Không Tồn Tại', body: 'x', stones: 10 })).status, 404);
    assert.equal((await a.post('/api/extras/mail/send', { to: b.name, body: 'x', stones: 40 })).status, 201);
    const { data } = await b.get('/api/extras/mail');
    assert.equal((await b.post('/api/extras/mail/claim', { id: data.mails[0].id })).status, 200);
    assert.notEqual((await b.post('/api/extras/mail/claim', { id: data.mails[0].id })).status, 200);
    assert.deepEqual([(await a.me()).spirit_stones, (await b.me()).spirit_stones], [60, 40]);
  });

  await t.test('5. a daily quest can be claimed once its progress is reached', async () => {
    const a = await player();
    assert.equal((await a.post('/api/extras/quests/claim', { kind: 'daily' })).status, 400);
    await a.get('/api/extras/quests'); // the first look of the day fixes the starting point
    const { state } = await a.me();
    state.stats = { kills: 500, herbs: 500 };
    await pool.query('update characters set state=$1 where name=$2', [JSON.stringify(state), a.name]);
    const claimed = await a.post('/api/extras/quests/claim', { kind: 'daily' });
    assert.equal(claimed.status, 200, JSON.stringify(claimed.data));
    assert.notEqual((await a.post('/api/extras/quests/claim', { kind: 'daily' })).status, 200);
  });

  await t.test('6. a breakthrough while online survives the room save', async () => {
    const a = await player({ layer: 15, cultivation: 100000, spirit_stones: 100000 });
    const { room, self } = await enter(a);
    const random = Math.random; Math.random = () => 0; // the server runs in this process: force success
    const r = await a.post('/api/progression/tribulation');
    Math.random = random;
    assert.equal(r.status, 200, JSON.stringify(r.data));
    await waitFor(() => self().realm === 'Trúc Cơ', 'the room adopts the new realm', 2000).catch(() => {});
    await room.leave(); await sleep(500);
    const c = await a.me();
    assert.equal(c.realm, 'Trúc Cơ');
    assert.ok(c.cultivation < 100000, 'the price stays paid');
  });

  await t.test('8. upgrade needs a real password and only works for guests', async () => {
    const { data: { token } } = await post('/api/auth/guest');
    const email = `u${Date.now()}@example.test`;
    assert.equal((await post('/api/auth/upgrade', token, { email, password: 'x' })).status, 400);
    assert.equal((await post('/api/auth/upgrade', token, { email, password: 'long enough 1' })).status, 200);
    assert.equal((await get('/api/auth/character', token)).data.guest, false);
    assert.equal((await post('/api/auth/upgrade', token, { email: 'b' + email, password: 'long enough 2' })).status, 403);
    assert.equal((await post('/api/auth/login', undefined, { email, password: 'long enough 1' })).status, 200);
  });

  await t.test('8b. repeated wrong passwords are throttled', async () => {
    const codes = [];
    for (let i = 0; i < 12; i++) codes.push((await post('/api/auth/login', undefined, { email: 'nobody@example.test', password: 'wrong-pass' })).status);
    assert.equal(codes[0], 401);
    assert.equal(codes.at(-1), 429);
  });

  await t.test('9. gathering has a cooldown', async () => {
    const a = await player();
    const codes = [];
    for (let i = 0; i < 5; i++) codes.push((await a.post('/api/extras/gather/herb')).status);
    assert.deepEqual(codes, [200, 429, 429, 429, 429]);
  });

  await t.test('9b. reading the story does not make the room push a sync, claiming money does', async () => {
    // The client answers every syncState with GET /story, so a push here loops forever.
    const a = await player(), b = await player({ spirit_stones: 100 });
    const { room } = await enter(a);
    let syncs = 0;
    room.onMessage('syncState', () => { syncs++; });
    assert.equal((await a.get('/api/progression/story')).status, 200);
    await sleep(200);
    assert.equal(syncs, 0);
    await b.post('/api/extras/mail/send', { to: a.name, body: 'x', stones: 40 });
    const { data } = await a.get('/api/extras/mail');
    assert.equal((await a.post('/api/extras/mail/claim', { id: data.mails[0].id })).status, 200);
    await waitFor(() => syncs === 1, 'sync after claim');
    await room.leave();
  });

  await t.test('10. keys inherited from Object are not game data', async () => {
    const a = await player({ spirit_stones: 1000 });
    assert.equal((await a.post('/api/extras/cultivation/hoapham', { experience: 'constructor' })).status, 400);
    assert.equal((await a.post('/api/extras/equipment/craft', { slot: 'constructor' })).status, 400);
  });
});
