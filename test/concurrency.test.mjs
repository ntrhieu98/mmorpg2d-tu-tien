// Simultaneous requests must never duplicate items or spirit stones.
import assert from 'node:assert';
import { after, test } from 'node:test';
import { Client } from '@colyseus/sdk';
import { boot, sleep, waitFor } from './helpers.mjs';

const { pool, player, totalStones, ws, close } = await boot();
after(close);
const herbs = (n) => ({ inventory: { 'Linh Thảo': n } });
const count = (rs, status) => rs.filter((r) => r.status === status).length;

test('concurrency', async (t) => {
  await t.test('one listing is sold once', async () => {
    const seller = await player({ spirit_stones: 0 }, herbs(1));
    const buyers = await Promise.all([1, 2, 3, 4, 5].map(() => player({ spirit_stones: 1000 }, herbs(0))));
    const { data: { listing } } = await seller.post('/api/economy/market/list', { item: 'Linh Thảo', price: 100 });
    const rs = await Promise.all(buyers.map((b) => b.post('/api/economy/market/buy', { id: listing.id })));
    assert.equal(count(rs, 200), 1);
    const got = await Promise.all(buyers.map((b) => b.me()));
    assert.equal(got.reduce((n, c) => n + (c.state.inventory['Linh Thảo'] || 0), 0), 1);
    assert.equal((await seller.me()).spirit_stones, 95);
  });

  await t.test('the last item cannot be listed twice', async () => {
    const a = await player({}, herbs(1));
    const rs = await Promise.all([1, 2, 3, 4].map(() => a.post('/api/economy/market/list', { item: 'Linh Thảo', price: 5 })));
    assert.equal(count(rs, 201), 1);
  });

  await t.test('one mail is claimed once', async () => {
    const [a, b] = [await player({ spirit_stones: 100 }), await player({ spirit_stones: 0 })];
    await a.post('/api/extras/mail/send', { to: b.name, body: 'x', stones: 100 });
    const { data } = await b.get('/api/extras/mail');
    const rs = await Promise.all([1, 2, 3, 4].map(() => b.post('/api/extras/mail/claim', { id: data.mails[0].id })));
    assert.equal(count(rs, 200), 1);
    assert.equal((await b.me()).spirit_stones, 100);
  });

  await t.test('simultaneous bids refund every loser', async () => {
    const seller = await player({ spirit_stones: 0 }, herbs(1));
    const bidders = await Promise.all([1, 2, 3, 4].map(() => player({ spirit_stones: 1000 })));
    const { data: { auction } } = await seller.post('/api/economy/auction/create', { item: 'Linh Thảo', startPrice: 10 });
    const before = await totalStones();
    await Promise.all(bidders.map((b, i) => b.post('/api/economy/auction/bid', { id: auction.id, amount: 100 + i * 50 })));
    const a = (await pool.query('select * from auctions where id=$1', [auction.id])).rows[0];
    assert.equal(await totalStones(), before - Number(a.current_bid), 'only the leading bid is held');
    assert.equal((await seller.post('/api/economy/auction/close', { id: auction.id })).status, 200);
    assert.equal(await totalStones(), before - Number(a.current_bid) + Math.floor(Number(a.current_bid) * 0.95));
  });

  await t.test('opposite trades between two players do not deadlock', async () => {
    const [a, b] = [await player({ spirit_stones: 500 }, herbs(5)), await player({ spirit_stones: 500 }, herbs(5))];
    const offers = await Promise.all([1, 2, 3].flatMap(() => [
      a.post('/api/economy/trade/offer', { item: 'Linh Thảo', to: b.name, price: 10 }),
      b.post('/api/economy/trade/offer', { item: 'Linh Thảo', to: a.name, price: 10 })]));
    const rs = await Promise.all(offers.map((o, i) => (i % 2 ? a : b).post('/api/economy/trade/accept', { id: o.data.trade.id })));
    assert.equal(count(rs, 200), 6, JSON.stringify(rs));
  });

  await t.test('spending through the API while fighting loses nothing', async () => {
    const a = await player({ x: 1200, y: 650, spirit_stones: 1000 }, { ...herbs(0), bodyStar: 9 });
    const room = await new Client(ws).joinOrCreate('world', { token: a.token });
    for (const type of ['vfx', 'toast', 'chat', 'syncState']) room.onMessage(type, () => {});
    const self = () => room.state?.players?.get(room.sessionId);
    await waitFor(self, 'join');
    room.send('skill', 'normal'); // kills mob-0: +8 stones, not saved yet
    await waitFor(() => self().spiritStones === 1008, 'kill reward');
    const b = await player();
    const rs = await Promise.all([1, 2, 3].map(() => a.post('/api/extras/mail/send', { to: b.name, body: 'x', stones: 100 })));
    assert.equal(count(rs, 201), 3);
    await waitFor(() => self().spiritStones === 708, 'the room follows the API');
    await room.leave(); await sleep(400);
    const c = await a.me();
    assert.deepEqual([c.spirit_stones, c.cultivation, c.state.stats.kills], [708, 35, 1]);
  });
});
