// 소리: 8비트 느낌의 효과음과 새로 지은 배경 음악
(() => {
'use strict';
let ac = null, master, mus, sfx, noiseBuf, timer = 0, song = null, step = 0, next = 0, rate = 1, songName = '';
const A = window.Sound = { on: true };
function init() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); master = ac.createGain(); master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = 0.3; mus.connect(master); sfx = ac.createGain(); sfx.gain.value = 0.55; sfx.connect(master);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; master.gain.value = A.on ? 1 : 0; if (songName) play(songName, true);
}
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const fq = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * 2 ** ((N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] - 4) * 12 - 9) / 12); };
function tone(f, t, d, type, v, to, out) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(out || sfx); o.start(t); o.stop(t + d + 0.02); }
function noise(t, d, v, f, out) { const s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = noiseBuf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 0.7; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(b); b.connect(g); g.connect(out || sfx); s.start(t); s.stop(t + d); }
// 악보: 8분음표 한 칸. '.'은 쉼, '-'는 이어짐
const p = s => s.trim().split(/\s+/);
const SONGS = {
  title: { bpm: 126, lead: p('G4 . C5 D5 E5 . D5 C5  A4 . C5 A4 G4 - . .  F4 . A4 C5 D5 . C5 A4  B4 C5 D5 B4 G4 - . .  G4 . C5 D5 E5 . G5 E5  F5 . E5 D5 C5 - . A4  D5 . C5 B4 A4 . B4 D5  C5 - . G4 C5 - . .'), bass: p('C3 . G3 . C3 . G3 .  F3 . C4 . C3 . G3 .  F3 . C4 . F3 . A3 .  G3 . D4 . G3 . B3 .  C3 . G3 . E3 . G3 .  F3 . C4 . A3 . E3 .  D3 . A3 . G3 . B3 .  C3 . G3 . C3 - . .'), drum: 'k.h.s.h.' },
  spring: { bpm: 168, lead: p('C5 . G4 A4 C5 . D5 E5  . D5 C5 . A4 . G4 .  F4 . A4 C5 F5 . E5 D5  . E5 D5 . B4 - . .  C5 . G4 A4 C5 . E5 G5  . E5 A5 . G5 . E5 .  D5 E5 F5 D5 B4 . G4 B4  C5 - . E5 C5 - . .  A5 . G5 F5 A5 . . F5  G5 . F5 E5 G5 . . E5  F5 . E5 D5 F5 . A5 F5  G5 - D5 . B4 . G4 .  A4 B4 C5 . E5 . C5 .  F5 . E5 F5 A5 . F5 .  E5 . D5 . B4 C5 D5 B4  C5 - . G4 C5 - . .'), bass: p('C3 . G3 . E3 . G3 .  F3 . A3 . C3 . G3 .  F3 . C4 . A3 . F3 .  G3 . D4 . G3 . B3 .  C3 . G3 . E3 . C3 .  A3 . E3 . C3 . E3 .  G3 . B3 . G3 . F3 .  C3 . G3 . C3 . . .  F3 . C4 . F3 . C4 .  E3 . B3 . E3 . B3 .  D3 . A3 . D3 . A3 .  G3 . D4 . G3 . D4 .  A3 . E3 . A3 . E3 .  F3 . C4 . F3 . C4 .  G3 . D4 . G3 . B3 .  C3 . G3 . C3 . . .'), drum: 'k.hhs.h.' },
  desert: { bpm: 152, lead: p('A4 . E5 . F5 E5 D#5 E5  C5 - A4 . B4 C5 B4 .  D5 . A5 . G#5 F5 E5 F5  E5 - . . E5 D5 C5 B4  A4 . C5 E5 A5 . G5 F5  E5 F5 D5 . B4 . G#4 .  C5 B4 A4 . E5 D5 B4 C5  A4 - . E4 A4 - . .'), bass: p('A2 . E3 A3 . E3 A2 .  A2 . E3 A3 . E3 A2 .  D3 . A3 D4 . A3 D3 .  E3 . B3 E4 . B3 E3 .  A2 . E3 A3 . E3 A2 .  G3 . D3 G3 . E3 G#3 .  F3 . C4 . E3 . G#3 .  A2 . E3 . A2 . . .'), drum: 'k.hks.hk' },
  snow: { bpm: 144, lead: p('E5 . B4 . G5 F#5 E5 .  D5 . A4 . F#5 E5 D5 .  C5 . E5 . G5 . B5 .  A5 - F#5 . D5 - . .  G5 . F#5 E5 B4 . E5 .  C5 D5 E5 . A5 . G5 .  F#5 . E5 D5 C5 . A4 B4  G4 - . D5 G5 - . .'), bass: p('E3 . B3 . E3 . B3 .  D3 . A3 . D3 . A3 .  C3 . G3 . C3 . G3 .  D3 . A3 . D3 . F#3 .  E3 . B3 . E3 . B3 .  A3 . E3 . C3 . G3 .  D3 . A3 . D3 . F#3 .  G3 . D4 . G3 . . .'), drum: 'k.h.s.hh' },
  night: { bpm: 164, lead: p('D5 . . A4 D5 . F5 .  E5 D5 C5 . G4 . C5 .  Bb4 . D5 . F5 . A5 G5  . F5 E5 . C#5 - . .  D5 . F5 A5 . G5 F5 E5  F5 . C5 . A4 . F4 .  G4 A4 Bb4 D5 C#5 . E5 .  D5 - . A4 D5 - . .'), bass: p('D3 D3 . D3 A3 . D3 .  C3 C3 . C3 G3 . C3 .  Bb2 Bb2 . Bb2 F3 . Bb2 .  A2 A2 . A2 E3 . C#3 .  D3 D3 . D3 A3 . D3 .  F3 F3 . F3 C4 . F3 .  G3 . Bb3 . A3 . E3 .  D3 . A3 . D3 . . .'), drum: 'k.hks.kh' },
  under: { bpm: 132, lead: p('D4 . F4 . . G#4 . A4  . . . . C5 . A4 .  G4 . Bb4 . . A4 . F4  . . . . . . . .  D4 . F4 . . G#4 . A4  . . D5 . C5 . A4 .  Bb4 A4 G4 . E4 . C#4 .  D4 - . . . . . .'), bass: p('D2 . . D3 . . D2 .  D2 . . D3 . . F2 .  G2 . . G3 . . G2 .  A2 . . E3 . . C#3 .  D2 . . D3 . . D2 .  F2 . . F3 . . F2 .  G2 . . . A2 . . .  D2 . . D3 . . . .'), drum: '..h...h.' },
  sky: { bpm: 176, lead: p('F5 . C5 A4 C5 F5 A5 . G5 F5 G5 .  D5 . Bb4 G4 Bb4 D5 F5 . E5 D5 E5 .  C5 . A4 F4 A4 C5 G5 . F5 E5 F5 .  G5 F5 D5 Bb4 D5 E5 F5 - . . . .'), bass: p('F3 . A3 C4 A3 . F3 . A3 C4 A3 .  G3 . Bb3 D4 Bb3 . G3 . Bb3 C4 Bb3 .  A3 . C4 F4 C4 . D3 . F3 A3 F3 .  Bb3 . G3 C3 E3 . F3 . C3 F3 . .'), drum: 'k.h.h.' },
  castle: { bpm: 150, lead: p('E4 F4 E4 D#4 E4 . B4 .  E4 F4 E4 D#4 E4 . Bb4 .  G4 G#4 G4 F#4 G4 . D5 .  C5 B4 A4 G#4 F4 . D#4 .'), bass: p('E2 . E2 . E2 . G2 .  E2 . E2 . E2 . Bb2 .  G2 . G2 . G2 . B2 .  A2 . A2 . B2 . B2 .'), drum: 'k...s...' },
  boss: { bpm: 186, lead: p('A4 A4 . C5 . A4 D#5 D5  . C5 A4 . G4 G#4 A4 .  A4 A4 . C5 . E5 F5 E5  . D5 B4 . G#4 B4 E5 .'), bass: p('A2 A2 A3 A2 A2 A3 A2 G#2  A2 A2 A3 A2 G2 G2 G#2 G#2  F2 F2 F3 F2 F2 F3 F2 F3  E2 E2 E3 E2 E2 E3 G#2 B2'), drum: 'khshkhss' },
  bonus: { bpm: 180, lead: p('C5 E5 G5 E5 A5 . G5 .  F5 A5 C6 A5 G5 . E5 .  D5 F5 A5 F5 E5 G5 B5 G5  C6 . G5 . C5 - . .'), bass: p('C3 . G3 . F3 . C3 .  F3 . A3 . C3 . E3 .  D3 . F3 . G3 . B3 .  C3 . G3 . C3 . . .'), drum: 'k.hhs.hh' },
  star: { bpm: 210, lead: p('G5 . G5 E5 G5 . A5 .  F5 . F5 D5 F5 . G5 .'), bass: p('C3 C4 C3 C4 C3 C4 C3 C4  D3 D4 D3 D4 G3 B3 G3 B3'), drum: 'khshkhsh' }
};
function play(name, force) {
  if (name === songName && !force) return; songName = name; song = SONGS[name] || null; step = 0; clearInterval(timer); if (!ac || !song) return; next = ac.currentTime + 0.06; timer = setInterval(sched, 40);
}
function sched() {
  if (!song || ac.state !== 'running') return; const q = 30 / song.bpm / rate; if (next < ac.currentTime - 0.3) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.16) {
    const i = step % song.lead.length, n = song.lead[i], b = song.bass[step % song.bass.length], d = song.drum[step % song.drum.length];
    const len = k => { let c = 1; while (song.lead[(k + c) % song.lead.length] === '-' && c < 8) c++; return c; };
    if (/^[A-G]/.test(n)) tone(fq(n), next, q * len(i) * 1.15, 'square', 0.2, 0, mus); if (/^[A-G]/.test(b)) tone(fq(b), next, q * 1.3, 'triangle', 0.5, 0, mus);
    if (d === 'k') tone(130, next, 0.1, 'sine', 0.6, 45, mus); else if (d === 's') noise(next, 0.1, 0.35, 1800, mus); else if (d === 'h') noise(next, 0.035, 0.18, 7000, mus);
    next += q; step++;
  }
}
const seq = (ns, d, type = 'square', v = 0.22) => ns.forEach((n, i) => n !== '.' && tone(fq(n), ac.currentTime + i * d, d * 1.6, type, v));
const FX = {
  jump: t => tone(300, t, 0.16, 'square', 0.16, 720), jumpbig: t => tone(210, t, 0.18, 'square', 0.17, 560), coin: t => { tone(1046, t, 0.07, 'square', 0.16); tone(1568, t + 0.07, 0.25, 'square', 0.16); },
  stomp: t => { tone(420, t, 0.1, 'square', 0.22, 110); noise(t, 0.06, 0.2, 900); }, kick: t => { tone(700, t, 0.08, 'square', 0.2, 250); noise(t, 0.05, 0.2, 2500); }, bonk: t => tone(170, t, 0.08, 'square', 0.2, 100),
  break: t => { noise(t, 0.18, 0.5, 1200); tone(240, t, 0.12, 'square', 0.15, 70); }, sprout: () => seq(['E4', 'G4', 'B4', 'D5', 'F#5'], 0.05), power: () => seq(['C5', 'E5', 'G5', 'C5', 'F5', 'A5', 'D5', 'G5', 'B5'], 0.045), shrink: () => seq(['G5', 'E5', 'C5', 'G4', 'E4'], 0.06), ouch: t => tone(500, t, 0.25, 'square', 0.18, 180),
  fire: t => { tone(900, t, 0.1, 'square', 0.13, 300); noise(t, 0.08, 0.12, 3000); }, poof: t => noise(t, 0.08, 0.2, 2000), pipe: () => seq(['C4', 'A3', 'F3', 'C4', 'A3', 'F3'], 0.08), life: () => seq(['E5', 'G5', 'C6', 'A5', 'C6', 'E6'], 0.08), spring: t => tone(200, t, 0.3, 'square', 0.18, 1100), check: () => seq(['G4', 'C5', 'E5', 'G5'], 0.08, 'triangle', 0.5),
  boom: t => { noise(t, 0.2, 0.45, 400); tone(120, t, 0.18, 'square', 0.2, 50); }, ember: t => tone(180, t, 0.2, 'triangle', 0.3, 500), sizzle: t => noise(t, 0.4, 0.3, 4000), throw: t => tone(500, t, 0.1, 'triangle', 0.3, 800), roar: t => { tone(110, t, 0.45, 'sawtooth', 0.25, 60); noise(t, 0.4, 0.2, 300); }, bosshit: t => { tone(300, t, 0.2, 'sawtooth', 0.25, 90); noise(t, 0.1, 0.3, 1500); }, bossdie: () => seq(['C5', 'B4', 'Bb4', 'A4', 'G4', 'E4', 'C4', 'G3'], 0.09, 'sawtooth', 0.2),
  bell: () => seq(['C6', 'G5', 'C6', 'G5', 'C6'], 0.12, 'triangle', 0.6), crumble: t => noise(t, 0.07, 0.4, 500), bubble: () => seq(['E5', 'B4', 'G4', 'B4', 'D5', 'G5'], 0.09, 'triangle', 0.4), pop: t => tone(600, t, 0.08, 'sine', 0.4, 1400), flag: t => tone(1200, t, 0.8, 'square', 0.14, 260), hurry: () => seq(['A5', '.', 'A5', '.', 'A5', 'B5'], 0.09),
  die: () => seq(['B4', 'F5', '.', 'F5', 'E5', 'D5', 'C5', 'G4', 'E4', 'C4'], 0.12), clear: () => seq(['G4', 'C5', 'E5', 'G5', 'E5', 'G5', 'C6', '.', 'A5', 'B5', 'C6', 'E6'], 0.11), free: () => seq(['C5', 'E5', 'G5', 'C6', 'G5', 'E6'], 0.12), over: () => seq(['C5', '.', 'G4', '.', 'E4', '.', 'A4', 'B4', 'A4', 'G#4', 'Bb4', 'G4'], 0.16, 'triangle', 0.5), ok: () => seq(['C5', 'E5', 'G5', 'C6'], 0.08), no: () => seq(['E4', 'C4'], 0.14, 'triangle', 0.5), tap: t => tone(700, t, 0.05, 'square', 0.1), starend: () => {}
};
Object.assign(A, { init, play, fx: n => { if (ac && A.on && FX[n]) FX[n](ac.currentTime); }, set: on => { A.on = on; if (ac) master.gain.value = on ? 1 : 0; }, speed: r => { rate = r; }, pause: b => { if (ac) b ? ac.suspend() : ac.resume(); }, SONGS });
})();
