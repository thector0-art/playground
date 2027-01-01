/* 효과음: 소리 파일 없이 그 자리에서 만든다. 시우는 우주 신호, 연우는 로봇 실로폰, 린우는 요정 방울 */
window.Sfx = (() => {
  'use strict';
  let ctx = null, out = null; const S = { on: true };
  const wake = () => { try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); const c = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = .5; out.connect(c); c.connect(ctx.destination); } if (ctx.state !== 'running') ctx.resume(); } catch (e) { ctx = null; } return ctx; };
  for (const k of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, wake, { capture: true, passive: true });
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  /* 한 음: 시각, 높이(미디 번호), 길이, 크기, 배음 [[배수, 크기, 줄어드는 빠르기]...], 미끄러질 끝 높이 */
  function note(t, m, d, v, parts, to) { for (const [r, a, q] of parts) { const o = ctx.createOscillator(), g = ctx.createGain(), L = d / q; o.frequency.setValueAtTime(hz(m) * r, t); if (to !== undefined) o.frequency.exponentialRampToValueAtTime(hz(to) * r, t + d * .8); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + L); o.connect(g); g.connect(out); o.start(t); o.stop(t + L + .05); } }
  const BELL = [[1, .5, 1], [2.76, .18, 1.9], [5.4, .07, 3.2], [2, .12, 1.4]], XYLO = [[1, .6, 1.5], [3.93, .2, 4], [9.2, .05, 7]], STAR = [[1, .42, 1], [2, .16, 1.3], [3, .09, 1.8], [1.004, .25, 1.1]], SOFT = [[1, .5, 1], [2, .07, 1.6]];
  const V = {
    siwoo: { p: STAR, ok: [[0, 76], [.09, 79], [.18, 83], [.27, 88]], end: [[0, 64], [.14, 71], [.28, 76], [.42, 79], [.56, 83], [.74, 88], [.74, 83], [.74, 76]], len: .8 },
    yeonwoo: { p: XYLO, ok: [[0, 72], [.1, 76], [.2, 79], [.32, 84]], end: [[0, 72], [.12, 72], [.24, 76], [.36, 79], [.54, 76], [.66, 79], [.84, 84], [.84, 76], [.84, 72]], len: .9 },
    rinwoo: { p: BELL, ok: [[0, 84], [.12, 88], [.26, 91], [.34, 96]], end: [[0, 79], [.15, 84], [.3, 88], [.45, 91], [.62, 88], [.78, 96], [.78, 91], [.78, 84]], len: 1 }
  };
  const play = f => { if (!S.on || !wake()) return 0; const t = ctx.currentTime + .02; return f(t); };
  /* 돌려주는 값은 소리가 이어지는 초. 읽어 주기는 그만큼 기다렸다가 시작한다 */
  S.ok = (k, run) => play(t => { const v = V[k], n = Math.min(10, run || 1), up = Math.min(7, n - 1); v.ok.forEach(([d, m], i) => note(t + d, m + up, v.len, .5 + i * .05, v.p)); if (n < 3) return .75;
    /* 이어서 맞힐수록 음이 높아지고, 3문제부터는 반짝이는 꼬리가 붙는다 */ const e = .42, k2 = n >= 5 ? 7 : 4; for (let i = 0; i < k2; i++) note(t + e + i * .055, 84 + up + [0, 4, 7, 12, 16, 19, 24][i], .5, .22, BELL); if (n >= 5) { note(t + e, 48 + up, .7, .5, SOFT); note(t + e, 60 + up, .7, .3, SOFT); } return n >= 5 ? 1.15 : .95; });
  S.coin = i => play(t => { note(t, 88 + (i || 0) * 2, .1, .16, BELL); return 0; });
  S.rank = n => play(t => { (n === 1 ? [[0, 72], [.14, 72], [.28, 72], [.42, 79], [.72, 76], [.86, 79], [1, 84]] : [[0, 72], [.16, 76], [.32, 79]]).forEach(([d, m]) => { note(t + d, m, .6, .34, XYLO); note(t + d, m - 12, .5, .22, SOFT); }); return n === 1 ? 1.5 : .8; });
  /* 틀렸을 때는 혼내는 소리 대신 부드럽게 갸우뚱하는 두 음 */
  S.hint = k => play(t => { const b = k === 'siwoo' ? 62 : 67; note(t, b, .28, .6, SOFT, b + .6); note(t + .2, b - 4, .42, .6, SOFT, b - 4.6); return .6; });
  S.no = k => play(t => { const b = k === 'siwoo' ? 60 : 65; note(t, b, .26, .55, SOFT); note(t + .18, b - 2, .26, .55, SOFT); note(t + .36, b - 5, .5, .55, SOFT, b - 5.4); return .85; });
  S.end = k => play(t => { const v = V[k]; v.end.forEach(([d, m]) => note(t + d, m, v.len * 1.5, .42, v.p)); return 1.6; });
  S.buy = () => play(t => { note(t, 88, .12, .4, BELL); note(t + .08, 93, .7, .45, BELL); note(t + .2, 100, .6, .25, BELL); return .6; });
  S.tap = () => play(t => { note(t, 84, .06, .22, SOFT); return 0; });
  /* 연필 소리: 종이에 스치는 잡음. 빨리 그을수록 커지고 밝아지며, 멈추면 바로 잦아든다 */
  S.penOn = true; let pen = null;
  function paper() { const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let lp = 0, rough = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; lp += (w - lp) * .55; if (i % 90 === 0) rough = .45 + Math.random() * .55; d[i] = lp * rough; } const s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; s.loop = true; hp.type = 'highpass'; hp.frequency.value = 900; bp.type = 'bandpass'; bp.Q.value = .8; g.gain.value = 0; s.connect(hp); hp.connect(bp); bp.connect(g); g.connect(out); s.start(); return { bp, g, c: ctx }; }
  /* px: 움직인 거리, ms: 걸린 시간 */
  S.rub = (px, ms, soft) => { if (!S.penOn || !wake()) return; if (!pen || pen.c !== ctx) pen = paper(); const v = Math.min(1, px / Math.max(6, ms) / 1.6), t = ctx.currentTime, g = pen.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime((.1 + .55 * v) * (soft ? .6 : 1), t, .018); g.setTargetAtTime(0, t + .07, .045); pen.bp.frequency.setTargetAtTime((soft ? 1300 : 2300) + 2200 * v, t, .03); };
  S.lift = () => { if (pen) { const t = ctx.currentTime, g = pen.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, .02); } };
  S.ctx = wake; S.out = () => out;
  return S;
})();
