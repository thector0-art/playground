// 아이별 문제와 읽어 주기 (우주 점프맵의 문제 은행과 읽어 주기 방식을 가져와 국어를 더함)
(() => {
'use strict';
let stage = 1;
const Quiz = window.Quiz = { sound: true, current: null };
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickOne = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const fmtN = n => n.toLocaleString('ko-KR');
const frac = (n, d) => `<span class="fr"><i>${n}</i><i>${d}</i></span>`;
const fmtH = h => String(+(h / 100).toFixed(2));            // 100분의 몇 → 소수 글자 (106 → "1.06")
// 정답 근처의 틀린 답을 섞어 보기 n개 만들기 (겹치지 않게)
function nearChoices(ans, n, steps, min = 0, max = Infinity) {
  const s = new Set([ans]); let guard = 0;
  while (s.size < n && guard++ < 300) { const v = ans + pickOne(steps) * (Math.random() < 0.5 ? -1 : 1); if (v >= min && v <= max) s.add(v); }
  for (let k = 1; s.size < n && k < 100; k++) { if (ans + k <= max) s.add(ans + k); if (s.size < n && ans - k >= min) s.add(ans - k); }
  return shuffle([...s]);
}
const EMO = ['🍎', '🍓', '⭐', '🐟', '🎈', '🚗', '🐥', '🍪', '🌸', '⚽'];

// 6살(유치원): 세기, 10까지 더하기·빼기, 크기 비교, 다음 수, 모양
function quizK6() {
  const big = stage <= 3 ? 5 : 10;   // 앞 스테이지는 5까지, 뒤는 10까지
  const e = pickOne(EMO), kind = ri(0, 5);
  if (kind === 0) { const n = ri(2, big); return { q: '모두 몇 개일까요?', pic: e.repeat(n), ans: n, ch: nearChoices(n, 3, [1, 2], 1, 10) }; }
  if (kind === 1) { const a = ri(1, big - 1), b = ri(1, big - a); return { q: `${a} + ${b} = ?`, pic: `${e.repeat(a)} ➕ ${e.repeat(b)}`, ans: a + b, ch: nearChoices(a + b, 3, [1, 2], 1, 10) }; }
  if (kind === 2) { const a = ri(2, big), b = ri(1, a - 1); return { q: `${a} - ${b} = ?`, pic: e.repeat(a - b) + '❌'.repeat(b), ans: a - b, ch: nearChoices(a - b, 3, [1, 2], 0, 10) }; }
  if (kind === 3) { const a = ri(1, 10); let b; do b = ri(1, 10); while (b === a); return { q: '더 큰 수는 어느 것일까요?', pic: '', ans: Math.max(a, b), ch: [a, b] }; }
  if (kind === 4) { const s = ri(1, big <= 5 ? 3 : 7); return { q: `${s}, ${s + 1}, ${s + 2}, 다음 수는?`, pic: '', ans: s + 3, ch: nearChoices(s + 3, 3, [1, 2], 1, 12) }; }
  return shapeQuiz(4);
}
// 모양 고르기 (보기 n개)
function shapeQuiz(n) {
  const shp = (c, col) => `<span style="color:${col};font-size:1.5em;line-height:1">${c}</span>`;
  const SH = shuffle([['동그라미는', shp('●', '#ff4d6d')], ['세모는', shp('▲', '#3d8be8')], ['네모는', shp('■', '#17b07a')], ['별은', shp('★', '#ff9d00')]]).slice(0, n), t = pickOne(SH);
  return { q: `${t[0]} 어느 것일까요?`, pic: '', ans: t[1], ch: SH.map(x => x[1]) };
}
const CLK = ['🕛', '🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚'];
const HALF = ['🕧', '🕜', '🕝', '🕞', '🕟', '🕠', '🕡', '🕢', '🕣', '🕤', '🕥', '🕦'];
// 연우(초등 1~2학년 수준): 곱하기와 다른 셈을 번갈아 낸다
let mulTurn = ri(0, 1);
const groupPic = (e, g, n) => Array(n).fill(Array(g).fill(e).join('\u2060')).join('  ');   // 한 묶음은 줄이 바뀌어도 떨어지지 않게
// 간단한 곱하기: 묶어 세기, 그림 보고 곱하기, 2~5단, 같은 수 더하기, 생활 속 곱하기
function mulQuiz() {
  const e = pickOne(EMO), kind = ri(0, 4), g = ri(2, 5), n = ri(2, 4);
  if (kind === 0) return { q: `${g}개씩 ${n}묶음은 모두 몇 개일까요?`, pic: groupPic(e, g, n), ans: g * n, ch: nearChoices(g * n, 3, [g, 1, 2], 1) };
  if (kind === 1) return { q: `${g} × ${n} = ?<br><small style="font-size:.5em">(${g}개씩 ${n}묶음)</small>`, pic: groupPic(e, g, n), ans: g * n, ch: nearChoices(g * n, 3, [g, 1, 2], 1) };
  if (kind === 2) { const b = ri(2, 9); return { q: `${g} × ${b} = ?`, pic: '', ans: g * b, ch: nearChoices(g * b, 3, [g, 1, 2], 1) }; }
  if (kind === 3) return { q: `${Array(n).fill(g).join(' + ')} = ${g} × □<br><small style="font-size:.5em">(□에 알맞은 수는?)</small>`, pic: '', ans: n, ch: nearChoices(n, 3, [1, 2], 1, 9) };
  const [w, k, p] = pickOne([['두발자전거 #대의 바퀴는', 2, '🚲'], ['세발자전거 #대의 바퀴는', 3, ''], ['강아지 #마리의 다리는', 4, '🐶'], ['자동차 #대의 바퀴는', 4, '🚗'], ['오리 #마리의 다리는', 2, '🦆'], ['한 봉지에 5개씩 든 귤 #봉지는', 5, '🍊']]), m = ri(2, 5);
  return { q: `${w.replace('#', m)} 모두 몇 개일까요?`, pic: p.repeat(m), ans: k * m, ch: nearChoices(k * m, 3, [k, 1, 2], 1) };
}
function quizK7() {
  if (mulTurn++ % 2 === 0) return mulQuiz();
  const kind = ri(0, 9);
  if (kind === 0) { const a = ri(12, 59), b = ri(3, 9); return { q: `${a} + ${b} = ?`, pic: '', ans: a + b, ch: nearChoices(a + b, 3, [1, 2, 10], 1) }; }
  if (kind === 1) { const a = ri(21, 60), b = ri(3, 9); return { q: `${a} - ${b} = ?`, pic: '', ans: a - b, ch: nearChoices(a - b, 3, [1, 2, 10], 0) }; }
  if (kind === 2) { const a = ri(1, 5) * 10 + ri(0, 5), b = ri(1, 4) * 10 + ri(0, 4); return { q: `${a} + ${b} = ?`, pic: '', ans: a + b, ch: nearChoices(a + b, 3, [1, 10], 1) }; }
  if (kind === 3) { const a = ri(6, 17); return { q: `${a} + □ = 20<br><small style="font-size:.5em">(□에 알맞은 수는?)</small>`, pic: '', ans: 20 - a, ch: nearChoices(20 - a, 3, [1, 2], 1) }; }
  if (kind === 4) { const a = ri(3, 9), b = ri(2, 9), c = ri(2, 9), s = a + b + c; return { q: `${a} + ${b} + ${c} = ?`, pic: '', ans: s, ch: nearChoices(s, 3, [1, 2, 3], 1) }; }
  if (kind === 5) { const s = new Set(); while (s.size < 3) s.add(ri(21, 99)); const v = [...s], big = Math.random() < 0.5;
    return { q: big ? '가장 큰 수는 어느 것일까요?' : '가장 작은 수는 어느 것일까요?', pic: '', ans: big ? Math.max(...v) : Math.min(...v), ch: v }; }
  if (kind === 6) { const st = pickOne([2, 3, 4, 5, 10]), s0 = st * ri(1, 5), ans = s0 + 3 * st;
    return { q: `${s0}, ${s0 + st}, ${s0 + 2 * st}, □ ← 다음 수는?`, pic: '', ans, ch: nearChoices(ans, 3, [1, 2, st], 1) }; }
  if (kind === 7) { const h = ri(1, 12), o = h % 12 + 1, half = Math.random() < 0.7;
    return { q: '몇 시 몇 분일까요?', pic: (half ? HALF : CLK)[h % 12], ans: half ? `${h}시 30분` : `${h}시`, ch: shuffle([`${h}시`, `${h}시 30분`, half ? `${o}시 30분` : `${o}시`]) }; }
  if (kind === 8) { const even = Math.random() < 0.5, pick = ev => { let v; do v = ri(5, 40); while ((v % 2 === 0) !== ev); return v; }, a = pick(even), s = new Set([a]); while (s.size < 3) s.add(pick(!even));
    return { q: even ? '둘씩 짝을 지으면 남는 것이 없는 수, 짝수는?' : '둘씩 짝을 지으면 하나가 남는 수, 홀수는?', pic: '', ans: a, ch: shuffle([...s]) }; }
  const a = ri(13, 25), b = ri(4, 9); return { q: `사탕이 ${a}개 있었는데 ${b}개를 먹었어요.<br>남은 사탕은 몇 개일까요?`, pic: '🍬', ans: a - b, ch: nearChoices(a - b, 3, [1, 2], 1) };
}

// 초등 6학년: 분수의 곱셈·나눗셈, 소수의 곱셈·나눗셈, 비율·백분율, 비례식, 평균, 최대공약수·최소공배수, 원, 부피·겉넓이, 각기둥
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const wa = n => '2459'.includes(String(n).slice(-1)) ? '와' : '과';   // 숫자 뒤에 붙는 와/과
const fr = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return { n, d, t: d === 1 ? String(n) : frac(n, d) }; };
function fracCh(n, d) {   // 분수 보기 4개 (약분한 모양으로)
  const A = fr(n, d), seen = new Set([A.t]), out = [A.t];
  const cand = [fr(A.n + 1, A.d), fr(A.n, A.d + 1), fr(Math.max(1, A.n - 1), A.d), fr(A.n * 2, A.d + 1), fr(A.n + 2, A.d), fr(A.n + A.d, A.d)];
  for (const c of shuffle(cand)) if (out.length < 4 && !seen.has(c.t)) { seen.add(c.t); out.push(c.t); }
  for (let k = 1; out.length < 4 && k < 50; k++) { const c = fr(A.n + k, A.d + 1); if (!seen.has(c.t)) { seen.add(c.t); out.push(c.t); } }
  return { ans: A.t, ch: shuffle(out) };
}
const fmtT = v => String(+(+v).toFixed(3));
function numCh(ans, cands, step, unit = '') {   // 숫자 보기 4개 (겹치지 않게, 단위 붙임)
  const seen = new Set([fmtT(ans)]), out = [fmtT(ans)];
  for (const c of shuffle(cands.slice())) { const t = fmtT(c); if (out.length < 4 && c > 0 && !seen.has(t)) { seen.add(t); out.push(t); } }
  for (let k = 1; out.length < 4 && k < 60; k++) for (const g of [1, -1]) { const c = ans + g * k * step, t = fmtT(c); if (out.length < 4 && c > 0 && !seen.has(t)) { seen.add(t); out.push(t); } }
  return { ans: fmtT(ans) + unit, ch: shuffle(out).map(v => v + unit) };
}
function quizG6() {
  const kind = ri(0, 10);
  if (kind === 0) {   // 분수 × 분수 / 분수 × 자연수
    if (Math.random() < 0.7) { const b = ri(2, 9), a = ri(1, b - 1), d = ri(2, 9), c = ri(1, d - 1), r = fracCh(a * c, b * d); return { q: `${frac(a, b)} × ${frac(c, d)} = ?`, ans: r.ans, ch: r.ch }; }
    const b = ri(2, 9), a = ri(1, b - 1), k = ri(2, 9), r = fracCh(a * k, b); return { q: `${frac(a, b)} × ${k} = ?`, ans: r.ans, ch: r.ch };
  }
  if (kind === 1) {   // 분수 ÷ 분수 / 분수 ÷ 자연수
    if (Math.random() < 0.6) { const b = ri(2, 9), a = ri(1, b - 1), d = ri(2, 9), c = ri(1, d - 1), r = fracCh(a * d, b * c); return { q: `${frac(a, b)} ÷ ${frac(c, d)} = ?`, ans: r.ans, ch: r.ch }; }
    const b = ri(2, 9), a = ri(1, b - 1), k = ri(2, 6), r = fracCh(a, b * k); return { q: `${frac(a, b)} ÷ ${k} = ?`, ans: r.ans, ch: r.ch };
  }
  if (kind === 2) {   // 소수의 곱셈
    if (Math.random() < 0.5) { const a = ri(2, 9), b = ri(2, 9), ans = a * b / 100, r = numCh(ans, [ans * 10, ans / 10, ans + 0.1, ans - 0.1], 0.01); return { q: `${fmtT(a / 10)} × ${fmtT(b / 10)} = ?`, ans: r.ans, ch: r.ch }; }
    let a10; do a10 = ri(11, 49); while (a10 % 10 === 0); const a = a10 / 10, k = ri(2, 9), ans = a * k, r = numCh(ans, [ans * 10, ans / 10, ans + 1, ans - 1, ans + 0.1], 0.1); return { q: `${fmtT(a)} × ${k} = ?`, ans: r.ans, ch: r.ch };
  }
  if (kind === 3) {   // 소수의 나눗셈
    const q = ri(2, 12), dv = ri(2, 9) / 10, dd = q * dv * 1, r = numCh(q, [q * 10, q / 10, q + 1, q - 1, q + 2], 1);
    return { q: `${fmtT(dd)} ÷ ${fmtT(dv)} = ?`, ans: r.ans, ch: r.ch };
  }
  if (kind === 4) {   // 백분율
    if (Math.random() < 0.5) {
      let total, pct; do { total = pickOne([20, 25, 40, 50, 80, 200]); pct = pickOne([10, 15, 20, 25, 30, 35, 40, 45, 60, 75, 80]); } while ((total * pct) % 100 !== 0);
      const part = total * pct / 100, r = numCh(pct, [pct + 10, pct - 10, pct * 2, pct / 2, part], 5, '%');
      return { q: `전체 ${total}명 중 ${part}명은 몇 %일까요?`, ans: r.ans, ch: r.ch };
    }
    let a, p; do { a = pickOne([20, 40, 60, 80, 100, 120, 200, 300]); p = pickOne([10, 20, 25, 30, 40, 50, 60, 75]); } while ((a * p) % 100 !== 0);
    const ans = a * p / 100, r = numCh(ans, [a - ans, a * p, ans * 2, ans / 2, a / p], Math.max(1, ans / 10 | 0));
    return { q: `${a}의 ${p}%는?`, ans: r.ans, ch: r.ch };
  }
  if (kind === 5) {   // 비례식 / 간단한 비
    if (Math.random() < 0.5) { const a = ri(1, 9); let b; do b = ri(1, 9); while (b === a); const k = ri(2, 6), ans = b * k, r = numCh(ans, [ans + b, ans - b, a * k, ans + 1, ans - 1], 1);
      return { q: `${a} : ${b} = ${a * k} : □<br><small style="font-size:.5em">(□에 알맞은 수는?)</small>`, ans: r.ans, ch: r.ch }; }
    let a, b; do { a = ri(1, 9); b = ri(1, 9); } while (a === b || gcd(a, b) !== 1); const k = ri(2, 6);
    const ans = `${a}:${b}`, set = new Set([ans]); for (const c of shuffle([`${b}:${a}`, `${a * k}:${b}`, `${a}:${b * k}`, `${a + 1}:${b}`, `${a}:${b + 1}`])) if (set.size < 4) set.add(c);
    return { q: `${a * k} : ${b * k} 를 가장 간단한 자연수의 비로 나타내면?`, ans, ch: shuffle([...set]) };
  }
  if (kind === 6) {   // 평균
    let sc, avg; for (;;) { avg = ri(60, 92); const d1 = ri(-15, 15), d2 = ri(-15, 15), d3 = ri(-15, 15); sc = [avg + d1, avg + d2, avg + d3, avg - d1 - d2 - d3]; if (sc.every(v => v >= 40 && v <= 100) && new Set(sc).size === 4) break; }
    return { q: `점수가 ${sc.join(', ')}점일 때 평균은?`, ans: avg + '점', ch: nearChoices(avg, 4, [1, 2, 3, 5], 30, 100).map(v => v + '점') };
  }
  if (kind === 7) {   // 최대공약수·최소공배수
    const PAIRS = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [2, 7], [3, 7]], [x, y] = pickOne(PAIRS);
    if (Math.random() < 0.5) { const g = ri(2, 6), a = g * x, b = g * y, r = numCh(g, [g * 2, g + 1, g - 1, x, y], 1); return { q: `${a}${wa(a)} ${b}의 최대공약수는?`, ans: r.ans, ch: r.ch }; }
    const g = ri(1, 3), a = g * x, b = g * y, l = g * x * y, r = numCh(l, [a * b, l * 2, l + g, l - g, a + b], g);
    return { q: `${a}${wa(a)} ${b}의 최소공배수는?`, ans: r.ans, ch: r.ch };
  }
  if (kind === 8) {   // 원 (원주율 3.14)
    const R = ri(2, 10);
    if (Math.random() < 0.5) { const A = 3.14 * R * R, r = numCh(A, [2 * 3.14 * R, 3.14 * R, 3.14 * R * R * 2, 3.14 * R * R / 2, R * R * 4], 0.5, 'cm²'); return { q: `반지름이 ${R}cm인 원의 넓이는?<br><small style="font-size:.5em">(원주율 3.14)</small>`, ans: r.ans, ch: r.ch }; }
    const C = 3.14 * 2 * R, r = numCh(C, [3.14 * R, 3.14 * R * R, 3.14 * 4 * R, 3.14 * R * 3], 1, 'cm');
    return { q: `반지름이 ${R}cm인 원의 둘레는?<br><small style="font-size:.5em">(원주율 3.14)</small>`, ans: r.ans, ch: r.ch };
  }
  if (kind === 9) {   // 부피·겉넓이
    if (Math.random() < 0.5) { const a = ri(2, 9), b = ri(2, 9), c = ri(2, 9), v = a * b * c, r = numCh(v, [2 * (a * b + b * c + c * a), a + b + c, a * b + c, v + a * b], 2, 'cm³'); return { q: `가로 ${a}cm, 세로 ${b}cm, 높이 ${c}cm인<br>직육면체의 부피는?`, ans: r.ans, ch: r.ch }; }
    const e = ri(2, 9), S = 6 * e * e, r = numCh(S, [e * e * e, 4 * e * e, 6 * e, e * e], 2, 'cm²'); return { q: `한 모서리가 ${e}cm인 정육면체의<br>겉넓이는?`, ans: r.ans, ch: r.ch };
  }
  // 각기둥의 면·모서리·꼭짓점
  const NM = { 3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠', 8: '팔' }, n = ri(3, 8), w = ri(0, 2);
  const what = ['면은', '모서리는', '꼭짓점은'][w], ans = [n + 2, 3 * n, 2 * n][w], r = numCh(ans, [n + 2, 3 * n, 2 * n, n, n + 1, 2 * n + 2], 1, '개');
  return { q: `${NM[n]}각기둥의 ${what} 모두 몇 개일까요?`, ans: r.ans, ch: r.ch };
}

// 영어·과학 문제 은행 (6살·초1~2·초6: 초안 codex·agy / 검토·수정: Claude)
const BANK = [
  { s: 'en', lv: 'k6', q: '“red”는 무슨 색일까요?', en: 'red', pic: '', a: '빨강', w: ['파랑', '노랑'] },
  { s: 'en', lv: 'k6', q: '“blue”는 무슨 색일까요?', en: 'blue', pic: '', a: '파랑', w: ['초록', '빨강'] },
  { s: 'en', lv: 'k6', q: '“green”은 무슨 색일까요?', en: 'green', pic: '', a: '초록', w: ['노랑', '검정'] },
  { s: 'en', lv: 'k6', q: '“yellow”는 무슨 색일까요?', en: 'yellow', pic: '', a: '노랑', w: ['보라', '파랑'] },
  { s: 'en', lv: 'k6', q: '“black”은 무슨 색일까요?', en: 'black', pic: '', a: '검정', w: ['하양', '빨강'] },
  { s: 'en', lv: 'k6', q: '“white”는 무슨 색일까요?', en: 'white', pic: '', a: '하양', w: ['검정', '초록'] },
  { s: 'en', lv: 'k6', q: '“one”은 숫자 몇일까요?', en: 'one', pic: '', a: '1', w: ['2', '3'] },
  { s: 'en', lv: 'k6', q: '“two”는 숫자 몇일까요?', en: 'two', pic: '', a: '2', w: ['1', '3'] },
  { s: 'en', lv: 'k6', q: '“three”는 숫자 몇일까요?', en: 'three', pic: '', a: '3', w: ['2', '4'] },
  { s: 'en', lv: 'k6', q: '“four”는 숫자 몇일까요?', en: 'four', pic: '', a: '4', w: ['1', '5'] },
  { s: 'en', lv: 'k6', q: '“five”는 숫자 몇일까요?', en: 'five', pic: '', a: '5', w: ['3', '6'] },
  { s: 'en', lv: 'k6', q: '“six”는 숫자 몇일까요?', en: 'six', pic: '', a: '6', w: ['4', '7'] },
  { s: 'en', lv: 'k6', q: '“cat”은 무슨 뜻일까요?', en: 'cat', pic: '', a: '고양이', w: ['강아지', '토끼'] },
  { s: 'en', lv: 'k6', q: '“dog”는 무슨 뜻일까요?', en: 'dog', pic: '', a: '강아지', w: ['고양이', '물고기'] },
  { s: 'en', lv: 'k6', q: '“fish”는 무슨 뜻일까요?', en: 'fish', pic: '', a: '물고기', w: ['새', '개구리'] },
  { s: 'en', lv: 'k6', q: '“bird”는 무슨 뜻일까요?', en: 'bird', pic: '', a: '새', w: ['물고기', '거북이'] },
  { s: 'en', lv: 'k6', q: '“apple”은 무슨 뜻일까요?', en: 'apple', pic: '', a: '사과', w: ['바나나', '포도'] },
  { s: 'en', lv: 'k6', q: '“banana”는 무슨 뜻일까요?', en: 'banana', pic: '', a: '바나나', w: ['사과', '딸기'] },
  { s: 'en', lv: 'k6', q: '“book”은 무슨 뜻일까요?', en: 'book', pic: '', a: '책', w: ['연필', '가방'] },
  { s: 'en', lv: 'k6', q: '“pencil”은 무슨 뜻일까요?', en: 'pencil', pic: '', a: '연필', w: ['책', '의자'] },
  { s: 'en', lv: 'k6', q: '“sun”은 무슨 뜻일까요?', en: 'sun', pic: '', a: '해', w: ['달', '별'] },
  { s: 'en', lv: 'k6', q: '“moon”은 무슨 뜻일까요?', en: 'moon', pic: '', a: '달', w: ['해', '구름'] },
  { s: 'en', lv: 'k6', q: '“hello”는 무슨 뜻일까요?', en: 'hello', pic: '', a: '안녕', w: ['잘 가', '고마워'] },
  { s: 'en', lv: 'k6', q: '“goodbye”는 무슨 뜻일까요?', en: 'goodbye', pic: '', a: '잘 가', w: ['안녕', '미안해'] },
  { s: 'en', lv: 'k6', q: '“thank you”는 무슨 뜻일까요?', en: 'thank you', pic: '', a: '고마워', w: ['안녕', '잘 가'] },
  { s: 'en', lv: 'k6', q: '“Good morning”은 무슨 뜻일까요?', en: 'Good morning', pic: '', a: '좋은 아침', w: ['잘 자', '잘 가'] },
  { s: 'en', lv: 'k6', q: '“happy”는 무슨 뜻일까요?', en: 'happy', pic: '', a: '행복한', w: ['슬픈', '졸린'] },
  { s: 'en', lv: 'k6', q: '“big”은 무슨 뜻일까요?', en: 'big', pic: '', a: '큰', w: ['작은', '빠른'] },
  { s: 'en', lv: 'k6', q: '“small”은 무슨 뜻일까요?', en: 'small', pic: '', a: '작은', w: ['큰', '긴'] },
  { s: 'en', lv: 'k6', q: '“water”는 무슨 뜻일까요?', en: 'water', pic: '', a: '물', w: ['우유', '주스'] },
  { s: 'sci', lv: 'k6', q: '식물이 자라는 데 필요한 것은?', pic: '', a: '물', w: ['장난감', '신발'] },
  { s: 'sci', lv: 'k6', q: '식물의 잎은 보통 무슨 색일까요?', pic: '', a: '초록색', w: ['파란색', '분홍색'] },
  { s: 'sci', lv: 'k6', q: '꽃이 진 뒤 씨가 생길 수 있는 부분은?', pic: '', a: '열매', w: ['돌', '구름'] },
  { s: 'sci', lv: 'k6', q: '병아리는 무엇에서 나올까요?', pic: '', a: '알', w: ['씨앗', '열매'] },
  { s: 'sci', lv: 'k6', q: '올챙이가 자라면 무엇이 될까요?', pic: '', a: '개구리', w: ['나비', '병아리'] },
  { s: 'sci', lv: 'k6', q: '나비는 처음에 무엇에서 나올까요?', pic: '', a: '알', w: ['돌', '씨앗'] },
  { s: 'sci', lv: 'k6', q: '물은 차가워져 얼면 무엇이 될까요?', pic: '', a: '얼음', w: ['수증기', '모래'] },
  { s: 'sci', lv: 'k6', q: '얼음이 녹으면 무엇이 될까요?', pic: '', a: '물', w: ['흙', '연기'] },
  { s: 'sci', lv: 'k6', q: '젖은 옷이 햇볕에 마르는 까닭은?', pic: '', a: '물이 증발해서', w: ['물이 얼어서', '옷이 녹아서'] },
  { s: 'sci', lv: 'k6', q: '비가 내릴 때 하늘에 있는 것은?', pic: '', a: '구름', w: ['돌', '풀'] },
  { s: 'sci', lv: 'k6', q: '자석에 잘 붙는 것은?', pic: '', a: '철 클립', w: ['나무젓가락', '종이'] },
  { s: 'sci', lv: 'k6', q: '자석의 같은 극끼리는 어떻게 될까요?', pic: '', a: '밀어내요', w: ['끌어당겨요', '녹아요'] },
  { s: 'sci', lv: 'k6', q: '소리를 듣는 기관은?', pic: '', a: '귀', w: ['코', '팔'] },
  { s: 'sci', lv: 'k6', q: '빛이 물체에 막혀 생기는 것은?', pic: '', a: '그림자', w: ['소리', '냄새'] },
  { s: 'sci', lv: 'k6', q: '자석에 붙지 않는 것은?', pic: '', a: '나무 블록', w: ['철 못', '철 클립'] },
  { s: 'sci', lv: 'k6', q: '물에 뜨는 물체는?', pic: '', a: '나무 조각', w: ['철 못', '돌'] },
  { s: 'sci', lv: 'k6', q: '물에 가라앉는 물체는?', pic: '', a: '돌', w: ['나무 조각', '빈 플라스틱 병'] },
  { s: 'sci', lv: 'k6', q: '흙 속에서 자라는 식물의 부분은?', pic: '', a: '뿌리', w: ['꽃잎', '열매'] },
  { s: 'sci', lv: 'k6', q: '강아지는 자라서 어떤 동물이 될까요?', pic: '', a: '개', w: ['고양이', '토끼'] },
  { s: 'sci', lv: 'k6', q: '물체의 무게를 잴 때 쓰는 도구는?', pic: '', a: '저울', w: ['거울', '자석'] },
  { s: 'sci', lv: 'k6', q: '물에 녹지 않는 가루는?', pic: '', a: '모래', w: ['소금', '설탕'] },
  { s: 'sci', lv: 'k6', q: '땅속 층이 쌓여 생기는 것은?', pic: '', a: '지층', w: ['그림자', '구름'] },
  { s: 'sci', lv: 'k6', q: '옛날 생물의 흔적이 돌에 남은 것은?', pic: '', a: '화석', w: ['자석', '얼음'] },
  { s: 'sci', lv: 'k6', q: '땅이 흔들리는 자연 현상은?', pic: '', a: '지진', w: ['무지개', '이슬'] },
  { s: 'en', lv: 'k7', q: '“library”는 어디일까요?', en: 'library', pic: '', a: '도서관', w: ['병원', '수영장'] },
  { s: 'en', lv: 'k7', q: '“school”은 어디일까요?', en: 'school', pic: '', a: '학교', w: ['시장', '공원'] },
  { s: 'en', lv: 'k7', q: '이 동물을 영어로 무엇이라고 할까요?', pic: '🐘', a: 'elephant', w: ['monkey', 'giraffe'] },
  { s: 'en', lv: 'k7', q: '이 동물을 영어로 무엇이라고 할까요?', pic: '🐢', a: 'turtle', w: ['tiger', 'rabbit'] },
  { s: 'en', lv: 'k7', q: '이 탈것을 영어로 무엇이라고 할까요?', pic: '✈️', a: 'airplane', w: ['train', 'ship'] },
  { s: 'en', lv: 'k7', q: '이 탈것을 영어로 무엇이라고 할까요?', pic: '🚒', a: 'fire truck', w: ['police car', 'taxi'] },
  { s: 'en', lv: 'k7', q: '이 날씨를 영어로 무엇이라고 할까요?', pic: '🌧️', a: 'rainy', w: ['sunny', 'snowy'] },
  { s: 'en', lv: 'k7', q: '“sunny”는 어떤 날씨일까요?', en: 'sunny', pic: '', a: '해가 쨍쨍한 날', w: ['눈 오는 날', '비 오는 날'] },
  { s: 'en', lv: 'k7', q: '“Sunday”는 무슨 요일일까요?', en: 'Sunday', pic: '', a: '일요일', w: ['월요일', '토요일'] },
  { s: 'en', lv: 'k7', q: '“Monday”는 무슨 요일일까요?', en: 'Monday', pic: '', a: '월요일', w: ['금요일', '일요일'] },
  { s: 'en', lv: 'k7', q: '숫자 12를 영어로 무엇이라고 할까요?', pic: '', a: 'twelve', w: ['two', 'twenty'] },
  { s: 'en', lv: 'k7', q: '“fifteen”은 숫자 몇일까요?', en: 'fifteen', pic: '', a: '15', w: ['5', '50'] },
  { s: 'en', lv: 'k7', q: '“big”의 반대말은?', en: 'big', pic: '', a: 'small', w: ['tall', 'long'] },
  { s: 'en', lv: 'k7', q: '“hot”의 반대말은?', en: 'hot', pic: '', a: 'cold', w: ['fast', 'new'] },
  { s: 'en', lv: 'k7', q: '“brother”는 누구일까요?', en: 'brother', pic: '', a: '형이나 남동생', w: ['누나나 여동생', '할머니'] },
  { s: 'en', lv: 'k7', q: '“swim”은 무엇을 하는 것일까요?', en: 'swim', pic: '', a: '수영하기', w: ['노래하기', '잠자기'] },
  { s: 'en', lv: 'k7', q: '“I like apples”는 무슨 뜻일까요?', en: 'I like apples', pic: '', a: '나는 사과를 좋아해', w: ['나는 사과가 싫어', '나는 포도를 좋아해'] },
  { s: 'en', lv: 'k7', q: '“I am hungry”는 무슨 뜻일까요?', en: 'I am hungry', pic: '', a: '배고파', w: ['졸려', '신나'] },
  { s: 'en', lv: 'k7', q: '“Open the door”는 무슨 뜻일까요?', en: 'Open the door', pic: '', a: '문을 열어', w: ['문을 닫아', '창문을 닦아'] },
  { s: 'en', lv: 'k7', q: '“It is a red car”에 맞는 그림은?', en: 'It is a red car', pic: '', a: '🚗', w: ['🚌', '🚲'] },
  { s: 'en', lv: 'k7', q: '“How are you?”에 알맞은 대답은?', en: 'How are you?', pic: '', a: "I'm fine.", w: ["It's a dog.", "I'm six."] },
  { s: 'en', lv: 'k7', q: '“How old are you?”에 알맞은 대답은?', en: 'How old are you?', pic: '', a: "I'm seven.", w: ["I'm happy.", "It's blue."] },
  { s: 'en', lv: 'k7', q: '“What color is it?”은 무엇을 묻는 말일까요?', en: 'What color is it?', pic: '', a: '색깔', w: ['나이', '이름'] },
  { s: 'en', lv: 'k7', q: '“Good night”는 언제 하는 인사일까요?', en: 'Good night', pic: '', a: '잠자기 전', w: ['아침에 일어났을 때', '밥 먹을 때'] },
  { s: 'sci', lv: 'k7', q: '거미의 다리는 모두 몇 개일까요?', pic: '🕷️', a: '8개', w: ['6개', '4개'] },
  { s: 'sci', lv: 'k7', q: '개미 같은 곤충의 다리는 모두 몇 개일까요?', pic: '🐜', a: '6개', w: ['8개', '4개'] },
  { s: 'sci', lv: 'k7', q: '나비 애벌레가 자라 나비가 되기 바로 전의 모습은?', pic: '🦋', a: '번데기', w: ['알', '올챙이'] },
  { s: 'sci', lv: 'k7', q: '새끼를 낳아 젖을 먹여 키우는 동물은?', pic: '', a: '고래', w: ['상어', '펭귄'] },
  { s: 'sci', lv: 'k7', q: '알을 낳는 동물은 어느 것일까요?', pic: '🥚', a: '거북', w: ['고양이', '토끼'] },
  { s: 'sci', lv: 'k7', q: '겨울잠을 자는 동물은 어느 것일까요?', pic: '❄️', a: '개구리', w: ['참새', '호랑이'] },
  { s: 'sci', lv: 'k7', q: '풀을 먹고 사는 공룡은?', pic: '🦕', a: '트리케라톱스', w: ['티라노사우루스', '벨로키랍토르'] },
  { s: 'sci', lv: 'k7', q: '아주 옛날 공룡이 살았다는 것을 알려 주는 것은?', pic: '🦴', a: '화석', w: ['무지개', '번개'] },
  { s: 'sci', lv: 'k7', q: '해는 아침에 어느 쪽에서 뜰까요?', pic: '🌅', a: '동쪽', w: ['서쪽', '북쪽'] },
  { s: 'sci', lv: 'k7', q: '우리가 사는 지구는 어떤 모양일까요?', pic: '', a: '공 모양', w: ['상자 모양', '접시 모양'] },
  { s: 'sci', lv: 'k7', q: '지구 둘레를 도는 것은?', pic: '🌍', a: '달', w: ['해', '북극성'] },
  { s: 'sci', lv: 'k7', q: '그림자는 언제 생길까요?', pic: '', a: '물체가 빛을 가릴 때', w: ['물이 얼 때', '바람이 불 때'] },
  { s: 'sci', lv: 'k7', q: '물을 끓이면 무엇이 되어 날아갈까요?', pic: '♨️', a: '수증기', w: ['얼음', '모래'] },
  { s: 'sci', lv: 'k7', q: '젖은 빨래가 가장 빨리 마르는 날은?', pic: '👕', a: '햇볕이 나고 바람 부는 날', w: ['비 오는 날', '안개 낀 날'] },
  { s: 'sci', lv: 'k7', q: '자석의 엔극과 에스극을 가까이 하면 어떻게 될까요?', pic: '🧲', a: '서로 끌어당겨요', w: ['서로 밀어내요', '녹아 버려요'] },
  { s: 'sci', lv: 'k7', q: '자석에 붙는 것은 어느 것일까요?', pic: '🧲', a: '쇠 클립', w: ['유리구슬', '고무줄'] },
  { s: 'sci', lv: 'k7', q: '식물이 햇빛을 받아 양분을 만드는 곳은?', pic: '🌿', a: '잎', w: ['뿌리', '꽃'] },
  { s: 'sci', lv: 'k7', q: '흙 속에서 캐내어 먹는 채소는?', pic: '', a: '감자', w: ['오이', '토마토'] },
  { s: 'sci', lv: 'k7', q: '몸에 피를 보내려고 쉬지 않고 콩콩 뛰는 곳은?', pic: '', a: '심장', w: ['위', '뼈'] },
  { s: 'sci', lv: 'k7', q: '음식을 꼭꼭 씹어 잘게 부수는 곳은?', pic: '🍚', a: '이', w: ['코', '귀'] },
  { s: 'sci', lv: 'k7', q: '얼음을 컵에 담아 두면 컵 바깥에 생기는 것은?', pic: '🧊', a: '물방울', w: ['모래', '거품'] },
  { s: 'sci', lv: 'k7', q: '봄, 여름, 가을 다음에 오는 계절은?', pic: '', a: '겨울', w: ['봄', '여름'] },
  { s: 'sci', lv: 'k7', q: '시소에서 더 무거운 친구가 앉은 쪽은 어떻게 될까요?', pic: '', a: '아래로 내려가요', w: ['위로 올라가요', '그대로예요'] },
  { s: 'sci', lv: 'k7', q: '불이 났을 때 전화해야 하는 번호는?', pic: '🔥', a: '119', w: ['112', '114'] },
  { s: 'en', lv: 'g6', q: '“What are you doing?”의 뜻으로 알맞은 것은?', en: 'What are you doing?', pic: '', a: '너는 무엇을 하고 있니?', w: ['너는 어디에 가니?', '너는 몇 살이니?', '너는 무엇을 좋아하니?'] },
  { s: 'en', lv: 'g6', q: '“How often do you exercise?”의 뜻은?', en: 'How often do you exercise?', pic: '', a: '너는 얼마나 자주 운동하니?', w: ['너는 누구와 운동하니?', '너는 언제 운동을 시작했니?', '너는 어떤 운동을 잘하니?'] },
  { s: 'en', lv: 'g6', q: '“You should wear a helmet.”의 뜻은?', en: 'You should wear a helmet.', pic: '', a: '너는 헬멧을 써야 해.', w: ['너는 헬멧을 벗어야 해.', '너는 헬멧을 사려고 해.', '너는 헬멧이 필요 없어.'] },
  { s: 'en', lv: 'g6', q: '"Don\'t run in the hallway."의 뜻은?', en: "Don't run in the hallway.", pic: '', a: '복도에서 뛰지 마세요.', w: ['교실에 들어오세요.', '도서관에서 조용히 하세요.', '운동장에서 함께 뛰세요.'] },
  { s: 'en', lv: 'g6', q: '동사 “go”의 과거형으로 알맞은 것은?', en: 'go', pic: '', a: 'went', w: ['goed', 'goes', 'going'] },
  { s: 'en', lv: 'g6', q: '동사 “eat”의 과거형으로 알맞은 것은?', en: 'eat', pic: '', a: 'ate', w: ['eated', 'eats', 'eating'] },
  { s: 'en', lv: 'g6', q: '동사 “see”의 과거형으로 알맞은 것은?', en: 'see', pic: '', a: 'saw', w: ['seed', 'sees', 'seeing'] },
  { s: 'en', lv: 'g6', q: '“나는 어제 영화를 보았다.”를 영어로 바르게 쓴 것은?', pic: '', a: 'I watched a movie yesterday.', w: ['I watch a movie yesterday.', 'I watching a movie yesterday.', 'I will watch a movie yesterday.'] },
  { s: 'en', lv: 'g6', q: '형용사 “tall”의 비교급으로 알맞은 것은?', en: 'tall', pic: '', a: 'taller', w: ['tallest', 'more tall', 'talling'] },
  { s: 'en', lv: 'g6', q: '형용사 “good”의 비교급으로 알맞은 것은?', en: 'good', pic: '', a: 'better', w: ['gooder', 'more good', 'best'] },
  { s: 'en', lv: 'g6', q: '“내 가방이 네 가방보다 더 무겁다.”를 영어로 바르게 쓴 것은?', pic: '', a: 'My bag is heavier than yours.', w: ['My bag is heavy than yours.', 'My bag is heaviest than yours.', 'My bag is more heavy than yours.'] },
  { s: 'en', lv: 'g6', q: '형용사 “fast”를 써서 “더 빠른”을 영어로 바르게 나타낸 것은?', en: 'fast', pic: '', a: 'faster', w: ['more fast', 'fastest', 'fastly'] },
  { s: 'en', lv: 'g6', q: '“She is reading a book.”은 어떤 뜻일까요?', en: 'She is reading a book.', pic: '', a: '그녀는 책을 읽고 있다.', w: ['그녀는 어제 책을 읽었다.', '그녀는 내일 책을 살 것이다.', '그녀는 책을 읽고 싶어 한다.'] },
  { s: 'en', lv: 'g6', q: '“그들은 지금 축구를 하고 있다.”를 영어로 바르게 쓴 것은?', pic: '', a: 'They are playing soccer now.', w: ['They play soccer yesterday.', 'They is playing soccer now.', 'They played soccer now.'] },
  { s: 'en', lv: 'g6', q: '동사 “run”에 “-ing”를 붙인 형태로 바른 것은?', en: 'run', pic: '', a: 'running', w: ['runing', 'runned', 'runs'] },
  { s: 'en', lv: 'g6', q: '동사 “make”에 “-ing”를 붙인 형태로 바른 것은?', en: 'make', pic: '', a: 'making', w: ['makeing', 'makking', 'maked'] },
  { s: 'en', lv: 'g6', q: '“What do you want to be?”의 뜻으로 알맞은 것은?', en: 'What do you want to be?', pic: '', a: '너는 장래에 무엇이 되고 싶니?', w: ['너는 지금 어디에 있니?', '너는 무엇을 먹고 싶니?', '너는 언제 집에 가니?'] },
  { s: 'en', lv: 'g6', q: '불을 끄고 사람들을 구하는 직업의 영어 낱말은?', pic: '🚒', a: 'firefighter', w: ['cook', 'singer', 'pilot'] },
  { s: 'en', lv: 'g6', q: '“I want to be a scientist.”에서 말하는 직업은?', en: 'I want to be a scientist.', pic: '', a: '과학자', w: ['경찰관', '요리사', '간호사'] },
  { s: 'en', lv: 'g6', q: '비행기를 조종하는 사람을 뜻하는 영어 낱말은?', pic: '✈️', a: 'pilot', w: ['doctor', 'teacher', 'farmer'] },
  { s: 'en', lv: 'g6', q: '“Where is the post office?”는 무엇을 묻는 말일까요?', en: 'Where is the post office?', pic: '', a: '우체국의 위치', w: ['우체국 여는 시간', '우편 요금', '우체국 전화번호'] },
  { s: 'en', lv: 'g6', q: '“Go straight and turn left.”의 뜻으로 알맞은 것은?', en: 'Go straight and turn left.', pic: '', a: '똑바로 가다가 왼쪽으로 도세요.', w: ['똑바로 가다가 오른쪽으로 도세요.', '뒤로 돌아서 오른쪽으로 가세요.', '여기에서 왼쪽으로 건너지 마세요.'] },
  { s: 'en', lv: 'g6', q: '길 안내 표현 중 “길 건너편에”를 뜻하는 영어 표현은?', pic: '', a: 'across from', w: ['next to', 'in front of', 'behind'] },
  { s: 'en', lv: 'g6', q: '“Turn right at the corner.”에서 어느 쪽으로 돌아야 할까요?', en: 'Turn right at the corner.', pic: '', a: '모퉁이에서 오른쪽', w: ['모퉁이에서 왼쪽', '신호등 앞에서 뒤쪽', '횡단보도 앞에서 직진'] },
  { s: 'en', lv: 'g6', q: '"I get up at seven o\'clock."은 무슨 뜻일까요?', en: "I get up at seven o'clock.", pic: '', a: '나는 7시에 일어난다.', w: ['나는 7시에 잠자리에 든다.', '나는 7시에 점심을 먹는다.', '나는 7시에 숙제를 끝낸다.'] },
  { s: 'en', lv: 'g6', q: '“What do you do in your free time?”의 뜻은?', en: 'What do you do in your free time?', pic: '', a: '여가 시간에 무엇을 하니?', w: ['학교에서 무엇을 배우니?', '점심에 무엇을 먹었니?', '주말에 어디로 이사 가니?'] },
  { s: 'en', lv: 'g6', q: '취미로 “사진 찍기”를 영어로 바르게 말한 것은?', pic: '📷', a: 'taking pictures', w: ['playing the piano', 'reading books', 'riding a bike'] },
  { s: 'en', lv: 'g6', q: '“I brush my teeth after dinner.”의 뜻은?', en: 'I brush my teeth after dinner.', pic: '', a: '나는 저녁 식사 후에 이를 닦는다.', w: ['나는 아침 식사 전에 세수를 한다.', '나는 저녁 식사 전에 손을 씻는다.', '나는 점심 식사 후에 낮잠을 잔다.'] },
  { s: 'en', lv: 'g6', q: '“When is your birthday?”에 대한 대답으로 알맞은 것은?', en: 'When is your birthday?', pic: '', a: "It's May 5th.", w: ["It's two o'clock.", "It's on the desk.", "I'm twelve years old."] },
  { s: 'en', lv: 'g6', q: '1년 중 “9월”을 뜻하는 영어 낱말은?', pic: '', a: 'September', w: ['October', 'November', 'December'] },
  { s: 'en', lv: 'g6', q: '“What time is it?”에 대한 대답으로 알맞은 것은?', en: 'What time is it?', pic: '⏰', a: "It's three thirty.", w: ["It's Monday.", "It's sunny.", "It's ten dollars."] },
  { s: 'en', lv: 'g6', q: '“What day is it today?”라고 물었을 때 알맞은 대답은?', en: 'What day is it today?', pic: '', a: "It's Friday.", w: ["It's April 1st.", "It's five o'clock.", "It's windy."] },
  { s: 'en', lv: 'g6', q: '“heavy”의 반대말로 알맞은 것은?', en: 'heavy', pic: '', a: 'light', w: ['dark', 'strong', 'long'] },
  { s: 'en', lv: 'g6', q: '“early”의 반대말로 알맞은 것은?', en: 'early', pic: '', a: 'late', w: ['soon', 'fast', 'near'] },
  { s: 'en', lv: 'g6', q: '“cheap”의 반대말로 알맞은 것은?', en: 'cheap', pic: '', a: 'expensive', w: ['small', 'clean', 'easy'] },
  { s: 'en', lv: 'g6', q: '“difficult”의 반대말로 알맞은 것은?', en: 'difficult', pic: '', a: 'easy', w: ['hard', 'busy', 'quiet'] },
  { s: 'en', lv: 'g6', q: '빈칸에 알맞은 말은? "I ... to school yesterday."', en: 'I ... to school yesterday.', pic: '', a: 'walked', w: ['walk', 'walks', 'walking'] },
  { s: 'en', lv: 'g6', q: '빈칸에 알맞은 말은? "She is ... than her brother."', en: 'She is ... than her brother.', pic: '', a: 'younger', w: ['young', 'youngest', 'more young'] },
  { s: 'en', lv: 'g6', q: '빈칸에 알맞은 말은? "We ... going to visit Busan tomorrow."', en: 'We ... going to visit Busan tomorrow.', pic: '', a: 'are', w: ['is', 'am', 'be'] },
  { s: 'en', lv: 'g6', q: '빈칸에 알맞은 말은? "How ... is this cap?" (가격 묻기)', en: 'How ... is this cap?', pic: '', a: 'much', w: ['many', 'old', 'tall'] },
  { s: 'sci', lv: 'g6', q: '태양계에서 스스로 빛을 내는 천체는 무엇일까요?', pic: '☀️', a: '태양', w: ['지구', '달', '화성'] },
  { s: 'sci', lv: 'g6', q: '태양계 행성 중 태양에서 가장 가까운 행성은?', pic: '', a: '수성', w: ['금성', '지구', '목성'] },
  { s: 'sci', lv: 'g6', q: '태양계 행성 중 크기가 가장 큰 행성은?', pic: '', a: '목성', w: ['토성', '지구', '해왕성'] },
  { s: 'sci', lv: 'g6', q: '밤하늘에서 북쪽 방향을 찾는 데 길잡이가 되는 별은?', pic: '', a: '북극성', w: ['태양', '금성', '달'] },
  { s: 'sci', lv: 'g6', q: '낮과 밤이 번갈아 생기는 까닭은?', pic: '', a: '지구의 자전', w: ['지구의 공전', '달의 공전', '태양의 자전'] },
  { s: 'sci', lv: 'g6', q: '지구가 자전축을 중심으로 하루에 한 바퀴씩 도는 방향은?', pic: '', a: '서쪽에서 동쪽', w: ['동쪽에서 서쪽', '남쪽에서 북쪽', '북쪽에서 남쪽'] },
  { s: 'sci', lv: 'g6', q: '계절의 변화가 생기는 주된 까닭은 지구의 자전축이 기울어진 채 무엇을 하기 때문일까요?', pic: '', a: '태양 주위를 공전', w: ['달 주위를 공전', '제자리에서 정지', '달의 크기가 변함'] },
  { s: 'sci', lv: 'g6', q: '보름달에서 그믐달, 다시 보름달로 달의 모양이 변하는 까닭은?', pic: '🌙', a: '달이 지구 주위를 공전하기 때문', w: ['달이 스스로 빛을 내기 때문', '지구가 달 주위를 돌기 때문', '달의 크기가 실제로 커졌다 작아지기 때문'] },
  { s: 'sci', lv: 'g6', q: '공기 중에 수증기가 포함된 정도를 나타내는 것은?', pic: '', a: '습도', w: ['기압', '풍향', '강수량'] },
  { s: 'sci', lv: 'g6', q: '공기가 누르는 힘의 크기를 무엇이라고 할까요?', pic: '', a: '기압', w: ['습도', '기온', '이슬점'] },
  { s: 'sci', lv: 'g6', q: '바람이 부는 주된 까닭은 두 지역의 무엇 차이 때문일까요?', pic: '', a: '기압 차이', w: ['습도 차이', '소리 차이', '색깔 차이'] },
  { s: 'sci', lv: 'g6', q: '식물의 잎에서 빛과 이산화탄소, 물을 이용해 양분을 만드는 과정은?', pic: '🌿', a: '광합성', w: ['증산 작용', '호흡', '배설'] },
  { s: 'sci', lv: 'g6', q: '식물에서 물이 수증기가 되어 잎의 기공을 통해 빠져나가는 현상은?', pic: '', a: '증산 작용', w: ['광합성', '소화 작용', '발효 작용'] },
  { s: 'sci', lv: 'g6', q: '식물이 광합성을 할 때 만들어 내어 공기 중으로 내보내는 기체는?', pic: '', a: '산소', w: ['이산화탄소', '질소', '수소'] },
  { s: 'sci', lv: 'g6', q: '생태계에서 햇빛을 이용해 스스로 양분을 만드는 생물은?', pic: '', a: '생산자', w: ['소비자', '분해자', '비생물 요소'] },
  { s: 'sci', lv: 'g6', q: '죽은 생물이나 배설물을 분해하여 양분을 얻는 생물(곰팡이·세균 등)은?', pic: '', a: '분해자', w: ['생산자', '초식 동물', '육식 동물'] },
  { s: 'sci', lv: 'g6', q: '생태계에서 먹고 먹히는 관계가 사슬처럼 연결된 것을 무엇이라고 할까요?', pic: '', a: '먹이 사슬', w: ['물질 순환', '생물 다양성', '기후 변화'] },
  { s: 'sci', lv: 'g6', q: '물질이 빛과 열을 내면서 빠르게 산소와 결합해 타는 현상은?', pic: '🔥', a: '연소', w: ['증발', '응결', '용해'] },
  { s: 'sci', lv: 'g6', q: '연소가 일어나기 위해 꼭 필요한 세 가지 조건은 탈 물질, 발화점 이상의 온도, 그리고 무엇일까요?', pic: '', a: '산소', w: ['질소', '이산화탄소', '수증기'] },
  { s: 'sci', lv: 'g6', q: '타고 있는 알코올램프에 뚜껑을 덮어 불을 끄는 것은 무엇을 막는 방법일까요?', pic: '', a: '산소 공급 차단', w: ['탈 물질 제거', '이산화탄소 공급', '발화점 낮추기'] },
  { s: 'sci', lv: 'g6', q: '전구에 불이 켜지려면 전지, 전선, 전구가 끊어지지 않고 어떻게 연결되어야 할까요?', pic: '', a: '닫힌 회로로 연결', w: ['중간이 끊어지게 연결', '전지의 같은 극끼리만 연결', '나무 막대로 연결'] },
  { s: 'sci', lv: 'g6', q: '전기 회로에서 전기가 잘 통하는 물질(도체)은 어느 것일까요?', pic: '', a: '구리선', w: ['유리 막대', '플라스틱 자', '고무지우개'] },
  { s: 'sci', lv: 'g6', q: '전구 두 개를 한 줄로 이어 연결(직렬연결)했을 때, 전구 한 개를 빼면 나머지 전구는 어떻게 될까요?', pic: '', a: '불이 꺼진다', w: ['더 밝아진다', '깜빡인다', '색이 변한다'] },
  { s: 'sci', lv: 'g6', q: '소금이 물에 녹아 골고루 섞이는 현상을 무엇이라고 할까요?', pic: '', a: '용해', w: ['연소', '증발', '여과'] },
  { s: 'sci', lv: 'g6', q: '소금물에서 물처럼 다른 물질을 녹이는 물질을 무엇이라고 할까요?', pic: '', a: '용매', w: ['용질', '용액', '침전물'] },
  { s: 'sci', lv: 'g6', q: '물에 소금을 녹였을 때 녹기 전과 녹은 후의 전체 무게는 어떻게 될까요?', pic: '', a: '변하지 않고 같다', w: ['더 가벼워진다', '더 무거워진다', '절반으로 줄어든다'] },
  { s: 'sci', lv: 'g6', q: '푸른색 리트머스 종이를 붉게 변화시키는 성질은?', pic: '', a: '산성', w: ['염기성', '중성', '자성'] },
  { s: 'sci', lv: 'g6', q: '페놀프탈레인 용액을 떨어뜨렸을 때 붉은색으로 변하는 용액의 성질은?', pic: '', a: '염기성', w: ['산성', '중성', '산화성'] },
  { s: 'sci', lv: 'g6', q: '다음 중 대표적인 산성 용액에 해당하는 것은?', pic: '🍋', a: '식초', w: ['비눗물', '석회수', '유리 세정제'] },
  { s: 'sci', lv: 'g6', q: '붉은 양배추 지시약을 떨어뜨렸을 때 붉은색 계열로 변하는 용액은?', pic: '', a: '레몬즙', w: ['비눗물', '석회수', '베이킹 소다 용액'] },
  { s: 'sci', lv: 'g6', q: '빛이 공기에서 물이나 유리로 비스듬히 나아갈 때 꺾이는 현상은?', pic: '', a: '빛의 굴절', w: ['빛의 직진', '빛의 흡수', '빛의 분산'] },
  { s: 'sci', lv: 'g6', q: '가운데가 가장자리보다 볼록하여 햇빛을 한곳에 모을 수 있는 렌즈는?', pic: '🔍', a: '볼록 렌즈', w: ['오목 렌즈', '평면 거울', '프리즘'] },
  { s: 'sci', lv: 'g6', q: '햇빛이 프리즘을 통과할 때 여러 가지 색의 빛으로 나뉘는 까닭은 색마다 무엇이 다르기 때문일까요?', pic: '🌈', a: '꺾이는 정도(굴절 정도)', w: ['무게', '온도', '소리'] },
  { s: 'sci', lv: 'g6', q: '음식물을 몸에 흡수될 수 있도록 잘게 부수고 분해하는 기관은?', pic: '', a: '소화 기관', w: ['호흡 기관', '순환 기관', '배설 기관'] },
  { s: 'sci', lv: 'g6', q: '몸에 필요한 산소를 들이마시고 이산화탄소를 내보내는 데 중요한 역할을 하는 기관은?', pic: '', a: '폐(허파)', w: ['위', '콩팥', '심장'] },
  { s: 'sci', lv: 'g6', q: '온몸으로 혈액을 순환시키기 위해 끊임없이 뛰는 펌프 역할을 하는 기관은?', pic: '', a: '심장', w: ['간', '위', '작은창자'] },
  { s: 'sci', lv: 'g6', q: '높은 곳에 있는 물체가 가지는 에너지는 무엇일까요?', pic: '', a: '위치 에너지', w: ['빛에너지', '소리 에너지', '화학 에너지'] },
  { s: 'sci', lv: 'g6', q: '햇빛을 이용해 전기를 만드는 태양 전지판은 빛에너지를 무슨 에너지로 바꾸는 장치일까요?', pic: '', a: '전기 에너지', w: ['위치 에너지', '핵에너지', '소리 에너지'] },
  { s: 'sci', lv: 'g6', q: '선풍기에 전기를 연결해 날개가 돌아갈 때, 전기 에너지는 주로 무슨 에너지로 바뀔까요?', pic: '', a: '운동 에너지', w: ['빛에너지', '화학 에너지', '위치 에너지'] }
];

// ---- 수학·영어·과학을 번갈아 낸다 ----
// 국어 문제 (시우: 사자성어·낱말 뜻, 연우: 낱말·맞춤법, 린우: 첫 글자·한글)
const KO = {
  g6: [
    ['여러 사람의 말이 한결같다는 뜻의 사자성어는?', '이구동성', ['동문서답', '일석이조', '우왕좌왕']],
    ['한 가지 일로 두 가지 이익을 얻는다는 뜻의 사자성어는?', '일석이조', ['설상가상', '대기만성', '작심삼일']],
    ['묻는 말에 엉뚱한 대답을 한다는 뜻의 사자성어는?', '동문서답', ['이심전심', '이구동성', '유비무환']],
    ['미리 준비하면 걱정할 것이 없다는 뜻의 사자성어는?', '유비무환', ['용두사미', '설상가상', '과유불급']],
    ['큰 그릇은 늦게 만들어진다는 뜻으로, 크게 될 사람은 늦게 이루어진다는 사자성어는?', '대기만성', ['작심삼일', '청출어람', '일취월장']],
    ['고생 끝에 즐거움이 온다는 뜻의 사자성어는?', '고진감래', ['흥진비래', '자업자득', '다다익선']],
    ['나쁜 일이 겹쳐서 일어난다는 뜻의 사자성어는?', '설상가상', ['금상첨화', '일석이조', '고진감래']],
    ['좋은 일 위에 또 좋은 일이 더해진다는 뜻의 사자성어는?', '금상첨화', ['설상가상', '동문서답', '용두사미']],
    ['처음은 거창하지만 끝이 흐지부지하다는 뜻의 사자성어는?', '용두사미', ['대기만성', '유비무환', '이심전심']],
    ['제자가 스승보다 더 뛰어나다는 뜻의 사자성어는?', '청출어람', ['어부지리', '과유불급', '동고동락']],
    ['마음과 마음이 서로 통한다는 뜻의 사자성어는?', '이심전심', ['동상이몽', '이구동성', '우왕좌왕']],
    ['둘이 다투는 사이 다른 사람이 이익을 얻는다는 뜻의 사자성어는?', '어부지리', ['자업자득', '일석이조', '유유상종']],
    ['결심이 사흘을 가지 못한다는 뜻의 사자성어는?', '작심삼일', ['삼고초려', '조삼모사', '일편단심']],
    ['많으면 많을수록 좋다는 뜻의 사자성어는?', '다다익선', ['과유불급', '고진감래', '십중팔구']],
    ['지나친 것은 모자란 것과 같다는 뜻의 사자성어는?', '과유불급', ['다다익선', '유비무환', '대동소이']],
    ['날마다 달마다 실력이 자란다는 뜻의 사자성어는?', '일취월장', ['작심삼일', '용두사미', '구사일생']],
    ['여러 번 죽을 고비를 넘기고 겨우 살아난다는 뜻의 사자성어는?', '구사일생', ['십중팔구', '일편단심', '동고동락']],
    ['자기가 저지른 일의 결과를 자기가 받는다는 뜻의 사자성어는?', '자업자득', ['어부지리', '고진감래', '청출어람']],
    ['괴로움도 즐거움도 함께한다는 뜻의 사자성어는?', '동고동락', ['동상이몽', '동문서답', '유유상종']],
    ['‘절약’의 뜻으로 알맞은 것은?', '아껴서 꼭 필요한 데에만 씀', ['물건을 많이 사 모음', '남에게 나누어 줌', '함부로 써 버림']],
    ['‘증가’와 뜻이 반대인 낱말은?', '감소', ['추가', '성장', '확대']],
    ['‘협력’의 뜻으로 알맞은 것은?', '힘을 합하여 서로 도움', ['서로 겨루어 이김', '혼자 힘으로 해냄', '약속을 미룸']],
    ['‘편리’와 뜻이 반대인 낱말은?', '불편', ['편안', '유리', '간편']],
    ['‘보존’의 뜻으로 알맞은 것은?', '잘 보호하여 그대로 남김', ['새것으로 바꿈', '다른 곳으로 옮김', '없애 버림']],
    ['‘인구 밀도가 높다’는 말의 뜻은?', '일정한 넓이에 사는 사람이 많다', ['땅의 높이가 높다', '사는 사람이 적다', '건물의 높이가 높다']],
    ['맞춤법이 바른 문장은?', '숙제를 하고 나서 놀게요.', ['숙제를 하고 나서 놀께요.', '숙재를 하고 나서 놀게요.', '숙제를 하고 낳서 놀게요.']],
    ['빈칸에 알맞은 말은? “감기가 다 □.”', '나았다', ['낳았다', '낮았다', '낫았다']],
    ['빈칸에 알맞은 말은? “우리는 서로 생각이 □.”', '다르다', ['틀리다', '달르다', '다루다']]
  ],
  k7: [
    ['‘깨끗하다’의 반대말은?', '더럽다', ['조용하다', '차갑다']], ['‘가깝다’의 반대말은?', '멀다', ['깊다', '낮다']],
    ['‘시작하다’의 반대말은?', '끝내다', ['만들다', '달리다']], ['‘넓다’의 반대말은?', '좁다', ['짧다', '얇다']],
    ['‘두껍다’의 반대말은?', '얇다', ['가볍다', '낮다']], ['‘기쁘다’와 뜻이 비슷한 말은?', '즐겁다', ['무섭다', '슬프다']],
    ['바르게 쓴 문장은?', '밥을 맛있게 먹었다.', ['밥을 마싯게 먹었다.', '밥을 맛있게 머겄다.']], ['바르게 쓴 문장은?', '꽃이 예쁘게 피었다.', ['꼬치 예쁘게 피었다.', '꽃이 예쁘게 피엇다.']],
    ['바르게 쓴 문장은?', '친구와 같이 놀았다.', ['친구와 가치 놀았다.', '친구와 같이 놀앗다.']], ['바르게 쓴 문장은?', '책을 읽었다.', ['책을 일겄다.', '책을 익었다.']],
    ['빈칸에 알맞은 말은? “의자에 □.”', '앉다', ['안다', '않다']], ['빈칸에 알맞은 말은? “잃어버린 지우개를 □.”', '찾았다', ['찼았다', '차잤다']],
    ['나무를 셀 때 쓰는 말은? “나무 한 □”', '그루', ['마리', '권'], '🌳'], ['책을 셀 때 쓰는 말은? “책 한 □”', '권', ['대', '송이'], '📚'],
    ['자동차를 셀 때 쓰는 말은? “자동차 한 □”', '대', ['마리', '장'], '🚗'], ['꽃을 셀 때 쓰는 말은? “꽃 한 □”', '송이', ['켤레', '대'], '🌹'],
    ['신발 두 짝을 세는 말은? “신발 한 □”', '켤레', ['자루', '그루'], '👟'], ['할머니께 알맞은 말은?', '할머니, 진지 드세요.', ['할머니, 밥 먹어.', '할머니, 진지 먹어라.']],
    ['물어보는 문장 끝에 쓰는 것은?', '물음표', ['마침표', '쉼표']], ['토끼가 뛰는 모양을 흉내 낸 말은?', '깡충깡충', ['엉금엉금', '훨훨'], '🐰'],
    ['거북이가 기어가는 모양을 흉내 낸 말은?', '엉금엉금', ['깡충깡충', '펄펄'], '🐢'], ['“세 살 버릇 □까지 간다.” 빈칸에 알맞은 말은?', '여든', ['열', '스물']],
    ['“가는 말이 고와야 □ 말이 곱다.” 빈칸에 알맞은 말은?', '오는', ['뛰는', '큰']], ['‘어제, 오늘’ 다음에 올 말은?', '내일', ['그저께', '작년']],
    ['편지를 배달해 주는 사람은?', '집배원', ['소방관', '요리사']], ['이가 아플 때 가는 곳은?', '치과', ['안과', '약국']]
  ],
  k6: [
    ['‘나무’의 첫 글자는?', '나', ['다', '마'], '🌳'], ['‘기차’의 첫 글자는?', '기', ['지', '비'], '🚂'],
    ['‘버스’의 첫 글자는?', '버', ['머', '서'], '🚌'], ['‘사자’의 첫 글자는?', '사', ['자', '가'], '🦁'],
    ['‘토끼’의 첫 글자는?', '토', ['도', '고'], '🐰'], ['‘오리’의 첫 글자는?', '오', ['우', '아'], '🦆'],
    ['‘포도’의 첫 글자는?', '포', ['보', '코'], '🍇'], ['‘하마’의 첫 글자는?', '하', ['바', '아'], '🦛'],
    ['이것의 이름은?', '나비', ['모자', '구두'], '🦋'], ['이것의 이름은?', '우유', ['바지', '가위'], '🥛'],
    ['이것의 이름은?', '모자', ['나무', '포도'], '🧢'], ['이것의 이름은?', '바나나', ['토마토', '고구마'], '🍌'],
    ['불을 끄는 자동차는?', '🚒', ['🚌', '🚜']], ['아픈 사람을 태우는 자동차는?', '🚑', ['🚕', '🚒']]
  ]
};
// 최근에 낸 문제는 되도록 다시 내지 않는다
const recent = [];
function koQuiz(lv) {
  const list = KO[lv], cand = list.filter(k => !recent.includes(k[0] + k[1])), k = pickOne(cand.length ? cand : list);
  recent.push(k[0] + k[1]); if (recent.length > 12) recent.shift();
  return { q: k[0], ans: k[1], ch: shuffle([k[1], ...k[2]]), pic: k[3] || '' };
}
const SUBJ_NAME = { math: '🔢 수학', en: '🔤 영어', sci: '🔬 과학', ko: '📖 국어' };
const LV_NAME = { g6: '초등 6학년', k7: '초등 1~2학년', k6: '6살' };
const SUBJ = ['math', 'ko', 'en', 'sci']; let quizTurn = ri(0, 3);
const bankUsed = new Set();
function bankQuiz(subj, lv) {
  const pool = BANK.filter(b => b.s === subj && b.lv === lv);
  let cand = pool.filter(b => !bankUsed.has(b));
  if (!cand.length) { pool.forEach(b => bankUsed.delete(b)); cand = pool; }
  const b = pickOne(cand); bankUsed.add(b);
  return { q: b.q, pic: b.pic || '', ans: b.a, ch: shuffle([b.a, ...b.w]), en: b.en && b.en.replace(/\.\.\./g, ' blank ') };
}
const quizKey = q => [q.q, q.pic || '', q.ans].join('|');
// prev: 방금 틀린 문제. 같은 과목, 같은 난이도의 다른 문제를 낸다
function makeQuiz(lv, prev) {
  const subj = prev ? prev.subj : SUBJ[quizTurn++ % SUBJ.length]; let q, n = 0;
  stage = ri(1, 6);   // 6살 문제: 5까지와 10까지를 섞는다
  do q = subj === 'math' ? (lv === 'g6' ? quizG6() : lv === 'k7' ? quizK7() : quizK6()) : subj === 'ko' ? koQuiz(lv) : bankQuiz(subj, lv);
  while (prev && quizKey(q) === quizKey(prev) && ++n < 30);
  q.subj = subj; q.lv = lv; q.ans = String(q.ans); q.ch = q.ch.map(String); return q;
}
const say = (t, rate = 0.9) => speakList([[koSay(t), 'ko-KR', rate]]);
// 문제 읽어 주기 (글을 못 읽는 동생들을 위해)
const canSpeak = 'speechSynthesis' in window;
const plainText = h => h.replace(/<span class="fr"><i>(\d+)<\/i><i>(\d+)<\/i><\/span>/g, ' $2분의 $1 ').replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/[“”"]/g, '');
let voices = [], speakTimer = 0; const keepU = [];   // keepU: 말하는 중에 지워지지 않게 붙잡아 둠
const loadVoices = () => { if (canSpeak) voices = speechSynthesis.getVoices() || []; };
if (canSpeak) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
// 목소리 고르기: 언어가 정확히 맞는 것 → 구글 목소리(안드로이드에서 가장 자연스러움) → 기기 안에 있는 것 순서
const normLang = l => String(l || '').replace('_', '-').toLowerCase();
function pickVoice(lang) {
  const L = lang.toLowerCase(), pre = L.slice(0, 2);
  const c = voices.filter(v => normLang(v.lang).slice(0, 2) === pre);
  if (!c.length) return null;
  const score = v => (normLang(v.lang) === L ? 8 : 0) + (/google/i.test(v.name) ? 4 : 0) + (/한국|korean|yuna|heami|sunhi/i.test(v.name) && pre === 'ko' ? 2 : 0) + (v.localService ? 1 : 0);
  return c.slice().sort((a, b) => score(b) - score(a))[0];
}
// 처음 누르는 순간에 음성 장치를 깨워 둔다 (휴대폰은 사용자가 만진 뒤에야 소리가 나는 경우가 많다)
let speakUnlocked = false;
const unlockSpeak = () => {
  if (!canSpeak || speakUnlocked) return; speakUnlocked = true;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { }
};
window.addEventListener('pointerdown', unlockSpeak, { once: true }); window.addEventListener('keydown', unlockSpeak, { once: true });
// 한 문장씩 차례로 말한다: 앞 문장이 끝난 뒤에 다음 문장을 넣어야
// 안드로이드에서 영어 목소리가 한국어 문장까지 읽어 '외국 사람' 말투가 되는 일이 없다
let speakGen = 0;
function speakList(items, guard) {
  if (!canSpeak || !Quiz.sound || !items.length) return;
  const ss = speechSynthesis, gen = ++speakGen; clearTimeout(speakTimer); ss.cancel(); loadVoices();
  let i = 0;
  const next = () => {
    if (gen !== speakGen || i >= items.length || (guard && !guard())) return;
    const [t, lang, rate] = items[i++];
    const u = new SpeechSynthesisUtterance(t), v = pickVoice(lang);
    u.lang = lang; if (v) u.voice = v; u.rate = rate; u.pitch = 1; u.volume = 1;
    let done = false;
    const fin = () => { if (done) return; done = true; clearTimeout(speakTimer); if (gen === speakGen) speakTimer = setTimeout(next, 120); };
    u.onend = fin; u.onerror = fin;
    keepU.push(u); if (keepU.length > 12) keepU.shift();
    if (ss.paused) ss.resume();
    ss.speak(u);
    speakTimer = setTimeout(fin, 1500 + t.length * 260 / rate);   // onend가 오지 않는 기기 대비
  };
  speakTimer = setTimeout(next, 180);   // cancel 바로 뒤에 말하면 소리를 삼키는 브라우저가 있다
}
const koSay = h => plainText(String(h)).replace(/ = (?!\?)/g, ' 은 ').replace(/\+/g, ' 더하기 ').replace(/ - /g, ' 빼기 ').replace(/×/g, ' 곱하기 ').replace(/÷/g, ' 나누기 ').replace(/= \?/g, ' 는?').replace(/…/g, ' ').replace(/□/g, ' 빈칸 ').replace(/←/g, ' ');
const escRe = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isLatin = t => /[A-Za-z]/.test(t) && !/[가-힣]/.test(t);
const JOSA = { 은: '은', 는: '은', 이: '이', 가: '이', 을: '을', 를: '을', 과: '과', 와: '과', 에: '에', 의: '의' };
function speakQuiz(q) {
  if (!q) return;
  const kid = q.lv !== 'g6', items = [];
  let kq = q.q;
  // 린우·연우: 한국어 문장 속 영어 낱말은 한국어 목소리로 읽지 않고 '이 영어 낱말'로 바꾼다 (영어는 영어 목소리로 따로 읽음)
  if (kid && q.en) kq = kq.replace(new RegExp('[“"]?' + escRe(q.en) + '[”"]?(은|는|이|가|을|를|과|와|에|의)?', 'g'), (m, j) => '이 영어 낱말' + (JOSA[j] || ''));
  if (q.en) items.push([q.en, 'en-US', 0.8]);
  items.push([koSay(kq), 'ko-KR', kid ? 0.9 : 0.95]);
  if (q.en) items.push([q.en, 'en-US', 0.8]);
  if (kid) {   // 보기도 읽어 준다 (영어 보기는 영어 목소리로)
    const t = q.ch.map(c => koSay(c).trim());
    if (t.every(x => /[0-9A-Za-z가-힣]/.test(x))) {
      if (!t.some(isLatin)) items.push(['보기는, ' + t.map((x, k) => (k + 1) + '번, ' + x).join(', '), 'ko-KR', 0.9]);
      else { items.push(['보기는', 'ko-KR', 0.9]);
      t.forEach((x, k) => { if (isLatin(x)) { items.push([(k + 1) + '번', 'ko-KR', 0.9]); items.push([x, 'en-US', 0.8]); } else items.push([(k + 1) + '번, ' + x, 'ko-KR', 0.9]); }); }
    }
  }
  speakList(items, () => Quiz.current === q && !q.done);
}
// 틀렸을 때: 정답을 알려 주고 다른 문제가 나온다고 말한다
function speakMiss(q) {
  const a = koSay(q.ans).trim(), items = [['아깝다!', 'ko-KR', 0.9]];
  if (/[0-9A-Za-z가-힣]/.test(a)) items.push(['정답은', 'ko-KR', 0.9], isLatin(a) ? [a, 'en-US', 0.8] : [a, 'ko-KR', 0.9]);
  items.push(['다른 문제를 풀어 봐요!', 'ko-KR', 0.9]);
  speakList(items, () => Quiz.current === q);
}
const stopSpeak = () => { if (canSpeak) { speakGen++; clearTimeout(speakTimer); speechSynthesis.cancel(); } };
Object.assign(Quiz, { make: makeQuiz, read: speakQuiz, miss: speakMiss, say, stop: stopSpeak, canSpeak, plain: plainText, SUBJ_NAME, LV_NAME, KO, BANK });
})();
