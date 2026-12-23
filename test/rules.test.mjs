// The HUD's cultivation ring follows the same numbers the server uses to raise a layer and to allow a tribulation.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { realmProgress, TOP_LAYER } from '../dist-server/rules.js';
import { REALMS } from '../dist-server/stats.js';

test('realmProgress fills one bead per layer, then aims at the tribulation', () => {
  assert.deepEqual(realmProgress('Ngưng Khí', 1, 0), { beads: 0, goal: '0/120 tu vi' });
  assert.deepEqual(realmProgress('Ngưng Khí', 4, 420), { beads: 3.5, goal: '420/480 tu vi' });
  assert.equal(realmProgress('Ngưng Khí', 4, 100).beads, 3, 'a failed tribulation can leave less than the layer needs');
  assert.deepEqual(realmProgress('Ngưng Khí', 15, 1680), { beads: TOP_LAYER, goal: 'Đủ tu vi độ kiếp' });
  assert.equal(realmProgress('Ngưng Khí', 15, 300).goal, '300/500 tu vi');
  assert.deepEqual(realmProgress('Trúc Cơ', 1, 500), { beads: 7.5, goal: '500/1000 tu vi' });
  assert.equal(realmProgress(REALMS.at(-2), 1, 0).goal, 'Vượt đủ 9 cầu');
  assert.equal(realmProgress(REALMS.at(-1), 1, 0).goal, 'Đỉnh cảnh giới');
});
