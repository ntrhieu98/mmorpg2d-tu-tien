// Load test nhẹ: N client (mặc định 20) join cùng 1 WorldRoom, move + chat, đo thời gian.
// Chạy: pnpm run build && node test/load.mjs        (LOAD_CLIENTS=50 để tăng tải)
// Đây là đo hiệu năng + assertion tối thiểu (đủ người, cùng phòng, move/chat tới nơi),
// không phải test đúng/sai gameplay — việc đó ở test/worldroom.test.mjs.
import assert from 'node:assert';
import { Client } from '@colyseus/sdk';
import { boot, sleep, waitFor } from './helpers.mjs';

const N = Math.max(2, Number(process.env.LOAD_CLIENTS || 20));
const stats = (arr) => {
  const s = [...arr].sort((a, b) => a - b);
  const avg = s.reduce((a, b) => a + b, 0) / s.length;
  return `avg=${avg.toFixed(0)}ms p95=${s[Math.min(s.length - 1, Math.floor(s.length * 0.95))].toFixed(0)}ms max=${s.at(-1).toFixed(0)}ms`;
};
setTimeout(() => { console.error('TIMEOUT tổng 60s'); process.exit(2); }, 60000);

const { pool, player, ws, close } = await boot();

const tAll = Date.now();
try {
  // 1) Tạo tài khoản khách + nhân vật song song
  let t0 = Date.now();
  const tokens = await Promise.all(Array.from({ length: N }, async () => {
    return (await player()).token;
  }));
  console.log(`accounts: ${N} guest+character song song trong ${Date.now() - t0}ms`);

  // 2) Join: client đầu tạo phòng, còn lại join song song vào cùng phòng
  t0 = Date.now();
  const first = await new Client(ws).joinOrCreate('world', { token: tokens[0] });
  const firstMs = Date.now() - t0;
  const joinTimes = [];
  const rest = await Promise.all(tokens.slice(1).map(async (token) => {
    const s = Date.now();
    const room = await new Client(ws).joinOrCreate('world', { token });
    joinTimes.push(Date.now() - s);
    return room;
  }));
  const rooms = [first, ...rest];
  const joinWall = Date.now() - t0;
  assert.ok(rooms.every((r) => r.roomId === first.roomId), 'tất cả client phải vào cùng 1 phòng');
  let chatsReceived = 0;
  for (const r of rooms) {
    r.onMessage('toast', () => {});
    r.onMessage('vfx', () => {});
    r.onMessage('chat', (m) => { if (r === first && String(m.text).startsWith('load-chat')) chatsReceived++; });
  }
  await waitFor(() => first.state?.players?.size >= N, `${N} người chơi trong state`);
  console.log(`join: client đầu ${firstMs}ms; ${N - 1} client song song wall=${joinWall}ms (${stats(joinTimes)}); players=${first.state?.players?.size}`);
  assert.ok(joinWall < 15000, `join ${N} client quá chậm: ${joinWall}ms`);

  // 3) Move: 10 vòng, mỗi vòng mọi client gửi 1 move (cách nhau 100ms, bước 10px < trần 24px/100ms)
  const spawnX = new Map([...first.state.players.entries()].map(([id, p]) => [id, p.x]));
  t0 = Date.now();
  const ROUNDS = 10;
  for (let round = 1; round <= ROUNDS; round++) {
    rooms.forEach((r, i) => r.send('move', { x: 800 + round * 10 + (i % 5), y: 620 + (i % 7) * 10 }));
    await sleep(100);
  }
  await sleep(400); // chờ state sync về client đầu
  const moveWall = Date.now() - t0;
  const movedCount = [...first.state.players.entries()].filter(([id, p]) => Math.abs(p.x - spawnX.get(id)) >= 20).length;
  console.log(`move: ${N * ROUNDS} move trong ${moveWall}ms (${(N * ROUNDS / (moveWall / 1000)).toFixed(0)} msg/giây gửi); ${movedCount}/${N} người đã dời >=20px trong state`);
  assert.ok(movedCount >= Math.ceil(N * 0.75), `chỉ ${movedCount}/${N} người dời vị trí, kỳ vọng >=75%`);

  // 4) Chat: 3 vòng cách nhau 550ms, mỗi vòng mọi client gửi 1 tin
  t0 = Date.now();
  const CHAT_ROUNDS = 3;
  for (let round = 0; round < CHAT_ROUNDS; round++) {
    rooms.forEach((r, i) => r.send('chat', `load-chat r${round} from ${i}`));
    await sleep(550);
  }
  await waitFor(() => chatsReceived >= N, `client đầu nhận >=${N} chat`, 5000).catch(() => {});
  await sleep(300);
  const chatWall = Date.now() - t0;
  console.log(`chat: gửi ${N * CHAT_ROUNDS} tin trong ${chatWall}ms; client đầu nhận ${chatsReceived}/${N * CHAT_ROUNDS}`);
  assert.ok(chatsReceived >= N, `client đầu chỉ nhận ${chatsReceived} chat, kỳ vọng >=${N} (ít nhất 1 tin/người)`);

  // 5) Rời phòng song song (kích hoạt savePlayer cho từng nhân vật)
  t0 = Date.now();
  await Promise.all(rooms.map((r) => r.leave().catch(() => {})));
  await sleep(500);
  const saved = (await pool.query('select count(*)::int as n from characters where updated_at > created_at')).rows[0].n;
  console.log(`leave: ${N} client rời trong ${Date.now() - t0}ms; nhân vật đã save DB khi rời: ${saved}/${N}`);
  assert.ok(saved >= Math.ceil(N * 0.75), `chỉ ${saved}/${N} nhân vật được save khi rời phòng`);

  console.log(`load: PASS (${N} client, tổng ${Date.now() - tAll}ms)`);
  await close(); process.exit(0);
} catch (e) {
  console.error(`load: FAIL - ${e.message} (tổng ${Date.now() - tAll}ms)`);
  await close(); process.exit(1);
}
