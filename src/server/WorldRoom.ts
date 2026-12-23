import { Room, Client } from '@colyseus/core';
import { Schema, MapSchema, ArraySchema, type } from '@colyseus/schema';
import { MAPS, PORTALS, NPCS, MONSTERS } from './world.js';
import { verifyToken } from './auth.js';
import { lockCharacters, myCharacterId, onlineCharacters, GameError, giveItem, tx, withDefaults } from './character.js';
import { pool } from './db.js';
import { computeBonus, derivedStats } from './stats.js';
import { COOLDOWN_MS, LAYER_CULTIVATION, SKILLS, TOP_LAYER } from './rules.js';
export { computeBonus };

// --- Hằng số dùng chung cho chat / reconnect / NPC quest ---
export const RECONNECT_GRACE_SECONDS = 30; // giữ player trong room 30s sau khi rớt mạng
export const CHAT_RATE_LIMIT = { maxMessages: 5, windowMs: 5000 }; // tối đa 5 tin / 5 giây / session
export const NPC_TALK_REWARD = { spiritStones: 50, cultivation: 30 }; // thưởng lần đầu nói chuyện với mỗi NPC
export const NPC_TALK_RANGE = 260; // phải đứng cùng map và trong tầm này mới nói chuyện được
export const MONSTER_LEASH_RANGE = 500; // quái xa điểm spawn quá mức này thì bỏ đuổi, quay về bãi
const BOSS_ULT = { radius: 220, damage: 26, warningMs: 2500, everyMs: 12000 };
const WORLD_BOSS_COOLDOWN_MS = 10 * 60_000;
const PVP_REWARD_COOLDOWN_MS = 10 * 60_000; // cùng một đối thủ chỉ cho thưởng 1 lần trong khoảng này
const DUNGEON_COOLDOWN_MS = 10 * 60_000; // tính từ lúc mở rương
const MOB_RESPAWN_MS = 12000;
// Ghi điểm spawn (bãi) của quái phía server, không đồng bộ xuống client;
// AI dùng để leash quái về bãi khi bị kéo quá xa.
function markSpawn(m: Monster) {
  (m as any).spawnX = m.x; (m as any).spawnY = m.y; (m as any).returning = false;
}
// Lọc từ cấm cơ bản (tiếng Việt + tiếng Anh + viết tắt chat). Chỉ khớp nguyên từ
// (cho phép chèn dấu cách/dấu chấm giữa các chữ cái, vd "đ ị t", "d.m") để tránh
// lọc nhầm từ lành chứa chuỗi con, vd "account" không dính "cc".
const BANNED_WORDS = [
  'chó đẻ', 'súc vật', 'đồ chó', 'vãi lồn',
  'địt', 'đéo', 'lồn', 'cặc', 'buồi', 'đụ', 'đĩ', 'phò',
  'đcm', 'dcm', 'cmm', 'đm', 'dm', 'vcl', 'vl', 'cl', 'cc',
  'fuck', 'shit', 'bitch', 'asshole', 'dick', 'pussy', 'cunt',
];
const BANNED_RE = new RegExp(
  '(?<![\\p{L}\\p{N}_])(?:' +
    BANNED_WORDS.map(w => w.split('').map(ch =>
      ch === ' ' ? '\\s+' : ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s.\\-_*]*')).join('|') +
    ')(?![\\p{L}\\p{N}_])',
  'giu');
export function filterChatText(text: string): string {
  return String(text).replace(BANNED_RE, '***');
}

export class Player extends Schema {
  @type('string') name = 'Đạo hữu';
  @type('number') x = 800; @type('number') y = 620;
  @type('string') map = 'village';
  @type('string') realm = 'Ngưng Khí'; @type('number') layer = 1;
  @type('string') weapon = 'Kiếm';
  @type('number') hp = 120; @type('number') maxHp = 120;
  @type('number') mp = 80; @type('number') maxMp = 80;
  @type('number') cultivation = 0; @type('number') spiritStones = 50;
  @type('string') artifact = 'Nghịch Mệnh Châu';
  @type('boolean') pvp = false; @type('number') honor = 0;
  @type('string') gender = 'nam'; @type('number') speed = 240;
  // Không có @type nên chỉ tồn tại phía server
  bonus = 0; power = 2; kills = 0; lastMove = 0; moveBudget = 0;
  pendingItems: Record<string, number> = {}; // vật phẩm nhặt trong room, chưa ghi xuống DB
}
export class Npc extends Schema {
  @type('string') id = ''; @type('string') name = ''; @type('string') role = '';
  @type('string') map = ''; @type('number') x = 0; @type('number') y = 0;
  @type('string') color = ''; @type('string') dialogue = '';
}
export class Monster extends Schema {
  @type('string') id = ''; @type('string') name = ''; @type('string') map = '';
  @type('number') level = 1; @type('number') hp = 1; @type('number') maxHp = 1;
  @type('number') x = 0; @type('number') y = 0; @type('boolean') alive = true; @type('boolean') boss = false;
}
export class Portal extends Schema {
  @type('string') id = ''; @type('string') map = ''; @type('number') x = 0; @type('number') y = 0;
  @type('string') to = ''; @type('number') tx = 0; @type('number') ty = 0; @type('string') label = '';
}
export class WorldState extends Schema {
  @type({ map: Player }) players = new MapSchema<Player>();
  @type([Npc]) npcs = new ArraySchema<Npc>();
  @type([Monster]) monsters = new ArraySchema<Monster>();
  @type([Portal]) portals = new ArraySchema<Portal>();
}
export class WorldRoom extends Room<{ state: WorldState }> {
  maxClients = 200;
  // Trạng thái phía server (không đồng bộ xuống client), khóa theo sessionId
  // trừ sessionByCharacter/characterLocks khóa theo characterId.
  private characterIds = new Map<string, string>(); // sessionId -> characterId
  private sessionByCharacter = new Map<string, string>(); // characterId -> sessionId đang giữ nhân vật
  private cooldowns = new Map<string, number>(); // sessionId+skill -> mốc dùng chiêu gần nhất
  private bossDamage = new Map<string, Map<string, number>>(); // bossId -> (sessionId -> sát thương)
  private chatTimes = new Map<string, number[]>(); // sessionId -> các mốc gửi chat trong cửa sổ rate-limit
  private syncTimes = new Map<string, number>(); // sessionId -> mốc syncState gần nhất (chống spam DB)
  private disconnectedAt = new Map<string, number>(); // sessionId đang trong grace period reconnect
  private dungeonReturn = new Map<string, { map: string; x: number; y: number }>(); // sessionId -> chỗ đứng trước khi vào bí cảnh
  private dungeonClaimed = new Set<string>(); // sessionId đã mở rương bí cảnh lượt này
  private pvpRewardAt = new Map<string, number>(); // 'người thắng|người thua' -> mốc được thưởng lại
  private worldBossReadyAt = 0;
  private dungeonReadyAt = new Map<string, number>(); // characterId (hoặc sessionId của khách) -> mốc được vào lại
  private npcTalked = new Map<string, Set<string>>(); // sessionId -> npcId đã nhận thưởng lần đầu
  // Mốc spiritStones/cultivation phía DB tại lần join/save/sync gần nhất.
  // savePlayer chỉ cộng phần chênh (delta) phía room vào DB nên API tiêu/nhận
  // Linh Thạch ngoài room không bị room ghi đè, và ngược lại.
  private savedBase = new Map<string, { spiritStones: number; cultivation: number }>();
  private characterLocks = new Map<string, Promise<void>>(); // tuần tự hóa save/syncState theo nhân vật
  private withCharacterLock<T>(characterId: string, fn: () => Promise<T>): Promise<T> {
    const prev = this.characterLocks.get(characterId) ?? Promise.resolve();
    const run = prev.then(fn, fn);
    const stored = run.then(() => undefined, () => undefined);
    this.characterLocks.set(characterId, stored);
    void stored.then(() => {
      if (this.characterLocks.get(characterId) === stored) this.characterLocks.delete(characterId);
    });
    return run;
  }
  // Một message hỏng không được làm sập room của cả server.
  onUncaughtException(err: Error, method: string) { console.error('[room]', method, err); }
  private vfx(map: string, payload: Record<string, unknown>) {
    for (const c of this.clients) if (this.state.players.get(c.sessionId)?.map === map) c.send('vfx', { ...payload, map });
  }
  private toast(sessionId: string, message: string) { this.clients.getById(sessionId)?.send('toast', message); }
  private applyStats(p: Player, state: any) { Object.assign(p, derivedStats(p.realm, p.layer, state)); p.hp = Math.min(p.hp, p.maxHp); p.mp = Math.min(p.mp, p.maxMp); }
  private levelUp(sessionId: string, p: Player) {
    while (p.realm === 'Ngưng Khí' && p.layer < TOP_LAYER && p.cultivation >= p.layer * LAYER_CULTIVATION) {
      p.layer += 1; p.maxHp += 12; p.power += 2; p.hp = p.maxHp; p.mp = p.maxMp;
      this.toast(sessionId, '🎉 Đột phá Ngưng Khí tầng ' + p.layer + '!');
    }
  }
  private defeat(sessionId: string, p: Player) {
    if (p.map.startsWith('bicanh:')) this.clearDungeon(sessionId, p.map);
    p.hp = p.maxHp; p.mp = p.maxMp; p.map = 'village'; p.x = 800; p.y = 620;
  }
  private clearDungeon(sessionId: string, map: string) {
    for (let i = this.state.monsters.length - 1; i >= 0; i--) {
      const m = this.state.monsters[i];
      if (m.map === map) { this.bossDamage.delete(m.id); this.state.monsters.splice(i, 1); }
    }
    this.dungeonReturn.delete(sessionId); this.dungeonClaimed.delete(sessionId);
  }
  onCreate() {
    const state = new WorldState();
    for (const n of NPCS) { const npc = new Npc(); Object.assign(npc, n); state.npcs.push(npc); }
    for (const m of MONSTERS) { const mob = new Monster(); Object.assign(mob, m); markSpawn(mob); state.monsters.push(mob); }
    for (const p of PORTALS) { const portal = new Portal(); Object.assign(portal, p); state.portals.push(portal); }
    this.setState(state);
    this.clock.setInterval(() => { this.state.players.forEach((_p, id) => void this.savePlayer(id)); }, 30000);
    this.onMessage('move', (client, data?: { x?: number; y?: number }) => {
      const p = this.state.players.get(client.sessionId); if (!p) return;
      const tx = Math.max(40, Math.min(1560, Number(data?.x) || p.x));
      const ty = Math.max(40, Math.min(1060, Number(data?.y) || p.y));
      // Quãng đường được phép tích lũy theo thời gian (tối đa 40px) nên gói tin đến dồn cục vẫn đi đủ.
      const nowMs = Date.now();
      p.moveBudget = Math.min(40, p.moveBudget + (nowMs - (p.lastMove || nowMs)) * p.speed / 1000);
      p.lastMove = nowMs;
      const d = Math.hypot(tx - p.x, ty - p.y); if (!d) return;
      const step = Math.min(d, p.moveBudget);
      p.x += (tx - p.x) / d * step; p.y += (ty - p.y) / d * step; p.moveBudget -= step;
    });
    this.onMessage('travel', (client) => {
      const p = this.state.players.get(client.sessionId); if (!p) return;
      const portal = PORTALS.find(pt => pt.map === p.map && Math.hypot(pt.x - p.x, pt.y - p.y) < 120);
      if (!portal) { client.send('toast', 'Hãy đứng gần cổng truyền tống'); return; }
      p.map = portal.to; p.x = portal.tx; p.y = portal.ty;
      client.send('toast', 'Đã tới ' + (MAPS as any)[portal.to].name);
    });
    this.onMessage('skill', (client, skill: string) => {
      const p = this.state.players.get(client.sessionId); if (!p) return;
      if (!['normal', 'q', 'w', 'e', 'r'].includes(skill)) return;
      const now = Date.now(); const key = client.sessionId + skill;
      const cdMs = COOLDOWN_MS[skill];
      if (now - (this.cooldowns.get(key) || 0) < cdMs) return;
      const mpCost = ({ normal: 0, q: 6, w: 10, e: 12, r: 24 } as Record<string, number>)[skill];
      const skillName = SKILLS[p.weapon]?.[skill] || skill;
      // Chỉ trừ MP + vào cooldown khi chiêu thật sự có mục tiêu (chiêu 'e'
      // tự hồi máu nên mục tiêu là chính mình). Đánh hụt không mất gì.
      const payCost = (): boolean => {
        if (p.mp < mpCost) { client.send('toast', 'Không đủ linh lực (MP)'); return false; }
        p.mp -= mpCost; this.cooldowns.set(key, now); return true;
      };
      if (skill === 'e') { if (!payCost()) return; p.hp = Math.min(p.maxHp, p.hp + 25); client.send('toast', skillName + ': hồi 25 HP'); this.vfx(p.map, { skillName, skill, weapon: p.weapon, from: p.name, dmg: -25, x: p.x, y: p.y, tx: p.x, ty: p.y }); return; }
      const range = skill === 'r' ? 260 : 190;
      const dmgBase = ({ normal:16, q:24, w:20, r:42 } as Record<string,number>)[skill] + p.power + (skill === 'r' ? 10 : 0);
      const pvpZone = ['battlefield','sea'].includes(p.map);
      let foe: Player | undefined; let foeId = ''; let foeDist = 1e9;
      this.state.players.forEach((other, id) => {
        if (id === client.sessionId || other.map !== p.map || this.disconnectedAt.has(id)) return;
        if (!pvpZone && !(p.pvp && other.pvp)) return;
        const d = Math.hypot(other.x-p.x, other.y-p.y);
        if (d < foeDist) { foeDist = d; foe = other; foeId = id; }
      });
      let target: Monster | undefined; let best = 1e9;
      this.state.monsters.forEach(m => { if (m.alive && m.map === p.map) { const d = Math.hypot(m.x-p.x,m.y-p.y); if (d < best) { best = d; target = m; } } });
      const hasFoe = !!foe && foeDist <= range;
      if (!hasFoe && (!target || best > range)) { client.send('toast', skillName + ': không có quái trong tầm'); return; }
      if (!payCost()) return;
      if (hasFoe && foe) {
        const pvpDmg = dmgBase + Math.floor(p.bonus / 2); // nửa bonus để trang bị có ích mà không hạ gục trong 1-2 chiêu
        foe.hp -= pvpDmg;
        this.vfx(p.map, { skillName, skill, weapon: p.weapon, from: p.name, target: foe.name, dmg: pvpDmg, pvp: true, x: p.x, y: p.y, tx: foe.x, ty: foe.y });
        if (foe.hp <= 0) {
          this.defeat(foeId, foe);
          const pair = p.name + '|' + foe.name;
          const rewarded = (this.pvpRewardAt.get(pair) || 0) <= now;
          if (rewarded) { p.honor += 20; p.spiritStones += 30; this.pvpRewardAt.set(pair, now + PVP_REWARD_COOLDOWN_MS); }
          this.broadcast('toast', p.name + ' thắng luận kiếm ' + foe.name + (rewarded ? ' (+20 chiến công)' : ''));
        }
        return;
      }
      if (!target) return; // không tới được đây: đã kiểm tra mục tiêu ở trên
      const dmg = dmgBase + p.bonus; // bonus server tự tính từ state DB, xem computeBonus
      if (target.boss) { // ghi sát thương theo từng boss id, chỉ tính phần HP thật sự trừ được
        let perBoss = this.bossDamage.get(target.id);
        if (!perBoss) { perBoss = new Map(); this.bossDamage.set(target.id, perBoss); }
        perBoss.set(client.sessionId, (perBoss.get(client.sessionId) || 0) + Math.min(dmg, Math.max(0, target.hp)));
      }
      target.hp -= dmg;
      this.vfx(p.map, { skillName, skill, weapon: p.weapon, from: p.name, target: target.name, dmg, x: p.x, y: p.y, tx: target.x, ty: target.y });
      if (target.hp <= 0) {
        target.alive = false; p.kills += 1; p.spiritStones += target.level * 8; p.cultivation += 25 + target.level * 10;
        const bone = p.kills % 3 === 0; // nguồn Thú Cốt duy nhất, dùng để luyện Cổ Thần thể
        if (bone) p.pendingItems['Thú Cốt'] = (p.pendingItems['Thú Cốt'] || 0) + 1;
        client.send('toast', 'Hạ ' + target.name + ': +' + (target.level*8) + ' Linh Thạch' + (bone ? ', +1 Thú Cốt' : ''));
        if (target.boss) { // chia thưởng theo sát thương lên đúng boss này, boss khác không bị ảnh hưởng
          const perBoss = this.bossDamage.get(target.id);
          if (perBoss?.size) {
            const total = [...perBoss.values()].reduce((a,b)=>a+b,0) || 1;
            perBoss.forEach((dmgDone, sid) => { const pl = this.state.players.get(sid);
              if (pl) { pl.spiritStones += Math.round(600 * dmgDone / total); pl.cultivation += Math.round(300 * dmgDone / total); this.levelUp(sid, pl); } });
            this.broadcast('toast', '🏆 Boss bị hạ, thưởng chia theo sát thương!');
          }
          this.bossDamage.delete(target.id); // boss hồi sinh sau 12s tính lại từ đầu
        }
        this.levelUp(client.sessionId, p);
        const mob = target;
        if (mob.id === 'world-boss') this.worldBossReadyAt = now + WORLD_BOSS_COOLDOWN_MS;
        else if (!mob.map.startsWith('bicanh:')) this.clock.setTimeout(() => { // hồi sinh ngay tại bãi (điểm spawn)
          mob.hp = mob.maxHp; mob.alive = true; (mob as any).returning = false;
          if (typeof (mob as any).spawnX === 'number') { mob.x = (mob as any).spawnX; mob.y = (mob as any).spawnY; }
        }, MOB_RESPAWN_MS);
      }
    });
    this.onMessage('artifact', (client) => {
      const p = this.state.players.get(client.sessionId); if (!p) return;
      const now = Date.now(); const key = client.sessionId + 'artifact';
      if (now - (this.cooldowns.get(key) || 0) < COOLDOWN_MS.artifact) { client.send('toast', 'Pháp bảo đang hồi chiêu'); return; }
      this.cooldowns.set(key, now);
      if (p.artifact === 'Nghịch Mệnh Châu') { p.cultivation += 10; p.hp = Math.min(p.maxHp, p.hp + 30); this.levelUp(client.sessionId, p); client.send('toast', 'Nghịch Mệnh Châu: +10 tu vi, hồi 30 HP'); }
      else { p.hp = Math.min(p.maxHp, p.hp + 45); client.send('toast', p.artifact + ': hộ thể hồi 45 HP'); }
      this.vfx(p.map, { skillName: p.artifact, skill: 'artifact', weapon: p.weapon, from: p.name, x: p.x, y: p.y, tx: p.x, ty: p.y });
    });
    this.onMessage('equipArtifact', (client, name: string) => {
      const p = this.state.players.get(client.sessionId); if (!p) return;
      if (['Nghịch Mệnh Châu','Phá Hồn Tiên','Phong Tiên Ấn'].includes(name)) p.artifact = name;
    });
    this.onMessage('pvp', (client) => {
      const p = this.state.players.get(client.sessionId); if (!p) return;
      p.pvp = !p.pvp; client.send('toast', p.pvp ? '⚔ Đã bật luận kiếm' : 'Đã tắt luận kiếm');
    });
    // AI quái: đuổi theo và đánh trả người chơi gần nhất cùng map; hồi MP dần.
    // Leash: bị kéo xa điểm spawn > MONSTER_LEASH_RANGE thì bỏ đuổi, chạy về
    // bãi (nhanh hơn tốc đuổi, hồi máu dần, không đánh trả) tới khi gần bãi
    // mới hoạt động lại — chống kéo quái/boss ra khỏi bãi để farm an toàn.
    this.clock.setInterval(() => {
      this.state.players.forEach(pl => { pl.mp = Math.min(pl.maxMp, pl.mp + 2); });
      this.state.monsters.forEach(m => {
        if (!m.alive) return;
        if (typeof (m as any).spawnX !== 'number') markSpawn(m); // quái tạo ngoài các đường đã đánh dấu spawn
        const spawnX = (m as any).spawnX as number, spawnY = (m as any).spawnY as number;
        const distSpawn = Math.hypot(spawnX - m.x, spawnY - m.y);
        if (distSpawn > MONSTER_LEASH_RANGE) (m as any).returning = true;
        if ((m as any).returning) {
          if (distSpawn <= 30) { (m as any).returning = false; m.hp = m.maxHp; }
          else {
            const step = Math.min(42, distSpawn);
            m.x += (spawnX - m.x) / distSpawn * step;
            m.y += (spawnY - m.y) / distSpawn * step;
            m.hp = Math.min(m.maxHp, m.hp + Math.ceil(m.maxHp * 0.1));
            return; // đang về bãi: không đuổi/đánh người chơi
          }
        }
        let prey: Player | undefined; let preyId = ''; let best = 340;
        this.state.players.forEach((pl, id) => {
          if (pl.map !== m.map || this.disconnectedAt.has(id)) return; // không đánh người đang rớt mạng chờ reconnect
          const d = Math.hypot(pl.x - m.x, pl.y - m.y);
          if (d < best) { best = d; prey = pl; preyId = id; }
        });
        if (!prey) return;
        if (best > 64) { m.x += (prey.x - m.x) / best * 14; m.y += (prey.y - m.y) / best * 14; }
        else {
          prey.hp -= 4 + m.level * 2;
          this.vfx(m.map, { skillName: m.name + ' tấn công', skill: 'normal', weapon: 'Quyền', from: m.name, target: prey.name, dmg: 4 + m.level * 2, x: m.x, y: m.y, tx: prey.x, ty: prey.y });
          if (prey.hp <= 0) { this.defeat(preyId, prey);
            this.broadcast('toast', prey.name + ' trọng thương, hồi sinh ở Sơn Thôn'); }
        }
      });
    }, 1100);
    // Boss báo vùng đỏ rồi mới đánh đúng vùng đó, nên người chơi luôn có cùng một khoảng thời gian để tránh.
    this.clock.setInterval(() => {
      this.state.monsters.forEach(m => {
        if (!m.boss || !m.alive || (m as any).returning) return;
        const { map, x, y } = m;
        const area = { weapon: 'Đao', from: m.name, x, y, tx: x, ty: y, radius: BOSS_ULT.radius };
        this.vfx(map, { ...area, skillName: '⚠ ' + m.name + ' sắp tung tuyệt kỹ, rời vùng đỏ!', skill: 'telegraph' });
        this.clock.setTimeout(() => {
          if (!m.alive || m.map !== map) return;
          this.vfx(map, { ...area, skillName: m.name + ' tuyệt kỹ!', skill: 'r', dmg: BOSS_ULT.damage });
          this.state.players.forEach((pl, id) => {
            if (pl.map !== map || this.disconnectedAt.has(id) || Math.hypot(pl.x - x, pl.y - y) >= BOSS_ULT.radius) return;
            pl.hp -= BOSS_ULT.damage;
            if (pl.hp <= 0) this.defeat(id, pl);
          });
        }, BOSS_ULT.warningMs);
      });
    }, BOSS_ULT.everyMs);
    this.onMessage('worldBoss', (client) => {
      let boss: Monster | undefined;
      this.state.monsters.forEach(m => { if (m.id === 'world-boss') boss = m; });
      if (boss?.alive) { client.send('toast', 'Thái Cổ Lôi Long đang ở Huyết Hải'); return; }
      const waitMs = this.worldBossReadyAt - Date.now();
      if (waitMs > 0) { client.send('toast', `Boss thế giới vừa bị hạ, còn ${Math.ceil(waitMs / 60_000)} phút mới triệu hồi lại được`); return; }
      if (!boss) { boss = new Monster(); boss.id = 'world-boss'; this.state.monsters.push(boss); }
      Object.assign(boss, { name:'Thái Cổ Lôi Long', map:'sea', level:18, hp:2500, maxHp:2500, x:800, y:500, alive:true, boss:true });
      markSpawn(boss);
      this.bossDamage.delete('world-boss'); // chỉ reset boss thế giới, giữ nguyên các boss khác
      this.broadcast('toast', '🐉 Boss thế giới Thái Cổ Lôi Long xuất hiện ở Huyết Hải!');
    });
    this.onMessage('dungeon', (client, action: string) => {
      const p = this.state.players.get(client.sessionId); if (!p) return;
      if (action === 'enter') {
        if (p.map.startsWith('bicanh:')) { client.send('toast', 'Đang ở trong bí cảnh'); return; }
        // Khóa theo nhân vật để đăng nhập lại giữa chừng vẫn ở đúng bí cảnh đó.
        const key = this.characterIds.get(client.sessionId) ?? client.sessionId;
        const waitMs = (this.dungeonReadyAt.get(key) || 0) - Date.now();
        if (waitMs > 0) { client.send('toast', `Bí cảnh đang hồi phục, còn ${Math.ceil(waitMs / 60_000)} phút`); return; }
        this.clearDungeon(client.sessionId, 'bicanh:' + key);
        this.dungeonReturn.set(client.sessionId, { map: p.map, x: p.x, y: p.y });
        p.map = 'bicanh:' + key; p.x = 800; p.y = 850;
        const defs: [string,number,number,number,number][] = [['Bí Cảnh Hồn Thú',12,700,650,500],['Bí Cảnh Khôi Lỗi',13,850,950,500],['Tiên Khư Thủ Vệ',15,1600,800,300]];
        defs.forEach((d,i) => {
          const mob = new Monster();
          Object.assign(mob, { id: 'dungeon-' + key + '-' + i, name:d[0], map:p.map, level:d[1], hp:d[2], maxHp:d[2], x:d[3], y:d[4], alive:true, boss:d[1]>=15 });
          markSpawn(mob);
          this.state.monsters.push(mob);
        });
        client.send('toast', 'Đã vào Bí Cảnh Tiên Khư');
      } else if (action === 'chest') {
        if (!p.map.startsWith('bicanh:') || this.dungeonClaimed.has(client.sessionId)) { client.send('toast', 'Rương đã mở hoặc chưa vào bí cảnh'); return; }
        let alive = 0; this.state.monsters.forEach(m => { if (m.map === p.map && m.alive) alive++; });
        if (alive > 0) { client.send('toast', 'Còn ' + alive + ' quái trong bí cảnh'); return; }
        this.dungeonClaimed.add(client.sessionId);
        this.dungeonReadyAt.set(p.map.slice('bicanh:'.length), Date.now() + DUNGEON_COOLDOWN_MS);
        p.spiritStones += 300; p.cultivation += 300; this.levelUp(client.sessionId, p);
        p.pendingItems['Ngưng Khí Đan'] = (p.pendingItems['Ngưng Khí Đan'] || 0) + 3;
        void this.savePlayer(client.sessionId);
        client.send('toast', 'Mở rương bí cảnh: +300 Linh Thạch, +300 tu vi, +3 Ngưng Khí Đan');
      } else if (action === 'leave') {
        if (!p.map.startsWith('bicanh:')) { client.send('toast', 'Bạn không ở trong bí cảnh'); return; }
        const back = this.dungeonReturn.get(client.sessionId) ?? { map: 'village', x: 800, y: 620 };
        this.clearDungeon(client.sessionId, p.map);
        Object.assign(p, back);
        client.send('toast', 'Đã rời bí cảnh');
      }
    });
    // 'setBonus' từ client bị bỏ qua hoàn toàn: bonus do server tự tính từ
    // state DB khi join + mỗi lần syncState (computeBonus). Giữ handler rỗng
    // vì Colyseus đá client gửi message không có handler — client cũ còn gửi
    // setBonus sẽ không bị disconnect, nhưng số nó gửi không có tác dụng gì.
    this.onMessage('setBonus', () => { /* bỏ qua, xem computeBonus */ });
    this.onMessage('chat', (client, text: string) => {
      const p = this.state.players.get(client.sessionId); if (!p) return;
      const clean = String(text ?? '').trim().slice(0, 200);
      if (!clean) return;
      const now = Date.now();
      const times = (this.chatTimes.get(client.sessionId) || [])
        .filter(t => now - t < CHAT_RATE_LIMIT.windowMs);
      if (times.length >= CHAT_RATE_LIMIT.maxMessages) {
        this.chatTimes.set(client.sessionId, times);
        client.send('toast', 'Chat quá nhanh, hãy chờ vài giây rồi gửi tiếp');
        return;
      }
      times.push(now); this.chatTimes.set(client.sessionId, times);
      this.broadcast('chat', { from: p.name, text: filterChatText(clean) });
    });
    // Client gửi sau mỗi lần gọi API làm thay đổi Linh Thạch/tu vi/trang bị
    // (mua bán, luyện đan, nhận thưởng...) để room nạp lại số liệu + tính lại
    // bonus từ DB, tránh room giữ số cũ rồi ghi đè. Phần thưởng phía room chưa
    // kịp save (delta so với savedBase) được cộng thêm để không mất công đánh quái.
    this.onMessage('syncState', async (client) => {
      const p = this.state.players.get(client.sessionId); if (!p) return;
      const now = Date.now();
      if (now - (this.syncTimes.get(client.sessionId) || 0) < 500) return; // chống spam truy vấn DB
      this.syncTimes.set(client.sessionId, now);
      const characterId = this.characterIds.get(client.sessionId);
      if (!characterId) { // khách chưa có nhân vật trong DB: trả số hiện tại trong room, bonus luôn 0
        client.send('syncState', { spiritStones: p.spiritStones, cultivation: p.cultivation, bonus: p.bonus, synced: false });
        return;
      }
      await this.reloadPlayer(client.sessionId);
    });
    // Nói chuyện với NPC: trả lời thoại, lần đầu gặp mỗi NPC được thưởng
    // Linh Thạch + tu vi (ghi vào state.npcTalked trong DB qua savePlayer).
    // Payload: 'npc-ly' hoặc { npcId: 'npc-ly' } / { id: 'npc-ly' }.
    this.onMessage('npcTalk', (client, data: string | { npcId?: string; id?: string }) => {
      const p = this.state.players.get(client.sessionId); if (!p) return;
      const npcId = typeof data === 'string' ? data : String(data?.npcId || data?.id || '');
      const npc = NPCS.find(n => n.id === npcId);
      if (!npc) {
        client.send('npcTalk', { npcId, dialogue: null, firstTime: false, reward: null, error: 'NPC không tồn tại' });
        client.send('toast', 'Không tìm thấy NPC này');
        return;
      }
      if (npc.map !== p.map || Math.hypot(npc.x - p.x, npc.y - p.y) > NPC_TALK_RANGE) {
        client.send('npcTalk', { npcId, name: npc.name, role: npc.role, dialogue: null, firstTime: false, reward: null, error: 'too_far' });
        client.send('toast', 'Hãy lại gần ' + npc.name + ' rồi nói chuyện');
        return;
      }
      let talked = this.npcTalked.get(client.sessionId);
      if (!talked) { talked = new Set(); this.npcTalked.set(client.sessionId, talked); }
      const firstTime = !talked.has(npcId);
      if (firstTime) { // đánh dấu đồng bộ trước mọi await để 2 tin nhắn liên tiếp không nhận thưởng 2 lần
        talked.add(npcId);
        p.spiritStones += NPC_TALK_REWARD.spiritStones;
        p.cultivation += NPC_TALK_REWARD.cultivation;
        this.levelUp(client.sessionId, p);
        void this.savePlayer(client.sessionId); // lưu thưởng + state.npcTalked ngay
      }
      client.send('npcTalk', {
        npcId, name: npc.name, role: npc.role, dialogue: npc.dialogue, firstTime,
        reward: firstTime ? { ...NPC_TALK_REWARD } : null,
        spiritStones: p.spiritStones, cultivation: p.cultivation,
      });
      client.send('toast', npc.name + ': ' + npc.dialogue +
        (firstTime ? ` (+${NPC_TALK_REWARD.spiritStones} Linh Thạch, +${NPC_TALK_REWARD.cultivation} tu vi)` : ''));
    });
  }
  // Nạp lại số liệu từ DB sau khi API đổi nhân vật. Phần room kiếm được mà chưa lưu (chênh với
  // savedBase) được cộng thêm để không mất công đánh quái.
  private async reloadPlayer(sessionId: string) {
    const characterId = this.characterIds.get(sessionId); if (!characterId) return;
    await this.withCharacterLock(characterId, async () => {
      try {
        const c = (await pool.query('select * from characters where id=$1', [characterId])).rows[0];
        const p = this.state.players.get(sessionId);
        if (!c || !p || this.characterIds.get(sessionId) !== characterId) return;
        const base = this.savedBase.get(sessionId) ?? { spiritStones: p.spiritStones, cultivation: p.cultivation };
        p.spiritStones = c.spirit_stones + (p.spiritStones - base.spiritStones);
        p.cultivation = c.cultivation + (p.cultivation - base.cultivation);
        this.savedBase.set(sessionId, { spiritStones: c.spirit_stones, cultivation: c.cultivation });
        this.adoptRealm(p, c);
        this.applyStats(p, withDefaults(c).state);
        this.levelUp(sessionId, p);
        this.clients.getById(sessionId)?.send('syncState', { spiritStones: p.spiritStones, cultivation: p.cultivation, bonus: p.bonus, realm: p.realm, layer: p.layer, synced: true });
      } catch (e) {
        console.error('[room] reload failed:', characterId, e);
        this.toast(sessionId, 'Chưa đồng bộ được Linh Thạch/tu vi từ máy chủ');
      }
    });
  }
  // Cảnh giới chỉ đổi qua API (độ kiếp, cầu Đạp Thiên) nên DB luôn đúng; tầng tăng trong room.
  private adoptRealm(p: Player, row: { realm: string; layer: number }) {
    if (row.realm === p.realm) { p.layer = Math.max(p.layer, row.layer); return; }
    p.realm = row.realm; p.layer = row.layer;
    this.applyStats(p, (row as any).state); p.hp = p.maxHp; p.mp = p.maxMp;
  }
  // Lưu nhân vật xuống DB với hàng đã khóa: Linh Thạch/tu vi cộng phần chênh so với savedBase,
  // state được trộn vào bản mới nhất, không bao giờ ghi realm.
  async savePlayer(sessionId: string) {
    const characterId = this.characterIds.get(sessionId);
    if (!characterId || !this.state.players.has(sessionId)) return;
    await this.withCharacterLock(characterId, async () => {
      const p = this.state.players.get(sessionId);
      if (!p || this.characterIds.get(sessionId) !== characterId) return; // đã bị session mới tiếp quản
      const base = this.savedBase.get(sessionId) ?? { spiritStones: p.spiritStones, cultivation: p.cultivation };
      const deltaStones = p.spiritStones - base.spiritStones;
      const deltaCultivation = p.cultivation - base.cultivation;
      const items = { ...p.pendingItems };
      const at = p.map.startsWith('bicanh:') ? this.dungeonReturn.get(sessionId) ?? { map: 'village', x: 800, y: 620 } : p;
      const { kills, honor, artifact } = p; const talked = [...(this.npcTalked.get(sessionId) || [])];
      const position = [at.map, Math.round(at.x), Math.round(at.y)];
      try {
        await tx(async (client) => {
          const c = (await lockCharacters(client, [characterId])).get(characterId)!;
          this.adoptRealm(p, c);
          c.state.stats.kills = Math.max(c.state.stats.kills, kills);
          c.state.honor = Math.max(Number(c.state.honor) || 0, honor);
          c.state.artifact = artifact;
          c.state.npcTalked = [...new Set([...(Array.isArray(c.state.npcTalked) ? c.state.npcTalked : []), ...talked])];
          for (const [item, n] of Object.entries(items)) giveItem(c, item, n);
          await client.query(
            `update characters set map=$1,x=$2,y=$3,layer=$4,cultivation=$5,spirit_stones=$6,state=$7,updated_at=now() where id=$8`,
            [...position, p.layer, c.cultivation + deltaCultivation, c.spirit_stones + deltaStones, JSON.stringify(c.state), characterId]);
        });
        // Session khác không thể tiếp quản giữa chừng vì tiếp quản cũng dùng withCharacterLock.
        for (const [item, n] of Object.entries(items)) p.pendingItems[item] -= n;
        this.savedBase.set(sessionId, { spiritStones: base.spiritStones + deltaStones, cultivation: base.cultivation + deltaCultivation });
      } catch (e) { console.error('[room] save failed, will retry:', characterId, e); } // giữ savedBase, lần sau cộng dồn
    });
  }
  async onJoin(client: Client, options: { name?: string; weapon?: string; token?: string } = {}) {
    const p = new Player();
    // Khách không có token chơi thử được nhưng không lưu; tiền tố chặn mạo danh nhân vật thật.
    p.name = 'Khách ' + String(options.name || 'Đạo hữu').replace(/[^\p{L}\p{M}\p{N} _-]/gu, '').slice(0, 24);
    if (options.weapon && Object.hasOwn(SKILLS, options.weapon)) p.weapon = options.weapon;
    let characterId: string | undefined;
    if (options.token) {
      const userId = verifyToken(options.token);
      if (!userId) throw new Error('Phiên đăng nhập đã hết hạn, hãy đăng nhập lại');
      // Lỗi DB phải chặn việc vào game: cho vào như khách sẽ làm mất toàn bộ tiến trình của phiên đó.
      characterId = await myCharacterId(userId).catch((e) => { if (e instanceof GameError) return undefined; throw e; });
    }
    let talked = new Set<string>();
    if (characterId) {
      // Khóa theo nhân vật để tiếp quản không đua với save/reload đang chạy
      await this.withCharacterLock(characterId, async () => {
      const c = withDefaults((await pool.query('select * from characters where id=$1', [characterId])).rows[0]);
      Object.assign(p, {
        name: c.name, weapon: c.weapon, gender: c.gender, map: c.map, x: c.x, y: c.y, realm: c.realm, layer: c.layer,
        cultivation: c.cultivation, spiritStones: c.spirit_stones, kills: c.state.stats.kills, honor: c.state.honor || 0,
        artifact: c.state.artifact || p.artifact,
      });
      this.applyStats(p, c.state); p.hp = p.maxHp; p.mp = p.maxMp;
      let dbBase = { spiritStones: p.spiritStones, cultivation: p.cultivation };
      talked = new Set(Array.isArray(c.state.npcTalked) ? c.state.npcTalked : []);
      const oldSession = this.sessionByCharacter.get(characterId);
      const oldPlayer = oldSession && oldSession !== client.sessionId
        ? this.state.players.get(oldSession) : undefined;
      if (oldSession && oldPlayer) {
        // Join lại bằng token khi nhân vật còn trong room (đang grace period
        // chờ reconnect, hoặc session cũ còn treo): chuyển nguyên trạng thái
        // trong room sang session mới thay vì tạo nhân vật trùng từ DB.
        // Chỉ số suy ra (máu tối đa, bonus) giữ bản vừa tính từ DB; phần còn lại lấy từ room vì mới hơn.
        const { map, x, y, cultivation, spiritStones, artifact, pvp, honor, kills, lastMove, pendingItems } = oldPlayer;
        Object.assign(p, { map, x, y, cultivation, spiritStones, artifact, pvp, honor, kills, lastMove, pendingItems });
        this.adoptRealm(oldPlayer, c); p.layer = oldPlayer.layer; this.applyStats(p, c.state);
        p.hp = Math.min(oldPlayer.hp, p.maxHp); p.mp = Math.min(oldPlayer.mp, p.maxMp);
        talked = new Set([...talked, ...(this.npcTalked.get(oldSession) || [])]);
        dbBase = this.savedBase.get(oldSession) ?? dbBase;
        // Chuyển các trạng thái khóa theo session cũ sang session mới
        const moveEntry = <T,>(map: Map<string, T>) => {
          const v = map.get(oldSession); if (v !== undefined) map.set(client.sessionId, v); map.delete(oldSession);
        };
        moveEntry(this.chatTimes); // giữ rate-limit chat, tránh lách bằng cách join lại
        moveEntry(this.dungeonReturn);
        if (this.dungeonClaimed.delete(oldSession)) this.dungeonClaimed.add(client.sessionId);
        for (const [key, at] of [...this.cooldowns]) {
          if (key.startsWith(oldSession)) {
            this.cooldowns.set(client.sessionId + key.slice(oldSession.length), at);
            this.cooldowns.delete(key);
          }
        }
        this.bossDamage.forEach(perBoss => {
          const dmg = perBoss.get(oldSession);
          if (dmg !== undefined) {
            perBoss.set(client.sessionId, (perBoss.get(client.sessionId) || 0) + dmg);
            perBoss.delete(oldSession);
          }
        });
        this.state.players.delete(oldSession);
        this.characterIds.delete(oldSession);
        this.disconnectedAt.delete(oldSession);
        this.syncTimes.delete(oldSession);
        this.npcTalked.delete(oldSession);
        this.savedBase.delete(oldSession);
        // Nếu session cũ vẫn còn kết nối (đăng nhập trùng) thì đá ra;
        // onLeave của nó có guard nên không xóa nhầm session mới.
        try { this.kickClient(oldSession, 4000, 'Nhân vật đã đăng nhập ở phiên khác'); } catch { /* đã rớt mạng */ }
      }
      this.characterIds.set(client.sessionId, characterId);
      this.sessionByCharacter.set(characterId!, client.sessionId);
      this.savedBase.set(client.sessionId, dbBase);
      this.npcTalked.set(client.sessionId, talked);
      this.state.players.set(client.sessionId, p);
      const sessionId = client.sessionId;
      onlineCharacters.set(characterId!, {
        flush: () => this.savePlayer(sessionId), reload: () => this.reloadPlayer(sessionId),
        heal: () => { p.hp = p.maxHp; p.mp = p.maxMp; }, isFull: () => p.hp >= p.maxHp && p.mp >= p.maxMp,
      });
      });
    } else {
      this.npcTalked.set(client.sessionId, talked);
      this.state.players.set(client.sessionId, p);
    }
  }
  // Rớt mạng (không chủ động rời): lưu ngay nhưng giữ nguyên player trong
  // room suốt grace period để reconnect bằng reconnection token của Colyseus
  // hoặc join lại bằng token đăng nhập đều giữ được nhân vật.
  onDrop(client: Client) {
    if (!this.state.players.has(client.sessionId)) return;
    this.disconnectedAt.set(client.sessionId, Date.now());
    void this.savePlayer(client.sessionId);
    try {
      const reconnection = this.allowReconnection(client, RECONNECT_GRACE_SECONDS);
      void Promise.resolve(reconnection).catch(() => { /* hết grace: framework gọi onLeave để dọn */ });
    } catch { /* không cho reconnect được: framework gọi onLeave để dọn */ }
  }
  onReconnect(client: Client) {
    this.disconnectedAt.delete(client.sessionId);
    if (!this.state.players.has(client.sessionId)) {
      // Trong lúc chờ, nhân vật đã được session mới join bằng token tiếp quản
      client.send('toast', 'Nhân vật đã đăng nhập ở phiên khác');
      client.leave(4000);
      return;
    }
    client.send('toast', 'Đã kết nối lại, nhân vật được giữ nguyên');
  }
  // Rời hẳn: chủ động leave, hoặc hết grace period mà không reconnect.
  async onLeave(client: Client) {
    const sessionId = client.sessionId;
    const characterId = this.characterIds.get(sessionId);
    await this.savePlayer(sessionId);
    const left = this.state.players.get(sessionId);
    if (left?.map.startsWith('bicanh:')) this.clearDungeon(sessionId, left.map);
    this.state.players.delete(sessionId);
    this.characterIds.delete(sessionId);
    if (characterId && this.sessionByCharacter.get(characterId) === sessionId) {
      this.sessionByCharacter.delete(characterId); onlineCharacters.delete(characterId);
    }
    this.chatTimes.delete(sessionId);
    this.syncTimes.delete(sessionId);
    this.disconnectedAt.delete(sessionId);
    this.npcTalked.delete(sessionId);
    this.savedBase.delete(sessionId);
    this.dungeonReturn.delete(sessionId);
    this.dungeonClaimed.delete(sessionId);
    for (const key of [...this.cooldowns.keys()])
      if (key.startsWith(sessionId)) this.cooldowns.delete(key);
    // Rời hẳn thì bỏ đóng góp sát thương boss (không còn nhận thưởng được,
    // giữ lại sẽ làm loãng phần chia của người còn ở lại)
    this.bossDamage.forEach((perBoss, bossId) => {
      perBoss.delete(sessionId);
      if (!perBoss.size) this.bossDamage.delete(bossId);
    });
  }
}
