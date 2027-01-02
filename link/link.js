// 슈연린팜 놀이터 태블릿 연결: 네 자리 숫자로 태블릿 두 대를 이어요. 서버는 link-server/ (Cloudflare).
//   const L = PGLink.open({ game: 'monster', on(type, d) {...} })
//   L.make()  L.join('1234')  L.send({...})  L.bye()
//   on: 'room' {code, seat, peer}  방에 들어옴(seat 0이 방을 만든 쪽)   'peer' true/false  상대가 있음/잠깐 끊김
//       'msg' d  상대가 보낸 것     'lost'  내 인터넷이 끊겨 다시 잇는 중   'bye'  상대가 나갔거나 방이 없어짐   'no' 'code'|'wait'|'busy'|'net'
// 보낸 것이 중간에 사라질 수 있으니(끊김), 게임은 'peer' true를 받을 때 마지막 것을 다시 보내 주세요.
// 아이 이름이나 아이가 쓴 글은 보내지 않아요.
(function () {
  'use strict';
  const SERVER = '';   // 서버를 켜면 여기에 주소를 넣어요 (예: 'wss://playground-link.○○○.workers.dev'). 비어 있으면 게임에 연결 버튼이 안 보여요
  const server = () => { try { return localStorage.getItem('pg.link.server') || SERVER; } catch (e) { return SERVER; } };
  function open({ game, on }) {
    let ws = null, room = null, first = null, done = false, tries = 0, beat = 0, again = 0, lastPong = 0;
    const tell = (t, d) => { try { on(t, d); } catch (e) { console.error('연결', e); } };
    const put = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
    function stop() { done = true; clearInterval(beat); clearTimeout(again); if (ws) { const w = ws; ws = null; w.onclose = w.onmessage = null; try { w.close(); } catch (e) {} } document.removeEventListener('visibilitychange', wake); }
    function connect() {
      if (done) return;
      const w = ws = new WebSocket(server());
      const late = setTimeout(() => w.close(), 8000);
      w.onopen = () => {
        clearTimeout(late); lastPong = Date.now();
        put(room ? { c: 'back', code: room.code, key: room.key } : first);
        clearInterval(beat); beat = setInterval(() => { if (Date.now() - lastPong > 13e3) { drop(w); return; } if (w.readyState === 1) w.send('ping'); }, 5e3);
      };
      w.onmessage = e => {
        if (w !== ws) return;
        lastPong = Date.now(); if (e.data === 'pong') return;
        let m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (m.s === 'room') { tries = 0; room = { code: m.code, key: m.key }; tell('room', { code: m.code, seat: m.seat, peer: m.peer }); if (m.peer) tell('peer', true); }
        else if (m.s === 'peer') tell('peer', !!m.on);
        else if (m.s === 'from') tell('msg', m.d);
        else if (m.s === 'bye' || m.why === 'gone') { stop(); tell('bye'); }
        else if (m.s === 'no') { stop(); tell('no', m.why); }
      };
      w.onclose = () => { clearTimeout(late); drop(w); };
    }
    // 끊기면 2분쯤 다시 이어 봐요
    function drop(w) {
      if (w !== ws || done) return;
      ws = null; w.onclose = w.onmessage = null; try { w.close(); } catch (e) {} clearInterval(beat);
      if (!room && ++tries > 2) { stop(); tell('no', 'net'); return; }
      if (room) { if (!tries++) tell('lost'); if (tries > 40) { stop(); tell('bye'); return; } }
      again = setTimeout(connect, Math.min(3000, 400 * tries));
    }
    // 화면을 껐다 켜면 바로 확인해요
    function wake() { if (!document.hidden && ws && ws.readyState === 1 && Date.now() - lastPong > 7e3) drop(ws); }
    document.addEventListener('visibilitychange', wake);
    const start = o => { if (first) return; first = o; connect(); };
    return { make: () => start({ c: 'make', game }), join: code => start({ c: 'join', game, code }), send: d => put({ c: 'to', d }), bye() { put({ c: 'bye' }); stop(); } };
  }
  window.PGLink = { open, get ready() { return !!server() && 'WebSocket' in window; } };
})();
