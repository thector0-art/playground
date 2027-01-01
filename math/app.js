/* 삼남매 수학 공책: 화면과 기록 */
(() => {
'use strict';
const { KIDS, INFO, make, sheet, same } = MathBook, { ITEMS, BASES, Stage, CAM } = Avatar;
const app = document.getElementById('app'), KEY = 'mathbook-v1', IDS = ['siwoo', 'yeonwoo', 'rinwoo'];
/* 점수: 한 번에 맞히면 전부, 힌트를 보고 두 번째에 맞히면 절반, 그다음(비슷한 문제)은 0점.
   기록마다 그때의 한 문제 점수(아홉째 칸)를 적는다. 그 칸이 없는 2027-01-01까지의 기록은 예전 점수(OLD)로 센다 */
const PT = { siwoo: 30, yeonwoo: 40, rinwoo: 40 }, OLD = { siwoo: 5, yeonwoo: 10, rinwoo: 10 }, BONUS = 20;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rich = s => String(s).replace(/\{(?:(\d+) )?(\d+)\/(\d+)\}/g, (_, w, n, d) => `${w || ''}<span class="fr"><i>${n}</i><i>${d}</i></span>`);
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const $ = s => app.querySelector(s), on = (s, f) => app.querySelectorAll(s).forEach(e => e.addEventListener('click', () => f(e)));
const ICO = { back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4L7 12l8 8"/></svg>', ear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/></svg>' };

/* ---------- 저장 ---------- */
const fresh = () => ({ v: 1, set: { snd: 1, pen: 1, n: { siwoo: 20, yeonwoo: 10, rinwoo: 10 }, r10: 1, term: 0, max: 10 }, kids: Object.fromEntries(IDS.map((k, i) => [k, { pts: 0, own: {}, look: { base: ['cat', 'dino', 'rabbit'][i] }, log: [], day: null, pic: null }])) });
let st; try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } if (!st || st.v !== 1) st = fresh();
function settle() {
Sfx.on = st.set.snd !== 0; Sfx.penOn = st.set.pen !== 0;
/* 2026-12-31: 린우 하루 문제를 5개에서 10개로. 예전 분량이 저장된 기기도 한 번 바꾸고, 오늘 풀던 중이면 뒤에 더 붙인다 */
if (!st.set.r10) { st.set.r10 = 1; if (st.set.n.rinwoo < 10) { const o = st.set.n.rinwoo, D = st.kids.rinwoo.day; st.set.n.rinwoo = 10; if (D && D.i < D.list.length && (D.i || D.tries || D.sim)) D.list.push(...sheet('rinwoo', ['n'], 10 - o, (Math.random() * 4294967296) >>> 0, st.set.max).map(x => ({ ...x, max: st.set.max }))); } }
/* 2026-12-31: 아이마다 자기 사람 캐릭터를 처음 한 번 입혀 준다. 점수와 산 물건은 그대로 두고, 동물은 언제든 다시 고를 수 있다 */
for (const k of IDS) { const K = st.kids[k]; if (!K.me) { K.me = 1; K.look = { ...K.look, base: k }; K.pic = null; } }
}
const int = (v, a, b, d) => Number.isInteger(v) && v >= a && v <= b ? v : d, arr = v => Array.isArray(v) ? v : [], isDay = v => /^\d{4}-\d\d-\d\d$/.test(v), known = (k, q) => q && Object.hasOwn(INFO, q.id) && q.id.startsWith(k + '.') && Number.isInteger(q.seed) ? { id: q.id, seed: q.seed, max: int(q.max, 1, 100, 10) } : null, words = v => arr(v).slice(0, 9).map(x => String(x).replace(/[<>&"']/g, '').slice(0, 60));
const logs = (k, v) => arr(v).slice(-9000).filter(l => Array.isArray(l) && isDay(l[0]) && known(k, { id: l[1], seed: l[2] })).map(l => [l[0], l[1], l[2], int(l[3], 1, 100, 10), int(l[4], 0, 2, 0), words(l[5]), l[6] ? 1 : 0, int(l[7], 0, 300, 0), int(l[8], 0, 100, 0)]), bons = v => { const o = {}; for (const q in v || {}) if (isDay(q)) o[q] = int(v[q], 0, 100, 0); return o; };
/* 다른 태블릿에서 온 기록도 아는 모양만 */
function tidy(k, d) { if (!d || d.v !== 1) return null; const look = { base: d.look && Object.hasOwn(BASES, d.look.base) ? d.look.base : k }; for (const [c, v] of Object.entries(ITEMS)) if (d.look && Object.hasOwn(v.list, d.look[c] || '')) look[c] = d.look[c]; return { at: int(d.at, 0, 1e14, 0), look, log: logs(k, d.log), bon: bons(d.bon) }; }
/* 가져온 기록 파일은 아는 모양만 골라 쓴다. 기록 파일이 아니면 null */
function clean(f) {
  if (!f || f.app !== 'mathbook' || !f.data || f.data.v !== 1 || !f.data.kids) return null; const D = f.data, n = fresh(), S = D.set || {};
  for (const k of IDS) n.set.n[k] = int((S.n || {})[k], 5, 40, n.set.n[k]); n.set.term = int(S.term, 0, 2, 0); n.set.snd = S.snd === 0 ? 0 : 1; n.set.pen = S.pen === 0 ? 0 : 1; n.set.max = [5, 10, 20].includes(S.max) ? S.max : 10;
  const qs = known;
  for (const k of IDS) { const o = D.kids[k], K = n.kids[k]; if (!o) return null; K.me = 1; K.pts = int(o.pts, 0, 1e7, 0); K.look = { base: k };
    for (const [c, v] of Object.entries(ITEMS)) for (const i in v.list) { if (o.own && o.own[c + '.' + i]) K.own[c + '.' + i] = 1; if (o.look && o.look[c] === i && K.own[c + '.' + i]) K.look[c] = i; } if (o.look && Object.hasOwn(BASES, o.look.base)) K.look.base = o.look.base;
    K.log = logs(k, o.log);
    K.bon = bons(o.bon); K.runs = arr(o.runs).slice(-400).filter(r => Array.isArray(r) && isDay(r[0])).map(r => [r[0], ...[1, 2, 3, 4].map(i => int(r[i], 0, 1e5, 0))]);
    const d = o.day; if (d && isDay(d.date)) { const l = arr(d.list).map(q => qs(k, q)); if (l.length && l.length <= 60 && l.every(Boolean)) K.day = { date: d.date, rev: int(d.rev, 0, 9, 2), list: l, i: int(d.i, 0, l.length, 0), tries: int(d.tries, 0, 1, 0), wrong: arr(d.wrong).filter(Number.isInteger), sim: qs(k, d.sim), got: int(d.got, 0, 1e5, 0), first: int(d.first, 0, 60, 0), bonus: d.bonus ? 1 : 0, gave: words(d.gave) }; } }
  return n;
}
/* 이 기기에서 푼 기록 + 다른 태블릿에서 모은 기록. 같은 기록이 두 번 들어오면 한 번만 센다 */
const memo = {}; function all(k) { const K = st.kids[k], ds = Net.docs(k), key = [K.log.length, st.at, ds.map(d => d.at).join()].join('/'); if (memo[k] && memo[k].key === key) return memo[k]; if (!ds.length) return memo[k] = { key, log: K.log, bon: K.bon || {} }; const seen = new Set(), log = []; for (const l of [...K.log, ...ds.flatMap(d => d.log)]) { const q = [l[0], l[1], l[2], l[4], l[6], l[7]].join(); if (!seen.has(q)) { seen.add(q); log.push(l); } } log.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0); return memo[k] = { key, log, bon: Object.assign({}, ...ds.map(d => d.bon), K.bon) }; }
const lookOf = k => { const d = Net.docs(k).filter(d => d.look).sort((a, b) => b.at - a.at)[0], K = st.kids[k]; return d && (!K.log.length || d.last > K.log[K.log.length - 1][0]) ? d.look : K.look; };
/* 브라우저는 localStorage를 늦게 디스크에 써서, 앱을 갑자기 끄면 방금 푼 것이 빠질 수 있다. 그래서 IndexedDB에도 바로 적고, 켤 때 더 새로운 쪽을 쓴다 */
const box = new Promise(ok => { try { const q = indexedDB.open('mathbook', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch (e) { ok(null); } });
const keep = s => box.then(b => { try { if (b) b.transaction('s', 'readwrite').objectStore('s').put(s, KEY); } catch (e) { } });
const newer = () => Promise.race([new Promise(r => setTimeout(r, 2500)), box.then(b => b && new Promise(ok => { try { const q = b.transaction('s').objectStore('s').get(KEY); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); } catch (e) { ok(null); } }))]).then(s => { try { const o = JSON.parse(s || 'null'); if (o && o.v === 1 && o.at > (st.at || 0)) st = o; } catch (e) { } });
const save = () => { st.at = Date.now(); keep(JSON.stringify(st)); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { for (const k of IDS) st.kids[k].log = st.kids[k].log.slice(-800); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e2) { } } };
const unitsOf = k => KIDS[k].units.filter(u => k !== 'yeonwoo' || !st.set.term || !u[2] || u[2] === st.set.term).map(u => u[0]);
const newSeed = () => (Math.random() * 4294967296) >>> 0;
/* 연우는 여러 단원을 섞을 때 열 문제 중 셋은 곱하기 (둘은 두 자리 × 한 자리, 하나는 2~5단) */
/* 시우는 20문제에 [기본, 어려운 5학년, 6학년 1학기, 여러 단계 심화]를 이만큼 섞는다. 새 점수로 푼 기록 20문제마다 한 번에 맞힌 비율이 90% 이상이면 한 단계 어렵게, 70% 아래면 한 단계 쉽게 해서 80% 안팎을 맞춘다 */
const REV = { siwoo: 4, yeonwoo: 2, rinwoo: 2 }, MIX = [[9, 5, 4, 2], [6, 5, 5, 4], [4, 4, 6, 6], [2, 4, 6, 8], [0, 2, 7, 11]];
function level() { const l = all('siwoo').log.filter(x => x[8] && !x[6]); let v = 2; for (let i = 0; i + 20 <= l.length; i += 20) { const c = l.slice(i, i + 20).filter(x => x[4] === 0).length; v = Math.max(0, Math.min(4, v + (c >= 18 ? 1 : c < 14 ? -1 : 0))); } return v; }
const dno = d => Math.round(Date.parse(d + 'T00:00:00Z') / 864e5), { step, OLDT } = MathBook;
/* 다시 풀 유형: 한 번에 못 맞힌 날부터 1일, 3일, 7일 뒤에 같은 유형의 새 문제를 낸다. 그때 맞히면 다음 간격으로 가고, 세 번 맞히면 끝난다 */
function dueList(log, now) {
  const T = {}, out = []; for (const l of log) if (!l[6]) { const t = T[l[1]] = T[l[1]] || {}; (t[l[0]] = t[l[0]] || []).push(l[4]); }
  for (const id in T) { if (OLDT.has(id)) continue; let from = '', c = 0; for (const d of Object.keys(T[id]).sort()) { if (T[id][d].some(x => x)) { from = d; c = 0; } else if (from && c < 3 && dno(d) >= dno(from) + [1, 2, 4][c]) { from = d; c++; } } if (from && c < 3) { const due = dno(from) + [1, 2, 4][c]; if (due <= dno(now)) out.push({ id, due }); } }
  return out.sort((a, b) => a.due - b.due).map(x => x.id);
}
/* 예전에 푼 문제와 숫자까지 같은 문제는 피한다 */
const face1 = (id, seed) => { const p = make(id, seed, 10); return p.q + (p.f || '') + (p.a.opts ? p.a.opts.slice().sort().join() : ''); };
function freshOne(id, log) { const seen = new Set(log.filter(l => l[1] === id).slice(-400).map(l => face1(id, l[2]))); let s, n = 0; do s = newSeed(); while (seen.has(face1(id, s)) && ++n < 60); return { id, seed: s }; }
function siwooList(units, n) {
  const log = all('siwoo').log, now = day(), last = {}; for (const l of log) last[l[1]] = l[0];
  const back = dueList(log, now).filter(id => units.includes(id.split('.')[1])).slice(0, Math.round(n / 4)), ids = Object.keys(INFO).filter(id => id.startsWith('siwoo.') && !OLDT.has(id) && !back.includes(id) && units.includes(id.split('.')[1]));
  /* 오래 안 나온 유형부터. 한 단원만 몰리지 않게 단원마다 몇 개까지만 */
  const age = id => (last[id] ? Math.min(30, dno(now) - dno(last[id])) : 30) + Math.random() * 3, per = {}, cap = Math.ceil(n / 8), out = back.map(id => ({ ...freshOne(id, log), rv: 1 }));
  const take = (s, c) => { const l = ids.filter(id => s === null || step(id) === s).map(id => [age(id), id]).sort((a, b) => b[0] - a[0]).map(x => x[1]); for (const tight of [1, 0]) for (const id of l) { if (c <= 0) return; const u = id.split('.')[1]; if (out.some(x => x.id === id) || (tight && (per[u] || 0) >= cap)) continue; per[u] = (per[u] || 0) + 1; out.push(freshOne(id, log)); c--; } };
  const m = MIX[level()], r = n - out.length, c = m.map(x => Math.floor(r * x / 20)); for (let i = 3; c.reduce((a, b) => a + b, 0) < r; i = (i + 3) % 4) if (m[i]) c[i]++; c.forEach((x, s) => take(s, x)); take(null, n - out.length);
  while (out.length < n) out.push(freshOne(ids[Math.floor(Math.random() * ids.length)], log));
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out;
}
function pickList(k, units, n) { if (k === 'siwoo') return siwooList(units, n); if (k !== 'yeonwoo' || units.length < 2) return sheet(k, units, n, newSeed(), st.set.max); const m = Math.ceil(n * .3), two = Math.ceil(m / 2), q = (u, c) => c ? sheet(k, [u], c, newSeed(), 0) : [], l = sheet(k, units.filter(u => u[0] !== 'c'), n - m, newSeed(), 0), a = q('c2', two), b = q('c1', m - two), gap = n / m; for (let i = 0; i < m; i++) l.splice(Math.min(l.length, Math.floor(i * gap + Math.random() * (gap - 1))), 0, i % 2 ? b.pop() : a.pop()); return l; }
const newSheet = (k, units, n) => ({ list: pickList(k, units, n).map(x => ({ ...x, max: st.set.max })), i: 0, tries: 0, wrong: [], sim: null, got: 0, first: 0 });
function today(k) { const K = st.kids[k], d = day(); /* 2027-01-01: 시우 문제를 어렵게. 오늘 풀던 중이면 아직 안 푼 문제만 바꾼다 */
  if (k === 'siwoo' && K.day && K.day.date === d && K.day.rev < REV.siwoo && (K.day.i || K.day.tries || K.day.sim)) { const D = K.day, c = D.i + (D.tries || D.sim ? 1 : 0), m = D.list.length - c; D.rev = REV.siwoo; if (m > 0) D.list = D.list.slice(0, c).concat(pickList(k, unitsOf(k), m).map(x => ({ ...x, max: st.set.max }))); save(); }
  if (!K.day || K.day.date !== d || (K.day.i === 0 && !K.day.tries && !K.day.sim && (K.day.list.length !== st.set.n[k] || K.day.rev !== REV[k]))) { K.day = { date: d, rev: REV[k], ...newSheet(k, unitsOf(k), st.set.n[k]) }; save(); } return K.day; }

/* ---------- 읽어 주기 ---------- */
const syn = window.speechSynthesis; let voice = null;
function pickVoice() { if (!syn) return; const v = syn.getVoices().filter(x => /^ko/i.test(x.lang)); voice = v.find(x => /google/i.test(x.name)) || v[0] || null; }
if (syn) { pickVoice(); try { syn.addEventListener('voiceschanged', pickVoice); } catch (e) { } }
let late = 0, turn = 0;
/* 미리 만든 선생님 목소리로 읽고, 없는 말은 기기 목소리로 읽는다 */
function speak(t, wait) { hush(); const me = ++turn, t0 = Date.now(); Say.play(t, wait).catch(() => false).then(ok => { if (ok || me !== turn || !syn) return; const left = (wait || 0) * 1000 - (Date.now() - t0); late = setTimeout(() => [].concat(t).forEach(l => Say.spoken(l).split(/(?<=[.?!])\s+/).forEach(p => { if (!p.trim()) return; const u = new SpeechSynthesisUtterance(p); u.lang = 'ko-KR'; if (voice) u.voice = voice; u.rate = .9; syn.speak(u); })), Math.max(0, left)); }); }
const hush = () => { turn++; clearTimeout(late); Say.stop(); if (syn) syn.cancel(); };

/* ---------- 캐릭터 사진 ---------- */
let shots = null, shotsBad = false;
function camera() { if (!shots && !shotsBad) { try { shots = new Stage(document.createElement('canvas')); } catch (e) { shotsBad = true; } } return shots; }
const picKey = k => 'p7' + JSON.stringify(st.kids[k].look);
const spot = look => { if (look.ride) return { p: [0, 1.75, 7.9], l: [0, 1.3, 0], yaw: .12 }; const K = { look }, hu = People.is(look.base); return hu ? (e => ({ p: [0, 1.6 + e / 2, 5.9 + e * 2.1], l: [0, 1.32 + e / 2, 0], yaw: .2 }))((({ wizard: .3, party: .2, beanie: .1, crown: .1, straw: .05 })[K.look.hat] || 0) + { siwoo: .1, yeonwoo: -.05, rinwoo: -.05 }[K.look.base]) : { p: [0, 1.75, 7.2], l: [0, 1.36, 0], yaw: .16 }; };
function portrait(k) { const K = st.kids[k], key = picKey(k); if (K.pic && K.pic.key === key) return K.pic.src; const c = camera(); if (!c) return ''; const src = c.shot({ ...K.look, bg: null }, 440, 460, spot(K.look), true); K.pic = { key, src }; save(); return src; }
function fillPics() { app.querySelectorAll('img[data-k]').forEach((im, i) => { const K = st.kids[im.dataset.k]; if (K.pic && K.pic.key === picKey(im.dataset.k)) im.src = K.pic.src; else setTimeout(async () => { try { await Avatar.prep(K.look.base); } catch (e) { return; } if (!im.isConnected) return; const s = portrait(im.dataset.k); if (s) im.src = s; else im.remove(); }, 30 + i * 60); }); }
const pic = k => `<img data-k="${k}" alt="${KIDS[k].name}의 캐릭터" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==">`;

/* ---------- 문제 푸는 화면의 짝꿍: 아이 캐릭터가 옆에서 같이 본다 ---------- */
let pal = null;
const SAY = { siwoo: { hi: '오늘도 같이 풀자!', ok: ['정답!', '깔끔하게 풀었네', '좋아, 다음 별로 가자', '역시!'], hint: ['힌트를 보고 다시 해 보자', '천천히 생각해 보자'], no: ['풀이를 같이 보자', '괜찮아, 다시 하면 돼'] }, yeonwoo: { hi: '같이 출발하자!', ok: ['와, 맞았어!', '멋지다!', '부릉, 다음으로 가자!', '최고야!'], hint: ['힌트를 볼까?', '천천히 해도 괜찮아'], no: ['풀이를 같이 보자', '괜찮아, 또 하면 돼'] }, rinwoo: { hi: '같이 풀어 보자!', ok: ['딩동댕!', '우와, 맞았어!', '꽃이 활짝 폈어!', '참 잘했어!'], hint: ['다시 해 볼까?', '천천히 세어 보자'], no: ['같이 볼까?', '괜찮아, 또 해 보자'] } };
function buddy(k, first) {
  const box = $('.buddy'), bub = $('.bubble'), look = { ...st.kids[k].look, bg: null }, key = picKey(k); let live = true, tm = 0;
  try { if (!pal) { const cv = document.createElement('canvas'); pal = { cv, S: new Stage(cv), key: '' }; pal.S.r.shadowMap.enabled = false; cv.addEventListener('webglcontextlost', () => { pal = null; }); } } catch (e) { pal = null; }
  if (pal) { const { S, cv } = pal; box.append(cv); cv.setAttribute('aria-label', KIDS[k].name + ' 캐릭터'); cv.onclick = () => S.hello(); if (pal.key !== key) { S.show(look); pal.key = key; } S.s.background = null; S.bg.visible = false; S.yaw = box.dataset.yaw ? 0 : .22; const v = spot(look); S.mood = 0;
    const fit = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; S.size(w, h, Math.min(devicePixelRatio || 1, 1.75)); S.c.position.set(...v.p); S.c.lookAt(...v.l); }; const ro = new ResizeObserver(fit); ro.observe(box); fit();
    let last = performance.now(), acc = 0, slow = 16; /* 느린 기기에서는 캐릭터를 덜 자주 그려 풀이와 펜이 밀리지 않게 */ const loop = t => { if (!live || !pal) return; requestAnimationFrame(loop); slow += (Math.min(400, t - last) - slow) * .1; acc += t - last; last = t; if (acc < (slow > 40 ? Math.min(700, slow * 5) : 31) || document.hidden) return; S.frame(Math.min(.06, acc / 1000)); acc = 0; }; S.frame(0); requestAnimationFrame(loop);
    const old = stop; stop = () => { live = false; ro.disconnect(); if (old) old(); };
  } else { box.innerHTML = pic(k); fillPics(); }
  const talk = t => { bub.textContent = t; bub.classList.remove('on'); void bub.offsetWidth; bub.classList.add('on'); clearTimeout(tm); }, any = l => l[Math.random() * l.length | 0];
  if (first) { talk(SAY[k].hi); if (pal) pal.S.hello(); tm = setTimeout(() => bub.classList.remove('on'), 4200); }
  return { ok() { talk(any(SAY[k].ok)); if (pal) { pal.S.mood = 0; pal.S.hello(); } box.insertAdjacentHTML('beforeend', `<span class="bits" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<svg viewBox="0 0 24 24" style="--a:${i * 36 + 10}deg;--d:${90 + i % 3 * 34}px;--s:${(i % 4) * .05}s">${Scene.bits[k]}</svg>`).join('')}</span>`); }, hint() { talk(any(SAY[k].hint)); if (pal) pal.S.mood = 1; }, no() { talk(any(SAY[k].no)); if (pal) pal.S.mood = 1; } };
}

let stop = null; /* 화면을 떠날 때 할 일 */
function screen(html, cls) { hush(); Fx.stop(); if (stop) { stop(); stop = null; } app.className = cls || ''; app.innerHTML = html; scrollTo(0, 0); }
const topbar = (t, extra) => `<header class="top"><button class="back" aria-label="뒤로">${ICO.back}</button><h1>${t}</h1>${extra || ''}</header>`;

/* ---------- 처음 ---------- */
function home() {
  screen(`<div class="home">${IDS.map(k => { const d = today(k), n = d.list.length, end = d.i >= n; return `<button class="band ${k}" data-go="${k}">${Scene.of(k)}<b>${KIDS[k].name}</b><span class="lv">${KIDS[k].level}</span><span class="pic">${pic(k)}</span><span class="foot">${end ? '오늘 문제를 다 풀었어요' : d.i ? `오늘 ${n}문제 중 ${d.i}문제 풀었어요` : `오늘 ${n}문제`}<span class="bar" style="display:block"><i style="width:${d.i / n * 100}%"></i></span></span></button>`; }).join('')}<button class="par rkb">점수 순위</button><button class="par pg">부모님 화면</button></div>`);
  on('[data-go]', e => kid(e.dataset.go)); on('.pg', gate); on('.rkb', board); fillPics();
}
/* ---------- 아이 화면 ---------- */
function kid(k) {
  const d = today(k), n = d.list.length, end = d.i >= n, K = KIDS[k], us = K.units.filter(u => unitsOf(k).includes(u[0]));
  screen(topbar(K.name, `<span class="sp"></span><span class="pt">${st.kids[k].pts}점</span>`) + `<div class="kid"><div class="left">${Scene.of(k)}${pic(k)}<button class="sub" id="room">캐릭터 꾸미기</button></div><div class="right"><h2>${end ? '오늘 문제를 다 풀었어요' : `오늘의 문제 ${n}개`}</h2><p>${end ? '더 풀고 싶으면 아래에서 골라 보세요.' : d.i ? `${d.i}개 풀었어요. ${n - d.i}개 남았어요.` : '틀려도 괜찮아요. 힌트를 보고 다시 풀 수 있어요.'}</p>${end ? '<button class="go" id="more">5문제 더 풀기</button>' : `<button class="go" id="start">${d.i || d.tries || d.sim ? '이어서 풀기' : '풀기 시작'}</button>`}${us.length > 1 ? `<h3>단원 골라 5문제 풀기</h3><div class="units">${us.map((u, i) => `<button data-u="${u[0]}"><b>${k === 'yeonwoo' ? '' : i + 1}</b><span>${u[1]}</span>${u[2] ? `<em>${u[2]}학기</em>` : ''}</button>`).join('')}</div>` : ''}</div></div>`, k);
  on('.back', home); on('#room', () => room(k)); on('#start', () => solve(k, d, 1)); on('#more', () => solve(k, newSheet(k, unitsOf(k), 5))); on('[data-u]', e => solve(k, newSheet(k, [e.dataset.u], 5))); fillPics();
}

/* ---------- 풀이 화면 ---------- */
const CIRCLE = '<svg viewBox="0 0 92 80" aria-hidden="true"><path d="M58 8C26 2 6 22 8 42s26 32 48 28 34-22 28-40S52 4 34 12"/></svg>', SLASH = '<svg viewBox="0 0 92 80" aria-hidden="true"><path d="M70 6L22 74"/></svg>';
function showAns(a) { return a.t === 'pick' ? (/^<svg/.test(a.opts[a.v]) ? '' : rich(a.opts[a.v])) : a.t === 'frac' ? rich(a.show) + (a.unit ? ' ' + a.unit : '') : a.v + (a.unit ? (/^[가-힣°]/.test(a.unit) ? '' : ' ') + a.unit : ''); }
function solve(k, s, daily) {
  const young = k !== 'siwoo', K = st.kids[k];
  if (s.i >= s.list.length) return finish(k, s, daily);
  const cur = s.sim || s.list[s.i], p = make(cur.id, cur.seed, cur.max), a = p.a, flat = young && a.t === 'pick';
  const t0 = Date.now(); let gap = 0, phase = 'ask', val = { w: '', n: '', d: '', v: '' }, f = a.t === 'frac' ? 'n' : 'v', sel = -1;
  screen(`<div class="solve ${young ? 'young' : ''} ${flat ? 'wide' : ''}">${Scene.of(k)}<header class="top"><button class="back" aria-label="그만하고 나가기">${ICO.back}</button><div class="prog" role="progressbar" aria-label="푼 문제" aria-valuemin="0" aria-valuemax="${s.list.length}" aria-valuenow="${s.i}"><i style="width:${s.i / s.list.length * 100}%"></i><span class="mk" style="left:${s.i / s.list.length * 100}%">${Scene.mark[k]}</span><span class="goal">${Scene.goal[k]}</span></div><b class="cnt">${s.i + 1} / ${s.list.length}</b></header><div class="buddy"></div><p class="bubble" aria-hidden="true"></p>
<div class="sheet"><section class="work"><div class="q"><div class="no"><span>${s.i + 1}</span></div><div>${s.sim ? '<span class="simi">비슷한 문제</span>' : cur.rv ? '<span class="simi">다시 보는 유형</span>' : ''}<h1 class="qt ${p.e ? 'e' : ''}">${rich(p.q)}</h1></div>${young ? `<button class="hear">${ICO.ear}듣기</button>` : ''}</div>${p.f ? `<div class="fig">${p.f}</div>` : p.hear ? `<div class="fig">${syn || window.AudioContext ? `<button class="hear" style="font-size:30px;padding:26px 40px">${ICO.ear}소리 듣기</button>` : `<div class="words">${p.hear}</div>`}</div>` : ''}<div id="note" aria-live="polite"></div>${flat ? '' : padHtml(k)}</section><section class="side" id="side"></section>${flat ? padHtml(k) : ''}</div></div>`, k);
  const read = () => speak(p.say || p.q.replace('□', '몇'));
  on('.back', () => kid(k)); on('.hear', read); stop = scratch($('.pad0'), young);
  const pal2 = buddy(k, !s.i && !s.tries && !s.sim);
  const note = () => { $('#note').innerHTML = s.tries ? `<div class="note"><b>힌트를 보고 한 번 더 풀어 보세요</b>${rich(p.hint)}</div>` : ''; };
  const ready = () => a.t === 'pick' ? sel >= 0 : a.t === 'frac' ? val.n !== '' && +val.d > 0 || (val.w !== '' && !val.n && !val.d) : val.v !== '' && val.v !== '.';
  function given() { if (a.t === 'pick') return { t: 'pick', v: sel }; if (a.t === 'frac') { const w = +val.w || 0; return val.n === '' ? { t: 'frac', n: w, d: 1 } : { t: 'frac', n: w * +val.d + +val.n, d: +val.d }; } return { t: a.t, v: parseFloat(val.v) }; }
  const givenText = () => a.t === 'pick' ? (/^<svg/.test(a.opts[sel]) ? `${sel + 1}번째 그림` : a.opts[sel]) : a.t === 'frac' ? (val.n === '' ? val.w : `{${val.w ? val.w + ' ' : ''}${val.n}/${val.d}}`) : val.v;
  function ask() {
    let h;
    if (a.t === 'pick') h = `<div class="opts ${a.look === 'fig' ? 'fig2' : a.look}">${a.opts.map((o, i) => `<button data-o="${i}" ${s.wrong.includes(i) ? 'class="no2" disabled' : ''} ${a.look === 'fig' ? `aria-label="${i + 1}번째 그림"` : ''}>${/^<svg/.test(o) ? o : `<span>${rich(esc(o).replace(/&#(\d+);/g, (_, c) => String.fromCharCode(c)))}</span>`}</button>`).join('')}</div>`;
    else h = `<div class="ans" id="ans"></div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => `<button data-n="${x}">${x}</button>`).join('')}${young ? '<button class="w" data-n="C">모두<br>지우기</button>' : a.t === 'frac' ? '<button class="w" data-n="N">다음 칸</button>' : '<button data-n="." aria-label="소수점">.</button>'}<button data-n="0">0</button><button class="w" data-n="B">지우기</button></div>`;
    $('#side').innerHTML = h + (young && a.t === 'pick' ? '' : '<button class="go" id="ok" disabled>답 확인</button>'); draw();
    on('[data-o]', e => { sel = +e.dataset.o; app.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('on', x === e)); if (young) check(); else draw(); });
    on('[data-n]', e => key(e.dataset.n)); on('#ok', check);
  }
  function draw() { const e = $('#ans'), u = a.unit ? `<small>${a.unit}</small>` : ''; if (e) { if (a.t === 'frac') { const b = (x, l) => `<button class="box ${f === x ? 'on' : ''}" data-f="${x}" aria-label="${l}">${val[x]}</button>`; e.innerHTML = b('w', '자연수 칸') + `<span class="stack">${b('n', '분자 칸')}<hr>${b('d', '분모 칸')}</span>` + u; on('[data-f]', x => { f = x.dataset.f; draw(); }); } else e.innerHTML = val.v === '' ? `<span class="ph">답을 눌러 주세요</span>` : `<span>${val.v}</span>${u}`; } const o = $('#ok'); if (o) o.disabled = !ready(); }
  function key(x) { if (phase !== 'ask') return; Sfx.tap(); if (x === 'B') val[f] = val[f].slice(0, -1); else if (x === 'C') val[f] = ''; else if (x === 'N') f = { w: 'n', n: 'd', d: 'w' }[f]; else if (x === '.') { if (!val.v.includes('.')) val.v = (val.v || '0') + '.'; } else if (val[f].replace('.', '').length < (a.t === 'frac' ? 4 : young ? 3 : 7)) val[f] = (val[f] === '0' ? '' : val[f]) + x; draw(); }
  const kb = e => { if (a.t === 'pick' || e.ctrlKey || e.metaKey) return; if (/^\d$/.test(e.key)) key(e.key); else if (e.key === '.' && a.t !== 'frac' && !young) key('.'); else if (e.key === 'Backspace') key('B'); else if (e.key === '/' && a.t === 'frac') { e.preventDefault(); f = 'd'; draw(); } };
  addEventListener('keydown', kb); { const old = stop; stop = () => { removeEventListener('keydown', kb); if (old) old(); }; }
  function log(r) { K.log.push([day(), cur.id, cur.seed, cur.max, r, s.gave || [], s.sim ? 1 : 0, Math.min(300, Math.max(1, Math.round((Date.now() - t0) / 1000))), PT[k]]); if (K.log.length > 9000) K.log.splice(0, K.log.length - 9000); s.gave = []; }
  function check() {
    if (phase !== 'ask' || !ready()) return;
    if (same(given(), a)) { phase = 'end'; const g = s.sim ? 0 : s.tries ? PT[k] / 2 : PT[k]; if (!s.sim && !s.tries) s.first++; log(s.tries ? 1 : 0); s.got += g; K.pts += g; s.run = s.sim || s.tries ? 0 : (s.run || 0) + 1; s.best = Math.max(s.best || 0, s.run); const from = app.querySelector('[data-o].on') || $('#ans') || $('.q'), box = from.getBoundingClientRect(); next(); Fx.ok(k, { getBoundingClientRect: () => box }, $('.mk'), s.run, g); $('.no').insertAdjacentHTML('beforeend', CIRCLE); gap = Sfx.ok(k, s.run); result(1); $('.sheet').classList.add('yay'); pal2.ok(); }
    else { s.run = 0; (s.gave = s.gave || []).push(givenText()); { const h = $('.sheet'); h.classList.remove('nope'); void h.offsetWidth; h.classList.add('nope'); } if (a.t === 'pick') s.wrong.push(sel);
      if (!s.tries) { s.tries = 1; save(); gap = Sfx.hint(k); pal2.hint(); val = { w: '', n: '', d: '', v: '' }; f = a.t === 'frac' ? 'n' : 'v'; sel = -1; note(); ask(); $('#note').scrollIntoView({ block: 'nearest' }); if (young) speak(['다시 한번 풀어 보세요.', p.hint], gap); }
      else { phase = 'end'; log(2); const wasSim = !!s.sim; if (wasSim) next(); else { let q, t = 0; do { q = { id: cur.id, seed: newSeed(), max: cur.max }; } while (make(q.id, q.seed, q.max).q + (make(q.id, q.seed, q.max).f || '') === p.q + (p.f || '') && ++t < 20); s.sim = q; s.tries = 0; s.wrong = []; } save(); $('.no').insertAdjacentHTML('beforeend', SLASH); gap = Sfx.no(k); result(0, wasSim); pal2.no(); } }
  }
  function next() { s.i++; s.tries = 0; s.wrong = []; s.sim = null; if (daily && s.i >= s.list.length && !s.bonus) { s.bonus = 1; s.got += BONUS; K.pts += BONUS; (K.bon = K.bon || {})[day()] = BONUS; } save(); Net.push(k); }
  function result(ok, wasSim) {
    $('#note').innerHTML = ''; const an = showAns(a), steps = `<ol>${p.s.map(x => `<li>${rich(x)}</li>`).join('')}</ol>`, last = s.i >= s.list.length;
    $('#side').innerHTML = `<div class="res" aria-live="polite"><h2 class="${ok ? 'y' : ''}">${ok ? '맞았어요' : '풀이를 같이 볼까요?'}</h2>${an ? `<p class="a">답 ${an}</p>` : a.t === 'pick' ? `<div class="opts fig2" style="grid-template-columns:1fr;margin:8px 0 12px"><button class="ok" disabled aria-label="정답 그림">${a.opts[a.v]}</button></div>` : ''}${steps}</div><button class="go" id="nx">${ok || wasSim ? (last ? '다 풀었어요' : '다음 문제') : '비슷한 문제 풀기'}</button>`;
    on('#nx', () => solve(k, s, daily)); $('#nx').focus({ preventScroll: true }); if (matchMedia('(orientation:portrait)').matches) $('#side').scrollIntoView({ block: 'nearest' }); if (young) speak(ok ? ({ 3: '세 문제 연속으로 맞았어요!', 5: '다섯 문제 연속으로 맞았어요!', 10: '열 문제 연속으로 맞았어요!' }[s.run] || '맞았어요.') : p.s, gap); if (flat) $('.solve').classList.add('over');
  }
  ask(); note(); if (young) { read(); Say.warm(['맞았어요.', '다시 한번 풀어 보세요.', p.hint, ...p.s]); }
}
/* 손글씨 풀이칸: 펜을 쓰면 손바닥 터치는 무시한다 */
const INK = { yeonwoo: [['#26314a', '검정'], ['#e0342b', '빨강'], ['#1f74d8', '파랑']], rinwoo: [['#d6407f', '분홍'], ['#7a4fd0', '보라'], ['#15845a', '초록']] };
const PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.2-4.6L15.6 5a2 2 0 012.9 0l.6.6a2 2 0 010 2.8L8.7 18.8z"/><path class="w" d="M13 20c1.3-1.6 2.4-1.6 3.7 0s2.4 1.6 3.8 0"/></svg>';
const padHtml = k => `<div class="pad0"><canvas aria-label="손글씨 연습장"></canvas><span class="hintt">${k === 'siwoo' ? '여기에 풀이를 써 보세요' : '연습장이에요. 쓰고 그려 보세요'}</span><div class="tools">${INK[k] ? INK[k].map(([c, n], i) => `<button class="ink" data-t="pen" data-ink="${c}" aria-pressed="${!i}" aria-label="${n} 연필"><i style="background:${c}"></i></button>`).join('') : '<button data-t="pen" aria-pressed="true">연필</button>'}<button data-t="era" aria-pressed="false">지우개</button><button data-t="undo">되돌리기</button><button data-t="clear">모두 지우기</button><button class="snd" data-t="snd" aria-label="연필 소리">${PEN}<span></span></button></div></div>`;
function scratch(box, young) {
  const c = box.querySelector('canvas'), x = c.getContext('2d'), tip = box.querySelector('.hintt'); let lines = [], cur = null, tool = 'pen', ink = (box.querySelector('[data-ink]') || { dataset: {} }).dataset.ink || '#26314a', pen = false, id = null, was = 0; const sb = box.querySelector('.snd'), sndLabel = () => { const o = st.set.pen !== 0; sb.setAttribute('aria-pressed', o); sb.lastChild.textContent = o ? '소리 켬' : '소리 끔'; }; sndLabel();
  const paint = () => { const r = Math.min(devicePixelRatio || 1, 2); c.width = c.clientWidth * r; c.height = c.clientHeight * r; x.scale(r, r); x.lineCap = x.lineJoin = 'round'; x.lineWidth = young ? 5 : 2.8; lines.forEach(stroke); tip.hidden = lines.length > 0; };
  const stroke = l => { x.strokeStyle = l.c || ink; x.beginPath(); x.moveTo(...l[0]); for (let i = 1; i < l.length - 1; i++) x.quadraticCurveTo(...l[i], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2); x.lineTo(...l[l.length - 1]); x.stroke(); };
  const rub = (e, q) => { if (was) Sfx.rub(Math.hypot(q[0] - was[0], q[1] - was[1]), e.timeStamp - was[2], tool === 'era'); was = [q[0], q[1], e.timeStamp]; };
  const pos = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const erase = q => { const n = lines.length; lines = lines.filter(l => !l.some(z => Math.hypot(z[0] - q[0], z[1] - q[1]) < 16)); if (lines.length !== n) paint(); };
  c.addEventListener('pointerdown', e => { if (e.pointerType === 'pen') { if (!pen) { pen = true; } } else if (pen && e.pointerType === 'touch') return; if (id !== null && e.pointerType !== 'pen') return; id = e.pointerId; try { c.setPointerCapture(id); } catch (z) { } const q = pos(e); was = 0; rub(e, q); if (tool === 'era') erase(q); else { cur = [q, [q[0] + .1, q[1]]]; cur.c = ink; lines.push(cur); tip.hidden = true; stroke(cur); } });
  c.addEventListener('pointermove', e => { if (e.pointerId !== id) return; rub(e, pos(e)); const es = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const v of es.length ? es : [e]) { const q = pos(v); if (tool === 'era') erase(q); else if (cur) { cur.push(q); stroke(cur.slice(-3)); } } });
  const up = e => { if (e.pointerId === id) { id = null; Sfx.lift(); if (cur) { cur = null; paint(); } } }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  box.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { const t = b.dataset.t; if (t === 'snd') { st.set.pen = st.set.pen === 0 ? 1 : 0; Sfx.penOn = !!st.set.pen; save(); sndLabel(); Sfx.rub(30, 20); } else if (t === 'undo') { lines.pop(); paint(); } else if (t === 'clear') { lines = []; paint(); } else { tool = t; if (b.dataset.ink) ink = b.dataset.ink; box.querySelectorAll('[aria-pressed]:not(.snd)').forEach(o => o.setAttribute('aria-pressed', o === b)); } }));
  const ro = new ResizeObserver(paint); ro.observe(c); return () => { ro.disconnect(); Sfx.lift(); };
}
/* ---------- 순위표: 세 아이가 모은 점수. 물건을 사도 줄지 않게, 푼 기록으로 다시 계산한다 ---------- */
const points = (k, l) => l[4] === 2 || (l[8] && l[6]) ? 0 : l[4] || l[6] ? Math.ceil((l[8] || OLD[k]) / 2) : l[8] || OLD[k];
const monday = () => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return day(d); };
const SPAN = { day: ['오늘', () => day()], week: ['이번 주', monday], all: ['지금까지', () => '0'] };
function table(span) { const from = SPAN[span][1](), to = day(), r = IDS.map(k => { const a = all(k); let p = 0, n = 0; for (const l of a.log) if (l[0] >= from && l[0] <= to) { p += points(k, l); n++; } for (const d in a.bon) if (d >= from && d <= to) p += a.bon[d]; return { k, p, n }; }).sort((a, b) => b.p - a.p); r.forEach((x, i) => x.r = i && r[i - 1].p === x.p ? r[i - 1].r : i + 1); return r; }
const CUP = { 1: ['#f4b81e', '#fff0b8'], 2: ['#9fb0c6', '#f1f5fa'], 3: ['#d08a4e', '#fbe3cf'] }, medal = r => `<svg class="md" viewBox="0 0 48 56" role="img" aria-label="${r}등"><path d="M12 2h10l4 18H16zM36 2H26l-4 18h10z" fill="${r === 1 ? '#e0453b' : r === 2 ? '#3f7fe0' : '#3aa56b'}"/><circle cx="24" cy="36" r="18" fill="${CUP[r][0]}"/><circle cx="24" cy="36" r="13.5" fill="${CUP[r][1]}"/><text x="24" y="43" text-anchor="middle" font-size="20" font-weight="700" fill="#5a3a00">${r}</text></svg>`;
/* 다른 태블릿에서 꾸민 모습도 순위표에 그대로 보이게 */
function face(im) { const k = im.dataset.rk, look = { ...lookOf(k), bg: null, ride: null }, key = 'rank' + JSON.stringify(look); if (thumbs[key]) { im.src = thumbs[key]; return; } setTimeout(async () => { try { await Avatar.prep(look.base); } catch (e) { return; } const c = im.isConnected && camera(); if (!c) return; im.src = thumbs[key] = c.shot(look, 200, 200, Avatar.cam(look.base, 'hat'), true); }, 60); }
function rankBox(box, me, loud) {
  let span = 'day', live = true; const show = first => { const t = table(span), top = Math.max(1, t[0].p); box.innerHTML = `<div class="rk"><div class="rkh"><h3>점수 순위</h3><div class="seg" role="group" aria-label="기간">${Object.entries(SPAN).map(([s, v]) => `<button data-sp="${s}" aria-pressed="${s === span}">${v[0]}</button>`).join('')}</div></div><ol>${t.map((x, i) => `<li class="${x.k} ${x.k === me ? 'me' : ''}" style="--i:${i}">${medal(x.r)}<img alt="" data-rk="${x.k}" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><div><b>${KIDS[x.k].name}</b><span class="tr"><i style="width:${Math.max(2, x.p / top * 100)}%"></i></span></div><em><b>${x.p}</b>점<small>${x.n}문제</small></em></li>`).join('')}</ol>${Net.note()}</div>`;
    box.querySelectorAll('[data-sp]').forEach(b => b.addEventListener('click', () => { span = b.dataset.sp; Sfx.tap(); show(); })); box.querySelectorAll('[data-rk]').forEach(face); const m = t.find(x => x.k === me); if (first && loud && m) loud(m); };
  show(1); const off = Net.on(() => { if (live && box.isConnected) show(); }), old = stop; stop = () => { live = false; off(); if (old) old(); };
}
function board() { screen(topbar('점수 순위') + '<div class="rkp"></div>'); on('.back', home); rankBox($('.rkp')); Net.pull(); }
/* ---------- 다 풀었을 때 ---------- */
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>';
function finish(k, s, daily) {
  const K = st.kids[k], n = s.list.length; if (!s.kept) { s.kept = 1; K.runs = (K.runs || []).concat([[day(), n, s.first, s.got, s.best || 0]]).slice(-400); save(); } const rs = K.runs || [], mine = rs.filter(r => r[3] > s.got).length + 1, good = s.first / n, stars = good >= .9 ? 3 : good >= .6 ? 2 : 1;
  screen(topbar(KIDS[k].name, `<span class="sp"></span><span class="pt">${K.pts}점</span>`) + `<div class="done"><div class="l">${Scene.of(k)}${pic(k)}</div><div class="r"><h2>${daily ? '오늘 문제를 다 풀었어요' : `${n}문제를 다 풀었어요`}</h2><div class="stars" role="img" aria-label="별 ${stars}개">${[1, 2, 3].map(i => `<i class="${i <= stars ? 'on' : ''}" style="--i:${i}">${STAR}</i>`).join('')}</div><p class="plus"><b id="got">${s.got}</b>점을 모았어요</p><p class="n">${n}문제 중 ${s.first}문제를 한 번에 맞혔어요.${s.best > 1 ? ` 최고 ${s.best}문제 연속이에요.` : ''}${rs.length > 1 ? `<br>이번 점수는 내 기록 ${rs.length}번 중 ${mine}등이에요.` : ''}</p><div id="rank"></div><div class="row"><button class="go" id="room">캐릭터 꾸미기</button><button class="sub" id="end">마치기</button></div></div></div>`, k);
  on('.back,#end', () => kid(k)); on('#room', () => room(k)); fillPics(); Fx.end(k, stars === 3); let c = 0; Fx.count($('#got'), s.got, 1100, () => Sfx.coin(c++ % 6)); const g = Sfx.end(k);
  rankBox($('#rank'), k, m => { const t = setTimeout(() => { if ($('#rank')) Sfx.rank(m.r); }, k === 'siwoo' ? 1700 : 5600), old = stop; stop = () => { clearTimeout(t); if (old) old(); }; if (k !== 'siwoo') speak(['다 풀었어요.', ...(s.got ? [`${s.got}점을 모았어요.`] : []), `${m.r}등이에요.`], g); }); Net.pull();
}
/* ---------- 캐릭터 꾸미기 ---------- */
const thumbs = {};
function room(k) {
  const K = st.kids[k]; let cat = 'base', tryIt = null, live = true, job = 0;
  screen(`<div class="room">${topbar('캐릭터 꾸미기', '<span class="sp"></span><span class="pt" id="pts"></span>')}<div class="in"><div class="stage"><canvas aria-label="3D 캐릭터. 옆으로 밀면 돌아가요"></canvas></div><div class="shop"><div class="cats">${[['base', '캐릭터'], ...Object.entries(ITEMS).map(([c, v]) => [c, v.name])].map(([c, n]) => `<button data-c="${c}">${n}</button>`).join('')}</div><div class="grid"></div><div class="buy" aria-live="polite"></div></div></div></div>`, k);
  on('.back', () => kid(k)); let S; const cv = $('.stage canvas');
  try { S = new Stage(cv); } catch (e) { $('.stage').innerHTML = '<p style="padding:30px">이 기기에서는 3D를 볼 수 없어요.</p>'; }
  /* 큰 물건은 두 손을 쓰므로 손에 드는 것과 함께 쓰지 않는다 */ const only = (o, c) => { if (c === 'hand') delete o.ride; if (c === 'ride') delete o.hand; return o; }, look = () => tryIt ? only({ ...K.look, [cat]: tryIt }, cat) : K.look, wear = () => S && S.show(look());
  if (S) { wear(); const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; if (w && h) S.size(w, h); }; fit(); const ro = new ResizeObserver(fit); ro.observe(cv); let last = performance.now(), drag = null;
    const loop = t => { if (!live) return; requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; if (drag === null) S.yaw *= Math.pow(.25, dt); S.frame(dt); }; requestAnimationFrame(loop);
    let mv = 0, back = cat; cv.addEventListener('pointerdown', e => { drag = e.clientX; mv = 0; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (drag !== null) { const d = e.clientX - drag; mv += Math.abs(d); S.yaw += d * .012; drag = e.clientX; } }); const up = () => { if (drag !== null && mv < 8) S.hello(); drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => drag = null);
    stop = () => { live = false; S.dead = true; ro.disconnect(); S.show(K.look); S.r.dispose(); S.r.forceContextLoss(); }; }
  const has = (c, i) => K.own[c + '.' + i];
  function list() {
    $('#pts').textContent = K.pts + '점'; app.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === cat));
    const items = cat === 'base' ? [[k, KIDS[k].name, 0], ...Object.entries(BASES).map(([i, v]) => [i, v.name, 0])] : Object.entries(ITEMS[cat].list).map(([i, v]) => [i, v[0], v[1]]); const g = $('.grid');
    g.innerHTML = items.map(([i, n, c]) => { const w = K.look[cat] === i, o = cat === 'base' || has(cat, i), t = thumbs[`${K.look.base}.${cat}.${i}`]; return `<button class="it ${w ? 'on' : ''} ${tryIt === i ? 'try' : ''}" data-i="${i}">${t ? `<img alt="" src="${t}">` : `<span class="ph" data-ph="${i}"></span>`}${n}<em>${w ? '하고 있어요' : o ? '내 것' : c + '점'}</em></button>`; }).join('');
    on('[data-i]', e => { const i = e.dataset.i; if (cat === 'base') { K.look.base = i; tryIt = null; save(); } else if (has(cat, i)) { tryIt = null; if (K.look[cat] === i) delete K.look[cat]; else { K.look[cat] = i; only(K.look, cat); } save(); } else tryIt = tryIt === i ? null : i; if (S) { S.hello(); if (cat === 'back' || i === 'cape') S.yaw = Math.PI * .85; } wear(); list(); });
    const it = tryIt && ITEMS[cat].list[tryIt], b = $('.buy'); b.innerHTML = it ? `<p>${it[0]} ${it[1]}점${K.pts < it[1] ? `<br><span style="color:var(--soft)">${it[1] - K.pts}점 더 모으면 살 수 있어요</span>` : ''}</p><button class="go" id="get" ${K.pts < it[1] ? 'disabled' : ''}>사기</button>` : '<p style="color:var(--soft)">눌러서 먼저 입어 볼 수 있어요</p>';
    on('#get', () => { K.pts -= it[1]; K.own[cat + '.' + tryIt] = 1; K.look[cat] = tryIt; only(K.look, cat); tryIt = null; Sfx.buy(); Fx.buy(k, $('.stage')); save(); wear(); if (S) S.hello(); list(); });
    const my = ++job, base = K.look.base, todo = items.filter(([i]) => !thumbs[`${base}.${cat}.${i}`]), cc = cat; const one = async () => { if (!live || my !== job || !todo.length) return; const [i] = todo.shift(), c = camera(), bb = cc === 'base' ? i : base; if (!c) return; try { await Avatar.prep(bb); } catch (e) { return; } if (!live || my !== job) return; const u = c.shot(cc === 'base' ? { base: i } : { base, [cc]: i }, 220, 220, Avatar.cam(bb, cc)); thumbs[`${base}.${cc}.${i}`] = u; const ph = g.querySelector(`[data-ph="${i}"]`); if (ph) { const im = new Image(); im.alt = ''; im.src = u; ph.replaceWith(im); } setTimeout(one, 16); }; setTimeout(one, 40);
  }
  on('[data-c]', e => { if (tryIt) { tryIt = null; wear(); } cat = e.dataset.c; list(); }); list();
  if (!stop) stop = () => { live = false; };
}
/* ---------- 부모님 비밀번호: 아이들이 누르지 못하게 하는 네 자리 ---------- */
const PIN = () => /^\d{4}$/.test(st.set.pin) ? st.set.pin : '0000';
function pad4(box, title, done) { /* 네 자리를 누르면 done(값)을 부른다. done이 글을 돌려주면 그 글을 보여 주고 다시 받는다 */
  let v = ''; box.innerHTML = `<div class="pin"><h2>${title}</h2><div class="dots" role="status" aria-label="0자리 입력">${'<i></i>'.repeat(4)}</div><p aria-live="polite"></p><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => `<button data-pn="${x}">${x}</button>`).join('')}<span></span><button data-pn="0">0</button><button class="w" data-pn="B">지우기</button></div></div>`;
  const dots = box.querySelector('.dots'), draw = () => { dots.setAttribute('aria-label', v.length + '자리 입력'); [...dots.children].forEach((d, i) => d.classList.toggle('on', i < v.length)); }, hit = x => { box.querySelector('p').textContent = ''; if (x === 'B') v = v.slice(0, -1); else if (v.length < 4) v += x; draw(); if (v.length === 4) { const w = v; v = ''; setTimeout(() => { const msg = done(w); if (msg && box.isConnected) { draw(); box.querySelector('p').textContent = msg; } }, 130); } };
  box.querySelectorAll('[data-pn]').forEach(b => b.addEventListener('click', () => hit(b.dataset.pn))); const kb = e => { if (!box.isConnected || !box.querySelector('.pin')) return removeEventListener('keydown', kb); if (/^\d$/.test(e.key)) hit(e.key); else if (e.key === 'Backspace') hit('B'); }; addEventListener('keydown', kb);
}
function gate() {
  screen(topbar('부모님 화면') + '<div class="gate"></div>'); on('.back', home); pad4($('.gate'), '부모님 비밀번호', w => { if (w === PIN()) { parent(); return ''; } return '비밀번호가 달라요.'; });
  /* 잊었을 때: 제목을 열 번 누르면 0000으로 돌아간다 */ let n = 0; $('.top h1').addEventListener('click', () => { if (++n === 10) { st.set.pin = '0000'; save(); $('.pin p').textContent = '비밀번호를 0000으로 되돌렸어요.'; } });
}
/* ---------- 부모님 화면 ---------- */
let pk = 'siwoo', span = 30, view = 'cal', mon = '', pick = '';
const MARK = ['<circle cx="10" cy="10" r="6.5"/>', '<path d="M10 3.5L17 16H3z"/>', '<path d="M4 4l12 12M16 4L4 16"/>'].map(p => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`);
const DOW = ['일', '월', '화', '수', '목', '금', '토'], rate = l => l.length ? Math.round(l.filter(x => x[4] === 0).length / l.length * 100) : 0;
const dayName = s => { const d = new Date(s + 'T12:00'); return `${d.getMonth() + 1}월 ${d.getDate()}일`; }, dow = s => DOW[new Date(s + 'T12:00').getDay()] + '요일';
/* 걸린 시간은 2027-01-01부터 적는다. 예전 기록에는 없다 */
const took = l => { const s = l.reduce((n, x) => n + (x[7] || 0), 0); return !s ? '' : s < 60 ? '1분 안쪽' : s < 3600 ? Math.round(s / 60) + '분' : `${Math.floor(s / 3600)}시간 ${Math.round(s % 3600 / 60)}분`; };
const nums = l => `<div class="nums">${l.map(([b, t]) => `<div><b>${b}</b><span>${t}</span></div>`).join('')}</div>`;
const unitName = id => { const u = KIDS[id.split('.')[0]].units.find(u => u[0] === id.split('.')[1]); return u[1]; };
/* ---------- 태블릿 기록 모으기 연결 ---------- */
const NETMSG = { bad: '연결 코드가 아니에요. 처음부터 끝까지 복사했는지 봐 주세요.', key: '열쇠가 맞지 않거나 기간이 끝났어요. 새로 만들어 넣어 주세요.', deny: '이 저장소에 쓸 수 없어요. 저장소 이름과 쓰기 권한(Contents)을 확인해 주세요.', open: '누구나 볼 수 있는 저장소라서 연결하지 않았어요. 비공개 저장소를 써 주세요.', net: '인터넷에 연결할 수 없어요. 잠시 뒤 다시 눌러 주세요.' }, REPO = 'thector0-art/mathbook-data', JOIN = 'https://thector0-art.github.io/playground/math/#join=';
async function link(text, out, done) { out.innerHTML = '<p class="moved">연결하는 중이에요…</p>'; const e = await Net.link(text, REPO); if (!out.isConnected) return; if (e) out.innerHTML = `<p class="moved">${NETMSG[e] || NETMSG.net}</p>`; else done(); }
function netBox(box) {
  if (Net.linked()) { box.innerHTML = `<p class="none" id="ns">${Net.status()}</p><div class="row"><button class="sub" id="nc">다른 태블릿 연결하기</button><button class="sub" id="nr">지금 확인하기</button><button class="sub" id="nx">연결 끊기</button></div><div id="no" aria-live="polite"></div>`; const off = Net.on(() => box.isConnected ? $('#ns') && ($('#ns').textContent = Net.status()) : off());
    on('#nr', async () => { await Net.again(); await Net.pull(); }); on('#nx', e => { if (e.dataset.sure) { Net.unlink(); netBox(box); } else { e.dataset.sure = 1; e.textContent = '한 번 더 누르면 끊어요'; } });
    on('#nc', async () => { const u = JOIN + Net.code(); let ok = false; try { await navigator.clipboard.writeText(u); ok = true; } catch (e) { } $('#no').innerHTML = `<div class="moved"><p>${ok ? '연결 링크를 복사했어요.' : '아래 링크를 길게 눌러 복사해 주세요.'} 카카오톡 ‘나와의 채팅’ 등으로 다른 태블릿에 보낸 뒤, 그 태블릿의 부모님 화면 설정에 붙여 넣으면 돼요. 이 링크는 가족 말고는 보내지 마세요.</p><input class="code" readonly aria-label="연결 링크"></div>`; const i = $('#no input'); i.value = u; i.addEventListener('focus', () => i.select()); }); return; }
  if (Net.key) { box.innerHTML = '<p class="none">이 앱에는 열쇠가 들어 있어요. 연결하면 태블릿마다 푼 결과가 모여서 달력과 점수 순위에 함께 나와요. 인터넷이 이어져 있어야 해요.</p><div class="row"><button class="go" id="na">지금 연결하기</button></div><div id="no" aria-live="polite"></div>'; const off = Net.on(() => box.isConnected ? Net.linked() && $('#na') && netBox(box) : off()); on('#na', async () => { $('#no').innerHTML = '<p class="moved">연결하는 중이에요…</p>'; await Net.auto(); if ($('#no')) Net.linked() ? netBox(box) : $('#no').innerHTML = '<p class="moved">연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.</p>'; }); return; }
  const web = /github\.io$|^localhost$/.test(location.hostname); box.innerHTML = `<p class="none">한 번만 연결하면 태블릿마다 푼 결과가 문제를 풀 때마다 모여서, 달력과 점수 순위에 함께 나와요. 인터넷이 없을 때 푼 것은 나중에 이어서 올라가요. 아이 이름은 보내지 않아요.</p>${web ? `<ol class="how"><li><a href="https://github.com/new?name=mathbook-data&visibility=private" target="_blank" rel="noopener">깃허브에서 비공개 저장소 만들기</a>를 열고 아래 초록 단추를 눌러요.</li><li><a href="https://github.com/settings/personal-access-tokens/new?name=mathbook&expires_in=none&contents=write" target="_blank" rel="noopener">열쇠 만들기</a>를 열고, Repository access에서 Only select repositories를 눌러 mathbook-data만 골라요. 맨 아래에서 열쇠를 만들고 복사해요.</li><li>여기에 붙여 넣고 연결해요. 다음 태블릿부터는 ‘다른 태블릿 연결하기’ 링크로 연결돼요.</li></ol>` : '<p class="none">열쇠가 없다면 휴대폰 인터넷에서 수학 공책을 열고, 부모님 화면 설정에 있는 순서대로 만들어 주세요.</p>'}<div class="row"><input class="code" id="nk" placeholder="연결 링크나 열쇠를 붙여 넣어 주세요" aria-label="연결 링크나 열쇠" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="sub" id="ng">연결하기</button></div><div id="no" aria-live="polite"></div>`;
  on('#ng', () => link($('#nk').value, $('#no'), () => netBox(box)));
}
/* 연결 링크로 열었을 때 */
function joining() { const m = location.hash.match(/^#join=([\w-]+)$/); if (!m) return; history.replaceState(null, '', location.pathname + location.search); screen(topbar('태블릿 기록 모으기') + '<div class="gate"><div class="pin"><h2>이 태블릿의 기록도 함께 모을까요?</h2><div class="row"><button class="go" id="yes">연결하기</button><button class="sub" id="nope">그만두기</button></div><div id="no" aria-live="polite"></div></div></div>'); on('.back,#nope', home); on('#yes', () => link(m[1], $('#no'), () => { home(); setTimeout(board, 300); })); }
function parent() {
  const log = all(pk).log, now = day(); if (!mon) mon = now.slice(0, 7); let miss = [];
  const missHtml = l => { const from = miss.length; miss = miss.concat(l); return l.map((x, i) => `<details data-m="${from + i}"><summary><span>${rich(make(x[1], x[2], x[3]).q)}</span><em>${dayName(x[0])} · ${x[4] === 1 ? '힌트 보고 맞힘' : '두 번 틀림'}</em></summary><div class="d"></div></details>`).join(''); };
  const spans = `<div class="tabs sm">${[[7, '최근 7일'], [30, '30일'], [0, '전체']].map(([d, t]) => `<button data-s="${d}" aria-pressed="${d === span}">${t}</button>`).join('')}</div>`, from = span ? day(new Date(Date.now() - (span - 1) * 864e5)) : '', some = log.filter(l => l[0] >= from);
  /* 달력: 날짜를 누르면 그날 통계가 옆에 나온다 */
  function calView() {
    const by = {}; log.forEach(l => { (by[l[0]] = by[l[0]] || []).push(l); }); const [y, m] = mon.split('-').map(Number), first = new Date(y, m - 1, 1).getDay(), last = new Date(y, m, 0).getDate(), goal = st.set.n[pk], keys = Object.keys(by).filter(d => d.startsWith(mon)).sort(), all = keys.flatMap(d => by[d]), main = all.filter(l => !l[6]);
    if (!pick.startsWith(mon)) pick = now.startsWith(mon) ? now : keys[keys.length - 1] || mon + '-01'; const oldest = (log[0] || [now])[0].slice(0, 7), t = took(all);
    const cells = Array.from({ length: first }, () => '<span></span>').concat(Array.from({ length: last }, (_, i) => { const d = `${mon}-${String(i + 1).padStart(2, '0')}`, l = (by[d] || []).filter(x => !x[6]), c = l.length, lv = !c ? 0 : c >= goal ? 3 : c >= goal / 2 ? 2 : 1; return `<button class="lv${lv} ${d === now ? 'now' : ''}" data-day="${d}" aria-pressed="${d === pick}" ${d > now ? 'disabled' : ''} aria-label="${dayName(d)} ${c ? `${c}문제, 한 번에 맞힘 ${rate(l)}%` : '기록 없음'}"><b>${i + 1}</b>${c ? `<span>${c}문제</span><em>${rate(l)}%</em>` : ''}</button>`; })).join('');
    const D = by[pick] || [], dm = D.filter(l => !l[6]), kinds = {}; dm.forEach(l => { (kinds[l[1]] = kinds[l[1]] || []).push(l); }); const bad = D.filter(l => l[4]);
    return `<div class="calbox"><section><div class="mon"><button data-mon="-1" aria-label="이전 달" ${mon <= oldest ? 'disabled' : ''}>${ICO.back}</button><h2>${y}년 ${m}월</h2><button data-mon="1" aria-label="다음 달" ${mon >= now.slice(0, 7) ? 'disabled' : ''}>${ICO.back}</button></div>
<div class="cal"><i>${DOW.join('</i><i>')}</i>${cells}</div><p class="leg"><span class="lv1"></span>조금 <span class="lv2"></span>절반 넘게 <span class="lv3"></span>하루 분량(${goal}문제) 다 풂 · %는 한 번에 맞힌 비율</p>
${nums([[keys.length + '일', '이달에 공부한 날'], [main.length, '푼 문제'], [main.length ? rate(main) + '%' : '-', '한 번에 맞힘'], [t || '-', '푸는 데 걸린 시간']])}</section>
<section class="dayb"><h2>${dayName(pick)} ${dow(pick)}</h2>${dm.length ? `<p class="sum">${dm.length}문제를 풀어서 <b>${dm.filter(l => l[4] === 0).length}문제</b>는 한 번에, <b>${dm.filter(l => l[4] === 1).length}문제</b>는 힌트를 보고 맞혔고, <b>${dm.filter(l => l[4] === 2).length}문제</b>는 풀이를 봤어요.${D.length > dm.length ? ` 비슷한 문제도 ${D.length - dm.length}번 더 풀었어요.` : ''}${took(D) ? ` 걸린 시간은 ${took(D)}이에요.`.replace('안쪽이', '안쪽이') : ''}</p>
<h3>유형별 결과</h3><ul class="kinds">${Object.entries(kinds).sort((p, q) => rate(p[1]) - rate(q[1]) || q[1].length - p[1].length).map(([id, l]) => `<li><span>${INFO[id][0]}<small>${unitName(id)}</small></span><span class="marks">${l.map(x => `<i class="r${x[4]}" role="img" aria-label="${['한 번에 맞힘', '힌트 보고 맞힘', '틀림'][x[4]]}">${MARK[x[4]]}</i>`).join('')}</span></li>`).join('')}</ul><p class="none"><span class="marks"><i class="r0">${MARK[0]}</i>한 번에 맞힘 <i class="r1">${MARK[1]}</i>힌트 보고 맞힘 <i class="r2">${MARK[2]}</i>두 번 틀림</span></p>${bad.length ? `<h3>이날 틀린 문제</h3>${missHtml(bad)}` : ''}` : `<p class="none">${pick > now ? '아직 오지 않은 날이에요.' : '이날은 푼 문제가 없어요.'}</p>`}</section></div>`;
  }
  /* 유형 분석: 세 번 이상 푼 유형만 잘함, 연습, 부족으로 나눈다 */
  function typeView() {
    const main = some.filter(l => !l[6]), T = {}; main.forEach(l => { (T[l[1]] = T[l[1]] || []).push(l); }); const rows = Object.entries(T).map(([id, l]) => { const h = l.length >> 1, dif = l.length >= 8 ? rate(l.slice(h)) - rate(l.slice(0, h)) : 0, tm = l.filter(x => x[7]); return { id, n: l.length, r: rate(l), ok: l.filter(x => x[4] === 0).length, up: dif >= 20 ? 1 : dif <= -20 ? -1 : 0, sec: tm.length ? Math.round(tm.reduce((a, x) => a + x[7], 0) / tm.length) : 0 }; });
    const sure = rows.filter(x => x.n >= 3), good = sure.filter(x => x.r >= 80).sort((a, b) => b.r - a.r || b.n - a.n), bad = sure.filter(x => x.r < 60).sort((a, b) => a.r - b.r || b.n - a.n), mid = sure.filter(x => x.r >= 60 && x.r < 80).sort((a, b) => a.r - b.r), few = rows.filter(x => x.n < 3), none = Object.keys(INFO).filter(id => id.startsWith(pk + '.') && !T[id] && !OLDT.has(id) && unitsOf(pk).includes(id.split('.')[1]));
    const nm = l => l.slice(0, 2).map(x => `<b>‘${INFO[x.id][0]}’</b>`).join(', '), row = (x, go) => `<li><span class="nm">${INFO[x.id][0]}<small>${unitName(x.id)}${x.sec ? ` · 한 문제에 ${x.sec < 60 ? x.sec + '초' : Math.round(x.sec / 60) + '분'}쯤` : ''}${x.up > 0 ? ' · <b class="up">좋아지는 중</b>' : x.up < 0 ? ' · <b class="dn">요즘 더 틀려요</b>' : ''}</small></span><span class="t"><i style="width:${x.r}%"></i></span><em><b>${x.r}%</b> (${x.ok}/${x.n})</em>${go ? `<button class="sub" data-more="${x.id}">5문제 연습</button>` : '<span></span>'}</li>`, sec = (c, ic, t, sub, l, go) => l.length ? `<h2 class="${c}"><i aria-hidden="true">${ic}</i>${t} <small>${l.length}가지 · ${sub}</small></h2><ul class="an">${l.map(x => row(x, go)).join('')}</ul>` : '';
    const say = !sure.length ? '아직 기록이 적어서 잘하는 것과 부족한 것을 나누기 일러요. 같은 유형을 3문제 넘게 풀면 여기에 나타나요.' : `${good.length ? `잘하는 유형은 ${nm(good)}이에요. ` : ''}${bad.length ? `더 연습하면 좋은 유형은 ${nm(bad)}이에요.` : mid.length ? `크게 부족한 유형은 없고, ${nm(mid)}을 조금 더 풀면 좋아요.` : '부족한 유형이 없어요.'}`.replace(/(<b>[^<]*<\/b>)(이에요|을 조금)/g, (_, w, z) => w + (z === '이에요' ? '입니다' : ' 유형을 조금'));
    return `${spans}<p class="sum lead">${say}</p>${nums([[main.length, '푼 문제'], [main.length ? rate(main) + '%' : '-', '한 번에 맞힘'], [good.length + '가지', '잘하는 유형'], [bad.length + '가지', '부족한 유형']])}
${sec('bad', '!', '부족한 유형', '한 번에 맞힘 60% 아래', bad, 1)}${sec('mid', '~', '조금 더 연습할 유형', '60%에서 79%', mid, 1)}${sec('good', '✓', '잘하는 유형', '80% 이상', good, 0)}${sec('few', '?', '더 풀어 봐야 아는 유형', '아직 1~2문제', few, 0)}
${none.length ? `<h2>아직 안 푼 유형 <small>${none.length}가지</small></h2><p class="none">${none.map(id => INFO[id][0]).join(' · ')}</p>` : ''}
<h2>단원별 정답률</h2><div class="ub">${KIDS[pk].units.map(u => { const l = main.filter(x => x[1].split('.')[1] === u[0]); return `<span>${u[1]}${u[2] ? ` · ${u[2]}학기` : ''}</span><div class="t"><i style="width:${rate(l)}%"></i></div><em>${l.length ? `<b>${rate(l)}%</b> (${l.filter(x => x[4] === 0).length}/${l.length})` : '아직 없음'}</em>`; }).join('')}</div><p class="none">힌트 없이 한 번에 맞힌 비율이에요. 틀린 뒤에 나오는 비슷한 문제는 세지 않아요.</p>`;
  }
  const missView = () => { const l = some.filter(l => l[4] > 0).reverse().slice(0, 60); return spans + `<h2>틀린 문제</h2>${l.length ? missHtml(l) : '<p class="none">이 기간에 틀린 문제가 없어요.</p>'}`; };
  const setView = () => `<h2>하루 문제 수, 범위, 소리</h2><div class="set">${IDS.map(k => `<span>${KIDS[k].name} 하루 문제 수</span><div class="step"><button data-d="-5" data-k="${k}" aria-label="${KIDS[k].name} 5문제 줄이기">−</button><b>${st.set.n[k]}문제</b><button data-d="5" data-k="${k}" aria-label="${KIDS[k].name} 5문제 늘리기">+</button></div>`).join('')}<span>시우 난이도</span><p class="mixn">지금 20문제 중 기본 ${MIX[level()][0]}, 어려운 문제 ${MIX[level()][1]}, 6학년 1학기 ${MIX[level()][2]}, 여러 단계 심화 ${MIX[level()][3]}<small>정답률이 80% 안팎이 되게 20문제마다 저절로 맞춰요. 틀린 유형은 1일, 3일, 7일 뒤에 다시 나와요</small></p><span>연우 단원 범위</span><div class="tabs">${[[1, '1학기'], [2, '2학기'], [0, '모두']].map(([v, t]) => `<button data-t="${v}" aria-pressed="${st.set.term === v}">${t}</button>`).join('')}</div><span>린우 숫자 범위</span><div class="tabs">${[5, 10, 20].map(v => `<button data-x="${v}" aria-pressed="${st.set.max === v}">${v}까지</button>`).join('')}</div><span>효과음</span><div class="tabs">${[[1, '켜기'], [0, '끄기']].map(([v, t]) => `<button data-snd="${v}" aria-pressed="${(st.set.snd !== 0) === !!v}">${t}</button>`).join('')}</div></div><p class="none">이미 풀기 시작한 날은 다음 날부터 바뀐 내용으로 나와요. </p>
<h2>태블릿 기록 모으기</h2><div id="net"></div>
<h2>부모님 비밀번호</h2><p class="none">${PIN() === '0000' ? '지금은 처음 비밀번호 0000이에요. 바꿔 두시는 게 좋아요.' : '바꾼 비밀번호를 쓰고 있어요.'}</p><div class="row"><button class="sub" id="chpin">비밀번호 바꾸기</button></div><div id="pinbox"></div>
<h2>기록 옮기기</h2><p class="none">점수, 산 물건, 푼 기록을 파일로 저장해서 다른 태블릿이나 설치한 앱으로 옮길 수 있어요. 파일은 다운로드 폴더에 저장돼요.</p><div class="row"><button class="sub" id="out">파일로 저장하기</button><button class="sub" id="in">파일에서 가져오기</button><input type="file" id="pick" accept=".json,application/json" hidden></div><div id="mv" aria-live="polite"></div>`;
  screen(topbar('부모님 화면') + `<div class="par2 ${pk}"><div class="tabs">${view === 'set' ? '' : IDS.map(k => `<button data-p="${k}" aria-pressed="${k === pk}">${KIDS[k].name}</button>`).join('')}<span class="sp"></span><div class="tabs vw">${[['cal', '학습 달력'], ['type', '유형 분석'], ['miss', '틀린 문제'], ['set', '설정']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${v === view}">${t}</button>`).join('')}</div></div>${{ cal: calView, type: typeView, miss: missView, set: setView }[view]()}</div>`);
  on('[data-v]', e => { view = e.dataset.v; parent(); }); on('[data-mon]', e => { const [y, m] = mon.split('-').map(Number); mon = day(new Date(y, m - 1 + +e.dataset.mon, 1)).slice(0, 7); again(); }); on('[data-day]', e => { pick = e.dataset.day; again(); if (innerWidth < 901) $('.dayb').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  on('[data-more]', e => solve(pk, { list: Array.from({ length: 5 }, () => ({ id: e.dataset.more, seed: newSeed(), max: st.set.max })), i: 0, tries: 0, wrong: [], sim: null, got: 0, first: 0 }));
  if (view === 'set') { netBox($('#net'));
  on('#chpin', () => { const b = $('#pinbox'), ask = () => pad4(b, '새 비밀번호 네 자리', w => { pad4(b, '한 번 더 눌러 주세요', w2 => { if (w2 !== w) { ask(); return ''; } st.set.pin = w; save(); again(); $('#pinbox').innerHTML = '<p class="moved">비밀번호를 바꿨어요. 이 태블릿에만 적용돼요.</p>'; return ''; }); return ''; }); ask(); b.scrollIntoView({ block: 'nearest' }); });
  on('#out', () => { const o = JSON.parse(JSON.stringify(st)); delete o.set.pin; const u = URL.createObjectURL(new Blob([JSON.stringify({ app: 'mathbook', saved: day(), data: o }, (x, v) => x === 'pic' ? null : v)], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = `mathbook-${day()}.json`; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); $('#mv').innerHTML = '<p class="moved">기록 파일을 저장했어요. 옮길 곳의 부모님 화면에서 ‘파일에서 가져오기’를 눌러 주세요.</p>'; });
  on('#in', () => $('#pick').click()); $('#pick').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let n = null; try { n = f.size < 2e7 ? clean(JSON.parse(await f.text())) : null; } catch (x) { } if (!$('#mv')) return;
    if (!n) { $('#mv').innerHTML = '<p class="moved">수학 공책 기록 파일이 아니에요. 다른 파일을 골라 주세요.</p>'; return; }
    $('#mv').innerHTML = `<div class="moved"><p>가져올 기록: ${IDS.map(k => `${KIDS[k].name} ${n.kids[k].pts}점`).join(', ')}<br>지금 이 기기의 기록(${IDS.map(k => `${KIDS[k].name} ${st.kids[k].pts}점`).join(', ')})은 지워지고 바뀌어요.</p><div class="row"><button class="go" id="yes">가져오기</button><button class="sub" id="nope">그만두기</button></div></div>`; $('#mv').scrollIntoView({ block: 'nearest' });
    on('#nope', () => { $('#mv').innerHTML = ''; }); on('#yes', () => { n.set.pin = st.set.pin; st = n; Sfx.on = st.set.snd !== 0; Sfx.penOn = st.set.pen !== 0; save(); home(); }); });
  }
  const again = () => { const y = scrollY; parent(); scrollTo(0, y); };
  on('.back', home); on('[data-p]', e => { pk = e.dataset.p; again(); }); on('[data-s]', e => { span = +e.dataset.s; again(); });
  const redo = k => { const d = st.kids[k].day; if (d && !d.i && !d.tries && !d.sim) st.kids[k].day = null; save(); again(); };
  on('[data-d]', e => { const k = e.dataset.k; st.set.n[k] = Math.min(40, Math.max(5, st.set.n[k] + +e.dataset.d)); redo(k); }); on('[data-snd]', e => { st.set.snd = +e.dataset.snd; Sfx.on = !!st.set.snd; save(); again(); Sfx.ok('yeonwoo'); }); on('[data-t]', e => { st.set.term = +e.dataset.t; redo('yeonwoo'); }); on('[data-x]', e => { st.set.max = +e.dataset.x; redo('rinwoo'); });
  app.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => { const b = d.querySelector('.d'); if (!d.open || b.innerHTML) return; const l = miss[+d.dataset.m], p = make(l[1], l[2], l[3]); b.innerHTML = `${p.f ? `<div class="fig">${p.f}</div>` : ''}<p>쓴 답 <span class="mine">${l[5].map(rich).join(', ')}</span></p><p>정답 <b>${showAns(p.a)}</b></p>${showAns(p.a) ? '' : p.a.opts[p.a.v]}<ol>${p.s.map(x => `<li>${rich(x)}</li>`).join('')}</ol>`; }));
}
newer().then(() => { settle(); home(); Net.start(k => st.kids[k], tidy); joining(); });
addEventListener('hashchange', joining);
/* 검사용 */ window.__mb = { get st() { return st; }, make, solve, save };
})();
