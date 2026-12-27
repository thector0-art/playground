// 새 친구들: 변신 로봇 열두 대와, 자리에 직접 끼워 만드는 합체 로봇 넷
(() => {
const { T, MAT: A, Build, DEFS, HEADS, HEAD0, TOPS, HEADX, TOPT, std, paint, shapeGeo, lerp, ease } = RM, PI = Math.PI;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), E = (x = 0, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
const RAIN = [0xff5a4d, 0xffa51f, 0xffe14d, 0x39c06a, 0x3fa9f5, 0x8b5cf0];
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c % 28 ? a : b); };
const plate = (pts, d, r = .03) => new T.ExtrudeGeometry(new T.Shape(pts.map(q => new T.Vector2(q[0], q[1]))), { depth: d, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelOffset: -r, bevelSegments: 2, curveSegments: 10 });
const arc = (r, w, a0 = 0, a = PI, seg = 30) => { const g = new T.TorusGeometry(r, w, 10, seg, a); g.rotateZ(a0); return g; };
const moonShape = (r, d) => { const s = new T.Shape(); s.absarc(0, 0, r, -PI * .62, PI * .62, false); s.absarc(r * .42, 0, r * .86, PI * .62, -PI * .62, true); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: r * .05, bevelThickness: r * .05, bevelSegments: 2, curveSegments: 24 }).rotateY(PI); };

// ================= 로봇 열두 대 =================
// hi: 이름을 새로 지어도 인사말이 바뀌도록 함수로 둔다
const NEW = {
  allok:    { name: '알록이', car: '무지개차', pol: 1, main: 0x3d55c9, sub: 0xfff3cf, num: '7', eye: 0xffe14d, siren: [0xff5a4d, 0x39c06a], colors: { wheels: 0xffc62b }, top: 'rainbow', head: 'arch', size: 1.04, hi: n => `안녕! 나는 무지개 방패를 든 ${n}! 내 뒤에 숨어!` },
  haetsal:  { name: '햇살기사', car: '햇님차', pol: 1, main: 0xe0982f, sub: 0x155e6b, num: '1', eye: 0x7dffea, siren: [0xffd21f, 0xffd21f], colors: { wheels: 0x155e6b }, top: 'sunsword', head: 'sunray', size: 1.04, hi: n => `안녕! 나는 햇살 칼을 든 ${n}! 어두운 곳을 밝혀 줄게!` },
  dalbam:   { name: '달밤이', car: '달님차', rd: 1, main: 0x8e2f6d, sub: 0xf6e2a6, num: '9', eye: 0xffe9a0, siren: [0xffe9a0, 0xffe9a0], colors: { wheels: 0xf6e2a6 }, top: 'cape', head: 'moonhat', size: 1, hi: n => `안녕! 나는 망토를 두른 마법사 ${n}! 수리수리 얍!` },
  kkambak:  { name: '깜빡이', car: '등대차', main: 0x34708f, sub: 0xfff0d6, num: '5', eye: 0xffe9a0, siren: [0xffe14d, 0xffe14d], colors: { wheels: 0xff7a5c }, top: 'tower', head: 'lantern', size: .98, hi: n => `안녕! 나는 등대 로봇 ${n}! 깜빡깜빡, 길을 비춰 줄게!` },
  ttallang: { name: '딸랑이', car: '방울차', rd: 1, main: 0xb7c23a, sub: 0x5a3a7e, num: '2', eye: 0xffb648, siren: [0xffa31a, 0xffa31a], colors: { wheels: 0x5a3a7e }, top: 'bell', head: 'chime', size: .94, hi: n => `안녕! 나는 방울 로봇 ${n}! 딸랑딸랑, 위험하면 알려 줄게!` },
  dolgae:   { name: '돌개', car: '헬기차', rd: 1, main: 0x8fd6b4, sub: 0xc8463a, num: '4', eye: 0xffe14d, siren: [0xff5a4d, 0xff5a4d], colors: { wheels: 0xc8463a }, top: 'rotor', head: 'propel', size: .98, hi: n => `안녕! 나는 하늘을 나는 ${n}! 빙글빙글 떠올라 볼까?` },
  bingle:   { name: '빙글이', car: '레미콘차', form: 'claw', main: 0xa84f3c, sub: 0xf7e6c8, num: '3', eye: 0x7dffea, siren: [0xffa31a, 0xffa31a], colors: { wheels: 0xf7e6c8 }, top: 'mixer', head: 'potlid', size: 1.12, hi: n => `안녕! 나는 튼튼한 ${n}! 빙글빙글 섞어서 다리를 만들어 줄게!` },
  sseuksak: { name: '쓱싹이', car: '청소차', rd: 1, main: 0x6fb7e6, sub: 0x2c4a6e, num: '8', eye: 0xffffff, siren: [0x7dffea, 0x7dffea], colors: { wheels: 0x2c4a6e }, top: 'sweeper', head: 'brush', size: .96, hi: n => `안녕! 나는 깨끗한 게 좋은 ${n}! 쓱싹쓱싹 닦아 줄게!` },
  euracha:  { name: '으라차', car: '지게차', main: 0x5c7a3c, sub: 0xffb84d, num: '6', eye: 0xffb84d, siren: [0xffa31a, 0xffa31a], colors: { wheels: 0xffb84d }, top: 'lifter', head: 'visorcap', size: 1.1, hi: n => `안녕! 나는 힘이 센 ${n}! 무거운 짐은 나에게 맡겨!` },
  mongsil:  { name: '몽실이', car: '구름차', rd: 1, main: 0xe3ecf9, sub: 0x7fa8e0, num: '0', eye: 0x5fb8ff, siren: [0x9fd4ff, 0x9fd4ff], colors: { wheels: 0x7fa8e0 }, top: 'cloud', head: 'cloudy', size: .98, hi: n => `안녕! 나는 폭신폭신한 ${n}! 구름 위에서 쉬었다 가!` },
  jjirit:   { name: '찌릿이', car: '번개차', form: 'wheel', main: 0x3a3f52, sub: 0xffdf2e, num: '5', eye: 0xffdf2e, siren: [0xffdf2e, 0xffdf2e], colors: { wheels: 0xffdf2e }, top: 'coil', head: 'spark', size: 1, hi: n => `안녕! 나는 번개처럼 빠른 ${n}! 찌릿찌릿 달려갈게!` },
  sonsong:  { name: '송송이', car: '눈꽃차', form: 'quad', main: 0xbfe9f2, sub: 0x2f8fb5, num: '6', eye: 0x5fe3ff, siren: [0x7dffea, 0x7dffea], colors: { wheels: 0x2f8fb5 }, top: 'snowcan', head: 'snowy', size: 1, hi: n => `안녕! 나는 눈을 뿌리는 네 발 로봇 ${n}! 눈싸움 할래?` }
};
for (const id in NEW) { HEAD0[id] = NEW[id].head; HEADS.push(NEW[id].head); DEFS[id] = NEW[id]; }
Object.assign(TOPT, { rainbow: '무지개 방패', sunsword: '햇살 칼', cape: '별 망토', tower: '등대', bell: '커다란 방울', rotor: '프로펠러', mixer: '빙글 통', sweeper: '물통과 솔', lifter: '지게', cloud: '구름', coil: '번개 탑', snowcan: '눈 대포' });

// 등 장비가 매 순간 스스로 움직이게 한다
const live = (bot, fn) => { const up = bot.update; bot.update = dt => { up.call(bot, dt); if (bot.topK && bot.parts.top) fn(dt || 0, bot); }; };
// 로봇일 때는 손에 들고, 자동차일 때는 지붕에 얹는다
const M = new T.Matrix4(), M2 = new T.Matrix4(), P1 = V(), Q1 = new T.Quaternion(), S1 = V(), Qi = new T.Quaternion();
function held(bot, L, pos, rot) {
  const at = new T.Matrix4().compose(pos, rot, V(1, 1, 1));
  live(bot, () => { const a = bot.parts['arm' + L], e = a.userData.elbow, C = bot.topK.C, g = bot.parts.top, k = ease((bot.t - .04) / .5); a.updateMatrix(); e.updateMatrix(); M.multiplyMatrices(a.matrix, e.matrix); M2.multiplyMatrices(M, at).decompose(P1, Q1, S1); g.position.set(lerp(P1.x, C[0], k), lerp(P1.y, C[1], k) + Math.sin(PI * k) * 1.1, lerp(P1.z, C[2], k)); g.quaternion.slerpQuaternions(Q1, Qi, k); });
}
const back = (y = 1, z = -.95, cy = 1.26, cz = -.8) => ({ R: [0, y, z, -PI / 2], C: [0, cy, cz, 0] });
const sub = (g, x = 0, y = 0, z = 0) => { const q = new T.Group(); q.position.set(x, y, z); g.add(q); return q; };

Object.assign(TOPS, {
  // 둥근 무지개 방패: 앞이 +y
  rainbow(b) {
    b.cyl(A.dark, 0, -.02, 0, .98, .1, 'y', .9, 40).cyl(A.white, 0, .05, 0, .98, .06, 'y', 1.0, 40); RAIN.forEach((c, i) => b.add(arc(.9 - i * .115, .062, 0, PI * 2, 44).rotateX(PI / 2), std(c, .1, .35), 0, .09 + i * .018, 0));
    b.sph(this.core, 0, .2, 0, .2, 1, .5, 1).add(shapeGeo('heart', .13, .03).rotateX(-PI / 2), A.white, 0, .28, 0).box(A.metal, 0, -.14, 0, .2, .12, .7, .04); held(this, 'L', V(0, -.68, .62), E(PI / 2 - .12, 0, 0)); return { R: [0, 1, -.95, -PI / 2], C: [0, 1.24, -.72, 0] };
  },
  // 햇살 칼: 손잡이 z=-1.1, 끝이 +z
  sunsword(b) {
    const gold = std(0xffc94a, .85, .22), glow = std(0xfff3c4, .1, .25, { emissive: 0xffb52e, emissiveIntensity: .55 }); b.add(plate([[-.17, -.72], [.17, -.72], [.22, .9], [.1, 1.3], [0, 1.72], [-.1, 1.3], [-.22, .9]], .1, .04).rotateX(PI / 2), glow, 0, .05, 0).box(gold, 0, 0, .1, .08, .16, 1.5, .03);
    b.cyl(this.sub, 0, 0, -1.12, .075, .5, 'z').sph(gold, 0, 0, -1.4, .12).cyl(gold, 0, 0, -.8, .24, .16, 'y', .24, 28); for (let i = 0; i < 9; i++) { const a = i * PI * 2 / 9 + PI / 2; b.add(new T.ConeGeometry(.075, .3, 4), gold, Math.cos(a) * .34, 0, -.8 + Math.sin(a) * .34, PI / 2, 0, a === 0 ? 0 : a - PI / 2); } b.cyl(this.core, 0, .09, -.8, .13, .04);
    const tilt = 1.05; held(this, 'R', V(0, -1.46, 0).add(V(0, 0, 1.12).applyAxisAngle(V(1, 0, 0), -tilt)), E(-tilt, 0, 0)); return { R: [0, 1, -.95, -PI / 2], C: [0, 1.28, -.5, 0] };
  },
  // 별이 박힌 망토. 어깨가 +z, 자락이 -z
  cape(b, g) {
    const out = std(0x34245c, .05, .75, { side: T.DoubleSide }), lin = std(0xe9b84a, .1, .7, { side: T.DoubleSide }), n = 7; this.folds = []; b.box(this.mats.body, 0, .02, .82, 1.5, .26, .34, .1).sph(A.hazard, -.62, .14, .86, .12).sph(A.hazard, .62, .14, .86, .12);
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2), q = sub(g, x * .23, .05, .72), k = new Build(), w0 = .15, w1 = .27, h = 2.05 - Math.abs(x) * .05; k.add(plate([[-w0, 0], [w0, 0], [w1, -h], [0, -h - .16], [-w1, -h]], .035, .012).rotateX(PI / 2), i % 2 ? out : std(0x432f77, .05, .75), 0, 0, 0).add(plate([[-w1, -h + .2], [w1, -h + .2], [w1 + .01, -h - .01], [0, -h - .18], [-w1 - .01, -h - .01]], .045, .012).rotateX(PI / 2), lin, 0, .005, 0); if (i % 2) k.add(shapeGeo('star', .085, .02).rotateX(-PI / 2), A.hazard, 0, .03, -.5 - (i * 37 % 3) * .35); k.to(q); q.userData.x = x; this.folds.push(q); }
    const s = new Build(), gold = std(0xffd45e, .8, .25); s.cyl(A.wood, 0, 0, 0, .055, 2.5).add(moonShape(.36, .08), gold, .0, 1.5, -.04).sph(this.core, .02, 1.5, 0, .12); const wand = this.gun = s.to(new T.Group()); wand.position.set(.05, -1.42, .1); wand.rotation.x = -1.2; this.parts.armR.userData.elbow.add(wand);
    live(this, () => { const r = 1 - ease((this.t - .55) / .35), w = this.time; this.folds.forEach((q, i) => { const x = q.userData.x; q.rotation.set((-.1 - Math.sin(w * 2.1 + i * .8) * .07 - (this.moving && r > .5 ? .5 : 0)) * r, -x * .1 * r, 0); q.scale.set(lerp(.9, 1.12, r), 1, lerp(.72, 1.18, r)); }); });
    return { R: [0, .95, -.78, -PI / 2], C: [0, 1.24, -.55, 0] };
  },
  tower(b, g) {
    const red = this.mats.wheels; b.cyl(A.dark, 0, .02, -.1, .62, .16, 'y', .68, 30); for (let i = 0; i < 4; i++) b.cyl(i % 2 ? red : A.white, 0, .2 + i * .22, -.1, .42 - i * .035, .22, 'y', .455 - i * .035, 28); b.cyl(A.dark, 0, .98, -.1, .46, .07, 'y', .46, 28);
    for (let i = 0; i < 6; i++) b.cyl(A.chrome, Math.cos(i * PI / 3) * .3, 1.16, -.1 + Math.sin(i * PI / 3) * .3, .02, .34, 'y', .02, 8); b.add(new T.ConeGeometry(.42, .34, 28), red, 0, 1.5, -.1).sph(A.hazard, 0, 1.7, -.1, .07);
    const l = sub(g, 0, 1.16, -.1), q = new Build(); q.sph(this.sir[0], 0, 0, 0, .2).cyl(A.lamp, 0, 0, .19, .13, .1, 'z').cyl(A.lamp, 0, 0, -.19, .13, .1, 'z').to(l); live(this, dt => { l.rotation.y += dt * 1.8; }); return back(.72, -.92, 1.22, -.62);
  },
  bell(b, g) {
    const gold = std(0xf3b63a, .8, .24); for (const x of [-1, 1]) b.box(A.dark, x * .72, .42, 0, .14, .98, .26, .04); b.box(A.dark, 0, .92, 0, 1.6, .14, .3, .05).box(A.dark, 0, -.02, 0, 1.6, .12, 1.1, .05).add(shapeGeo('star', .16, .05), this.mats.wheels, 0, 1.1, 0);
    const s = sub(g, 0, .84, 0), q = new Build(), L = new T.LatheGeometry([[0, 0], [.16, -.02], [.27, -.14], [.32, -.4], [.4, -.58], [.5, -.68], [.44, -.7], [.28, -.42], [0, -.16]].map(p => new T.Vector2(p[0], p[1])).reverse(), 32); q.add(L, gold).cyl(A.chrome, 0, .02, 0, .07, .1).sph(A.dark, 0, -.72, 0, .12).add(arc(.42, .028, 0, PI * 2).rotateX(PI / 2), this.mats.wheels, 0, -.56, 0).to(s); live(this, () => { s.rotation.x = Math.sin(this.time * 4) * (this.sirenOn > 0 ? .5 : this.moving ? .25 : .08); }); return back(.7, -1.0, 1.2, -.7);
  },
  rotor(b, g) {
    b.box(this.mats.body, 0, .06, -.1, .9, .34, 1.2, .14).cyl(A.metal, 0, .36, 0, .09, .4).cyl(this.mats.body, 0, .16, -1.15, .13, 1.2, 'z', .07).box(this.sub, 0, .42, -1.72, .07, .6, .36, .03, .3).box(this.sub, 0, .16, -1.6, .8, .06, .24, .025);
    const r = sub(g, 0, .58, 0), q = new Build(); q.cyl(A.dark, 0, 0, 0, .17, .14).sph(A.hazard, 0, .08, 0, .11); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4; q.box(this.sub, Math.cos(a) * .78, .02, -Math.sin(a) * .78, 1.3, .04, .2, .018, .12, a).box(A.hazard, Math.cos(a) * 1.36, .025, -Math.sin(a) * 1.36, .18, .045, .2, .018, .12, a); } q.to(r);
    const t = sub(g, .09, .5, -1.76), u = new Build(); for (let i = 0; i < 3; i++) u.box(A.dark, 0, 0, 0, .03, .5, .07, .012, i * PI / 3); u.to(t); live(this, dt => { const v = this.moving ? 17 : this.power ? 3.2 : 0; r.rotation.y += dt * v; t.rotation.x += dt * v * 1.3; }); return back(.72, -.95, 1.22, -.5);
  },
  mixer(b, g) {
    b.box(A.dark, 0, -.02, 0, 1.1, .2, 1.9, .06).box(A.metal, 0, .3, .82, .7, .6, .16, .05).box(A.metal, 0, .5, -.86, .9, .16, .14, .05); for (const x of [-.4, .4]) b.box(A.metal, x, .2, -.86, .12, .5, .14, .03); const d = sub(g, 0, .66, 0); d.rotation.x = .16;
    const s = sub(d), q = new Build(), L = new T.LatheGeometry([[0, -1.05], [.24, -1.02], [.34, -.86], [.62, -.25], [.66, .15], [.52, .6], [.3, .84], [0, .88]].map(p => new T.Vector2(p[0], p[1])), 30); L.rotateX(PI / 2); q.add(L, this.sub).cyl(A.dark, 0, 0, -1.02, .25, .1, 'z', .29); for (let i = 0; i < 26; i++) { const u = i / 25, z = -.8 + u * 1.45, r = z < .1 ? lerp(.38, .67, (z + .8) / .9) : lerp(.67, .48, (z - .1) / .55), a = u * PI * 3.2; for (const o of [0, PI]) q.box(this.mats.body, Math.cos(a + o) * r, Math.sin(a + o) * r, z, .2, .08, .13, .03, 0, 0, a + o + PI / 2); } q.to(s);
    live(this, dt => { s.rotation.z += dt * (this.power ? 1.5 : 0) * (this.moving ? 2 : 1); }); return back(.95, -.95, 1.28, -.8);
  },
  sweeper(b, g) {
    b.box(A.dark, 0, -.04, 0, 1.4, .16, 1.7, .05).cyl(A.white, 0, .36, -.02, .46, 1.4, 'z', .46, 32).cyl(this.sub, 0, .36, .5, .475, .12, 'z', .475, 32).cyl(this.sub, 0, .36, -.5, .475, .12, 'z', .475, 32).cyl(A.dark, 0, .86, 0, .14, .12); for (let i = 0; i < 3; i++) b.sph(std(0xbfeeff, .1, .15), -.2 + i * .22, .92 + (i % 2) * .14, -.1, .12 + (i % 2) * .04);
    this.spin2 = []; for (const x of [-1, 1]) { const r = sub(this.nose, x * .62, -.1, 1.02), q = new Build(); q.cyl(this.sub, 0, .05, 0, .2, .12); for (let i = 0; i < 14; i++) { const a = i * PI / 7; q.box(i % 2 ? A.hazard : A.white, Math.cos(a) * .24, -.06, Math.sin(a) * .24, .2, .16, .07, .02, 0, -a, -.35); } q.to(r); this.spin2.push([r, x]); }
    live(this, dt => { this.spin2.forEach(([r, x]) => { r.rotation.y += dt * x * (this.moving ? 9 : 1.2); }); }); return back(.95, -.98, 1.26, -.75);
  },
  lifter(b, g) {
    for (const x of [-.55, .55]) { b.box(A.dark, x, .45, .62, .14, 1.4, .14, .03).box(A.dark, x, .45, -.72, .14, 1.4, .14, .03); } b.box(this.mats.body, 0, 1.16, -.05, 1.36, .12, 1.6, .05).box(this.sub, 0, 1.25, -.05, .5, .07, 1.2, .03).box(A.wood, 0, .28, -.1, .9, .56, .9, .05).box(A.hazard, 0, .3, .36, .5, .12, .03, .01).box(A.dark, 0, -.1, -.05, 1.3, .12, 1.6, .04);
    const f = this.forks = sub(this.nose, 0, .1, .8), q = new Build(); for (const x of [-.42, .42]) q.box(A.metal, x, -.06, .5, .24, .09, 1.15, .03).box(A.metal, x, .38, -.04, .24, .96, .09, .03).box(A.dark, x * 1.9, .55, -.1, .12, 1.5, .12, .03); q.box(A.dark, 0, .56, -.06, 1.2, .14, .08, .03).box(A.hazard, 0, .16, -.06, 1.2, .14, .08, .03).to(f); live(this, () => { const c = ease((this.t - .62) / .3); f.rotation.x = lerp(-PI / 2, 0, c); f.position.set(0, lerp(.02, .1, c), lerp(.7, .8, c)); f.scale.set(1, lerp(.55, 1, c), lerp(.62, 1, c)); }); return back(.9, -.95, 1.26, -.72);
  },
  cloud(b, g) {
    const w = std(0xffffff, 0, .75), s = std(0xdbe8fb, 0, .8), q = sub(g, 0, .3, 0), k = new Build(); b.box(this.sub, 0, -.02, 0, 1.1, .16, 1.4, .06); for (const [x, y, z, r, m] of [[0, .22, .1, .55, w], [-.52, .1, .25, .42, w], [.54, .1, .15, .44, w], [-.3, .16, -.45, .45, w], [.34, .2, -.5, .42, w], [0, .02, -.85, .36, s], [0, .0, .68, .34, s], [-.7, -.04, -.2, .32, s], [.72, -.04, -.25, .32, s]]) k.sph(m, x, y, z, r); k.to(q);
    for (let i = 0; i < 3; i++) b.add(arc(.3 - i * .06, .03), std(RAIN[i * 2], 0, .4), .62, .78, -.3); live(this, () => { q.scale.setScalar(1 + Math.sin(this.time * 1.6) * .025); }); return back(.85, -1.02, 1.24, -.72);
  },
  coil(b, g) {
    b.box(A.dark, 0, 0, 0, 1.1, .2, 1.4, .07); for (let i = 0; i < 5; i++) b.add(arc(.42 - i * .06, .06, 0, PI * 2).rotateX(PI / 2), i % 2 ? A.dark : this.sub, 0, .2 + i * .17, 0); b.cyl(A.metal, 0, .55, 0, .11, .9).sph(this.core, 0, 1.12, 0, .2);
    const z = [[.12, .5], [-.2, -.02], [.02, -.02], [-.12, -.5], [.22, .1], [0, .1]]; for (const x of [-1, 1]) b.add(plate(z, .08, .02).scale(1.25, 1.25, 1), this.sub, x * .74, .52, -.04, 0, 0, -x * .25); const r = sub(g, 0, 1.12, 0), q = new Build(); for (let i = 0; i < 3; i++) q.add(arc(.32, .016, 0, PI * 1.3, 16).rotateX(i * PI / 3), this.core); q.to(r); live(this, dt => { r.rotation.y += dt * 4; r.rotation.z += dt * 2.6; r.scale.setScalar(.85 + Math.random() * .25); }); return back(.78, -.98, 1.22, -.72);
  },
  snowcan(b, g) {
    b.box(this.mats.body, 0, 0, 0, 1.1, .24, 1.4, .1).cyl(A.dark, 0, .24, -.1, .3, .3); const c = sub(g, 0, .56, -.1), q = new Build(); q.cyl(this.sub, 0, 0, .1, .4, 1.0, 'z', .32, 30).cyl(A.white, 0, 0, .62, .46, .14, 'z', .46, 30).cyl(A.dark, 0, 0, .68, .35, .08, 'z').sph(this.sub, 0, 0, -.4, .33); for (let i = 0; i < 6; i++) { const a = i * PI / 3; q.box(A.white, Math.cos(a) * .15, Math.sin(a) * .15, .74, .3, .05, .03, .012, 0, 0, a).box(A.white, Math.cos(a) * .24, Math.sin(a) * .24, .74, .05, .15, .03, .012, 0, 0, a); } q.to(c); c.rotation.x = -.25;
    for (const [x, z] of [[-.42, -.55], [.42, -.55], [0, -.6]]) b.sph(A.white, x, .26, z, .22); live(this, () => { c.rotation.y = Math.sin(this.time * 1.1) * .22; }); return back(.95, -.95, 1.24, -.7);
  }
});

// ================= 머리 열둘 =================
const smile = (b, m, y = .27, z = .36, r = .12) => { const g = new T.TorusGeometry(r, .022, 8, 20, PI * .8); g.rotateZ(PI * 1.1); b.add(g, m, 0, y, z); };
Object.assign(HEADX, {
  arch(b, m, s) { RAIN.slice(0, 5).forEach((c, i) => b.add(arc(.52 - i * .062, .036), std(c, .1, .4), 0, .62, .05 - i * .012)); for (const x of [-1, 1]) for (let i = 0; i < 2; i++) b.sph(A.white, x * (.42 + i * .12), .66 - i * .03, .08, .14 - i * .02); },
  sunray(b, m, s) { const gold = std(0xffc94a, .85, .22); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; b.add(new T.ConeGeometry(.085, i === 3 ? .56 : .4, 4), gold, Math.sin(a) * .5, .62 + Math.cos(a) * .36, -.06, 0, 0, -a); } b.cyl(gold, 0, .74, .26, .15, .08, 'z').cyl(this.core, 0, .74, .31, .09, .03, 'z').box(s, 0, .14, .34, .46, .1, .12, .04); for (const x of [-1, 1]) b.box(s, x * .4, .3, .2, .08, .42, .34, .03, 0, 0, x * .06); },
  moonhat(b, m, s) { const v = std(0x34245c, .05, .7), gold = std(0xffd45e, .8, .25), brim = new T.CylinderGeometry(.66, .7, .06, 36); b.add(brim, v, 0, .74, -.02).cyl(gold, 0, .82, -.02, .41, .1, 'y', .43, 30).cyl(v, 0, 1.06, -.04, .26, .42, 'y', .4, 30).sph(v, 0, 1.3, -.08, .27, 1, .8, 1).sph(v, .16, 1.46, -.16, .17).sph(v, .32, 1.44, -.2, .11).add(moonShape(.16, .04), gold, .46, 1.32, -.2).add(shapeGeo('star', .09, .02), gold, 0, 1.06, .34, -.3); },
  lantern(b, m, s) { const c = this.mats.wheels; b.cyl(A.dark, 0, .76, -.04, .44, .07, 'y', .46, 28); for (let i = 0; i < 6; i++) b.cyl(A.chrome, Math.cos(i * PI / 3) * .3, .95, -.04 + Math.sin(i * PI / 3) * .3, .022, .32, 'y', .022, 8); b.sph(this.sir[0], 0, .95, -.04, .2).add(new T.ConeGeometry(.44, .32, 28), c, 0, 1.26, -.04).sph(A.hazard, 0, 1.45, -.04, .07); },
  chime(b, m, s) { const gold = std(0xf3b63a, .8, .24); b.sph(s, 0, .64, -.06, .45, 1, .6, 1.02); for (const x of [-1, 1]) b.box(A.dark, x * .3, .95, -.04, .06, .3, .06, .02, 0, 0, -x * .5).sph(gold, x * .42, 1.12, -.04, .17).box(A.dark, x * .42, 1.08, .11, .2, .03, .05, .01).sph(A.dark, x * .42, 1.03, .1, .035); b.sph(gold, 0, .08, .36, .13).box(A.dark, 0, .06, .47, .15, .025, .04, .01); },
  propel(b, m, s) { b.sph(s, 0, .62, -.05, .46, 1, .66, 1.02).cyl(A.metal, 0, 1.0, -.05, .04, .2); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; b.box(A.hazard, Math.cos(a) * .24, 1.1, -.05 - Math.sin(a) * .24, .44, .035, .12, .015, .2, a); } b.sph(A.white, 0, 1.13, -.05, .07); for (const x of [-1, 1]) b.cyl(A.dark, x * .46, .42, -.02, .2, .12, 'x').cyl(s, x * .53, .42, -.02, .13, .05, 'x'); b.cyl(A.dark, -.36, .2, .3, .018, .3, 'z').sph(A.dark, -.2, .18, .46, .05); },
  potlid(b, m, s) { b.cyl(s, 0, .76, -.02, .5, .1, 'y', .52, 30).sph(s, 0, .78, -.02, .46, 1, .5, 1).cyl(A.dark, 0, 1.04, -.02, .07, .1).sph(m, 0, 1.13, -.02, .12); for (const x of [-1, 1]) b.add(arc(.1, .035, x > 0 ? -PI / 2 : PI / 2), A.dark, x * .5, .78, -.02); for (const x of [-1, 1]) b.box(A.dark, x * .16, .62, .36, .22, .06, .06, .02, 0, 0, x * .3); },
  brush(b, m, s) { const w = std(0xfff4d0, 0, .9); b.box(s, 0, .78, -.05, .3, .1, .78, .04); for (let z = 0; z < 6; z++) for (const x of [-1, 0, 1]) b.cyl((z + x) % 2 ? w : A.hazard, x * .1, .98, .26 - z * .125, .045, .34 - Math.abs(z - 2) * .03, 'y', .05, 8); for (const x of [-1, 1]) b.sph(std(0xbfeeff, .1, .12), x * .46, .68, .06, .13).sph(std(0xe6fbff, .1, .12), x * .56, .82, .02, .08); },
  visorcap(b, m, s) { b.sph(s, 0, .7, -.05, .46, 1, .62, 1).box(s, 0, .72, .4, .72, .07, .34, .03, .1).box(A.dark, 0, .8, .39, .3, .12, .05, .03).box(A.lamp, 0, .8, .42, .22, .07, .03, .015); for (const x of [-1, 1]) b.box(A.dark, x * .42, .98, -.1, .06, .5, .06, .02).box(A.hazard, x * .42, 1.24, -.1, .12, .07, .12, .02); b.box(A.dark, 0, 1.2, -.1, .9, .06, .06, .02); },
  cloudy(b, m, s) { const w = std(0xffffff, 0, .75); for (const [x, y, z, r] of [[0, .92, -.05, .33], [-.3, .84, .02, .25], [.3, .84, .02, .25], [-.46, .64, -.08, .2], [.46, .64, -.08, .2], [0, .82, -.32, .3], [0, .8, .22, .2]]) b.sph(w, x, y, z, r); for (const x of [-1, 1]) b.sph(std(0xffb3c4, 0, .8), x * .27, .33, .355, .06, 1, .7, .3); b.sph(std(0x5fb8ff, .1, .2), .5, .36, .06, .07, 1, 1.4, 1); },
  spark(b, m, s) { const z = [[.1, .34], [-.16, .0], [.02, .0], [-.1, -.34], [.18, .06], [0, .06]]; for (const x of [-1, 1]) b.add(plate(z.map(q => [q[0] * x, q[1]]), .07, .02).scale(1.3, 1.3, 1), s, x * .46, .84, -.06, 0, 0, -x * .35); b.box(s, 0, .74, .06, .14, .1, .62, .04).add(plate(z, .05, .015).scale(.5, .5, 1), s, 0, .72, .27); for (const x of [-1, 1]) b.box(s, x * .24, .62, .34, .24, .05, .05, .02, 0, 0, x * .35); },
  snowy(b, m, s) { const w = std(0xffffff, 0, .9); b.sph(w, 0, .3, .36, .26, 1.1, .8, .8).sph(A.dark, 0, .38, .57, .065, 1.2, .8, .7); smile(b, A.dark, .27, .57, .08); for (const x of [-1, 1]) b.sph(m, x * .33, .84, -.04, .17).sph(s, x * .33, .84, .06, .09, 1, 1, .5).sph(w, x * .46, .4, -.02, .19, .7, 1, 1); b.add(arc(.47, .045), s, 0, .4, -.02); for (let i = 0; i < 3; i++) b.box(w, 0, .76, .27, .34, .05, .04, .015, 0, 0, i * PI / 3); }
});

// ================= 합체 로봇 =================
// seats: 자동차가 앉는 자리. p 붙는 곳, pos/rot/s 놓이는 모습, mod 한꺼번에 끼우는 묶음
const UP = -PI / 2, DN = PI / 2, body = (k, o) => ({ k, p: 'body', pos: [0, 1.85, 1.05], rot: UP, s: 1.12, name: '몸통', at: [0, 2.5, 2.4], ...o });
const armS = (k, sd, o) => ({ k, p: sd < 0 ? 'armL' : 'armR', pos: [0, -1.85, -.85], rot: DN, s: .84, name: sd < 0 ? '왼팔' : '오른팔', at: [0, -2, .6], ...o });
const legS = (k, sd, o) => ({ k, p: sd < 0 ? 'legL' : 'legR', pos: [0, -1.95, -1.0], rot: DN, s: .98, name: sd < 0 ? '왼다리' : '오른다리', at: [0, -2.4, .8], ...o });
const SKY = m => [body('haetsal', { mod: m }), armS('allok', -1, { mod: m }), armS('jjirit', 1, { mod: m }), legS('mongsil', -1, { mod: m }), legS('sonsong', 1, { mod: m }), { k: 'dalbam', p: 'body', pos: [0, 2.0, -1.0], rot: UP, ry: PI, s: .92, name: '등', at: [0, 5.2, -1.2], mod: m }];
const COMBO = {
  beacon:  { name: '등대대장', L: 5.05, gs: .5, ss: .66, main: 0x34708f, trim: 0xff7a5c, deep: 0x4a3568, cols: [0xffe14d, 0xb7c23a], seats: [body('kkambak'), { k: 'ttallang', p: 'hip', pos: [0, -1.95, -1.0], rot: DN, s: 1, name: '다리', at: [0, -2.4, 1] }], hi: n => `둘이 모여 하나! 나는 ${n}! 깜빡깜빡, 딸랑딸랑!` },
  builder: { name: '뚝딱대왕', L: 5.05, gs: .54, ss: .7, main: 0xa84f3c, trim: 0xffb84d, deep: 0x2f3d2a, cols: [0xf7e6c8, 0x6fb7e6, 0x8fd6b4, 0xffb84d], seats: [body('bingle'), armS('sseuksak', -1), armS('dolgae', 1), { k: 'euracha', p: 'hip', pos: [0, -1.95, -1.0], rot: DN, s: 1, name: '다리', at: [0, -2.4, 1] }], hi: n => `넷이 모여 하나! 나는 ${n}! 무엇이든 뚝딱 고쳐요!` },
  sky:     { name: '하늘대왕', L: 5.05, gs: .54, ss: .7, main: 0x3d55c9, trim: 0xffc94a, deep: 0x34245c, cols: RAIN, seats: SKY(), hi: n => `여섯이 모여 하나! 나는 ${n}! 하늘을 지켜요!` },
  mega:    { name: '온세상대왕', L: 6.5, gs: .5, ss: .68, big: 1, main: 0x155e6b, trim: 0xffc94a, deep: 0x2a2350, cols: RAIN, view: { goDist: 17.5, goTy: 3.5 }, hi: n => `열두 친구가 모두 하나! 나는 ${n}! 온 세상을 지켜요!`,
    seats: [...SKY('sky'), armS('sseuksak', -1, { mod: 'builder', pos: [0, -5.55, -.9], s: .92 }), armS('dolgae', 1, { mod: 'builder', pos: [0, -5.55, -.9], s: .92 }), { k: 'bingle', p: 'legL', pos: [-.35, -6.5, .5], rot: 0, s: 1.12, mod: 'builder', name: '왼발' }, { k: 'euracha', p: 'legR', pos: [.35, -6.5, .5], rot: 0, s: 1.12, mod: 'builder', name: '오른발' }, { k: 'kkambak', p: 'body', pos: [-2.75, 5.2, -.7], rot: UP, s: .66, mod: 'beacon', name: '왼 어깨' }, { k: 'ttallang', p: 'body', pos: [2.75, 5.2, -.7], rot: UP, s: .66, mod: 'beacon', name: '오른 어깨' }],
    mods: { sky: { name: '몸통', p: 'body', at: [0, 2.6, 2.4] }, builder: { name: '손과 발', p: 'legR', at: [.4, -5.2, 3] }, beacon: { name: '어깨', p: 'body', at: [2.75, 6.2, 1] } } }
};
for (const id in COMBO) DEFS[id] = { name: COMBO[id].name, size: 1.3, hi: COMBO[id].hi };

class Combo {
  constructor(id, looks = {}) {
    const F = this.cfg = COMBO[id]; Object.assign(this, { id, giant: true, combo: true, t: 0, pose: {}, cur: {}, time: 0, power: 0, sirenOn: 0, root: new T.Group(), hip: new T.Group(), armor: [], on: {}, seats: [], mats: {}, gs: F.gs, ss: F.ss, view: F.view, L: F.L }); this.root.add(this.hip);
    const main = paint(F.main), trim = paint(F.trim), deep = std(F.deep, .55, .42), H = this.hip, B = this.torso = sub(H), wide = F.big ? 1.45 : 1.22; this.m = { main, trim, deep };
    this.eye = std(0x222831, 0, .25, { emissive: 0xffe9a0, emissiveIntensity: .02 }); this.gems = F.cols.map(c => std(c, .1, .22, { emissive: c, emissiveIntensity: .1 }));
    this.pivot = { hip: H, body: B, armL: sub(B, -2.5, 3.55, 0), armR: sub(B, 2.5, 3.55, 0), legL: sub(H, -wide, 0, 0), legR: sub(H, wide, 0, 0) };
    this.seats = F.seats.map(q => { const m = sub(this.pivot[q.p], ...q.pos); m.rotation.set(q.rot, q.ry || 0, 0, 'YXZ'); const c = RM.make(q.k, looks[q.k] || {}); c.t = 1; c.update(0); c.root.scale.setScalar(q.s); if (c.forks && q.p === 'hip') c.forks.visible = false; return { ...q, m, car: c }; });
    this.cars = Object.fromEntries(this.seats.map(q => [q.k, q.car])); this.style = F.big ? 'mega' : id; this.dress(); this.update(0);
  }
  arm(p, b, head) { const g = b.to(sub(p)); g.visible = false; this.armor.push(g); if (head) this.headArmor = g; return g; }
  dress() {
    const { main, trim, deep } = this.m, G = this.gems, P = this.pivot, B = P.body, H = P.hip, k = this.style, big = k === 'mega', n = G.length, pair = k === 'beacon' || k === 'builder';
    // 가슴판
    { const b = new Build(); b.prism(main, [[1.0, .7], [1.75, 1.7], [1.8, 3.2], [1.3, 4.0], [.9, 4.0]], 0, 3.1, .16).box(deep, 0, .7, 1.05, 1.9, 1.05, .5, .14).box(deep, 0, 3.9, -.1, 1.6, .5, 1.5, .15).cyl(A.joint, 0, 4.2, 0, .42, .5); for (let i = 0; i < 3; i++) b.box(trim, 0, .4 + i * .3, 1.33, 1.5 - i * .14, .13, .08, .04);
      if (k === 'beacon') { b.cyl(A.dark, 0, 2.45, 1.86, .86, .14, 'z', .92, 40).cyl(A.lamp, 0, 2.45, 1.94, .6, .1, 'z', .6, 36).add(shapeGeo('star', .34, .08), G[0], 0, 2.45, 2.02); for (let i = 0; i < 10; i++) { const a = i * PI / 5; b.box(trim, Math.cos(a) * .76, 2.45 + Math.sin(a) * .76, 1.96, .22, .1, .08, .03, 0, 0, a); } }
      if (k === 'builder') { for (let i = 0; i < 10; i++) { const a = i * PI / 5; b.box(trim, Math.cos(a) * .92, 2.45 + Math.sin(a) * .92, 1.88, .34, .3, .2, .05, 0, 0, a); } b.cyl(trim, 0, 2.45, 1.88, .86, .2, 'z', .86, 40).cyl(deep, 0, 2.45, 1.96, .6, .12, 'z', .6, 36); G.forEach((m, i) => { const a = PI / 4 + i * PI / 2; b.sph(m, Math.cos(a) * .34, 2.45 + Math.sin(a) * .34, 2.03, .19, 1, 1, .5); }); }
      if (k === 'sky' || big) { for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.add(new T.ConeGeometry(.15, .5, 4), trim, Math.cos(a) * .98, 2.45 + Math.sin(a) * .98, 1.9, 0, 0, a - PI / 2); } b.cyl(trim, 0, 2.45, 1.9, .86, .16, 'z', .86, 40).cyl(deep, 0, 2.45, 1.97, .72, .1, 'z', .72, 40); G.forEach((m, i) => { const a = PI / 2 - i * PI * 2 / n; b.sph(m, Math.cos(a) * .5, 2.45 + Math.sin(a) * .5, 2.04, .15, 1, 1, .6); }); b.add(shapeGeo(big ? 'heart' : 'star', .24, .08), this.eye, 0, 2.45, 2.03); }
      this.arm(B, b); }
    // 허리
    { const b = new Build(); b.box(deep, 0, 0, 0, big ? 3.4 : 3.0, .7, 1.7, .2).box(trim, 0, .1, .85, 2.6, .36, .25, .1); for (const x of [-1, 1]) b.cyl(A.chrome, x * (big ? 1.75 : 1.55), 0, 0, .42, .24, 'x').box(main, x * 1.15, -.25, .95, .85, .8, .2, .08, -.15, 0, x * .08); b.prism(main, [[.8, .35], [1.15, .2], [1.05, -.75], [.75, -.75]], 0, .8, .08).sph(G[0], 0, .08, 1.02, .18, 1, 1, .5); this.arm(H, b); }
    for (const [nA, sd] of [['armL', -1], ['armR', 1]]) {
      const p = P[nA], b = new Build(), i = sd < 0 ? 0 : n - 1;
      if (k === 'beacon') { b.cyl(trim, 0, .3, 0, .95, .5, 'y', 1.1, 32).cyl(A.dark, 0, .6, 0, .86, .1, 'y', .86, 32).sph(A.lamp, 0, .95, 0, .4).add(new T.ConeGeometry(.82, .5, 32), main, 0, 1.45, 0).sph(trim, 0, 1.75, 0, .13); for (let q = 0; q < 6; q++) b.cyl(A.chrome, Math.cos(q * PI / 3) * .62, .92, Math.sin(q * PI / 3) * .62, .04, .6, 'y', .04, 8); }
      else if (k === 'builder') { b.cyl(trim, sd * .15, .25, 0, .92, 1.7, 'x', .92, 32).cyl(deep, sd * 1.02, .25, 0, .66, .1, 'x', .66, 30).cyl(G[sd < 0 ? 1 : 2], sd * 1.08, .25, 0, .4, .1, 'x'); for (let q = 0; q < 12; q++) b.box(q % 2 ? A.dark : A.hazard, sd * -.55, .25 + Math.cos(q * PI / 6) * .92, Math.sin(q * PI / 6) * .92, .22, .1, .46, .03, q * PI / 6); }
      else if (!big) { const w = std(0xffffff, 0, .7); for (const [x, y, z, r] of [[0, .3, 0, .82], [.62, .15, .2, .56], [.35, .75, -.1, .56], [-.3, .72, .25, .48], [.4, .2, -.55, .5]]) b.sph(w, sd * x, y, z, r); b.add(arc(.9, .07), G[0], sd * .25, .8, .1).add(arc(.75, .07), G[2], sd * .25, .8, .1).add(arc(.6, .07), G[4], sd * .25, .8, .1); }
      else { b.box(main, sd * .15, .3, 0, 2.0, 1.2, 2.0, .3).box(trim, sd * .5, .95, 0, 1.3, .22, 2.1, .1).cyl(G[i], sd * 1.18, .3, 0, .42, .16, 'x'); for (let q = 0; q < 3; q++) b.add(new T.ConeGeometry(.2, .9, 4), trim, sd * 1.15, .8 + q * .05, -.6 + q * .6, 0, 0, -sd * .7); }
      b.cyl(A.joint, -sd * .95, 0, 0, .45, .7, 'x'); this.arm(p, b);
      if (k === 'beacon') { const u = new Build(); u.cyl(A.joint, 0, -.8, 0, .4, 1.0).cyl(main, 0, -1.5, 0, .55, .7, 'y', .62, 30).cyl(A.joint, 0, -2.0, 0, .3, .5); for (let q = 0; q < 4; q++) u.cyl(q % 2 ? trim : A.white, 0, -2.3 - q * .36, 0, .66 + q * .05, .36, 'y', .71 + q * .05, 32); this.arm(p, u); }
      const y0 = big ? -3.78 : 0, h = new Build(), y = big ? -7.35 : 0; if (big) { h.cyl(deep, 0, -3.75, 0, .7, .5, 'y', .85).cyl(A.joint, 0, -3.75, 0, .4, 2.0, 'x').box(trim, 0, -3.75, 0, 1.7, .3, 1.7, .1); this.arm(p, h); }
      const f = new Build(), q = big ? y + 3.72 : y0, s = big ? 1.12 : 1; f.cyl(deep, 0, -3.72 + q, 0, .85 * s, .4, 'y', .72 * s).box(k === 'beacon' ? main : trim, 0, -4.4 + q, 0, 1.25 * s, 1.0, 1.2 * s, .25); for (let t = 0; t < 4; t++) f.box(A.metal, 0, -4.82 + q, -.45 * s + t * .3 * s, 1.05 * s, .42, .27 * s, .1); f.box(A.metal, -sd * .6 * s, -4.45 + q, .42, .35, .65, .35, .12); this.arm(p, f);
    }
    for (const [nL, sd] of [['legL', -1], ['legR', 1]]) {
      const p = P[nL], b = new Build(); b.sph(deep, 0, -.05, 0, .72).box(main, 0, -.45, 1.0, pair ? 1.2 : 1.5, .8, .4, .15, -.1).cyl(G[sd < 0 ? 0 : n - 1], 0, -.42, 1.22, .26, .14, 'z'); this.arm(p, b);
      if (pair) { const u = new Build(); u.box(main, sd * .42, -1.75, 0, .8, 1.8, 1.5, .2).box(trim, sd * .84, -1.75, 0, .06, 1.2, .8, .03).cyl(A.joint, sd * .4, -2.75, 0, .42, .9, 'x').cyl(trim, sd * .4, -2.75, 0, .3, 1.02, 'x').box(deep, sd * .4, -3.5, -.05, .92, 1.3, 1.6, .2).box(trim, sd * .4, -3.4, .8, .6, .9, .16, .08); this.arm(p, u); }
      if (big) { const u = new Build(); u.cyl(deep, sd * .1, -4.05, .1, .62, .5, 'y', .8).box(trim, sd * .15, -4.35, .15, 1.9, .3, 1.9, .12).box(main, sd * .15, -4.2, 1.2, 1.3, .7, .3, .12, -.2); this.arm(p, u); }
      else { const f = new Build(), x = pair ? sd * .4 : 0; f.prism(trim, [[-1.3, -5.05], [1.95, -5.05], [2.0, -4.6], [1.0, -4.0], [-1.3, -4.0]], x, 2.0, .16).box(deep, x, -5.06, .3, 2.1, .24, 3.4, .08).box(main, x, -4.35, 1.45, 1.3, .22, .9, .08, .5); this.arm(p, f); }
    }
    // 등에서 펼쳐지는 무지개 날개
    if (k === 'sky' || big) for (const sd of [-1, 1]) { const b = new Build(); for (let i = 0; i < (big ? 6 : 5); i++) { const l = (big ? 5.4 : 4.6) - i * .52, a = 1.02 - i * .3; b.add(plate([[0, -.28], [l * .7, -.34], [l, .05], [l * .72, .32], [0, .24]].map(q => [q[0] * sd, q[1]]), .12, .04), G[i % n], sd * 1.0, 2.9 - i * .24, -1.7 - i * .06, 0, 0, sd * a); } b.sph(trim, sd * 1.0, 2.6, -1.55, .5); this.arm(B, b); }
    // 머리
    { const g = this.headG = sub(B, 0, 4.35, 0), b = new Build(); if (big) g.scale.setScalar(1.12); b.box(main, 0, .9, -.05, 1.75, 1.5, 1.45, .4).box(A.metal, 0, .7, .45, 1.35, 1.1, .7, .28).box(deep, 0, .95, .78, 1.45, .62, .18, .16); for (const x of [-1, 1]) b.sph(this.eye, x * .36, .96, .86, .24, 1, 1.1, .35).sph(A.white, x * .36 + .08, 1.07, .94, .06).cyl(trim, x * .92, .85, 0, .38, .26, 'x').cyl(A.chrome, x * 1.06, .85, 0, .2, .1, 'x'); smile(b, this.eye, .52, .8, .3);
      if (k === 'beacon') { b.cyl(A.dark, 0, 1.68, -.05, .98, .14, 'y', 1.0, 32).sph(A.lamp, 0, 2.08, -.05, .4).add(new T.ConeGeometry(.92, .62, 32), trim, 0, 2.72, -.05).sph(G[0], 0, 3.08, -.05, .16); for (let i = 0; i < 6; i++) b.cyl(A.chrome, Math.cos(i * PI / 3) * .68, 2.06, -.05 + Math.sin(i * PI / 3) * .68, .045, .7, 'y', .045, 8); }
      if (k === 'builder') { b.sph(trim, 0, 1.45, -.05, 1.02, 1, .72, .95).cyl(trim, 0, 1.45, .1, 1.18, .1, 'y', 1.2, 36).box(main, 0, 2.1, -.05, .26, .2, 1.4, .08).cyl(A.dark, 0, 1.75, .88, .26, .14, 'z').cyl(A.lamp, 0, 1.75, .96, .19, .06, 'z'); for (const x of [-1, 1]) for (let i = 0; i < 3; i++) b.box(A.dark, x * (1.05 + i * .02), 1.62 + i * .26, -.1, .12, .2, .3, .04, 0, 0, -x * .25); }
      if (k === 'sky') { for (let i = 0; i < 7; i++) { const a = (i - 3) * .4; b.add(new T.ConeGeometry(.17, i === 3 ? 1.1 : .8, 4), trim, Math.sin(a) * .95, 1.2 + Math.cos(a) * .85, -.15, 0, 0, -a); } b.add(moonShape(.42, .1), A.white, .08, 1.72, .72, 0, 0, PI / 2); }
      if (big) { b.cyl(trim, 0, 1.68, -.05, .92, .26, 'y', .9, 32); G.forEach((m, i) => { const a = (i - (n - 1) / 2) * .46; b.add(new T.ConeGeometry(.17, .8, 5), m, Math.sin(a) * .84, 2.1, Math.cos(a) * .8 - .05, .1, 0, -Math.sin(a) * .3); }); b.sph(std(0x3fa9f5, .1, .3), 0, 2.35, -.1, .46).sph(std(0x4fb768, 0, .7), -.12, 2.42, .18, .3, 1, .8, .7).add(arc(.68, .05, 0, PI * 2).rotateX(PI / 2 - .35), trim, 0, 2.35, -.1); for (const x of [-1, 1]) b.add(plate([[0, 0], [x * .55, .5], [x * .42, 1.5], [x * .1, .7]], .12, .04), trim, x * .95, 1.0, -.25); }
      this.arm(g, b, 1); }
  }
  seatsOf(id) { return this.seats.filter(q => (q.mod || q.k) === id); }
  // 한 번에 끼우는 것들: 자동차 한 대, 또는 합체 로봇 한 묶음
  plugs() { const F = this.cfg; return F.mods ? Object.entries(F.mods).map(([id, o]) => ({ id, name: o.name, p: this.pivot[o.p], at: o.at, title: DEFS[id].name })) : this.seats.map(q => ({ id: q.k, name: q.name, p: this.pivot[q.p], at: q.at, title: DEFS[q.k].name })); }
  dock(q) { const c = q.car.root; q.m.add(c); c.position.set(0, 0, 0); c.quaternion.identity(); c.scale.setScalar(q.s); this.on[q.k] = 1; }
  full() { this.seats.forEach(q => this.dock(q)); this.armor.forEach(a => { a.visible = true; }); this.power = 1; return this; }
  // 다 합친 뒤에는 함께 움직이는 조각들을 재질별로 한 덩어리로 묶어 가볍게 그린다
  bake() {
    if (this.baked) return this; this.root.updateMatrixWorld(true); this.baked = []; const tops = [...Object.values(this.pivot), this.headG], keys = new Map(), inv = new T.Matrix4(), alive = new Set([this.eye, ...this.gems]);
    const keyOf = m => { if (m.map || m.transparent || alive.has(m)) return m; const k = [m.type, m.color.getHex(), m.metalness, m.roughness, m.side, m.emissive.getHex(), m.emissive.getHex() ? m.emissiveIntensity : 0].join(); if (!keys.has(k)) keys.set(k, m.emissive.getHex() ? m.clone() : m); return keys.get(k); };
    for (const top of tops) {
      inv.copy(top.matrixWorld).invert(); const by = new Map(), walk = o => { if (o !== top && tops.includes(o)) return; if (!o.visible) return; if (o.isMesh) { const k = keyOf(o.material); if (!by.has(k)) by.set(k, []); by.get(k).push([o.geometry, new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)]); } o.children.forEach(walk); }; walk(top);
      const g = new T.Group(); for (const [mat, list] of by) {
        const size = ge => ge.index ? ge.index.count : ge.attributes.position.count, N = list.reduce((a, [ge]) => a + size(ge), 0), pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), uv = mat.map ? new Float32Array(N * 2) : null; let i = 0; const v = V(), nm = new T.Matrix3();
        for (const [ge, mx] of list) { const p = ge.attributes.position, nn = ge.attributes.normal, u = ge.attributes.uv, ix = ge.index; nm.getNormalMatrix(mx); for (let j = 0, c = size(ge); j < c; j++, i++) { const q = ix ? ix.getX(j) : j; v.fromBufferAttribute(p, q).applyMatrix4(mx).toArray(pos, i * 3); v.fromBufferAttribute(nn, q).applyMatrix3(nm).normalize().toArray(nor, i * 3); if (uv) { uv[i * 2] = u.getX(q); uv[i * 2 + 1] = u.getY(q); } } }
        const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(pos, 3)); ge.setAttribute('normal', new T.BufferAttribute(nor, 3)); if (uv) ge.setAttribute('uv', new T.BufferAttribute(uv, 2)); const me = new T.Mesh(ge, mat); me.castShadow = me.receiveShadow = !mat.map; g.add(me);
      }
      this.baked.push([top, g]);
    }
    this.baked.forEach(([top, g]) => top.add(g)); this.seats.forEach(q => { q.car.root.visible = false; }); this.armor.forEach(a => { a.visible = false; }); return this;
  }
  unbake() { if (!this.baked) return; this.baked.forEach(([top, g]) => { top.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }); this.baked = null; this.seats.forEach(q => { q.car.root.visible = true; }); this.armor.forEach(a => { a.visible = true; }); }
  setSticker() {} look() { return {}; }
  update(dt) {
    this.time += dt; const c = this.cur, want = { aLx: 0, aRx: 0, aLz: .1, aRz: .1, lL: 0, lR: 0, hy: 0, hx: 0, tw: 0, bob: 0, lz: this.style === 'beacon' || this.style === 'builder' ? .02 : .06, ...this.pose }, f = dt ? 1 - Math.exp(-dt * Math.min(9, this.snap || 9)) : 1; for (const k in want) c[k] = c[k] === undefined || !dt ? want[k] : lerp(c[k], want[k], f); const on = this.power, br = Math.sin(this.time * 1.6) * .05 * on, p = this.pivot;
    // 다리가 자동차 한 대인 로봇은 다리를 크게 벌리지 않는다
    const st = this.style === 'beacon' || this.style === 'builder' ? .2 : .6, lz = Math.min(c.lz, st === .2 ? .05 : .2), up = st === .2 ? 3.2 : Math.PI, len = this.L;
    this.hip.position.y = len + .13 - (1 - Math.cos(Math.max(Math.abs(c.lL), Math.abs(c.lR)) * st)) * len + c.bob * 1.6; this.hip.rotation.y = c.tw; this.torso.position.y = .32 + br; const az = this.cfg.big ? 2.35 : Math.min(2.6, up); p.armL.rotation.set(c.aLx, 0, -Math.min(c.aLz + (this.cfg.big ? .1 : 0), az)); p.armR.rotation.set(c.aRx, 0, Math.min(c.aRz + (this.cfg.big ? .1 : 0), az)); p.legL.rotation.set(c.lL * st, 0, -lz); p.legR.rotation.set(c.lR * st, 0, lz); this.headG.rotation.set(c.hx, c.hy, 0);
    const bl = Math.sin(this.time * 1.7) > .995 ? .2 : 1; this.eye.emissiveIntensity = on ? 1.7 * bl : .02; this.gems.forEach((m, i) => { m.emissiveIntensity = on ? .5 + Math.sin(this.time * 4 - i * 1.25) * .45 : .1; });
  }
  dispose() { this.unbake(); this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); this.seats.forEach(q => q.car.root.traverse(o => { if (o.geometry) o.geometry.dispose(); })); }
}

// ================= 이름 =================
// 연우가 지은 이름을 로봇 정보에 넣는다. 비어 있으면 처음 이름으로
const NAME0 = {}; for (const id of [...Object.keys(NEW), ...Object.keys(COMBO)]) NAME0[id] = DEFS[id].name;
const rename = (id, n) => { const d = DEFS[id]; if (!NAME0[id]) return; d.name = n || NAME0[id]; d.hello = d.hi(josa(d.name, '이야', '야')); };
for (const id in NAME0) rename(id);

Object.assign(RM, { NEWBOTS: Object.keys(NEW), COMBO, Combo, NAME0, rename });
})();
