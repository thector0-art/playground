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
  siwoo: { name: '시우', level: '5학년 2학기', units: [['u1', '수의 범위와 올림, 버림, 반올림'], ['u2', '분수의 곱셈'], ['u3', '합동과 대칭'], ['u4', '소수의 곱셈'], ['u5', '직육면체와 정육면체'], ['u6', '평균과 가능성']], bank: S },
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
function sheet(kid, units, n, seed, max) {
  const r = rng(seed), mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const K = KIDS[kid], pool = {}; const out = [], seen = new Set(); let order = [];
  while (out.length < n) { if (!order.length) order = mix(units); const u = order.pop(); if (!pool[u] || !pool[u].length) pool[u] = mix(Object.keys(K.bank[u])); const id = `${kid}.${u}.${pool[u].pop()}`; let s, key, tries = 0; do { s = Math.floor(r() * 4294967296); const p = make(id, s, max); key = p.q + (p.f || '') + (p.say || ''); } while (seen.has(key) && ++tries < 30); seen.add(key); out.push({ id, seed: s }); }
  return out;
}
const same = (a, b) => a.t === 'frac' ? a.n * b.d === b.n * a.d : a.t === 'pick' ? a.v === b.v : Math.abs(a.v - b.v) < 1e-9;
const API = { KIDS, INFO, make, sheet, same, isNet, NETS, NOTNETS, SHAPES, J };
if (typeof module !== 'undefined') module.exports = API; else root.MathBook = API;
})(this);
