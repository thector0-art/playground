// 슈연린팜 놀이터 "친구랑 겨루기" 공용 화면: 방 만들기, 숫자 넣기, 만나기, 같이 시작하기, 겨루기 줄, 표정, 끝난 뒤 한 번 더
//   link.js를 먼저 불러온 뒤:
//   PGLobby({ game:'cube', title:'큐브 겨루기', button:단추, modes:[{id,i:'🧩',n:'이름',s:'설명',picks:()=>[{id,i,n,s}],ask:'무엇을 할까요?'}],
//     start(M), msg(d), fast(d), round(r, 'me'|'foe'|'draw', 상대 ms), stop() })
//   M: { seat:0|1, mode, pick, first(먼저 하는 자리), rand()(두 태블릿이 같은 난수), nick, foe, kid, on }
//     M.send(d)  꼭 차례대로 가요(끊겼다 이어져도)      M.fast(d)  빠르게 보내고, 사라져도 괜찮은 것
//     await M.sync(숫자세기)  둘 다 준비되면 같은 순간에 시작    M.solved(r, ms)  내가 먼저 끝냈을 때 → round()가 결과를 알려 줘요
//     M.bar(나, 상대)  {p:0~1, t:'글'}    M.choose(제목, 고르기들)  나 혼자 고르기    M.end('me'|'foe'|'draw', 글)    M.quit()  그만할까요?
//   place: 줄을 놓을 자리(style), small: 줄 없이 단추 둘만(점수판이 따로 있는 게임)
//   아이 이름은 보내지 않고, 정해진 별명의 번호만 보내요. 채팅은 없고 그림 표정만 있어요.
(function () {
  'use strict';
  const NICKS = ['우주대장', '로봇대장', '꽃대장', '탐험대장', '번개토끼', '용감사자', '별빛고래', '씽씽치타', '무지개용', '구름곰', '달빛여우', '초코펭귄', '딸기공룡', '바람독수리', '반짝고양이', '행복돌고래'];
  const KIDS = ['siwoo', 'yeonwoo', 'rinwoo'], EMO = ['👍', '😆', '😮', '🥳', '💪', '💖'];
  const CSS = `
.pgl,.pgl *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
.pgl{font-family:'Pretendard','Apple SD Gothic Neo','Noto Sans KR','Malgun Gothic',system-ui,sans-serif;color:#26324a;word-break:keep-all;user-select:none;-webkit-user-select:none;letter-spacing:0;line-height:1.4}
.pgl [hidden]{display:none!important}
:where(.pgl) button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation;margin:0;padding:0;min-height:0;box-shadow:none}
.pgl-veil{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;padding:12px;background:rgba(24,32,58,.58);overflow:auto;touch-action:pan-y}
.pgl-card{width:min(720px,100%);max-height:100%;overflow:auto;background:#fff;border-radius:28px;padding:20px 22px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.32)}
.pgl-card h2{margin:0 0 8px;font-size:27px;font-weight:900;line-height:1.25}
.pgl-card p{margin:6px 0;font-size:18px;font-weight:600;color:#56627c}
.pgl-card p.b{font-size:22px;font-weight:800;color:#26324a}
.pgl-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:16px}
.pgl-btn{min-height:54px;padding:8px 22px;border-radius:17px;background:#e9edf5;font-size:20px;font-weight:800;box-shadow:0 4px 0 #c6cede}
.pgl-btn.go{background:#1f9d6b;color:#fff;box-shadow:0 4px 0 #14704b}.pgl-btn.alt{background:#5b5bd6;color:#fff;box-shadow:0 4px 0 #3d3da3}
.pgl button:active{transform:translateY(3px);box-shadow:none}
.pgl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:11px;margin-top:10px}
.pgl-grid.two{grid-template-columns:1fr 1fr}
.pgl-pick{border-radius:22px;border:4px solid var(--c,#5b5bd6);background:#fff;padding:10px 8px;font-size:15px;font-weight:700;color:#56627c}
.pgl-pick i{display:block;font-style:normal;font-size:38px;line-height:1.2}.pgl-pick b{display:block;font-size:21px;font-weight:900;color:var(--c,#5b5bd6)}
.pgl-nick{display:flex;align-items:center;justify-content:center;gap:10px;font-size:18px;font-weight:700;margin:8px 0}.pgl-nick b{font-size:24px;color:#5b5bd6}
.pgl-nick button{min-width:52px;min-height:48px;border-radius:15px;background:#eceaff;font-size:24px}
.pgl-code{display:flex;justify-content:center;gap:10px;margin:10px 0}
.pgl-code span{width:58px;height:66px;border-radius:16px;border:4px solid #ffc94d;background:#fff6da;font-size:42px;font-weight:900;line-height:58px}
.pgl-code.big span{width:min(92px,20vw);height:104px;font-size:72px;line-height:96px}
.pgl-pad{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;max-width:560px;margin:8px auto 0}
.pgl-pad button{min-height:62px;border-radius:17px;background:#3a86ff;color:#fff;font-size:32px;font-weight:900;box-shadow:0 4px 0 #2459c7}.pgl-pad button:last-child{grid-column:span 2;background:#7d8790;box-shadow:0 4px 0 #5c646b}
.pgl-bar{position:fixed;z-index:8000;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);width:min(560px,calc(100vw - 16px));display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:18px;background:rgba(255,255,255,.93);box-shadow:0 4px 14px rgba(0,0,0,.2);pointer-events:none}
.pgl-bar button{pointer-events:auto;width:46px;height:46px;flex:none;border-radius:14px;background:#eef1f7;font-size:23px;padding:0;line-height:1}
.pgl-bar.small{width:auto;padding:5px}.pgl-bar.small .pgl-lanes{display:none}
.pgl-lanes{flex:1;min-width:0;display:grid;gap:4px}.pgl-lane{display:grid;grid-template-columns:88px 1fr auto;align-items:center;gap:7px;font-size:14px;font-weight:800;line-height:1.2}
.pgl-lane>b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.pgl-lane>s{text-decoration:none;display:block;height:11px;border-radius:6px;background:#dfe4ee;overflow:hidden}.pgl-lane u{display:block;height:100%;width:0;border-radius:6px;background:var(--c);transition:width .25s linear;text-decoration:none}
.pgl-lane>em{font-style:normal;min-width:44px;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.pgl-line{position:fixed;z-index:8600;left:50%;bottom:14px;transform:translateX(-50%);padding:9px 18px;border-radius:16px;background:#26324a;color:#fff;font-size:17px;font-weight:800;white-space:nowrap;pointer-events:none}
.pgl-emos{position:fixed;z-index:8100;left:50%;top:76px;transform:translateX(-50%);display:flex;gap:6px;padding:8px;border-radius:20px;background:#fff;box-shadow:0 6px 20px rgba(0,0,0,.28)}.pgl-emos button{width:54px;height:54px;border-radius:15px;background:#eef1f7;font-size:31px;padding:0;line-height:1}
.pgl-bub{position:fixed;z-index:8200;top:84px;font-size:52px;line-height:1.15;padding:5px 15px;border-radius:28px;background:#fff;box-shadow:0 5px 16px rgba(0,0,0,.25);pointer-events:none;animation:pglpop 2.4s ease-out both}.pgl-bub small{display:block;font-size:14px;font-weight:800;text-align:center}
@keyframes pglpop{0%{transform:scale(.3);opacity:0}14%{transform:scale(1.12);opacity:1}24%{transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:translateY(-16px)}}
.pgl-big{position:fixed;z-index:8500;inset:0;display:grid;place-items:center;font-size:min(34vmin,230px);font-weight:900;color:#fff;-webkit-text-stroke:10px #26324a;paint-order:stroke fill;pointer-events:none}
@media(max-height:520px){.pgl-card{padding:12px 18px}.pgl-card h2{font-size:22px}.pgl-pick i{font-size:28px}.pgl-code.big span{height:78px;font-size:54px;line-height:70px}.pgl-pad button{min-height:50px}.pgl-row{margin-top:10px}.pgl-btn{min-height:48px}}
@media(max-width:1100px) and (orientation:portrait){.pgl-bar.small{top:3px!important;padding:3px}.pgl-bar.small button{width:38px;height:38px}}
@media(max-width:520px){.pgl-lane{grid-template-columns:66px 1fr auto;font-size:13px}.pgl-pad{grid-template-columns:repeat(4,1fr)}}`;
  const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids.filter(k => k != null)); return e; };
  const jo = (w, p) => { const c = w.charCodeAt(w.length - 1) - 0xac00, has = c >= 0 && c < 11172 && c % 28; return w + { 이가: has ? '이' : '가', 을를: has ? '을' : '를', 과와: has ? '과' : '와' }[p]; };
  const int = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : a);
  const now = () => performance.now();

  window.PGLobby = function (cfg) {
    const ok = !!(window.PGLink && PGLink.ready);
    if (cfg.button) { cfg.button.hidden = !ok; cfg.button.addEventListener('click', () => open()); }
    let root = null, veil, bar, line, emos, lanes = [], X = null;   // X: 지금 이어진 방
    const ui = () => {
      if (root) return;
      document.head.append(el('style', { textContent: CSS }));
      veil = el('div', { className: 'pgl-veil', hidden: true }); line = el('div', { className: 'pgl-line', hidden: true }); emos = el('div', { className: 'pgl-emos', hidden: true }, ...EMO.map((e, i) => el('button', { textContent: e, onclick: () => { emos.hidden = true; if (X && X.net && now() - (X.emoAt || -9e3) > 1200) { X.emoAt = now(); put({ t: 'emo', i }); bubble(i, true); } } })));
      const lane = c => { const u = el('u'), b = el('b'), em = el('em'), r = el('div', { className: 'pgl-lane' }, b, el('s', {}, u), em); r.style.setProperty('--c', c); lanes.push({ u, b, em }); return r; };
      bar = el('div', { className: 'pgl-bar', hidden: true }, el('button', { textContent: '🚪', ariaLabel: '그만하기', onclick: () => quit() }), el('div', { className: 'pgl-lanes' }, lane('#1f9d6b'), lane('#ef6c3a')), el('button', { textContent: '😀', ariaLabel: '표정 보내기', onclick: () => { emos.hidden = !emos.hidden; } }));
      root = el('div', { className: 'pgl' }, bar, line, emos, veil);
      // 게임이 화면 터치와 키를 가져가지 않게 여기서 멈춰요
      for (const k of ['touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointermove', 'mousedown', 'click', 'keydown', 'keyup', 'wheel']) root.addEventListener(k, e => e.stopPropagation(), { passive: true });
      document.body.append(root);
    };
    const card = (title, body, btns = []) => { ui(); veil.replaceChildren(el('div', { className: 'pgl-card' }, el('h2', { textContent: title }), ...body, el('div', { className: 'pgl-row' }, ...btns.map(([t, c, f]) => el('button', { className: 'pgl-btn ' + c, textContent: t, onclick: f }))))); veil.hidden = false; };
    const shut = () => { if (veil) veil.hidden = true; }, P = (t, c = '') => el('p', { textContent: t, className: c }), tell = t => { ui(); line.textContent = t; line.hidden = !t; };
    const grid = (list, f, cls = '') => el('div', { className: 'pgl-grid ' + cls }, ...list.map((q, k) => { const b = el('button', { className: 'pgl-pick', onclick: () => f(q) }, q.i ? el('i', { textContent: q.i }) : null, el('b', { textContent: q.n }), q.s || ''); b.style.setProperty('--c', q.c || ['#5b5bd6', '#d9480f', '#0b7285', '#a61e4d'][k % 4]); return b; }));
    const kid = () => (cfg.kid && cfg.kid()) || (window.PGPlay && PGPlay.kid) || 'siwoo';
    // 동생에게는 읽어 줘요
    const say = (t, always) => { if (!window.speechSynthesis || cfg.mute && cfg.mute() || (kid() === 'siwoo' && !always)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = .9; const v = speechSynthesis.getVoices().filter(v => /^ko/i.test(v.lang)); const g = v.find(q => /google/i.test(q.name)) || v[0]; if (g) u.voice = g; speechSynthesis.speak(u); };
    const nickKey = () => 'pg.link.nick.' + kid();
    const nick = () => { let n = null; try { n = parseInt(localStorage.getItem(nickKey()), 10); } catch (e) {} return NICKS[n] ? n : Math.max(0, KIDS.indexOf(kid())); };
    const foeName = () => (X && X.foe ? (X.foe.nick === nick() ? '친구 ' : '') + NICKS[X.foe.nick] : '친구');
    const put = o => X && X.net && X.net.send(o);
    function bubble(i, mine) { const b = el('div', { className: 'pgl-bub' }, EMO[i], el('small', { textContent: mine ? '나' : foeName() })); b.style[mine ? 'left' : 'right'] = '12%'; root.append(b); setTimeout(() => b.remove(), 2400); }

    // ---------- 들어가기 전 ----------
    function open() {
      const b = el('b', { textContent: NICKS[nick()] });
      card('🤝 ' + cfg.title, [P('다른 태블릿에서도 이 놀이를 열고 이 버튼을 눌러요.'), el('div', { className: 'pgl-nick' }, '내 별명', b, el('button', { textContent: '🎲', ariaLabel: '다른 별명', onclick: () => { const n = (nick() + 1 + Math.floor(Math.random() * (NICKS.length - 1))) % NICKS.length; try { localStorage.setItem(nickKey(), n); } catch (e) {} b.textContent = NICKS[n]; say(NICKS[n]); } })),
        grid([{ i: '🏠', n: '방 만들기', s: '숫자가 나와요', f: () => mode(m => start(m), open) }, { i: '🔢', n: '들어가기', s: '친구 숫자를 넣어요', f: () => pad() }], q => q.f(), 'two')], [['닫기', '', shut]]);
      say('친구랑 겨루기! 방을 만들거나 친구 방에 들어가요.');
    }
    function mode(then, back) {
      const go = m => { const list = m.picks && m.picks(); if (!list) return then({ mode: m.id, pick: null }); card(m.ask || m.n, [grid(list, q => then({ mode: m.id, pick: q.id }))], [['돌아가기', '', () => (cfg.modes.length > 1 ? mode(then, back) : back())]]); say(m.ask || m.n); };
      if (cfg.modes.length === 1) return go(cfg.modes[0]);
      card('어떤 놀이를 할까요?', [grid(cfg.modes, go, cfg.modes.length === 2 ? 'two' : '')], [['돌아가기', '', back]]); say('어떤 놀이를 할까요?');
    }
    function pad(msg) {
      let code = ''; const boxes = el('div', { className: 'pgl-code' }), show = () => boxes.replaceChildren(...[0, 1, 2, 3].map(i => el('span', { textContent: code[i] || '' })));
      card('🔢 친구 숫자를 눌러요', [boxes, P(msg || ''), el('div', { className: 'pgl-pad' }, ...[...'1234567890', '⌫'].map(k => el('button', { textContent: k, ariaLabel: k === '⌫' ? '지우기' : k, onclick: () => { if (code.length > 3) return; if (k === '⌫') code = code.slice(0, -1); else { code += k; say(k); } show(); if (code.length === 4) setTimeout(() => start(null, code), 250); } })))], [['돌아가기', '', open]]);
      show(); say(msg || '친구 태블릿에 나온 숫자 네 개를 눌러요.');
    }
    function start(sel, code) {
      if (X) leave(true);
      const x = X = { seat: code ? 1 : 0, sel, phase: 'code', g: 0, foe: null, M: null, out: [], inn: 0, again: [0, 0], off: 0, rtt: 1e9, on: false };
      card(code ? '🔗 방에 들어가는 중' : '🔗 방을 만드는 중', [P('잠깐만 기다려요…', 'b')], [['그만하기', '', stopAll]]);
      x.net = PGLink.open({ game: cfg.game, on: (t, d) => { if (X === x) heard(t, d); } });
      if (code) x.net.join(code); else x.net.make();
    }
    function leave(tellFoe) { const x = X; X = null; if (!x) return; clearTimeout(x.sol); clearInterval(x.beat); if (tellFoe && x.net) x.net.bye(); if (x.M) x.M.on = false; bar.hidden = emos.hidden = true; tell(''); document.querySelectorAll('.pgl-big').forEach(b => b.remove()); if (x.played) cfg.stop(); }
    const stopAll = () => { leave(true); shut(); };
    const sorry = t => { card('🤝 ' + cfg.title, [P(t, 'b')], [['알겠어요', 'go', shut]]); say(t); };
    function quit() { if (!X) return shut(); if (!veil.hidden) return; emos.hidden = true; const n = X.g; card('정말 그만할까요?', [P('그만하면 친구도 놀이가 끝나요.')], [['계속할래요', 'go', () => { if (X && X.g === n) shut(); }], ['그만할래요', '', stopAll]]); }

    // ---------- 서버에서 온 것 ----------
    function heard(t, d) {
      if (t === 'room') {
        tell(''); if (X.seat || X.phase !== 'code' || d.peer) return; const c = [...d.code];
        card('🤝 ' + cfg.title, [P('친구 태블릿에서 이 숫자를 눌러요', 'b'), el('div', { className: 'pgl-code big' }, ...c.map(k => el('span', { textContent: k }))), P('친구를 기다리고 있어요…')], [['🔊 숫자 듣기', 'alt', () => say(c.join(', '), true)], ['그만하기', '', stopAll]]); say('친구에게 숫자를 알려 줘요. ' + c.join(', '));
      } else if (t === 'peer') { X.on = d; tell(d || !X.foe ? '' : `📶 ${foeName()}의 연결을 기다려요`); if (d) hi(); }
      else if (t === 'lost') { X.on = false; tell('📶 인터넷에 다시 잇는 중이에요'); }
      else if (t === 'msg') { if (d && typeof d === 'object') got(d); }
      else if (t === 'bye') { const s = X.phase === 'code' ? '방이 없어졌어요.' : `${jo(foeName(), '이가')} 놀이를 마쳤어요.` + (X.phase === 'over' ? ' 다음에 또 만나요!' : ''); leave(false); sorry(s); }
      else if (t === 'no') { leave(false); if (d === 'code') return pad('그 숫자의 방이 없어요. 다시 눌러 봐요.'); sorry(d === 'wait' ? '숫자를 너무 많이 눌렀어요. 10분 뒤에 다시 해요.' : d === 'busy' ? '지금은 방이 꽉 찼어요. 조금 뒤에 다시 해요.' : '연결이 안 돼요. 인터넷이 켜져 있는지 어른과 확인해요.'); }
    }
    // 이어질 때마다: 내가 어디까지 받았는지 알려 주면, 상대가 못 받은 것을 다시 보내요
    function hi() { put({ t: 'hi', nick: nick(), kid: KIDS.indexOf(kid()), g: X.g, inn: X.inn }); if (X.rdy) put(X.rdy); if (X.again[X.seat]) put({ t: 'again', g: X.g }); if (X.seat) for (let i = 0; i < 5; i++) setTimeout(() => put({ t: 'c', a: now() }), 120 + i * 90); }
    function again(from) { const list = X.out, g = X.g; (function next(i) { if (!X || X.g !== g || i >= list.length) return; let j = i, n = 0; while (j < list.length && j - i < 40 && (n += JSON.stringify(list[j]).length + 1) < 3000) j++; j = Math.max(j, i + 1); put({ t: 'es', g, n: i + 1, ds: list.slice(i, j) }); setTimeout(next, 90, j); })(from); }
    function event(n, d) { if (n !== X.inn + 1) return n <= X.inn; X.inn = n; if (d && d._ === 'sol') foeSolved(d); else if (X.hold) X.hold.push(d); else if (X.M) cfg.msg && cfg.msg(d); return true; }
    function got(d) {
      const x = X;
      if (d.t === 'hi') {
        x.foe = { nick: int(d.nick, 0, NICKS.length - 1), kid: KIDS[int(d.kid, 0, 2)] };
        if (!x.seat) { if (x.phase === 'code') { x.phase = 'meet'; deal(); } else if (d.g < x.g) put(x.go); if (x.at) put(x.at); }
        if (d.g === x.g && Number.isInteger(d.inn) && d.inn < x.out.length) again(Math.max(0, d.inn));
      } else if (d.t === 'c') put({ t: 'C', a: d.a, b: now() });
      else if (d.t === 'C') { const r = now() - d.a; if (r < x.rtt + 4) { x.rtt = Math.min(r, x.rtt); x.off = d.b - (d.a + r / 2); } }
      else if (d.t === 'emo') bubble(int(d.i, 0, EMO.length - 1), false);
      else if (d.t === 'go' && x.seat && d.g > x.g) begin(d);
      else if (d.g !== x.g) return;
      else if (d.t === 'e') { if (!event(d.n, d.d)) put({ t: 'ask', g: x.g, n: x.inn }); }
      else if (d.t === 'es' && Array.isArray(d.ds)) d.ds.forEach((q, i) => event(d.n + i, q));
      else if (d.t === 'ask') again(Math.max(0, d.n | 0));
      else if (d.t === 'f') { if (x.M && x.phase === 'play') cfg.fast && cfg.fast(d.d); }
      else if (d.t === 'rdy') { x.foeRdy = Math.max(x.foeRdy || 0, d.k); both(); }
      else if (d.t === 'at' && x.seat) fire(d.k, d.T - x.off);
      else if (d.t === 'again') { x.again[1 - x.seat] = 1; rematch(); }
    }

    // ---------- 한 판 ----------
    function deal() { X.go = { t: 'go', g: X.g + 1, mode: X.sel.mode, pick: X.sel.pick, seed: 1 + Math.floor(Math.random() * 2147483000), first: X.firstWas === undefined ? Math.floor(Math.random() * 2) : 1 - X.firstWas }; X.firstWas = X.go.first; put(X.go); begin(X.go); }
    function begin(o) {
      const x = X, had = x.played; if (had) cfg.stop(true);
      Object.assign(x, { g: o.g, out: [], inn: 0, again: [0, 0], phase: 'play', rdy: null, foeRdy: 0, at: null, k: 0, wait: {}, sols: {}, played: true, hold: [] });   // hold: 내 화면이 시작되기 전에 온 것
      let s = o.seed >>> 0; const md = cfg.modes.find(m => m.id === o.mode) || cfg.modes[0];
      const M = x.M = { seat: x.seat, mode: md.id, pick: o.pick, first: o.first ? 1 : 0, on: true, kid: kid(), foeKid: x.foe.kid, nick: NICKS[nick()], foe: foeName(), jo,
        rand: () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; },
        send: d => { if (X !== x || x.M !== M) return; x.out.push(d); if (x.on) put({ t: 'e', g: x.g, n: x.out.length, d }); },
        fast: d => { if (X === x && x.M === M && x.on) put({ t: 'f', g: x.g, d }); },
        sync: count => new Promise(r => { if (X !== x || x.M !== M) return; const k = ++x.k; x.wait[k] = { r, count }; x.rdy = { t: 'rdy', g: x.g, k }; put(x.rdy); if (x.early && x.early.k === k) fire(k, x.early.T); both(); setTimeout(() => { if (X === x && x.M === M && x.wait[k] && veil.hidden) tell(`⏳ ${jo(foeName(), '을를')} 기다려요`); }, 700); }),
        solved: (r, ms) => solved(r, Math.round(ms)), bar: (a, b) => lane(0, M.nick, a) + lane(1, M.foe, b), choose: (title, list, text) => new Promise(r => { card(title, [text ? P(text) : null, grid(list, q => { shut(); if (X === x && x.M === M) r(q.id); })].filter(Boolean), [['그만하기', '', stopAll]]); say(title); }),
        end: (who, text) => end(M, who, text), quit, say, tell, leave: t => { leave(true); sorry(t); } };
      lanes.forEach((l, i) => lane(i, i ? M.foe : M.nick, { p: 0, t: '' })); bar.hidden = false; bar.classList.toggle('small', !!cfg.small); if (cfg.place) Object.assign(bar.style, cfg.place);
      const what = md.picks && md.picks().find(p => p.id === o.pick);
      card(`${md.i} ${md.n}`, [P(`${jo(M.foe, '과와')} 만났어요!`, 'b'), P(what ? what.n : md.s || '')]); say(`${jo(M.foe, '과와')} 만났어요!`);
      setTimeout(() => { if (X !== x || x.M !== M) return; shut(); cfg.start(M); const h = x.hold; x.hold = null; h.forEach(d => cfg.msg && cfg.msg(d)); }, 1700);
    }
    const lane = (i, n, q) => { const l = lanes[i]; l.b.textContent = n; if (!q) return; l.u.style.width = Math.max(0, Math.min(1, q.p || 0)) * 100 + '%'; if (l.em.textContent !== q.t) l.em.textContent = q.t == null ? '' : q.t; };
    // 둘 다 준비되면 방을 만든 쪽 시계로 시작할 때를 정해요
    function both() { const x = X; if (x.seat || !x.rdy || x.foeRdy < x.rdy.k || (x.at && x.at.k >= x.rdy.k)) return; const k = x.rdy.k, w = x.wait[k]; x.at = { t: 'at', g: x.g, k, T: now() + (w && w.count ? 2900 : 700) }; put(x.at); fire(k, x.at.T); }
    function fire(k, T) {
      const x = X, w = x.wait[k]; if (!w) { if (k > x.k) x.early = { k, T }; return; } delete x.wait[k]; x.early = null; if (x.on) tell(''); const M = x.M, live = () => X === x && x.M === M;
      if (w.count) for (let i = 3; i > 0; i--) { const at = T - i * 800; if (at > now() - 500) setTimeout(() => { if (!live()) return; const b = el('div', { className: 'pgl-big', textContent: i }); root.append(b); setTimeout(() => b.remove(), 720); if (cfg.beep) cfg.beep(i); }, Math.max(0, at - now())); }
      setTimeout(() => { if (live()) w.r(); }, Math.max(0, T - now()));
    }
    // 먼저 끝내기: 둘이 거의 같이 끝내도 두 태블릿이 같은 결과를 보여 줘요
    function solved(r, ms) { const q = X.sols[r] || (X.sols[r] = {}); if (q.end) return; q.me = ms; X.M.send({ _: 'sol', r, ms }); settle(r); if (!q.end && !X.on) tell(`📶 ${foeName()}의 연결을 기다려요`); }
    function foeSolved(d) { const q = X.sols[d.r] || (X.sols[d.r] = {}); if (q.end) return; q.foe = d.ms; if (d.ms >= 0 && q.me === undefined) { q.me = -1; X.M.send({ _: 'sol', r: d.r, ms: -1 }); } settle(d.r); }
    function settle(r) { const q = X.sols[r]; if (q.end || q.me === undefined || q.foe === undefined) return; q.end = true; const me = q.me < 0 ? 1e12 : q.me, foe = q.foe < 0 ? 1e12 : q.foe; cfg.round && cfg.round(r, me === foe ? 'draw' : me < foe ? 'me' : 'foe', q.foe); }

    // ---------- 끝난 뒤 ----------
    function end(M, who, text) {
      const x = X; if (!x || x.M !== M || x.phase !== 'play') return; x.phase = 'over'; emos.hidden = true; const win = who === 'me', draw = who === 'draw';
      if (window.PGPlay) PGPlay.mark(`태블릿 ${cfg.title} ${draw ? '비김' : win ? '이김' : '한 판'}`);
      const t = draw ? '비겼어요! 둘 다 대단해요!' : win ? '이겼어요! 멋진 겨루기였어요!' : `${jo(M.foe, '이가')} 이겼어요. 끝까지 잘했어요!`;
      const go = () => { x.again[x.seat] = 1; put({ t: 'again', g: x.g }); card('🤝 한 번 더!', [P(`${jo(M.foe, '을를')} 기다려요…`, 'b')], [['그만하기', '', stopAll]]); rematch(); };
      const show = () => { const b = [['🔄 한 번 더!', 'go', go]]; if (!x.seat && (cfg.modes.length > 1 || cfg.modes[0].picks)) b.push(['다른 것 고르기', 'alt', () => mode(s => { if (X !== x) return; x.sel = s; go(); }, show)]); b.push(['그만하기', '', stopAll]); card(win ? '🏆 이겼어요!' : draw ? '🤝 비겼어요!' : '🤝 좋은 겨루기!', [P(t, 'b'), text ? P(text) : null].filter(Boolean), b); };
      show(); say(t);
    }
    function rematch() { if (X.seat || X.phase !== 'over' || !X.again[0] || !X.again[1]) return; deal(); }
    addEventListener('pagehide', () => { if (X && X.net) X.net.bye(); });
    return { open, get on() { return !!(X && X.M && X.phase !== 'over'); }, get M() { return X && X.M; }, quit, get debug() { return X; } };
  };
})();
