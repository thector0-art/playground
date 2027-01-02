// 진행: 화면 전환, 조작, 저장, 스테이지 끝 문제
(() => {
'use strict';
const E = window.Engine, { L, WORLDS, SUBS } = window.Levels, R = window.Render, Snd = window.Sound, Q = window.Quiz, SP = window.Sprites, $ = id => document.getElementById(id);
const KID = { siwoo: { name: '시우', lv: 'g6', diff: 'classic' }, yeonwoo: { name: '연우', lv: 'k7', diff: 'easy' }, rinwoo: { name: '린우', lv: 'k6', diff: 'easy' } };
const NOTE = { easy: '목숨이 끝없고, 빠지면 방울이 구해 줘요. 적도 느려요.', normal: '목숨 5개. 빠지면 목숨이 줄지만 시간은 넉넉해요.', classic: '목숨 3개와 제한 시간! 옛날 게임 그대로예요.' };
const NOTE_SAFE = { easy: '죽지 않아요! 빠지면 방울이 구해 줘요. 적도 느려요.', normal: '죽지 않아요! 적이 조금 더 빨라요.', classic: '죽지 않아요! 적이 가장 빨라요.' };
const KEY = 'pipe-adventure-v1', ANIMALS = ['chick', 'rabbit', 'lamb', 'calf'], ANAME = ['병아리', '토끼', '아기 양', '송아지'];
let save = { kid: 'siwoo', sound: true, diff: {}, prog: {} }; try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const prog = (k = save.kid) => save.prog[k] || (save.prog[k] = { open: 0, clear: {}, star: {}, coins: 0, best: 0 });
const diff = () => save.diff[save.kid] || KID[save.kid].diff;
// 연우와 린우는 난이도를 바꿔도 죽지 않고, 그만둔 자리에서 이어서 한다
const safeKid = () => KID[save.kid].lv !== 'g6', lives = () => safeKid() ? 0 : E.DIFF[diff()].lives;
const G = { w: null, stage: 0, mode: 'title', lives: 3, score: 0, coins: 0, power: 0, cp: 0, paused: false };
SP.build(); window.HD.build(); const cv = $('cv'), g = cv.getContext('2d'); let viewW = 400, touch = matchMedia('(pointer: coarse)').matches;

let quality = 4, slow = 0;   // 느린 기기는 화질을 한 단계씩 낮춘다
function size() {
  const iw = innerWidth, ih = innerHeight, port = ih > iw; viewW = port ? 288 : Math.max(300, Math.min(560, Math.round(240 * iw / ih / 2) * 2)); 
  const s = port ? iw / viewW : Math.min(iw / viewW, ih / 240), W = viewW * s, H = 240 * s; R.scale = Math.max(2, Math.min(quality, Math.round(s * (devicePixelRatio || 1)))); cv.width = viewW * R.scale; cv.height = 240 * R.scale; cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.left = (iw - W) / 2 + 'px'; cv.style.top = (port ? Math.max(56, (ih - H) * 0.3) : (ih - H) / 2) + 'px';
  if (G.w) { G.w.viewW = viewW; E.camera(G.w, true); }
}
addEventListener('resize', size);

// ---- 조작 ----
const keys = {}, pads = {}, KM = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyZ: 'jump', KeyX: 'fire', KeyF: 'fire', ShiftLeft: 'fire', ShiftRight: 'fire' };
addEventListener('keydown', e => {
  Snd.init(); const k = KM[e.code]; if (G.mode === 'play' && !G.paused) { if (k) { keys[e.code] = k; e.preventDefault(); if (touch) { touch = false; padShow(); } } if (e.code === 'Escape' || e.code === 'KeyP') pause(); }
  else if (e.code === 'Escape' && G.paused && G.mode === 'play' && !G.link) resume(); else if (G.mode === 'quiz' && /^Digit[1-4]$/.test(e.code)) { const b = $('qCh').children[+e.code.slice(5) - 1]; if (b) b.click(); }
});
addEventListener('keyup', e => { delete keys[e.code]; }); addEventListener('blur', () => { for (const k in keys) delete keys[k]; });
const touches = new Map();
function padFrom() { for (const k in pads) delete pads[k]; for (const k of touches.values()) if (k) pads[k] = true; document.querySelectorAll('#pad button').forEach(b => b.classList.toggle('on', !!pads[b.dataset.k])); }
function padAt(x, y) { let best = null, bd = 1e9; for (const b of document.querySelectorAll('#pad button')) { if (b.hidden) continue; const r = b.getBoundingClientRect(), d = Math.hypot(x - r.x - r.width / 2, y - r.y - r.height / 2) - r.width / 2; if (d < bd) { bd = d; best = b.dataset.k; } } return bd < 26 ? best : null; }
addEventListener('pointerdown', e => { Snd.init(); if (G.mode !== 'play' || G.paused || e.target.closest('#bPause') || e.target.closest('.scr')) return; if (e.pointerType !== 'mouse' && !touch) { touch = true; padShow(); } if ($('pad').hidden) return; touches.set(e.pointerId, padAt(e.clientX, e.clientY)); padFrom(); });
addEventListener('pointermove', e => { if (touches.has(e.pointerId)) { touches.set(e.pointerId, padAt(e.clientX, e.clientY)); padFrom(); } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (touches.delete(e.pointerId)) padFrom(); }); addEventListener('contextmenu', e => e.preventDefault());
const clearIn = () => { for (const k in keys) delete keys[k]; touches.clear(); padFrom(); };
function input() { const i = {}; for (const k in keys) i[keys[k]] = true; for (const k in pads) i[k] = true;
  const gp = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (gp) { const b = n => gp.buttons[n] && gp.buttons[n].pressed; if (gp.axes[0] < -0.4 || b(14)) i.left = true; if (gp.axes[0] > 0.4 || b(15)) i.right = true; if (gp.axes[1] > 0.6 || b(13)) i.down = true; if (b(0) || b(1)) i.jump = true; if (b(2) || b(3) || b(5)) i.fire = true; } return i; }
function padShow() { $('pad').hidden = !(touch && G.mode === 'play'); }

// ---- 화면 전환 ----
const SCR = ['title', 'map', 'card', 'quiz', 'menu', 'end'];
function show(id) { SCR.forEach(s => { $(s).hidden = s !== id; }); $('hud').hidden = G.mode !== 'play' && G.mode !== 'quiz'; padShow(); }
let msgT = 0; function msg(t, ms = 1800) { clearTimeout(msgT); $('msg').innerHTML = t; $('msg').hidden = !t; if (t) msgT = setTimeout(() => { $('msg').hidden = true; }, ms); }
const drawKid = (c, id, pw = 1, pose = 'stand') => { const x = c.getContext('2d'); x.clearRect(0, 0, 96, 128); x.drawImage(SP.S.kids[id][pw][pose].r, 0, 0); };
function radio(box, items, get, set) {
  box.innerHTML = ''; items.forEach(([id, name, art]) => { const b = document.createElement('button'); b.setAttribute('role', 'radio'); b.dataset.id = id; if (art) { const c = document.createElement('canvas'); c.width = 96; c.height = 128; drawKid(c, id); b.append(c); } b.append(name); b.onclick = () => { set(id); Snd.fx('tap'); sync(); }; box.append(b); });
}
function sync() { document.querySelectorAll('#kids button').forEach(b => b.setAttribute('aria-checked', b.dataset.id === save.kid)); document.querySelectorAll('#diffs button').forEach(b => b.setAttribute('aria-checked', b.dataset.id === diff())); $('diffNote').textContent = safeKid() ? NOTE_SAFE[diff()] : NOTE[diff()]; store(); }
radio($('kids'), Object.keys(KID).map(k => [k, KID[k].name, true]), 0, id => { save.kid = id; window.PGPlay?.who(id); if (KID[id].lv !== 'g6') Q.say(KID[id].name + ', 안녕!'); });
radio($('diffs'), Object.keys(E.DIFF).map(k => [k, E.DIFF[k].name]), 0, id => { save.diff[save.kid] = id; });
function title() { G.mode = 'title'; G.paused = false; demo(0); Snd.play('title'); Snd.speed(1); msg(''); sync(); show('title'); }
function demo(i) { G.w = E.create(L[i], { diff: 'easy', viewW }); G.demo = 0; R.reset(); }
function map() {
  G.mode = 'map'; G.paused = false; msg(''); const p = prog(), wi = Math.min(3, Math.floor(p.open / 4)); demo(wi * 4); Snd.play('title'); Snd.speed(1); $('mapInfo').textContent = `${KID[save.kid].name} · 동전 ${p.coins} · 별 ${Object.keys(p.star).length}/16`;
  const box = $('worlds'); box.innerHTML = '';
  WORLDS.forEach((W, k) => { const d = document.createElement('div'); d.className = 'world'; d.style.setProperty('--c', W.color); const h = document.createElement('h3'); h.append(`${k + 1}. ${W.name}`); const a = SP.S[ANIMALS[k]][0], c = document.createElement('canvas'); c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); if (!p.clear[k * 4 + 3]) c.className = 'no'; c.title = ANAME[k]; h.append(c); d.append(h); const s = document.createElement('div'); s.className = 'stages';
    for (let j = 0; j < 4; j++) { const i = k * 4 + j, b = document.createElement('button'); b.innerHTML = `<b>${k + 1}-${j + 1}</b><small>${i > p.open ? '잠김' : safeKid() && p.at && p.at[0] === i ? '▶ 이어서' : SUBS[j + 1] + (p.star[i] ? ' ⭐' : p.clear[i] ? ' ✔' : '')}</small>`; b.disabled = i > p.open; if (i === p.open && !p.clear[i]) b.className = 'now'; b.onclick = () => { Snd.fx('tap'); G.cp = 0; begin(i); }; s.append(b); } d.append(s); box.append(d); });
  show('map'); const n = box.querySelector('.now'); if (n) n.scrollIntoView({ block: 'nearest' });
}
function newRun() { G.lives = lives(); G.score = 0; G.coins = 0; G.banked = 0; G.power = 0; G.cp = 0; }
let cardT = 0;
function begin(i) {
  G.stage = i; const l = L[i], at = safeKid() && prog().at && prog().at[0] === i ? prog().at.slice(1, 3) : null; if (!lives()) G.lives = 0; else if (!G.lives) G.lives = lives(); if (at) G.cp = prog().at[3]; G.mode = 'card'; G.paused = false; clearIn(); Snd.play(''); Snd.prep(themeSong(l.theme)); if (l.arena) Snd.prep('boss'); window.Scene.get(l.theme); $('cardT').innerHTML = `월드 ${l.world}-${l.sub}<br>${WORLDS[l.world - 1].name} ${SUBS[l.sub]}`; drawKid($('cardC'), save.kid, G.power); $('cardL').textContent = lives() ? `× ${G.lives}` : at ? '아까 하던 곳부터 이어서!' : '목숨 끝없음'; show('card');
  clearTimeout(cardT); cardT = setTimeout(() => { if (G.mode !== 'card') return; G.w = E.create(l, { diff: diff(), power: G.power, cp: G.cp, safe: safeKid(), at, viewW }); G.w.score = G.from = G.score; G.w.coins = G.coins; E.camera(G.w, true); R.reset(); G.mode = 'play'; G.last = 0; show(''); song(); hud(true);
    if (i === 0 && !G.cp) msg(touch ? '◀ ▶ 로 걷고, 점프를 길게 누르면 높이 뛰어요!' : '← → 이동, 스페이스 점프(길게 누르면 높이), X 불꽃', 4500); }, 1500);
}
const themeSong = th => th === 'icecave' ? 'under' : th;
function song() { const w = G.w, th = w.zones[w.zone].theme; Snd.speed(w.time && w.time <= 60 ? 1.25 : 1); Snd.play(w.p.star ? 'star' : w.ents.some(e => e.boss && e.awake && !e.dead) ? 'boss' : themeSong(th)); }
const hv = {}; function put(id, v) { if (hv[id] !== v) { hv[id] = v; $(id).textContent = v; } }
function hud() { const w = G.w, l = L[G.stage]; put('hName', KID[save.kid].name); put('hLife', lives() ? '♥ ' + G.lives : '♥ ∞'); put('hScore', String(w.score).padStart(6, '0')); put('hCoin', '× ' + w.coins); put('hWorld', l.world + '-' + l.sub); $('hTimeBox').hidden = safeKid() || !E.DIFF[w.diff].time; put('hTime', String(w.time)); if (!$('pad').hidden) { $('bFire').classList.toggle('off', w.p.power < 2); const d = !E.pipeUnder(w) ; if ($('bDown').hidden !== (d || !!w.arena)) $('bDown').hidden = d || !!w.arena; } }
function keep() { const w = G.w; if (G.link || G.mode !== 'play' || !safeKid() || w.zone || !['play', 'bubble'].includes(w.state)) return; prog().at = [G.stage, Math.floor((w.p.safeX + 6) / 16), Math.round(w.p.safeY / 16), w.cp]; store(); }
function pause() { if (G.link) return G.link.quit(); if (G.mode !== 'play' || G.paused) return; G.paused = true; keep(); clearIn(); Snd.pause(true); menu('잠깐 쉬는 중', '', '계속하기'); }
function menu(t, p, go) { $('menuT').textContent = t; $('menuP').textContent = p; $('mGo').textContent = go; $('mRe').hidden = !G.paused; $('mSound').textContent = save.sound ? '🔊 소리 켜짐' : '🔇 소리 꺼짐'; show('menu'); }
function resume() { Snd.pause(false); if (G.mode === 'over') { newRun(); map(); return; } G.paused = false; G.last = 0; show(''); }
$('bPause').onclick = pause; $('mGo').onclick = resume; $('mRe').onclick = () => { Snd.pause(false); G.cp = 0; delete prog().at; begin(G.stage); }; $('mMap').onclick = () => { Snd.pause(false); if (G.mode === 'over') newRun(); map(); };
$('mSound').onclick = () => { save.sound = !save.sound; store(); Snd.set(save.sound); Q.sound = save.sound; $('mSound').textContent = save.sound ? '🔊 소리 켜짐' : '🔇 소리 꺼짐'; };
$('bStart').onclick = () => { Snd.init(); Snd.fx('ok'); newRun(); map(); }; $('bBack').onclick = title; $('eGo').onclick = map;
document.addEventListener('visibilitychange', () => { if (document.hidden) { Q.stop(); if (G.mode === 'play' && !G.link) pause(); else Snd.pause(true); } else if (!G.paused || G.link) Snd.pause(false); });

// ---- 사건: 소리와 효과 ----
function onEvent(e) {
  const w = G.w; Snd.fx(e.s); R.event(w, e);
  switch (e.s) {
    case 'life': if (lives()) G.lives++; else w.score += 1000; break;
    case 'coin': if (w.coins && w.coins % 100 === 0 && lives()) { G.lives++; Snd.fx('life'); R.event(w, { s: 'life', x: e.x, y: e.y }); } break;
    case 'check': msg('중간 지점! 여기서부터 다시 할 수 있어요'); break;
    case 'hurry': msg('시간이 얼마 없어요!'); break;
    case 'across': msg('방울이 건너편으로 데려다 줄게요!'); break;
    case 'roar': if (w.arena && !G.roared) { G.roared = true; msg({ bosspotato: '왕감자가 나타났다!', bossmole: '두더지 대장이 나타났다!', bosscrow: '까마귀 대장이 나타났다!', bossboar: '멧돼지 대왕이 나타났다!' }[L[G.stage].ents.find(q => /^boss/.test(q.t)).t] + `<br>${L[G.stage].world === 4 ? '네' : '세'} 번 밟거나, 뒤쪽 종을 울리자!`, 3200); } break;
    case 'flag': if (G.link) G.link.solved(0, performance.now() - LK.t0); Snd.play(''); break;
    case 'die': case 'bell': Snd.play(''); break;
    case 'free': msg(ANAME[L[G.stage].world - 1] + (L[G.stage].world === 3 ? '을' : '를') + ' 구했다! 고마워!', 2600); Snd.play(''); break;
    case 'dead': G.power = 0; G.score = w.score; G.coins = w.coins; G.cp = w.cp; G.lives--; if (G.lives <= 0) { G.mode = 'over'; Snd.fx('over'); prog().best = Math.max(prog().best, w.score); store(); menu('게임 끝!', `점수 ${w.score.toLocaleString()}점. 연 스테이지는 그대로 남아 있어요.`, '다시 도전'); } else begin(G.stage); return true;
    case 'enter': clear(); return true;
  }
}
// ---- 스테이지 끝: 점수 정산과 문제 ----
let q = null, tries = 0;
function clear() {
  if (G.link) return;   // 경주는 linkOver가 끝낸다
  const w = G.w; w.score += w.time * 50; G.score = w.score; G.power = w.p.power; G.coins = w.coins; G.cp = 0; G.mode = 'quiz'; Snd.speed(1); Snd.play(''); Snd.fx('clear'); hud(); msg(w.time ? `시간 보너스 +${w.time * 50}` : '도착!', 1700); show('');
  setTimeout(() => { if (G.mode === 'quiz') ask(); }, 1900);
}
function ask(prev) {   // prev: 틀려서 다른 문제로 바꿀 때 방금 문제
  const lv = KID[save.kid].lv; q = Q.make(lv, prev); Q.current = q; if (!prev) tries = 0; $('qTop').textContent = `${L[G.stage].world}-${L[G.stage].sub} 통과! 마지막 문제 · ${Q.SUBJ_NAME[q.subj]}`; $('qPic').innerHTML = q.pic || ''; $('qQ').innerHTML = q.q; $('qMsg').textContent = prev ? '다른 문제예요. 맞히면 통과!' : ''; $('qNext').hidden = true; $('qRead').hidden = !Q.canSpeak;
  const box = $('qCh'); box.innerHTML = ''; q.ch.forEach(c => { const b = document.createElement('button'); b.innerHTML = c; b.onclick = () => answer(b, c); box.append(b); }); show('quiz'); if (lv !== 'g6') Q.read(q);
}
function answer(b, c) {
  if (q.done || b.classList.contains('bad')) return; tries++;
  if (c !== q.ans) {   // 틀리면 정답을 보여 준 뒤, 같은 난이도의 다른 문제로 바꾼다 (맞혀야 통과)
    const old = q, k = q.ch.indexOf(q.ans); window.PGPlay?.quiz(false, q.subj); q.done = true; b.classList.add('bad'); if (k >= 0) $('qCh').children[k].classList.add('good'); Snd.fx('no'); Q.stop(); $('qMsg').textContent = '아깝다! 초록색이 정답이에요. 다른 문제가 나와요!';
    if (q.lv !== 'g6') Q.miss(q); setTimeout(() => { if (G.mode === 'quiz' && q === old) ask(old); }, q.lv === 'g6' ? 2600 : 4200); return;
  }
  window.PGPlay?.quiz(true, q.subj); q.done = true; b.classList.add('good'); Snd.fx('ok'); const n = tries === 1 ? 30 : 10, p = prog(); G.coins += n; $('qMsg').textContent = tries === 1 ? `한 번에 정답! 별 하나와 동전 ${n}개` : `정답! 동전 ${n}개`; Q.stop(); if (q.lv !== 'g6') Q.say(tries === 1 ? '정답! 참 잘했어요!' : '정답이에요!');
  if (tries === 1) p.star[G.stage] = 1; if (lives() && Math.floor(G.coins / 100) > Math.floor((G.coins - n) / 100)) G.lives++; p.clear[G.stage] = 1; delete p.at; p.open = Math.max(p.open, Math.min(15, G.stage + 1)); p.coins += G.w.coins - (G.banked || 0) + n; G.banked = G.coins; p.best = Math.max(p.best, G.score); store(); if (window.PGRank) PGRank.add('pipes', G.score - G.from, { kid: save.kid });
  $('qNext').textContent = G.stage === 15 ? '축하 잔치로!' : '다음 스테이지로'; $('qNext').hidden = false; $('qNext').focus();
}
$('qRead').onclick = () => { if (q) { const d = q.done; q.done = false; Q.read(q); q.done = d; } };
$('qNext').onclick = () => { Q.stop(); if (G.stage < 15) begin(G.stage + 1); else ending(); };
function ending() { G.mode = 'end'; Snd.play('title'); const c = $('endC').getContext('2d'); c.setTransform(4, 0, 0, 4, 0, 0); c.clearRect(0, 0, 220, 70); window.Scene.draw(c, 'spring', 300, 220, 0); for (let i = 0; i < 14; i++) { const q = window.HD.tiles('spring').top[''][i % 4]; c.drawImage(q, i * 16, 53, 16, 20); } Object.keys(KID).forEach((k, i) => c.drawImage(SP.S.kids[k][1].cheer.r, 66 + i * 28, 27, 24, 32)); ANIMALS.forEach((a, i) => { const s = SP.S[a][0]; c.drawImage(s, [8, 34, 156, 186][i], 59 - s.lh, s.lw, s.lh); }); $('endP').textContent = `${KID[save.kid].name}, 대단해요! 점수 ${G.score.toLocaleString()}점, 별 ${Object.keys(prog().star).length}개를 모았어요. 별 16개에 도전해 볼까요?`; show('end'); }

// ---- 태블릿 두 대 경주: 같은 스테이지를 각자 달리고, 서로는 그림자로 보인다. 아무도 죽지 않는다 (연결은 놀이터 link 폴더) ----
let LK = null;
async function linkStart(M) {
  const i = Math.max(0, Math.min(15, +M.pick || 0)), l = L[i]; G.link = M; LK = { t0: 0, me: 0, foe: { kid: M.foeKid, name: M.foe, z: 0, dir: 1, pw: 0, pose: 'stand', p: 0 } };
  G.stage = i; G.score = G.coins = G.power = G.cp = 0; G.lives = lives(); clearIn(); Snd.play(''); Snd.prep(themeSong(l.theme)); window.Scene.get(l.theme);
  G.w = E.create(l, { diff: diff(), safe: true, viewW }); G.w.foe = LK.foe; E.camera(G.w, true); R.reset(); G.mode = 'play'; G.paused = true; G.last = 0; show(''); hud(); $('bPause').hidden = true;
  await M.sync(true); if (G.link !== M) return; G.paused = false; G.last = 0; LK.t0 = performance.now(); song(); msg('출발!', 900);
}
const along = (w, x) => Math.max(0, Math.min(1, x / (w.goal * 16)));
function linkTick(w) {
  const p = w.p, f = LK.foe; if (!w.zone) LK.me = along(w, p.x);
  if (w.t % 9 === 0) G.link.fast([Math.round(p.x), Math.round(p.y + p.h), w.zone, R.pose(w), p.dir, p.power, Math.round(LK.me * 1000) / 1000]);
  if (f.tx !== undefined) { if (f.x === undefined || Math.abs(f.tx - f.x) > 130 || Math.abs(f.ty - f.y) > 130) { f.x = f.tx; f.y = f.ty; } else { f.x += (f.tx - f.x) * 0.16; f.y += (f.ty - f.y) * 0.2; } }
  if (w.t % 15 === 0) G.link.bar({ p: LK.me, t: Math.round(LK.me * 100) + '%' }, { p: f.p, t: Math.round(f.p * 100) + '%' });
}
function linkOver(r, who) {
  const M = G.link; if (!M) return; if (who === 'foe') { G.paused = true; clearIn(); Snd.play(''); Snd.fx('over'); } else Snd.fx('clear'); M.bar({ p: who === 'foe' ? LK.me : 1, t: who === 'foe' ? Math.round(LK.me * 100) + '%' : '도착!' }, { p: who === 'me' ? LK.foe.p : 1, t: who === 'me' ? Math.round(LK.foe.p * 100) + '%' : '도착!' });
  msg(who === 'me' ? '내가 먼저 도착!' : who === 'foe' ? `${M.jo(M.foe, '이가')} 먼저 도착했어요` : '똑같이 도착!', 2600); setTimeout(() => { if (G.link === M) M.end(who, `월드 ${L[G.stage].world}-${L[G.stage].sub}`); }, 2600);
}
const lobby = window.PGLobby && PGLobby({
  game: 'pipes', title: '토관 경주', button: $('bLink'), kid: () => save.kid, mute: () => !save.sound, beep: () => Snd.fx('tap'), place: { top: 'calc(max(8px, env(safe-area-inset-top)) + 56px)' },
  modes: [{ id: 'race', i: '🏁', n: '토관 경주', s: '깃발에 먼저 닿으면 이겨요', ask: '어디에서 달릴까요?', picks: () => L.map((l, i) => ({ id: i, i: WORLDS[l.world - 1].emoji, n: `${l.world}-${l.sub}`, s: `${WORLDS[l.world - 1].name} ${SUBS[l.sub]}`, c: WORLDS[l.world - 1].color })).filter(q => !L[q.id].arena) }],
  start: linkStart, round: linkOver,
  fast(d) { if (!LK || !Array.isArray(d) || d.length < 7) return; const f = LK.foe, n = k => (Number.isFinite(d[k]) ? d[k] : 0); f.tx = n(0); f.ty = n(1); if (f.z !== n(2)) { f.z = n(2); f.x = f.tx; f.y = f.ty; } f.pose = String(d[3]); f.dir = n(4); f.pw = n(5); f.p = Math.max(0, Math.min(1, n(6))); },
  stop(more) { G.link = LK = null; G.paused = false; $('bPause').hidden = false; clearIn(); Snd.play(''); if (!more) { newRun(); title(); } }
});

// ---- 1초 60번 ----
let acc = 0; const DT = 1000 / 60;
function tick() {
  const w = G.w; if (!w) return;
  if (G.mode === 'play' && !G.paused) { E.step(w, input()); for (const e of w.ev.slice()) if (onEvent(e)) break; if (G.mode === 'play' && w.state === 'play' && w.t % 10 === 0) song(); if (w.t < 3) G.roared = false; if (w.t % 120 === 0) keep(); hud(); if (G.link) linkTick(w); }
  else if (G.mode === 'title' || G.mode === 'map') { w.t++; w.camX = (Math.sin(G.demo++ / 2400 - Math.PI / 2) + 1) / 2 * (L[0].main * 16 - viewW); }
  else w.t++;
  R.tick();
}
function draw() { if (G.w && G.mode !== 'card') { const w = G.w, d = G.mode === 'title' || G.mode === 'map', s = w.state; if (d) w.state = 'done'; R.draw(g, w, save.kid); w.state = s; } }
function frame(t) { requestAnimationFrame(frame); if (window.__manual) return; const t0 = performance.now(); if (!G.last || t - G.last > 250) G.last = t; acc += t - G.last; G.last = t; let n = 0; while (acc >= DT && n++ < 5) { tick(); acc -= DT; } if (acc > DT) acc = 0; if (n) draw();
  const late = performance.now() - t0, lag = n > 2 || late > 22; slow = Math.max(0, slow + (lag ? 1 : -0.25)); if (slow > 45 && G.mode === 'play') { slow = 0; if (R.scale > 2) { quality = R.scale - 1; size(); } else R.fx = false; } }
Snd.set(save.sound); Q.sound = save.sound; window.Game = { G, save, tick, draw, begin, map, title, newRun, prog, ask, ending };
size(); title(); requestAnimationFrame(frame);
})();
