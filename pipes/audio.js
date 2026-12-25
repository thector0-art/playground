// 소리: 악기를 직접 합성해 여러 악기가 함께 연주한다 (새로 지은 곡, 녹음 파일 없음)
(() => {
'use strict';
const SR = 32000, A = window.Sound = { on: true }; let ac = null, master, mus, sfx, rev, echo, timer = 0, song = null, name = '', step = 0, next = 0, rate = 1; const bank = new Map();
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; };
const hz = m => 440 * 2 ** ((m - 69) / 12);
const chord = c => { const m = /^([A-G][#b]?)(m7|maj7|m|7|dim|sus)?$/.exec(c), r = midi(m[1] + '3'); return [r, ...({ m: [3, 7], 7: [4, 7, 10], m7: [3, 7, 10], maj7: [4, 7, 11], dim: [3, 6], sus: [5, 7] }[m[2]] || [4, 7]).map(i => r + i)]; };

// ---- 악기 합성 ----
const TN = 2048, tables = {};
function table(k, amps) { if (tables[k]) return tables[k]; const t = new Float32Array(TN + 1); amps.forEach((a, i) => { if (a) for (let j = 0; j <= TN; j++) t[j] += a * Math.sin(2 * Math.PI * (i + 1) * j / TN + i * i * 0.7); }); let m = 0; for (const v of t) m = Math.max(m, Math.abs(v)); for (let j = 0; j <= TN; j++) t[j] /= m; return tables[k] = t; }
const saw = (n, p) => Array.from({ length: n }, (_, i) => 1 / (i + 1) ** p);
function voices(out, f, t, dets, amp, vibR = 0, vibD = 0, vibT = 0.2) { for (const [d, ph] of dets) { let p = ph * TN; const inc = f * 2 ** (d / 1200) / SR * TN; for (let i = 0; i < out.length; i++) { const s = i / SR, v = vibD && s > vibT ? 1 + vibD * Math.sin(2 * Math.PI * vibR * s + ph * 6) * Math.min(1, (s - vibT) * 4) : 1; p += inc * v; while (p >= TN) p -= TN; const k = p | 0; out[i] += (t[k] + (t[k + 1] - t[k]) * (p - k)) * amp; } } }
const env = (o, a, d, sus) => { for (let i = 0; i < o.length; i++) { const s = i / SR; o[i] *= Math.min(1, s / a) * (sus + (1 - sus) * Math.exp(-Math.max(0, s - a) / d)); } };
const INST = {
  flute(f) { const o = new Float32Array(SR * 1.6 | 0); voices(o, f, table('fl', [1, 0.42, 0.16, 0.05, 0.02]), [[0, 0]], 0.8, 5.3, 0.006, 0.16); let n = 0; for (let i = 0; i < o.length; i++) { n = n * 0.8 + (Math.random() - 0.5) * 0.2; o[i] += n * (i < 1600 ? 0.5 : 0.12); } env(o, 0.045, 0.6, 0.75); return o; },
  oboe(f) { const o = new Float32Array(SR * 1.6 | 0); voices(o, f, table('ob', [0.6, 0.9, 1, 0.55, 0.4, 0.3, 0.18, 0.1, 0.06]), [[0, 0], [4, 0.3]], 0.45, 5.6, 0.007, 0.18); env(o, 0.04, 0.5, 0.75); return o; },
  strings(f) { const o = new Float32Array(SR * 2.4 | 0); voices(o, f, table('st', saw(f > 500 ? 8 : 14, 1.45)), [[-9, 0.1], [-3, 0.5], [4, 0.8], [10, 0.3]], 0.26, 5, 0.003, 0.2); env(o, 0.13, 1, 0.85); return o; },
  brass(f) { const n = SR * 1.5 | 0, a = new Float32Array(n), b = new Float32Array(n); voices(a, f, table('b1', saw(12, 0.85)), [[-4, 0], [5, 0.4]], 0.4, 5.2, 0.004, 0.3); voices(b, f, table('b2', saw(5, 1.7)), [[-4, 0], [5, 0.4]], 0.45, 5.2, 0.004, 0.3); for (let i = 0; i < n; i++) { const s = i / SR, k = Math.min(1, s / 0.05) * (0.3 + 0.7 * Math.exp(-s / 0.25)); a[i] = a[i] * k + b[i] * (1 - k); } env(a, 0.025, 0.4, 0.7); return a; },
  choir(f) { const o = new Float32Array(SR * 2.4 | 0), am = Array.from({ length: 14 }, (_, i) => { const h = f * (i + 1); return Math.exp(-(((h - 650) / 320) ** 2)) + 0.6 * Math.exp(-(((h - 1080) / 260) ** 2)) + 0.18 / (i + 1); }); voices(o, f, table('ch' + (f | 0), am), [[-12, 0], [-4, 0.4], [5, 0.7], [13, 0.2]], 0.24, 4.7, 0.005, 0.1); env(o, 0.18, 1, 0.9); return o; },
  organ(f) { const o = new Float32Array(SR * 2.2 | 0); voices(o, f, table('or', [1, 0.8, 0.5, 0.55, 0, 0.3, 0, 0.35, 0, 0, 0, 0.12, 0, 0, 0, 0.15]), [[-2, 0], [3, 0.5]], 0.38, 6, 0.0015, 0); env(o, 0.02, 1, 0.95); return o; },
  pluck(f) { const n = SR * 1.5 | 0, o = new Float32Array(n), N = Math.max(2, Math.round(SR / f)), b = new Float32Array(N); let l = 0; for (let i = 0; i < N; i++) { l = l * 0.35 + (Math.random() * 2 - 1) * 0.65; b[i] = l; } const dk = Math.pow(0.0015, 1 / (f * 1.7)); for (let i = 0, p = 0; i < n; i++) { const q = (p + 1) % N; o[i] = b[p]; b[p] = (b[p] * 0.52 + b[q] * 0.48) * dk; p = q; } env(o, 0.002, 3, 0.7); return o; },
  marimba(f) { const o = new Float32Array(SR * 0.9 | 0); for (let i = 0; i < o.length; i++) { const s = i / SR, w = 2 * Math.PI * f * s; o[i] = 0.8 * Math.sin(w) * Math.exp(-s * 5) + 0.3 * Math.sin(w * 3.93) * Math.exp(-s * 16) + 0.12 * Math.sin(w * 9.2) * Math.exp(-s * 40); } env(o, 0.002, 1, 1); return o; },
  bell(f) { const o = new Float32Array(SR * 1.8 | 0); for (let i = 0; i < o.length; i++) { const s = i / SR, w = 2 * Math.PI * f * s; o[i] = 0.6 * Math.sin(w) * Math.exp(-s * 2.4) + 0.28 * Math.sin(w * 2.002) * Math.exp(-s * 3.4) + 0.2 * Math.sin(w * 4.01) * Math.exp(-s * 6) + 0.1 * Math.sin(w * 6.7) * Math.exp(-s * 12); } env(o, 0.002, 1, 1); return o; },
  bass(f) { const o = new Float32Array(SR * 1.1 | 0); voices(o, f, table('ba', [1, 0.55, 0.3, 0.16, 0.1, 0.05]), [[0, 0.02]], 0.9); for (let i = 0; i < 260; i++) o[i] += (Math.random() - 0.5) * 0.25 * (1 - i / 260); env(o, 0.005, 0.42, 0.28); return o; },
  chip(f) { const o = new Float32Array(SR * 1 | 0); voices(o, f, table('cp', Array.from({ length: f > 700 ? 9 : 15 }, (_, i) => Math.sin(Math.PI * (i + 1) * 0.25) / (i + 1))), [[0, 0]], 0.6, 6, 0.004, 0.14); env(o, 0.004, 0.35, 0.5); return o; }
};
const drum = (len, fn) => { const o = new Float32Array(SR * len | 0); let lp = 0, hp = 0; for (let i = 0; i < o.length; i++) { const n = Math.random() * 2 - 1; lp += (n - lp) * 0.35; hp = n - lp; o[i] = fn(i / SR, n, lp, hp); } return o; };
const DRUM = {
  k: () => { let p = 0; return drum(0.32, (s, n) => { p += 2 * Math.PI * (46 + 110 * Math.exp(-s * 32)) / SR; return Math.sin(p) * Math.exp(-s * 11) * 0.95 + n * 0.25 * Math.exp(-s * 260); }); },
  s: () => drum(0.26, (s, n, lp, hp) => (Math.sin(2 * Math.PI * 190 * s) * 0.45 * Math.exp(-s * 26) + (lp * 0.4 + hp * 0.5) * Math.exp(-s * 17))),
  h: () => drum(0.07, (s, n, lp, hp) => hp * 0.42 * Math.exp(-s * 75)), o: () => drum(0.3, (s, n, lp, hp) => hp * 0.36 * Math.exp(-s * 14)),
  c: () => drum(0.09, (s, n, lp, hp) => hp * 0.3 * Math.sin(Math.min(1, s / 0.035) * Math.PI / 2) * Math.exp(-Math.max(0, s - 0.03) * 60)),
  t: () => drum(0.5, (s, n, lp) => { const f = 92 + 30 * Math.exp(-s * 20); return Math.sin(2 * Math.PI * f * s) * Math.exp(-s * 6) * 0.9 + lp * 0.3 * Math.exp(-s * 50); }),
  d: () => drum(0.28, (s, n, lp) => Math.sin(2 * Math.PI * (230 + 70 * Math.exp(-s * 40)) * s) * Math.exp(-s * 16) * 0.8 + lp * 0.3 * Math.exp(-s * 80)),
  j: () => drum(0.22, (s, n, lp, hp) => (hp * 0.3 + 0.12 * Math.sin(2 * Math.PI * 7100 * s)) * Math.exp(-s * 20)),
  x: () => drum(1.6, (s, n, lp, hp) => (hp * 0.5 + 0.06 * Math.sin(2 * Math.PI * 5230 * s)) * Math.exp(-s * 3))
};
const buf = f => { const b = ac.createBuffer(1, f.length, SR); b.copyToChannel(f, 0); return b; };
function sample(i, m) { const c = Math.round(m / 7) * 7, k = i + c; if (!bank.has(k)) { let f = INST[i](hz(c)), mx = 0; for (const v of f) mx = Math.max(mx, Math.abs(v)); for (let j = 0; j < f.length; j++) f[j] /= mx; bank.set(k, buf(f)); } return [bank.get(k), 2 ** ((m - c) / 12)]; }
function dsample(k) { if (!bank.has(k)) bank.set(k, buf(DRUM[k]())); return bank.get(k); }

// 악기별 크기, 좌우 위치, 울림, 메아리
const MIX = { flute: [0.34, 0, 0.35, 0.22], oboe: [0.26, 0.1, 0.3, 0.15], strings: [0.15, -0.3, 0.45, 0], brass: [0.22, 0.25, 0.25, 0.05], choir: [0.17, 0, 0.6, 0], organ: [0.15, -0.1, 0.5, 0], pluck: [0.3, -0.35, 0.2, 0.08], marimba: [0.36, 0.3, 0.2, 0.08], bell: [0.24, 0.35, 0.45, 0.25], bass: [0.42, 0, 0.03, 0], chip: [0.13, 0, 0.12, 0.2] };
const DMIX = { k: [0.62, 0], s: [0.34, 0.05], h: [0.32, 0.3], o: [0.26, 0.3], c: [0.42, -0.4], t: [0.5, -0.1], d: [0.4, 0.2], j: [0.34, -0.3], x: [0.26, 0.1] };
let strips = new Map();   // 같은 자리·울림을 쓰는 소리는 통로를 함께 쓴다 (기기 부담 줄이기)
function out(node, pan, r, e, dest) {
  const k = pan + '|' + r + '|' + e + '|' + (dest === mus); let n = strips.get(k);
  if (!n) { n = ac.createGain(); let p = n; if (ac.createStereoPanner && pan) { p = ac.createStereoPanner(); p.pan.value = pan; n.connect(p); } p.connect(dest); if (r) { const g = ac.createGain(); g.gain.value = r; p.connect(g); g.connect(rev); } if (e) { const g = ac.createGain(); g.gain.value = e; p.connect(g); g.connect(echo); } strips.set(k, n); }
  node.connect(n);
}
function play1(i, m, t, d, v = 1, pan) { const [b, pr] = sample(i, m), s = ac.createBufferSource(), g = ac.createGain(), M = MIX[i], rel = i === 'strings' || i === 'choir' ? 0.22 : 0.07; s.buffer = b; s.playbackRate.value = pr; const vol = M[0] * v; g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + Math.max(0.03, d - 0.02)); g.gain.linearRampToValueAtTime(0, t + d + rel); s.connect(g); out(g, pan === undefined ? M[1] : pan, M[2], M[3], mus); s.start(t); s.stop(t + d + rel + 0.02); }
function hitD(k, t, v = 1) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = dsample(k); s.playbackRate.value = 0.98 + Math.random() * 0.04; g.gain.value = DMIX[k][0] * v; s.connect(g); out(g, DMIX[k][1], k === 'k' ? 0 : k === 't' || k === 'x' ? 0.4 : 0.1, 0, mus); s.start(t); }

// ---- 악보 ----
// 멜로디는 8분음표 한 칸, '.' 쉼, '-' 이어짐. 화음은 마디마다 하나. mel: 멜로디 악기들, har: 둘째 성부, comp: 반주[악기, 방식], pad: 깔리는 화음, drum: 16칸 두 줄
const SONGS = {
  title: { bpm: 120, bar: 8, parts: {
    A: ['C F F G C F G C', 'G4 . C5 D5 E5 . D5 C5  A4 . C5 A4 G4 - . .  F4 . A4 C5 D5 . C5 A4  B4 C5 D5 B4 G4 - . .  G4 . C5 D5 E5 . G5 E5  F5 . E5 D5 C5 - . A4  D5 . C5 B4 A4 . B4 D5  C5 - . G4 C5 - . .'],
    B: ['Am Em F C Dm G Em G7', 'A5 - G5 E5 C5 . D5 E5  G5 - . E5 B4 - . .  A4 . C5 F5 E5 . D5 C5  E5 - . D5 C5 - G4 -  F5 - E5 F5 A5 . F5 .  G5 - F5 D5 B4 . D5 .  G5 . F#5 G5 B5 - G5 -  F5 . D5 . B4 - . .'] },
    play: [{ p: 'A', mel: ['marimba'], comp: ['pluck', 'strum'], drum: ['j...j...j...j...'] }, { p: 'A', mel: ['flute', 'chip'], har: 'oboe', comp: ['pluck', 'strum'], pad: 'strings', drum: ['k...c...k.k.c...', 'h.h.h.h.h.h.h.h.'] }, { p: 'B', mel: ['oboe', 'strings'], comp: ['pluck', 'arp'], pad: 'strings', drum: ['k...s...k.k.s...', 'j.h.j.h.j.h.j.h.'] }, { p: 'A', mel: ['brass', 'flute'], har: 'strings', comp: ['marimba', 'arp'], pad: 'strings', drum: ['k...s...k.k.s.k.', 'h.hhh.o.h.hhh.o.'] }] },
  spring: { bpm: 160, bar: 8, parts: {
    A: ['C F F G C Am G C', 'C5 . G4 A4 C5 . D5 E5  . D5 C5 . A4 . G4 .  F4 . A4 C5 F5 . E5 D5  . E5 D5 . B4 - . .  C5 . G4 A4 C5 . E5 G5  . E5 A5 . G5 . E5 .  D5 E5 F5 D5 B4 . G4 B4  C5 - . E5 C5 - . .'],
    B: ['F Em Dm G Am F G C', 'A5 . G5 F5 A5 . . F5  G5 . F#5 E5 G5 . . E5  F5 . E5 D5 F5 . A5 F5  G5 - D5 . B4 . G4 .  A4 B4 C5 . E5 . C5 .  F5 . E5 F5 A5 . F5 .  E5 . D5 . B4 C5 D5 B4  C5 - . G4 C5 - . .'],
    C: ['Am Em F C Dm Am Bb G', 'E5 - - C5 A4 - B4 C5  B4 - - G4 E4 - . .  A4 - - F4 C5 - A4 F4  G4 - - . E5 D5 C5 .  D5 - - F5 A5 - G5 F5  E5 - - C5 A4 - . .  Bb4 . D5 . F5 . D5 .  G5 - F5 D5 B4 C5 D5 .'] },
    play: [{ p: 'A', mel: ['flute', 'chip'], comp: ['pluck', 'strum'], drum: ['k...c...k.k.c...', 'h.h.h.h.h.h.h.h.'] }, { p: 'A', mel: ['marimba', 'flute'], har: 'oboe', comp: ['pluck', 'strum'], pad: 'strings', drum: ['k...s...k.k.s...', 'h.h.h.o.h.h.h.o.'] }, { p: 'B', mel: ['oboe', 'chip'], har: 'flute', comp: ['pluck', 'strum'], pad: 'strings', drum: ['k..ks...k.k.s...', 'j.h.j.h.j.h.j.h.'] }, { p: 'C', mel: ['strings', 'flute'], comp: ['bell', 'arp'], pad: 'strings', drum: ['k.......k.......', '....j.......j...'] }, { p: 'A', mel: ['brass', 'marimba'], har: 'strings', comp: ['pluck', 'strum'], pad: 'strings', drum: ['k...s...k.k.s.ss', 'h.hhh.o.h.hhh.o.'] }] },
  desert: { bpm: 138, bar: 8, parts: {
    A: ['Am Am Dm E Am G7 F Am', 'A4 . E5 . F5 E5 D#5 E5  C5 - A4 . B4 C5 B4 .  D5 . A5 . G#5 F5 E5 F5  E5 - . . E5 D5 C5 B4  A4 . C5 E5 A5 . G5 F5  F5 D5 B4 . D5 . G5 .  C5 B4 A4 . F5 E5 D5 C5  A4 - . E4 A4 - . .'],
    B: ['F G Am Am Dm Am E E', 'C5 - - A4 C5 - F5 -  D5 - - B4 D5 - G5 -  E5 - A5 - G5 F5 E5 D5  E5 - - - C5 - A4 -  D5 E5 F5 . A5 . F5 .  E5 . C5 . A4 - . .  B4 C5 D5 C5 B4 . G#4 .  E5 - - - G#5 - B5 -'] },
    play: [{ p: 'A', mel: ['oboe'], comp: ['pluck', 'arp'], drum: ['t..d..d.t.d.d...', 'j.c.j.c.j.c.j.c.'] }, { p: 'A', mel: ['oboe', 'pluck'], har: 'strings', comp: ['pluck', 'arp'], pad: 'strings', drum: ['t..d..d.t.d.d.dd', 'j.c.j.c.j.c.j.c.'] }, { p: 'B', mel: ['strings', 'flute'], har: 'oboe', comp: ['marimba', 'arp'], pad: 'strings', drum: ['k..d..d.k.d.s...', 'j.c.j.c.j.c.j.c.'] }, { p: 'A', mel: ['brass', 'oboe'], har: 'strings', comp: ['pluck', 'strum'], pad: 'strings', drum: ['k..ds.d.k.d.s.dd', 'h.c.h.c.h.c.h.c.'] }] },
  snow: { bpm: 132, bar: 8, parts: {
    A: ['Em D C D Em Am D G', 'E5 . B4 . G5 F#5 E5 .  D5 . A4 . F#5 E5 D5 .  C5 . E5 . G5 . B5 .  A5 - F#5 . D5 - . .  G5 . F#5 E5 B4 . E5 .  C5 D5 E5 . A5 . G5 .  F#5 . E5 D5 C5 . A4 B4  G4 - . D5 G5 - . .'],
    B: ['C G Am Em C G Am D', 'E5 - - - G5 - E5 -  D5 - - - B4 - . .  C5 - - - E5 - C5 -  B4 - - - G4 - . .  E5 - F#5 G5 B5 - G5 -  D5 - E5 F#5 G5 - D5 -  C5 . E5 . A5 . G5 .  F#5 - - - A5 - . .'] },
    play: [{ p: 'A', mel: ['bell'], comp: ['pluck', 'arp'], drum: ['j...j...j...j...'] }, { p: 'A', mel: ['flute', 'bell'], har: 'oboe', comp: ['pluck', 'arp'], pad: 'strings', drum: ['k...c...k...c...', 'j.j.j.j.j.j.j.j.'] }, { p: 'B', mel: ['strings', 'choir'], comp: ['bell', 'arp'], pad: 'choir', drum: ['k.......k.....k.', 'j.j.j.j.j.j.j.j.'] }, { p: 'A', mel: ['brass', 'bell'], har: 'strings', comp: ['marimba', 'arp'], pad: 'strings', drum: ['k...s...k.k.s...', 'j.h.j.h.j.h.j.h.'] }] },
  night: { bpm: 152, bar: 8, parts: {
    A: ['Dm C Bb A Dm F Gm Dm', 'D5 . . A4 D5 . F5 .  E5 D5 C5 . G4 . C5 .  Bb4 . D5 . F5 . Bb5 A5  . G5 E5 . C#5 - . .  D5 . F5 A5 . G5 F5 E5  F5 . C5 . A4 . F4 .  G4 A4 Bb4 D5 G5 . Bb4 .  A4 - . F5 D5 - . .'],
    B: ['Bb C Dm Dm Gm Dm A A', 'D5 - - F5 Bb5 - A5 -  G5 - - E5 C5 - . .  A5 - - F5 D5 - E5 F5  A5 - - - . . . .  Bb5 - A5 G5 D5 - G5 -  A5 - F5 - D5 - . .  C#5 - E5 - A5 - G5 -  E5 - - - C#5 - A4 -'] },
    play: [{ p: 'A', mel: ['strings', 'chip'], comp: ['pluck', 'drive'], bass: 'drive', drum: ['k...s...k.k.s...', 'h.h.h.h.h.h.h.h.'] }, { p: 'A', mel: ['brass', 'chip'], har: 'strings', comp: ['pluck', 'drive'], bass: 'drive', pad: 'strings', drum: ['k..ks..kk.k.s...', 'h.hhh.hhh.hhh.o.'] }, { p: 'B', mel: ['choir', 'flute'], comp: ['bell', 'arp'], bass: 'drive', pad: 'strings', drum: ['k...s...k...s...', 'j.h.j.h.j.h.j.h.'] }, { p: 'B', mel: ['brass', 'strings'], har: 'oboe', comp: ['pluck', 'drive'], bass: 'drive', pad: 'choir', drum: ['k..ks..kk.k.s.ss', 'h.hhh.o.h.hhh.o.'] }] },
  under: { bpm: 116, bar: 8, parts: {
    A: ['Dm Dm Gm Dm Dm F Gm A', 'D4 . F4 . . A4 . G#4  A4 - . . D5 . C5 .  Bb4 . G4 . . Bb4 . A4  F4 - . . . . . .  D4 . F4 . . A4 . C5  A4 - . . C5 . A4 .  Bb4 A4 G4 . D5 . Bb4 .  A4 - . E4 C#4 - . .'],
    B: ['Bb C Dm Dm Bb Gm A A', 'F5 - - D5 Bb4 - . .  E5 - - C5 G4 - . .  F5 - E5 - D5 - A4 -  D5 - - - . . . .  D5 - - F5 Bb5 - A5 -  G5 - - D5 Bb4 - G4 -  A4 . C#5 . E5 . G5 .  E5 - C#5 - A4 - . .'] },
    play: [{ p: 'A', mel: ['marimba'], comp: ['pluck', 'drip'], drum: ['k.......k..k....', '..c...c...c...c.'] }, { p: 'A', mel: ['marimba', 'oboe'], comp: ['bell', 'drip'], pad: 'strings', drum: ['k..k..d.k..k.d..', 'c.c.c.c.c.c.c.c.'] }, { p: 'B', mel: ['flute', 'bell'], comp: ['pluck', 'arp'], pad: 'choir', drum: ['k.......k.......', 'c...c...c...c...'] }] },
  sky: { bpm: 168, bar: 6, parts: {
    A: ['F F G Gm Am F Dm C Bb C F F', 'F5 . C5 A4 C5 F5  A5 - G5 F5 - C5  D5 . B4 G4 B4 D5  G5 - F5 D5 - Bb4  C5 . A4 E4 A4 C5  F5 - E5 C5 - A4  D5 - F5 A5 - F5  G5 - E5 C5 - G4  Bb4 - D5 F5 - D5  E5 - D5 C5 - Bb4  A4 - - F4 - G4  A4 - C5 F5 - -'],
    B: ['Bb Bb F F Gm Gm C C Bb C Am Dm', 'D5 - - F5 - Bb5  A5 - - F5 - D5  C5 - - F5 - A5  C6 - - A5 - F5  Bb5 - A5 G5 - D5  G5 - - Bb4 - D5  E5 - G5 C6 - Bb5  G5 - - E5 - C5  F5 - D5 Bb4 - D5  G5 - E5 C5 - E5  A5 - - E5 - C5  F5 - E5 D5 - -'] },
    play: [{ p: 'A', mel: ['flute'], comp: ['pluck', 'arp'], drum: ['j...j.j.j...'] }, { p: 'A', mel: ['flute', 'strings'], har: 'oboe', comp: ['pluck', 'arp'], pad: 'strings', drum: ['k...c.c.c...', 'j.h.h.j.h.h.'] }, { p: 'B', mel: ['strings', 'bell'], comp: ['pluck', 'arp'], pad: 'choir', drum: ['k.....s.....', 'j.h.h.j.h.h.'] }, { p: 'A', mel: ['brass', 'flute'], har: 'strings', comp: ['marimba', 'arp'], pad: 'strings', drum: ['k...h.s...h.', 'j.h.h.o.h.h.'] }] },
  castle: { bpm: 132, bar: 8, parts: {
    A: ['Em Em Em B7 Am Em C B7', 'E4 F#4 G4 . B4 . G4 .  E4 F#4 G4 . E5 - D5 -  B4 . G4 . A4 G4 F#4 E4  F#4 - D#4 - B3 - . .  C5 - A4 . E5 - C5 .  B4 - G4 . E4 - . .  G4 A4 B4 C5 E5 . C5 .  B4 - A4 - F#4 - D#4 -'],
    B: ['C D Em Em Am Em B7 B7', 'G5 - - E5 C5 - . .  F#5 - - D5 A4 - . .  G5 - F#5 - E5 - B4 -  E5 - - - . . . .  C5 - E5 - A5 - G5 -  B4 - E5 - G5 - F#5 -  D#5 - F#5 - A5 - F#5 -  B5 - A5 - F#5 - D#5 -'] },
    play: [{ p: 'A', mel: ['organ'], comp: ['pluck', 'drip'], drum: ['t.......t.....t.'] }, { p: 'A', mel: ['brass', 'organ'], har: 'strings', comp: ['pluck', 'drive'], pad: 'choir', drum: ['t...s...t.t.s...', 'h...h...h...h...'] }, { p: 'B', mel: ['choir', 'strings'], comp: ['organ', 'arp'], pad: 'strings', drum: ['t...s...t.t.s.ss', 'h.h.h.h.h.h.h.h.'] }] },
  boss: { bpm: 172, bar: 8, parts: {
    A: ['Am Am F E Am Am Dm E', 'A4 A4 . C5 . A4 D#5 D5  . C5 A4 . G4 G#4 A4 .  A4 A4 . C5 . F5 E5 C5  . D5 B4 . G#4 B4 E5 .  A5 A5 . E5 . C5 D5 E5  . C5 A4 . E5 D#5 E5 .  F5 . D5 . A5 . F5 .  G#5 . E5 . B4 . G#4 .'],
    B: ['F G Am Am F G E E', 'A5 - - F5 C5 - F5 -  B5 - - G5 D5 - G5 -  C6 - B5 - A5 - E5 -  A5 - - - . . . .  F5 G5 A5 . C6 . A5 .  G5 A5 B5 . D6 . B5 .  G#5 . B5 . E5 . G#5 .  B5 - G#5 - E5 - . .'] },
    play: [{ p: 'A', mel: ['brass', 'chip'], comp: ['pluck', 'drive'], bass: 'drive', pad: 'strings', drum: ['k.k.s..kk.k.s.ss', 'h.h.h.h.h.h.h.h.'] }, { p: 'A', mel: ['strings', 'brass'], har: 'organ', comp: ['pluck', 'drive'], bass: 'drive', pad: 'choir', drum: ['k.kks..kk.kks.ss', 't...h.h.t...h.o.'] }, { p: 'B', mel: ['choir', 'brass'], har: 'strings', comp: ['organ', 'arp'], bass: 'drive', pad: 'strings', drum: ['k.k.s.k.k.k.s.ss', 'h.o.h.o.h.o.h.o.'] }] },
  bonus: { bpm: 176, bar: 8, parts: { A: ['C F Dm G C Am F G', 'C5 E5 G5 E5 C6 . G5 .  A5 F5 C5 F5 A5 . F5 .  D5 F5 A5 F5 D5 . F5 .  B4 D5 G5 D5 B5 . G5 .  E5 G5 C6 G5 E5 . G5 .  C6 A5 E5 A5 C6 . A5 .  A5 . G5 F5 A5 . F5 .  G5 A5 B5 G5 D5 . G5 .'] },
    play: [{ p: 'A', mel: ['marimba', 'bell'], comp: ['pluck', 'strum'], drum: ['k...s...k.k.s...', 'j.h.j.h.j.h.j.h.'] }, { p: 'A', mel: ['flute', 'marimba'], har: 'bell', comp: ['pluck', 'strum'], pad: 'strings', drum: ['k..ks...k.k.s.ss', 'j.h.j.o.j.h.j.o.'] }] },
  star: { bpm: 200, bar: 8, parts: { A: ['C F Dm G', 'G5 . G5 E5 G5 . C6 .  A5 . A5 F5 A5 . C6 .  A5 . F5 D5 F5 . A5 .  B5 . G5 D5 G5 . B5 .'] }, play: [{ p: 'A', mel: ['brass', 'bell'], har: 'flute', comp: ['pluck', 'strum'], bass: 'drive', pad: 'strings', drum: ['k.k.s.k.k.k.s.ss', 'h.o.h.o.h.o.h.o.'] }] }
};
const sp = s => s.trim().split(/\s+/);
for (const k in SONGS) { const S = SONGS[k]; for (const p in S.parts) { const [c, m] = S.parts[p]; S.parts[p] = { ch: sp(c).map(chord), mel: sp(m) }; } S.line = []; S.play.forEach(o => { const P = S.parts[o.p]; for (let i = 0; i < P.mel.length; i++) S.line.push([o, i]); }); }
const harm = (m, ch) => { let b = m - 4; for (let d = 3; d < 10; d++) if (ch.some(c => (m - d - c) % 12 === 0)) { b = m - d; break; } return b; };
function schedule(S, k, t, q) {
  const [o, i] = S.line[k % S.line.length], P = S.parts[o.p], B = S.bar, bar = i / B | 0, b = i % B, ch = P.ch[bar], n = P.mel[i], last = bar === P.ch.length - 1;
  if (n !== '.' && n !== '-') { let c = 1; while (P.mel[i + c] === '-') c++; const m = midi(n), acc = b === 0 ? 1.08 : 0.94, d = q * c * 0.96; o.mel.forEach((x, j) => play1(x, m, t, d, acc * (j ? 0.6 : 1))); if (o.har && (c > 1 || b % 2 === 0)) play1(o.har, harm(m, ch), t, d, 0.55); }
  if (o.pad && b === 0) ch.slice(0, 3).forEach((c, j) => play1(o.pad, c + 12, t, q * B * 0.98, 0.62, [-0.45, 0, 0.45][j]));
  // 저음
  const r = ch[0] - 12 + (ch[0] > 56 ? -12 : 0), fifth = r + (ch[2] - ch[0]);
  if (o.bass === 'drive') play1('bass', b % 4 === 3 ? r + 12 : r, t, q * 0.8, b % 2 ? 0.75 : 0.95); else if (B === 6) { if (b === 0) play1('bass', r, t, q * 2.6); else if (b === 3) play1('bass', fifth, t, q * 2, 0.7); } else if (b === 0) play1('bass', r, t, q * 2.5); else if (b === 4) play1('bass', fifth, t, q * 1.6, 0.85); else if (b === 7 && !last) play1('bass', fifth - 2 > r ? r + 2 : r, t, q * 0.7, 0.6); else if (b === 3) play1('bass', r + 12, t, q * 0.6, 0.45);
  // 반주
  const [ci, st] = o.comp, tn = [...ch, ch[0] + 12, ch[1] + 12, ch[2] + 12];
  if (st === 'strum') { if (b % 4 === 2 || b === 7 || (B === 8 && b === 5)) ch.slice(0, 3).forEach((c, j) => play1(ci, c + 12, t + j * 0.012, q * 1.2, b % 4 === 2 ? 0.55 : 0.32)); }
  else if (st === 'arp') { const seq = B === 6 ? [0, 1, 2, 3, 2, 1] : [0, 2, 3, 4, 5, 4, 3, 2]; play1(ci, tn[Math.min(seq[b], tn.length - 1)] + (ci === 'bell' ? 12 : 0), t, q * 1.8, 0.5); if (ci === 'pluck') play1(ci, tn[Math.min(seq[(b + 1) % B] + 1, tn.length - 1)], t + q / 2, q * 1.2, 0.26); }
  else if (st === 'drive') { play1(ci, ch[b % 3], t, q * 0.7, 0.5); play1(ci, ch[(b + 1) % 3], t + q / 2, q * 0.5, 0.3); } else if (st === 'drip' && [1, 4, 6].includes(b)) play1(ci, tn[(b + bar) % tn.length] + 12, t, q * 2, 0.42);
  // 북: 한 칸에 16분음표 둘. 마지막 마디 끝에는 채워 넣기
  (o.drum || []).forEach(d => { for (let h = 0; h < 2; h++) { const c = d[(b * 2 + h) % d.length]; if (c !== '.') hitD(c, t + h * q / 2 + (h ? q * 0.03 : 0), h ? 0.6 : b % 4 === 0 ? 1 : 0.82); } });
  if (last && o.drum && o.drum.length > 1 && b >= B - 2) { hitD('s', t, 0.55); hitD('s', t + q / 2, 0.75); } if (i === 0 && o.drum && o.drum.length > 1) hitD('x', t, 0.7);
}
function graph(ctx) {
  ac = ctx; const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 3; c.attack.value = 0.008; c.release.value = 0.2; master = ac.createGain(); master.gain.value = A.on ? 1 : 0; c.connect(master); master.connect(ac.destination);
  mus = ac.createGain(); mus.gain.value = 0.62; mus.connect(c); sfx = ac.createGain(); sfx.gain.value = 0.6; sfx.connect(c);
  const n = ac.sampleRate * 1.7 | 0, ir = ac.createBuffer(2, n, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let l = 0; for (let i = 0; i < n; i++) { const s = i / n; l += (Math.random() * 2 - 1 - l) * (0.75 - 0.55 * s); d[i] = l * (1 - s) ** 2.6; } }
  rev = ac.createConvolver(); rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = 0.75; rev.connect(rg); rg.connect(mus);
  echo = ac.createDelay(1); echo.delayTime.value = 0.27; const fb = ac.createGain(); fb.gain.value = 0.32; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; echo.connect(lp); lp.connect(fb); fb.connect(echo); lp.connect(mus);
}
function init() { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; graph(new C()); if (name) play(name, true); }
// 첫 소리가 끊기지 않게 악기를 조금씩 미리 만들어 둔다
let prepQ = [], prepT = 0; function prep(k) {
  const S = SONGS[k]; if (!ac || !S || S.ready) return; S.ready = true; const L = new Map(), add = (i, m) => L.set(i + Math.round(m / 7), [i, m]);
  S.line.forEach(([o, i]) => { const P = S.parts[o.p], ch = P.ch[i / S.bar | 0], n = P.mel[i]; if (/^[A-G]/.test(n)) { o.mel.forEach(x => add(x, midi(n))); if (o.har) add(o.har, harm(midi(n), ch)); } if (o.pad) ch.forEach(c => add(o.pad, c + 12)); ch.forEach(c => { for (const e of [0, 12, 24]) add(o.comp[0], c + e); }); add('bass', ch[0] - 12); add('bass', ch[0] - 24); });
  prepQ.push(...L.values()); const run = () => { const t0 = performance.now(); while (prepQ.length && performance.now() - t0 < 7) sample(...prepQ.shift()); prepT = prepQ.length ? setTimeout(run, 12) : 0; }; if (!prepT) run();
}
function play(k, force) {
  if (k === name && !force) return; name = k; song = SONGS[k] || null; step = 0; clearInterval(timer); if (!ac) return;
  mus.gain.cancelScheduledValues(ac.currentTime); if (!song) { mus.gain.setTargetAtTime(0, ac.currentTime, 0.12); return; } prep(k); mus.gain.setTargetAtTime(0.62, ac.currentTime + 0.05, 0.04); next = ac.currentTime + 0.12; timer = setInterval(tick, 45);
}
function tick() { if (!song || ac.state !== 'running') return; const q = 30 / song.bpm / rate; if (next < ac.currentTime - 0.2) next = ac.currentTime + 0.05; while (next < ac.currentTime + 0.2) { schedule(song, step++, next, q); next += q; } }

// ---- 효과음 ----
function tone(f, t, d, type, v, to) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = type === 'square' || type === 'sawtooth' ? 3200 : 9000; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(l); l.connect(g); out(g, 0, 0.18, 0, sfx); o.start(t); o.stop(t + d + 0.02); }
function noise(t, d, v, f) { const s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); if (!bank.has('noise')) bank.set('noise', buf(drum(0.6, (x, n) => n))); s.buffer = bank.get('noise'); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 0.7; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(b); b.connect(g); out(g, 0, 0.15, 0, sfx); s.start(t); s.stop(t + d); }
function inst(i, m, t, d, v) { const [b, pr] = sample(i, m), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = pr; g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + d, 0.06); s.connect(g); out(g, 0, 0.3, 0.08, sfx); s.start(t); s.stop(t + d + 0.4); }
const run = (ns, d, i, v = 0.4, low) => { const t = ac.currentTime; ns.split(' ').forEach((n, k) => { if (n !== '.') { inst(i, midi(n), t + k * d, d * 2, v); if (low) inst(low, midi(n) - 12, t + k * d, d * 1.6, v * 0.5); } }); };
const FX = {
  jump: t => { tone(330, t, 0.17, 'triangle', 0.32, 760); tone(330, t, 0.12, 'square', 0.05, 760); }, jumpbig: t => { tone(230, t, 0.2, 'triangle', 0.36, 600); noise(t, 0.08, 0.08, 900); }, coin: t => { inst('bell', 83, t, 0.08, 0.36); inst('bell', 88, t + 0.07, 0.4, 0.42); },
  stomp: t => { tone(380, t, 0.13, 'triangle', 0.5, 90); noise(t, 0.08, 0.3, 700); }, kick: t => { inst('marimba', 60, t, 0.1, 0.5); noise(t, 0.05, 0.25, 2500); }, bonk: t => { inst('marimba', 45, t, 0.12, 0.6); noise(t, 0.03, 0.15, 600); }, break: t => { noise(t, 0.22, 0.6, 900); noise(t + 0.04, 0.16, 0.35, 2600); tone(200, t, 0.14, 'triangle', 0.4, 60); },
  sprout: () => run('E5 G5 B5 D6 F#6', 0.055, 'bell', 0.28), power: () => run('C5 E5 G5 C5 F5 A5 D5 G5 B5 C6', 0.05, 'marimba', 0.45, 'flute'), shrink: () => run('G5 E5 C5 G4 E4', 0.065, 'marimba', 0.45), ouch: t => tone(520, t, 0.26, 'triangle', 0.35, 190), fire: t => { noise(t, 0.2, 0.3, 1400); tone(700, t, 0.14, 'sawtooth', 0.08, 220); }, poof: t => noise(t, 0.12, 0.25, 1800),
  pipe: () => run('C4 A3 F3 C4 A3 F3', 0.085, 'marimba', 0.5, 'bass'), life: () => run('E5 G5 C6 A5 C6 E6', 0.085, 'bell', 0.4, 'flute'), spring: t => { tone(180, t, 0.32, 'triangle', 0.4, 1000); inst('marimba', 72, t, 0.1, 0.25); }, check: () => run('G4 C5 E5 G5', 0.09, 'bell', 0.42, 'strings'), boom: t => { noise(t, 0.3, 0.55, 320); tone(110, t, 0.25, 'triangle', 0.5, 40); }, ember: t => { noise(t, 0.25, 0.16, 700); }, sizzle: t => noise(t, 0.5, 0.35, 4000), throw: t => tone(420, t, 0.12, 'triangle', 0.25, 760),
  roar: t => { tone(105, t, 0.6, 'sawtooth', 0.35, 48); tone(140, t, 0.5, 'sawtooth', 0.2, 62); noise(t, 0.55, 0.35, 260); }, bosshit: t => { tone(260, t, 0.22, 'sawtooth', 0.25, 80); noise(t, 0.14, 0.45, 1100); inst('marimba', 41, t, 0.2, 0.6); }, bossdie: () => { run('C5 B4 Bb4 A4 G4 E4 C4 G3', 0.1, 'brass', 0.4, 'strings'); noise(ac.currentTime, 0.6, 0.5, 300); }, bell: () => run('C6 G5 C6 G5 C6', 0.14, 'bell', 0.55), crumble: t => noise(t, 0.12, 0.45, 420), bubble: () => run('E5 B4 G4 B4 D5 G5', 0.1, 'bell', 0.3), pop: t => tone(600, t, 0.09, 'sine', 0.4, 1400), flag: t => { tone(1100, t, 0.85, 'triangle', 0.25, 280); }, hurry: () => run('A5 . A5 . A5 B5', 0.09, 'brass', 0.35),
  die: () => run('B4 F5 . F5 E5 D5 C5 G4 E4 C4', 0.13, 'marimba', 0.5, 'oboe'), clear: () => { run('G4 C5 E5 G5 E5 G5 C6 . A5 B5 C6 E6', 0.12, 'brass', 0.34, 'strings'); run('G5 C6 E6 G6 E6 G6 C6 . A5 B5 C6 E6', 0.12, 'bell', 0.2); }, free: () => run('C5 E5 G5 C6 G5 E6', 0.13, 'bell', 0.42, 'strings'), over: () => run('C5 . G4 . E4 . A4 B4 A4 G#4 Bb4 G4', 0.17, 'oboe', 0.4, 'strings'), ok: () => run('C5 E5 G5 C6', 0.085, 'bell', 0.42, 'marimba'), no: () => run('E4 C4', 0.15, 'marimba', 0.5), tap: t => inst('marimba', 76, t, 0.06, 0.32), starend: () => {}
};
// 점검용: 곡을 파일처럼 미리 그려 본다
async function render(k, sec) { const S = SONGS[k], keep = [ac, master, mus, sfx, rev, echo, strips]; strips = new Map(); bank.clear(); const o = new OfflineAudioContext(2, 44100 * sec, 44100); graph(o); const q = 30 / S.bpm; for (let i = 0, t = 0.05; t < sec - 0.1; i++, t += q) schedule(S, i, t, q); const p = o.startRendering(); [ac, master, mus, sfx, rev, echo, strips] = keep; bank.clear(); return p; }
Object.assign(A, { init, play, prep, fx: n => { if (ac && A.on && FX[n]) FX[n](ac.currentTime); }, set: on => { A.on = on; if (ac) master.gain.value = on ? 1 : 0; }, speed: r => { rate = r; }, pause: b => { if (ac) b ? ac.suspend() : ac.resume(); }, SONGS, render });
})();
