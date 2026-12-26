// 큐브의 규칙: 조각이 어디에 있는지 기억하고, 돌리고, 섞고, 다음에 할 일을 찾아요 (화면과 상관없는 계산만)
// 자리(칸)는 [x, y, z, 바라보는 쪽]으로 나타내요.
(root => {
'use strict';
const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
// 노랑이 위, 하양이 아래, 초록이 앞 (진짜 큐브와 같은 색 자리)
const FACES = [
  { n: [0, 1, 0], c: 'yellow', name: '노랑' }, { n: [0, -1, 0], c: 'white', name: '하양' },
  { n: [0, 0, 1], c: 'green', name: '초록' }, { n: [0, 0, -1], c: 'blue', name: '파랑' },
  { n: [1, 0, 0], c: 'orange', name: '주황' }, { n: [-1, 0, 0], c: 'red', name: '빨강' }
];
const spin1 = ([x, y, z], a) => a === 0 ? [x, -z, y] : a === 1 ? [z, y, -x] : [-y, x, z];   // 축을 따라 반의반 바퀴
const spin = (v, a, q) => { for (let i = 0; i < q; i++) v = spin1(v, a); return v; };

const SPOTS = [], INDEX = {};
const keyOf = (p, n) => p.join() + '|' + n.join();
for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) FACES.forEach((f, fi) => {
  const p = [x, y, z], a = f.n.findIndex(v => v); if (p[a] !== f.n[a]) return;
  INDEX[keyOf(p, f.n)] = SPOTS.length; SPOTS.push({ p, n: f.n, face: fi, kind: Math.abs(x) + Math.abs(y) + Math.abs(z) });   // kind 1 가운데, 2 모서리, 3 꼭짓점
});
const permOf = f => SPOTS.map(s => { const [p, n] = f(s); return INDEX[keyOf(p, n)]; });
const TURN = {};   // TURN[축][층+1][횟수] = 자리 바꿈 표
for (let a = 0; a < 3; a++) { TURN[a] = []; for (const l of [-1, 0, 1]) { TURN[a][l + 1] = [0, 1, 2, 3].map(q => permOf(s => s.p[a] === l ? [spin(s.p, a, q), spin(s.n, a, q)] : [s.p, s.n])); } }
const permMove = m => TURN[m.a][m.l + 1][m.q];
const mul = (p, q) => p.map(v => q[v]);   // p 다음 q

// 큐브 전체를 돌려 잡는 24가지 방법
const GRIPS = (() => {
  const seen = new Map(), queue = [[]];
  while (queue.length) { const s = queue.shift(), n = seen.size; const f = v => s.reduce((w, a) => spin1(w, a), v), k = AX.map(f).join(); if (seen.has(k)) continue; seen.set(k, { f, perm: permOf(t => [f(t.p), f(t.n)]) }); if (n < 24) for (let a = 0; a < 3; a++) queue.push([...s, a]); }
  return [...seen.values()];
})();
const viaGrip = (m, f) => { const v = f(AX[m.a]), a = v.findIndex(x => x), s = v[a]; return { a, l: m.l * s, q: s > 0 ? m.q : (4 - m.q) % 4 }; };

const holdOf = f => GRIPS.find(g => AX.every(v => g.f(v).join() === f(v).join()));   // 이렇게 들면: 노랑이 위, 공식의 앞이 앞
// ---------- 큐브 ----------
const fresh = () => SPOTS.map((_, i) => i);   // at[처음 자리] = 지금 자리
const apply = (at, m) => mul(at, permMove(m));
function solved(at) {   // 어느 쪽으로 들고 있어도 여섯 면이 한 색이면 완성
  const face = {};
  return SPOTS.every((s, i) => { const f = SPOTS[at[i]].face; if (face[f] === undefined) face[f] = s.face; return face[f] === s.face; });
}
const inverse = m => ({ a: m.a, l: m.l, q: 4 - m.q });
function scramble(count = 25, at = fresh()) {   // 바로 앞에서 돌린 층은 다시 고르지 않아요
  const start = at, moves = []; let last = null;
  do { at = start; moves.length = 0; last = null;
    while (moves.length < count) { const a = Math.floor(Math.random() * 3), l = Math.random() < .5 ? -1 : 1; if (last && last.a === a) continue; const m = { a, l, q: 1 + Math.floor(Math.random() * 3) }; moves.push(m); at = apply(at, m); last = m; }
  } while (solved(at));
  return { at, moves };
}

// ---------- 푸는 방법 찾기: 사람이 배우는 '한 층씩' 순서 ----------
const LETTER = { U: [1, 1], D: [1, -1], R: [0, 1], L: [0, -1], F: [2, 1], B: [2, -1] };
const parse = t => t.split(' ').filter(Boolean).map(w => { const [a, l] = LETTER[w[0]], k = w[1] === '2' ? 2 : w[1] === "'" ? 3 : 1; return { a, l, q: l > 0 ? 4 - k : k }; });
const nameOf = (m, hold) => { const v = viaGrip(m, hold.f), L = Object.keys(LETTER).find(k => LETTER[k][0] === v.a && LETTER[k][1] === v.l); if (!L) return null; const k = v.l > 0 ? 4 - v.q : v.q; return L + (k === 2 ? '2' : k === 3 ? "'" : ''); };   // R U R' 같은 이름
const permSeq = ms => ms.reduce((p, m) => mul(p, permMove(m)), fresh());
const clean = ms => { const out = []; for (const m of ms) { const p = out[out.length - 1]; if (p && p.a === m.a && p.l === m.l) { const q = (p.q + m.q) % 4; out.pop(); if (q) out.push({ ...p, q }); } else if (m.q % 4) out.push(m); } return out; };
const yTurn = k => m => viaGrip(m, v => spin(v, 1, k));
function chunks(algs, tail) {   // 윗층 맞추기(0~3번) + 공식, 네 방향으로
  const out = new Map(), add = (ms, y) => { ms = clean(ms); if (!ms.length) return; const perm = permSeq(ms), k = perm.join(); if (!out.has(k) || out.get(k).moves.length > ms.length) out.set(k, { moves: ms, perm, y }); };
  for (let u = 0; u < 4; u++) { const pre = u ? [{ a: 1, l: 1, q: u }] : []; if (tail) add(pre, 0); for (const t of algs) for (let y = 0; y < 4; y++) add([...pre, ...parse(t).map(yTurn(y))], y); }
  return [...out.values()].sort((a, b) => a.moves.length - b.moves.length);
}
const at3 = (x, y, z, n) => INDEX[keyOf([x, y, z], n)], UP = [0, 1, 0], DOWN = [0, -1, 0];
const SIDES = [[0, 1], [1, 0], [0, -1], [-1, 0]], CORN = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
const crossE = SIDES.map(([x, z]) => at3(x, -1, z, DOWN)), lowC = CORN.map(([x, z]) => at3(x, -1, z, DOWN)), midE = CORN.map(([x, z]) => at3(x, 0, z, [x, 0, 0]));
const topE = SIDES.map(([x, z]) => at3(x, 1, z, UP)), topC = CORN.map(([x, z]) => at3(x, 1, z, UP));
const home = set => at => set.every(i => at[i] === i), facingUp = set => at => set.every(i => SPOTS[at[i]].face === 0);
const U4 = [0, 1, 2, 3].map(q => TURN[1][2][q]);
let KIT = null;
const kit = () => KIT || (KIT = {
  turns: 'U D L R F B'.split(' ').flatMap(c => [c, c + "'", c + '2']).map(parse).map(moves => ({ moves, perm: permSeq(moves) })),
  corner: chunks(["R U R'", "R U' R'", "F' U' F", "F' U F", "R U2 R' U' R U R'"]),
  middle: chunks(["U R U' R' U' F' U F", "U' F' U F U R U' R'"]),
  cross: chunks(["F R U R' U' F'"]),
  yellow: chunks(["R U R' U R U2 R'", "R U2 R' U' R U' R'"]),
  cperm: chunks(["R' F R' B2 R F' R' B2 R2", "R2 B2 R F R' B2 R F' R"]),
  eperm: chunks(["R U' R U R U R U' R' U' R2", "R2 U R U R' U' R' U' R' U R'"], true)
});
function search(at, track, tools, goal, depth) {   // 가장 적은 묶음으로 목표에 닿는 길 (너비 우선)
  if (goal(at)) return [];
  let layer = [{ s: track.map(i => at[i]), path: null }]; const seen = new Set([layer[0].s.join()]);
  const full = s => { const o = at.slice(); track.forEach((i, k) => { o[i] = s[k]; }); return o; };
  for (let d = 0; d < depth; d++) { const next = [];
    for (const node of layer) for (const t of tools) { const s = node.s.map(v => t.perm[v]), k = s.join(); if (seen.has(k)) continue; seen.add(k); const nn = { s, path: { t, up: node.path } }; if (goal(full(s))) { const out = []; for (let p = nn.path; p; p = p.up) out.unshift(p.t); return out; } next.push(nn); }
    layer = next; }
  return null;
}
const size = r => r.reduce((n, t) => n + t.moves.length, 0);
// 단계마다 이미 맞아 있어야 하는 칸 (배우기 그림에서 색을 보여 줄 칸)
const goalSpots = k => SPOTS.map((s, i) => i).filter(i => { const s = SPOTS[i], y = s.p[1], up = s.face === 0; if (s.kind === 1) return true;
  if (y === -1) return s.kind === 2 || k >= 1; if (y === 0) return k >= 2; if (s.kind === 2) return k >= 6 || (up && k >= 3); return k >= 5 || (up && k >= 4); });
// 연습 큐브: 앞 단계까지 맞아 있고, 이 단계의 마지막 한 묶음만 남은 모양
function practice(step) {
  for (;;) { let at = scramble().at, start = null; const p = plan(at, true); for (const c of p) { if (c.step === step) start = at; for (const m of c.moves) at = apply(at, m); }
    if (start && plan(start)[0].moves.length > 1) return start; }
}
const STEPS = {
  cross: '하얀 십자', corner: '하얀 층 꼭짓점', middle: '가운데 층', ycross: '노란 십자', yellow: '윗면을 노랑으로', cperm: '윗층 꼭짓점 자리', last: '마지막 맞추기'
};
const ORDER = Object.keys(STEPS);
function plan(at, all) {   // 다음 묶음 하나(all이면 끝까지): [{ step, moves, piece }]
  if (solved(at)) return [];
  const K = kit(), anchor = SPOTS.map((s, i) => i).filter(i => SPOTS[i].kind === 1);
  const grip = GRIPS.find(g => anchor.every(i => g.perm[at[i]] === i)), back = GRIPS.find(g => AX.every(v => g.f(grip.f(v)).join() === v.join())).f;
  let now = mul(at, grip.perm); const out = [];
  const give = (step, groups, piece) => { for (const g of groups) { const moves = clean(g.moves), y = g.y || 0; out.push({ step, moves: moves.map(m => viaGrip(m, back)), piece, hold: holdOf(v => spin(grip.f(v), 1, (4 - y) % 4)) }); for (const m of moves) now = apply(now, m); if (!all) return true; } return false; };
  const each = (step, set, keep, tools, depth) => {   // 남은 조각 가운데 가장 쉬운 것부터
    for (;;) { const done = set.filter(i => now[i] === i), left = set.filter(i => now[i] !== i); if (!left.length) return false; let best = null;
      for (const i of left) { const goal = home([...keep, ...done, i]), r = search(now, [...keep, ...done, i], tools, goal, depth); if (r && (!best || size(r) < size(best.r))) best = { r, i }; }
      if (give(step, step === 'cross' ? [{ moves: best.r.flatMap(t => t.moves) }] : best.r, best.i)) return true; }
  };
  const one = (step, track, goal, tools, depth) => goal(now) ? false : give(step, search(now, track, tools, goal, depth));
  if (each('cross', crossE, [], K.turns, 8)) return out;
  if (each('corner', lowC, crossE, K.corner, 4)) return out;
  if (each('middle', midE, [...crossE, ...lowC], K.middle, 3)) return out;
  if (one('ycross', topE, facingUp(topE), K.cross, 4)) return out;
  if (one('yellow', topC, facingUp(topC), K.yellow, 4)) return out;
  const okC = a => U4.some(u => topC.every(i => u[a[i]] === i));
  if (one('cperm', topC, okC, K.cperm, 3)) return out;
  one('last', [...topC, ...topE], home([...topC, ...topE]), K.eperm, 4);
  return out;
}
root.Cube = { AX, FACES, SPOTS, GRIPS, STEPS, ORDER, spin, fresh, apply, solved, inverse, scramble, plan, practice, goalSpots, parse, nameOf, clean };
if (typeof module !== 'undefined') module.exports = root.Cube;
})(typeof window !== 'undefined' ? window : globalThis);
