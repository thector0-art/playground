// 과학 실험섬: 과학 포인트. 오래 하는 것보다 새로 배울수록 많이 받아요.
//  - 처음 배운 것은 모두, 같은 것을 다시 하면 조금씩 줄어요 (100% → 40% → 20% → 10%)
//  - 문제를 한 번에 맞히면 더, 며칠 뒤 복습을 맞히면 더, 날마다 첫 배움과 이어서 배운 날에도 더
//  - 하루에 받는 양은 정해져 있어요. 뽑기나 실제 돈은 없고, 무엇을 얻는지 미리 보여 줘요
(() => {
'use strict';
const DAY_MAX = 300, WANE = [1, .4, .2, .1], GAP = [3, 7, 14, 30], DAY = 864e5;
const TITLES = [[0, '새싹 연구원'], [300, '꼬마 연구원'], [900, '연구원'], [2000, '박사'], [4000, '섬 대박사']];
const two = n => String(n).padStart(2, '0'), dayOf = t => { const d = new Date(t); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
const weekOf = t => { const d = new Date(t + 9 * 36e5); return new Date(d - ((d.getUTCDay() + 6) % 7) * DAY).toISOString().slice(0, 10); };
// 한 아이의 포인트: all 지금까지 모은 것, left 쓸 수 있는 것, n 한 일마다 몇 번, day/dn 오늘 받은 것, run 이어서 배운 날, wk/wn 이번 주, rev 복습할 것, own 가진 것, off 잠깐 치운 것
const open = d => d.pt = { all: 0, left: 0, n: {}, day: '', dn: 0, run: 0, learn: '', wk: '', wn: 0, rev: {}, own: {}, off: {}, ...d.pt };
function roll(p, now) { const t = dayOf(now), w = weekOf(now); if (p.day !== t) { p.day = t; p.dn = 0; } if (p.wk !== w) { p.wk = w; p.wn = 0; } }
// 포인트 받기. key 한 일, base 기본, extra [[이름, 점수]…], learn: 배움으로 쳐서 날마다 보너스를 줄지
function gain(d, key, name, base, extra = [], learn = true, now = Date.now()) {
  const p = open(d); roll(p, now); const lines = [], n = p.n[key] || 0, rate = WANE[Math.min(n, 3)]; p.n[key] = n + 1;
  if (learn && p.learn !== p.day) { p.run = p.learn === dayOf(now - DAY) ? p.run + 1 : 1; p.learn = p.day; lines.push(['오늘의 첫 배움', 20]); if (p.run > 1) lines.push([`${p.run}일 이어서 배움`, Math.min(30, p.run * 5)]); }
  lines.push([n ? name + ' (다시 하기)' : name, Math.round(base * rate)]); for (const [t, v] of extra) if (v) lines.push([t, Math.round(v * rate)]);
  const was = title(p), sum = lines.reduce((s, l) => s + l[1], 0), got = Math.min(sum, DAY_MAX - p.dn); p.dn += got; p.wn += got; p.all += got; p.left += got;
  return { got, lines: lines.filter(l => l[1]), full: p.dn >= DAY_MAX, cut: got < sum, up: title(p) !== was ? title(p) : '' };
}
const title = p => TITLES.filter(t => p.all >= t[0]).pop()[1], next = p => TITLES.find(t => p.all < t[0]);
// 복습: 배운 지 3일, 7일, 14일, 30일 뒤에 한 번씩
const learnt = (d, id, now = Date.now()) => { const r = open(d).rev; if (!r[id]) r[id] = { lv: 0, at: now + GAP[0] * DAY }; };
const due = (d, now = Date.now()) => Object.entries(open(d).rev).filter(([, r]) => r.at <= now).sort((a, b) => a[1].at - b[1].at).map(e => e[0]);
const reviewed = (d, id, now = Date.now()) => { const r = open(d).rev[id]; if (r) { r.lv = Math.min(3, r.lv + 1); r.at = now + GAP[r.lv] * DAY; } };
function buy(d, it) { const p = open(d); if (p.own[it.id] || !it.cost || p.left < it.cost) return false; p.left -= it.cost; p.own[it.id] = 1; if (it.sky) for (const s of ITEMS) if (s.sky && s !== it) p.off[s.id] = 1; delete p.off[it.id]; return true; }

/* ---------- 섬 꾸미기 (208×104 칸 좌표, 바다 수평선은 64) ---------- */
const poly = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.fill(); }, ball = (g, c, x, y, r, q = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, q, 0, 0, 7); g.fill(); }, box = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
// draw(g, f): (0,0)이 바닥 가운데. at: 놓이는 자리, size: 진열장 그림 크기, back: 알갱이 뒤에 그리기
const ITEMS = [
  { id: 'boat', name: '돛단배', cost: 80, back: 1, size: 18, at: f => [(f * .03) % 240 - 16, 68 + Math.sin(f * .04) * .5], draw(g) { poly(g, '#a5552f', [-7, -2], [7, -2], [4.5, 1.5], [-4.5, 1.5]); box(g, '#6b4630', -.4, -14, .8, 12); poly(g, '#fff7e6', [.9, -13.5], [.9, -3], [7, -3]); poly(g, '#ee5a2b', [-.9, -11], [-.9, -3], [-5.5, -3]); } },
  { id: 'turtle', name: '거북이 친구', cost: 100, pal: 'turtle', size: 13 },
  { id: 'rainbow', name: '무지개', cost: 120, back: 1, size: 64, at: () => [64, 64], draw(g) { ['#f2635b', '#f7a13c', '#fbdc4d', '#5cc26a', '#4b9df0', '#9a6be0'].forEach((c, i) => { g.strokeStyle = c; g.globalAlpha = .75; g.lineWidth = 2.1; g.beginPath(); g.arc(0, 0, 40 - i * 2, Math.PI, 0); g.stroke(); }); g.globalAlpha = 1; } },
  { id: 'light', name: '등대', cost: 150, back: 1, size: 34, at: () => [15, 66], draw(g, f) { ball(g, '#7d7f86', 0, 0, 8, 2.6); poly(g, '#fff', [-3.4, -1], [3.4, -1], [2.2, -20], [-2.2, -20]); for (const y of [-5, -12]) poly(g, '#e2483d', [-3.1, y], [3.1, y], [2.8, y - 3.4], [-2.8, y - 3.4]); box(g, '#3f4a5a', -2.8, -21, 5.6, 1.2); box(g, '#ffe27a', -1.7, -24.5, 3.4, 3.6); poly(g, '#e2483d', [-2.7, -24.5], [2.7, -24.5], [0, -28]); g.globalAlpha = .2 + .14 * Math.sin(f * .05); poly(g, '#fff2a8', [0, -22.7], [34, -28], [34, -17]); g.globalAlpha = 1; } },
  { id: 'balloon', name: '열기구', cost: 180, back: 1, size: 32, at: f => [150 + Math.sin(f * .004) * 24, 46 + Math.sin(f * .012) * 2.5], draw(g) { ball(g, '#ee5a2b', 0, -18, 8.6, 9.6); ball(g, '#ffd23f', 0, -18, 5, 9.6); ball(g, '#ee5a2b', 0, -18, 1.8, 9.6); g.strokeStyle = '#6b4630'; g.lineWidth = .4; g.beginPath(); for (const e of [-1, 1]) { g.moveTo(e * 4.6, -10); g.lineTo(e * 2, -3); } g.stroke(); box(g, '#a5713f', -2.4, -3.2, 4.8, 3.4); } },
  { id: 'fire', name: '화르 친구', cost: 200, pal: 'fire', size: 15 }, { id: 'water', name: '퐁퐁이 친구', cost: 200, pal: 'water', size: 15 }, { id: 'grass', name: '새싹이 친구', cost: 200, pal: 'grass', size: 15 },
  { id: 'sunset', name: '노을 하늘', cost: 220, sky: 'sunset', size: 20, draw(g) { const q = g.createLinearGradient(0, -18, 0, 0); ['#6a4a9c', '#e8688a', '#ffc27a'].forEach((c, i) => q.addColorStop(i / 2, c)); g.fillStyle = q; g.beginPath(); g.roundRect(-9, -18, 18, 18, 3); g.fill(); ball(g, '#fff0c0', 0, -5, 3.4); box(g, '#3d6d96', -9, -5, 18, 3); } },
  { id: 'whale', name: '아기 고래', cost: 250, back: 1, size: 24, at: f => [189 + Math.sin(f * .005) * 6, 70 + Math.sin(f * .03)], draw(g, f) { ball(g, '#4a78c2', 0, -3, 9, 5); poly(g, '#4a78c2', [-7, -4], [-13, -9], [-12, -2]); ball(g, '#dbe8fa', 2, -.5, 5.6, 2.2); ball(g, '#22304a', 5, -4, .8); g.strokeStyle = '#d5f0ff'; g.lineWidth = .9; g.beginPath(); const h = 5 + Math.sin(f * .08) * 1.5; g.moveTo(1, -8); g.quadraticCurveTo(1, -8 - h, -2.4, -8 - h * .7); g.moveTo(1, -8); g.quadraticCurveTo(1, -8 - h, 4.4, -8 - h * .7); g.stroke(); } },
  { id: 'mill', name: '풍차', cost: 300, back: 1, size: 36, at: () => [163, 66], draw(g, f) { ball(g, '#6fa35a', 0, 0, 12, 3); poly(g, '#f6ead0', [-5, -1], [5, -1], [3.2, -17], [-3.2, -17]); poly(g, '#b5533a', [-4.2, -17], [4.2, -17], [0, -22]); box(g, '#7a5236', -1.4, -6, 2.8, 5); g.save(); g.translate(0, -17); g.rotate(f * .012); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); box(g, '#7a5236', -.35, -12, .7, 12); box(g, '#fff', .35, -11.6, 2.6, 8.4); } g.restore(); ball(g, '#7a5236', 0, -17, 1.1); } },
  { id: 'night', name: '별밤과 오로라', cost: 350, sky: 'night', size: 20, draw(g) { g.fillStyle = '#16244d'; g.beginPath(); g.roundRect(-9, -18, 18, 18, 3); g.fill(); for (const [x, y] of [[-5, -15], [2, -16], [6, -12], [-2, -12], [5, -7]]) ball(g, '#fff6c9', x, y, .55); g.globalAlpha = .6; poly(g, '#58e0a8', [-9, -10], [-3, -13], [3, -8], [9, -11], [9, -6], [3, -3], [-3, -8], [-9, -5]); g.globalAlpha = 1; } },
  { id: 'rocket', name: '로켓 발사대', cost: 500, back: 1, size: 36, at: () => [37, 65], draw(g, f) { ball(g, '#7d7f86', 0, 0, 10, 2.6); box(g, '#8a93a3', 5, -26, 1.6, 26); for (let i = 0; i < 5; i++) box(g, '#8a93a3', 2.5, -24 + i * 5, 3, .7); poly(g, '#e2483d', [-3.4, -2], [-6.4, 0], [-3, -8]); poly(g, '#e2483d', [3.4, -2], [6.4, 0], [3, -8]); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -29); g.bezierCurveTo(5, -22, 4, -10, 3, -2); g.lineTo(-3, -2); g.bezierCurveTo(-4, -10, -5, -22, 0, -29); g.fill(); ball(g, '#4b9df0', 0, -17, 1.9); g.globalAlpha = .5 + .3 * Math.sin(f * .1); ball(g, '#ffb02e', 0, -.6, 2, 1.2); g.globalAlpha = 1; } },
  // 한 갈래를 모두 배우면 받는 메달. 포인트로는 살 수 없어요
  ...[['m_녹이기', '녹이기 수정 메달', '#58b7ea', '시우: 녹이기 실험 3가지'], ['m_나누기', '나누기 자석 메달', '#d8433b', '시우: 나누기 실험 3가지'], ['m_열', '열 온도계 메달', '#f2913f', '시우: 열 실험 3가지'], ['m_rescue', '구조대 메달', '#ffc62b', '연우: 모험 8단계'], ['m_garden', '꽃밭 메달', '#ff7fb5', '린우: 꽃밭 놀이 12번']].map(([id, name, c, how], i) => ({ id, name, how, medal: 1, back: 1, size: 18, at: f => [84 + i * 11, 30 + Math.sin(f * .03 + i) * 1], draw(g) { poly(g, '#3c6fd1', [-3.4, -16], [-.4, -16], [1.6, -8], [-1.8, -7]); poly(g, '#e2483d', [3.4, -16], [.4, -16], [-1.6, -8], [1.8, -7]); ball(g, '#d99a12', 0, -5, 5); ball(g, c, 0, -5, 3.9); g.fillStyle = '#fff'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 1.1 : 2.6, a = k * .6283 - 1.5708; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, -5 + Math.sin(a) * r); } g.fill(); } }))
];
const give = (d, id) => { const p = open(d); if (p.own[id]) return null; p.own[id] = 1; return ITEMS.find(i => i.id === id); };
const shown = (d, f) => { const p = open(d); return ITEMS.filter(i => p.own[i.id] && !p.off[i.id] && f(i)); };
function pic(it, px = 92) { const c = document.createElement('canvas'); c.width = c.height = px * 2; const g = c.getContext('2d'), k = px * 2 / it.size; g.scale(k, k); if (it.pal) Draw.pal(g, it.pal, it.size / 2, it.size / 2 + .6, 1); else { g.translate(it.size / 2, it.size * (it.id === 'rainbow' ? .82 : it.id === 'whale' ? .74 : .94)); g.save(); g.beginPath(); g.rect(-it.size / 2, -it.size, it.size, it.size * 1.3); g.clip(); it.draw(g, 20); g.restore(); } return c; }
// 섬에 그리기: 뒤쪽 풍경과 걸어 다니는 친구들
function dress(view, d, walk) {
  const back = shown(d, i => i.back), pals = walk ? shown(d, i => i.pal).map((i, n) => ({ k: i.pal, x: 70 + n * 18, v: n % 2 ? -.06 : .06, y: 0 })) : [], sky = shown(d, i => i.sky)[0]; view.theme = sky ? sky.sky : ''; view.bg = null;
  const ground = x => { const w = view.w; let y = 30; for (x |= 0; y < 100; y++) { const k = w.get(x, y + 1); if (!Sim.GAS[k]) return Sim.LIQ[k] ? -1 : y; } return -1; };
  return { under(g, f) { for (const i of back) { const [x, y] = i.at(f); g.save(); g.translate(x, y); i.draw(g, f); g.restore(); } }, over(g, f) { for (const p of pals) { const nx = p.x + p.v, y = ground(nx + Math.sign(p.v) * 4); if (y < 0 && !p.y) p.x += 1; else if (y < 0 || Math.abs(y - p.y) > 7 && p.y || nx < 8 || nx > 200) p.v *= -1; else { p.x = nx; p.y += (y - p.y) * (p.y ? .12 : 1); } Draw.pal(g, p.k, p.x, p.y - 4.6 - Math.abs(Math.sin(f * .09 + p.x)) * .8, 1, f, p.v < 0); } } };
}
window.Points = { DAY_MAX, TITLES, ITEMS, open, gain, title, next, learnt, due, reviewed, buy, give, shown, pic, dress, dayOf, weekOf, roll };
})();
