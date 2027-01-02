// 시우의 큐브 연구소: 처음 화면, 배우기, 맞추기(별), 시간 기록, 문제와 힌트
(() => {
'use strict';
const $ = id => document.getElementById(id), C = window.Cube, Quiz = window.Quiz, L = window.LESSONS, B = window.makeCube3D($('cv'));
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids.filter(k => k != null)); return e; };
const wait = ms => new Promise(r => setTimeout(r, ms)), pick = a => a[Math.floor(Math.random() * a.length)];
const KEY = 'cube3d.v1', STAR = { hints: 15, turns: 200 }, STEP_LESSON = C.ORDER.map(s => L.findIndex(l => l.step === s));
const isAt = v => Array.isArray(v) && v.length === 54 && new Set(v).size === 54 && v.every(x => C.SPOTS[x]);
const D = (() => { let d = {}; try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { } return { sound: true, solves: 0, stars: 0, turns: 0, times: [], learned: [], ...d, play: d.play && isAt(d.play.at) ? d.play : null }; })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { } };
Quiz.sound = D.sound;
let mode = 'home', G = null, guide = [], lesson = null, shown = 0;   // shown: 화면이 바뀌면 진행 중이던 일을 멈추기 위한 번호

// ---------- 소리 ----------
let ac = null, clack = null;
function audio() { if (!D.sound) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
B.onClick = ms => {   // 플라스틱이 맞물리는 '찰칵'
  const a = audio(); if (!a) return; if (!clack) { clack = a.createBuffer(1, a.sampleRate * .09, a.sampleRate); const d = clack.getChannelData(0); for (let i = 0; i < d.length; i++) { const t = i / a.sampleRate; d[i] = (Math.random() * 2 - 1) * (Math.exp(-t * 170) + .5 * Math.exp(-Math.abs(t - .021) * 330)) + Math.sin(t * 2 * Math.PI * 310) * .5 * Math.exp(-t * 90); } }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = clack; s.playbackRate.value = .9 + Math.random() * .25; f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = .6; g.gain.value = ms < 100 ? .3 : .75; s.connect(f).connect(g).connect(a.destination); s.start(); };
const tone = (f, t, d, v = .14, type = 'triangle') => { const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(a.destination); o.start(s); o.stop(s + d + .02); };
const SFX = { right: () => [660, 880].forEach((f, i) => tone(f, i * .1, .25)), wrong: () => tone(196, 0, .3, .12), step: () => [523, 659, 784].forEach((f, i) => tone(f, i * .09, .3)), win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .13, .4)) };

// ---------- 공통 ----------
let toastT = 0; const toast = t => { $('toast').textContent = t; $('toast').className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').className = ''; }, 2600); };
const modal = (...kids) => { $('modal').replaceChildren(el('div', { className: 'card' }, ...kids)); $('modal').hidden = false; };
const closeModal = () => { $('modal').hidden = true; Quiz.current = null; Quiz.stop(); };
const btn = (text, onclick, cls = '') => el('button', { className: 'btn ' + cls, textContent: text, onclick });
const clock = ms => { const s = ms / 1000; return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`; };
const stage = at => { const p = C.plan(at)[0]; return p ? C.ORDER.indexOf(p.step) : 7; };
function layout() {   // 설명 칸을 피해 큐브를 놓을 자리
  const w = innerWidth, h = innerHeight, wide = w > h, P = $('panel'), r = !P.hidden && P.getBoundingClientRect();
  if (mode === 'home') return B.frame(wide ? { x: .42, y: .02, w: .57, h: .96 } : (() => { const a = $('home').querySelector('h1').getBoundingClientRect().bottom / h, z = $('menu').getBoundingClientRect().top / h; return { x: 0, y: a, w: 1, h: Math.max(.2, z - a) }; })());
  if (mode === 'lessons') return B.frame({ x: 0, y: 0, w: 1, h: 1 });
  const top = (mode === 'link' ? 142 : 66) / h, low = r ? 12 / h : ($('tools').offsetHeight + 14) / h;
  if (!r) return B.frame({ x: 0, y: top, w: 1, h: 1 - top - low });
  B.frame(wide ? { x: 0, y: top, w: r.left / w, h: 1 - top - ($('tools').hidden ? 12 / h : low + .1) } : { x: 0, y: top, w: 1, h: r.top / h - top });
}
addEventListener('resize', layout);
function show(m) { mode = m; shown++; guide = []; B.cancel(); B.point(null); B.mark(null); B.mask(null); B.spin(m === 'home'); B.locked = m === 'home' || m === 'lessons'; $('home').hidden = m !== 'home'; $('lessons').hidden = m !== 'lessons'; $('hud').hidden = m === 'home' || m === 'lessons'; $('b-new').hidden = m === 'link'; document.body.classList.toggle('linked', m === 'link'); $('panel').hidden = true; $('cv').classList.toggle('dim', m === 'lessons'); closeModal(); layout(); }

// ---------- 공식 글자와 화살표 안내 ----------
const WORD = { R: ['오른쪽', '위로', '아래로'], L: ['왼쪽', '아래로', '위로'], U: ['윗층', '왼쪽으로', '오른쪽으로'], D: ['아래층', '오른쪽으로', '왼쪽으로'], F: ['앞면', '시계 방향', '반대 방향'], B: ['뒷면', '시계 방향', '반대 방향'] };
const chip = n => { const k = n || '?', w = WORD[k[0]]; return el('li', {}, el('b', { textContent: n || '·' }), el('span', { textContent: w ? (k[1] === '2' ? `${w[0]} 두 번` : `${w[0]} ${k[1] ? w[2] : w[1]}`) : '가운데 층' })); };
function chips(names) { return el('ol', { className: 'chips' }, ...names.map(chip)); }
const light = i => { const li = $('panel').querySelectorAll('.chips li'); li.forEach((x, k) => { x.className = k < i ? 'done' : k === i ? 'now' : ''; }); if (li[i]) li[i].scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
let total = 0;
function follow(moves) { guide = moves.map(m => ({ ...m })); total = moves.length; next(); }
function next() { B.point(guide[0] || null); if (guide.length) light(Math.max(0, total - guide.length)); }
function step(m) {   // 화살표대로 돌렸는지 보고, 다르게 돌렸으면 되돌리는 화살표부터
  if (!guide.length) return; const g = guide[0];
  if (g.a === m.a && g.l === m.l) { g.q = (g.q - m.q + 4) % 4; if (!g.q) guide.shift(); } else guide.unshift(C.inverse(m));
  next();
}

// ---------- 처음 화면 ----------
function home() {
  show('home'); G = null; B.setAt(C.scramble().at); B.look({ yaw: -.62, pitch: .42, hold: C.GRIPS[0] });
  const item = (cls, icon, name, sub, fn) => { const b = el('button', { className: 'tile ' + cls, onclick: fn }, el('i', { textContent: icon }), el('span', {}, el('b', { textContent: name }), el('small', { textContent: sub }))); return b; };
  const best = D.times[0];
  $('menu').replaceChildren(
    item('orange', '🧩', D.play ? '이어서 맞추기' : '큐브 맞추기', D.play ? `지금까지 ${D.play.turns}번 돌렸어요` : '다 섞인 3×3 큐브에 도전', () => play(D.play)),
    item('green', '📘', '배우기', D.learned.length ? `${L.length}칸 중 ${D.learned.length}칸을 배웠어요` : '규칙부터 맞추는 순서까지', lessons),
    item(D.solves ? 'blue' : 'lock', D.solves ? '⏱️' : '🔒', '시간 기록', D.solves ? (best ? `가장 빠른 기록 ${clock(best.ms)}` : '얼마나 빨리 맞출 수 있을까?') : '큐브를 한 번 맞추면 열려요', () => D.solves ? race() : toast('큐브를 한 번 끝까지 맞추면 시간 기록이 열려요')),
    ...(window.PGLink && PGLink.ready && lobby ? [item('purple', '🤝', '친구랑 겨루기', '태블릿 두 대로 누가 먼저?', lobby.open)] : []));
  $('record').replaceChildren(el('span', { textContent: D.solves ? `완성 ${D.solves}번 · 최고 ${'★'.repeat(D.stars)}${'☆'.repeat(3 - D.stars)} · 가장 적게 ${D.turns}번` : '' }), btn(D.sound ? '🔊 소리 켜짐' : '🔇 소리 꺼짐', e => { D.sound = Quiz.sound = !D.sound; if (!D.sound) Quiz.stop(); e.currentTarget.textContent = D.sound ? '🔊 소리 켜짐' : '🔇 소리 꺼짐'; save(); }));
  layout();
}

// ---------- 배우기 ----------
const TILE = ['yellow', 'orange', 'white', 'white', 'green', 'yellow', 'yellow', 'blue', 'red'];
function lessons() {
  show('lessons'); lesson = null;
  $('face').replaceChildren(...L.map((l, i) => el('button', { className: 'cell ' + (D.learned.includes(i) ? TILE[i] : ''), onclick: () => learn(i, 0) }, el('small', { textContent: i + 1 }), el('b', { textContent: l.name }))));
}
const panel = (...kids) => { $('panel').replaceChildren(...kids.filter(Boolean)); $('panel').hidden = false; layout(); };
function learnHud(i) { $('steps').replaceChildren(el('b', { textContent: `${i + 1}. ${L[i].name}` })); $('count').textContent = ''; $('tools').hidden = true; }
async function learn(i, p) {
  show('lesson'); lesson = { i, p }; learnHud(i); const id = shown, l = L[i], pg = l.pages[p], end = p === l.pages.length - 1;
  const spots = pg.show || (l.step ? C.goalSpots(C.ORDER.indexOf(l.step)) : null), alg = pg.alg && C.parse(pg.alg);
  const nextB = end ? (l.step ? btn('같이 해 보기 →', () => practice(i, true), 'go') : btn(i ? '큐브 이름 연습 →' : '돌려 보기 →', () => i ? nameGame(i, 0) : free(i), 'go')) : btn('다음 →', () => learn(i, p + 1), 'go');
  panel(el('div', { className: 'dots' }, ...l.pages.map((_, k) => el('i', { className: k === p ? 'on' : '' }))), el('h3', { textContent: pg.t }), el('p', { innerHTML: pg.d }), alg && chips(pg.alg.split(' ')),
    el('div', { className: 'row' }, Quiz.canSpeak ? btn('🔊 듣기', () => Quiz.say(`${pg.t}. ${pg.d}`)) : null, btn('← 앞으로', () => p ? learn(i, p - 1) : lessons()), nextB));
  B.setAt(C.fresh()); B.mask(spots); B.look({ yaw: -.62, pitch: pg.view || .5, hold: C.GRIPS[0] });
  if (!alg) { B.locked = i > 0 || p > 0; return; }
  B.locked = true; const start = C.clean(alg).slice().reverse().reduce((a, m) => C.apply(a, C.inverse(m)), C.fresh());
  for (;;) { B.setAt(l.step ? start : C.fresh()); light(-1); await wait(900); if (id !== shown) return; for (let k = 0; k < alg.length; k++) { light(k); B.point(alg[k]); await wait(420); if (id !== shown) return; await B.turn(alg[k], 620); if (id !== shown) return; } B.point(null); light(alg.length); await wait(1700); if (id !== shown) return; }
}
function free(i) {   // 첫 칸: 마음대로 돌려 보기
  show('lesson'); lesson = { i, n: 0, free: true }; learnHud(i); B.setAt(C.fresh()); B.look({ yaw: -.62, pitch: .5 });
  panel(el('h3', { textContent: '마음대로 돌려 봐요' }), el('p', { innerHTML: '큐브의 조각을 손가락으로 밀면 그 층이 돌아요. 다섯 번 돌려 보세요. <b>가운데 조각</b>이 어떻게 되는지도 살펴봐요.' }), el('p', { className: 'big', id: 'l-n', textContent: '0 / 5' }), el('div', { className: 'row' }, btn('← 앞으로', () => learn(i, L[i].pages.length - 1))));
}
function nameGame(i, n) {   // 둘째 칸: 이름을 보고 돌리기
  show('lesson'); lesson = { i, n, want: null }; learnHud(i); B.setAt(C.fresh()); B.look({ yaw: -.62, pitch: .5, hold: C.GRIPS[0], now: true });
  const list = ['U', "R'", 'F', 'R', "U'"]; lesson.want = list[n];
  panel(el('h3', { textContent: `${n + 1} / ${list.length} · 이 이름대로 돌려 봐요` }), chips([list[n]]), el('p', { id: 'l-msg', textContent: '초록 면이 앞이에요.' }), el('div', { className: 'row' }, btn('화살표 보기', () => follow(C.parse(list[n]))), btn('← 앞으로', () => learn(i, 5))));
  lesson.last = n === list.length - 1;
}
function practice(i, together) {
  show('lesson'); learnHud(i); const st = L[i].step, k = C.ORDER.indexOf(st); lesson = { i, together, goal: k }; B.setAt(C.practice(st)); const c = C.plan(B.at)[0];
  B.look({ yaw: -.62, pitch: st === 'cross' ? -.25 : k >= 3 && k < 5 ? .75 : .5, hold: c.hold }); B.mask(C.goalSpots(k)); lesson.start = B.at;
  if (c.piece !== undefined) B.mark([c.piece]);
  if (together) { panel(el('h3', { textContent: '화살표대로 같이 해 봐요' }), el('p', { textContent: c.piece === undefined ? '분홍 화살표 쪽으로 층을 밀어요.' : '커졌다 작아졌다 하는 조각을 제자리에 넣을 거예요. 분홍 화살표 쪽으로 층을 밀어요.' }), chips(c.moves.map(m => C.nameOf(m, c.hold))), el('div', { className: 'row' }, btn('↺ 처음부터', () => { B.setAt(lesson.start); B.look({ hold: c.hold, yaw: -.62 }); follow(c.moves); }), btn('← 앞으로', () => learn(i, L[i].pages.length - 1)))); follow(c.moves); }
  else panel(el('h3', { textContent: '이번에는 혼자 해 봐요' }), el('p', { textContent: `‘${C.STEPS[st]}’ 단계가 끝나면 성공이에요. 막히면 화살표를 봐도 괜찮아요.` }), el('div', { id: 'l-help' }), el('div', { className: 'row' }, btn('화살표 보기', () => { const h = C.plan(B.at)[0]; if (!h) return; B.look({ hold: h.hold, yaw: -.62 }); B.mark(h.piece === undefined ? null : [h.piece]); $('l-help').replaceChildren(chips(h.moves.map(m => C.nameOf(m, h.hold)))); follow(h.moves); layout(); }), btn('↺ 처음부터', () => { guide = []; B.setAt(lesson.start); B.point(null); }), btn('← 같이 하기', () => practice(i, true))));
}
function lessonDone(i, again) {
  if (!D.learned.includes(i)) D.learned.push(i); save(); SFX.step(); B.locked = true; B.point(null); B.mark(null); guide = [];
  const all = D.learned.length === L.length, more = i + 1 < L.length;
  setTimeout(() => { if (mode !== 'lesson') return; panel(el('h3', { textContent: `‘${L[i].name}’ 배우기 성공!` }), el('p', { textContent: all ? '아홉 칸을 모두 배웠어요. 이제 진짜 큐브에 도전해 봐요!' : '이 칸에 색이 채워졌어요.' }), el('div', { className: 'row' }, again && btn('한 번 더', again), btn('배우기 목록', lessons), more ? btn(`다음: ${L[i + 1].name} →`, () => learn(i + 1, 0), 'go') : btn('큐브 맞추기 →', () => play(D.play), 'go'))); }, 500);
}
function lessonTurn(m) {
  const l = lesson; if (!l) return;
  if (l.free) { l.n++; $('l-n').textContent = `${l.n} / 5`; if (l.n >= 5) { l.free = false; lessonDone(l.i); } return; }
  if (l.want) { step(m); const w = C.parse(l.want)[0]; if (w.a === m.a && w.l === m.l && w.q === m.q && C.solved(C.apply(B.at, C.inverse(w)))) { SFX.right(); B.locked = true; B.point(null); const id = shown; setTimeout(() => { if (id !== shown) return; if (l.last) lessonDone(l.i); else nameGame(l.i, l.n + 1); }, 700); } else if (!guide.length) { $('l-msg').textContent = '아까워요! 그건 다른 이름이에요. 다시 해 봐요.'; SFX.wrong(); const id = shown; B.locked = true; setTimeout(async () => { if (id !== shown) return; await B.turn(C.inverse(m), 260); B.locked = false; }, 500); } return; }
  step(m); if (stage(B.at) <= l.goal) return;
  if (l.together) { SFX.right(); B.locked = true; B.point(null); B.mark(null); guide = []; const id = shown; setTimeout(() => { if (id !== shown) return; panel(el('h3', { textContent: '잘했어요!' }), el('p', { textContent: '한 번 더 같이 해도 되고, 혼자 해 봐도 좋아요.' }), el('div', { className: 'row' }, btn('한 번 더', () => practice(l.i, true)), btn('혼자 해 보기 →', () => practice(l.i, false), 'go'))); }, 600); }
  else lessonDone(l.i, () => practice(l.i, false));
}

// ---------- 맞추기와 시간 기록 ----------
function hud() {
  if (mode === 'link') return linkHud();
  const k = stage(B.at); $('steps').replaceChildren(...C.ORDER.map((s, i) => el('i', { className: i < k ? 'on' : i === k ? 'now' : '', title: C.STEPS[s] })), el('b', { textContent: k < 7 ? C.STEPS[C.ORDER[k]] : '완성!' }));
  if (mode === 'play') $('count').textContent = `${G.turns}번 · 💡${G.hints}`;
}
const keep = () => { if (mode !== 'play' || G.over) return; Object.assign(G, { at: B.at }); if (G.undo.length > 300) G.undo.splice(0, G.undo.length - 300); D.play = G; save(); };
async function mix() { const id = shown; B.locked = true; $('tools').classList.add('off'); B.setAt(C.fresh()); await wait(350); if (id !== shown) return false; const s = C.scramble(); await B.run(s.moves, 95); if (id !== shown) return false; B.locked = false; $('tools').classList.remove('off'); return true; }
async function play(old) {
  show('play'); $('tools').hidden = false; $('tools').classList.remove('off'); $('b-hint').hidden = false; G = old || { turns: 0, hints: 0, undo: [], top: 0 }; layout();
  B.look({ yaw: -.62, pitch: .5, hold: C.GRIPS[0] });
  if (old) { B.setAt(old.at); hud(); return; }
  hud(); if (!await mix()) return; hud(); keep(); toast('섞었어요! 이제 여섯 면을 맞춰 보세요');
}
async function race() {
  show('time'); $('tools').hidden = false; $('b-hint').hidden = true; G = { turns: 0, undo: [], ms: 0, from: 0 }; layout(); B.look({ yaw: -.62, pitch: .5, hold: C.GRIPS[0] }); $('steps').replaceChildren(el('b', { textContent: '시간 기록' })); $('count').textContent = '0:00.0';
  if (!await mix()) return; toast('천천히 살펴보고, 첫 층을 돌리는 순간 시계가 가요');
}
setInterval(() => { if ((mode === 'time' || mode === 'link') && G && G.from && !G.over) $('count').textContent = clock(performance.now() - G.from); }, 100);
B.onGrab = () => { if (mode === 'time' && G && !G.from && !G.over) G.from = performance.now(); };
B.onTurn = m => {
  if (mode === 'lesson') return lessonTurn(m); if (!G || G.over) return;
  G.turns++; G.undo.push(m); walked(m); const had = guide.length; step(m); after(had && !guide.length);
};
function after(hintDone) {
  if (C.solved(B.at)) return mode === 'link' ? linkSolved() : win(); if (mode !== 'play' && mode !== 'link') return; hud(); const k = stage(B.at);
  if (k > G.top && !(mode === 'link' && LK.quick)) { G.top = k; SFX.step(); toast(`‘${C.STEPS[C.ORDER[k - 1]]}’ 완성!`); } else if (hintDone) toast('힌트대로 잘 돌렸어요!');
  if (hintDone) endHint(); keep();
}
function endHint() { guide = []; B.point(null); B.mark(null); $('panel').hidden = true; layout(); }
async function win() {
  const id = shown, ms = G.from ? performance.now() - G.from : 0, was = mode; G.over = true; window.PGPlay?.mark('큐브 완성'); B.locked = true; endHint(); $('tools').classList.add('off'); if (was === 'play') hud(); SFX.win(); B.spin(true); let kids;
  if (was === 'play') {
    const a = G.hints <= STAR.hints, b = G.turns <= STAR.turns, n = 1 + a + b, first = !D.solves; D.turns = D.turns ? Math.min(D.turns, G.turns) : G.turns; D.solves++; D.stars = Math.max(D.stars, n); D.play = null;
    kids = [el('h2', { textContent: '큐브 완성!' }), el('div', { className: 'stars' }, ...[1, 2, 3].map(i => el('i', { className: i <= n ? 'on' : '', textContent: '★' }))), el('ul', { className: 'why' }, el('li', { className: 'ok', textContent: '여섯 면을 모두 맞췄어요' }), el('li', { className: a ? 'ok' : '', textContent: `힌트 ${STAR.hints}번까지 (${G.hints}번 썼어요)` }), el('li', { className: b ? 'ok' : '', textContent: `${STAR.turns}번 안에 돌리기 (${G.turns}번 돌렸어요)` })), first ? el('p', { textContent: '⏱️ 시간 기록 도전이 열렸어요!' }) : null, el('div', { className: 'row' }, btn('처음 화면', home), btn('시간 기록 도전', race), btn('한 번 더', () => play(null), 'go'))];
  } else {
    const t = { ms: Math.round(ms), day: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }) }; D.times.push(t); D.times.sort((x, y) => x.ms - y.ms); D.times.length = Math.min(5, D.times.length); $('count').textContent = clock(ms);
    kids = [el('h2', { textContent: D.times[0] === t ? '새 기록이에요!' : '큐브 완성!' }), el('p', { className: 'big', textContent: clock(ms) }), el('ol', { className: 'times' }, ...D.times.map(x => el('li', { className: x === t ? 'me' : '' }, el('b', { textContent: clock(x.ms) }), el('span', { textContent: x.day })))), el('div', { className: 'row' }, btn('처음 화면', home), btn('다시 도전', race, 'go'))];
  }
  save(); await wait(1500); if (id === shown) modal(...kids);
}

// ---------- 힌트: 문제를 맞혔을 때만 ----------
const wrongNote = q => el('p', { className: 'note', innerHTML: `정답은 <b>${q.ans}</b>였어요. ${q.why || ''}` });
function askHint() {
  if (!G || G.over || B.busy() || B.locked) return; if (mode === 'link' && LK.quick && (PGPlayKid() !== 'siwoo' || guide.length)) return arrow(); if (guide.length) return toast('지금 화살표부터 돌려 보세요');
  modal(el('h2', { textContent: '어떤 힌트를 받을까요?' }), el('p', { textContent: '문제를 맞히면 힌트가 나와요. 틀리면 다른 문제가 나와요.' + (mode === 'link' ? ' 시계는 계속 가요!' : '') }), el('div', { className: 'two' },
    el('button', { className: 'tile green', onclick: () => ask(false) }, el('i', { textContent: '👉' }), el('span', {}, el('b', { textContent: '쉬운 문제' }), el('small', { textContent: '다음에 돌릴 곳 한 번 보기' }))),
    el('button', { className: 'tile orange', onclick: () => ask(true) }, el('i', { textContent: '🧠' }), el('span', {}, el('b', { textContent: '어려운 문제' }), el('small', { textContent: '이번 조각 푸는 법을 모두 보기' })))), el('div', { className: 'row' }, btn('그냥 혼자 할래요', closeModal)));
}
function ask(hard, before) {
  const q = Quiz.make(hard); Quiz.stop(); Quiz.current = q; const ch = el('div', { className: 'ch' + (q.ch.some(c => Quiz.plain(c).length > 9) ? ' long' : '') });
  q.ch.forEach(c => { const b = el('button', { innerHTML: c, onclick: async () => { if (q.done) return; q.done = true; Quiz.stop(); window.PGPlay?.quiz(c === q.ans, q.subj); if (c === q.ans) { b.className = 'yes'; SFX.right(); await wait(650); if (Quiz.current !== q) return; closeModal(); give(hard); return; }
    b.className = 'no'; SFX.wrong(); [...ch.children].forEach((x, i) => { if (q.ch[i] === q.ans) x.className = 'yes'; }); msg.replaceChildren(wrongNote(q), btn('다른 문제 풀기 →', () => ask(hard, true), 'go')); } }); ch.append(b); });
  const msg = el('div', { className: 'msg' }), text = el('div', { className: 'q' }); text.innerHTML = q.q;
  modal(el('div', { className: 'qh' }, el('span', { textContent: `${Quiz.SUBJ_NAME[q.subj]} · ${hard ? '어려운 문제' : '쉬운 문제'}` }), Quiz.canSpeak ? btn('🔊 읽어 주기', () => Quiz.read(q)) : null), before ? el('p', { className: 'note', textContent: '다른 문제예요. 이번에는 맞혀 봐요!' }) : null, text, ch, msg, el('div', { className: 'row' }, btn('힌트 안 볼래요', closeModal)));
}
function give(hard) {
  if (mode === 'link' && LK.quick) return arrow();
  const c = C.plan(B.at)[0]; if (!c) return; G.hints++; const k = C.ORDER.indexOf(c.step), le = L[STEP_LESSON[k]], names = c.moves.map(m => C.nameOf(m, c.hold)), id = shown;
  B.look({ hold: c.hold, yaw: -.62, pitch: k === 0 ? -.25 : k > 2 && k < 5 ? .75 : .5 }); B.mark(c.piece === undefined ? null : [c.piece]); hud(); keep();
  if (!hard) { panel(el('h3', { textContent: '이렇게 한 번 돌려요' }), chips(names.slice(0, 1))); return follow(c.moves.slice(0, 1)); }
  const start = B.at; let playing = false;
  const demo = async () => { if (playing || id !== shown || B.busy() || C.solved(B.at) || B.at.join() !== start.join()) { if (!playing) toast('화살표를 따라 마저 돌려 보세요'); return; } playing = true; B.locked = true; $('tools').classList.add('off'); guide = []; for (let i = 0; i < c.moves.length; i++) { light(i); B.point(c.moves[i]); await wait(380); if (id !== shown) return; await B.turn(c.moves[i], 600); if (id !== shown) return; } B.point(null); await wait(900); if (id !== shown) return; B.setAt(start); playing = false; B.locked = false; $('tools').classList.remove('off'); follow(c.moves); };
  panel(el('small', { className: 'tag', textContent: C.STEPS[c.step] }), el('h3', { textContent: le.pages[0].t }), el('p', { innerHTML: le.pages[0].d }), chips(names), el('div', { className: 'row' }, btn('▶ 움직임 다시 보기', demo)), el('p', { className: 'note', textContent: '먼저 보여 줄게요. 그다음 화살표대로 직접 돌려 보세요.' }));
  setTimeout(demo, 900);
}

// ---------- 태블릿 두 대: 똑같이 섞인 큐브를 누가 먼저 맞출까 ----------
// quick: 살짝 섞은 큐브 다섯 판(먼저 세 번), full: 다 섞인 큐브 한 판. 연결은 놀이터 link 폴더
let LK = null; const QUICK = [1, 2, 2, 3, 3], PGPlayKid = () => (window.PGPlay && PGPlay.kid) || 'siwoo';
const shuffled = (M, n) => { const out = []; let was = -1; while (out.length < n) { const a = Math.floor(M.rand() * 3), l = M.rand() < .5 ? -1 : 1, q = 1 + Math.floor(M.rand() * 3); if (a === was) continue; was = a; out.push({ a, l, q }); } return out; };
// 지금까지 돌린 길: 거꾸로 돌리면 다 맞은 모양 (살짝 섞기의 힌트)
function walked(m) { if (mode !== 'link') return; const p = LK.path, z = p[p.length - 1]; if (z && z.a === m.a && z.l === m.l) { z.q = (z.q + m.q) % 4; if (!z.q) p.pop(); } else p.push({ a: m.a, l: m.l, q: m.q }); }
function arrow() { const z = LK.path[LK.path.length - 1]; if (!z || guide.length) return toast('분홍 화살표 쪽으로 층을 밀어요'); G.hints++; follow([C.inverse(z)]); toast('분홍 화살표 쪽으로 층을 밀어요'); }
function linkHud() {
  const k = stage(B.at), L = LK; if (L.quick) $('steps').replaceChildren(el('b', { textContent: `${L.r + 1}번째 큐브 · 살짝 섞기` })); else $('steps').replaceChildren(...C.ORDER.map((s, i) => el('i', { className: i < k ? 'on' : i === k ? 'now' : '', title: C.STEPS[s] })), el('b', { textContent: k < 7 ? C.STEPS[C.ORDER[k]] : '완성!' }));
  if (!L.quick && L.at[0] !== k) { L.at[0] = k; L.M.send({ k }); } linkBar();
}
function linkBar() { const L = LK, q = i => L.quick ? { p: L.win[i] / 3, t: L.win[i] + '승' } : { p: L.at[i] / 7, t: `${L.at[i]}/7` }; L.M.bar(q(0), q(1)); }
async function linkRound(r) {
  const L = LK, M = L.M, moves = L.sets[r]; L.r = r; L.path = moves.map(m => ({ ...m })); show('link'); const id = shown; G = { turns: 0, hints: 0, undo: [], ms: 0, from: 0, top: 0 }; $('tools').hidden = false; $('tools').classList.add('off'); $('b-hint').hidden = false; $('count').textContent = '0:00.0';
  B.setAt(moves.reduce((a, m) => C.apply(a, m), C.fresh())); B.locked = true; B.look({ yaw: -.62, pitch: .5, hold: C.GRIPS[0], now: true }); G.top = stage(B.at); layout(); hud();
  await M.sync(true); if (id !== shown || LK !== L) return; B.locked = false; $('tools').classList.remove('off'); G.from = performance.now(); toast(L.quick ? `${moves.length}번만 돌리면 맞아요!` : '시작! 여섯 면을 맞춰 보세요');
}
function linkSolved() { const ms = performance.now() - G.from; G.over = true; B.locked = true; endHint(); $('tools').classList.add('off'); $('count').textContent = clock(ms); SFX.win(); B.spin(true); hud(); LK.ms = ms; LK.M.solved(LK.r, ms); }
function linkOver(r, who, foeMs) {
  const L = LK; if (!L || r !== L.r) return; const mine = G.over; G.over = true; B.locked = true; closeModal(); endHint(); $('tools').classList.add('off');
  if (who !== 'foe') L.win[0]++; if (who !== 'me') L.win[1]++; if (!mine) SFX.step(); linkBar(); toast(who === 'me' ? '내가 먼저 맞췄어요!' : who === 'foe' ? `${L.M.jo(L.M.foe, '이가')} 먼저 맞췄어요` : '똑같이 맞췄어요!');
  const [a, b] = L.win, done = !L.quick || r + 1 >= QUICK.length || (Math.max(a, b) >= 3 && a !== b);
  setTimeout(() => { if (LK !== L) return; if (!done) return linkRound(r + 1); L.M.end(a === b ? 'draw' : a > b ? 'me' : 'foe', L.quick ? `${a} 대 ${b}` : who === 'foe' ? `친구 시간 ${clock(foeMs)}` : `내 시간 ${clock(L.ms || 0)}`); }, 2300);
}
const lobby = window.PGLobby && PGLobby({
  game: 'cube', title: '큐브 겨루기', mute: () => !D.sound, beep: i => tone(523, 0, .12),
  modes: [{ id: 'quick', i: '⚡', n: '살짝 섞기', s: '한두 번만 돌리면 돼요. 세 번 먼저 이기기' }, { id: 'full', i: '🧩', n: '다 섞인 큐브', s: '여섯 면을 먼저 맞추면 이겨요' }],
  start(M) { LK = { M, quick: M.mode === 'quick', r: 0, win: [0, 0], at: [-1, 0], path: [], sets: M.mode === 'quick' ? QUICK.map(n => shuffled(M, n)) : [shuffled(M, 25)] }; linkRound(0); },
  msg(d) { if (LK && d && Number.isInteger(d.k)) { LK.at[1] = Math.max(0, Math.min(7, d.k)); linkBar(); } },
  round: linkOver, stop(more) { LK = null; if (!more) home(); }
});

// ---------- 버튼 ----------
$('b-back').onclick = home;
$('b-exit').onclick = () => { if (mode === 'link') return lobby.quit(); if (mode === 'lesson') return lessons(); keep(); home(); };
$('b-hint').onclick = askHint;
$('b-flip').onclick = () => B.look({ pitch: B.view.pitch > 0 ? -.6 : .5 });
$('b-undo').onclick = async () => { if (!G || G.over || B.busy() || B.locked) return; const m = G.undo.pop(); if (!m) return toast('되돌릴 것이 없어요'); const v = C.inverse(m); if (!await B.turn(v, 200)) { G.undo.push(m); return; } walked(v); const had = guide.length; step(v); after(had && !guide.length); };
$('b-new').onclick = () => { if (B.busy()) return; const go = () => { closeModal(); if (mode === 'time') race(); else { D.play = null; save(); play(null); } }; if (mode === 'time' || !G.turns) return go(); modal(el('h2', { textContent: '새로 섞을까요?' }), el('p', { textContent: '지금까지 맞춘 큐브가 사라져요.' }), el('div', { className: 'row' }, btn('계속 맞출래요', closeModal), btn('새로 섞기', go, 'go'))); };
addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) { keep(); Quiz.stop(); } });
window.CubeGame = { B, home, state: () => ({ mode, G, guide, lesson, D }) };
home();
})();
