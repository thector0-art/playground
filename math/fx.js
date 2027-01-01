/* 맞혔을 때의 화면 효과: 답에서 터지는 불꽃, 점수가 날아가는 별, 연속 정답 표시, 다 풀었을 때 색종이.
   한 장의 그림판에 그리고, 끝나면 쉰다. 움직임 줄이기를 켠 기기에서는 글자만 보여 준다 */
window.Fx = (() => {
  'use strict';
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, R = Math.random, PI = Math.PI;
  const COL = { siwoo: ['#ffd34d', '#5aa9ff', '#ff6b4a', '#8f7bff', '#ffffff'], yeonwoo: ['#ffb224', '#2f8fe8', '#3fbf72', '#ff6b6b', '#ffffff'], rinwoo: ['#ff8fb1', '#ffd34d', '#8fd8a8', '#c9a5ff', '#ffffff'] };
  /* 조각 모양: 시우 별, 연우 톱니와 번개, 린우 꽃잎과 하트. 크기 1짜리로 그린다 */
  const star = (x, n, r) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * PI / n - PI / 2, q = i % 2 ? r : 1; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fill(); };
  const SH = {
    star: x => star(x, 5, .48), spark: x => star(x, 4, .3), ring: x => { x.lineWidth = .35; x.strokeStyle = x.fillStyle; x.beginPath(); x.arc(0, 0, .75, 0, 7); x.stroke(); },
    gear: x => { star(x, 8, .74); const f = x.globalCompositeOperation; x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(0, 0, .32, 0, 7); x.fill(); x.globalCompositeOperation = f; },
    bolt: x => { x.beginPath(); [[.25, -1], [-.6, .15], [-.05, .15], [-.25, 1], [.6, -.2], [.05, -.2]].forEach(p => x.lineTo(...p)); x.closePath(); x.fill(); },
    heart: x => { x.beginPath(); x.moveTo(0, .95); x.bezierCurveTo(-1.5, 0, -.9, -1.1, 0, -.4); x.bezierCurveTo(.9, -1.1, 1.5, 0, 0, .95); x.fill(); }, petal: x => { for (let i = 0; i < 5; i++) { x.rotate(PI * .4); x.beginPath(); x.ellipse(0, -.56, .36, .46, 0, 0, 7); x.fill(); } x.fillStyle = '#fff3b0'; x.beginPath(); x.arc(0, 0, .27, 0, 7); x.fill(); },
    strip: x => x.fillRect(-.45, -1, .9, 2), dot: x => { x.beginPath(); x.arc(0, 0, .7, 0, 7); x.fill(); } };
  const KIND = { siwoo: ['star', 'spark', 'ring', 'star'], yeonwoo: ['gear', 'bolt', 'dot', 'star'], rinwoo: ['petal', 'heart', 'spark', 'petal'] };
  let cv = null, x = null, list = [], run = 0, last = 0;
  function board() { if (!cv) { cv = document.createElement('canvas'); cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); x = cv.getContext('2d'); } const r = Math.min(devicePixelRatio || 1, 1.5); if (cv.width !== innerWidth * r | 0 || cv.height !== innerHeight * r | 0) { cv.width = innerWidth * r; cv.height = innerHeight * r; } cv.r = r; }
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; x.setTransform(cv.r, 0, 0, cv.r, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight); list = list.filter(p => { p.t += dt; if (p.t < 0) return true; if (p.t > p.life) { if (p.done) p.done(); return false; } p.step(p, dt); return true; }); if (list.length) run = requestAnimationFrame(loop); else { run = 0; x.clearRect(0, 0, innerWidth, innerHeight); } }
  const go = () => { if (!run) { last = performance.now(); run = requestAnimationFrame(loop); } };
  const draw = (k, c, px, py, s, a, al, sx) => { x.save(); x.globalAlpha = al; x.translate(px, py); x.rotate(a); x.scale(s * (sx === undefined ? 1 : sx), s); x.fillStyle = c; SH[k](x); x.restore(); };
  const bit = (o) => list.push(Object.assign({ t: 0, life: 1, vx: 0, vy: 0, g: 900, drag: 1.6, a: R() * 6, w: (R() - .5) * 12, s: 10, step(p, dt) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; const u = p.t / p.life; draw(p.k, p.c, p.x, p.y, p.s * Math.min(1, p.t * 14), p.a, u > .7 ? (1 - u) / .3 : 1, p.flip ? Math.cos(p.t * p.flip) : 1); } }, o));
  const wave = (X, Y, c, r1, w, d) => list.push({ t: -(d || 0), life: .55, step(p) { const u = p.t / p.life, e = 1 - (1 - u) ** 3; x.globalAlpha = 1 - u; x.strokeStyle = c; x.lineWidth = w * (1 - u) + .5; x.beginPath(); x.arc(X, Y, 14 + r1 * e, 0, 7); x.stroke(); x.globalAlpha = 1; } });
  const rays = (X, Y, c, n, r1) => list.push({ t: 0, life: .5, step(p) { const u = p.t / p.life, e = 1 - (1 - u) ** 2; x.globalAlpha = 1 - u * u; x.strokeStyle = c; x.lineCap = 'round'; x.lineWidth = 7 * (1 - u) + 1; for (let i = 0; i < n; i++) { const a = i * PI * 2 / n + .2; x.beginPath(); x.moveTo(X + Math.cos(a) * r1 * e * .62, Y + Math.sin(a) * r1 * e * .62); x.lineTo(X + Math.cos(a) * r1 * e, Y + Math.sin(a) * r1 * e); x.stroke(); } x.globalAlpha = 1; } });
  const any = a => a[R() * a.length | 0];
  function burst(k, X, Y, n, v) { for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + R() * .5, q = v * (.45 + R() * .75); bit({ x: X, y: Y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * .28, k: any(KIND[k]), c: any(COL[k]), s: 9 + R() * 10, life: .8 + R() * .5, drag: 2.4 }); } }
  function cannon(k, n) { for (const s of [1, -1]) for (let i = 0; i < n; i++) { const a = -PI / 2 + s * (.18 + R() * .5), v = innerHeight * (1.05 + R() * .75); bit({ t: -R() * .25, x: s > 0 ? -10 : innerWidth + 10, y: innerHeight * .92, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: innerHeight * .95, drag: 1.1, k: i % 3 ? 'strip' : any(KIND[k]), c: any(COL[k].slice(0, 4)), s: 7 + R() * 7, life: 2 + R() * .9, flip: i % 3 ? 6 + R() * 8 : 0 }); } }
  function rain(k, n) { for (let i = 0; i < n; i++) bit({ t: -R() * 1.8, x: R() * innerWidth, y: -20, vx: (R() - .5) * 90, vy: 90 + R() * 90, g: 110, drag: .5, k: i % 4 ? 'strip' : any(KIND[k]), c: any(COL[k].slice(0, 4)), s: 7 + R() * 8, life: 3.2 + R() * 1.4, flip: i % 4 ? 4 + R() * 7 : 0 }); }
  const mid = e => { const b = e && e.getBoundingClientRect(); return b && b.width ? [b.left + b.width / 2, b.top + b.height / 2, b] : [innerWidth / 2, innerHeight / 2]; };
  const S = {};
  /* 맞힘: from에서 터지고 점수 별이 to로 날아간다. combo는 한 번에 맞힌 문제가 이어진 수 */
  S.ok = (k, from, to, combo, pts) => {
    const old = document.querySelector('.combo'); if (old) old.remove();
    const lv = combo >= 10 ? 4 : combo >= 5 ? 3 : combo >= 3 ? 2 : combo >= 2 ? 1 : 0;
    const d = document.createElement('div'); d.className = `combo k-${k} lv${lv}`; d.setAttribute('aria-hidden', 'true'); d.innerHTML = `<b>${lv ? `<i>${combo}</i>문제 연속` : '정답'}</b>${pts ? `<span>+${pts}점</span>` : ''}`; document.body.append(d); setTimeout(() => d.remove(), lv ? 2100 : 1500);
    if (calm()) return; board(); const [X, Y] = mid(from), c = COL[k]; wave(X, Y, c[0], 120 + lv * 34, 12); wave(X, Y, c[1], 190 + lv * 50, 7, .09); rays(X, Y, c[0], 12, 130 + lv * 24); burst(k, X, Y, 20 + lv * 10, 440 + lv * 90); if (lv >= 2) cannon(k, 16 + lv * 9);
    const [tx, ty] = mid(to), n = Math.min(10, 5 + lv); for (let i = 0; i < n; i++) { const mx = (X + tx) / 2 + (R() - .5) * 260, my = Math.min(Y, ty) - 60 - R() * 130; list.push({ t: -.22 - i * .055, life: .62, step(p) { const u = p.t / p.life, e = u * u * (3 - 2 * u), q = 1 - e; draw('star', '#ffcf3f', q * q * X + 2 * q * e * mx + e * e * tx, q * q * Y + 2 * q * e * my + e * e * ty, 15 - 5 * u, p.t * 9, 1); }, done: i ? null : () => { if (to && to.isConnected) { to.classList.remove('hit'); void to.offsetWidth; to.classList.add('hit'); } wave(tx, ty, '#ffcf3f', 46, 6); } }); } go();
  };
  S.end = (k, great) => { if (calm()) return; board(); cannon(k, great ? 46 : 28); rain(k, great ? 110 : 60); go(); };
  S.buy = (k, e) => { if (calm()) return; board(); const [X, Y] = mid(e); wave(X, Y, '#ffcf3f', 240, 12); rays(X, Y, '#ffe9a8', 14, 260); burst(k, X, Y, 44, 620); go(); };
  /* 숫자가 차오르는 표시 */
  S.count = (e, to, ms, tick) => { if (calm() || !e) { if (e) e.textContent = to; return; } const t0 = performance.now(); let old = -1; const f = t => { if (!e.isConnected) return; const u = Math.min(1, (t - t0) / ms), v = Math.round(to * (1 - (1 - u) ** 3)); if (v !== old) { e.textContent = v; if (tick && Math.floor(v * 24 / to) !== Math.floor(old * 24 / to)) tick(); old = v; } if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  S.stop = () => { list = []; const o = document.querySelector('.combo'); if (o) o.remove(); };
  return S;
})();
