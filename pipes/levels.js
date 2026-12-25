// 스테이지 설계도. h는 바닥에서 몇 칸 위인지 (1 = 바닥 바로 위 칸)
(() => {
'use strict';
const E = typeof module !== 'undefined' ? require('./engine.js') : window.Engine;
const { T, H, FLOOR, GROUND, BRICK, QBLOCK, STONE, PIPE, SEMI, LAVA, BRIDGE, COIN, HIDDEN, CEIL, CANNON } = E;
class B {
  constructor(world, sub, w, theme, o = {}) {
    Object.assign(this, { world, sub, theme, main: w, W: w, contents: {}, pipes: [], ents: [], plats: [], checks: [], zones: [{ x0: 0, x1: w, theme }], start: 3, goal: 0, arena: null, extra: [] }, o);
    this.cols = Array.from({ length: w }, () => new Uint8Array(H)); if (!o.noGround) this.ground(0, w);
  }
  set(x, h, t) { const y = FLOOR - h; if (this.cols[x] && y >= 0 && y < H) this.cols[x][y] = t; return this; }
  ground(a, b) { for (let x = a; x < b; x++) { this.set(x, 0, GROUND); this.set(x, -1, GROUND); } return this; }
  pit(x, n) { for (let i = x; i < x + n; i++) { this.set(i, 0, 0); this.set(i, -1, 0); } return this; }
  lava(x, n) { this.pit(x, n); for (let i = x; i < x + n; i++) this.set(i, -1, LAVA); return this; }
  // ? 동전  B 벽돌  P 아이템  * 반짝 별(벽돌)  M 동전 여러 개(벽돌)  L 하트(숨은 블록)  S 돌  o 동전  h 숨은 동전  = 얇은 발판
  row(x, h, pat) {
    [...pat].forEach((c, i) => { const X = x + i, k = X + ',' + (FLOOR - h);
      if (c === '?') this.set(X, h, QBLOCK); else if (c === 'B') this.set(X, h, BRICK); else if (c === 'S') this.set(X, h, STONE); else if (c === 'o') this.set(X, h, COIN); else if (c === '=') this.set(X, h, SEMI);
      else if (c === 'P') { this.set(X, h, QBLOCK); this.contents[k] = 'power'; } else if (c === '*') { this.set(X, h, BRICK); this.contents[k] = 'star'; }
      else if (c === 'M') { this.set(X, h, BRICK); this.contents[k] = 'multi8'; } else if (c === 'L') { this.set(X, h, HIDDEN); this.contents[k] = 'heart'; } else if (c === 'h') { this.set(X, h, HIDDEN); this.contents[k] = 'coin'; } });
    return this;
  }
  col(x, a, b, t = STONE) { for (let h = a; h <= b; h++) this.set(x, h, t); return this; }
  box(x, n, a, b, t = STONE) { for (let i = x; i < x + n; i++) this.col(i, a, b, t); return this; }
  up(x, n) { for (let i = 0; i < n; i++) this.col(x + i, 1, i + 1); return this; }
  down(x, n) { for (let i = 0; i < n; i++) this.col(x + i, 1, n - i); return this; }
  ceil(a, b, r = 2) { for (let x = a; x < b; x++) for (let y = 0; y < r; y++) this.cols[x][y] = CEIL; return this; }
  pipe(x, h, o = {}) { this.box(x, 2, 1, h, PIPE); const p = { x, h, to: null }; this.pipes.push(p); this.last = p; if (o.mole) this.ent('mole', x + 0.5, h + 1, { c0: (x * 13) % 60 }); return this; }
  ent(t, x, h = 1, o) { this.ents.push({ t, x: x * T + 8, y: (FLOOR - h + 1) * T, o }); return this; }
  many(t, xs, h = 1, o) { xs.forEach(x => this.ent(t, x, h, o)); return this; }
  arc(x, h, n) { for (let i = 0; i < n; i++) this.set(x + i, h + Math.round(Math.sin((i + 0.5) / n * Math.PI) * 2), COIN); return this; }
  plat(x, h, n) { return this.row(x, h, '='.repeat(n)); }
  mv(x, h, n, o) { this.plats.push(Object.assign({ x: x * T, y: (FLOOR - h) * T, w: n * T, per: 260 }, o)); return this; }
  fall(x, h, n) { return this.mv(x, h, n, { kind: 'fall' }); }
  lift(x, h, n, v) { return this.mv(x, h, n, { kind: 'lift', v }); }
  cannon(x, h) { this.col(x, 1, h, CANNON); this.ents.push({ t: 'cannon', x: x * T + 8, y: (FLOOR - h + 1) * T, o: { c0: x } }); return this; }
  bar(x, h, n = 5, spin = 1) { this.set(x, h, STONE); this.ents.push({ t: 'bar', x: x * T + 8, y: (FLOOR - h + 1) * T, o: { n, spin, a: x } }); return this; }
  ember(x, c0 = 0, pow = 6.2) { this.ents.push({ t: 'ember', x: x * T + 8, y: H * T + 20, o: { c0, pow } }); return this; }
  check(x) { this.checks.push(x); return this; }
  end(x) { this.goal = x; this.set(x, 1, STONE); return this; }
  // 비밀 방: from 토관으로 들어가 back 토관으로 나온다
  bonus(from, back, kind) {
    const x0 = this.cols.length, n = 26; for (let i = 0; i < n; i++) this.cols.push(new Uint8Array(H));
    this.ground(x0, x0 + n); for (let x = x0; x < x0 + n; x++) this.cols[x][0] = CEIL; for (let y = 0; y < H; y++) { this.cols[x0][y] = CEIL; this.cols[x0 + n - 1][y] = CEIL; }
    const z = this.zones.length; this.zones.push({ x0, x1: x0 + n, theme: 'bonus' });
    if (kind === 1) { this.row(x0 + 5, 1, 'oooooooooo').row(x0 + 5, 4, 'BBBBBBBBBB').row(x0 + 6, 5, 'oooooooo').row(x0 + 7, 8, 'BMBBMB'); }
    else if (kind === 2) { for (let i = 0; i < 4; i++) this.box(x0 + 5 + i * 3, 2, 1, i + 1).row(x0 + 5 + i * 3, i + 2, 'oo').row(x0 + 5 + i * 3, i + 3, 'oo'); }
    else if (kind === 3) { this.row(x0 + 5, 3, '====').row(x0 + 5, 4, 'oooo').row(x0 + 11, 5, '====').row(x0 + 11, 6, 'oooo').row(x0 + 5, 7, '====').row(x0 + 5, 8, 'oPoo').row(x0 + 5, 1, 'oooooooooooo'); }
    else { this.row(x0 + 6, 4, '????????').row(x0 + 7, 8, '?PMM??').row(x0 + 6, 5, 'oooooooo'); }
    this.box(x0 + 20, 2, 1, 2, PIPE); const ex = { x: x0 + 20, h: 2, to: { zone: 0, x: back.x, y: FLOOR - back.h, pipe: true } }; this.pipes.push(ex);
    from.to = { zone: z, x: x0 + 2 }; return this;
  }
  // 대장의 다리: x부터 n칸, 뒤에 종과 우리
  boss(x, type, animal) {
    const n = 13; this.lava(x, n); for (let i = x; i < x + n; i++) this.set(i, 0, BRIDGE);
    this.arena = { x, n }; this.ent(type, x + 9, 1, {}).ent('bell', x + n + 1, 1, {}).ent('cage', x + n + 9, 1, { animal }); return this;
  }
  build() {
    const W = this.cols.length, map = new Uint8Array(W * H); for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) map[y * W + x] = this.cols[x][y];
    const { contents, pipes, ents, plats, checks, zones, start, goal, arena, world, sub, theme, ice } = this;
    return { W, main: this.main, map, contents, pipes, ents, plats, checks, zones, start, goal, arena, world, sub, theme, ice };
  }
}
const L = [];

// ===== 1월드 봄 들판 =====
{ const b = new B(1, 1, 176, 'spring');
  b.row(13, 4, '?P?').ent('potato', 20).row(22, 4, 'BB?BB').row(24, 8, 'oo');
  b.pipe(31, 2).many('potato', [36, 38]); b.pipe(42, 3); const p1 = b.last; b.arc(45, 3, 5).ent('potato', 49);
  b.pit(53, 3).arc(52, 4, 5).row(59, 4, 'B?B').row(60, 8, '?').ent('potato', 63).ent('snail', 68);
  b.up(73, 3).down(76, 3).row(74, 7, 'ooo').check(83);
  b.row(87, 4, 'BPB').row(92, 4, '?').row(92, 8, 'B*B').many('potato', [95, 97, 99]).row(103, 1, 'S').row(105, 1, 'SS').pit(109, 3).arc(108, 4, 5);
  b.pipe(116, 2); const p2 = b.last; b.bonus(p1, p2, 1); b.row(121, 4, 'BB').row(124, 8, '????').ent('snail', 127).many('potato', [131, 133]).row(130, 4, 'BMB').row(136, 5, 'L');
  b.pipe(139, 2).up(147, 5).pit(152, 3).col(155, 1, 3).col(156, 1, 2).col(157, 1, 1).end(163); L.push(b.build()); }
{ const b = new B(1, 2, 172, 'under'); b.ceil(8, 156).box(6, 2, 8, 13, CEIL);
  b.row(12, 4, '?P??').ent('potato', 18).many('potato', [22, 24]).box(27, 1, 1, 2).box(29, 1, 1, 3).box(31, 1, 1, 4).box(33, 1, 1, 3).ent('snail', 36);
  b.row(39, 4, 'BBBBBB').row(39, 5, 'oooooo').row(48, 4, 'BMB').row(47, 8, 'BBBBBBB').row(48, 9, 'ooooo').ent('potato', 50).ent('snail', 53);
  b.pit(57, 3).row(62, 4, 'BBPB').row(62, 5, 'oo').many('potato', [67, 69, 71]); b.pipe(75, 3); const p1 = b.last; b.pipe(80, 4, { mole: true }).check(85);
  b.pit(89, 2).box(91, 3, 1, 2).pit(94, 3).box(97, 3, 1, 3).row(97, 6, 'ooo').pit(100, 3);
  b.pipe(106, 2); const p2 = b.last; b.bonus(p1, p2, 4); b.row(111, 4, 'B*BBB').row(112, 8, 'ooo').many('potato', [115, 117, 119]).ent('snail', 122);
  b.pit(126, 9).mv(126, 1, 3, { ax: 0, ay: 0, kind: 'move', per: 200 }).mv(131, 2, 3, { ay: 26, per: 200 }).row(127, 5, 'oo').row(132, 6, 'oo');
  b.row(139, 4, '?B?').ent('snail', 142).up(147, 4).end(158); L.push(b.build()); }
{ const b = new B(1, 3, 158, 'sky', { noGround: true }); b.ground(0, 13).row(9, 4, '?');
  b.plat(16, 2, 5).row(17, 3, 'ooo').plat(23, 4, 4).ent('potato', 25, 5).plat(30, 6, 5).row(31, 7, 'ooo').plat(30, 1, 3).plat(37, 3, 6).ent('snail', 40, 4).row(39, 7, '?P?');
  b.mv(45, 4, 3, { ax: 32 }).arc(45, 7, 4).plat(53, 4, 5).ent('bee', 56, 8, { range: 60 }).plat(60, 2, 4).plat(66, 4, 4).row(66, 5, 'oooo').plat(66, 8, 4).row(67, 9, 'oo').mv(72, 4, 3, { ay: 34 });
  b.plat(77, 5, 7).check(80).row(78, 9, 'B?B').plat(87, 3, 5).ent('snail', 89, 4).plat(94, 5, 3).ent('bee', 96, 9, { range: 50 }).plat(99, 7, 4).row(99, 8, 'oooo').plat(105, 4, 5).many('potato', [106, 108], 5);
  b.fall(112, 4, 2).fall(116, 5, 2).fall(120, 4, 2).row(112, 7, 'oo').row(116, 8, 'oo').row(120, 7, 'oo').plat(124, 3, 6).row(126, 7, 'P').ent('snail', 128, 4).mv(132, 3, 3, { ax: 24 });
  b.ground(137, 158).up(138, 3).end(146); L.push(b.build()); }
{ const b = new B(1, 4, 142, 'castle'); b.ceil(0, 142).box(0, 5, 1, 3).box(5, 1, 1, 2).box(6, 1, 1, 1); b.startY = 5;
  b.row(12, 4, 'P').lava(17, 3).ember(18, 0).box(22, 4, 1, 1).bar(28, 5, 4).lava(33, 3).row(36, 1, 'S').ent('potato', 40).bar(43, 1, 5).row(46, 4, '??').box(50, 3, 1, 2).lava(53, 3).ember(54, 40).box(56, 3, 1, 2).many('potato', [62, 65]);
  b.check(69).bar(74, 5, 5, -1).lava(79, 3).row(82, 1, 'SS').bar(83, 6, 4).lava(84, 3).ember(85, 20).row(91, 4, 'BPB').ent('snail', 95).bar(99, 1, 5);
  b.boss(108, 'bosspotato', 'chick'); L.push(Object.assign(b.build(), { startY: 9 })); }

// ===== 2월드 노을 사막 =====
{ const b = new B(2, 1, 188, 'desert');
  b.row(11, 4, 'B?B').row(12, 8, 'P').ent('hog', 19).ent('snail', 24).pipe(28, 3, { mole: true }).row(33, 4, '??').ent('potato', 35).pit(39, 4).arc(38, 4, 6);
  b.up(46, 4).row(49, 8, 'oo').box(50, 3, 1, 4).down(53, 4).many('hog', [59, 62]).row(60, 4, 'BMBB').pit(67, 3); b.pipe(72, 4); const p1 = b.last; b.ent('spring', 77).row(77, 9, 'oo').row(79, 8, 'BB*B').row(79, 9, 'oooo').many('potato', [82, 84, 86]);
  b.check(91).cannon(96, 2).row(100, 4, 'BPB').ent('potato', 103).pit(107, 3).row(110, 1, 'S').pit(111, 3).arc(107, 5, 7).cannon(118, 3).ent('snail', 122).row(121, 4, '?B?B?').row(123, 8, 'L');
  b.pipe(130, 3); const p2 = b.last; b.bonus(p1, p2, 2); b.pipe(135, 4, { mole: true }).many('hog', [140, 143]).pit(147, 4).ent('frog', 154).row(153, 4, '?').up(159, 6).pit(165, 3).box(168, 1, 1, 2).end(175); L.push(b.build()); }
{ const b = new B(2, 2, 180, 'under'); b.ceil(8, 164).box(6, 2, 8, 13, CEIL);
  b.many('potato', [14, 16]).row(13, 4, 'BPBB').box(20, 6, 1, 1).box(21, 4, 2, 2).box(22, 2, 3, 3).row(22, 7, 'oo').ent('snail', 30).box(34, 8, 6, 11, CEIL).row(35, 1, 'oooooo').ent('hog', 39).ent('spring', 44).plat(46, 8, 5).row(46, 9, 'ooooo');
  b.pit(48, 4).pipe(55, 2, { mole: true }).pipe(60, 4, { mole: true }).row(65, 4, '?M?').many('potato', [68, 70]); b.pipe(74, 2); const p1 = b.last; b.check(80);
  b.pit(84, 18).lift(85, 3, 3, -0.7).lift(85, 10, 3, -0.7).box(90, 3, 1, 3).ground(90, 93).row(90, 4, 'ooo').lift(95, 3, 3, 0.7).lift(95, 10, 3, 0.7).plat(100, 3, 2);
  b.pipe(106, 3); const p2 = b.last; b.bonus(p1, p2, 1); b.row(112, 4, 'BBBBPB').row(112, 5, 'oooo').ent('snail', 115).many('hog', [119, 122]).cannon(127, 3).box(132, 4, 1, 2).pit(136, 4).box(140, 3, 1, 2).ent('snail', 146).row(145, 4, 'B*B').many('potato', [149, 151]).pipe(155, 3, { mole: true }).end(166); L.push(b.build()); }
{ const b = new B(2, 3, 168, 'sky', { noGround: true }); b.ground(0, 12);
  b.mv(14, 2, 3, { ax: 20 }).plat(20, 3, 5).row(21, 7, '?P?').ent('snail', 23, 4).plat(28, 5, 4).ent('bee', 31, 8, { range: 50 }).fall(34, 5, 2).fall(38, 6, 2).fall(42, 5, 2).row(34, 8, 'oo').row(38, 9, 'oo').row(42, 8, 'oo').plat(46, 3, 7).many('potato', [48, 51], 4);
  b.plat(56, 1, 4).ent('spring', 58, 2).plat(62, 8, 6).row(62, 9, 'oooooo').plat(62, 3, 3).mv(70, 5, 3, { ay: 40, per: 240 }).plat(76, 5, 8).check(79).row(78, 9, 'BMB').ent('hog', 82, 6);
  b.mv(87, 4, 3, { ax: 36, per: 300 }).ent('bee', 90, 9, { range: 60 }).plat(96, 4, 4).plat(103, 6, 3).plat(109, 4, 4).ent('snail', 111, 5).row(109, 8, '?P').lift(115, 4, 3, -0.6).lift(115, 11, 3, -0.6).plat(120, 5, 5).ent('frog', 123, 6).many('bee', [127, 133], 8, { range: 40 });
  b.fall(128, 4, 3).fall(133, 4, 3).plat(138, 3, 5).row(139, 4, 'ooo').ground(146, 168).ent('potato', 153).end(158); L.push(b.build()); }
{ const b = new B(2, 4, 152, 'castle'); b.ceil(0, 152).box(0, 5, 1, 3).box(5, 1, 1, 2);
  b.row(11, 4, '?P').bar(15, 5, 5).lava(19, 4).ember(20, 0).ember(22, 50).box(23, 2, 1, 1).lava(25, 3).ent('hog', 32).box(36, 8, 5, 11, CEIL).many('potato', [38, 41]).bar(47, 1, 6).lava(52, 10).mv(53, 1, 3, { ax: 0, ay: 0 }).mv(58, 1, 3, { ay: 22, per: 180 }).ember(57, 30);
  b.check(66).cannon(74, 2).bar(79, 5, 5, -1).box(83, 1, 1, 2).lava(84, 3).box(87, 1, 1, 2).row(91, 4, 'B?PB').many('hog', [95, 98]).bar(103, 1, 6, -1).lava(107, 3).ember(108, 10).row(111, 4, '?');
  b.boss(118, 'bossmole', 'rabbit'); L.push(Object.assign(b.build(), { startY: 9 })); }

// ===== 3월드 눈나라 =====
{ const b = new B(3, 1, 192, 'snow', { ice: true });
  b.row(12, 4, '?B?').ent('frog', 18).row(21, 4, 'P').ent('snail', 26).pit(30, 3).arc(29, 4, 5).box(37, 2, 1, 2).box(39, 2, 1, 4).box(41, 2, 1, 2).ent('frog', 47).row(46, 5, 'BMBB').row(47, 8, 'oo'); b.pipe(53, 3); const p1 = b.last;
  b.pit(58, 4).plat(63, 4, 4).ent('snail', 64, 5).row(63, 8, '?P??').many('potato', [69, 71, 73]).pipe(77, 2, { mole: true }).pit(81, 3).row(84, 1, 'SS').pit(86, 3).check(93);
  b.many('bee', [98, 104], 4, { range: 40 }).row(100, 4, 'B*B').ent('hog', 108).cannon(112, 2).pit(116, 4).ent('frog', 124).row(123, 4, '?B?').row(126, 6, 'L'); b.pipe(130, 2); const p2 = b.last; b.bonus(p1, p2, 3);
  b.pipe(135, 4, { mole: true }).many('frog', [141, 145]).up(150, 4).pit(154, 3).down(157, 4).ent('snail', 166).many('hog', [169]).ent('spring', 173).row(173, 9, 'oo').end(180); L.push(b.build()); }
{ const b = new B(3, 2, 184, 'icecave', { ice: true }); b.ceil(8, 168).box(6, 2, 8, 13, CEIL);
  b.row(13, 4, '?P').many('hog', [18, 21]).box(25, 2, 1, 2).pit(27, 3).box(30, 2, 1, 3).pit(32, 3).box(35, 3, 1, 2).row(35, 6, 'ooo').ent('frog', 42).row(41, 5, 'BBMBB').box(48, 5, 1, 4).box(48, 5, 9, 11, CEIL).row(48, 5, 'ooooo').ent('snail', 57);
  b.pipe(61, 3); const p1 = b.last; b.pit(66, 12).mv(67, 1, 3, { ax: 0, ay: 24, per: 220 }).mv(73, 2, 3, { ay: 24, per: 220, ph: 0.5 }).row(67, 6, 'ooo').row(73, 7, 'ooo').many('potato', [82, 84]).check(88).pipe(93, 3, { mole: true }).pipe(97, 5, { mole: true }).pipe(101, 3, { mole: true });
  b.pipe(107, 2); const p2 = b.last; b.bonus(p1, p2, 4); b.row(112, 4, 'BP?B').many('frog', [116, 120]).cannon(125, 3).pit(129, 4).plat(134, 4, 5).row(134, 5, 'ooooo').ent('hog', 136, 1).ent('snail', 141).pit(145, 3).row(148, 1, 'S').pit(149, 3).row(154, 4, 'B*B').many('potato', [157, 159, 161]).end(171); L.push(b.build()); }
{ const b = new B(3, 3, 176, 'sky', { noGround: true, ice: false }); b.ground(0, 11);
  b.plat(14, 3, 3).plat(20, 5, 3).ent('bee', 23, 8, { range: 40 }).plat(26, 7, 4).row(26, 8, 'oooo').plat(26, 2, 4).row(27, 6, 'P').lift(33, 4, 3, 0.7).lift(33, 11, 3, 0.7).plat(39, 5, 6).ent('frog', 42, 6).fall(47, 4, 2).fall(51, 3, 2).fall(55, 4, 2).plat(59, 5, 4).ent('snail', 61, 6);
  b.mv(66, 5, 3, { ax: 40, per: 280 }).ent('bee', 69, 9, { range: 70 }).row(65, 8, 'ooooo').plat(76, 4, 7).check(78).row(78, 8, '?P?').ent('hog', 81, 5).plat(86, 6, 3).plat(92, 4, 3).ent('bee', 95, 7, { range: 40 }).mv(98, 5, 3, { ay: 44, per: 240 });
  b.plat(104, 6, 6).many('potato', [106, 108], 7).row(105, 10, 'oooo').ent('spring', 109, 7).plat(113, 9, 3).row(113, 10, 'ooo').plat(113, 3, 3).fall(119, 5, 2).fall(123, 6, 2).fall(127, 5, 2).many('bee', [122, 128], 9, { range: 40 }).plat(131, 4, 5).ent('snail', 133, 5).row(132, 8, 'BL?').lift(138, 4, 3, -0.8).lift(138, 11, 3, -0.8);
  b.plat(143, 5, 4).mv(149, 4, 3, { ax: 24 }).ground(155, 176).ent('frog', 160).end(166); L.push(b.build()); }
{ const b = new B(3, 4, 160, 'castle'); b.ceil(0, 160).box(0, 5, 1, 3).box(5, 1, 1, 2);
  b.row(10, 4, 'P?').bar(14, 1, 5).bar(20, 5, 5, -1).lava(24, 3).box(27, 2, 1, 2).lava(29, 3).ember(30, 0).box(32, 2, 1, 3).lava(34, 3).ember(35, 50).ent('frog', 41).cannon(46, 3).ent('hog', 50).lava(54, 12).fall(55, 1, 2).fall(59, 2, 2).fall(63, 1, 2).ember(58, 20).ember(62, 70);
  b.check(70).row(74, 4, 'BP').bar(78, 5, 6).bar(84, 1, 6, -1).many('potato', [88, 90]).box(93, 7, 5, 11, CEIL).bar(96, 4, 2).lava(102, 4).ember(103, 0).ember(105, 40).box(106, 2, 1, 1).bar(110, 5, 5).ent('hog', 114).row(116, 4, '?P');
  b.boss(124, 'bosscrow', 'lamb'); L.push(Object.assign(b.build(), { startY: 9 })); }

// ===== 4월드 별밤 화산 =====
{ const b = new B(4, 1, 204, 'night');
  b.row(11, 4, '?').many('potato', [17, 19]).row(20, 4, 'BPB').ent('hog', 25).cannon(29, 2).pit(33, 4).ent('snail', 41).row(40, 4, 'B?B?B').row(42, 8, 'M').pipe(48, 4, { mole: true }).ent('frog', 54).pit(58, 3).row(61, 1, 'S').pit(62, 4).arc(58, 5, 8);
  b.pipe(70, 2); const p1 = b.last; b.many('hog', [75, 78]).ent('bee', 80, 4, { range: 50 }).up(84, 4).box(88, 2, 1, 4).cannon(90, 5).down(91, 4).check(99).row(103, 4, 'BP*B').many('potato', [107, 109, 111]).cannon(115, 3).pit(119, 4).plat(124, 3, 3).pit(124, 7).plat(128, 5, 3).row(128, 6, 'ooo');
  b.pipe(135, 3); const p2 = b.last; b.bonus(p1, p2, 2); b.many('frog', [141, 146]).pipe(150, 2, { mole: true }).pipe(154, 4, { mole: true }).ent('snail', 160).row(159, 4, '??P?').row(161, 8, 'L').many('bee', [165, 170], 4, { range: 40 }).pit(168, 4).up(176, 7).pit(183, 3).col(186, 1, 3).end(192); L.push(b.build()); }
{ const b = new B(4, 2, 192, 'under'); b.ceil(8, 176).box(6, 2, 8, 13, CEIL);
  b.row(12, 4, 'BPB').ent('snail', 17).cannon(21, 2).lava(25, 4).ember(26, 0).box(29, 2, 1, 2).lava(31, 4).ember(33, 50).many('hog', [38, 41]).row(38, 4, 'M??B').box(46, 9, 6, 11, CEIL).many('potato', [49, 51, 53]).pipe(58, 4, { mole: true }); b.pipe(63, 3); const p1 = b.last;
  b.lava(68, 14).lift(69, 3, 3, -0.8).lift(69, 10, 3, -0.8).fall(74, 3, 2).lift(78, 3, 3, 0.8).lift(78, 10, 3, 0.8).ember(76, 20).check(86).row(90, 4, 'B*PB').many('frog', [95, 99]).cannon(103, 3).cannon(107, 2).lava(110, 4).ember(111, 0);
  b.pipe(117, 2); const p2 = b.last; b.bonus(p1, p2, 4); b.ent('snail', 122).box(126, 3, 1, 3).ent('hog', 127, 4).lava(129, 3).box(132, 3, 1, 4).row(132, 5, 'ooo').lava(135, 4).ember(136, 30).ent('spring', 141).row(143, 8, 'BB?PBB').row(143, 9, 'oooooo').many('hog', [146, 149, 152]).pipe(156, 3, { mole: true }).pipe(160, 4, { mole: true }).lava(164, 4).ember(165, 0).end(180); L.push(b.build()); }
{ const b = new B(4, 3, 186, 'sky', { noGround: true }); b.ground(0, 10);
  b.fall(12, 3, 2).plat(16, 4, 3).ent('hog', 17, 5).row(16, 8, '?P').mv(21, 4, 3, { ax: 30, per: 220 }).ent('bee', 24, 7, { range: 50 }).plat(29, 5, 4).ent('snail', 31, 6).lift(35, 4, 3, -0.8).lift(35, 11, 3, -0.8).lift(40, 4, 3, 0.8).lift(40, 11, 3, 0.8).plat(45, 6, 5).ent('frog', 48, 7).row(46, 7, 'oo');
  b.fall(52, 6, 2).fall(56, 5, 2).fall(60, 4, 2).fall(64, 5, 2).many('bee', [55, 62], 9, { range: 40 }).plat(68, 4, 6).row(69, 8, 'P*').many('potato', [71, 73], 5).mv(76, 4, 3, { ay: 46, per: 220 }).plat(81, 6, 8).check(84).ent('hog', 87, 7);
  b.mv(92, 5, 2, { ax: 28, per: 200 }).mv(99, 5, 2, { ax: 28, per: 200, ph: 0.5 }).row(91, 9, 'ooo').row(98, 9, 'ooo').plat(105, 4, 3).ent('spring', 107, 5).plat(111, 9, 4).row(111, 10, 'oooo').plat(111, 3, 3).plat(118, 6, 4).ent('snail', 120, 7).many('bee', [124, 130], 9, { range: 40 }).fall(124, 5, 2).fall(128, 6, 2).fall(132, 5, 2);
  b.plat(136, 4, 5).ent('frog', 139, 5).row(136, 8, '?PL').lift(143, 4, 3, 0.9).lift(143, 11, 3, 0.9).mv(149, 5, 3, { ax: 32, per: 220 }).plat(156, 4, 3).ent('hog', 157, 5).ground(162, 186).many('potato', [168, 170]).end(176); L.push(b.build()); }
{ const b = new B(4, 4, 182, 'castle'); b.ceil(0, 182).box(0, 5, 1, 3).box(5, 1, 1, 2);
  b.row(10, 4, '?P').bar(14, 5, 6).lava(18, 4).ember(19, 0).ember(21, 40).box(22, 2, 1, 2).bar(23, 6, 4, -1).lava(24, 4).ember(26, 20).many('hog', [32, 35]).cannon(39, 3).bar(44, 1, 6).box(48, 9, 5, 11, CEIL).many('potato', [50, 52, 54]).lava(60, 14).mv(61, 1, 3, { ay: 20, per: 180 }).fall(66, 2, 2).mv(70, 1, 3, { ay: 20, per: 180, ph: 0.5 }).ember(65, 0).ember(69, 50);
  b.check(78).row(82, 4, 'BPB').cannon(87, 2).bar(92, 5, 6, -1).bar(98, 1, 6).ent('frog', 102).lava(106, 3).box(109, 1, 1, 2).lava(110, 3).box(113, 1, 1, 3).lava(114, 3).ember(107, 0).ember(111, 30).ember(115, 60).many('hog', [121, 124]).bar(128, 5, 6).cannon(133, 3).row(136, 4, 'P?');
  b.boss(146, 'bossboar', 'calf'); L.push(Object.assign(b.build(), { startY: 9 })); }

const WORLDS = [{ name: '봄 들판', emoji: '🌱', color: '#58b947' }, { name: '노을 사막', emoji: '🌵', color: '#e8913c' }, { name: '눈나라', emoji: '⛄', color: '#5fb4e8' }, { name: '별밤 화산', emoji: '🌋', color: '#8a5cd6' }];
const SUBS = { 1: '들판', 2: '땅속', 3: '하늘', 4: '성' };
if (typeof module !== 'undefined') module.exports = { L, WORLDS, SUBS }; else window.Levels = { L, WORLDS, SUBS };
})();
