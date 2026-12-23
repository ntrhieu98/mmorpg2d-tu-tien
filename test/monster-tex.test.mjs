// Monster names pick the sprite. "Hồn" (soul) starts with "Hồ" (fox), so a plain includes() drew every ghost as a fox.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { monsterTexKey } from '../src/client/monster-tex.ts';

const read = (f) => fs.readFileSync(new URL(`../src/server/${f}`, import.meta.url), 'utf8');

test('only fox monsters use the fox sprite', () => {
  assert.equal(monsterTexKey({ name: 'Linh Hồ' }), 'mob-fox');
  for (const name of ['Hồn Thú', 'Cổ Chiến Hồn', 'Bí Cảnh Hồn Thú'])
    assert.notEqual(monsterTexKey({ name }), 'mob-fox', name);
});

test('only rabbit monsters use the rabbit sprite', () => {
  assert.equal(monsterTexKey({ name: 'Yêu Thỏ' }), 'mob-rabbit');
  for (const name of ['Thủ Sơn Khôi Lỗi', 'Bí Cảnh Khôi Lỗi', 'Hỏa Linh Thú', 'Hồn Thú', 'Cổ Chiến Hồn'])
    assert.notEqual(monsterTexKey({ name }), 'mob-rabbit', name);
});

test('every monster the server spawns, and a nameless one, maps to a sprite file that exists', () => {
  const names = [...(read('world.ts') + read('WorldRoom.ts')).matchAll(/(?:"name": "|\[')([^'"\n]+)/g)].map((m) => m[1]);
  assert.ok(names.includes('Yêu Thỏ') && names.includes('Bí Cảnh Hồn Thú'), 'the pattern no longer finds the monster names');
  assert.ok(names.length >= 7, `found only ${names}`);
  for (const boss of [false, true]) for (const name of ['', ...names]) {
    const key = monsterTexKey({ name, boss });
    assert.ok(fs.existsSync(new URL(`../public/assets/${key}.png`, import.meta.url)), `${name} -> ${key}`);
  }
});
