// No Phaser import here: test/monster-tex.test.mjs loads this file directly.
// Whole words only: "Hồn" (soul) starts with "Hồ" (fox).
const REGULAR: [RegExp, string][] = [
  [/(^|\s)Thỏ(\s|$)/, 'mob-rabbit'],
  [/(^|\s)Hồ(\s|$)/, 'mob-fox'],
  [/(^|\s)Điệp(\s|$)/, 'mob-butterfly'],
  [/Chiến Hồn/, 'mob4-ghost-6'],
  [/Hồn Thú/, 'mob4-ghost-8'],
  [/Khôi Lỗi/, 'mob-element-4'],
  [/Hỏa Linh/, 'mob-element-0'],
];

export function monsterTexKey(m: { name?: string; boss?: boolean }): string {
  const name = String(m.name || '');
  const hash = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  if (m.boss) return `boss2-${hash % 16}`;
  return REGULAR.find(([re]) => re.test(name))?.[1] ?? `mob-forest-${hash % 16}`;
}
