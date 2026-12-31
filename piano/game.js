// 피아노 타자 극장: 화면과 놀이
(() => {
  'use strict';
  const $ = s => document.querySelector(s), L = window.LESSONS, S = window.Sound, SONGS = window.SONGS, GROUPS = window.SONG_GROUPS;
  const menu = $('#menu'), modal = $('#modal'), playEl = $('#play'), cv = $('#cv'), g = cv.getContext('2d'), board = $('#board');
  const KIDS = {
    siwoo: { n: '시우', f: '🚀', c: '#4f8df5', s: '화면 피아노와 블루투스 키보드', gap: .5, win: .24, rate: .85, star: [.95, .8] },
    yeonwoo: { n: '연우', f: '⭐', c: '#f5a623', s: '낱말과 곱하기를 피아노로', gap: .85, win: .4, rate: .75, star: [.9, .7] },
    rinwoo: { n: '린우', f: '🎀', c: '#f06fa4', s: '큰 건반으로 글자 찾기', gap: 1.25, win: .6, rate: .7, star: [.85, .6] }
  };
  const GC = { kids: '#f0b13e', movie: '#c8433f', new: '#7a5bc4', oldpop: '#1f8a86', classic: '#3f6fb5' };
  const ZOO = '🐰🐻🐼🦊🐯🐨🐸🐵🐥🦁🐮🐷🐹🐶🐱🐺🦄🐲🦉🐧🐙🦋🐢🐳🦒🐘🦔🦦🐿️🦜🦩🐞'.match(/\p{Emoji_Presentation}\uFE0F?|\p{Emoji}\uFE0F/gu);

  // ───── 저장 (이 기기에만)
  const KEY = 'piano-typing.v1'; let db = {}; try { db = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  db = { sound: true, talk: true, heard: {}, ...db }; const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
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
  const cur = { kid: null, input: 'touch', stage: null, song: null, mode: 'practice', speed: 1 }; let inRow = 0;
  const set = () => cur.kid === 'siwoo' && cur.input === 'keys' ? 'siwooKey' : cur.kid;
  const starTxt = n => '<span class="stars" aria-label="별 ' + n + '개">' + '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i></span>';
  const koDone = s => L.STAGES[s].filter(x => x.lang === 'ko' && ((rec(cur.kid).stage[x.id] || 0) >= 2)).length;
  const enOpen = s => koDone(s) >= 3;
  const show = html => { modal.hidden = true; playEl.hidden = true; menu.hidden = false; menu.innerHTML = html; scrollTo(0, 0); };
  const on = (sel, f) => document.querySelectorAll(sel).forEach(b => b.addEventListener('click', () => f(b)));

  function home() {
    hush(); cur.kid = null; const n = Object.keys(db.heard).length;
    show(`<div class="top"><a class="btn" id="pg-home" href="https://thector0-art.github.io/playground/">🏠 메인</a><span style="flex:1"></span><button class="btn" id="b-parent">부모님</button><button class="btn" id="b-snd" aria-pressed="${db.sound}">🔊 음악</button><button class="btn" id="b-talk" aria-pressed="${db.talk}">💬 목소리</button></div>
    <div class="stage"><i class="side l"></i><i class="side r"></i><h1>삼남매<br>피아노 타자 극장</h1><p>글자를 맞게 누르면 피아노가 울려요</p>
    <div class="kids">${Object.entries(KIDS).map(([k, v]) => `<button class="kid" data-k="${k}" style="--c:${v.c}"><span class="face">${v.f}</span><b>${v.n}</b><small>${v.s}</small><span class="keys">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i % 2 ? '' : 'on'}"></i>`).join('')}</span></button>`).join('')}</div></div>
    <div class="seats"><h3>관객석 · 새로운 곡을 끝까지 연주하면 관객이 한 명 와요 (${Math.min(n, ZOO.length)}/${ZOO.length})</h3><div>${ZOO.map((z, i) => i < n ? `<span>${z}</span>` : '<span class="no"></span>').join('')}</div></div>`);
    on('.kid', b => { S.init(); cur.kid = b.dataset.k; cur.input = 'touch'; cur.speed = 1; cur.stage = null; inRow = 0; if (cur.kid !== 'siwoo') say(cur.kid === 'rinwoo' ? '글자를 고르고, 노래를 골라요.' : '공부할 것을 고르고, 노래를 골라요.'); lobby(); });
    on('#b-snd', () => { db.sound = !db.sound; S.on = db.sound; save(); home(); }); on('#b-talk', () => { db.talk = !db.talk; save(); home(); }); on('#b-parent', parents);
  }

  function lobby() {
    const k = KIDS[cur.kid], r = rec(cur.kid), st = L.STAGES[set()], open = enOpen(set()); if (!st.includes(cur.stage)) cur.stage = st.find(x => !(r.stage[x.id] >= 2) && (x.lang !== 'en' || open)) || st[0];
    const list = cur.kid === 'siwoo' ? SONGS : [...SONGS].sort((a, b) => (b.easy || 0) - (a.easy || 0)), y = scrollY;
    show(`<div class="top"><button class="btn" id="b-back">← 처음으로</button><h2>${k.f} ${k.n}의 연주회</h2>${cur.kid === 'siwoo' ? `<button class="btn" data-in="touch" aria-pressed="${cur.input === 'touch'}">🎹 화면 피아노</button><button class="btn" data-in="keys" aria-pressed="${cur.input === 'keys'}">⌨️ 블루투스 키보드</button>` : ''}</div>
    <div class="panel"><h3>1. 연습할 글자 ${open ? '' : `<small>한글 단계 세 개에서 별 두 개씩 받으면 영어가 열려요 (${Math.min(3, koDone(set()))}/3)</small>`}</h3><div class="lessons">${st.map(x => { const lock = x.lang === 'en' && !open; return `<button class="lesson ${x === cur.stage ? 'sel' : ''} ${lock ? 'lock' : ''}" data-s="${x.id}" aria-pressed="${x === cur.stage}">${lock ? '🔒 ' : ''}${x.t}${x.s ? `<small>${x.s}</small>` : ''}${starTxt(r.stage[x.id] || 0)}</button>`; }).join('')}</div></div>
    ${GROUPS.map(gr => `<div class="panel"><h3>${gr.id === 'kids' ? '2. 연주할 노래 · ' : ''}${gr.t}<small>${gr.s}</small></h3><div class="songs">${list.filter(s => s.g === gr.id).map(s => `<button class="song" data-g="${s.id}" style="--c:${GC[s.g]}"><b>${s.t}</b><small>${s.by}</small>${s.seen ? `<em>${s.seen}</em>` : ''}${starTxt(r.song[s.id] || 0)}</button>`).join('')}</div></div>`).join('')}`);
    scrollTo(0, y);
    on('#b-back', home); on('[data-in]', b => { cur.input = b.dataset.in; lobby(); });
    on('.lesson', b => { const x = st.find(z => z.id === b.dataset.s); if (b.classList.contains('lock')) { if (low()) say('한글을 먼저 연습하면 영어가 열려요.'); b.animate && b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 180); return; } cur.stage = x; if (low()) say(x.kind === 'letter' && x.lang !== 'en' && x.set.length < 6 ? x.set.map(c => L.NAME[c]).join(', ') : x.t); lobby(); });
    on('.song', b => { cur.song = SONGS.find(s => s.id === b.dataset.g); ready(); });
  }

  const open = (html, cls = '') => { modal.innerHTML = `<div class="card ${cls}" role="dialog" aria-modal="true">${html}</div>`; modal.hidden = false; const b = modal.querySelector('[autofocus]'); if (b) b.focus(); };
  function ready() {
    if (low()) say('연습은 기다려 줘요. 공연은 음악이 계속 나와요.');
    const sp = [['느리게', .75], ['보통', 1], ['빠르게', 1.25]];
    open(`<h2>${cur.song.t}</h2><p>${cur.stage.t}</p><div class="modes"><button data-m="practice"><span>🎵</span>연습<small>맞게 칠 때까지 음악이 기다려요</small></button><button data-m="show"><span>🎤</span>공연<small>음악이 멈추지 않고 흘러요</small></button></div><div class="row">${sp.map(([t, v]) => `<button class="btn" data-v="${v}" aria-pressed="${cur.speed === v}">${t}</button>`).join('')}</div><div class="row"><button class="btn" id="b-close">다른 노래 고르기</button></div>`);
    on('#modal [data-v]', b => { cur.speed = +b.dataset.v; modal.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    on('#modal [data-m]', b => { cur.mode = b.dataset.m; S.init(); cur.input === 'keys' && cur.kid === 'siwoo' && !keySeen ? askKeys() : start(); }); on('#b-close', () => { hush(); modal.hidden = true; });
  }
  let keySeen = false, waitKey = null;
  function askKeys() {
    open(`<h2>키보드를 확인할게요</h2><p>블루투스 키보드에서 아무 글자나 한 번 눌러 보세요.</p><p>반응이 없으면 태블릿 설정의 블루투스에서 키보드를 먼저 연결해 주세요. 한/영 상태는 신경 쓰지 않아도 돼요.</p><div class="row"><button class="btn" id="b-t">화면 피아노로 할래요</button><button class="btn" id="b-x">돌아가기</button></div>`);
    waitKey = start; on('#b-t', () => { waitKey = null; cur.input = 'touch'; lobby(); }); on('#b-x', () => { waitKey = null; modal.hidden = true; });
  }

  function parents() {
    const row = k => { const r = rec(k), e = Object.entries(r.err).filter(x => x[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 6), logs = r.log.slice(-5).reverse(); return `<h3 style="font-weight:400;margin:14px 0 6px">${KIDS[k].f} ${KIDS[k].n}</h3><p style="margin:0 0 6px">자주 틀리는 글자: ${e.length ? e.map(x => `<span class="weak">${x[0]}</span>`).join('') : '아직 없어요'}</p>${logs.length ? `<table><tr><th>날짜</th><th>곡</th><th>연습한 글자</th><th>정확도</th><th>분당 타수</th></tr>${logs.map(l => `<tr><td>${l.d}</td><td>${l.s}</td><td>${l.g}</td><td>${l.a}%</td><td>${l.c || '-'}</td></tr>`).join('')}</table>` : '<p>아직 연주한 기록이 없어요.</p>'}`; };
    open(`<h2>부모님께</h2><p>기록은 이 기기에만 저장돼요. 연우와 린우는 글씨 쓰기를 배우는 때라 한 번에 3~5분을 권해요. 열 손가락 자리는 블루투스 키보드로 해야 늘어요.</p>${['siwoo', 'yeonwoo', 'rinwoo'].map(row).join('')}<details style="margin-top:18px"><summary style="font-size:19px;cursor:pointer;padding:8px 0">넣은 음악과 저작권 근거 (${SONGS.length}곡)</summary><p>가락은 보호기간(사후 70년)이 끝난 곡, 구전 민요, 새로 지은 곡이에요. 녹음된 음원은 쓰지 않고 게임이 직접 연주하며, 반주도 새로 만들었어요.</p><table>${SONGS.map(s => `<tr><td>${s.t}</td><td>${s.by}</td><td>${s.src}</td></tr>`).join('')}</table></details><div class="row"><button class="btn go" id="b-close">닫기</button></div>`, 'wide');
    on('#b-close', () => { modal.hidden = true; });
  }

  // ───── 칠 거리 만들기
  const rnd = n => Math.floor(Math.random() * n), shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const VOW = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅛㅜㅠㅡㅣaeiou', isV = k => VOW.includes(k);
  // 자음은 왼쪽, 모음은 오른쪽: 진짜 두벌식 자판과 같은 방향
  const order = ks => [...ks].sort((a, b) => (isV(a) - isV(b)) || (isNaN(a) || isNaN(b) ? (a < b ? -1 : 1) : a - b));
  function material(st, count, touch) {
    const err = rec(cur.kid).err, out = []; let keys = null;
    if (st.kind === 'letter') {
      keys = touch ? st.set : null; let last = '', twice = 0;
      while (out.length < count) { const pool = st.set.flatMap(c => Array(1 + Math.min(3, Math.round(err[c] || 0))).fill(c)); let c = out.length < st.set.length ? st.set[out.length] : pool[rnd(pool.length)]; if (c === last && (cur.kid !== 'rinwoo' || ++twice > 1)) { c = st.set.filter(x => x !== last)[rnd(st.set.length - 1)]; } if (c !== last) twice = 0; last = c; out.push({ k: c, lab: c, wi: -1 }); }
      return { items: out, keys, words: null };
    }
    if (st.kind === 'calc') {
      const as = shuffle([...new Set(st.pool.map(x => x.a))]).slice(0, st.keys), pool = st.pool.filter(x => as.includes(x.a)); keys = as.sort((a, b) => a - b).map(String); let last = null;
      while (out.length < count) { let x = pool[rnd(pool.length)]; if (x === last && pool.length > 1) continue; last = x; out.push({ k: String(x.a), lab: x.w, wi: -1 }); } return { items: out, keys, words: null };
    }
    // 낱말: 화면 건반 수에 맞게 글자가 겹치는 낱말끼리 모아요. 자주 틀린 글자가 든 낱말이 먼저 나와요
    let pool = shuffle(st.pool); const score = x => [...x.w].flatMap(L.keysOf).reduce((a, k) => a + (err[k] || 0), 0); pool = pool.map(x => [x, score(x) + Math.random() * 4]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    let use = pool;
    if (touch) { const have = new Set(); use = []; let rest = [...pool]; while (rest.length) { rest = rest.map(x => [x, new Set([...x.w].flatMap(L.keysOf).filter(k => !have.has(k))).size]).filter(x => have.size + x[1] <= st.keys).sort((a, b) => a[1] - b[1] || 0).map(x => x[0]); if (!rest.length) break; const x = use.length ? rest[0] : pool.find(z => rest.includes(z)); use.push(x); [...x.w].flatMap(L.keysOf).forEach(k => have.add(k)); rest = rest.filter(z => z !== x); } keys = order(have); }
    const words = []; let wi = 0; while (out.length < count) { const x = use[wi % use.length]; words.push(x); [...x.w].forEach((ch, ci) => { for (const k of L.keysOf(ch)) out.push({ k, lab: k === ' ' ? '띄어쓰기' : k, wi, ci }); }); if (!touch) out.push({ k: ' ', lab: '띄어쓰기', wi, ci: x.w.length }); wi++; }
    return { items: out, keys, words };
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
    const K = KIDS[cur.kid], touch = !(cur.kid === 'siwoo' && cur.input === 'keys'), ps = window.parseSong(cur.song), spb = 60 / (cur.song.bpm * K.rate * cur.speed), lead = 2.6;
    const calc = cur.stage.kind === 'calc', gap = (calc ? 2.4 : K.gap) / cur.speed * (touch ? 1 : .9); let last = -9; const notes = ps.notes.map(n => ({ t: lead + n.t * spb, d: n.d * spb, p: n.p, tap: false }));
    notes.forEach((n, i) => { if (n.t - last >= gap - 1e-3 || i === 0) { n.tap = true; last = n.t; } });
    const taps = notes.filter(n => n.tap), mat = material(cur.stage, taps.length, touch); taps.forEach((n, i) => Object.assign(n, { it: mat.items[i], st: 0, wrong: 0 }));
    const ev = [...S.backing(ps.chords, cur.song.st, cur.song.bar).map(e => ({ ...e, t: lead + e.t * spb, d: (e.d || 0) * spb })), ...notes.filter(n => !n.tap).map(n => ({ t: n.t, k: 'p', p: n.p, d: n.d, v: .62 }))].sort((a, b) => a.t - b.t);
    G = { K, touch, taps, ev, ei: 0, ni: 0, pos: 0, end: lead + ps.len * spb + 1.6, keys: mat.keys, words: mat.words, mode: cur.mode, hit: 0, wrong: 0, miss: 0, combo: 0, best: 0, press: {}, fx: [], paused: false, t0: 0, t1: 0, idle: 0, look: calc ? 4.2 : touch ? (cur.kid === 'rinwoo' ? 3.4 : 2.8) : 2.6, win: (calc ? .9 : K.win) / Math.max(1, cur.speed), calc, reveal: null, meet: cur.kid === 'rinwoo' && cur.stage.kind === 'letter' ? 0 : -1, glow: 0, done: false, tip: 0 };
    size(); drawBoard(); if (G.meet >= 0) { say('글자를 만나요. 반짝이는 건반을 눌러요.'); setTimeout(() => G && G.meet === 0 && sayKey(G.keys[0]), 3600); } else newWord(0);
    cancelAnimationFrame(raf); lastT = 0; raf = requestAnimationFrame(loop);
  }
  const next = () => G.taps[G.ni];
  function newWord(i) { const n = G.taps[i]; if (!n || !G.words || n.it.wi < 0) return; if (i && G.taps[i - 1].it.wi === n.it.wi) return; const x = G.words[n.it.wi]; if (cur.kid === 'yeonwoo' && G.mode === 'practice') say(x.w, cur.stage.lang === 'en' ? 'en-US' : 'ko-KR'); }

  function drawBoard() {
    const n = next(); $('#bar i').style.width = Math.round(G.ni / G.taps.length * 100) + '%'; $('#combo').textContent = G.combo > 2 ? G.combo + '번 연속' : '';
    if (G.meet >= 0) { board.innerHTML = `<div class="w say"><span class="ok">반짝이는 건반을 눌러 글자를 만나요</span></div>`; return; }
    if (!n) { board.innerHTML = ''; return; }
    if (G.words && n.it.wi >= 0) { const x = G.words[n.it.wi]; board.innerHTML = `<div class="w">${[...x.w].map((c, i) => `<span class="${i < n.it.ci ? 'ok' : i === n.it.ci ? 'now' : ''}${c === ' ' ? ' sp' : ''}">${c === ' ' ? '␣' : c}</span>`).join('')}${G.touch ? '' : `<span class="sp ${n.it.ci === x.w.length ? 'now' : ''}">␣</span>`}</div>${x.m ? `<div class="m">${x.m}</div>` : ''}`; }
    else if (G.reveal) board.innerHTML = `<div class="w"><span class="ok">${G.reveal.lab} = ${G.reveal.k}</span></div><div class="m">다른 문제로 다시 해 봐요</div>`;
    else if (cur.stage.kind === 'calc') board.innerHTML = `<div class="w"><span class="now" style="text-decoration:none">${n.it.lab} = ?</span></div>`;
    else board.innerHTML = '';
  }

  function press(k) {   // k: 글자, 돌려주는 값: 맞았는지
    if (!G || G.paused || G.done) return;
    if (G.meet >= 0) { if (k === G.keys[G.meet]) { S.piano(60 + [0, 4, 7, 12, 16, 19][G.meet % 6], 0, .8); sayKey(k); burst(k, 14); G.meet++; if (G.meet >= G.keys.length) { G.meet = -1; } else { const m = G.meet; setTimeout(() => G && G.meet === m && sayKey(G.keys[m]), 1500); } drawBoard(); } else S.piano(48, 0, .2, .3); return; }
    const n = next(); if (!n) return; let hit = null;
    if (G.mode === 'practice') { if (n.t - G.pos <= G.look) hit = n; else { S.piano(60, 0, .2, .3); return; } }
    else { const near = G.taps.slice(G.ni, G.ni + 3).filter(x => !x.st && Math.abs(x.t - G.pos) <= G.win); if (!near.length) { S.piano(60, 0, .15, .2); return; } hit = near.find(x => x.it.k === k) || near[0]; }
    const err = rec(cur.kid).err;
    if (G.reveal) return;
    if (hit.it.k !== k) { G.wrong++; hit.wrong++; G.combo = 0; err[hit.it.k] = Math.min(9, (err[hit.it.k] || 0) + 1); S.piano(41, 0, .25, .2); S.piano(42, 0, .2, .2); G.fx.push({ bad: k, a: 1 }); if (low() && G.mode === 'practice' && hit.wrong < 3) cur.stage.kind === 'letter' ? sayKey(hit.it.k) : cur.stage.kind === 'word' && cur.stage.lang === 'ko' && sayKey(hit.it.k);
      if (G.calc) { G.reveal = { k: hit.it.k, lab: hit.it.lab, until: performance.now() + (cur.kid === 'siwoo' ? 1600 : 2600) }; if (low()) say(hit.it.lab.replace('×', ' 곱하기 ') + '는 ' + hit.it.k); const o = cur.stage.pool.filter(x => G.keys.includes(String(x.a)) && x.w !== hit.it.lab), x = o[rnd(o.length)]; if (x) hit.it = { k: String(x.a), lab: x.w, wi: -1 }; if (G.mode === 'show') { hit.st = 2; G.ni = G.taps.indexOf(hit) + 1; } }
      drawBoard(); return; }
    // 공연에서 앞의 음을 건너뛰고 쳤으면 앞의 음은 놓친 것
    while (next() !== hit) { next().st = 2; G.miss++; G.combo = 0; G.ni++; }
    hit.st = 1; G.hit++; G.combo++; G.best = Math.max(G.best, G.combo); if (err[k]) err[k] = Math.max(0, err[k] - .34); const now = performance.now(); if (!G.t0) G.t0 = now; G.t1 = now; G.glow = Math.min(1, G.combo / 20);
    if (G.mode === 'practice' && hit.t > G.pos) { G.pos = hit.t; while (G.ei < G.ev.length && G.ev[G.ei].t < G.pos - .02) G.ei++; }
    hit.p.forEach(p => S.piano(p, 0, .85, Math.max(.5, hit.d))); burst(k, 10); G.ni++; G.idle = 0; if (cur.kid === 'rinwoo' && G.mode === 'practice' && cur.stage.kind === 'letter') sayKey(k); newWord(G.ni); drawBoard();
  }
  function burst(k, n) { const r = rectOf(k); if (!r) return; for (let i = 0; i < n; i++) G.fx.push({ x: r.x + r.w / 2, y: lineY(), vx: (Math.random() - .5) * 260, vy: -160 - Math.random() * 260, a: 1, c: colorOf(k), s: 4 + Math.random() * 8, n: Math.random() < .3 }); G.press[k] = 1; }

  // ───── 시간
  let lastT = 0;
  function loop(ts) {
    if (!G) return; raf = requestAnimationFrame(loop); const dt = lastT ? Math.min(.1, (ts - lastT) / 1000) : 0; lastT = ts;
    if (!G.paused && G.meet < 0 && !G.done) step(dt); for (const k in G.press) { G.press[k] -= dt * 4; if (G.press[k] <= 0) delete G.press[k]; } G.fx = G.fx.filter(f => { f.a -= dt * (f.bad ? 3 : 1.5); if (!f.bad) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 620 * dt; } return f.a > 0; }); draw(ts / 1000);
  }
  function step(dt) {
    if (G.reveal && performance.now() > G.reveal.until) { G.reveal = null; drawBoard(); }
    const n = next(), stall = G.mode === 'practice' && n ? n.t : Infinity, was = G.pos; G.pos = Math.min(G.pos + dt, stall); if (G.pos === was && dt) { G.idle += dt; if (G.idle > 7 && low()) { G.idle = -6; if (n && cur.stage.kind === 'letter') sayKey(n.it.k); } }
    const now = S.now(), hz = Math.min(G.pos + .1, stall - 1e-4); while (G.ei < G.ev.length && G.ev[G.ei].t <= hz) { const e = G.ev[G.ei++]; S.play(e, now + Math.max(0, e.t - G.pos)); }
    if (G.mode === 'show') while (next() && G.pos - next().t > G.win) { const m = next(); m.st = 2; G.miss++; G.combo = 0; G.glow *= .5; const e = rec(cur.kid).err; e[m.it.k] = Math.min(9, (e[m.it.k] || 0) + .3); G.ni++; drawBoard(); }
    if (G.pos >= G.end) finish();
  }
  function finish() {
    G.done = true; const acc = G.hit / Math.max(1, G.hit + G.wrong + G.miss), [a, b] = G.K.star, stars = acc >= a ? 3 : acc >= b ? 2 : 1, r = rec(cur.kid), min = (G.t1 - G.t0) / 60000, cpm = cur.kid === 'siwoo' && cur.stage.kind !== 'calc' && min > .05 ? Math.round((G.hit - 1) / min) : 0, fresh = !db.heard[cur.song.id], was = enOpen(set()), pb = cpm && cpm > (r.cpm[set()] || 0);
    r.stage[cur.stage.id] = Math.max(r.stage[cur.stage.id] || 0, stars); r.song[cur.song.id] = Math.max(r.song[cur.song.id] || 0, stars); if (pb) r.cpm[set()] = cpm; db.heard[cur.song.id] = 1; const d = new Date(); r.log.push({ d: `${d.getMonth() + 1}/${d.getDate()}`, s: cur.song.t, g: cur.stage.t, a: Math.round(acc * 100), c: cpm }); r.log = r.log.slice(-40); save(); S.clap(); inRow++;
    const who = Object.keys(db.heard).length, zoo = fresh && who <= ZOO.length ? ZOO[who - 1] : '', opened = !was && enOpen(set()), weak = {}; G.taps.forEach(n => { if (n.wrong || n.st === 2) weak[n.it.k] = (weak[n.it.k] || 0) + 1; }); const wk = Object.entries(weak).sort((x, y) => y[1] - x[1]).slice(0, 4), rest = low() && inRow >= 3;
    if (low()) say(rest ? '참 잘했어요. 이제 손을 쉬어요.' : opened ? '참 잘했어요. 영어가 열렸어요.' : '참 잘했어요.');
    open(`<h2>${['끝까지 연주했어요', '멋진 연주였어요', '완벽한 연주예요'][stars - 1]}</h2><div class="big">${'★'.repeat(stars)}<i>${'★'.repeat(3 - stars)}</i></div><div class="nums"><div><b>${Math.round(acc * 100)}%</b><small>정확도</small></div><div><b>${G.best}</b><small>가장 긴 연속</small></div>${cpm ? `<div><b>${cpm}</b><small>분당 타수${pb ? ' · 새 기록' : ''}</small></div>` : ''}</div>
    ${wk.length ? `<p>다음 곡에 더 자주 나올 글자<br>${wk.map(x => `<span class="weak">${x[0] === ' ' ? '띄어쓰기' : x[0]}</span>`).join('')}</p>` : ''}${zoo ? `<p>새 관객이 왔어요 <span style="font-size:44px;vertical-align:middle">${zoo}</span></p>` : ''}${opened ? '<p>🔓 영어 단계가 열렸어요!</p>' : ''}${rest ? '<p>세 곡이나 연주했어요. 손을 쭉 펴고 잠깐 쉬어요.</p>' : ''}<div class="row"><button class="btn" id="b-again">한 번 더</button>${G.mode === 'practice' ? '<button class="btn" id="b-show">🎤 공연하기</button>' : ''}<button class="btn go" id="b-next">다른 노래</button></div>`);
    if (rest) inRow = 0; on('#b-again', start); on('#b-show', () => { cur.mode = 'show'; start(); }); on('#b-next', leave);
  }
  function leave() { hush(); S.hush(); cancelAnimationFrame(raf); G = null; lobby(); }
  function pause() { if (!G || G.done || G.paused) return; G.paused = true; S.hush(); hush(); open(`<h2>잠깐 쉬는 중</h2><div class="row"><button class="btn go" id="b-go">이어서 하기</button><button class="btn" id="b-re">처음부터</button><button class="btn" id="b-out">그만하기</button></div>`); on('#b-go', () => { modal.hidden = true; G.paused = false; S.init(); }); on('#b-re', start); on('#b-out', leave); }
  $('#b-pause').addEventListener('click', pause); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  // ───── 그리기
  function size() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; }
  addEventListener('resize', () => { if (G) size(); });
  const pianoH = () => G.touch ? Math.min(H * .38, 330) : Math.min(H * .4, 320), lineY = () => H - pianoH() - 10;
  function rectOf(k) {
    if (G.touch) { const n = G.keys.length, i = G.keys.indexOf(k), w = Math.min(n < 5 ? 230 : 170, (W - 16) / n), x0 = (W - w * n) / 2; return i < 0 ? null : { x: x0 + i * w, w, y: H - pianoH(), h: pianoH(), i }; }
    const q = whereIs(k); if (!q) return null; const ph = pianoH(), rh = ph / 4.15, u = Math.min(W / 11, 104), x0 = (W - u * 10.6) / 2; if (q.c === 'SPACE') return { x: x0 + u * 2.3, w: u * 5.2, y: H - ph + rh * 3 + 4, h: rh - 6, i: 0 };
    for (let r = 0; r < 3; r++) { const c = L.ROW[r].indexOf(q.c); if (c >= 0) return { x: x0 + u * (c + [0, .28, .72][r]), w: u, y: H - ph + rh * r + 4, h: rh - 5, i: c }; } return null;
  }
  function colorOf(k) { if (!G.touch) return k === ' ' ? '#8a9a9c' : FING[fingerOf(whereIs(k).c)]; if (/\d/.test(k)) return COL[G.keys.indexOf(k) % COL.length]; if (cur.stage.lang === 'en') return isV(k) ? VOWC[VOW.slice(-5).indexOf(k)] : CONS[(k.charCodeAt(0) * 5) % CONS.length]; const i = G.keys.filter(x => isV(x) === isV(k)).indexOf(k); return (isV(k) ? VOWC : CONS)[i % (isV(k) ? VOWC : CONS).length]; }
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }, up = k => cur.stage.lang === 'en' && cur.stage.kind === 'letter' ? k.toUpperCase() : k;
  const text = (s, x, y, px, c, max) => { g.fillStyle = c; g.font = `${px}px Jua, 'Noto Sans KR', sans-serif`; const w = g.measureText(s).width; if (max && w > max) g.font = `${px * max / w}px Jua, 'Noto Sans KR', sans-serif`; g.fillText(s, x, y); };
  function draw(ts) {
    g.setTransform(D, 0, 0, D, 0, 0); const ly = lineY(), n = next(), gl = G.glow;
    let bg = g.createLinearGradient(0, 0, 0, ly); bg.addColorStop(0, '#0b2a2d'); bg.addColorStop(1, '#1b5458'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // 조명: 연속으로 맞힐수록 밝아져요
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = W * (i + .5) / 4, a = Math.sin(ts * .6 + i * 1.7) * .22, b = g.createLinearGradient(x, 0, x + a * H, ly), c = ['240,177,62', '232,96,76', '43,166,160', '127,107,214'][i]; b.addColorStop(0, `rgba(${c},${.1 + gl * .26})`); b.addColorStop(1, `rgba(${c},0)`); g.fillStyle = b; g.beginPath(); g.moveTo(x - 10, 0); g.lineTo(x + 10, 0); g.lineTo(x + a * H + 130, ly); g.lineTo(x + a * H - 130, ly); g.fill(); } g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#c8433f'; for (let i = 0; i * 90 < W + 90; i++) { g.beginPath(); g.ellipse(i * 90, -4, 47, 22, 0, 0, 7); g.fill(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; const target = G.meet >= 0 ? G.keys[G.meet] : G.calc ? (G.reveal ? G.reveal.k : null) : n && (G.mode === 'practice' || n.t - G.pos < 1.2) ? n.it.k : null;
    if (G.touch) for (const k of G.keys) { const r = rectOf(k); g.fillStyle = r.i % 2 ? '#ffffff08' : '#ffffff12'; g.fillRect(r.x, 60, r.w, ly - 60); }
    // 내려오는 음표
    const top = G.words || G.calc ? Math.min(150, H * .19) : 60, sp = (ly - top) / G.look;
    if (G.meet < 0) for (let i = Math.min(G.taps.length - 1, G.ni + 14); i >= Math.max(0, G.ni - 3); i--) {
      const q = G.taps[i]; if (q.st === 1) continue; const dt = q.t - G.pos; if (dt > G.look) continue; const r = G.calc ? { x: W / 2 - 80, w: 160 } : rectOf(q.it.k); if (!r || (G.calc && G.reveal && i === G.ni)) continue; const y = ly - dt * sp; if (y > H) continue;
      const w = Math.min(r.w - 8, 150), h = Math.min(G.touch ? 74 : 54, H * .1), x = r.x + (r.w - w) / 2, first = i === G.ni; g.globalAlpha = q.st === 2 ? .25 : dt > G.look * .85 ? (G.look - dt) / (G.look * .15) : 1;
      g.fillStyle = '#0005'; rr(x, y - h + 5, w, h, 16); g.fill(); g.fillStyle = G.calc ? '#c8433f' : colorOf(q.it.k); rr(x, y - h, w, h, 16); g.fill(); if (first) { g.lineWidth = 5; g.strokeStyle = '#fff8e6'; g.stroke(); } text(up(q.it.lab), x + w / 2, y - h / 2 + 2, h * .66, '#fff', w - 12); g.globalAlpha = 1;
    }
    g.fillStyle = '#f0b13e'; g.fillRect(0, ly, W, 5); if (G.mode === 'show' && G.meet < 0 && G.pos < 2.4) text(String(Math.ceil(2.6 - G.pos)), W / 2, ly * .62, 110, '#fff8e6');
    G.touch ? drawPiano(target, ts) : drawKeys(target, ts);
    for (const f of G.fx) { if (f.bad !== undefined) continue; g.globalAlpha = Math.max(0, f.a); if (f.n) text('♪', f.x, f.y, 30, f.c); else { g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, f.s, 0, 7); g.fill(); } } g.globalAlpha = 1;
  }
  function drawPiano(target, ts) {
    const ph = pianoH(); g.fillStyle = '#3a1f1b'; g.fillRect(0, H - ph - 5, W, ph + 5); g.fillStyle = '#a5312f'; g.fillRect(0, H - ph - 5, W, 7);
    for (const k of G.keys) {
      const r = rectOf(k), p = G.press[k] || 0, bad = G.fx.find(f => f.bad === k), y = r.y + 4, h = r.h - 14 + p * 6, c = colorOf(k), t = k === target;
      g.fillStyle = '#c9bb98'; rr(r.x + 2, y, r.w - 4, h, [0, 0, 14, 14]); g.fill(); g.fillStyle = bad ? '#f3b5a8' : t ? '#fff1c4' : '#fffdf4'; rr(r.x + 2, y, r.w - 4, h - 10 + p * 7, [0, 0, 14, 14]); g.fill(); if (p > 0) { g.globalAlpha = p * .55; g.fillStyle = c; g.fill(); g.globalAlpha = 1; } if (t) { g.lineWidth = 6; g.strokeStyle = c; g.globalAlpha = .65 + .35 * Math.sin(ts * 6); g.stroke(); g.globalAlpha = 1; }
      const cy = y + h * .66, rad = Math.min(r.w * .4, h * .25); g.fillStyle = c; g.beginPath(); g.arc(r.x + r.w / 2, cy, rad, 0, 7); g.fill(); text(up(k), r.x + r.w / 2, cy + 2, rad * 1.25, '#fff', rad * 1.6);
    }
    const n = G.keys.length, r0 = rectOf(G.keys[0]); for (let i = 1; i < n; i++) { if (i % 7 === 3 || i % 7 === 0) continue; const bw = Math.min(r0.w * .44, 58), x = r0.x + r0.w * i - bw / 2; g.fillStyle = '#1b2325'; rr(x, H - ph + 2, bw, ph * .34, [0, 0, 8, 8]); g.fill(); g.fillStyle = '#ffffff1c'; rr(x + 5, H - ph + 2, bw - 10, ph * .3, [0, 0, 6, 6]); g.fill(); }
  }
  function drawKeys(target, ts) {
    const ph = pianoH(), en = cur.stage.lang === 'en', q = target ? whereIs(target) : null; g.fillStyle = '#3a1f1b'; g.fillRect(0, H - ph - 5, W, ph + 5); g.fillStyle = '#a5312f'; g.fillRect(0, H - ph - 5, W, 5);
    const cell = (k, lab, lab2, home) => { const r = rectOf(k), t = q && whereIs(k).c === q.c, p = G.press[k] || (L.SH[whereIs(k).c] && G.press[L.SH[whereIs(k).c]]) || 0, bad = G.fx.find(f => f.bad === k), c = k === ' ' ? '#8a9a9c' : FING[fingerOf(whereIs(k).c)], y = r.y + p * 4; g.fillStyle = '#c9bb98'; rr(r.x + 3, r.y, r.w - 6, r.h, 10); g.fill(); g.fillStyle = bad ? '#f3b5a8' : t || p ? c : '#fffdf4'; rr(r.x + 3, y, r.w - 6, r.h - 6, 10); g.fill(); if (!t && !p) { g.fillStyle = c; rr(r.x + 9, y + r.h - 13, r.w - 18, 4, 2); g.fill(); } if (t) { g.lineWidth = 4; g.strokeStyle = '#f0b13e'; g.globalAlpha = .6 + .4 * Math.sin(ts * 6); g.stroke(); g.globalAlpha = 1; }
      text(lab, r.x + r.w / 2, y + r.h * .44, r.h * .56, t || p ? '#fff' : '#1d2f33', r.w - 10); if (lab2) text(lab2, r.x + r.w - 17, y + 14, r.h * .25, t || p ? '#fff' : '#8a7f63'); if (home) { g.fillStyle = t || p ? '#fff' : '#1d2f33'; g.fillRect(r.x + r.w / 2 - 8, y + r.h - 20, 16, 3); } };
    for (const row of L.ROW) for (const c of row) en ? cell(c.toLowerCase(), c.toLowerCase(), '', 'FJ'.includes(c)) : cell(L.KO[c], L.KO[c], L.SH[c], 'FJ'.includes(c)); cell(' ', '띄어쓰기');
    if (q && q.c !== 'SPACE') { const s = FNAME[fingerOf(q.c)] + (q.sh ? ' + Shift' : ''); g.fillStyle = '#0b2a2dcc'; rr(W / 2 - 110, H - ph - 50, 220, 36, 18); g.fill(); text(s, W / 2, H - ph - 31, 21, '#fff8e6', 200); }
  }

  // ───── 누르기
  cv.addEventListener('pointerdown', e => { if (!G) return; e.preventDefault(); if (!G.touch || e.clientY < lineY() - 30) return; const k = G.keys.find(z => { const r = rectOf(z); return e.clientX >= r.x && e.clientX < r.x + r.w; }); if (k) { G.press[k] = 1; press(k); } });
  addEventListener('contextmenu', e => { if (G) e.preventDefault(); });
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (waitKey && /^(Key|Space)|^$/.test(e.code) && e.key !== 'Unidentified') { e.preventDefault(); keySeen = true; const f = waitKey; f(); return; }
    if (e.key === 'Escape') { if (G && !G.done && !G.paused) pause(); return; }
    if (!G || G.paused || G.done || e.repeat || !modal.hidden) return; let k = null;
    // 한/영 상태와 상관없이 자판 위치로 알아내요. 위치를 안 알려 주는 기기는 글자로 알아내요
    let c = /^Key([A-Z])$/.exec(e.code || ''); c = c ? c[1] : /^[a-zA-Z]$/.test(e.key) ? e.key.toUpperCase() : INV[e.key] ? INV[e.key].c : null;
    const en = cur.stage.lang === 'en'; if (e.code === 'Space' || e.key === ' ') k = ' '; else if (c) k = en ? c.toLowerCase() : e.shiftKey && L.SH[c] ? L.SH[c] : L.KO[c]; else if (/^[0-9]$/.test(e.key)) k = e.key;
    if (!k) return; e.preventDefault(); if (G.touch) { if (G.keys.includes(k)) { G.press[k] = 1; press(k); } return; } keySeen = true; G.press[k] = 1; press(k);
  });
  home();
  window.__piano = { get G() { return G; }, press, material, cur, db };   // 시험용
})();
