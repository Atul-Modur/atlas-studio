// The studio itself: floors, sets, props and light. World is 48 x 30 tiles of 16 px.
import { T, INK, canvas, shade, art } from './sprites.js';
import { DOTS } from './dots.js';
export const W = 48, H = 30, RED = '#ff3b30';
export const block = Array.from({ length: H }, () => new Uint8Array(W));
export const things = [], lamps = [], live = { screen: {}, onair: false, cpu: 0, nodes: {}, views: [], hour: 12, minute: 0, next: '', busy: {} };
const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, solid = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (block[j]) block[j][i] = 1; };
const put = (y, draw) => things.push({ y, draw }), thing = (x, y, w, h, base, f) => { solid(x, y, w, h); put(base, f); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, now = () => calm ? 0 : performance.now();
export function letters(g, s, x, y, c, dim) { for (const ch of s.toUpperCase()) { const r = DOTS[ch]; if (r) r.forEach((b, j) => { for (let i = 0; i < 5; i++) if (b >> (4 - i) & 1) px(g, x + i, y + j, 1, 1, c); else if (dim) px(g, x + i, y + j, 1, 1, dim); }); x += 6; } return x; }
const box = (g, x, y, w, h, top, c, f) => { px(g, x - 1, y - 1, w + 2, h + top + 2, INK); px(g, x, y, w, h, c); px(g, x, y, w, 1, shade(c, .25)); px(g, x, y + h, w, top, f || shade(c, -.35)); };
const lamp = (x, y, r, c, a, on) => lamps.push({ x, y, r, c, a, on });

// desk x, y in tiles, and which way the worker faces
export const DESK = { scout: [2, 5, 'down'], analyst: [7, 5, 'down'], radar: [12, 5, 'down'], digger: [2, 11, 'up'], quill: [7, 11, 'up'], pixel: [12, 11, 'up'], critic: [2, 20, 'down'], stamp: [2, 26, 'down'], director: [24, 6, 'down'], sarge: [28, 6, 'down'], mapper: [35, 5, 'down'], hawk: [39, 5, 'down'], iris: [43, 5, 'down'], reel: [35, 8, 'up'], echo: [40, 8, 'up'], flip: [44, 8, 'up'], coach: [35, 12, 'up'], pulse: [38, 12, 'up'] };
export const seat = id => { const [x, y, f] = DESK[id]; return f === 'down' ? { x: x * T + 24, y: y * T + 4, tx: x + 1, ty: y - 1 } : { x: x * T + 24, y: (y + 2) * T + 14, tx: x + 1, ty: y + 2 }; };
export const SPOTS = [[24, 14, 'down'], [26, 14, 'down'], [28, 14, 'down'], [25, 18, 'up'], [28, 19, 'up'], [23, 22, 'down'], [30, 21, 'down'], [26, 24, 'down'], [12, 27, 'up'], [16, 27, 'up'], [9, 24, 'side'], [18, 15, 'down'], [6, 18, 'down'], [46, 11, 'down'], [36, 25, 'up'], [42, 25, 'up'], [25, 29, 'up'], [14, 24, 'down'], [20, 15, 'side']];
export const RACK = { atlas: 35, apollo: 38, gpu: 41, cloud: 44 };
export const ROOMS = { oddmatter: [0, 0, 21, 30, 'OddMatter'], office: [21, 0, 12, 11, 'Control room'], lounge: [21, 11, 12, 19, 'Green room'], rankings: [33, 0, 15, 17, 'RanksForWatching'], machines: [33, 17, 15, 13, 'Machine room'] };

// ---------- floor and walls, painted once ----------
export const base = canvas(W * T, H * T); {
  const g = base.getContext('2d');
  const slab = (x0, y0, w, h, c, s = 32) => { px(g, x0 * T, y0 * T, w * T, h * T, c); for (let y = 0; y < h * T; y += s) for (let x = 0; x < w * T; x += s) { if ((x / s + y / s) % 2) px(g, x0 * T + x, y0 * T + y, Math.min(s, w * T - x), Math.min(s, h * T - y), shade(c, .025)); px(g, x0 * T + x, y0 * T + y, Math.min(s, w * T - x), 1, shade(c, -.16)); px(g, x0 * T + x, y0 * T + y, 1, Math.min(s, h * T - y), shade(c, -.16)); for (let i = 0; i < 3; i++) { const a = (x * 7 + y * 13 + i * 97) % (s - 4), b = (x * 11 + y * 5 + i * 61) % (s - 4); if (x + a < w * T && y + b < h * T) px(g, x0 * T + x + a + 2, y0 * T + y + b + 2, 1, 1, shade(c, .09)); } } };
  slab(0, 0, 21, 30, '#6d7079'); slab(33, 0, 15, 17, '#645f7c'); slab(33, 17, 15, 13, '#55626f', 16);
  for (let y = 0; y < 11 * T; y += 8) { px(g, 21 * T, y, 12 * T, 8, (y / 8) % 2 ? '#514a4c' : '#565052'); px(g, 21 * T, y + 7, 12 * T, 1, '#443e41'); }
  for (let y = 11 * T; y < 30 * T; y += 8) { px(g, 21 * T, y, 12 * T, 8, (y / 8) % 2 ? '#a9764f' : '#b07c54'); px(g, 21 * T, y + 7, 12 * T, 1, '#8f6242'); for (let x = 21 * T + (y * 37) % 56; x < 33 * T; x += 56) px(g, x, y, 1, 7, '#8f6242'); }
  const rug = (x, y, w, h, c) => { px(g, x, y, w, h, shade(c, -.3)); px(g, x + 2, y + 2, w - 4, h - 4, c); px(g, x + 6, y + 6, w - 12, h - 12, shade(c, .1)); px(g, x + 8, y + 8, w - 16, h - 16, c); };
  rug(22.6 * T, 14.2 * T, 9 * T, 6 * T, '#8e3b38');
  // desk zones on the OddMatter floor
  for (const y of [4.1, 10.7]) { px(g, 1.3 * T, y * T, 15 * T, y > 9 ? 60 : 56, '#5d6069'); px(g, 1.3 * T, y * T, 15 * T, 1, '#7f828c'); }
  // cables and floor tape
  const wire = (p, c) => { g.strokeStyle = c; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * T, y * T)); g.stroke(); };
  wire([[17.5, 26], [17.5, 29.4], [6, 29.4], [6, 27.6]], '#33353c'); wire([[13.4, 26], [13.4, 28.7], [8.8, 28.7], [8.8, 15.4], [16.8, 15.4], [16.8, 11]], '#33353c'); wire([[36, 23], [36, 24.6], [46.5, 24.6]], '#2e3942'); wire([[39, 23], [39, 24], [46.5, 24]], '#c9a23a');
  for (let i = 0; i < 9; i++) px(g, 10.6 * T + i * 18, 25.9 * T, 10, 2, i % 2 ? '#fff' : RED);
  // walls: a band 32 px high with a lit top edge
  const wall = (x, y, w, c, foam) => { px(g, x * T, y * T, w * T, 5, shade(c, .22)); px(g, x * T, y * T + 5, w * T, 27, c); if (foam) for (let i = 0; i < w * 2; i++) for (let j = 0; j < 3; j++) { const X = x * T + i * 8, Y = y * T + 5 + j * 8, k = (i + j) % 2; px(g, X, Y, 8, 8, shade(c, k ? .06 : -.1)); for (let q = 0; q < 4; q++) k ? px(g, X + q * 2, Y, 1, 8, shade(c, -.14)) : px(g, X, Y + q * 2, 8, 1, shade(c, -.24)); } px(g, x * T, y * T + 28, w * T, 4, shade(c, -.4)); px(g, x * T, y * T + 32, w * T, 5, 'rgba(18,14,28,.25)'); solid(x, y, w, 2); };
  wall(0, 0, 21, '#4a4d58', true); wall(21, 0, 12, '#3b3339'); wall(33, 0, 15, '#4b4168', true); wall(33, 16, 15, '#3a4753'); wall(21, 10, 4, '#3b3339'); wall(28, 10, 5, '#3b3339');
  const post = (x, y, h, c) => { px(g, x * T + 3, y * T, 10, h * T, INK); px(g, x * T + 4, y * T, 8, h * T, shade(c, .24)); px(g, x * T + 4, (y + h) * T - 10, 8, 10, shade(c, -.1)); solid(x, y, 1, h); };
  post(21, 0, 10, '#4a4d58'); post(21, 12, 8, '#4a4d58'); post(21, 24, 6, '#4a4d58'); post(33, 0, 11, '#4b4168'); post(33, 14, 8, '#3a4753'); post(33, 26, 4, '#3a4753');
  // round stage for the ranking set
  const disc = (cx, cy, rx, ry, c) => { g.fillStyle = c; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y / ry) ** 2)); g.fillRect(cx - w, cy + y, w * 2, 1); } };
  disc(43 * T, 14 * T + 5, 66, 25, INK); disc(43 * T, 14 * T + 3, 65, 24, '#8a7bb8'); disc(43 * T, 14 * T, 65, 24, '#cfc6ea'); disc(43 * T, 14 * T, 58, 20, '#b5a8dc'); disc(43 * T, 14 * T, 55, 18, '#c5bbe5');
}

// ---------- wall signs and screens, redrawn every frame ----------
const flick = (n, s) => (Math.floor(now() / s) * 7919 + n * 31) % 97 / 97;
export function wallArt(g) {
  // OddMatter: neon, views wall, ON AIR
  px(g, 14, 5, 66, 19, '#23242b'); letters(g, 'OddMatter', 20, 11, '#fff'); lampRow(g, 14, 25, 66);
  live.views.slice(0, 5).forEach((v, i) => { const x = 96 + i * 34; px(g, x - 1, 5, 32, 20, INK); px(g, x, 6, 30, 18, '#10131a'); px(g, x, 21, 30, 3, ['#ff3b30', '#ffc94a', '#4fc3a1', '#5aa9ff', '#e27aa5'][i]); const s = v >= 1000 ? (v / 1000).toFixed(1) + 'K' : String(v); letters(g, s, x + 15 - s.length * 3 + (s.includes('.') ? 0 : 0), 11, '#fff'); });
  const on = live.onair, b = on && (calm || Math.floor(now() / 600) % 3) ; px(g, 276, 6, 44, 17, INK); px(g, 277, 7, 42, 15, on ? (b ? '#e0231a' : '#a31a14') : '#2b2328'); letters(g, 'On air', 281, 11, on ? '#fff' : '#6a4b4b');
  // control room: multiview wall and clock
  for (let i = 0; i < 6; i++) { const x = 360 + (i % 3) * 38, y = 4 + (i > 2 ? 12 : 0); px(g, x - 1, y - 1, 37, 12, INK); px(g, x, y, 35, 10, '#0f1720'); if (i === 0) for (let k = 0; k < 11; k++) { const h = Math.max(1, Math.round((live.cpu / 100) * 8 * (.55 + .45 * flick(k, 900)))); px(g, x + 1 + k * 3, y + 9 - h, 2, h, live.cpu > 85 ? RED : '#4fc3a1'); } else if (i === 1) for (let k = 0; k < 30; k++) px(g, x + 2 + k, y + 5 + Math.round(Math.sin(k / 2.4 + now() / 500) * 3), 1, 1, '#ffc94a'); else if (i === 2) letters(g, `${String(live.hour).padStart(2, '0')}:${String(live.minute).padStart(2, '0')}`, x + 3, y + 2, '#fff'); else if (i === 3) { px(g, x + 1, y + 1, 33, 5, '#8fd0ec'); px(g, x + 1, y + 6, 33, 3, '#6cc07a'); px(g, x + 14, y + 3, 6, 4, '#e0a765'); } else if (i === 4) for (let k = 0; k < 4; k++) px(g, x + 2, y + 1 + k * 2, 6 + Math.floor(flick(k, 1500) * 24), 1, k ? '#6f8399' : '#fff'); else for (let k = 0; k < 7; k++) px(g, x + 1 + k * 5, y + 1, 4, 8, ['#fff', '#ffe14a', '#48d5e0', '#4fc36a', '#d64fc0', '#e0342b', '#3a4bd8'][k]); }
  // Rankings: neon and countdown numbers
  px(g, 536, 5, 106, 19, '#1f1a30'); letters(g, 'RanksForWatching', 541, 11, '#d9c8ff'); lampRow(g, 536, 25, 106, '#b48cff');
  const hot = calm ? 0 : Math.floor(now() / 700) % 5; for (let i = 0; i < 5; i++) { const x = 652 + i * 22, c = ['#ffc94a', '#ff8a3c', '#ff5470', '#6fd0ff', '#7ff0a0'][4 - i]; px(g, x - 1, 5, 20, 19, INK); px(g, x, 6, 18, 17, i === hot && live.busy.rankings ? c : '#292240'); letters(g, String(5 - i), x + 7, 11, i === hot && live.busy.rankings ? INK : c); }
  // machine room status bar
  px(g, 548, 262, 78, 15, INK); px(g, 549, 263, 76, 13, '#0f1720'); if (document.documentElement.dataset.public) letters(g, 'SERVERS', 553, 266, '#8fa6b8'); else { letters(g, 'CPU', 553, 266, '#8fa6b8'); letters(g, `${live.cpu}%`, 578, 266, live.cpu > 85 ? RED : '#fff'); } for (let i = 0; i < 8; i++) px(g, 638 + i * 15, 266, 10, 2, '#26313a'), px(g, 638 + i * 15, 270, 10, 2, '#26313a');
}
function lampRow(g, x, y, w, c = '#ffd9a0') { px(g, x, y, w, 1, c); }

// ---------- desks ----------
const items = {
  scout: (g, x, y) => { art.papers(g, x + 34, y + 6); art.mug(g, x + 4, y + 8, '#ffc94a'); }, analyst: (g, x, y) => { art.papers(g, x + 3, y + 5); art.papers(g, x + 6, y + 9); art.mug(g, x + 38, y + 8, '#4fae9b'); }, radar: (g, x, y) => { px(g, x + 36, y + 9, 7, 5, INK); px(g, x + 37, y + 10, 5, 3, '#e2604f'); px(g, x + 39, y + 3, 1, 6, INK); },
  digger: (g, x, y) => ['#e2604f', '#4f9dc4', '#6cb07a'].forEach((c, i) => { px(g, x + 35, y + 11 - i * 3, 9, 4, INK); px(g, x + 36, y + 12 - i * 3, 7, 2, c); }), quill: (g, x, y) => { art.papers(g, x + 4, y + 7); art.mug(g, x + 38, y + 9, '#e27aa5'); }, pixel: (g, x, y) => { px(g, x + 36, y + 6, 8, 9, INK); px(g, x + 37, y + 7, 6, 7, '#ffe3b0'); px(g, x + 38, y + 9, 4, 3, '#e0a765'); },
  critic: (g, x, y) => { px(g, x + 4, y + 9, 10, 3, INK); px(g, x + 5, y + 10, 8, 1, '#c94f45'); art.papers(g, x + 35, y + 7); }, stamp: (g, x, y) => { for (const o of [0, 4]) { px(g, x + 33 + o, y + 5 + o, 10, 7, INK); px(g, x + 34 + o, y + 6 + o, 8, 5, '#fbf6e9'); px(g, x + 37 + o, y + 7 + o, 2, 2, '#e2604f'); } },
  director: (g, x, y) => { art.mug(g, x + 38, y + 8, '#e98a5f'); px(g, x + 3, y + 7, 11, 8, INK); px(g, x + 4, y + 10, 9, 4, '#fff'); for (let i = 0; i < 4; i++) px(g, x + 4 + i * 3, y + 8, 2, 2, '#fff'); }, sarge: (g, x, y) => { px(g, x + 36, y + 6, 8, 8, INK); px(g, x + 37, y + 7, 6, 6, '#ffc94a'); px(g, x + 39, y + 8, 1, 3, INK); }, mapper: (g, x, y) => { px(g, x + 3, y + 6, 13, 9, INK); px(g, x + 4, y + 7, 11, 7, '#d9e8c4'); px(g, x + 6, y + 9, 3, 1, '#e2604f'); px(g, x + 9, y + 11, 4, 1, '#4f9dc4'); },
  echo: (g, x, y) => { px(g, x + 34, y + 5, 11, 10, INK); px(g, x + 35, y + 6, 9, 8, '#ffc94a'); px(g, x + 37, y + 8, 5, 4, '#2c2530'); px(g, x + 3, y + 7, 7, 8, INK); px(g, x + 4, y + 8, 5, 6, '#3a3d4a'); px(g, x + 5, y + 10, 3, 3, '#8fd0ec'); },
  flip: (g, x, y) => { for (const o of [0, 4]) { px(g, x + 34 + o, y + 5 + o, 9, 7, INK); px(g, x + 35 + o, y + 6 + o, 7, 5, '#ffc94a'); px(g, x + 37 + o, y + 7 + o, 2, 2, '#fff'); } }, coach: (g, x, y) => { px(g, x + 36, y + 5, 8, 7, INK); px(g, x + 37, y + 6, 6, 4, '#ffc94a'); px(g, x + 39, y + 12, 2, 2, INK); art.papers(g, x + 3, y + 7); },
  pulse: (g, x, y) => { px(g, x + 34, y + 5, 11, 9, INK); px(g, x + 35, y + 6, 9, 7, '#fbf6e9'); [[36, 3], [38, 2], [40, 5], [42, 4]].forEach(([o, h]) => px(g, x + o, y + 12 - h, 1, h, '#e2604f')); art.mug(g, x + 5, y + 8, '#4fb3d4'); },
  hawk: (g, x, y) => { for (const o of [35, 40]) { px(g, x + o, y + 8, 4, 6, INK); px(g, x + o + 1, y + 9, 2, 2, '#8fd0ec'); } }, iris: (g, x, y) => { px(g, x + 35, y + 6, 9, 9, INK); px(g, x + 36, y + 7, 7, 7, '#efe6d2'); px(g, x + 38, y + 8, 3, 5, '#4fb3d4'); px(g, x + 39, y + 10, 1, 1, INK); }, reel: (g, x, y) => { px(g, x + 36, y + 7, 9, 8, INK); px(g, x + 37, y + 8, 7, 6, '#9aa3b5'); px(g, x + 39, y + 10, 3, 2, INK); },
};
const TOP = { director: '#3e4048', sarge: '#3e4048', mapper: '#e6e2f0', hawk: '#e6e2f0', iris: '#e6e2f0', reel: '#e6e2f0', echo: '#e6e2f0', flip: '#e6e2f0', coach: '#e6e2f0', pulse: '#e6e2f0' };
for (const [id, [x, y, f]] of Object.entries(DESK)) {
  const X = x * T, Y = y * T; solid(x, y, 3, 2); solid(x + 1, f === 'up' ? y + 2 : y - 1, 1, 1);
  put(Y + 22, g => { art.desk(g, X, Y, 48, TOP[id] || '#d8d9dc'); items[id](g, X, Y); const on = live.screen[id] || live.visit === id;
    if (f === 'down') { px(g, X + 14, Y + 1, 20, 12, INK); px(g, X + 15, Y + 2, 18, 10, '#4a4d58'); px(g, X + 23, Y + 6, 2, 2, on ? '#fff' : '#6a6e7a'); px(g, X + 21, Y + 13, 6, 2, INK); if (on) px(g, X + 14, Y, 20, 1, '#dff6ff'); }
    else { px(g, X + 12, Y - 7, 25, 16, INK); px(g, X + 13, Y - 6, 23, 13, on ? '#12283a' : '#2b2f38'); px(g, X + 22, Y + 9, 5, 2, INK); if (on) for (let i = 0; i < 5; i++) px(g, X + 15, Y - 4 + i * 2, 4 + Math.floor(flick(i, 420) * 15), 1, ['#fff', '#ffc94a', '#8fd0ec', '#ff8b77', '#74d694'][i]); px(g, X + 16, Y + 11, 15, 3, INK); px(g, X + 17, Y + 12, 13, 1, '#eceef2'); } });
  if (f === 'up') put(Y + 49, g => art.back(g, X + 16, Y + 36, '#2f3139'));
  lamp(X + 24, Y - 2, 50, '#fff1d2', .7, () => live.screen[id] || live.visit === id);
}

// ---------- OddMatter film set ----------
solid(10, 16, 11, 5); put(17 * T + 60, g => {
  const x = 10.4 * T, y = 16.4 * T, w = 10 * T; px(g, x - 3, y - 6, w + 6, 74, INK); px(g, x - 2, y - 5, w + 4, 4, '#8b909c'); for (let i = 0; i < 10; i++) px(g, x + i * 16 + 4, y - 5, 8, 4, '#5f6470');
  const sky = ['#6fc4ee', '#86d0f2', '#a2dcf5', '#c2e9f8']; sky.forEach((c, i) => px(g, x, y + i * 9, w, 9, c)); px(g, x + 14, y + 6, 12, 12, '#ffd34e'); px(g, x + 12, y + 8, 16, 8, '#ffd34e'); for (const [a, b] of [[52, 8], [108, 14]]) { px(g, x + a, y + b, 22, 5, '#fff'); px(g, x + a + 5, y + b - 3, 11, 4, '#fff'); }
  for (let i = 0; i < w; i++) { const h = 13 + Math.round(Math.sin(i / 17) * 5 + Math.sin(i / 7) * 1.5); px(g, x + i, y + 48 - h, 1, h, '#58b368'); px(g, x + i, y + 48 - h, 1, 2, '#8ad67a'); } px(g, x, y + 46, w, 20, '#7ccb6b'); px(g, x, y + 58, w, 8, '#65b659');
  for (const [a, b] of [[36, 30], [128, 27]]) { px(g, x + a, y + b + 10, 4, 12, '#8a5a3b'); px(g, x + a - 6, y + b, 16, 12, '#3f9a58'); px(g, x + a - 3, y + b - 4, 10, 6, '#55b56b'); }
  px(g, x + 73, y + 27, 20, 4, '#3f9a58'); px(g, x + 77, y + 22, 4, 8, '#55b56b'); px(g, x + 85, y + 23, 4, 8, '#55b56b'); px(g, x + 74, y + 31, 18, 12, INK); px(g, x + 75, y + 31, 16, 11, '#ff8f3a'); px(g, x + 77, y + 42, 12, 8, '#ff8f3a'); px(g, x + 80, y + 50, 6, 6, '#ff8f3a'); px(g, x + 79, y + 36, 2, 3, INK); px(g, x + 86, y + 36, 2, 3, INK); px(g, x + 81, y + 41, 5, 1, INK);
  px(g, x, y + 66, w, 5, '#4f9a49');
});
const softbox = (x, y, flip) => { solid(x, y, 1, 1); put(y * T + 15, g => { const X = x * T, Y = y * T - 26; px(g, X + 7, Y + 14, 2, 26, INK); px(g, X + 2, Y + 39, 12, 2, INK); px(g, X - 1, Y - 1, 18, 17, INK); px(g, X, Y, 16, 15, '#2f323b'); px(g, X + (flip ? 0 : 4), Y + 2, 12, 11, live.onair || live.busy.set ? '#fffbe8' : '#d9d4c0'); }); };
softbox(9, 22); softbox(20, 22, true); lamp(15.4 * T, 20 * T, 105, '#fff4da', .8, () => true);
const cam = (x, y) => { solid(x, y, 1, 1); put(y * T + 14, g => { const X = x * T, Y = y * T - 14; for (const d of [-1, 0, 1]) for (let i = 0; i < 14; i++) px(g, X + 7 + Math.round(d * i * .45), Y + 14 + i, 2, 1, INK); px(g, X, Y - 1, 16, 16, INK); px(g, X + 1, Y, 14, 14, '#3b3e48'); px(g, X + 3, Y + 5, 10, 7, '#0f1720'); px(g, X + 4, Y + 6, 8, 2, '#8fd0ec'); px(g, X + 4, Y + 8, 8, 3, '#6cc07a'); px(g, X + 5, Y - 6, 6, 6, INK); px(g, X + 6, Y - 5, 4, 5, '#555a67'); px(g, X + 12, Y + 1, 2, 2, live.busy.set && (calm || Math.floor(now() / 500) % 2) ? RED : '#6a3a3a'); }); };
cam(13, 25); cam(17, 25);
put(23.4 * T, g => { const x = 19 * T; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 14, 24 * T); g.lineTo(x + 14, 21 * T); g.lineTo(x - 14, 20 * T); g.stroke(); px(g, x - 22, 20 * T - 4, 11, 6, INK); px(g, x - 21, 20 * T - 3, 9, 4, '#7b808d'); });
thing(17, 27, 2, 1, 28 * T, g => { const x = 16.7 * T, y = 26.8 * T; px(g, x, y, 13, 3, INK); px(g, x + 1, y + 1, 11, 9, '#b3352d'); px(g, x + 1, y + 6, 11, 5, INK); px(g, x + 3, y + 11, 1, 8, INK); px(g, x + 10, y + 11, 1, 8, INK); });
thing(7, 26, 1, 2, 27.8 * T, g => { const x = 6.6 * T, y = 25.8 * T; box(g, x, y, 18, 20, 9, '#e7e8ea'); px(g, x + 3, y + 3, 12, 8, '#e0231a'); for (let i = 0; i < 4; i++) px(g, x + 7 + i, y + 4 + i, 1, 6 - i * 2 + 1, '#fff'); letters(g, 'Up', x + 4, y + 12, INK); });
thing(17, 3, 3, 1, 4 * T, g => { const x = 17 * T, y = 2.1 * T; for (let i = 0; i < 3; i++) { px(g, x + i * 16, y, 14, 24, INK); px(g, x + i * 16 + 1, y + 1, 12, 22, ['#c98a5a', '#8e97a8', '#d9b14a'][i]); px(g, x + i * 16 + 3, y + 4, 8, 8, '#fff'); for (let k = 0; k < 3; k++) px(g, x + i * 16 + 6 + k, y + 6 + k, 1, 5 - k * 2, INK); px(g, x + i * 16 + 4, y + 16, 6, 1, INK); } });
thing(17, 11, 3, 2, 12.6 * T, g => { box(g, 17 * T, 11 * T, 44, 17, 8, '#3e4048'); for (let i = 0; i < 8; i++) { px(g, 17 * T + 4 + i * 5, 11 * T + 3, 1, 11, '#15171c'); px(g, 17 * T + 3 + i * 5, 11 * T + 4 + Math.round(flick(i, live.busy.pixel ? 500 : 1e9) * 7), 3, 2, i % 3 ? '#fff' : RED); } }); 

// storyboard wall, costume rail, script couch
thing(2, 15, 6, 1, 16 * T, g => { const x = 2 * T, y = 14 * T; px(g, x - 1, y - 1, 90, 27, INK); px(g, x, y, 88, 25, '#f1efe8'); for (let i = 0; i < 10; i++) { const a = x + 4 + (i % 5) * 17, b = y + 3 + (i > 4 ? 11 : 0); px(g, a, b, 13, 8, ['#ffd86b', '#ff9f8c', '#9fd7f0', '#b9e3a8', '#e3bdf0'][(i * 3) % 5]); px(g, a + 2, b + 2, 8 - i % 3, 1, INK); px(g, a + 2, b + 4, 5 + i % 4, 1, INK); if (i % 5 < 4) px(g, a + 13, b + 4, 4, 1, RED); } px(g, x + 6, y + 26, 2, 7, INK); px(g, x + 80, y + 26, 2, 7, INK); });
thing(6, 22, 2, 1, 23 * T, g => { const x = 5.6 * T, y = 20.4 * T; px(g, x, y, 42, 2, INK); px(g, x, y, 2, 40, INK); px(g, x + 40, y, 2, 40, INK); ['#e2604f', '#ffc94a', '#4fae9b', '#e0a765', '#6f86d6'].forEach((c, i) => { px(g, x + 3 + i * 7, y + 3, 8, 24, INK); px(g, x + 4 + i * 7, y + 4, 6, 22, c); px(g, x + 4 + i * 7, y + 4, 2, 22, shade(c, .2)); }); });
thing(9, 26, 1, 2, 27.6 * T, g => { const x = 9 * T, y = 25.8 * T; for (const [a, c] of [[0, '#2f323b'], [12, '#3b3e48']]) { px(g, x - 1, y + a - 1, 24, 14, INK); px(g, x, y + a, 22, 12, c); px(g, x, y + a + 3, 22, 1, '#8b909c'); px(g, x + 9, y + a + 5, 4, 3, '#c9ced9'); } });

// ---------- control room, green room ----------
thing(23, 2, 1, 1, 3.6 * T, g => art.plant(g, 22 * T, 2.4 * T, true)); thing(32, 2, 1, 1, 3.6 * T, g => art.plant(g, 32 * T - 3, 2.4 * T, true));
thing(24, 11, 7, 2, 13 * T, g => art.sofa(g, 23.4 * T, 12.2 * T, 7 * T, 26, '#4d6b8a', 'top')); thing(31, 15, 2, 4, 18.8 * T, g => art.sofa(g, 31 * T - 6, 15 * T, 26, 4 * T, '#4d6b8a', 'right'));
thing(25, 16, 3, 1, 17.4 * T, g => { art.table(g, 25 * T, 16 * T, 48, 22, '#e8e4da'); art.mug(g, 26 * T, 16 * T + 4, '#fbf6e9'); px(g, 27 * T, 16 * T + 4, 12, 8, INK); px(g, 27 * T + 1, 16 * T + 5, 10, 6, '#ffd86b'); });
thing(29, 27, 3, 2, 28.8 * T, g => { art.table(g, 29 * T, 27 * T, 48, 28, '#e8e4da'); art.coffee(g, 29 * T + 4, 27 * T - 3); ['#ff8b77', '#ffc94a', '#8fd0ec'].forEach((c, i) => { px(g, 30 * T + 6 + i * 9, 27 * T + 5, 7, 7, INK); px(g, 30 * T + 7 + i * 9, 27 * T + 6, 5, 5, c); }); });
thing(28, 27, 1, 1, 28.2 * T, g => art.cooler(g, 28 * T, 26.7 * T));
thing(22, 25, 2, 2, 26.8 * T, g => { const x = 22 * T + 2, y = 24 * T; px(g, x - 1, y - 1, 26, 46, INK); px(g, x, y, 24, 6, '#e0231a'); for (let i = 0; i < 4; i++) px(g, x + i * 6 + 3, y, 3, 6, '#fff'); px(g, x, y + 6, 24, 18, '#cfe9f3'); for (let i = 0; i < 26; i++) px(g, x + 2 + (i * 7) % 20, y + 14 + (i * 5) % 9, 3, 2, i % 2 ? '#fff6d6' : '#ffe08a'); px(g, x, y + 24, 24, 20, '#c21f18'); for (let i = 0; i < 4; i++) px(g, x + i * 6 + 3, y + 24, 3, 20, '#e9e4da'); });
lamp(27 * T, 17 * T, 110, '#ffdca8', .62, () => true); lamp(28 * T, 27 * T, 70, '#ffdca8', .5, () => true); lamp(27 * T, 6 * T, 80, '#cfe2ff', .5, () => true);
put(20.6 * T, g => art.bed(g, 29 * T, 19.6 * T)); solid(29, 20, 2, 1);

// ---------- ranking set ----------
thing(41, 13, 4, 2, 14.7 * T, g => { const x = 41 * T + 8, y = 12.4 * T, B = (a, b, w, h, c, n) => { box(g, x + a, y + b, w, 5, h, c, shade(c, -.18)); letters(g, n, x + a + w / 2 - 3, y + b + 8, INK); }; B(0, 12, 16, 18, '#d3d8e2', '2'); B(34, 16, 16, 14, '#d99a62', '3'); B(17, 3, 16, 27, '#ffc94a', '1'); });
for (const [x, y] of [[39, 15], [46, 14]]) { solid(x, y, 1, 1); put(y * T + 15, g => { const X = x * T, Y = y * T - 16; px(g, X + 7, Y + 10, 2, 20, INK); px(g, X + 2, Y + 29, 12, 2, INK); px(g, X, Y - 1, 16, 13, INK); px(g, X + 1, Y, 14, 11, '#3b3e48'); px(g, X + 3, Y + 2, 10, 7, '#efe6ff'); }); }
lamp(43 * T, 13 * T, 92, '#e4d4ff', .85, () => true); lamp(40 * T, 5 * T, 40, '#b48cff', .3, () => true);
for (const [i, x] of [24.2, 26.2].entries()) { solid(Math.floor(x), 27, 2, 2); put(28.7 * T, g => { const X = x * T, Y = 25.9 * T, c = ['#e2564b', '#3f8fd0'][i]; px(g, X - 1, Y - 1, 24, 46, INK); px(g, X, Y, 22, 8, shade(c, .25)); letters(g, ['Go', 'No1'][i], X + (i ? 2 : 5), Y + 1, '#fff'); px(g, X, Y + 8, 22, 36, c); px(g, X + 3, Y + 10, 16, 12, '#10131a'); const t = Math.floor(now() / 300); for (let k = 0; k < 5; k++) px(g, X + 4 + (k * 5 + t * (i + 1)) % 13, Y + 12 + (k * 3) % 8, 2, 2, ['#74d694', '#ffc94a', '#ff8b77'][k % 3]); px(g, X + 1, Y + 24, 20, 5, shade(c, -.35)); px(g, X + 5, Y + 23, 2, 4, INK); px(g, X + 4, Y + 22, 4, 2, '#ffc94a'); px(g, X + 13, Y + 25, 2, 2, '#fff'); px(g, X + 17, Y + 25, 2, 2, '#ffc94a'); px(g, X + 7, Y + 33, 8, 6, shade(c, -.45)); }); }
thing(47, 9, 1, 1, 10 * T, g => art.plant(g, 46.8 * T, 9 * T, true, '#d7a8ff'));

// ---------- machine room ----------
for (const [id, x] of Object.entries(RACK)) { solid(x, 19, 2, 3); put(22 * T, g => rack(g, id, x * T, 18.6 * T)); }
function rack(g, id, x, y) {
  const n = live.nodes[id], s = n?.state || 'unknown'; if (s === 'planned') { g.strokeStyle = '#93a5b3'; g.setLineDash([3, 3]); g.lineWidth = 1; g.strokeRect(x + .5, y + .5, 31, 51); g.setLineDash([]); letters(g, '+', x + 13, y + 22, '#93a5b3'); return; }
  const on = s === 'online', c = on ? '#2c2f38' : '#31343b'; px(g, x - 1, y - 1, 34, 55, INK); px(g, x, y, 32, 5, on ? '#e9ebee' : '#6a6f78'); px(g, x, y + 5, 32, 47, c); px(g, x, y + 48, 32, 4, '#17191e');
  for (let i = 0; i < 6; i++) { const Y = y + 8 + i * 7; px(g, x + 3, Y, 26, 5, '#17191e'); for (let k = 0; k < 5; k++) px(g, x + 5 + k * 3, Y + 2, 1, 1, '#4b505c'); px(g, x + 21, Y + 1, 2, 2, on && (calm || flick(i, 260) > .35) ? '#fff' : '#2a2d35'); px(g, x + 25, Y + 1, 2, 2, on && i < live.cpu / 16.7 ? RED : '#2a2d35'); }
}
lamp(36 * T, 21 * T, 62, '#cfe0ff', .8, () => live.nodes.atlas?.state === 'online'); lamp(39 * T, 21 * T, 62, '#cfe0ff', .8, () => live.nodes.apollo?.state === 'online'); lamp(41 * T, 27 * T, 80, '#cfe0ff', .4, () => true);
thing(38, 27, 5, 1, 28.2 * T, g => { box(g, 38 * T, 26.6 * T, 80, 16, 9, '#8e98a5'); px(g, 39 * T, 26 * T, 20, 13, INK); px(g, 39 * T + 1, 26 * T + 1, 18, 10, '#12283a'); for (let i = 0; i < 4; i++) px(g, 39 * T + 3, 26 * T + 2 + i * 2, 5 + Math.floor(flick(i, 800) * 10), 1, '#4fc3a1'); px(g, 41 * T, 26.8 * T, 14, 7, INK); px(g, 41 * T + 1, 26.8 * T + 1, 12, 5, '#e2604f'); px(g, 42 * T + 4, 26.9 * T, 6, 6, INK); });
thing(45, 27, 2, 1, 28.4 * T, g => { art.boxes(g, 45 * T, 26.6 * T); art.boxes(g, 46 * T, 26.8 * T); });

// ---------- light: the room is dim, lamps open it up ----------
const L = canvas(W * T, H * T), lg = L.getContext('2d');
export function light(g) {
  const day = live.hour >= 7 && live.hour < 18; lg.globalCompositeOperation = 'source-over'; px(lg, 0, 0, W * T, H * T, day ? '#c9c8d2' : '#a9a7b8'); lg.globalCompositeOperation = 'lighter';
  for (const l of lamps) if (l.on()) { const r = lg.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r); r.addColorStop(0, l.c + Math.round(l.a * 200).toString(16).padStart(2, '0')); r.addColorStop(1, l.c + '00'); lg.fillStyle = r; lg.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); }
  g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(L, 0, 0); g.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, c) => { const q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, c); q.addColorStop(1, '#00000000'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  glow(47, 18, 44, '#ffffff30'); glow(578, 18, 44, '#a070ff4a'); if (live.onair) glow(298, 16, 46, '#ff302866'); if (live.nodes.atlas?.state === 'online') glow(576, 330, 40, '#ff302822'); g.restore();
}
