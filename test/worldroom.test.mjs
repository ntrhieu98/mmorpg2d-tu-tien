// WorldRoom integration test: PostgreSQL thật + Colyseus client thật.
// Kiểm tra: move rate-limit (chống teleport/speed-hack), skill dmg + bonus server tự
// tính từ state DB (client gửi setBonus bị bỏ qua, trần bonus 120), không trừ MP/CD
// khi không có mục tiêu, kills tăng và lưu DB, chat (cắt 200 ký tự + rate-limit).
import assert from 'node:assert';
import { after, test } from 'node:test';
import { boot, sleep, waitFor } from './helpers.mjs';

const { pool, player, ws, close } = await boot();
after(close);
// One parent test: --test-force-exit ends the process as soon as no known test is left.
test('WorldRoom', async (t) => {
const check = (name, fn) => t.test(name, fn);
// --- tạo nhân vật, đặt cạnh mob-0 (Yêu Thỏ lv1 hp55 ở village 1250,650) --
const { name: NAME, token } = await player({ x: 1200, y: 650 }); // cách mob-0 50px, trong tầm skill 190

const { Client } = await import('@colyseus/sdk');
const client = new Client(ws);
const room = await client.joinOrCreate('world', { token });
const vfx = [];
const syncStates = [];
room.onMessage('vfx', (v) => vfx.push(v));
room.onMessage('toast', () => {});
room.onMessage('chat', () => {});
room.onMessage('syncState', (s) => syncStates.push(s));
const me = () => room.state?.players?.get(room.sessionId);
const mob = (id) => [...(room.state?.monsters ?? [])].find((m) => m.id === id);
const mySkillVfx = () => vfx.filter((v) => v.from === NAME && v.skill === 'normal');
await waitFor(() => me() && room.state.monsters.length > 0, 'state sync sau join');

await check('join: tải nhân vật từ DB (tên/map/tọa độ/layer/Linh Thạch)', async () => {
  assert.equal(me().name, NAME);
  assert.equal(me().map, 'village');
  assert.equal(Math.round(me().x), 1200);
  assert.equal(Math.round(me().y), 650);
  assert.equal(me().layer, 1);
  assert.equal(Number(me().spiritStones), 50);
  assert.ok(mob('mob-0')?.alive, 'mob-0 phải sống lúc đầu');
});

await check('Hồi Xuân Đan: đầy máu thì không mất đan, thiếu linh lực thì dùng được', async () => {
  const hurt = await player({ x: 300, y: 900 }, { inventory: { 'Hồi Xuân Đan': 1 } });
  const own = await new Client(ws).joinOrCreate('world', { token: hurt.token });
  for (const type of ['vfx', 'toast', 'chat', 'syncState']) own.onMessage(type, () => {});
  const p = () => own.state?.players?.get(own.sessionId);
  await waitFor(p, 'state sync');
  const use = () => hurt.post('/api/life/alchemy/use', { pill: 'Hồi Xuân Đan' });
  assert.equal((await use()).status, 400);
  assert.equal((await hurt.me()).state.inventory['Hồi Xuân Đan'], 1);
  own.send('skill', 'e');
  await waitFor(() => p().mp < p().maxMp, 'skill e costs MP');
  assert.equal((await use()).status, 200);
  await waitFor(() => p().mp === p().maxMp, 'pill refills MP');
  await own.leave();
});

// --- skill dmg: normal layer1 = 16 + layer*2 = 18, trang bị khởi đầu +7 ----
await check('skill normal với trang bị khởi đầu: dmg=25, mob-0 hp 55 -> 30', async () => {
  room.send('skill', 'normal');
  await waitFor(() => mySkillVfx().length >= 1, 'vfx skill 1');
  assert.equal(mySkillVfx()[0].dmg, 25);
  await waitFor(() => Math.round(mob('mob-0').hp) === 30, 'mob-0 hp=30');
});

// --- client gửi setBonus phải bị bỏ qua: dmg vẫn 25 (mob-0 hp 30 -> 5) --
await check('setBonus từ client bị bỏ qua: gửi 9999 dmg vẫn=25, mob-0 hp 30 -> 5', async () => {
  room.send('setBonus', 9999);
  await sleep(600); // qua cooldown normal 450ms
  room.send('skill', 'normal');
  await waitFor(() => mySkillVfx().length >= 2, 'vfx skill 2');
  assert.equal(mySkillVfx()[1].dmg, 25);
  await waitFor(() => Math.round(mob('mob-0').hp) === 5, 'mob-0 hp=5');
});

// --- bonus server tự tính từ state DB khi syncState ------------------------
// Trang bị: weapon atk15+plus2, ring atk8+plus1, armor plus3 = 29;
// ý cảnh +8, 2 bản nguyên +10, cổ thần 2 tinh +8 => bonus 55, dmg 18+55=73.
await check('bonus từ DB qua syncState =55: dmg=73, mob-0 chết, +8 Linh Thạch +35 tu vi', async () => {
  await pool.query(`update characters set state=$1 where name=$2`, [JSON.stringify({
    inventory: { 'Linh Thảo': 1 },
    equipment: {
      weapon: { name: 'Tiên Kiếm', grade: 'Linh Khí', plus: 2, atk: 15 },
      armor: { name: 'Tiên Giáp', grade: 'Linh Khí', plus: 3, hp: 80 },
      boots: { name: 'Đạp Vân Ngoa', grade: 'Linh Khí', plus: 0 },
      ring: { name: 'Tụ Linh Giới', grade: 'Linh Khí', plus: 1, atk: 8 } },
    yiJing: 'Sinh Tử', origins: ['Kim', 'Hỏa'], bodyStar: 2 }), NAME]);
  await sleep(600); // qua cooldown normal + chống spam syncState 500ms
  room.send('syncState');
  const synced = await waitFor(() => syncStates.find((s) => s.synced), 'phản hồi syncState');
  assert.equal(synced.bonus, 55, `bonus syncState ${synced.bonus}, kỳ vọng 55 (29 trang bị +8 ý cảnh +10 bản nguyên +8 cổ thần)`);
  room.send('skill', 'normal');
  await waitFor(() => mySkillVfx().length >= 3, 'vfx skill 3');
  assert.equal(mySkillVfx()[2].dmg, 73, `dmg thực tế ${mySkillVfx()[2].dmg}, kỳ vọng 18+55=73`);
  await waitFor(() => mob('mob-0').alive === false, 'mob-0 chết');
  await waitFor(() => Number(me().spiritStones) === 58, 'Linh Thạch 50 -> 58');
  assert.equal(Number(me().cultivation), 35, `tu vi thực tế ${me().cultivation}, kỳ vọng 35`);
});

// --- trần bonus 120: state DB bị sửa tay cực đoan vẫn bị kẹp -> dmg 138 ---
await check('bonus bị kẹp trần 120 dù state DB cực đoan: syncState bonus=120, dmg=138, giết thêm 1 quái', async () => {
  await waitFor(
    () => [...room.state.monsters].some((m) => m.alive && m.map === 'village' && Math.hypot(m.x - me().x, m.y - me().y) <= 190),
    'quái village tiếp theo vào tầm 190', 8000);
  await pool.query(`update characters set state=$1 where name=$2`, [JSON.stringify({
    inventory: { 'Linh Thảo': 1 },
    equipment: {
      weapon: { name: 'Hack Kiếm', grade: 'Linh Khí', plus: 99, atk: 999 },
      ring: { name: 'Hack Giới', grade: 'Linh Khí', plus: 99, atk: 999 } },
    yiJing: 'Sinh Tử', origins: ['Kim', 'Hỏa', 'Lôi', 'Kim', 'Không Có'], bodyStar: 99 }), NAME]);
  await sleep(600);
  room.send('syncState');
  const synced = await waitFor(() => syncStates.filter((s) => s.synced).at(-1)?.bonus === 120
    ? syncStates.filter((s) => s.synced).at(-1) : null, 'syncState bonus kẹp 120');
  assert.equal(synced.bonus, 120);
  room.send('skill', 'normal');
  await waitFor(() => mySkillVfx().length >= 4, 'vfx skill 4');
  assert.equal(mySkillVfx()[3].dmg, 138, `dmg thực tế ${mySkillVfx()[3].dmg}, kỳ vọng 18+120=138 (trần bonus)`);
  await waitFor(
    () => [...room.state.monsters].filter((m) => m.map === 'village' && !m.alive).length >= 2,
    'ít nhất 2 quái village đã chết');
});

// --- move rate-limit: teleport bị chặn, burst bị giới hạn tốc độ ---------
await check('move rate-limit: teleport 360px bị chặn, burst 20 move không vượt tốc độ cho phép', async () => {
  const x0 = me().x;
  room.send('move', { x: 1560, y: 650 }); // move đầu tiên: lastMove chưa có -> bước 0
  await sleep(350);
  assert.ok(Math.abs(me().x - x0) <= 1, `teleport đầu tiên đã dời ${me().x - x0}px, kỳ vọng ~0`);
  const t0 = Date.now();
  for (let i = 0; i < 20; i++) { room.send('move', { x: 1560, y: 650 }); await sleep(5); }
  await sleep(400);
  const elapsed = Date.now() - t0;
  const moved = me().x - x0;
  // server: mỗi move tối đa min(40, dt*0.24) px -> tổng <= 0.24*elapsed (+slack xử lý)
  assert.ok(moved < 300, `burst dời ${moved.toFixed(1)}px trong ${elapsed}ms, gần trọn quãng teleport 360px`);
  assert.ok(moved <= 0.24 * elapsed + 45, `burst dời ${moved.toFixed(1)}px/${elapsed}ms vượt trần 240px/giây`);
  assert.ok(me().x < 1560, 'không được tới đích teleport');
  console.log(`      (burst 20 move/${elapsed}ms chỉ dời ${moved.toFixed(1)}px, x=${me().x.toFixed(1)})`);
});

await check('move hợp lệ vẫn đi được: chờ 600ms rồi đi +30px', async () => {
  await sleep(600); // trần bước lúc này min(40, 600*0.24)=40 >= 30
  const target = me().x + 30;
  room.send('move', { x: target, y: me().y });
  await waitFor(() => me().x >= target - 2, `x tới ~${target.toFixed(1)}`, 3000);
});

// --- chat: người nghe thứ hai ---------------------------------------------
const listener = await new Client(ws).joinOrCreate('world', { name: 'Listener' });
const chats = [];
const listenerToasts = [];
listener.onMessage('chat', (m) => chats.push(m));
listener.onMessage('toast', (t) => listenerToasts.push(String(t)));
listener.onMessage('vfx', () => {});
await waitFor(() => listener.state?.players?.size >= 2, 'listener thấy 2 người chơi');

// --- không có mục tiêu: không trừ MP, không vào cooldown -------------------
// Listener là khách ở spawn village (800,620), quái village gần nhất cách >400px.
await check('skill q không mục tiêu: MP giữ nguyên 80 và gửi lại ngay vẫn được (không dính CD)', async () => {
  const listenerMe = () => listener.state.players.get(listener.sessionId);
  assert.equal(Math.round(listenerMe().mp), 80, `MP ban đầu ${listenerMe().mp}`);
  listener.send('skill', 'q'); // tốn 6 MP, CD 900ms nếu có mục tiêu
  await waitFor(() => listenerToasts.filter((t) => t.includes('không có quái trong tầm')).length >= 1,
    'toast không có mục tiêu lần 1');
  assert.equal(Math.round(listenerMe().mp), 80, `MP sau khi đánh hụt ${listenerMe().mp}, kỳ vọng 80 (không trừ)`);
  listener.send('skill', 'q'); // ngay lập tức: nếu CD đã vào thì tin này bị nuốt, không có toast 2
  await waitFor(() => listenerToasts.filter((t) => t.includes('không có quái trong tầm')).length >= 2,
    'toast không có mục tiêu lần 2 (CD không bị tiêu)', 2000);
  assert.equal(Math.round(listenerMe().mp), 80, `MP sau lần hụt 2 ${listenerMe().mp}, kỳ vọng 80`);
});

await check('chat thường: người khác nhận đúng nội dung + người gửi', async () => {
  room.send('chat', 'xin chào thế giới');
  const got = await waitFor(() => chats.find((c) => c.text === 'xin chào thế giới'), 'nhận chat thường');
  assert.equal(got.from, NAME);
});

await check('chat dài bị cắt còn 200 ký tự', async () => {
  room.send('chat', 'A'.repeat(300));
  const got = await waitFor(() => chats.find((c) => c.text.startsWith('AAA')), 'nhận chat dài');
  assert.equal(got.text.length, 200, `độ dài thực tế ${got.text.length}, kỳ vọng 200`);
});

await check('chat rate-limit: burst 20 tin tức thì không được broadcast hết (tối đa 10)', async () => {
  for (let i = 0; i < 20; i++) room.send('chat', `spam-${i}`);
  await sleep(900);
  const delivered = chats.filter((c) => c.text.startsWith('spam-')).length;
  console.log(`      (burst 20 chat -> broadcast ${delivered}/20)`);
  assert.ok(delivered <= 10,
    `broadcast ${delivered}/20 tin spam tức thì; server chưa có chat rate-limit (WorldRoom onMessage 'chat' broadcast vô điều kiện)`);
});

// --- kills tăng + lưu DB khi rời phòng ------------------------------------
await room.leave();
await check('kills tăng và lưu DB: state.stats.kills=2, Linh Thạch/tu vi/tọa độ đã lưu', async () => {
  let saved;
  const t0 = Date.now();
  while (Date.now() - t0 < 4000) {
    saved = (await pool.query('select x, cultivation, spirit_stones, state from characters where name=$1', [NAME])).rows[0];
    if (saved?.state?.stats?.kills >= 2) break;
    await sleep(100);
  }
  assert.equal(saved.state?.stats?.kills, 2, `kills trong DB = ${saved.state?.stats?.kills}, kỳ vọng 2`);
  assert.ok(Number(saved.spirit_stones) >= 66, `Linh Thạch DB ${saved.spirit_stones}, kỳ vọng >=66 (50+8+8)`);
  assert.ok(Number(saved.cultivation) >= 70, `tu vi DB ${saved.cultivation}, kỳ vọng >=70 (35+35)`);
  assert.ok(Number(saved.x) >= 1230, `x DB ${saved.x}, kỳ vọng >=1230 (vị trí sau move, không phải spawn 800)`);
  console.log(`      (DB: kills=${saved.state.stats.kills} stones=${saved.spirit_stones} cultivation=${saved.cultivation} x=${saved.x})`);
});

await listener.leave().catch(() => {});
});
