// 과학 실험섬: 그리기. 알갱이는 점으로, 꽃과 친구들은 부드러운 그림으로 그려요.
(() => {
'use strict';
const { T, GAS } = Sim;
// 알갱이 색 [빨, 초, 파, 얼룩 정도]
const C = []; const col = (k, r, g, b, j) => C[T[k]] = [r, g, b, j];
col('E', 0, 0, 0, 0); col('SAND', 238, 200, 120, 34); col('WATER', 62, 158, 224, 10); col('FIRE', 255, 150, 30, 0); col('ICE', 196, 236, 250, 22); col('SEED', 120, 74, 40, 30); col('STONE', 138, 140, 148, 34); col('WOOD', 156, 104, 62, 30); col('SOIL', 134, 88, 56, 26); col('STEAM', 255, 255, 255, 0); col('SMOKE', 90, 90, 96, 0); col('SALT', 252, 250, 250, 26); col('SALTW', 46, 132, 200, 10); col('OIL', 226, 178, 40, 12); col('OILF', 240, 130, 20, 40); col('LAVA', 240, 84, 22, 40); col('VINE', 74, 168, 74, 40); col('GLASS', 176, 226, 214, 30); col('SNOW', 250, 253, 255, 12); col('BURN', 190, 70, 26, 60); col('ROCK', 112, 92, 84, 22); col('WALL', 150, 196, 212, 0); col('FILTER', 246, 242, 230, 20); col('IRON', 62, 66, 78, 30); col('ALU', 196, 202, 212, 40); col('ALUM', 250, 246, 255, 34); col('SUGAR', 255, 250, 240, 26);
const PETAL = ['', '#ef4444', '#ffc928', '#4b7bf0', '#ff7fb5', '#ffffff', '#a36be8'];

class View {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.bits = []; this.scene = 'island'; this.over = null; this.under = null; this.time = 0; }
  use(world, scene) { this.w = world; this.scene = scene; this.cell = document.createElement('canvas'); this.cell.width = world.W; this.cell.height = world.H; this.cg = this.cell.getContext('2d'); this.img = this.cg.createImageData(world.W, world.H); this.soft = document.createElement('canvas'); this.soft.width = world.W >> 1; this.soft.height = world.H >> 1; this.sg = this.soft.getContext('2d'); this.simg = this.sg.createImageData(this.soft.width, this.soft.height); this.bits = []; this.over = this.under = null; this.size(); }
  size() { const r = this.cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); this.cv.width = Math.max(2, r.width * d); this.cv.height = Math.max(2, r.height * d); this.k = this.w ? this.cv.width / this.w.W : 1; this.bg = null; }
  at(e) { const r = this.cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * this.w.W, (e.clientY - r.top) / r.height * this.w.H]; }
  back() {
    const b = this.bg = document.createElement('canvas'); b.width = this.cv.width; b.height = this.cv.height; const g = b.getContext('2d'), { W, H } = this.w; g.scale(this.k, this.k); this.bgFor = this.w.weather; const theme = this.w.weather === 'sun' && !this.sky ? this.theme : '';
    const grad = (y0, y1, ...c) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
    if (this.scene === 'lab') {
      g.fillStyle = '#f4dfb6'; g.fillRect(0, 0, W, H); g.fillStyle = '#ecd3a2'; for (let x = 0; x < W; x += 16) g.fillRect(x, 0, .5, H);
      g.fillStyle = '#b98551'; g.fillRect(0, H - 12, W, 12); g.fillStyle = '#cf9a62'; g.fillRect(0, H - 12, W, 2); return;
    }
    const sky = { sun: ['#58b7ea', '#a6def2', '#fdf0cf'], rain: ['#6f8ba3', '#9fb6c6', '#d3dee2'], cold: ['#8fb8dc', '#cbe2f2', '#f4f8fb'], hot: ['#f2913f', '#fbc46c', '#fdeab5'], sunset: ['#6a4a9c', '#e8688a', '#ffc27a'], night: ['#101a3d', '#23386e', '#4a6a9c'], volcano: ['#3a2a55', '#a5476a', '#f5a35c'] }[this.sky || theme || this.w.weather] || ['#58b7ea', '#a6def2', '#fdf0cf'];
    g.fillStyle = grad(0, H * .72, ...sky); g.fillRect(0, 0, W, H);
    if (this.w.weather !== 'rain') { const s = this.w.weather === 'hot' ? 11 : 7; for (let i = 3; i > 0; i--) { g.fillStyle = `rgba(255,246,200,${.16})`; g.beginPath(); g.arc(W * .84, H * .17, s + i * 4, 0, 7); g.fill(); } g.fillStyle = '#fffbe2'; g.beginPath(); g.arc(W * .84, H * .17, s, 0, 7); g.fill(); }
    if (theme === 'night') { for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,248,214,${.4 + i % 5 * .14})`; g.beginPath(); g.arc((i * 61.7) % W, (i * 23.3) % (H * .56), .25 + i % 3 * .16, 0, 7); g.fill(); } for (const [y, c] of [[22, 'rgba(88,224,168,.26)'], [29, 'rgba(120,150,255,.22)']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 8) g.lineTo(x, y + Math.sin(x * .045) * 7); for (let x = W; x >= 0; x -= 8) g.lineTo(x, y + 13 + Math.sin(x * .045 + .5) * 7); g.fill(); } }
    const cloud = (x, y, s, o) => { g.fillStyle = `rgba(255,255,255,${o})`; for (const [dx, dy, r] of [[0, 0, 5], [6, -2.5, 6.5], [13, -.5, 5], [18, 1, 3.5], [-5, 1.2, 3.4]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); } }; const dim = theme === 'night' ? .2 : 1; cloud(W * .1, H * .15, 1, .75 * dim); cloud(W * .55, H * .1, .7, .6 * dim); cloud(W * .36, H * .3, .5, .45 * dim);
    const sea = H * .62; g.fillStyle = grad(sea, H, ...(theme === 'night' ? ['#2b5480', '#173a60'] : theme === 'sunset' ? ['#c98aa0', '#4a6f9c'] : ['#6fc6d8', '#2f93b8'])); g.fillRect(0, sea, W, H); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 26; i++) g.fillRect((i * 47) % W, sea + 2 + (i * 7.3) % 20, 5 + i % 5, .35);
    g.fillStyle = 'rgba(64,128,120,.5)'; for (const [x, w, h] of [[.16, 15, 9], [.24, 11, 5], [.7, 20, 7]]) { g.beginPath(); g.moveTo(W * x - w, sea + .3); g.quadraticCurveTo(W * x, sea - h * 2, W * x + w, sea + .3); g.fill(); }
  }
  draw() {
    const w = this.w, g = this.g; if (!w) return; this.time++; if (!this.bg || this.bgFor !== w.weather) this.back();
    const { W, H, t, a, s } = w, d = this.img.data, e = this.simg.data, SW = this.soft.width, f = this.time; e.fill(0);
    for (let i = 0, o = 0; i < t.length; i++, o += 4) {
      const k = t[i]; if (!k) { d[o + 3] = 0; continue; } const c = C[k]; let j = (s[i] / 255 - .5) * c[3], r = c[0], G = c[1], b = c[2], al = 255; const y = i / W | 0, up = y ? t[i - W] : 1, x = i % W, q = ((y >> 1) * SW + Math.min(SW - 1, x >> 1)) * 4;
      if (k === T.STEAM || k === T.SMOKE) { d[o + 3] = 0; const v = k === T.STEAM ? 255 : 84; if (!e[q + 3] || v > 200) e[q] = e[q + 1] = e[q + 2] = v; e[q + 3] = Math.min(225, e[q + 3] + (k === T.STEAM ? 105 : Math.min(60, a[i] * 2))); continue; }
      if (k === T.WATER || k === T.SALTW) { al = 218; if (!up || GAS[up]) { r += 120; G += 70; b += 25; } else { const v = Math.sin(x * .35 + y * .6 + f * .07) * 7; r += v; G += v; b += v; } if (this.tint) [r, G, b, al] = this.tint(i, x, y, k, r, G, b, al); }
      else if (k === T.FIRE) { const h = Math.min(1, a[i] / 34), z = Math.random() * 40; r = 255; G = 90 + h * 150 + z; b = 20 + h * 90; al = 235; }
      else if (k === T.LAVA) { j += Math.sin(x * .25 + y * .5 + f * .04) * 34; G += Math.max(0, j); if (GAS[up]) { G += 70; b += 30; } }
      else if (k === T.BURN || k === T.OILF) { const z = Math.random() * 110; G += z; r += z / 2; }
      else if (k === T.SOIL) { if (a[i] > 60) { r -= 40; G -= 28; b -= 18; } if (GAS[up] && y && s[i] > 20) { r = 112; G = a[i] > 60 ? 176 : 160; b = 66; j *= 1.4; } }
      else if (k === T.WOOD && a[i]) { r = 74; G = 58; b = 52; }
      else if (k === T.WOOD) { if (y % 4 === 0) j -= 26; }
      else if (k === T.ICE) { al = 232; if ((x + y) % 9 === 0) j += 24; if (GAS[up]) { r = G = b = 255; } }
      else if (k === T.STONE || k === T.GLASS) { if (a[i] > 50) { r += a[i] * .5; G += a[i] * .05; } if (k === T.GLASS) { al = 190; if ((x * 2 + y) % 11 === 0) j += 50; } }
      else if (k === T.ROCK && GAS[up] && y) { r += 34; G += 28; b += 22; }
      else if (k === T.OIL) { al = 225; if (GAS[up]) { r += 20; G += 40; b += 60; } }
      else if (k === T.VINE) { if ((x + (y >> 1)) % 5 === 0) { r += 40; G += 40; } }
      else if (k === T.WALL) al = 190;
      d[o] = r + j; d[o + 1] = G + j; d[o + 2] = b + j; d[o + 3] = al;
      if (k === T.FIRE || k === T.LAVA || k === T.BURN || k === T.OILF) this.hot = true;
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.bg, 0, 0); this.cg.putImageData(this.img, 0, 0); this.sg.putImageData(this.simg, 0, 0);
    g.setTransform(this.k, 0, 0, this.k, 0, 0); if (this.under) this.under(g, f); g.imageSmoothingEnabled = false; g.drawImage(this.cell, 0, 0, W, H);
    for (const p of w.plants) this.plant(g, p, f);
    if (this.hot) { if (!View.glow) { const c = View.glow = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), z = q.createRadialGradient(32, 32, 0, 32, 32, 32); z.addColorStop(0, 'rgba(255,140,40,.2)'); z.addColorStop(1, 'rgba(255,120,20,0)'); q.fillStyle = z; q.fillRect(0, 0, 64, 64); } g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; for (let i = 0, n = 0; i < t.length && n < 160; i += 11) { const k = t[i]; if (k === T.FIRE || k === T.LAVA || k === T.BURN || k === T.OILF) { n++; g.drawImage(View.glow, i % W - 9, (i / W | 0) - 9, 18, 18); } } g.restore(); this.hot = false; }
    g.imageSmoothingEnabled = true; g.drawImage(this.soft, 0, 0, W, H);
    if (w.weather === 'rain') { g.strokeStyle = 'rgba(230,244,255,.35)'; g.lineWidth = .3; g.beginPath(); for (let i = 0; i < 46; i++) { const x = (i * 53 + f * .4) % W, y = (i * 37 + f * 3) % H * .8; g.moveTo(x, y); g.lineTo(x - .5, y + 3.5); } g.stroke(); }
    if (this.over) this.over(g, f); this.sparks(g);
  }
  burst(x, y, c, n = 12) { for (let i = 0; i < n; i++) { const q = Math.random() * 6.28, v = .2 + Math.random() * .5; this.bits.push({ x, y, u: Math.cos(q) * v, v: Math.sin(q) * v - .3, c: Array.isArray(c) ? c[i % c.length] : c, n: 40 + Math.random() * 25, r: .6 + Math.random() * .9 }); } if (this.bits.length > 260) this.bits.splice(0, this.bits.length - 260); }
  sparks(g) { this.bits = this.bits.filter(b => { b.x += b.u; b.y += b.v; b.v += .018; g.globalAlpha = Math.min(1, b.n / 20); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); return --b.n > 0; }); g.globalAlpha = 1; }
  plant(g, p, f) {
    const h = p.h * p.g, sway = Math.sin(f * .03 + p.f) * .05; g.save(); g.translate(p.x + .5, p.y + 1); g.rotate(sway); g.lineCap = 'round';
    if (p.kind === 4) {
      g.fillStyle = '#8a5a38'; g.beginPath(); g.moveTo(-1.6 * p.g - .3, 0); g.lineTo(-.7 * p.g, -h * .7); g.lineTo(.7 * p.g, -h * .7); g.lineTo(1.6 * p.g + .3, 0); g.fill(); for (const [x, y, r, c] of [[-4, -.62, 5, '#3f9a52'], [4, -.66, 5, '#3f9a52'], [0, -.82, 6.6, '#55b661'], [-1.5, -.92, 3, '#7acb72']]) { g.fillStyle = c; g.beginPath(); g.arc(x * p.g, y * h, r * p.g, 0, 7); g.fill(); }
      if (p.g >= 1) { g.fillStyle = '#ef4b45'; for (const [x, y] of [[-4, -.6], [3.6, -.72], [.4, -.86], [1.4, -.58]]) { g.beginPath(); g.arc(x, y * h, 1, 0, 7); g.fill(); } } g.restore(); return;
    }
    g.strokeStyle = '#3f9a4a'; g.lineWidth = .9; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(.8, -h / 2, 0, -h); g.stroke();
    if (p.g > .25) { const q = Math.min(1, p.g * 1.4); g.fillStyle = '#57b85c'; for (const e of [-1, 1]) { g.save(); g.translate(0, -h * (.3 + (e > 0 ? .12 : 0))); g.rotate(e * .9); g.beginPath(); g.ellipse(0, -2.2 * q, .9 * q, 2.3 * q, 0, 0, 7); g.fill(); g.restore(); } }
    if (p.g > .55) {
      const q = Math.min(1, (p.g - .55) / .45), c = PETAL[p.c]; g.translate(0, -h); g.scale(q, q); g.strokeStyle = 'rgba(70,40,60,.16)'; g.lineWidth = .25; g.fillStyle = c;
      if (p.kind === 0) { g.beginPath(); g.moveTo(-2.7, -4.4); g.quadraticCurveTo(-1.6, -2.6, -1.2, -3.8); g.quadraticCurveTo(0, -6.6, 1.2, -3.8); g.quadraticCurveTo(1.6, -2.6, 2.7, -4.4); g.bezierCurveTo(3.6, .6, 1.6, 1.4, 0, 1.3); g.bezierCurveTo(-1.6, 1.4, -3.6, .6, -2.7, -4.4); g.fill(); g.stroke(); }
      else { const n = [0, 8, 5, 12][p.kind], r = [0, 2.2, 2, 2.7][p.kind], wd = [0, .95, 1.6, .75][p.kind]; for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * 6.283); g.beginPath(); g.ellipse(0, -r, wd, r * .85, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } g.fillStyle = p.kind === 3 ? '#7a4a24' : p.c === 2 ? '#f08a24' : '#ffd23f'; g.beginPath(); g.arc(0, 0, p.kind === 3 ? 1.9 : 1.2, 0, 7); g.fill(); }
    }
    g.restore();
  }
}

/* ---------- 친구들 (캔버스에도, 카드 그림에도 같이 써요) ---------- */
const eyes = (g, d, blink) => { for (const e of [-1, 1]) { g.fillStyle = '#2b2530'; g.beginPath(); g.ellipse(e * d, 0, .62, blink ? .1 : .85, 0, 0, 7); g.fill(); if (!blink) { g.fillStyle = '#fff'; g.beginPath(); g.arc(e * d + .2, -.3, .24, 0, 7); g.fill(); } } g.strokeStyle = '#2b2530'; g.lineWidth = .32; g.lineCap = 'round'; g.beginPath(); g.arc(0, .7, .75, .3, 2.84); g.stroke(); g.fillStyle = 'rgba(255,110,120,.4)'; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(e * (d + 1.1), 1, .7, .42, 0, 0, 7); g.fill(); } };
const PALS = {
  water(g, f) { g.fillStyle = '#3fa4ea'; g.beginPath(); g.moveTo(0, -6.4); g.bezierCurveTo(1.2, -3.6, 4.6, -1.8, 4.6, 1.2); g.bezierCurveTo(4.6, 4, 2.4, 5, 0, 5); g.bezierCurveTo(-2.4, 5, -4.6, 4, -4.6, 1.2); g.bezierCurveTo(-4.6, -1.8, -1.2, -3.6, 0, -6.4); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-2.4, -.9, .7, 1.5, .5, 0, 7); g.fill(); g.fillStyle = '#2c86cb'; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(e * 5, 2 + Math.sin(f * .15) * .5, 1.3, .8, e * .6, 0, 7); g.fill(); } },
  fire(g, f) { const w = Math.sin(f * .25) * .5; g.fillStyle = '#f2582a'; g.beginPath(); g.moveTo(w, -7.4); g.bezierCurveTo(1, -4.4, 3.2, -4.6, 3.4, -5.6); g.bezierCurveTo(5, -2.6, 5, 0, 4.6, 1.8); g.bezierCurveTo(4, 4.4, 2, 5, 0, 5); g.bezierCurveTo(-2, 5, -4, 4.4, -4.6, 1.8); g.bezierCurveTo(-5.2, -1.4, -4, -2.6, -3.2, -4.4); g.bezierCurveTo(-2, -3, -1, -5, w, -7.4); g.fill(); g.fillStyle = '#ffb52e'; g.beginPath(); g.ellipse(0, 2, 3.3, 2.8, 0, 0, 7); g.fill(); },
  grass(g, f) { g.fillStyle = '#4fb45a'; g.beginPath(); g.ellipse(0, 1.2, 4.7, 3.9, 0, 0, 7); g.fill(); g.fillStyle = '#d9f2b4'; g.beginPath(); g.ellipse(0, 2.8, 2.9, 2, 0, 0, 7); g.fill(); const s = Math.sin(f * .1) * .12; for (const e of [-1, 1]) { g.save(); g.translate(0, -2.6); g.rotate(e * .7 + s); g.fillStyle = e > 0 ? '#7fd06a' : '#69c25c'; g.beginPath(); g.ellipse(0, -2.5, 1.3, 2.9, 0, 0, 7); g.fill(); g.restore(); } },
  turtle(g, f) { const s = Math.sin(f * .35) * .6; g.fillStyle = '#f2b36a'; for (const e of [-2.4, 1.8]) { g.beginPath(); g.ellipse(e + (e < 0 ? s : -s), 3.9, 1.1, 1.2, 0, 0, 7); g.fill(); } g.beginPath(); g.arc(4.7, -.4, 2.7, 0, 7); g.fill(); g.fillStyle = '#c9563f'; g.beginPath(); g.ellipse(-.6, 1.6, 4.9, 4.4, 0, Math.PI, 0); g.fill(); g.fillStyle = '#e0785a'; g.beginPath(); g.ellipse(-.6, .2, 2, 1.7, 0, 0, 7); g.fill(); g.fillStyle = '#ffe2ae'; g.fillRect(-5.5, 1.4, 9.8, 1.4); },
  fish(g, f) { g.fillStyle = '#ff8d3c'; g.beginPath(); g.ellipse(0, 0, 4.2, 2.8, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-3.6, 0); g.lineTo(-6.6, -2.4 + Math.sin(f * .2)); g.lineTo(-6.6, 2.4 + Math.sin(f * .2)); g.fill(); g.fillStyle = '#fff'; g.fillRect(-.6, -2.5, 1, 5); }
};
function pal(g, k, x, y, s, f = 0, flip) { g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); if (k === 'water' || k === 'fire' || k === 'grass') { const b = 1 + Math.sin(f * .1) * .035; g.scale(1 / b, b); } PALS[k](g, f); const blink = f % 190 > 183; if (k === 'turtle') g.translate(5, -.8), g.scale(.62, .62); else if (k === 'fish') g.translate(2, -.3), g.scale(.55, .6); else g.translate(0, .8); eyes(g, 1.75, blink); g.restore(); }
function butterfly(g, b, f) { g.save(); g.translate(b.x, b.y); const q = Math.abs(Math.sin(f * .18 + b.f)) * .8 + .2; for (const e of [-1, 1]) { g.save(); g.scale(e * q, 1); g.fillStyle = b.c; g.beginPath(); g.ellipse(1.7, -1, 1.7, 1.5, -.4, 0, 7); g.ellipse(1.4, 1, 1.2, 1, .4, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#4a3540'; g.fillRect(-.25, -1.6, .5, 3.4); g.restore(); }
// 단추에 넣을 알갱이 견본 그림
function swatch(k, color) {
  const c = document.createElement('canvas'); c.width = c.height = 22; const g = c.getContext('2d'), m = g.createImageData(22, 22), [r, G, b, j] = C[k] || C[1];
  for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) { const o = (y * 22 + x) * 4; let on = true, v = (Math.random() - .5) * j, rr = r, gg = G, bb = b;
    if (k === T.FIRE) { const q = Math.hypot((x - 10.5) * 1.3, y > 13 ? (y - 13) * 1.2 : (y - 13) * .62); on = q < 8.5; gg = 245 - q * 22; bb = 110 - q * 12; } else if (k === T.WATER) { const q = Math.hypot(x - 10.5, y > 12 ? y - 13 : (y - 13) * .6 + (y < 10 ? 0 : 0)); on = y > 12 ? q < 7.5 : Math.abs(x - 10.5) < (y - 1) * .6 && y > 1; if (x < 9 && x > 6 && y > 11 && y < 16) { rr += 120; gg += 70; } } else if (k === T.STEAM) { on = Math.hypot(x - 7, y - 13) < 5.5 || Math.hypot(x - 14, y - 13) < 6 || Math.hypot(x - 10, y - 9) < 5.5; }
    else if (k === T.SEED) { on = [[6, 6], [14, 5], [10, 12], [5, 16], [16, 15]].some(([a, d]) => Math.hypot(x - a, (y - d) * .7) < 2.4); if (color) { const z = PETAL[color]; rr = parseInt(z.slice(1, 3), 16); gg = parseInt(z.slice(3, 5), 16); bb = parseInt(z.slice(5), 16); v *= .5; } }
    else if (k === T.STONE || k === T.ICE || k === T.WOOD || k === T.VINE || k === T.LAVA || k === T.OIL) { on = x > 1 && x < 20 && y > 1 && y < 20 && !((x < 4 || x > 17) && (y < 4 || y > 17)); if (k === T.ICE && x - y > 2 && x - y < 6) v += 50; if (k === T.WOOD && y % 5 === 0) v -= 30; if (k === T.LAVA) v += Math.sin(x * .6 + y) * 45, gg += Math.max(0, v); if (k === T.VINE && (x + (y >> 1)) % 5 === 0) v += 40; } else { const h = 20 - Math.abs(x - 10.5) * 1.1; on = y > 22 - h && y < 20; if (k === T.SALT) { v -= 12; if (!((x * 7 + y * 5) % 6)) { rr = 190; gg = 205; bb = 220; } } if (k === T.SNOW) { v = 0; rr = 214; gg = 232; bb = 248; if ((x * 5 + y * 3) % 7 < 2) { rr = gg = bb = 255; } } }
    m.data[o] = rr + v; m.data[o + 1] = gg + v; m.data[o + 2] = bb + v; m.data[o + 3] = on ? 255 : 0; }
  g.putImageData(m, 0, 0); return c;
}
window.Draw = { View, pal, butterfly, swatch, PETAL };
})();
