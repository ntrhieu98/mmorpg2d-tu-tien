// The village is laid out by hand: moving a house must not bury a place where players stand, talk or fight.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS, NPCS, MONSTERS, PORTALS } from '../dist-server/world.js';

const root = new URL('../', import.meta.url);
const { scenery } = JSON.parse(fs.readFileSync(new URL('src/client/village.json', root), 'utf8'));
const art = (key) => new URL(`public/assets/village/${key}.png`, root);

test('every piece of scenery has its art', () => {
  assert.ok(fs.existsSync(new URL('public/assets/village/ground.jpg', root)));
  for (const [key] of scenery) assert.ok(fs.existsSync(art(key)), key);
});

test('scenery never stands in front of a spawn point, portal, NPC or monster', () => {
  const here = (list) => list.filter((o) => o.map === 'village').map((o) => ({ name: o.name ?? o.label ?? o.id, x: o.x, y: o.y }));
  const points = [{ name: 'spawn', x: 800, y: 620 }, { name: 'arrival from the sect', x: 800, y: 240 }, ...here(NPCS), ...here(MONSTERS), ...here(PORTALS)];
  assert.ok(points.length >= 10, `only ${points.length} points`);
  const size = Object.fromEntries(scenery.map(([key]) => { const png = fs.readFileSync(art(key)); return [key, { w: png.readUInt32BE(16), h: png.readUInt32BE(20) }]; }));
  for (const p of points) for (const [key, x, footY, scale] of scenery) {
    const { w, h } = size[key], feet = p.y + 42;
    const hidden = footY > feet && footY - h * scale < p.y && Math.abs(p.x - x) < w * scale / 2;
    const onBase = Math.abs(p.x - x) < w * scale * 0.35 && feet > footY - 25 && feet <= footY;
    assert.ok(!hidden && !onBase, `${key} at ${x},${footY} covers ${p.name}`);
  }
});

test('the village uses no names from the source novel', () => {
  const text = MAPS.village.name + NPCS.filter((n) => n.map === 'village').map((n) => n.name + n.dialogue).join();
  assert.doesNotMatch(text, /Vương|Trương Hổ|Chu Như|Lâm Nghịch|Uyển Nhi/);
});
