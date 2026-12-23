import { Router } from 'express';
import { pool } from './db.js';
import { authMiddleware } from './auth.js';
import { GameError, myCharacterId, periodStamps, spendStones, takeItem, text, tx, uuid, withMyCharacter } from './character.js';

export const socialRouter = Router();
socialRouter.use(authMiddleware);
const SECTS = ['Cửu Tiêu Tông','Huyền Đạo Tông','Vân Thiên Tông','Luyện Hồn Tông','Thiên Cơ Tông'];
const SECT_TASKS_PER_DAY = 20;

// Sect
socialRouter.post('/sect/join', async (req, res) => {
  if (!SECTS.includes(req.body?.sect)) throw new GameError('Tông môn: ' + SECTS.join(', '));
  res.json(await withMyCharacter(req, (c) => {
    if (c.state.sect !== req.body.sect) { c.state.sect = req.body.sect; c.state.sectContribution = 0; }
    return { sect: c.state.sect, contribution: c.state.sectContribution };
  }));
});
socialRouter.post('/sect/task', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    if (!c.state.sect) throw new GameError('Hãy bái nhập tông môn trước');
    const day = periodStamps().daily;
    const tasks = c.state.sectTasks?.day === day ? c.state.sectTasks : { day, count: 0 };
    if (tasks.count >= SECT_TASKS_PER_DAY) throw new GameError(`Mỗi ngày làm tối đa ${SECT_TASKS_PER_DAY} nhiệm vụ tông môn`);
    takeItem(c, 'Linh Thảo', 2);
    c.state.sectTasks = { day, count: tasks.count + 1 };
    c.state.sectContribution = (c.state.sectContribution || 0) + 20;
    c.spirit_stones += 25;
    const rank = c.state.sectContribution >= 100 ? 'Chân truyền' : c.state.sectContribution >= 40 ? 'Nội môn' : 'Ngoại môn';
    return { contribution: c.state.sectContribution, rank, spiritStones: c.spirit_stones };
  }));
});

// Guild
socialRouter.get('/guilds', async (_req, res) => {
  const r = await pool.query('select * from guilds order by level desc, fund desc limit 100');
  res.json({ guilds: r.rows });
});
socialRouter.post('/guild/create', async (req, res) => {
  const name = text(req.body?.name, 'Tên bang', 24, 2);
  const guild = await withMyCharacter(req, async (c, client) => {
    if (c.state.guildId) throw new GameError('Hãy rời bang hiện tại trước');
    if ((await client.query('select id from guilds where name=$1', [name])).rows[0]) throw new GameError('Tên bang đã có người dùng', 409);
    spendStones(c, 50);
    const r = await client.query('insert into guilds(name,leader_character_id) values($1,$2) returning *', [name, c.id]);
    c.state.guildId = r.rows[0].id;
    return r.rows[0];
  });
  res.status(201).json({ guild });
});
socialRouter.post('/guild/join', async (req, res) => {
  const id = uuid(req.body?.id);
  res.json(await withMyCharacter(req, async (c, client) => {
    if (c.state.guildId && c.state.guildId !== id) throw new GameError('Hãy rời bang hiện tại trước');
    const guild = (await client.query('select * from guilds where id=$1', [id])).rows[0];
    if (!guild) throw new GameError('Không tìm thấy bang', 404);
    c.state.guildId = id;
    return { guild };
  }));
});
socialRouter.post('/guild/contribute', async (req, res) => {
  res.json(await withMyCharacter(req, async (c, client) => {
    if (!c.state.guildId) throw new GameError('Chưa vào bang');
    spendStones(c, 20);
    const guild = (await client.query('update guilds set fund=fund+20, level=1+((fund+20)/200) where id=$1 returning *', [c.state.guildId])).rows[0];
    if (!guild) throw new GameError('Không tìm thấy bang', 404);
    return { guild };
  }));
});
socialRouter.post('/guild/leave', async (req, res) => {
  await withMyCharacter(req, async (c, client) => {
    await client.query('update guilds set leader_character_id=null where id=$1 and leader_character_id=$2', [c.state.guildId, c.id]);
    c.state.guildId = null;
  });
  res.json({ ok: true });
});

// Party: one per character, five members at most.
socialRouter.get('/parties', async (_req, res) => {
  const r = await pool.query(`select p.id, array_agg(c.name) as members from parties p
    join party_members pm on pm.party_id=p.id join characters c on c.id=pm.character_id group by p.id limit 100`);
  res.json({ parties: r.rows });
});
const inParty = 'select party_id from party_members where character_id=$1';
socialRouter.post('/party/create', async (req, res) => {
  const party = await withMyCharacter(req, async (c, client) => {
    if ((await client.query(inParty, [c.id])).rows[0]) throw new GameError('Hãy rời tổ đội hiện tại trước', 409);
    const r = await client.query('insert into parties(leader_character_id) values($1) returning *', [c.id]);
    await client.query('insert into party_members(party_id,character_id) values($1,$2)', [r.rows[0].id, c.id]);
    return r.rows[0];
  });
  res.status(201).json({ party });
});
socialRouter.post('/party/join', async (req, res) => {
  const id = uuid(req.body?.id);
  await withMyCharacter(req, async (c, client) => {
    if ((await client.query(inParty, [c.id])).rows[0]) throw new GameError('Hãy rời tổ đội hiện tại trước', 409);
    // Locking the party row keeps the member count correct while several players join.
    if (!(await client.query('select id from parties where id=$1 for update', [id])).rows[0]) throw new GameError('Không tìm thấy tổ đội', 404);
    const members = await client.query('select character_id from party_members where party_id=$1', [id]);
    if (members.rows.length >= 5) throw new GameError('Tổ đội đã đủ 5 người');
    await client.query('insert into party_members(party_id,character_id) values($1,$2)', [id, c.id]);
  });
  res.json({ ok: true });
});
socialRouter.post('/party/leave', async (req, res) => {
  const me = await myCharacterId((req as any).userId);
  await tx(async (client) => {
    const mine = (await client.query(inParty, [me])).rows[0];
    if (!mine) throw new GameError('Bạn không ở trong tổ đội');
    await client.query('select id from parties where id=$1 for update', [mine.party_id]);
    await client.query('delete from party_members where party_id=$1 and character_id=$2', [mine.party_id, me]);
    const left = await client.query('select character_id from party_members where party_id=$1', [mine.party_id]);
    if (left.rows.length) await client.query('update parties set leader_character_id=$1 where id=$2 and leader_character_id=$3', [left.rows[0].character_id, mine.party_id, me]);
    else await client.query('delete from parties where id=$1', [mine.party_id]);
  });
  res.json({ ok: true });
});
