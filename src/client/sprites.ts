import Phaser from 'phaser';

// Pixel-art textures drawn from pixel maps + detailed procedural tiles/decor.
// Warm late-afternoon xianxia palette, Stardew-like readability, original art.
const THEMES: Record<string, [number, number, number]> = {
  village: [0x4a9a4e, 0x55a856, 0xffd98a], sect: [0x4a8a62, 0x55a06e, 0xffe9a8],
  battlefield: [0x8a7355, 0x9a8260, 0xc75a4a], sea: [0x3a9ab5, 0x45a9c2, 0xbff3ff],
  chutuoc: [0xa86a4a, 0xb87a52, 0xffa04a], tuyetvuc: [0xe8f2f8, 0xf4fafd, 0xa8dcff],
  thienvan: [0x4a3a7a, 0x554588, 0xd9d2ff], lathien: [0x3a4a7a, 0x455588, 0x8fa3ff],
  dongphugioi: [0x5f4a7a, 0x6b5588, 0xf2d38a], tiencuong: [0x7a4a6b, 0x88557a, 0xf2a7c3],
  dapthien: [0x23234a, 0x2c2c58, 0xffffff], cave: [0x4a5a4a, 0x556655, 0x8affb0],
};
function shade(c: number, f: number) {
  const r = Math.min(255, ((c >> 16) & 255) * f), g = Math.min(255, ((c >> 8) & 255) * f), b = Math.min(255, (c & 255) * f);
  return (r << 16) | (g << 8) | b;
}
export function makeTextures(scene: Phaser.Scene) {
  const origGen = Phaser.GameObjects.Graphics.prototype.generateTexture;
  // skip generating keys already loaded from hand-drawn assets
  const gproto: any = Phaser.GameObjects.Graphics.prototype;
  gproto.generateTexture = function (key: string, w?: number, h?: number) {
    if (scene.textures.exists(key)) return this;
    return origGen.call(this, key, w, h);
  };
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  const px = (x: number, y: number, w: number, h: number, c: number, a = 1) => g.fillStyle(c, a).fillRect(x, y, w, h);
  // ---- ground tiles: grass blades / sand / snow / starfield detail, no grid lines
  for (const [theme, [a, b, accent]] of Object.entries(THEMES)) {
    for (let v = 0; v < 4; v++) {
      g.clear(); px(0, 0, 64, 64, v % 2 ? b : a);
      let seed = v * 97 + theme.length * 31;
      const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
      for (let i = 0; i < 55; i++) { // texture speckle
        px(Math.floor(rnd() * 62), Math.floor(rnd() * 62), 2, 2, shade(v % 2 ? a : b, 0.85 + rnd() * 0.35), 0.8);
      }
      for (let i = 0; i < 26; i++) { // grass blades / sparkles
        const x = Math.floor(rnd() * 60), y = Math.floor(rnd() * 58);
        px(x, y, 2, 5, shade(a, 1.25)); px(x + 3, y + 2, 2, 4, shade(a, 0.8));
      }
      if (v === 3) for (let i = 0; i < 5; i++) px(6 + rnd() * 50, 6 + rnd() * 50, 3, 3, accent, 0.9); // flowers/stars
      g.generateTexture(`tile-${theme}-${v}`, 64, 64);
    }
  }
  // dirt path + stone path + water
  const ground = (key: string, base: number, speck: number, edge: number) => {
    g.clear(); px(0, 0, 64, 64, base);
    let seed = base; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = 0; i < 70; i++) px(Math.floor(rnd() * 60), Math.floor(rnd() * 60), 3, 2, shade(speck, 0.8 + rnd() * 0.5), 0.85);
    for (let i = 0; i < 8; i++) px(Math.floor(rnd() * 56), Math.floor(rnd() * 56), 6, 4, edge, 0.7);
    g.generateTexture(key, 64, 64);
  };
  ground('tile-path', 0xc9a06b, 0xb08a52, 0xe0bc85);
  ground('tile-stone', 0x9aa3a8, 0x7e888e, 0xc4ccd0);
  ground('tile-water', 0x3a9ac2, 0x57b8d9, 0xbff3ff);
  ground('tile-farm', 0x7a5230, 0x66401f, 0x8aff7a);
  // ---- character from pixel map (24x36, scaled x2 in game)
  const charMap = [
    '......hhhhhhhh......',
    '....hhhhhhhhhhhh....',
    '...hhhhhhhhhhhhhh...',
    '...hhhssssssshhh....',
    '...hhsssssssshh.....',
    '...hhsesssses h.....'.replace(' ', 's'),
    '...hhsssssssshh.....',
    '....hhssssssh.......',
    '.....hsssssh........',
    '..rrrrrwwwwwrrrrr...',
    '.rrrrrrwwwwwrrrrrr..',
    '.rrrrrwwwwwwwrrrrr..',
    '.rsrrrwwwwwrrr sr...'.replace(/ /g, 'r'),
    '.rsrrrrrrrrrrrrsr...',
    '..rrrrggggggrrrr....',
    '..rrrrrrrrrrrrrr....',
    '...rrrrrrrrrrrr.....',
    '...rrrrrrrrrrrr.....',
    '..rrrrrrrrrrrrrr....',
    '..rrrrrrrrrrrrrr....',
    '.rrrrrrrrrrrrrrrr...',
    '.rrrrrrrrrrrrrrrr...',
    '.rrrrrrrrrrrrrrrr...',
    '..dddddddddddddd....',
  ];
  const drawChar = (key: string, robe: number, hair: number, trim: number, frame = 0) => {
    g.clear();
    const dark = shade(robe, 0.62), mid = shade(robe, 0.82), light = shade(robe, 1.12);
    g.fillStyle(0x000000, 0.3).fillEllipse(36, 91, 44, 10);
    // phi kiếm sau lưng (lưỡi + chuôi + tua kiếm)
    for (let i = 0; i < 16; i++) px(50 + i, 34 - i * 2, 4, 3, i % 3 ? 0xd9e6f2 : 0xffffff);
    px(46, 36, 8, 4, 0xf2c94c); px(44, 40, 4, 10, 0xc75a3a); px(45, 50, 3, 5, 0xf2c94c);
    // tóc dài sau lưng nhiều lớp sợi
    for (let i = 0; i < 9; i++) { const x = 18 + i * 4; px(x, 16, 4, 52 - Math.abs(i - 4) * 4, i % 2 ? shade(hair, 1.25) : hair); }
    px(20, 62, 32, 4, hair);
    // tay áo rộng hai bên + cổ tay
    g.fillStyle(mid).fillTriangle(8, 44, 24, 38, 16, 68); g.fillStyle(mid).fillTriangle(64, 44, 48, 38, 56, 68);
    g.fillStyle(light).fillTriangle(12, 46, 23, 41, 17, 63); g.fillStyle(light).fillTriangle(60, 46, 49, 41, 55, 63);
    px(11, 62, 9, 5, trim); px(52, 62, 9, 5, trim); // cổ tay áo viền
    px(13, 67, 6, 6, 0xf6cfa5); px(53, 67, 6, 6, 0xf6cfa5); // bàn tay
    // thân áo: lớp trong trắng cổ chữ V + lớp ngoài + nếp gấp
    px(22, 36, 28, 34, robe);
    g.fillStyle(0xfdf6e8).fillTriangle(27, 36, 45, 36, 36, 52);
    g.fillStyle(light).fillTriangle(22, 36, 32, 36, 27, 58); g.fillStyle(dark).fillTriangle(50, 36, 40, 36, 45, 58);
    px(25, 38, 3, 30, trim); px(44, 38, 3, 30, trim); // viền áo dọc
    for (let i = 0; i < 4; i++) px(26 + i * 7, 56, 2, 14, shade(robe, 0.75), 0.85);
    // đai lưng + ngọc bội + dây treo
    px(21, 52, 30, 6, 0x3a2f4a); px(21, 52, 30, 2, 0xf2c94c);
    px(33, 51, 6, 8, 0x57c7b8); px(34, 52, 4, 3, 0xeafffa);
    px(39, 58, 2, 9, 0xc75a3a); px(38, 67, 4, 4, 0xf2c94c);
    // vạt váy trường bào xòe + viền gấu thêu
    g.fillStyle(robe).fillTriangle(22, 58, 50, 58, 58, 88); g.fillStyle(robe).fillTriangle(22, 58, 14, 88, 58, 88);
    g.fillStyle(mid).fillTriangle(30, 58, 42, 58, 36, 88);
    for (let i = 0; i < 6; i++) px(18 + i * 7, 74 + (i % 2) * 3, 2, 12, shade(robe, 0.72), 0.8);
    px(14, 85, 44, 4, trim); px(16, 83, 40, 2, 0xf2c94c, 0.9);
    // giày mây
    const step = [0, 3, 0, -3][frame];
    px(24 + step, 89, 10, 5, 0x2a2a3a); px(38 - step, 89, 10, 5, 0x2a2a3a);
    px(24 + step, 89, 10, 2, trim); px(38 - step, 89, 10, 2, trim);
    // đầu: mặt, tai, mắt, mày, mũi, môi, má hồng
    px(24, 12, 24, 24, 0xf6cfa5); px(22, 20, 3, 8, 0xf6cfa5); px(47, 20, 3, 8, 0xf6cfa5);
    px(28, 23, 5, 2, 0x2a2a2a); px(39, 23, 5, 2, 0x2a2a2a); // mày
    px(29, 26, 4, 4, 0xffffff); px(39, 26, 4, 4, 0xffffff);
    px(30, 27, 3, 3, 0x2a2a2a); px(40, 27, 3, 3, 0x2a2a2a);
    px(35, 29, 2, 4, 0xe0aa7e); px(33, 34, 6, 2, 0xc75a6b);
    px(26, 30, 4, 3, 0xffb7a5, 0.8); px(42, 30, 4, 3, 0xffb7a5, 0.8);
    // tóc mái + hai lọn trước ngực + phát quan/trâm ngọc
    px(22, 6, 28, 10, hair); px(20, 10, 6, 26, hair); px(46, 10, 6, 26, hair);
    px(24, 8, 24, 3, shade(hair, 1.35));
    g.fillStyle(hair).fillTriangle(24, 14, 34, 14, 26, 22); g.fillStyle(hair).fillTriangle(48, 14, 38, 14, 46, 22);
    px(21, 34, 5, 20, shade(hair, 1.15)); px(46, 34, 5, 20, shade(hair, 1.15));
    px(30, 0, 12, 7, 0x2a2a3a); px(32, 1, 8, 3, 0xf2c94c); px(34, 2, 4, 4, 0x57c7b8); // phát quan
    px(16, 4, 40, 2, 0xd9c98a); px(54, 3, 4, 4, 0xffb7d5); // trâm ngang + hoa trâm
    // dải lụa tiên khí bay hai bên
    for (let i = 0; i < 8; i++) { const sway = [0,2,0,-2][frame]; px(4 + (i % 3) * 2 + sway, 40 + i * 5, 5, 4, trim, 0.92); px(63 - (i % 3) * 2 - sway, 40 + i * 5, 5, 4, trim, 0.92); }
    g.generateTexture(key, 72, 96);
  };
  for (let f = 0; f < 4; f++) {
    drawChar(`char-player-${f}`, 0xe8e4da, 0x1f2430, 0x8a9ab5, f);
    drawChar(`char-other-${f}`, 0x3a4a6b, 0x2a2a3a, 0xf2c94c, f);
  }
  drawChar('char-player', 0xe8e4da, 0x1f2430, 0x8a9ab5); // Lâm Nghịch-style bạch y xám, tóc đen dài
  drawChar('char-other', 0x3a4a6b, 0x2a2a3a, 0xf2c94c);
  drawChar('char-npc', 0xa86a8a, 0x3a2a2a, 0xffe9a8);
  // Đạo Ảnh outfit variants (mỗi nhân vật một bảng màu)
  drawChar('char-vuonglam', 0xe8e4da, 0x1f2430, 0x8a9ab5);
  drawChar('char-lymouyen', 0xfdf6e8, 0x3a2a3a, 0xffb7d5);
  drawChar('char-tudonam', 0xb53a2e, 0x6b2a1a, 0xffa04a);
  drawChar('char-hongdiep', 0x7ab5d9, 0xe8f2f8, 0xbff3ff);
  drawChar('char-thienthan', 0x2a2a3a, 0xd9d2ff, 0xf2c94c);
  // orbiting artifact orb (Nghịch Mệnh Châu) + aura ring
  g.clear(); g.fillStyle(0xbff3ff, 0.3).fillCircle(12, 12, 11);
  g.fillStyle(0x57c7b8).fillCircle(12, 12, 7); g.fillStyle(0xeafffa).fillCircle(9, 9, 3);
  g.generateTexture('artifact-orb', 24, 24);
  g.clear(); g.lineStyle(3, 0x8affd9, 0.55).strokeEllipse(36, 12, 68, 20);
  g.lineStyle(2, 0xffffff, 0.35).strokeEllipse(36, 12, 54, 14);
  g.generateTexture('aura', 72, 24);
  // ---- trees / bamboo / peach
  const tree = (key: string, leaf: number, blossom: number) => {
    g.clear(); g.fillStyle(0x000000, 0.25).fillEllipse(40, 92, 52, 10);
    px(36, 58, 8, 34, 0x6b4a2e); px(32, 66, 5, 14, 0x5a3d24); px(43, 62, 5, 16, 0x5a3d24);
    const blobs: [number, number, number][] = [[40, 30, 30], [20, 42, 20], [60, 42, 20], [30, 18, 18], [52, 16, 17], [40, 48, 24]];
    for (const [x, y, r] of blobs) g.fillStyle(shade(leaf, 0.8)).fillCircle(x, y + 3, r);
    for (const [x, y, r] of blobs) g.fillStyle(leaf).fillCircle(x, y, r);
    for (const [x, y, r] of blobs) g.fillStyle(shade(leaf, 1.2), 0.8).fillCircle(x - r / 3, y - r / 3, r / 2);
    let seed = leaf; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = 0; i < 46; i++) px(8 + rnd() * 64, 2 + rnd() * 58, 3, 3, blossom, 0.95);
    g.generateTexture(key, 80, 96);
  };
  tree('tree-pine', 0x2e7a4a, 0x8affb0);
  tree('tree-peach', 0x5aa85a, 0xffb7d5);
  tree('tree-autumn', 0xc97a3a, 0xffd98a);
  g.clear(); // bamboo cluster
  for (const x of [12, 28, 44]) { px(x, 14, 5, 78, 0x4a9a5a); px(x, 14, 2, 78, 0x6bc47a);
    for (let y = 28; y < 90; y += 16) px(x, y, 5, 3, 0x357a47);
    for (let i = 0; i < 5; i++) { const ly = 8 + i * 13; g.fillStyle(0x5ab56a).fillEllipse(x - 7, ly, 16, 6); g.fillStyle(0x6bc47a).fillEllipse(x + 10, ly + 6, 16, 6); } }
  g.generateTexture('bamboo', 64, 96);
  // ---- house / pavilion / stall / lantern / rock / fence
  g.clear(); g.fillStyle(0x000000, 0.22).fillEllipse(80, 118, 150, 14);
  px(28, 62, 104, 52, 0xf3e2c2); px(28, 62, 104, 6, 0xd9bd8f); // walls
  px(70, 82, 20, 32, 0x7a4a2e); px(86, 96, 3, 3, 0xf2c94c); // door
  px(40, 76, 18, 18, 0x9ad9f2); px(102, 76, 18, 18, 0x9ad9f2); // windows
  g.lineStyle(3, 0x7a4a2e).strokeRect(40, 76, 18, 18).strokeRect(102, 76, 18, 18);
  g.fillStyle(0x8a4a3a).fillTriangle(8, 64, 152, 64, 80, 14); // roof
  g.fillStyle(0xa85a45).fillTriangle(20, 64, 140, 64, 80, 24);
  for (let i = 0; i < 9; i++) px(24 + i * 14, 56 - Math.abs(i - 4) * -2, 8, 4, 0x6b3a2e, 0.6);
  px(72, 8, 16, 8, 0xf2c94c); // ridge ornament
  g.generateTexture('house', 160, 124);
  g.clear(); g.fillStyle(0x000000, 0.22).fillEllipse(60, 92, 110, 12);
  for (const x of [14, 100]) px(x, 44, 6, 46, 0x8a3a3a);
  px(10, 86, 100, 6, 0x7a4a2e);
  g.fillStyle(0x3a6a8a).fillTriangle(2, 46, 118, 46, 60, 6);
  g.fillStyle(0x4a82a8).fillTriangle(14, 46, 106, 46, 60, 16);
  px(52, 2, 16, 7, 0xf2c94c);
  g.generateTexture('pavilion', 120, 96);
  g.clear(); px(6, 40, 68, 34, 0x9a6b45); px(6, 40, 68, 6, 0x7a5230);
  for (const x of [8, 66]) px(x, 18, 5, 56, 0x7a4a2e);
  g.fillStyle(0xc75a6b).fillTriangle(0, 22, 80, 22, 40, 0);
  for (let i = 0; i < 6; i++) px(12 + i * 10, 50, 7, 7, [0xffd98a, 0x8affb0, 0xffb7d5][i % 3]);
  g.generateTexture('stall', 80, 76);
  g.clear(); px(14, 22, 4, 44, 0x5a3d24); px(6, 8, 20, 18, 0xffdf8a); px(6, 8, 20, 3, 0xc75a3a); px(6, 23, 20, 3, 0xc75a3a);
  g.fillStyle(0xffdf8a, 0.25).fillCircle(16, 17, 20);
  g.generateTexture('lantern', 32, 68);
  g.clear(); g.fillStyle(0x8a949a).fillEllipse(26, 30, 48, 30); g.fillStyle(0xaab4ba).fillEllipse(20, 22, 30, 18);
  px(12, 16, 8, 4, 0xc4ccd0); px(30, 28, 10, 4, 0x6e7a80);
  g.generateTexture('rock', 52, 44);
  g.clear(); for (const x of [2, 22, 42]) px(x, 8, 5, 26, 0x9a6b45); px(0, 14, 64, 5, 0xb08a52); px(0, 25, 64, 5, 0xb08a52);
  g.generateTexture('fence', 64, 36);
  // ---- monsters: fox / golem / dragon-ish variants
  const mob = (key: string, body: number, boss: boolean) => {
    g.clear(); const s = boss ? 96 : 64;
    g.fillStyle(0x000000, 0.28).fillEllipse(s / 2, s - 5, s * 0.72, 10);
    g.fillStyle(shade(body, 0.75)).fillEllipse(s / 2, s * 0.62, s * 0.82, s * 0.6); // body shade
    g.fillStyle(body).fillEllipse(s / 2, s * 0.58, s * 0.8, s * 0.58);
    g.fillStyle(shade(body, 1.18)).fillEllipse(s / 2, s * 0.68, s * 0.5, s * 0.34); // belly
    g.fillStyle(body).fillCircle(s / 2, s * 0.34, s * 0.27); // head
    g.fillStyle(shade(body, 0.85)).fillTriangle(s * 0.26, s * 0.2, s * 0.4, s * 0.18, s * 0.28, s * 0.02); // ears
    g.fillStyle(shade(body, 0.85)).fillTriangle(s * 0.74, s * 0.2, s * 0.6, s * 0.18, s * 0.72, s * 0.02);
    g.fillStyle(0xffffff).fillCircle(s * 0.42, s * 0.33, s * 0.055).fillCircle(s * 0.58, s * 0.33, s * 0.055);
    g.fillStyle(0x2a2a2a).fillCircle(s * 0.42, s * 0.34, s * 0.03).fillCircle(s * 0.58, s * 0.34, s * 0.03);
    px(s / 2 - 2, s * 0.42, 4, 3, 0xc75a6b); // nose
    g.fillStyle(shade(body, 0.8)).fillEllipse(s * 0.88, s * 0.62, s * 0.3, s * 0.18); // tail
    g.fillStyle(0xffffff, 0.9).fillEllipse(s * 0.97, s * 0.6, s * 0.14, s * 0.12);
    if (boss) { g.lineStyle(4, 0xf2c94c, 0.95).strokeCircle(s / 2, s / 2, s * 0.47);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; px(s / 2 + Math.cos(a) * s * 0.47 - 3, s / 2 + Math.sin(a) * s * 0.47 - 3, 6, 6, 0xffe9a8); } }
    g.generateTexture(key, s, s);
  };
  mob('mob', 0xe59a5a, false);
  mob('mob-boss', 0xd95d6a, true);

  // sơn môn gate arch (cổng tông môn)
  g.clear(); g.fillStyle(0x000000, 0.22).fillEllipse(90, 132, 170, 14);
  for (const x of [18, 148]) { px(x, 52, 14, 78, 0x8a3a3a); px(x - 2, 48, 18, 8, 0xf2c94c); px(x + 3, 60, 8, 60, 0xa84a4a); }
  px(8, 38, 164, 14, 0x6b3a2e); px(8, 38, 164, 4, 0xf2c94c);
  g.fillStyle(0x3a6a8a).fillTriangle(0, 40, 180, 40, 90, 4); g.fillStyle(0x4a82a8).fillTriangle(16, 40, 164, 40, 90, 14);
  px(78, 0, 24, 9, 0xf2c94c); px(62, 56, 56, 26, 0x2a2a3a); px(66, 60, 48, 18, 0xfdf6e8);
  g.generateTexture('gate', 180, 138);
  // núi xa + thác nước
  g.clear(); g.fillStyle(0x5a7a8a, 0.9).fillTriangle(0, 150, 90, 30, 180, 150);
  g.fillStyle(0x6e93a5).fillTriangle(70, 150, 170, 10, 270, 150); g.fillStyle(0xffffff, 0.95).fillTriangle(148, 42, 170, 10, 192, 42);
  g.fillStyle(0x4a6a7a).fillTriangle(190, 150, 280, 50, 360, 150);
  for (let i = 0; i < 26; i++) px(160 + (i % 5) * 4, 46 + i * 4, 3, 5, 0xbff3ff, 0.85); // thác
  g.generateTexture('mountains', 360, 152);
  // cầu đá qua hồ
  g.clear(); g.fillStyle(0x9aa3a8).fillEllipse(90, 44, 176, 52); g.fillStyle(0xb8c0c6).fillEllipse(90, 36, 176, 46);
  for (let i = 0; i < 9; i++) px(10 + i * 20, 8 + Math.abs(i - 4) * 3, 5, 22, 0x7e888e);
  px(4, 12, 172, 5, 0xc4ccd0); for (let i = 0; i < 12; i++) px(8 + i * 15, 34, 9, 4, 0x7e888e, 0.7);
  g.generateTexture('bridge', 180, 72);
  // khóm hoa + cỏ + nấm linh chi
  const tuft = (key: string, c1: number, c2: number) => { g.clear();
    for (let i = 0; i < 12; i++) { const x = 4 + i * 4; px(x, 18 - (i % 4) * 4, 3, 16, i % 2 ? 0x3f8a4f : 0x55a856); }
    for (let i = 0; i < 6; i++) { px(6 + i * 8, 4 + (i % 3) * 5, 5, 5, i % 2 ? c1 : c2); px(8 + i * 8, 6 + (i % 3) * 5, 2, 2, 0xffffff); }
    g.generateTexture(key, 54, 36); };
  tuft('flowers', 0xff8ab5, 0xffd24a); tuft('herbs', 0x8affb0, 0xbff3ff);
  g.clear(); px(14, 18, 8, 14, 0xf3e2c2); g.fillStyle(0xc75a3a).fillEllipse(18, 16, 34, 18);
  px(10, 10, 5, 4, 0xffffff); px(22, 8, 4, 4, 0xffffff); g.generateTexture('mushroom', 36, 34);
  // ---- SKILL textures: phi kiếm, kiếm khí cong, trận pháp, sét, cầu lửa/băng
  g.clear(); g.fillStyle(0x9ad9ff, 0.4).fillTriangle(0, 2, 44, 12, 0, 22);
  g.fillStyle(0xffffff).fillTriangle(10, 6, 46, 12, 10, 18); px(4, 9, 10, 6, 0xf2c94c); px(0, 7, 5, 10, 0xc75a3a);
  g.generateTexture('fx-sword', 48, 24);
  g.clear(); g.lineStyle(9, 0xbff3ff, 0.55).beginPath(); g.arc(36, 36, 28, -0.9, 0.9); g.strokePath();
  g.lineStyle(5, 0xffffff, 0.95).beginPath(); g.arc(36, 36, 28, -0.8, 0.8); g.strokePath();
  g.generateTexture('fx-slash', 72, 72);
  g.clear(); g.lineStyle(3, 0xffe9a8, 0.95).strokeCircle(60, 30, 56);
  g.lineStyle(2, 0x8affd9, 0.9).strokeCircle(60, 30, 42); g.lineStyle(2, 0xffffff, 0.8).strokeCircle(60, 30, 26);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
    px(60 + Math.cos(a) * 56 - 3, 30 + Math.sin(a) * 28 - 3, 6, 6, 0xffe9a8);
    g.lineStyle(1, 0x8affd9, 0.6).lineBetween(60, 30, 60 + Math.cos(a) * 56, 30 + Math.sin(a) * 28); }
  g.generateTexture('fx-formation', 120, 60);
  g.clear(); g.fillStyle(0xffa04a, 0.35).fillCircle(18, 18, 17); g.fillStyle(0xff7a3a).fillCircle(18, 18, 11);
  g.fillStyle(0xffd24a).fillCircle(15, 15, 6); g.fillStyle(0xffffff).fillCircle(13, 13, 3);
  g.generateTexture('fx-fireball', 36, 36);
  g.clear(); g.fillStyle(0xbff3ff, 0.4).fillCircle(18, 18, 17);
  g.fillStyle(0x7be7ff).fillTriangle(18, 2, 26, 20, 18, 34); g.fillStyle(0xeafffa).fillTriangle(18, 6, 10, 20, 18, 30);
  g.generateTexture('fx-ice', 36, 36);

  // liễu rủ bên hồ (willow) + lá sen + hoa sen
  g.clear(); g.fillStyle(0x000000,0.25).fillEllipse(50,104,70,10);
  px(45,58,10,44,0x6b4a2e); px(38,70,6,20,0x5a3d24); px(56,66,6,24,0x5a3d24);
  for(let i=0;i<16;i++){const x=6+i*6; const len=44+((i*37)%36);
    px(x,16,4,len,i%2?0x4a9a5a:0x357a47); px(x+1,16,2,len,0x6bc47a);}
  g.fillStyle(0x3f8a4f).fillEllipse(50,20,96,36); g.fillStyle(0x55a856).fillEllipse(50,14,80,28);
  g.generateTexture('tree-willow',100,110);
  g.clear(); g.fillStyle(0x2e7a4a).fillEllipse(20,14,38,24); g.fillStyle(0x3f9a5f).fillEllipse(18,12,30,18);
  px(24,4,8,8,0xffb7d5); px(26,6,4,4,0xfff2b8); g.generateTexture('lily',42,28);
  // cột lửa skill lớn (fire pillar nhiều lớp)
  g.clear();
  for(let i=0;i<22;i++){const y=150-i*7; const w=44-i*1.4;
    g.fillStyle(i%3?0xff7a3a:0xffa04a,0.92).fillEllipse(40,y,w,16);
    g.fillStyle(0xffd24a,0.95).fillEllipse(40,y,w*0.55,12);}
  g.fillStyle(0xffffff,0.9).fillEllipse(40,96,16,90);
  g.fillStyle(0xff5a2e,0.5).fillEllipse(40,152,76,18);
  g.generateTexture('fx-pillar',80,160);
  // portal
  g.clear(); g.fillStyle(0x7be7ff, 0.22).fillCircle(42, 42, 40);
  g.lineStyle(5, 0x7be7ff, 0.95).strokeCircle(42, 42, 33);
  g.lineStyle(2, 0xffffff, 0.85).strokeCircle(42, 42, 23);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; px(42 + Math.cos(a) * 33 - 3, 42 + Math.sin(a) * 33 - 3, 6, 6, 0xbff3ff); }
  g.generateTexture('portal', 84, 84);
  g.destroy();
}
export const groundColour = (map: string) => '#' + THEMES[themeOf(map)][0].toString(16).padStart(6, '0');
export function themeOf(map: string) {
  if (map.startsWith('bicanh:')) return 'lathien';
  return THEMES[map] ? map : 'village';
}
