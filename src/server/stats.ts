export const REALMS = ['Ngưng Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần', 'Anh Biến', 'Vấn Đỉnh', 'Âm Hư', 'Dương Thực', 'Khuy Niết', 'Tịnh Niết', 'Toái Niết', 'Không Niết', 'Không Linh', 'Không Huyền', 'Không Kiếp', 'Kim Tôn', 'Thiên Tôn', 'Đại Thiên Tôn', 'Đạp Thiên'];
export const BONUS_CAP = 120;
const BASE_SPEED = 240; // px per second
const VALID_YI_JING = ['Sinh Tử', 'Nhân Quả', 'Chân Giả', 'Luân Hồi', 'Sát Lục', 'Cấm Chế', 'Thời Gian', 'Không Gian'];
const VALID_ORIGINS = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ', 'Lôi', 'Sinh Tử', 'Nhân Quả', 'Thái Sơ'];

const clamp = (value: unknown, max: number) => Math.max(0, Math.min(max, Math.floor(Number(value) || 0)));

/** Damage bonus from gear, yi jing, origins and body stars; computed on the server, never sent by the client. */
export function computeBonus(state: any): number {
  let bonus = 0;
  for (const slot of ['weapon', 'armor', 'boots', 'ring']) {
    const item = state?.equipment?.[slot];
    bonus += clamp(item?.atk, BONUS_CAP) + clamp(item?.plus, 10);
  }
  if (VALID_YI_JING.includes(state?.yiJing)) bonus += 8;
  if (Array.isArray(state?.origins)) bonus += [...new Set(state.origins.filter((o: any) => VALID_ORIGINS.includes(o)))].slice(0, 3).length * 5;
  bonus += clamp(state?.bodyStar, 9) * 4;
  return Math.min(BONUS_CAP, bonus);
}

/** The single source of combat numbers for join, reload and breakthroughs. */
export function derivedStats(realm: string, layer: number, state: any) {
  const r = Math.max(0, REALMS.indexOf(realm));
  // Ngưng Khí grows 12 HP per layer up to 288; later realms continue from there with 80 each.
  const realmHp = r === 0 ? 120 + (layer - 1) * 12 : 288 + r * 80;
  return {
    maxHp: realmHp + clamp(state?.equipment?.armor?.hp, 500) + clamp(state?.bodyStar, 9) * 50,
    maxMp: 80 + r * 40,
    power: r * 30 + layer * 2,
    bonus: computeBonus(state),
    speed: BASE_SPEED * (1 + (state?.activeMount ? 0.5 : 0) + (state?.activeWing ? 0.15 : 0)),
  };
}
