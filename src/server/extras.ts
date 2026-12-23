import { Router } from 'express';
import { pool } from './db.js';
import { authMiddleware } from './auth.js';
import {
  Character, GameError, amount, cooldown, giveItem, onlineCharacters, periodStamps, pick, season, spendStones, takeItem, text, uuid, withMyCharacter,
} from './character.js';

export const extrasRouter = Router();
extrasRouter.use(authMiddleware);
export const ENCOUNTER_COOLDOWN_MS = 60_000;
export const GATHER_COOLDOWN_MS = 5_000;
export const MAIL_DAILY_STONE_CAP = 10_000;

// Equipment
const CRAFT: Record<string, any> = {
  weapon: { name: 'Tiên Kiếm', grade: 'Linh Khí', plus: 0, atk: 15 },
  armor: { name: 'Tiên Giáp', grade: 'Linh Khí', plus: 0, hp: 80 },
  boots: { name: 'Đạp Vân Ngoa', grade: 'Linh Khí', plus: 0 },
  ring: { name: 'Tụ Linh Giới', grade: 'Linh Khí', plus: 0, atk: 8 },
};
extrasRouter.post('/equipment/craft', async (req, res) => {
  const made = pick(CRAFT, req.body?.slot, 'Ô trang bị');
  res.json(await withMyCharacter(req, (c) => {
    if (c.state.equipment[req.body.slot]?.name === made.name) throw new GameError(`Đã có ${made.name}, hãy cường hóa thay vì rèn lại`);
    spendStones(c, 100);
    takeItem(c, 'Linh Thảo', 3);
    c.state.equipment[req.body.slot] = { ...made };
    return { equipment: c.state.equipment };
  }));
});
extrasRouter.post('/equipment/enhance', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    const item = pick<any>(c.state.equipment, req.body?.slot, 'Ô trang bị');
    if (item.plus >= 10) throw new GameError('Đã cường hóa tối đa +10');
    spendStones(c, (item.plus + 1) * 50);
    item.plus++;
    return { item };
  }));
});

// Gathering
extrasRouter.post('/gather/fish', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    cooldown(c, 'fish', GATHER_COOLDOWN_MS);
    giveItem(c, 'Linh Ngư');
    const gain = season() === 'Hạ' ? 30 : 10;
    c.cultivation += gain;
    return { caught: 'Linh Ngư', cultivationGain: gain, season: season() };
  }));
});
extrasRouter.post('/gather/herb', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    cooldown(c, 'herb', GATHER_COOLDOWN_MS);
    giveItem(c, 'Linh Thảo');
    c.state.stats.herbs++;
    const gain = season() === 'Thu' ? 24 : 12;
    c.cultivation += gain;
    return { gathered: 'Linh Thảo', cultivationGain: gain, season: season() };
  }));
});

// Achievements and titles
const TITLES: [string, (c: Character) => boolean][] = [
  ['Sơ Nhập Tiên Đồ', () => true],
  ['Trảm Yêu Giả', (c) => c.state.stats.kills >= 20],
  ['Dược Sư', (c) => c.state.stats.herbs >= 20],
  ['Chiến Thần', (c) => (c.state.honor || 0) >= 100],
  ['Đạo Tâm Kiên Định', (c) => (c.state.daoTam || 0) >= 5],
  ['Cổ Thần Chi Thể', (c) => (c.state.bodyStar || 0) >= 1],
  ['Đạp Thiên Giả', (c) => (c.state.bridge || 0) >= 9],
];
extrasRouter.post('/achievements/claim', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    const gained = TITLES.filter(([name, check]) => check(c) && !c.state.titles.includes(name)).map(([name]) => name);
    c.state.titles.push(...gained);
    c.spirit_stones += gained.length * 100;
    return { gained, titles: c.state.titles };
  }));
});
extrasRouter.post('/achievements/wear', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    if (!c.state.titles.includes(req.body?.title)) throw new GameError('Chưa đạt danh hiệu này');
    c.state.title = req.body.title;
    return { title: c.state.title };
  }));
});

// Daily check-in
extrasRouter.post('/checkin', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    const today = periodStamps().daily;
    const yesterday = periodStamps(Date.now() - 86400_000).daily;
    const last = c.state.checkin ?? { last: '', streak: 0 };
    if (last.last === today) throw new GameError('Đã điểm danh hôm nay');
    const streak = last.last === yesterday ? (last.streak % 7) + 1 : 1;
    c.state.checkin = { last: today, streak };
    c.spirit_stones += 50 * streak;
    c.cultivation += 50 * streak;
    giveItem(c, 'Ngưng Khí Đan', streak);
    return { streak, reward: { stones: 50 * streak, pills: streak } };
  }));
});

// Daily and weekly quests; withDefaults() starts each period and stores its baseline.
export const QUESTS = {
  daily: { kills: 5, herbs: 3, reward: 100 },
  weekly: { kills: 30, herbs: 15, reward: 500 },
};
function questProgress(c: Character, kind: keyof typeof QUESTS) {
  const q = c.state.quests[kind];
  return { ...QUESTS[kind], doneKills: c.state.stats.kills - q.kills, doneHerbs: c.state.stats.herbs - q.herbs, claimed: q.claimed };
}
extrasRouter.get('/quests', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => ({ daily: questProgress(c, 'daily'), weekly: questProgress(c, 'weekly') })));
});
extrasRouter.post('/quests/claim', async (req, res) => {
  const kind = req.body?.kind as keyof typeof QUESTS;
  pick(QUESTS as any, kind, 'Loại nhiệm vụ');
  res.json(await withMyCharacter(req, (c) => {
    const q = questProgress(c, kind);
    if (q.claimed) throw new GameError('Đã nhận thưởng kỳ này');
    if (q.doneKills < q.kills || q.doneHerbs < q.herbs) {
      throw new GameError(`Tiến độ: ${q.doneKills}/${q.kills} quái, ${q.doneHerbs}/${q.herbs} Linh Thảo`);
    }
    c.state.quests[kind].claimed = true;
    c.spirit_stones += q.reward;
    c.cultivation += q.reward;
    return { kind, reward: q.reward };
  }));
});

// Mounts and wings
const MOUNTS: Record<string, number> = { 'Tiên Hạc': 200, 'Cửu Vĩ Hồ Cưỡi': 350, 'Hỏa Phượng Linh Cưỡi': 600, 'Thái Cổ Lôi Long Cưỡi': 1000 };
const WINGS: Record<string, number> = { 'Băng Lam Chi Dực': 250, 'Hỏa Diễm Chi Dực': 400, 'Thất Thải Tiên Dực': 800 };
extrasRouter.get('/mounts', (_req, res) => { res.json({ mounts: MOUNTS, wings: WINGS }); });
extrasRouter.post('/mounts/buy', async (req, res) => {
  const name = req.body?.name;
  const price = pick({ ...MOUNTS, ...WINGS }, name, 'Thú cưỡi / cánh');
  const [owned, active] = Object.hasOwn(MOUNTS, name) ? ['mounts', 'activeMount'] : ['wings', 'activeWing'];
  res.json(await withMyCharacter(req, (c) => {
    if (!c.state[owned].includes(name)) {
      spendStones(c, price);
      c.state[owned].push(name);
    }
    c.state[active] = c.state[active] === name ? null : name;
    return { activeMount: c.state.activeMount, activeWing: c.state.activeWing, speedBonus: (c.state.activeMount ? 50 : 0) + (c.state.activeWing ? 15 : 0) };
  }));
});

// Cultivation
const YI = ['Sinh Tử', 'Nhân Quả', 'Chân Giả', 'Luân Hồi', 'Sát Lục', 'Cấm Chế', 'Thời Gian', 'Không Gian'];
const ORIGINS = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ', 'Lôi', 'Sinh Tử', 'Nhân Quả', 'Thái Sơ'];
extrasRouter.post('/cultivation/yijing', async (req, res) => {
  if (!YI.includes(req.body?.name)) throw new GameError('Ý Cảnh: ' + YI.join(', '));
  res.json(await withMyCharacter(req, (c) => {
    c.state.yiJing = req.body.name;
    return { yiJing: c.state.yiJing, skillDamageBonus: 8 };
  }));
});
extrasRouter.post('/cultivation/origin', async (req, res) => {
  if (!ORIGINS.includes(req.body?.name)) throw new GameError('Bản Nguyên: ' + ORIGINS.join(', '));
  res.json(await withMyCharacter(req, (c) => {
    const i = c.state.origins.indexOf(req.body.name);
    if (i >= 0) c.state.origins.splice(i, 1);
    else if (c.state.origins.length >= 3) throw new GameError('Tối đa 3 Bản Nguyên');
    else c.state.origins.push(req.body.name);
    return { origins: c.state.origins, skillDamageBonus: c.state.origins.length * 5 };
  }));
});
extrasRouter.post('/cultivation/body', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    const star = c.state.bodyStar || 0;
    if (star >= 9) throw new GameError('Cổ Thần cửu tinh là tối đa');
    spendStones(c, (star + 1) * 100);
    takeItem(c, 'Thú Cốt', 2);
    c.state.bodyStar = star + 1;
    return { bodyStar: c.state.bodyStar, maxHpBonus: c.state.bodyStar * 50 };
  }));
});
const HOA_PHAM: Record<string, string> = {
  'Làm thợ điêu khắc': 'Sinh Tử', 'Mở quán trà': 'Nhân Quả', 'Dạy học sơn thôn': 'Chân Giả', 'Ngắm tuyết hóa phàm': 'Luân Hồi',
};
extrasRouter.post('/cultivation/hoapham', async (req, res) => {
  const experience = req.body?.experience;
  const insight = pick(HOA_PHAM, experience, 'Trải nghiệm hóa phàm');
  res.json(await withMyCharacter(req, (c) => {
    if (c.state.hoaPhamDone.includes(experience)) throw new GameError('Đã trải nghiệm rồi, mỗi trải nghiệm chỉ nhận thưởng 1 lần');
    c.state.hoaPhamDone.push(experience);
    c.state.daoTam = (c.state.daoTam || 0) + 1;
    c.cultivation += 100;
    return { experience, insight, daoTam: c.state.daoTam, hoaPhamDone: c.state.hoaPhamDone };
  }));
});
const ENCOUNTERS = [
  { text: 'Lão nhân đánh cờ chỉ một nước ngộ đạo', stones: 50, cultivation: 150 },
  { text: 'Tiên khư mở cửa, nhặt túi trữ vật cổ', stones: 200, cultivation: 80 },
  { text: 'Linh tuyền ẩn hồi đầy HP/MP', stones: 0, cultivation: 120, heal: true },
  { text: 'Thiên ngoại vẫn thạch chứa tinh hoa cổ thần', stones: 100, cultivation: 200 },
];
extrasRouter.post('/cultivation/encounter', async (req, res) => {
  const { id, ...out } = await withMyCharacter(req, (c) => {
    cooldown(c, 'encounter', ENCOUNTER_COOLDOWN_MS);
    const e = ENCOUNTERS[Math.floor(Math.random() * ENCOUNTERS.length)];
    c.spirit_stones += e.stones;
    c.cultivation += e.cultivation;
    return { ...e, id: c.id, cooldownSec: ENCOUNTER_COOLDOWN_MS / 1000 };
  });
  if (out.heal) onlineCharacters.get(id)?.heal();
  res.json(out);
});
// Nine bridges are the only way from Đại Thiên Tôn to the final realm Đạp Thiên.
extrasRouter.post('/cultivation/bridge', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    const next = (c.state.bridge || 0) + 1;
    if (next > 9) throw new GameError('Đã vượt đủ 9 cầu Đạp Thiên');
    if (next === 9 && c.realm !== 'Đại Thiên Tôn') throw new GameError('Cầu thứ 9 cần cảnh giới Đại Thiên Tôn');
    if (c.cultivation < next * 1000) throw new GameError(`Cần ${next * 1000} tu vi để vượt cầu ${next}`);
    c.cultivation -= next * 1000;
    c.state.bridge = next;
    const reward = next * 100;
    c.spirit_stones += reward;
    if (next === 9) { c.realm = 'Đạp Thiên'; c.layer = 1; c.state.title = 'Đạp Thiên Giả'; }
    return { bridge: next, reward, realm: c.realm };
  }));
});

// Friends, mail, leaderboard
const characterExists = async (name: string) => {
  if (!(await pool.query('select id from characters where name=$1', [name])).rows[0]) throw new GameError(`Không có nhân vật tên ${name}`, 404);
};
extrasRouter.post('/friends/add', async (req, res) => {
  const name = text(req.body?.name, 'Tên', 24);
  await characterExists(name);
  res.json(await withMyCharacter(req, (c) => {
    if (name === c.name) throw new GameError('Không thể tự kết bạn');
    if (c.state.friends.length >= 50) throw new GameError('Danh sách bạn đã đầy (50)');
    if (!c.state.friends.includes(name)) c.state.friends.push(name);
    return { friends: c.state.friends };
  }));
});
extrasRouter.post('/mail/send', async (req, res) => {
  const stones = amount(req.body?.stones ?? 0, 0);
  const to = text(req.body?.to, 'Tên người nhận', 24);
  const body = text(req.body?.body ?? '', 'Nội dung', 200, stones ? 0 : 1);
  await characterExists(to);
  res.status(201).json(await withMyCharacter(req, async (c, client) => {
    if (to === c.name) throw new GameError('Không thể tự gửi thư cho mình');
    // The locked character row makes this per-day total safe against parallel sends.
    const dayStart = new Date(`${periodStamps().daily}T00:00:00+07:00`);
    const sent = Number((await client.query('select coalesce(sum(spirit_stones),0) as sent from mails where from_name=$1 and created_at >= $2', [c.name, dayStart])).rows[0].sent);
    if (stones > 0 && sent + stones > MAIL_DAILY_STONE_CAP) {
      throw new GameError(`Mỗi ngày gửi tối đa ${MAIL_DAILY_STONE_CAP} Linh Thạch, hôm nay còn ${MAIL_DAILY_STONE_CAP - sent}`);
    }
    spendStones(c, stones);
    const r = await client.query('insert into mails(from_name,to_name,body,spirit_stones) values($1,$2,$3,$4) returning *', [c.name, to, body, stones]);
    return { mail: r.rows[0], dailySent: sent + stones, dailyCap: MAIL_DAILY_STONE_CAP, dailyRemaining: MAIL_DAILY_STONE_CAP - sent - stones };
  }));
});
extrasRouter.get('/mail', async (req, res) => {
  const r = await pool.query(`select m.* from mails m join characters c on c.name = m.to_name
    where c.user_id=$1 order by m.created_at desc limit 50`, [(req as any).userId]);
  res.json({ mails: r.rows });
});
extrasRouter.post('/mail/claim', async (req, res) => {
  const id = uuid(req.body?.id);
  res.json(await withMyCharacter(req, async (c, client) => {
    const r = await client.query('update mails set claimed_at=now() where id=$1 and to_name=$2 and claimed_at is null returning *', [id, c.name]);
    if (!r.rows[0]) throw new GameError('Thư không tồn tại hoặc đã nhận');
    c.spirit_stones += r.rows[0].spirit_stones;
    return { claimed: r.rows[0].spirit_stones };
  }));
});
extrasRouter.get('/leaderboard', async (_req, res) => {
  const r = await pool.query(`select name, realm, layer, cultivation, spirit_stones,
      coalesce((state->>'bridge')::int, 0) as bridge, coalesce((state->>'honor')::int, 0) as honor
    from characters order by bridge desc, cultivation desc limit 10`);
  res.json({ leaderboard: r.rows });
});
