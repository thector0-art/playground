// 화면 그리기 (세로 240점 도트 화면)
(() => {
'use strict';
const E = window.Engine, { T, H, FLOOR } = E, { S, TH, tiles, shade, OUT } = window.Sprites, VH = H * T;
const R = window.Render = {}; let parts = [], pops = [], shake = 0; const bgc = {};
const hash = (x, s = 0) => { let h = (x * 374761393 + s * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, (x, y, a, b, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); }); return c; };

// ---- 배경: 하늘 + 두 겹의 먼 풍경 (가로로 이어 붙임) ----
function bg(th) {
  if (bgc[th]) return bgc[th]; const c = TH[th], W = 512, o = bgc[th] = {};
  o.sky = cv(64, VH, (g, r) => { const n = c.sky.length, band = VH / n; for (let i = 0; i < n; i++) { r(0, i * band, 64, band + 1, c.sky[i]); if (i) for (let y = -8; y < 8; y++) for (let x = 0; x < 64; x++) if (((x * 3 + y * 5 + (x ^ y)) & 7) / 8 < (y < 0 ? (y + 8) / 16 : 0.5 + y / 16) !== (y >= 0) ) { g.fillStyle = y < 0 ? c.sky[i] : c.sky[i - 1]; g.fillRect(x, Math.round(i * band) + y, 1, 1); } } });
  const wave = (x, a, s) => Math.sin(x / W * Math.PI * 2 * a + s);
  const cloud = (r, x, y, k, col, sh) => { r(x + 6 * k, y, 14 * k, 6 * k, col); r(x, y + 5 * k, 30 * k, 7 * k, col); r(x + 18 * k, y + 2 * k, 8 * k, 6 * k, col); r(x + 2 * k, y + 10 * k, 26 * k, 3 * k, sh); };
  o.far = cv(W, VH, (g, r) => {
    if (['spring', 'desert', 'snow', 'sky'].includes(th)) for (let i = 0; i < 6; i++) cloud(r, 20 + i * 84 + hash(i, 3) * 30, 26 + hash(i, 1) * 60, 1 + (i % 2), c.cloud, shade(c.cloud, 0.9));
    if (th === 'night') { for (let i = 0; i < 90; i++) r(hash(i) * W, hash(i, 2) * 130, hash(i, 5) > 0.8 ? 2 : 1, hash(i, 5) > 0.8 ? 2 : 1, i % 3 ? '#fff' : '#ffd9a0'); r(380, 28, 26, 26, '#ffeec0'); r(376, 32, 34, 18, '#ffeec0'); r(384, 24, 18, 34, '#ffeec0'); r(388, 34, 5, 5, '#e8cf94'); r(396, 42, 4, 4, '#e8cf94');
      for (let y = 0; y < 100; y++) { const hw = 16 + y * 0.85; r(170 - hw, 100 + y, hw * 2, 1, y < 8 ? '#ff7a3a' : '#4a2a5e'); if (y > 8) { r(170 - 3 + Math.sin(y / 7) * 5, 100 + y, 4, 1, '#ff7a3a'); } } }
    if (th === 'under' || th === 'icecave') { for (let x = 0; x < W; x += 2) { const h = 26 + Math.abs(wave(x, 9, 0)) * 22 + hash(x >> 4) * 14; r(x, 30, 2, h, c.hill[0]); const h2 = 20 + Math.abs(wave(x, 7, 1)) * 26; r(x, VH - 30 - h2, 2, h2, c.hill[0]); } for (let i = 0; i < 18; i++) { const x = hash(i, 7) * (W - 12), y = 80 + hash(i, 8) * 100, k = th === 'under' ? ['#3aa894', '#a8649a', '#5f7fd0'][i % 3] : '#bff0ff'; r(x, y, 3, 8, k); r(x + 3, y - 4, 3, 12, k); r(x + 6, y + 2, 2, 6, shade(k, 0.7)); r(x + 1, y + 1, 1, 4, shade(k, 1.4)); } }
    if (th === 'castle') for (let i = 0; i < 4; i++) { const x = 40 + i * 128; r(x, 58, 34, 74, '#120e19'); r(x + 4, 52, 26, 8, '#120e19'); r(x + 8, 48, 18, 6, '#120e19'); r(x + 3, 62, 28, 67, '#4b3a78'); r(x + 7, 55, 20, 8, '#4b3a78'); r(x + 16, 52, 2, 78, '#120e19'); r(x + 3, 92, 28, 2, '#120e19'); r(x + 20, 66, 6, 6, '#ffeec0'); }
    if (th === 'castle') for (let y = 40; y < VH; y += 16) for (let x = (y / 16 % 2) * 14; x < W; x += 28) if (hash(x + y * 7) > 0.72) r(x, y, 14, 2, c.hill[0]);
    if (th === 'bonus') for (let i = 0; i < 60; i++) { r(hash(i) * W, hash(i, 2) * 200, 2, 2, ['#ffd23f', '#ff7fb0', '#6fd3ff'][i % 3]); }
  });
  o.near = cv(W, VH, (g, r) => {
    if (['under', 'icecave', 'castle', 'bonus'].includes(th)) { if (th === 'castle') for (let i = 0; i < 4; i++) { r(100 + i * 128, 30, 14, VH, '#2c2338'); r(100 + i * 128, 30, 4, VH, '#3a2f4a'); r(96 + i * 128, 30, 22, 8, '#3a2f4a'); } return; }
    if (th === 'sky') { for (let x = 0; x < W; x += 1) { const y = 196 - Math.abs(wave(x, 5, 0)) * 16 - Math.abs(wave(x, 8, 2)) * 8; r(x, y, 1, 60, '#ffffff'); r(x, y + 14, 1, 60, '#e2f2fc'); } return; }
    for (let x = 0; x < W; x++) { const y = 152 + wave(x, 2, 0) * 16 + wave(x, 5, 1) * 7; r(x, y, 1, VH, c.hill[0]); r(x, y, 1, 2, shade(c.hill[0], 1.12)); }
    for (let x = 0; x < W; x++) { const y = 178 + wave(x, 3, 2) * 10 + wave(x, 7, 0) * 4; r(x, y, 1, VH, c.hill[1]); r(x, y, 1, 2, shade(c.hill[1], 1.12)); }
    if (th === 'spring') { // 농장: 헛간, 풍차, 나무
      r(70, 140, 36, 30, '#d9583f'); for (let i = 0; i < 12; i++) r(66 + i * 1.8, 139 - i, 44 - i * 3.6, 1, '#8a3a34'); r(82, 152, 12, 18, '#fff4e0'); r(84, 154, 8, 16, '#8a3a34'); r(85, 134, 6, 5, '#fff4e0');
      r(290, 118, 12, 48, '#fff4e0'); r(288, 114, 16, 6, '#d9583f'); [[-22, -2, 20, 5], [10, -2, 20, 5], [2, -24, 5, 20], [2, 8, 5, 20]].forEach(([a, b, w, h]) => r(292 + a, 120 + b, w, h, '#e8d9b8'));
      for (let i = 0; i < 12; i++) { const x = 130 + i * 33 % W, y = 166 + hash(i, 4) * 10; r(x + 5, y, 3, 12, '#7a5233'); r(x, y - 10, 13, 12, '#4fae55'); r(x + 2, y - 13, 9, 4, '#4fae55'); r(x + 2, y - 10, 4, 3, '#86d873'); } }
    if (th === 'desert') for (let i = 0; i < 9; i++) { const x = 20 + i * 56, y = 160 + hash(i, 4) * 12; if (i % 3 === 0) { for (let k = 0; k < 30; k++) r(x - 6 - k * 0.7, y - 24 + k, 30 + k * 1.4, 1, k % 9 < 3 ? '#c9743f' : '#d9854a'); } else { r(x, y - 10, 6, 28, '#5f9c5a'); r(x - 6, y - 2, 4, 9, '#5f9c5a'); r(x - 6, y + 4, 8, 4, '#5f9c5a'); r(x + 8, y - 6, 4, 9, '#5f9c5a'); r(x + 4, y, 8, 4, '#5f9c5a'); r(x + 1, y - 9, 1, 24, '#8cc77f'); } }
    if (th === 'snow') for (let i = 0; i < 16; i++) { const x = 8 + i * 32, y = 164 + hash(i, 4) * 14, k = 12 + hash(i, 6) * 8; r(x + k / 2 - 1, y, 3, 10, '#6b5a6b'); for (let j = 0; j < k * 1.4; j++) { const hw = (j % 8) * 0.6 + j * 0.28 + 1; r(x + k / 2 - hw, y - k * 1.4 + j, hw * 2, 1, j % 8 < 2 ? '#fff' : '#4f86a0'); } }
    if (th === 'night') for (let i = 0; i < 12; i++) { const x = 14 + i * 42, y = 168 + hash(i, 4) * 10; r(x + 3, y - 14, 3, 26, '#1c1030'); r(x - 3, y - 10, 8, 2, '#1c1030'); r(x + 5, y - 6, 8, 2, '#1c1030'); r(x + 11, y - 10, 2, 5, '#1c1030'); r(x - 4, y - 15, 2, 6, '#1c1030'); }
  });
  return o;
}
function drawBg(g, th, cam, W, t) {
  const b = bg(th); for (let x = 0; x < W; x += 64) g.drawImage(b.sky, x, 0);
  for (const [im, k, dr] of [[b.far, 0.15, th === 'sky' ? t * 0.06 : 0], [b.near, 0.4, 0]]) { let x = -Math.round((cam * k + dr) % 512); if (x > 0) x -= 512; for (; x < W; x += 512) g.drawImage(im, x, 0); }
  if (th === 'castle') for (let i = 0; i < 8; i++) { const x = Math.round(107 + i * 128 - cam * 0.4 % 128 - 128), f = Math.floor(t / 7 + i) % 3; g.fillStyle = 'rgba(255,170,70,.10)'; g.beginPath(); g.arc(x, 92, 30 + f * 2, 0, 7); g.fill(); g.fillStyle = '#6b4423'; g.fillRect(x - 2, 96, 4, 12); g.fillStyle = '#ff7a2e'; g.fillRect(x - 3, 88 - f, 6, 8 + f); g.fillStyle = '#ffd96b'; g.fillRect(x - 1, 91 - f, 3, 5 + f); }
}

// ---- 땅 위 장식 ----
function decor(g, w, th, cx, sx) {
  if (!['spring', 'desert', 'snow', 'night'].includes(th) && th !== 'under') return; const tl = (x, y) => E.tile(w, x, y);
  if (!E.solid(tl(cx, FLOOR)) || tl(cx, FLOOR - 1) || tl(cx - 1, FLOOR - 1) === E.PIPE || (w.goal && Math.abs(cx - w.goal - 6) < 6)) return; const h = hash(cx, w.world * 10 + w.sub), y = FLOOR * T, r = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(sx + a, y - b, c, d); };
  if (th === 'spring') { if (h < 0.1) { r(2, 6, 1, 6, '#3d9a3a'); r(0, 9, 5, 4, '#ff7fb0'); r(2, 8, 1, 2, '#ffe27a'); r(10, 4, 1, 4, '#3d9a3a'); r(8, 7, 5, 4, '#fff'); r(10, 6, 1, 2, '#ffc02e'); } else if (h < 0.2) { r(0, 9, 16, 2, '#f7ead0'); r(0, 5, 16, 2, '#f7ead0'); r(3, 12, 3, 12, '#fff8ea'); r(11, 12, 3, 12, '#fff8ea'); } else if (h < 0.28) { r(0, 8, 16, 8, '#4fae55'); r(3, 11, 9, 4, '#4fae55'); r(3, 10, 4, 2, '#9ae85f'); r(9, 6, 2, 2, '#ff5d7a'); } }
  else if (th === 'desert') { if (h < 0.1) { r(5, 14, 5, 14, '#5f9c5a'); r(1, 10, 3, 5, '#5f9c5a'); r(1, 6, 5, 2, '#5f9c5a'); r(6, 13, 1, 11, '#8cc77f'); r(6, 16, 3, 2, '#ff7fb0'); } else if (h < 0.18) { r(2, 5, 12, 5, '#c98a55'); r(4, 7, 6, 2, '#e0a570'); } }
  else if (th === 'snow') { if (h < 0.09) { r(2, 8, 12, 8, '#fff'); r(4, 14, 8, 7, '#fff'); r(5, 12, 1, 2, OUT); r(9, 12, 1, 2, OUT); r(7, 10, 4, 1, '#ff8b2e'); r(4, 17, 8, 3, '#e06a86'); } else if (h < 0.2) { r(0, 4, 14, 4, '#fff'); r(3, 7, 8, 3, '#fff'); r(2, 1, 11, 1, '#bcd6ee'); } }
  else if (th === 'night') { if (h < 0.12) { r(6, 9, 2, 9, '#e8d9ff'); r(2, 13, 10, 4, '#ff7fb0'); r(4, 15, 6, 2, '#ff7fb0'); r(4, 13, 2, 2, '#fff'); r(8, 12, 2, 2, '#fff'); } else if (h < 0.18) { r(3, 5, 10, 5, '#3f2b4a'); r(5, 7, 5, 2, '#5a3f63'); } }
  else if (h < 0.1) { r(3, 9, 3, 9, '#4fe0c0'); r(6, 13, 3, 13, '#7ff0d8'); r(9, 7, 3, 7, '#2fa890'); r(7, 11, 1, 6, '#fff'); }
}

function pole(g, w, sx, t) {
  const y0 = (FLOOR - 10) * T, x = sx + 7, r = (a, b, c, d, k) => { g.fillStyle = k; g.fillRect(a, b, c, d); }; r(x - 1, y0, 4, 9 * T, OUT); r(x, y0, 2, 9 * T, '#f4f0ff'); r(x + 1, y0, 1, 9 * T, '#b9b0d0');
  // 바람개비
  const a = t / 10; for (let k = 0; k < 4; k++) { const q = a + k * Math.PI / 2, dx = Math.cos(q), dy = Math.sin(q), c = ['#ff5d7a', '#ffc02e', '#4fc3f7', '#8be36b'][k]; for (let s = 2; s < 11; s++) r(Math.round(x + dx * s - dy * s * 0.35), Math.round(y0 + dy * s + dx * s * 0.35), 3, 3, c); } r(x - 1, y0 - 1, 4, 4, '#fff');
  const fy = Math.round(y0 + 16 + (w.flagY || 0) * 7 * T); for (let i = 0; i < 22; i++) { const o = Math.round(Math.sin(t / 8 + i / 4) * 1.5); r(x - 3 - i, fy + o + i * 0.25, 1, 14 - i * 0.5, i > 18 ? '#c93b56' : '#ff5d7a'); } r(x - 11, fy + 4, 4, 4, '#fff');
}
function barn(g, sx, th) {
  const y = FLOOR * T, r = (a, b, c, d, k) => { g.fillStyle = k; g.fillRect(Math.round(sx + a), y - b, Math.round(c), d); }, dark = th === 'night' || th === 'under';
  r(-1, 57, 66, 57, OUT); r(0, 56, 64, 56, '#cf4d3a'); for (let i = 0; i < 64; i += 8) r(i, 56, 1, 56, '#a83a2e'); for (let i = 0; i < 24; i++) { r(-6 + i * 1.1, 56 + i, 76 - i * 2.2, 1, i % 6 === 5 ? '#5f2a34' : '#7d3a44'); } r(-6, 57, 76, 2, '#fff4e0');
  r(25, 74, 14, 12, '#fff4e0'); r(27, 72, 10, 8, dark ? '#ffd96b' : '#5f2a34'); r(16, 34, 32, 34, '#fff4e0'); r(19, 31, 26, 31, OUT); r(3, 42, 9, 10, '#fff4e0'); r(4, 41, 7, 8, dark ? '#ffd96b' : '#7fc4e8'); r(52, 42, 9, 10, '#fff4e0'); r(53, 41, 7, 8, dark ? '#ffd96b' : '#7fc4e8');
}

// ---- 효과 ----
const FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', '+': '000010111010000' };
function num(g, s, x, y, col) { s = String(s); x = Math.round(x - s.length * 2); y = Math.round(y); for (const pass of [OUT, col]) { [...s].forEach((c, i) => { const f = FONT[c]; if (!f) return; g.fillStyle = pass; for (let k = 0; k < 15; k++) if (f[k] === '1') { const X = x + i * 4 + k % 3, Y = y + (k / 3 | 0); if (pass === OUT) g.fillRect(X - 1, Y - 1, 3, 3); else g.fillRect(X, Y, 1, 1); } }); } }
function burst(x, y, n, cols, sp = 2, g = 0.15, life = 30) { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + Math.random(); parts.push({ x, y, vx: Math.cos(a) * sp * (0.5 + Math.random() * 0.6), vy: Math.sin(a) * sp * (0.5 + Math.random() * 0.6) - sp * 0.4, g, c: cols[i % cols.length], t: life * (0.6 + Math.random() * 0.5), s: 1 + (i % 2) + (sp > 2 ? 1 : 0) }); } }
R.reset = () => { parts = []; pops = []; shake = 0; };
R.event = (w, e) => {
  const c = TH[w.zones[w.zone].theme];
  if (e.s === 'coin') { if (e.d) pops.push({ x: e.x, y: e.y, t: 0, coin: true }); else burst(e.x, e.y, 5, ['#ffd96b', '#fff'], 1.2, 0, 16); }
  else if (e.s === 'pts' || e.s === 'flag') pops.push({ x: e.x, y: e.y, t: 0, n: e.d }); else if (e.s === 'break') { for (const [a, b] of [[-1.4, -4], [1.4, -4], [-1, -2.4], [1, -2.4]]) parts.push({ x: e.x, y: e.y, vx: a, vy: b, g: 0.25, c: c.brick, t: 70, s: 5 }); shake = 3; }
  else if (e.s === 'kick' || e.s === 'poof' || e.s === 'stomp') burst(e.x, e.y + 4, 6, ['#fff', '#ffe27a'], 1.6, 0, 14); else if (e.s === 'power' || e.s === 'star' || e.s === 'life' || e.s === 'check') { burst(e.x, e.y, 16, ['#ffd23f', '#ff7fb0', '#6fd3ff', '#fff'], 2.4, 0.05, 34); if (e.s === 'life') pops.push({ x: e.x, y: e.y, t: 0, heart: true }); }
  else if (e.s === 'land') { parts.push({ x: e.x - 6, y: e.y - 1, vx: -0.5, vy: -0.2, g: 0, c: '#fff', t: 9, s: 2 }, { x: e.x + 6, y: e.y - 1, vx: 0.5, vy: -0.2, g: 0, c: '#fff', t: 9, s: 2 }); } else if (e.s === 'bosshit') { burst(e.x, e.y, 12, ['#fff', '#ffe27a', '#ff5d7a'], 2.6); shake = 7; } else if (e.s === 'bossdie') { burst(e.x, e.y, 30, ['#ff8a2e', '#ffe27a', '#fff', '#ff5d7a'], 3.6, 0.08, 50); shake = 14; }
  else if (e.s === 'crumble') { burst(e.x, e.y, 4, ['#a8693a', '#6b4423'], 1.4); shake = 3; } else if (e.s === 'sizzle') burst(e.x, e.y, 10, ['#ff8a2e', '#ffd96b'], 2); else if (e.s === 'free') burst(e.x, e.y, 40, ['#ffd23f', '#ff7fb0', '#6fd3ff', '#8be36b'], 3.4, 0.06, 70); else if (e.s === 'pop') burst(e.x, e.y, 10, ['#bff0ff', '#fff'], 1.8, 0, 16); else if (e.s === 'boom') burst(e.x, e.y, 6, ['#ddd', '#999'], 1.4, 0, 18);
};
R.tick = () => { for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.t--; } parts = parts.filter(p => p.t > 0); for (const p of pops) p.t++; pops = pops.filter(p => p.t < (p.coin ? 28 : 46)); if (shake) shake--; };

// ---- 한 장면 ----
R.draw = (g, w, kid, o = {}) => {
  const W = w.viewW, t = w.t, th = w.zones[w.zone].theme, ts = tiles(th), p = w.p; const cam = Math.round(w.camX), sy = shake ? Math.round(Math.sin(shake * 2.3) * Math.min(3, shake / 2)) : 0;
  g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); drawBg(g, th, cam, W, t); g.setTransform(1, 0, 0, 1, 0, sy);
  const im = (c, x, y) => g.drawImage(c, Math.round(x) - cam, Math.round(y)); const c0 = Math.floor(cam / T) - 1, c1 = c0 + Math.ceil(W / T) + 2;
  const Z = w.zones[w.zone];
  if (w.goal && w.zone === 0) { barn(g, (w.goal + 5) * T - cam, th); pole(g, w, w.goal * T - cam, t); }
  for (const c of w.checks) if (w.zone === 0) scare(g, c * T - cam, w, c, t);
  // 토관에서 나오는 두더지와 들어가는 주인공은 토관 뒤에
  for (const e of w.ents) if (e.t === 'mole' && e.on && !e.dead) { g.save(); g.beginPath(); g.rect(0, 0, W, e.py + 20); g.clip(); im(S.mole[(e.c >> 3) & 1][p.x < e.x ? 'l' : 'r'], e.x - 3, e.y - 6); g.restore(); }
  for (const e of w.ents) if (e.rise) { const q = e.t === 'star' ? S.star[(t >> 2) & 3] : e.t === 'pepper' ? S.pepper[(t >> 3) & 1] : S[e.t]; im(q, e.x - 2, e.y - 2); }
  const behind = w.state === 'pipein' || w.state === 'pipeout'; if (behind) player(g, w, kid, cam);
  for (let x = c0; x <= c1; x++) {
    if (x < Z.x0 || x >= Z.x1) { if (w.zone) { g.fillStyle = '#150d20'; g.fillRect(x * T - cam, 0, T, VH); } continue; }
    if (!w.zone && th !== 'sky' && !w.map[(H - 1) * w.W + x]) { g.fillStyle = 'rgba(20,12,32,.45)'; g.fillRect(x * T - cam, FLOOR * T + 6, T, 40); g.fillStyle = 'rgba(20,12,32,.35)'; g.fillRect(x * T - cam, FLOOR * T + 16, T, 30); }
    decor(g, w, th, x, x * T - cam);
    for (let y = 0; y < H; y++) {
      const v = w.map[y * w.W + x]; if (!v || v === E.HIDDEN) continue; let X = x * T, Y = y * T; const s = (x * 7 + y * 3) % 3;
      const bp = w.bumps.length && w.bumps.find(b => b.x === x && b.y === y); if (bp) Y -= Math.round(Math.sin(bp.t / 12 * Math.PI) * 7);
      if (v === E.GROUND) im(E.tile(w, x, y - 1) === E.GROUND || y === 0 ? ts.dirt[s] : ts.top[s], X, Y); else if (v === E.BRICK) im(ts.brick, X, Y); else if (v === E.QBLOCK) { const k = (t >> 3) % 8; im(ts.q[k < 3 ? k : k === 3 ? 1 : 0], X, Y); } else if (v === E.USED) im(ts.used, X, Y); else if (v === E.STONE) im(ts.stone, X, Y); else if (v === E.CEIL) im(ts.ceil, X, Y); else if (v === E.BRIDGE) im(ts.bridge, X, Y);
      else if (v === E.SEMI) im(ts.semi[E.tile(w, x - 1, y) !== E.SEMI ? 0 : E.tile(w, x + 1, y) !== E.SEMI ? 2 : 1], X, Y); else if (v === E.COIN) im(S.coin[(t >> 3) & 3], X + 1, Y); else if (v === E.CANNON) im(E.tile(w, x, y - 1) !== E.CANNON ? ts.cannonTop : ts.cannon, X, Y);
      else if (v === E.LAVA) { for (let i = 0; i < 16; i += 2) { const h = Math.round(Math.sin((X + i) / 7 + t / 14) * 1.6); g.fillStyle = '#ff6a1f'; g.fillRect(X + i - cam, Y + h, 2, 16); g.fillStyle = '#ffd96b'; g.fillRect(X + i - cam, Y + h, 2, 2); g.fillStyle = '#e03a1a'; g.fillRect(X + i - cam, Y + 9 + h, 2, 9); } }
    }
  }
  for (const q of w.pipes) if (q.x > c0 - 2 && q.x <= c1) for (let h = 1; h <= q.h; h++) im(h === q.h ? ts.pipeTop : ts.pipe, q.x * T, (FLOOR - h) * T);
  const dq = E.pipeUnder(w); for (const q of w.pipes) if (q.to && q.x > c0 && q.x <= c1) { const y = (FLOOR - q.h) * T - 20 + Math.round(Math.sin(t / 8) * 2) - (dq === q ? 30 : 0), x = q.x * T + 16 - cam; for (const [d, c] of [[1, OUT], [0, '#ffe27a']]) { g.fillStyle = c; g.fillRect(x - 2 - d, y - d, 4 + d * 2, 6 + d); for (let i = 0; i < 6; i++) g.fillRect(x - 6 + i - d, y + 6 + i, (6 - i) * 2 + d * 2, 1 + d); } }
  for (const q of w.plats) if (!q.gone && q.x + q.w > cam - 8 && q.x < cam + W + 8) { const X = Math.round(q.x) - cam, Y = Math.round(q.y) + (q.fall > 0 && q.fall < 28 ? (t & 2) - 1 : 0), col = q.kind === 'fall' ? ['#ff9a6b', '#ffd0b0', '#c9583a'] : q.kind === 'lift' ? ['#5fb4e8', '#c0e8ff', '#3a7fb8'] : ['#ffc94f', '#fff2a8', '#c98a1f']; g.fillStyle = OUT; g.fillRect(X - 1, Y - 1, q.w + 2, 10); g.fillStyle = col[0]; g.fillRect(X, Y, q.w, 8); g.fillStyle = col[1]; g.fillRect(X, Y, q.w, 2); g.fillStyle = col[2]; g.fillRect(X, Y + 6, q.w, 2); for (let i = 6; i < q.w; i += 14) { g.fillStyle = col[2]; g.fillRect(X + i, Y + 3, 2, 2); } }
  // 적과 물건
  for (const e of w.ents) { if (e.rise || (e.t === 'mole' && !e.dead) || e.x > cam + W + 40 || e.x + e.w < cam - 40) continue; ent(g, w, e, im, t, cam); }
  if (!behind && w.state !== 'done') player(g, w, kid, cam);
  for (const q of parts) { g.fillStyle = q.c; g.fillRect(Math.round(q.x) - cam, Math.round(q.y), q.s, q.s); }
  for (const q of pops) { if (q.coin) im(S.coin[(q.t >> 1) & 3], q.x - 7, q.y - 8 - Math.sin(q.t / 28 * Math.PI) * 34); else if (q.heart) im(S.heart, q.x - 9, q.y - 20 - q.t * 0.6); else num(g, q.n, q.x - cam, q.y - 8 - q.t * 0.6, '#fff'); }
  if (th === 'snow') for (let i = 0; i < 46; i++) { const x = ((hash(i) * 600 - cam * (0.5 + hash(i, 2) * 0.5) + Math.sin(t / 40 + i) * 10) % W + W) % W, y = (hash(i, 3) * VH + t * (0.4 + hash(i, 4) * 0.5)) % VH; g.fillStyle = '#fff'; g.fillRect(x | 0, y | 0, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
  if (th === 'spring') for (let i = 0; i < 10; i++) { const x = ((hash(i) * 600 - cam * 0.7 - t * 0.4) % W + W) % W, y = (hash(i, 3) * VH + t * 0.35 + Math.sin(t / 30 + i) * 8) % VH; g.fillStyle = '#ffc4da'; g.fillRect(x | 0, y | 0, 2, 2); }
  if (th === 'night') for (let i = 0; i < 16; i++) { const x = ((hash(i) * 600 - cam * 0.7) % W + W) % W, y = VH - (hash(i, 3) * VH + t * 0.5) % VH; g.fillStyle = i % 2 ? '#ff8a2e' : '#ffd96b'; g.fillRect(x | 0, y | 0, 1, 2); }
  const b = w.ents.find(e => e.boss && e.awake && !e.dead); if (b) { const n = E.BOSS[b.t], X = W / 2 - n * 7; for (let i = 0; i < n; i++) { g.fillStyle = OUT; g.fillRect(X + i * 14, 38, 13, 9); g.fillStyle = i < b.hp ? '#ff4d7a' : '#4a3a55'; g.fillRect(X + i * 14 + 1, 39, 11, 7); if (i < b.hp) { g.fillStyle = '#ffd0dc'; g.fillRect(X + i * 14 + 2, 40, 9, 2); } } }
};
function scare(g, sx, w, c, t) {   // 중간 지점 허수아비
  const on = w.cp >= c, y = FLOOR * T, r = (a, b, q, d, k) => { g.fillStyle = k; g.fillRect(sx + a, y - b, q, d); }; let base = 0; while (base < 12 && !E.solid(E.tile(w, c, FLOOR - 0 - base)) && E.tile(w, c, FLOOR - base) !== E.SEMI) base++; if (base >= 12) base = 0; g.save(); g.translate(0, -base * T);
  r(6, 34, 4, 34, '#7a5233'); r(-3, 25, 22, 3, '#7a5233'); r(1, 27, 14, 13, on ? '#ff5d7a' : '#8f86a5'); r(-3, 27, 5, 6, on ? '#ff5d7a' : '#8f86a5'); r(14, 27, 5, 6, on ? '#ff5d7a' : '#8f86a5'); r(3, 38, 10, 11, '#ffe0a8'); r(5, 35, 2, 2, OUT); r(9, 35, 2, 2, OUT); if (on) r(6, 31, 4, 1, OUT); r(0, 40, 16, 3, '#e0b04a'); r(4, 45, 8, 5, '#e0b04a'); r(4, 41, 8, 1, '#c9583a');
  if (on) { const o = Math.round(Math.sin(t / 8) * 2); r(19, 46 + o, 1, 20, '#fff'); r(20, 46 + o, 10, 7, '#8be36b'); } g.restore();
}
function ent(g, w, e, im, t, cam) {
  const d = e.dir > 0 ? 'r' : 'l', cx = e.x + e.w / 2, f = e.y + e.h; const put = (sp, k = d) => { const c = sp.c ? sp[k] : sp; if (e.dead === 'fly') { g.save(); g.translate(Math.round(cx) - cam, Math.round(e.y + e.h / 2)); g.scale(1, -1); g.drawImage(c, -c.width >> 1, -c.height >> 1); g.restore(); } else im(c, cx - c.width / 2, f - c.height + 1); };
  switch (e.t) {
    case 'potato': if (e.dead === 'flat') im(S.potatoFlat[d], cx - 10, f - 7); else put(S.potato[(e.c >> 3) & 1]); break; case 'frog': if (e.dead === 'flat') { g.save(); g.translate(Math.round(cx) - cam, Math.round(f)); g.scale(1, 0.4); g.drawImage(S.frog[0][d], -10, -19); g.restore(); } else put(S.frog[e.g ? 0 : 1]); break;
    case 'snail': put(S.snail[(e.c >> 4) & 1]); break; case 'shell': { const k = e.moving ? (t >> 2) & 3 : e.c > 380 && (t & 4) ? 1 : 0; put(S.shell[k]); break; } case 'bee': put(S.bee[(t >> 1) & 1]); break; case 'hog': put(S.hog[(e.c >> 3) & 1]); break; case 'mole': put(S.mole[0]); break; case 'rocket': put(S.rocket); if (!e.dead && t % 4 === 0) parts.push({ x: cx - e.dir * 10, y: e.y + 6, vx: -e.dir * 0.4, vy: 0, g: 0, c: '#ddd', t: 14, s: 2 }); break;
    case 'ember': if (e.j) { g.save(); g.translate(Math.round(cx) - cam, Math.round(e.y + 6)); if (e.vy > 0) g.scale(1, -1); g.drawImage(S.ember[(t >> 2) & 1], -8, -9); g.restore(); } break; case 'bar': for (const [x, y] of E.barBalls(e, E.DIFF[w.diff].speed)) im(S.fireball[(t >> 2) & 3], x - 6, y - 6); break; case 'ball': im(S.fireball[(t >> 1) & 3], e.x - 2, e.y - 2); if (t % 2) parts.push({ x: e.x + 4, y: e.y + 4, vx: 0, vy: -0.2, g: 0, c: '#ffb12e', t: 8, s: 2 }); break;
    case 'spring': im(S.spring[e.sq ? 1 : 0], e.x - 1, f - 17); break; case 'carrot': case 'heart': im(S[e.t], e.x - 2, e.y - 2); break; case 'pepper': im(S.pepper[(t >> 3) & 1], e.x - 2, e.y - 2); break; case 'star': im(S.star[(t >> 2) & 3], e.x - 2, e.y - 2); break; case 'rock': im(S.rock, e.x - 2, e.y - 2); break; case 'feather': im(S.feather, e.x - 2, e.y - 2); break; case 'flame': im(S.flame[(t >> 2) & 1][d], e.x - 3, e.y - 3); break;
    case 'bell': { g.fillStyle = OUT; g.fillRect(cx - cam - 2, f - 40, 4, 24); g.fillStyle = '#8d8399'; g.fillRect(cx - cam - 1, f - 40, 2, 24); g.fillStyle = OUT; g.fillRect(cx - cam - 9, f - 42, 18, 4); im(S.bell[e.rung ? (t >> 2) % 3 : 0], cx - 10, f - 38 + 6); break; }
    case 'cage': { const a = S[e.animal][(t >> (e.open ? 3 : 5)) & 1], hop = e.open ? Math.abs(Math.sin(w.st / 9)) * 12 : 0; im(a, cx - a.width / 2, f - a.height + 1 - hop); if (!e.open) { for (let i = 0; i < 6; i++) { g.fillStyle = OUT; g.fillRect(e.x - cam + i * 5.4 | 0, e.y, 3, e.h); g.fillStyle = '#b9b0d0'; g.fillRect((e.x - cam + i * 5.4 | 0) + 1, e.y, 1, e.h); } g.fillStyle = OUT; g.fillRect(Math.round(e.x) - cam - 2, e.y - 3, e.w + 4, 6); g.fillStyle = '#ffc02e'; g.fillRect(Math.round(e.x) - cam - 1, e.y - 2, e.w + 2, 3); g.fillStyle = OUT; g.fillRect(Math.round(e.x) - cam - 2, f - 3, e.w + 4, 3); } break; }
    default: if (e.boss) { const k = b2(e, t), sp = S[e.t][k], c = e.inv && (t & 4) ? sp[(e.face || -1) > 0 ? 'w' : 'l'] : sp[(e.face || -1) > 0 ? 'r' : 'l']; if (e.dead) { g.save(); g.translate(Math.round(cx) - cam, Math.round(e.y + 15)); g.scale(1, -1); g.drawImage(c, -23, -21); g.restore(); } else if (!(e.inv && (t & 4))) im(c, cx - 23, f - 41); else { g.globalAlpha = 0.6; im(sp.w, cx - 23, f - 41); g.globalAlpha = 1; } }
  }
}
const b2 = (e, t) => e.t === 'bosscrow' ? (e.y < FLOOR * T - e.h - 6 ? (t >> 3) & 1 : 0) : (t >> 4) & 1;
function pose(w) { const p = w.p; if (w.state === 'die' || w.state === 'bubble') return 'ouch'; if (w.state === 'flag' && w.st < 70) return 'slide'; if (w.state === 'rescue' && !p.vx) return 'cheer'; if (p.fire > 4) return 'throw'; if (!p.ground && w.state === 'play') return 'jump'; if (p.skid) return 'skid'; if (Math.abs(p.vx) > 0.12) return ['w1', 'w2', 'w3', 'w2'][Math.floor(p.walk / 7) % 4]; return 'stand'; }
function player(g, w, kid, cam) {
  const p = w.p, t = w.t; if (p.inv && w.state === 'play' && (t & 4)) return; const sp = S.kids[kid][p.power][pose(w)], c = sp[p.dir > 0 ? 'r' : 'l'], x = Math.round(p.x + p.w / 2) - cam - 12, y = Math.round(p.y + p.h) - 32 + 1;
  if (p.star && w.state === 'play') { const q = starC; const h = ['#ffd23f', '#ff7fb0', '#6fd3ff', '#8be36b'][(t >> 2) & 3]; const s = q.getContext('2d'); s.clearRect(0, 0, 24, 32); s.globalCompositeOperation = 'source-over'; s.drawImage(c, 0, 0); s.globalCompositeOperation = 'source-atop'; s.globalAlpha = p.star < 120 && (t & 8) ? 0 : 0.5; s.fillStyle = h; s.fillRect(0, 0, 24, 32); s.globalAlpha = 1; g.drawImage(q, x, y); if (t % 3 === 0) parts.push({ x: p.x + Math.random() * 12, y: p.y + Math.random() * p.h, vx: 0, vy: -0.4, g: 0, c: h, t: 16, s: 2 }); }
  else g.drawImage(c, x, y);
  if (w.state === 'bubble') { const X = Math.round(p.x + p.w / 2) - cam, Y = Math.round(p.y + p.h / 2); g.strokeStyle = '#bff0ff'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, p.power ? 21 : 16, 0, 7); g.stroke(); g.fillStyle = 'rgba(190,240,255,.25)'; g.fill(); g.fillStyle = '#fff'; g.fillRect(X - 9, Y - 10, 4, 4); }
}
const starC = document.createElement('canvas'); starC.width = 24; starC.height = 32;
R.bg = drawBg;
})();
