// 앱 안에서만 쓰는 연결 파일: 웹 게임이 쓰는 기능(읽어 주기, 사진 저장, 인쇄 등)을 안드로이드 기능으로 이어 줘요.
// 모든 게임의 index.html 맨 앞에 build-www.mjs가 자동으로 넣어요.
(function () {
  'use strict';
  const A = window.AndroidApp;
  if (!A) return;

  /* ---------- 읽어 주기: 웹 음성(speechSynthesis)을 안드로이드 음성으로 ---------- */
  class Utterance extends EventTarget {
    constructor(text) {
      super();
      this.text = text === undefined ? '' : String(text);
      this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1;
      this.onstart = this.onend = this.onerror = this.onboundary = this.onpause = this.onresume = this.onmark = null;
    }
  }
  function fire(u, type, extra) {
    const e = new Event(type);
    Object.assign(e, { utterance: u, charIndex: 0, elapsedTime: 0, name: '' }, extra);
    try { if (typeof u['on' + type] === 'function') u['on' + type](e); } catch (err) { console.error(err); }
    u.dispatchEvent(e);
  }

  let seq = 0, queue = [], current = null, voices = [];
  function readVoices() {
    let langs = [];
    try { langs = JSON.parse(A.voices()); } catch (e) { }
    const all = {
      ko: { name: 'Google 한국의', lang: 'ko-KR', voiceURI: 'android-ko', localService: true, default: true },
      en: { name: 'Google US English', lang: 'en-US', voiceURI: 'android-en', localService: true, default: false }
    };
    voices = langs.map(l => all[l]).filter(Boolean);
  }
  function pump() {
    if (current || !queue.length) return;
    const u = queue.shift(), id = ++seq;
    current = { id, u };
    if (!u.text.trim() || u.volume === 0) {          // 소리 잠금 풀기용 빈 말은 바로 끝내기
      setTimeout(() => finish(id, 'end'), 0);
      return;
    }
    const lang = (u.voice && u.voice.lang) || u.lang || 'ko-KR';
    if (!A.speak(String(id), u.text, lang, +u.rate || 1, +u.pitch || 1, u.volume)) setTimeout(() => finish(id, 'error', { error: 'synthesis-unavailable' }), 0);
  }
  function finish(id, type, extra) {
    if (!current || current.id !== id) return;
    const u = current.u; current = null;
    fire(u, type, extra);
    pump();
  }
  const synth = new EventTarget();
  Object.defineProperties(synth, {
    speaking: { get: () => !!current },
    pending: { get: () => queue.length > 0 },
    paused: { get: () => false }
  });
  synth.onvoiceschanged = null;
  synth.getVoices = () => voices.slice();
  synth.speak = u => { queue.push(u); setTimeout(pump, 0); };
  synth.cancel = () => {
    const dead = (current ? [current.u] : []).concat(queue);
    current = null; queue = [];
    A.stopSpeak();
    if (dead.length) setTimeout(() => dead.forEach(u => fire(u, 'error', { error: 'canceled' })), 0);
  };
  synth.pause = synth.resume = () => { };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = Utterance;

  // 안드로이드 쪽에서 부르는 함수
  window.__app = {
    ttsReady() {
      readVoices();
      const e = new Event('voiceschanged');
      if (typeof synth.onvoiceschanged === 'function') synth.onvoiceschanged(e);
      synth.dispatchEvent(e);
    },
    tts(id, type, charIndex) {
      if (!current || current.id !== +id) return;
      if (type === 'start') fire(current.u, 'start');
      else if (type === 'boundary') fire(current.u, 'boundary', { charIndex, name: 'word' });
      else finish(+id, type, type === 'error' ? { error: 'synthesis-failed' } : undefined);
    }
  };
  readVoices();

  /* ---------- 사진·파일 저장: <a download>를 안드로이드 저장으로 ---------- */
  async function save(a) {
    try {
      const blob = await (await fetch(a.href)).blob();
      const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
      A.saveFile(a.download || '슈연린팜', blob.type || 'application/octet-stream', data.slice(data.indexOf(',') + 1));
    } catch (e) { console.error(e); A.saveFailed(); }
  }
  const isSave = a => a && a.hasAttribute('download') && /^(blob|data):/.test(a.href);
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (isSave(this)) save(this); else click.call(this); };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[download]');
    if (isSave(a)) { e.preventDefault(); save(a); }
  });

  /* ---------- 인쇄, 전체 화면, 화면 방향 ---------- */
  window.print = () => A.print();
  Element.prototype.requestFullscreen = () => Promise.resolve();   // 앱은 이미 전체 화면이에요
  if (window.ScreenOrientation) {
    ScreenOrientation.prototype.lock = o => { A.orientation(String(o)); return Promise.resolve(); };
    ScreenOrientation.prototype.unlock = () => A.orientation('any');
  }
  delete Navigator.prototype.serviceWorker;                        // 파일이 앱 안에 있어 필요 없어요

  /* ---------- 앱을 내리면 소리 멈추기 ---------- */
  const ctxs = new Set(), slept = new Set(), media = new Set();
  const AC = window.AudioContext;
  if (AC) {
    const Tracked = class AudioContext extends AC { constructor(...a) { super(...a); ctxs.add(this); } };
    window.AudioContext = Tracked;
    if (window.webkitAudioContext) window.webkitAudioContext = Tracked;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      ctxs.forEach(c => { if (c.state === 'closed') ctxs.delete(c); else if (c.state === 'running') { slept.add(c); c.suspend(); } });
      document.querySelectorAll('audio,video').forEach(m => { if (!m.paused) { media.add(m); m.pause(); } });
      window.speechSynthesis.cancel();                            // 캐릭터 목소리(voice.js)까지 함께 멈춰요
    } else {
      slept.forEach(c => c.resume().catch(() => { })); slept.clear();
      media.forEach(m => m.play().catch(() => { })); media.clear();
    }
  });
})();
