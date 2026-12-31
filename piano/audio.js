// 피아노 타자 극장: 소리. 녹음 파일 없이 피아노, 베이스, 드럼을 게임이 직접 만들어요.
window.Sound = (() => {
  let ctx = null, out, wet, on = true; const bank = new Map();
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC({ latencyHint: 'interactive' });
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.release.value = .2; comp.connect(ctx.destination);
    out = ctx.createGain(); out.gain.value = on ? .8 : 0; out.connect(comp);
    // 작은 공연장 울림
    const n = ctx.sampleRate * 1.6 | 0, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { lp += (Math.random() * 2 - 1 - lp) * .35; d[i] = lp * Math.pow(1 - i / n, 3.2); } }
    const rev = ctx.createConvolver(); rev.buffer = b; wet = ctx.createGain(); wet.gain.value = .22; wet.connect(rev); rev.connect(out);
    let i = 40; const warm = () => { if (i <= 88) { sample(i); i += 3; setTimeout(warm, 16); } }; setTimeout(warm, 30);
    if (ctx.state === 'suspended') ctx.resume();
  }
  // 피아노 한 음: 배음마다 다르게 사라지고, 두 줄이 살짝 어긋나고, 해머 소리가 섞여요
  function sample(m) {
    if (bank.has(m)) return bank.get(m);
    const sr = ctx.sampleRate, f = 440 * 2 ** ((m - 69) / 12), len = m < 55 ? 3.2 : m < 72 ? 2.6 : 1.9, n = sr * len | 0, buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0), B = .00035 * 2 ** ((m - 60) / 18), H = Math.min(m < 60 ? 14 : 9, Math.floor(9000 / f));
    for (let h = 1; h <= H; h++) {
      const fh = f * h * Math.sqrt(1 + B * h * h), amp = (h === 1 ? 1 : .75 / h ** 1.25) * (h === 7 ? .3 : 1), dec = (.9 + h * .55) * 2 ** ((m - 60) / 20);
      for (const [det, g] of [[1, .6], [1.0006, .4]]) {
        const w = 2 * Math.PI * fh * det / sr, k = 2 * Math.cos(w); let y1 = Math.sin(-w), y2 = Math.sin(-2 * w), e = amp * g, q = Math.exp(-dec / sr); if (fh > sr / 2.2) continue;
        for (let i = 0; i < n; i++) { const y = k * y1 - y2; y2 = y1; y1 = y; d[i] += y * e; e *= q; }
      }
    }
    let lp = 0; const at = sr * .003, ham = sr * .03 | 0; for (let i = 0; i < ham; i++) { lp += (Math.random() * 2 - 1 - lp) * .25; d[i] += lp * .35 * (1 - i / ham); }
    let pk = 0; for (let i = 0; i < n; i++) { if (i < at) d[i] *= i / at; if (i > n - 2000) d[i] *= (n - i) / 2000; pk = Math.max(pk, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] /= pk;
    bank.set(m, buf); return buf;
  }
  function piano(m, when = 0, vel = .7, dur = 1.5) {
    if (!ctx || !on) return; const base = Math.min(88, Math.max(40, 40 + Math.round((m - 40) / 3) * 3)), t = Math.max(ctx.currentTime, when), s = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    s.buffer = sample(base); s.playbackRate.value = 2 ** ((m - base) / 12); lp.type = 'lowpass'; lp.frequency.value = 1200 + vel * 7000; g.gain.setValueAtTime(vel * .5, t); const end = t + Math.max(.35, dur); g.gain.setTargetAtTime(0, end, .12);
    s.connect(lp); lp.connect(g); g.connect(out); g.connect(wet); s.start(t); s.stop(end + .9);
  }
  function osc(type, f, when, dur, vel, f2) { if (!ctx || !on) return; const t = Math.max(ctx.currentTime, when), o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02); }
  let nz; function noise(when, dur, vel, hp) { if (!ctx || !on) return; if (!nz) { nz = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const t = Math.max(ctx.currentTime, when), s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = nz; f.type = 'highpass'; f.frequency.value = hp; g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + .02); }
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const play = (e, when) => { const v = e.v; if (e.k === 'p') e.p.forEach(m => piano(m, when, v, e.d)); else if (e.k === 'b') osc('triangle', hz(e.p[0]), when, Math.max(.2, e.d), v * .5); else if (e.k === 'q') osc('square', hz(e.p[0]), when, .14, v * .16); else if (e.k === 'kick') osc('sine', 130, when, .16, .5, 45); else if (e.k === 'snare') { noise(when, .13, .2, 1500); osc('triangle', 190, when, .08, .16, 120); } else if (e.k === 'hat') noise(when, .035, .07, 7500); };
  // 화음 목록 → 반주
  const N = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  function backing(chords, st, bar) {
    const ev = []; for (const c of chords) {
      const k = /^([A-G]#?)(m?)$/.exec(c.name), r = N.indexOf(k[1]), bass = r + (r > 7 ? 24 : 36) + 0, up = [r, r + (k[2] ? 3 : 4), r + 7].map(x => { let m = 48 + x % 12; if (m < 52) m += 12; return m; }).sort((a, b) => a - b);
      const add = (o, k2, p, d, v) => { if (o < c.d - 1e-6) ev.push({ t: c.t + o, k: k2, p, d, v }); }, n = c.d;
      if (st === 'waltz') for (let o = 0; o < n; o += bar === 4.5 ? 1.5 : 3) { add(o, 'p', [bass], 1, .42); add(o + 1, 'p', up, .4, .2); add(o + 2, 'p', up, .4, .2); }
      else if (st === 'march') { const s = bar === 4.5 ? 1.5 : 1; for (let o = 0, i = 0; o < n; o += s, i++) i % 2 ? add(o, 'p', up, .4, .23) : add(o, 'p', [bass], .6, .42); }
      else if (st === 'arp') { const s = bar < 2 ? .25 : .5, pat = [[bass], [up[0]], [up[1]], [up[2]], [up[1]], [up[2]], [up[1]], [up[0]]]; for (let o = 0, i = 0; o < n; o += s, i++) add(o, 'p', pat[i % 8], .9, i % 8 ? .2 : .36); }
      else if (st === 'soft') { add(0, 'p', [bass, bass + 12], n, .36); add(Math.min(1, n / 2), 'p', up, n, .2); if (n > 3) add(3, 'p', [up[1], up[2]], 1, .16); }
      else if (st === 'rag') for (let o = 0, i = 0; o < n; o += .5, i++) i % 2 ? add(o, 'p', up, .25, .22) : add(o, 'p', [i % 4 ? bass + 7 : bass, (i % 4 ? bass + 7 : bass) + 12], .4, .36);
      else if (st === 'pop') { for (let o = 0; o < n; o += 1) { add(o, 'b', [bass], .5, .6); add(o + .5, 'b', [bass + 12], .3, .4); add(o + .5, 'p', up, .4, .24); add(o + .5, 'hat'); add(o, (c.t + o) % 2 ? 'snare' : 'kick'); } add(0, 'p', up, 1, .24); }
      else if (st === 'jig') for (let o = 0; o < n; o += 1.5) { add(o, 'p', [bass, bass + 12], .5, .4); add(o + .5, 'p', up, .3, .16); add(o + 1, 'p', up, .3, .22); add(o, 'kick'); add(o + 1, 'hat'); }
      else if (st === 'dance') { for (let o = 0; o < n; o += .5) { const b = Math.round((c.t + o) * 2) % 8; if (b % 2 === 0) add(o, 'kick'); else { add(o, 'hat'); add(o, 'b', [bass + 12], .4, .55); } if (b % 4 === 2) add(o, 'snare'); if (b === 0 || b === 3 || b === 6) add(o, 'p', up, .35, .26); } add(0, 'b', [bass], .5, .5); }
      else if (st === 'epic') { for (let o = 0; o < n; o += .5) { const b = Math.round((c.t + o) * 2) % 8; add(o, 'p', [b % 4 ? bass : bass - 12 < 28 ? bass : bass - 12], .3, b % 4 ? .2 : .4); if (b === 0 || b === 3 || b === 4) add(o, 'kick'); if (b === 2 || b === 6) add(o, 'snare'); } add(0, 'p', up, n, .26); }
      else if (st === 'chip') for (let o = 0, i = 0; o < n; o += .5, i++) { add(o, 'q', [up[i % 3]], .2, .5); if (i % 2 === 0) { add(o, 'b', [bass + 12], .4, .6); add(o, (c.t + o) % 2 ? 'snare' : 'kick'); } else add(o, 'hat'); }
    } return ev.sort((a, b) => a.t - b.t);
  }
  // 내 음원 틀기: 기기에서 고른 음악을 원하는 자리부터 틀고 멈춰요
  let tr = null;
  const trackStop = (f = .05) => { if (!tr) return; const { s, g } = tr, t = ctx.currentTime; tr = null; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + f); s.stop(t + f + .02); };
  const track = { play(buf, at) { trackStop(); if (!ctx) return; const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + .02; s.buffer = buf; s.connect(g); g.connect(out); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.75, t + .03); s.start(t, Math.max(0, at)); tr = { s, g, t, at }; }, stop: trackStop, get on() { return !!tr; }, get pos() { return tr ? tr.at + Math.max(0, ctx.currentTime - tr.t) : 0; } };
  return { track, get ctx() { init(); return ctx; }, init, piano, play, backing, tick: (when, hi) => osc('square', hi ? 1500 : 1000, when, .05, hi ? .22 : .13), now: () => ctx ? ctx.currentTime : 0, get on() { return on; }, set on(v) { on = v; if (out) out.gain.value = v ? .8 : 0; }, clap() { for (let i = 0; i < 46; i++) noise((ctx ? ctx.currentTime : 0) + .05 + Math.random() * 1.7, .04, .05 + Math.random() * .07, 1100 + Math.random() * 900); }, hush() { if (!ctx) return; trackStop(); const g = out.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(0, t); g.setValueAtTime(on ? .8 : 0, t + .35); } };
})();
