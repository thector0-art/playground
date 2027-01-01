/* 삼남매 수학 공책: 화면과 기록 */
(() => {
'use strict';
const { KIDS, INFO, make, sheet, same } = MathBook, { ITEMS, BASES, Stage, CAM } = Avatar;
const app = document.getElementById('app'), KEY = 'mathbook-v1', IDS = ['siwoo', 'yeonwoo', 'rinwoo'];
/* 점수: 하루 분량을 한 번에 다 맞히면 100점 안팎. 힌트를 보면 절반 */
const PT = { siwoo: 5, yeonwoo: 10, rinwoo: 10 }, BONUS = 20;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rich = s => String(s).replace(/\{(?:(\d+) )?(\d+)\/(\d+)\}/g, (_, w, n, d) => `${w || ''}<span class="fr"><i>${n}</i><i>${d}</i></span>`);
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const $ = s => app.querySelector(s), on = (s, f) => app.querySelectorAll(s).forEach(e => e.addEventListener('click', () => f(e)));
const ICO = { back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4L7 12l8 8"/></svg>', ear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/></svg>' };

/* ---------- 저장 ---------- */
const fresh = () => ({ v: 1, set: { n: { siwoo: 20, yeonwoo: 10, rinwoo: 10 }, r10: 1, term: 0, max: 10 }, kids: Object.fromEntries(IDS.map((k, i) => [k, { pts: 0, own: {}, look: { base: ['cat', 'dino', 'rabbit'][i] }, log: [], day: null, pic: null }])) });
let st; try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } if (!st || st.v !== 1) st = fresh();
function settle() {
/* 2026-12-31: 린우 하루 문제를 5개에서 10개로. 예전 분량이 저장된 기기도 한 번 바꾸고, 오늘 풀던 중이면 뒤에 더 붙인다 */
if (!st.set.r10) { st.set.r10 = 1; if (st.set.n.rinwoo < 10) { const o = st.set.n.rinwoo, D = st.kids.rinwoo.day; st.set.n.rinwoo = 10; if (D && D.i < D.list.length && (D.i || D.tries || D.sim)) D.list.push(...sheet('rinwoo', ['n'], 10 - o, (Math.random() * 4294967296) >>> 0, st.set.max).map(x => ({ ...x, max: st.set.max }))); } }
/* 2026-12-31: 아이마다 자기 사람 캐릭터를 처음 한 번 입혀 준다. 점수와 산 물건은 그대로 두고, 동물은 언제든 다시 고를 수 있다 */
for (const k of IDS) { const K = st.kids[k]; if (!K.me) { K.me = 1; K.look = { ...K.look, base: k }; K.pic = null; } }
}
/* 가져온 기록 파일은 아는 모양만 골라 쓴다. 기록 파일이 아니면 null */
function clean(f) {
  if (!f || f.app !== 'mathbook' || !f.data || f.data.v !== 1 || !f.data.kids) return null; const D = f.data, int = (v, a, b, d) => Number.isInteger(v) && v >= a && v <= b ? v : d, arr = v => Array.isArray(v) ? v : [], isDay = v => /^\d{4}-\d\d-\d\d$/.test(v), n = fresh(), S = D.set || {};
  for (const k of IDS) n.set.n[k] = int((S.n || {})[k], 5, 40, n.set.n[k]); n.set.term = int(S.term, 0, 2, 0); n.set.max = [5, 10, 20].includes(S.max) ? S.max : 10;
  const qs = (k, q) => q && INFO[q.id] && q.id.startsWith(k + '.') && Number.isInteger(q.seed) ? { id: q.id, seed: q.seed, max: int(q.max, 1, 100, 10) } : null, words = v => arr(v).slice(0, 9).map(x => String(x).replace(/[<>&"']/g, '').slice(0, 60));
  for (const k of IDS) { const o = D.kids[k], K = n.kids[k]; if (!o) return null; K.me = 1; K.pts = int(o.pts, 0, 1e7, 0); K.look = { base: k };
    for (const [c, v] of Object.entries(ITEMS)) for (const i in v.list) { if (o.own && o.own[c + '.' + i]) K.own[c + '.' + i] = 1; if (o.look && o.look[c] === i && K.own[c + '.' + i]) K.look[c] = i; } if (o.look && Object.hasOwn(BASES, o.look.base)) K.look.base = o.look.base;
    K.log = arr(o.log).slice(-3000).filter(l => Array.isArray(l) && isDay(l[0]) && qs(k, { id: l[1], seed: l[2] })).map(l => [l[0], l[1], l[2], int(l[3], 1, 100, 10), int(l[4], 0, 2, 0), words(l[5]), l[6] ? 1 : 0]);
    const d = o.day; if (d && isDay(d.date)) { const l = arr(d.list).map(q => qs(k, q)); if (l.length && l.length <= 60 && l.every(Boolean)) K.day = { date: d.date, rev: int(d.rev, 0, 9, 2), list: l, i: int(d.i, 0, l.length, 0), tries: int(d.tries, 0, 1, 0), wrong: arr(d.wrong).filter(Number.isInteger), sim: qs(k, d.sim), got: int(d.got, 0, 1e5, 0), first: int(d.first, 0, 60, 0), bonus: d.bonus ? 1 : 0, gave: words(d.gave) }; } }
  return n;
}
/* 브라우저는 localStorage를 늦게 디스크에 써서, 앱을 갑자기 끄면 방금 푼 것이 빠질 수 있다. 그래서 IndexedDB에도 바로 적고, 켤 때 더 새로운 쪽을 쓴다 */
const box = new Promise(ok => { try { const q = indexedDB.open('mathbook', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch (e) { ok(null); } });
const keep = s => box.then(b => { try { if (b) b.transaction('s', 'readwrite').objectStore('s').put(s, KEY); } catch (e) { } });
const newer = () => Promise.race([new Promise(r => setTimeout(r, 2500)), box.then(b => b && new Promise(ok => { try { const q = b.transaction('s').objectStore('s').get(KEY); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); } catch (e) { ok(null); } }))]).then(s => { try { const o = JSON.parse(s || 'null'); if (o && o.v === 1 && o.at > (st.at || 0)) st = o; } catch (e) { } });
const save = () => { st.at = Date.now(); keep(JSON.stringify(st)); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { for (const k of IDS) st.kids[k].log = st.kids[k].log.slice(-800); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e2) { } } };
const unitsOf = k => KIDS[k].units.filter(u => k !== 'yeonwoo' || !st.set.term || !u[2] || u[2] === st.set.term).map(u => u[0]);
const newSeed = () => (Math.random() * 4294967296) >>> 0;
/* 연우는 여러 단원을 섞을 때 열 문제 중 셋은 곱하기 (둘은 두 자리 × 한 자리, 하나는 2~5단) */
function pickList(k, units, n) { if (k !== 'yeonwoo' || units.length < 2) return sheet(k, units, n, newSeed(), st.set.max); const m = Math.ceil(n * .3), two = Math.ceil(m / 2), q = (u, c) => c ? sheet(k, [u], c, newSeed(), 0) : [], l = sheet(k, units.filter(u => u[0] !== 'c'), n - m, newSeed(), 0), a = q('c2', two), b = q('c1', m - two), gap = n / m; for (let i = 0; i < m; i++) l.splice(Math.min(l.length, Math.floor(i * gap + Math.random() * (gap - 1))), 0, i % 2 ? b.pop() : a.pop()); return l; }
const newSheet = (k, units, n) => ({ list: pickList(k, units, n).map(x => ({ ...x, max: st.set.max })), i: 0, tries: 0, wrong: [], sim: null, got: 0, first: 0 });
function today(k) { const K = st.kids[k], d = day(); if (!K.day || K.day.date !== d || (K.day.i === 0 && !K.day.tries && !K.day.sim && (K.day.list.length !== st.set.n[k] || K.day.rev !== 2))) { K.day = { date: d, rev: 2, ...newSheet(k, unitsOf(k), st.set.n[k]) }; save(); } return K.day; }

/* ---------- 읽어 주기 ---------- */
const syn = window.speechSynthesis; let voice = null;
function pickVoice() { if (!syn) return; const v = syn.getVoices().filter(x => /^ko/i.test(x.lang)); voice = v.find(x => /google/i.test(x.name)) || v[0] || null; }
if (syn) { pickVoice(); try { syn.addEventListener('voiceschanged', pickVoice); } catch (e) { } }
function speak(t) { if (!syn) return; syn.cancel(); String(t).replace(/<[^>]+>/g, '').replace(/\((\d)\)/g, ' $1').replace(/[‘’]/g, '').replace(/−/g, ' 빼기 ').replace(/×/g, ' 곱하기 ').replace(/\+/g, ' 더하기 ').replace(/=/g, ' 은 ').split(/(?<=[.?!])\s+/).forEach(p => { if (!p.trim()) return; const u = new SpeechSynthesisUtterance(p); u.lang = 'ko-KR'; if (voice) u.voice = voice; u.rate = .9; syn.speak(u); }); }
const hush = () => { if (syn) syn.cancel(); };

/* ---------- 캐릭터 사진 ---------- */
let shots = null, shotsBad = false;
function camera() { if (!shots && !shotsBad) { try { shots = new Stage(document.createElement('canvas')); } catch (e) { shotsBad = true; } } return shots; }
const picKey = k => 'p7' + JSON.stringify(st.kids[k].look);
const spot = look => { const K = { look }, hu = People.is(look.base); return hu ? (e => ({ p: [0, 1.6 + e / 2, 5.9 + e * 2.1], l: [0, 1.32 + e / 2, 0], yaw: .2 }))((({ wizard: .3, party: .2, beanie: .1, crown: .1, straw: .05 })[K.look.hat] || 0) + { siwoo: .1, yeonwoo: -.05, rinwoo: -.05 }[K.look.base]) : { p: [0, 1.75, 7.2], l: [0, 1.36, 0], yaw: .16 }; };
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
function screen(html, cls) { hush(); if (stop) { stop(); stop = null; } app.className = cls || ''; app.innerHTML = html; scrollTo(0, 0); }
const topbar = (t, extra) => `<header class="top"><button class="back" aria-label="뒤로">${ICO.back}</button><h1>${t}</h1>${extra || ''}</header>`;

/* ---------- 처음 ---------- */
function home() {
  screen(`<div class="home">${IDS.map(k => { const d = today(k), n = d.list.length, end = d.i >= n; return `<button class="band ${k}" data-go="${k}">${Scene.of(k)}<b>${KIDS[k].name}</b><span class="lv">${KIDS[k].level}</span><span class="pic">${pic(k)}</span><span class="foot">${end ? '오늘 문제를 다 풀었어요' : d.i ? `오늘 ${n}문제 중 ${d.i}문제 풀었어요` : `오늘 ${n}문제`}<span class="bar" style="display:block"><i style="width:${d.i / n * 100}%"></i></span></span></button>`; }).join('')}<button class="par">부모님 화면</button></div>`);
  on('[data-go]', e => kid(e.dataset.go)); on('.par', () => parent()); fillPics();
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
  const cur = s.sim || s.list[s.i], p = make(cur.id, cur.seed, cur.max), a = p.a;
  let phase = 'ask', val = { w: '', n: '', d: '', v: '' }, f = a.t === 'frac' ? 'n' : 'v', sel = -1;
  screen(`<div class="solve ${young ? 'young' : ''} ${young && a.t === 'pick' ? 'wide' : ''}">${Scene.of(k)}<header class="top"><button class="back" aria-label="그만하고 나가기">${ICO.back}</button><div class="prog" role="progressbar" aria-label="푼 문제" aria-valuemin="0" aria-valuemax="${s.list.length}" aria-valuenow="${s.i}"><i style="width:${s.i / s.list.length * 100}%"></i><span class="mk" style="left:${s.i / s.list.length * 100}%">${Scene.mark[k]}</span><span class="goal">${Scene.goal[k]}</span></div><b class="cnt">${s.i + 1} / ${s.list.length}</b></header><div class="buddy"></div><p class="bubble" aria-hidden="true"></p>
<div class="sheet"><section class="work"><div class="q"><div class="no"><span>${s.i + 1}</span></div><div>${s.sim ? '<span class="simi">비슷한 문제</span>' : ''}<h1 class="qt ${p.e ? 'e' : ''}">${rich(p.q)}</h1></div>${young ? `<button class="hear">${ICO.ear}듣기</button>` : ''}</div>${p.f ? `<div class="fig">${p.f}</div>` : p.hear ? `<div class="fig">${syn ? `<button class="hear" style="font-size:30px;padding:26px 40px">${ICO.ear}소리 듣기</button>` : `<div class="words">${p.hear}</div>`}</div>` : ''}<div id="note" aria-live="polite"></div>${young ? '' : `<div class="pad0"><canvas aria-label="손글씨 풀이칸"></canvas><span class="hintt">여기에 풀이를 써 보세요</span><div class="tools"><button data-t="pen" aria-pressed="true">연필</button><button data-t="era" aria-pressed="false">지우개</button><button data-t="undo">되돌리기</button><button data-t="clear">모두 지우기</button></div></div>`}</section><section class="side" id="side"></section></div></div>`, k);
  const read = () => speak(p.say || p.q.replace('□', '몇'));
  on('.back', () => kid(k)); on('.hear', read); if (!young) stop = scratch($('.pad0'));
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
  function key(x) { if (phase !== 'ask') return; if (x === 'B') val[f] = val[f].slice(0, -1); else if (x === 'C') val[f] = ''; else if (x === 'N') f = { w: 'n', n: 'd', d: 'w' }[f]; else if (x === '.') { if (!val.v.includes('.')) val.v = (val.v || '0') + '.'; } else if (val[f].replace('.', '').length < (a.t === 'frac' ? 4 : young ? 3 : 7)) val[f] = (val[f] === '0' ? '' : val[f]) + x; draw(); }
  const kb = e => { if (a.t === 'pick' || e.ctrlKey || e.metaKey) return; if (/^\d$/.test(e.key)) key(e.key); else if (e.key === '.' && a.t !== 'frac' && !young) key('.'); else if (e.key === 'Backspace') key('B'); else if (e.key === '/' && a.t === 'frac') { e.preventDefault(); f = 'd'; draw(); } };
  addEventListener('keydown', kb); { const old = stop; stop = () => { removeEventListener('keydown', kb); if (old) old(); }; }
  function log(r) { K.log.push([day(), cur.id, cur.seed, cur.max, r, s.gave || [], s.sim ? 1 : 0]); if (K.log.length > 3000) K.log.splice(0, K.log.length - 3000); s.gave = []; }
  function check() {
    if (phase !== 'ask' || !ready()) return;
    if (same(given(), a)) { phase = 'end'; const g = s.sim || s.tries ? Math.ceil(PT[k] / 2) : PT[k]; if (!s.sim && !s.tries) s.first++; log(s.tries ? 1 : 0); s.got += g; K.pts += g; next(); $('.no').insertAdjacentHTML('beforeend', CIRCLE); result(1); pal2.ok(); }
    else { (s.gave = s.gave || []).push(givenText()); if (a.t === 'pick') s.wrong.push(sel);
      if (!s.tries) { s.tries = 1; save(); pal2.hint(); val = { w: '', n: '', d: '', v: '' }; f = a.t === 'frac' ? 'n' : 'v'; sel = -1; note(); ask(); $('#note').scrollIntoView({ block: 'nearest' }); if (young) speak('다시 한번 풀어 보세요. ' + p.hint); }
      else { phase = 'end'; log(2); const wasSim = !!s.sim; if (wasSim) next(); else { let q, t = 0; do { q = { id: cur.id, seed: newSeed(), max: cur.max }; } while (make(q.id, q.seed, q.max).q + (make(q.id, q.seed, q.max).f || '') === p.q + (p.f || '') && ++t < 20); s.sim = q; s.tries = 0; s.wrong = []; } save(); $('.no').insertAdjacentHTML('beforeend', SLASH); result(0, wasSim); pal2.no(); } }
  }
  function next() { s.i++; s.tries = 0; s.wrong = []; s.sim = null; if (daily && s.i >= s.list.length && !s.bonus) { s.bonus = 1; s.got += BONUS; K.pts += BONUS; } save(); }
  function result(ok, wasSim) {
    $('#note').innerHTML = ''; const an = showAns(a), steps = `<ol>${p.s.map(x => `<li>${rich(x)}</li>`).join('')}</ol>`, last = s.i >= s.list.length;
    $('#side').innerHTML = `<div class="res" aria-live="polite"><h2 class="${ok ? 'y' : ''}">${ok ? '맞았어요' : '풀이를 같이 볼까요?'}</h2>${an ? `<p class="a">답 ${an}</p>` : a.t === 'pick' ? `<div class="opts fig2" style="grid-template-columns:1fr;margin:8px 0 12px"><button class="ok" disabled aria-label="정답 그림">${a.opts[a.v]}</button></div>` : ''}${steps}</div><button class="go" id="nx">${ok || wasSim ? (last ? '다 풀었어요' : '다음 문제') : '비슷한 문제 풀기'}</button>`;
    on('#nx', () => solve(k, s, daily)); $('#nx').focus({ preventScroll: true }); if (matchMedia('(orientation:portrait)').matches) $('#side').scrollIntoView({ block: 'nearest' }); if (young) speak(ok ? '맞았어요.' : p.s.join(' '));
  }
  ask(); note(); if (young) read();
}
/* 손글씨 풀이칸: 펜을 쓰면 손바닥 터치는 무시한다 */
function scratch(box) {
  const c = box.querySelector('canvas'), x = c.getContext('2d'), tip = box.querySelector('.hintt'); let lines = [], cur = null, tool = 'pen', pen = false, id = null;
  const paint = () => { const r = Math.min(devicePixelRatio || 1, 2); c.width = c.clientWidth * r; c.height = c.clientHeight * r; x.scale(r, r); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#26314a'; x.lineWidth = 2.8; lines.forEach(stroke); tip.hidden = lines.length > 0; };
  const stroke = l => { x.beginPath(); x.moveTo(...l[0]); for (let i = 1; i < l.length - 1; i++) x.quadraticCurveTo(...l[i], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2); x.lineTo(...l[l.length - 1]); x.stroke(); };
  const pos = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const erase = q => { const n = lines.length; lines = lines.filter(l => !l.some(z => Math.hypot(z[0] - q[0], z[1] - q[1]) < 16)); if (lines.length !== n) paint(); };
  c.addEventListener('pointerdown', e => { if (e.pointerType === 'pen') { if (!pen) { pen = true; } } else if (pen && e.pointerType === 'touch') return; if (id !== null && e.pointerType !== 'pen') return; id = e.pointerId; try { c.setPointerCapture(id); } catch (z) { } const q = pos(e); if (tool === 'era') erase(q); else { cur = [q, [q[0] + .1, q[1]]]; lines.push(cur); tip.hidden = true; stroke(cur); } });
  c.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const es = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const v of es.length ? es : [e]) { const q = pos(v); if (tool === 'era') erase(q); else if (cur) { cur.push(q); stroke(cur.slice(-3)); } } });
  const up = e => { if (e.pointerId === id) { id = null; if (cur) { cur = null; paint(); } } }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  box.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { const t = b.dataset.t; if (t === 'undo') { lines.pop(); paint(); } else if (t === 'clear') { lines = []; paint(); } else { tool = t; box.querySelectorAll('[aria-pressed]').forEach(o => o.setAttribute('aria-pressed', o === b)); } }));
  const ro = new ResizeObserver(paint); ro.observe(c); return () => ro.disconnect();
}
/* ---------- 다 풀었을 때 ---------- */
function finish(k, s, daily) {
  screen(topbar(KIDS[k].name, `<span class="sp"></span><span class="pt">${st.kids[k].pts}점</span>`) + `<div class="done"><div class="l">${Scene.of(k)}${pic(k)}</div><div class="r"><h2>${daily ? '오늘 문제를 다 풀었어요' : `${s.list.length}문제를 다 풀었어요`}</h2><p class="n">${s.list.length}문제 중 ${s.first}문제를 한 번에 맞혔어요.</p><p class="plus">${s.got}점을 모았어요</p><div class="row"><button class="go" id="room">캐릭터 꾸미기</button><button class="sub" id="end">마치기</button></div></div></div>`, k);
  on('.back,#end', () => kid(k)); on('#room', () => room(k)); fillPics(); if (k !== 'siwoo') speak(`다 풀었어요. ${s.got}점을 모았어요.`);
}
/* ---------- 캐릭터 꾸미기 ---------- */
const thumbs = {};
function room(k) {
  const K = st.kids[k]; let cat = 'base', tryIt = null, live = true, job = 0;
  screen(`<div class="room">${topbar('캐릭터 꾸미기', '<span class="sp"></span><span class="pt" id="pts"></span>')}<div class="in"><div class="stage"><canvas aria-label="3D 캐릭터. 옆으로 밀면 돌아가요"></canvas></div><div class="shop"><div class="cats">${[['base', '캐릭터'], ...Object.entries(ITEMS).map(([c, v]) => [c, v.name])].map(([c, n]) => `<button data-c="${c}">${n}</button>`).join('')}</div><div class="grid"></div><div class="buy" aria-live="polite"></div></div></div></div>`, k);
  on('.back', () => kid(k)); let S; const cv = $('.stage canvas');
  try { S = new Stage(cv); } catch (e) { $('.stage').innerHTML = '<p style="padding:30px">이 기기에서는 3D를 볼 수 없어요.</p>'; }
  const look = () => tryIt ? { ...K.look, [cat]: tryIt } : K.look, wear = () => S && S.show(look());
  if (S) { wear(); const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; if (w && h) S.size(w, h); }; fit(); const ro = new ResizeObserver(fit); ro.observe(cv); let last = performance.now(), drag = null;
    const loop = t => { if (!live) return; requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; if (drag === null) S.yaw *= Math.pow(.25, dt); S.frame(dt); }; requestAnimationFrame(loop);
    let mv = 0, back = cat; cv.addEventListener('pointerdown', e => { drag = e.clientX; mv = 0; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (drag !== null) { const d = e.clientX - drag; mv += Math.abs(d); S.yaw += d * .012; drag = e.clientX; } }); const up = () => { if (drag !== null && mv < 8) S.hello(); drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => drag = null);
    stop = () => { live = false; S.dead = true; ro.disconnect(); S.show(K.look); S.r.dispose(); S.r.forceContextLoss(); }; }
  const has = (c, i) => K.own[c + '.' + i];
  function list() {
    $('#pts').textContent = K.pts + '점'; app.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === cat));
    const items = cat === 'base' ? [[k, KIDS[k].name, 0], ...Object.entries(BASES).map(([i, v]) => [i, v.name, 0])] : Object.entries(ITEMS[cat].list).map(([i, v]) => [i, v[0], v[1]]); const g = $('.grid');
    g.innerHTML = items.map(([i, n, c]) => { const w = K.look[cat] === i, o = cat === 'base' || has(cat, i), t = thumbs[`${K.look.base}.${cat}.${i}`]; return `<button class="it ${w ? 'on' : ''} ${tryIt === i ? 'try' : ''}" data-i="${i}">${t ? `<img alt="" src="${t}">` : `<span class="ph" data-ph="${i}"></span>`}${n}<em>${w ? '하고 있어요' : o ? '내 것' : c + '점'}</em></button>`; }).join('');
    on('[data-i]', e => { const i = e.dataset.i; if (cat === 'base') { K.look.base = i; tryIt = null; save(); } else if (has(cat, i)) { tryIt = null; if (K.look[cat] === i) delete K.look[cat]; else K.look[cat] = i; save(); } else tryIt = tryIt === i ? null : i; if (S) { S.hello(); if (cat === 'back' || i === 'cape') S.yaw = Math.PI * .85; } wear(); list(); });
    const it = tryIt && ITEMS[cat].list[tryIt], b = $('.buy'); b.innerHTML = it ? `<p>${it[0]} ${it[1]}점${K.pts < it[1] ? `<br><span style="color:var(--soft)">${it[1] - K.pts}점 더 모으면 살 수 있어요</span>` : ''}</p><button class="go" id="get" ${K.pts < it[1] ? 'disabled' : ''}>사기</button>` : '<p style="color:var(--soft)">눌러서 먼저 입어 볼 수 있어요</p>';
    on('#get', () => { K.pts -= it[1]; K.own[cat + '.' + tryIt] = 1; K.look[cat] = tryIt; tryIt = null; save(); wear(); if (S) S.hello(); list(); });
    const my = ++job, base = K.look.base, todo = items.filter(([i]) => !thumbs[`${base}.${cat}.${i}`]), cc = cat; const one = async () => { if (!live || my !== job || !todo.length) return; const [i] = todo.shift(), c = camera(), bb = cc === 'base' ? i : base; if (!c) return; try { await Avatar.prep(bb); } catch (e) { return; } if (!live || my !== job) return; const u = c.shot(cc === 'base' ? { base: i } : { base, [cc]: i }, 220, 220, Avatar.cam(bb, cc)); thumbs[`${base}.${cc}.${i}`] = u; const ph = g.querySelector(`[data-ph="${i}"]`); if (ph) { const im = new Image(); im.alt = ''; im.src = u; ph.replaceWith(im); } setTimeout(one, 16); }; setTimeout(one, 40);
  }
  on('[data-c]', e => { if (tryIt) { tryIt = null; wear(); } cat = e.dataset.c; list(); }); list();
  if (!stop) stop = () => { live = false; };
}
/* ---------- 부모님 화면 ---------- */
let pk = 'siwoo', span = 7;
function parent() {
  const from = span ? day(new Date(Date.now() - (span - 1) * 864e5)) : '', all = st.kids[pk].log.filter(l => l[0] >= from), main = all.filter(l => !l[6]), n = main.length, first = main.filter(l => l[4] === 0).length, pc = (a, b) => b ? Math.round(a / b * 100) : 0;
  const us = KIDS[pk].units.map(u => { const r = main.filter(l => l[1].split('.')[1] === u[0]); return [u[1] + (u[2] ? ` · ${u[2]}학기` : ''), r.length, r.filter(l => l[4] === 0).length]; });
  const kinds = {}; main.forEach(l => { const o = kinds[l[1]] = kinds[l[1]] || [0, 0]; o[0]++; if (l[4]) o[1]++; }); const weak = Object.entries(kinds).filter(([, v]) => v[1]).sort((a, b) => b[1][1] - a[1][1] || b[1][1] / b[1][0] - a[1][1] / a[1][0]).slice(0, 5);
  const miss = all.filter(l => l[4] > 0).reverse().slice(0, 40), num = x => x.slice(5).replace('-', '월 ').replace(/^0/, '').replace(' 0', ' ') + '일';
  screen(topbar('부모님 화면') + `<div class="par2 ${pk}"><div class="tabs">${IDS.map(k => `<button data-p="${k}" aria-pressed="${k === pk}">${KIDS[k].name}</button>`).join('')}<span class="sp"></span>${[[7, '최근 7일'], [30, '30일'], [0, '전체']].map(([d, t]) => `<button data-s="${d}" aria-pressed="${d === span}">${t}</button>`).join('')}</div>
<div class="nums"><div><b>${n}</b><span>푼 문제</span></div><div><b>${n ? pc(first, n) + '%' : '-'}</b><span>한 번에 맞힘</span></div><div><b>${main.filter(l => l[4] === 1).length}</b><span>힌트 보고 맞힘</span></div><div><b>${new Set(all.map(l => l[0])).size}</b><span>공부한 날</span></div></div>
<h2>단원별 정답률</h2><div class="ub">${us.map(([t, c, r]) => `<span>${t}</span><div class="t"><i style="width:${pc(r, c)}%"></i></div><em>${c ? `<b>${pc(r, c)}%</b> (${r}/${c})` : '아직 없음'}</em>`).join('')}</div><p class="none">힌트 없이 한 번에 맞힌 비율이에요. 비슷한 문제는 세지 않아요.</p>
<h2>자주 틀리는 유형</h2>${weak.length ? `<ol class="rank">${weak.map(([id, v]) => `<li><span>${INFO[id][0]}</span><b>${v[0]}번 중 ${v[1]}번</b></li>`).join('')}</ol>` : '<p class="none">아직 틀린 유형이 없어요.</p>'}
<h2>틀린 문제</h2>${miss.length ? miss.map((l, i) => `<details data-m="${i}"><summary><span>${rich(make(l[1], l[2], l[3]).q)}</span><em>${num(l[0])} · ${l[4] === 1 ? '힌트 보고 맞힘' : '두 번 틀림'}</em></summary><div class="d"></div></details>`).join('') : '<p class="none">아직 틀린 문제가 없어요.</p>'}
<h2>하루 문제 수와 범위</h2><div class="set">${IDS.map(k => `<span>${KIDS[k].name} 하루 문제 수</span><div class="step"><button data-d="-5" data-k="${k}" aria-label="${KIDS[k].name} 5문제 줄이기">−</button><b>${st.set.n[k]}문제</b><button data-d="5" data-k="${k}" aria-label="${KIDS[k].name} 5문제 늘리기">+</button></div>`).join('')}<span>연우 단원 범위</span><div class="tabs">${[[1, '1학기'], [2, '2학기'], [0, '모두']].map(([v, t]) => `<button data-t="${v}" aria-pressed="${st.set.term === v}">${t}</button>`).join('')}</div><span>린우 숫자 범위</span><div class="tabs">${[5, 10, 20].map(v => `<button data-x="${v}" aria-pressed="${st.set.max === v}">${v}까지</button>`).join('')}</div></div><p class="none">이미 풀기 시작한 날은 다음 날부터 바뀐 내용으로 나와요. 기록은 이 태블릿에만 저장돼요.</p>
<h2>기록 옮기기</h2><p class="none">점수, 산 물건, 푼 기록을 파일로 저장해서 다른 태블릿이나 설치한 앱으로 옮길 수 있어요. 파일은 다운로드 폴더에 저장돼요.</p><div class="row"><button class="sub" id="out">파일로 저장하기</button><button class="sub" id="in">파일에서 가져오기</button><input type="file" id="pick" accept=".json,application/json" hidden></div><div id="mv" aria-live="polite"></div></div>`);
  on('#out', () => { const o = JSON.parse(JSON.stringify(st)), u = URL.createObjectURL(new Blob([JSON.stringify({ app: 'mathbook', saved: day(), data: o }, (x, v) => x === 'pic' ? null : v)], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = `mathbook-${day()}.json`; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); $('#mv').innerHTML = '<p class="moved">기록 파일을 저장했어요. 옮길 곳의 부모님 화면에서 ‘파일에서 가져오기’를 눌러 주세요.</p>'; });
  on('#in', () => $('#pick').click()); $('#pick').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let n = null; try { n = f.size < 2e7 ? clean(JSON.parse(await f.text())) : null; } catch (x) { } if (!$('#mv')) return;
    if (!n) { $('#mv').innerHTML = '<p class="moved">수학 공책 기록 파일이 아니에요. 다른 파일을 골라 주세요.</p>'; return; }
    $('#mv').innerHTML = `<div class="moved"><p>가져올 기록: ${IDS.map(k => `${KIDS[k].name} ${n.kids[k].pts}점`).join(', ')}<br>지금 이 기기의 기록(${IDS.map(k => `${KIDS[k].name} ${st.kids[k].pts}점`).join(', ')})은 지워지고 바뀌어요.</p><div class="row"><button class="go" id="yes">가져오기</button><button class="sub" id="nope">그만두기</button></div></div>`; $('#mv').scrollIntoView({ block: 'nearest' });
    on('#nope', () => { $('#mv').innerHTML = ''; }); on('#yes', () => { st = n; save(); home(); }); });
  const again = () => { const y = scrollY; parent(); scrollTo(0, y); };
  on('.back', home); on('[data-p]', e => { pk = e.dataset.p; parent(); }); on('[data-s]', e => { span = +e.dataset.s; again(); });
  const redo = k => { const d = st.kids[k].day; if (d && !d.i && !d.tries && !d.sim) st.kids[k].day = null; save(); again(); };
  on('[data-d]', e => { const k = e.dataset.k; st.set.n[k] = Math.min(40, Math.max(5, st.set.n[k] + +e.dataset.d)); redo(k); }); on('[data-t]', e => { st.set.term = +e.dataset.t; redo('yeonwoo'); }); on('[data-x]', e => { st.set.max = +e.dataset.x; redo('rinwoo'); });
  app.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => { const b = d.querySelector('.d'); if (!d.open || b.innerHTML) return; const l = miss[+d.dataset.m], p = make(l[1], l[2], l[3]); b.innerHTML = `${p.f ? `<div class="fig">${p.f}</div>` : ''}<p>쓴 답 <span class="mine">${l[5].map(rich).join(', ')}</span></p><p>정답 <b>${showAns(p.a)}</b></p>${showAns(p.a) ? '' : p.a.opts[p.a.v]}<ol>${p.s.map(x => `<li>${rich(x)}</li>`).join('')}</ol>`; }));
}
newer().then(() => { settle(); home(); });
/* 검사용 */ window.__mb = { get st() { return st; }, make, solve, save };
})();
