// 시우의 문제(초등 6학년 수준)와 읽어 주기. 문제 은행과 읽는 방식은 뚝딱 블록섬에서 가져왔어요.
// 쉬운 문제: 사자성어·영어·과학·한 번에 푸는 수학 / 어려운 문제: 두 번 이상 생각하는 수학
(() => {
'use strict';
const Quiz = window.Quiz = { sound: true, current: null };
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickOne = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const frac = (n, d) => `<span class="fr"><i>${n}</i><i>${d}</i></span>`;
function nearChoices(ans, n, steps, min = 0, max = Infinity) {
  const s = new Set([ans]); let guard = 0;
  while (s.size < n && guard++ < 300) { const v = ans + pickOne(steps) * (Math.random() < 0.5 ? -1 : 1); if (v >= min && v <= max) s.add(v); }
  for (let k = 1; s.size < n && k < 100; k++) { if (ans + k <= max) s.add(ans + k); if (s.size < n && ans - k >= min) s.add(ans - k); }
  return shuffle([...s]);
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


// 어려운 문제: 두 단계 이상 생각해야 풀려요. why는 틀렸을 때 보여 주는 풀이
const NUM = (ans, cands, step, unit) => numCh(ans, cands, step, unit);
const HARD = [
  () => {   // 큐브 색칠 문제
    const n = ri(3, 6), k = ri(0, 3), m = n - 2, v = [m ** 3, 6 * m * m, 12 * m, 8], what = ['한 면도 색칠되지 않은', '한 면만 색칠된', '두 면이 색칠된', '세 면이 색칠된'][k];
    return { q: `겉면을 모두 색칠한 정육면체를 가로, 세로, 높이로 똑같이 ${n}칸씩 잘랐어요. ${what} 작은 조각은 몇 개일까요?`, ...NUM(v[k], [...v, n ** 3, 6 * n * n, 12 * n], 4, '개'),
      why: [`안쪽에 ${m}×${m}×${m}개가 숨어 있어요.`, `한 면에 ${m}×${m}개씩, 여섯 면이에요.`, `모서리 하나에 ${m}개씩, 모서리는 12개예요.`, '세 면이 보이는 조각은 꼭짓점 8곳에만 있어요.'][k] };
  },
  () => {   // 할인 뒤 또 할인
    const p = ri(2, 9) * 10000, a = pickOne([10, 20, 30, 50]), b = pickOne([10, 20]), x = p * (100 - a) / 100, ans = x * (100 - b) / 100, won = v => Math.round(v).toLocaleString('ko-KR') + '원', set = new Set([won(ans)]);
    for (const c of shuffle([p * (100 - a - b) / 100, x, p - ans, ans + 1000, ans - 1000])) if (set.size < 4 && c > 0) set.add(won(c));
    return { q: `${won(p)}짜리 장난감을 ${a}% 할인하고, 그 가격에서 ${b}%를 더 할인했어요. 얼마일까요?`, ans: won(ans), ch: shuffle([...set]), why: `먼저 ${won(x)}이 되고, 여기서 다시 ${b}%를 빼요.` };
  },
  () => {   // 만나서 가는 시간
    const a = ri(4, 9) * 10, b = ri(4, 9) * 10, t = ri(2, 5), d = (a + b) * t;
    return { q: `${d}km 떨어진 두 자동차가 한 시간에 ${a}km, ${b}km 빠르기로 마주 보고 동시에 출발했어요. 몇 시간 뒤에 만날까요?`, ...NUM(t, [t + 1, t - 1, t + 2, t * 2], 1, '시간'), why: `한 시간에 ${a} + ${b} = ${a + b}km씩 가까워져요.` };
  },
  () => {   // 비례배분
    const p = [[2, 3], [3, 4], [1, 4], [3, 5], [2, 5], [4, 5]], [a, b] = pickOne(p), k = ri(3, 12), tot = (a + b) * k;
    return { q: `구슬 ${tot}개를 시우와 연우가 ${a} : ${b}로 나누어 가졌어요. 연우는 몇 개를 가졌을까요?`, ...NUM(b * k, [a * k, b * k + k, tot / 2 | 0, b * k - k], 1, '개'), why: `${a + b}묶음으로 나누면 한 묶음이 ${k}개, 연우는 ${b}묶음이에요.` };
  },
  () => {   // 평균에서 모르는 점수
    let s, avg, ans; do { avg = ri(75, 92); s = [ri(65, 98), ri(65, 98), ri(65, 98)]; ans = avg * 4 - s[0] - s[1] - s[2]; } while (ans < 60 || ans > 100);
    return { q: `네 과목의 평균이 ${avg}점이에요. 세 과목이 ${s.join('점, ')}점이면 나머지 한 과목은 몇 점일까요?`, ...NUM(ans, [avg, ans + 4, ans - 4, ans + 2, ans - 2], 1, '점'), why: `네 과목을 더하면 ${avg} × 4 = ${avg * 4}점이에요. 여기서 세 과목을 빼요.` };
  },
  () => {   // 일하는 시간
    const [a, b, t] = pickOne([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [6, 3, 2], [12, 6, 4], [20, 5, 4], [8, 24, 6]]);
    return { q: `수조를 채우는 데 큰 수도로는 ${Math.min(a, b)}시간, 작은 수도로는 ${Math.max(a, b)}시간이 걸려요. 둘을 함께 틀면 몇 시간이 걸릴까요?`, ...NUM(t, [(a + b) / 2, a + b, t + 1, t - 1, t + 2], 1, '시간'), why: `한 시간에 전체의 ${frac(1, Math.min(a, b))} + ${frac(1, Math.max(a, b))} = ${frac(1, t)}만큼 채워요.` };
  },
  () => {   // 색칠한 부분의 넓이: 정사각형 안의 원
    const r = ri(2, 10), sq = 4 * r * r, ans = sq - 3.14 * r * r;
    return { q: `한 변이 ${2 * r}cm인 정사각형 안에 꼭 맞는 원을 그렸어요. 원 바깥에 남은 부분의 넓이는?<br><small>(원주율 3.14)</small>`, ...NUM(ans, [3.14 * r * r, sq, sq - 3.14 * 2 * r, ans * 2, ans / 2], 0.5, 'cm²'), why: `정사각형 ${sq}cm²에서 반지름 ${r}cm인 원의 넓이를 빼요.` };
  },
  () => {   // 규칙 찾기
    const a = ri(2, 6), d = ri(3, 8), n = pickOne([10, 15, 20, 30]), ans = a + d * (n - 1);
    return { q: `${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, … 이 규칙으로 계속되면 ${n}번째 수는?`, ...NUM(ans, [a + d * n, d * n, ans - d, ans + a], 1), why: `${d}씩 커지고, ${n}번째까지는 ${n - 1}번 커져요.` };
  },
  () => {   // 남은 것의 분수
    const [b, c] = pickOne([[3, 4], [4, 3], [5, 2], [2, 5], [3, 2], [5, 4], [2, 3]]), k = ri(2, 6), tot = b * c * k, left = tot - tot / b, ans = left - left / c;
    return { q: `책 ${tot}쪽 중에서 어제 전체의 ${frac(1, b)}을 읽고, 오늘 남은 쪽의 ${frac(1, c)}을 읽었어요. 몇 쪽이 남았을까요?`, ...NUM(ans, [left, tot / b, left / c, ans + k, ans - k], 1, '쪽'), why: `어제 읽고 ${left}쪽이 남았고, 오늘은 그중 ${left / c}쪽을 읽었어요.` };
  }
];

// 영어·과학 문제 은행
const BANK = [
  { s: 'en', q: '“What are you doing?”의 뜻으로 알맞은 것은?', en: 'What are you doing?', a: '너는 무엇을 하고 있니?', w: ['너는 어디에 가니?', '너는 몇 살이니?', '너는 무엇을 좋아하니?'] },
  { s: 'en', q: '“How often do you exercise?”의 뜻은?', en: 'How often do you exercise?', a: '너는 얼마나 자주 운동하니?', w: ['너는 누구와 운동하니?', '너는 언제 운동을 시작했니?', '너는 어떤 운동을 잘하니?'] },
  { s: 'en', q: '“You should wear a helmet.”의 뜻은?', en: 'You should wear a helmet.', a: '너는 헬멧을 써야 해.', w: ['너는 헬멧을 벗어야 해.', '너는 헬멧을 사려고 해.', '너는 헬멧이 필요 없어.'] },
  { s: 'en', q: '"Don\'t run in the hallway."의 뜻은?', en: "Don't run in the hallway.", a: '복도에서 뛰지 마세요.', w: ['교실에 들어오세요.', '도서관에서 조용히 하세요.', '운동장에서 함께 뛰세요.'] },
  { s: 'en', q: '동사 “go”의 과거형으로 알맞은 것은?', en: 'go', a: 'went', w: ['goed', 'goes', 'going'] },
  { s: 'en', q: '동사 “eat”의 과거형으로 알맞은 것은?', en: 'eat', a: 'ate', w: ['eated', 'eats', 'eating'] },
  { s: 'en', q: '동사 “see”의 과거형으로 알맞은 것은?', en: 'see', a: 'saw', w: ['seed', 'sees', 'seeing'] },
  { s: 'en', q: '“나는 어제 영화를 보았다.”를 영어로 바르게 쓴 것은?', a: 'I watched a movie yesterday.', w: ['I watch a movie yesterday.', 'I watching a movie yesterday.', 'I will watch a movie yesterday.'] },
  { s: 'en', q: '형용사 “tall”의 비교급으로 알맞은 것은?', en: 'tall', a: 'taller', w: ['tallest', 'more tall', 'talling'] },
  { s: 'en', q: '형용사 “good”의 비교급으로 알맞은 것은?', en: 'good', a: 'better', w: ['gooder', 'more good', 'best'] },
  { s: 'en', q: '“내 가방이 네 가방보다 더 무겁다.”를 영어로 바르게 쓴 것은?', a: 'My bag is heavier than yours.', w: ['My bag is heavy than yours.', 'My bag is heaviest than yours.', 'My bag is more heavy than yours.'] },
  { s: 'en', q: '형용사 “fast”를 써서 “더 빠른”을 영어로 바르게 나타낸 것은?', en: 'fast', a: 'faster', w: ['more fast', 'fastest', 'fastly'] },
  { s: 'en', q: '“She is reading a book.”은 어떤 뜻일까요?', en: 'She is reading a book.', a: '그녀는 책을 읽고 있다.', w: ['그녀는 어제 책을 읽었다.', '그녀는 내일 책을 살 것이다.', '그녀는 책을 읽고 싶어 한다.'] },
  { s: 'en', q: '“그들은 지금 축구를 하고 있다.”를 영어로 바르게 쓴 것은?', a: 'They are playing soccer now.', w: ['They play soccer yesterday.', 'They is playing soccer now.', 'They played soccer now.'] },
  { s: 'en', q: '동사 “run”에 “-ing”를 붙인 형태로 바른 것은?', en: 'run', a: 'running', w: ['runing', 'runned', 'runs'] },
  { s: 'en', q: '동사 “make”에 “-ing”를 붙인 형태로 바른 것은?', en: 'make', a: 'making', w: ['makeing', 'makking', 'maked'] },
  { s: 'en', q: '“What do you want to be?”의 뜻으로 알맞은 것은?', en: 'What do you want to be?', a: '너는 장래에 무엇이 되고 싶니?', w: ['너는 지금 어디에 있니?', '너는 무엇을 먹고 싶니?', '너는 언제 집에 가니?'] },
  { s: 'en', q: '불을 끄고 사람들을 구하는 직업의 영어 낱말은?', pic: '🚒', a: 'firefighter', w: ['cook', 'singer', 'pilot'] },
  { s: 'en', q: '“I want to be a scientist.”에서 말하는 직업은?', en: 'I want to be a scientist.', a: '과학자', w: ['경찰관', '요리사', '간호사'] },
  { s: 'en', q: '비행기를 조종하는 사람을 뜻하는 영어 낱말은?', pic: '✈️', a: 'pilot', w: ['doctor', 'teacher', 'farmer'] },
  { s: 'en', q: '“Where is the post office?”는 무엇을 묻는 말일까요?', en: 'Where is the post office?', a: '우체국의 위치', w: ['우체국 여는 시간', '우편 요금', '우체국 전화번호'] },
  { s: 'en', q: '“Go straight and turn left.”의 뜻으로 알맞은 것은?', en: 'Go straight and turn left.', a: '똑바로 가다가 왼쪽으로 도세요.', w: ['똑바로 가다가 오른쪽으로 도세요.', '뒤로 돌아서 오른쪽으로 가세요.', '여기에서 왼쪽으로 건너지 마세요.'] },
  { s: 'en', q: '길 안내 표현 중 “길 건너편에”를 뜻하는 영어 표현은?', a: 'across from', w: ['next to', 'in front of', 'behind'] },
  { s: 'en', q: '“Turn right at the corner.”에서 어느 쪽으로 돌아야 할까요?', en: 'Turn right at the corner.', a: '모퉁이에서 오른쪽', w: ['모퉁이에서 왼쪽', '신호등 앞에서 뒤쪽', '횡단보도 앞에서 직진'] },
  { s: 'en', q: '"I get up at seven o\'clock."은 무슨 뜻일까요?', en: "I get up at seven o'clock.", a: '나는 7시에 일어난다.', w: ['나는 7시에 잠자리에 든다.', '나는 7시에 점심을 먹는다.', '나는 7시에 숙제를 끝낸다.'] },
  { s: 'en', q: '“What do you do in your free time?”의 뜻은?', en: 'What do you do in your free time?', a: '여가 시간에 무엇을 하니?', w: ['학교에서 무엇을 배우니?', '점심에 무엇을 먹었니?', '주말에 어디로 이사 가니?'] },
  { s: 'en', q: '취미로 “사진 찍기”를 영어로 바르게 말한 것은?', pic: '📷', a: 'taking pictures', w: ['playing the piano', 'reading books', 'riding a bike'] },
  { s: 'en', q: '“I brush my teeth after dinner.”의 뜻은?', en: 'I brush my teeth after dinner.', a: '나는 저녁 식사 후에 이를 닦는다.', w: ['나는 아침 식사 전에 세수를 한다.', '나는 저녁 식사 전에 손을 씻는다.', '나는 점심 식사 후에 낮잠을 잔다.'] },
  { s: 'en', q: '“When is your birthday?”에 대한 대답으로 알맞은 것은?', en: 'When is your birthday?', a: "It's May 5th.", w: ["It's two o'clock.", "It's on the desk.", "I'm twelve years old."] },
  { s: 'en', q: '1년 중 “9월”을 뜻하는 영어 낱말은?', a: 'September', w: ['October', 'November', 'December'] },
  { s: 'en', q: '“What time is it?”에 대한 대답으로 알맞은 것은?', en: 'What time is it?', pic: '⏰', a: "It's three thirty.", w: ["It's Monday.", "It's sunny.", "It's ten dollars."] },
  { s: 'en', q: '“What day is it today?”라고 물었을 때 알맞은 대답은?', en: 'What day is it today?', a: "It's Friday.", w: ["It's April 1st.", "It's five o'clock.", "It's windy."] },
  { s: 'en', q: '“heavy”의 반대말로 알맞은 것은?', en: 'heavy', a: 'light', w: ['dark', 'strong', 'long'] },
  { s: 'en', q: '“early”의 반대말로 알맞은 것은?', en: 'early', a: 'late', w: ['soon', 'fast', 'near'] },
  { s: 'en', q: '“cheap”의 반대말로 알맞은 것은?', en: 'cheap', a: 'expensive', w: ['small', 'clean', 'easy'] },
  { s: 'en', q: '“difficult”의 반대말로 알맞은 것은?', en: 'difficult', a: 'easy', w: ['hard', 'busy', 'quiet'] },
  { s: 'en', q: '빈칸에 알맞은 말은? "I ... to school yesterday."', en: 'I ... to school yesterday.', a: 'walked', w: ['walk', 'walks', 'walking'] },
  { s: 'en', q: '빈칸에 알맞은 말은? "She is ... than her brother."', en: 'She is ... than her brother.', a: 'younger', w: ['young', 'youngest', 'more young'] },
  { s: 'en', q: '빈칸에 알맞은 말은? "We ... going to visit Busan tomorrow."', en: 'We ... going to visit Busan tomorrow.', a: 'are', w: ['is', 'am', 'be'] },
  { s: 'en', q: '빈칸에 알맞은 말은? "How ... is this cap?" (가격 묻기)', en: 'How ... is this cap?', a: 'much', w: ['many', 'old', 'tall'] },
  { s: 'sci', q: '태양계에서 스스로 빛을 내는 천체는 무엇일까요?', pic: '☀️', a: '태양', w: ['지구', '달', '화성'] },
  { s: 'sci', q: '태양계 행성 중 태양에서 가장 가까운 행성은?', a: '수성', w: ['금성', '지구', '목성'] },
  { s: 'sci', q: '태양계 행성 중 크기가 가장 큰 행성은?', a: '목성', w: ['토성', '지구', '해왕성'] },
  { s: 'sci', q: '밤하늘에서 북쪽 방향을 찾는 데 길잡이가 되는 별은?', a: '북극성', w: ['태양', '금성', '달'] },
  { s: 'sci', q: '낮과 밤이 번갈아 생기는 까닭은?', a: '지구의 자전', w: ['지구의 공전', '달의 공전', '태양의 자전'] },
  { s: 'sci', q: '지구가 자전축을 중심으로 하루에 한 바퀴씩 도는 방향은?', a: '서쪽에서 동쪽', w: ['동쪽에서 서쪽', '남쪽에서 북쪽', '북쪽에서 남쪽'] },
  { s: 'sci', q: '계절의 변화가 생기는 주된 까닭은 지구의 자전축이 기울어진 채 무엇을 하기 때문일까요?', a: '태양 주위를 공전', w: ['달 주위를 공전', '제자리에서 정지', '달의 크기가 변함'] },
  { s: 'sci', q: '보름달에서 그믐달, 다시 보름달로 달의 모양이 변하는 까닭은?', pic: '🌙', a: '달이 지구 주위를 공전하기 때문', w: ['달이 스스로 빛을 내기 때문', '지구가 달 주위를 돌기 때문', '달의 크기가 실제로 커졌다 작아지기 때문'] },
  { s: 'sci', q: '공기 중에 수증기가 포함된 정도를 나타내는 것은?', a: '습도', w: ['기압', '풍향', '강수량'] },
  { s: 'sci', q: '공기가 누르는 힘의 크기를 무엇이라고 할까요?', a: '기압', w: ['습도', '기온', '이슬점'] },
  { s: 'sci', q: '바람이 부는 주된 까닭은 두 지역의 무엇 차이 때문일까요?', a: '기압 차이', w: ['습도 차이', '소리 차이', '색깔 차이'] },
  { s: 'sci', q: '식물의 잎에서 빛과 이산화탄소, 물을 이용해 양분을 만드는 과정은?', pic: '🌿', a: '광합성', w: ['증산 작용', '호흡', '배설'] },
  { s: 'sci', q: '식물에서 물이 수증기가 되어 잎의 기공을 통해 빠져나가는 현상은?', a: '증산 작용', w: ['광합성', '소화 작용', '발효 작용'] },
  { s: 'sci', q: '식물이 광합성을 할 때 만들어 내어 공기 중으로 내보내는 기체는?', a: '산소', w: ['이산화탄소', '질소', '수소'] },
  { s: 'sci', q: '생태계에서 햇빛을 이용해 스스로 양분을 만드는 생물은?', a: '생산자', w: ['소비자', '분해자', '비생물 요소'] },
  { s: 'sci', q: '죽은 생물이나 배설물을 분해하여 양분을 얻는 생물(곰팡이·세균 등)은?', a: '분해자', w: ['생산자', '초식 동물', '육식 동물'] },
  { s: 'sci', q: '생태계에서 먹고 먹히는 관계가 사슬처럼 연결된 것을 무엇이라고 할까요?', a: '먹이 사슬', w: ['물질 순환', '생물 다양성', '기후 변화'] },
  { s: 'sci', q: '물질이 빛과 열을 내면서 빠르게 산소와 결합해 타는 현상은?', pic: '🔥', a: '연소', w: ['증발', '응결', '용해'] },
  { s: 'sci', q: '연소가 일어나기 위해 꼭 필요한 세 가지 조건은 탈 물질, 발화점 이상의 온도, 그리고 무엇일까요?', a: '산소', w: ['질소', '이산화탄소', '수증기'] },
  { s: 'sci', q: '타고 있는 알코올램프에 뚜껑을 덮어 불을 끄는 것은 무엇을 막는 방법일까요?', a: '산소 공급 차단', w: ['탈 물질 제거', '이산화탄소 공급', '발화점 낮추기'] },
  { s: 'sci', q: '전구에 불이 켜지려면 전지, 전선, 전구가 끊어지지 않고 어떻게 연결되어야 할까요?', a: '닫힌 회로로 연결', w: ['중간이 끊어지게 연결', '전지의 같은 극끼리만 연결', '나무 막대로 연결'] },
  { s: 'sci', q: '전기 회로에서 전기가 잘 통하는 물질(도체)은 어느 것일까요?', a: '구리선', w: ['유리 막대', '플라스틱 자', '고무지우개'] },
  { s: 'sci', q: '전구 두 개를 한 줄로 이어 연결(직렬연결)했을 때, 전구 한 개를 빼면 나머지 전구는 어떻게 될까요?', a: '불이 꺼진다', w: ['더 밝아진다', '깜빡인다', '색이 변한다'] },
  { s: 'sci', q: '소금이 물에 녹아 골고루 섞이는 현상을 무엇이라고 할까요?', a: '용해', w: ['연소', '증발', '여과'] },
  { s: 'sci', q: '소금물에서 물처럼 다른 물질을 녹이는 물질을 무엇이라고 할까요?', a: '용매', w: ['용질', '용액', '침전물'] },
  { s: 'sci', q: '물에 소금을 녹였을 때 녹기 전과 녹은 후의 전체 무게는 어떻게 될까요?', a: '변하지 않고 같다', w: ['더 가벼워진다', '더 무거워진다', '절반으로 줄어든다'] },
  { s: 'sci', q: '푸른색 리트머스 종이를 붉게 변화시키는 성질은?', a: '산성', w: ['염기성', '중성', '자성'] },
  { s: 'sci', q: '페놀프탈레인 용액을 떨어뜨렸을 때 붉은색으로 변하는 용액의 성질은?', a: '염기성', w: ['산성', '중성', '산화성'] },
  { s: 'sci', q: '다음 중 대표적인 산성 용액에 해당하는 것은?', pic: '🍋', a: '식초', w: ['비눗물', '석회수', '유리 세정제'] },
  { s: 'sci', q: '붉은 양배추 지시약을 떨어뜨렸을 때 붉은색 계열로 변하는 용액은?', a: '레몬즙', w: ['비눗물', '석회수', '베이킹 소다 용액'] },
  { s: 'sci', q: '빛이 공기에서 물이나 유리로 비스듬히 나아갈 때 꺾이는 현상은?', a: '빛의 굴절', w: ['빛의 직진', '빛의 흡수', '빛의 분산'] },
  { s: 'sci', q: '가운데가 가장자리보다 볼록하여 햇빛을 한곳에 모을 수 있는 렌즈는?', pic: '🔍', a: '볼록 렌즈', w: ['오목 렌즈', '평면 거울', '프리즘'] },
  { s: 'sci', q: '햇빛이 프리즘을 통과할 때 여러 가지 색의 빛으로 나뉘는 까닭은 색마다 무엇이 다르기 때문일까요?', pic: '🌈', a: '꺾이는 정도(굴절 정도)', w: ['무게', '온도', '소리'] },
  { s: 'sci', q: '음식물을 몸에 흡수될 수 있도록 잘게 부수고 분해하는 기관은?', a: '소화 기관', w: ['호흡 기관', '순환 기관', '배설 기관'] },
  { s: 'sci', q: '몸에 필요한 산소를 들이마시고 이산화탄소를 내보내는 데 중요한 역할을 하는 기관은?', a: '폐(허파)', w: ['위', '콩팥', '심장'] },
  { s: 'sci', q: '온몸으로 혈액을 순환시키기 위해 끊임없이 뛰는 펌프 역할을 하는 기관은?', a: '심장', w: ['간', '위', '작은창자'] },
  { s: 'sci', q: '높은 곳에 있는 물체가 가지는 에너지는 무엇일까요?', a: '위치 에너지', w: ['빛에너지', '소리 에너지', '화학 에너지'] },
  { s: 'sci', q: '햇빛을 이용해 전기를 만드는 태양 전지판은 빛에너지를 무슨 에너지로 바꾸는 장치일까요?', a: '전기 에너지', w: ['위치 에너지', '핵에너지', '소리 에너지'] },
  { s: 'sci', q: '선풍기에 전기를 연결해 날개가 돌아갈 때, 전기 에너지는 주로 무슨 에너지로 바뀔까요?', a: '운동 에너지', w: ['빛에너지', '화학 에너지', '위치 에너지'] }
];
// 사자성어·속담·국어
const KO = [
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
];

// ---------- 문제 내기: 최근에 낸 문제는 다시 내지 않는다 ----------
const SUBJ_NAME = { math: '🔢 수학', en: '🔤 영어', sci: '🔬 과학', ko: '📖 국어' };
const EASY = ['ko', 'en', 'sci', 'math']; let turn = ri(0, 3), bag = [];
const recent = [];
function draw(hard) {
  if (hard) { if (!bag.length) bag = shuffle(HARD.slice()); return { subj: 'math', ...bag.pop()() }; }
  const subj = EASY[turn++ % EASY.length];
  if (subj === 'math') return { subj, ...quizG6() };
  if (subj === 'ko') { const k = pickOne(KO); return { subj, q: k[0], ans: k[1], ch: shuffle([k[1], ...k[2]]) }; }
  const b = pickOne(BANK.filter(x => x.s === subj)); return { subj, q: b.q, ans: b.a, ch: shuffle([b.a, ...b.w]), en: b.en && b.en.replace(/\.\.\./g, ' blank ') };
}
function make(hard) {
  let q, n = 0; do q = draw(hard); while (recent.includes(q.q) && ++n < 60);
  recent.push(q.q); if (recent.length > 60) recent.shift();
  q.hard = !!hard; q.ans = String(q.ans); q.ch = q.ch.map(String); return q;
}

// ---------- 읽어 주기 ----------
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
const say = t => speakList([[koSay(t), 'ko-KR', 0.95]]);
function read(q) {
  const items = []; if (q.en) items.push([q.en, 'en-US', 0.8]);
  items.push([koSay(q.q), 'ko-KR', 0.95]); if (q.en) items.push([q.en, 'en-US', 0.8]);
  speakList(items, () => Quiz.current === q && !q.done);
}
const stop = () => { if (canSpeak) { speakGen++; clearTimeout(speakTimer); speechSynthesis.cancel(); } };
Object.assign(Quiz, { make, read, say, stop, canSpeak, plain: plainText, SUBJ_NAME });
})();
