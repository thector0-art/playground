// 피아노 타자 극장: 화면과 놀이
(() => {
  'use strict';
  const $ = s => document.querySelector(s), L = window.LESSONS, S = window.Sound, SONGS = window.SONGS, GROUPS = window.SONG_GROUPS;
  const menu = $('#menu'), modal = $('#modal'), playEl = $('#play'), cv = $('#cv'), g = cv.getContext('2d'), board = $('#board');
  const KIDS = {
    siwoo: { n: '시우', f: '🚀', c: '#4f8df5', s: '화면 피아노와 블루투스 키보드', whites: 15, star: [.95, .8] },
    yeonwoo: { n: '연우', f: '⭐', c: '#f5a623', s: '낱말과 곱하기를 피아노로', whites: 10, star: [.9, .7] },
    rinwoo: { n: '린우', f: '🎀', c: '#f06fa4', s: '노래하며 글자와 숫자 찾기', whites: 8, star: [.85, .6] }
  };
  // 난이도 [쉬움, 보통, 어려움]: gap 키보드 글자 사이 · tgap 화면 피아노 글자 사이 · pgap 피아노 치기 음 사이 · cgap 셈 사이 · fall 글자가 내려오는 시간 · look 피아노 치기 음표가 보이는 시간 (모두 초) · win 공연에서 맞은 걸로 보는 차이 · rate 음악 빠르기
  const LV = ['쉬움', '보통', '어려움'], LEVEL = {
    siwoo: { gap: [.45, .3, .2], tgap: [1, .55, .34], pgap: [.3, .2, .1], cgap: [2.4, 1.6, 1.1], fall: [1.5, .8, .5], look: [2.4, 1.9, 1.4], win: [.3, .26, .2], rate: [.85, 1, 1.15] },
    yeonwoo: { tgap: [1.8, 1.35, .9], pgap: [.8, .55, .3], cgap: [3, 2.4, 1.7], fall: [3, 2.4, 1.4], look: [3.2, 2.8, 2.2], win: [.6, .5, .4], rate: [.65, .75, .9] },
    rinwoo: { tgap: [2.2, 1.7, 1.2], pgap: [1.2, .9, .6], cgap: [3, 2.4, 1.7], fall: [3.2, 3, 2], look: [3.6, 3.2, 2.6], win: [.8, .7, .55], rate: [.6, .7, .85] }
  }, lvOf = () => rec(cur.kid).lv ?? 1, tune = () => Object.fromEntries(Object.entries(LEVEL[cur.kid]).map(([k, v]) => [k, v[lvOf()]]));
  const GC = { kids: '#f0b13e', movie: '#c8433f', new: '#7a5bc4', play: '#d1632f', my: '#2f7d4f', oldpop: '#1f8a86', classic: '#3f6fb5' };
  const ZOO = '🐰🐻🐼🦊🐯🐨🐸🐵🐥🦁🐮🐷🐹🐶🐱🐺🦄🐲🦉🐧🐙🦋🐢🐳🦒🐘🦔🦦🐿️🦜🦩🐞'.match(/\p{Emoji_Presentation}\uFE0F?|\p{Emoji}\uFE0F/gu);

  // ───── 저장 (이 기기에만)
  const KEY = 'piano-typing.v1'; let db = {}; try { db = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  db = { sound: true, talk: true, heard: {}, sol: true, ...db }; const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
  const rec = k => { const d = db[k] = db[k] || {}; for (const f of ['stage', 'song', 'err', 'cpm']) d[f] = d[f] || {}; d.log = d.log || []; return d; };
  S.on = db.sound;

  // ───── 말하기
  const synth = window.speechSynthesis; let voices = []; const loadV = () => { try { voices = synth.getVoices() || []; } catch (e) {} }; if (synth) { loadV(); if (synth.addEventListener) synth.addEventListener('voiceschanged', loadV); }
  function say(text, lang = 'ko-KR') {
    if (!db.talk || !synth || !window.SpeechSynthesisUtterance) return;
    try { synth.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang; const v = voices.filter(x => x.lang && x.lang.replace('_', '-').startsWith(lang.slice(0, 2))); u.voice = v.find(x => /google/i.test(x.name)) || v[0] || null; u.rate = .9; synth.speak(u); } catch (e) {}
  }
  const hush = () => { try { synth && synth.cancel(); } catch (e) {} };
  const sayKey = k => /[a-z]/.test(k) ? say(k, 'en-US') : say(L.NAME[k] || k);
  const low = k => cur.kid === 'rinwoo' || cur.kid === 'yeonwoo';

  // ───── 고른 것
  const cur = { kid: null, input: 'touch', stage: null, song: null, mode: 'practice', speed: 1, what: 'type', len: 60 }; let inRow = 0;
  // what: type 글자 연습 · piano 글자 없이 피아노 치기 · sheet 악보 보기
  const PIANO = { id: 'piano', t: '피아노 치기', kind: 'piano', lang: 'num' }, byKeys = () => cur.what === 'type' && cur.kid === 'siwoo' && cur.input === 'keys', stageNow = () => cur.what === 'type' ? cur.stage : PIANO;
  const set = () => cur.kid === 'siwoo' && cur.input === 'keys' ? 'siwooKey' : cur.kid;
  const starTxt = n => '<span class="stars" aria-label="별 ' + n + '개">' + '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i></span>';
  const koDone = s => L.STAGES[s].filter(x => x.lang === 'ko' && ((rec(cur.kid).stage[x.id] || 0) >= 2)).length;
  const enOpen = s => koDone(s) >= 3;
  const show = html => { modal.hidden = true; playEl.hidden = true; menu.hidden = false; menu.innerHTML = html; scrollTo(0, 0); };
  const on = (sel, f) => document.querySelectorAll(sel).forEach(b => b.addEventListener('click', () => f(b)));

  function home() {
    hush(); cur.kid = null; const n = Object.keys(db.heard).length;
    show(`<div class="top"><a class="btn" id="pg-home" href="../index.html">🏠 메인</a><span style="flex:1"></span><button class="btn" id="b-parent">부모님</button><button class="btn" id="b-snd" aria-pressed="${db.sound}">🔊 음악</button><button class="btn" id="b-talk" aria-pressed="${db.talk}">💬 목소리</button></div>
    <div class="stage"><i class="side l"></i><i class="side r"></i><h1>삼남매<br>피아노 타자 극장</h1><p>글자 연습도 하고, 피아노도 치고, 악보도 봐요</p>
    <div class="kids">${Object.entries(KIDS).map(([k, v]) => `<button class="kid" data-k="${k}" style="--c:${v.c}"><span class="face">${v.f}</span><b>${v.n}</b><small>${v.s}</small><span class="keys">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i % 2 ? '' : 'on'}"></i>`).join('')}</span></button>`).join('')}</div></div>
    <div class="seats"><h3>관객석 · 새로운 곡을 끝까지 연주하면 관객이 한 명 와요 (${Math.min(n, ZOO.length)}/${ZOO.length})</h3><div>${ZOO.map((z, i) => i < n ? `<span>${z}</span>` : '<span class="no"></span>').join('')}</div></div>`);
    on('.kid', b => { S.init(); cur.kid = b.dataset.k; window.PGPlay?.who(cur.kid); cur.input = 'touch'; cur.speed = 1; cur.stage = null; inRow = 0; if (cur.kid !== 'siwoo') say('무엇을 할지 고르고, 노래를 골라요.'); lobby(); });
    on('#b-snd', () => { db.sound = !db.sound; S.on = db.sound; save(); home(); }); on('#b-talk', () => { db.talk = !db.talk; save(); home(); }); on('#b-parent', parents);
  }

  function lobby() {
    const k = KIDS[cur.kid], r = rec(cur.kid), st = L.STAGES[set()], open = enOpen(set()); if (!st.includes(cur.stage)) cur.stage = st.find(x => !(r.stage[x.id] >= 2) && (x.lang !== 'en' || open)) || st[0];
    const list = cur.kid === 'siwoo' ? SONGS : [...SONGS].sort((a, b) => (b.easy || 0) - (a.easy || 0)), y = scrollY;
    show(`<div class="top"><button class="btn" id="b-back">← 처음으로</button><h2>${k.f} ${k.n}의 연주회</h2>${cur.kid === 'siwoo' && cur.what === 'type' ? `<button class="btn" data-in="touch" aria-pressed="${cur.input === 'touch'}">🎹 화면 피아노</button><button class="btn" data-in="keys" aria-pressed="${cur.input === 'keys'}">⌨️ 블루투스 키보드</button>` : ''}</div>
    <div class="tabs">${[['type', '🔤', '글자 연습', '글자를 치면 노래가 돼요'], ['piano', '🎹', '피아노 치기', '글자 없이 건반만 쳐요'], ['sheet', '🎼', '악보 보기', '진짜 피아노로 쳐요']].map(([w, e, t, d]) => `<button data-w="${w}" aria-pressed="${cur.what === w}"><span>${e}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div>
    ${cur.what !== 'type' ? '' : `<div class="panel"><h3>1. 연습할 글자 ${open ? '' : `<small>한글 단계 세 개에서 별 두 개씩 받으면 영어가 열려요 (${Math.min(3, koDone(set()))}/3)</small>`}</h3><div class="lessons">${st.map(x => { const lock = x.lang === 'en' && !open; return `<button class="lesson ${x === cur.stage ? 'sel' : ''} ${lock ? 'lock' : ''}" data-s="${x.id}" aria-pressed="${x === cur.stage}">${lock ? '🔒 ' : ''}${x.t}${x.s ? `<small>${x.s}</small>` : ''}${starTxt(r.stage[x.id] || 0)}</button>`; }).join('')}</div></div>`}
    ${minePanel(r)}
    ${GROUPS.map(gr => `<div class="panel"><h3>${gr.id === 'kids' ? { type: '2. 연주할 노래 · ', piano: '피아노로 칠 노래 · ', sheet: '악보로 볼 노래 · ' }[cur.what] : ''}${gr.t}<small>${gr.s}</small></h3><div class="songs">${list.filter(s => s.g === gr.id).map(s => `<button class="song" data-g="${s.id}" style="--c:${GC[s.g]}"><b>${s.t}</b><small>${s.by}</small>${s.seen ? `<em>${s.seen}</em>` : ''}${starTxt(r.song[s.id] || 0)}</button>`).join('')}</div></div>`).join('')}`);
    scrollTo(0, y);
    on('#b-back', home); on('[data-w]', b => { cur.what = b.dataset.w; if (low()) say({ type: '글자 연습', piano: '피아노 치기', sheet: '악보 보기' }[cur.what]); lobby(); }); on('[data-in]', b => { cur.input = b.dataset.in; lobby(); });
    on('.lesson', b => { const x = st.find(z => z.id === b.dataset.s); if (b.classList.contains('lock')) { if (low()) say('한글을 먼저 연습하면 영어가 열려요.'); b.animate && b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 180); return; } cur.stage = x; if (low()) say(x.kind === 'letter' && x.lang !== 'en' && x.set.length < 6 ? x.set.map(c => L.NAME[c]).join(', ') : x.t); lobby(); });
    on('.song[data-g]', b => { cur.song = SONGS.find(s => s.id === b.dataset.g); cur.what === 'sheet' ? sheet() : ready(); }); mineOn();
  }

  // 내 음원: 가지고 있는 파일로 쳐요
  const MY = window.MySongs, WHY = { midi: 'MIDI 파일을 읽지 못했어요.', smpte: '이 MIDI 파일은 지원하지 않는 방식이에요.', empty: '칠 만한 가락을 찾지 못했어요. 다른 파일을 골라 주세요.', big: '파일이 너무 커요. 60MB보다 작은 파일을 골라 주세요.' };
  const minePanel = r => `<div class="panel"><h3>내 음원<small>${cur.what === 'sheet' ? 'MIDI 파일은 악보로도 볼 수 있어요' : '가지고 있는 음악 파일로 쳐요. 파일은 이 기기 밖으로 나가지 않아요'}</small></h3><div class="songs">${MY.list.filter(x => cur.what !== 'sheet' || x.kind === 'midi').map(x => `<div class="mine"><button class="song" data-my="${x.id}" style="--c:${GC.my}"><b></b><small>${x.kind === 'midi' ? 'MIDI · 진짜 가락대로' : '음악 파일 · 박자에 맞춰'}</small>${starTxt(r.song[x.id] || 0)}</button><button class="del" data-del="${x.id}" aria-label="지우기">🗑</button></div>`).join('')}<label class="song addmy" style="--c:${GC.my}"><b>＋ 음원 넣기</b><small>MIDI, MP3, M4A, WAV</small><input type="file" id="f-my" accept=".mid,.midi,.kar,.mp3,.m4a,.aac,.wav,.ogg,.flac,audio/*"></label></div></div>`;
  const busy = t => open(`<h2>음악을 듣고 있어요</h2><p id="busy">${t}</p>`), tellBusy = n => { const e = $('#busy'); if (e) e.textContent = `칠 자리를 찾는 중 ${n}%`; }, sorry = e => { open(`<h2>이 파일은 쓸 수 없어요</h2><p>${WHY[e && e.message] || '음악을 읽지 못했어요. MP3나 MIDI 파일인지 확인해 주세요. 음악 앱에서 받은 잠긴 파일은 열리지 않아요.'}</p><div class="row"><button class="btn go" id="b-close">확인</button></div>`); on('#b-close', () => { modal.hidden = true; }); };
  function mineOn() {
    document.querySelectorAll('[data-my]').forEach(b => { b.querySelector('b').textContent = MY.list.find(x => x.id === b.dataset.my).name; });
    on('[data-my]', async b => { const x = MY.list.find(z => z.id === b.dataset.my), kid = cur.kid; S.init(); busy('잠깐만 기다려 주세요.'); try { const s = await MY.song(x, tellBusy); if (cur.kid !== kid) return; cur.song = s; modal.hidden = true; cur.what === 'sheet' ? sheet() : ready(); } catch (e) { sorry(e); } });
    on('[data-del]', b => { const x = MY.list.find(z => z.id === b.dataset.del); open(`<h2>이 음원을 지울까요?</h2><p id="delname"></p><p>놀이에서만 지워지고, 원래 파일은 그대로 있어요.</p><div class="row"><button class="btn" id="b-close">그대로 두기</button><button class="btn go" id="b-del">지우기</button></div>`); $('#delname').textContent = x.name; on('#b-close', () => { modal.hidden = true; }); on('#b-del', async () => { await MY.remove(x.id); for (const k in KIDS) delete rec(k).song[x.id]; save(); modal.hidden = true; lobby(); }); });
    const f = $('#f-my'); f.addEventListener('change', async () => { const file = f.files[0]; if (!file) return; S.init(); busy('잠깐만 기다려 주세요.'); try { await MY.add(file, tellBusy); modal.hidden = true; lobby(); } catch (e) { sorry(e); } });
  }

  const open = (html, cls = '') => { modal.innerHTML = `<div class="card ${cls}" role="dialog" aria-modal="true">${html}</div>`; modal.hidden = false; const b = modal.querySelector('[autofocus]'); if (b) b.focus(); };
  function sheet() {
    const o = db.sheet = { sol: cur.kid !== 'siwoo', ch: true, size: 1, speed: .8, ...(db.sheet || {}) }; o.save = save; hush(); menu.hidden = true; S.init(); window.Sheet.open(cur.song, o, lobby);
  }
  function ready() {
    if (low()) say('연습은 기다려 줘요. 공연은 음악이 계속 나와요.');
    const sp = [['느리게', .75], ['보통', 1], ['빠르게', 1.25]];
    const my = cur.song.my, parts = my === 'midi' && cur.song.src.parts.length > 1 ? cur.song.src.parts : null;
    open(`<h2 id="st"></h2><p>${stageNow().t}</p><div class="modes"><button data-m="practice"><span>🎵</span>연습<small>맞게 칠 때까지 음악이 기다려요</small></button><button data-m="show"><span>🎤</span>공연<small>음악이 멈추지 않고 흘러요</small></button></div><div class="row"><span class="lab">난이도</span>${LV.map((t, i) => `<button class="btn" data-lv="${i}" aria-pressed="${lvOf() === i}">${t}</button>`).join('')}</div><div class="row"><span class="lab">${my === 'audio' ? '' : '음악 빠르기'}</span>${my === 'audio' ? '' : sp.map(([t, v]) => `<button class="btn" data-v="${v}" aria-pressed="${cur.speed === v}">${t}</button>`).join('')}${cur.what === 'piano' ? `<button class="btn" id="b-sol" aria-pressed="${db.sol}">도레미 보기</button>` : ''}</div>${my ? `<div class="row"><span class="lab">길이</span>${[['1분', 60], ['2분', 120], ['끝까지', 0]].map(([t, v]) => `<button class="btn" data-len="${v}" aria-pressed="${cur.len === v}">${t}</button>`).join('')}</div>` : ''}${parts ? `<div class="row"><span class="lab">가락</span><select id="part" class="btn" aria-label="가락으로 칠 파트"></select></div>` : ''}<div class="row"><button class="btn" id="b-close">다른 노래 고르기</button></div>`);
    $('#st').textContent = cur.song.t; on('#modal [data-len]', b => { cur.len = +b.dataset.len; modal.querySelectorAll('[data-len]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    if (parts) { const q = $('#part'); parts.forEach((p, i) => { const o = new Option(`${p.name || '파트 ' + (i + 1)} (음 ${p.n}개)`, p.key); o.selected = p.key === cur.song.src.part; q.add(o); }); q.addEventListener('change', async () => { const x = cur.song.src; x.part = q.value; MY.save(x); cur.song = await MY.song(x); }); }
    on('#b-sol', b => { db.sol = !db.sol; save(); b.setAttribute('aria-pressed', db.sol); });
    on('#modal [data-lv]', b => { rec(cur.kid).lv = +b.dataset.lv; save(); if (low()) say(LV[lvOf()]); modal.querySelectorAll('[data-lv]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    on('#modal [data-v]', b => { cur.speed = +b.dataset.v; modal.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    on('#modal [data-m]', b => { cur.mode = b.dataset.m; S.init(); byKeys() && !keySeen ? askKeys() : start(); }); on('#b-close', () => { hush(); modal.hidden = true; });
  }
  let keySeen = false, waitKey = null;
  function askKeys() {
    open(`<h2>키보드를 확인할게요</h2><p>블루투스 키보드에서 아무 글자나 한 번 눌러 보세요.</p><p>반응이 없으면 태블릿 설정의 블루투스에서 키보드를 먼저 연결해 주세요. 한/영 상태는 신경 쓰지 않아도 돼요.</p><div class="row"><button class="btn" id="b-t">화면 피아노로 할래요</button><button class="btn" id="b-x">돌아가기</button></div>`);
    waitKey = start; on('#b-t', () => { waitKey = null; cur.input = 'touch'; lobby(); }); on('#b-x', () => { waitKey = null; modal.hidden = true; });
  }

  const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function parents() {
    const row = k => { const r = rec(k), e = Object.entries(r.err).filter(x => x[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 6), logs = r.log.slice(-5).reverse(); return `<h3 style="font-weight:400;margin:14px 0 6px">${KIDS[k].f} ${KIDS[k].n}</h3><p style="margin:0 0 6px">자주 틀리는 글자: ${e.length ? e.map(x => `<span class="weak">${x[0]}</span>`).join('') : '아직 없어요'}</p>${logs.length ? `<table><tr><th>날짜</th><th>곡</th><th>연습한 것과 난이도</th><th>정확도</th><th>분당 타수</th></tr>${logs.map(l => `<tr><td>${l.d}</td><td>${esc(l.s)}</td><td>${l.g}</td><td>${l.a}%</td><td>${l.c || '-'}</td></tr>`).join('')}</table>` : '<p>아직 연주한 기록이 없어요.</p>'}`; };
    open(`<h2>부모님께</h2><p>기록은 이 기기에만 저장돼요. 연우와 린우는 글씨 쓰기를 배우는 때라 한 번에 3~5분을 권해요. 열 손가락 자리는 블루투스 키보드로 해야 늘어요.</p>${['siwoo', 'yeonwoo', 'rinwoo'].map(row).join('')}<details style="margin-top:18px"><summary style="font-size:19px;cursor:pointer;padding:8px 0">넣은 음악과 저작권 근거 (${SONGS.length}곡)</summary><p>가락은 보호기간(사후 70년)이 끝난 곡, 구전 민요, 새로 지은 곡이에요. 녹음된 음원은 쓰지 않고 게임이 직접 연주하며, 반주도 새로 만들었어요. 요즘 노래는 저작권이 있어 넣지 않았어요. 가지고 있는 음악 파일을 "내 음원"에 넣으면 이 기기에서만 칠 수 있어요.</p><table>${SONGS.map(s => `<tr><td>${s.t}</td><td>${s.by}</td><td>${s.src}</td></tr>`).join('')}</table></details><div class="row"><button class="btn go" id="b-close">닫기</button></div>`, 'wide');
    on('#b-close', () => { modal.hidden = true; });
  }

  // ───── 칠 거리 만들기
  const rnd = n => Math.floor(Math.random() * n), shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const VOW = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅛㅜㅠㅡㅣaeiou', isV = k => VOW.includes(k);
  function material(st, count, touch) {
    const err = rec(cur.kid).err, out = [];
    if (st.kind === 'letter') {
      let last = '', twice = 0;
      while (out.length < count) { const pool = st.set.flatMap(c => Array(1 + Math.min(3, Math.round(err[c] || 0))).fill(c)); let c = out.length < st.set.length ? st.set[out.length] : pool[rnd(pool.length)]; if (c === last && (cur.kid !== 'rinwoo' || ++twice > 1)) { c = st.set.filter(x => x !== last)[rnd(st.set.length - 1)]; } if (c !== last) twice = 0; last = c; out.push({ k: c, lab: c, wi: -1 }); }
      return { items: out, words: null };
    }
    if (st.kind === 'calc') {
      const pool = st.pool.flatMap(x => Array(1 + Math.min(3, Math.round(err[x.w] || 0))).fill(x)); let last = null;
      while (out.length < count) { const x = pool[rnd(pool.length)]; if (x === last) continue; last = x; out.push({ k: String(x.a), lab: x.w, wi: -1 }); } return { items: out, words: null };
    }
    // 낱말: 자주 틀린 글자가 든 낱말이 먼저 나와요
    let pool = shuffle(st.pool); const score = x => [...x.w].flatMap(L.keysOf).reduce((a, k) => a + (err[k] || 0), 0); pool = pool.map(x => [x, score(x) + Math.random() * 4]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const words = []; let wi = 0; while (out.length < count) { const x = pool[wi % pool.length]; words.push(x); [...x.w].forEach((ch, ci) => { for (const k of L.keysOf(ch)) out.push({ k, lab: k === ' ' ? '띄어쓰기' : k, wi, ci }); }); if (!touch) out.push({ k: ' ', lab: '띄어쓰기', wi, ci: x.w.length }); wi++; }
    return { items: out, words };
  }
  // ───── 놀이
  let G = null, W = 0, H = 0, D = 1, raf = 0;
  const COL = ['#e8604c', '#f0b13e', '#5fb760', '#2ba6a0', '#4a8fe0', '#7f6bd6', '#d463a8'], CONS = ['#2f86c9', '#2ba6a0', '#5c77d6', '#3aa3d9', '#57a86b', '#7a68cc', '#3f8f9e', '#4a6fb8', '#6aa84f'], VOWC = ['#e8604c', '#f0963e', '#d9588f', '#e0b02c', '#c9553f', '#ef7f72'];
  const FING = ['#d9588f', '#f0963e', '#d8ad22', '#4fae5c', '#2ba6a0', '#4a8fe0', '#7f6bd6', '#c05fb8'], FNAME = ['왼손 새끼', '왼손 약지', '왼손 중지', '왼손 검지', '오른손 검지', '오른손 중지', '오른손 약지', '오른손 새끼'];
  const fingerOf = code => { const i = 'QAZ'.includes(code) ? 0 : 'WSX'.includes(code) ? 1 : 'EDC'.includes(code) ? 2 : 'RFVTGB'.includes(code) ? 3 : 'YHNUJM'.includes(code) ? 4 : 'IK'.includes(code) ? 5 : 'OL'.includes(code) ? 6 : 7; return i; };
  const INV = {}; for (const c in L.KO) INV[L.KO[c]] = { c, sh: false }; for (const c in L.SH) INV[L.SH[c]] = { c, sh: true };
  const whereIs = k => k === ' ' ? { c: 'SPACE', sh: false } : /[a-z]/.test(k) ? { c: k.toUpperCase(), sh: false } : INV[k];

  function start() {
    waitKey = null; modal.hidden = true; menu.hidden = true; playEl.hidden = false; hush(); S.init();
    const K = { ...KIDS[cur.kid], ...tune() }, touch = !byKeys(), stage = stageNow(), solo = stage === PIANO, my = cur.song.my, audio = my === 'audio', spb = audio ? 1 : 60 / (cur.song.bpm * K.rate * cur.speed), lead = 2.6; let ps = my ? cur.song.ps : window.parseSong(cur.song); if (my && cur.len) { const m = cur.len / spb; ps = { ...ps, notes: ps.notes.filter(n => n.t < m), len: Math.min(ps.len, m) }; } if (!my && touch && ps.len * spb < 30) ps = window.parseSong({ ...cur.song, rep: (cur.song.rep || 1) * 2 });   // 짧은 곡은 두 번
    
    const calc = stage.kind === 'calc', gap = solo ? K.pgap : (calc ? K.cgap : touch ? K.tgap : K.gap) / cur.speed; let last = -9; const notes = ps.notes.map(n => ({ t: lead + n.t * spb, d: n.d * spb, p: n.p, s: n.s || 0, tap: false }));
    const white = [], many = Math.max(8, Math.min(K.whites, Math.floor(innerWidth / 56))), isW = m => [0, 2, 4, 5, 7, 9, 11].includes(m % 12);
    if (touch) {   // 이 노래의 음이 가장 많이 들어가는 자리의 건반만 크게 보여 줘요. 밖의 음은 저절로 울려요
      const all = []; for (let m = 48; m <= 96; m++) if (isW(m)) all.push(m); const hi = n => n.p[n.p.length - 1]; let best = -1, at = 0;
      for (let i = 0; i + many <= all.length; i++) { const c = notes.filter(n => hi(n) >= all[i] && hi(n) <= all[i + many - 1]).length * 10 + (all[i] % 12 === 0 ? 5 : 0) - Math.abs(all[i] + all[i + many - 1] - 134) / 40; if (c > best) { best = c; at = i; } }
      white.push(...all.slice(at, at + many)); notes.forEach(n => { n.m = hi(n); if (audio && cur.kid !== 'siwoo' && !isW(n.m)) n.m--; if (audio) { while (n.m < white[0]) n.m += 12; while (n.m > white[white.length - 1]) n.m -= 12; } n.can = n.m >= white[0] && n.m <= white[white.length - 1] && (cur.kid === 'siwoo' || isW(n.m)); });
    }
    if (audio) for (let i = 0; i < notes.length; i++) {   // 음악 파일은 또렷하게 시작되는 소리를 골라요
      if (notes[i].t - last < gap || (touch && !notes[i].can)) continue; let b = i; for (let j = i + 1; j < notes.length && notes[j].t - notes[i].t < gap * .6; j++) if ((!touch || notes[j].can) && notes[j].s > notes[b].s * 1.15) b = j; notes[b].tap = true; last = notes[b].t; i = b;
    } else notes.forEach(n => { if ((!touch || n.can) && n.t - last >= gap - 1e-3) { n.tap = true; last = n.t; } });
    const taps = notes.filter(n => n.tap), mat = solo ? { items: taps.map(() => ({ k: '', lab: '', wi: -1 })), words: null } : material(stage, taps.length, touch); taps.forEach((n, i) => Object.assign(n, { it: mat.items[i], st: 0, wrong: 0, from: i ? taps[i - 1].t : 0, run: Math.max(.15, Math.min(K.fall, i ? n.t - taps[i - 1].t : lead)) }));   // run: 이 음표가 내려오는 시간
    const ev = audio ? [] : [...(my ? cur.song.back.filter(e => e.t < ps.len) : S.backing(ps.chords, cur.song.st, cur.song.bar)).map(e => ({ ...e, t: lead + e.t * spb, d: (e.d || 0) * spb })), ...notes.filter(n => !n.tap).map(n => ({ t: n.t, k: 'p', p: n.p, d: n.d, v: .62 }))].sort((a, b) => a.t - b.t);
    G = { K, touch, stage, solo, audio: audio ? { buf: cur.song.buf, lead, end: lead + ps.len } : null, taps, ev, ei: 0, ni: 0, pos: 0, end: lead + ps.len * spb + 1.6, white, words: mat.words, mode: cur.mode, hit: 0, wrong: 0, miss: 0, combo: 0, best: 0, press: {}, fx: [], paused: false, t0: 0, t1: 0, idle: 0, look: K.look, win: (calc ? .9 : solo ? Math.min(K.win, .4) : K.win) / Math.max(1, cur.speed), calc, solved: '', meet: cur.kid === 'rinwoo' && stage.kind === 'letter' ? 0 : -1, glow: 0, done: false, tip: 0 };
    if (touch) { G.meetAt = [0, 2, 4, 1, 3, 5].map(i => white[i + 1]); }
    size(); drawBoard(); if (G.meet >= 0) { say('글자를 만나요. 반짝이는 건반을 눌러요.'); setTimeout(() => G && G.meet === 0 && sayKey(G.stage.set[0]), 3600); } else newWord(0);
    cancelAnimationFrame(raf); lastT = 0; raf = requestAnimationFrame(loop);
  }
  const next = () => G.taps[G.ni];
  function newWord(i) { const n = G.taps[i]; if (!n) return; if (G.solo) return; if (G.stage.kind === 'letter' && low() && G.mode === 'practice') return sayKey(n.it.k); if (!G.words || n.it.wi < 0) return; if (i && G.taps[i - 1].it.wi === n.it.wi) return; const x = G.words[n.it.wi]; if (cur.kid === 'yeonwoo' && G.mode === 'practice') say(x.w, G.stage.lang === 'en' ? 'en-US' : 'ko-KR'); }

  function drawBoard() {
    const n = next(); $('#bar i').style.width = Math.round(G.ni / G.taps.length * 100) + '%'; $('#combo').textContent = G.combo > 2 ? G.combo + '번 연속' : '';
    if (G.meet >= 0) { board.innerHTML = `<div class="w say"><span class="ok">글자를 만나요. 반짝이는 건반을 눌러요</span></div>`; return; }
    if (!n) { board.innerHTML = ''; return; }
    if (G.words && n.it.wi >= 0) { const x = G.words[n.it.wi]; board.innerHTML = `<div class="w">${[...x.w].map((c, i) => `<span class="${i < n.it.ci ? 'ok' : i === n.it.ci ? 'now' : ''}${c === ' ' ? ' sp' : ''}">${c === ' ' ? '␣' : c}</span>`).join('')}${G.touch ? '' : `<span class="sp ${n.it.ci === x.w.length ? 'now' : ''}">␣</span>`}</div>${x.m ? `<div class="m">${x.m}</div>` : ''}`; }
    else if (G.solo) board.innerHTML = '';
    else if (G.calc) board.innerHTML = `<div class="w"><span class="now" style="text-decoration:none">${n.it.lab} = ?</span></div><div class="m">${G.solved || '음표를 치면 답이 나와요'}</div>`;
    else if (G.touch) board.innerHTML = `<div class="w one"><span class="tar">${up(n.it.lab)}</span></div>`;
    else board.innerHTML = `<div class="w">${G.taps.slice(G.ni, G.ni + 6).map((x, i) => `<span class="${i ? '' : 'now'}">${up(x.it.lab)}</span>`).join(' ')}</div>`;
    if (G.touch && G.words && n.it.wi >= 0) board.innerHTML += `<div class="m">지금 칠 글자 <span class="tar s">${n.it.k}</span></div>`;
  }

  function press(v) {   // v: 키보드는 글자, 화면 피아노는 누른 건반의 음(미디 번호)
    if (!G || G.paused || G.done) return; const T = G.touch;
    if (G.meet >= 0) { if (v === G.meetAt[G.meet]) { S.piano(v, 0, .8); sayKey(G.stage.set[G.meet]); burst(v, 14); G.meet++; const m = G.meet; if (m >= G.stage.set.length) { G.meet = -1; setTimeout(() => G && G.ni === 0 && newWord(0), 1200); } else setTimeout(() => G && G.meet === m && sayKey(G.stage.set[m]), 1500); drawBoard(); } else S.piano(T ? v : 48, 0, .35, .6); return; }
    const n = next(), free = () => S.piano(T ? v : 60, 0, T ? .4 : .2, T ? .8 : .3); if (!n) return free(); let hit = null; const good = x => T ? x.m === v : x.it.k === v;
    if (G.mode === 'practice') { if (G.audio && n.t - G.pos > n.run + .4) return free(); hit = n; }
    else { const near = G.taps.slice(G.ni, G.ni + 3).filter(x => !x.st && Math.abs(x.t - G.pos) <= G.win); hit = near.find(good) || near[0]; }
    if (!hit) return free(); const err = rec(cur.kid).err, ek = G.calc ? hit.it.lab : hit.it.k;
    if (!good(hit)) {
      G.wrong++; hit.wrong++; G.combo = 0; if (!G.solo) err[ek] = Math.min(9, (err[ek] || 0) + 1); T ? S.piano(v, 0, .35, .4) : (S.piano(41, 0, .25, .2), S.piano(42, 0, .2, .2)); G.fx.push({ bad: v, a: 1 }); hit.hint = true;   // 틀리면 칠 건반이 반짝여요
      if (T && low() && !G.solo && !G.calc && hit.wrong < 3 && G.stage.lang === 'ko') sayKey(hit.it.k); drawBoard(); return;
    }
    // 공연에서 앞의 음을 건너뛰고 쳤으면 앞의 음은 놓친 것
    while (next() !== hit) { next().st = 2; G.miss++; G.combo = 0; G.ni++; }
    hit.st = 1; G.hit++; G.combo++; G.best = Math.max(G.best, G.combo); if (err[ek]) err[ek] = Math.max(0, err[ek] - .34); const now = performance.now(); if (!G.t0) G.t0 = now; G.t1 = now; G.glow = Math.min(1, G.combo / 20);
    if (G.mode === 'practice' && hit.t > G.pos && !G.audio) { G.pos = hit.t; while (G.ei < G.ev.length && G.ev[G.ei].t < G.pos - .02) G.ei++; }
    hit.p.forEach(p => S.piano(p, 0, .85, Math.max(.5, hit.d))); burst(v, 10); if (G.calc) { G.solved = hit.it.lab + (/의/.test(hit.it.lab) ? '는 ' : ' = ') + hit.it.k; G.fx.push({ txt: hit.it.k, x: rectOf(v).x + rectOf(v).w / 2, y: lineY() - 60, vx: 0, vy: -120, a: 2, c: '#f0b13e' }); if (low()) say(hit.it.lab.replace('×', ' 곱하기 ') + '는 ' + hit.it.k); } G.ni++; G.idle = 0; newWord(G.ni); drawBoard();
  }
  function burst(k, n) { const r = rectOf(k); if (!r) return; for (let i = 0; i < n; i++) G.fx.push({ x: r.x + r.w / 2, y: lineY(), vx: (Math.random() - .5) * 260, vy: -160 - Math.random() * 260, a: 1, c: G.touch ? toneOf(k) : colorOf(k), s: 4 + Math.random() * 8, n: Math.random() < .3 }); G.press[k] = 1; }

  // ───── 시간
  let lastT = 0;
  function loop(ts) {
    if (!G) return; raf = requestAnimationFrame(loop); const dt = lastT ? Math.min(.1, (ts - lastT) / 1000) : 0; lastT = ts;
    if (!G.paused && G.meet < 0 && !G.done) step(dt); for (const k in G.press) { G.press[k] -= dt * 4; if (G.press[k] <= 0) delete G.press[k]; } G.fx = G.fx.filter(f => { f.a -= dt * (f.bad ? 3 : 1.5); if (!f.bad) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += f.txt ? 60 * dt : 620 * dt; } return f.a > 0; }); draw(ts / 1000);
  }
  function step(dt) {
    const n = next(), stall = G.mode === 'practice' && n ? n.t : Infinity, was = G.pos; G.pos = Math.min(G.audio && S.track.on ? G.audio.lead + S.track.pos : G.pos + dt, stall); if (G.pos === was && dt) { G.idle += dt; if (n && G.idle > (low() ? 6 : 9)) { G.idle = 0; n.hint = true; if (low() && G.stage.kind === 'letter') sayKey(n.it.k); } }
    if (G.audio) {   // 내 음원: 연습에서는 칠 때까지 음악이 멈춰 기다려요
      const a = G.audio; if (G.pos >= a.end || (G.pos >= stall && stall < Infinity)) S.track.stop(G.pos >= a.end ? .8 : .05); else if (!S.track.on && G.pos >= a.lead && G.pos < a.end - .05) S.track.play(a.buf, G.pos - a.lead);
    }
    const now = S.now(), hz = Math.min(G.pos + .1, stall - 1e-4); while (G.ei < G.ev.length && G.ev[G.ei].t <= hz) { const e = G.ev[G.ei++]; S.play(e, now + Math.max(0, e.t - G.pos)); }
    if (G.mode === 'show') while (next() && G.pos - next().t > G.win) { const m = next(); m.st = 2; G.miss++; G.combo = 0; G.glow *= .5; const e = rec(cur.kid).err, k = G.calc ? m.it.lab : m.it.k; if (!G.solo) e[k] = Math.min(9, (e[k] || 0) + .3); G.ni++; newWord(G.ni); drawBoard(); }
    if (G.pos >= G.end) finish();
  }
  function finish() {
    G.done = true; const acc = G.hit / Math.max(1, G.hit + G.wrong + G.miss); window.PGPlay?.mark('한 곡 연주', acc * 100); const [a, b] = G.K.star, stars = acc >= a ? 3 : acc >= b ? 2 : 1, r = rec(cur.kid), min = (G.t1 - G.t0) / 60000, cpm = !G.touch && min > .05 ? Math.round((G.hit - 1) / min) : 0, fresh = !cur.song.my && !db.heard[cur.song.id], was = enOpen(set()), pb = cpm && cpm > (r.cpm[set()] || 0);
    if (!G.solo) r.stage[G.stage.id] = Math.max(r.stage[G.stage.id] || 0, stars); r.song[cur.song.id] = Math.max(r.song[cur.song.id] || 0, stars); if (pb) r.cpm[set()] = cpm; if (!cur.song.my) db.heard[cur.song.id] = 1; const d = new Date(); r.log.push({ d: `${d.getMonth() + 1}/${d.getDate()}`, s: cur.song.t, g: G.stage.t + ' · ' + LV[lvOf()], a: Math.round(acc * 100), c: cpm }); r.log = r.log.slice(-40); save(); S.clap(); inRow++;
    const who = Object.keys(db.heard).length, zoo = fresh && who <= ZOO.length ? ZOO[who - 1] : '', opened = !was && enOpen(set()), weak = {}; if (!G.solo) G.taps.forEach(n => { for (const k of (n.wrong || n.st === 2 ? [G.calc ? n.it.lab : n.it.k] : [])) weak[k] = (weak[k] || 0) + 1; }); const wk = Object.entries(weak).sort((x, y) => y[1] - x[1]).slice(0, 4), rest = low() && inRow >= 3;
    if (low()) say(rest ? '참 잘했어요. 이제 손을 쉬어요.' : opened ? '참 잘했어요. 영어가 열렸어요.' : '참 잘했어요.');
    open(`<h2>${['끝까지 연주했어요', '멋진 연주였어요', '완벽한 연주예요'][stars - 1]}</h2><div class="big">${'★'.repeat(stars)}<i>${'★'.repeat(3 - stars)}</i></div><div class="nums"><div><b>${Math.round(acc * 100)}%</b><small>정확도</small></div><div><b>${G.best}</b><small>가장 긴 연속</small></div>${cpm ? `<div><b>${cpm}</b><small>분당 타수${pb ? ' · 새 기록' : ''}</small></div>` : ''}</div>
    ${wk.length ? `<p>${G.calc ? '다음 곡에 더 자주 나올 문제' : '다음 곡에 더 자주 나올 글자'}<br>${wk.map(x => `<span class="weak">${x[0] === ' ' ? '띄어쓰기' : x[0]}</span>`).join('')}</p>` : ''}${zoo ? `<p>새 관객이 왔어요 <span style="font-size:44px;vertical-align:middle">${zoo}</span></p>` : ''}${opened ? '<p>🔓 영어 단계가 열렸어요!</p>' : ''}${rest ? '<p>세 곡이나 연주했어요. 손을 쭉 펴고 잠깐 쉬어요.</p>' : ''}<div class="row"><button class="btn" id="b-again">한 번 더</button>${stars === 3 && lvOf() < 2 ? `<button class="btn" id="b-up">⬆️ ${LV[lvOf() + 1]}에 도전</button>` : ''}${G.mode === 'practice' ? '<button class="btn" id="b-show">🎤 공연하기</button>' : ''}${G.solo && !G.audio ? '<button class="btn" id="b-sheet">🎼 악보 보기</button>' : ''}<button class="btn go" id="b-next">다른 노래</button></div>`);
    on('#b-sheet', () => { leave(); sheet(); }); if (rest) inRow = 0; on('#b-again', start); on('#b-up', () => { r.lv = lvOf() + 1; save(); start(); }); on('#b-show', () => { cur.mode = 'show'; start(); }); on('#b-next', leave);
  }
  function leave() { hush(); S.hush(); cancelAnimationFrame(raf); G = null; lobby(); }
  function pause() { if (!G || G.done || G.paused) return; G.paused = true; S.hush(); hush(); open(`<h2>잠깐 쉬는 중</h2><div class="row"><button class="btn go" id="b-go">이어서 하기</button><button class="btn" id="b-re">처음부터</button><button class="btn" id="b-out">그만하기</button></div>`); on('#b-go', () => { modal.hidden = true; G.paused = false; S.init(); }); on('#b-re', start); on('#b-out', leave); }
  $('#b-pause').addEventListener('click', pause); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  // ───── 그리기
  function size() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; }
  addEventListener('resize', () => { if (G) size(); });
  const pianoH = () => G.touch ? Math.min(H * .38, 330) : Math.min(H * .46, 380), lineY = () => H - pianoH() - 10;
  // 실제 키보드 배치 (키 하나를 1로 본 너비). [자판 위치, 너비, 이름]
  const BOARD = [
    [['`'], ...'1234567890-='.split('').map(c => [c]), ['back', 2, 'Backspace']],
    [['tab', 1.5, 'Tab'], ...L.ROW[0].split('').map(c => [c]), ['['], [']'], ['\\', 1.5]],
    [['caps', 1.75, 'Caps'], ...L.ROW[1].split('').map(c => [c]), [';'], ["'"], ['enter', 2.25, 'Enter']],
    [['shiftL', 2.25, 'Shift'], ...L.ROW[2].split('').map(c => [c]), [','], ['.'], ['/'], ['shiftR', 2.75, 'Shift']],
    [['ctrlL', 1.25, 'Ctrl'], ['win', 1.25, ''], ['altL', 1.25, 'Alt'], ['SPACE', 6.25, ''], ['han', 1.25, '한/영'], ['hanja', 1.25, '한자'], ['fn', 1.25, 'Fn'], ['ctrlR', 1.25, 'Ctrl']]];
  const capRect = id => { const ph = pianoH(), rh = (ph - 10) / 5, u = Math.min((W - 24) / 15, rh * 1.35), x0 = (W - u * 15) / 2; for (let r = 0; r < 5; r++) { let x = x0; for (const [k, w = 1] of BOARD[r]) { if (k === id) return { x, w: u * w, y: H - ph + rh * r + 5, h: rh - 4 }; x += u * w; } } return null; };
  const isB = m => [1, 3, 6, 8, 10].includes(m % 12);
  function rectOf(k) {
    if (!G.touch) { const q = whereIs(k); return q ? capRect(q.c) : null; }
    const n = G.white.length, w = Math.min(190, (W - 16) / n), x0 = (W - w * n) / 2, y = H - pianoH(), h = pianoH(), i = G.white.indexOf(k);
    if (i >= 0) return { x: x0 + i * w, w, y, h }; const j = G.white.indexOf(k - 1); return j < 0 || !isB(k) ? null : { x: x0 + (j + 1) * w - w * .3, w: w * .6, y, h: h * .6 };
  }
  const toneOf = m => ['#d9534a', '#d9534a', '#e88b34', '#e88b34', '#d3a51e', '#58a84f', '#58a84f', '#2b9a94', '#2b9a94', '#4680d0', '#4680d0', '#8464cf'][m % 12];
  const colorOf = k => k === ' ' ? '#8a9a9c' : FING[fingerOf(whereIs(k).c)];
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }, SOLN = ['도', '도♯', '레', '미♭', '미', '파', '파♯', '솔', '솔♯', '라', '시♭', '시'], up = k => G.stage.lang === 'en' && G.stage.kind === 'letter' ? k.toUpperCase() : k;
  const text = (s, x, y, px, c, max) => { g.fillStyle = c; g.font = `${px}px Jua, 'Noto Sans KR', sans-serif`; const w = g.measureText(s).width; if (max && w > max) g.font = `${px * max / w}px Jua, 'Noto Sans KR', sans-serif`; g.fillText(s, x, y); };
  function draw(ts) {
    g.setTransform(D, 0, 0, D, 0, 0); const ly = lineY(), n = next(), gl = G.glow;
    let bg = g.createLinearGradient(0, 0, 0, ly); bg.addColorStop(0, '#0b2a2d'); bg.addColorStop(1, '#1b5458'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // 조명: 연속으로 맞힐수록 밝아져요
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = W * (i + .5) / 4, a = Math.sin(ts * .6 + i * 1.7) * .22, b = g.createLinearGradient(x, 0, x + a * H, ly), c = ['240,177,62', '232,96,76', '43,166,160', '127,107,214'][i]; b.addColorStop(0, `rgba(${c},${.1 + gl * .26})`); b.addColorStop(1, `rgba(${c},0)`); g.fillStyle = b; g.beginPath(); g.moveTo(x - 10, 0); g.lineTo(x + 10, 0); g.lineTo(x + a * H + 130, ly); g.lineTo(x + a * H - 130, ly); g.fill(); } g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#c8433f'; for (let i = 0; i * 90 < W + 90; i++) { g.beginPath(); g.ellipse(i * 90, -4, 47, 22, 0, 0, 7); g.fill(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; const target = G.touch ? (G.meet >= 0 ? G.meetAt[G.meet] : n && G.mode === 'practice' && (n.hint || (G.solo && low() && n.t - G.pos < .02)) ? n.m : null) : n && (G.mode === 'practice' || n.t - G.pos < 1.2) ? n.it.k : null;
    if (G.touch) G.white.forEach((k, i) => { const r = rectOf(k); g.fillStyle = i % 2 ? '#ffffff08' : '#ffffff12'; g.fillRect(r.x, 60, r.w, ly - 60); });
    // 내려오는 음표
    if (G.meet < 0) G.solo ? drawSong(ly) : drawOne(ly, ts);
    g.fillStyle = '#f0b13e'; g.fillRect(0, ly, W, 5); if (G.mode === 'show' && G.meet < 0 && G.pos < 2.4) text(String(Math.ceil(2.6 - G.pos)), W / 2, ly * .62, 110, '#fff8e6');
    if (G.meet >= 0) { const at = G.meetAt[G.meet], lab = G.stage.set[G.meet], r = rectOf(at), w = Math.min(r.w * 1.1, 170); g.fillStyle = toneOf(at); rr(r.x + r.w / 2 - w / 2, ly - w - 14 + Math.sin(ts * 4) * 5, w, w, 24); g.fill(); text(up(lab), r.x + r.w / 2, ly - w / 2 - 10 + Math.sin(ts * 4) * 5, w * .72, '#fff', w - 14); }
    G.touch ? drawPiano(target, ts) : drawKeys(target, ts);
    for (const f of G.fx) { if (f.bad !== undefined) continue; g.globalAlpha = Math.max(0, Math.min(1, f.a)); g.globalAlpha = Math.min(1, g.globalAlpha); if (f.txt) text(f.txt, f.x, f.y, 64, f.c); else if (f.n) text('♪', f.x, f.y, 30, f.c); else { g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, f.s, 0, 7); g.fill(); } } g.globalAlpha = 1;
  }
  // 글자 연습: 글자 음표가 한 번에 하나씩만 내려와요
  function drawOne(ly, ts) {
    const q = next(); if (!q) return; const r = rectOf(G.touch ? q.m : q.it.k); if (!r) return; const dt = q.t - G.pos, top = G.touch ? H * .22 : Math.min(150, H * .2), p = G.mode === 'practice' ? Math.min(1, (G.pos - q.from) / q.run) : 1 - Math.max(0, dt) / q.run, rest = G.mode === 'practice' && p >= 1; if (p < 0) return;
    const h = Math.min(G.touch ? 104 : 56, H * .13), w = G.touch ? Math.min(Math.max(r.w - 8, 62), 150) : Math.min(r.w - 6, 150), y = top + h + (ly - top - h) * p + (dt < 0 ? -dt * 30 : rest ? -4 - 4 * Math.sin(ts * 5) : 0), x = Math.max(4, Math.min(W - w - 4, r.x + (r.w - w) / 2)), c = G.touch ? toneOf(q.m) : colorOf(q.it.k);
    if (G.touch) { const s = g.createLinearGradient(0, top, 0, ly); s.addColorStop(0, '#fff8e600'); s.addColorStop(1, '#fff8e633'); g.fillStyle = s; g.fillRect(r.x, top, r.w, ly - top); }
    g.globalAlpha = Math.min(1, p * 6 + .15); g.fillStyle = '#0005'; rr(x, y - h + 6, w, h, 20); g.fill(); g.fillStyle = c; rr(x, y - h, w, h, 20); g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff8e6'; g.stroke(); text(up(q.it.lab), x + w / 2, y - h / 2 + 3, h * .72, '#fff', w - 12); g.globalAlpha = 1;
  }
  // 피아노 치기: 음의 길이만큼 긴 음표가 이어서 내려와요. 늘 한 음씩이에요
  function drawSong(ly) {
    const top = 56, sp = (ly - top) / G.look; g.save(); g.beginPath(); g.rect(0, top, W, ly - top); g.clip();
    for (let i = Math.min(G.taps.length - 1, G.ni + 24); i >= Math.max(0, G.ni - 3); i--) {
      const q = G.taps[i], dt = q.t - G.pos, len = Math.min(q.d, i + 1 < G.taps.length ? G.taps[i + 1].t - q.t : q.d); if (dt > G.look || dt + len < 0) continue; const r = rectOf(q.m), black = isB(q.m), w = black ? r.w : Math.min(r.w - 8, 130), h = Math.max(26, len * sp - 6), x = r.x + (r.w - w) / 2, y = ly - dt * sp, first = i === G.ni;
      g.globalAlpha = q.st === 2 ? .22 : 1; g.fillStyle = toneOf(q.m); rr(x, y - h, w, h, Math.min(14, h / 2)); g.fill(); if (black) { g.fillStyle = '#0006'; g.fill(); } if (q.st === 1) { g.fillStyle = '#ffffff66'; g.fill(); } if (first) { g.lineWidth = 4; g.strokeStyle = '#fff8e6'; g.stroke(); }
      if (db.sol && q.st !== 1) text(SOLN[q.m % 12], x + w / 2, y - Math.min(h / 2, 24), Math.min(30, h * .8), '#fff', w - 6);
    } g.restore(); g.globalAlpha = 1;
  }
  // 진짜 피아노: 건반에는 글자가 없어요
  function drawPiano(target, ts) {
    const ph = pianoH(), W0 = rectOf(G.white[0]), n = G.white.length, x1 = W0.x + W0.w * n; g.fillStyle = '#17110f'; g.fillRect(0, H - ph - 5, W, ph + 5); let s = g.createLinearGradient(0, H - ph, 0, H); s.addColorStop(0, '#3b2a25'); s.addColorStop(1, '#191110'); g.fillStyle = s; g.fillRect(0, H - ph, W0.x - 4, ph); g.fillRect(x1 + 4, H - ph, W, ph); g.fillStyle = '#9c2c31'; g.fillRect(0, H - ph - 5, W, 8);
    const mark = (k, r, y, h, rad) => { const p = G.press[k] || 0, bad = G.fx.find(f => f.bad === k); if (p > 0) { g.globalAlpha = p * .5; g.fillStyle = toneOf(k); g.fill(); g.globalAlpha = 1; } if (bad) { g.globalAlpha = bad.a * .4; g.fillStyle = '#d13c30'; g.fill(); g.globalAlpha = 1; } if (k === target) { g.globalAlpha = .35 + .25 * Math.sin(ts * 6); g.fillStyle = '#f7b733'; g.fill(); g.globalAlpha = 1; } };
    for (const k of G.white) { const r = rectOf(k), p = G.press[k] || 0, y = r.y + 3, h = r.h - 16 + p * 6; g.fillStyle = '#b9b2a4'; rr(r.x + 1.5, y, r.w - 3, r.h - 7, [0, 0, 9, 9]); g.fill(); const w = g.createLinearGradient(0, y, 0, y + h); w.addColorStop(0, '#dcd7cb'); w.addColorStop(.12, '#fbf9f3'); w.addColorStop(1, '#ffffff'); g.fillStyle = w; rr(r.x + 1.5, y, r.w - 3, h, [0, 0, 9, 9]); g.fill(); mark(k); }
    for (const w of G.white) { const k = w + 1; if (!isB(k) || !G.white.includes(k + 1)) continue; const r = rectOf(k), p = G.press[k] || 0; g.fillStyle = '#0007'; rr(r.x + 3, r.y + 3, r.w, r.h + 4, [0, 0, 7, 7]); g.fill(); g.fillStyle = '#0d0f10'; rr(r.x, r.y + 3, r.w, r.h, [0, 0, 7, 7]); g.fill(); const q = g.createLinearGradient(0, r.y, 0, r.y + r.h); q.addColorStop(0, '#2a2e30'); q.addColorStop(1, '#4a5053'); g.fillStyle = q; rr(r.x + r.w * .14, r.y + 3, r.w * .72, r.h - 14 + p * 6, [0, 0, 5, 5]); g.fill(); mark(k); }
  }
  // 실제 키보드: 숫자 줄, Tab, Shift, 스페이스바까지 같은 자리와 크기
  function drawKeys(target, ts) {
    const ph = pianoH(), en = G.stage.lang === 'en', q = target ? whereIs(target) : null, a = capRect('`'), z = capRect('ctrlR'), sh = q && q.sh ? (fingerOf(q.c) < 4 ? 'shiftR' : 'shiftL') : ''; g.fillStyle = '#0f2022'; g.fillRect(0, H - ph - 5, W, ph + 5); g.fillStyle = '#c9ced0'; rr(a.x - 9, a.y - 8, z.x + z.w - a.x + 18, z.y + z.h - a.y + 14, 14); g.fill();
    for (const row of BOARD) for (const [id, , name] of row) {
      const r = capRect(id), ko = L.KO[id], use = !!ko || id === 'SPACE', t = (q && q.c === id) || sh === id, key = id === 'SPACE' ? ' ' : en ? id.toLowerCase() : ko, p = use ? G.press[key] || (!en && L.SH[id] && G.press[L.SH[id]]) || 0 : 0, bad = use && G.fx.find(f => f.bad === key || (L.SH[id] && f.bad === L.SH[id])), c = use ? (id === 'SPACE' ? '#5c7377' : FING[fingerOf(id)]) : '#b5533c', lit = t || p > 0, y = r.y + p * 3, ink = lit ? '#fff' : use ? '#1d2f33' : '#7b878a';
      g.fillStyle = '#8d9699'; rr(r.x + 2, r.y, r.w - 4, r.h, 8); g.fill(); g.fillStyle = bad ? '#f3b5a8' : lit ? c : use ? '#ffffff' : '#e6e9ea'; rr(r.x + 2, y, r.w - 4, r.h - 4, 8); g.fill(); if (t) { g.lineWidth = 4; g.strokeStyle = '#f0b13e'; g.globalAlpha = .6 + .4 * Math.sin(ts * 6); g.stroke(); g.globalAlpha = 1; }
      const cx = r.x + r.w / 2, cy = y + r.h / 2;
      if (ko) { if (!lit) { g.fillStyle = c; rr(r.x + 9, y + r.h - 10, r.w - 18, 3, 2); g.fill(); } const px = r.h * .36; text(id, r.x + r.w * .28, y + r.h * .27, en ? px * 1.1 : px * .8, en || lit ? ink : '#7b878a'); text(ko, r.x + r.w * .68, y + r.h * .6, en ? px * .8 : px * 1.35, en && !lit ? '#7b878a' : ink); if (L.SH[id] && !en) text(L.SH[id], r.x + r.w * .72, y + r.h * .2, px * .7, lit ? '#fff' : '#7b878a'); if (id === 'F' || id === 'J') { g.fillStyle = ink; g.fillRect(cx - 7, y + r.h - 17, 14, 3); } }
      else if (name !== undefined) { if (name) text(name, cx, cy, r.h * .28, ink, r.w - 10); } else text(id, cx, cy, r.h * .34, ink);
    }
    if (q) { const s = q.c === 'SPACE' ? '엄지로 스페이스바' : FNAME[fingerOf(q.c)] + (q.sh ? ' + Shift' : ''); g.fillStyle = '#0b2a2dcc'; rr(W - 234, lineY() - 46, 220, 36, 18); g.fill(); text(s, W - 124, lineY() - 27, 21, '#fff8e6', 200); }
  }

  // ───── 누르기
  let lastDown = -999;   // 여러 손가락이 함께 닿으면 처음 닿은 건반 하나만 울려요
  cv.addEventListener('pointerdown', e => { if (!G) return; e.preventDefault(); if (e.timeStamp - lastDown < 60) return; if (!G.touch || e.clientY < lineY() - 10) return; const inX = m => { const r = rectOf(m); return r && e.clientX >= r.x && e.clientX < r.x + r.w; }, w = G.white.find(inX), b = G.white.map(m => m + 1).find(m => isB(m) && G.white.includes(m + 1) && inX(m) && e.clientY < rectOf(m).y + rectOf(m).h); if (!w) return; lastDown = e.timeStamp;
    // 어린 동생이 검은건반 쪽을 살짝 건드려도, 글자가 내려온 흰건반이면 그 건반으로 봐요
    const want = G.meet >= 0 ? w === G.meetAt[G.meet] : next() && next().m === w, k = b && !(low() && want) ? b : w; G.press[k] = 1; press(k); });
  addEventListener('contextmenu', e => { if (G) e.preventDefault(); });
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (waitKey && /^(Key|Space)|^$/.test(e.code) && e.key !== 'Unidentified') { e.preventDefault(); keySeen = true; const f = waitKey; f(); return; }
    if (e.key === 'Escape') { if (G && !G.done && !G.paused) pause(); return; }
    if (!G || G.paused || G.done || e.repeat || !modal.hidden) return; let k = null;
    // 한/영 상태와 상관없이 자판 위치로 알아내요. 위치를 안 알려 주는 기기는 글자로 알아내요
    let c = /^Key([A-Z])$/.exec(e.code || ''); c = c ? c[1] : /^[a-zA-Z]$/.test(e.key) ? e.key.toUpperCase() : INV[e.key] ? INV[e.key].c : null;
    const en = G.stage.lang === 'en'; if (e.code === 'Space' || e.key === ' ') k = ' '; else if (c) k = en ? c.toLowerCase() : e.shiftKey && L.SH[c] ? L.SH[c] : L.KO[c]; else if (/^[0-9]$/.test(e.key)) k = e.key;
    if (!k) return; e.preventDefault(); if (G.touch) return; keySeen = true; G.press[k] = 1; press(k);
  });
  home(); MY.ready.then(() => { if (cur.kid && modal.hidden && playEl.hidden && !menu.hidden && MY.list.length) lobby(); });
  window.__piano = { get G() { return G; }, press, start, rectOf, cur, db };   // 시험용
})();
