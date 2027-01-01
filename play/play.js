// 슈연린팜 놀이 기록: 누가, 무엇을, 얼마나 놀았고 문제와 점수가 어땠는지 적어 둬요. 부모님 화면은 play/index.html.
// 게임에서는 다른 스크립트보다 먼저 <script src=".../play/play.js" data-game="jump"></script>
//   PGPlay.who('siwoo')          게임 안에서 아이를 골랐을 때 (그 아이 기록으로 적혀요)
//   PGPlay.quiz(true, 'math')    문제 하나를 풀 때마다 (맞음/틀림, 과목)
//   PGPlay.mark('3번 행성 통과', 850)  한 판이 끝났을 때 (점수는 없어도 돼요). 아이 이름이나 아이가 쓴 글은 넣지 않아요
// '슈연린팜'(guest)으로 놀면 아무것도 적지 않고, 게임 저장도 따로 해서 아이들 진도와 점수가 바뀌지 않아요.
//   data-share가 있는 게임(그림책, 큐리 일지)은 온 가족이 함께 쓰는 것이라 저장을 나누지 않아요.
(function () {
  'use strict';
  if (window.PGPlay) return;
  const me = document.currentScript, GAME = me.dataset.game || '', HERE = me.src.replace(/[^/]*$/, '');
  const KIDS = [['siwoo', '시우', '🚀', '#4f8df5'], ['yeonwoo', '연우', '⭐', '#f5a623'], ['rinwoo', '린우', '🎀', '#f06fa4'], ['guest', '슈연린팜', '🏡', '#4f9d57']];
  const IDS = ['siwoo', 'yeonwoo', 'rinwoo'], WHO = 'pg.who', LOG = 'pg.play.', LONG = 4 * 3600e3, IDLE = 90e3, JOIN = 3 * 60e3;
  const SP = Storage.prototype, get0 = SP.getItem, set0 = SP.setItem, del0 = SP.removeItem;
  // 슈연린팜 모드에서도 진짜 저장 공간을 보는 함수
  const raw = {
    get(k) { try { return JSON.parse(get0.call(localStorage, k)); } catch (e) { return null; } },
    set(k, v) { try { set0.call(localStorage, k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { del0.call(localStorage, k); } catch (e) {} }
  };
  const isKid = k => IDS.includes(k);
  // 지금 노는 사람. 4시간 넘게 쉬었으면 다시 물어봐요
  const player = () => { const w = raw.get(WHO), d = w && Date.now() - w.at; return w && (isKid(w.id) || w.id === 'guest') && d > -6e4 && d < LONG ? w.id : ''; };
  const setPlayer = id => raw.set(WHO, { id, at: Date.now() });
  const alive = () => { const w = raw.get(WHO); if (w && w.id) { w.at = Date.now(); raw.set(WHO, w); } };

  const first = player(), guest = first === 'guest';
  if (guest && GAME && !('share' in me.dataset)) {
    const P = 'pg.guest:', own = s => { try { return s === localStorage; } catch (e) { return false; } };
    SP.getItem = function (k) { return get0.call(this, own(this) ? P + k : k); };
    SP.setItem = function (k, v) { return set0.call(this, own(this) ? P + k : k, v); };
    SP.removeItem = function (k) { return del0.call(this, own(this) ? P + k : k); };
    const clear0 = SP.clear; SP.clear = function () { if (!own(this)) return clear0.call(this); Object.keys(localStorage).filter(k => k.startsWith(P)).forEach(k => del0.call(localStorage, k)); };
    if (window.IDBFactory) { const open = IDBFactory.prototype.open, drop = IDBFactory.prototype.deleteDatabase; IDBFactory.prototype.open = function (n, ...v) { return open.call(this, P + n, ...v); }; IDBFactory.prototype.deleteDatabase = function (n) { return drop.call(this, P + n); }; }
  }

  /* ---------- 기록 ----------
     한 번 논 것 = { t: 시작, e: 끝(밀리초), g: 게임, s: 논 시간(초), n: 푼 문제, ok: 맞힌 문제, q: {과목: [푼, 맞힌]}, m: [[한 일, 점수, 시각]] } */
  const two = n => String(n).padStart(2, '0');
  const stamp = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`;
  const read = k => { const a = raw.get(LOG + k); return Array.isArray(a) ? a : []; };
  let kid = isKid(first) ? first : '', cur = null, lastInput = Date.now(), lastTick = Date.now(), dirty = false;
  const worth = c => c && (c.s >= 10 || c.n || c.m.length);
  function save() {
    if (!dirty || !worth(cur)) return; dirty = false; cur.e = Date.now(); alive();
    const a = read(kid); let i = a.length - 1; while (i >= 0 && a[i].t !== cur.t) i--; if (i < 0) a.push(cur); else a[i] = cur;
    if (!raw.set(LOG + kid, a)) raw.set(LOG + kid, a.slice(-60));   // 저장 공간이 모자라면 최근 것만
    if (window.PGNet) PGNet.push(kid);
  }
  function begin() {
    cur = null; if (!GAME || !kid || guest) return;
    const a = read(kid), l = a[a.length - 1], now = Date.now();
    cur = l && l.g === GAME && now - l.e < JOIN && now >= l.e ? l : { t: stamp(new Date()), e: now, g: GAME, s: 0, n: 0, ok: 0, q: {}, m: [] };
  }
  function who(k) { if (guest || !isKid(k) || k === kid) return; save(); kid = k; begin(); }
  function quiz(ok, sub) {
    if (!cur) return; const k = /^[a-z0-9]{1,8}$/.test(sub || '') ? sub : 'etc', q = cur.q[k] || (cur.q[k] = [0, 0]);
    cur.n++; q[0]++; if (ok) { cur.ok++; q[1]++; } dirty = true; save();
  }
  function mark(text, score, k) {
    if (guest) return; if (k && k !== kid) { if (!isKid(k)) return; const was = kid; who(k); mark(text, score); if (was) who(was); return; }   // 여럿이 함께 논 판
    if (!cur) return; cur.m.push([String(text).slice(0, 40), Number.isFinite(score) ? Math.round(score) : null, stamp(new Date()).slice(11, 16)]); if (cur.m.length > 40) cur.m.shift(); dirty = true; save();
  }
  function tick() { const now = Date.now(), d = now - lastTick; lastTick = now; if (!cur || document.hidden || now - lastInput > IDLE) return; cur.s = Math.round((cur.s + Math.min(d, 2000) / 1000) * 10) / 10; dirty = true; }
  const safe = f => function () { try { return f.apply(null, arguments); } catch (e) { console.warn('놀이 기록', e); } };   // 기록 때문에 게임이 멈추면 안 돼요

  /* ---------- 누가 노는지 묻기 ---------- */
  function ask(done) {
    const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>:host{all:initial;position:fixed;inset:0;z-index:2147483600;touch-action:manipulation}
.v{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(40,52,38,.72);overflow:auto}
.b{margin:auto;box-sizing:border-box;width:min(640px,100%);padding:24px 20px;border-radius:30px;background:#fffaf0;color:#3b2f2a;text-align:center;font:400 20px/1.35 Jua,system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all}
h2{margin:0 0 16px;font-size:30px;font-weight:400}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}@media(max-width:560px){.g{grid-template-columns:1fr 1fr}}
button{font:inherit;font-size:24px;color:inherit;cursor:pointer;min-height:132px;padding:12px 6px;border-radius:24px;border:4px solid var(--c);background:#fff}button i{display:block;font-style:normal;font-size:50px;line-height:1.2}button:focus-visible{outline:4px solid #3b2f2a;outline-offset:2px}
p{margin:16px 0 0;font-size:16px;color:#6b5a50}</style><div class="v" role="dialog" aria-modal="true" aria-label="누가 놀까요?"><div class="b"><h2>누가 놀까요?</h2><div class="g"></div><p>슈연린팜으로 놀면 아이들 기록에 남지 않아요.</p></div></div>`;
    KIDS.forEach(([id, name, face, c]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.style.setProperty('--c', c); const i = document.createElement('i'); i.textContent = face; b.append(i, name); b.onclick = () => { setPlayer(id); host.remove(); done(id); }; root.querySelector('.g').append(b); });
    for (const k of ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'click', 'keydown', 'keyup']) host.addEventListener(k, e => e.stopPropagation(), { passive: true });
    document.body.append(host); const f = root.querySelector('button'); if (f) f.focus({ preventScroll: true });
  }

  window.PGPlay = { who: safe(who), quiz: safe(quiz), mark: safe(mark), player, setPlayer, ask, raw, read, guest, IDS, KIDS, LOG, HERE, save: safe(save), get kid() { return kid; } };
  if (!GAME) return;

  for (const k of ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel']) addEventListener(k, () => { lastInput = Date.now(); }, { capture: true, passive: true });
  setInterval(safe(tick), 1000); setInterval(safe(save), 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { PGPlay.save(); if (window.PGNet) PGNet.flush(); } else lastTick = lastInput = Date.now(); });
  addEventListener('pagehide', PGPlay.save);
  begin();
  const ready = f => document.body ? f() : addEventListener('DOMContentLoaded', f);
  if (!first) ready(() => ask(id => { if (id === 'guest') { location.reload(); return; } kid = id; lastTick = lastInput = Date.now(); begin(); }));
  // 태블릿 기록 모으기가 연결돼 있으면 노는 동안에도 올려요
  if (!guest && ((window.PG_KEY && !(raw.get('pg.net') || {}).off) || (raw.get('pg.net') || {}).token || (!raw.get('pg.net') && (raw.get('mathbook-net') || {}).token))) ready(() => { const s = document.createElement('script'); s.src = HERE + 'net.js'; s.onload = () => PGNet.start(read, null, true); document.body.append(s); });
})();
