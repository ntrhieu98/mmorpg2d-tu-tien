import Phaser from 'phaser';
import { Client, Room, Callbacks } from '@colyseus/sdk';
import { groundColour, makeTextures, themeOf } from './sprites';
import { me as loadMe, mountPanel, runAction } from './panel';
import { mountHud } from './hud';
import { monsterTexKey } from './monster-tex';
import village from './village.json';
import { COOLDOWN_MS } from '../server/rules';

const MAP_NAMES: Record<string,string> = { village:'Sơn Thôn', sect:'Cửu Tiêu Tông', battlefield:'Vực Ngoại Chiến Trường', sea:'Huyết Hải', chutuoc:'Hỏa Phượng Quốc', tuyetvuc:'Tuyết Vực · Luyện Hồn Tông', thienvan:'Thiên Cơ Tinh', lathien:'Tinh Hà Vực Tinh Vực', dongphugioi:'Động Phủ Giới', tiencuong:'Thượng Giới Đại Lục', dapthien:'Cầu Đạp Thiên' };
// 12 Đạo Ảnh: anim-<anim>-{down,left,right,up}-{0..3} khung đi, cast-<cast>-{attack,cast,meditate,life}-{0..3}
const DAO_ANH_FORMS = [
  { name:'Lâm Nghịch', anim:'lamnghich', cast:'lamnghich' }, { name:'Uyển Nhi', anim:'uyennhi', cast:'uyennhi' },
  { name:'Nam Cung Liệt', anim:'namcung', cast:'namcung' }, { name:'Điệp Vũ', anim:'diepv', cast:'diepv' },
  { name:'Thanh Lôi', anim:'thanhthuy2', cast:'thanhthuy' }, { name:'Cự Nham', anim:'thacsen', cast:'thacsen' },
  { name:'Thiên Cơ Tử', anim:'thienco', cast:'thienco' }, { name:'Ảnh Vô Tung', anim:'donthien2', cast:'donthien' },
  { name:'Kim Giáp Hầu', anim:'langhau', cast:'langhau' }, { name:'Tuyết Vũ Dao', anim:'tuyetvu', cast:'tuyetvu' },
  { name:'Bạch Kiếm Sinh', anim:'chudat2', cast:'chudat' }, { name:'Tử Mị Nhi', anim:'liumy', cast:'liumy' },
];
// mục tiêu chính tuyến khớp CHAPTERS phía server (progression.ts), chỉ để hiển thị tracker
const CHAPTER_OBJECTIVES = [
  'Gặp người trong thôn (đứng gần, bấm F), rồi mở Tu luyện để nhận thưởng',
  'Bái nhập Cửu Tiêu Tông (Hệ thống > Tông & bang)',
  'Hạ 5 quái trên đường tu luyện',
  'Đạt Ngưng Khí tầng 3 hoặc đột phá Trúc Cơ',
  'Hái 6 linh thảo (Hệ thống > Hằng ngày)',
  'Đạt 100 chiến công (PvP / boss)',
];
// texture chỉ có bản procedural trong sprites.ts, không có file assets/<key>.png -> không lazy-load
const PROCEDURAL_ONLY = new Set(['aura', 'artifact-orb', 'fx-fireball', 'tree-autumn']);
const FOOT = 42; // a character's feet are this far below its centre
const depthAt = (y: number) => 5 + y / 1000;
// shortcut: FIT leaves bars on windows narrower than 16:10 or wider than 2:1 (the map is 1600 px wide), enlarge the maps to go wider
const MAX_VIEW_W = 1600;
const viewWidth = () => Math.round(Phaser.Math.Clamp(800 * window.innerWidth / window.innerHeight, 1280, MAX_VIEW_W));
const VILLAGERS: Record<string, string> = { 'npc-truong': 'npc3-sect-10', 'npc-ly': 'npc3-sect-12', 'npc-thuong': 'npc3-town-10', 'npc-vuong': 'donghua-nu-9' };
const KEY_ACTIONS: Record<string, string> = { SPACE: 'normal', ONE: 'q', TWO: 'w', THREE: 'e', FOUR: 'r', G: 'artifact', H: 'pill', F: 'interact', V: 'outfit', X: 'meditate',
  T: 'farm', P: 'pvp', B: 'boss', C: 'char', J: 'keys', I: 'bag', E: 'bag', K: 'cultivate', M: 'music', ESC: 'escape' };
const TYPE = { fontFamily: '"Alegreya Sans"', fontStyle: '500' };
class WorldScene extends Phaser.Scene {
  room?: Room;
  sprites = new Map<string, Phaser.GameObjects.Container>();
  worldObjects: Phaser.GameObjects.GameObject[] = [];
  keys!: Record<string, Phaser.Input.Keyboard.Key>;
  hud!: ReturnType<typeof mountHud>;
  musicOn = false; autoFarm = false; autoFarmCd = 0; nightOverlay!: Phaser.GameObjects.Rectangle; audioCtx?: AudioContext; musicTimer?: number;
  // lazy-load: resolved key -> texture key giữ art vẽ tay (key hoặc key+'~hd' khi key đã có bản procedural)
  resolvedTex = new Map<string, string>(); failedTex = new Set<string>();
  lazyCbs = new Map<string, ((texKey: string) => void)[]>(); inflightTex = new Map<string, string>();
  outfitStep = 0; outfit: { kind: 'default' | 'daoanh' | 'donghua'; daoIdx: number; donghuaKey: string } = { kind: 'default', daoIdx: 0, donghuaKey: '' };
  castUntil = 0; lastCastAt = 0; myName = '';
  monsterViews = new Map<string, any>(); sessionKills = 0;
  countedKillIds = new Set<string>(); // quái đã tính kill cho mình, xóa khi quái sống lại (chống đếm trùng vfx/state)
  lastHitByMonster = new Map<string, { fromMe: boolean; at: number }>(); // đòn gần nhất lên từng quái (theo vfx)
  meditating = false; lastMeditateFrame = -1; lastMoveAt = 0; pendingSyncState = false;
  storyInfo?: { chapter: number; total: number; current: string; daoAnh?: string[]; activeDaoAnh?: string };
  openTab!: (tab: string) => void;
  pos = { x: 0, y: 0 }; posMap = ''; nextSendAt = 0; // vị trí dự đoán phía client của chính mình, server vẫn quyết định
  dialogueNpcId = ''; pillBusy = false; nextPromptCheck = 0;
  preload() {
    // Core only: characters facing down, the village ground, portals and basic fight effects.
    // Everything else (about 1,660 files) loads on demand through ensureTexture()/lazyImg().
    const core = ['portal', 'ui2-0',
      'fx-formation', 'fx-slash', 'fx-sword', 'fx-pillar', 'fx-heal', 'fx-seal', 'fx-lightning', 'fx-ice'];
    for (let i = 0; i < 4; i++) { core.push(`char-down-${i}`); core.push(`charf-down-${i}`); }
    this.load.on('filecomplete', (key: string) => this.resolvedTex.set(key, key));
    this.load.on('loaderror', (file: any) => {
      const key = this.inflightTex.get(file.key);
      if (key) { // lazy-load thất bại: giữ placeholder/procedural, không hiện __MISSING
        this.inflightTex.delete(file.key); this.failedTex.add(key);
        (this.lazyCbs.get(key) || []).forEach(cb => cb(key)); this.lazyCbs.delete(key);
      } else this.failedTex.add(file.key);
    });
    const loading = this.add.text(this.scale.width / 2, 400, 'Đang vào tiên cảnh… 0%', { ...TYPE, fontSize: '24px', color: '#ffe9a8' }).setOrigin(0.5);
    const showProgress = (v: number) => loading.setText(`Đang vào tiên cảnh… ${Math.round(v * 100)}%`);
    this.load.on('progress', showProgress);
    this.load.once('complete', () => { this.load.off('progress', showProgress); loading.destroy(); }); // lazy loads reuse this loader
    for (const k of core) this.load.image(k, `assets/${k}.png`);
    this.load.image('village/ground', 'assets/village/ground.jpg');
  }
  // ---- lazy-load theo nhu cầu: load.image khi cần, xong thì refresh (setTexture) tại chỗ ----
  ensureTexture(key: string, cb?: (texKey: string) => void) {
    const done = this.resolvedTex.get(key);
    if (done) { cb?.(done); return; }
    if (this.failedTex.has(key) || PROCEDURAL_ONLY.has(key)) { cb?.(key); return; }
    const cbs = this.lazyCbs.get(key);
    if (cbs) { if (cb) cbs.push(cb); return; }
    this.lazyCbs.set(key, cb ? [cb] : []);
    this.flushLazy();
  }
  flushLazy() {
    if (this.load.isLoading()) return; // sự kiện 'complete' của loader sẽ flush tiếp phần đang xếp hàng
    let added = false;
    for (const key of [...this.lazyCbs.keys()]) {
      if (this.resolvedTex.has(key) || this.failedTex.has(key)) continue;
      if ([...this.inflightTex.values()].includes(key)) continue;
      // key đã có texture procedural (sprites.ts) thì nạp art vẽ tay dưới key+'~hd' để không bị
      // TextureManager từ chối trùng key; ảnh đang hiện bản procedural sẽ được refresh sang bản vẽ tay.
      const texKey = this.textures.exists(key) ? key + '~hd' : key;
      if (this.textures.exists(texKey)) {
        this.resolvedTex.set(key, texKey);
        (this.lazyCbs.get(key) || []).forEach(cb => cb(texKey)); this.lazyCbs.delete(key);
        continue;
      }
      this.inflightTex.set(texKey, key);
      this.load.image(texKey, `assets/${key}.png`);
      this.load.once(`filecomplete-image-${texKey}`, () => {
        this.inflightTex.delete(texKey); this.resolvedTex.set(key, texKey);
        (this.lazyCbs.get(key) || []).forEach(cb => cb(texKey)); this.lazyCbs.delete(key);
      });
      added = true;
    }
    if (added) this.load.start();
  }
  // add.image có lazy-load: hiện placeholder (procedural nếu có, không thì trong suốt), tải xong tự refresh
  lazyImg(x: number, y: number, key: string): Phaser.GameObjects.Image {
    if (!this.textures.exists('__clear')) this.textures.createCanvas('__clear', 2, 2);
    const ready = this.resolvedTex.get(key);
    if (ready || PROCEDURAL_ONLY.has(key)) return this.add.image(x, y, ready || key);
    const img = this.add.image(x, y, this.textures.exists(key) ? key : '__clear');
    let dw = 0, dh = 0; // ghi nhớ displaySize để khôi phục sau khi đổi texture (scale thì Phaser tự giữ)
    const origSDS = img.setDisplaySize.bind(img), origSS = img.setScale.bind(img);
    (img as any).setDisplaySize = (w: number, h: number) => { dw = w; dh = h; return origSDS(w, h); };
    (img as any).setScale = (sx: number, sy?: number) => { dw = 0; dh = 0; return origSS(sx, sy); };
    this.ensureTexture(key, texKey => {
      if (!img.active || this.failedTex.has(key)) return;
      img.setTexture(texKey);
      if (dw) origSDS(dw, dh);
    });
    return img;
  }
  // đổi texture cho ảnh đang sống (thân nhân vật/mặt nộ): chưa tải xong thì giữ khung cũ, xong mới refresh
  applyTexture(img: Phaser.GameObjects.Image, key: string, scale?: number) {
    img.setData('wantKey', key);
    const ready = this.resolvedTex.get(key);
    if (ready) { img.setTexture(ready); if (scale) img.setScale(scale); return; }
    if (this.failedTex.has(key) || PROCEDURAL_ONLY.has(key)) {
      if (this.textures.exists(key)) { img.setTexture(key); if (scale) img.setScale(scale); }
      return;
    }
    this.ensureTexture(key, texKey => {
      if (img.active && img.getData('wantKey') === key && !this.failedTex.has(key)) {
        img.setTexture(texKey); if (scale) img.setScale(scale);
      }
    });
  }
  create() {
    makeTextures(this); // procedural fallback; hand-drawn assets loaded in preload keep their keys
    if (!this.textures.exists('__clear')) this.textures.createCanvas('__clear', 2, 2);
    this.load.on('complete', () => this.flushLazy()); // nạp tiếp các asset lazy xếp hàng trong lúc loader bận
    this.cameras.main.setBackgroundColor('#183826'); this.cameras.main.setBounds(0,0,1600,1100); this.cameras.main.setZoom(1);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
    this.hud = mountHud(action => this.act(action));
    this.openTab = mountPanel(() => (this.room?.state as any)?.players.get(this.room!.sessionId)?.spiritStones ?? 0);
    for (const [key, action] of Object.entries(KEY_ACTIONS)) // holding a key repeats attacks only, never a toggle or a pill
      this.input.keyboard!.on('keydown-' + key, (e: KeyboardEvent) => { if (!e.repeat || action in COOLDOWN_MS) this.act(action); });
    this.updateQuestTracker();
    // API call thành công từ bảng Hệ thống hoặc HUD -> syncState để room nạp lại Linh Thạch/tu vi từ DB;
    // câu cá/trồng linh thảo thì diễn pose sinh hoạt (cast-life) của Đạo Ảnh đang mặc
    window.addEventListener('cuutieu-api-success', (e: any) => {
      if (this.room) this.room.send('syncState'); else this.pendingSyncState = true;
      const path = String(e.detail?.path || '');
      if (path.includes('/gather/fish') || path.includes('/cave/plant')) this.castLife();
      if (path.includes('/daoanh/activate')) this.wearDaoAnh(DAO_ANH_FORMS.findIndex(f => f.name === e.detail.body?.name));
      void this.fetchStory(); void this.countPills(); // chính tuyến và túi đồ có thể vừa đổi
    });
    // Visible alpha is fillAlpha times alpha, so the fill must stay at 1 for setAlpha to darken anything.
    this.nightOverlay = this.add.rectangle(0, 0, MAX_VIEW_W, 800, 0x1a2a5f, 1).setOrigin(0).setAlpha(0).setDepth(8).setScrollFactor(0);
    this.tickClock();
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.tickClock() });
    this.time.addEvent({ delay: 400, loop: true, callback: () => this.drawMinimap() });
    window.addEventListener('resize', () => { if (viewWidth() !== this.scale.width) this.scale.setGameSize(viewWidth(), 800); });
    void this.connect();
  }
  /** One entry for keys, HUD buttons and the key list. */
  act(action: string) {
    if (!this.room) return;
    const me: any = (this.room.state as any).players.get(this.room.sessionId);
    switch (action) {
      case 'artifact': this.room.send('artifact'); this.castAttack('cast'); break;
      case 'pill': void this.usePill(); break;
      case 'interact': this.interactOrTravel(); break;
      case 'outfit': this.cycleOutfit(); break; // default, then owned Đạo Ảnh, then 32 still looks
      case 'meditate': this.toggleMeditate(); break;
      case 'farm': this.autoFarm = !this.autoFarm;
        (window as any).__chatLog?.('Hệ thống', this.autoFarm ? 'Bật treo máy đánh quái (T)' : 'Tắt treo máy'); break;
      case 'pvp': this.room.send('pvp'); break;
      case 'boss': this.room.send('worldBoss'); break;
      case 'char': case 'keys': this.hud.sheet(action, me); break;
      case 'bag': this.openTab('Túi đồ'); break;
      case 'cultivate': this.openTab('Tu luyện'); break;
      case 'music': this.toggleMusic(); break;
      case 'endtalk': this.closeDialogue(); break;
      case 'closesheet': this.hud.closeSheet(); break;
      case 'escape': this.closeDialogue(); this.hud.closeSheet(); document.getElementById('system')!.hidden = true; break;
      default: this.sendSkill(action);
    }
  }
  async usePill() {
    if (this.pillBusy) return;
    this.pillBusy = true;
    await runAction('Hồi Xuân Đan', '/life/alchemy/use', { pill: 'Hồi Xuân Đan' });
    this.pillBusy = false;
  }
  async countPills() {
    try { this.hud.pills((await loadMe()).state.inventory?.['Hồi Xuân Đan'] ?? 0); } catch { /* the next successful action asks again */ }
  }
  renderWorld(map: string) {
    this.worldObjects.forEach(o => { this.tweens.killTweensOf(o); o.destroy(); }); this.worldObjects = [];
    this.hud.place(MAP_NAMES[map] || (map.startsWith('bicanh:') ? 'Bí Cảnh' : map));
    if (map === 'village') this.renderVillage(); else this.renderScatter(map);
    this.renderInhabitants(map);
  }
  // Hand-placed scene: layout in village.json, art built by design/dung-son-thon.py from the same file.
  renderVillage() {
    this.worldObjects.push(this.add.image(0, 0, 'village/ground').setOrigin(0).setDepth(-3));
    for (const [key, x, footY, scale] of village.scenery as [string, number, number, number][])
      this.worldObjects.push(this.lazyImg(x, footY, `village/${key}`).setOrigin(0.5, 1).setScale(scale).setDepth(depthAt(footY - FOOT)).setData('cover', true));
    const light = this.add.graphics().setDepth(7); // warm upper left, cool lower right
    light.fillGradientStyle(0xffd27a, 0xffd27a, 0x1c3a6a, 0x1c3a6a, 0.2, 0.05, 0.05, 0.2).fillRect(0, 0, 1600, 1100);
    this.worldObjects.push(light);
    for (let i = 0; i < 8; i++) { // blossoms from the tree beside the shrine
      const petal = this.add.ellipse(1380 + (i * 37) % 110, 130 + (i * 23) % 60, 6, 4, 0xffb7d5, 0.9).setDepth(6.5);
      this.worldObjects.push(petal);
      this.tweens.add({ targets: petal, x: petal.x - 90, y: petal.y + 130, angle: 260, alpha: 0, duration: 5200 + i * 410, repeat: -1, delay: i * 640 });
    }
  }
  // Fade what stands in front of our own character; nothing on these maps collides yet.
  fadeCovers(me: Phaser.GameObjects.Container) {
    for (const o of this.worldObjects as any[]) {
      if (!o.getData?.('cover')) continue;
      const hides = o.y > me.y + FOOT && o.y - o.displayHeight * 0.9 < me.y && Math.abs(o.x - me.x) < o.displayWidth * 0.5;
      o.alpha += ((hides ? 0.45 : 1) - o.alpha) * 0.15;
    }
  }
  renderScatter(map: string) {
    const theme = themeOf(map);
    const bgKey = theme === 'sea' ? 'bg-sea' : theme === 'tuyetvuc' ? 'bg-snow'
      : ['thienvan','lathien','dapthien','dongphugioi'].includes(theme) ? 'bg-cosmic' : 'bg-village';
    for (const bx of [256, 768, 1280])
      this.worldObjects.push(this.lazyImg(bx, 90, bgKey).setDepth(-2.8).setDisplaySize(512, 300).setAlpha(0.55));
    const groundKey: Record<string,string> = { village:'tile-grass', sect:'tile-grass', battlefield:'tile-autumn', sea:'tile-sand',
      chutuoc:'tile-lava', tuyetvuc:'tile-snow', thienvan:'tile-cosmic', lathien:'tile-cosmic', dongphugioi:'tile-dungeon',
      tiencuong:'tile-autumn', dapthien:'tile-cosmic', cave:'tile-wood' };
    for (let x = 0; x < 1600; x += 64) for (let y = 0; y < 1100; y += 64)
      this.worldObjects.push(this.lazyImg(x + 32, y + 32, groundKey[theme] || 'tile-grass').setDepth(-3).setDisplaySize(64, 64));
    // dirt/stone paths crossing the map + pond + herb farm plots
    const pathKey = theme === 'village' || theme === 'sea' ? 'tile-path' : 'tile-stone';
    for (let x = 0; x < 1600; x += 64) this.worldObjects.push(this.lazyImg(x + 32, 606, pathKey).setDepth(-2).setDisplaySize(64,64));
    for (let y = 0; y < 1100; y += 64) this.worldObjects.push(this.lazyImg(800, y + 32, pathKey).setDepth(-2).setDisplaySize(64,64));
    if (theme === 'village' || theme === 'sect' || theme === 'cave') {
      for (let x = 0; x < 4; x++) for (let y = 0; y < 3; y++)
        this.worldObjects.push(this.lazyImg(1088 + x * 64, 768 + y * 64, 'tile-water').setDepth(-2).setDisplaySize(64,64));
      for (let x = 0; x < 4; x++) for (let y = 0; y < 2; y++)
        this.worldObjects.push(this.lazyImg(224 + x * 64, 832 + y * 64, 'tile-farm').setDepth(-2).setDisplaySize(64,64));
    }
    // deterministic decor scatter (trees, bamboo, rocks, lanterns, fences)
    let seed = map.length * 7919 + 13;
    const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    const treeKeys = theme === 'tuyetvuc' ? ['tree-pine'] : theme === 'chutuoc' ? ['tree-autumn', 'rock'] : ['tree-pine', 'tree-peach', 'bamboo'];
    for (let i = 0; i < 46; i++) {
      const x = 60 + rnd() * 1480, y = 70 + rnd() * 960;
      if (Math.abs(x - 800) < 90 || Math.abs(y - 606) < 80) continue; // keep paths clear
      const key = rnd() < 0.12 ? 'rock' : treeKeys[Math.floor(rnd() * treeKeys.length)];
      this.worldObjects.push(this.lazyImg(x, y, key).setDepth(y / 1000).setScale(0.55));
    }
    for (const x of [700, 900]) for (const y of [300, 606, 900])
      this.worldObjects.push(this.lazyImg(x, y, 'lantern').setDepth(1).setScale(0.32));
    // núi xa + thác ở rìa trên, sơn môn, hoa cỏ/nấm rải khắp map
    for (const x of [220, 800, 1380]) this.worldObjects.push(this.lazyImg(x, 84, 'mountains').setDepth(-2.5).setAlpha(0.95).setScale(0.85));
    if (theme === 'village' || theme === 'sect') this.worldObjects.push(this.lazyImg(800, 210, 'gate').setDepth(0.4).setScale(0.95));
    if (theme === 'village' || theme === 'sect' || theme === 'cave')
      this.worldObjects.push(this.lazyImg(1180, 840, 'bridge').setDepth(0.6).setScale(0.75));
    // rừng dày viền map + cụm cây chồng lớp kiểu game core
    const forestKeys = theme === 'tuyetvuc' ? ['tree-pine'] : ['tree-pine','tree-peach','bamboo','tree-willow'];
    for (let x = 20; x < 1600; x += 52) {
      this.worldObjects.push(this.lazyImg(x + rnd()*24, 46 + rnd()*30, forestKeys[Math.floor(rnd()*forestKeys.length)]).setDepth(0.2).setScale(0.6));
      this.worldObjects.push(this.lazyImg(x + rnd()*24, 1054 + rnd()*26, forestKeys[Math.floor(rnd()*forestKeys.length)]).setDepth(1.2).setScale(0.6));
    }
    for (let y = 90; y < 1100; y += 56) {
      this.worldObjects.push(this.lazyImg(34 + rnd()*26, y, forestKeys[Math.floor(rnd()*forestKeys.length)]).setDepth(0.3).setScale(0.6));
      this.worldObjects.push(this.lazyImg(1566 - rnd()*26, y, forestKeys[Math.floor(rnd()*forestKeys.length)]).setDepth(0.3).setScale(0.6));
    }
    for (let i = 0; i < 40; i++) { // cụm cây nội địa chồng nhau
      const x = 90 + rnd()*1420, y = 110 + rnd()*880;
      if (Math.abs(x-800)<110 || Math.abs(y-606)<95) continue;
      this.worldObjects.push(this.lazyImg(x, y, forestKeys[Math.floor(rnd()*forestKeys.length)]).setDepth(y/1000).setScale(0.58));
      this.worldObjects.push(this.lazyImg(x+34, y+16, forestKeys[Math.floor(rnd()*forestKeys.length)]).setDepth(y/1000+0.01).setScale(0.5));
    }
    if (theme === 'village' || theme === 'sect' || theme === 'cave') {
      for (const [x,y] of [[1020,730],[1330,730],[1020,940],[1330,940]] as const)
        this.worldObjects.push(this.lazyImg(x,y,'tree-willow').setDepth(0.8).setScale(0.6));
      for (let i = 0; i < 16; i++)
        this.worldObjects.push(this.lazyImg(1040+rnd()*280, 745+rnd()*170, 'lily').setDepth(-1.4));
    }
    for (let i = 0; i < 70; i++) {
      const x = 40 + rnd() * 1520, y = 60 + rnd() * 1000;
      if (Math.abs(x - 800) < 60 || Math.abs(y - 606) < 55) continue;
      const key = rnd() < 0.45 ? 'flowers' : rnd() < 0.8 ? 'herbs' : 'mushroom';
      this.worldObjects.push(this.lazyImg(x, y, key).setDepth(-1.5).setScale(0.26));
    }
    // buildings per map type
    const buildings: Record<string, [string, number, number][]> = {
      village: [['house', 300, 300], ['house', 1240, 280], ['stall', 560, 520], ['stall', 1040, 520], ['pavilion', 800, 330]],
      sect: [['pavilion', 400, 300], ['pavilion', 1200, 300], ['house', 800, 260]],
      sea: [['pavilion', 350, 320], ['stall', 1200, 500]],
      cave: [['house', 800, 300]],
    };
    for (const [key, x, y] of buildings[theme] || [['pavilion', 800, 300]])
      this.worldObjects.push(this.lazyImg(x, y, key).setDepth(y / 1000).setScale(key === 'house' ? 0.85 : 0.7));
    for (let x = 160; x < 480; x += 64) this.worldObjects.push(this.lazyImg(x, 920, 'fence').setDepth(1).setScale(0.3));
    for (const [key,x,y] of [['stele',620,430],['furnace',980,430],['chest',520,760],['campfire',1080,700],['boat',1240,900],['island',300,180]] as const)
      this.worldObjects.push(this.lazyImg(x, y, key).setDepth(0.5).setScale(0.42));
    for (let i = 0; i < 14; i++) {
      const x = 140 + ((i * 337) % 1320), y = 200 + ((i * 211) % 760);
      if (Math.abs(y - 606) < 70 || Math.abs(x - 800) < 70) continue;
      const key = i % 3 === 0 ? `tree2-${i % 16}` : i % 3 === 1 ? `prop2-${i % 16}` : `building2-${(i * 5) % 16}`;
      this.worldObjects.push(this.lazyImg(x, y, key).setDepth(0.4).setScale(i % 3 === 2 ? 0.55 : 0.4));
    }
    // bối cảnh phong phú theo theme: cây/công trình/đạo cụ pool mới, cây đung đưa gió
    const themeOffset: Record<string, number> = { village: 0, sect: 3, battlefield: 6, sea: 8, chutuoc: 10, tuyetvuc: 12, thienvan: 4, lathien: 7, dongphugioi: 9, tiencuong: 11, dapthien: 13, cave: 2 };
    const off = themeOffset[theme] ?? 0;
    for (let i = 0; i < 34; i++) {
      const x = 90 + ((i * 389 + off * 71) % 1420), y = 130 + ((i * 263 + off * 47) % 840);
      if (Math.abs(x - 800) < 105 || Math.abs(y - 606) < 90) continue;
      const pool = i % 4 === 0 ? 'building3' : i % 4 === 1 ? 'building4' : i % 4 === 2 ? 'prop3' : 'prop4';
      this.worldObjects.push(this.lazyImg(x, y, `${pool}-${(i + off) % 16}`).setDepth(y / 1000).setScale(pool.startsWith('building') ? 0.52 : 0.4));
    }
    for (let i = 0; i < 30; i++) {
      const x = 70 + ((i * 317 + off * 53) % 1460), y = 110 + ((i * 197 + off * 31) % 880);
      if (Math.abs(x - 800) < 95 || Math.abs(y - 606) < 80) continue;
      const tree = this.lazyImg(x, y, `${i % 2 ? 'tree3' : 'tree4'}-${(i + off) % 16}`).setDepth(y / 1000).setScale(0.5);
      this.worldObjects.push(tree);
      this.tweens.add({ targets: tree, angle: 1.6, duration: 2100 + (i % 5) * 320, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: i * 90 });
    }
    // lớp lung linh: hạt linh khí, cánh hoa rơi, tia nắng ấm, bóng đổ mềm
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % 1600, y = (i * 97) % 1100;
      const sp = this.lazyImg(x, y, i % 3 ? 'flowers' : 'herbs').setDepth(-1.2).setScale(0.13).setAlpha(0.9);
      this.worldObjects.push(sp);
    }
    for (let i = 0; i < 46; i++) {
      const petal = this.add.ellipse((i * 211) % 1600, (i * 131) % 1100, 7, 4, i % 2 ? 0xffb7d5 : 0xffe9a8, 0.85).setDepth(6);
      this.worldObjects.push(petal);
      this.tweens.add({ targets: petal, x: petal.x + 70, y: petal.y + 120, angle: 220, alpha: 0.15,
        duration: 5200 + (i % 7) * 700, repeat: -1, yoyo: false, delay: i * 160 });
    }
    const sun = this.add.ellipse(800, 520, 1500, 900, 0xffdf9e, 0.10).setDepth(4.5).setBlendMode(Phaser.BlendModes.ADD);
    this.worldObjects.push(sun);
    this.tweens.add({ targets: sun, alpha: 0.16, duration: 3600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    // tiên hiệp động: đảo bay nhấp nhô, mây trôi, dòng linh khí, đèn lồng
    for (let i = 0; i < 5; i++) {
      const isl = this.lazyImg(180 + i * 330, 120 + (i % 2) * 60, 'island').setDepth(-0.6).setScale(0.5).setAlpha(0.92);
      this.worldObjects.push(isl);
      this.tweens.add({ targets: isl, y: isl.y + 16, duration: 2600 + i * 350, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    for (let i = 0; i < 9; i++) {
      const cloud = this.add.ellipse((i * 263) % 1700 - 60, 90 + (i % 4) * 130, 300, 54, 0xffffff, 0.16).setDepth(4.2);
      this.worldObjects.push(cloud);
      this.tweens.add({ targets: cloud, x: cloud.x + 260, duration: 16000 + i * 1400, repeat: -1, yoyo: true, ease: 'Sine.InOut' });
    }
    for (let i = 0; i < 26; i++) {
      const stream = this.add.ellipse((i * 149) % 1600, (i * 83) % 1100, 46, 7, 0x9be7ff, 0.35)
        .setDepth(4.4).setBlendMode(Phaser.BlendModes.ADD).setAngle(-18);
      this.worldObjects.push(stream);
      this.tweens.add({ targets: stream, x: stream.x + 120, y: stream.y - 38, alpha: 0.05,
        duration: 3400 + (i % 5) * 600, repeat: -1, delay: i * 220, ease: 'Sine.InOut' });
    }
    for (let i = 0; i < 14; i++) {
      const lamp = this.lazyImg(120 + (i * 113) % 1400, 180 + (i * 97) % 760, 'lantern').setDepth(3.4).setScale(0.3);
      this.worldObjects.push(lamp);
      this.tweens.add({ targets: lamp, alpha: 0.72, scale: 0.33, duration: 900 + (i % 4) * 240, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    // tiên cảnh: cầu vồng linh khí, thác sáng, sương tiên, đom đóm, hào quang trời
    const rainbow = this.add.graphics().setDepth(-0.4);
    [0xff8fa3,0xffc46b,0xfff3a3,0x9be7a8,0x8fd8ff,0xc3a6ff].forEach((col,i)=>{
      rainbow.lineStyle(13, col, 0.20); rainbow.beginPath();
      rainbow.arc(800, 760, 620 - i*15, Math.PI, Math.PI*2, false); rainbow.strokePath();
    });
    this.worldObjects.push(rainbow);
    this.tweens.add({ targets: rainbow, alpha: 0.55, duration: 4200, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    for (const x of [260, 1340]) { // thác linh tuyền đổ từ đảo bay
      for (let i = 0; i < 12; i++) {
        const drop = this.add.ellipse(x + (i%3-1)*16, 150 + i*34, 9, 26, 0xbdf3ff, 0.55)
          .setDepth(0.9).setBlendMode(Phaser.BlendModes.ADD);
        this.worldObjects.push(drop);
        this.tweens.add({ targets: drop, y: drop.y + 120, alpha: 0.08, duration: 1500, repeat: -1, delay: i*120, ease: 'Sine.In' });
      }
    }
    for (let i = 0; i < 12; i++) { // sương tiên là là mặt đất
      const mist = this.add.ellipse((i*337)%1600, 240 + (i%5)*170, 420, 64, 0xffffff, 0.13).setDepth(4.1);
      this.worldObjects.push(mist);
      this.tweens.add({ targets: mist, x: mist.x + 180, alpha: 0.05, duration: 12000 + i*900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    for (let i = 0; i < 70; i++) { // đom đóm linh khí
      const fly = this.add.circle((i*229)%1600, (i*151)%1100, 3, i%3?0xffe9a8:0x9be7ff, 0.95)
        .setDepth(4.6).setBlendMode(Phaser.BlendModes.ADD);
      this.worldObjects.push(fly);
      this.tweens.add({ targets: fly, x: fly.x + ((i%5)-2)*36, y: fly.y - 42, alpha: 0.15,
        duration: 2600 + (i%6)*500, yoyo: true, repeat: -1, delay: i*70, ease: 'Sine.InOut' });
    }
    const aurora = this.add.ellipse(800, 130, 1500, 240, 0xb8a6ff, 0.12).setDepth(-0.5).setBlendMode(Phaser.BlendModes.ADD);
    this.worldObjects.push(aurora);
    this.tweens.add({ targets: aurora, alpha: 0.22, x: 860, duration: 5200, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    // nước động: gợn sóng lấp lánh trên hồ
    if (theme === 'village' || theme === 'sect' || theme === 'cave') {
      for (let i = 0; i < 26; i++) {
        const wx = 1020 + rnd() * 300, wy = 730 + rnd() * 190;
        const ripple = this.add.graphics().setDepth(-1);
        ripple.lineStyle(2, 0xeafffa, 0.8).strokeEllipse(wx, wy, 26, 8);
        this.worldObjects.push(ripple);
        this.tweens.add({ targets: ripple, alpha: 0.15, scaleX: 1.7, scaleY: 1.7, duration: 1400 + rnd() * 1200, yoyo: true, repeat: -1, delay: rnd() * 1200 });
      }
    }
    // hạt linh khí bay + sương trôi
    for (let i = 0; i < 34; i++) {
      const mote = this.add.circle(rnd() * 1600, rnd() * 1100, 2 + rnd() * 2.5, 0xfff2b8, 0.75).setDepth(4);
      this.worldObjects.push(mote);
      this.tweens.add({ targets: mote, y: mote.y - 46 - rnd() * 40, x: mote.x + (rnd() - 0.5) * 60, alpha: 0.1,
        duration: 3200 + rnd() * 2600, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: rnd() * 2000 });
    }
    for (let i = 0; i < 5; i++) {
      const mist = this.add.ellipse(rnd() * 1500, 140 + rnd() * 820, 360, 54, 0xffffff, 0.07).setDepth(4);
      this.worldObjects.push(mist);
      this.tweens.add({ targets: mist, x: mist.x + 180, alpha: 0.13, duration: 9000 + rnd() * 6000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
  }
  renderInhabitants(map: string) {
    const inVillage = map === 'village', labelDepth = 8.5; // names stay above roofs and the night overlay (8)
    const st: any = this.room!.state;
    st.portals.forEach((p: any) => { if (p.map !== map) return;
      this.worldObjects.push(this.lazyImg(p.x, p.y, 'portal').setDepth(-1).setScale(0.5));
      this.worldObjects.push(this.add.text(p.x, p.y - 62, '→ ' + p.label, { ...TYPE, fontSize: '18px', color: '#bff3ff', stroke: '#10241a', strokeThickness: 3 }).setOrigin(0.5).setDepth(labelDepth));
    });
    st.npcs.forEach((n: any) => { if (n.map !== map) return;
      this.worldObjects.push(this.lazyImg(n.x, n.y, VILLAGERS[n.id] ?? (n.name.includes('Nam Cung Liệt') ? 'daoanh-tudonam' : n.name.includes('Điệp Vũ') ? 'daoanh-hongdiep'
        : n.name.includes('Tử Mị Nhi') ? 'daoanh-lieumi' : n.name.includes('Bạch Kiếm Sinh') ? 'daoanh-chudat' : n.name.includes('Thanh Lôi') ? 'daoanh-thanhthuy'
        : n.name.includes('Cự Nham') ? 'daoanh-thacsam' : n.name.includes('Thiên Cơ') ? 'daoanh-thienvantu' : n.name.includes('Ảnh Vô Tung') ? 'daoanh-donthien'
        : n.name.includes('Kim Giáp Hầu') ? 'daoanh-langthienhau' : n.name.includes('Tuyết Vũ Dao') ? 'daoanh-dieutichthuyet'
        : n.name.includes('Lâm Nghịch') ? 'daoanh-vuonglam'
        : `${['donghua-huyen','donghua-nu'][n.name.length % 2]}-${[...n.name].reduce((a,c)=>a+c.charCodeAt(0),0) % 16}`)).setDepth(inVillage ? depthAt(n.y) : 2).setScale(0.34).setAlpha(n.id === 'npc-vuong' ? 0.6 : 1)); // the pearl's remnant soul is see-through
      this.worldObjects.push(this.lazyImg(n.x, n.y - 78, 'ui2-0').setScale(0.14).setDepth(inVillage ? 7.1 : 0));
      this.worldObjects.push(this.add.text(n.x, n.y - 52, n.name, { ...TYPE, fontSize: '17px', color: '#ffe9a8', stroke: '#10241a', strokeThickness: 3 }).setOrigin(0.5).setDepth(labelDepth));
      const mark = this.add.text(n.x + 30, n.y - 86, '!', { ...TYPE, fontSize: '24px', color: '#ffd24a', fontStyle: 'bold', stroke: '#5a3a10', strokeThickness: 3 }).setOrigin(0.5).setDepth(inVillage ? 7.1 : 3);
      this.worldObjects.push(mark);
      this.tweens.add({ targets: mark, y: n.y - 94, duration: 620, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    });
    this.syncAllMonsters(); // quái là view sống riêng (HP cập nhật theo state), không vẽ tĩnh theo map
  }



  // ---- Đạo Ảnh: phím V đổi tạo hình, cast khi đánh ----
  showToast(text: string) {
    const t = this.add.text(this.scale.width / 2, 120, text, { ...TYPE, fontSize: '22px', color: '#ffe9a8', stroke: '#3a2a10', strokeThickness: 4 })
      .setOrigin(0.5).setDepth(31).setScrollFactor(0);
    this.tweens.add({ targets: t, alpha: 0, duration: 1500, onComplete: () => t.destroy() });
  }
  myBody(): Phaser.GameObjects.Image | undefined {
    if (!this.room) return undefined;
    return (this.sprites.get(this.room.sessionId) as any)?.list?.[1] as Phaser.GameObjects.Image | undefined;
  }
  cycleOutfit() { // mặc định -> các Đạo Ảnh đã mở (anim/cast) -> 32 tạo hình tĩnh -> quay vòng
    const owned = DAO_ANH_FORMS.map((f, i) => ({ ...f, i })).filter(f => (this.storyInfo?.daoAnh ?? ['Lâm Nghịch', 'Uyển Nhi']).includes(f.name));
    this.outfitStep = (this.outfitStep + 1) % (1 + owned.length + 32);
    const step = this.outfitStep;
    if (step >= 1 && step <= owned.length) { this.wearDaoAnh(owned[step - 1].i); return; }
    this.stopMeditate(false);
    if (step === 0) { this.outfit = { kind: 'default', daoIdx: 0, donghuaKey: '' }; this.showToast('Tạo hình mặc định'); }
    else {
      const idx = step - 1 - owned.length;
      this.outfit = { kind: 'donghua', daoIdx: 0, donghuaKey: `${['donghua-huyen', 'donghua-nu'][Math.floor(idx / 16)]}-${idx % 16}` };
      this.showToast(`Tạo hình tĩnh ${idx + 1}/32`);
    }
    this.refreshBodyFrame();
  }
  wearDaoAnh(index: number) {
    const form = DAO_ANH_FORMS[index]; if (!form) return;
    this.stopMeditate(false);
    this.outfit = { kind: 'daoanh', daoIdx: index, donghuaKey: '' };
    // nạp sẵn 16 khung đi + 16 khung cast của Đạo Ảnh này (lazy, không chặn phím V)
    for (const d of ['down', 'left', 'right', 'up']) for (let i = 0; i < 4; i++) this.ensureTexture(`anim-${form.anim}-${d}-${i}`);
    for (const pose of ['attack', 'cast', 'meditate', 'life']) for (let i = 0; i < 4; i++) this.ensureTexture(`cast-${form.cast}-${pose}-${i}`);
    this.showToast(`Đạo Ảnh: ${form.name}`);
    this.refreshBodyFrame();
  }
  refreshBodyFrame() { // khung đứng yên của tạo hình đang mặc (sau đổi V / hết cast / hết nộ)
    const body = this.myBody(); if (!body) return;
    const dir = (body as any).dir || 'down';
    if (this.outfit.kind === 'daoanh') this.applyTexture(body, `anim-${DAO_ANH_FORMS[this.outfit.daoIdx].anim}-${dir}-0`, 0.34);
    else if (this.outfit.kind === 'donghua') this.applyTexture(body, this.outfit.donghuaKey, 0.34); // donghua ~250px cao như char/anim -> cùng scale 0.34 mới ngang tầm
    else this.applyTexture(body, `${(this.room!.state as any).players.get(this.room!.sessionId)?.gender === 'nữ' ? 'charf' : 'char'}-${dir}-0`, 0.34);
  }
  sendSkill(skill: string) {
    this.stopMeditate(false);
    this.room?.send('skill', skill);
    this.castAttack(skill === 'e' ? 'cast' : 'attack');
  }
  castAttack(pose: 'attack' | 'cast') { this.castPose(pose, 95, 1); }
  castLife() { // câu cá/trồng linh thảo thành công (nút Hệ thống): pose sinh hoạt cast-<Đạo Ảnh>-life-0..3, 2 vòng
    this.stopMeditate(false);
    this.castPose('life', 320, 2);
  }
  castPose(pose: 'attack' | 'cast' | 'life', frameMs: number, loops: number) {
    if (this.outfit.kind !== 'daoanh' || this.time.now < this.rageUntil) return;
    if (pose !== 'life' && this.time.now - this.lastCastAt < 280) return; // chống trùng: phím bấm + vfx server cùng một chiêu
    const body = this.myBody(); if (!body) return;
    const total = 4 * loops;
    this.lastCastAt = this.time.now; this.castUntil = this.time.now + total * frameMs + 30;
    const form = DAO_ANH_FORMS[this.outfit.daoIdx];
    for (let i = 0; i < total; i++)
      this.time.delayedCall(i * frameMs, () => { if (this.time.now >= this.rageUntil && !this.meditating) this.applyTexture(body, `cast-${form.cast}-${pose}-${i % 4}`, 0.36); });
    this.time.delayedCall(total * frameMs + 60, () => { if (this.time.now >= this.castUntil && this.time.now >= this.rageUntil && !this.meditating) this.refreshBodyFrame(); });
  }
  // ---- thiền định: phím X bật/tắt, hoặc tự vào khi đứng yên lâu (xem update) ----
  toggleMeditate() {
    if (this.meditating) { this.stopMeditate(true); return; }
    if (this.outfit.kind !== 'daoanh') { this.showToast('Thiền định cần mặc Đạo Ảnh (phím V)'); return; }
    this.startMeditate();
    this.showToast('🧘 Thiền định · di chuyển hoặc bấm X để đứng dậy');
  }
  startMeditate() {
    if (this.meditating || this.outfit.kind !== 'daoanh' || this.time.now < this.rageUntil) return;
    if (!this.myBody()) return;
    this.meditating = true; this.lastMeditateFrame = -1; // update() chạy khung cast-meditate-0..3 theo thời gian
  }
  stopMeditate(refresh: boolean) {
    if (!this.meditating) return;
    this.meditating = false; this.lastMeditateFrame = -1; this.lastMoveAt = this.time.now;
    if (refresh && this.time.now >= this.rageUntil) this.refreshBodyFrame();
  }
  // ---- quái sống: HP bar/text cập nhật theo state, chết thì ẩn ----
  initMonsterViews(callbacks: any) {
    (this.room!.state as any).monsters.forEach((m: any) => this.createMonsterView(m, callbacks));
  }
  // tạo view cho 1 quái; dùng cho cả quái có sẵn lẫn quái spawn động (onAdd: boss thế giới, bí cảnh).
  // Server push quái mới rồi mới gán name/map/hp/boss nên texture/thanh HP phải refresh trong syncMonster.
  createMonsterView(m: any, callbacks: any) {
    if (!m?.id || this.monsterViews.has(m.id)) return;
    const barW = m.boss ? 116 : 68;
    const mobKey = monsterTexKey(m);
    const img = this.lazyImg(0, 0, mobKey).setScale(m.boss ? 0.55 : 0.36);
    const label = this.add.text(0, -53, '', { ...TYPE, fontSize: '16px', color: '#ffd0ca', stroke: '#3a1010', strokeThickness: 3 }).setOrigin(0.5);
    const hpBg = this.add.rectangle(0, -36, barW, 9, 0x2a0f0f, 0.9).setStrokeStyle(1, 0x000000, 0.6);
    const hpBar = this.add.rectangle(-barW / 2 + 1, -36, barW - 2, 6, 0x6bd96b).setOrigin(0, 0.5);
    const hpText = this.add.text(0, -23, '', { ...TYPE, fontSize: '13px', color: '#ffe9a8', stroke: '#3a1010', strokeThickness: 3 }).setOrigin(0.5);
    const c = this.add.container(m.x, m.y, [img, label, hpBg, hpBar, hpText]).setDepth(3).setVisible(false);
    this.tweens.add({ targets: img, y: -7, duration: 620 + (Math.abs(m.x) % 300), yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.monsterViews.set(m.id, { c, img, label, hpBg, hpBar, hpText, barW, mobKey, lastHp: m.hp, lastAlive: m.alive });
    this.syncMonster(m, true);
    callbacks.onChange(m, () => this.syncMonster(m)); // HP/alive/pos/name/boss đổi là cập nhật ngay
  }
  removeMonsterView(m: any) {
    const v = this.monsterViews.get(m?.id); if (!v) return;
    this.tweens.killTweensOf(v.img); v.c.destroy();
    this.monsterViews.delete(m.id); this.countedKillIds.delete(m.id);
  }
  syncMonster(m: any, init = false) {
    const v = this.monsterViews.get(m.id); if (!v || !this.room) return;
    const me: any = this.room.state.players.get(this.room.sessionId);
    const visible = !!m.alive && !!me && m.map === me.map;
    if (m.alive) this.countedKillIds.delete(m.id); // sống lại/tái dùng id: lần chết sau được tính kill tiếp
    if (!init && v.lastAlive && !m.alive && me && m.map === me.map) {
      this.burst(m.x, m.y - 10, 0xffb3ab, 16);
      const hit = this.lastHitByMonster.get(m.id);
      if (hit?.fromMe && this.time.now - hit.at < 3000) this.creditOwnKill(m.id);
    }
    const mobKey = monsterTexKey(m); // quái spawn động: name/boss gán sau khi push
    if (mobKey !== v.mobKey) { v.mobKey = mobKey; this.applyTexture(v.img, mobKey, m.boss ? 0.55 : 0.36); }
    v.barW = m.boss ? 116 : 68; v.hpBg.width = v.barW; v.hpBar.x = -v.barW / 2 + 1;
    const ratio = Math.max(0, Math.min(1, m.maxHp ? m.hp / m.maxHp : 0));
    v.hpBar.width = Math.max(0, (v.barW - 2) * ratio);
    v.hpBar.fillColor = ratio > 0.5 ? 0x6bd96b : ratio > 0.25 ? 0xffc46b : 0xff5a4a;
    v.hpText.setText(`${Math.max(0, Math.ceil(m.hp))}/${m.maxHp}`);
    v.label.setText(`${m.boss ? '👑 ' : ''}${m.name} Lv${m.level}`);
    v.c.setPosition(m.x, m.y); v.c.setDepth(m.map === 'village' ? depthAt(m.y) : 3 + m.y / 1000); v.c.setVisible(visible); // chết/khác map: ẩn
    if (!init && visible && m.hp < v.lastHp) { // chớp đỏ khi trúng đòn
      v.img.setTint(0xff7a6b);
      this.time.delayedCall(130, () => { if (v.img.active) v.img.clearTint(); });
    }
    v.lastHp = m.hp; v.lastAlive = m.alive;
  }
  syncAllMonsters() {
    if (!this.room) return;
    (this.room.state as any).monsters.forEach((m: any) => this.syncMonster(m, true));
  }
  // ---- quest tracker HUD ----
  async fetchStory() {
    const token = (window as any).__auth?.token;
    if (!token) return;
    try {
      const r = await fetch('/api/progression/story', { headers: { Authorization: 'Bearer ' + token } });
      if (r.ok) { this.storyInfo = await r.json(); this.updateQuestTracker(); }
    } catch { /* offline/guest chưa có nhân vật: tracker dùng nhiệm vụ thôn cục bộ */ }
  }
  updateQuestTracker() {
    const me: any = this.room?.state.players.get(this.room.sessionId);
    if (!this.storyInfo) { this.hud.quest('Nhiệm vụ thôn', 'Gặp Trưởng thôn ở quảng trường, đứng gần rồi bấm F'); return; }
    const { chapter, total, current } = this.storyInfo;
    const progress = chapter === 3 ? `Đã hạ ${Math.min(5, this.sessionKills)}/5 quái từ lúc vào game`
      : chapter === 4 && me ? `Đang ở ${me.realm} tầng ${me.layer}`
      : chapter === 6 && me ? `Chiến công ${me.honor}/100` : '';
    this.hud.quest(`Chính tuyến ${Math.min(chapter, total)}/${total}: ${current}`, this.objective(), progress);
  }
  objective() { return this.storyInfo ? CHAPTER_OBJECTIVES[this.storyInfo.chapter - 1] || 'Đã hoàn thành chính tuyến' : ''; }
  // ---- NPC tương tác phím F ----
  nearestNpc(): { npc: any; dist: number } | null {
    if (!this.room) return null;
    const st: any = this.room.state;
    const me: any = st.players.get(this.room.sessionId); if (!me) return null;
    let best: any = null, bestDist = 1e9;
    st.npcs.forEach((n: any) => {
      if (n.map !== me.map) return;
      const d = Math.hypot(n.x - me.x, n.y - me.y);
      if (d < bestDist) { bestDist = d; best = n; }
    });
    return best ? { npc: best, dist: bestDist } : null;
  }
  nearestPortal(): { portal: any; dist: number } | null {
    if (!this.room) return null;
    const st: any = this.room.state;
    const me: any = st.players.get(this.room.sessionId); if (!me) return null;
    let best: any = null, bestDist = 1e9;
    st.portals.forEach((pt: any) => {
      if (pt.map !== me.map) return;
      const d = Math.hypot(pt.x - me.x, pt.y - me.y);
      if (d < bestDist) { bestDist = d; best = pt; }
    });
    return best ? { portal: best, dist: bestDist } : null;
  }
  interactOrTravel() { // F: đang mở thoại thì đóng; gần NPC (và gần hơn cổng) thì nói chuyện; còn lại qua cổng
    if (this.hud.talking) { this.closeDialogue(); return; }
    const near = this.nearestNpc(), gate = this.nearestPortal();
    if (near && near.dist <= 115 && (!gate || gate.dist > 120 || near.dist <= gate.dist)) this.openDialogue(near.npc);
    else this.room?.send('travel');
  }
  openDialogue(npc: any) {
    this.dialogueNpcId = npc.id;
    this.showTalk(npc);
    this.hud.prompt('');
    this.stopMeditate(true);
    this.room?.send('npcTalk', { npcId: npc.id }); // server trả thoại + thưởng lần đầu qua onMessage('npcTalk')
  }
  showTalk(m: { name: string; role?: string; dialogue?: string }, reward = '') {
    this.hud.talk(m.name, m.role || '', m.dialogue || '…', reward, this.storyInfo ? `${this.storyInfo.current}: ${this.objective()}` : '');
  }
  onNpcTalk(m: any) {
    if (!m) return;
    const open = this.hud.talking && m.npcId === this.dialogueNpcId;
    if (m.error) {
      const npc = this.nearestNpc()?.npc;
      if (open && npc) this.showTalk({ ...npc, name: npc.name, role: npc.role, dialogue: m.error === 'too_far' ? 'Hãy lại gần hơn rồi nói chuyện.' : String(m.error) });
      return;
    }
    const reward = m.reward ? `+${m.reward.spiritStones} Linh Thạch, +${m.reward.cultivation} tu vi` : '';
    if (open) this.showTalk(m, reward && `Quà gặp mặt: ${reward}`);
    if (m.reward) this.showToast(`${m.name}: ${reward}`);
    void this.fetchStory(); // gặp NPC có thể mở bước chính tuyến tiếp theo
  }
  closeDialogue() { this.dialogueNpcId = ''; this.hud.endTalk(); }
  updateInteractPrompt() {
    if (!this.room) return;
    const near = this.nearestNpc(), gate = this.nearestPortal();
    if (this.hud.talking) { // đi xa NPC đang thoại thì tự đóng
      if (near && near.npc.id === this.dialogueNpcId && near.dist <= 175) return;
      this.closeDialogue();
    }
    if (near && near.dist <= 115 && (!gate || gate.dist > 120 || near.dist <= gate.dist)) this.hud.prompt(`Nói chuyện với ${near.npc.name}`);
    else this.hud.prompt(gate && gate.dist <= 120 ? `Qua cổng tới ${gate.portal.label}` : '');
  }
  tickClock() {
    const now = new Date();
    const gameMin = (now.getHours() * 60 + now.getMinutes()) % (24 * 60);
    const hh = Math.floor(gameMin / 60), mm = gameMin % 60;
    const phase = hh < 5 ? 'Đêm' : hh < 11 ? 'Sáng' : hh < 17 ? 'Chiều' : hh < 20 ? 'Hoàng hôn' : 'Đêm';
    this.hud.time(`${phase}, ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`);
    const darkness = hh < 5 || hh >= 20 ? 0.34 : hh >= 17 ? 0.16 : 0;
    this.nightOverlay.setAlpha(darkness);
  }
  drawMinimap() {
    const st: any = this.room?.state, me: any = st?.players.get(this.room!.sessionId); if (!me) return;
    this.hud.minimap(me, st, me.map === 'village' ? this.textures.get('village/ground').getSourceImage() as HTMLImageElement : undefined, groundColour(me.map));
  }
  toggleMusic() {
    if (this.musicOn) { this.musicOn = false; clearInterval(this.musicTimer); this.audioCtx?.close(); this.audioCtx = undefined; return; }
    this.musicOn = true;
    const ctx = new AudioContext(); this.audioCtx = ctx;
    const scale = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3]; // ngũ cung
    let step = 0;
    const pluck = () => {
      if (!this.musicOn) return;
      const notes = [0, 2, 4, 3, 5, 4, 2, 1, 0, 4, 5, 7, 5, 4, 2, 0];
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'triangle'; osc.frequency.value = scale[notes[step % notes.length]];
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
      osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 1.5);
      if (step % 4 === 0) { const bass = ctx.createOscillator(), bg = ctx.createGain();
        bass.type = 'sine'; bass.frequency.value = 130.8; bg.gain.setValueAtTime(0.08, ctx.currentTime);
        bg.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.2);
        bass.connect(bg).connect(ctx.destination); bass.start(); bass.stop(ctx.currentTime + 2.3); }
      step++;
    };
    pluck(); this.musicTimer = window.setInterval(pluck, 620);
  }
  playVfx(v: any) {
    const colors: Record<string, number> = { 'Kiếm': 0x9ad9ff, 'Đao': 0xff8a4a, 'Trượng': 0x57c7ff, 'Quyền': 0xffd98a, 'Cung': 0x8aff9a, 'Quạt': 0xffb7d5, 'Bút': 0xd9d2ff, 'Thương': 0xffd24a };
    const color = colors[v.weapon] || 0xffe9a8;
    const ult = v.skill === 'r';
    if (v.from && v.from === this.myName) { // cast attack/cast của Đạo Ảnh đang mặc (kể cả treo máy/nút cảm ứng)
      this.castAttack(['normal', 'q', 'w', 'r'].includes(v.skill) ? 'attack' : 'cast');
      this.hud.cooldown(v.skill);
      if (ult && !this.autoFarm) this.rageMode(); // full screen, so only for a hit the player asked for
    }
    if (v.dmg > 0 && !v.pvp && v.target) this.recordMonsterHit(v);
    if (v.skill === 'telegraph') {
      const zone = this.add.graphics().setDepth(2);
      zone.fillStyle(0xff3a3a, 0.28).fillCircle(v.x, v.y, v.radius);
      zone.lineStyle(3, 0xff3a3a, 0.9).strokeCircle(v.x, v.y, v.radius);
      const warn = this.add.text(v.x, v.y - v.radius - 20, v.skillName, { ...TYPE, fontSize: '18px', color: '#ffb3ab', stroke: '#5a1010', strokeThickness: 4 }).setOrigin(0.5).setDepth(20);
      this.tweens.add({ targets: [zone, warn], alpha: 0.2, duration: 2500, onComplete: () => { zone.destroy(); warn.destroy(); } });
      return;
    }
    // skill name banner
    const banner = this.add.text(v.x, v.y - 78, v.skillName, { ...TYPE, fontSize: ult ? '24px' : '17px', color: '#ffe9a8', stroke: '#3a2a10', strokeThickness: 4 }).setOrigin(0.5).setDepth(20);
    this.tweens.add({ targets: banner, y: v.y - 112, alpha: 0, duration: 1100, onComplete: () => banner.destroy() });
    // trận pháp cấm chế chi tiết dưới chân người thi triển
    const rune = this.lazyImg(v.x, v.y + 34, 'fx-formation').setDepth(3).setScale(ult ? 0.85 : 0.55);
    this.tweens.add({ targets: rune, angle: 40, alpha: 0, scaleX: rune.scaleX * 1.25, scaleY: rune.scaleY * 1.25, duration: 750, onComplete: () => rune.destroy() });
    const slash = this.lazyImg(v.x + 26, v.y - 18, 'fx-slash').setDepth(14).setAngle(-30).setScale(0.55);
    this.tweens.add({ targets: slash, angle: 55, alpha: 0, scale: 1.5, duration: 320, onComplete: () => slash.destroy() });
    // sóng xung kích + flash kỹ xảo
    for (let i = 0; i < (ult ? 3 : 1); i++) {
      const ring = this.add.graphics().setDepth(13);
      ring.lineStyle(4, color, 0.9).strokeEllipse(v.tx, v.ty + 18, 40, 16);
      this.tweens.add({ targets: ring, scaleX: 4.2, scaleY: 4.2, alpha: 0, duration: 520, delay: i * 110, onComplete: () => ring.destroy() });
    }
    if (ult) {
      this.cameras.main.flash(180, 255, 240, 200);
      // mưa phi kiếm từ trời giáng xuống mục tiêu
      for (let i = 0; i < 14; i++) {
        const sx = v.tx + (Math.random() - 0.5) * 260;
        const sword = this.lazyImg(sx, v.ty - 340 - Math.random() * 120, 'fx-sword').setDepth(16).setScale(0.5).setAngle(115);
        this.tweens.add({ targets: sword, x: sx + 60, y: v.ty - 10, alpha: 0.15, duration: 380 + Math.random() * 220, delay: i * 45,
          onComplete: () => { sword.destroy(); this.burst(sx + 60, v.ty - 8, color, 8); } });
      }
      const seal = this.lazyImg(v.tx, v.ty - 120, 'fx-seal').setDepth(16).setScale(0.7).setAlpha(0.95);
      this.tweens.add({ targets: seal, y: v.ty - 40, alpha: 0, angle: 25, duration: 700, onComplete: () => seal.destroy() });
      const boltImg = this.lazyImg(v.tx, v.ty - 110, 'fx-lightning').setDepth(16).setScale(0.9);
      this.tweens.add({ targets: boltImg, alpha: 0, duration: 480, onComplete: () => boltImg.destroy() });
    }
    if (v.skill === 'e' || v.skill === 'artifact') { // heal / artifact glow column
      const heal = this.lazyImg(v.x, v.y - 40, 'fx-heal').setDepth(15).setScale(0.75);
      this.tweens.add({ targets: heal, y: v.y - 90, alpha: 0, duration: 850, onComplete: () => heal.destroy() });
      const col = this.add.graphics().setDepth(6);
      col.fillStyle(0x8affb0, 0.35).fillRect(v.x - 22, v.y - 90, 44, 120);
      col.fillStyle(0xffffff, 0.5).fillRect(v.x - 8, v.y - 90, 16, 120);
      this.tweens.add({ targets: col, alpha: 0, duration: 800, onComplete: () => col.destroy() });
    } else {
      // flying sword-qi projectile(s) arcing to target
      const n = ult ? 7 : v.skill === 'w' ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const fxKey = v.weapon === 'Đao' || v.weapon === 'Quyền' ? 'fx-fireball'
          : v.weapon === 'Trượng' || v.weapon === 'Quạt' ? 'fx-ice' : 'fx-sword';
        const proj = this.lazyImg(v.x, v.y - 20, fxKey).setDepth(15).setScale(0.42);
        const trail = this.time.addEvent({ delay: 28, repeat: 9, callback: () => {
          const ghost = this.add.circle(proj.x, proj.y, 5, color, 0.55).setDepth(14);
          this.tweens.add({ targets: ghost, alpha: 0, scale: 0.2, duration: 260, onComplete: () => ghost.destroy() }); } });
        proj.once('destroy', () => trail.destroy());
        const spread = (i - (n - 1) / 2) * 26;
        this.tweens.add({ targets: proj, x: v.tx + spread * 0.3, y: v.ty - 16 + spread * 0.2, angle: Phaser.Math.RadToDeg(Math.atan2(v.ty - v.y, v.tx - v.x)),
          duration: 260 + i * 45, ease: 'Quad.In', onComplete: () => { proj.destroy(); this.burst(v.tx, v.ty - 14, color, ult ? 26 : 12); } });
      }
      const weaponFx: Record<string,string> = { 'Kiếm':'fx-swordarray','Đao':'fx-meteor','Thương':'fx-palm','Trượng':'fx-waterdragon',
        'Quyền':'fx-earthspike','Cung':'fx-phoenix','Quạt':'fx-tornado','Bút':'fx-void' };
      const fxPool = ['Đao','Quyền'].includes(v.weapon) ? 'fxfire' : ['Trượng','Quạt','Cung'].includes(v.weapon) ? 'fxwater' : 'fxdark';
      const bigFx = this.lazyImg(v.tx, v.ty - 60, ult ? (weaponFx[v.weapon] || 'fx-rainbow') : `${fxPool}-${Math.floor(Math.random() * 16)}`).setDepth(15).setScale(ult ? 0.95 : 0.6).setAlpha(0.96);
      this.tweens.add({ targets: bigFx, alpha: 0, scale: bigFx.scale * 1.22, angle: v.weapon === 'Quạt' ? 120 : 0, duration: 720, onComplete: () => bigFx.destroy() });
      if (v.skill === 'e') { const bell = this.lazyImg(v.x, v.y - 30, 'fx-bell').setDepth(15).setScale(0.7);
        this.tweens.add({ targets: bell, alpha: 0, scale: 0.9, duration: 800, onComplete: () => bell.destroy() }); }
      if (ult || v.skill === 'w') { // cột lửa/linh khí lớn tại mục tiêu kiểu game core
        const pillar = this.lazyImg(v.tx, v.ty - 70, 'fx-pillar').setDepth(15)
          .setScale(ult ? 0.95 : 0.6).setAlpha(0.95);
        this.tweens.add({ targets: pillar, alpha: 0, scaleY: pillar.scaleY * 1.18, duration: 620, onComplete: () => pillar.destroy() });
      }
      if (ult) { // lightning strike + shake, kiểu thiên kiếp
        const bolt = this.add.graphics().setDepth(16);
        bolt.lineStyle(5, 0xbff3ff, 0.95);
        let bx = v.tx, by = v.ty - 260; bolt.beginPath(); bolt.moveTo(bx, by);
        while (by < v.ty - 10) { by += 34; bx += (Math.random() - 0.5) * 44; bolt.lineTo(bx, by); }
        bolt.strokePath();
        this.cameras.main.shake(220, 0.006);
        this.tweens.add({ targets: bolt, alpha: 0, duration: 420, onComplete: () => bolt.destroy() });
      }
    }
    if (v.dmg) {
      const dmgText = this.add.text(v.tx, v.ty - 56, (v.dmg < 0 ? '+' + (-v.dmg) : '-' + v.dmg),
        { fontSize: ult ? '28px' : '20px', color: v.dmg < 0 ? '#8affb0' : '#ffd24a', stroke: '#5a2a10', strokeThickness: 4 }).setOrigin(0.5).setDepth(21);
      this.tweens.add({ targets: dmgText, y: v.ty - 96, alpha: 0, duration: 950, delay: 220, onComplete: () => dmgText.destroy() });
    }
  }
  // vfx không có cờ killed. Tin nhắn vfx tới trước patch state (cùng socket, patch theo nhịp)
  // nên HP quái lúc nhận vfx là HP trước đòn: dmg >= HP nghĩa là đòn kết liễu của người ra đòn.
  // Ghi lại đòn gần nhất cho từng quái để syncMonster bù khi quái chết mà HP client chưa kịp trừ đòn trước.
  recordMonsterHit(v: any) {
    if (!this.room) return;
    const me: any = this.room.state.players.get(this.room.sessionId); if (!me) return;
    let target: any = null, best = 1e9;
    (this.room.state as any).monsters.forEach((m: any) => {
      if (m.map !== me.map || m.name !== v.target) return;
      const d = Math.hypot(m.x - v.tx, m.y - v.ty);
      if (d < best) { best = d; target = m; }
    });
    if (!target || best > 80) return;
    const fromMe = !!v.from && v.from === this.myName;
    this.lastHitByMonster.set(target.id, { fromMe, at: this.time.now });
    if (fromMe && (!target.alive || target.hp <= 0 || v.dmg >= target.hp)) this.creditOwnKill(target.id);
  }
  creditOwnKill(monsterId: string) { // chỉ quái do chính mình hạ, mỗi lần chết tính 1
    if (this.countedKillIds.has(monsterId)) return;
    this.countedKillIds.add(monsterId);
    this.sessionKills++;
    this.updateQuestTracker();
  }
  burst(x: number, y: number, color: number, n: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = 24 + Math.random() * 56;
      const spark = this.add.circle(x, y, 2 + Math.random() * 3, i % 3 ? color : 0xffffff).setDepth(16);
      this.tweens.add({ targets: spark, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d - 18, alpha: 0, duration: 420 + Math.random() * 260, onComplete: () => spark.destroy() });
    }
    const ring = this.add.graphics().setDepth(15);
    ring.lineStyle(3, color, 0.9).strokeCircle(x, y, 12);
    this.tweens.add({ targets: ring, scaleX: 3.2, scaleY: 3.2, alpha: 0, duration: 380, onComplete: () => ring.destroy() });
  }
  async connect() {
    const wsUrl = import.meta.env.VITE_COLYSEUS_URL || `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`;
    const client = new Client(wsUrl);
    let room: Room | undefined;
    while (!room) {
      const auth: any = (window as any).__auth || await new Promise(r => window.addEventListener('cuutieu-login', () => r((window as any).__auth), { once: true }));
      try { room = await client.joinOrCreate('world', { name: auth.name, weapon: auth.weapon, token: auth.token }); }
      catch (e) { window.dispatchEvent(new CustomEvent('cuutieu-join-error', { detail: 'Không vào được thế giới: ' + ((e as Error).message || 'máy chủ không phản hồi') })); }
    }
    room.onMessage('vfx', (v: any) => this.playVfx(v));
    room.onMessage('npcTalk', (m: any) => this.onNpcTalk(m));
    room.onMessage('syncState', () => { this.updateQuestTracker(); void this.fetchStory(); });
    room.onMessage('toast', (m: any) => (window as any).__chatLog?.('Hệ thống', String(m)));
    room.onMessage('chat', (m: any) => (window as any).__chatLog?.(m.from, m.text));
    room.onDrop(() => this.showToast('Mất kết nối, đang thử lại…'));
    room.onReconnect(() => this.showToast('Đã kết nối lại'));
    room.onLeave((_code: number, reason?: string) => {
      this.room = undefined;
      window.dispatchEvent(new CustomEvent('cuutieu-lost', { detail: reason || 'Đã mất kết nối với máy chủ. Tiến trình đã lưu tới lần đồng bộ gần nhất.' }));
    });
    const { sessionId } = room;
    while (!(room.state as any)?.players?.get(sessionId)) await new Promise<void>(r => room.onStateChange.once(() => r()));
    this.room = room;
    const me: any = (room.state as any).players.get(sessionId);
    this.pos = { x: me.x, y: me.y }; this.posMap = me.map;
    this.renderWorld(me.map);
    if (this.pendingSyncState) { this.pendingSyncState = false; room.send('syncState'); }
    window.addEventListener('cuutieu-chat', (e: any) => this.room?.send('chat', e.detail));
    window.addEventListener('cuutieu-act', (e: any) => { const [type, payload] = [e.detail].flat(); this.room?.send(type, payload); });
    const callbacks = Callbacks.get(room) as any;
    this.myName = me.name; this.lastMoveAt = this.time.now;
    // quái spawn động sau khi vào game (boss thế giới/bí cảnh): onAdd tạo view HP ngay khi xuất hiện
    callbacks.onAdd('monsters', (m: any) => this.createMonsterView(m, callbacks));
    callbacks.onRemove('monsters', (m: any) => this.removeMonsterView(m));
    this.initMonsterViews(callbacks); this.syncAllMonsters();
    void this.fetchStory(); void this.countPills();
    this.time.addEvent({ delay: 20000, loop: true, callback: () => void this.fetchStory() }); // tracker theo kịp khi nhận thưởng chính tuyến
    let lastMap = me.map;
    const refreshHud = () => {
      if (me.map !== lastMap) { lastMap = me.map; this.renderWorld(me.map); }
      this.hud.update(me);
      this.updateQuestTracker(); this.syncAllMonsters();
    };
    refreshHud(); this.hud.show(); this.drawMinimap(); callbacks.onChange(me, refreshHud);
    callbacks.onAdd('players', (player: any, id: any) => {
      const isMe = id === sessionId, isFemale = player.gender === 'nữ';
      const body = this.lazyImg(0, 0, isFemale ? 'charf-down-0' : 'char-down-0').setScale(0.34);
      const label = this.add.text(0, -42, player.name, { ...TYPE, fontSize: '17px', color: '#fff', stroke: '#10241a', strokeThickness: 3 }).setOrigin(0.5);
      const aura = this.lazyImg(0, 34, 'aura');
      const orb = this.lazyImg(30, -18, 'artifact-orb');
      const c = this.add.container(player.x, player.y, [aura, body, orb, label]).setDepth(5);
      this.tweens.add({ targets: orb, y: -26, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.tweens.add({ targets: aura, alpha: 0.45, scaleX: 1.12, duration: 1100, yoyo: true, repeat: -1 });
      this.sprites.set(id, c);
      if (isMe) this.cameras.main.startFollow(c, true, 0.08, 0.08);
      let px0 = player.x, py0 = player.y;
      const animate = () => {
        const dx = player.x - px0, dy = player.y - py0; px0 = player.x; py0 = player.y;
        body.setFlipX(false);
        const moving = Math.abs(dx) + Math.abs(dy) > 0.5;
        body.y = moving ? Math.sin(this.time.now / 90) * 2 : 0;
        body.rotation = moving ? Math.sin(this.time.now / 110) * 0.03 : 0;
        const diag = Math.abs(dx) > 0.5 && Math.abs(dy) > 0.5; // 8 hướng: 4 chính + 4 chéo
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        if (moving) { (body as any).dir = dir; (body as any).diag = diag ? Math.sign(dx) : 0; }
        body.setFlipX(((body as any).diag || 0) < 0 && ((body as any).dir === 'up' || (body as any).dir === 'down'));
        body.rotation = moving ? Math.sin(this.time.now / 110) * 0.03 + ((body as any).diag || 0) * 0.05 : 0;
        (c as any).movedAt = moving ? this.time.now : 0;
        if (isMe && this.time.now < this.rageUntil) { /* giữ thân bóng tối Hắc Long Nộ */ }
        else if (isMe && this.meditating) { /* giữ khung thiền cast-meditate */ }
        else if (isMe && this.time.now < this.castUntil) { /* giữ khung cast attack/life */ }
        else if (isMe && this.outfit.kind === 'donghua') { /* tạo hình donghua tĩnh */ }
        else { // mặc định char/charf, hoặc Đạo Ảnh anim-*-{down,left,right,up} khung đi 0..3
          const prefix = isMe && this.outfit.kind === 'daoanh'
            ? `anim-${DAO_ANH_FORMS[this.outfit.daoIdx].anim}` : (isFemale ? 'charf' : 'char');
          this.applyTexture(body, `${prefix}-${(body as any).dir || 'down'}-${moving ? Math.floor(this.time.now / 120) % 4 : 0}`, 0.34);
        }
        body.setTint(isMe ? 0xffffff : 0xd8e4ff);
        (c as any).tx = player.x; (c as any).ty = player.y;
      };
      (c as any).animate = animate; callbacks.onChange(player, animate);
    });
    callbacks.onRemove('players', (_p: any, id: any) => { this.sprites.get(id)?.destroy(); this.sprites.delete(id); });
  }
  rageUntil = 0; dragonImg?: Phaser.GameObjects.Image;
  rageMode() {
    if (!this.room || this.time.now < this.rageUntil) return;
    for (let i = 0; i < 4; i++) this.ensureTexture(`rage-face-${i}`);
    for (let i = 0; i < 8; i++) this.ensureTexture(`critfx-${i}`);
    this.ensureTexture('black-dragon'); this.ensureTexture('rage-shadow');
    this.rageUntil = this.time.now + 9000;
    const cx = this.scale.width / 2;
    const dim = this.add.rectangle(cx, 400, MAX_VIEW_W, 800, 0x0a0014, 1).setAlpha(0).setDepth(28).setScrollFactor(0);
    this.tweens.add({ targets: dim, alpha: 0.55, duration: 500 });
    const face = this.lazyImg(cx, 360, 'rage-face-0').setDepth(30).setScrollFactor(0).setScale(0.9).setAlpha(0);
    const label = this.add.text(cx, 640, 'BẠO KÍCH · HẮC LONG NỘ', { ...TYPE, fontSize: '34px', color: '#c77dff', fontStyle: 'bold' })
      .setOrigin(0.5).setDepth(31).setScrollFactor(0).setAlpha(0);
    this.tweens.add({ targets: [face, label], alpha: 1, duration: 450 });
    // mặt người -> biến dần thành mặt bóng tối
    [1, 2, 3].forEach((stage, i) => this.time.delayedCall(650 * (i + 1), () => {
      this.applyTexture(face, `rage-face-${stage}`); this.cameras.main.shake(160, 0.004);
      const fx = this.lazyImg(cx, 360, `critfx-${stage + 3}`).setDepth(29).setScrollFactor(0).setScale(1.6).setAlpha(0.85);
      this.tweens.add({ targets: fx, alpha: 0, scale: 2.1, duration: 600, onComplete: () => fx.destroy() });
    }));
    this.time.delayedCall(2700, () => this.tweens.add({ targets: [face, label, dim], alpha: 0, duration: 600,
      onComplete: () => { face.destroy(); label.destroy(); dim.destroy(); } }));
    // rồng đen bao quanh người + thân ảnh bóng tối
    const me = this.sprites.get(this.room!.sessionId);
    if (me) {
      this.dragonImg?.destroy();
      this.dragonImg = this.lazyImg(me.x, me.y - 20, 'black-dragon').setDepth(7).setScale(0.34).setAlpha(0);
      this.tweens.add({ targets: this.dragonImg, alpha: 0.96, scale: 0.42, duration: 900, ease: 'Back.Out' });
      const body = (me as any).list?.[1] as Phaser.GameObjects.Image;
      if (body) this.applyTexture(body, 'rage-shadow', 0.15);
      this.time.delayedCall(9000, () => {
        if (body) this.refreshBodyFrame(); // hết nộ: trả về tạo hình/Đạo Ảnh đang mặc
        // hết nộ: mặt bóng tối quay về mặt người
        const back = this.lazyImg(cx, 360, 'rage-face-3').setDepth(30).setScrollFactor(0).setScale(0.9).setAlpha(0.95);
        [2, 1, 0].forEach((stage, i) => this.time.delayedCall(420 * (i + 1), () => this.applyTexture(back, `rage-face-${stage}`)));
        this.time.delayedCall(1900, () => this.tweens.add({ targets: back, alpha: 0, duration: 500, onComplete: () => back.destroy() }));
        if (this.dragonImg) this.tweens.add({ targets: this.dragonImg, alpha: 0, scale: 0.2, duration: 800,
          onComplete: () => this.dragonImg?.destroy() });
      });
    }
  }
  update(_time: number, deltaMs: number) {
    if (!this.room) return;
    const players = (this.room.state as any).players, self: any = players.get(this.room.sessionId);
    const me = this.sprites.get(this.room.sessionId); if (!me || !self) return;
    const now = this.time.now, dt = Math.min(deltaMs, 100) / 1000;
    if (now > this.nextPromptCheck) { this.nextPromptCheck = now + 160; this.updateInteractPrompt(); }
    const joy = (window as any).__joy || { x: 0, y: 0 }, down = (k: string) => (this.keys[k].isDown ? 1 : 0);
    let dx = down('D') - down('A') + joy.x, dy = down('S') - down('W') + joy.y;
    if (this.autoFarm) {
      let target: any, best = 1e9;
      (this.room.state as any).monsters.forEach((m: any) => { if (m.alive && m.map === self.map) { const d = Math.hypot(m.x - self.x, m.y - self.y); if (d < best) { best = d; target = m; } } });
      if (target && best > 130) { dx += (target.x - self.x) / best; dy += (target.y - self.y) / best; }
      else if (target && now > this.autoFarmCd) {
        this.autoFarmCd = now + 950;
        this.sendSkill(self.hp < self.maxHp * 0.35 ? 'e' : (Math.random() < 0.25 ? 'r' : 'q'));
      }
    }
    // Dự đoán vị trí của mình theo đúng tốc độ server cấp; server lệch quá xa (qua cổng, hồi sinh) thì theo server.
    const input = Math.hypot(dx, dy), movingInput = input > 0.05;
    if (self.map !== this.posMap || Math.hypot(self.x - this.pos.x, self.y - this.pos.y) > 160
      || (!movingInput && now - this.lastMoveAt > 400)) { this.pos = { x: self.x, y: self.y }; this.posMap = self.map; }
    if (movingInput) {
      const step = self.speed * dt / Math.max(1, input);
      this.pos = { x: Phaser.Math.Clamp(this.pos.x + dx * step, 40, 1560), y: Phaser.Math.Clamp(this.pos.y + dy * step, 40, 1060) };
    }
    // 60 ms một gói, và gửi tiếp cho tới khi server bắt kịp vị trí dừng.
    if (now >= this.nextSendAt && Math.hypot(self.x - this.pos.x, self.y - this.pos.y) > 0.5) { this.nextSendAt = now + 60; this.room.send('move', this.pos); }
    const ease = 1 - Math.pow(0.65, dt * 60); // cùng độ mượt ở mọi tần số quét
    this.sprites.forEach((c: any, id) => {
      const target = c === me ? this.pos : { x: c.tx ?? c.x, y: c.ty ?? c.y }, k = c === me ? 0.6 : ease;
      c.x += (target.x - c.x) * k; c.y += (target.y - c.y) * k;
      if (Math.hypot(target.x - c.x, target.y - c.y) > 200) c.setPosition(target.x, target.y);
      c.setVisible(players.get(id)?.map === self.map); c.setDepth(depthAt(c.y)); // Y-sorting
      if (c.movedAt && now - c.movedAt > 150) c.animate(); // không còn patch vị trí: về khung đứng yên
    });
    this.fadeCovers(me);
    if (this.dragonImg?.active) { this.dragonImg.setPosition(me.x, me.y - 24); this.dragonImg.rotation += 0.36 * dt; }
    if (movingInput) { this.lastMoveAt = now; if (this.meditating) this.stopMeditate(false); }
    else if (!this.meditating && this.outfit.kind === 'daoanh' && !this.autoFarm
      && now - this.lastMoveAt > 12000 && now >= this.castUntil && now >= this.rageUntil)
      this.startMeditate(); // đứng yên 12 giây: tự thiền định
    if (this.meditating) {
      const frame = Math.floor(this.time.now / 420) % 4;
      if (frame !== this.lastMeditateFrame) {
        this.lastMeditateFrame = frame;
        const body = this.myBody();
        if (body) this.applyTexture(body, `cast-${DAO_ANH_FORMS[this.outfit.daoIdx].cast}-meditate-${frame}`, 0.36);
      }
    }
  }
}
// The art is 2-4x larger than it is drawn: nearest-neighbour scaling turns it into noise, mipmaps do not.
// Canvas text does not redraw when a font arrives late, so both weights load before the first text is drawn.
void Promise.allSettled(['500', '700'].map(w => document.fonts.load(`${w} 17px "Alegreya Sans"`, 'aạđ'))).then(() => new Phaser.Game({ type: Phaser.AUTO, width: viewWidth(), height: 800, scene: WorldScene, render: { roundPixels: true, antialias: true, mipmapFilter: 'LINEAR_MIPMAP_LINEAR' }, scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH } }));
