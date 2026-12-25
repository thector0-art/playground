// 소리: 목소리(글을 몰라도 되게), 효과음, 음악
(() => {
const Snd = window.Snd = { sfx: true, music: true, voice: true };
// ---------- 목소리: 다른 게임과 같은 방식 (한 문장씩, 구글 한국어 목소리 우선, 빠르기 0.9) ----------
const can = 'speechSynthesis' in window; let voices = [], gen = 0, timer = 0, open = false; const keep = [];
const load = () => { if (can) voices = speechSynthesis.getVoices() || []; };
if (can) { load(); speechSynthesis.onvoiceschanged = load; }
const norm = l => String(l || '').replace('_', '-').toLowerCase();
function pick() { const c = voices.filter(v => norm(v.lang).slice(0, 2) === 'ko'); const sc = v => (norm(v.lang) === 'ko-kr' ? 8 : 0) + (/google/i.test(v.name) ? 4 : 0) + (/한국|korean|yuna|heami|sunhi/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0); return c.sort((a, b) => sc(b) - sc(a))[0] || null; }
Snd.speak = text => {
  if (!can || !Snd.voice) return; const ss = speechSynthesis, g = ++gen; clearTimeout(timer); ss.cancel(); if (!voices.length) load();
  const list = String(text).split(/(?<=[.!?])\s+/).filter(Boolean); let i = 0;
  const next = () => {
    if (g !== gen || i >= list.length) { if (g === gen) duck(1); return; }
    const t = list[i++], u = new SpeechSynthesisUtterance(t), v = pick(); u.lang = 'ko-KR'; if (v) u.voice = v; u.rate = .9; u.pitch = 1; let end = false;
    const fin = () => { if (end) return; end = true; clearTimeout(timer); if (g === gen) timer = setTimeout(next, 110); };
    u.onend = fin; u.onerror = fin; keep.push(u); if (keep.length > 10) keep.shift(); if (ss.paused) ss.resume(); duck(.35); ss.speak(u); timer = setTimeout(fin, 1500 + t.length * 290);
  };
  timer = setTimeout(next, 160);
};
Snd.hush = () => { gen++; clearTimeout(timer); if (can) speechSynthesis.cancel(); duck(1); };

// ---------- 효과음 ----------
let ac = null, out, mus, eng = null, noiseB;
Snd.unlock = () => {
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); const cp = ac.createDynamicsCompressor(); cp.connect(ac.destination); out = ac.createGain(); out.gain.value = .85; out.connect(cp); mus = ac.createGain(); mus.gain.value = .2; mus.connect(cp); noiseB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ac.state === 'suspended') ac.resume();
  } catch (e) { ac = null; }
  if (can && !open) { open = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* 음성이 없는 기기 */ } }
};
const duck = v => { if (mus && ac) mus.gain.setTargetAtTime(.2 * v, ac.currentTime, .15); };
function tone(f, at, d, type = 'sine', g = .1, f2, dst) { if (!ac || (!Snd.sfx && !dst)) return; const o = ac.createOscillator(), v = ac.createGain(), s = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d); v.gain.setValueAtTime(0, s); v.gain.linearRampToValueAtTime(g, s + .006); v.gain.exponentialRampToValueAtTime(.0008, s + d); o.connect(v).connect(dst || out); o.start(s); o.stop(s + d + .03); }
function noise(at, d, g, f, q = 1, type = 'bandpass', f2) { if (!ac || !Snd.sfx) return; const b = ac.createBufferSource(), fl = ac.createBiquadFilter(), v = ac.createGain(), s = ac.currentTime + at; b.buffer = noiseB; b.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, s); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, s + d); fl.Q.value = q; v.gain.setValueAtTime(g, s); v.gain.exponentialRampToValueAtTime(.0008, s + d); b.connect(fl).connect(v).connect(out); b.start(s, Math.random() * .5); b.stop(s + d + .03); }
const clank = (at = 0, k = 1) => { noise(at, .05, .5, 2600, .8); [430, 1130, 1890, 2870].forEach((f, i) => tone(f * k, at, .22 - i * .035, 'triangle', .11 - i * .02)); tone(120 * k, at, .12, 'sine', .32, 60); };
const servo = (at, d, a, b) => { tone(a, at, d, 'sawtooth', .028, b); tone(a * 2.02, at, d, 'square', .01, b * 2.02); };
Object.assign(Snd, {
  servo: () => { servo(0, .24, 210, 430); tone(1500, .24, .04, 'square', .05); }, unfold: n => { servo(0, .3, 160, 520); clank(.3, .8 + (n || 0) * .15); }, zap: () => { noise(0, .16, .16, 4200, 2, 'bandpass', 1200); tone(1800, 0, .1, 'sawtooth', .04, 300); }, scan: () => tone(1200, 0, .05, 'sine', .05, 1500), tap: () => tone(620, 0, .07, 'triangle', .1, 880), grab: () => { servo(0, .12, 300, 520); }, clank, back: () => tone(420, 0, .12, 'triangle', .09, 260),
  no: () => { tone(300, 0, .16, 'triangle', .11, 240); tone(250, .15, .2, 'triangle', .1, 200); }, good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .24, 'triangle', .11)),
  count: n => tone(440 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][Math.min(n - 1, 9)] / 12), 0, .3, 'triangle', .14), paint: () => noise(0, .35, .22, 3000, .6, 'bandpass', 6500), star: () => { tone(988, 0, .1, 'triangle', .1); tone(1319, .07, .2, 'triangle', .1); },
  power: () => { servo(0, .9, 80, 700); tone(110, 0, 1.1, 'sine', .2, 440); [523, 784, 1047, 1568].forEach((f, i) => tone(f, .8 + i * .07, .4, 'triangle', .1)); },
  transform: () => { [0, .3, .62, .95, 1.3].forEach((t, i) => servo(t, .26, 180 + i * 70, 480 + i * 130)); [.24, .52, .8, 1.12, 1.45].forEach((t, i) => clank(t, .8 + i * .09)); noise(1.75, .4, .3, 900, .5, 'lowpass'); clank(1.9, .7); [392, 523, 659, 1047].forEach((f, i) => tone(f, 1.95 + i * .06, .5, 'sawtooth', .045)); },
  siren: () => { for (let i = 0; i < 4; i++) { tone(660, i * .5, .26, 'triangle', .1); tone(880, i * .5 + .25, .26, 'triangle', .1); } }, horn: () => { [370, 466].forEach(f => { tone(f, 0, .13, 'square', .05); tone(f, .18, .3, 'square', .05); }); },
  step: () => { tone(90, 0, .12, 'sine', .3, 50); noise(0, .05, .12, 1500); }, boom: () => { noise(0, .45, .6, 500, .5, 'lowpass', 90); tone(80, 0, .35, 'sine', .4, 40); }, splash: () => noise(0, .3, .12, 1400, .4), sizzle: () => noise(0, .7, .2, 5200, .5, 'highpass'),
  quack: () => { tone(620, 0, .1, 'sawtooth', .06, 430); tone(600, .14, .12, 'sawtooth', .06, 400); }, whoosh: () => noise(0, .5, .3, 400, .7, 'bandpass', 2400), pop: () => tone(300, 0, .09, 'sine', .22, 900), bump: () => { tone(160, 0, .18, 'sine', .3, 80); noise(0, .08, .2, 700); },
  win: () => { [[523, 0], [523, .14], [523, .28], [698, .42], [880, .7], [784, .98], [1047, 1.26]].forEach(([f, t]) => { tone(f, t, .34, 'triangle', .13); tone(f / 2, t, .34, 'sawtooth', .035); tone(f * 1.26, t, .3, 'sine', .05); }); }
});
Snd.engine = v => { if (!ac) return; if (!eng) { const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g).connect(out); o.start(); o2.start(); eng = { o, o2, g, f }; } const t = ac.currentTime; eng.o.frequency.setTargetAtTime(48 + v * 4, t, .1); eng.o2.frequency.setTargetAtTime(24 + v * 2, t, .1); eng.g.gain.setTargetAtTime(v > 0 && Snd.sfx ? .09 : 0, t, .1); };

// ---------- 음악: 새로 지은 짧은 행진곡 ----------
const CH = [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], MEL = { garage: [7, -1, 4, 7, 9, -1, 7, -1, 4, -1, 2, 4, 0, -1, -1, -1, 5, -1, 9, 12, 9, -1, 7, -1, 2, 4, 2, -1, 7, -1, -1, -1], drive: [12, 12, -1, 7, 9, -1, 12, -1, 16, -1, 14, 12, 9, -1, 7, -1, 9, 9, -1, 5, 9, -1, 12, -1, 14, -1, 11, 14, 19, -1, -1, -1] };
let step = 0, nextT = 0, song = 'garage'; Snd.song = s => { song = s; };
setInterval(() => {
  if (!ac || ac.state !== 'running' || !Snd.music || document.hidden) { nextT = 0; return; } const now = ac.currentTime; if (nextT < now) nextT = now + .05; const sp = song === 'drive' ? .145 : .19;
  while (nextT < now + .25) {
    const i = step % 32, bar = (step >> 3) % 4, c = CH[bar], at = nextT - now, hz = n => 261.63 * Math.pow(2, n / 12), m = MEL[song][i]; if (m >= 0) { tone(hz(m), at, .3, 'triangle', .3, 0, mus); tone(hz(m + 12), at, .15, 'sine', .08, 0, mus); }
    if (i % 4 === 0) tone(hz(c[0] - 24), at, .3, 'triangle', .5, 0, mus); if (i % 4 === 2) c.forEach(n => tone(hz(n - 12), at, .13, 'square', .05, 0, mus)); if (i % 8 === 4 || (song === 'drive' && i % 2)) tone(6200, at, .03, 'square', .025, 0, mus); step++; nextT += sp;
  }
}, 80);
document.addEventListener('visibilitychange', () => { if (document.hidden) { Snd.hush(); if (ac) ac.suspend(); } else if (ac) ac.resume(); });
})();
