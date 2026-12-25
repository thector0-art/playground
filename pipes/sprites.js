// 도트 그림: 모두 코드로 직접 그린 새 그림
(() => {
'use strict';
const OUT = '#231a33';
function mk(w, h, draw, outline = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
  const R = (x, y, a, b, col) => { g.fillStyle = col; g.fillRect(x, y, a, b); }; R.g = g; R.clear = (x, y, a, b) => g.clearRect(x, y, a, b);
  R.oval = (cx, cy, rx, ry, col) => { g.fillStyle = col; for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) { const k = 1 - ((y + 0.0 - cy) / (ry + 0.3)) ** 2; if (k <= 0) continue; const d = Math.sqrt(k) * rx; const a = Math.round(cx - d), b = Math.round(cx + d); g.fillRect(a, y, b - a + 1, 1); } };
  draw(R);
  if (outline) { const im = g.getImageData(0, 0, w, h), a = im.data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0, pts = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) pts.push([x, y]);
    g.fillStyle = outline === true ? OUT : outline; pts.forEach(([x, y]) => g.fillRect(x, y, 1, 1)); }
  return c;
}
const flip = c => { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o; };
const white = c => { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, o.width, o.height); return o; };
const pair = c => ({ r: c, l: flip(c), w: white(c), c });

// ---- 주인공 세 남매 ----
const KIDS = {
  siwoo:   { hair: '#3a2a22', hair2: '#5b4334', shirt: '#2f7de1', shirt2: '#8fc4ff', pants: '#2c3558', shoe: '#ff8a2b', band: '#ffd23f', skin: '#ffd7b0', skin2: '#f2b48a' },
  yeonwoo: { hair: '#1f1c2b', hair2: '#40395a', shirt: '#ffc02e', shirt2: '#fff0a8', pants: '#2f9e63', shoe: '#7a4a2b', band: '#38b06a', skin: '#ffddb8', skin2: '#f4b993' },
  rinwoo:  { hair: '#5a3422', hair2: '#8a5636', shirt: '#ff7fb0', shirt2: '#ffd3e4', pants: '#fff2f7', shoe: '#c7417f', band: '#ff4f93', skin: '#ffe0c2', skin2: '#f7b99c' }
};
const FIRE = { shirt: '#ff5a2a', shirt2: '#ffe27a', pants: '#fff6e0', band: '#ffb400' };
// 캔버스 24x32, 발바닥은 y=31
function drawKid(id, big, pose, fire) {
  const c = Object.assign({}, KIDS[id], fire ? FIRE : {});
  return mk(24, 32, R => {
    const foot = 31, legH = big ? 7 : 3, bodyH = big ? 8 : 4, headH = big ? 11 : 9, hx = big ? 5 : 5, hw = 13;
    const bob = pose === 'w1' || pose === 'w3' ? 1 : 0, duck = 0, jump = pose === 'jump';
    const bodyY = foot - legH - bodyH - bob + duck, headY = bodyY - headH + (big ? 0 : 0);
    const bx = 7, bw = 9;
    // 다리
    const leg = (x, h, dx = 0) => { R(x, bodyY + bodyH, 3, h, big && id !== 'rinwoo' ? c.pants : id === 'rinwoo' ? c.skin : c.pants); R(x + dx, bodyY + bodyH + h - (big ? 2 : 1), dx ? 4 : 4, big ? 2 : 2, c.shoe); };
    if (jump) { leg(bx - 1, legH - (big ? 2 : 1)); leg(bx + 6, legH - (big ? 3 : 1), 1); }
    else if (pose === 'w1') { leg(bx - 1, legH, -1); leg(bx + 6, legH, 0); }
    else if (pose === 'w2') { leg(bx + 2, legH); leg(bx + 3, legH - 1); }
    else if (pose === 'w3') { leg(bx, legH, -1); leg(bx + 5, legH, 1); }
    else if (pose === 'skid') { leg(bx + 3, legH, 1); leg(bx + 6, legH - 1, 1); }
    else { leg(bx + 1, legH); leg(bx + 5, legH); }
    // 몸
    R(bx, bodyY, bw, bodyH, c.shirt); R(bx, bodyY + bodyH - 1, bw, 1, shade(c.shirt)); R(bx, bodyY, 2, bodyH, shade(c.shirt));
    if (id === 'siwoo') { R(bx + 2, bodyY + (big ? 3 : 1), 7, big ? 2 : 1, c.shirt2); if (big) R(bx, bodyY + bodyH - 1, bw, 2, c.pants); }
    if (id === 'yeonwoo') { if (big) { R(bx + 5, bodyY + 2, 1, 4, '#fff'); R(bx + 4, bodyY + 3, 3, 2, '#fff'); R(bx, bodyY + bodyH - 1, bw, 2, c.pants); } else R(bx + 5, bodyY + 1, 2, 2, '#fff'); }
    if (id === 'rinwoo') { R(bx - 1, bodyY + bodyH - 2, bw + 2, big ? 3 : 2, c.shirt); R(bx - 1, bodyY + bodyH + (big ? 0 : -1), bw + 2, 1, c.shirt2); R(bx + 4, bodyY + 1, 2, big ? 3 : 1, c.shirt2); }
    // 팔
    const ay = bodyY + 1, al = big ? 5 : 3;
    if (jump) { R(bx + 8, ay - 5, 3, 6, c.shirt); R(bx + 8, ay - 7, 3, 2, c.skin); R(bx - 2, ay + 1, 3, 3, c.shirt); R(bx - 3, ay + 3, 2, 2, c.skin); }
    else if (pose === 'throw' || pose === 'slide') { R(bx + 7, ay, 6, 3, c.shirt); R(bx + 13, ay, 2, 3, c.skin); }
    else if (pose === 'cheer') { R(bx + 9, ay - 6, 3, 7, c.shirt); R(bx + 9, ay - 8, 3, 2, c.skin); R(bx - 3, ay - 6, 3, 7, c.shirt); R(bx - 3, ay - 8, 3, 2, c.skin); }
    else { const s = pose === 'w1' ? 2 : pose === 'w3' ? -2 : 0; R(bx + 2 + s, ay, 3, al, shade(c.shirt)); R(bx + 2 + s, ay + al, 3, 2, c.skin); }
    // 머리
    const Y = headY; R(hx + 1, Y + 1, hw - 2, headH - 1, c.skin); R(hx, Y + 2, hw, headH - 3, c.skin); R(hx + 1, Y + headH - 1, hw - 3, 1, c.skin2);
    const h1 = c.hair, h2 = c.hair2, top = big ? 4 : 3;
    R(hx, Y, hw, top, h1); R(hx + 1, Y - 1, hw - 2, 1, h1); R(hx, Y, 4, headH - 3, h1); R(hx + 3, Y, 5, 1, h2);
    if (id === 'siwoo') { R(hx + 2, Y - 3, 2, 2, h1); R(hx + 5, Y - 3, 3, 2, h1); R(hx + 9, Y - 2, 3, 1, h1); R(hx, Y + top - 1, hw, 2, c.band); R(hx - 2, Y + top - 1, 2, 3, c.band); }
    if (id === 'yeonwoo') { R(hx + 4, Y + top, 8, 1, h1); R(hx - 1, Y + 2, 1, headH - 5, h1); R(hx + 6, Y - 3, 1, 2, c.band); R(hx + 4, Y - 4, 2, 2, c.band); R(hx + 7, Y - 4, 3, 2, c.band); }
    if (id === 'rinwoo') { R(hx + 4, Y + top, 4, 1, h1); R(hx - 3, Y + 3, 3, 6, h1); R(hx - 4, Y + 5, 2, 3, h1); R(hx - 2, Y + 1, 3, 2, c.band); R(hx + 7, Y - 3, 2, 3, c.band); R(hx + 10, Y - 3, 2, 3, c.band); R(hx + 9, Y - 2, 1, 1, '#fff'); }
    const ey = Y + top + (big ? 2 : 1);
    if (pose === 'ouch') { R(hx + 6, ey, 2, 1, OUT); R(hx + 10, ey, 2, 1, OUT); R(hx + 7, ey + 3, 4, 2, '#c03a4a'); }
    else { R(hx + 6, ey, 2, 3, OUT); R(hx + 10, ey, 2, 3, OUT); R(hx + 6, ey, 1, 1, '#fff'); R(hx + 10, ey, 1, 1, '#fff'); R(hx + 4, ey + 2, 2, 1, '#ff9c9c'); if (big) R(hx + 8, ey + 4, 2, 1, '#b8504a'); }
  });
}
function shade(h, k = 0.8) { const n = parseInt(h.slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join(''); }

// ---- 적과 아이템 ----
const S = {};
function build() {
  S.kids = {}; for (const id in KIDS) { S.kids[id] = [0, 1, 2].map(pw => { const o = {}; for (const ps of ['stand', 'w1', 'w2', 'w3', 'jump', 'skid', 'throw', 'slide', 'cheer', 'ouch']) o[ps] = pair(drawKid(id, pw > 0, ps, pw === 2)); return o; }); }
  // 감자돌이
  const potato = f => pair(mk(18, 18, R => { R.oval(8.5, 8.5, 7, 6, '#c98d4f'); R.oval(7.5, 7, 5, 4, '#dfa763'); R(4, 3, 1, 1, '#a56d38'); R(12, 11, 2, 1, '#a56d38'); R(3, 9, 1, 1, '#a56d38'); R(8, 0, 1, 3, '#4aa53e'); R(6, 0, 2, 1, '#6fd057'); R(9, 1, 3, 1, '#6fd057');
    R(9, 6, 2, 4, '#fff'); R(13, 6, 2, 4, '#fff'); R(10, 7, 1, 3, OUT); R(14, 7, 1, 3, OUT); R(8, 4, 3, 1, OUT); R(13, 5, 2, 1, OUT); R(10, 12, 4, 1, OUT); if (f) { R(3, 14, 5, 3, '#6b4423'); R(10, 14, 4, 2, '#6b4423'); } else { R(4, 14, 4, 2, '#6b4423'); R(10, 14, 5, 3, '#6b4423'); } }));
  S.potato = [potato(0), potato(1)]; S.potatoFlat = pair(mk(20, 8, R => { R.oval(9.5, 4, 8, 2, '#c98d4f'); R(4, 3, 10, 1, '#dfa763'); R(10, 3, 2, 1, OUT); R(14, 3, 2, 1, OUT); R(8, 0, 3, 2, '#6fd057'); }));
  // 달팽이
  const shellD = (R, cx, cy, col, c2) => { R.oval(cx, cy, 6, 5, col); R.oval(cx - 1, cy - 1, 4, 3, c2); R.oval(cx, cy, 2, 2, col); R(cx, cy - 1, 1, 2, c2); };
  const snail = f => pair(mk(20, 18, R => { R(2 + f, 13, 15 - f, 3, '#9be07a'); R(2 + f, 15, 15 - f, 1, '#6fb454'); R(13, 6, 4, 9, '#9be07a'); R(13, 2 + f, 1, 4, '#9be07a'); R(16, 1 + f, 1, 5, '#9be07a'); R(13, 1 + f, 2, 2, '#fff'); R(16, f, 2, 2, '#fff'); R(14, 2 + f, 1, 1, OUT); R(17, 1 + f, 1, 1, OUT); R(16, 11, 2, 1, OUT); shellD(R, 8, 9, '#e0533f', '#ff9a6b'); }));
  S.snail = [snail(0), snail(1)]; S.shell = [0, 1, 2, 3].map(k => pair(mk(18, 16, R => { shellD(R, 8, 8, '#e0533f', '#ff9a6b'); R([3, 8, 12, 8][k], [8, 4, 8, 11][k], 2, 2, '#ffe0a8'); R(3, 13, 11, 1, '#ffd9a0'); })));
  // 꿀벌
  S.bee = [0, 1].map(f => pair(mk(20, 18, R => { R.oval(6, f ? 3 : 7, 3, f ? 3 : 2, '#dff4ff'); R.oval(11, f ? 3 : 6, 3, f ? 3 : 2, '#ffffff'); R.oval(9.5, 11, 7, 4, '#ffce33'); R(6, 7, 2, 9, '#4a3420'); R(10, 7, 2, 9, '#4a3420'); R(14, 9, 2, 3, OUT); R(14, 9, 1, 1, '#fff'); R(1, 11, 2, 1, '#4a3420'); R(15, 5, 1, 2, '#4a3420'); R(12, 14, 3, 1, '#ff9a7a'); })));
  // 고슴도치
  S.hog = [0, 1].map(f => pair(mk(20, 18, R => { R.oval(8, 10, 7, 4, '#6d5a7d'); for (let i = 0; i < 5; i++) { const x = 1 + i * 3; R(x, 3 + Math.abs(2 - i), 1, 5, '#e9e2f5'); R(x + 1, 5 + Math.abs(2 - i), 1, 4, '#a897bd'); } R(12, 8, 5, 6, '#f1c79a'); R(17, 11, 1, 2, OUT); R(14, 9, 1, 2, OUT); R(3 + f, 14, 3, 2, '#d99b67'); R(11 - f, 14, 3, 2, '#d99b67'); })));
  // 개구리
  S.frog = [0, 1].map(f => pair(mk(20, 20, R => { const y = f ? 0 : 3; R.oval(9.5, 11 + (f ? -1 : 1), 7, f ? 5 : 4, '#48b85a'); R(5, 11, 9, 4, '#c6f0a0'); R(4, 2 + y, 4, 5, '#48b85a'); R(11, 2 + y, 4, 5, '#48b85a'); R(5, 3 + y, 2, 3, '#fff'); R(12, 3 + y, 2, 3, '#fff'); R(6, 4 + y, 1, 2, OUT); R(13, 4 + y, 1, 2, OUT); R(7, 10 + (f ? 0 : 1), 6, 1, '#1f6b35'); if (f) { R(2, 14, 3, 4, '#2f8f42'); R(14, 14, 3, 4, '#2f8f42'); } else { R(1, 14, 5, 3, '#2f8f42'); R(13, 14, 5, 3, '#2f8f42'); } })));
  // 두더지 (토관에서 쏙)
  S.mole = [0, 1].map(f => pair(mk(20, 28, R => { R(3, 9, 13, 18, '#7b5a48'); R(5, 14, 9, 13, '#a88670'); R(3, 7, 13, 3, '#f0b429'); R(4, 4, 11, 3, '#ffcf4a'); R(8, 1, 3, 3, '#e8e8f4'); R(9, 0, 1, 1, '#fff'); R(4, 11, 2, 2, OUT); R(13, 11, 2, 2, OUT); R(7, 12, 5, 3, '#ff9fb0'); R(8, 16, 2, 3, '#fff'); R(10, 16, 2, 3, '#f4f0ff'); R(0 + f, 17 + f * 2, 4, 4, '#ffb3a0'); R(15 - f, 17 + f * 2, 4, 4, '#ffb3a0'); })));
  S.rocket = pair(mk(22, 16, R => { R(4, 3, 10, 9, '#ff8b2e'); R(14, 4, 3, 7, '#ff8b2e'); R(17, 6, 2, 3, '#ff8b2e'); R(6, 3, 1, 5, '#d9641a'); R(10, 7, 1, 5, '#d9641a'); R(1, 2, 3, 3, '#54c24b'); R(0, 6, 4, 3, '#3a9c38'); R(1, 10, 3, 3, '#54c24b'); R(12, 5, 3, 3, '#fff'); R(13, 6, 2, 2, OUT); }));
  S.ember = [0, 1].map(f => mk(16, 18, R => { R.oval(7.5, 10, 6, 5, '#ff5a1f'); R.oval(7.5, 11, 4, 4, '#ffb12e'); R.oval(7.5, 12, 2, 2, '#fff2a8'); R(4 + f * 4, 1 + f, 2, 5, '#ff5a1f'); R(9 - f * 3, 3, 2, 4, '#ff8a2e'); R(5, 9, 1, 2, OUT); R(10, 9, 1, 2, OUT); }, '#a32012'));
  S.fireball = [0, 1, 2, 3].map(k => mk(12, 12, R => { R.oval(5.5, 5.5, 4, 4, '#ff6a1f'); R.oval(5.5, 5.5, 2, 2, '#ffe27a'); R([2, 8, 8, 2][k], [2, 2, 8, 8][k], 2, 2, '#ffb12e'); }, '#a32012'));
  S.spring = [0, 1].map(f => mk(18, 18, R => { const y = f ? 9 : 2; R(1, y, 16, 3, '#ff5d7a'); R(2, y, 14, 1, '#ffb0be'); for (let i = 0; i < 3; i++) R(4 + (i % 2) * 2, y + 3 + i * (f ? 1 : 3), 8, f ? 1 : 2, i % 2 ? '#c3cbe0' : '#8f9bbd'); R(2, 15, 14, 2, '#5b6690'); }));
  // 아이템
  S.carrot = mk(18, 18, R => { R(4, 6, 9, 4, '#ff8b2e'); R(5, 10, 7, 3, '#ff8b2e'); R(7, 13, 3, 3, '#ff8b2e'); R(5, 6, 2, 5, '#ffb56b'); R(8, 9, 3, 1, '#d9641a'); R(7, 12, 2, 1, '#d9641a'); R(8, 1, 2, 5, '#3a9c38'); R(5, 2, 2, 4, '#54c24b'); R(11, 2, 2, 4, '#54c24b'); });
  S.pepper = [0, 1].map(f => mk(18, 18, R => { const a = f ? '#ff3b2f' : '#ff6a1f', b = f ? '#ffd23f' : '#fff2a8'; R(5, 5, 8, 5, a); R(6, 10, 6, 3, a); R(5, 13, 5, 2, a); R(3, 14, 4, 2, a); R(6, 6, 2, 5, b); R(7, 2, 4, 3, '#3a9c38'); R(9, 0, 2, 2, '#54c24b'); R(13, 3, 1, 3, b); R(2, 6, 1, 3, b); R(14, 10, 1, 2, b); }));
  S.star = ['#ffd23f', '#ff7fb0', '#6fd3ff', '#8be36b'].map(c => mk(18, 18, R => { R(8, 1, 2, 4, c); R(6, 4, 6, 3, c); R(1, 6, 16, 3, c); R(3, 9, 12, 2, c); R(4, 11, 10, 2, c); R(3, 13, 4, 3, c); R(11, 13, 4, 3, c); R(8, 2, 1, 5, '#fff'); R(6, 7, 1, 3, OUT); R(11, 7, 1, 3, OUT); }));
  S.heart = mk(18, 18, R => { const c = '#ff4d7a'; R(3, 4, 5, 3, c); R(10, 4, 5, 3, c); R(2, 6, 14, 4, c); R(4, 10, 10, 2, c); R(6, 12, 6, 2, c); R(8, 14, 2, 1, c); R(4, 5, 2, 3, '#ffd0dc'); });
  S.coin = [8, 5, 2, 5].map(w => mk(14, 16, R => { const x = 7 - w / 2 | 0; R(x, 2, w, 12, '#ffc02e'); if (w > 4) { R(x + 1, 1, w - 2, 14, '#ffc02e'); R(x + 1, 3, 1, 9, '#fff2a8'); R(x + w - 2, 3, 1, 10, '#d98a14'); if (w > 6) R(x + 3, 5, 2, 6, '#d98a14'); } }, '#8a4b10'));
  S.rock = mk(14, 14, R => { R.oval(6.5, 6.5, 5, 5, '#8f8aa6'); R(4, 3, 3, 2, '#c2bdd8'); R(8, 8, 2, 2, '#6a6582'); }); S.feather = mk(12, 16, R => { R(4, 1, 4, 10, '#3d3a5c'); R(5, 1, 1, 13, '#8f8ac0'); R(3, 4, 6, 5, '#3d3a5c'); });
  S.flame = [0, 1].map(f => pair(mk(22, 14, R => { R(6, 3, 12, 7, '#ff5a1f'); R(1 + f * 2, 5, 6, 3, '#ff8a2e'); R(4, 2 + f, 4, 2, '#ff8a2e'); R(9, 4, 8, 5, '#ffb12e'); R(12, 5, 4, 3, '#fff2a8'); }, '#a32012')));
  S.bell = [0, 1, 2].map(k => mk(20, 20, R => { const d = [0, -2, 2][k]; R(9, 0, 2, 3, '#8a4b10'); R(7 + d / 2, 3, 6, 3, '#ffc02e'); R(5 + d, 6, 10, 6, '#ffc02e'); R(3 + d, 12, 14, 3, '#ffd96b'); R(7 + d, 5, 2, 7, '#fff2a8'); R(8 + d * 1.5, 15, 4, 3, '#d98a14'); }));
  // 대장들 (그림 크기 44x40, 발 y=39)
  const boss = (n, fn) => { S[n] = [0, 1].map(f => pair(mk(46, 42, R => fn(R, f)))); };
  const crown = (R, x, y) => { R(x, y + 3, 12, 3, '#ffc02e'); R(x, y, 2, 3, '#ffc02e'); R(x + 5, y - 1, 2, 4, '#ffc02e'); R(x + 10, y, 2, 3, '#ffc02e'); R(x + 5, y + 4, 2, 1, '#ff4d7a'); };
  boss('bosspotato', (R, f) => { R.oval(22, 24, 15, 12, '#b77a3e'); R.oval(20, 21, 11, 8, '#d49a58'); [[12, 18], [30, 30], [14, 30], [26, 14]].forEach(([x, y]) => R(x, y, 2, 2, '#8f5a29')); crown(R, 17, 6); R(24, 17, 5, 7, '#fff'); R(32, 17, 4, 7, '#fff'); R(26, 19, 3, 4, OUT); R(33, 19, 3, 4, OUT); R(23, 14, 6, 2, OUT); R(32, 15, 5, 2, OUT); R(24, 28, 11, 3, '#5a2318'); R(26, 28, 2, 1, '#fff'); R(31, 28, 2, 1, '#fff'); R(10 - f, 36, 9, 4, '#5c391c'); R(26 + f, 36, 9, 4, '#5c391c'); R(5, 22 + f * 2, 5, 5, '#b77a3e'); R(37, 24 - f * 2, 5, 5, '#b77a3e'); });
  boss('bossmole', (R, f) => { R.oval(22, 26, 14, 12, '#65483a'); R.oval(24, 30, 9, 8, '#a88670'); R(10, 12, 24, 4, '#e09c1f'); R(12, 7, 20, 5, '#ffcf4a'); R(18, 4, 8, 4, '#ffcf4a'); R(20, 7, 5, 4, '#fff6c8'); R(20, 18, 4, 3, OUT); R(31, 18, 4, 3, OUT); R(21, 18, 1, 1, '#fff'); R(32, 18, 1, 1, '#fff'); R(25, 20, 7, 5, '#ff8fa5'); R(26, 27, 3, 4, '#fff'); R(30, 27, 3, 4, '#fff'); R(4 + f, 22 + f * 3, 8, 6, '#ffb3a0'); R(3 + f, 27 + f * 3, 2, 3, '#fff'); R(34 - f, 24 - f * 3, 8, 6, '#ffb3a0'); R(41 - f, 29 - f * 3, 2, 3, '#fff'); R(12, 37, 8, 3, '#4a3328'); R(25, 37, 8, 3, '#4a3328'); });
  boss('bosscrow', (R, f) => { if (f) { R(2, 6, 14, 8, '#35325a'); R(6, 12, 14, 6, '#4a4780'); } else { R(2, 26, 14, 8, '#35325a'); R(6, 20, 14, 8, '#4a4780'); } R.oval(23, 23, 12, 10, '#2b2848'); R.oval(29, 16, 8, 8, '#2b2848'); crown(R, 24, 2); R(31, 13, 5, 5, '#fff'); R(33, 14, 2, 3, '#d42a3a'); R(30, 11, 7, 2, '#17152b'); R(36, 17, 8, 3, '#ffb12e'); R(36, 20, 5, 2, '#d98a14'); R(16, 26, 12, 5, '#4a4780'); R(17, 34, 3, 5, '#ffb12e'); R(25, 34, 3, 5, '#ffb12e'); R(4, 20, 8, 4, '#2b2848'); });
  boss('bossboar', (R, f) => { R.oval(18, 24, 15, 11, '#7a3b3b'); R(6, 11, 20, 3, '#3a1c28'); R(4, 13, 6, 3, '#3a1c28'); R(8, 9, 3, 3, '#3a1c28'); R(14, 8, 3, 4, '#3a1c28'); R(20, 9, 3, 3, '#3a1c28'); R.oval(31, 22, 10, 9, '#94504a'); crown(R, 24, 5); R(38, 21, 6, 8, '#e0917f'); R(40, 23, 1, 3, OUT); R(42, 23, 1, 3, OUT); R(30, 16, 4, 4, '#ffe27a'); R(32, 17, 2, 3, OUT); R(28, 14, 7, 2, OUT); R(35, 27, 2, 6, '#fff'); R(39, 29, 2, 5, '#fff'); R(6 + f * 3, 34, 6, 6, '#5a2a2e'); R(14 - f * 2, 35, 5, 5, '#5a2a2e'); R(24 + f * 2, 34, 6, 6, '#5a2a2e'); R(32 - f * 2, 34, 5, 6, '#5a2a2e'); R(1, 18, 4, 2, '#7a3b3b'); });
  // 구해 줄 동물 친구
  S.chick = [0, 1].map(f => mk(20, 20, R => { R.oval(9, 11 - f, 7, 6, '#ffd84a'); R(10, 8 - f, 2, 2, OUT); R(15, 8 - f, 2, 2, OUT); R(12, 10 - f, 4, 2, '#ff8b2e'); R(3, 11 - f * 2, 4, 3, '#ffb92e'); R(8, 2 - f + 1, 2, 2, '#ffd84a'); R(7, 17, 2, 2, '#ff8b2e'); R(11, 17, 2, 2, '#ff8b2e'); }));
  S.rabbit = [0, 1].map(f => mk(20, 24, R => { R(5, 1 + f, 3, 8, '#fff'); R(11, 1 + f, 3, 8, '#fff'); R(6, 3 + f, 1, 5, '#ffb0c4'); R(12, 3 + f, 1, 5, '#ffb0c4'); R.oval(9.5, 14, 7, 7, '#fff'); R(6, 12, 2, 3, OUT); R(12, 12, 2, 3, OUT); R(9, 15, 2, 1, '#ff7f9f'); R(3, 16, 2, 1, '#ffb0c4'); R(15, 16, 2, 1, '#ffb0c4'); }));
  S.lamb = [0, 1].map(f => mk(24, 22, R => { R.oval(10, 11 - f, 9, 6, '#fff8ea'); R(3, 5 - f, 4, 3, '#fff8ea'); R(10, 4 - f, 5, 3, '#fff8ea'); R(15, 6 - f, 6, 8, '#6b5562'); R(17, 8 - f, 1, 2, '#fff'); R(20, 8 - f, 1, 2, '#fff'); R(14, 4 - f, 7, 3, '#fff8ea'); R(4, 17, 3, 4, '#6b5562'); R(12, 17, 3, 4, '#6b5562'); }));
  S.calf = [0, 1].map(f => mk(26, 24, R => { R(3, 8 - f, 16, 9, '#fff'); R(5, 8 - f, 5, 5, '#4a3a4a'); R(13, 12 - f, 4, 4, '#4a3a4a'); R(16, 3 - f + 1, 8, 9, '#fff'); R(16, 4 - f, 3, 4, '#4a3a4a'); R(18, 7 - f, 1, 2, OUT); R(22, 7 - f, 1, 2, OUT); R(18, 10 - f, 7, 4, '#ffb7c2'); R(16, 2 - f + 1, 2, 2, '#e8c48a'); R(22, 2 - f + 1, 2, 2, '#e8c48a'); R(4, 17, 3, 6, '#fff'); R(8, 17, 2, 5, '#ddd'); R(15, 17, 3, 6, '#fff'); R(1, 8 - f, 2, 6, '#4a3a4a'); }));
}

// ---- 땅과 배경 색 ----
const TH = {
  spring:  { sky: ['#5cc3f2', '#8fdcf7', '#c8f1f7', '#f4fbe2'], hill: ['#a5dcae', '#7cc97f'], top: '#5fc748', top2: '#9ae85f', topd: '#3d9a3a', dirt: '#b87a45', dirt2: '#94592f', dirt3: '#d59c62', pipe: '#36b0a0', stone: '#c5a883', brick: '#d07a45', cloud: '#ffffff' },
  desert:  { sky: ['#ff9e5e', '#ffbd74', '#ffd99a', '#fff0c4'], hill: ['#eeaa66', '#d98a4e'], top: '#f0c561', top2: '#ffe493', topd: '#c78f36', dirt: '#d99a55', dirt2: '#b06f35', dirt3: '#efbd7c', pipe: '#5b8fd9', stone: '#c99a6a', brick: '#c4633c', cloud: '#fff1d6' },
  snow:    { sky: ['#6fa8e6', '#9cc9f2', '#cbe4fa', '#f2f8ff'], hill: ['#b9d3ee', '#95b8de'], top: '#ffffff', top2: '#ffffff', topd: '#bcd6ee', dirt: '#7f93bd', dirt2: '#5f7099', dirt3: '#a6b8da', pipe: '#e06a86', stone: '#9fb4d6', brick: '#7288c4', cloud: '#ffffff' },
  night:   { sky: ['#1b1440', '#33205e', '#5e2f74', '#a5456c'], hill: ['#3c2358', '#2b1a45'], top: '#8a5cd6', top2: '#bb8cff', topd: '#5f3aa6', dirt: '#5a3f63', dirt2: '#3f2b4a', dirt3: '#7a5a82', pipe: '#e8873a', stone: '#84739c', brick: '#9a4f78', cloud: '#7a5a9a' },
  under:   { sky: ['#191a33', '#1f2140', '#262a4e', '#2e335c'], hill: ['#272b50', '#222545'], top: '#3fa79a', top2: '#7fe0c8', topd: '#2a7a74', dirt: '#3f5f86', dirt2: '#2c4465', dirt3: '#5b80aa', pipe: '#8fc93a', stone: '#6f87ad', brick: '#3f8fa8', cloud: '#30345e' },
  icecave: { sky: ['#14284a', '#1a3560', '#224476', '#2c568e'], hill: ['#244b80', '#1d3f6e'], top: '#dff4ff', top2: '#ffffff', topd: '#8cc3ea', dirt: '#4f86bd', dirt2: '#3a6a9c', dirt3: '#7db0dd', pipe: '#e06a86', stone: '#8fc0e6', brick: '#5aa0d8', cloud: '#2c568e' },
  sky:     { sky: ['#4aa3ee', '#79c4f7', '#b0e2fb', '#ecfaff'], hill: ['#d8f0fd', '#c0e5fa'], top: '#5fc748', top2: '#9ae85f', topd: '#3d9a3a', dirt: '#b87a45', dirt2: '#94592f', dirt3: '#d59c62', pipe: '#36b0a0', stone: '#d9c7a8', brick: '#e08a55', cloud: '#ffffff' },
  castle:  { sky: ['#1d1726', '#251c30', '#2d223a', '#352844'], hill: ['#2a2036', '#231a2e'], top: '#8d8399', top2: '#bcb2c9', topd: '#5f566c', dirt: '#6c6279', dirt2: '#4c445a', dirt3: '#8d8399', pipe: '#c74f4f', stone: '#857b94', brick: '#7a6f8a', cloud: '#352844' },
  bonus:   { sky: ['#3a1f52', '#4a2866', '#5a327a', '#6a3d8e'], hill: ['#4a2866', '#40225a'], top: '#ffc02e', top2: '#fff2a8', topd: '#d98a14', dirt: '#a8588f', dirt2: '#82406f', dirt3: '#c97ab0', pipe: '#36b0a0', stone: '#c5a883', brick: '#e08a55', cloud: '#5a327a' }
};
const tcache = {};
function tiles(th) {
  if (tcache[th]) return tcache[th]; const c = TH[th], o = tcache[th] = {}; const N = (fn) => mk(16, 16, fn, false);
  const dirt = (R, s) => { R(0, 0, 16, 16, c.dirt); const pts = [[2, 3], [10, 1], [6, 8], [13, 10], [1, 12], [9, 13]]; pts.forEach(([x, y], i) => { const X = (x + s * 5) % 14; R(X, y, 3, 2, i % 2 ? c.dirt2 : c.dirt3); R(X + (i % 2), y + 1, 1, 1, i % 2 ? c.dirt3 : c.dirt2); }); };
  o.dirt = [0, 1, 2].map(s => N(R => dirt(R, s)));
  o.top = [0, 1, 2].map(s => N(R => { dirt(R, s); R(0, 0, 16, 5, c.top); R(0, 0, 16, 2, c.top2); [[0, 5, 3], [5, 5, 2], [9, 6, 3], [13, 5, 2]].forEach(([x, y, w], i) => R((x + s * 3) % 14, 5, w, i % 2 ? 1 : 3, c.top)); for (let x = 0; x < 16; x += 2) R(x, 4 + ((x + s) % 3), 1, 1, c.topd); }));
  if (th === 'castle') { o.dirt = [0, 1, 2].map(s => N(R => { R(0, 0, 16, 16, c.dirt); R(0, 7, 16, 1, c.dirt2); R(0, 15, 16, 1, c.dirt2); R(7, 0, 1, 7, c.dirt2); R(3 + s * 4, 8, 1, 7, c.dirt2); R(0, 0, 16, 1, c.dirt3); R(0, 8, 16, 1, c.dirt3); })); o.top = [0, 1, 2].map(s => N(R => { R.g.drawImage(o.dirt[s], 0, 0); R(0, 0, 16, 3, c.top); R(0, 0, 16, 1, c.top2); R(0, 3, 16, 1, OUT); })); }
  o.ceil = N(R => { R(0, 0, 16, 16, shade(c.dirt, 0.85)); R(1, 1, 14, 14, c.dirt); R(1, 1, 14, 2, c.dirt3); R(1, 13, 14, 2, c.dirt2); R(5, 6, 3, 2, c.dirt2); R(10, 9, 3, 2, c.dirt3); });
  o.brick = N(R => { const a = c.brick, d = shade(a, 0.62), l = shade(a, 1.28); R(0, 0, 16, 16, d); [[0, 0, 7], [8, 0, 8], [0, 5, 3], [4, 5, 7], [12, 5, 4], [0, 10, 7], [8, 10, 8]].forEach(([x, y, w]) => { R(x, y, w, 4, a); R(x, y, w, 1, l); }); R(0, 15, 16, 1, OUT); });
  o.q = [0, 1, 2].map(k => N(R => { const a = ['#ffb92e', '#ffc94f', '#ffdb7d'][k]; R(0, 0, 16, 16, '#8a4b10'); R(1, 1, 14, 14, a); R(1, 1, 14, 1, '#fff2a8'); R(1, 1, 1, 14, '#fff2a8'); R(14, 2, 1, 13, '#d98a14'); R(2, 14, 13, 1, '#d98a14'); [[3, 3], [12, 3], [3, 12], [12, 12]].forEach(([x, y]) => R(x, y, 1, 1, '#8a4b10')); const Q = (x, y, w, h) => { R(x + 1, y + 1, w, h, '#a35a10'); }; const P = [[5, 4, 6, 2], [9, 5, 2, 3], [7, 7, 3, 2], [7, 8, 2, 2], [7, 11, 2, 2]]; P.forEach(p => Q(...p)); P.forEach(p => R(...p, '#ffffff')); }));
  o.used = N(R => { R(0, 0, 16, 16, OUT); R(1, 1, 14, 14, '#a58668'); R(1, 1, 14, 1, '#c5a883'); R(2, 14, 13, 1, '#7a5f47'); [[3, 3], [12, 3], [3, 12], [12, 12]].forEach(([x, y]) => R(x, y, 1, 1, OUT)); });
  o.stone = N(R => { const a = c.stone; R(0, 0, 16, 16, shade(a, 0.55)); R(0, 0, 15, 15, shade(a, 1.25)); R(1, 1, 14, 14, shade(a, 0.75)); R(2, 2, 12, 12, a); R(3, 3, 4, 1, shade(a, 1.2)); });
  o.bridge = N(R => { R(0, 0, 16, 7, '#a8693a'); R(0, 0, 16, 2, '#d59c62'); R(7, 0, 1, 7, '#6b4423'); R(15, 0, 1, 7, '#6b4423'); R(0, 7, 16, 1, OUT); R(3, 3, 1, 2, '#6b4423'); R(11, 3, 1, 2, '#6b4423'); });
  o.cannon = N(R => { R(0, 0, 16, 16, OUT); R(1, 0, 14, 16, '#4a4f70'); R(3, 0, 2, 16, '#7a82ab'); R(12, 0, 2, 16, '#353954'); R(1, 14, 14, 1, OUT); }); o.cannonTop = N(R => { R(0, 0, 16, 16, OUT); R(1, 1, 14, 14, '#4a4f70'); R(2, 1, 12, 2, '#7a82ab'); R(4, 4, 8, 8, OUT); R(5, 5, 6, 6, '#ff8b2e'); R(6, 6, 2, 2, '#ffd9a0'); });
  // 토관 (가로 32)
  const pc = c.pipe, bands = (R, x, w, y, h) => { R(x, y, w, h, OUT); const W = w - 2; [[0, 0.12, 0.8], [0.12, 0.3, 1.35], [0.3, 0.6, 1.08], [0.6, 0.85, 0.85], [0.85, 1, 0.62]].forEach(([a, b, k]) => { const xa = Math.round(a * W), xb = Math.round(b * W); R(x + 1 + xa, y, xb - xa, h, shade(pc, k)); }); R(x + 1 + Math.round(W * 0.17), y, 1, h, '#ffffff'); };
  o.pipeTop = mk(32, 16, R => { bands(R, 0, 32, 0, 14); R(0, 0, 32, 1, OUT); R(1, 1, 30, 1, shade(pc, 1.4)); R(0, 12, 32, 1, OUT); bands(R, 2, 28, 13, 3); }, false); o.pipe = mk(32, 16, R => bands(R, 2, 28, 0, 16), false);
  // 얇은 발판: 하늘은 구름, 나머지는 나무
  const semi = k => N(R => { if (th === 'sky') { R(k === 0 ? 2 : 0, 1, k === 0 ? 14 : k === 2 ? 14 : 16, 9, '#fff'); if (k === 0) R(0, 3, 3, 5, '#fff'); if (k === 2) R(13, 3, 3, 5, '#fff'); R(k === 0 ? 2 : 0, 8, k === 1 ? 16 : 14, 3, '#cfe6f7'); R(3, 11, 9, 1, '#a9cfe9'); R(k === 0 ? 2 : 0, 0, k === 1 ? 16 : 14, 1, '#7fb6dd'); } else { R(0, 0, 16, 8, OUT); R(k === 0 ? 1 : 0, 1, k === 1 ? 16 : 15, 6, '#b9824c'); R(k === 0 ? 1 : 0, 1, k === 1 ? 16 : 15, 2, '#e0b077'); R(5, 4, 4, 1, '#8a5a2e'); } });
  o.semi = [0, 1, 2].map(semi); return o;
}
window.Sprites = { S, TH, KIDS, build, tiles, shade, mk, pair, OUT };
})();
