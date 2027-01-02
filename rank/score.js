// 슈연린팜 놀이터 점수판: 게임이 PGRank.add('darts', 320, {kid:'siwoo'})처럼 부르면
//  1) 이 기기에 이번 주 점수와 최고 기록을 남기고  2) 놀이 기록 모으기(play/net.js)가 연결돼 있으면 모든 태블릿의 점수를 합쳐 보여 줘요.
//  친척 집과 함께 보는 점수 서버(rank-server)는 따로 켠 집만 써요.
// 서버나 인터넷이 없어도 게임은 그대로 되고, 못 보낸 점수는 모아 두었다가 다음에 보내요.
(function () {
  'use strict';
  if (window.PGRank) return;
  // 점수 서버를 만든 뒤 주소를 여기에 적으면, 기기마다 주소를 넣지 않아도 돼요
  const SERVER = '';
  const KEY = 'pg.rank', HOUR = 3600e3, DAY = 24 * HOUR;
  const HERE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  const GAMES = [
    { id: 'jump', name: '우주 점프맵', emoji: '🚀', unit: '행성 하나를 끝까지 오르면 점수가 나와요. 빨리, 안 떨어지고, 퀴즈를 한 번에 맞히면 높아요.' },
    { id: 'pipes', name: '토관 대모험', emoji: '🥕', unit: '스테이지 하나를 통과할 때 얻은 점수예요. 동전을 모으고 깃발 꼭대기를 잡으면 높아요.' },
    { id: 'darts', name: '다트', emoji: '🎯', unit: '카운트업 8라운드 합계예요.' },
    { id: 'darts50', name: '다트 (불 50점)', emoji: '🎯', unit: '불을 모두 50점으로 바꾼 카운트업 합계예요.', extra: true },
    { id: 'gecko', name: '게코와 불씨', emoji: '🦎', unit: '한 곡의 정확도 점수예요. 보통은 1.5배, 어려움은 2배로 쳐요.' },
    { id: 'tidy', name: '정리 대작전 별', emoji: '🧹', unit: '이번 주에 모은 별이에요. 방 미션으로 하루 10개, 잠잘 준비로 하루 22개까지 받아서 매일 하면 높아요.', sum: true },   // sum: 태블릿마다 모은 것을 더한다
    { id: 'science', name: '과학 실험섬 포인트', emoji: '🧪', unit: '이번 주에 모은 과학 포인트예요. 하루 300까지 받고, 새로 배우거나 복습하면 많이 받아요.', sum: true }
  ];
  // 처음에는 삼남매 자리 셋. 서버에는 별명만 가고, kid(어느 아이인지)는 이 기기에만 남아요
  const FIRST = [{ key: 'k1', nick: '우주대장', face: '🚀', kid: 'siwoo' }, { key: 'k2', nick: '로봇대장', face: '🤖', kid: 'yeonwoo' }, { key: 'k3', nick: '꽃대장', face: '🌸', kid: 'rinwoo' }];
  const KID = { siwoo: '시우', yeonwoo: '연우', rinwoo: '린우' };

  const weekOf = t => { const d = new Date(t + 9 * HOUR); return new Date(d - ((d.getUTCDay() + 6) % 7) * DAY).toISOString().slice(0, 10); };   // 한국 시간 월요일
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  function load() {
    let s = {}; try { s = obj(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
    return { server: '', token: '', house: '', lost: false, last: '', dirty: false, board: null, ...s, players: Array.isArray(s.players) ? s.players : FIRST.map(p => ({ ...p })), weeks: obj(s.weeks), best: obj(s.best), queue: obj(s.queue), gone: obj(s.gone) };
  }
  function edit(f) {   // 다른 탭과 섞이지 않게, 바꿀 때마다 새로 읽고 바로 적는다
    const s = load(), r = f(s), now = Date.now(), keep = [weekOf(now), weekOf(now - 7 * DAY)];
    for (const w in s.weeks) if (!keep.includes(w)) delete s.weeks[w];
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} if (window.PGNet) PGNet.rank(); return r;   // 모으기가 연결돼 있으면 잠시 뒤에 올라간다
  }
  const serverOf = s => s.server || SERVER;

  // ---------- 점수 남기기 ----------
  function put(game, score, key, at) {   // 되돌리기 함수를 돌려준다
    return edit(s => {
      const w = weekOf(at), week = s.weeks[w] = obj(s.weeks[w]), g = week[game] = obj(week[game]), b = s.best[game] = obj(s.best[game]), qk = [w, game, key].join('|');
      const old = [g[key], b[key], s.queue[qk]], last = s.last;
      if (!(g[key] && g[key].score >= score)) { g[key] = { score, at }; s.queue[qk] = { game, key, score, at }; }
      if (!(b[key] >= score)) b[key] = score;
      s.last = key;
      return () => edit(t => {
        const back = (o, k, v) => { if (o) { if (v === undefined) delete o[k]; else o[k] = v; } };
        back(obj(t.weeks[w])[game], key, old[0]); back(t.best[game], key, old[1]); back(t.queue, qk, old[2]); t.last = last;
      });
    });
  }

  // ---------- 다른 태블릿의 점수 (play/net.js가 깃허브에서 받아 둔 것). 아는 모양만 골라 쓴다 ----------
  const json = k => { try { return obj(JSON.parse(localStorage.getItem(k))); } catch (e) { return {}; } };
  const num = v => Number.isFinite(v) && v > 0 ? v : 0, KEYS = /^[a-z0-9]{1,10}$/, linked = () => !!json('pg.net').token;
  const others = () => linked() ? Object.values(json('pg.rank.net')).map(x => obj(obj(x).doc)) : [];
  // 별명을 고친 때. 예전 판에서 고친 것은 때를 모르니 처음 별명보다만 새것으로 친다
  const natOf = p => num(p.nat) || (FIRST.some(f => f.key === p.key && f.nick === p.nick && f.face === p.face) ? 0 : 1);
  function mix() {   // 다른 태블릿에서 더하거나 고치거나 뺀 선수를 이 기기에도
    const s = load(); if (s.token) return; const gone = { ...s.gone }, P = new Map(s.players.map(p => [p.key, p])), was = JSON.stringify([s.players, s.gone]);
    for (const d of others()) {
      for (const k in obj(d.gone)) if (KEYS.test(k) && num(d.gone[k]) > (gone[k] || 0)) gone[k] = num(d.gone[k]);
      for (const q of Array.isArray(d.players) ? d.players : []) {
        if (!q || !KEYS.test(q.key) || typeof q.nick !== 'string' || typeof q.face !== 'string') continue;
        const n = { key: q.key, nick: q.nick.slice(0, 8), face: q.face.slice(0, 8) }, f = FIRST.find(x => x.key === q.key), nat = natOf({ ...n, nat: q.nat }), o = P.get(q.key), a = o ? natOf(o) : -1;
        if (nat > a || (nat === a && n.nick > o.nick)) P.set(q.key, { ...n, ...(f ? { kid: f.kid } : {}), ...(nat > 1 ? { nat } : {}) });
      }
    }
    const players = [...P.values()].filter(p => !(gone[p.key] > natOf(p))); if (JSON.stringify([players, gone]) === was) return;
    edit(t => { t.players = players; t.gone = gone; });
  }
  addEventListener('pgranknet', () => { mix(); dispatchEvent(new Event('pgrank')); });

  // ---------- 등수 계산: 서버 점수와 이 기기 점수를 합쳐서 ----------
  function table(which) {   // which: 'now' 이번 주, 'before' 지난주, 'best' 최고 기록
    const s = load(), now = Date.now(), w = weekOf(which === 'before' ? now - 7 * DAY : now), B = s.token && s.board, out = {}, who = {};
    const mine = k => (s.house || 'me') + ':' + k, add = (game, id, score, at) => { const g = out[game] = out[game] || {}; if (which !== 'best' && g[id] && GAMES.some(x => x.sum && x.id === game)) g[id] = { score: g[id].score + score, at: Math.max(g[id].at, at || 0) }; else if (!g[id] || g[id].score < score) g[id] = { score, at: at || 0 }; };
    if (B) {
      B.players.forEach(p => { who[p.id] = p; });
      const list = which === 'best' ? B.best : w === B.week ? B.scores : w === B.last ? B.before : []; list.forEach(r => add(r.game, r.id, r.score, r.at));
    }
    s.players.forEach(p => { who[mine(p.key)] = { id: mine(p.key), nick: p.nick, face: p.face, kid: p.kid, mine: true }; });
    if (which === 'best') for (const g in s.best) for (const k in s.best[g]) add(g, mine(k), s.best[g][k]);
    else for (const g in obj(s.weeks[w])) for (const k in s.weeks[w][g]) add(g, mine(k), s.weeks[w][g][k].score, s.weeks[w][g][k].at);
    if (!s.token) for (const d of others()) {
      const g0 = obj(which === 'best' ? d.best : obj(d.weeks)[w]);
      for (const { id: g } of GAMES) for (const k in obj(g0[g])) { const v = g0[g][k], n = num(which === 'best' ? v : obj(v).score); if (n) add(g, mine(k), n, num(obj(v).at)); }
    }
    if (which === 'best') for (const g of GAMES) if (g.sum) for (const k of ['now', 'before']) for (const r of table(k)[g.id] || []) add(g.id, r.id, r.score, r.at);   // 더해서 나온 한 주 점수도 최고 기록이 될 수 있다
    const res = {};
    for (const g in out) {
      const rows = Object.keys(out[g]).filter(id => who[id]).map(id => ({ ...who[id], ...out[g][id] })).sort((a, b) => b.score - a.score || a.at - b.at);
      rows.forEach((r, i) => { r.rank = i && rows[i - 1].score === r.score ? rows[i - 1].rank : i + 1; }); res[g] = rows;   // 같은 점수는 같은 등수
    }
    return res;
  }

  // ---------- 서버와 주고받기 ----------
  async function call(path, body, opt = {}) {
    const s = load(), base = (opt.server || serverOf(s)).replace(/\/+$/, ''); if (!base) throw new Error('noserver');
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 12000); let r, j;
    try { r = await fetch(base + path, { method: body ? 'POST' : 'GET', headers: opt.free ? {} : { Authorization: 'Bearer ' + s.token }, body: body && JSON.stringify(body), signal: stop.signal, keepalive: !!opt.keepalive }); j = await r.json(); }
    catch (e) { throw new Error('offline'); } finally { clearTimeout(timer); }
    if (!r.ok) { if (r.status === 401 && !opt.free) edit(t => { if (t.token === s.token) t.lost = true; }); throw new Error((j && j.error) || 'server'); }
    return j;
  }
  function takeBoard(b) {
    edit(s => {
      s.board = b; s.lost = false;
      b.players.filter(p => p.mine).forEach(p => { const key = p.id.split(':')[1], q = s.players.find(x => x.key === key); if (!q) s.players.push({ key, nick: p.nick, face: p.face }); else if (!s.dirty) { q.nick = p.nick; q.face = p.face; } });
      if (!s.dirty) s.players = s.players.filter(q => b.players.some(p => p.mine && p.id.endsWith(':' + q.key)));   // 다른 기기에서 지운 선수
    });
  }
  let busy = null, again = false;
  function sync(keepalive) {
    const s = load(); if (!s.token || s.lost || !serverOf(s)) return Promise.resolve(false);
    if (busy) { again = true; return busy; }
    const sent = Object.entries(s.queue).slice(0, 50), body = { scores: sent.map(q => q[1]) }; const names = JSON.stringify(s.players); if (s.dirty) body.players = s.players.map(p => ({ key: p.key, nick: p.nick, face: p.face }));
    return busy = call('/sync', body, { keepalive }).then(b => {
      edit(t => { sent.forEach(([k, q]) => { if (t.queue[k] && t.queue[k].score <= q.score) delete t.queue[k]; }); if (JSON.stringify(t.players) === names) t.dirty = false; });
      takeBoard(b); dispatchEvent(new Event('pgrank')); return true;
    }).catch(() => false).finally(() => { busy = null; if (again) { again = false; sync(); } });
  }
  // 이 기기를 연결한다. info: {pass} 우리 집 비밀번호 또는 {code} 초대 코드
  async function join(server, info) {
    const j = await call('/join', info, { server, free: true });
    edit(s => {
      const moved = s.house && s.house !== j.house, guest = j.house !== 'home'; s.server = server.replace(/\/+$/, ''); s.token = j.token; s.house = j.house; s.lost = false; s.board = null;
      if (moved || (guest && s.players.some(p => p.kid))) { s.players = []; s.weeks = {}; s.best = {}; s.queue = {}; s.last = ''; }   // 친척 집은 자기 선수를 새로 만든다
      j.players.forEach(p => { const q = s.players.find(x => x.key === p.key); if (q) { q.nick = p.nick; q.face = p.face; } else s.players.push({ ...p }); });
      s.dirty = s.players.length > j.players.length || s.dirty;
      // 연결하기 전에 이 기기에서 낸 기록도 함께 보낸다
      for (const w in s.weeks) for (const g in s.weeks[w]) for (const k in s.weeks[w][g]) s.queue[[w, g, k].join('|')] = { game: g, key: k, score: s.weeks[w][g][k].score, at: s.weeks[w][g][k].at };
    });
    await sync(); return j;
  }

  // ---------- 게임 화면 위에 잠깐 뜨는 알림 ----------
  let card = null, timer = 0; const line = [];   // 여럿이 함께 놀면 한 명씩 차례로 보여 준다
  function close() { clearTimeout(timer); if (card) card.remove(); card = null; }
  function done() { close(); if (line.length) line.shift()(); else sync(); }
  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  const CSS = `:host{all:initial;position:fixed;z-index:2147483000;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);width:max-content;max-width:calc(100vw - 20px);touch-action:manipulation}
.b{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 10px;box-sizing:border-box;padding:9px 12px;border-radius:24px;background:#fffaf0;color:#3b2f2a;font:700 17px/1.25 Jua,system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;box-shadow:0 5px 0 rgba(0,0,0,.18),0 10px 30px rgba(0,0,0,.25);word-break:keep-all;animation:d .3s ease}
@keyframes d{from{transform:translateY(-30px);opacity:0}}@media (prefers-reduced-motion:reduce){.b{animation:none}}
.f{font-size:28px;line-height:1}.m{white-space:nowrap}button,a{font:inherit;color:inherit;border:0;border-radius:999px;min-height:44px;padding:4px 14px;background:#f0e7d6;display:inline-flex;align-items:center;gap:6px;cursor:pointer;text-decoration:none;box-sizing:border-box}
a{background:#ffd95e}.x{background:none;padding:4px 10px;color:#7a6a60}`;
  function show(fill, ms) {
    close(); const host = card = el('div'); host.setAttribute('role', 'status'); const root = host.attachShadow({ mode: 'open' }), st = el('style'); st.textContent = CSS; const box = el('div', 'b'); root.append(st, box); fill(box);
    // 알림을 누른 것이 게임 조작으로 넘어가지 않게
    for (const k of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'click', 'keydown', 'keyup']) host.addEventListener(k, e => e.stopPropagation(), { passive: true });
    document.body.append(host); if (ms) timer = setTimeout(() => { if (card === host) done(); }, ms);
  }
  const btn = (text, fn, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
  const nameOf = p => p.kid ? `${p.nick} (${KID[p.kid]})` : p.nick;
  function told(game, score, p, undo, at) {
    const s = load(), row = (table('now')[game] || []).find(r => r.id === (s.house || 'me') + ':' + p.key), top = row && row.score <= score;
    show(box => {
      box.append(el('span', 'f', p.face), el('span', 'm', `${p.nick} ${score.toLocaleString()}점`), el('span', 'm', row ? (top ? `이번 주 ${row.rank}등${row.rank === 1 ? '! 🎉' : ''}` : `이번 주 최고는 ${row.score.toLocaleString()}점`) : ''),
        btn('바꾸기', () => ask(game, score, at, undo)), link(), btn('✕', done, 'x'));
      box.lastChild.setAttribute('aria-label', '닫기');
    }, 8000);
  }
  function link() { const a = el('a', '', '🏆 등수'); a.href = HERE + 'index.html'; return a; }
  function ask(game, score, at, undo) {
    const s = load(), list = s.players.slice().sort((a, b) => (b.key === s.last) - (a.key === s.last)); if (!list.length) return;
    show(box => {
      box.append(el('span', 'm', `${score.toLocaleString()}점! 누구 점수예요?`));
      list.forEach(p => box.append(btn(`${p.face} ${nameOf(p)}`, () => { if (undo) undo(); told(game, score, p, put(game, score, p.key, at), at); })));
      box.append(btn('안 남기기', () => { if (undo) undo(); done(); }, 'x'));
    }, 30000);
  }
  // 게임이 부르는 함수. who: {kid:'siwoo'} 또는 {name:'시우'}, 모르면 물어본다
  function add(game, score, who = {}) {
    try {
      if (window.PGPlay && PGPlay.guest) return;   // 슈연린팜으로 놀면 등수에 남기지 않는다
      score = Math.round(score); if (!GAMES.some(g => g.id === game) || !(score > 0)) return;
      if (who.quiet) { const q = load().players.find(x => x.kid === who.kid); if (q) { const s = load(), g = obj(obj(s.weeks[weekOf(Date.now())])[game])[q.key]; if (!g || g.score < score) put(game, score, q.key, Date.now()); } return; }   // 알림 없이 적기만
      if (card) { line.push(() => add(game, score, who)); return; }
      const at = Date.now(), name = String(who.name || '').trim(), p = load().players.find(q => who.kid ? q.kid === who.kid : name && (q.nick === name || KID[q.kid] === name));
      const k = p ? p.kid : !name || name === '나' ? window.PGPlay && PGPlay.kid : ''; if (k && window.PGPlay) PGPlay.mark('한 판 점수', score, k);   // 놀이 기록(부모님 화면)
      if (p) told(game, score, p, put(game, score, p.key, at), at); else ask(game, score, at);
    } catch (e) { console.warn('점수판', e); }   // 점수판 때문에 게임이 멈추면 안 된다
  }

  window.PGRank = { add, table, sync, join, call, load, edit, mix, linked, weekOf, nameOf, GAMES, KID, SERVER };
  addEventListener('online', () => sync()); addEventListener('pagehide', () => { if (Object.keys(load().queue).length) sync(true); });
  if (Object.keys(load().queue).length) setTimeout(sync, 1500);
  mix();
})();
