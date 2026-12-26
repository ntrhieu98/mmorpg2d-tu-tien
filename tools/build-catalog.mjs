#!/usr/bin/env node
// Builds the offline catalog HTML from data/, assets/ and docs/story/. No dependencies.
// Usage: node tools/build-catalog.mjs [--imagegen] [--check]   (--check validates and fails if the HTML is stale, writes nothing)
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter, parseFlow } from '../docs/story/tools/lib/frontmatter.mjs';

const review = process.argv.includes('--imagegen');
const args = process.argv.slice(2).filter(a => a !== '--imagegen');
if (args.some((a) => a !== '--check')) { console.error('Usage: node tools/build-catalog.mjs [--imagegen] [--check]'); process.exit(2); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STORY = path.join(ROOT, 'docs/story');
const OUT = path.join(ROOT, review ? 'catalog/duyet-imagegen.html' : 'catalog/van-hon-van-dao-catalog-tong.html');
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8').replace(/\r\n/g, '\n');
const list = (dir, re) => fs.readdirSync(path.join(STORY, dir), { recursive: true }).map(String)
  .filter((f) => re.test(path.basename(f))).sort((a, b) => (path.basename(a) < path.basename(b) ? -1 : 1)).map((f) => path.join(STORY, dir, f));

const errors = [];
const need = (ok, msg) => { if (!ok) errors.push(msg); return ok; };

// ---------- docs/story helpers ----------
function doc(file) {
  const r = parseFrontmatter(read(file));
  if (!r || r.errors.length) throw new Error(`${file}: bad frontmatter ${r?.errors.join('; ') ?? ''}`);
  return { ...r.data, body: r.body, file: path.basename(file) };
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const md = (s) => esc(String(s).trim().replace(/\[([^\]]*)\]\([^)]*\)/g, '$1'))
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/`([^`]+)`/g, '<code>$1</code>');
const cells = (l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim());
const rowsOf = (text, prefix = '|') => text.split('\n').filter((l) => l.startsWith(prefix)).map(cells);
const table = (head, rows) => `<table><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const ul = (items) => (items.length > 1 ? `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>` : items[0] ?? '—');
function between(text, start, end) {
  const i = text.search(start);
  if (i < 0) return null;
  const rest = text.slice(text.indexOf('\n', i) + 1);
  const j = rest.search(end);
  return j < 0 ? rest : rest.slice(0, j);
}
const section = (body, name) => between(body, new RegExp(`^## (?:\\d+\\. )?${name}`, 'm'), /^## /m);
// Bullets, numbered lines, table rows and paragraphs become list items; headings are dropped.
function block(text) {
  const out = []; let inTable = false;
  for (const raw of text.split('\n')) {
    const s = raw.trim();
    if (!s || s === '---' || /^(#|<!--)/.test(s) || /^\|[\s:|-]+\|$/.test(s)) continue;
    if (s.startsWith('|')) {
      if (!inTable) { inTable = true; continue; }
      const c = cells(s);
      out.push(`<b>${md(c[0])}:</b> ${c.slice(1).filter(Boolean).map(md).join(' · ')}`);
    } else { inTable = false; out.push(md(s.replace(/^(-|\d+\.) /, ''))); }
  }
  return out;
}

const chars = new Map(list('characters', /^CHR-.*\.md$/).map(doc).map((d) => [d.id, d]));
const factions = [...list('factions', /^FAC-.*\.md$/), ...list('factions', /^SEC-.*\.md$/)].map(doc);
const chapters = list('main-story', /^chapter-\d+\.md$/).map(doc);
const names = new Map([...chars.values(), ...factions, ...list('weapons', /^WPN-.*\.md$/).map(doc)].map((d) => [d.id, d.name]));
for (const [, id, n] of read(STORY, 'world/world-map.md').matchAll(/^### (LOC-\d+) · ([^\n*]+)/gm)) names.set(id, n.trim());
names.set('WPN-D12', 'Vô Danh Cốt'); // the docs file name spoils the chapter 7 reveal
const named = (id) => { need(names.has(id), `unknown id ${id}`); return `${esc(names.get(id))} <small>${id}</small>`; };
const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const bold = (s) => `<b>${s}</b>`;

// ---------- hand-made data ----------
const cast = JSON.parse(read(ROOT, 'data/characters.json'));
const crowds = JSON.parse(read(ROOT, 'data/crowds.json'));
const durations = JSON.parse(read(ROOT, 'data/world-event-durations.json'));

const imgTag = (n) => `<img data-img="${n}" alt="${n}" loading="lazy">`;
const NO_IMAGE = '<div class="anim" style="display:flex;align-items:center;justify-content:center;font-size:44px">✦</div>';
function stats(c) {
  const sex = ['nam', 'nữ'].includes(c.gender) ? c.gender : 'không có giới tính';
  return [c.id, sex, `tuổi ${c.age ?? 'không rõ'}`, c.sect && c.sect !== 'none' ? c.sect : 'không thuộc thế lực',
    c.soul ? `võ hồn ${c.soul}` : 'không có võ hồn', c.realm_start ? `${c.realm_start}→${c.realm_end}` : 'không xếp cảnh giới',
    ...(c.died != null ? [`mất ${c.died}`] : [])].join(' · ');
}
const PRESENCE = ['Có mặt', 'Được nhắc', 'Ký ức, tàn niệm'];
function castChapter(ch) {
  const people = Object.entries(cast.chapters[ch.id] ?? {}).map(([id, presence]) => ({ id, presence }));
  const cards = [...people, ...(crowds[ch.id] ?? [])];
  const ids = people.map((c) => c.id);
  const memory = people.filter((c) => !ch.characters.includes(c.id));
  need(cards.length === 45, `${ch.id}: ${cards.length} cards, expected 45`);
  for (const id of ch.characters) need(ids.includes(id), `${ch.id}: missing card for ${id}`);
  for (const c of memory) need(c.presence === 'Ký ức, tàn niệm', `${ch.id}: ${c.id} is not in the chapter frontmatter`);
  const images = cards.map((c) => (c.id ? cast.sprites[c.id] : c.sprite)).filter(Boolean);
  need(new Set(images).size === images.length, `${ch.id}: a sprite is used twice`);
  const figs = cards.map((c) => {
    if (!c.id) {
      need(!Object.values(cast.sprites).includes(c.sprite), `${ch.id}: crowd card "${c.name}" uses a named character's sprite`);
      return `<figure>${imgTag(c.sprite)}<figcaption><b>${c.name}</b><br>quần chúng bối cảnh chương · Đề xuất<br><code>${c.sprite}</code></figcaption></figure>`;
    }
    const d = chars.get(c.id), img = cast.sprites[c.id];
    if (!need(d, `${ch.id}: ${c.id} not in docs`)) return '';
    need(PRESENCE.includes(c.presence), `${ch.id}: ${c.id} has unknown presence "${c.presence}"`);
    need(img !== undefined, `${c.id}: no entry in characters.json sprites`);
    const info = memory.includes(c) ? `${c.id} · ${d.gender} · võ hồn ${d.soul}` : stats(d);
    return `<figure>${img ? imgTag(img) : NO_IMAGE}<figcaption><b>${esc(d.name)}${c.id === 'CHR-601' ? ` (${esc(d.title)})` : ''}</b><br>${c.presence}<br>${img ? `<code>${img}</code><br>` : ''}<small>${info}</small></figcaption></figure>`;
  });
  const nCrowd = cards.length - ids.length;
  return `<h3 id="${ch.id.toLowerCase()}">Chương ${ch.number} — ${esc(ch.title.toUpperCase())} · 45 thẻ nhân vật (${ids.length - memory.length} có tên + ${nCrowd} quần chúng Đề xuất${memory.length ? `, +${memory.length} thẻ ký ức` : ''})</h3>\n<div class="figs">${figs.join('')}</div>`;
}

// ---------- generated blocks, one per <!-- gen:name --> marker ----------
const souls = read(STORY, 'systems/martial-souls.md');
const weapons = read(STORY, 'systems/weapons.md');
const GEN = {
  'beast-status': () => review ? 'Đang chờ duyệt hình của' : 'Còn thiếu thật: sprite đúng loài cho',
  'missing-status': () => review ? '. Còn thiếu' : ';',
  cast: () => {
    const all = Object.values(cast.sprites).filter(Boolean);
    need(new Set(all).size === all.length, 'two named characters share a sprite');
    return chapters.map(castChapter).join('\n');
  },
  'world-events': () => table(['Sự kiện', 'Trigger', 'Tần suất', 'Thời hạn', 'Hệ quả', 'Khóa kịch bản'],
    list('side-stories/world-events', /^WE-.*\.md$/).map(doc).map((d) => {
      // WE-09 has no consequence section; its default course of events is the closest source.
      const effect = section(d.body, 'Hệ quả') ?? section(d.body, 'Diễn biến mặc định') ?? '';
      const lock = block(section(d.body, 'Ràng buộc') ?? '').filter((x) => x.includes('Khóa '));
      need(effect && lock.length && durations[d.id], `${d.id}: missing consequence, lock or duration`);
      return [bold(`${d.id} ${md(d.name)}`), md(d.trigger), md(d.frequency), durations[d.id], ul(block(effect)), ul(lock)];
    })),
  'chapter-secrets': () => table(['Chương', 'EVT', 'Phân cảnh', 'Bí mật hé lộ'], chapters.map((d) => {
    const scenes = [...(between(d.body, /^## 4\./m, /^## 5\./m) ?? '').matchAll(/^### (.*)$/gm)].map((m) => md(m[1]));
    need(scenes.length && arr(d.reveals).length, `${d.id}: no scenes or reveals`);
    return [bold(`${d.id} ${esc(d.title)}`), d.events.join(', '), ul(scenes), ul(d.reveals.map(md))];
  })),
  choices: () => {
    const r = rowsOf(between(read(STORY, 'main-story/story-overview.md'), /^### 8\.3\./m, /^##/m) ?? '').slice(2);
    need(r.length === 7 && r.every((x) => x.length === 4), 'story-overview §8.3: expected 7 rows of 4 cells');
    return table(['Lựa chọn', 'Chương', 'Canon', 'Biến thể và hệ quả'], r.map((x) => [bold(md(x[0])), ...x.slice(1).map(md)]));
  },
  'side-stories': () => table(['Nguồn', 'Tuyến'],
    [...chars.values(), ...factions.filter((f) => f.id.startsWith('SEC')), ...factions.filter((f) => f.id.startsWith('FAC'))].map((d) => {
      const s = section(d.body, 'Tuyến truyện');
      need(s, `${d.id}: no "Tuyến truyện" section`);
      return [bold(`${d.id} ${md(d.name)}`), ul(block(s ?? ''))];
    })),
  factions: () => table(['Thế lực', 'Lãnh đạo', 'Địa bàn', 'Tóm tắt'], factions.map((d) =>
    [bold(`${d.id} ${md(d.name)}`), `${d.leader} ${esc(names.get(d.leader))}`, arr(d.territory).map(named).join(', '), md(d.summary)])),
  'martial-souls': () => {
    const own = [...souls.matchAll(/^- \*\*(MS-\d+) · ([^*]+)\*\* – (.*)$/gm)].map((m) => [bold(m[1]), md(m[2]), md(m[3].replace(/\s*Chủ: .*$/, ''))]);
    const common = rowsOf(souls, '| MS-G').map((c) => [bold(c[0]), md(c[1]), c.slice(2).map(md).join(' · ')]);
    need(own.length === 46 && common.length === 16, `martial souls: ${own.length} + ${common.length}, expected 46 + 16`);
    return table(['Võ hồn', 'Tên', 'Loại/hệ/phẩm/cơ chế'], [...own, ...common]);
  },
  'weapon-specials': () => {
    const r = rowsOf(between(weapons, /^### 3\.4\./m, /^### 3\.5/m) ?? '', '| WPN-S');
    need(r.length === 22, `weapons §3.4: ${r.length} rows, expected 22`);
    return table(['ID', 'Đặc năng', 'Hiệu ứng', 'Giá trị theo §5.1', 'Chi phí khai báo'], r.map((x) => x.map(md)));
  },
  timeline: () => {
    const src = read(STORY, 'world/timeline.md');
    const ev = [...src.matchAll(/^\s+- (\{id: EVT-.*\})\s*$/gm)].map((m) => parseFlow(m[1]));
    need(ev.length && ev.length === (src.match(/\bid: EVT-/g) ?? []).length, 'timeline: some events were not parsed');
    return table(['EVT', 'Sự kiện', 'Thời gian', 'Nơi', 'Chương', 'Tham gia', 'Dẫn tới'], ev.map((e) => [
      bold(e.id), esc(e.name), `HL ${String(e.year).replace('-', '−')}${e.month ? `.${String(e.month).padStart(2, '0')}` : ''}`,
      arr(e.location).map(named).join(', ') || '—', arr(e.chapter).join(', ') || '—',
      arr(e.participants).map(named).join(', ') || '—', arr(e.effects).join(', ') || '—']));
  },
  'player-systems': () => table(['File', 'Chủ đề', 'Tóm tắt'], list('player-progression', /\.md$/).map((f) => {
    const t = read(f), title = t.match(/^# (.*)$/m), intro = t.split('\n').filter((l) => l.startsWith('>')).map((l) => l.slice(1).trim()).join(' ');
    need(title && intro, `${path.basename(f)}: no title or intro`);
    return [bold(path.basename(f)), md(title?.[1] ?? ''), md(intro)];
  })),
};

// ---------- assemble ----------
let html = fs.readdirSync(path.join(ROOT, 'data/sections')).filter((f) => f.endsWith('.html')).sort().map((f) => read(ROOT, 'data/sections', f)).join('');
const used = new Set();
html = html.replace(/<!-- gen:([\w-]+) -->/g, (_, k) => { used.add(k); return need(GEN[k], `unknown marker gen:${k}`) ? GEN[k]() : ''; });
for (const k of Object.keys(GEN)) need(used.has(k), `marker gen:${k} is missing from data/sections/`);

// Keep review exports separate. Approved ImageGen files supersede the Muse baseline by ID.
const files = new Map();
for (const source of ['muse', 'imagegen']) {
  const base = path.join(ROOT, 'assets', source);
  const seen = new Set();
  for (const f of fs.readdirSync(base, { recursive: true }).map(String).sort()) {
    if (!f.endsWith('.webp') || ['sheets', 'world-v3', 'replaced'].some(part => f.split(path.sep).includes(part))) continue;
    const n = path.basename(f, '.webp');
    need(!seen.has(n), `two ${source} assets are named ${n}`);
    seen.add(n);
    files.set(n, path.join(source, f));
  }
}
if (review) {
  const source = path.join('imagegen', 'world-v3');
  const { sheets, locations } = JSON.parse(read(ROOT, 'assets', source, 'manifest.json'));
  const ids = new Set(locations.map(l => l.id));
  for (const sheet of sheets) for (const id of sheet.ids) {
    if (!id) continue;
    const file = path.join(source, 'review', sheet.d, id + '.webp');
    if (need(fs.existsSync(path.join(ROOT, 'assets', file)), 'missing review image ' + id)) files.set(id, file);
  }
  html = html.replace(/(<h3>)(LOC-\d+)( · [^<]+<\/h3>)/g, (match, start, key) => {
    const id = [...ids].find(k => k.startsWith(key.toLowerCase() + '-'));
    return id ? match + `<img data-img="${id}" alt="${key}" loading="lazy" style="width:100%;height:auto;object-fit:contain">` : match;
  });
  html = html.replace('<h2 id="map">', '<h2 id="map">Bản duyệt ImageGen · ');
}
html = html.replace(/<!-- review:(beast-[a-z0-9-]+) -->(.*?)<!-- \/review -->/g, (_, id, original) => {
  if (!review) return original;
  need(files.get(id)?.startsWith(path.join('imagegen', 'world-v3')), `missing review beast ${id}`);
  return `${imgTag(id)}<br><small>${id}</small>`;
});
const index = new Map(), hashes = new Map(), data = [];
html = html.replace(/data-img="([^"]*)"/g, (_, n) => {
  if (!index.has(n)) {
    index.set(n, data.length);
    if (!need(files.has(n), `missing sprite ${n}`)) data.push('');
    else {
      const b = fs.readFileSync(path.join(ROOT, 'assets', files.get(n))), h = createHash('sha256').update(b).digest('hex');
      // Header check only; the README has the browser step that really decodes every image.
      need(b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' && b.readUInt32LE(4) + 8 === b.length, `${files.get(n)} is not a complete WebP file`);
      need(!hashes.has(h), `${files.get(n)} is identical to ${files.get(hashes.get(h))}`); hashes.set(h, n);
      data.push(`data:image/webp;base64,${b.toString('base64')}`);
    }
  }
  return `data-i="${index.get(n)}"`;
});
const prompts = JSON.parse(read(ROOT, 'data/prompts.json'));
const drafts = new Set(prompts.filter((p) => p.status === 'draft').map((p) => p.name)); // may wait for review off-page
for (const [n, f] of files) need(index.has(n) || drafts.has(n), `${f} is not used`);

const drawn = new Set();
for (const p of prompts) {
  need(!drawn.has(p.name), `prompts.json: duplicate name ${p.name}`); drawn.add(p.name);
  need(p.prompt && Number.isInteger(p.seed) && p.model, `prompts.json: ${p.name} needs prompt, seed and model`);
  need(['draft', 'approved', 'packed'].includes(p.status), `prompts.json: ${p.name} has unknown status "${p.status}"`);
  need(p.status === 'draft' || files.has(p.name), `prompts.json: ${p.name} is ${p.status} but has no image`);
}

const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
for (const id of new Set(ids)) need(ids.indexOf(id) === ids.lastIndexOf(id), `duplicate id "${id}"`);
for (const [, a] of html.matchAll(/href="#([^"]+)"/g)) need(ids.includes(a), `broken anchor #${a}`);
need(!/https?:\/\//.test(html), 'the offline catalog must not contain http links');
const docsText = list('', /\.md$/).map((f) => read(f)).join('\n');
for (const id of new Set(html.match(/\b(?:CHR|SEC|FAC|LOC|EVT|WE|MS)-\d+\b/g))) need(docsText.includes(id), `${id} is not in docs/story`);

if (errors.length) { console.error([...new Set(errors)].map((e) => `ERROR ${e}`).join('\n')); process.exit(1); }
const page = `${html}<script>const I=${JSON.stringify(data)};document.querySelectorAll("img[data-i]").forEach(e=>e.src=I[e.dataset.i]);</script></body></html>`;
const stale = !fs.existsSync(OUT) || read(OUT) !== page;
if (args.length) {
  if (stale) { console.error('ERROR the HTML is stale, run: node tools/build-catalog.mjs' + (review ? ' --imagegen' : '')); process.exit(1); }
} else if (stale) fs.writeFileSync(OUT, page);
console.log(`OK ${data.length} images, ${html.match(/data-i="/g).length} image tags, ${(Buffer.byteLength(page) / 1e6).toFixed(1)} MB${args.length ? '' : stale ? ', written' : ', unchanged'}`);
