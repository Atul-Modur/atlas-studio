// Original pixel art, all drawn in code. 1 unit = 1 art pixel; a tile is 16.
export const T = 16;
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const shade = (c, k) => '#' + hex(c).map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, '0')).join('');
export const INK = '#2a2233';

// dark line around whatever is drawn
export function outline(c, ink = INK) {
  const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data, w = c.width, h = c.height, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0, add = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) add.push([x, y]);
  g.fillStyle = ink; for (const [x, y] of add) g.fillRect(x, y, 1, 1); return c;
}

// ---------- people: 20 x 28, feet at y 26 ----------
export function person(o) {
  const F = {}; for (const dir of ['down', 'up', 'side']) F[dir] = [0, 1, 2, 3].map(n => frame(o, dir, n)); F.type = [0, 1].map(n => frame(o, 'down', n, true)); F.typeUp = [0, 1].map(n => frame(o, 'up', n, true)); return F;
}
function frame(o, dir, n, sit) {
  const c = canvas(20, 28), g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const sk = o.skin, sd = shade(sk, -.16), hr = o.hair, hl = shade(hr, .22), hd = shade(hr, -.25), sh = o.shirt, ss = shade(sh, -.2), sl = shade(sh, .2), pt = o.pants || '#3d4a66', step = sit ? 0 : [0, 1, 0, -1][n], bob = !sit && n % 2 ? 1 : 0, y = bob;
  // legs
  if (!sit) {
    if (dir === 'side') { R(8 + step * 2, 21, 3, 4, shade(pt, -.2)); R(8 + step * 2, 24, 4, 2, '#3a2f3f'); R(8 - step * 2, 21, 3, 4, pt); R(8 - step * 2, 24, 4, 2, '#51424f'); }
    else { const l = step > 0 ? -1 : 0, r = step < 0 ? -1 : 0; R(6, 21, 3, 4 + l, pt); R(11, 21, 3, 4 + r, pt); R(6, 24 + l, 3, 2, '#51424f'); R(11, 24 + r, 3, 2, '#51424f'); }
  }
  // body
  if (dir === 'side') { R(6, 14 + y, 8, 8 - y, sh); R(6, 14 + y, 2, 8 - y, ss); R(8 + step, 16 + y, 3, 4, sl); R(8 + step * 2, 19 + y, 3, 2, sk); }
  else {
    R(5, 14 + y, 10, 8 - y, sh); R(5, 20, 10, 2, ss); R(6, 14 + y, 8, 1, sl); const a = step, t = sit ? n : 0;
    if (sit) { R(3, 15, 2, 4, sh); R(15, 15, 2, 4, sh); R(4, 18 + t, 3, 2, dir === 'down' ? sk : ss); R(13, 19 - t, 3, 2, dir === 'down' ? sk : ss); }
    else { R(3, 15 + y, 2, 4 + a, sh); R(15, 15 + y, 2, 4 - a, sh); R(3, 19 + y + a, 2, 2, sk); R(15, 19 + y - a, 2, 2, sk); }
    if (dir === 'down' && o.tie) { R(9, 15 + y, 2, 5, o.tie); }
    if (dir === 'down' && o.apron) { R(7, 16 + y, 6, 6 - y, o.apron); }
  }
  // head
  R(5, 3 + y, 10, 11, sk); R(4, 5 + y, 12, 7, sk); R(5, 13 + y, 10, 1, sd);
  const eye = o.glasses ? '#1d2530' : '#2a2233';
  if (dir === 'down') { R(7, 8 + y, 1, 3, eye); R(12, 8 + y, 1, 3, eye); R(5, 11 + y, 2, 1, '#f0907c'); R(13, 11 + y, 2, 1, '#f0907c'); R(9, 12 + y, 2, 1, sd); if (o.glasses) { for (const x of [5, 11]) { R(x, 7 + y, 4, 1, eye); R(x, 11 + y, 4, 1, eye); R(x, 7 + y, 1, 4, eye); R(x + 3, 7 + y, 1, 4, eye); } R(9, 8 + y, 2, 1, eye); } if (o.beard) { R(4, 11 + y, 12, 2, hr); R(5, 13 + y, 10, 1, hd); R(8, 12 + y, 4, 1, sd); } }
  if (dir === 'side') { R(13, 8 + y, 1, 3, eye); R(12, 11 + y, 2, 1, '#f0907c'); if (o.beard) { R(9, 11 + y, 7, 2, hr); R(9, 13 + y, 6, 1, hd); } if (o.glasses) { R(11, 7 + y, 5, 1, eye); R(11, 11 + y, 5, 1, eye); R(11, 7 + y, 1, 4, eye); } }
  hairdo(R, o.style, dir, y, hr, hl, hd, o.hat);
  return outline(c);
}
function hairdo(R, s, d, y, h, l, k, hat) {
  const cap = (top = 1) => { R(5, top + y, 10, 3, h); R(4, top + 2 + y, 12, 3, h); R(6, top + y, 5, 1, l); };
  if (d === 'up') { cap(); R(4, 4 + y, 12, 7, h); R(5, 11 + y, 10, 1, k); R(6, 3 + y, 4, 1, l); }
  else if (d === 'down') { cap(); R(4, 5 + y, 2, 3, h); R(14, 5 + y, 2, 3, h); R(6, 6 + y, 3, 1, h); }
  else { cap(); R(4, 4 + y, 5, 7, h); R(4, 11 + y, 4, 1, k); R(12, 5 + y, 3, 1, h); }
  if (s === 'long') { if (d === 'down') { R(3, 6 + y, 2, 10, h); R(15, 6 + y, 2, 10, h); } else if (d === 'up') { R(4, 8 + y, 12, 9, h); R(5, 17 + y, 10, 1, k); R(6, 9 + y, 1, 6, l); } else { R(3, 5 + y, 5, 11, h); R(3, 16 + y, 4, 1, k); } }
  if (s === 'curly') { for (const [x, q] of [[3, 3], [6, 0], [10, 0], [14, 3], [3, 7], [14, 7]]) if (d !== 'side' || x < 12) R(x, q + y, 4, 4, h); R(7, 1 + y, 2, 1, l); R(11, 1 + y, 2, 1, l); if (d === 'up') R(3, 8 + y, 14, 5, h); }
  if (s === 'bun') { R(8, -1 + y + 0, 4, 3, h); R(9, 0 + y, 1, 1, l); }
  if (s === 'pony') { if (d === 'side') { R(1, 5 + y, 3, 8, h); R(1, 13 + y, 2, 2, k); } else if (d === 'up') { R(8, 6 + y, 4, 11, k); R(9, 6 + y, 1, 9, l); } else R(15, 6 + y, 3, 7, h); }
  if (s === 'spike') for (const x of [5, 8, 11]) { R(x, 0 + y, 2, 2, h); }
  if (s === 'cap') { R(4, 1 + y, 12, 5, hat); R(5, 0 + y, 10, 1, shade(hat, .2)); if (d === 'down') R(4, 6 + y, 12, 1, shade(hat, -.3)); if (d === 'side') R(12, 5 + y, 6, 2, shade(hat, -.3)); }
  if (s === 'beanie') { R(4, 1 + y, 12, 4, hat); R(6, 0 + y, 8, 1, hat); R(4, 5 + y, 12, 2, shade(hat, -.22)); R(9, -1 + y, 2, 1, shade(hat, .4)); }
}

// ---------- animals ----------
export function dog() {           // Rivet: tan, one brown ear, red collar
  const f = (n, lie) => { const c = canvas(22, 18), g = c.getContext('2d'), R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, b = '#e0a765', d = '#b97b3f', w = '#fff3df', y = lie ? 4 : 0;
    if (!lie) { const s = [0, 1, 0, -1][n]; R(5 + s, 12, 2, 4, d); R(12 - s, 12, 2, 4, d); R(7 - s, 12, 2, 4, b); R(14 + s, 12, 2, 4, b); }
    R(4, 7 + y, 12, 6, b); R(5, 11 + y, 10, 2, w); R(lie ? 1 : 2, (lie ? 11 : 4 + n % 2) + (lie ? 2 : 0), lie ? 4 : 2, lie ? 2 : 4, d);
    R(12, 2 + y, 7, 7, b); R(17, 5 + y, 4, 4, w); R(20, 5 + y, 1, 2, INK); R(11, 1 + y, 3, 6, '#8a5630'); R(16, 4 + y, 1, lie ? 1 : 2, INK); R(12, 9 + y, 5, 1, '#e2483d'); return outline(c); };
  return { walk: [0, 1, 2, 3].map(n => f(n)), lie: f(0, true) };
}
export function cat() {
  const c = canvas(18, 14), g = c.getContext('2d'), R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, b = '#4a4458', l = '#6c647e';
  R(3, 6, 11, 6, b); R(2, 8, 13, 4, b); R(10, 3, 6, 6, b); R(10, 1, 2, 3, b); R(14, 1, 2, 3, b); R(5, 6, 5, 1, l); R(11, 6, 2, 1, '#ffd45e'); R(14, 6, 2, 1, '#ffd45e'); R(1, 11, 9, 2, l); return outline(c);
}

// ---------- furniture. every painter takes (g, x, y) in art pixels ----------
const box = (g, x, y, w, h, top, col, front) => { x = Math.round(x); y = Math.round(y); g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, h + top + 2); g.fillStyle = col; g.fillRect(x, y, w, h); g.fillStyle = shade(col, .22); g.fillRect(x, y, w, 1); g.fillStyle = front || shade(col, -.3); g.fillRect(x, y + h, w, top); g.fillStyle = shade(front || col, -.42); g.fillRect(x, y + h + top - 1, w, 1); };
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
export const art = {
  desk(g, x, y, w, col) { box(g, x + 1, y + 2, w - 2, 15, 9, col); R(g, x + 4, y + 20, 10, 4, shade(col, -.45)); R(g, x + 8, y + 21, 2, 1, shade(col, .1)); },
  table(g, x, y, w, h, col) { box(g, x + 1, y + 1, w - 2, h - 7, 5, col); },
  chair(g, x, y, col) { box(g, x + 3, y + 2, 10, 6, 5, col); R(g, x + 7, y + 13, 2, 2, INK); },
  back(g, x, y, col) { box(g, x + 2, y, 12, 9, 2, col); R(g, x + 4, y + 2, 8, 5, shade(col, -.15)); },
  sofa(g, x, y, w, h, col, side) { box(g, x, y, w, h, 4, col); const k = shade(col, .12), d = shade(col, -.18); if (side === 'top') { R(g, x, y, w, 7, d); for (let i = 0; i < w; i += 16) { R(g, x + i + 1, y + 8, 14, h - 9, k); } } else if (side === 'bottom') { for (let i = 0; i < w; i += 16) R(g, x + i + 1, y + 1, 14, h - 9, k); R(g, x, y + h - 7, w, 7, d); } else { R(g, side === 'left' ? x : x + w - 7, y, 7, h, d); for (let i = 0; i < h; i += 16) R(g, side === 'left' ? x + 8 : x + 1, y + i + 1, w - 9, 14, k); } },
  plant(g, x, y, big, flower) { const p = '#c4693f'; box(g, x + 4, y + 10, 8, 3, 3, p); const L = big ? [[2, 2], [7, -4], [11, 1], [4, -2], [9, 5], [1, 6], [12, 6]] : [[3, 4], [7, 1], [10, 4], [6, 6]]; for (const [a, b] of L) { R(g, x + a - 1, y + b - 1, 6, 6, INK); } for (const [a, b] of L) { R(g, x + a, y + b, 4, 4, '#3f8f5a'); R(g, x + a, y + b, 2, 2, '#6cc07a'); } if (flower) for (const [a, b] of L.slice(0, 3)) R(g, x + a + 1, y + b + 1, 2, 2, flower); },
  monitorBack(g, x, y) { box(g, x, y, 13, 8, 1, '#4c5468'); R(g, x + 5, y + 3, 3, 3, '#7e8aa3'); R(g, x + 5, y + 10, 3, 2, INK); },
  shelf(g, x, y, w) { box(g, x, y, w, 26, 3, '#8a5a3b'); const C = ['#e2604f', '#f0b84a', '#4f9dc4', '#6cb07a', '#c07ab8', '#efe6d2']; for (let r = 0; r < 3; r++) { R(g, x + 1, y + 2 + r * 8, w - 2, 7, '#4a2f25'); for (let i = 0, k = r * 2; i < w - 5; k++) { const b = 2 + (k * 7 + r) % 2, h = 5 + (k * 5 + r) % 2; R(g, x + 2 + i, y + 9 + r * 8 - h, b, h, C[(k * 3 + r) % 6]); i += b + ((k * 3) % 5 ? 0 : 2); } } },
  cooler(g, x, y) { box(g, x + 3, y + 8, 9, 12, 2, '#e4ecee'); box(g, x + 4, y, 7, 7, 0, '#8fd0ec'); R(g, x + 5, y + 1, 2, 4, '#d3f1fb'); R(g, x + 5, y + 12, 2, 2, '#3f8fd0'); R(g, x + 8, y + 12, 2, 2, '#e2604f'); },
  coffee(g, x, y) { box(g, x + 2, y, 12, 9, 3, '#5b6275'); R(g, x + 5, y + 4, 6, 5, '#232733'); R(g, x + 7, y + 6, 3, 3, '#f3ead8'); R(g, x + 11, y + 2, 2, 1, '#ff7d66'); },
  mug(g, x, y, c) { R(g, x, y, 5, 5, INK); R(g, x + 1, y + 1, 3, 3, c); R(g, x + 1, y + 1, 3, 1, '#5b3a29'); },
  papers(g, x, y) { R(g, x, y, 8, 7, INK); R(g, x + 1, y + 1, 6, 5, '#fbf6e9'); R(g, x + 2, y + 2, 4, 1, '#9aa3b5'); R(g, x + 2, y + 4, 3, 1, '#9aa3b5'); },
  podium(g, x, y) { box(g, x, y + 8, 12, 4, 10, '#c9ced9'); box(g, x + 26, y + 11, 12, 4, 7, '#d59a62'); box(g, x + 13, y + 1, 12, 4, 17, '#ffc94a'); const N = (a, b, p) => p.forEach((r, j) => [...r].forEach((c, i) => c === '#' && R(g, a + i, b + j, 1, 1, INK))); N(x + 18, y + 9, ['##', '.#', '.#', '.#', '.#']); N(x + 4, y + 14, ['###', '..#', '###', '#..', '###']); N(x + 30, y + 16, ['###', '..#', '.##', '..#', '###']); },
  camera(g, x, y) { for (const d of [-1, 0, 1]) for (let i = 0; i < 11; i++) R(g, x + 7 + Math.round(d * i * .5), y + 11 + i, 1, 1, INK); box(g, x + 1, y + 3, 11, 7, 0, '#3e465a'); box(g, x + 13, y + 4, 4, 5, 0, '#7e8aa3'); R(g, x + 3, y + 5, 2, 2, '#ff5b4d'); },
  light(g, x, y) { R(g, x + 7, y + 10, 2, 17, INK); R(g, x + 3, y + 26, 10, 2, INK); box(g, x + 1, y, 14, 10, 0, '#3e465a'); R(g, x + 3, y + 2, 10, 6, '#ffeeb0'); },
  boxes(g, x, y) { box(g, x + 1, y + 8, 14, 5, 6, '#c89058'); R(g, x + 6, y + 8, 4, 5, '#efd9a6'); box(g, x + 4, y - 1, 10, 3, 5, '#d8a469'); },
  bed(g, x, y) { box(g, x, y + 4, 24, 11, 3, '#c25a56'); R(g, x + 3, y + 6, 18, 8, '#f2dcc0'); },
  gong(g, x, y) { box(g, x + 1, y + 2, 14, 11, 8, '#c94f45'); R(g, x + 3, y + 4, 10, 2, INK); R(g, x + 4, y + 7, 8, 6, '#fbf6e9'); R(g, x + 4, y + 7, 8, 1, '#c5ccd8'); },
};
