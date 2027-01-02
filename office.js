import { T, INK, canvas, person, dog, cat } from './sprites.js';
import { W, H, block, things, live, DESK, SPOTS, RACK, ROOMS, seat, base, wallArt, light } from './scene.js';
const $ = q => document.querySelector(q), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = () => innerWidth <= 820;
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k === 'class' ? e.className = v : k in e ? e[k] = v : e.setAttribute(k, v); e.append(...kids.flat(Infinity).filter(k => k != null && k !== false)); return e; };
const FRESH = 'https://raw.githubusercontent.com/Atul-Modur/atlas-studio/gh-pages/data.json';     // renewed every 30 minutes; the copy beside the page is the spare
const PUB = document.documentElement.dataset.public === '1';     // the public copy reads one plain file and has fewer pages
const rnd = (a, b) => a + Math.random() * (b - a);
const LOOK = {
  director: { skin: '#f0c39b', hair: '#d9694a', style: 'short', shirt: '#f3efe6', beard: 1, pants: '#33343c' }, sarge: { skin: '#a86b45', hair: '#2f2a33', style: 'cap', hat: '#d8231a', shirt: '#33343c' },
  scout: { skin: '#f3cfae', hair: '#7a4a9c', style: 'long', shirt: '#ffc94a' }, analyst: { skin: '#8a5638', hair: '#2c2530', style: 'curly', shirt: '#4fae9b', glasses: 1 }, radar: { skin: '#f0c39b', hair: '#3c5c92', style: 'spike', shirt: '#e2604f' },
  digger: { skin: '#d79a6c', hair: '#5a3a28', style: 'cap', hat: '#c79a4b', shirt: '#8c7a4d' }, quill: { skin: '#f6d8bd', hair: '#c9873b', style: 'bun', shirt: '#6f86d6' }, pixel: { skin: '#c98c60', hair: '#2f2a33', style: 'beanie', hat: '#e27aa5', shirt: '#4a4f66' },
  critic: { skin: '#f0c39b', hair: '#8e8a96', style: 'short', shirt: '#3d3a4d', glasses: 1, tie: '#e2604f' }, stamp: { skin: '#a86b45', hair: '#5a2f2a', style: 'pony', shirt: '#c94f45' },
  flip: { skin: '#f0c39b', hair: '#2f2a33', style: 'cap', hat: '#ffc94a', shirt: '#5a4fa0' }, coach: { skin: '#a86b45', hair: '#8e8a96', style: 'bun', shirt: '#3f7a5a', glasses: 1 }, pulse: { skin: '#c98d62', hair: '#a8443a', style: 'spike', shirt: '#2f7f95' },
  mapper: { skin: '#f3cfae', hair: '#3f7a5a', style: 'bun', shirt: '#f1ead9', apron: '#5fae7a' }, hawk: { skin: '#d79a6c', hair: '#c9873b', style: 'spike', shirt: '#7b4fb0' }, iris: { skin: '#8a5638', hair: '#1f2f4d', style: 'long', shirt: '#4fb3d4' }, echo: { skin: '#f6d8bd', hair: '#2c2530', style: 'curly', shirt: '#ffc94a' }, reel: { skin: '#f0c39b', hair: '#6a6570', style: 'beanie', hat: '#8a8794', shirt: '#8a8794' },
};

// ---------- people move by the shortest free path ----------
function route(a, b) {
  const key = (x, y) => y * W + x, from = new Map([[key(...a), null]]), q = [a], goal = key(...b);
  while (q.length) { const [x, y] = q.shift(); if (key(x, y) === goal) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = key(nx, ny); if (nx < 0 || ny < 0 || nx >= W || ny >= H || from.has(k) || (block[ny][nx] && k !== goal)) continue; from.set(k, [x, y]); q.push([nx, ny]); } }
  if (!from.has(goal)) return null; const path = []; for (let c = b; c; c = from.get(key(...c))) path.unshift(c); return path;
}
class Mover {
  constructor(tx, ty) { this.x = tx * T + 8; this.y = ty * T + 13; this.t = [tx, ty]; this.path = []; this.dir = 'down'; this.flip = false; this.step = 0; }
  go(tx, ty) { const p = route(this.t, [tx, ty]); if (p) this.path = p.slice(1); return !!p; }
  move(dt, speed) {
    if (!this.path.length) return false; const [tx, ty] = this.path[0], gx = tx * T + 8, gy = ty * T + 13, dx = gx - this.x, dy = gy - this.y, d = Math.hypot(dx, dy), s = speed * dt;
    if (d <= s) { this.x = gx; this.y = gy; this.t = this.path.shift(); } else { this.x += dx / d * s; this.y += dy / d * s; this.dir = Math.abs(dx) > Math.abs(dy) ? 'side' : dy > 0 ? 'down' : 'up'; this.flip = dx < 0; }
    this.step += dt * 7; return true;
  }
}
const crew = {}, taken = new Set();
class Worker extends Mover {
  constructor(d) { const s = seat(d.id); super(s.tx, s.ty); this.id = d.id; this.art = person(LOOK[d.id]); this.until = 0; this.spot = null; this.at = true; }
  think(now) {
    // someone you are looking at comes back to their desk to show you their work
    if (this.data.state !== 'idle' || focus.who === this.id) { if (this.spot != null) { taken.delete(this.spot); this.spot = null; } const e = seat(this.id); if (!this.at) { if (calm || (this.t[0] === e.tx && this.t[1] === e.ty && !this.path.length)) { this.at = true; this.t = [e.tx, e.ty]; this.path = []; } else if (!this.path.length || this.path.at(-1)[0] !== e.tx || this.path.at(-1)[1] !== e.ty) this.go(e.tx, e.ty) || (this.at = true, this.t = [e.tx, e.ty]); } if (this.at) { this.x = e.x; this.y = e.y; } return; }
    if (this.path.length || now < this.until || (this.spot != null && calm)) return;
    const free = SPOTS.map((_, i) => i).filter(i => !taken.has(i)); if (!free.length) return; const n = free[Math.random() * free.length | 0], [x, y] = SPOTS[n]; if (this.at) { const e = seat(this.id); this.x = e.tx * T + 8; this.y = e.ty * T + 13; }
    if (!this.go(x, y)) { this.until = now + 5000; return; } if (this.spot != null) taken.delete(this.spot); taken.add(n); this.spot = n; this.at = false; if (calm) { this.t = [x, y]; this.x = x * T + 8; this.y = y * T + 13; this.path = []; } this.until = now + rnd(14, 50) * 1000;
  }
  tick(dt, now) { this.think(now); this.walking = this.move(dt, focus.who === this.id ? 90 : this.data.state === 'idle' ? 26 : 48); if (this.walking) this.until = Math.max(this.until, now + 9000); else if (this.spot != null) this.dir = SPOTS[this.spot][2]; }
  draw(g, now) {
    const s = this.data.state; if (s === 'offline') return; const up = DESK[this.id][2] === 'up' && focus.who !== this.id; let im;   // they turn round when you visit
    if (this.at) im = this.art[up ? 'typeUp' : 'type'][s === 'working' && !calm ? (now / 160 | 0) % 2 : 0]; else im = this.art[this.dir][this.walking ? (this.step | 0) % 4 : 0];
    if (s === 'planned') g.globalAlpha = .45; else if (!this.at) { g.fillStyle = 'rgba(18,14,28,.3)'; g.fillRect(Math.round(this.x) - 6, Math.round(this.y), 12, 3); }
    const x = Math.round(this.x) - 10, y = Math.round(this.y) - 26; if (this.flip && this.dir === 'side' && !this.at) { g.save(); g.translate(x + 20, y); g.scale(-1, 1); g.drawImage(im, 0, 0); g.restore(); } else g.drawImage(im, x, y); g.globalAlpha = 1;
  }
  get depth() { return this.at && DESK[this.id][2] === 'up' ? this.y + (focus.who === this.id ? 9 : 1) : this.y; }
}
const D = dog(), CAT = cat(), rivet = new Mover(29, 21); rivet.rest = 0;
rivet.tick = (dt, now) => { if (calm || rivet.move(dt, 34)) return; if (!rivet.rest) rivet.rest = now + rnd(15, 40) * 1000; if (now > rivet.rest) { rivet.rest = 0; rivet.go(...(Math.random() < .4 ? [29, 21] : SPOTS[Math.random() * SPOTS.length | 0])); } };
rivet.draw = g => { const bed = !rivet.path.length && rivet.t[0] === 29 && rivet.t[1] === 21, im = rivet.path.length ? D.walk[(rivet.step | 0) % 4] : D.lie, x = bed ? 29 * T + 1 : Math.round(rivet.x) - 11, y = bed ? 19.6 * T : Math.round(rivet.y) - 16; if (rivet.flip) { g.save(); g.translate(x + 22, y); g.scale(-1, 1); g.drawImage(im, 0, 0); g.restore(); } else g.drawImage(im, x, y); };

// ---------- camera: fixed on the building, flies only to what you pick ----------
const view = $('#view'), vg = view.getContext('2d'), world = canvas(W * T, H * T), wg = world.getContext('2d'), big = canvas(1, 1), bg = big.getContext('2d');
let state = null, stale = false, last = 0; const focus = { who: null, room: null, page: null }, cam = { x: W * T / 2, y: H * T / 2, k: 0 };
function aim() {
  const cw = view.clientWidth, ch = view.clientHeight, open = 0, aw = cw, foot = phone() ? 0 : 62; let r;
  if (focus.who) { const s = seat(focus.who), k = Math.min(aw / 150, ch / 118); return { x: Math.max(cw / 2 / k, Math.min(W * T - cw / 2 / k, s.x)), y: Math.max(ch / 2 / k, Math.min(H * T - ch / 2 / k, s.y + 4)), k }; }
  if (focus.room) { const [x, y, w, h] = ROOMS[focus.room]; r = [x * T, y * T, w * T, h * T]; } else r = [0, 0, W * T, H * T];
  const k = Math.min((aw - 28) / r[2], (ch - foot - 28) / r[3]); return { x: r[0] + r[2] / 2 + open / 2 / k, y: r[1] + r[3] / 2 + foot / 2 / k, k };
}
const node = id => state?.nodes?.find(n => n.id === id);
function draw(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; const ok = state && !stale;
  if (ok) { for (const w of Object.values(crew)) w.tick(dt, now); rivet.tick(dt, now); }
  wg.globalCompositeOperation = 'source-over'; wg.drawImage(base, 0, 0); wallArt(wg);
  for (const o of [...things, ...Object.values(crew).map(w => ({ y: w.depth, draw: g => w.draw(g, now) })), { y: rivet.y + 1, draw: rivet.draw }, { y: 10 * T - 4, draw: g => g.drawImage(CAT, 32 * T - 8, 6 * T - 8) }].sort((a, b) => a.y - b.y)) o.draw(wg);
  light(wg); wg.globalAlpha = .7; wallArt(wg); wg.globalAlpha = 1;   // signs and screens shine through the dark
  const r = devicePixelRatio || 1, cw = Math.round(view.clientWidth * r), ch = Math.round(view.clientHeight * r); if (view.width !== cw || view.height !== ch) { view.width = cw; view.height = ch; cam.k = 0; }
  const to = aim(), e = calm || !cam.k ? 1 : 1 - Math.exp(-dt * 5.5); cam.x += (to.x - cam.x) * e; cam.y += (to.y - cam.y) * e; cam.k += (to.k - cam.k) * e; if (Math.abs(to.k - cam.k) < .002) cam.k = to.k;
  const k = cam.k * r, ox = cw / 2 - cam.x * k, oy = ch / 2 - cam.y * k, at = (x, y) => [ox + x * k, oy + y * k];
  vg.clearRect(0, 0, cw, ch);
  // crisp pixels at any size: enlarge by a whole number first, then ease down
  const n = Math.max(1, Math.min(3, Math.ceil(k))); if (k < 3 && n > 1) { if (big.width !== W * T * n) { big.width = W * T * n; big.height = H * T * n; } bg.imageSmoothingEnabled = false; bg.drawImage(world, 0, 0, big.width, big.height); vg.imageSmoothingEnabled = true; vg.drawImage(big, ox, oy, W * T * k, H * T * k); } else { vg.imageSmoothingEnabled = k < 1; vg.drawImage(world, ox, oy, W * T * k, H * T * k); }
  if (!ok) { vg.fillStyle = 'rgba(12,12,14,.7)'; vg.fillRect(ox, oy, W * T * k, H * T * k); }
  // small tags at full sharpness
  const s = r * (phone() && !focus.who ? 9 : Math.max(11, Math.min(14, 6 + cam.k * 3))), tag = (t, x, y, on) => { vg.font = `${s}px Plex, monospace`; vg.textAlign = 'center'; vg.textBaseline = 'middle'; const w = vg.measureText(t).width + s * .9; vg.fillStyle = on ? '#fff' : 'rgba(12,12,14,.82)'; vg.fillRect(x - w / 2, y - s * .75, w, s * 1.5); vg.fillStyle = on ? '#131314' : '#fff'; vg.fillText(t, x, y + s * .06); return w; };
  const small = phone() && !focus.who && !focus.room;
  for (const [id, x] of Object.entries(RACK)) { const n = node(id); if (n && !small) tag({ gpu: 'GPU', cloud: 'Cloud' }[id] || n.name, ...at(x * T + 16, 23.1 * T)); }
  for (const w of Object.values(crew).sort((a, b) => a.y - b.y)) { const d = w.data; if (small && d.state !== 'working') continue; const up = w.at && DESK[w.id][2] === 'up', p = d.state === 'offline' ? seat(w.id) : w, [x, y] = at(p.x, w.at ? (up ? p.y + 10 : p.y - 33) : p.y + 9), q = tag(d.state === 'offline' ? `${d.name}, off` : d.name, x, y, focus.who === w.id || hover === w.id);
    if (d.state === 'working' || d.state === 'error') { const R = s * .28; vg.fillStyle = '#ff3b30'; vg.globalAlpha = calm || (now / 700 | 0) % 2 ? 1 : .35; vg.beginPath(); vg.arc(x + q / 2 + R * 1.9, y, R, 0, 7); vg.fill(); vg.globalAlpha = 1; } }
  // the little live camera inside the work window
  const C = $('.cam'); if (C && focus.who) { const e = seat(focus.who), g = C.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(world, Math.max(0, Math.min(W * T - 80, Math.round(e.x) - 40)), Math.max(0, Math.min(H * T - 50, Math.round(e.y) - 30)), 80, 50, 0, 0, 240, 150); if (!calm && (now / 700 | 0) % 2) { g.fillStyle = '#ff4a3f'; g.fillRect(225, 9, 6, 6); } }
  requestAnimationFrame(draw);
}
let hover = null; const under = e => { const b = view.getBoundingClientRect(), x = cam.x + (e.clientX - b.left - b.width / 2) / cam.k, y = cam.y + (e.clientY - b.top - b.height / 2) / cam.k, w = Object.values(crew).map(w => [Math.hypot(w.x - x, w.y - 12 - y), w]).sort((a, b) => a[0] - b[0])[0]; const near = w && w[0] < Math.max(17, 14 / cam.k); return { who: near ? w[1].id : Object.keys(DESK).find(id => { const [a, c] = DESK[id]; return x > a * T && x < (a + 3) * T && y > (c - 1) * T && y < (c + 2.5) * T; }), room: Object.keys(ROOMS).find(k => { const [a, c, w, h] = ROOMS[k]; return x >= a * T && x < (a + w) * T && y >= c * T && y < (c + h) * T; }) }; };
view.addEventListener('pointermove', e => { const u = under(e); hover = u.who; view.style.cursor = u.who || u.room ? 'pointer' : ''; }); view.addEventListener('pointerleave', () => hover = null);
view.addEventListener('click', e => { const u = under(e); if (u.who && u.who === focus.who) openWin(); else if (u.who) go({ who: u.who }); else if (u.room === 'machines') go({ page: 'machines' }); else if (u.room && u.room !== focus.room) go({ room: u.room }); else go({}); });
addEventListener('keydown', e => { if (e.key === 'Escape') go({}); });

// ---------- where you are ----------
const WORD = { working: 'Working', waiting: 'Waiting', idle: 'Resting', error: 'Problem', offline: 'Off', planned: 'Not built' };
const since = ts => { if (!ts) return ''; const s = Math.max(0, Date.now() / 1000 - ts); return s < 90 ? 'just now' : s < 5400 ? `${Math.round(s / 60)} min ago` : s < 129600 ? `${Math.round(s / 3600)} h ago` : `${Math.round(s / 86400)} days ago`; };
// pixel icons on a 10 x 10 grid
const ICON = { out: ['####..####', '##......##', '#.#....#.#', '#..#..#..#', '..........', '..........', '#..#..#..#', '#.#....#.#', '##......##', '####..####'], in: ['...#..#...', '.#.#..#.#.', '..##..##..', '####..####', '..........', '..........', '####..####', '..##..##..', '.#.#..#.#.', '...#..#...'], x: ['..........', '.##....##.', '.###..###.', '..######..', '...####...', '...####...', '..######..', '.###..###.', '.##....##.', '..........'], side: ['##########', '#.....#..#', '#.....#..#', '#.....#..#', '#.....#..#', '#.....#..#', '#.....#..#', '#.....#..#', '#.....#..#', '##########'] };
const icon = n => { const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('viewBox', '0 0 10 10'); v.setAttribute('aria-hidden', 'true'); const d = document.createElementNS(v.namespaceURI, 'path'); d.setAttribute('d', ICON[n].flatMap((r, y) => [...r].map((c, x) => c === '#' ? `M${x} ${y}h1v1h-1z` : '')).join('')); v.append(d); return v; };
const key = (n, label, act) => el('button', { class: 'key', 'aria-label': label, title: label, onclick: act }, icon(n));
$('#back').append(icon('out')); $('#show').append(icon('side')); $('#fold').append(icon('side'));

let job = null, piece = null, chosen = null, shape = '', timer = 0;
function go(to) {
  Object.assign(focus, { who: null, room: null, page: null }, to); live.visit = focus.who; if (focus.page === 'machines') focus.room = 'machines'; job = piece = chosen = null; shape = ''; const w = $('#win'); clearTimeout(timer); w.hidden = true; w.replaceChildren();
  $('#back').hidden = !(focus.who || focus.room); $('#strip').hidden = !!(focus.who || focus.room || focus.page); tree();
  if (focus.who) { work(); timer = setTimeout(openWin, calm || phone() ? 0 : 850); } else if (focus.page) openWin();     // first you fly there, then their screen opens
}
function openWin() { if (!focus.who && !focus.page) return; const w = $('#win'); w.hidden = false; $('#back').hidden = true; shape = ''; paint(); w.focus({ preventScroll: true }); }
function minimise() { $('#win').hidden = true; $('#back').hidden = false; $('#back').focus(); }
$('#back').onclick = $('#home').onclick = () => go({});
const side = on => { $('#side').hidden = !on; $('#show').hidden = on; (on ? $('#fold') : $('#show')).focus(); }; $('#fold').onclick = () => side(false); $('#show').onclick = () => side(true);
let bag; const ask = async u => { if (PUB) { if (!bag?.[u]) throw new Error('missing'); return bag[u]; } const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.json(); };
async function work() { const id = focus.who; if (!id || state?.source !== 'live') return; try { const j = await ask('api/worker/' + id); if (focus.who !== id) return; job = j; if (!chosen && j.recent.length) pick(j.recent[0].key); paint(); } catch { /* the main loop reports lost connections */ } }
async function pick(k) { const id = focus.who; chosen = k; piece = null; paint(); try { const j = await ask(`api/worker/${id}/${k}`); if (focus.who === id && chosen === k) { piece = j; paint(); } } catch { if (chosen === k) { piece = { blocks: [{ k: 'p', x: [{ t: 'This could not be opened. Try again in a moment.' }] }] }; paint(); } } }

// ---------- sidebar ----------
const open = { office: true, oddmatter: true, rankings: true, more: true }; let grown = '';
const waiting = () => state.queue.posts.length + (state.ranks?.posts.filter(p => p.state === 'queued').length || 0);
const row = (lamp, name, st, on, act) => el('button', { class: 'row', onclick: act, 'aria-current': String(on) }, lamp, el('span', {}, name), st && el('span', { class: 'st' }, st)), dot = s => el('span', { class: 'lamp ' + s });
function tree() {
  if (!state?.workers) return; const key = JSON.stringify([state.workers.map(w => w.state), focus, open, waiting(), state.source]); if (key === grown) return; grown = key; const active = document.activeElement?.closest?.('#tree') ? [...$('#tree').querySelectorAll('button')].indexOf(document.activeElement) : -1;
  const group = (id, name, kids) => [el('button', { class: 'row group', 'aria-expanded': String(open[id]), onclick: () => { open[id] = !open[id]; tree(); } }, el('i'), el('span', {}, name)), open[id] && el('div', { class: 'kids' }, kids)], team = r => state.workers.filter(w => w.room === r).map(w => row(dot(w.state), w.name, w.state === 'idle' ? w.title : WORD[w.state], focus.who === w.id, () => go({ who: w.id })));
  $('#tree').replaceChildren(...[...group('office', 'Control room', team('office')), ...group('oddmatter', 'OddMatter', team('oddmatter')), ...group('rankings', 'RanksForWatching', team('rankings')), ...group('more', 'Studio', (PUB ? [['about', 'About'], ['videos', 'Videos'], ['log', 'Activity']] : [['machines', 'Machines'], ['videos', 'Videos'], ['log', 'Log']]).map(([p, n]) => row(null, n, p === 'videos' && waiting() ? `${waiting()} ${PUB ? 'soon' : 'queued'}` : null, focus.page === p, () => go({ page: p }))))].filter(Boolean));
  if (active >= 0) $('#tree').querySelectorAll('button')[active]?.focus();
}

// ---------- the work window ----------
const text = x => x.map(p => p.href ? el('a', { href: p.href, target: '_blank', rel: 'noopener noreferrer' }, p.t) : p.t), item = (t, n, big, link) => el('div', { class: 'item' }, link ? el('a', { href: link, target: '_blank', rel: 'noopener noreferrer' }, t) : el('span', {}, t), n && el('small', {}, n), big != null && el('span', { class: 'n' }, String(big))), fact = (k, v) => v && el('div', {}, el('dt', {}, k), el('dd', {}, v)), pips = v => el('div', { class: 'pips', 'aria-hidden': 'true' }, Array.from({ length: 22 }, (_, i) => el('i', { class: i < v / 100 * 22 ? (v > 88 ? 'hot' : 'on') : '' })));
function blocks(B) {
  const out = []; let ul = null; for (const b of B) { if (b.k !== 'li') ul = null;
    if (b.k === 'h') out.push(el('h3', {}, text(b.x))); else if (b.k === 'p') out.push(el('p', {}, text(b.x))); else if (b.k === 'li') { if (!ul) out.push(ul = el('ul')); ul.append(el('li', {}, text(b.x))); } else if (b.k === 'row') out.push(el('div', { class: 'cells' }, b.c.map(c => el('span', {}, text(c))))); else if (b.k === 'line') out.push(el('div', { class: 'line' }, el('b', {}, b.who), el('span', {}, b.t)));
    else if (b.k === 'video') out.push(el('figure', {}, el('video', { src: b.src, controls: true, preload: 'metadata', playsInline: true }), b.note && el('figcaption', {}, b.note))); else if (b.k === 'img') out.push(el('figure', {}, el('img', { src: b.src, alt: b.note || 'Frames from the video' }), b.note && el('figcaption', {}, b.note))); }
  return out;
}
const fill = (q, sig, ...kids) => { const n = $('#win ' + q); if (!n || n.dataset.sig === sig) return; n.dataset.sig = sig; const t = n.scrollTop; n.replaceChildren(...kids.flat(Infinity).filter(k => k != null && k !== false)); n.scrollTop = t; };
function paint() {
  const w = $('#win'); if (w.hidden || !state?.workers) return; const me = state.workers.find(w => w.id === focus.who), id = focus.who || focus.page;
  if (shape !== id) { shape = id; w.classList.toggle('wide', !me); w.setAttribute('aria-label', me ? `${me.name}'s work` : id);
    w.replaceChildren(el('div', { class: 'screen' }, el('div', { class: 'bar' }, el('h1', {}, me ? me.name : { about: 'Atlas', machines: 'Machines', videos: 'Videos', log: PUB ? 'Activity' : 'Log' }[id]), me && el('span', {}, me.title), el('span', { class: 'gap' }), (me || id === 'machines') && key('in', 'Minimise and watch the room', minimise), key('x', 'Close', () => go({}))),
      el('div', { class: 'body' }, me ? [el('div', { class: 'who' }, el('canvas', { class: 'cam', width: 240, height: 150, 'aria-label': `Live view of ${me.name}'s desk` }), el('div', { class: 'about' })), el('div', { class: 'works' }), el('div', { class: 'read', tabindex: '-1' })] : el('div', { class: 'page' })))); }
  if (id === 'about') fill('.page', JSON.stringify([state.ts, since(state.ts)]), el('div', { class: 'cols' },
    el('section', {}, el('h2', {}, 'What is this?'), el('p', {}, 'A video studio run by AI workers. They find a strange true story about an everyday thing, check it, write it, draw it as a cartoon and post it to YouTube. A second team finds funny clips and turns them into countdown rankings.'), el('p', {}, 'Click anyone in the room to see their job. The pixel people are drawings, but the jobs, the videos and the numbers are real.'), el('button', { class: 'pick', onclick: () => go({}) }, el('span', {}, 'Walk around the studio'))),
    el('section', {}, el('h2', {}, 'The numbers'), state.numbers.map(x => item(`${x.n.toLocaleString()} ${x.what}`, x.how)), el('p', { class: 'src' }, `Counted from the studio's own records, ${since(state.ts)}.`)),
    el('section', {}, el('h2', {}, 'What just happened'), state.events.slice(0, 5).map(e => item(e.title, `${e.message}. ${since(e.ts)}`)), el('button', { class: 'pick', onclick: () => go({ page: 'log' }) }, el('span', {}, 'See all activity'))),
    el('section', {}, el('h2', {}, 'How a video gets made'), el('ol', { class: 'steps' }, ['Scouts look for true stories', 'A fact finder looks for two sources', 'A writer adds a hook and jokes', 'An animator builds the cartoon', 'A critic sends it back until it is good', 'It is posted at noon or 6 PM, New York time'].map(t => el('li', {}, t)))),
    el('section', {}, el('h2', {}, 'Finished, coming soon'), state.queue.posts.length ? state.queue.posts.map((p, i) => item(p.name, i ? 'After that' : `Posts ${state.queue.next_slot}`)) : el('p', {}, 'The next ones are still being made.')),
    el('section', {}, el('h2', {}, 'Newest videos'), state.videos.slice(0, 5).map(v => item(v.title, null, null, `https://www.youtube.com/shorts/${encodeURIComponent(v.id)}`)))));
  else if (me) {
    fill('.about', JSON.stringify([me.state, me.task, me.done_24h, since(me.last_ts), !!job]), job && el('p', {}, job.does), me.task && me.state !== 'planned' && el('div', { class: 'now' }, el('span', {}, dot(me.state), me.state === 'waiting' ? 'Waiting on' : 'Right now'), me.task), el('dl', { class: 'facts' }, fact('Status', WORD[me.state]), me.done_24h != null && fact('Last 24 hours', `${me.done_24h} done`), fact('Last active', me.state === 'working' ? 'Now' : since(me.last_ts))), job && [el('h2', {}, 'How they work'), el('ol', { class: 'steps' }, job.steps.map(s => el('li', {}, s)))], el('p', { class: 'src' }, PUB ? `${me.real}.${me.inferred ? ' Status is an estimate, from when their files last changed.' : ''}` : `${me.real}. Read from: ${me.source.toLowerCase()}.${me.inferred ? ' The status is an estimate.' : ''}`));
    fill('.works', JSON.stringify([job?.recent.map(r => [r.key, r.note, since(r.ts)]), chosen]), el('h2', {}, 'Work'), !job ? el('p', { style: 'padding:0 12px' }, state.source === 'live' ? 'Loading' : 'No real work in simulated mode.') : !job.recent.length ? el('p', { style: 'padding:0 12px' }, 'Nothing saved yet.') : job.recent.map(r => el('button', { class: 'pick', 'aria-current': String(r.key === chosen), onclick: () => pick(r.key) }, el('span', {}, r.title), el('small', {}, r.note || since(r.ts)), r.score != null && el('span', { class: 'n' }, String(r.score)))));
    const it = job?.recent.find(r => r.key === chosen); if (it || !job?.recent.length) fill('.read', JSON.stringify([chosen, !!piece]), it && [el('h2', { class: 'title' }, plain(it.title)), el('p', { class: 'when' }, [since(it.ts), it.note].filter(Boolean)[0] || ''), piece ? blocks(piece.blocks) : el('p', {}, 'Opening')]);
  } else if (id === 'machines') fill('.page', JSON.stringify([state.nodes, state.models, state.lock]), el('div', { class: 'cols' }, state.nodes.map(n => { const h = n.hardware; return el('section', {}, el('h2', {}, n.name), el('p', { class: 'src', style: 'margin:0 0 8px' }, `${{ online: 'Online', offline: `Offline${n.seen ? `, last seen ${since(Date.parse(n.seen) / 1000)}` : ''}`, planned: 'Planned, does not exist yet', unknown: 'Cannot tell' }[n.state]}. ${n.role}.`), h && [`Processor ${h.cpu ?? '?'}%`, pips(h.cpu || 0), `Memory ${h.mem_used_gb} of ${h.mem_total_gb} GB`, pips(100 * h.mem_used_gb / h.mem_total_gb), `Heat ${h.temp_c ?? '?'} °C`, pips(h.temp_c || 0), `${h.disk_free_gb} GB of disk free, running for ${h.up_days} days`]); }), el('section', {}, el('h2', {}, 'Heavy work'), el('p', {}, state.lock ? `In use by ${state.lock}. ` : 'Free. ', 'One big job runs at a time, so workers take turns.')), el('section', {}, el('h2', {}, 'AI models on Atlas'), state.models ? state.models.map(m => item(m.name, `${m.does}. ${!m.installed ? 'Not installed' : m.loaded_gb ? `Awake, using ${m.loaded_gb} GB` : 'Asleep'}`)) : 'Ollama is not answering.')));
  else if (id === 'videos') { const q = state.queue; fill('.page', JSON.stringify([state.videos, q, state.ranks]), el('div', { class: 'cols' }, el('section', {}, el('h2', {}, 'Live on OddMatter'), state.videos.slice(0, phone() ? 5 : 99).map(v => item(v.title, `${Math.round(v.hours_live)} h after posting${v.avg_percent ? `, ${Math.round(v.avg_percent)}% watched` : ''}`, v.views?.toLocaleString(), `https://www.youtube.com/shorts/${encodeURIComponent(v.id)}`))), el('section', {}, el('h2', {}, PUB ? 'Finished, coming soon' : 'Next to post'), q.posts.length ? q.posts.map((p, i) => item(p.name[0].toUpperCase() + p.name.slice(1), i ? 'After that' : q.next_slot)) : 'Nothing queued.', ), state.ranks && el('section', {}, el('h2', {}, 'Live on RanksForWatching'), state.ranks.videos.length ? state.ranks.videos.map(v => item(v.title, v.views == null ? 'No numbers yet' : `${Math.round(v.hours_live)} h after posting${v.avg_percent ? `, ${Math.round(v.avg_percent)}% watched` : ''}`, v.views?.toLocaleString(), `https://www.youtube.com/shorts/${encodeURIComponent(v.id)}`)) : 'The first one is not out yet.', el('h2', {}, PUB ? 'Coming soon on RanksForWatching' : 'Next on RanksForWatching'), state.ranks.posts.length ? state.ranks.posts.map((p, i) => item(p.name, p.state === 'held' ? 'Held back' : i ? 'After that' : state.ranks.next_slot)) : 'Nothing queued.'))); }
  else fill('.page', JSON.stringify(state.events.map(e => [e.message, since(e.ts)])), state.events.map(e => item(e.title || 'System', `${e.message}. ${since(e.ts)}`)));
}
const plain = t => t.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/[“”]/g, '').replace(/[^\x20-\x7e’°]/g, '').trim() || 'Untitled';   // the dot font has capitals, numbers and simple signs
function strip() { const h = state.nodes?.[0]?.hardware, t = new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }); $('#strip').replaceChildren(...[!phone() && ['New York', t], ['Next OddMatter', state.queue.next_slot], state.ranks && ['Next RanksForWatching', state.ranks.next_slot], h && ['Processor', `${h.cpu ?? '?'}%`, h.cpu > 88], h && ['Memory', `${h.mem_used_gb}/${h.mem_total_gb} GB`, h.mem_used_gb / h.mem_total_gb > .9], h && ['Heat', `${h.temp_c ?? '?'}°C`, h.temp_c > 92]].filter(Boolean).map(([k, v, hot]) => el('div', {}, el('dt', {}, k), el('dd', { class: hot ? 'hot' : '' }, v)))); }
function intro() {
  const I = $('#intro'); if (stale) { I.replaceChildren(el('span', { class: 'bad' }, state ? `Connection lost. This is how it looked ${since(state.ts)}.` : PUB ? 'The studio could not be loaded. Try again in a moment.' : 'Cannot reach Atlas.')); return; }
  const n = s => state.workers.filter(w => w.state === s).length, w = n('working'), q = n('waiting'), e = n('error'); I.replaceChildren(el('b', {}, 'Atlas'), ` is ${PUB ? 'an AI' : 'your'} video studio. ${w ? `${w} of ${state.workers.length} workers ${PUB ? (w === 1 ? 'was' : 'were') : w === 1 ? 'is' : 'are'} busy ${PUB ? `at the last update, ${since(state.ts)}` : 'right now'}` : PUB ? `Everyone was resting at the last update, ${since(state.ts)}` : 'Everyone is resting right now'}${q && !PUB ? `, and ${q} ${q === 1 ? 'is' : 'are'} waiting for a turn` : ''}.`, ...(e ? [' ', el('span', { class: 'bad' }, `${e} ${e === 1 ? 'has' : 'have'} a problem.`)] : []));
}
async function poll() {
  try { const far = PUB && location.hostname.endsWith('.vercel.app') && await fetch(FRESH, { signal: AbortSignal.timeout(8000) }).catch(() => null), r = far?.ok ? far : await fetch(PUB ? 'data.json' : 'api/state', { signal: AbortSignal.timeout(8000) }), d = await r.json(), s = PUB ? d['api/state'] : d; if (PUB) bag = d; if (!r.ok || !s.workers) throw new Error(s.error || r.status); state = s; stale = false; const st = {};
    for (const w of s.workers) if (LOOK[w.id]) { crew[w.id] ??= Object.assign(new Worker(w), { data: w }); crew[w.id].data = w; st[w.id] = live.screen[w.id] = w.state === 'working'; }
    const [hour, minute] = new Date().toLocaleTimeString('en-GB', { timeZone: 'America/New_York' }).split(':').map(Number); Object.assign(live, { hour, minute, cpu: s.nodes[0]?.hardware?.cpu || 0, nodes: Object.fromEntries(s.nodes.map(n => [n.id, n])), views: s.videos.map(v => v.views).filter(v => v != null), onair: !!(st.pixel || st.stamp), busy: { set: st.pixel, pixel: st.pixel, rankings: st.hawk || st.iris || st.reel || st.flip } });
    $('#banner').hidden = s.source !== 'simulated'; $('#banner').textContent = 'Simulated data. Nothing here is real: Atlas is not connected.'; tree(); paint(); strip(); if (focus.who) work();
  } catch (e) { stale = true; if (!(e instanceof TypeError || e.name === 'TimeoutError')) console.warn(e); }
  intro(); setTimeout(poll, PUB ? 60000 : document.hidden ? 15000 : 2500);
}
document.fonts.load('14px Plex'); document.fonts.load('20px "Atlas Dot"'); poll().then(() => { if (PUB && state) go({ page: 'about' }); }); requestAnimationFrame(draw);
