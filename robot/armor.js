// 갑옷: 로봇일 때 펼쳐지는 겹겹의 장갑판. 자동차가 되면 몸속으로 접힌다. 로봇마다 조합이 다르다
(() => {
const { T, MAT: A, Build, Robot, DEFS, FORMS, std, lerp, clamp, ease, FP, face } = RM, { plate, side, mir, SD, steel, gun, ink, gold } = FP, PI = Math.PI;
const group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
const cone = (r, h, n = 4) => new T.ConeGeometry(r, h, n);

// ================= 어깨 (팔 기준 자리) =================
const SH = {
  // 겹겹이 내려오는 판
  layer(b, c, sd) { for (let i = 0; i < 4; i++) b.box(i % 2 ? c.s : c.m, sd * (.14 + i * .13), .52 - i * .17, 0, .68, .09, 1.0 - i * .07, .03, 0, 0, -sd * (.3 + i * .22)).box(gun, sd * (.12 + i * .13), .47 - i * .17, 0, .6, .05, .9 - i * .07, .02, 0, 0, -sd * (.3 + i * .22)); for (const z of [-.34, .34]) b.cyl(A.chrome, sd * .3, .55, z, .05, .06); },
  // 위로 치솟은 쐐기
  wedge(b, c, sd) { b.add(plate(mir([[-.42, .3], [-.3, .5], [.2, .62], [.86, .92], [.66, .3], [.5, -.3], [.42, -.3], [.42, .3]], sd), .86, .04), c.m).add(plate(mir([[-.2, .44], [.24, .56], [.72, .78], [.58, .4], [.3, .36]], sd), .96, .02), c.s).box(ink, sd * .53, .1, 0, .05, .2, .5, .02, 0, 0, sd * .2); for (let i = 0; i < 3; i++) b.box(c.eye, sd * .56, .1, -.16 + i * .16, .03, .12, .07, .01, 0, 0, sd * .2); },
  // 바깥으로 뻗은 칼날 셋
  blade(b, c, sd) { b.box(c.m, sd * .1, .4, 0, .86, .2, .92, .07, 0, 0, -sd * .12).cyl(gun, sd * .42, .32, 0, .16, .8, 'z'); for (let i = 0; i < 3; i++) b.add(plate(mir([[0, 0], [.42, -.06], [1.0 - i * .12, .62 - i * .1], [.94 - i * .12, .72 - i * .1], [.24, .3]], sd), .07), i === 1 ? c.s : c.m, sd * .12, .38, .3 - i * .3, 0, sd * (.25 - i * .25)); },
  // 둥근 방패 어깨
  round(b, c, sd) { b.sph(c.m, sd * .1, .16, 0, .62, 1, .86, 1).add(new T.TorusGeometry(.56, .05, 10, 40).rotateX(PI / 2), c.s, sd * .1, .12, 0, 0, 0, -sd * .3).cyl(gun, sd * .62, .2, 0, .3, .14, 'x', .3, 28).cyl(c.s, sd * .69, .2, 0, .24, .06, 'x', .24, 28).cyl(c.eye, sd * .72, .2, 0, .1, .05, 'x', .1, 20); for (let i = 0; i < 6; i++) b.cyl(A.chrome, sd * .72, .2 + Math.sin(i * PI / 3) * .18, Math.cos(i * PI / 3) * .18, .025, .04, 'x', .025, 8); },
  // 중장비 상자와 통풍구
  tower(b, c, sd) { b.box(c.m, sd * .16, .5, 0, .84, .56, 1.04, .06).box(gun, sd * .16, .8, 0, .66, .1, .86, .03).box(c.s, sd * .6, .5, 0, .06, .36, .8, .02); for (let i = 0; i < 4; i++) b.box(ink, sd * .64, .5, -.27 + i * .18, .03, .3, .07, .01); for (const x of [-.1, .24]) b.cyl(steel, sd * (.16 + x), .56, .52, .12, .2, 'z', .14, 20).cyl(ink, sd * (.16 + x), .56, .63, .08, .02, 'z', .08, 18); for (const z of [-.4, .4]) b.cyl(A.chrome, sd * .4, .86, z, .045, .05); },
  // 짐승 뿔 어깨
  claw(b, c, sd) { b.box(c.m, sd * .12, .38, 0, .92, .3, .98, .1, 0, 0, -sd * .2); for (let i = 0; i < 3; i++) b.add(new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, 0], [sd * .26, .14, 0], [sd * .38, .42, 0]].map(q => new T.Vector3(...q))), 8, .085, 6), gun, sd * .26, .42, -.32 + i * .32).add(cone(.088, .36, 6), c.s, sd * .68, 1.0, -.32 + i * .32, 0, 0, -sd * .16); },
  // 깃털처럼 펼친 판
  feather(b, c, sd) { b.box(c.m, sd * .06, .4, 0, .8, .22, .9, .08, 0, 0, -sd * .1); for (let i = 0; i < 5; i++) b.add(side([[.18, .1], [-.12, .16], [-.86 + i * .08, .02 - i * .05], [-.5, -.16], [.12, -.12]], .06), i % 2 ? c.s : c.m, sd * (.34 + i * .055), .5 - i * .17, .24, -.45 + i * .16, sd * .22, -sd * .12); }
};
// ================= 가슴 (몸통 기준 자리, 앞유리와 등불은 그대로 보인다) =================
const zc = .74, CH = {
  vee(b, c) { for (const x of SD) b.add(plate(mir([[.34, .16], [1.02, .74], [1.2, 1.86], [.74, 1.9], [.66, 1.0], [.34, .62]], x), .14, .03), c.m, 0, 0, zc, 0, x * .12).add(plate(mir([[.4, .3], [.92, .8], [1.0, 1.2], [.76, .96], [.4, .56]], x), .18, .02), c.s, 0, 0, zc, 0, x * .12).box(gun, x * .95, 1.82, .42, .4, .16, .7, .05, 0, 0, x * .12); },
  pec(b, c) { for (const x of SD) { b.box(c.m, x * .72, 1.56, .56, .84, .5, .5, .07, .12, x * .1, x * .08).box(c.s, x * .72, 1.82, .5, .8, .08, .46, .03, .12, x * .1, x * .08); for (let i = 0; i < 3; i++) b.box(ink, x * .74, 1.46 + i * .1, .83 - i * .012, .5, .05, .04, .012, .12, x * .1, x * .08); b.box(gun, x * 1.02, .8, .36, .16, 1.0, .7, .05); } },
  collar(b, c) { for (const x of SD) b.add(plate(mir([[.3, 1.6], [1.02, 1.42], [1.26, 2.3], [.96, 2.44], [.62, 2.0], [.34, 1.92]], x), .12, .03), c.m, 0, 0, .5, -.22, x * .3).add(plate(mir([[.44, 1.72], [.92, 1.6], [1.08, 2.18], [.66, 1.88]], x), .16, .02), c.s, 0, 0, .5, -.22, x * .3).box(c.m, x * .94, .78, .7, .22, .7, .2, .05, 0, x * .3, x * .1).box(c.s, x * .96, .74, .8, .1, .42, .06, .02, 0, x * .3, x * .1); },
  bull(b, c) { for (const x of SD) { b.box(gun, x * .5, .74, .86, .12, 1.24, .12, .03).cyl(A.chrome, x * .5, 1.38, .86, .08, .18).box(c.m, x * .92, 1.46, .62, .5, .6, .42, .06, 0, x * .15).box(c.s, x * .94, 1.46, .84, .3, .38, .05, .02, 0, x * .15); } b.box(gun, 0, 1.3, .88, 1.2, .1, .1, .03).box(steel, 0, .2, .92, 2.24, .2, .2, .05); for (let i = 0; i < 6; i++) b.box(i % 2 ? ink : A.hazard, -.9 + i * .36, .2, 1.03, .22, .15, .02, .004, 0, 0, .35); },
  halo(b, c) { b.add(new T.TorusGeometry(.42, .05, 10, 48), c.s, 0, .47, zc + .1).add(new T.TorusGeometry(.35, .02, 8, 44), c.eye, 0, .47, zc + .14); for (const x of SD) b.add(plate(mir([[.44, .36], [.98, .3], [1.18, .8], [1.06, 1.84], [.8, 1.84], [.86, .92], [.44, .62]], x), .12, .03), c.m, 0, 0, zc, 0, x * .14).box(c.s, x * .96, 1.3, zc + .08, .09, .66, .06, .02, 0, x * .14, -x * .06); },
  fang(b, c) { for (const x of SD) { b.add(plate(mir([[.5, 1.88], [1.16, 1.84], [1.2, 1.2], [.98, .3], [.86, 1.1], [.66, 1.4]], x), .16, .03), c.m, 0, 0, zc, 0, x * .12); for (let i = 0; i < 3; i++) b.add(cone(.07, .3 - i * .04, 5), c.s, x * (.8 + i * .1), 1.02 - i * .22 + (i ? .1 : 0), zc + .1, PI, 0, x * .4); b.box(gun, x * .9, 1.8, .4, .5, .18, .7, .05); } }
};
// ================= 등 (자동차 문, 배기통, 날개) =================
const BK = {
  door(b, c) { for (const x of SD) { const P = [[0, 0], [1.02, .3], [1.22, .86], [.86, 1.5], [.1, 1.36]]; b.add(plate(mir(P, x), .13, .03), c.m, x * .92, .74, -.8, 0, x * .42, x * .1).add(plate(mir([[.16, .78], [1.0, .84], [.78, 1.36], [.2, 1.26]], x), .17, .02), A.glass, x * .92, .74, -.8, 0, x * .42, x * .1).add(plate(mir([[.1, .5], [1.04, .6], [1.1, .72], [.1, .64]], x), .16, .01), c.s, x * .92, .74, -.8, 0, x * .42, x * .1).cyl(steel, x * .94, 1.3, -.78, .09, 1.1); } },
  stack(b, c) { for (const x of SD) for (const i of [0, 1]) { const X = x * (.78 + i * .26), h = 1.7 - i * .3; b.cyl(A.chrome, X, 1.5 + h / 2 - .2, -.78, .095, h, 'y', .095, 22).cyl(ink, X, 1.3 + h, -.78, .075, .03).cyl(gun, X, 1.5, -.78, .14, .5); for (let k = 0; k < 4; k++) b.box(ink, X, 1.9 + k * .13, -.68, .1, .04, .02, .006); } },
  fin(b, c) { for (const x of SD) { b.add(plate(mir([[0, 0], [.5, .24], [1.5, 1.5], [1.3, 1.56], [.3, .8], [0, .6]], x), .08), c.m, x * .7, 1.1, -.78, 0, x * .3).add(plate(mir([[0, 0], [.4, .0], [1.36, .74], [1.26, .84], [.1, .4]], x), .08), c.s, x * .74, .84, -.86, 0, x * .3).cyl(steel, x * .74, 1.3, -.74, .15, .6); } },
  boost(b, c) { for (const x of SD) b.cyl(steel, x * .86, 1.5, -.88, .24, .9, 'y', .3, 24).cyl(c.s, x * .86, 1.84, -.88, .26, .12, 'y', .26, 24).add(cone(.25, .4, 24), c.m, x * .86, 2.14, -.88).cyl(c.core, x * .86, 1.04, -.88, .22, .03).add(plate(mir([[0, .5], [.66, .1], [.8, -.3], [0, 0]], x), .07), c.m, x * 1.04, 1.4, -.88, 0, x * .2); },
  spine(b, c) { for (const x of SD) for (let i = 0; i < 3; i++) b.add(plate(mir([[0, -.1], [.3, 0], [.72 - i * .1, .62 - i * .08], [.1, .24]], x), .1), i % 2 ? c.s : c.m, x * .84, 1.62 - i * .42, -.74, 0, x * .4); },
  none() {}
};
// ================= 아래팔 (팔꿈치 기준 자리) =================
const GA = {
  blade(b, c, sd) { b.add(side([[-.62, .42], [-.3, .3], [.3, -.16], [.36, -.98], [.08, -1.2], [-.34, -.92], [-.36, -.1]], .1, .03), c.m, sd * .48).add(side([[-.36, .12], [.16, -.2], [.2, -.86], [.02, -1.02], [-.18, -.8]], .1, .02), c.s, sd * .53).box(ink, sd * .59, -.55, .02, .02, .5, .07, .006); },
  cuff(b, c, sd) { b.cyl(c.s, 0, -1.02, 0, .47, .14, 'y', .5, 8).cyl(gun, 0, -.88, 0, .48, .1, 'y', .46, 8).cyl(c.m, 0, -.3, 0, .5, .3, 'y', .44, 8).cyl(A.chrome, 0, -.12, 0, .42, .06, 'y', .42, 24); for (const y of [-.52, -.64, -.76]) b.box(steel, sd * .42, y, 0, .06, .06, .44, .015); },
  shield(b, c, sd) { b.add(side([[0, .36], [.42, .1], [.44, -.86], [0, -1.32], [-.44, -.86], [-.42, .1]], .12, .035), c.m, sd * .5).add(side([[0, .14], [.24, -.02], [.25, -.74], [0, -1.02], [-.25, -.74], [-.24, -.02]], .12, .02), c.s, sd * .54).cyl(c.eye, sd * .62, -.42, 0, .1, .04, 'x', .1, 6); },
  gun(b, c, sd) { b.box(gun, sd * .52, -.5, 0, .28, .86, .5, .06).box(c.m, sd * .6, -.42, 0, .2, .6, .56, .05); for (const z of [-.13, .13]) b.cyl(steel, sd * .54, -1.06, z, .085, .5, 'y', .085, 18).cyl(A.chrome, sd * .54, -1.26, z, .1, .08, 'y', .1, 18).cyl(ink, sd * .54, -1.31, z, .06, .02); b.box(c.eye, sd * .71, -.42, 0, .02, .36, .07, .008); },
  spike(b, c, sd) { b.box(c.m, sd * .44, -.6, 0, .12, .94, .66, .05); for (let i = 0; i < 3; i++) b.add(side([[.12, .1], [.16, -.12], [-.1, -.1], [-.5 + i * .06, .22]], .1), c.s, sd * .46, -.22 - i * .32, -.24); b.box(gun, 0, -1.0, 0, .86, .14, .78, .04); }
};
// ================= 다리 =================
const KN = {
  peak(b, c) { b.add(plate([[-.26, -.22], [.26, -.22], [.36, .1], [0, .5], [-.36, .1]], .18, .04), c.m, 0, 0, .5, -.1).add(plate([[-.13, -.12], [.13, -.12], [.18, .06], [0, .3], [-.18, .06]], .2, .02), c.s, 0, 0, .54, -.1); },
  disk(b, c) { b.cyl(c.m, 0, .04, .46, .32, .18, 'z', .36, 28).cyl(c.s, 0, .04, .56, .22, .06, 'z', .22, 28).cyl(A.chrome, 0, .04, .6, .08, .05, 'z', .08, 18); },
  spike(b, c) { b.box(c.m, 0, .02, .46, .62, .4, .24, .07).add(cone(.17, .6, 4), c.s, 0, .22, .68, .75); },
  brick(b, c) { b.box(c.m, 0, .04, .48, .78, .46, .26, .05).box(gun, 0, .04, .62, .52, .24, .04, .015); for (const x of SD) b.cyl(A.chrome, x * .32, .04, .62, .04, .04, 'z', .04, 10); }
};
const legs = (b, c, sd, k) => { // 정강이: 앞이 날 선 판, 옆 엔진, 발목
  KN[k](b, c); for (const x of SD) b.add(plate(mir([[0, -.24], [.44, -.16], [.52, -1.02], [.26, -1.36], [0, -1.2]], x), .12, .03), c.m, 0, 0, .54, 0, x * .3).box(gun, x * .5, -1.16, .06, .12, .36, .62, .04); b.add(plate([[-.1, -.34], [.1, -.34], [.14, -.9], [0, -1.12], [-.14, -.9]], .14, .02), c.s, 0, 0, .58).box(c.m, sd * .5, -.5, -.02, .1, .72, .58, .04).box(c.eye, sd * .56, -.42, .06, .02, .34, .06, .006).cyl(steel, -sd * .3, -.62, -.46, .08, .8).cyl(steel, sd * .3, -.62, -.46, .08, .8);
};
const foot = (b, c, sd) => { b.add(side([[.74, -.36], [.72, -.18], [.34, .1], [.1, .1], [.1, -.36]], .6, .04), c.s, 0, 0, .04).box(gun, 0, -.34, .72, .92, .1, .14, .03).box(c.m, 0, -.16, -.42, .5, .3, .24, .06); for (const x of SD) b.box(c.m, x * .46, -.14, .06, .12, .3, .56, .04, 0, 0, -x * .12); };
const waist = (b, c, k) => { // 허리와 골반 (엉덩이 관절 기준)
  b.box(gun, 0, .36, -.04, .96, .6, .62, .08); for (let i = 0; i < 3; i++) for (const x of SD) b.box(i % 2 ? steel : c.m, x * .2, .2 + i * .17, .3 + i * .03, .36 + i * .05, .14, .14, .035, 0, x * .16); for (const x of SD) b.cyl(steel, x * .52, .36, -.02, .07, .6).cyl(A.chrome, x * .52, .36, -.02, .045, .7);
  b.box(c.m, 0, -.02, 0, 1.06, .26, .8, .07).add(plate([[-.32, .14], [.32, .14], [.26, -.2], [0, -.56], [-.26, -.2]], .16, .03), c.s, 0, 0, .46, .06).add(plate([[-.13, .06], [.13, .06], [.1, -.12], [0, -.26], [-.1, -.12]], .18, .01), c.eye, 0, 0, .47, .06);
  for (const x of SD) { b.cyl(gun, x * .62, 0, 0, .24, .3, 'x', .24, 24); if (k !== 'light') b.add(plate(mir([[.0, .12], [.44, .1], [.52, -.42], [.3, -.6], [.06, -.44]], x), .1, .03), c.m, x * .36, 0, .5, -.16, x * .3); b.add(side([[-.34, .16], [.34, .16], [.42, -.44], [0, -.68], [-.42, -.44]], .1, .03), k === 'long' ? c.s : c.m, x * .98, 0, 0, 0, 0, x * .22); }
};

// ================= 로봇마다의 조합: [어깨, 가슴, 등, 아래팔, 무릎, 허리] =================
const ST = {
  yeonwoo: ['wedge', 'vee', 'none', 'blade', 'peak'], siwoo: ['round', 'halo', 'boost', 'shield', 'disk'], rinwoo: ['feather', 'collar', 'none', 'cuff', 'peak', 'long'], papa: ['tower', 'bull', 'stack', 'gun', 'brick'], mama: ['layer', 'halo', 'fin', 'shield', 'peak', 'long'], curi: ['claw', 'fang', 'none'], fire: ['wedge', 'pec', 'door', 'blade', 'brick'], police: ['blade', 'vee', 'none'],
  ambul: ['round', 'pec', 'door', 'cuff', 'disk'], digger: ['tower', 'bull', 'none'], racer: ['blade', 'vee', 'fin', 'blade'], tiger: ['claw', 'fang', 'spine'], dump: ['tower', 'bull', 'stack'], dino: ['claw', 'fang', 'spine', 'spike', 'spike'], haneul: ['feather', 'vee', 'none'], degul: ['round', 'pec', 'fin', 'shield'], yeodeol: ['claw', 'fang', 'none'], jipge: ['claw', 'pec', 'spine'], ppul: ['tower', 'bull', 'none'], kkomul: ['round', 'halo', 'none'],
  allok: ['layer', 'vee', 'door', 'cuff', 'peak'], haetsal: ['blade', 'halo', 'fin', 'shield', 'peak', 'long'], dalbam: ['feather', 'collar', 'none', 'blade', 'spike', 'light'], kkambak: ['tower', 'halo', 'none', 'gun', 'disk'], ttallang: ['round', 'collar', 'spine', 'spike', 'disk', 'long'], dolgae: ['wedge', 'pec', 'none', 'gun', 'peak'], bingle: ['round', 'bull', 'stack'], sseuksak: ['feather', 'vee', 'boost', 'cuff', 'disk'], euracha: ['tower', 'bull', 'stack', 'cuff', 'brick'], mongsil: ['layer', 'collar', 'boost', 'shield', 'peak', 'long'], jjirit: ['blade', 'vee', 'fin', 'spike'], sonsong: ['claw', 'collar', 'none'], mine: ['wedge', 'vee', 'fin', 'blade', 'peak']
};
const BODY = { y: .56, sx: 1.04, sy: .82, sz: .92 };
Robot.BODY = BODY;
// 장갑판은 자동차가 되면서 작아져 몸속으로 들어간다
Robot.prototype.gearUp = function () {
  this.gear = []; if (RM.bare) return; const id = this.id, S = ST[id] || ST.mine, F = this.def.form, P = this.parts, M = this.mats, mk = (m, x) => ({ m, s: this.sub, eye: this.eye, core: this.core, sir: this.sir, ...x });
  const add = (par, b, pos = [0, 0, 0], sc = 1) => { const g = b.to(group(par, ...pos)); g.scale.setScalar(sc); this.gear.push({ g, p: new T.Vector3(...pos), s: new T.Vector3(sc, sc, sc) }); return this.gear.at(-1); }, cb = mk(M.body), ca = mk(M.arms), cl = mk(M.legs);
  { const b = new Build(); CH[S[1]](b, cb); if (S[2] !== 'none') BK[S[2]](b, cb); add(P.body, b); }
  if (!F) { const b = new Build(); waist(b, cl, S[5]); const o = add(P.body, b); o.s.set(1 / BODY.sx, 1 / BODY.sy, 1 / BODY.sz); o.p.set(0, -BODY.y / BODY.sy, 0); }
  for (const sd of SD) {
    const L = sd < 0 ? 'L' : 'R', B = () => new Build();
    if (!F || F === 'wheel') { const a = B(), e = B(); SH[S[0]](a, ca, sd); add(P['arm' + L], a); GA[S[3] || 'blade'](e, ca, sd); add(P['arm' + L].userData.elbow, e); }
    if (F === 'claw') { const a = B(); SH[S[0]](a, ca, sd); add(P['arm' + L], a, [0, .08, 0], 1.22); const e = B(); e.box(ca.s, sd * .58, -.72, 0, .1, .8, .7, .04).box(gun, sd * .64, -.72, 0, .06, .5, .4, .02).add(side([[-.6, .5], [-.3, .4], [.4, -.1], [.4, -.4], [-.5, -.4]], .16, .04), ca.m, sd * .5); add(P['arm' + L].userData.elbow, e); const l = B(); KN.brick(l, cl); add(P['leg' + L], l, [0, -.36, -.06], .9); const f = B(); f.add(side([[.86, .0], [.8, .3], [.2, .5], [-.5, .4], [-.6, .1]], .6, .04), cl.m, 0, .06, .04).box(cl.s, 0, .42, .3, .4, .08, .5, .02, .3); add(P['leg' + L].userData.foot, f); }
    if (!F) { const t = B(), c = cl; t.add(side([[-.32, .02], [.36, .06], [.4, -.6], [.1, -.86], [-.3, -.7]], .1, .03), c.m, sd * .46).box(c.s, sd * .52, -.36, .04, .04, .4, .26, .015).add(plate([[-.24, -.1], [.24, -.1], [.28, -.62], [0, -.82], [-.28, -.62]], .1, .03), c.m, sd * .06, 0, .42).box(gun, sd * .06, -.42, .48, .22, .3, .04, .015); add(P['leg' + L], t); const k = B(); legs(k, c, sd, S[4]); add(P['leg' + L].userData.knee, k); const f = B(); foot(f, c, sd); add(P['leg' + L].userData.foot, f); }
    if (F === 'quad') for (const q of 'FR') {
      const g = P['leg' + q + L], c = q === 'F' ? ca : cl, a = B(), k = B(), f = B(); a.add(side([[0, .56], [.44, .3], [.5, -.3], [.1, -.76], [-.4, -.5], [-.5, .24]], .14, .04), c.m, sd * .42).add(side([[0, .36], [.26, .18], [.3, -.2], [.06, -.5], [-.24, -.3], [-.3, .14]], .14, .02), c.s, sd * .47).cyl(gun, sd * .55, 0, 0, .13, .06, 'x', .13, 6); if (q === 'F' && id !== 'curi') a.add(side([[.2, .3], [0, .5], [-.6, .86], [-.3, .3]], .12, .03), c.s, sd * .3, .1, 0); add(g, a);
      k.add(plate([[-.2, -.1], [.2, -.1], [.26, .12], [0, .42], [-.26, .12]], .14, .03), c.s, 0, 0, .3).add(plate([[-.24, -.16], [.24, -.16], [.28, -.6], [0, -.84], [-.28, -.6]], .12, .03), c.m, 0, 0, .32).cyl(gun, 0, -.8, .02, .3, .12, 'y', .34, 8); add(g.userData.knee, k); if (id !== 'curi') { for (let i = 0; i < 3; i++) f.add(cone(.09, .34, 4), steel, -.2 + i * .2, -.2, .72, 1.9); add(g.userData.foot, f); }
    }
    if (F === 'wing') { const g = P['wing' + L], [w0, w1, w2] = g.userData.w, a = B(); SH[S[0]](a, ca, sd); add(g, a, [0, .02, .06], .8); [w0, w1, w2].forEach((w, i) => { const b = B(), len = [1.15, 1.05, .95][i]; b.add(plate(mir([[-.05, .1], [.1, .42], [len * .8, .5], [len + (i === 2 ? .5 : .08), .2], [len, .02], [.1, -.02]], sd), .16, .03), ca.s, 0, 0, .1).box(ink, sd * len * .5, .2, .2, len * .5, .05, .03, .01); add(w, b); }); const t = B(); t.add(plate([[-.22, .1], [.22, .1], [.26, -.4], [0, -.66], [-.26, -.4]], .16, .03), cl.m, 0, 0, .24).add(cone(.09, .4, 4), cl.s, 0, .0, .38, 1); add(P['leg' + L], t); }
    if (F === 'spider') for (const q of 'FR') P['leg' + q + L].userData.legs.forEach((l, i) => { const c = q === 'F' ? ca : cl, b = B(), t = B(), oct = id === 'kkomul'; b.add(plate(mir([[.2, .1], [.36, .32], [1.0, .42], [1.4, .16], [1.1, .1]], sd), .4, .04), c.m).add(plate(mir([[.5, .3], [1.0, .5], [1.5, .56], [1.2, .26]], sd), .12, .02), c.s); add(l.fm, b); if (!oct) { t.add(plate(mir([[-.04, -.2], [.2, -.14], [.26, -.9], [.06, -1.5], [-.04, -1.0]], sd), .3, .03), c.m, sd * .04).add(plate(mir([[0, .1], [.3, .34], [.22, -.2]], sd), .1, .02), c.s, sd * .06); add(l.tb, t); } });
  }
  if (F === 'quad' || F === 'spider') { // 등갈기와 목가리개
    const b = new Build(), c = cl; if (id !== 'curi') { for (let i = 0; i < 4; i++) for (const x of SD) b.add(plate(mir([[0, 0], [.34, .02], [.5 - i * .04, .3], [.12, .16]], x), .3, .03), i % 2 ? c.s : c.m, x * .8, .86, -.2 - i * .4); add(P.rear, b); } else { for (let i = 0; i < 6; i++) for (const x of SD) b.add(cone(.09, .3, 4), c.s, x * .92, 1.04, -.12 - i * .26, 0, 0, -x * .7); add(P.rear, b); }
  }
};
Robot.prototype.gearTick = function () {
  if (!this.gear) this.gearUp(); const h = 1 - ease((this.t - .03) / .36), on = h > .02;
  if (!this.def.form) (this.stickers || []).slice(2).forEach(q => { q.position.set(0, -.2 - .4 * h, .425 + .28 * h); }); // 무릎 스티커는 정강이 갑옷 위로
  for (const o of this.gear) { o.g.visible = on; if (on) { o.g.scale.copy(o.s).multiplyScalar(h); o.g.position.copy(o.p); } }
};
const F0 = Object.getPrototypeOf(FORMS.quad); // 네 발·날개·바퀴·거미·집게가 함께 쓰는 틀
for (const C of [Robot, F0]) { const up = C.prototype.update; C.prototype.update = function (dt) { up.call(this, dt); if (this.parts.head && this.topK) this.gearTick(); }; }

// ================= 합체 로봇의 얼굴과 장갑 =================
const GF = { // [투구, 눈, 입, 귀, 장식]
  giant: ['ridge', ['slant', { tilt: .34, w: .25 }], ['human', {}], ['fin', 1.2], (b, c) => { c.g.forEach((m, i) => { const a = (i - 2) * .42, q = i === 2 ? .62 : .44; b.add(plate([[-.05, 0], [.05, 0], [.09, q * .4], [0, q], [-.09, q * .4]], .06), m, Math.sin(a) * .36, .74 + Math.cos(a) * .12, .28, -.15, 0, -a); }); }],
  rescue: ['block', ['visor', { h: .13, dip: .06 }], ['mask', { slots: 3 }], ['vent'], (b, c) => { b.box(gun, 0, .9, 0, .74, .1, .3, .03); c.g.forEach((m, i) => b.box(m, (i - 2) * .14, 1.0, 0, .12, .14, .24, .035)); for (const x of SD) b.cyl(A.chrome, x * .5, .9, -.2, .05, .6); b.add(RM.shapeGeo('star', .13, .05), gold, 0, .74, .4, -.2); }],
  wild: ['swept', ['slant', { tilt: .5, w: .22, gap: .17, y: .52 }], ['beast', { len: .4, w: .46 }], ['none'], (b, c) => { for (let i = 0; i < 9; i++) { const a = (i - 4) * .42; b.add(plate([[-.08, 0], [.08, 0], [.03, .56], [-.06, .46]], .07), c.g[i % c.g.length], Math.sin(a) * .4, .5 + Math.cos(a) * .3, -.16, -.25, 0, -a); } }],
  mix: ['knight', ['slit', { h: .07, z: .45 }], ['mask', { slots: 2 }], ['disk'], (b, c) => { c.g.forEach((m, i) => b.add(cone(.1, .46 - Math.abs(i - 2) * .06), m, 0, 1.06 - Math.abs(i - 2) * .03, .28 - i * .16, -.1 * i)); }],
  beacon: ['tiers', ['slant', { tilt: .28 }], ['grille', {}], ['disk'], null], builder: ['block', ['slit', { h: .1, w: .6 }], ['jaw', {}], ['vent'], null], sky: ['swept', ['visor', { h: .12, dip: .07 }], ['human', {}], ['fin', 1.5], null], mega: ['knight', ['slant', { tilt: .4, z: .44 }], ['mask', { slots: 2 }], ['fin', 1.6], null]
};
Object.assign(RM.FACE, Object.fromEntries(Object.entries(GF).map(([k, v]) => ['g_' + k, v])));
// 큰 얼굴을 두 배로 키워 쌓는다
function bigFace(to, id, c, k = 2.05) { const b = new Build(); face(b, { ...c, core: c.eye, wheel: c.s }, 'g_' + id); for (const [m, gs] of b.m) gs.forEach(g => to.add(g.scale(k, k, k), m, 0, -.02, .02)); }
const wipe = g => { g.children.slice().forEach(o => { o.geometry.dispose(); g.remove(o); }); };
function giantGear(g, id, main, trim, gems, arm) {
  const c = { m: main, s: trim, eye: g.eye, g: gems }, P = g.pivot, H = g.hip, B = g.torso, n = gems.length, sharp = id === 'wild' || id === 'mega' || id === 'sky';
  { const b = new Build(); for (const x of SD) { b.add(plate(mir([[.9, .9], [1.9, 1.9], [2.3, 4.2], [1.5, 4.45], [1.35, 2.9], [.9, 1.75]], x), .34, .07), main, 0, 0, 1.72, 0, x * .16).add(plate(mir([[1.0, 1.15], [1.75, 2.0], [1.95, 2.9], [1.5, 2.6], [1.0, 1.65]], x), .42, .04), trim, 0, 0, 1.74, 0, x * .16).box(gun, x * 1.5, 4.2, .4, 1.1, .4, 1.9, .12, 0, 0, x * .14); for (let i = 0; i < 3; i++) b.box(g.eye, x * 1.86, 3.3 + i * .24, 1.76, .34, .1, .1, .03, 0, x * .3, x * .2); } for (let i = 0; i < 3; i++) for (const x of SD) b.box(i % 2 ? steel : main, x * .46, .2 + i * .4, 1.36, .84, .34, .34, .08, 0, x * .16); arm(B, b); }
  { const b = new Build(); b.add(plate([[-.6, .3], [.6, .3], [.5, -.6], [0, -1.4], [-.5, -.6]], .3, .06), trim, 0, 0, 1.24, .08).add(plate([[-.26, .1], [.26, .1], [.2, -.4], [0, -.8], [-.2, -.4]], .36, .03), g.eye, 0, 0, 1.24, .08); for (const x of SD) b.add(side([[-.9, .4], [.9, .4], [1.0, -1.2], [0, -1.8], [-1.0, -1.2]], .24, .07), main, x * 2.15, 0, 0, 0, 0, x * .24).add(side([[-.5, .1], [.5, .1], [.56, -.9], [0, -1.3], [-.56, -.9]], .24, .04), trim, x * 2.24, 0, 0, 0, 0, x * .24); arm(H, b); }
  SD.forEach(sd => { const L = sd < 0 ? 'L' : 'R', p = P['arm' + L], q = P['leg' + L], b = new Build();
    if (sharp) for (let i = 0; i < 3; i++) b.add(plate(mir([[-.3, .5], [.8, .3], [2.3 - i * .25, 1.7 - i * .3], [2.1 - i * .25, 1.95 - i * .3], [.4, 1.25]], sd), .2, .04), i === 1 ? trim : main, sd * .2, .1, .7 - i * .7, 0, sd * (.25 - i * .25)); else for (let i = 0; i < 4; i++) b.box(i % 2 ? trim : main, sd * (.35 + i * .3), 1.28 - i * .4, 0, 1.6, .22, 2.4 - i * .16, .08, 0, 0, -sd * (.28 + i * .2)); arm(p, b);
    const e = new Build(); e.add(side([[-1.4, .9], [-.5, .5], [.8, -.5], [.9, -1.7], [.1, -2.4], [-.9, -1.6]], .24, .07), main, sd * 1.06, -1.9).add(side([[-.8, .2], [.4, -.5], [.5, -1.4], [.05, -1.9], [-.5, -1.3]], .26, .04), trim, sd * 1.14, -1.9).box(g.eye, sd * 1.29, -2.75, 0, .05, 1.0, .16, .02); arm(p, e);
    if (n < 4 || n === 5 || id === 'sky') { const l = new Build(); l.add(plate([[-.5, -.4], [.5, -.4], [.7, .2], [0, 1.0], [-.7, .2]], .4, .08), trim, 0, -1.35, 1.36, -.08).add(plate([[-.24, -.2], [.24, -.2], [.34, .1], [0, .5], [-.34, .1]], .48, .03), g.eye, 0, -1.4, 1.36, -.08); for (const x of SD) l.add(plate(mir([[0, 0], [.8, .15], [.95, -1.9], [.5, -2.5], [0, -2.2]], x), .24, .06), main, 0, -1.9, 1.42, 0, x * .3); arm(q, l); }
  });
}
const G0 = RM.Giant, C0 = RM.Combo, sub = (p, b) => { const g = b.to(group(p)); g.visible = false; return g; };
RM.Giant = class extends G0 { constructor(id, team, looks) { RM.bare = 1; super(id, team, looks); RM.bare = 0; const { main, trim } = this.mats, k = GF[id] ? id : 'mix', b = new Build(); wipe(this.headArmor); bigFace(b, k, { m: main, s: trim, eye: this.eye, g: this.gems, sir: this.gems }); b.to(this.headArmor); this.headArmor.visible = false; const head = this.headArmor; giantGear(this, k, main, trim, this.gems, (p, q) => this.armor.push(sub(p, q))); this.headArmor = head; this.update(0); } };
if (C0) RM.Combo = class extends C0 { constructor(id, looks) { RM.bare = 1; super(id, looks); RM.bare = 0; giantGear(this, this.style, this.m.main, this.m.trim, this.gems, (p, q) => this.armor.push(sub(p, q))); this.update(0); } };
Object.assign(RM, { ST, bigFace });
})();
