/* 아이들 수학 풀이: 문제와 풀이 만들기
   같은 씨앗(seed)이면 늘 같은 문제가 나온다. 분수는 {3/4}, {1 3/4} 로 적는다. */
(function (root) {
'use strict';
/* ---------- 도구 ---------- */
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let R = Math.random;
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const pk = a => a[Math.floor(R() * a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const nice = x => String(Math.round(x * 1e6) / 1e6);
const fr = (n, d) => `{${n}/${d}}`;
/* 기약분수로 바꾸고 1보다 크면 대분수로 */
function fmt(n, d) { const g = gcd(n, d); n /= g; d /= g; if (d === 1) return String(n); const w = Math.floor(n / d); return w ? `{${w} ${n - w * d}/${d}}` : fr(n, d); }
const mixed = (w, n, d) => `{${w} ${n}/${d}}`;
/* 받침에 맞는 조사 */
function J(word, pair) {
  const [a, b] = pair.split('/'); const m = String(word).match(/^\{.*?(\d+)\/\d+\}$/); const s = m ? m[1] : String(word); const c = s[s.length - 1];
  let fin; if (/\d/.test(c)) fin = [21, 8, 0, 16, 0, 0, 1, 8, 8, 0][+c]; else { const k = c.charCodeAt(0) - 0xAC00; fin = k >= 0 && k < 11172 ? k % 28 : 0; }
  if (pair === '으로/로') return word + (fin && fin !== 8 ? a : b);
  return word + (fin ? a : b);
}
const SN = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
function sino(n) { if (n < 10) return SN[n]; if (n === 100) return '백'; const t = Math.floor(n / 10); return (t > 1 ? SN[t] : '') + '십' + (n % 10 ? SN[n % 10] : ''); }
const NT = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'], NU = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
const nat = n => NT[Math.floor(n / 10)] + NU[n % 10];
const ORD = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'];
const HOUR = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두'];

const int = (v, unit) => ({ t: 'int', v, unit: unit || '' });
const dec = (v, unit) => ({ t: 'dec', v: +nice(v), unit: unit || '' });
const frac = (n, d, unit) => ({ t: 'frac', n, d, show: fmt(n, d), unit: unit || '' });
/* 보기: right 하나와 wrong 여러 개를 섞는다 */
function pick(right, wrong, look, keep) {
  const seen = new Set([String(right)]), w = [];
  for (const x of wrong) if (!seen.has(String(x))) { seen.add(String(x)); w.push(x); }
  const opts = keep ? keep : shuf([right, ...w]);
  return { t: 'pick', opts: opts.map(String), v: opts.map(String).indexOf(String(right)), look: look || 'text' };
}
function nearNums(v, lo, hi, n) { const c = []; for (let d = 1; c.length < 8 && d < 30; d++) { if (v - d >= lo) c.push(v - d); if (v + d <= hi) c.push(v + d); } return shuf(c.slice(0, n + 2)).slice(0, n); }

/* ---------- 그림 ---------- */
const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" style="--w:${w}" role="img" aria-label="${label || '문제 그림'}">${body}</svg>`;
const T = (x, y, s, c, sz) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${c || ''}"${sz ? ` font-size="${sz}"` : ''}>${s}</text>`;
const poly = (p, c) => `<polygon points="${p.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')}" class="${c || 'sh'}"/>`;
const line = (a, b, c) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" class="${c || 'ln'}"/>`;
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const cen = p => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const away = (q, c, d) => { const x = q[0] - c[0], y = q[1] - c[1], l = Math.hypot(x, y) || 1; return [q[0] + x / l * d, q[1] + y / l * d]; };
/* 변 바깥쪽 글자 자리 */
function sideOut(a, b, c, d) { const m = mid(a, b); let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny); nx /= l; ny /= l; if ((m[0] - c[0]) * nx + (m[1] - c[1]) * ny < 0) { nx = -nx; ny = -ny; } return [m[0] + nx * d, m[1] + ny * d]; }

function numLine(lo, hi, a, aIn, b, bIn) {
  const X = v => 30 + (v - lo) * 440 / (hi - lo); let s = line([14, 60], [486, 60]);
  for (let v = lo; v <= hi; v++) s += line([X(v), 54], [X(v), 66]) + T(X(v), 88, v, 'mt', 17);
  s += `<path d="M${X(a)} 60V32H${X(b)}V60" class="ac"/>`;
  s += `<circle cx="${X(a)}" cy="60" r="7" class="${aIn ? 'dotf' : 'doto'}"/><circle cx="${X(b)}" cy="60" r="7" class="${bIn ? 'dotf' : 'doto'}"/>`;
  return svg(500, 100, s, '수의 범위를 나타낸 수직선');
}
function twoTri(P, marks1, marks2) {
  /* P: 위, 왼쪽 아래, 오른쪽 아래. 두 번째 삼각형은 좌우로 뒤집은 모양 */
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]), W = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys), k = Math.min(170 / W, 135 / H);
  const A = P.map(p => [48 + (p[0] - Math.min(...xs)) * k + (170 - W * k) / 2, 34 + (p[1] - Math.min(...ys)) * k]);
  const B0 = A.map(p => [500 - p[0], p[1]]), B = [B0[0], B0[2], B0[1]]; /* 위, 왼쪽, 오른쪽 */
  let s = '';
  [[A, 'ㄱㄴㄷ', marks1], [B, 'ㄹㅁㅂ', marks2]].forEach(([q, n, m]) => {
    const c = cen(q); s += poly(q);
    q.forEach((v, i) => { const o = away(v, c, 17); s += T(o[0], o[1] + 6, n[i], 'nm', 18); });
    (m.side || []).forEach(([i, j, t]) => { const o = sideOut(q[i], q[j], c, 24); s += T(o[0], o[1] + 6, t, 'mt', 16); });
    (m.ang || []).forEach(([i, t]) => { const o = away(q[i], c, -34); s += T(o[0], o[1] + (i ? 3 : 14), t, 'mt', 15); });
  });
  return svg(500, 212, s, '서로 합동인 두 삼각형');
}
const triBySides = (ab, bc, ca) => { const x = (ab * ab + bc * bc - ca * ca) / (2 * bc); return [[x, 0], [0, Math.sqrt(ab * ab - x * x)], [bc, Math.sqrt(ab * ab - x * x)]]; };
const triByAng = (b, c) => { const tb = Math.tan(b * Math.PI / 180), tc = Math.tan(c * Math.PI / 180), h = 1 / (1 / tb + 1 / tc); return [[h / tb, 0], [0, h], [1, h]]; };
function cuboid(o) {
  o = o || {}; const w = o.w || 170, h = o.h || 100, dx = o.dx || 70, dy = o.dy || 45, x = 60, y = 30 + dy;
  const V = { ㄴ: [x, y], ㄷ: [x + w, y], ㅂ: [x, y + h], ㅅ: [x + w, y + h], ㄱ: [x + dx, y - dy], ㄹ: [x + w + dx, y - dy], ㅁ: [x + dx, y + h - dy], ㅇ: [x + w + dx, y + h - dy] };
  let s = ''; if (o.fill) s += poly([...o.fill].map(k => V[k]), 'hl');
  for (const e of ['ㅁㄱ', 'ㅁㅂ', 'ㅁㅇ']) s += line(V[e[0]], V[e[1]], 'ds');
  for (const e of ['ㄱㄴ', 'ㄴㄷ', 'ㄷㄹ', 'ㄹㄱ', 'ㄴㅂ', 'ㅂㅅ', 'ㅅㄷ', 'ㅅㅇ', 'ㅇㄹ']) s += line(V[e[0]], V[e[1]]);
  if (o.names) { const c = [x + (w + dx) / 2, y + (h - dy) / 2]; for (const k in V) { const q = k === 'ㅁ' ? [V[k][0] + 13, V[k][1] - 12] : k === 'ㄷ' ? [V[k][0] - 13, V[k][1] + 15] : away(V[k], c, 15); s += T(q[0], q[1] + 6, k, 'nm', 17); } }
  if (o.dim) { s += T(x + w / 2, y + h + 24, o.dim[0] + ' cm', 'mt', 16) + T(x + w + dx / 2 + 26, y + h - dy / 2 + 16, o.dim[1] + ' cm', 'mt', 16) + T(x - 32, y + h / 2 + 6, o.dim[2] + ' cm', 'mt', 16); }
  return svg(w + dx + 125, h + dy + 66, s, '직육면체 겨냥도');
}
/* 전개도: 칸 목록 [줄, 칸] */
const row = (r, ...c) => c.map(x => [r, x]);
const NETS = [];
for (const [i, j] of [[0, 0], [0, 1], [0, 2], [0, 3], [1, 1], [1, 2]]) NETS.push([...row(0, i), ...row(1, 0, 1, 2, 3), ...row(2, j)]);
for (const j of [1, 2, 3]) NETS.push([...row(0, 0, 1), ...row(1, 1, 2, 3), ...row(2, j)]);
NETS.push([...row(0, 0, 1), ...row(1, 1, 2), ...row(2, 2, 3)], [...row(0, 0, 1, 2), ...row(1, 2, 3, 4)]);
const NOTNETS = [[...row(0, 0, 1, 2), ...row(1, 0, 1, 2)], [...row(0, 0, 1), ...row(1, 0, 1, 2, 3)], [...row(0, 0, 3), ...row(1, 0, 1, 2, 3)], [...row(0, 0, 2), ...row(1, 0, 1, 2, 3)], [...row(0, 0), ...row(1, 0, 1, 2, 3, 4)], [...row(0, 1), ...row(1, 0, 1, 2, 3, 4)], [...row(0, 0, 1, 2), ...row(1, 1), ...row(2, 1, 2)], [...row(0, 1), ...row(1, 0, 1, 2), ...row(2, 0, 1)]];
/* 실제로 접어 보고 각 칸이 향하는 방향을 구한다 */
function fold(net) {
  const key = c => c.join(), has = new Map(net.map((c, i) => [key(c), i])), out = Array(net.length), neg = v => v.map(x => -x);
  const go = (i, n, r, d) => { if (out[i]) return; out[i] = n; const [y, x] = net[i];
    const nb = [[[y, x + 1], r, neg(n), d], [[y, x - 1], neg(r), n, d], [[y + 1, x], d, r, neg(n)], [[y - 1, x], neg(d), r, n]];
    for (const [c, n2, r2, d2] of nb) if (has.has(key(c))) go(has.get(key(c)), n2, r2, d2); };
  go(0, [0, 0, 1], [1, 0, 0], [0, 1, 0]); return out;
}
const isNet = net => new Set(fold(net).map(v => v.map(x => x || 0).join())).size === 6;
function netSvg(net, names, sz) { sz = sz || 46; const h = Math.max(...net.map(c => c[0])) + 1, w = Math.max(...net.map(c => c[1])) + 1;
  return svg(w * sz + 8, h * sz + 8, net.map(([r, c], i) => `<rect x="${4 + c * sz}" y="${4 + r * sz}" width="${sz}" height="${sz}" class="sh"/>` + (names ? T(4 + c * sz + sz / 2, 4 + r * sz + sz / 2 + 7, names[i], 'nm', 19) : '')).join(''), '전개도'); }
const reg = (n, r, cx, cy) => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
/* 이름, 점, 대칭축 수, 점대칭 여부 */
const SHAPES = [
  ['정삼각형', reg(3, 48, 60, 66), 3, 0], ['정사각형', [[20, 20], [100, 20], [100, 100], [20, 100]], 4, 1], ['정오각형', reg(5, 47, 60, 63), 5, 0], ['정육각형', reg(6, 48, 60, 60), 6, 1],
  ['직사각형', [[10, 32], [110, 32], [110, 88], [10, 88]], 2, 1], ['마름모', [[60, 8], [96, 60], [60, 112], [24, 60]], 2, 1], ['이등변삼각형', [[60, 10], [92, 106], [28, 106]], 1, 0], ['평행사변형', [[36, 30], [114, 30], [84, 90], [6, 90]], 0, 1],
  ['', [[36, 28], [84, 28], [112, 92], [8, 92]], 1, 0], ['', [[12, 20], [72, 20], [72, 48], [108, 48], [108, 100], [48, 100], [48, 72], [12, 72]], 0, 1], ['', [[14, 100], [14, 26], [112, 100]], 0, 0], ['', [[18, 12], [40, 12], [40, 66], [110, 66], [110, 108], [18, 108]], 0, 0], ['', [[12, 98], [30, 20], [82, 34], [112, 106]], 0, 0]];
const shapeSvg = s => svg(120, 120, poly(s[1]), s[0] || '도형');
function clock(h, m) { let s = '<circle cx="100" cy="100" r="92" class="sh"/>'; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; s += T(100 + 74 * Math.sin(a), 107 - 74 * Math.cos(a), i, 'nm', 19); }
  const H = (h % 12 + m / 60) * Math.PI / 6, M = m * Math.PI / 30; s += `<line x1="100" y1="100" x2="${(100 + 38 * Math.sin(H)).toFixed(1)}" y2="${(100 - 38 * Math.cos(H)).toFixed(1)}" class="hh"/><line x1="100" y1="100" x2="${(100 + 60 * Math.sin(M)).toFixed(1)}" y2="${(100 - 60 * Math.cos(M)).toFixed(1)}" class="mh"/><circle cx="100" cy="100" r="5" class="dotf"/>`; return svg(200, 200, s, '시계'); }
/* 셀 수 있는 그림 5가지 */
const OBJ = {
  사과: '<circle cx="20" cy="23" r="13" fill="#e0574d"/><path d="M20 12q1-6 6-8" fill="none" stroke="#6b4a2f" stroke-width="2.5" stroke-linecap="round"/><path d="M22 9q7-6 11-1q-5 5-11 1z" fill="#5b9a4a"/>',
  공: '<circle cx="20" cy="20" r="14" fill="#4a86d8"/><path d="M7 16q13 8 26 0M8 27q12-7 24 0" fill="none" stroke="#fff" stroke-width="2.5"/>',
  나뭇잎: '<path d="M7 33Q4 9 33 7Q34 33 7 33z" fill="#58a15c"/><path d="M8 32L27 13" stroke="#fff" stroke-width="2.2"/>',
  물고기: '<path d="M4 20Q15 6 28 19L36 11V29L28 21Q15 34 4 20z" fill="#ee9440"/><circle cx="12" cy="18" r="2" fill="#1c2b3a"/>',
  단추: '<circle cx="20" cy="20" r="14" fill="#9a72c4"/><g fill="#fff"><circle cx="16" cy="16" r="2.4"/><circle cx="24" cy="16" r="2.4"/><circle cx="16" cy="24" r="2.4"/><circle cx="24" cy="24" r="2.4"/></g>' };
const UNIT = { 사과: '개', 공: '개', 나뭇잎: '장', 물고기: '마리', 단추: '개' };
function things(name, n, cross) { const per = n > 10 ? 10 : 5, gap = 44, rows = Math.ceil(n / per), w = Math.min(n, per); let s = '';
  for (let i = 0; i < n; i++) { const x = (i % per) * gap + (per === 10 && i % 10 > 4 ? 14 : 0) + 4, y = Math.floor(i / per) * gap + 4; s += `<g transform="translate(${x} ${y})">${OBJ[name]}${cross && i >= n - cross ? '<path d="M4 36L36 4" class="cut"/>' : ''}</g>`; }
  return svg(w * gap + 8 + (per === 10 ? 14 : 0), rows * gap + 6, s, name + ' 그림'); }
function tens(t, u) { let s = '', x = 6; for (let i = 0; i < t; i++) { for (let k = 0; k < 10; k++) s += `<rect x="${x + k * 4.4}" y="8" width="3.6" height="84" rx="1.5" class="stk"/>`; s += `<rect x="${x - 2}" y="42" width="47.5" height="13" rx="3" class="band"/>`; x += 58; } x += 6; for (let k = 0; k < u; k++) { s += `<rect x="${x}" y="8" width="5" height="84" rx="2" class="stk"/>`; x += 12; } return svg(x + 6, 100, s, '10개씩 묶음과 낱개'); }
const bond = (a, b, c) => svg(220, 150, `${line([110, 38], [52, 112])}${line([110, 38], [168, 112])}` + [[110, 34, a], [52, 114, b], [168, 114, c]].map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="29" class="${t === '□' ? 'qq' : 'sh'}"/>` + T(x, y + 10, t === '□' ? '?' : t, 'nm', 29)).join(''), '수 가르기와 모으기');
const COL = ['#4a86d8', '#e0574d', '#eeb23c', '#58a15c', '#9a72c4', '#ee9440', '#46aeb8', '#8a6a52', '#dc7fa6'], COLN = ['파란색', '빨간색', '노란색', '초록색', '보라색', '주황색', '하늘색', '갈색', '분홍색'];
const flat = { 동그라미: c => `<circle cx="24" cy="24" r="18" fill="${c}"/>`, 세모: c => `<path d="M24 5L44 41H4z" fill="${c}"/>`, 네모: c => `<rect x="7" y="7" width="34" height="34" fill="${c}"/>` };
const one = (k, c) => svg(48, 48, flat[k](c || COL[0]), k);
const solid = { 상자: ['<path d="M20 44L70 24L118 40L68 62z" fill="#f0c070"/><path d="M20 44V88L68 108V62z" fill="#dca14a"/><path d="M118 40V84L68 108V62z" fill="#c68a36"/>', '<path d="M14 58L84 34L122 48L52 74z" fill="#8bb4ea"/><path d="M14 58V80L52 97V74z" fill="#4a86d8"/><path d="M122 48V70L52 97V74z" fill="#386db5"/>'],
  둥근기둥: ['<path d="M32 28V96A36 13 0 0 0 104 96V28z" fill="#58a15c"/><ellipse cx="68" cy="28" rx="36" ry="13" fill="#9ccd9d"/>', '<path d="M22 48V86A46 17 0 0 0 114 86V48z" fill="#e0574d"/><ellipse cx="68" cy="48" rx="46" ry="17" fill="#f2a29b"/>'],
  공: ['<circle cx="68" cy="64" r="44" fill="#ee9440"/><ellipse cx="54" cy="46" rx="13" ry="8" fill="#fbd3aa"/>', '<circle cx="68" cy="66" r="36" fill="#9a72c4"/><ellipse cx="57" cy="52" rx="10" ry="6" fill="#d3bfe8"/>'] };
const solidSvg = k => svg(136, 120, pk(solid[k]), k === '상자' ? '네모난 상자 모양 물건' : k === '공' ? '공 모양 물건' : '둥근기둥 모양 물건');

/* ---------- 시우: 5학년 2학기 ---------- */
const S = {};
const RNG4 = ['이상', '이하', '초과', '미만'];
S.u1 = {
  셈: () => { const a = ri(11, 70), b = a + ri(4, 12), lo = pk(['이상', '초과']), hi = pk(['이하', '미만']), f = lo === '이상' ? a : a + 1, l = hi === '이하' ? b : b - 1;
    return { q: `${a} ${lo} ${b} ${hi}인 자연수는 모두 몇 개인가요?`, a: int(l - f + 1, '개'), s: [`${a} ${lo}이면 ${J(a, '은/는')} ${lo === '이상' ? '들어가고' : '들어가지 않고'}, ${b} ${hi}이면 ${J(b, '은/는')} ${hi === '이하' ? '들어가요.' : '들어가지 않아요.'}`, `그래서 ${f}부터 ${l}까지예요.`, `${l} − ${f} + 1 = ${l - f + 1}`] }; },
  고르기: () => { const a = ri(12, 60), b = a + ri(6, 14), lo = pk(['이상', '초과']), hi = pk(['이하', '미만']); const right = lo === '이상' && R() < .5 ? a : hi === '이하' && R() < .6 ? b : ri(a + 1, b - 1);
    const w = [lo === '초과' ? a : a - 1, hi === '미만' ? b : b + 1, R() < .5 ? a - ri(2, 5) : b + ri(2, 5)];
    return { q: `${a} ${lo} ${b} ${hi}인 수를 고르세요.`, a: pick(right, w, 'num'), s: ['이상과 이하는 그 수를 포함하고, 초과와 미만은 포함하지 않아요.', `${J(a, '은/는')} ${lo === '이상' ? '포함' : '빼고'}, ${J(b, '은/는')} ${hi === '이하' ? '포함' : '빼고'} 살펴보면 ${J(right, '이/가')} 범위 안에 있어요.`] }; },
  수직선: () => { const lo = ri(10, 60), a = lo + ri(1, 2), b = a + ri(3, 5), x = R() < .5, y = R() < .5, t = (i, j) => `${a} ${i ? '이상' : '초과'} ${b} ${j ? '이하' : '미만'}인 수`;
    return { q: '수직선에 나타낸 수의 범위로 알맞은 것을 고르세요.', f: numLine(lo, lo + 8, a, x, b, y), a: pick(t(x, y), [t(!x, y), t(x, !y), t(!x, !y)]), s: ['색칠한 점(●)은 그 수를 포함하고, 빈 점(○)은 포함하지 않아요.', `${J(a, '은/는')} ${x ? '●이므로 이상' : '○이므로 초과'}, ${J(b, '은/는')} ${y ? '●이므로 이하예요' : '○이므로 미만이에요'}.`] }; },
  어림: () => { const way = pk(['올림', '버림', '반올림']), [u, un] = pk([[10, '십의 자리'], [100, '백의 자리'], [1000, '천의 자리']]); let n; do n = ri(1000, 9999); while (n % u === 0);
    const dn = Math.floor(n / u) * u, r = n % u, dg = Math.floor(r / (u / 10)), v = way === '올림' ? dn + u : way === '버림' ? dn : dg >= 5 ? dn + u : dn, below = { 10: '일', 100: '십', 1000: '백' }[u];
    return { q: `${J(n, '을/를')} ${way}하여 ${un}까지 나타내면 얼마인가요?`, a: int(v), s: way === '올림' ? [`${un} 아래에 있는 ${J(r, '을/를')} ${u}으로 보고 올려요.`, `${dn} + ${u} = ${v}`] : way === '버림' ? [`${un} 아래에 있는 ${J(r, '을/를')} 0으로 보고 버려요.`, `답은 ${v}이에요.`] : [`반올림할 때는 바로 아래 자리인 ${below}의 자리 숫자를 봐요. 숫자는 ${dg}이에요.`.replace(/([2459])이에요/, '$1예요'), dg >= 5 ? '5, 6, 7, 8, 9이면 올려요.' : '0, 1, 2, 3, 4이면 버려요.', `답은 ${J(v, '이에요/예요')}.`] }; },
  소수어림: () => { const way = pk(['올림', '버림', '반올림']), n = ri(1, 9) * 1000 + ri(1, 9) * 100 + ri(1, 9) * 10 + ri(1, 9), two = R() < .5, u = two ? 10 : 100, un = two ? '소수 둘째 자리' : '소수 첫째 자리', dn = Math.floor(n / u) * u, dg = Math.floor(n % u / (u / 10)), up = way === '올림' || (way === '반올림' && dg >= 5), v = (up ? dn + u : dn) / 1000;
    return { q: `${J(n / 1000, '을/를')} ${way}하여 ${un}까지 나타내면 얼마인가요?`, a: dec(v), s: [way === '반올림' ? `${two ? '소수 셋째' : '소수 둘째'} 자리 숫자가 ${dg}이므로 ${up ? '올려요' : '버려요'}.` : `${un} 아래에 있는 수를 ${up ? '올려요' : '버려요'}.`, `${n / 1000} → ${nice(v)}`] }; },
  생활: () => { const [th, box] = pk([['귤', '상자'], ['구슬', '봉지'], ['색종이', '묶음']]), c = th === '색종이' ? '장' : '개', u = pk([10, 100]); let n; do n = ri(u === 10 ? 101 : 1001, u === 10 ? 989 : 4989); while (n % u === 0); const all = R() < .5, dn = Math.floor(n / u), v = all ? dn + 1 : dn;
    return { q: all ? `${th} ${n}${c}를 한 ${box}에 ${u}${c}씩 모두 담으려고 합니다. ${J(box, '은/는')} 적어도 몇 ${box} 필요한가요?`.replace('장를', '장을').replace(/(상자|봉지|묶음)(은|는) 적어도 몇 \1/, '적어도 몇 $1가').replace('묶음가', '묶음이') : `${th} ${n}${c}를 한 ${box}에 ${u}${c}씩 담아 팔려고 합니다. 최대 몇 ${J(box, '을/를')} 팔 수 있나요?`.replace('장를', '장을'), a: int(v, box), s: [`${n} ÷ ${u} = ${dn} … ${n % u}`, all ? `남는 ${n % u}${c}도 담아야 하므로 올림해요. ${dn} + 1 = ${v}` : `남는 ${n % u}${c}로는 한 ${box}가 안 되므로 버림해요. 답은 ${v}${box}예요.`.replace('묶음가', '묶음이').replace('묶음예요', '묶음이에요')] }; },
  거꾸로: () => { const v = ri(12, 98) * 10, big = R() < .5; return { q: `반올림하여 십의 자리까지 나타내면 ${J(v, '이/가')} 되는 자연수 중에서 가장 ${big ? '큰' : '작은'} 수를 쓰세요.`, a: int(big ? v + 4 : v - 5), s: ['일의 자리 숫자가 5 이상이면 올리고, 4 이하이면 버려요.', `그래서 ${v - 5} 이상 ${v + 4} 이하인 자연수가 모두 ${J(v, '이/가')} 돼요.`, `가장 ${big ? '큰' : '작은'} 수는 ${J(big ? v + 4 : v - 5, '이에요/예요')}.`] }; }
};
const pf = (lo, hi) => { let n, d; do { d = ri(lo, hi); n = ri(1, d - 1); } while (gcd(n, d) > 1); return [n, d]; };
/* 곱셈 풀이: 가분수끼리 곱하고 약분하기 */
function mulSteps(fs, first) { const n = fs.reduce((a, f) => a * f[0], 1), d = fs.reduce((a, f) => a * f[1], 1), g = gcd(n, d), out = first ? [first] : [];
  out.push(`분자끼리, 분모끼리 곱하면 ${fs.map(f => f[1] === 1 ? f[0] : fr(f[0], f[1])).join(' × ')} = ${fr(n, d)}${J(fr(n, d), '이에요/예요').slice(fr(n, d).length)}.`);
  if (g > 1) out.push(`분자와 분모를 둘의 최대공약수 ${J(g, '으로/로')} 나누어 약분하면 ${d / g === 1 ? n / g : fr(n / g, d / g)}${J(String(n / g), '이에요/예요').slice(String(n / g).length)}.`);
  if (n / g > d / g && d / g > 1) out.push(`대분수로 바꾸면 ${fmt(n, d)}`); return out; }
S.u2 = {
  진분수자연수: () => { const [n, d] = pf(3, 12), k = ri(2, 12), sw = R() < .4, f = [[n, d], [k, 1]]; return { q: (sw ? `${k} × ${fr(n, d)}` : `${fr(n, d)} × ${k}`) + ' = □', e: 1, a: frac(n * k, d), s: mulSteps(sw ? f.reverse() : f) }; },
  대분수자연수: () => { const [n, d] = pf(2, 9), w = ri(1, 3), k = ri(2, 8), N = w * d + n; return { q: `${mixed(w, n, d)} × ${k} = □`, e: 1, a: frac(N * k, d), s: mulSteps([[N, d], [k, 1]], `대분수를 가분수로 바꾸면 ${mixed(w, n, d)} = ${fr(N, d)}`) }; },
  진분수끼리: () => { const a = pf(2, 10), b = pf(2, 10); return { q: `${fr(...a)} × ${fr(...b)} = □`, e: 1, a: frac(a[0] * b[0], a[1] * b[1]), s: mulSteps([a, b]) }; },
  대분수끼리: () => { const a = pf(2, 6), b = pf(2, 6), x = ri(1, 3), y = ri(1, 2), A = [x * a[1] + a[0], a[1]], B = [y * b[1] + b[0], b[1]]; return { q: `${mixed(x, ...a)} × ${mixed(y, ...b)} = □`, e: 1, a: frac(A[0] * B[0], A[1] * B[1]), s: mulSteps([A, B], `대분수를 가분수로 바꾸면 ${mixed(x, ...a)} = ${fr(...A)}, ${mixed(y, ...b)} = ${fr(...B)}`) }; },
  세분수: () => { const a = pf(2, 6), b = pf(2, 6), c = pf(2, 6); return { q: `${fr(...a)} × ${fr(...b)} × ${fr(...c)} = □`, e: 1, a: frac(a[0] * b[0] * c[0], a[1] * b[1] * c[1]), s: mulSteps([a, b, c]) }; },
  생활: () => { if (R() < .5) { const [n, d] = pf(3, 8), t = d * ri(3, 9); return { q: `책이 모두 ${t}권 있습니다. 그중 ${J(fr(n, d), '이/가')} 동화책이라면 동화책은 몇 권인가요?`, a: int(t * n / d, '권'), s: [`전체의 ${fr(n, d)}만큼을 구하므로 곱해요. ${t} × ${fr(n, d)}`, `${t} ÷ ${d} = ${t / d}이고, ${t / d}의 ${n}배는 ${t * n / d}이에요.`.replace(/([24])이고/, '$1이고').replace(/([2459])이에요/, '$1예요')] }; }
    const a = pf(3, 9), b = pf(3, 6); return { q: `리본이 ${fr(...a)} m 있습니다. 그중 ${J(fr(...b), '을/를')} 썼다면 쓴 리본은 몇 m인가요?`, a: frac(a[0] * b[0], a[1] * b[1], 'm'), s: mulSteps([a, b], `${fr(...a)} m의 ${fr(...b)}만큼이므로 곱해요.`) }; }
};
S.u3 = {
  대응변: () => { const t = pk([[5, 8, 9], [6, 10, 9], [7, 11, 10], [4, 7, 8], [8, 12, 11]]), [ab, bc, ca] = t, [nm, to, v] = pk([['ㄹㅁ', 'ㄱㄷ', ca], ['ㄹㅂ', 'ㄱㄴ', ab], ['ㅁㅂ', 'ㄷㄴ', bc]]);
    return { q: `두 삼각형은 서로 합동입니다. 변 ${nm}은 몇 cm인가요?`, f: twoTri(triBySides(...t), { side: [[0, 1, ab + ' cm'], [1, 2, bc + ' cm'], [2, 0, ca + ' cm']] }, {}), a: int(v, 'cm'), s: ['두 삼각형은 좌우로 뒤집힌 모양이에요. 겹쳤을 때 만나는 변을 찾아요.', `변 ${nm}의 대응변은 변 ${to}이에요.`, `합동인 도형에서 대응변의 길이는 같으므로 ${v} cm예요.`] }; },
  대응각: () => { let b, c; do { b = ri(7, 15) * 5; c = ri(6, 12) * 5; } while (Math.abs(b - c) < 15 || 180 - b - c < 35); const apex = R() < .6;
    return { q: `두 삼각형은 서로 합동입니다. ${apex ? '각 ㅁㄹㅂ' : '각 ㄹㅁㅂ'}은 몇 도인가요?`, f: twoTri(triByAng(b, c), { ang: [[1, b + '°'], [2, c + '°']] }, {}), a: int(apex ? 180 - b - c : c, '°'), s: apex ? ['각 ㅁㄹㅂ의 대응각은 각 ㄷㄱㄴ이에요.', '삼각형의 세 각의 크기의 합은 180°예요.', `180 − ${b} − ${c} = ${180 - b - c}이므로 ${180 - b - c}°예요.`] : ['각 ㄹㅁㅂ의 대응각은 각 ㄱㄷㄴ이에요.', `합동인 도형에서 대응각의 크기는 같으므로 ${c}°예요.`] }; },
  대칭축: () => { const s = pk(SHAPES.slice(0, 7)); return { q: `${J(s[0], '은/는')} 선대칭도형입니다. 대칭축은 모두 몇 개인가요?`, f: shapeSvg(s), a: int(s[2], '개'), s: ['대칭축은 접었을 때 도형이 완전히 겹치는 직선이에요.', /^정/.test(s[0]) ? `정다각형의 대칭축은 변의 수와 같아서 ${s[2]}개예요.` : s[0] === '직사각형' ? '가로로 반, 세로로 반 접는 2개예요. 대각선으로 접으면 겹치지 않아요.' : s[0] === '마름모' ? '두 대각선이 대칭축이어서 2개예요.' : '위 꼭짓점에서 밑변의 가운데로 내린 직선 1개예요.'] }; },
  대칭고르기: () => { const pt = R() < .5, ok = SHAPES.filter(s => pt ? s[3] : s[2]), no = SHAPES.filter(s => pt ? !s[3] : !s[2]), r = pk(ok), w = shuf(no).slice(0, 3); return { q: `${pt ? '점대칭도형' : '선대칭도형'}을 고르세요.`, a: pick(shapeSvg(r), w.map(shapeSvg), 'fig'), s: pt ? ['점대칭도형은 한 점을 중심으로 180° 돌렸을 때 처음 도형과 완전히 겹쳐요.', '종이를 거꾸로 돌려서 봐도 똑같은 모양을 찾으면 돼요.'] : ['선대칭도형은 한 직선을 따라 접었을 때 완전히 겹쳐요.', '반으로 접어 양쪽이 똑같아지는 직선이 있는지 살펴보면 돼요.'] }; },
  선대칭둘레: () => { const a = ri(4, 8), b = a + ri(2, 6), w = a * .8, h1 = Math.sqrt(a * a - w * w), h2 = Math.sqrt(b * b - w * w), k = 165 / (h1 + h2), P = [[120, 22], [120 + w * k, 22 + h1 * k], [120, 187], [120 - w * k, 22 + h1 * k]], c = [120, 22 + h1 * k], o1 = sideOut(P[0], P[3], c, 26), o2 = sideOut(P[3], P[2], c, 28);
    return { q: '직선 ㄱㄴ을 대칭축으로 하는 선대칭도형입니다. 이 도형의 둘레는 몇 cm인가요?', f: svg(240, 212, poly(P) + line([120, 4], [120, 206], 'ds') + T(134, 14, 'ㄱ', 'nm', 16) + T(134, 209, 'ㄴ', 'nm', 16) + T(o1[0], o1[1] + 4, a + ' cm', 'mt', 15) + T(o2[0], o2[1] + 6, b + ' cm', 'mt', 15), '선대칭도형'), a: int(2 * (a + b), 'cm'), s: ['선대칭도형에서 대응변의 길이는 같아요. 오른쪽 두 변도 왼쪽과 같아요.', `(${a} + ${b}) × 2 = ${2 * (a + b)}`] }; },
  점대칭: () => { const a = ri(3, 12), P = [[70, 26], [250, 26], [190, 146], [10, 146]].map(p => [p[0] + 20, p[1]]), O = [150, 86], back = R() < .5, A = away(P[0], O, 15), C = away(P[2], O, 15), m = mid(P[0], O);
    return { q: `점 ㅇ을 대칭의 중심으로 하는 점대칭도형입니다. 선분 ${back ? 'ㄱㄷ' : 'ㄱㅇ'}이 ${back ? 2 * a : a} cm일 때 선분 ${back ? 'ㄷㅇ' : 'ㄱㄷ'}은 몇 cm인가요?`, f: svg(300, 176, poly(P) + line(P[0], P[2], 'ds') + '<circle cx="150" cy="86" r="4.5" class="dotf"/>' + T(150, 72, 'ㅇ', 'nm', 17) + [0, 1, 2, 3].map(i => { const q = away(P[i], O, 15); return T(q[0], q[1] + 6, 'ㄱㄴㄷㄹ'[i], 'nm', 17); }).join(''), '점대칭도형'), a: int(back ? a : 2 * a, 'cm'), s: ['대칭의 중심은 대응점을 이은 선분을 똑같이 둘로 나눠요.', back ? `${2 * a} ÷ 2 = ${a}` : `선분 ㄷㅇ도 ${a} cm이므로 ${a} × 2 = ${2 * a}`] }; }
};
const places = x => (nice(x).split('.')[1] || '').length;
function decMul(x, y) { const p = places(x), q = places(y), X = Math.round(x * 10 ** p), Y = Math.round(y * 10 ** q), v = X * Y / 10 ** (p + q); return { a: dec(v), s: [`소수점이 없다고 생각하고 곱하면 ${X} × ${Y} = ${X * Y}`, `소수점 아래 자리 수는 ${p && q ? `${p} + ${q} = ${p + q}자리` : `${p + q}자리`}예요.`, `${J(X * Y, '에서/에서')} 소수점을 왼쪽으로 ${p + q}칸 옮기면 ${nice(v)}${(X * Y) % 10 === 0 ? ' (끝자리 0은 줄여 써요.)' : ''}`] }; }
const d1 = (a, b) => { let n; do n = ri(a, b); while (n % 10 === 0); return n; };
S.u4 = {
  소수자연수: () => { const x = R() < .5 ? d1(2, 98) / 10 : d1(11, 499) / 100, k = ri(2, 15), sw = R() < .4; return { q: `${sw ? `${k} × ${x}` : `${x} × ${k}`} = □`, e: 1, ...decMul(sw ? k : x, sw ? x : k) }; },
  소수끼리: () => { const x = d1(2, 49) / 10, y = R() < .6 ? d1(2, 39) / 10 : d1(3, 95) / 100; return { q: `${x} × ${y} = □`, e: 1, ...decMul(x, y) }; },
  소수점위치: () => { const X = d1(12, 89), Y = d1(12, 49), [p, q] = pk([[1, 0], [0, 1], [1, 1], [2, 0], [0, 2], [2, 1], [1, 2]]), v = X * Y / 10 ** (p + q); return { q: `${X} × ${Y} = ${X * Y} 입니다. ${nice(X / 10 ** p)} × ${nice(Y / 10 ** q)} 의 값을 고르세요.`, a: pick(nice(v), [nice(v * 10), nice(v / 10), nice(v * 100)], 'num'), s: [`곱하는 두 수의 소수점 아래 자리 수를 더하면 ${p + q}자리예요.`, `${X * Y}에서 소수점을 왼쪽으로 ${p + q}칸 옮기면 ${J(nice(v), '이에요/예요')}.`] }; },
  열배: () => { const x = d1(101, 9899) / pk([100, 1000]), k = pk([10, 100, 1000, .1, .01]), up = k > 1, c = up ? String(k).length - 1 : k === .1 ? 1 : 2, n = up ? x : d1(12, 987), v = n * k; return { q: `${nice(n)} × ${k} = □`, e: 1, a: dec(v), s: [up ? `${J(k, '을/를')} 곱하면 0의 수만큼 소수점이 오른쪽으로 ${c}칸 옮겨져요.` : `${J(k, '을/를')} 곱하면 소수점이 왼쪽으로 ${c}칸 옮겨져요.`, `답은 ${J(nice(v), '이에요/예요')}.`] }; },
  생활: () => { const m = R() < .5, x = d1(11, 29) / 10, y = m ? d1(12, 45) / 10 : ri(3, 9), r = decMul(x, y); r.a.unit = m ? 'm²' : 'km'; return { q: m ? `가로가 ${x} m, 세로가 ${y} m인 직사각형 모양 꽃밭의 넓이는 몇 m²인가요?` : `하루에 ${x} km씩 ${y}일 동안 걸었습니다. 걸은 거리는 모두 몇 km인가요?`, a: r.a, s: [m ? `직사각형의 넓이는 가로 × 세로예요. ${x} × ${y}` : `하루에 걸은 거리 × 날수예요. ${x} × ${y}`, ...r.s] }; }
};
const FACE = ['ㄱㄴㄷㄹ', 'ㅁㅂㅅㅇ', 'ㄴㅂㅅㄷ', 'ㄱㅁㅇㄹ', 'ㄴㅂㅁㄱ', 'ㄷㅅㅇㄹ'], NM = '가나다라마바';
S.u5 = {
  구성: () => { const [q, v, w, s] = pk([['직육면체의 면은 모두 몇 개인가요?', 6, 0, '위와 아래, 앞과 뒤, 왼쪽과 오른쪽을 더해서 6개예요.'], ['직육면체의 모서리는 모두 몇 개인가요?', 12, 0, '길이가 같은 모서리가 4개씩 3쌍이므로 4 × 3 = 12개예요.'], ['직육면체의 꼭짓점은 모두 몇 개인가요?', 8, 0, '윗면에 4개, 아랫면에 4개가 있어서 8개예요.'], ['직육면체 겨냥도에서 보이지 않는 모서리는 몇 개인가요?', 3, 1, '점선으로 그린 모서리가 보이지 않는 모서리예요. 모두 3개예요.'], ['직육면체 겨냥도에서 보이는 모서리는 몇 개인가요?', 9, 1, '모서리 12개 중 점선 3개를 빼면 12 − 3 = 9개예요.'], ['직육면체 겨냥도에서 보이는 면은 몇 개인가요?', 3, 1, '윗면, 앞면, 옆면 이렇게 3개가 보여요.'], ['직육면체 겨냥도에서 보이는 꼭짓점은 몇 개인가요?', 7, 1, '점선 3개가 만나는 꼭짓점 1개만 보이지 않아요. 8 − 1 = 7개예요.']]); return { q, f: cuboid(), a: int(v, '개'), s: [s] }; },
  모서리합: () => { const m = ri(0, 2); if (m === 0) { const a = ri(6, 14), b = ri(3, a - 1), c = ri(3, 9); return { q: '직육면체의 모든 모서리의 길이의 합은 몇 cm인가요?', f: cuboid({ dim: [a, b, c] }), a: int(4 * (a + b + c), 'cm'), s: ['길이가 같은 모서리가 4개씩 3쌍 있어요.', `(${a} + ${b} + ${c}) × 4 = ${a + b + c} × 4 = ${4 * (a + b + c)}`] }; }
    const n = ri(3, 15); return m === 1 ? { q: `한 모서리의 길이가 ${n} cm인 정육면체가 있습니다. 모든 모서리의 길이의 합은 몇 cm인가요?`, a: int(12 * n, 'cm'), s: ['정육면체는 모서리 12개의 길이가 모두 같아요.', `${n} × 12 = ${12 * n}`] } : { q: `모든 모서리의 길이의 합이 ${12 * n} cm인 정육면체가 있습니다. 한 모서리의 길이는 몇 cm인가요?`, a: int(n, 'cm'), s: ['정육면체는 모서리 12개의 길이가 모두 같아요.', `${12 * n} ÷ 12 = ${n}`] }; },
  평행한면: () => { const i = ri(0, 5), o = i ^ 1, w = shuf([0, 1, 2, 3, 4, 5].filter(k => k !== i && k !== o)).slice(0, 3); return { q: `직육면체에서 색칠한 면 ${FACE[i]}과 평행한 면을 고르세요.`, f: cuboid({ names: 1, fill: FACE[i] }), a: pick('면 ' + FACE[o], w.map(k => '면 ' + FACE[k])), s: ['서로 마주 보는 두 면이 평행해요. 두 면은 만나지 않아요.', `면 ${FACE[i]}과 마주 보는 면은 면 ${FACE[o]}이에요.`] }; },
  둘레: () => { const a = ri(6, 14), b = ri(3, a - 1), c = ri(3, 9); return { q: '직육면체에서 색칠한 면과 평행한 면의 둘레는 몇 cm인가요?', f: cuboid({ dim: [a, b, c], fill: FACE[0] }), a: int(2 * (a + b), 'cm'), s: ['평행한 두 면은 모양과 크기가 같아요. 색칠한 면의 둘레를 구하면 돼요.', `(${a} + ${b}) × 2 = ${2 * (a + b)}`] }; },
  전개도마주: () => { const net = pk(NETS), d = fold(net), nm = shuf([...NM]), i = ri(0, 5), o = d.findIndex(v => v.every((x, k) => x + d[i][k] === 0)); const w = shuf([0, 1, 2, 3, 4, 5].filter(k => k !== i && k !== o)).slice(0, 3); return { q: `전개도를 접어 정육면체를 만들었을 때 면 ${J(nm[i], '과/와')} 마주 보는 면을 고르세요.`, f: netSvg(net, nm), a: pick('면 ' + nm[o], w.map(k => '면 ' + nm[k])), s: ['한 줄로 이어진 면은 한 칸 건너뛴 면과 마주 봐요.', '면 ' + nm[i] + '를 바닥에 놓고 나머지를 접어 올려 보세요.', `면 ${J(nm[i], '과/와')} 마주 보는 면은 면 ${nm[o]}예요.`] }; },
  전개도고르기: () => { const r = pk(NETS), w = shuf(NOTNETS).slice(0, 3); return { q: '정육면체의 전개도가 될 수 있는 것을 고르세요.', a: pick(netSvg(r), w.map(n => netSvg(n)), 'fig'), s: ['정육면체의 전개도는 면이 6개이고, 접었을 때 서로 겹치는 면이 없어야 해요.', '나머지 그림은 접으면 두 면이 같은 자리에 겹치고 한 면이 비어요.'] }; }
};
const LIKE = ['불가능하다', '~아닐 것 같다', '반반이다', '~일 것 같다', '확실하다'];
S.u6 = {
  평균: () => { const k = pk([4, 5]), m = ri(8, 40); let a; do { a = Array.from({ length: k - 1 }, () => m + ri(-7, 7)); a.push(m * k - a.reduce((x, y) => x + y, 0)); } while (a[k - 1] < m - 8 || a[k - 1] > m + 8 || new Set(a).size < 3); const [t, u] = pk([['책을 읽은 시간', '분'], ['넘은 줄넘기 수', '번'], ['딴 딸기 수', '개']]);
    return { q: `요일별로 ${t}입니다. 하루 평균은 몇 ${u}인가요?`, f: table(['월', '화', '수', '목', '금'].slice(0, k), a, `${t}(${u})`), a: int(m, u), s: ['평균은 자료의 값을 모두 더한 수를 자료의 수로 나눈 값이에요.', `${a.join(' + ')} = ${m * k}`, `${m * k} ÷ ${k} = ${m}`] }; },
  모르는값: () => { const k = pk([4, 5]), m = ri(70, 92); let a; do { a = Array.from({ length: k - 1 }, () => m + ri(-8, 8)); a.push(m * k - a.reduce((x, y) => x + y, 0)); } while (a[k - 1] < 55 || a[k - 1] > 100 || a.some(x => x > 100)); const sm = m * k - a[k - 1], sub = ['국어', '수학', '사회', '과학', '영어'].slice(0, k), h = ri(0, k - 1), v = a.pop(); a.splice(h, 0, v); return { q: `${k}과목 점수의 평균이 ${m}점입니다. ${J(sub[h], '은/는')} 몇 점인가요?`, f: table(sub, a.map((x, i) => i === h ? '?' : x), '점수(점)'), a: int(v, '점'), s: [`점수의 합은 평균 × 과목 수예요. ${m} × ${k} = ${m * k}`, `나머지 ${k - 1}과목의 합은 ${sm}점이에요.`, `${m * k} − ${sm} = ${v}`] }; },
  평균비교: () => { let a, b, n, m; do { n = ri(3, 5); m = ri(3, 5); a = ri(12, 30); b = a + pk([-3, -2, -1, 1, 2, 3]); } while (n === m || (a * n > b * m) === (a > b)); return { q: `가 모둠 ${n}명은 고리를 모두 ${a * n}개, 나 모둠 ${m}명은 모두 ${b * m}개 걸었습니다. 한 명당 평균이 더 많은 모둠은 어디인가요?`, a: pick(a > b ? '가 모둠' : '나 모둠', [], 'text', ['가 모둠', '나 모둠']), s: ['사람 수가 다르므로 합이 아니라 평균을 비교해요.', `가 모둠: ${a * n} ÷ ${n} = ${a}`, `나 모둠: ${b * m} ÷ ${m} = ${b}`] }; },
  가능성말: () => { const i = ri(0, 4), t = pk([4, 6, 8]), r = [0, 1, t / 2, t - 1, t][i], c = pk([['빨간색', '파란색'], ['흰색', '검은색'], ['노란색', '초록색']]), bag = r === 0 ? `${c[1]} 구슬만 ${t}개` : r === t ? `${c[0]} 구슬만 ${t}개` : `${c[0]} 구슬 ${r}개와 ${c[1]} 구슬 ${t - r}개`; return { q: `주머니에 ${bag}${/개$/.test(bag) ? '가' : ''} 들어 있습니다. 구슬 한 개를 꺼낼 때 ${c[0]}일 가능성을 고르세요.`, a: pick(LIKE[i], [], 'text', LIKE), s: [r === 0 ? `${c[0]} 구슬이 하나도 없으므로 불가능해요.` : r === t ? `모두 ${c[0]} 구슬이므로 확실해요.` : r * 2 === t ? '두 색의 구슬 수가 같으므로 반반이에요.' : `${t}개 중 ${c[0]}은 ${r}개뿐이므로 ‘${LIKE[i]}’로 나타내요.`.replace(r > 1 ? '개뿐이므로' : '\u0000', '개나 되므로')] }; },
  가능성수: () => { const [q, i, s] = pk([['동전을 던질 때 그림 면이 나올', 1, '그림 면과 숫자 면 중 하나이므로 반반이에요.'], ['주사위를 굴릴 때 나온 눈의 수가 짝수일', 1, '짝수는 2, 4, 6으로 3가지, 홀수도 3가지여서 반반이에요.'], ['주사위를 굴릴 때 나온 눈의 수가 7일', 0, '주사위 눈은 1부터 6까지이므로 불가능해요.'], ['주사위를 굴릴 때 나온 눈의 수가 6 이하일', 2, '1부터 6까지 모두 6 이하이므로 확실해요.'], ['주사위를 굴릴 때 나온 눈의 수가 3 이하일', 1, '1, 2, 3과 4, 5, 6으로 3가지씩이어서 반반이에요.'], ['흰 공만 4개 든 상자에서 공을 하나 꺼낼 때 흰 공일', 2, '모두 흰 공이므로 확실해요.'], ['흰 공만 4개 든 상자에서 공을 하나 꺼낼 때 검은 공일', 0, '검은 공이 없으므로 불가능해요.'], ['당첨 제비 2장과 꽝 2장 중 한 장을 뽑을 때 당첨일', 1, '당첨과 꽝의 수가 같아서 반반이에요.'], ['오늘이 월요일일 때 내일이 화요일일', 2, '월요일 다음 날은 언제나 화요일이므로 확실해요.']]); return { q: `${q} 가능성을 수로 나타낸 것을 고르세요.`, a: pick(['0', '{1/2}', '1'][i], [], 'num', ['0', '{1/2}', '1']), s: [s, '불가능하면 0, 반반이면 {1/2}, 확실하면 1로 나타내요.'] }; }
};
function table(h, v, name) { return `<table class="tb"><caption>${name}</caption><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr><tr>${v.map(x => `<td>${x}</td>`).join('')}</tr></table>`; }

/* ---------- 시우: 5학년 2학기 어려운 문제 ---------- */
const ie = s => J(s, '이에요/예요');
Object.assign(S.u1, {
  공통범위: () => { let a, b, c, d, l, h; do { a = ri(12, 60); b = a + ri(8, 16); c = a + ri(2, 7); d = b + ri(2, 8); l = c; h = b; } while (h - l < 3); const ci = R() < .5, bi = R() < .5, f = ci ? c : c + 1, e = bi ? b : b - 1, r1 = `${a} 초과 ${b} ${bi ? '이하' : '미만'}`, r2 = `${c} ${ci ? '이상' : '초과'} ${d} 이하`;
    return { q: `두 조건에 모두 맞는 자연수는 몇 개인가요? 조건 ①: ${r1}인 수, 조건 ②: ${r2}인 수`, a: int(e - f + 1, '개'), s: [`①에 맞는 자연수는 ${a + 1}부터 ${e}까지, ②에 맞는 자연수는 ${f}부터 ${d}까지예요.`, `둘 다 맞는 수는 ${f}부터 ${e}까지예요.`, `${e} − ${f} + 1 = ${e - f + 1}`] }; },
  반올림합: () => { const u = pk([10, 100]), v = u === 10 ? ri(21, 98) * 10 : ri(12, 89) * 100, lo = v - u / 2, hi = v + u / 2 - 1, sum = R() < .5; return { q: `반올림하여 ${u === 10 ? '십' : '백'}의 자리까지 나타내면 ${J(v, '이/가')} 되는 자연수가 있습니다. 이 중에서 가장 큰 수와 가장 작은 수의 ${sum ? '합' : '차'}는 얼마인가요?`.replace('합는', '합은'), a: int(sum ? lo + hi : hi - lo), s: [`가장 작은 수는 ${lo}, 가장 큰 수는 ${ie(hi)}.`, sum ? `${hi} + ${lo} = ${hi + lo}` : `${hi} − ${lo} = ${hi - lo}`] }; }
});
Object.assign(S.u2, {
  나머지의: () => { const [n1, d1] = pk([[1, 3], [2, 5], [1, 4], [3, 8], [2, 3], [3, 5]]), [n2, d2] = pk([[1, 2], [2, 3], [3, 4], [1, 4], [2, 5]]), all = d1 * d2 * ri(2, 6), r1 = all * (d1 - n1) / d1, r2 = r1 * (d2 - n2) / d2, [t, u, v] = pk([['동화책', '쪽', '읽고'], ['색종이', '장', '쓰고'], ['구슬', '개', '나누어 주고']]), v2 = { 읽고: '읽었습니다', 쓰고: '썼습니다', '나누어 주고': '나누어 주었습니다' }[v];
    return { q: `${t} ${J(all + u, '이/가')} 있습니다. 어제 전체의 ${J(fr(n1, d1), '을/를')} ${v}, 오늘은 나머지의 ${J(fr(n2, d2), '을/를')} ${v2}. 남은 ${J(t, '은/는')} 몇 ${u}인가요?`, a: int(r2, u), s: [`어제 쓰고 남은 것은 전체의 ${fr(d1 - n1, d1)}이에요. ${all} × ${fr(d1 - n1, d1)} = ${r1}`.replace('쓰고 남은', t === '동화책' ? '읽고 남은' : t === '구슬' ? '주고 남은' : '쓰고 남은'), `오늘까지 하고 남은 것은 나머지의 ${fr(d2 - n2, d2)}예요. ${r1} × ${fr(d2 - n2, d2)} = ${r2}`.replace(/(\{\d+\/(\d+)\})예요/, (_, f) => ie(f))] }; },
  단위분수크기: () => { const a = ri(3, 9), N = ri(a * 4 + 1, a * 12), v = Math.floor((N - 1) / a); return { q: `□ 안에 들어갈 수 있는 가장 큰 자연수는 얼마인가요? ${fr(1, a)} × {1/□} > ${fr(1, N)}`.replace('{1/□}', '(1 ÷ □)'), a: int(v), s: [`1 ÷ □는 분모가 □인 단위분수예요. 곱하면 분모는 ${a} × □가 돼요.`, `분자가 1인 분수는 분모가 작을수록 커요. 그래서 ${a} × □는 ${N}보다 작아야 해요.`, `${a} × ${v} = ${a * v}, ${a} × ${v + 1} = ${a * (v + 1)}이므로 가장 큰 수는 ${ie(v)}.`] }; },
  색칠넓이: () => { const [n1, d1] = pf(2, 6), [n2, d2] = pf(2, 6), w = ri(1, 4), h = ri(1, 3), A = w * d1 + n1, B = h * d2 + n2, [p, q] = pk([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5]]), N = A * B * (q - p), D = d1 * d2 * q; return { q: `가로가 ${mixed(w, n1, d1)} m, 세로가 ${mixed(h, n2, d2)} m인 직사각형 모양 밭이 있습니다. 밭의 ${fr(p, q)}에 상추를 심었다면 상추를 심지 않은 부분의 넓이는 몇 m²인가요?`, a: frac(N, D, 'm²'), s: [`심지 않은 부분은 전체의 ${ie(fr(q - p, q))}.`, `식은 ${mixed(w, n1, d1)} × ${mixed(h, n2, d2)} × ${fr(q - p, q)}예요. 대분수를 가분수로 바꾸어 곱해요.`.replace(/(\{\d+\/\d+\})예요\. 대/, (_, f) => ie(f) + '. 대'), `${fr(A, d1)} × ${fr(B, d2)} × ${fr(q - p, q)} = ${fmt(N, D)}`] }; }
});
Object.assign(S.u3, {
  둘레로변: () => { let a, b, c; do { a = ri(6, 14); b = ri(8, 16); c = ri(6, 14); } while (a + c <= b + 2 || a + b <= c + 2 || b + c <= a + 2 || a === c); const P = triBySides(a, b, c); return { q: `두 삼각형은 서로 합동입니다. 삼각형 ㄹㅁㅂ의 둘레가 ${a + b + c} cm일 때 변 ㄱㄷ은 몇 cm인가요?`, f: twoTri(P, { side: [[0, 1, a + ' cm']] }, { side: [[1, 2, b + ' cm']] }), a: int(c, 'cm'), s: ['합동인 두 삼각형은 둘레도 같아요. 삼각형 ㄱㄴㄷ에서 변 ㄴㄷ은 변 ㅂㅁ과 길이가 같아요.', `변 ㄱㄷ은 ${a + b + c} − ${a} − ${b} = ${c}`] }; },
  대칭축각: () => { const x = ri(14, 52), t = Math.tan(x * Math.PI / 180), H = Math.min(140, 120 / t), W = H * t, A = [150, 30], B = [150 - W, 30 + H], C = [150 + W, 30 + H], D = [150, 30 + H], base = R() < .5, v = base ? 90 - x : 180 - 2 * (90 - x);
    const f = svg(300, H + 62, poly([A, B, C]) + line([150, 14], [150, 48 + H], 'ds') + T(168, 24, 'ㄱ', 'nm', 18) + T(B[0] - 14, B[1] + 8, 'ㄴ', 'nm', 18) + T(C[0] + 14, C[1] + 8, 'ㄷ', 'nm', 18) + T(166, D[1] + 20, 'ㄹ', 'nm', 18), '대칭축을 그은 이등변삼각형');
    return base ? { q: `직선 ㄱㄹ을 대칭축으로 하는 선대칭도형입니다. 각 ㄴㄱㄹ이 ${x}°일 때 각 ㄱㄷㄹ은 몇 도인가요?`, f, a: int(v, '°'), s: [`대칭축 양쪽의 각은 크기가 같아요. 각 ㄷㄱㄹ도 ${x}°예요.`, '대칭축은 변 ㄴㄷ과 수직으로 만나므로 각 ㄱㄹㄷ은 90°예요.', `180 − 90 − ${x} = ${v}`] } : { q: `직선 ㄱㄹ을 대칭축으로 하는 선대칭도형입니다. 각 ㄱㄴㄹ이 ${90 - x}°일 때 각 ㄴㄱㄷ은 몇 도인가요?`, f, a: int(v, '°'), s: [`대응각은 크기가 같으므로 각 ㄱㄷㄹ도 ${90 - x}°예요.`, `180 − ${90 - x} − ${90 - x} = ${v}`] }; }
});
Object.assign(S.u4, {
  바르게: () => { const k = ri(2, 9), x = ri(11, 98) / 10, v = k * x; return { q: `어떤 수에 ${J(k, '을/를')} 곱해야 할 것을 잘못하여 더했더니 ${J(nice(x + k), '이/가')} 되었습니다. 바르게 계산하면 얼마인가요?`, a: dec(v), s: [`어떤 수는 ${nice(x + k)} − ${k} = ${nice(x)}`, `바르게 계산하면 ${nice(x)} × ${k} = ${nice(v)}`] }; },
  튀는공: () => { const h = ri(2, 15), r = pk([.4, .5, .6, .8]), a = h * r, v = a * r; return { q: `떨어진 높이의 ${r}배만큼 튀어 오르는 공이 있습니다. 이 공을 ${h} m 높이에서 떨어뜨리면 두 번째로 튀어 오르는 높이는 몇 m인가요?`, a: dec(v, 'm'), s: [`첫 번째로 튀어 오르는 높이는 ${h} × ${r} = ${nice(a)}`, `두 번째로 튀어 오르는 높이는 ${nice(a)} × ${r} = ${nice(v)}`] }; },
  기름: () => { const o = pk([6, 7, 8, 9]) / 100, v = ri(6, 9) * 10, h = ri(1, 4), m = pk([[30, .5], [15, .25], [45, .75], [12, .2]]), t = h + m[1], d = v * t; return { q: `1 km를 가는 데 휘발유 ${o} L를 쓰는 자동차가 있습니다. 이 자동차가 한 시간에 ${v} km씩 ${h}시간 ${m[0]}분 동안 달렸다면 쓴 휘발유는 몇 L인가요?`, a: dec(o * d, 'L'), s: [`${h}시간 ${m[0]}분은 ${nice(t)}시간이에요.`, `달린 거리는 ${v} × ${nice(t)} = ${nice(d)} (km)`, `쓴 휘발유는 ${o} × ${nice(d)} = ${nice(o * d)} (L)`] }; }
});
Object.assign(S.u5, {
  리본: () => { const a = ri(12, 30), b = ri(8, a - 1), c = ri(5, 20), k = ri(2, 6) * 5, v = 2 * a + 2 * b + 4 * c + k; return { q: `직육면체 모양 상자를 리본으로 가로 방향과 세로 방향으로 한 바퀴씩 둘러 묶었습니다. 매듭에 ${k} cm를 썼다면 리본은 모두 몇 cm 썼나요?`, f: cuboid({ dim: [a, b, c] }), a: int(v, 'cm'), s: [`가로 방향 한 바퀴에는 가로 ${a} cm가 2번, 높이 ${c} cm가 2번 들어가요. 세로 방향 한 바퀴에는 세로 ${b} cm가 2번, 높이가 2번 들어가요.`, `그래서 가로 2번, 세로 2번, 높이 4번이에요. ${a * 2} + ${b * 2} + ${c * 4} = ${v - k}`, `매듭까지 더하면 ${v - k} + ${k} = ${v}`] }; },
  모서리거꾸로: () => { const a = ri(7, 16), b = ri(4, 12), c = ri(3, 12), K = 4 * (a + b + c); return { q: `모든 모서리의 길이의 합이 ${K} cm인 직육면체가 있습니다. 가로가 ${a} cm, 세로가 ${b} cm일 때 높이는 몇 cm인가요?`, a: int(c, 'cm'), s: [`가로, 세로, 높이가 4개씩 있으므로 한 번씩 더한 길이는 ${K} ÷ 4 = ${a + b + c}`, `${a + b + c} − ${a} − ${b} = ${c}`] }; },
  주사위전개도: () => { const net = pk(NETS), d = fold(net), op = i => d.findIndex(v => v.every((x, k) => x + d[i][k] === 0)), n = Array(6).fill(0); shuf([1, 2, 3]).forEach((x, t) => { const i = n.indexOf(0), y = R() < .5; n[i] = y ? x : 7 - x; n[op(i)] = y ? 7 - x : x; }); const i = ri(0, 5), nm = n.map((x, j) => j === i ? '?' : j === op(i) || R() < .5 ? x : ''); return { q: '마주 보는 두 면에 적힌 수의 합이 7인 주사위의 전개도입니다. 물음표가 있는 면에 알맞은 수는 얼마인가요?', f: netSvg(net, nm), a: int(n[i]), s: ['한 줄로 이어진 면은 한 칸 건너뛴 면과 마주 봐요. 전개도를 머릿속으로 접어 보세요.', `물음표와 마주 보는 면에 적힌 수는 ${ie(n[op(i)])}.`, `7 − ${n[op(i)]} = ${n[i]}`] }; }
});
Object.assign(S.u6, {
  한명더: () => { const n = ri(4, 9), m = ri(20, 60), e = pk([-3, -2, -1, 1, 2, 3]), w = m + e, v = w * (n + 1) - m * n; return v < 5 ? S.u6.한명더() : { q: `동아리 회원 ${n}명의 나이의 평균은 ${m}살입니다. 한 명이 새로 들어와서 평균이 ${w}살이 되었다면 새로 들어온 회원은 몇 살인가요?`, a: int(v, '살'), s: [`처음 ${n}명의 나이의 합은 ${m} × ${n} = ${m * n}`, `${n + 1}명이 된 뒤의 합은 ${w} × ${n + 1} = ${w * (n + 1)}`, `${w * (n + 1)} − ${m * n} = ${v}`] }; },
  전체평균: () => { let a, b, x, y; do { a = ri(8, 16); b = ri(8, 16); x = ri(70, 95); y = ri(70, 95); } while (a === b || x === y || (a * x + b * y) * 10 % (a + b)); const N = a * x + b * y, v = N / (a + b); return { q: `남학생 ${a}명의 평균 점수는 ${x}점, 여학생 ${b}명의 평균 점수는 ${y}점입니다. 전체 학생의 평균 점수는 몇 점인가요?`, a: dec(v, '점'), s: [`사람 수가 다르므로 두 평균의 한가운데가 답이 아니에요. 점수의 합을 먼저 구해요.`, `${x} × ${a} + ${y} × ${b} = ${N}`, `${N} ÷ ${a + b} = ${nice(v)}`] }; }
});

/* ---------- 시우: 6학년 1학기 ---------- */
S.v1 = {
  자연수나누기: () => { let a, b; do { a = ri(2, 19); b = ri(3, 12); } while (a % b === 0); return { q: `${a} ÷ ${b}의 몫을 분수로 나타내세요.`, a: frac(a, b), s: [`1 ÷ ${J(b, '은/는')} ${ie(fr(1, b))}. ${a} ÷ ${J(b, '은/는')} ${fr(1, b)}이 ${a}개예요.`.replace(/(\{1\/\d+\})이 /, (_, f) => J(f, '이/가') + ' '), `${a} ÷ ${b} = ${fr(a, b)}${fmt(a, b) === fr(a, b) ? '' : ' = ' + fmt(a, b)}`] }; },
  분수나누기: () => { const [n, d] = pf(3, 12), k = ri(2, 9), N = n, D = d * k; return { q: `${fr(n, d)} ÷ ${k} = □`, e: 1, a: frac(N, D), s: [`÷ ${J(k, '은/는')} × ${J(fr(1, k), '과/와')} 같아요.`, `${fr(n, d)} × ${fr(1, k)} = ${fr(N, D)}${fmt(N, D) === fr(N, D) ? '' : ' = ' + fmt(N, D)}`] }; },
  대분수나누기: () => { const [n, d] = pf(2, 9), w = ri(1, 6), k = ri(2, 9), N = w * d + n, D = d * k; return { q: `${mixed(w, n, d)} ÷ ${k} = □`, e: 1, a: frac(N, D), s: [`대분수를 가분수로 바꾸면 ${ie(fr(N, d))}.`, `${fr(N, d)} ÷ ${k} = ${fr(N, d)} × ${fr(1, k)} = ${fr(N, D)}${fmt(N, D) === fr(N, D) ? '' : ' = ' + fmt(N, D)}`] }; },
  어떤수: () => { const [n, d] = pf(3, 9), w = ri(0, 3), k = ri(2, 8), N = w * d + n, D = d * k, t = w ? mixed(w, n, d) : fr(n, d); return { q: `어떤 수에 ${J(k, '을/를')} 곱했더니 ${J(t, '이/가')} 되었습니다. 어떤 수는 얼마인가요?`, a: frac(N, D), s: [`곱하기 전으로 돌아가려면 나누어요. ${t} ÷ ${k}`, `${fr(N, d)} × ${fr(1, k)} = ${fmt(N, D)}`] }; },
  생활: () => { const [n, d] = pf(2, 8), w = ri(1, 7), N = w * d + n, m = R() < .5, k = m ? 4 : ri(3, 9); return m ? { q: `둘레가 ${mixed(w, n, d)} m인 정사각형 모양 꽃밭이 있습니다. 한 변의 길이는 몇 m인가요?`, a: frac(N, d * 4, 'm'), s: [`정사각형은 네 변의 길이가 같으므로 4로 나누어요.`, `${mixed(w, n, d)} ÷ 4 = ${fr(N, d)} × ${fr(1, 4)} = ${fmt(N, d * 4)}`] } : { q: `주스 ${mixed(w, n, d)} L를 ${k}명이 똑같이 나누어 마시려고 합니다. 한 명이 몇 L씩 마시면 되나요?`, a: frac(N, d * k, 'L'), s: [`전체를 사람 수로 나누어요. ${mixed(w, n, d)} ÷ ${k}`, `${fr(N, d)} × ${fr(1, k)} = ${fmt(N, d * k)}`] }; }
};
/* 각기둥과 각뿔 겨냥도: 비스듬히 내려다본 모습. 두 옆면이 모두 뒤쪽이면 점선 */
const NGON = { 3: '삼각', 4: '사각', 5: '오각', 6: '육각', 7: '칠각', 8: '팔각', 9: '구각', 10: '십각', 12: '십이각' };
function solidFig(n, cone, dim) {
  const r = 78, h = cone ? 130 : 110, ph = .42, rot = Math.PI / 2 + (n % 2 ? Math.PI : Math.PI / n) + .22, sn = Math.sin(ph), cs = Math.cos(ph), cx = 130, by = 178;
  const P = Array.from({ length: n }, (_, i) => { const a = rot + i * 2 * Math.PI / n; return [r * Math.cos(a), r * Math.sin(a)]; }), at = (p, y) => [cx + p[0], by + p[1] * sn - y * cs], top = [cx, by - h * cs];
  const ap = r * Math.cos(Math.PI / n), see = i => { const a = rot + (i + .5) * 2 * Math.PI / n; return Math.sin(a) * cs * (cone ? h : 1) + (cone ? ap * sn : 0) > 1e-6; };
  let hid = '', vis = ''; const put = (a, b, v) => { if (v) vis += line(a, b); else hid += line(a, b, 'ds'); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; put(at(P[i], 0), at(P[j], 0), see(i)); const v = see(i) || see((i + n - 1) % n); put(at(P[i], 0), cone ? top : at(P[i], h), v); if (!cone) vis += line(at(P[i], h), at(P[j], h)); }
  const H = by + r * sn + 40; if (dim) { let b = 0, q = -1e9; for (let i = 0; i < n; i++) { const m = mid(at(P[i], 0), at(P[(i + 1) % n], 0)); if (see(i) && m[1] > q) { q = m[1]; b = i; } } const m = mid(at(P[b], 0), at(P[(b + 1) % n], 0)); vis += T(m[0], m[1] + 24, dim[0] + ' cm', 'mt', 16); const R0 = P.reduce((x, p, i) => p[0] > P[x][0] ? i : x, 0), e = mid(at(P[R0], 0), cone ? top : at(P[R0], h)); vis += T(e[0] + 34, e[1] + 4, dim[1] + ' cm', 'mt', 16); }
  return svg(270, H, hid + vis, cone ? '각뿔' : '각기둥');
}
S.v2 = {
  구성: () => { const n = ri(3, 8), c = R() < .5, [t, v, e] = pk([['면', c ? n + 1 : n + 2, c ? `밑면 1개와 옆면 ${n}개` : `밑면 2개와 옆면 ${n}개`], ['모서리', c ? 2 * n : 3 * n, c ? `밑면에 ${n}개, 옆으로 ${n}개` : `두 밑면에 ${n}개씩, 옆으로 ${n}개`], ['꼭짓점', c ? n + 1 : 2 * n, c ? `밑면에 ${n}개, 각뿔의 꼭짓점 1개` : `두 밑면에 ${n}개씩`]]); const nm = NGON[n] + (c ? '뿔' : '기둥'); return { q: `${nm}의 ${J(t, '은/는')} 모두 몇 개인가요?`, a: int(v, '개'), s: [`${nm}의 밑면은 ${NGON[n]}형이에요.`, `${e}가 있으므로 모두 ${v}개예요.`] }; },
  그림이름: () => { const n = ri(3, 6), c = R() < .5, r = NGON[n] + (c ? '뿔' : '기둥'), o = n === 3 ? 4 : n - 1; return { q: '그림의 입체도형은 무엇인가요?', f: solidFig(n, c), a: pick(r, [NGON[n] + (c ? '기둥' : '뿔'), NGON[o] + (c ? '뿔' : '기둥'), NGON[o] + (c ? '기둥' : '뿔')]), s: [c ? '밑면이 1개이고 옆면이 모두 삼각형이므로 각뿔이에요.' : '서로 평행하고 합동인 밑면이 2개이고 옆면이 직사각형이므로 각기둥이에요.', `밑면이 ${NGON[n]}형이므로 ${ie(r)}.`] }; },
  거꾸로: () => { const n = pk([3, 4, 5, 6, 7, 8, 9, 10]), c = R() < .5, k = ri(0, 1), g = c ? [['모서리', 2 * n], ['면', n + 1]][k] : [['모서리', 3 * n], ['꼭짓점', 2 * n]][k], ask = c ? ['모서리', '꼭짓점'] : ['면', k ? '모서리' : '꼭짓점'], t = pk(ask.filter(x => x !== g[0])), v = c ? { 모서리: 2 * n, 꼭짓점: n + 1 }[t] : { 면: n + 2, 모서리: 3 * n, 꼭짓점: 2 * n }[t], nm = c ? '각뿔' : '각기둥'; return { q: `${J(g[0], '이/가')} ${g[1]}개인 ${nm}이 있습니다. 이 ${nm}의 ${J(t, '은/는')} 몇 개인가요?`.replace('각기둥이', '각기둥이'), a: int(v, '개'), s: [c ? (k ? `각뿔의 면은 밑면의 변의 수보다 1만큼 더 많아요. ${g[1]} − 1 = ${n}` : `각뿔의 모서리는 밑면의 변의 수의 2배예요. ${g[1]} ÷ 2 = ${n}`) : (k ? `각기둥의 꼭짓점은 밑면의 변의 수의 2배예요. ${g[1]} ÷ 2 = ${n}` : `각기둥의 모서리는 밑면의 변의 수의 3배예요. ${g[1]} ÷ 3 = ${n}`), `밑면의 변이 ${n}개이므로 ${ie(NGON[n] + (c ? '뿔' : '기둥'))}. ${J(t, '은/는')} ${v}개예요.`] }; },
  모서리합: () => { const n = ri(3, 6), c = R() < .4, a = ri(3, 9), b = ri(c ? a + 2 : 4, 14), v = c ? n * a + n * b : 2 * n * a + n * b; return { q: `밑면이 정${NGON[n]}형인 ${c ? '각뿔' : '각기둥'}입니다. ${c ? '옆으로 난 모서리의 길이가 모두 같을 때, ' : ''}모든 모서리의 길이의 합은 몇 cm인가요?`, f: solidFig(n, c, [a, b]), a: int(v, 'cm'), s: [c ? `길이가 ${a} cm인 모서리가 ${n}개, ${b} cm인 모서리가 ${n}개 있어요.` : `길이가 ${a} cm인 모서리가 ${2 * n}개, ${b} cm인 모서리가 ${n}개 있어요.`, `${a} × ${c ? n : 2 * n} + ${b} × ${n} = ${v}`] }; }
};
const dv = (x, k, u) => ({ a: dec(x / k, u), s: [`${nice(x)} ÷ ${k} = ${nice(x / k)}`] });
S.v3 = {
  소수나누기: () => { const two = R() < .6, v = two ? d1(112, 989) / 100 : d1(13, 99) / 10, k = ri(2, 9), x = v * k; return { q: `${nice(x)} ÷ ${k} = □`, e: 1, a: dec(v), s: [`소수점이 없다고 생각하고 나누면 ${nice(x * (two ? 100 : 10))} ÷ ${k} = ${nice(v * (two ? 100 : 10))}`, `나누어지는 수가 ${two ? '100분의 1' : '10분의 1'}이므로 몫도 ${two ? '100분의 1' : '10분의 1'}이에요. 답은 ${ie(nice(v))}.`] }; },
  몫에영: () => { const k = ri(3, 9), v = ri(1, 9) + ri(1, 9) / 100, x = v * k; return { q: `${nice(x)} ÷ ${k} = □`, e: 1, a: dec(v), s: [`자연수 부분을 먼저 나누고 소수점을 찍어요.`, `소수 첫째 자리에서 나눌 수 없으면 몫에 0을 쓰고 다음 수를 내려요. 답은 ${ie(nice(v))}.`] }; },
  내려나누기: () => { const k = pk([2, 4, 5, 6, 8]); let x, v; do { x = ri(11, 99) / 10; v = x / k; } while (Math.abs(v * 100 - Math.round(v * 100)) > 1e-9 || Math.abs(v * 10 - Math.round(v * 10)) < 1e-9); return { q: `${nice(x)} ÷ ${k} = □`, e: 1, a: dec(v), s: [`나누어떨어지지 않으면 ${J(nice(x), '을/를')} ${x.toFixed(2)}${J(x.toFixed(2), '으로/로').slice(4)} 생각하고 0을 내려 계속 나누어요.`, `답은 ${ie(nice(v))}.`] }; },
  자연수몫: () => { const k = pk([4, 5, 8, 20, 25]); let x; do x = ri(2, 60); while (x % k === 0); return { q: `${x} ÷ ${J(k, '을/를')} 소수로 나타내면 얼마인가요?`, a: dec(x / k), s: [`${J(x, '을/를')} ${x}.00으로 생각하고 0을 내려 가며 나누어요.`, `${x} ÷ ${k} = ${nice(x / k)}`] }; },
  생활: () => { const m = ri(0, 2), k = ri(3, 9), v = ri(12, 89) / 10 + (R() < .5 ? .05 : 0), x = v * k; if (m === 0) return { q: `무게가 같은 수박 ${k}통의 무게가 ${nice(x)} kg입니다. 수박 한 통은 몇 kg인가요?`, ...dv(x, k, 'kg') }; if (m === 1) return { q: `길이가 ${nice(x)} m인 길의 한쪽에 처음부터 끝까지 같은 간격으로 나무 ${k + 1}그루를 심으려고 합니다. 나무 사이의 간격은 몇 m로 해야 하나요?`, a: dec(v, 'm'), s: [`나무가 ${k + 1}그루이면 간격은 ${k}군데예요.`, `${nice(x)} ÷ ${k} = ${nice(v)}`] }; return { q: `넓이가 ${nice(x)} cm²이고 가로가 ${k} cm인 직사각형이 있습니다. 세로는 몇 cm인가요?`, a: dec(v, 'cm'), s: ['직사각형의 넓이를 가로로 나누면 세로가 나와요.', `${nice(x)} ÷ ${k} = ${nice(v)}`] }; }
};
S.v4 = {
  비율분수: () => { let a, b; do { b = ri(5, 25); a = ri(2, b - 1); } while (a * 7 === b); const t = pk([`${a} : ${b}의 비율을`, `${J(a, '과/와')} ${b}의 비를 비율로 바꾸어`, `${b}에 대한 ${a}의 비를 비율로 바꾸어`]); return { q: `${t} 분수로 나타내세요.`, a: frac(a, b), s: ['비율은 비교하는 양 ÷ 기준량이에요. 기준량은 ‘:’의 오른쪽에 있는 수, ‘~에 대한’의 앞에 있는 수예요.', `기준량은 ${b}, 비교하는 양은 ${a}이므로 ${fr(a, b)}${fmt(a, b) === fr(a, b) ? '' : ' = ' + fmt(a, b)}`] }; },
  비율소수: () => { const b = pk([4, 5, 8, 10, 20, 25, 40, 50]), a = ri(1, b - 1), [x, y, z] = pk([['화살', '번 쏘아', '번 맞혔습니다'], ['공', '번 던져', '번 넣었습니다'], ['문제', '개 중에서', '개를 맞혔습니다']]); return { q: `${x}${x === '화살' || x === '공' ? '을' : ''} ${b}${y} ${a}${z}. 전체에 대한 ${x === '공' ? '넣은' : '맞힌'} 수의 비율을 소수로 나타내세요.`, a: dec(a / b), s: [`기준량은 전체인 ${b}, 비교하는 양은 ${ie(a)}.`, `${a} ÷ ${b} = ${nice(a / b)}`] }; },
  백분율: () => { const b = pk([20, 25, 40, 50, 200, 300, 400]), p = b === 40 ? ri(1, 19) * 5 : b === 20 ? ri(1, 19) * 5 : b === 25 ? ri(1, 24) * 4 : b === 50 ? ri(1, 49) * 2 : ri(3, 97), a = b * p / 100; return { q: `전체 ${b}명 중에서 ${a}명이 안경을 썼습니다. 안경을 쓴 사람은 전체의 몇 %인가요?`, a: int(p, '%'), s: [`비율은 ${a} ÷ ${b} = ${nice(a / b)}`, `비율에 100을 곱하면 백분율이에요. ${nice(a / b)} × 100 = ${p}`] }; },
  백분율의양: () => { const p = pk([5, 10, 15, 20, 30, 35, 40, 60, 70, 75]), b = ri(2, 30) * 20, v = b * p / 100; return { q: `${b}명의 ${p} %는 몇 명인가요?`, a: int(v, '명'), s: [`${p} %를 소수로 나타내면 ${ie(nice(p / 100))}.`, `${b} × ${nice(p / 100)} = ${v}`] }; },
  할인: () => { const P = ri(6, 60) * 1000, p = pk([5, 10, 15, 20, 25, 30, 40]), c = P * p / 100, rev = R() < .4; return rev ? { q: `정가가 ${P}원인 가방을 ${P - c}원에 샀습니다. 몇 % 할인받았나요?`, a: int(p, '%'), s: [`할인받은 금액은 ${P} − ${P - c} = ${c}`, `${c} ÷ ${P} = ${nice(p / 100)}이므로 ${p} %예요.`.replace(/(\d)이므로/, (_, x) => x + ('2459'.includes(x) ? '이므로' : '이므로'))] } : { q: `정가가 ${P}원인 운동화를 ${p} % 할인하여 팝니다. 운동화를 사려면 얼마를 내야 하나요?`, a: int(P - c, '원'), s: [`할인 금액은 ${P} × ${nice(p / 100)} = ${c}`, `${P} − ${c} = ${P - c}`] }; },
  소금물: () => { const p = pk([4, 5, 8, 10, 12, 15, 16, 20, 25]), T0 = pk([100, 200, 300, 400, 500]), s = p * T0 / 100, w = T0 - s; return { q: `소금 ${s} g을 물 ${w} g에 모두 녹여 소금물을 만들었습니다. 소금물 양에 대한 소금 양의 비율은 몇 %인가요?`, a: int(p, '%'), s: [`기준량은 물이 아니라 소금물이에요. ${s} + ${w} = ${T0} (g)`, `${s} ÷ ${T0} × 100 = ${p}`] }; },
  빠르기: () => { const t = ri(2, 5), v = ri(52, 98), a = R() < .5; return a ? { q: `어떤 버스가 ${v * t} km를 가는 데 ${t}시간이 걸렸습니다. 걸린 시간에 대한 간 거리의 비율은 얼마인가요?`, a: int(v), s: ['걸린 시간이 기준량, 간 거리가 비교하는 양이에요.', `${v * t} ÷ ${t} = ${v}`] } : (() => { const k = ri(3, 12), d = ri(120, 900); return { q: `넓이가 ${k} km²인 마을에 ${d * k}명이 삽니다. 넓이에 대한 인구의 비율은 얼마인가요?`, a: int(d), s: ['넓이가 기준량, 인구가 비교하는 양이에요.', `${d * k} ÷ ${k} = ${d}`] }; })(); }
};
const TINT = ['#bcd6f7', '#f8cdc6', '#fbe5a8', '#c6e5c8', '#dfd0f0'];
/* 비율 그래프: 띠와 원 */
function bandFig(n, p, hide) { let x = 10, s = ''; p.forEach((v, i) => { const w = v * 5; s += `<rect x="${x}" y="30" width="${w}" height="62" fill="${TINT[i]}" stroke="#5b6b7c" stroke-width="1.5"/>` + T(x + w / 2, 57, n[i], 'nm', 15) + T(x + w / 2, 80, i === hide ? '?' : v + '%', 'mt', 15); x += w; }); for (let i = 0; i <= 10; i++) s += line([10 + i * 50, 24], [10 + i * 50, 30]) + (i % 2 ? '' : T(10 + i * 50, 17, i * 10, 'mt', 13)); return svg(520, 100, s, '띠그래프'); }
function pieFig(n, p, hide) { let a = -Math.PI / 2, s = ''; p.forEach((v, i) => { const b = a + v * Math.PI / 50, m = (a + b) / 2, q = t => `${(130 + 110 * Math.cos(t)).toFixed(1)} ${(122 + 110 * Math.sin(t)).toFixed(1)}`, rr = v < 15 ? 84 : 68; s += `<path d="M130 122L${q(a)}A110 110 0 ${v > 50 ? 1 : 0} 1 ${q(b)}z" fill="${TINT[i]}" stroke="#5b6b7c" stroke-width="1.5"/>` + T(130 + rr * Math.cos(m), 120 + rr * Math.sin(m), n[i], 'nm', 15) + T(130 + rr * Math.cos(m), 138 + rr * Math.sin(m), i === hide ? '?' : v + '%', 'mt', 14); a = b; }); return svg(260, 244, s, '원그래프'); }
const TOPIC = [['좋아하는 과목별 학생 수', ['국어', '수학', '과학', '체육', '미술']], ['좋아하는 과일별 학생 수', ['사과', '포도', '딸기', '수박', '귤']], ['가고 싶은 곳별 학생 수', ['바다', '산', '공원', '박물관', '섬']]];
function parts100(k) { let p; do { p = Array.from({ length: k - 1 }, () => ri(2, 8) * 5); p.push(100 - p.reduce((a, b) => a + b, 0)); } while (p[k - 1] < 10 || p[k - 1] > 45 || new Set(p).size < k); return p.sort((a, b) => b - a); }
function graph(hide) { const [t, n] = pk(TOPIC), p = parts100(4), nm = shuf(n).slice(0, 4), pie = R() < .5, h = hide ? ri(0, 3) : -1; return { t, p, nm, h, kind: pie ? '원그래프' : '띠그래프', f: (pie ? pieFig : bandFig)(nm, p, h) }; }
S.v5 = {
  빈항목: () => { const g = graph(1), o = g.p.filter((_, i) => i !== g.h); return { q: `${J(g.t, '을/를')} 나타낸 ${g.kind}입니다. ${J(g.nm[g.h], '은/는')} 전체의 몇 %인가요?`, f: g.f, a: int(g.p[g.h], '%'), s: ['백분율을 모두 더하면 100 %예요.', `100 − ${o.join(' − ')} = ${g.p[g.h]}`] }; },
  항목수: () => { const g = graph(), N = ri(2, 20) * 20, i = ri(0, 3), v = N * g.p[i] / 100; return { q: `학생 ${N}명이 답한 ${J(g.t, '을/를')} 나타낸 ${g.kind}입니다. ${J(g.nm[i], '을/를')} 고른 학생은 몇 명인가요?`, f: g.f, a: int(v, '명'), s: [`${J(g.nm[i], '은/는')} 전체의 ${g.p[i]} %예요.`, `${N} × ${nice(g.p[i] / 100)} = ${v}`] }; },
  전체구하기: () => { const g = graph(), is = [0, 1, 2, 3].filter(i => [10, 20, 25].includes(g.p[i])); if (!is.length) return S.v5.전체구하기(); const i = pk(is), k = ri(4, 30), m = 100 / g.p[i]; return { q: `${J(g.t, '을/를')} 나타낸 ${g.kind}입니다. ${J(g.nm[i], '을/를')} 고른 학생이 ${k}명일 때 전체 학생은 몇 명인가요?`, f: g.f, a: int(k * m, '명'), s: [`${J(g.nm[i], '은/는')} 전체의 ${g.p[i]} %예요. ${g.p[i]} %의 ${m}배가 100 %예요.`, `${k} × ${m} = ${k * m}`] }; },
  차이: () => { const g = graph(), N = ri(2, 20) * 20, [i, j] = shuf([0, 1, 2, 3]).slice(0, 2).sort((a, b) => a - b), d = g.p[i] - g.p[j]; return { q: `학생 ${N}명이 답한 ${J(g.t, '을/를')} 나타낸 ${g.kind}입니다. ${J(g.nm[i], '을/를')} 고른 학생은 ${J(g.nm[j], '을/를')} 고른 학생보다 몇 명 더 많은가요?`, f: g.f, a: int(N * d / 100, '명'), s: [`두 항목의 백분율의 차는 ${g.p[i]} − ${g.p[j]} = ${d} (%)`, `${N} × ${nice(d / 100)} = ${N * d / 100}`] }; }
};
const abc = () => { const a = ri(5, 14), b = ri(3, a - 1), c = ri(3, 12); return [a, b, c]; };
S.v6 = {
  부피: () => { const [a, b, c] = abc(); return { q: '직육면체의 부피는 몇 cm³인가요?', f: cuboid({ dim: [a, b, c] }), a: int(a * b * c, 'cm³'), s: ['직육면체의 부피는 가로 × 세로 × 높이예요.', `${a} × ${b} × ${c} = ${a * b * c}`] }; },
  겉넓이: () => { const [a, b, c] = abc(), v = 2 * (a * b + b * c + a * c); return { q: '직육면체의 겉넓이는 몇 cm²인가요?', f: cuboid({ dim: [a, b, c] }), a: int(v, 'cm²'), s: ['합동인 면이 2개씩 3쌍 있어요. 서로 다른 세 면의 넓이를 더해 2배 해요.', `(${a * b} + ${b * c} + ${a * c}) × 2 = ${v}`] }; },
  높이구하기: () => { const [a, b, c] = abc(); return { q: `가로가 ${a} cm, 세로가 ${b} cm인 직육면체의 부피가 ${a * b * c} cm³입니다. 높이는 몇 cm인가요?`, a: int(c, 'cm'), s: [`밑면의 넓이는 ${a} × ${b} = ${a * b}`, `높이는 부피 ÷ 밑면의 넓이예요. ${a * b * c} ÷ ${a * b} = ${c}`] }; },
  정육면체: () => { const n = ri(2, 10), rev = R() < .6; return rev ? { q: `겉넓이가 ${6 * n * n} cm²인 정육면체가 있습니다. 이 정육면체의 부피는 몇 cm³인가요?`, a: int(n ** 3, 'cm³'), s: [`정육면체는 면 6개의 넓이가 모두 같아요. 한 면의 넓이는 ${6 * n * n} ÷ 6 = ${n * n}`, `${n} × ${n} = ${n * n}이므로 한 모서리는 ${n} cm예요.`, `부피는 ${n} × ${n} × ${n} = ${n ** 3}`] } : { q: `한 모서리의 길이가 ${n} cm인 정육면체의 겉넓이는 몇 cm²인가요?`, a: int(6 * n * n, 'cm²'), s: ['정육면체는 면 6개의 넓이가 모두 같아요.', `${n} × ${n} × 6 = ${6 * n * n}`] }; },
  단위: () => { const x = d1(2, 99) / 10, big = R() < .5; return big ? { q: `${nice(x)} m³는 몇 cm³인가요?`, a: int(Math.round(x * 1e6), 'cm³'), s: ['1 m는 100 cm이므로 1 m³ = 100 × 100 × 100 = 1000000 cm³예요.', `${nice(x)} × 1000000 = ${Math.round(x * 1e6)}`] } : { q: `${Math.round(x * 1e6)} cm³는 몇 m³인가요?`, a: dec(x, 'm³'), s: ['1000000 cm³ = 1 m³예요.', `${Math.round(x * 1e6)} ÷ 1000000 = ${nice(x)}`] }; },
  상자쌓기: () => { const k = pk([2, 3, 4, 5]), a = ri(3, 8), b = ri(2, 6), c = ri(2, 6); return { q: `가로 ${a * k} cm, 세로 ${b * k} cm, 높이 ${c * k} cm인 직육면체 모양 상자에 한 모서리가 ${k} cm인 정육면체 모양 블록을 빈틈없이 넣으려고 합니다. 블록은 모두 몇 개 들어가나요?`, a: int(a * b * c, '개'), s: [`가로에 ${a * k} ÷ ${k} = ${a}개, 세로에 ${b * k} ÷ ${k} = ${b}개, 높이에 ${c * k} ÷ ${k} = ${c}개씩 들어가요.`, `${a} × ${b} × ${c} = ${a * b * c}`] }; }
};

/* ---------- 시우: 여러 단계 심화 문제 (5학년 2학기) ---------- */
Object.assign(S.u1, {
  조건수: () => { const h = ri(2, 8), t = ri(2, 8), o = ri(1, 9), n = h * 100 + t * 10 + o; return { q: `조건에 모두 맞는 세 자리 수를 구하세요. ① 버림하여 백의 자리까지 나타내면 ${h * 100}입니다. ② 십의 자리 숫자는 ${t - 1} 초과 ${t + 1} 미만입니다. ③ 각 자리 숫자의 합은 ${h + t + o}입니다.`, a: int(n), s: [`①에서 백의 자리 숫자는 ${ie(h)}.`, `②에서 십의 자리 숫자는 ${ie(t)}.`, `③에서 일의 자리 숫자는 ${h + t + o} − ${h} − ${t} = ${o}`, `그래서 구하는 수는 ${ie(n)}.`] }; },
  버스공책: () => { const c = pk([25, 28, 30, 35, 40, 45]), k = ri(3, 9), m = ri(2, 5); return { q: `학생들이 모두 버스에 타려면 ${c}명까지 탈 수 있는 버스가 적어도 ${k}대 필요합니다. 학생 수는 정확히 모릅니다. 학생 한 명에게 공책을 ${m}권씩 모자라지 않게 나누어 주려면 공책을 적어도 몇 권 준비해야 하나요?`, a: int(c * k * m, '권'), s: [`학생은 가장 적을 때 ${c} × ${k - 1} + 1 = ${c * (k - 1) + 1}명, 가장 많을 때 ${c} × ${k} = ${c * k}명이에요.`, '모자라지 않으려면 학생이 가장 많을 때를 생각해야 해요.', `${c * k} × ${m} = ${c * k * m}`] }; },
  주차요금: () => { const b = pk([30, 60]), A = ri(10, 30) * 100, u = pk([10, 15]), B = ri(3, 12) * 100; let T; do T = b + ri(11, 150); while ((T - b) % u === 0); const k = Math.ceil((T - b) / u); return { q: `어느 주차장의 요금은 ${b}분까지 ${A}원이고, ${b}분을 넘으면 ${u}분마다 ${B}원씩 더 냅니다. ${u}분이 안 되는 시간도 ${u}분으로 계산합니다. ${T}분 동안 주차했다면 요금은 얼마인가요?`, a: int(A + k * B, '원'), s: [`${b}분을 넘은 시간은 ${T} − ${b} = ${T - b} (분)`, k === 1 ? `${u}분이 안 되지만 올려서 1번으로 계산해요.` : `${T - b}분에는 ${u}분이 ${k - 1}번 들어가고 ${T - b - u * (k - 1)}분이 남아요. 남은 시간도 올려서 ${k}번으로 계산해요.`, `${A} + ${B} × ${k} = ${A + k * B}`] }; }
});
Object.assign(S.u2, {
  전체거꾸로: () => { const [n1, d1] = pk([[1, 3], [1, 4], [2, 5], [1, 2], [2, 3], [3, 5]]), [n2, d2] = pk([[1, 2], [2, 3], [3, 4], [1, 3], [2, 5]]), u = ri(3, 9), all = d1 * d2 * u, r1 = all * (d1 - n1) / d1, r2 = r1 * (d2 - n2) / d2, p = (d1 - n1) * (d2 - n2), g = gcd(p, d1 * d2), P = p / g, Q = d1 * d2 / g; return { q: `민수는 책을 어제 전체의 ${fr(n1, d1)}만큼 읽고, 오늘은 나머지의 ${fr(n2, d2)}만큼 읽었습니다. 아직 읽지 않은 쪽수가 ${r2}쪽이라면 이 책은 모두 몇 쪽인가요?`, a: int(all, '쪽'), s: [`어제 읽고 남은 양은 전체의 ${fr(d1 - n1, d1)}, 오늘 읽고 남은 양은 나머지의 ${ie(fr(d2 - n2, d2))}.`, `남은 쪽수는 전체의 ${fr(d1 - n1, d1)} × ${fr(d2 - n2, d2)} = ${fr(P, Q)}`, P === 1 ? `전체의 ${J(fr(1, Q), '이/가')} ${r2}쪽이므로 전체는 ${r2} × ${Q} = ${all}` : `전체의 ${J(fr(P, Q), '이/가')} ${r2}쪽이므로 ${J(fr(1, Q), '은/는')} ${r2} ÷ ${P} = ${r2 / P}, 전체는 ${r2 / P} × ${Q} = ${all}`] }; },
  빨라지는시계: () => { const d = pk([2, 3, 4, 5, 6]), n = pk(Array.from({ length: d - 1 }, (_, i) => i + 1).filter(x => gcd(x, d) === 1)), w = ri(1, 3), N = w * d + n, k = d * ri(1, Math.max(1, Math.floor(55 / N))), slow = R() < .5, v = N * k / d, M = slow ? 60 - v : v; return { q: `하루에 ${mixed(w, n, d)}분씩 ${slow ? '늦어지는' : '빨라지는'} 시계가 있습니다. 이 시계를 오늘 낮 12시에 정확하게 맞추어 놓았습니다. ${k}일 뒤 낮 12시에 이 시계는 ${slow ? '오전 11시' : '오후 12시'} 몇 분을 가리키나요?`, a: int(M, '분'), s: [`${k}일 동안 ${slow ? '늦어지는' : '빨라지는'} 시간은 ${mixed(w, n, d)} × ${k} = ${fr(N, d)} × ${k} = ${v} (분)`, slow ? `12시보다 ${v}분 늦으므로 11시 60분에서 ${v}분을 빼요. 60 − ${v} = ${M}` : `12시보다 ${v}분 빠르므로 12시 ${v}분을 가리켜요.`] }; },
  걸은거리: () => { const [n, d] = pf(2, 6), w = ri(2, 5), h = ri(1, 3), [m, a, b] = pk([[30, 1, 2], [20, 1, 3], [40, 2, 3], [15, 1, 4], [45, 3, 4], [12, 1, 5]]), [p, q] = pf(2, 6), N1 = (w * d + n) * (h * b + a), D1 = d * b, N = N1 * q + p * D1, D = D1 * q; return { q: `한 시간에 ${mixed(w, n, d)} km씩 걷는 사람이 ${h}시간 ${m}분 동안 걸었더니 도착할 곳까지 ${fr(p, q)} km가 남았습니다. 출발한 곳에서 도착할 곳까지의 거리는 몇 km인가요?`, a: frac(N, D, 'km'), s: [`${h}시간 ${m}분은 ${mixed(h, a, b)}시간이에요.`, `걸은 거리는 ${mixed(w, n, d)} × ${mixed(h, a, b)} = ${fr(w * d + n, d)} × ${fr(h * b + a, b)} = ${fmt(N1, D1)}`, `남은 거리를 더하면 ${fmt(N1, D1)} + ${fr(p, q)} = ${fmt(N, D)}`] }; }
});
function foldFig(x) { const P = [210, 190], L = 150, at = t => [P[0] + L * Math.cos(t * Math.PI / 180), P[1] - L * Math.sin(t * Math.PI / 180)], lab = (t, r, s) => T(P[0] + r * Math.cos(t * Math.PI / 180), P[1] - r * Math.sin(t * Math.PI / 180) + 6, s, 'mt', 17); const c = at(x), e = at(2 * x);
  return svg(420, 226, poly([P, c, e], 'hl') + line([20, 190], P) + line(P, [390, 190], 'ds') + line(P, c) + line(P, e) + line(c, e) + lab(x * 1.5, 92, x + '°') + lab(x + 90, 58, '㉠') + T(372, 212, '접기 전', 'mt', 15), '종이를 접은 모습'); }
Object.assign(S.u3, {
  접은각: () => { const x = ri(24, 62), v = 180 - 2 * x; return { q: `종이띠의 오른쪽을 접어 올린 모습입니다. 접은 부분의 각이 ${x}°일 때 각 ㉠은 몇 도인가요?`, f: foldFig(x), a: int(v, '°'), s: ['접은 부분과 접기 전 부분은 서로 합동이므로 각의 크기가 같아요.', `접기 전 자리에도 ${x}°인 각이 하나 더 있어요.`, `직선이 이루는 각은 180°예요. 180 − ${x} − ${x} = ${v}`] }; },
  점대칭둘레: () => { const V = pk([[[-120, -18], [-62, -74], [70, -58]], [[-110, 6], [-84, -70], [40, -74]], [[-128, 10], [-50, -72], [52, -66]]]), k = ri(8, 15) / 100, P = [...V, ...V.map(([x, y]) => [-x, -y])], ln = i => Math.max(3, Math.round(Math.hypot(P[i][0] - P[(i + 1) % 6][0], P[i][1] - P[(i + 1) % 6][1]) * k)), a = ln(0), b = ln(1), c = ln(2), Q = P.map(([x, y]) => [x + 160, y + 105]), o = [160, 105]; let s = poly(Q) + `<circle cx="160" cy="105" r="4" class="dotf"/>` + T(160, 130, 'ㅇ', 'nm', 16); for (const [i, t] of [[0, a + ' cm'], [4, b + ' cm'], [2, '㉠']]) { const m = sideOut(Q[i], Q[(i + 1) % 6], o, 26); s += T(m[0], m[1] + 6, t, 'mt', 16); }
    return { q: `점 ㅇ을 대칭의 중심으로 하는 점대칭도형입니다. 도형의 둘레가 ${2 * (a + b + c)} cm일 때 ㉠은 몇 cm인가요?`, f: svg(320, 214, s, '점대칭도형'), a: int(c, 'cm'), s: ['점대칭도형에서 대응변의 길이는 같으므로 같은 길이의 변이 2개씩 3쌍 있어요.', `서로 다른 세 변의 합은 ${2 * (a + b + c)} ÷ 2 = ${a + b + c}`, `${a + b + c} − ${a} − ${b} = ${c}`] }; },
  대칭넓이: () => { const a = ri(4, 9), b = a + ri(2, 6), h = ri(3, 9), k = 11, x = 170, y = 24, w = Math.max(70, h * 12), A = [x, y], B = [x, y + b * k], C = [x - w, y + b * k], D = [x - w, y + (b - a) * k], m = p => [2 * x - p[0], p[1]]; return { q: '직선 가를 대칭축으로 하는 선대칭도형입니다. 도형 전체의 넓이는 몇 cm²인가요?', f: svg(340, y + b * k + 44, poly([A, D, C, B, m(C), m(D)]) + line([x, 6], [x, y + b * k + 14], 'ds') + T(x + 14, 16, '가', 'nm', 16) + T(x - w - 30, y + (b - a / 2) * k + 6, a + ' cm', 'mt', 16) + T(x - w / 2, y + b * k + 24, h + ' cm', 'mt', 16) + T(x + 30, y + b * k / 2 + 14, b + ' cm', 'mt', 16), '선대칭도형'), a: int((a + b) * h, 'cm²'), s: [`대칭축의 왼쪽은 두 밑변이 ${a} cm, ${b} cm이고 높이가 ${h} cm인 사다리꼴이에요.`, `왼쪽의 넓이는 (${a} + ${b}) × ${h} ÷ 2 = ${nice((a + b) * h / 2)}`, `양쪽의 넓이가 같으므로 ${nice((a + b) * h / 2)} × 2 = ${(a + b) * h}`] }; }
});
Object.assign(S.u4, {
  색테이프: () => { const x = d1(52, 189) / 10, n = ri(6, 15), y = d1(6, 24) / 10, v = n * x - (n - 1) * y; return { q: `길이가 ${x} cm인 색 테이프 ${n}장을 ${y} cm씩 겹치게 한 줄로 이어 붙였습니다. 이어 붙인 색 테이프의 전체 길이는 몇 cm인가요?`, a: dec(v, 'cm'), s: [`색 테이프 ${n}장의 길이의 합은 ${x} × ${n} = ${nice(x * n)}`, `겹친 곳은 장수보다 1 적은 ${n - 1}군데예요. ${y} × ${n - 1} = ${nice(y * (n - 1))}`, `${nice(x * n)} − ${nice(y * (n - 1))} = ${nice(v)}`] }; },
  넓이변화: () => { const a = ri(4, 20) * 5, b = ri(4, 16) * 5, p = pk([1.1, 1.2, 1.3, 1.4, 1.5]), q = pk([.6, .7, .8, .9]); const A = a * b, N = A * p * q; return Math.abs(N - A) < .5 ? S.u4.넓이변화() : { q: `가로가 ${a} cm, 세로가 ${b} cm인 직사각형이 있습니다. 가로를 ${p}배, 세로를 ${q}배 하여 새 직사각형을 만들었습니다. 두 직사각형의 넓이의 차는 몇 cm²인가요?`, a: dec(Math.abs(N - A), 'cm²'), s: [`처음 넓이는 ${a} × ${b} = ${A}`, `새 직사각형의 가로는 ${nice(a * p)} cm, 세로는 ${nice(b * q)} cm예요. ${nice(a * p)} × ${nice(b * q)} = ${nice(N)}`, `${nice(Math.max(A, N))} − ${nice(Math.min(A, N))} = ${nice(Math.abs(N - A))}`] }; },
  양초: () => { const r = d1(12, 48) / 10, h = ri(1, 3), [m, f] = pk([[30, .5], [15, .25], [45, .75], [12, .2], [24, .4], [36, .6]]), t = h + f, b = r * t, L = Math.ceil(b) + ri(3, 12); return { q: `길이가 ${L} cm인 양초가 있습니다. 이 양초는 한 시간에 ${r} cm씩 일정하게 탑니다. 불을 붙이고 ${h}시간 ${m}분이 지났을 때 남은 양초의 길이는 몇 cm인가요?`, a: dec(L - b, 'cm'), s: [`${h}시간 ${m}분은 ${nice(t)}시간이에요.`, `탄 길이는 ${r} × ${nice(t)} = ${nice(b)}`, `남은 길이는 ${L} − ${nice(b)} = ${nice(L - b)}`] }; }
});
Object.assign(S.u5, {
  두상자: () => { let a, b, c; do { a = ri(7, 20); b = ri(5, 15); c = ri(3, 12); } while (new Set([a, b, c]).size < 3); const m = Math.min(a, b, c), v = 4 * (a + b + c + m), o = [a, b, c].filter(x => x !== m); return { q: `가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 똑같은 상자 2개를 한 면이 꼭 맞게 붙여 큰 직육면체를 만들려고 합니다. 모든 모서리의 길이의 합이 가장 짧게 되도록 만들면 그 합은 몇 cm인가요?`, a: int(v, 'cm'), s: [`두 상자를 붙이면 한 방향의 길이만 2배가 돼요. 가장 짧은 ${m} cm가 2배가 되게 붙여야 합이 가장 짧아요.`, `큰 직육면체의 길이는 ${o[0]} cm, ${o[1]} cm, ${m * 2} cm예요.`, `(${o[0]} + ${o[1]} + ${m * 2}) × 4 = ${v}`] }; },
  철사정육면체: () => { let a, b, c; do { a = ri(6, 20); b = ri(4, 16); c = ri(3, 14); } while ((a + b + c) % 3 || a === b && b === c); const e = (a + b + c) / 3; return { q: `철사를 겹치지 않게 모두 써서 가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체 모양을 만들었습니다. 이 철사를 다시 펴서 남김없이 정육면체 모양 한 개를 만들면 한 모서리는 몇 cm인가요?`, a: int(e, 'cm'), s: [`철사의 길이는 (${a} + ${b} + ${c}) × 4 = ${4 * (a + b + c)}`, `정육면체는 모서리 12개의 길이가 같아요. ${4 * (a + b + c)} ÷ 12 = ${e}`] }; },
  보이는모서리: () => { const a = ri(5, 15), b = ri(4, 12), c = ri(3, 10), t = a + b + c, all = R() < .5; return { q: `직육면체의 겨냥도에서 보이는 모서리의 길이의 합이 ${3 * t} cm입니다. ${all ? '이 직육면체의 모든 모서리의 길이의 합은' : `가로가 ${a} cm, 세로가 ${b} cm일 때 높이는`} 몇 cm인가요?`, a: int(all ? 4 * t : c, 'cm'), s: ['겨냥도에서 보이는 모서리는 9개예요. 가로, 세로, 높이가 3개씩이에요.', `가로, 세로, 높이를 한 번씩 더하면 ${3 * t} ÷ 3 = ${t}`, all ? `모든 모서리에는 4번씩 있으므로 ${t} × 4 = ${4 * t}` : `높이는 ${t} − ${a} − ${b} = ${c}`] }; },
  전개도회전: () => { const turn = (n, k) => { let p = n.map(([y, x]) => [y, x]); for (let i = 0; i < k % 4; i++) p = p.map(([y, x]) => [x, -y]); if (k > 3) p = p.map(([y, x]) => [y, -x]); const a = Math.min(...p.map(q => q[0])), b = Math.min(...p.map(q => q[1])); return p.map(([y, x]) => [y - a, x - b]); }, g = (n) => netSvg(turn(n, ri(0, 7)), null, 34), no = R() < .5; return { q: no ? '접어서 정육면체를 만들 수 없는 것을 고르세요.' : '접어서 정육면체를 만들 수 있는 것을 고르세요.', a: no ? pick(g(pk(NOTNETS)), shuf(NETS).slice(0, 3).map(g), 'fig') : pick(g(pk(NETS)), shuf(NOTNETS).slice(0, 3).map(g), 'fig'), s: ['정육면체의 전개도는 접었을 때 면 6개가 모두 다른 자리에 가야 해요.', no ? '정답 그림은 접으면 두 면이 같은 자리에 겹치고 한 면이 비어요.' : '나머지 그림은 접으면 두 면이 같은 자리에 겹치고 한 면이 비어요.'] }; }
});
Object.assign(S.u6, {
  잘못본점수: () => { const n = pk([4, 5, 6]), m = ri(70, 88), e = pk([-4, -3, -2, 2, 3, 4]), a = ri(70, 95), b = a - e * n; return b < 40 || b > 100 ? S.u6.잘못본점수() : { q: `${n}과목 점수의 평균을 구하는데, 한 과목의 점수 ${a}점을 ${b}점으로 잘못 보고 계산했더니 평균이 ${m}점이 되었습니다. 바르게 구한 평균은 몇 점인가요?`, a: int(m + e, '점'), s: [`잘못 구한 점수의 합은 ${m} × ${n} = ${m * n}`, `바른 점수의 합은 ${m * n} − ${b} + ${a} = ${m * n - b + a}`, `${m * n - b + a} ÷ ${n} = ${m + e}`] }; },
  둘씩평균: () => { let a, b, c; do { a = ri(25, 60); b = ri(25, 60); c = ri(25, 60); } while ((a + b) % 2 || (b + c) % 2 || a === b || b === c || a === c); const [x, y, z] = [(a + b) / 2, (b + c) / 2, (a + c) / 2]; return { q: `가와 나의 몸무게의 평균은 ${x} kg, 나와 다의 몸무게의 평균은 ${y} kg, 가와 다의 몸무게의 평균은 ${z} kg입니다. 가의 몸무게는 몇 kg인가요?`, a: int(a, 'kg'), s: [`두 사람씩의 합은 ${a + b} kg, ${b + c} kg, ${a + c} kg이에요.`, `세 합을 모두 더하면 세 사람이 2번씩 들어가요. 세 사람의 합은 (${a + b} + ${b + c} + ${a + c}) ÷ 2 = ${a + b + c}`, `가의 몸무게는 ${a + b + c} − ${b + c} = ${a}`] }; },
  반반만들기: () => { const r = ri(2, 6), b = ri(3, 9), y = ri(2, 7), v = b + y - r; return v < 1 ? S.u6.반반만들기() : { q: `주머니에 빨간 구슬 ${r}개, 파란 구슬 ${b}개, 노란 구슬 ${y}개가 들어 있습니다. 구슬 한 개를 꺼낼 때 빨간 구슬이 나올 가능성이 {1/2}이 되게 하려면 빨간 구슬을 몇 개 더 넣어야 하나요?`, a: int(v, '개'), s: [`가능성이 {1/2}이려면 빨간 구슬의 수와 빨간색이 아닌 구슬의 수가 같아야 해요.`, `빨간색이 아닌 구슬은 ${b} + ${y} = ${b + y}`, `${b + y} − ${r} = ${v}`] }; },
  가능성카드: () => { const lo = ri(1, 9), n = pk([4, 6, 8, 10]), hi = lo + n - 1, k = ri(0, 4), mid2 = lo + n / 2, [t, i, w] = [[`${hi + ri(1, 9)} 이상인 수일`, 0, '그런 카드가 한 장도 없으므로 불가능해요.'], [`${hi + 1} 미만인 수일`, 2, '모든 카드가 그 범위에 들어가므로 확실해요.'], ['짝수일', 1, '짝수와 홀수가 반씩 있어요.'], [`${mid2} 이상인 수일`, 1, `${mid2}부터 ${hi}까지 ${n / 2}장으로 전체의 반이에요.`], ['홀수일', 1, '짝수와 홀수가 반씩 있어요.']][k]; return { q: `${lo}부터 ${hi}까지의 수가 하나씩 적힌 카드 ${n}장이 있습니다. 카드 한 장을 뽑을 때 적힌 수가 ${t} 가능성을 수로 나타내세요.`, a: pick(['0', '{1/2}', '1'][i], [], 'num', ['0', '{1/2}', '1']), s: [w, `수로 나타내면 ${['0이에요', '{1/2}이에요', '1이에요'][i]}.`] }; }
});

/* ---------- 시우: 여러 단계 심화 문제 (6학년 1학기) ---------- */
Object.assign(S.v1, {
  철사도막: () => { const [n, d] = pf(2, 7), w = ri(2, 8), k = ri(2, 6), [nm, c] = pk([['정삼각형', 3], ['정사각형', 4], ['정오각형', 5], ['정육각형', 6]]), N = w * d + n, D = d * k * c; return { q: `철사 ${mixed(w, n, d)} m를 똑같이 ${k}도막으로 나누었습니다. 그중 한 도막을 겹치지 않게 모두 써서 ${nm} 한 개를 만들었다면 ${nm}의 한 변은 몇 m인가요?`, a: frac(N, D, 'm'), s: [`한 도막의 길이는 ${fr(N, d)} ÷ ${k} = ${fmt(N, d * k)}`, `${J(nm, '은/는')} 변이 ${c}개이므로 다시 ${J(c, '으로/로')} 나누어요.`, `${fr(N, d * k)} × ${fr(1, c)} = ${fmt(N, D)}`] }; },
  페인트: () => { const [n, d] = pf(2, 7), w = ri(1, 5), k = ri(3, 9); let j; do j = ri(2, 14); while (j === k); const N = (w * d + n) * j, D = d * k; return { q: `벽 ${k} m²를 칠하는 데 페인트 ${mixed(w, n, d)} L가 듭니다. 같은 방법으로 벽 ${j} m²를 칠하려면 페인트가 몇 L 필요한가요?`, a: frac(N, D, 'L'), s: [`1 m²를 칠하는 데 드는 페인트는 ${fr(w * d + n, d)} ÷ ${k} = ${fr(w * d + n, D)}`, `${fr(w * d + n, D)} × ${j} = ${fmt(N, D)}`] }; },
  잘못곱한: () => { const [n, d] = pf(2, 7), w = ri(1, 6), k = ri(2, 6), N = w * d + n, D = d * k * k; return { q: `어떤 수를 ${J(k, '으로/로')} 나누어야 할 것을 잘못하여 ${J(k, '을/를')} 곱했더니 ${J(mixed(w, n, d), '이/가')} 되었습니다. 바르게 계산한 값은 얼마인가요?`, a: frac(N, D), s: [`어떤 수는 ${fr(N, d)} ÷ ${k} = ${fmt(N, d * k)}`, `바르게 계산하려면 ${J(k, '으로/로')} 한 번 더 나누어요. ${fr(N, d * k)} × ${fr(1, k)} = ${fmt(N, D)}`] }; }
});
Object.assign(S.v2, {
  옆면넓이: () => { const n = ri(3, 8), a = ri(3, 9), h = ri(4, 15); return { q: `밑면이 정${NGON[n]}형이고 밑면의 한 변이 ${a} cm인 각기둥이 있습니다. 옆면은 모두 합동인 직사각형입니다. 옆면의 넓이를 모두 더하면 ${n * a * h} cm²일 때 이 각기둥의 높이는 몇 cm인가요?`, a: int(h, 'cm'), s: [`옆면은 ${n}개이고 모두 합동이에요. 옆면 하나의 넓이는 ${n * a * h} ÷ ${n} = ${a * h}`, `옆면의 가로는 밑면의 한 변과 같은 ${a} cm예요. 높이는 ${a * h} ÷ ${a} = ${h}`] }; },
  요소합: () => { const n = ri(3, 12), c = R() < .5, t = c ? 4 * n + 2 : 6 * n + 2, k = pk(c ? ['모서리', '꼭짓점'] : ['모서리', '꼭짓점']), v = c ? { 모서리: 2 * n, 꼭짓점: n + 1 }[k] : { 모서리: 3 * n, 꼭짓점: 2 * n }[k]; return { q: `면, 모서리, 꼭짓점의 수를 모두 더하면 ${t}인 ${c ? '각뿔' : '각기둥'}이 있습니다. 이 입체도형의 ${J(k, '은/는')} 몇 개인가요?`, a: int(v, '개'), s: [c ? '밑면의 변의 수를 □라고 하면 면은 □ + 1, 모서리는 □ × 2, 꼭짓점은 □ + 1이에요. 모두 더하면 □ × 4 + 2예요.' : '밑면의 변의 수를 □라고 하면 면은 □ + 2, 모서리는 □ × 3, 꼭짓점은 □ × 2예요. 모두 더하면 □ × 6 + 2예요.', `□는 (${t} − 2) ÷ ${c ? 4 : 6} = ${n}`, `${J(k, '은/는')} ${k === '모서리' ? `${n} × ${c ? 2 : 3} = ${v}` : c ? `${n} + 1 = ${v}` : `${n} × 2 = ${v}`}`] }; },
  철사높이: () => { const n = ri(3, 8), a = ri(3, 9), h = ri(4, 15), K = 2 * n * a + n * h; return { q: `철사 ${K} cm를 겹치지 않게 모두 써서 밑면이 한 변 ${a} cm인 정${NGON[n]}형인 각기둥 모양을 만들었습니다. 이 각기둥의 높이는 몇 cm인가요?`, a: int(h, 'cm'), s: [`두 밑면에 있는 모서리는 ${2 * n}개예요. ${a} × ${2 * n} = ${2 * n * a}`, `옆으로 난 모서리 ${n}개의 합은 ${K} − ${2 * n * a} = ${n * h}`, `높이는 ${n * h} ÷ ${n} = ${h}`] }; }
});
Object.assign(S.v3, {
  호수둘레: () => { const k = pk([4, 5, 6, 8, 12, 15]), v = d1(25, 99) / 10 + pk([0, .05]), m = ri(3, 9), x = v * k; return { q: `둘레가 ${nice(x)} m인 원 모양 연못의 가장자리에 같은 간격으로 나무 ${k}그루를 심었습니다. 어느 한 나무에서 한 방향으로 ${m}번째 간격까지 걸었다면 걸은 거리는 몇 m인가요?`, a: dec(v * m, 'm'), s: [`원 모양으로 심으면 간격의 수와 나무의 수가 같아요. 간격은 ${k}군데예요.`, `한 간격은 ${nice(x)} ÷ ${k} = ${nice(v)}`, `${nice(v)} × ${m} = ${nice(v * m)}`] }; },
  빠르기차: () => { const a = ri(2, 5), b = ri(3, 6), x = d1(601, 959) / 10, y = d1(601, 959) / 10; return a === b || Math.abs(x - y) < 1 ? S.v3.빠르기차() : { q: `자동차 가는 ${nice(a * x)} km를 가는 데 ${a}시간, 자동차 나는 ${nice(b * y)} km를 가는 데 ${b}시간이 걸렸습니다. 두 자동차가 각각 일정한 빠르기로 갔다면 한 시간 동안 간 거리의 차는 몇 km인가요?`, a: dec(Math.abs(x - y), 'km'), s: [`자동차 가가 한 시간에 간 거리는 ${nice(a * x)} ÷ ${a} = ${nice(x)}`, `자동차 나가 한 시간에 간 거리는 ${nice(b * y)} ÷ ${b} = ${nice(y)}`, `${nice(Math.max(x, y))} − ${nice(Math.min(x, y))} = ${nice(Math.abs(x - y))}`] }; },
  빈상자: () => { const n = ri(4, 9), v = d1(12, 98) / 100, b = d1(3, 15) / 10; let m; do m = ri(2, 15); while (m === n); const X = n * v + b; return { q: `무게가 같은 주스 ${n}병이 든 상자의 무게는 ${nice(X)} kg이고, 빈 상자의 무게는 ${b} kg입니다. 주스 ${m}병의 무게는 몇 kg인가요?`, a: dec(v * m, 'kg'), s: [`주스 ${n}병의 무게는 ${nice(X)} − ${b} = ${nice(n * v)}`, `주스 한 병은 ${nice(n * v)} ÷ ${n} = ${nice(v)}`, `${nice(v)} × ${m} = ${nice(v * m)}`] }; }
});
Object.assign(S.v4, {
  할인비교: () => { const P = ri(8, 60) * 1000, p = pk([10, 15, 20, 25, 30, 35]), c = P * p / 100, D = ri(2, 30) * 500; return Math.abs(c - D) < 100 || D > P * .6 ? S.v4.할인비교() : { q: `정가가 ${P}원인 같은 신발을 가 가게는 ${p} % 할인하여 팔고, 나 가게는 ${D}원을 할인하여 팝니다. 더 싼 가게에서 사면 다른 가게보다 얼마나 싸게 살 수 있나요?`, a: int(Math.abs(c - D), '원'), s: [`가 가게의 할인 금액은 ${P} × ${nice(p / 100)} = ${c}`, `할인을 많이 해 주는 ${c > D ? '가' : '나'} 가게가 더 싸요.`, `${Math.max(c, D)} − ${Math.min(c, D)} = ${Math.abs(c - D)}`] }; },
  두번할인: () => { const P = ri(5, 50) * 2000, p = pk([10, 20, 30, 40]), q = pk([5, 10, 20]), a = P * (100 - p) / 100, v = a * (100 - q) / 100; return { q: `정가가 ${P}원인 옷을 ${p} % 할인하여 팔다가, 할인한 가격에서 다시 ${q} %를 더 할인하였습니다. 이 옷의 마지막 가격은 얼마인가요?`, a: int(Math.round(v), '원'), s: [`첫 번째로 할인한 가격은 정가의 ${100 - p} %예요. ${P} × ${nice((100 - p) / 100)} = ${a}`, `두 번째 할인은 정가가 아니라 ${a}원이 기준량이에요. 그 ${100 - q} %를 내요.`, `${a} × ${nice((100 - q) / 100)} = ${Math.round(v)}`] }; },
  물더넣기: () => { let p, T0, w, s, v; do { p = pk([6, 8, 9, 10, 12, 15, 16, 18, 20]); T0 = ri(2, 10) * 50; w = ri(1, 12) * 50; s = p * T0 / 100; v = s * 100 / (T0 + w); } while (v % 1 || s % 1 || v < 2); return { q: `진하기가 ${p} %인 소금물 ${T0} g에 물 ${w} g을 더 넣었습니다. 새로 만든 소금물의 진하기는 몇 %인가요?`, a: int(v, '%'), s: [`처음 소금물에 든 소금은 ${T0} × ${nice(p / 100)} = ${s} (g)`, `물을 넣어도 소금의 양은 그대로이고, 소금물은 ${T0} + ${w} = ${T0 + w} (g)`, `${s} ÷ ${T0 + w} × 100 = ${v}`] }; },
  이자: () => { const r = ri(2, 8), A = ri(2, 30) * 10000, C = ri(2, 50) * 10000; return A === C ? S.v4.이자() : { q: `어느 은행에 ${A}원을 예금하고 1년 뒤에 찾았더니 이자를 더해 ${A + A * r / 100}원이 되었습니다. 이자율이 같을 때 이 은행에 ${C}원을 1년 동안 예금하면 이자는 얼마인가요?`, a: int(C * r / 100, '원'), s: [`이자는 ${A + A * r / 100} − ${A} = ${A * r / 100} (원)`, `이자율은 ${A * r / 100} ÷ ${A} = ${r / 100}`, `${C} × ${r / 100} = ${C * r / 100}`] }; }
});
Object.assign(S.v5, {
  그중에서: () => { const g = graph(), i = ri(0, 3), q = pk([20, 25, 40, 50, 60, 75]); let N; let t = 0; do { N = ri(2, 30) * 20; } while ((N * g.p[i] / 100 * q / 100) % 1 && ++t < 200); const a = N * g.p[i] / 100, v = a * q / 100; return v % 1 ? S.v5.그중에서() : { q: `학생 ${N}명이 답한 ${J(g.t, '을/를')} 나타낸 ${g.kind}입니다. ${J(g.nm[i], '을/를')} 고른 학생의 ${q} %가 여학생이라면 ${J(g.nm[i], '을/를')} 고른 남학생은 몇 명인가요?`, f: g.f, a: int(a - v, '명'), s: [`${J(g.nm[i], '을/를')} 고른 학생은 ${N} × ${nice(g.p[i] / 100)} = ${a}`, `그중 남학생은 100 − ${q} = ${100 - q} (%)`, `${a} × ${nice((100 - q) / 100)} = ${a - v}`] }; },
  띠길이: () => { const L = pk([20, 25, 40, 50]), k = ri(2, Math.floor(L * .6)), N = L * ri(2, 12), m = N / L; return { q: `전체 길이가 ${L} cm인 띠그래프에서 과학이 차지하는 길이는 ${k} cm입니다. 조사한 학생이 모두 ${N}명일 때 과학을 고르지 않은 학생은 몇 명인가요?`, a: int(N - m * k, '명'), s: [`과학의 비율은 ${k} ÷ ${L} = ${nice(k / L)}`, `과학을 고른 학생은 ${N} × ${nice(k / L)} = ${m * k}`, `${N} − ${m * k} = ${N - m * k}`] }; },
  차로전체: () => { const g = graph(), [i, j] = shuf([0, 1, 2, 3]).slice(0, 2).sort((a, b) => a - b), d = g.p[i] - g.p[j], N = ri(2, 25) * 20, k = N * d / 100; return { q: `${J(g.t, '을/를')} 나타낸 ${g.kind}입니다. ${J(g.nm[i], '을/를')} 고른 학생이 ${J(g.nm[j], '을/를')} 고른 학생보다 ${k}명 더 많다면 전체 학생은 몇 명인가요?`, f: g.f, a: int(N, '명'), s: [`두 항목의 백분율의 차는 ${g.p[i]} − ${g.p[j]} = ${d} (%)`, `전체의 ${d} %가 ${k}명이므로 1 %는 ${k} ÷ ${d} = ${nice(k / d)} (명)`, `전체는 1 %의 100배예요. ${nice(k / d)} × 100 = ${N}`] }; }
});
Object.assign(S.v6, {
  물속돌: () => { const a = ri(10, 40), b = ri(8, 30), c = ri(8, 20), h = ri(2, 8); return { q: `안쪽의 가로가 ${a} cm, 세로가 ${b} cm인 직육면체 모양 수조에 물이 ${c} cm 높이로 들어 있습니다. 돌을 물에 완전히 잠기게 넣었더니 물의 높이가 ${c + h} cm가 되었습니다. 돌의 부피는 몇 cm³인가요?`, a: int(a * b * h, 'cm³'), s: [`돌의 부피는 늘어난 만큼의 물의 부피와 같아요. 높이는 ${c + h} − ${c} = ${h} (cm)`, `${a} × ${b} × ${h} = ${a * b * h}`] }; },
  큰정육면체: () => { let a, b, c; do { a = ri(6, 20); b = ri(5, 16); c = ri(3, 10); } while (a === b && b === c); const m = Math.min(a, b, c); return { q: `가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체 모양 나무를 잘라 가장 큰 정육면체를 한 개 만들었습니다. 남은 나무의 부피는 몇 cm³인가요?`, a: int(a * b * c - m ** 3, 'cm³'), s: [`정육면체는 세 방향의 길이가 같으므로 한 모서리는 가장 짧은 ${m} cm까지 할 수 있어요.`, `나무의 부피는 ${a} × ${b} × ${c} = ${a * b * c}, 정육면체의 부피는 ${m} × ${m} × ${m} = ${m ** 3}`, `${a * b * c} − ${m ** 3} = ${a * b * c - m ** 3}`] }; },
  겉넓이로높이: () => { const a = ri(4, 14), b = ri(3, 12), h = ri(3, 15), t = 2 * (a * b + (a + b) * h); return { q: `가로가 ${a} cm, 세로가 ${b} cm인 직육면체의 겉넓이가 ${t} cm²입니다. 이 직육면체의 높이는 몇 cm인가요?`, a: int(h, 'cm'), s: [`위와 아래 두 면의 넓이는 ${a} × ${b} × 2 = ${2 * a * b}`, `옆면 네 개의 넓이는 ${t} − ${2 * a * b} = ${t - 2 * a * b}`, `옆면을 펼치면 가로가 (${a} + ${b}) × 2 = ${2 * (a + b)}인 직사각형이에요. 높이는 ${t - 2 * a * b} ÷ ${2 * (a + b)} = ${h}`] }; },
  한줄쌓기: () => { const k = ri(2, 9), n = ri(3, 9), f = 4 * n + 2; return { q: `한 모서리가 ${k} cm인 정육면체 ${n}개를 한 줄로 꼭 맞게 이어 붙여 직육면체를 만들었습니다. 이 직육면체의 겉넓이는 몇 cm²인가요?`, a: int(f * k * k, 'cm²'), s: [`정육면체 ${n}개의 면은 ${6 * n}개이고, 붙인 곳 ${n - 1}군데에서 면이 2개씩 가려져요.`, `바깥에 보이는 면은 ${6 * n} − ${2 * (n - 1)} = ${f}`, `한 면의 넓이는 ${k} × ${k} = ${k * k}이므로 ${k * k} × ${f} = ${f * k * k}`] }; },
  모서리늘리기: () => { const n = ri(2, 7), m = pk([2, 3]), r = R() < .5; return { q: `한 모서리가 ${n} cm인 정육면체가 있습니다. 모든 모서리를 ${m}배로 늘이면 ${r ? '부피' : '겉넓이'}는 처음보다 몇 ${r ? 'cm³' : 'cm²'} 늘어나나요?`, a: int(r ? (m ** 3 - 1) * n ** 3 : 6 * (m * m - 1) * n * n, r ? 'cm³' : 'cm²'), s: [`늘인 정육면체의 한 모서리는 ${n} × ${m} = ${n * m}`, r ? `처음 부피는 ${n} × ${n} × ${n} = ${n ** 3}, 늘인 부피는 ${n * m} × ${n * m} × ${n * m} = ${(n * m) ** 3}` : `처음 겉넓이는 ${n} × ${n} × 6 = ${6 * n * n}, 늘인 겉넓이는 ${n * m} × ${n * m} × 6 = ${6 * n * n * m * m}`, r ? `${(n * m) ** 3} − ${n ** 3} = ${(m ** 3 - 1) * n ** 3}` : `${6 * n * n * m * m} − ${6 * n * n} = ${6 * (m * m - 1) * n * n}`] }; }
});

/* ---------- 연우: 1학년 ---------- */
const Y = {}; const thing = () => pk(Object.keys(OBJ));
const eq = (t, say) => ({ q: t.replace('□', '□'), e: 1, say });
const cmp = (a, b) => { const big = R() < .5, v = big ? Math.max(a, b) : Math.min(a, b); return { q: `더 ${big ? '큰' : '작은'} 수를 고르세요.`, say: `${J(sino(a), '과/와')} ${sino(b)} 중에서 더 ${big ? '큰' : '작은'} 수를 고르세요.`, a: pick(v, [a === v ? b : a], 'num') }; };
function seqBlank(lo, hi) { const a = ri(lo, hi - 4), h = ri(1, 3), v = a + h; return { q: '빈칸에 알맞은 수를 쓰세요.', f: boxes([0, 1, 2, 3, 4].map(i => i === h ? '?' : a + i)), a: int(v), s: [`수가 1씩 커져요.`, `${v - 1} 다음 수는 ${J(v, '이에요/예요')}.`] }; }
const boxes = a => svg(a.length * 74 + 4, 70, a.map((t, i) => `<rect x="${4 + i * 74}" y="4" width="64" height="62" rx="8" class="${t === '?' ? 'qq' : 'sh'}"/>` + T(36 + i * 74, 45, t, 'nm', 28)).join(''), '수의 순서');
Y.a1 = {
  세기: () => { const o = thing(), n = ri(2, 9), u = UNIT[o]; return { q: `${J(o, '은/는')} 모두 몇 ${u}인가요?`, f: things(o, n), a: int(n, u), s: [`하나씩 짚으며 세어요. ${Array.from({ length: n }, (_, i) => nat(i + 1)).join(', ')}.`, `모두 ${n}${u}예요.`.replace('장예요', '장이에요')] }; },
  순서: () => { const n = ri(6, 8), i = ri(2, n - 1), left = R() < .5, cs = shuf(COL.map((_, k) => k)).slice(0, n), t = left ? i - 1 : n - i, s = cs.map((c, k) => `<g transform="translate(${k * 52} 0)">${flat.동그라미(COL[c])}</g>`).join(''); const w = shuf(cs.filter(c => c !== cs[t])).slice(0, 3); return { q: `${left ? '왼쪽' : '오른쪽'}에서 ${ORD[i]}에 있는 색을 고르세요.`, f: svg(n * 52, 48, s, '한 줄로 놓인 동그라미'), a: pick(COLN[cs[t]], w.map(c => COLN[c])), s: [`${left ? '왼쪽' : '오른쪽'}부터 ${ORD.slice(1, i + 1).join(', ')} 하고 세어요.`, `${ORD[i]}는 ${COLN[cs[t]]}이에요.`] }; },
  하나큰수: () => { const n = ri(2, 8), up = R() < .5, v = up ? n + 1 : n - 1; return { q: `${n}보다 1만큼 더 ${up ? '큰' : '작은'} 수는 얼마인가요?`, a: int(v), s: [up ? `${n} 바로 다음에 오는 수예요. ${n} 다음은 ${J(v, '이에요/예요')}.` : `${n} 바로 앞에 있는 수예요. ${n} 앞은 ${J(v, '이에요/예요')}.`] }; },
  크기: () => { const a = ri(1, 9); let b; do b = ri(0, 9); while (a === b); return { ...cmp(a, b), s: ['수를 0부터 순서대로 세었을 때 뒤에 나오는 수가 더 커요.', `${J(Math.max(a, b), '이/가')} ${Math.min(a, b)}보다 커요.`] }; }
};
Y.a2 = { 모양: () => { const ks = Object.keys(solid), k = pk(ks), nm = { 상자: '상자처럼 네모난 모양', 둥근기둥: '통조림 캔처럼 둥근 기둥 모양', 공: '공처럼 둥근 모양' }; return { q: `${nm[k]}을 고르세요.`, a: pick(solidSvg(k), ks.filter(x => x !== k).map(solidSvg), 'fig'), s: [{ 상자: '상자 모양은 평평한 면과 뾰족한 곳이 있어요.', 둥근기둥: '둥근 기둥 모양은 위와 아래가 평평하고 옆이 둥글어요.', 공: '공 모양은 어느 쪽에서 봐도 둥글어요.' }[k]] }; },
  성질: () => { const [q, k, s] = pk([['어느 쪽으로도 잘 굴러가는 모양을 고르세요.', '공', '공 모양은 모든 곳이 둥글어서 어느 쪽으로도 잘 굴러가요.'], ['평평한 면만 있어서 잘 굴러가지 않는 모양을 고르세요.', '상자', '상자 모양은 모든 면이 평평해서 잘 굴러가지 않아요.'], ['세우면 쌓을 수 있고, 눕히면 잘 굴러가는 모양을 고르세요.', '둥근기둥', '둥근 기둥은 위아래가 평평해서 쌓을 수 있고, 옆이 둥글어서 눕히면 굴러가요.']]); return { q, a: pick(solidSvg(k), Object.keys(solid).filter(x => x !== k).map(solidSvg), 'fig'), s: [s] }; } };
Y.a3 = {
  모으기: () => { const a = ri(1, 7), b = ri(1, 9 - a); return { q: '두 수를 모으면 얼마인가요?', say: `${J(sino(a), '과/와')} ${J(sino(b), '을/를')} 모으면 얼마인가요?`, f: bond('□', a, b), a: int(a + b), s: [`${a}에서 ${b}만큼 이어서 세면 ${J(a + b, '이/가')} 돼요.`] }; },
  가르기: () => { const n = ri(3, 9), a = ri(1, n - 1); return { q: '빈 곳에 알맞은 수를 쓰세요.', say: `${J(sino(n), '은/는')} ${J(sino(a), '과/와')} 몇으로 가를 수 있나요?`, f: bond(n, a, '□'), a: int(n - a), s: [`${n}에서 ${J(a, '을/를')} 덜어 내면 ${J(n - a, '이/가')} 남아요.`] }; },
  덧셈: () => { const a = ri(1, 7), b = ri(1, 9 - a), o = thing(); return { ...eq(`${a} + ${b} = □`, `${sino(a)} 더하기 ${J(sino(b), '은/는')} 얼마인가요?`), a: int(a + b), s: [`${a} 다음부터 ${b}번 이어서 세어요. ${Array.from({ length: b }, (_, i) => a + i + 1).join(', ')}.`, `${a} + ${b} = ${a + b}`] }; },
  뺄셈: () => { const a = ri(3, 9), b = ri(1, a - 1), o = thing(); return { ...eq(`${a} − ${b} = □`, `${sino(a)} 빼기 ${J(sino(b), '은/는')} 얼마인가요?`), f: things(o, a, b), a: int(a - b), s: [`${a}개에서 ${b}개를 지우면 ${a - b}개가 남아요.`, `${a} − ${b} = ${a - b}`] }; } };
const cmpFig = (body, l) => svg(150, 110, body, l);
Y.a4 = {
  길이: () => { const L = shuf([60, 95, 130]), long = R() < .5, t = long ? 130 : 60, f = w => cmpFig(`<rect x="8" y="46" width="${w}" height="18" rx="3" fill="#eeb23c"/><path d="M${8 + w} 46l14 9l-14 9z" fill="#8a6a52"/>`.replace(/14/g, '10'), '연필'); return { q: `가장 ${long ? '긴' : '짧은'} 연필을 고르세요.`, a: pick(f(t), L.filter(x => x !== t).map(f), 'fig'), s: [`한쪽 끝을 맞추고 다른 쪽 끝을 봐요. ${long ? '가장 멀리 나온 것이 가장 길어요.' : '가장 적게 나온 것이 가장 짧아요.'}`] }; },
  무게: () => { const heavyL = R() < .5, hv = R() < .5, d = heavyL ? 1 : -1, y1 = 52 + 16 * d, y2 = 52 - 16 * d; const f = `<path d="M120 60l18 44H102z" fill="#8a97a5"/>` + `<line x1="30" y1="${y1}" x2="210" y2="${y2}" class="mh"/><rect x="24" y="${y1 - 34}" width="34" height="32" rx="4" fill="${COL[0]}"/><circle cx="198" cy="${y2 - 19}" r="17" fill="${COL[1]}"/>`; const v = heavyL === hv ? '파란 상자' : '빨간 공'; return { q: `더 ${hv ? '무거운' : '가벼운'} 것을 고르세요.`, f: svg(240, 110, f, '시소'), a: pick(v, [v === '빨간 공' ? '파란 상자' : '빨간 공']), s: ['시소는 무거운 쪽이 아래로 내려가요.', `${hv ? '내려간' : '올라간'} 쪽은 ${J(v, '이에요/예요')}.`] }; },
  넓이: () => { const big = R() < .5, f = k => cmpFig(`<rect x="${75 - 22 * k}" y="${55 - 15 * k}" width="${44 * k}" height="${30 * k}" rx="3" fill="${COL[3]}"/>`, '네모난 종이'), t = big ? 3.1 : 1.2; return { q: `가장 ${big ? '넓은' : '좁은'} 것을 고르세요.`, a: pick(f(t), [1.2, 2.1, 3.1].filter(x => x !== t).map(f), 'fig'), s: ['서로 겹쳐 보면 알 수 있어요. 남는 부분이 있는 쪽이 더 넓어요.'] }; },
  담기: () => { const big = R() < .5, f = k => cmpFig(`<path d="M${75 - 18 * k} ${104 - 32 * k}L${75 - 14 * k} 104H${75 + 14 * k}L${75 + 18 * k} ${104 - 32 * k}z" fill="#bfe0ee" stroke="#46aeb8" stroke-width="3"/>`, '컵'), t = big ? 3 : 1.2; return { q: `물을 가장 ${big ? '많이' : '적게'} 담을 수 있는 컵을 고르세요.`, a: pick(f(t), [1.2, 2.1, 3].filter(x => x !== t).map(f), 'fig'), s: [`컵이 ${big ? '클수록 많이' : '작을수록 적게'} 담을 수 있어요.`] }; } };
const tenU = (lo, hi) => () => { let n; do n = ri(lo, hi); while (n % 10 === 0); const t = Math.floor(n / 10), u = n % 10; return { q: '모두 몇 개인가요?', say: '십 개씩 묶음과 낱개를 보세요. 모두 몇 개인가요?', f: tens(t, u), a: int(n, '개'), s: [`10개씩 묶음 ${t}개는 ${t * 10}, 낱개는 ${u}개예요.`, `${t * 10}과 ${J(u, '이에요/예요')}. 그래서 ${n}개예요.`] }; };
const cmp2 = (lo, hi) => () => { const a = ri(lo, hi); let b; do b = R() < .5 ? Math.min(hi, Math.max(lo, Math.floor(a / 10) * 10 + ri(0, 9))) : ri(lo, hi); while (a === b); const ta = Math.floor(a / 10), tb = Math.floor(b / 10); return { ...cmp(a, b), s: [ta !== tb ? '먼저 10개씩 묶음의 수를 비교해요. 묶음이 많은 쪽이 더 커요.' : '10개씩 묶음의 수가 같으니 낱개의 수를 비교해요.', `${J(Math.max(a, b), '이/가')} ${Math.min(a, b)}보다 커요.`] }; };
Y.a5 = { 묶음낱개: tenU(11, 49), 순서: () => seqBlank(10, 50), 크기: cmp2(11, 50), 읽기: () => { const n = ri(11, 50); return { q: `‘${nat(n)}’${J(nat(n), '을/를').slice(nat(n).length)} 수로 쓴 것을 고르세요.`, a: pick(n, [n % 10 ? n - n % 10 + (n % 10 % 9) + 1 : n + 1, n + 10, n > 20 ? n - 10 : n + 2], 'num'), s: [`${nat(Math.floor(n / 10) * 10)}은 ${Math.floor(n / 10) * 10}이에요.${n % 10 ? ` ${J(NU[n % 10], '은/는')} ${J(n % 10, '이에요/예요')}.` : ''}`, `그래서 ${J(n, '이에요/예요')}.`] }; } };
Y.b1 = { 묶음낱개: tenU(51, 99), 순서: () => seqBlank(51, 100), 크기: cmp2(51, 99), 짝홀: () => { const n = ri(1, 20), e = n % 2 === 0; return { q: `${J(n, '은/는')} 짝수인가요, 홀수인가요?`, f: things('단추', n), a: pick(e ? '짝수' : '홀수', [], 'text', ['짝수', '홀수']), s: ['둘씩 짝을 지어 봐요.', e ? '남는 것이 없으면 짝수예요.' : '하나가 남으면 홀수예요.'] }; } };
Y.b2 = {
  세수: () => { if (R() < .5) { const a = ri(1, 5), b = ri(1, 3), c = ri(1, Math.max(1, 9 - a - b)); return { ...eq(`${a} + ${b} + ${c} = □`, `${sino(a)} 더하기 ${sino(b)} 더하기 ${J(sino(c), '은/는')} 얼마인가요?`), a: int(a + b + c), s: ['앞에서부터 차례로 더해요.', `${a} + ${b} = ${a + b}`, `${a + b} + ${c} = ${a + b + c}`] }; }
    const a = ri(5, 9), b = ri(1, 3), c = ri(1, a - b - 1); return { ...eq(`${a} − ${b} − ${c} = □`, `${sino(a)} 빼기 ${sino(b)} 빼기 ${J(sino(c), '은/는')} 얼마인가요?`), a: int(a - b - c), s: ['앞에서부터 차례로 빼요.', `${a} − ${b} = ${a - b}`, `${a - b} − ${c} = ${a - b - c}`] }; },
  십만들기: () => { const a = ri(1, 9); return { ...eq(`${a} + □ = 10`, `${sino(a)} 더하기 몇은 십인가요?`), a: int(10 - a), s: [`${a}에서 10까지 이어서 세면 ${10 - a}번이에요.`, `${a} + ${10 - a} = 10`] }; },
  십에서빼기: () => { const a = ri(1, 9); return { ...eq(`10 − ${a} = □`, `십 빼기 ${J(sino(a), '은/는')} 얼마인가요?`), f: things(thing(), 10, a), a: int(10 - a), s: [`${J(a, '과/와')} ${J(10 - a, '을/를')} 모으면 10이에요.`, `10 − ${a} = ${10 - a}`] }; },
  십만들어더하기: () => { const a = ri(1, 9), c = ri(1, 9), sw = R() < .5, l = sw ? [c, a, 10 - a] : [a, 10 - a, c]; return { ...eq(`${l.join(' + ')} = □`, `${l.slice(0, 2).map(sino).join(' 더하기 ')} 더하기 ${J(sino(l[2]), '은/는')} 얼마인가요?`), a: int(10 + c), s: [`먼저 10이 되는 두 수를 찾아요. ${a} + ${10 - a} = 10`, `10 + ${c} = ${10 + c}`] }; } };
Y.b3 = {
  모양: () => { const ks = Object.keys(flat), k = pk(ks), it = { 네모: ['창문', '네모난 창문'], 세모: ['삼각 깃발'], 동그라미: ['동전'] }; return { q: `${J(k, '을/를')} 고르세요.`, a: pick(one(k, pk(COL)), ks.filter(x => x !== k).map(x => one(x, pk(COL))), 'fig'), s: [{ 네모: '네모는 곧은 선이 4개, 뾰족한 곳이 4군데예요.', 세모: '세모는 곧은 선이 3개, 뾰족한 곳이 3군데예요.', 동그라미: '동그라미는 뾰족한 곳이 없고 둥글어요.' }[k]] }; },
  뾰족한곳: () => { const k = pk(['네모', '세모', '동그라미']), v = { 네모: 4, 세모: 3, 동그라미: 0 }[k]; return { q: `${k}에는 뾰족한 곳이 몇 군데 있나요?`, f: one(k), a: int(v, '군데'), s: [v ? `${k}의 뾰족한 곳을 하나씩 짚어 세면 ${v}군데예요.` : '동그라미는 뾰족한 곳이 없어요. 그래서 0이에요.'] }; },
  시각: () => { const h = ri(1, 12), half = R() < .5, t = (h, m) => `${h}시${m ? ' 30분' : ''}`, m = half ? 30 : 0, nx = h % 12 + 1, pv = (h + 10) % 12 + 1; return { q: '시계가 나타내는 시각을 고르세요.', f: clock(h, m), a: pick(t(h, m), [t(h, !half), t(nx, m), t(pv, m)]), s: half ? ['긴바늘이 6을 가리키면 30분이에요.', `짧은바늘이 ${J(h, '과/와')} ${nx} 사이에 있으니 ${h}시 30분이에요.`] : ['긴바늘이 12를 가리키면 몇 시예요.', `짧은바늘이 ${J(h, '을/를')} 가리키니 ${h}시예요.`] }; } };
Y.b4 = {
  덧셈: () => { let a, b; do { a = ri(2, 9); b = ri(2, 9); } while (a + b < 11); const k = 10 - a; return { ...eq(`${a} + ${b} = □`, `${sino(a)} 더하기 ${J(sino(b), '은/는')} 얼마인가요?`), a: int(a + b), s: [`${J(a, '이/가')} 10이 되려면 ${J(k, '이/가')} 더 필요해요.`, `${J(b, '을/를')} ${J(k, '과/와')} ${J(b - k, '으로/로')} 갈라요.`, `${a} + ${k} = 10, 10 + ${b - k} = ${a + b}`] }; },
  뺄셈: () => { let a, b; do { a = ri(11, 18); b = ri(2, 9); } while (a - b > 9); const u = a - 10; return { ...eq(`${a} − ${b} = □`, `${sino(a)} 빼기 ${J(sino(b), '은/는')} 얼마인가요?`), a: int(a - b), s: [`${J(a, '을/를')} 10과 ${J(u, '으로/로')} 갈라요.`, `10에서 ${J(b, '을/를')} 먼저 빼면 10 − ${b} = ${10 - b}`, `남겨 둔 ${J(u, '을/를')} 더하면 ${10 - b} + ${u} = ${a - b}`] }; },
  생활: () => { let a, b; do { a = ri(4, 9); b = ri(3, 9); } while (a + b < 11); const [t, u] = pk([['사탕', '개'], ['딱지', '장'], ['구슬', '개']]); return { q: `${J(t, '이/가')} ${a}${u} 있었는데 ${b}${J(u, '을/를')} 더 받았어요. ${J(t, '은/는')} 모두 몇 ${u}인가요?`, a: int(a + b, u), s: ['더 받았으니 더해요.', `${a} + ${b} = ${a + b}`] }; } };
Y.b5 = {
  무늬: () => { const ks = shuf(Object.keys(flat)), cs = shuf(COL.slice(0, 4)), p = pk([[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2]]), n = p.length * 2 + ri(1, p.length - 1), S = i => ks[p[i % p.length]]; const f = svg((n + 1) * 54, 50, Array.from({ length: n }, (_, i) => `<g transform="translate(${i * 54} 0)">${flat[S(i)](cs[p[i % p.length]])}</g>`).join('') + `<rect x="${n * 54 + 2}" y="4" width="42" height="42" rx="6" class="qq"/>` + T(n * 54 + 23, 34, '?', 'nm', 24), '되풀이되는 무늬'); const c = k => cs[ks.indexOf(k)]; return { q: '다음에 올 모양을 고르세요.', f, a: pick(one(S(n), c(S(n))), ks.filter(k => k !== S(n)).map(k => one(k, c(k))), 'fig'), s: [`${p.map(i => ks[i]).join(', ')}가 되풀이돼요.`, `그래서 다음은 ${J(S(n), '이에요/예요')}.`] }; },
  수규칙: () => { const st = pk([2, 5, 10]), dn = R() < .3, a = dn ? st * 5 + ri(1, 40) : ri(1, 40), l = Array.from({ length: 5 }, (_, i) => dn ? a - i * st : a + i * st), h = ri(2, 4), v = l[h]; return { q: '규칙을 찾아 빈칸에 알맞은 수를 쓰세요.', f: boxes(l.map((x, i) => i === h ? '?' : x)), a: int(v), s: [`수가 ${st}씩 ${dn ? '작아져요' : '커져요'}.`, `${l[h - 1]} 다음은 ${J(v, '이에요/예요')}.`] }; } };
Y.b6 = {
  덧셈: () => { const t = ri(1, 7), u = ri(1, 8), t2 = R() < .4 ? 0 : ri(1, 9 - t - 1 || 1), u2 = ri(t2 ? 0 : 1, 9 - u), a = t * 10 + u, b = t2 * 10 + u2; return { ...eq(`${a} + ${b} = □`, `${sino(a)} 더하기 ${J(sino(b), '은/는')} 얼마인가요?`), a: int(a + b), s: [`낱개끼리 더하면 ${u} + ${u2} = ${u + u2}`, `10개씩 묶음끼리 더하면 ${t} + ${t2} = ${t + t2}`, `그래서 ${a} + ${b} = ${a + b}`] }; },
  뺄셈: () => { const t = ri(2, 9), u = ri(1, 9), t2 = R() < .4 ? 0 : ri(1, t - 1), u2 = ri(t2 ? 0 : 1, u), a = t * 10 + u, b = t2 * 10 + u2; return { ...eq(`${a} − ${b} = □`, `${sino(a)} 빼기 ${J(sino(b), '은/는')} 얼마인가요?`), a: int(a - b), s: [`낱개끼리 빼면 ${u} − ${u2} = ${u - u2}`, `10개씩 묶음끼리 빼면 ${t} − ${t2} = ${t - t2}`, `그래서 ${a} − ${b} = ${a - b}`] }; } };

/* 곱하기: 2~5단, 묶어 세기, 생활 속 곱하기 (2026-12-31 요청) */
function groups(o, g, n) { const per = Math.min(n, 3), gw = per * 40 + 18, rows = Math.ceil(n / per), gh = rows * 40 + 16, cols = Math.min(g, n > 3 ? 3 : 3); let s = '';
  for (let i = 0; i < g; i++) { const x = (i % cols) * (gw + 12) + 3, y = Math.floor(i / cols) * (gh + 12) + 3; s += `<rect x="${x}" y="${y}" width="${gw}" height="${gh}" rx="16" class="sh"/>`; for (let k = 0; k < n; k++) s += `<g transform="translate(${x + 9 + (k % per) * 40} ${y + 8 + Math.floor(k / per) * 40})">${OBJ[o]}</g>`; }
  return svg(Math.min(g, cols) * (gw + 12) - 6, Math.ceil(g / cols) * (gh + 12) - 6, s, '똑같이 묶은 그림'); }
const adds = (n, g) => Array(g).fill(n).join(' + '), skip = (n, g) => Array.from({ length: g }, (_, i) => n * (i + 1)).join(', ');
Y.c1 = {
  묶어세기: () => { const o = thing(), n = ri(2, 5), g = ri(2, 5), u = UNIT[o]; return { q: `${n}${u}씩 ${g}묶음은 모두 몇 ${u}인가요?`, f: groups(o, g, n), a: int(n * g, u), s: [`${n}씩 뛰어 세어요. ${skip(n, g)}.`, `${n} × ${g} = ${n * g}`] }; },
  더하기로: () => { const n = ri(2, 5), g = ri(2, 5), r = `${n} × ${g}`; return { q: `${adds(n, g)} 를 곱하기로 나타낸 것을 고르세요.`.replace(/(\d) 를 곱/, (_, d) => J(d, '을/를') + ' 곱'), say: `${J(sino(n), '을/를')} ${NT[0]}${['', '한', '두', '세', '네', '다섯'][g]} 번 더했어요. 곱하기로 나타낸 것을 고르세요.`, a: pick(r, [`${n} × ${g + 1}`, `${n + 1} × ${g}`, `${n} × ${g - 1}`], 'num'), s: [`${J(n, '을/를')} ${g}번 더했어요.`, `그래서 ${r}${J(g, '이에요/예요').slice(1)}.`] }; },
  구구단: () => { const n = ri(2, 5), g = ri(1, 9); return { ...eq(`${n} × ${g} = □`, `${sino(n)} 곱하기 ${J(sino(g), '은/는')} 얼마인가요?`), a: int(n * g), s: [`${n}씩 ${g}번 뛰어 세어요. ${skip(n, g)}.`, `${n} × ${g} = ${n * g}`] }; },
  생활: () => { const [t, n, w, u] = pk([['자전거 한 대에 바퀴가 2개', 2, '자전거', '대'], ['세발자전거 한 대에 바퀴가 3개', 3, '세발자전거', '대'], ['자동차 한 대에 바퀴가 4개', 4, '자동차', '대'], ['접시 하나에 귤이 5개', 5, '접시', '개'], ['주머니 하나에 구슬이 3개', 3, '주머니', '개']]), g = ri(2, 6), th = t.split('에 ')[1].split(/[이가] /)[0]; return { q: `${t}씩 있어요. ${w} ${g}${u}에는 ${J(th, '이/가')} 모두 몇 개 있나요?`, a: int(n * g, '개'), s: [`${n}개씩 ${g}번이니까 ${n} × ${J(g, '으로/로')} 구해요.`, `${skip(n, g)}. 그래서 ${n * g}개예요.`] }; } };

/* 두 자리 × 한 자리 (2026-12-31 요청). 10개 묶음과 낱개로 갈라 곱한다 */
function rods(a, k) { const t = Math.floor(a / 10), u = a % 10, h = 34; let s = ''; for (let r = 0; r < k; r++) { const y = r * (h + 10) + 4; for (let i = 0; i < t; i++) s += `<rect x="${i * 126 + 3}" y="${y}" width="118" height="${h - 6}" rx="7" class="sh"/>` + T(i * 126 + 62, y + 20, '10', 'nm', 17); for (let i = 0; i < u; i++) s += `<circle cx="${t * 126 + 16 + i * 24}" cy="${y + 14}" r="9" class="dotf"/>`; } return svg(t * 126 + u * 24 + 8, k * (h + 10) - 2, s, `${a}씩 ${k}줄`); }
const split = (a, k) => { const u = a % 10, t = a - u; return [`${J(a, '은/는')} ${J(t, '과/와')} ${J(u, '으로/로')} 가를 수 있어요.`, `${t} × ${k} = ${t * k}`, `${u} × ${k} = ${u * k}`, `더하면 ${t * k} + ${u * k} = ${a * k}`]; };
const mulq = (a, k) => ({ ...eq(`${a} × ${k} = □`, `${sino(a)} 곱하기 ${J(sino(k), '은/는')} 얼마인가요?`), a: int(a * k) });
Y.c2 = {
  몇십: () => { const t = ri(1, 5), k = ri(2, 5); return { ...mulq(t * 10, k), s: [`${t} × ${k} = ${t * k}`, `${J(t * 10, '은/는')} 10개씩 ${t}묶음이니까, ${t * k} 뒤에 0을 하나 붙이면 ${t * 10} × ${k} = ${t * 10 * k}`] }; },
  그림: () => { const a = ri(1, 2) * 10 + ri(1, 5), k = ri(2, 4); return { q: `${a}씩 ${k}줄은 모두 몇인가요?`, f: rods(a, k), a: int(a * k), s: split(a, k) }; },
  올림없이: () => { const k = pk([2, 2, 3, 3, 4]), m = Math.floor(9 / k), a = ri(1, m) * 10 + ri(1, m); return { ...mulq(a, k), s: split(a, k) }; },
  올림있게: () => { let a, k; do { a = ri(12, 29); k = ri(2, 5); } while (a % 10 * k < 10); return { ...mulq(a, k), s: split(a, k) }; },
  생활: () => { const [w, o, u, c] = pk([['한 상자에 사과가', '상자', '개', '사과'], ['한 봉지에 사탕이', '봉지', '개', '사탕'], ['버스 한 대에 어린이가', '대', '명', '어린이'], ['책 한 권에 붙임딱지가', '권', '장', '붙임딱지']]); let a, k; do { a = ri(11, 25); k = ri(2, 4); } while (a % 10 === 0); return { q: `${w} ${a}${u}씩 있어요. ${k}${o}에는 ${J(c, '이/가')} 모두 몇 ${u} 있나요?`, a: int(a * k, u), s: [`${a}${u}씩 ${k}번이니까 ${a} × ${J(k, '으로/로')} 구해요.`, ...split(a, k)] }; } };

/* ---------- 린우: 숫자 맞추기 (M = 5, 10, 20) ---------- */
let M = 5; const L = {};
L.n = {
  세기: () => { const o = thing(), n = ri(1, M); return { q: `${J(o, '이/가')} 몇 ${UNIT[o]} 있을까요?`, f: things(o, n), a: pick(n, nearNums(n, 1, M, 2), 'num'), s: [`같이 세어 봐요. ${Array.from({ length: n }, (_, i) => nat(i + 1)).join(', ')}.`] }; },
  듣기: () => { const n = ri(1, M); return { q: '소리를 듣고 맞는 숫자를 고르세요.', say: `${nat(n)}. ${sino(n)}. ${J(sino(n), '을/를')} 고르세요.`, hear: `${nat(n)}, ${sino(n)}`, a: pick(n, nearNums(n, 1, M, 2), 'num'), s: [`${nat(n)}, ${sino(n)}. 숫자로는 ${n}.`] }; },
  같은숫자: () => { const n = ri(1, M); return { q: '똑같은 숫자를 고르세요.', f: `<div class="big">${n}</div>`, a: pick(n, nearNums(n, 1, M, 3), 'num'), s: [`이 숫자는 ${nat(n)}, ${J(sino(n), '이에요/예요')}.`] }; },
  그림고르기: () => { const o = thing(), n = ri(1, Math.min(M, 10)); return { q: `${o} 그림이 ${n}${UNIT[o]} 있는 것을 고르세요.`, a: pick(things(o, n), nearNums(n, 1, Math.min(M, 10), 1).map(k => things(o, k)), 'fig'), s: [`하나씩 세어요. ${Array.from({ length: n }, (_, i) => nat(i + 1)).join(', ')}.`] }; },
  다음숫자: () => { const a = ri(1, M - 3); return { q: '다음에 올 숫자를 고르세요.', say: `${sino(a)}, ${sino(a + 1)}, ${sino(a + 2)}. 다음에 올 숫자는 무엇일까요?`, f: boxes([a, a + 1, a + 2, '?']), a: pick(a + 3, nearNums(a + 3, 1, M, 2), 'num'), s: [`${sino(a)}, ${sino(a + 1)}, ${sino(a + 2)}, ${sino(a + 3)}. 다음은 ${J(a + 3, '이에요/예요')}.`] }; }
};

const KIDS = {
  siwoo: { name: '시우', level: '5학년 2학기 · 6학년 1학기', units: [['u1', '수의 범위와 올림, 버림, 반올림'], ['u2', '분수의 곱셈'], ['u3', '합동과 대칭'], ['u4', '소수의 곱셈'], ['u5', '직육면체와 정육면체'], ['u6', '평균과 가능성'], ['v1', '분수의 나눗셈'], ['v2', '각기둥과 각뿔'], ['v3', '소수의 나눗셈'], ['v4', '비와 비율'], ['v5', '비율 그래프'], ['v6', '직육면체의 부피와 겉넓이']], bank: S },
  yeonwoo: { name: '연우', level: '1학년', units: [['a1', '9까지의 수', 1], ['a2', '여러 가지 모양', 1], ['a3', '덧셈과 뺄셈', 1], ['a4', '비교하기', 1], ['a5', '50까지의 수', 1], ['b1', '100까지의 수', 2], ['b2', '덧셈과 뺄셈(1)', 2], ['b3', '모양과 시각', 2], ['b4', '덧셈과 뺄셈(2)', 2], ['b5', '규칙 찾기', 2], ['b6', '덧셈과 뺄셈(3)', 2], ['c1', '곱하기'], ['c2', '두 자리 × 한 자리']], bank: Y },
  rinwoo: { name: '린우', level: '숫자 맞추기', units: [['n', '숫자 맞추기']], bank: L }
};
/* 유형 이름과 힌트. 힌트에는 답을 적지 않는다 */
const INFO = {
  'siwoo.u1.셈': ['범위 안의 자연수 세기', '이상·이하는 그 수가 들어가고, 초과·미만은 그 수가 빠져요. 범위에 드는 첫 수와 끝 수를 먼저 찾아보세요.'],
  'siwoo.u1.고르기': ['범위에 드는 수 고르기', '경계에 있는 수를 조심하세요. 이상·이하는 그 수를 포함하고, 초과·미만은 포함하지 않아요.'],
  'siwoo.u1.수직선': ['수직선에서 범위 읽기', '색칠한 점은 그 수를 포함하고, 빈 점은 포함하지 않아요.'],
  'siwoo.u1.어림': ['올림, 버림, 반올림', '나타내려는 자리 아래를 보세요. 올림은 0이 아니면 올리고, 버림은 모두 버리고, 반올림은 바로 아래 자리 숫자가 5 이상이면 올려요.'],
  'siwoo.u1.소수어림': ['소수의 올림, 버림, 반올림', '구하려는 소수 자리까지 선을 긋고 그 뒤에 있는 숫자를 보세요.'],
  'siwoo.u1.생활': ['올림과 버림 생활 문제', '먼저 나누어 보세요. 남는 것도 담아야 하는지, 남는 것은 쓸 수 없는지 생각해요.'],
  'siwoo.u1.거꾸로': ['반올림하기 전의 수', '일의 자리가 5 이상이면 올라가고 4 이하이면 내려가요. 올라가서 되는 수와 내려가서 되는 수를 모두 떠올려 보세요.'],
  'siwoo.u2.진분수자연수': ['진분수와 자연수의 곱셈', '자연수를 분자에 곱하고 분모는 그대로 두세요. 약분할 수 있는지도 보세요.'],
  'siwoo.u2.대분수자연수': ['대분수와 자연수의 곱셈', '대분수를 가분수로 먼저 바꿔 보세요.'],
  'siwoo.u2.진분수끼리': ['진분수끼리의 곱셈', '분자는 분자끼리, 분모는 분모끼리 곱해요.'],
  'siwoo.u2.대분수끼리': ['대분수끼리의 곱셈', '두 대분수를 모두 가분수로 바꾼 다음 곱해요.'],
  'siwoo.u2.세분수': ['세 분수의 곱셈', '곱하기 전에 분자와 분모를 약분하면 수가 작아져서 쉬워요.'],
  'siwoo.u2.생활': ['분수의 곱셈 생활 문제', '‘전체의 얼마만큼’은 곱셈으로 구해요. 전체 × 분수로 식을 써 보세요.'],
  'siwoo.u3.대응변': ['합동인 도형의 대응변', '두 삼각형은 좌우가 뒤집혀 있어요. 겹쳤을 때 만나는 꼭짓점끼리 짝을 지어 보세요.'],
  'siwoo.u3.대응각': ['합동인 도형의 대응각', '먼저 짝이 되는 각을 찾으세요. 그 각을 모르면 삼각형 세 각의 합이 180°인 것을 써 보세요.'],
  'siwoo.u3.대칭축': ['대칭축의 수', '접었을 때 완전히 겹치는 직선이 대칭축이에요. 세로, 가로, 비스듬히 접는 경우를 하나씩 살펴보세요.'],
  'siwoo.u3.대칭고르기': ['선대칭도형과 점대칭도형 찾기', '선대칭은 반으로 접어서 겹치는 도형, 점대칭은 거꾸로(180°) 돌려도 똑같은 도형이에요.'],
  'siwoo.u3.선대칭둘레': ['선대칭도형의 둘레', '대칭축 양쪽의 대응변은 길이가 같아요. 오른쪽 변의 길이도 적어 보세요.'],
  'siwoo.u3.점대칭': ['점대칭도형의 성질', '대칭의 중심은 대응점을 이은 선분의 한가운데에 있어요.'],
  'siwoo.u4.소수자연수': ['소수와 자연수의 곱셈', '소수점이 없다고 생각하고 곱한 다음, 소수점 아래 자리 수만큼 소수점을 찍어요.'],
  'siwoo.u4.소수끼리': ['소수끼리의 곱셈', '자연수처럼 곱한 다음, 두 소수의 소수점 아래 자리 수를 더한 만큼 소수점을 옮겨요.'],
  'siwoo.u4.소수점위치': ['곱의 소수점 위치', '숫자는 그대로이고 소수점 자리만 달라져요. 두 수의 소수점 아래 자리 수를 더해 보세요.'],
  'siwoo.u4.열배': ['10, 100, 0.1 등을 곱하기', '10, 100, 1000을 곱하면 소수점이 오른쪽으로, 0.1, 0.01을 곱하면 왼쪽으로 옮겨져요.'],
  'siwoo.u4.생활': ['소수의 곱셈 생활 문제', '무엇과 무엇을 곱해야 하는지 먼저 식을 써 보세요.'],
  'siwoo.u5.구성': ['직육면체의 면, 모서리, 꼭짓점', '점선은 뒤에 가려져 보이지 않는 모서리예요. 그림에서 하나씩 표시하며 세어 보세요.'],
  'siwoo.u5.모서리합': ['모서리 길이의 합', '모서리는 모두 12개예요. 길이가 같은 모서리가 몇 개씩 있는지 생각해 보세요.'],
  'siwoo.u5.평행한면': ['평행한 면 찾기', '색칠한 면과 만나지 않고 마주 보는 면을 찾으세요.'],
  'siwoo.u5.둘레': ['평행한 면의 둘레', '평행한 두 면은 모양과 크기가 같아요. 색칠한 면의 가로와 세로를 그림에서 찾으세요.'],
  'siwoo.u5.전개도마주': ['전개도에서 마주 보는 면', '한 줄로 이어진 세 칸에서 양 끝의 두 면은 서로 마주 봐요.'],
  'siwoo.u5.전개도고르기': ['정육면체 전개도 고르기', '머릿속으로 접어 보세요. 두 면이 같은 자리에 겹치면 전개도가 아니에요.'],
  'siwoo.u6.평균': ['평균 구하기', '값을 모두 더한 다음, 자료의 수로 나누어요.'],
  'siwoo.u6.모르는값': ['평균으로 모르는 값 구하기', '평균 × 과목 수를 하면 점수의 합을 알 수 있어요.'],
  'siwoo.u6.평균비교': ['평균 비교하기', '사람 수가 다르면 합으로 비교할 수 없어요. 모둠마다 한 명당 몇 개인지 구해 보세요.'],
  'siwoo.u6.가능성말': ['가능성을 말로 나타내기', '전체 구슬 수의 절반과 비교해 보세요. 절반이면 반반이에요.'],
  'siwoo.u6.가능성수': ['가능성을 수로 나타내기', '절대 일어나지 않는지, 반반인지, 반드시 일어나는지 먼저 정해 보세요.'],
  'siwoo.u1.공통범위': ['두 범위에 모두 드는 수', '두 범위를 수직선에 나란히 그려 보고, 겹치는 부분의 첫 수와 끝 수를 찾아보세요.'],
  'siwoo.u1.반올림합': ['반올림하기 전 수의 합과 차', '반올림해서 그 수가 되는 가장 작은 수는 올라간 수, 가장 큰 수는 내려간 수예요. 두 수를 먼저 찾아보세요.'],
  'siwoo.u2.나머지의': ['나머지의 분수만큼', '‘나머지의’라고 했으니 처음 전체가 아니라 첫날 하고 남은 양에 곱해야 해요.'],
  'siwoo.u2.단위분수크기': ['단위분수의 곱과 크기 비교', '분자가 1인 분수는 분모가 클수록 작아요. 분모끼리 곱한 수를 비교해 보세요.'],
  'siwoo.u2.색칠넓이': ['남은 부분의 넓이', '1에서 심은 부분의 분수를 빼면 심지 않은 부분이 전체의 얼마인지 알 수 있어요.'],
  'siwoo.u3.둘레로변': ['합동과 둘레', '합동이면 대응변의 길이가 같으니 둘레도 같아요. 변 ㅁㅂ과 짝이 되는 변부터 찾아보세요.'],
  'siwoo.u3.대칭축각': ['대칭축과 각', '대칭축을 접으면 양쪽 각이 겹쳐요. 삼각형 세 각의 합이 180°인 것도 써 보세요.'],
  'siwoo.u4.바르게': ['잘못 계산한 식 바르게 고치기', '잘못 계산한 식을 거꾸로 풀어 어떤 수부터 구하세요.'],
  'siwoo.u4.튀는공': ['튀어 오르는 공', '첫 번째 높이를 구한 다음, 그 높이에 같은 수를 한 번 더 곱해요.'],
  'siwoo.u4.기름': ['시간을 소수로 바꾸는 문제', '분을 60으로 나누어 시간을 소수로 바꾸세요. 달린 거리를 먼저 구하면 쉬워요.'],
  'siwoo.u5.리본': ['상자를 두른 리본의 길이', '리본이 지나가는 면을 하나씩 떠올려 보세요. 가로, 세로, 높이를 각각 몇 번 지나가나요?'],
  'siwoo.u5.모서리거꾸로': ['모서리의 합으로 높이 구하기', '직육면체에는 가로, 세로, 높이가 4개씩 있어요. 먼저 4로 나누어 보세요.'],
  'siwoo.u5.주사위전개도': ['주사위 전개도', '물음표가 있는 면과 마주 보는 면을 먼저 찾으세요. 한 줄에서 한 칸 건너뛴 면이 마주 봐요.'],
  'siwoo.u6.한명더': ['한 명이 더 들어온 평균', '평균 × 사람 수는 모두 더한 값이에요. 들어오기 전과 뒤의 합을 비교해 보세요.'],
  'siwoo.u6.전체평균': ['두 모둠을 합친 평균', '두 모둠의 점수의 합을 각각 구해서 더한 다음, 전체 사람 수로 나누어요.'],
  'siwoo.v1.자연수나누기': ['자연수의 나눗셈을 분수로', '나누어지는 수는 분자, 나누는 수는 분모로 가요. 1 ÷ 3은 3분의 1이에요.'],
  'siwoo.v1.분수나누기': ['분수 ÷ 자연수', '2로 나누는 것은 2분의 1을 곱하는 것과 같아요. 나눗셈을 곱셈으로 바꿔 보세요.'],
  'siwoo.v1.대분수나누기': ['대분수 ÷ 자연수', '대분수를 가분수로 바꾼 다음, 나눗셈을 곱셈으로 바꿔 보세요.'],
  'siwoo.v1.어떤수': ['분수의 나눗셈으로 어떤 수 구하기', '곱해서 나온 수를 곱한 수로 나누면 처음 수로 돌아가요.'],
  'siwoo.v1.생활': ['분수의 나눗셈 생활 문제', '똑같이 몇으로 나누어야 하는지 찾고, 나눗셈식을 써 보세요.'],
  'siwoo.v2.구성': ['각기둥과 각뿔의 구성 요소', '각기둥은 밑면이 2개, 각뿔은 밑면이 1개예요. 밑면의 변의 수를 보고 차례로 세어 보세요.'],
  'siwoo.v2.그림이름': ['입체도형의 이름', '밑면의 모양과, 밑면이 1개인지 2개인지를 보세요.'],
  'siwoo.v2.거꾸로': ['구성 요소의 수로 도형 찾기', '밑면의 변이 몇 개인지 먼저 구하세요. 각기둥의 모서리는 밑면의 변의 수의 3배, 각뿔은 2배예요.'],
  'siwoo.v2.모서리합': ['각기둥과 각뿔의 모서리의 합', '밑면에 있는 모서리와 옆으로 난 모서리를 나누어서 몇 개씩인지 세어 보세요.'],
  'siwoo.v3.소수나누기': ['소수 ÷ 자연수', '자연수의 나눗셈처럼 계산하고, 몫의 소수점은 나누어지는 수의 소수점 자리에 맞추어 찍어요.'],
  'siwoo.v3.몫에영': ['몫에 0이 들어가는 나눗셈', '수를 하나 내렸는데 나눌 수 없으면 몫에 0을 쓰고 수를 하나 더 내려요.'],
  'siwoo.v3.내려나누기': ['0을 내려 나누기', '나머지가 있으면 소수 끝에 0이 있다고 생각하고 0을 내려서 계속 나누어요.'],
  'siwoo.v3.자연수몫': ['자연수의 나눗셈을 소수로', '나누어지는 수 뒤에 소수점을 찍고 0을 내려 가며 나누어 보세요.'],
  'siwoo.v3.생활': ['소수의 나눗셈 생활 문제', '무엇을 몇으로 나누어야 하는지 먼저 식을 써 보세요. 나무 사이 간격은 나무 수보다 하나 적어요.'],
  'siwoo.v4.비율분수': ['비율을 분수로', '비율은 비교하는 양 ÷ 기준량이에요. ‘~에 대한’의 앞에 있는 수가 기준량이에요.'],
  'siwoo.v4.비율소수': ['비율을 소수로', '전체가 기준량이에요. 비교하는 양을 기준량으로 나누어 보세요.'],
  'siwoo.v4.백분율': ['백분율 구하기', '백분율은 기준량을 100으로 볼 때의 비율이에요. 비율을 구해 100을 곱하세요.'],
  'siwoo.v4.백분율의양': ['백분율만큼의 양', '1 %는 100분의 1이에요. 백분율을 소수나 분수로 바꾸어 전체에 곱하세요.'],
  'siwoo.v4.할인': ['할인 문제', '할인 금액은 정가에 할인율을 곱한 값이에요. 할인 금액부터 구해 보세요.'],
  'siwoo.v4.소금물': ['소금물의 진하기', '소금물의 양은 소금과 물을 더한 양이에요. 소금물이 기준량이에요.'],
  'siwoo.v4.빠르기': ['빠르기와 인구의 비율', '‘~에 대한’의 앞에 있는 것이 기준량이에요. 비교하는 양을 기준량으로 나누세요.'],
  'siwoo.v5.빈항목': ['비율 그래프의 빈 항목', '띠그래프와 원그래프는 전체가 100 %예요.'],
  'siwoo.v5.항목수': ['비율 그래프에서 항목의 수', '그래프에서 백분율을 읽고, 소수로 바꾸어 전체에 곱하세요.'],
  'siwoo.v5.전체구하기': ['비율 그래프에서 전체 구하기', '그 항목의 백분율을 몇 배 하면 100 %가 되는지 생각해 보세요.'],
  'siwoo.v5.차이': ['비율 그래프에서 두 항목의 차', '두 항목의 백분율의 차를 먼저 구하면 한 번만 곱해도 돼요.'],
  'siwoo.v6.부피': ['직육면체의 부피', '1 cm³짜리 블록이 한 층에 몇 개, 몇 층 들어가는지 생각해 보세요.'],
  'siwoo.v6.겉넓이': ['직육면체의 겉넓이', '직육면체는 합동인 면이 2개씩 3쌍 있어요. 서로 다른 세 면의 넓이를 먼저 구하세요.'],
  'siwoo.v6.높이구하기': ['부피로 높이 구하기', '부피는 밑면의 넓이 × 높이예요. 거꾸로 나누어 보세요.'],
  'siwoo.v6.정육면체': ['정육면체의 겉넓이와 부피', '정육면체는 면 6개의 넓이가 모두 같아요. 한 면의 넓이부터 구해 보세요.'],
  'siwoo.v6.단위': ['부피의 단위 바꾸기', '1 m³는 한 모서리가 100 cm인 정육면체의 부피예요. 100을 몇 번 곱해야 할까요?'],
  'siwoo.v6.상자쌓기': ['상자에 블록 넣기', '가로, 세로, 높이에 블록이 각각 몇 개씩 들어가는지 먼저 구하세요.'],
  'siwoo.u1.조건수': ['여러 조건에 맞는 수', '조건을 하나씩 써서 백의 자리, 십의 자리, 일의 자리 숫자를 차례로 정해 보세요.'],
  'siwoo.u1.버스공책': ['가장 많을 때를 생각하는 문제', '버스가 그만큼 필요하다면 학생은 가장 많을 때 몇 명일까요? 모자라지 않으려면 어느 경우를 생각해야 할까요?'],
  'siwoo.u1.주차요금': ['올림으로 구하는 요금', '기본 시간을 넘은 시간을 먼저 구하세요. 남는 시간도 한 번으로 올려서 세어요.'],
  'siwoo.u2.전체거꾸로': ['남은 양으로 전체 구하기', '마지막에 남은 양이 전체의 몇 분의 몇인지 먼저 구해 보세요. 그림으로 띠를 그려 나누면 쉬워요.'],
  'siwoo.u2.빨라지는시계': ['빨라지고 늦어지는 시계', '하루에 달라지는 시간에 날수를 곱하면 모두 몇 분 달라지는지 알 수 있어요.'],
  'siwoo.u2.걸은거리': ['분수로 구하는 거리', '분을 시간으로 바꾸어 분수로 나타내고, 걸은 거리에 남은 거리를 더하세요.'],
  'siwoo.u3.접은각': ['종이를 접어 생긴 각', '접은 부분과 접기 전 부분은 합동이에요. 같은 크기의 각이 어디에 하나 더 있을까요?'],
  'siwoo.u3.점대칭둘레': ['점대칭도형의 둘레', '대응변끼리 길이가 같아요. 둘레의 반은 서로 다른 세 변의 합이에요.'],
  'siwoo.u3.대칭넓이': ['선대칭도형의 넓이', '대칭축으로 나눈 한쪽이 어떤 도형인지 보세요. 한쪽의 넓이를 구해 2배 하면 돼요.'],
  'siwoo.u4.색테이프': ['겹쳐 이은 색 테이프', '겹친 곳의 수는 색 테이프의 장수보다 1 적어요.'],
  'siwoo.u4.넓이변화': ['길이를 바꾼 직사각형의 넓이', '새 가로와 새 세로를 먼저 구한 다음, 두 넓이를 각각 구하세요.'],
  'siwoo.u4.양초': ['타는 양초의 남은 길이', '시간을 소수로 바꾸어 탄 길이를 구하고, 처음 길이에서 빼세요.'],
  'siwoo.u5.두상자': ['두 상자를 붙인 모서리의 합', '붙이면 한 방향의 길이만 2배가 돼요. 어느 방향이 2배가 되어야 가장 짧을까요?'],
  'siwoo.u5.철사정육면체': ['같은 철사로 만든 정육면체', '철사 전체 길이는 달라지지 않아요. 직육면체의 모든 모서리의 합부터 구하세요.'],
  'siwoo.u5.보이는모서리': ['보이는 모서리로 구하기', '겨냥도에서 보이는 모서리는 9개예요. 가로, 세로, 높이가 각각 몇 개씩 보일까요?'],
  'siwoo.u5.전개도회전': ['정육면체 전개도 찾기', '한 줄로 이어진 면 가운데 한 칸 건너뛴 면은 마주 봐요. 겹치는 면이 있는지 살펴보세요.'],
  'siwoo.u6.잘못본점수': ['잘못 계산한 평균 고치기', '평균에 과목 수를 곱하면 합이에요. 합에서 잘못 본 점수를 빼고 바른 점수를 더하세요.'],
  'siwoo.u6.둘씩평균': ['두 사람씩의 평균', '평균을 두 사람의 합으로 바꾸세요. 세 합을 모두 더하면 한 사람이 몇 번씩 들어갈까요?'],
  'siwoo.u6.반반만들기': ['가능성을 반으로 만들기', '가능성이 반이 되려면 빨간 구슬과 다른 색 구슬의 수가 어떻게 되어야 할까요?'],
  'siwoo.u6.가능성카드': ['카드를 뽑을 가능성', '조건에 맞는 카드가 전체 카드 중 몇 장인지 세어 보세요.'],
  'siwoo.v1.철사도막': ['두 번 나누는 분수의 나눗셈', '한 도막의 길이를 구한 다음, 도형의 변의 수로 한 번 더 나누세요.'],
  'siwoo.v1.페인트': ['1만큼의 양으로 구하기', '1 m²에 드는 양을 먼저 구하고, 구하려는 넓이를 곱하세요.'],
  'siwoo.v1.잘못곱한': ['잘못 계산한 분수의 나눗셈', '곱한 결과를 거꾸로 나누어 어떤 수부터 구하세요.'],
  'siwoo.v2.옆면넓이': ['각기둥의 옆면과 높이', '옆면이 몇 개인지 세고, 옆면 하나의 넓이부터 구하세요.'],
  'siwoo.v2.요소합': ['구성 요소의 합으로 도형 찾기', '밑면의 변의 수를 □라고 하고 면, 모서리, 꼭짓점의 수를 □로 나타내 보세요.'],
  'siwoo.v2.철사높이': ['철사로 만든 각기둥의 높이', '두 밑면에 쓴 철사의 길이를 먼저 빼 보세요.'],
  'siwoo.v3.호수둘레': ['원 모양으로 심은 나무', '한 바퀴 빙 둘러 심으면 간격의 수와 나무의 수가 같아요.'],
  'siwoo.v3.빠르기차': ['한 시간에 간 거리의 차', '두 자동차가 한 시간에 간 거리를 각각 구한 다음 빼세요.'],
  'siwoo.v3.빈상자': ['상자 무게를 뺀 한 병의 무게', '빈 상자의 무게를 먼저 빼고, 한 병의 무게를 구하세요.'],
  'siwoo.v4.할인비교': ['두 가게의 할인 비교', '가 가게의 할인 금액을 원으로 바꾸어 나 가게와 비교하세요.'],
  'siwoo.v4.두번할인': ['두 번 할인한 가격', '두 번째 할인은 처음 정가가 아니라 한 번 할인한 가격이 기준량이에요.'],
  'siwoo.v4.물더넣기': ['물을 더 넣은 소금물', '물을 넣어도 소금의 양은 그대로예요. 소금의 양을 먼저 구하세요.'],
  'siwoo.v4.이자': ['이자율과 이자', '늘어난 돈이 이자예요. 이자를 예금한 돈으로 나누면 이자율이에요.'],
  'siwoo.v5.그중에서': ['그래프에서 두 번 구하기', '그 항목을 고른 학생 수를 먼저 구하세요. 남학생의 백분율은 얼마일까요?'],
  'siwoo.v5.띠길이': ['띠그래프의 길이와 비율', '띠의 전체 길이가 기준량이에요. 과학의 비율을 먼저 구하세요.'],
  'siwoo.v5.차로전체': ['항목의 차로 전체 구하기', '두 항목의 백분율의 차가 몇 명인지 알면 1 %가 몇 명인지 구할 수 있어요.'],
  'siwoo.v6.물속돌': ['물에 넣은 돌의 부피', '돌을 넣었을 때 늘어난 물의 높이만큼이 돌의 부피예요.'],
  'siwoo.v6.큰정육면체': ['잘라 만든 가장 큰 정육면체', '정육면체의 한 모서리는 직육면체의 가장 짧은 길이보다 길 수 없어요.'],
  'siwoo.v6.겉넓이로높이': ['겉넓이로 높이 구하기', '겉넓이에서 위와 아래 두 면의 넓이를 먼저 빼세요. 남은 것은 옆면 네 개의 넓이예요.'],
  'siwoo.v6.한줄쌓기': ['이어 붙인 정육면체의 겉넓이', '붙인 곳에서는 면이 2개씩 가려져요. 바깥에 보이는 면의 수를 세어 보세요.'],
  'siwoo.v6.모서리늘리기': ['모서리를 늘인 정육면체', '늘인 모서리의 길이를 먼저 구하고, 처음과 나중을 각각 구해서 빼세요.'],
  'yeonwoo.a1.세기': ['9까지 세기', '왼쪽부터 하나씩 손가락으로 짚으면서 세어 보세요.'],
  'yeonwoo.a1.순서': ['몇째 찾기', '어느 쪽에서 시작하는지 먼저 보고, 첫째부터 차례로 짚어 보세요.'],
  'yeonwoo.a1.하나큰수': ['1만큼 더 큰 수와 작은 수', '큰 수는 바로 다음 수, 작은 수는 바로 앞의 수예요.'],
  'yeonwoo.a1.크기': ['수의 크기 비교', '하나, 둘, 셋 하고 셀 때 나중에 나오는 수가 더 커요.'],
  'yeonwoo.a2.모양': ['상자, 둥근 기둥, 공 모양', '뾰족한 곳이 있는지, 둥근 곳이 있는지 살펴보세요.'],
  'yeonwoo.a2.성질': ['모양의 성질', '굴리면 어떻게 될지, 쌓으면 어떻게 될지 떠올려 보세요.'],
  'yeonwoo.a3.모으기': ['수 모으기', '앞의 수부터 시작해서 뒤의 수만큼 이어서 세어 보세요.'],
  'yeonwoo.a3.가르기': ['수 가르기', '위의 수에서 아래에 있는 수만큼 덜어 내면 얼마가 남을까요?'],
  'yeonwoo.a3.덧셈': ['합이 9까지인 덧셈', '앞의 수부터 시작해서 뒤의 수만큼 손가락을 펴며 세어 보세요.'],
  'yeonwoo.a3.뺄셈': ['한 자리 수의 뺄셈', '줄을 그어 지운 그림은 빼고, 남은 그림만 세어 보세요.'],
  'yeonwoo.a4.길이': ['길이 비교', '왼쪽 끝은 나란해요. 오른쪽 끝이 어디까지 갔는지 보세요.'],
  'yeonwoo.a4.무게': ['무게 비교', '시소는 무거운 쪽이 아래로 내려가요.'],
  'yeonwoo.a4.넓이': ['넓이 비교', '서로 겹쳐 놓으면 어느 것이 남을지 생각해 보세요.'],
  'yeonwoo.a4.담기': ['담을 수 있는 양 비교', '컵의 크기를 살펴보세요.'],
  'yeonwoo.a5.묶음낱개': ['50까지의 묶음과 낱개', '묶음 하나는 10이에요. 묶음을 열, 스물, 서른 하고 센 다음 낱개를 세어요.'],
  'yeonwoo.a5.순서': ['50까지 수의 순서', '빈칸 바로 앞의 수를 보고, 그다음 수를 말해 보세요.'],
  'yeonwoo.a5.크기': ['50까지 수의 크기 비교', '앞자리 숫자를 먼저 비교하고, 같으면 뒷자리 숫자를 비교해요.'],
  'yeonwoo.a5.읽기': ['수 읽고 쓰기', '열은 10, 스물은 20, 서른은 30, 마흔은 40, 쉰은 50이에요.'],
  'yeonwoo.b1.묶음낱개': ['100까지의 묶음과 낱개', '묶음 하나는 10이에요. 묶음이 몇 개인지 먼저 세어 보세요.'],
  'yeonwoo.b1.순서': ['100까지 수의 순서', '빈칸 바로 앞의 수를 보고, 그다음 수를 말해 보세요.'],
  'yeonwoo.b1.크기': ['100까지 수의 크기 비교', '앞자리 숫자를 먼저 비교하고, 같으면 뒷자리 숫자를 비교해요.'],
  'yeonwoo.b1.짝홀': ['짝수와 홀수', '단추를 둘씩 짝지어 보세요. 혼자 남는 단추가 있나요?'],
  'yeonwoo.b2.세수': ['세 수의 덧셈과 뺄셈', '앞의 두 수를 먼저 계산하고, 그 답으로 마지막 수를 계산해요.'],
  'yeonwoo.b2.십만들기': ['10이 되는 더하기', '열 손가락을 모두 펴려면 몇 개를 더 펴야 할까요?'],
  'yeonwoo.b2.십에서빼기': ['10에서 빼기', '줄을 그어 지운 그림은 빼고, 남은 그림만 세어 보세요.'],
  'yeonwoo.b2.십만들어더하기': ['10을 만들어 더하기', '더해서 10이 되는 두 수를 먼저 찾아보세요.'],
  'yeonwoo.b3.모양': ['네모, 세모, 동그라미', '뾰족한 곳이 몇 군데인지 살펴보세요.'],
  'yeonwoo.b3.뾰족한곳': ['뾰족한 곳의 수', '그림에서 뾰족한 곳을 손가락으로 하나씩 짚어 보세요.'],
  'yeonwoo.b3.시각': ['몇 시, 몇 시 30분', '긴바늘을 먼저 보세요. 12에 있으면 몇 시, 6에 있으면 몇 시 30분이에요.'],
  'yeonwoo.b4.덧셈': ['10을 넘는 덧셈', '앞의 수가 10이 되려면 몇이 더 필요한지 생각하고, 뒤의 수를 갈라 보세요.'],
  'yeonwoo.b4.뺄셈': ['십몇에서 빼기', '십몇을 10과 몇으로 가르고, 10에서 먼저 빼 보세요.'],
  'yeonwoo.b4.생활': ['덧셈 생활 문제', '더 받으면 많아져요. 더하기 식을 만들어 보세요.'],
  'yeonwoo.b5.무늬': ['되풀이되는 무늬', '처음부터 소리 내어 읽어 보세요. 어디서부터 똑같이 되풀이되나요?'],
  'yeonwoo.b5.수규칙': ['수 배열의 규칙', '나란히 있는 두 수가 얼마만큼 차이 나는지 보세요.'],
  'yeonwoo.b6.덧셈': ['두 자리 수의 덧셈', '낱개는 낱개끼리, 10개씩 묶음은 묶음끼리 더해요.'],
  'yeonwoo.b6.뺄셈': ['두 자리 수의 뺄셈', '낱개는 낱개끼리, 10개씩 묶음은 묶음끼리 빼요.'],
  'yeonwoo.c1.묶어세기': ['묶어 세기', '한 묶음에 몇 개인지 보고, 그 수만큼 뛰어 세어 보세요.'],
  'yeonwoo.c1.더하기로': ['더하기를 곱하기로', '똑같은 수를 몇 번 더했는지 세어 보세요. 앞에는 더한 수, 뒤에는 번수를 써요.'],
  'yeonwoo.c1.구구단': ['2단부터 5단까지', '앞의 수만큼 뛰어 세어 보세요. 뒤의 수만큼 뛰면 돼요.'],
  'yeonwoo.c1.생활': ['곱하기 생활 문제', '똑같은 개수가 몇 번 있는지 찾아 보세요. 그림을 그려도 좋아요.'],
  'yeonwoo.c2.몇십': ['몇십 × 몇', '0을 잠깐 가리고 곱한 다음, 0을 다시 붙여 보세요.'],
  'yeonwoo.c2.그림': ['그림 보고 두 자리 × 한 자리', '긴 막대는 10이에요. 막대끼리 먼저 세고, 동그라미를 따로 세어 더해 보세요.'],
  'yeonwoo.c2.올림없이': ['두 자리 × 한 자리', '앞의 수를 몇십과 몇으로 갈라서 따로 곱한 다음 더해요.'],
  'yeonwoo.c2.올림있게': ['두 자리 × 한 자리 (올림)', '몇십과 몇으로 갈라서 곱해요. 낱개를 곱한 수가 10이 넘어도 그대로 더하면 돼요.'],
  'yeonwoo.c2.생활': ['두 자리 × 한 자리 생활 문제', '똑같은 개수가 몇 번 있는지 보고, 몇십과 몇으로 갈라서 곱해요.'],
  'rinwoo.n.세기': ['세고 숫자 고르기', '손가락으로 하나씩 짚으면서 세어 보자.'],
  'rinwoo.n.듣기': ['듣고 숫자 고르기', '소리를 한 번 더 들어 보자.'],
  'rinwoo.n.같은숫자': ['같은 숫자 찾기', '위에 있는 숫자랑 똑같이 생긴 것을 찾아보자.'],
  'rinwoo.n.그림고르기': ['숫자만큼 있는 그림', '그림을 하나씩 짚으면서 세어 보자.'],
  'rinwoo.n.다음숫자': ['다음에 올 숫자', '앞에서부터 소리 내어 읽어 보자.']
};
/* 문제 하나: id = 'siwoo.u2.세분수' */
function make(id, seed, max) { const [k, u, t] = id.split('.'); R = rng(seed); M = max || 5; const p = KIDS[k].bank[u][t](); p.id = id; p.seed = seed; p.unit = u; p.kind = INFO[id][0]; p.hint = INFO[id][1]; return p; }
/* 단원을 고르게 돌며 n문제 고르기. 같은 문제는 피한다 */
/* 시우 난이도: 0 기본(5학년 2학기), 1 어려운 문제(5학년 2학기), 2 6학년 1학기, 3 여러 단계 심화 */
const HARD = new Set(['공통범위', '반올림합', '나머지의', '단위분수크기', '색칠넓이', '둘레로변', '대칭축각', '바르게', '튀는공', '기름', '리본', '모서리거꾸로', '주사위전개도', '한명더', '전체평균']);
const DEEP = new Set(['조건수', '버스공책', '주차요금', '전체거꾸로', '빨라지는시계', '걸은거리', '접은각', '점대칭둘레', '대칭넓이', '색테이프', '넓이변화', '양초', '두상자', '철사정육면체', '보이는모서리', '잘못본점수', '둘씩평균', '반반만들기', '철사도막', '페인트', '잘못곱한', '옆면넓이', '요소합', '철사높이', '호수둘레', '빠르기차', '빈상자', '할인비교', '두번할인', '물더넣기', '이자', '그중에서', '띠길이', '차로전체', '물속돌', '큰정육면체', '겉넓이로높이', '한줄쌓기', '모서리늘리기']);
/* 나올 수 있는 문제가 몇 가지뿐이라 새로 내지는 않는 유형. 예전 기록을 다시 보여 주려고 남겨 둔다 */
const OLDT = new Set(['siwoo.u5.전개도고르기', 'siwoo.u3.대칭고르기', 'siwoo.u5.평행한면', 'siwoo.u3.대칭축', 'siwoo.u5.구성', 'siwoo.v2.그림이름', 'siwoo.u6.가능성수', 'siwoo.u3.대응변']);
const step = id => { const [k, u, t] = id.split('.'); return k !== 'siwoo' ? 0 : DEEP.has(t) ? 3 : u[0] === 'v' ? 2 : HARD.has(t) ? 1 : 0; };
function sheet(kid, units, n, seed, max, only) {
  const r = rng(seed), mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const K = KIDS[kid], pool = {}; const out = [], seen = new Set(); let order = [];
  while (out.length < n) { if (!order.length) order = mix(units); const u = order.pop(); if (!pool[u] || !pool[u].length) pool[u] = mix(Object.keys(K.bank[u]).filter(t => !OLDT.has(`${kid}.${u}.${t}`)).filter(t => only == null || step(`${kid}.${u}.${t}`) === only)); const id = `${kid}.${u}.${pool[u].pop()}`; let s, key, tries = 0; do { s = Math.floor(r() * 4294967296); const p = make(id, s, max); key = p.q + (p.f || '') + (p.say || ''); } while (seen.has(key) && ++tries < 30); seen.add(key); out.push({ id, seed: s }); }
  return out;
}
const same = (a, b) => a.t === 'frac' ? a.n * b.d === b.n * a.d : a.t === 'pick' ? a.v === b.v : Math.abs(a.v - b.v) < 1e-9;
const API = { step, OLDT, KIDS, INFO, make, sheet, same, isNet, NETS, NOTNETS, SHAPES, J };
if (typeof module !== 'undefined') module.exports = API; else root.MathBook = API;
})(this);
