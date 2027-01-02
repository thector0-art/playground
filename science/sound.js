// 과학 실험섬: 소리(직접 만든 효과음)와 읽어 주기
(() => {
'use strict';
let ac = null, out = null, noise = null; const S = { on: true, talk: true };
function boot() { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { ac = null; } }
for (const k of ['pointerdown', 'keydown']) addEventListener(k, boot, { capture: true, passive: true });
const tone = (f, t0, len, v = .2, type = 'sine', f2) => { if (!ac || !S.on) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); };
const hiss = (f, len, v, q = 1, type = 'bandpass') => { if (!ac || !S.on) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .8, len); };
const last = {}, every = (k, ms, f) => { const n = performance.now(); if (n - (last[k] || 0) > ms) { last[k] = n; f(); } };
// 그리는 동안 나는 소리
S.pour = k => every('pour', 85, () => ({ water: () => tone(380 + Math.random() * 500, 0, .09, .07, 'sine', 900), fire: () => hiss(900 + Math.random() * 900, .12, .2, .7), sand: () => hiss(5200, .09, .07, .8), ice: () => tone(1700 + Math.random() * 900, 0, .1, .04, 'triangle'), stone: () => hiss(300, .09, .3, 1.5), seed: () => tone(900 + Math.random() * 300, 0, .05, .06, 'triangle'), lava: () => tone(70 + Math.random() * 40, 0, .16, .2, 'sine', 45), vine: () => tone(300 + Math.random() * 200, 0, .08, .07, 'triangle', 600) }[k] || (() => hiss(2400, .07, .07)))());
S.fx = { tap: () => tone(620, 0, .07, .12, 'triangle'), sizzle: () => every('siz', 130, () => hiss(3800, .22, .08)), drip: () => every('drip', 120, () => tone(900, 0, .1, .07, 'sine', 1500)), bloom: n => [523, 659, 784].forEach((f, i) => tone(f * (1 + (n || 0) % 4 * .125), i * .07, .3, .13, 'triangle')), yes: () => [660, 880, 1320].forEach((f, i) => tone(f, i * .08, .25, .16, 'triangle')), no: () => tone(300, 0, .25, .12, 'sine', 230), find: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * .07, .35, .11, 'triangle')), win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * .12, .42, .17, 'triangle')) };
// 읽어 주기: 한 문장씩 차례로, 구글 한국어 목소리 먼저
const ss = window.speechSynthesis; let voices = [], gen = 0, timer = 0; const keep = []; const load = () => { try { voices = ss.getVoices() || []; } catch (e) {} }; if (ss) { load(); if (ss.addEventListener) ss.addEventListener('voiceschanged', load); }
S.say = text => {
  if (!ss || !S.talk || !window.SpeechSynthesisUtterance) return; const my = ++gen, list = String(text).replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/×/g, ' 곱하기 ').replace(/℃/g, '도').replace(/\bg\b/g, '그램').split(/(?<=[.!?])\s+/).filter(x => x.trim()); let i = 0; clearTimeout(timer); ss.cancel(); load();
  const next = () => { if (my !== gen || i >= list.length) return; const u = new SpeechSynthesisUtterance(list[i++]); u.lang = 'ko-KR'; u.rate = .9; const v = voices.filter(x => /^ko/i.test(x.lang || '')); u.voice = v.find(x => /google/i.test(x.name)) || v[0] || null; let done = false; const fin = () => { if (done) return; done = true; clearTimeout(timer); if (my === gen) timer = setTimeout(next, 110); }; u.onend = u.onerror = fin; keep.push(u); if (keep.length > 8) keep.shift(); ss.speak(u); timer = setTimeout(fin, 1800 + u.text.length * 280); };
  timer = setTimeout(next, 120);
};
S.hush = () => { gen++; clearTimeout(timer); try { ss && ss.cancel(); } catch (e) {} };
window.Snd = S;
})();
