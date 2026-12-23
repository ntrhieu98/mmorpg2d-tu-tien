// Game HUD over the canvas. Markup is in index.html, looks are in hud.css.
// Every value goes through textContent, because names and talk come from other players and the server.
import { COOLDOWN_MS, SKILLS, TOP_LAYER, realmProgress } from '../server/rules';
import { REALMS } from '../server/stats';
import village from './village.json';

export const hudIcon = (name: string) => `assets/hud/${name}.webp`;
const sheet = ['Kiếm', 'Đao', 'Thương', 'Trượng', 'Cung', 'Quạt', 'Bút']; // column order of the weapon2..4 icon sheets
/** Icons of the three attacks, plainest first. */
export const weaponIcons = (weapon: string) => {
  const i = sheet.indexOf(weapon);
  return i < 0 ? ['armor3-5', 'armor4-5', 'icon-quyen'] : [`weapon4-${i}`, `weapon3-${i}`, `weapon2-${i}`];
};
const KEYS: [key: string, action: string, text: string][] = [
  ['F', 'interact', 'Nói chuyện, qua cổng'], ['V', 'outfit', 'Đổi tạo hình'], ['X', 'meditate', 'Thiền định (cần mặc Đạo Ảnh)'],
  ['T', 'farm', 'Bật hoặc tắt treo máy đánh quái'], ['P', 'pvp', 'Bật hoặc tắt PvP'], ['B', 'boss', 'Gọi boss thế giới'],
  ['C', 'char', 'Nhân vật'], ['I', 'bag', 'Túi đồ'], ['K', 'cultivate', 'Tu luyện'], ['M', 'music', 'Bật hoặc tắt nhạc'],
];

const $ = (id: string) => document.getElementById(id)!;
const put = (node: Element, text: string) => { if (node.textContent !== text) node.textContent = text; };
const make = (tag: string, text = '', cls = '') => { const n = document.createElement(tag); n.textContent = text; n.className = cls; return n; };

/** `run` receives the action name of a pressed HUD button; keys go through the same names. */
export function mountHud(run: (action: string) => void) {
  const hud = $('hud'), sheetBox = $('to'), talk = $('thoai'), prompt = $('goi');
  let weapon = '', beads = -1, sheetKind = '', ground: HTMLCanvasElement | undefined, groundKey = '';

  const press = (e: Event) => (e.target as Element).closest<HTMLElement>('[data-do]');
  // A second finger (the first holds the stick) never produces a click, so fight buttons act on pointerdown.
  const instant = (b: HTMLElement) => !!b.closest('#chieu,#goi');
  hud.addEventListener('pointerdown', e => { const b = press(e); if (b && instant(b) && e.button === 0) run(b.dataset.do!); });
  hud.addEventListener('click', e => { const b = press(e); if (b && (!instant(b) || e.detail === 0)) run(b.dataset.do!); });

  const tablet = (action: string, key: string, name: string, icon: string, big = false) => {
    const b = make('button', '', big ? 'bai lon' : 'bai') as HTMLButtonElement, img = new Image();
    b.type = 'button'; b.dataset.do = action; b.title = name; b.setAttribute('aria-label', `${name}, phím ${key}`);
    img.src = hudIcon(icon); img.alt = ''; b.append(img, make('kbd', key));
    return b;
  };
  const pill = tablet('pill', 'H', 'Hồi Xuân Đan', 'item4-0');
  pill.append(make('em', '0')); pill.classList.add('het');
  const drawSkills = () => {
    const names = SKILLS[weapon] ?? {}, [a, b, c] = weaponIcons(weapon);
    $('chieu').replaceChildren(
      tablet('normal', 'Space', names.normal, a), tablet('q', '1', names.q, b), tablet('w', '2', names.w, c),
      tablet('e', '3', names.e, 'ui4-3'), tablet('r', '4', names.r, 'ui2-2', true),
      make('span', '', 'cach'), tablet('artifact', 'G', 'Pháp bảo', 'icon-ding'), pill);
  };
  const drawBeads = () => {
    let svg = '<circle cx="72" cy="72" r="62" fill="none" stroke="#1d4a44" stroke-width="18"/>'; // numbers only, no outside text
    for (let i = 0; i < TOP_LAYER; i++) {
      const angle = i / TOP_LAYER * 2 * Math.PI - Math.PI / 2, x = 72 + 62 * Math.cos(angle), y = 72 + 62 * Math.sin(angle);
      const now = i === Math.floor(beads), r = now ? 8 : 5.8;
      svg += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i < Math.floor(beads) ? '#d9a93f' : '#6f9488'}"/>`;
      if (now) svg += `<clipPath id="day"><rect x="${x - r}" y="${y + r - 2 * r * (beads - i)}" width="${2 * r}" height="${2 * r}"/></clipPath>`
        + `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9a93f" clip-path="url(#day)"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e8f0e8" stroke-width="2"/>`;
    }
    $('hat').innerHTML = svg;
  };
  const drawSheet = (me: any) => {
    const body = $('tobody');
    if (sheetKind === 'keys') {
      put($('toname'), 'Phím tắt');
      const list = make('div', '', 'phim');
      for (const [key, action, text] of KEYS) {
        const b = make('button') as HTMLButtonElement; b.type = 'button'; b.dataset.do = action;
        b.append(make('kbd', key), make('span', text)); list.append(b);
      }
      body.replaceChildren(make('p', 'W A S D để đi. Bấm vào từng dòng cũng dùng được.'), list);
      return;
    }
    put($('toname'), 'Nhân vật');
    const list = make('dl');
    for (const [label, value] of [['Đạo hiệu', me.name], ['Cảnh giới', realmText(me)], ['Tu vi', me.cultivation], ['Binh khí', me.weapon], ['Pháp bảo', me.artifact],
      ['Khí huyết', `${me.hp}/${me.maxHp}`], ['Linh lực', `${me.mp}/${me.maxMp}`], ['Tốc độ', Math.round(me.speed)], ['Linh Thạch', me.spiritStones],
      ['Chiến công', me.honor], ['PvP', me.pvp ? 'Đang bật' : 'Tắt']]) list.append(make('dt', label), make('dd', String(value)));
    body.replaceChildren(list);
  };
  const realmText = (me: any) => me.realm === REALMS[0] ? `${me.realm}, tầng ${me.layer}` : me.realm;

  return {
    show() { hud.hidden = false; },
    update(me: any) {
      const p = realmProgress(me.realm, me.layer, me.cultivation);
      put($('hudname'), me.name); put($('hudrealm'), realmText(me)); put($('hudgoal'), p.goal);
      $('minh').classList.toggle('pvp', me.pvp);
      const portrait = hudIcon(me.gender === 'nữ' ? 'portrait4-1' : 'portrait4-0'), img = $('chandung') as HTMLImageElement;
      if (img.getAttribute('src') !== portrait) img.src = portrait;
      for (const [id, value, max] of [['hp', me.hp, me.maxHp], ['mp', me.mp, me.maxMp]] as [string, number, number][]) {
        put($(id + 'text'), `${value}/${max}`);
        $(id + 'fill').style.transform = `scaleX(${max ? Math.max(0, Math.min(1, value / max)) : 0})`;
      }
      if (p.beads !== beads) { beads = p.beads; drawBeads(); }
      if (me.weapon !== weapon) { weapon = me.weapon; drawSkills(); }
      if (sheetKind === 'char' && !sheetBox.hidden) drawSheet(me);
    },
    /** Starts when the server confirms the skill, so a miss shows no cooldown. */
    cooldown(skill: string) {
      const ms = COOLDOWN_MS[skill], tab = $('chieu').querySelector(`[data-do="${skill}"]`);
      if (!ms || !tab) return;
      tab.querySelector('.hoi')?.remove();
      const cover = make('span', '', 'hoi'), end = performance.now() + ms;
      tab.append(cover);
      const count = () => put(cover, ms > 1000 ? String(Math.ceil((end - performance.now()) / 1000)) : '');
      count();
      const timer = setInterval(count, 200);
      const spin = cover.animate([{ '--p': '100%' }, { '--p': '0%' }] as unknown as Keyframe[], ms);
      spin.onfinish = spin.oncancel = () => { clearInterval(timer); cover.remove(); };
    },
    pills(n: number) { put(pill.querySelector('em')!, String(n)); pill.classList.toggle('het', !n); },
    quest(title: string, objective: string, progress = '') {
      const [name, text, step] = $('viec').children;
      put(name, title); put(text, objective); put(step, progress);
    },
    place(name: string) { put($('hudmap'), name); },
    time(text: string) { put($('hudtime'), text); },
    prompt(text: string) { prompt.hidden = !text; if (text) put(prompt.lastElementChild!, text); },
    talk(name: string, role: string, line: string, reward: string, step: string) {
      put($('thoainame'), name); put($('thoairole'), role); put($('thoailine'), line);
      put($('thoaithuong'), reward); $('thoaithuong').hidden = !reward; put($('thoaibuoc'), step);
      talk.hidden = false;
    },
    get talking() { return !talk.hidden; },
    endTalk() { talk.hidden = true; },
    sheet(kind: 'char' | 'keys', me: any) {
      const same = !sheetBox.hidden && sheetKind === kind;
      sheetKind = kind; sheetBox.hidden = same;
      if (!same) drawSheet(me);
    },
    closeSheet() { sheetBox.hidden = true; },
    /** `image` is the painted ground of a map that has one; the others get a flat colour. */
    minimap(me: any, state: any, image: CanvasImageSource | undefined, colour: string) {
      const canvas = $('nho') as HTMLCanvasElement, w = Math.round(canvas.clientWidth * devicePixelRatio), h = Math.round(canvas.clientHeight * devicePixelRatio);
      if (!w || !h) return;
      const g = canvas.getContext('2d')!, X = (x: number) => x / 1600 * w, Y = (y: number) => y / 1100 * h, key = `${me.map} ${w} ${h}`;
      if (key !== groundKey) {
        groundKey = key; canvas.width = w; canvas.height = h;
        ground = document.createElement('canvas'); ground.width = w; ground.height = h;
        const b = ground.getContext('2d')!;
        b.fillStyle = colour; b.fillRect(0, 0, w, h);
        if (image) {
          b.drawImage(image, 0, 0, w, h); b.fillStyle = '#3b2a20';
          for (const [name, x, y] of village.scenery as [string, number, number, number][])
            if (name.startsWith('building')) b.fillRect(X(x - 55), Y(y - 75), X(110), Y(75));
        }
      }
      g.drawImage(ground!, 0, 0);
      const dot = (o: any, fill: string, r: number) => {
        if (o.map !== me.map) return;
        g.fillStyle = fill; g.strokeStyle = '#10251f'; g.lineWidth = 1.5 * devicePixelRatio;
        g.beginPath(); g.arc(X(o.x), Y(o.y), r * devicePixelRatio, 0, 7); g.fill(); g.stroke();
      };
      state.portals.forEach((o: any) => dot(o, '#7be7ff', 4.5));
      state.npcs.forEach((o: any) => dot(o, '#ffd15c', 3.5));
      state.monsters.forEach((o: any) => { if (o.alive) dot(o, o.boss ? '#ff3a6b' : '#ff6a55', o.boss ? 5 : 3.5); });
      state.players.forEach((o: any) => { if (o !== me) dot(o, '#8affd9', 3.5); });
      dot(me, '#fff', 4.5);
    },
  };
}
