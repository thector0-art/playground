// 슈연린팜 목소리
// 게임이 기기 음성(speechSynthesis)으로 한국어를 말하려고 하면, 미리 만들어 둔 캐릭터 목소리를 대신 들려줘요.
// 만들어 둔 문장이 없거나 파일을 못 받으면 예전처럼 기기 음성이 말해요. 영어는 늘 기기 음성이에요.
// 쓰는 법: 다른 스크립트보다 먼저 <script src=".../voice/voice.js" data-game="robot"></script>
//   data-game에 적은 목록(<이름>.json)을 앞에서부터 찾아요. 같은 말을 여러 캐릭터가 하면 FarmVoice.who에 목소리 이름을 넣어요.
(() => {
  'use strict';
  const me = document.currentScript, base = new URL('.', me.src).href, games = (me.dataset.game || '').split(' ').filter(Boolean);
  const native = window.speechSynthesis || null, NativeU = window.SpeechSynthesisUtterance;
  const FV = window.FarmVoice = { who: null, on: true, base, miss: [], log: null };
  let maps = null; const files = new Map();

  // 문장 → 찾을 이름: 글자와 숫자만 남긴다 (숫자 사이의 쉼표는 남긴다)
  const norm = t => String(t).replace(/(\d)\s*[,.:]\s*(?=\d)/g, '$1,').replace(/[^\p{L}\p{N},]/gu, '').replace(/(\D|^),|,(?=\D|$)/gu, '$1').toLowerCase();
  const look = k => { const who = typeof FV.who === 'function' ? FV.who() : FV.who; for (const m of maps) { const v = m[k]; if (v) return typeof v === 'string' ? v : v[who] || v['']; } return null; };
  // 문장을 가진 소리 조각들로 나눈다: 통째로 → 문장마다 → 쉼표마다. 하나라도 없으면 null
  function plan(text) {
    if (!maps) return null; const whole = look(norm(text)); if (whole) return [[whole, 0]]; const out = [];
    for (const s of String(text).split(/(?<=[.!?…])\s+/)) {
      const k = norm(s); if (!k) continue; const v = look(k); if (v) { out.push([v, 130]); continue; }
      const w = s.split(/,\s+/); let i = 0; if (w.length < 2) return null;
      while (i < w.length) { let j = w.length, hit = null; for (; j > i; j--) { const q = norm(w.slice(i, j).join(', ')); if (!q) { hit = ''; break; } hit = look(q); if (hit) break; } if (hit === null) return null; if (hit) out.push([hit, 90]); i = j; }
    }
    return out.length ? out : null;
  }
  FV.plan = plan; FV.norm = norm;

  const ready = Promise.all(games.map(g => fetch(base + g + '.json').then(r => r.ok ? r.json() : {}).catch(() => ({})))).then(a => { maps = a; });
  const patient = Promise.race([ready, new Promise(ok => setTimeout(ok, 2500))]);
  function file(f) {
    let p = files.get(f); if (!p) { p = fetch(base + f + '.mp3').then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => URL.createObjectURL(b)); p.catch(() => files.delete(f)); files.set(f, p); if (files.size > 240) { const [k, o] = files.entries().next().value; files.delete(k); o.then(u => URL.revokeObjectURL(u), () => {}); } }
    return p;
  }

  // ---------- 말하기 줄 ----------
  class Utterance {
    constructor(text = '') { this.text = String(text); this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; this.onstart = this.onend = this.onerror = this.onboundary = this.onpause = this.onresume = this.onmark = null; this.l = {}; }
    addEventListener(k, f) { (this.l[k] = this.l[k] || []).push(f); }
    removeEventListener(k, f) { this.l[k] = (this.l[k] || []).filter(g => g !== f); }
  }
  const fire = (u, k, e) => { e = Object.assign({ type: k, utterance: u, target: u, charIndex: 0, elapsedTime: 0, name: '' }, e); for (const f of [u['on' + k], ...((u.l && u.l[k]) || [])]) if (typeof f === 'function') try { f.call(u, e); } catch (x) { setTimeout(() => { throw x; }); } };
  const au = new Audio(); au.preload = 'auto'; let queue = [], cur = null, run = 0, unlocked = false;
  const SILENT = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
  const unlock = () => { if (unlocked) return; unlocked = true; if (!cur) { au.src = SILENT; const p = au.play(); if (p) p.catch(() => { unlocked = false; }); } };
  for (const k of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, unlock, { capture: true, passive: true });

  function device(u, my, done) {
    if (!native || !NativeU) { fire(u, 'error', { error: 'synthesis-unavailable' }); return done(); }
    const n = new NativeU(u.text); if (u.lang) n.lang = u.lang; const v = u.voice && u.voice.real; if (v) n.voice = v; n.rate = u.rate; n.pitch = u.pitch; n.volume = u.volume; let over = false;
    const end = (k, e) => { if (over || my !== run) return; over = true; fire(u, k, { error: e && e.error, charIndex: e && e.charIndex || 0 }); done(); };
    n.onstart = () => { if (my === run) fire(u, 'start'); }; n.onboundary = e => { if (my === run) fire(u, 'boundary', { name: e.name, charIndex: e.charIndex, elapsedTime: e.elapsedTime }); }; n.onend = e => end('end', e); n.onerror = e => end('error', e);
    u.n = n; if (native.paused) native.resume(); native.speak(n);
  }
  function clip(url, u) {
    au.src = url; au.volume = Math.max(0, Math.min(1, u.volume)); const r = u.rate / .9; au.preservesPitch = true; au.playbackRate = r < .88 || r > 1.2 ? Math.max(.6, Math.min(1.5, r)) : 1;
    const ended = new Promise(ok => { const t = setTimeout(ok, 20000), z = () => { clearTimeout(t); au.onended = au.onerror = null; ok(); }; au.onended = au.onerror = z; FV.halt = z; });
    return [Promise.resolve(au.play()), ended];
  }
  async function next() {
    if (cur || !queue.length) return; const u = cur = queue.shift(), my = run; const done = () => { if (my !== run) return; cur = null; next(); };
    const korean = /[가-힣0-9]/.test(u.text) && !/^(?!ko)[a-z]{2}/i.test(u.lang || 'ko');
    if (!FV.on || !korean || !u.text.trim() || u.volume === 0) return device(u, my, done);
    if (!maps) await patient; if (my !== run) return; const p = plan(u.text);
    if (!p) { FV.miss.push(u.text); if (FV.miss.length > 200) FV.miss.shift(); return device(u, my, done); }
    let begun = false;
    try {
      const urls = p.map(x => file(x[0])); await Promise.race([Promise.all(urls), new Promise((_, no) => setTimeout(no, 6000))]); if (my !== run) return;
      for (let i = 0; i < p.length; i++) {
        if (i) await new Promise(ok => setTimeout(ok, p[i][1])); if (my !== run) return; const url = await urls[i]; if (my !== run) return;
const [started, ended] = clip(url, u); await started; if (my !== run) return; if (!begun) { begun = true; fire(u, 'start'); } await ended; if (my !== run) return;
      }
    } catch (e) { if (my !== run) return; if (!begun) return device(u, my, done); }
    if (FV.log) FV.log(u.text, p); fire(u, 'end'); done();
  }

  let vs = null; const own = { name: 'Google 슈연린팜', lang: 'ko-KR', localService: true, default: false, voiceURI: 'farm' }, subs = [];
  const synth = {
    speak(u) { queue.push(u); next(); },
    cancel() { const old = cur ? [cur, ...queue] : queue; run++; queue = []; cur = null; try { au.pause(); } catch (e) { /* */ } if (FV.halt) FV.halt(); if (native) native.cancel(); setTimeout(() => old.forEach(u => fire(u, 'error', { error: 'interrupted' }))); },
    pause() { if (cur && !cur.n) au.pause(); if (native) native.pause(); }, resume() { if (native) native.resume(); if (cur && !cur.n && au.paused && au.src && !au.ended) au.play().catch(() => {}); },
    getVoices() { const l = native ? native.getVoices() : []; return [own, ...l.map(v => ({ name: v.name, lang: v.lang, localService: v.localService, default: v.default, voiceURI: v.voiceURI, real: v }))]; },
    get speaking() { return !!cur; }, get pending() { return queue.length > 0; }, get paused() { return false; },
    get onvoiceschanged() { return vs; }, set onvoiceschanged(f) { vs = f; },
    addEventListener(k, f) { if (k === 'voiceschanged') subs.push(f); }, removeEventListener(k, f) { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }
  };
  const changed = () => { for (const f of [vs, ...subs]) if (typeof f === 'function') try { f.call(synth, { type: 'voiceschanged' }); } catch (e) { /* */ } };
  if (native) { try { native.addEventListener('voiceschanged', changed); } catch (e) { native.onvoiceschanged = changed; } native.getVoices(); }
  setTimeout(changed, 0);
  try { Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: () => synth }); Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, writable: true, value: Utterance }); } catch (e) { FV.on = false; }
})();
