import { Router } from 'express';
import type { PoolClient } from 'pg';
import { pool } from './db.js';
import { authMiddleware } from './auth.js';
import { GameError, amount, giveItem, myCharacterId, spendStones, takeItem, text, uuid, withCharacters, withMyCharacter } from './character.js';

// Lock order in every handler: character rows first (sorted by id), then the listing/auction/trade row.
export const economyRouter = Router();
economyRouter.use(authMiddleware);

/** Seller receives 95%; the 5% tax leaves the economy. */
const afterTax = (price: number) => Math.floor(price * 0.95);
const AUCTION_HOURS = 24;

async function row(sql: string, id: string, missing: string, client: Pick<PoolClient, 'query'> = pool as any) {
  const r = await client.query(sql, [id]);
  if (!r.rows[0]) throw new GameError(missing, 404);
  return r.rows[0];
}

// Market
const LISTING = 'select * from market_listings where id=$1 and sold_at is null and cancelled_at is null';
economyRouter.get('/market', async (_req, res) => {
  const r = await pool.query(`select l.id, l.item_name, l.price, l.seller_character_id, c.name as seller_name
    from market_listings l join characters c on c.id = l.seller_character_id
    where l.sold_at is null and l.cancelled_at is null order by l.created_at desc limit 100`);
  res.json({ listings: r.rows });
});
economyRouter.post('/market/list', async (req, res) => {
  const price = amount(req.body?.price);
  const listing = await withMyCharacter(req, async (c, client) => {
    const item = takeItem(c, req.body?.item);
    return (await client.query('insert into market_listings(seller_character_id,item_name,price) values($1,$2,$3) returning *', [c.id, item, price])).rows[0];
  });
  res.status(201).json({ listing });
});
economyRouter.post('/market/buy', async (req, res) => {
  const id = uuid(req.body?.id);
  const me = await myCharacterId((req as any).userId);
  const { seller_character_id: sellerId } = await row(LISTING, id, 'Món hàng không còn trên chợ');
  if (sellerId === me) throw new GameError('Không thể tự mua hàng của mình');
  await withCharacters([me, sellerId], async (chars, client) => {
    const listing = await row(`${LISTING} for update`, id, 'Món hàng không còn trên chợ', client);
    spendStones(chars.get(me)!, listing.price);
    giveItem(chars.get(me)!, listing.item_name);
    chars.get(sellerId)!.spirit_stones += afterTax(listing.price);
    await client.query('update market_listings set sold_at=now() where id=$1', [id]);
  });
  res.json({ ok: true });
});
economyRouter.post('/market/cancel', async (req, res) => {
  const id = uuid(req.body?.id);
  await withMyCharacter(req, async (c, client) => {
    const listing = await row(`${LISTING} for update`, id, 'Món hàng không còn trên chợ', client);
    if (listing.seller_character_id !== c.id) throw new GameError('Đây không phải hàng của bạn', 403);
    giveItem(c, listing.item_name);
    await client.query('update market_listings set cancelled_at=now() where id=$1', [id]);
  });
  res.json({ ok: true });
});

// Auction
const AUCTION = 'select * from auctions where id=$1 and closed_at is null';
async function settleAuction(id: string, onlyIfExpired: boolean, requesterId?: string) {
  const a = await row(AUCTION, id, 'Phiên đấu giá không còn mở');
  const parties = [a.seller_character_id, a.highest_bidder_id].filter(Boolean);
  await withCharacters(parties, async (chars, client) => {
    const locked = await row(`${AUCTION} for update`, id, 'Phiên đấu giá không còn mở', client);
    const winnerId = locked.highest_bidder_id;
    if (winnerId && !chars.has(winnerId)) throw new GameError('Vừa có người trả giá mới, hãy thử lại', 409);
    const expired = new Date(locked.ends_at).getTime() <= Date.now();
    if (!expired && (onlyIfExpired || locked.seller_character_id !== requesterId)) throw new GameError('Chỉ người bán được chốt phiên trước giờ kết thúc', 403);
    const seller = chars.get(locked.seller_character_id)!;
    if (winnerId) {
      giveItem(chars.get(winnerId)!, locked.item_name);
      seller.spirit_stones += afterTax(locked.current_bid);
    } else giveItem(seller, locked.item_name);
    await client.query('update auctions set closed_at=now() where id=$1', [id]);
  });
}
economyRouter.get('/auctions', async (_req, res) => {
  // shortcut: expired auctions settle when someone opens the list, use a scheduled job if that is too late.
  const expired = await pool.query('select id from auctions where closed_at is null and ends_at <= now() limit 20');
  for (const { id } of expired.rows) {
    await settleAuction(id, true).catch((e) => { if (!(e instanceof GameError)) console.error('[auction] settle failed:', id, e); });
  }
  const r = await pool.query(`select a.id, a.item_name, a.current_bid, a.seller_character_id, a.highest_bidder_id, a.ends_at, c.name as seller_name
    from auctions a join characters c on c.id = a.seller_character_id
    where a.closed_at is null order by a.ends_at limit 100`);
  res.json({ auctions: r.rows });
});
economyRouter.post('/auction/create', async (req, res) => {
  const startPrice = amount(req.body?.startPrice ?? 50);
  const auction = await withMyCharacter(req, async (c, client) => {
    const item = takeItem(c, req.body?.item);
    return (await client.query('insert into auctions(seller_character_id,item_name,current_bid,ends_at) values($1,$2,$3,$4) returning *',
      [c.id, item, startPrice, new Date(Date.now() + AUCTION_HOURS * 3600_000)])).rows[0];
  });
  res.status(201).json({ auction });
});
economyRouter.post('/auction/bid', async (req, res) => {
  const id = uuid(req.body?.id);
  const bid = amount(req.body?.amount);
  const me = await myCharacterId((req as any).userId);
  const seen = await row(AUCTION, id, 'Phiên đấu giá không còn mở');
  if (seen.seller_character_id === me) throw new GameError('Không thể tự trả giá hàng của mình');
  await withCharacters([me, seen.highest_bidder_id].filter(Boolean), async (chars, client) => {
    const a = await row(`${AUCTION} for update`, id, 'Phiên đấu giá không còn mở', client);
    if (new Date(a.ends_at).getTime() <= Date.now()) throw new GameError('Phiên đấu giá đã kết thúc');
    if (bid <= a.current_bid) throw new GameError(`Phải trả cao hơn ${a.current_bid} linh thạch`);
    if (a.highest_bidder_id && !chars.has(a.highest_bidder_id)) throw new GameError('Vừa có người trả giá mới, hãy thử lại', 409);
    // Refund first: when raising your own bid, only the difference is needed.
    if (a.highest_bidder_id) chars.get(a.highest_bidder_id)!.spirit_stones += a.current_bid;
    spendStones(chars.get(me)!, bid);
    await client.query('update auctions set current_bid=$1,highest_bidder_id=$2 where id=$3', [bid, me, id]);
  });
  res.json({ ok: true });
});
economyRouter.post('/auction/close', async (req, res) => {
  await settleAuction(uuid(req.body?.id), false, await myCharacterId((req as any).userId));
  res.json({ ok: true });
});

// Direct trade: the item is taken from the seller while the offer is open.
const TRADE = "select * from trades where id=$1 and status='pending'";
economyRouter.get('/trades', async (req, res) => {
  const me = await myCharacterId((req as any).userId);
  const r = await pool.query(`select t.id, t.item_name, t.price, t.buyer_name, t.seller_character_id, s.name as seller_name
    from trades t join characters s on s.id = t.seller_character_id join characters m on m.id = $1
    where t.status='pending' and (t.seller_character_id = $1 or t.buyer_name = m.name) order by t.created_at desc limit 50`, [me]);
  res.json({ trades: r.rows });
});
economyRouter.post('/trade/offer', async (req, res) => {
  const price = amount(req.body?.price, 0);
  const to = text(req.body?.to, 'Tên người nhận', 24);
  const trade = await withMyCharacter(req, async (c, client) => {
    if (to === c.name) throw new GameError('Không thể giao dịch với chính mình');
    if (!(await client.query('select id from characters where name=$1', [to])).rows[0]) throw new GameError(`Không có nhân vật tên ${to}`, 404);
    const item = takeItem(c, req.body?.item);
    return (await client.query('insert into trades(seller_character_id,buyer_name,item_name,price) values($1,$2,$3,$4) returning *', [c.id, to, item, price])).rows[0];
  });
  res.status(201).json({ trade });
});
economyRouter.post('/trade/accept', async (req, res) => {
  const id = uuid(req.body?.id);
  const me = await myCharacterId((req as any).userId);
  const { seller_character_id: sellerId } = await row(TRADE, id, 'Giao dịch không còn hiệu lực');
  if (sellerId === me) throw new GameError('Không thể giao dịch với chính mình');
  const out = await withCharacters([me, sellerId], async (chars, client) => {
    const t = await row(`${TRADE} for update`, id, 'Giao dịch không còn hiệu lực', client);
    const buyer = chars.get(me)!;
    if (buyer.name !== t.buyer_name) throw new GameError('Giao dịch này dành cho người khác', 403);
    const sellerReceived = afterTax(t.price);
    spendStones(buyer, t.price);
    giveItem(buyer, t.item_name);
    chars.get(sellerId)!.spirit_stones += sellerReceived;
    await client.query("update trades set status='done' where id=$1", [id]);
    return { price: t.price, tax: t.price - sellerReceived, sellerReceived };
  });
  res.json({ ok: true, ...out });
});
/** The seller withdraws or the buyer declines; either way the item returns to the seller. */
economyRouter.post('/trade/cancel', async (req, res) => {
  const id = uuid(req.body?.id);
  const me = await myCharacterId((req as any).userId);
  const { seller_character_id: sellerId } = await row(TRADE, id, 'Giao dịch không còn hiệu lực');
  await withCharacters([me, sellerId], async (chars, client) => {
    const t = await row(`${TRADE} for update`, id, 'Giao dịch không còn hiệu lực', client);
    if (me !== sellerId && chars.get(me)!.name !== t.buyer_name) throw new GameError('Giao dịch này không liên quan tới bạn', 403);
    giveItem(chars.get(sellerId)!, t.item_name);
    await client.query("update trades set status='cancelled' where id=$1", [id]);
  });
  res.json({ ok: true });
});
