// 부모님 화면: 비밀번호, 놀이 달력, 게임별 기록, 태블릿 기록 모으기
(() => {
  'use strict';
  const P = window.PGPlay, Net = window.PGNet, { raw, IDS, KIDS } = P, app = document.getElementById('app'), $ = s => app.querySelector(s), on = (s, f) => app.querySelectorAll(s).forEach(b => b.addEventListener('click', () => f(b)));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const two = n => String(n).padStart(2, '0'), day = (d = new Date()) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  const SUB = { math: '수학', num: '숫자', ko: '국어·한글', word: '낱말', idiom: '사자성어·속담', en: '영어', sci: '과학', music: '음악', shape: '도형·공간', type: '타자', etc: '그 밖' };
  const GAME = Object.fromEntries(window.GAMES.map(g => [g.id, g]));
  // 저장 공간이나 다른 태블릿에서 온 기록은 아는 모양만 골라 쓴다
  const num = (v, max) => Number.isFinite(v) && v > 0 ? Math.min(v, max) : 0;
  const clean = a => (Array.isArray(a) ? a : []).filter(x => x && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(x.t) && GAME[x.g]).map(x => {
    const q = {}; for (const k in x.q && typeof x.q === 'object' ? x.q : {}) if (SUB[k] && Array.isArray(x.q[k])) q[k] = [num(x.q[k][0], 9999), num(x.q[k][1], 9999)];
    return { t: x.t, e: num(x.e, 9e15), g: x.g, s: num(x.s, 86400), n: num(x.n, 9999), ok: num(x.ok, 9999), q, m: (Array.isArray(x.m) ? x.m : []).filter(Array.isArray).slice(0, 40).map(m => [String(m[0]).slice(0, 40), Number.isFinite(m[1]) ? m[1] : null, /^\d\d:\d\d$/.test(m[2]) ? m[2] : '']) };
  });

  /* ---------- 오래된 달은 넓은 저장 공간(IndexedDB)으로 옮긴다 ---------- */
  let old = {};
  const box = new Promise(ok => { try { const q = indexedDB.open('pg-play', 1); q.onupgradeneeded = () => q.result.createObjectStore('old'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch (e) { ok(null); } });
  async function archive() {
    const b = await box; IDS.forEach(k => { old[k] = []; }); if (!b) return;
    const all = () => new Promise(ok => { const o = {}, q = b.transaction('old').objectStore('old').openCursor(); q.onsuccess = () => { const c = q.result; if (!c) return ok(o); o[c.key] = c.value; c.continue(); }; q.onerror = () => ok(o); });
    const have = await all(), d = new Date(), edge = day(new Date(d.getFullYear(), d.getMonth() - 1, 1)).slice(0, 7);
    for (const k of IDS) {
      const a = P.read(k), go = a.filter(x => x.t && x.t.slice(0, 7) < edge); if (!go.length) continue;
      for (const m of new Set(go.map(x => x.t.slice(0, 7)))) { const key = k + '-' + m, was = have[key] || [], seen = new Set(was.map(x => x.t)); have[key] = was.concat(go.filter(x => x.t.startsWith(m) && !seen.has(x.t))); }
      const done = await new Promise(ok => { const t = b.transaction('old', 'readwrite'); for (const key in have) if (key.startsWith(k + '-')) t.objectStore('old').put(have[key], key); t.oncomplete = () => ok(true); t.onerror = t.onabort = () => ok(false); });
      if (done) raw.set(P.LOG + k, P.read(k).filter(x => !(x.t && x.t.slice(0, 7) < edge)));
    }
    for (const key in have) { const k = key.split('-')[0]; if (old[k]) old[k] = old[k].concat(have[key]); }
  }
  const mine = k => (old[k] || []).concat(P.read(k));
  const all = k => { const seen = new Set(); return clean(mine(k)).concat(Net.docs(k)).filter(x => { const i = x.t + x.g; return !seen.has(i) && seen.add(i); }).sort((a, b) => a.t < b.t ? -1 : 1); };

  /* ---------- 비밀번호 ---------- */
  const PIN = () => { const p = raw.get('pg.pin'); return /^\d{4}$/.test(p) ? p : '0000'; };
  let keys = null; addEventListener('keydown', e => { if (!keys) return; if (/^\d$/.test(e.key)) keys(e.key); else if (e.key === 'Backspace') keys('B'); });
  function pad(at, title, done) {
    let v = ''; at.innerHTML = `<div class="pin"><h2>${title}</h2><div class="dots" role="status" aria-label="0자리 입력">${'<i></i>'.repeat(4)}</div><p aria-live="polite"></p><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('')}<span></span><button data-n="0">0</button><button class="w" data-n="B">지우기</button></div></div>`;
    const show = () => { at.querySelectorAll('.dots i').forEach((i, n) => i.classList.toggle('on', n < v.length)); at.querySelector('.dots').setAttribute('aria-label', v.length + '자리 입력'); };
    keys = n => { at.querySelector('.pin p').textContent = ''; v = n === 'B' ? v.slice(0, -1) : (v + n).slice(0, 4); show(); if (v.length === 4) { const w = v; v = ''; setTimeout(() => { const e = done(w); if (e && at.querySelector('.pin')) { at.querySelector('.pin p').textContent = e; show(); } }, 120); } };
    at.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => keys(b.dataset.n)));
  }
  function gate() {
    pad(app, '부모님 비밀번호', w => { if (w !== PIN()) return '비밀번호가 달라요.'; keys = null; render(); return ''; });
    let n = 0; $('.pin h2').addEventListener('click', () => { if (++n === 10) { raw.set('pg.pin', '0000'); $('.pin p').textContent = '비밀번호를 0000으로 되돌렸어요.'; } });
  }

  /* ---------- 화면 ---------- */
  let kid = IDS.includes(P.player()) ? P.player() : 'siwoo', view = 'cal', mon = day().slice(0, 7), pick = day(), span = 7;
  const name = k => KIDS.find(x => x[0] === k)[1], color = k => ({ siwoo: '#2c66c9', yeonwoo: '#a86200', rinwoo: '#b8336c' })[k];
  const sum = (l, f) => l.reduce((a, x) => a + f(x), 0), mins = s => s < 60 ? (s ? '1분 안쪽' : '0분') : s < 3600 ? Math.round(s / 60) + '분' : `${Math.floor(s / 3600)}시간${Math.round(s % 3600 / 60) ? ' ' + Math.round(s % 3600 / 60) + '분' : ''}`;
  const rate = l => { const n = sum(l, x => x.n); return n ? Math.round(sum(l, x => x.ok) / n * 100) + '%' : '-'; };
  const nums = l => `<div class="nums">${l.map(([b, t]) => `<div><b>${b}</b><span>${t}</span></div>`).join('')}</div>`, seg = (c, key, l, now) => `<div class="seg ${c}">${l.map(([v, t]) => `<button data-${key}="${v}" aria-pressed="${v === now}"${c ? ` style="--kc:${color(v)}"` : ''}>${t}</button>`).join('')}</div>`;
  const nameDay = s => { const d = new Date(s + 'T12:00'); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일`; };
  const subs = l => { const o = {}; l.forEach(x => { for (const k in x.q) { o[k] = o[k] || [0, 0]; o[k][0] += x.q[k][0]; o[k][1] += x.q[k][1]; } }); return Object.entries(o).sort((a, b) => b[1][0] - a[1][0]); };
  const mark = m => esc(m[0]) + (m[1] === null ? '' : ` <b>${m[1].toLocaleString()}점</b>`);

  function cal() {
    const log = all(kid), by = {}; log.forEach(x => { (by[x.t.slice(0, 10)] = by[x.t.slice(0, 10)] || []).push(x); });
    const [y, m] = mon.split('-').map(Number), now = day(), lead = new Date(y, m - 1, 1).getDay(), last = new Date(y, m, 0).getDate(), L = log.filter(x => x.t.startsWith(mon)), days = new Set(L.map(x => x.t.slice(0, 10))).size, first = (log[0] ? log[0].t : now).slice(0, 7);
    if (!pick.startsWith(mon)) pick = now.startsWith(mon) ? now : [...new Set(L.map(x => x.t.slice(0, 10)))].pop() || mon + '-01';
    const cells = '<span></span>'.repeat(lead) + Array.from({ length: last }, (_, i) => { const d = `${mon}-${two(i + 1)}`, l = by[d] || [], s = sum(l, x => x.s), v = !l.length ? 0 : s >= 3600 ? 3 : s >= 1200 ? 2 : 1; return `<button class="v${v}${d === now ? ' now' : ''}" data-day="${d}" aria-pressed="${d === pick}"${d > now ? ' disabled' : ''} aria-label="${nameDay(d)}, ${l.length ? mins(s) : '기록 없음'}"><b>${i + 1}</b>${l.length ? `<span>${Math.max(1, Math.round(s / 60))}분</span>` : ''}</button>`; }).join('');
    const D = by[pick] || [], sb = subs(D);
    return `<div class="two"><section class="box"><div class="mon"><button data-mon="-1" aria-label="이전 달"${mon <= first ? ' disabled' : ''}>◀</button><h2>${y}년 ${m}월</h2><button data-mon="1" aria-label="다음 달"${mon >= now.slice(0, 7) ? ' disabled' : ''}>▶</button></div><div class="cal"><i>일</i><i>월</i><i>화</i><i>수</i><i>목</i><i>금</i><i>토</i>${cells}</div>
<p class="leg"><i style="background:#dff1e2"></i>20분 안쪽<i style="background:#a9dab3"></i>20분 넘게<i style="background:#2f7d4f"></i>1시간 넘게</p>${nums([[days + '일', '이달에 논 날'], [mins(sum(L, x => x.s)), '논 시간'], [sum(L, x => x.n), '푼 문제'], [rate(L), '맞힌 비율']])}</section>
<section class="box" id="day"><h2>${nameDay(pick)}</h2>${D.length ? `<p>${mins(sum(D, x => x.s))} 놀았어요.${sum(D, x => x.n) ? ` 문제는 ${sum(D, x => x.n)}개를 풀어 ${sum(D, x => x.ok)}개를 맞혔어요.` : ''}</p>${sb.length ? `<p class="none">${sb.map(([k, v]) => `${SUB[k]} ${v[1]}/${v[0]}`).join(' · ')}</p>` : ''}
<ul class="runs">${D.map(x => `<li><i aria-hidden="true">${GAME[x.g].emoji}</i><span>${esc(GAME[x.g].title)}</span><em>${x.t.slice(11, 16)} · ${mins(x.s)}</em>${x.n || x.m.length ? `<small>${[x.n ? `${x.n}문제 중 ${x.ok}개 맞힘` : '', ...x.m.map(mark)].filter(Boolean).join('<br>')}</small>` : ''}</li>`).join('')}</ul>` : '<p class="none">이날은 놀이 기록이 없어요.</p>'}</section></div>`;
  }
  function games() {
    const from = span ? day(new Date(Date.now() - (span - 1) * 864e5)) : '', L = all(kid).filter(x => x.t >= from), G = {}; L.forEach(x => { (G[x.g] = G[x.g] || []).push(x); });
    const rows = Object.entries(G).map(([id, l]) => { const sc = l.flatMap(x => x.m).filter(m => m[1] !== null), best = sc.sort((a, b) => b[1] - a[1])[0]; return { id, s: sum(l, x => x.s), c: l.length, n: sum(l, x => x.n), r: rate(l), best, done: l.flatMap(x => x.m).length }; }).sort((a, b) => b.s - a.s), top = Math.max(1, ...rows.map(r => r.s)), sb = subs(L);
    return `${seg('', 'span', [[7, '최근 7일'], [30, '30일'], [0, '전체']], span)}${nums([[mins(sum(L, x => x.s)), '논 시간'], [rows.length + '가지', '논 게임'], [sum(L, x => x.n), '푼 문제'], [rate(L), '맞힌 비율']])}
<h2>게임별 기록</h2>${rows.length ? `<ul class="games">${rows.map(r => `<li><span>${GAME[r.id].emoji} ${esc(GAME[r.id].title)}<small>${r.c}번 · ${mins(r.s)}</small></span><span class="t" aria-hidden="true"><i style="width:${Math.max(1, r.s / top * 100)}%"></i></span><em>${[r.n ? `${r.n}문제, ${r.r} 맞힘` : '', r.best ? `최고 ${r.best[1].toLocaleString()}점` : r.done ? `${r.done}번 끝까지 함` : ''].filter(Boolean).join('<br>')}</em></li>`).join('')}</ul>` : '<p class="none">이 기간에는 놀이 기록이 없어요.</p>'}
${sb.length ? `<h2>과목별로 맞힌 비율</h2><ul class="games">${sb.map(([k, v]) => `<li><span>${SUB[k]}</span><span class="t" aria-hidden="true"><i style="width:${v[1] / v[0] * 100}%"></i></span><em>${Math.round(v[1] / v[0] * 100)}% (${v[1]}/${v[0]})</em></li>`).join('')}</ul>` : ''}`;
  }
  const setting = () => `<h2>태블릿 기록 모으기</h2><div id="net"></div><h2>슈연린팜으로 놀기</h2><p class="none">처음 화면에서 슈연린팜을 고르면 놀이 기록, 등수, 게임 진도가 아이들 것과 따로예요. 함께 만드는 그림책과 큐리 일지만 온 가족이 같은 것을 봐요.</p><h2>부모님 비밀번호</h2><p class="none">${PIN() === '0000' ? '지금은 처음 비밀번호 0000이에요. 바꿔 두시는 게 좋아요.' : '바꾼 비밀번호를 쓰고 있어요.'}</p><div class="row"><button class="b" id="chpin">비밀번호 바꾸기</button></div><div id="pinbox"></div>`;

  const MSG = { bad: '연결 코드가 아니에요. 처음부터 끝까지 복사했는지 봐 주세요.', key: '열쇠가 맞지 않거나 기간이 끝났어요. 새로 만들어 넣어 주세요.', deny: '이 저장소에 쓸 수 없어요. 저장소 이름과 쓰기 권한(Contents)을 확인해 주세요.', open: '누구나 볼 수 있는 저장소라서 연결하지 않았어요. 비공개 저장소를 써 주세요.', net: '인터넷에 연결할 수 없어요. 잠시 뒤 다시 눌러 주세요.' };
  const REPO = 'thector0-art/mathbook-data', SITE = 'https://thector0-art.' + 'github.io/playground/play/#join=';   // 나눠 적은 것은 앱을 만들 때 주소가 앱 안 경로로 바뀌지 않게
  async function link(text, out, done) { out.innerHTML = '<p class="msg">연결하는 중이에요…</p>'; const e = await Net.link(text, REPO); if (!out.isConnected) return; if (e) out.innerHTML = `<p class="msg">${MSG[e] || MSG.net}</p>`; else done(); }
  function netBox() {
    const at = $('#net'); if (!at) return;
    if (Net.linked()) {
      at.innerHTML = `<p class="none" id="ns">${Net.status()}</p>${Net.adopted() ? '<p class="none">이 브라우저에서 연결한 수학 공책과 같은 곳에 모아요.</p>' : ''}<div class="row"><button class="b" id="nc">다른 태블릿 연결하기</button><button class="b" id="nr">지금 확인하기</button><button class="b" id="nx">연결 끊기</button></div><div id="no" aria-live="polite"></div>`;
      on('#nr', async () => { await Net.again(); await Net.pull(); }); on('#nx', b => { if (b.dataset.sure) { Net.unlink(); netBox(); } else { b.dataset.sure = 1; b.textContent = '한 번 더 누르면 끊어요'; } });
      on('#nc', async () => { const u = SITE + Net.code(); let ok = false; try { await navigator.clipboard.writeText(u); ok = true; } catch (e) {} $('#no').innerHTML = `<div class="msg"><p>${ok ? '연결 링크를 복사했어요.' : '아래 링크를 길게 눌러 복사해 주세요.'} 카카오톡 ‘나와의 채팅’ 등으로 다른 태블릿에 보낸 뒤, 그 태블릿 놀이터의 부모님 화면 설정에 붙여 넣으면 돼요. 이 링크는 가족 말고는 보내지 마세요.</p><input class="code" readonly aria-label="연결 링크"></div>`; const i = $('#no input'); i.value = u; i.addEventListener('focus', () => i.select()); });
      return;
    }
    const web = /github\.io$|^localhost$/.test(location.hostname);
    at.innerHTML = `<p class="none">한 번만 연결하면 태블릿마다 논 기록이 모여서 달력에 함께 나와요. 수학 공책에서 만든 연결 링크나 열쇠를 그대로 쓰면 돼요. 수학 공책의 부모님 화면 설정에서 ‘다른 태블릿 연결하기’를 누르면 링크가 복사돼요. 아이 이름은 보내지 않아요.</p>${web ? '<details><summary>열쇠가 아직 없을 때</summary><ol class="how"><li><a href="https://github.com/new?name=mathbook-data&visibility=private" target="_blank" rel="noopener">깃허브에서 비공개 저장소 만들기</a>를 열고 아래 초록 단추를 눌러요.</li><li><a href="https://github.com/settings/personal-access-tokens/new?name=mathbook&expires_in=none&contents=write" target="_blank" rel="noopener">열쇠 만들기</a>를 열고, Only select repositories에서 mathbook-data만 골라 만든 뒤 복사해요.</li></ol></details>' : ''}<div class="row"><input class="code" id="nk" placeholder="연결 링크나 열쇠를 붙여 넣어 주세요" aria-label="연결 링크나 열쇠" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="b go" id="ng">연결하기</button></div><div id="no" aria-live="polite"></div>`;
    on('#ng', () => link($('#nk').value, $('#no'), netBox));
  }

  let open = false;
  function render() {
    open = true; const y = scrollY; app.innerHTML = `<div class="bar">${view === 'set' ? '<span></span>' : seg('kid', 'kid', IDS.map(k => [k, name(k)]), kid)}${seg('', 'view', [['cal', '놀이 달력'], ['game', '게임별 기록'], ['set', '설정']], view)}</div>${{ cal, game: games, set: setting }[view]()}`; scrollTo(0, y);
    on('[data-kid]', b => { kid = b.dataset.kid; render(); }); on('[data-view]', b => { view = b.dataset.view; render(); scrollTo(0, 0); }); on('[data-span]', b => { span = +b.dataset.span; render(); });
    on('[data-mon]', b => { const [y2, m] = mon.split('-').map(Number); mon = day(new Date(y2, m - 1 + +b.dataset.mon, 1)).slice(0, 7); render(); }); on('[data-day]', b => { pick = b.dataset.day; render(); if (innerWidth < 861) $('#day').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    if (view === 'set') { netBox(); on('#chpin', () => { const at = $('#pinbox'), ask = () => pad(at, '새 비밀번호 네 자리', w => { pad(at, '한 번 더 눌러 주세요', w2 => { if (w2 !== w) { ask(); return ''; } keys = null; raw.set('pg.pin', w); render(); $('#pinbox').innerHTML = '<p class="msg">비밀번호를 바꿨어요. 이 태블릿의 놀이터에만 적용돼요.</p>'; return ''; }); return ''; }); ask(); at.scrollIntoView({ block: 'nearest' }); }); }
  }
  Net.on(() => { if (!open) return; if (view === 'set') { const n = $('#ns'); if (n) n.textContent = Net.status(); } else render(); });

  const join = location.hash.match(/^#join=([\w-]+)$/); if (join) history.replaceState(null, '', location.pathname + location.search);
  archive().catch(() => {}).then(async () => {
    Net.start(mine, clean);
    if (!join) return gate();
    app.innerHTML = '<div class="pin"><h2>이 태블릿의 놀이 기록도 함께 모을까요?</h2><div class="row" style="justify-content:center"><button class="b go" id="yes">연결하기</button><button class="b" id="nope">그만두기</button></div><div id="no" aria-live="polite"></div></div>';
    on('#nope', gate); on('#yes', () => link(join[1], $('#no'), gate));
  });
})();
