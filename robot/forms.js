// 여섯 가지 몸 형태: 두 발(models.js의 Robot), 네 발, 날개, 바퀴, 거미 다리, 집게 팔
// 자동차가 되면 모두 같은 크기의 차가 되므로 합체와 운전은 그대로 쓴다.
(() => {
const { T, MAT: A, Build, Robot, DEFS, HEADS, HEAD0, FORMS, TOPS, HEADX, std, paint, shapeGeo, clamp, lerp, ease } = RM, PI = Math.PI;
const E = new T.Euler(), Q0 = new T.Quaternion(), Q1 = new T.Quaternion();
const group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
const poly = (pts, d, bevel = .03) => new T.ExtrudeGeometry(new T.Shape(pts.map(q => new T.Vector2(q[0], q[1]))), { depth: d, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 8 });
const arch = () => { const s = new T.Shape(); s.absarc(0, 0, .5, 0, PI); s.closePath(); return new T.ExtrudeGeometry(s, { depth: .04, bevelEnabled: false, curveSegments: 14 }).rotateY(PI / 2); };
const L_R = [['L', -1], ['R', 1]], WH = ['FL', 'FR', 'RL', 'RR'];

// ================= 새 로봇 =================
Object.assign(DEFS, {
  haneul:  { name: '하늘이', car: '비행기차', form: 'wing', main: 0xff8a26, sub: 0xfff0c4, num: '2', eye: 0x7dffea, siren: [0x5fe3ff, 0x5fe3ff], colors: { wheels: 0x2f9fd0 }, top: 'turbine', hello: '안녕! 나는 날개 로봇 하늘이야! 구름까지 올라가자!', size: 1 },
  degul:   { name: '데굴이', car: '굴렁쇠차', form: 'wheel', main: 0x7fbf2f, sub: 0xfff2c9, num: '0', eye: 0xffe14d, siren: [0xffa31a, 0xffa31a], colors: { wheels: 0xff7a2a }, top: 'fan', rd: 1, hello: '안녕! 나는 바퀴 로봇 데굴이야! 데굴데굴 굴러가자!', size: 1 },
  yeodeol: { name: '여덟이', car: '거미차', form: 'spider', main: 0x4b4fae, sub: 0xffb52e, num: '8', eye: 0xb6ff4d, siren: [0xb6ff4d, 0xb6ff4d], colors: { wheels: 0xffb52e }, top: 'spool', rd: 1, hello: '안녕! 나는 다리가 여덟 개인 여덟이야! 살금살금 가 볼까?', size: 1.05 },
  jipge:   { name: '집게왕', car: '꽃게차', form: 'claw', main: 0xf0532d, sub: 0xffe2b0, num: '10', eye: 0xffe14d, siren: [0xffd21f, 0xffd21f], colors: { wheels: 0xffc62b }, top: 'shell', rd: 1, hello: '안녕! 나는 집게 로봇 집게왕이야! 무엇이든 꽉 잡아 줄게!', size: 1.02 },
  ppul:    { name: '뿔돌이', car: '코뿔소차', form: 'quad', main: 0x71839c, sub: 0x2ec4a6, num: '9', eye: 0xffc46b, siren: [0xffa31a, 0xffa31a], colors: { wheels: 0x2ec4a6 }, top: 'ridge', hello: '안녕! 나는 네 발 로봇 뿔돌이야! 길을 비켜 주세요!', size: 1.08 },
  kkomul:  { name: '꼬물이', car: '문어차', form: 'spider', main: 0xe0589a, sub: 0xffe3ef, num: '8', eye: 0x5fe3ff, siren: [0x5fe3ff, 0x5fe3ff], colors: { wheels: 0x8b5cf0 }, top: 'tank', rd: 1, hello: '안녕! 나는 문어 로봇 꼬물이야! 다리가 꼬물꼬물 여덟 개!', size: .95 }
});
// 원래 있던 로봇 가운데 다섯은 이름에 맞는 몸이 된다
Object.assign(DEFS.curi, { form: 'quad' }); Object.assign(DEFS.tiger, { form: 'quad' }); Object.assign(DEFS.police, { form: 'wing' }); Object.assign(DEFS.racer, { form: 'wheel' }); Object.assign(DEFS.digger, { form: 'claw' }); Object.assign(DEFS.dump, { form: 'claw' });
Object.assign(HEAD0, { haneul: 'beak', degul: 'goggle', yeodeol: 'spider', jipge: 'crab', ppul: 'rhino', kkomul: 'octo' });
HEADS.push('beak', 'goggle', 'spider', 'crab', 'rhino', 'octo');

// 조립 차례: 형태마다 다르다. n = 부품, t = 부르는 말, yaw = 보는 쪽
const TOPT = { fire: '사다리', police: '제트 엔진', ambul: '약상자', digger: '포클레인 팔', racer: '뒷날개', tiger: '호랑이 꼬리', dump: '짐칸', dino: '공룡 꼬리', yeonwoo: '별 날개', siwoo: '로켓', rinwoo: '아이스크림', papa: '캠핑 짐', mama: '꽃밭', curi: '도마뱀 꼬리', turbine: '쌍둥이 엔진', fan: '바람개비', spool: '거미줄 실패', shell: '소라 껍데기', ridge: '등 갑옷', tank: '물방울 탱크', drill: '회오리 드릴', umbrella: '구름 우산', jet: '은하 로켓', cannon: '별똥별 대포' };
const wheels4 = { n: ['wheelFL', 'wheelFR', 'wheelRL', 'wheelRR'], t: '바퀴', yaw: .6, all: 1 };
const FORM = {
  biped:  { name: '두 발', ty: 2.75, near: 3.0, dist: 13.5, hip: 2.45, order: [{ n: ['legL', 'legR'], t: '다리', yaw: .5 }, { n: ['armL', 'armR'], t: '팔', yaw: .5 }, { n: ['head'], t: '머리', yaw: .35 }, wheels4, { n: ['top'], yaw: 2.7 }], mul: null },
  quad:   { name: '네 발', ty: 1.95, near: 2.35, dist: 12.5, hip: 2.2, order: [{ n: ['legFL', 'legFR'], t: '앞다리', yaw: .75 }, { n: ['legRL', 'legRR'], t: '뒷다리', yaw: 1.15 }, { n: ['head'], t: '머리', yaw: .6 }, { n: ['top'], yaw: 2.2 }, { ...wheels4, yaw: 1.0 }], mul: [2, 2, '다리', '개'] },
  wing:   { name: '날개', ty: 3.0, near: 3.2, dist: 14.5, hip: 2.7, order: [{ n: ['wingL', 'wingR'], t: '날개', yaw: .3 }, { n: ['top'], yaw: 2.7 }, { n: ['tail'], t: '꼬리 날개', yaw: 2.6 }, { n: ['legL', 'legR'], t: '발톱 다리', yaw: .45 }, { n: ['head'], t: '머리', yaw: .35 }, wheels4], mul: null },
  wheel:  { name: '바퀴', ty: 2.3, near: 2.45, dist: 13, hip: 1.62, order: [{ ...wheels4, t: '커다란 바퀴', yaw: .75 }, { n: ['armL', 'armR'], t: '팔', yaw: .5 }, { n: ['top'], yaw: 2.7 }, { n: ['head'], t: '머리', yaw: .35 }], mul: null },
  spider: { name: '거미 다리', ty: 1.6, near: 1.75, dist: 12.5, hip: 1.45, order: [{ n: ['legFL', 'legFR'], t: '앞쪽 다리 묶음', yaw: .5 }, { n: ['legRL', 'legRR'], t: '뒤쪽 다리 묶음', yaw: 1.9 }, { n: ['head'], t: '머리', yaw: .4 }, { n: ['top'], yaw: 2.2 }, { ...wheels4, yaw: 1.0 }], mul: [2, 4, '다리', '개'] },
  claw:   { name: '집게 팔', ty: 2.3, near: 2.4, dist: 14, hip: 1.5, order: [{ n: ['legL', 'legR'], t: '무한궤도 발', yaw: .55 }, { n: ['armL', 'armR'], t: '커다란 집게', yaw: .4 }, { n: ['top'], yaw: 2.6 }, { n: ['head'], t: '머리', yaw: .35 }, wheels4], mul: null }
};
const formOf = id => (DEFS[id] && DEFS[id].form) || 'biped';

// ================= 함께 쓰는 뼈대 =================
class Form extends Robot {
  // 자동차 뒤쪽 상자: 형태마다 엉덩이, 배, 등짐, 꼬리 로켓이 된다
  rear() {
    const g = this.part('rear', 'legs', this.hip), b = new Build(), m = this.mats.legs, s = this.sub;
    b.box(m, 0, .42, -.86, 1.94, 1.16, 1.64, .16).box(A.dark, 0, 1.0, -.86, 1.6, .06, 1.4, .02).box(A.dark, 0, -.18, -.86, 1.7, .2, 1.5, .05);
    for (const x of [-1, 1]) { b.box(s, x * .975, .56, -.86, .04, .2, 1.3, .015).add(arch(), A.dark, x * .985 - .02, -.3, -1.24).box(A.tail, x * .7, .5, -1.69, .34, .24, .06, .04).box(A.amber, x * .7, .24, -1.69, .34, .12, .06, .03); }
    b.box(A.chrome, 0, -.06, -1.7, 1.86, .2, .16, .06).box(A.dark, 0, .5, -1.68, .8, .5, .05, .03); for (let i = 0; i < 3; i++) b.box(A.metal, 0, .36 + i * .14, -1.71, .66, .05, .04, .015);
    return b.to(g);
  }
  wheels() { this.wheelSet = 1; super.wheels(); for (const n of WH) { const g = this.parts['wheel' + n]; this.hip.add(g); g.position.set(0, 0, 0); } }
  arm() {} leg(sd) { if (sd < 0) this.rear(); }
  setSticker(k) {
    this.sticker = k; (this.stickers || []).forEach(q => q.parent.remove(q)); this.stickers = []; if (!k) return;
    for (const [p, x, y, z, ry, s] of this.stickAt()) { const m = RM.stickerMesh(k, s || .5); m.position.set(x, y, z); m.rotation.y = ry; p.add(m); this.stickers.push(m); }
  }
  stickAt() { const r = this.parts.rear; return [[r, 1.0, .5, -.7, PI / 2, .8], [r, -1.0, .5, -.7, -PI / 2, .8]]; }
  // 형태가 정하는 값: 엉덩이 높이, 몸통 자리(로봇일 때)
  stance() { return { hip: 2.45, z: 0, body: [0, 0, 0], head: [0, 1.66, -.12], hs: 1 }; }
  update(dt) {
    if (!this.wheelSet || !this.parts.head) return;
    this.time += dt; const t = this.t, w = (a, b) => ease((t - a) / (b - a)), H = this.hip, p = this.parts, tm = this.time, rb = 1 - w(0, .3), on = this.power ? 1 : 0;
    const want = { aLx: 0, aRx: 0, aLz: .1, aRz: .1, eL: -.12, eR: -.12, lL: 0, lR: 0, kL: 0, kR: 0, hy: 0, hx: 0, tw: 0, bob: 0, lz: .05, ...this.pose }, c = this.cur, f = dt ? 1 - Math.exp(-dt * (this.snap || 10)) : 1;
    for (const k in want) c[k] = c[k] === undefined || !dt ? want[k] : lerp(c[k], want[k], f);
    const st = this.stance(c, tm, on), k = { t, w, rb, on, tm, c, dt, br: Math.sin(tm * 2.2) * .02 * on * rb }, wb = w(.12, .5);
    H.position.set(0, lerp(st.hip, .8, w(.3, .78)) + Math.sin(PI * clamp(t)) * .5 + (c.bob + (st.dy || 0)) * rb + (this.moving && t > .98 ? Math.sin(tm * 21) * .012 : 0), lerp(st.z, .65, wb)); H.rotation.set((st.rx || 0) * rb, c.tw * rb, t > .98 ? -this.steer * .05 : 0);
    p.body.position.set(0, lerp(st.body[1] + k.br, -.42, wb), lerp(st.body[2], .72, wb)); p.body.rotation.x = lerp(st.brx || 0, 0, wb);
    if (this.pol) this.nose.position.z = lerp(0, .62, w(.55, .82));
    if (this.flip) { if (this.pol) this.flip.rotation.x = lerp(-PI / 2 - .12, 0, w(.62, .9)); else { const q = w(.6, .88); this.flip.position.set(0, lerp(1.02, .1, q), lerp(.62, .84, q)); this.flip.scale.setScalar(lerp(.62, 1, q)); } }
    const wh = w(0, .2); p.head.position.set(0, lerp(st.head[1] + k.br, .2, wh), lerp(st.head[2], .6, w(.02, .3))); p.head.rotation.set((c.hx + (st.hrx || 0)) * rb, c.hy * rb, 0); p.head.scale.setScalar(st.hs * lerp(1, .8, wh)); p.head.visible = p.head.userData.off ? false : t < .2;
    this.limbs(k, w(.18, .62));
    if (this.boom1) { const d = this.dig, wp = w(.6, .95); this.boom1.rotation.x = lerp(lerp(-.32, .55, d), .5, wp); this.boom2.rotation.x = lerp(lerp(1.5, 1.35, d), 1.75, wp); this.boom3.rotation.x = lerp(lerp(.7, 1.3, d), .9, wp); }
    this.wheelSpin += dt * (this.moving || 0) * 2.2 * (t > .5 ? 1 : st.spin || 0) + dt * (st.idle || 0) * rb; for (const n of WH) p['wheel' + n].userData.spin.rotation.x = this.wheelSpin;
    const bl = on && Math.sin(tm * 1.7) > .995 ? .2 : 1; this.eye.emissiveIntensity = on ? 1.7 * bl : .02; this.core.emissiveIntensity = on ? 1.2 + Math.sin(tm * 3) * .35 : .15;
    this.sir.forEach((m, i) => m.emissiveIntensity = this.sirenOn > 0 ? (Math.sin(tm * 14 + i * PI) > 0 ? 3.4 : .2) : .25); if (this.sirenOn > 0) this.sirenOn -= dt;
  }
  // 바퀴 넷: 로봇 자리(a) <-> 자동차 자리
  roll(k, at) {
    const ww = k.w(.5, .88); WH.forEach((n, i) => { const sd = i % 2 ? 1 : -1, g = this.parts['wheel' + n], sc = g.userData.big, a = at(i > 1, sd), y = -.38 + (sc - 1) * .4, z = i > 1 ? -1.21 : .78;
      g.position.set(lerp(a.x, sd * .93, ww) + sd * Math.sin(PI * ww) * .5, lerp(a.y, y, ww), lerp(a.z, z, ww)); g.quaternion.setFromEuler(E.set(a.rx || 0, a.ry || 0, a.rz || 0)).slerp(Q0.setFromEuler(E.set(0, i < 2 && k.t > .98 ? -this.steer * .35 : 0, 0)), ww); const s = lerp(a.s, sc, ww); g.scale.set(lerp(a.sx || a.s, sc, ww), s, s); });
  }
  shell(k, a, w0 = .3, w1 = .74) { const g = this.parts.rear, q = k.w(w0, w1); g.position.set(0, lerp(a.y, 0, q), lerp(a.z, .05, q)); g.rotation.x = lerp(a.rx || 0, 0, q); g.scale.set(lerp(a.sx, 1, q), lerp(a.sy, 1, q), lerp(a.sz, 1, q)); }
  topAt(k, R, w0 = .55, w1 = .92) { const C = this.topK.C, g = this.parts.top, q = k.w(w0, w1); g.position.set(lerp(R[0], C[0], q), lerp(R[1], C[1], q) + Math.sin(PI * q) * .7, lerp(R[2], C[2], q)); g.rotation.x = lerp(R[3], C[3], q); }
  // 팔다리: 차가 될 때 몸속으로 접혀 들어간다
  tuck(g, q, x, y, z, ix, iy, iz) { g.position.set(lerp(x, ix, q), lerp(y, iy, q), lerp(z, iz, q)); g.scale.setScalar(lerp(1, .22, q)); const v = q < .98; g.children.forEach(o => { o.visible = v; }); }
}

// ================= 네 발 =================
FORMS.quad = class extends Form {
  leg(sd) {
    super.leg(sd); const m = this.mats, s = this.sub, claws = this.id === 'curi';
    for (const [F, front] of [['F', 1], ['R', 0]]) {
      const g = this.part('leg' + F + (sd < 0 ? 'L' : 'R'), front ? 'arms' : 'legs', this.hip), mt = front ? m.arms : m.legs, b = new Build();
      b.cyl(A.joint, 0, 0, 0, .26, .6, 'x').cyl(A.chrome, sd * .31, 0, 0, .12, .05, 'x').box(A.dark, 0, -.45, 0, .34, .8, .36, .08);
      if (front) b.box(mt, sd * .04, -.42, .04, .5, .72, .62, .13); else b.box(mt, sd * .04, -.36, .02, .56, .7, .86, .18, .2); b.box(s, sd * .3, -.42, .04, .05, .4, .34, .02); b.to(g);
      const kn = group(g, 0, -.92, 0), q = new Build(); q.cyl(A.joint, 0, 0, 0, .2, .52, 'x').cyl(A.chrome, 0, 0, 0, .1, .58, 'x').cyl(A.metal, .12, -.34, -.14, .045, .6).cyl(A.metal, -.12, -.34, -.14, .045, .6).box(mt, 0, -.46, .04, .44, .68, .44, .1).box(s, 0, -.3, .27, .26, .26, .05, .02); q.to(kn);
      const ft = group(kn, 0, -.92, 0), h = new Build(); h.cyl(A.joint, 0, .06, 0, .15, .42, 'x').box(mt, 0, -.14, .14, .62, .3, .8, .12).box(A.dark, 0, -.29, .14, .58, .07, .78, .03); for (let i = 0; i < 3; i++) claws ? h.sph(s, -.2 + i * .2, -.2, .58, .12) : h.box(s, -.2 + i * .2, -.2, .55, .15, .16, .2, .05); h.to(ft);
      g.userData.knee = kn; g.userData.foot = ft; if (front) { g.userData.elbow = kn; g.userData.hand = ft; }
    }
  }
  stance(c, tm, on) {
    // 가장 길게 뻗은 다리에 맞춰 몸 높이를 낮춘다
    const l = (a, k) => .92 * Math.cos(a) + .92 * Math.cos(a + k), low = Math.max(l(c.lL * .8, c.kL), l(c.lR * .8, c.kR)); return { hip: 2.2 - (1.84 - Math.max(low, l(.9, -1.4))), z: .1, body: [0, -.42, .7], head: [0, .56, 1.58], hs: 1.5, dy: -.06, rx: -.05 };
  }
  limbs(k, q) {
    const { c } = k; for (const [L, sd] of L_R) for (const front of [1, 0]) {
      const g = this.parts[(front ? 'legF' : 'legR') + L], up = front ? Math.max(0, c['a' + L + 'z'] - .3) + Math.max(0, -c['a' + L + 'x'] - .5) : 0;
      let a = front ? clamp(c['a' + L + 'x'] * .8, -.7, .7) * (up ? 0 : 1) - up * .75 : c['l' + L] * .8, e = front ? (up ? 1.2 - up * .35 : Math.max(0, c['a' + L + 'x']) * .9 + c['k' + L] * .5 + .1) : c['k' + L] + .62; if (!front) a -= .3;
      this.tuck(g, q, sd * .74, -.08, front ? 1.02 : -1.12, sd * .5, .1, front ? .5 : -.7); g.rotation.set(lerp(a, PI / 2, q), 0, 0); g.userData.knee.rotation.x = lerp(e, -2.2, q); g.userData.foot.rotation.x = lerp(-(a + e) + (up ? .5 : 0), 0, q);
    }
    this.shell(k, { y: .06, z: .06, rx: -.03, sx: .9, sy: .92, sz: .94 }); const wag = Math.sin(k.tm * 3.4) * .07 * k.on * k.rb; this.parts.top.rotation.y = wag; this.topAt(k, this.topK.Q || [0, this.topK.C[1], this.topK.C[2] - .1, 0]);
    this.roll(k, (rear, sd) => ({ x: sd * 1.12, y: .02, z: rear ? -1.12 : 1.02, s: .82 }));
  }
};

// ================= 날개 =================
FORMS.wing = class extends Form {
  arm(sd) {
    const g = this.part(sd < 0 ? 'wingL' : 'wingR', 'arms', this.hip), m = this.mats.arms, s = this.sub, X = q => q.map(([x, y]) => [x * sd, y]);
    // 세 마디 날개. 깃털은 아래로 길게
    const seg = (par, x, len, h, k) => { const w = group(par, x, 0, 0), b = new Build(); b.cyl(A.joint, 0, 0, 0, .19 - k * .03, .34, 'z').cyl(A.chrome, 0, 0, .18, .09, .05, 'z'); b.add(poly(X([[-.02, .2], [len * .5, .36 - k * .04], [len + .02, .24 - k * .05], [len + .02, -.2], [0, -.26]]), .16, .04), m, 0, 0, -.08); b.box(A.metal, sd * len / 2, .1, .1, len * .7, .08, .04, .02);
      const n = 3; for (let i = 0; i < n; i++) { const x0 = len * (i + .1) / n, w1 = len / n * .92, d = h * (.78 + i * .11); b.add(poly(X([[x0, -.12], [x0 + w1, -.12], [x0 + w1 * (k === 2 ? 1.5 : 1.15), -d * .82], [x0 + w1 * (k === 2 ? 1.2 : .7), -d], [x0 + w1 * .1, -d * .84]]), .05, .015), (i + k) % 2 ? s : m, 0, 0, -.06 - i * .012); } b.to(w); return w; };
    const a = seg(g, 0, 1.15, 1.25, 0), b2 = seg(a, sd * 1.15, 1.05, 1.45, 1), c = seg(b2, sd * 1.05, .95, 1.6, 2); g.userData.w = [a, b2, c]; g.userData.hand = c; g.userData.elbow = b2;
    new Build().sph(m, 0, 0, 0, .42, 1, 1, .8).cyl(s, sd * .12, 0, .3, .2, .1, 'z').to(g);
  }
  leg(sd) {
    super.leg(sd); if (sd < 0) this.jets();
    const g = this.part(sd < 0 ? 'legL' : 'legR', 'legs', this.hip), b = new Build(), s = this.sub; b.cyl(A.joint, 0, 0, 0, .17, .4, 'x').box(this.mats.legs, 0, -.34, .02, .36, .5, .4, .12).cyl(A.metal, 0, -.66, 0, .07, .4).to(g);
    const f = group(g, 0, -.86, 0), q = new Build(); q.sph(A.joint, 0, 0, 0, .14); for (const [x, z, r] of [[-.17, .22, -.5], [0, .27, 0], [.17, .22, .5], [0, -.2, PI]]) q.box(s, x, -.1, z, .12, .13, .36, .05, .25, r).add(new T.ConeGeometry(.055, .18, 10), A.chrome, x * 1.7, -.17, z + (z > 0 ? .2 : -.2), z > 0 ? 2 : -2, 0, 0); q.to(f); g.userData.knee = f; g.userData.foot = f;
  }
  jets() { // 몸 아래 분사구와 꼬리 날개
    const r = this.parts.rear, b = new Build(); for (const x of [-.5, .5]) b.cyl(A.metal, x, .42, -1.8, .3, .3, 'z', .22).cyl(this.core, x, .42, -1.96, .22, .04, 'z'); b.to(r); this.fire = group(r); new Build().add(new T.ConeGeometry(.2, 1.1, 18, 1, true), std(0x7dffea, 0, .4, { emissive: 0x45dcff, emissiveIntensity: 1.6, transparent: true, opacity: .6, depthWrite: false }), -.5, .42, -2.5, -PI / 2).add(new T.ConeGeometry(.2, 1.1, 18, 1, true), std(0x7dffea, 0, .4, { emissive: 0x45dcff, emissiveIntensity: 1.6, transparent: true, opacity: .6, depthWrite: false }), .5, .42, -2.5, -PI / 2).to(this.fire, false);
    const g = this.part('tail', 'legs', this.hip), q = new Build(), m = this.mats.legs, s = this.sub; q.box(A.dark, 0, .06, 0, .5, .3, .22, .06); for (let i = 0; i < 5; i++) { const a = (i - 2) * .36; q.add(poly([[-.13, 0], [.13, 0], [.24, -1.15], [0, -1.38], [-.24, -1.15]], .07, .02), i % 2 ? s : m, 0, 0, -.04 - i % 2 * .05, 0, 0, a); } q.cyl(A.chrome, 0, .06, .1, .13, .08, 'z').to(g);
  }
  stance(c, tm, on) { const mv = this.moving ? .3 : 0; return { hip: 2.75 - (this.small || 0) * .5, z: 0, body: [0, 0, 0], head: [0, 1.66, -.06], hs: 1, dy: Math.sin(tm * 1.9) * .13 * on - Math.max(c.kL, c.kR) * .3, rx: mv }; }
  limbs(k, q) {
    const { c, w } = k; for (const [L, sd] of L_R) {
      const g = this.parts['wing' + L], [a, b, d] = g.userData.w, lift = clamp((c['a' + L + 'z'] - .1) * .42, -.2, 1.05), fl = Math.sin(k.tm * (this.moving ? 7 : 2.6)) * (this.moving ? .24 : .1) * k.on, fw = clamp(-c['a' + L + 'x'] * .45, -.4, .8), z = sd * (.14 + lift + fl), wf = w(.05, .5);
      g.position.set(sd * lerp(1.12, 1.02, wf), lerp(1.2 + k.br, .62, wf), lerp(-.2, .35, wf)); g.rotation.set(0, lerp(-sd * fw, sd * PI / 2, wf), 0); this.small = lerp(this.small === undefined ? 0 : this.small, this.tight ? 1 : 0, k.dt ? Math.min(1, k.dt * 4) : 1); g.scale.setScalar(lerp(1 - .5 * this.small, .72, wf)); a.rotation.set(0, 0, lerp(z, 0, wf)); b.rotation.set(0, lerp(-sd * fw * .5, sd * 2.98, w(.0, .36)), lerp(z * .5 + sd * fl * .6, 0, wf)); d.rotation.set(0, lerp(0, -sd * 2.98, w(.0, .3)), lerp(-z * .45, 0, wf));
      const l = this.parts['leg' + L]; this.tuck(l, q, sd * .42, -.02, .5, sd * .4, .2, .1); l.rotation.set(lerp(c['l' + L] * .8 - .15, 1.4, q), 0, 0); l.userData.foot.rotation.x = .15 + c['k' + L] * .5;
    }
    this.shell(k, { y: .12, z: .18, rx: -PI / 2, sx: .78, sy: .74, sz: .86 }, .24, .74); this.fire.visible = k.on && k.t < .12; this.fire.scale.set(1, 1, .8 + Math.sin(k.tm * 23) * .16 + (this.moving ? .5 : 0));
    const tl = this.parts.tail, wt = w(.45, .85); tl.position.set(0, lerp(-.75, 1.16, wt), lerp(-.72, -1.35, wt)); tl.rotation.set(lerp(.28 + Math.sin(k.tm * 2) * .05, PI - .5, wt), 0, 0); tl.scale.setScalar(lerp(1, .62, wt));
    this.topAt(k, this.topK.R); this.roll(k, (rear, sd) => rear ? { x: sd * .86, y: -1.0, z: -.1, s: .56 } : { x: sd * 1.12, y: .42, z: .05, s: .6 });
  }
  stickAt() { return [-1, 1].map(sd => [this.parts[sd < 0 ? 'wingL' : 'wingR'].userData.w[0], sd * .6, -.55, .06, 0, .56]); }
};

// ================= 바퀴 =================
FORMS.wheel = class extends Form {
  arm(sd) { Robot.prototype.arm.call(this, sd); }
  leg(sd) { super.leg(sd); if (sd < 0) { this.axle = group(this.hip); new Build().cyl(A.joint, 0, 0, 0, .26, 2.3, 'x').cyl(A.chrome, 0, 0, 0, .16, 2.7, 'x').box(A.dark, 0, .4, 0, .9, .8, .6, .12).cyl(A.metal, -.32, .3, .3, .06, .7).cyl(A.metal, .32, .3, .3, .06, .7).to(this.axle); } }
  stance(c, tm, on) { return { hip: 1.62, z: 0, body: [0, .16, 0], head: [0, 1.82, -.12], hs: 1, dy: -Math.max(c.kL, c.kR) * .12, rx: Math.sin(tm * 1.7) * .035 * on + (this.moving ? .14 : 0), spin: .5, idle: Math.sin(tm * 1.7) * 1.1 * on }; }
  limbs(k, q) {
    const { c, w } = k, wa = w(.08, .4), wi = w(.36, .6); for (const [L, sd] of L_R) {
      const a = this.parts['arm' + L], e = a.userData.elbow, h = a.userData.hand; a.position.set(sd * lerp(1.42, .5, wi), lerp(1.46 + k.br, .6, wi), lerp(0, -.3, wa)); a.rotation.set(lerp(c['a' + L + 'x'] - (Math.abs(c['a' + L + 'z'] - .1) < .3 ? .22 : 0), PI / 2, wa), 0, sd * lerp(c['a' + L + 'z'] + .16, 0, wa)); e.rotation.x = lerp(c['e' + L] - (Math.abs(c['e' + L] + .12) < .1 ? .75 : 0), 0, wa); a.scale.setScalar(lerp(.88, .5, wi)); const v = k.t < .6; a.children.forEach(o => { o.visible = v; }); h.visible = v; }
    const g = 1 - w(.3, .6); this.axle.position.set(0, -.68, 0); this.axle.scale.setScalar(Math.max(.01, g)); this.axle.visible = g > .02;
    this.shell(k, { y: .3, z: -.52, rx: .12, sx: .66, sy: .72, sz: .42 }); this.topAt(k, [this.topK.R[0], this.topK.R[1] + .2, this.topK.R[2] - .5, this.topK.R[3]]);
    this.roll(k, (rear, sd) => ({ x: sd * (rear ? 1.0 : .62), y: -.68, z: 0, s: 2.08, sx: 1.12 }));
  }
  stickAt() { return [-1, 1].map(sd => [this.parts['arm' + (sd < 0 ? 'L' : 'R')], 0, .06, .4, 0, .5]); }
};

// ================= 거미 다리 (여덟 개) =================
FORMS.spider = class extends Form {
  leg(sd) {
    super.leg(sd); const oct = this.id === 'kkomul' || this.def.soft;
    for (const F of ['F', 'R']) {
      const g = this.part('leg' + F + (sd < 0 ? 'L' : 'R'), F === 'F' ? 'arms' : 'legs', this.hip), m = F === 'F' ? this.mats.arms : this.mats.legs, s = this.sub, b = new Build(); b.box(A.dark, sd * .06, 0, 0, .34, .5, 1.1, .1).box(m, sd * .16, .06, 0, .3, .4, 1.16, .12); b.to(g); g.userData.legs = [];
      for (const z of [.34, -.34]) {
        const y = group(g, sd * .3, .04, z), fm = group(y), q = new Build(); q.sph(A.joint, 0, 0, 0, .19).cyl(A.dark, sd * .3, 0, 0, .1, .6, 'x');
        if (oct) for (let i = 0; i < 5; i++) q.sph(m, sd * (.3 + i * .23), 0, 0, .23 - i * .012); else q.box(m, sd * .72, .02, 0, .92, .3, .34, .11).box(s, sd * .72, .18, 0, .6, .05, .18, .02); q.sph(A.joint, sd * 1.28, 0, 0, .17).to(fm);
        const tb = group(fm, sd * 1.28, 0, 0), r = new Build(); if (oct) for (let i = 0; i < 9; i++) { r.sph(m, sd * Math.sin(i * .3) * .13, -.2 - i * .235, 0, .19 - i * .014); if (i % 2) r.sph(s, sd * (Math.sin(i * .3) * .13 - .13), -.2 - i * .235, 0, .07, .6, 1, 1); } else r.cyl(A.metal, 0, -.5, 0, .07, .9).box(m, sd * .03, -.72, 0, .24, .9, .26, .08).cyl(s, 0, -1.25, 0, .13, .12).add(new T.ConeGeometry(.12, 1.0, 14), A.dark, 0, -1.78, 0, PI); r.to(tb);
        g.userData.legs.push({ y, fm, tb });
      }
      g.userData.knee = g.userData.elbow = g.userData.legs[0].tb; g.userData.foot = g.userData.hand = g.userData.legs[0].tb;
    }
  }
  stance(c, tm, on) { return { hip: 1.5 + Math.sin(tm * 1.8) * .05 * on, z: .05, body: [0, -.36, .66], head: [0, .62, 1.24], hs: 1.4, dy: -Math.max(c.kL, c.kR) * .3 }; }
  limbs(k, q) {
    const { c } = k, walk = this.pose.lL !== undefined || this.moving; for (const [L, sd] of L_R) for (const F of ['F', 'R']) {
      const g = this.parts['leg' + F + L], front = F === 'F'; this.tuck(g, q, sd * .94, .1, front ? .72 : -.72, sd * .6, .15, front ? .2 : -.9); g.rotation.set(0, 0, 0);
      g.userData.legs.forEach((l, i) => { const alt = (i + (front ? 0 : 1) + (sd > 0 ? 1 : 0)) % 2 ? 1 : -1, s = walk ? c.lR * alt : 0, lift = walk ? Math.max(0, (alt > 0 ? c.kL : c.kR)) * .5 : Math.max(0, Math.sin(k.tm * 1.3 + i * 2 + (front ? 0 : 1) + sd)) * .05 * k.on, up = front && i === 0 ? Math.max(0, c['a' + L + 'z'] - .3) * .4 + Math.max(0, -c['a' + L + 'x'] - .5) * .45 : 0;
        const yaw = -sd * ((front ? [.95, .3] : [-.3, -.95])[i] + s * .55), a = .62 + lift + up, hip = this.hip.position.y + .14; const kn = hip + Math.sin(a) * 1.28, reach = clamp(kn / 2.26, -1, 1), tb = up ? -.2 + up * .4 : lift > .2 ? .15 : Math.acos(Math.min(.995, reach)); l.y.rotation.y = lerp(yaw, 0, q); l.fm.rotation.z = sd * lerp(a, 1.3, q); l.tb.rotation.z = lerp(-sd * a + sd * tb, -sd * 2.6, q); });
    }
    this.shell(k, { y: .02, z: .0, rx: .24, sx: 1.02, sy: 1.04, sz: 1.0 }); this.topAt(k, this.topK.Q ? this.topK.Q : [0, this.topK.C[1] + .28, this.topK.C[2] - .1, .24]);
    this.roll(k, (rear, sd) => ({ x: sd * 1.02, y: -.36, z: rear ? -1.2 : 1.05, s: .66 }));
  }
};

// ================= 집게 팔 =================
FORMS.claw = class extends Form {
  arm(sd) {
    const g = this.part(sd < 0 ? 'armL' : 'armR', 'arms', this.hip), m = this.mats.arms, s = this.sub, b = new Build(); b.sph(m, 0, .04, 0, .56, 1, .94, 1).cyl(s, sd * .46, .04, 0, .3, .14, 'x').cyl(A.chrome, sd * .54, .04, 0, .14, .06, 'x').cyl(A.joint, 0, -.6, 0, .26, .5).box(A.dark, 0, -.58, 0, .5, .4, .5, .1); b.to(g);
    const e = group(g, 0, -.92, 0), f = new Build(); f.cyl(A.joint, 0, 0, 0, .26, .9, 'x').cyl(A.chrome, 0, 0, 0, .15, .98, 'x').box(m, 0, -.72, 0, 1.06, 1.1, .96, .2).box(s, 0, -.72, .49, .6, .66, .06, .03); for (let i = 0; i < 3; i++) f.box(i % 2 ? A.dark : A.hazard, 0, -1.2 + i * .0, 0, 1.12 - i * .02, .1, 1.02 - i * .02, .03); for (const x of [-.3, .3]) f.cyl(A.metal, x, -.7, -.5, .07, .9); f.to(e);
    const h = group(e, 0, -1.36, 0); new Build().cyl(A.joint, 0, 0, 0, .3, .34, 'z').cyl(A.chrome, 0, 0, .19, .16, .06, 'z').cyl(A.chrome, 0, 0, -.19, .16, .06, 'z').to(h);
    const jaw = x => { const j = group(h), q = new Build(); q.add(poly([[.0, .16], [.42, .1], [.72, -.3], [.72, -.85], [.4, -1.34], [.12, -1.52], [.3, -1.05], [.34, -.7], [.22, -.4], [0, -.2]].map(([a, y]) => [a * x, y]), .44, .06), m, 0, 0, -.22); for (let i = 0; i < 3; i++) q.add(new T.ConeGeometry(.09, .2, 4), A.white, x * (.26 - Math.abs(i - 1) * .02), -.62 - i * .24, 0, 0, 0, x * PI / 2); q.box(s, x * .5, -.42, .25, .16, .5, .05, .02, 0, 0, x * .3); q.to(j); return j; }; g.userData.jaws = [jaw(-1), jaw(1)];
    g.userData.elbow = e; g.userData.hand = h;
  }
  leg(sd) {
    super.leg(sd); const g = this.part(sd < 0 ? 'legL' : 'legR', 'legs', this.hip), m = this.mats.legs, s = this.sub, b = new Build(); b.sph(A.joint, 0, 0, 0, .26).box(m, 0, -.34, 0, .62, .6, .66, .14).box(s, sd * .3, -.34, 0, .06, .34, .36, .02).cyl(A.metal, 0, -.62, 0, .16, .4); b.to(g);
    const f = group(g, 0, -.98, 0), q = new Build(); q.box(m, 0, .1, .08, .64, .42, 1.3, .12); for (const x of [-.34, .34]) { q.box(A.rubber, x, -.14, .08, .3, .52, 1.66, .24); for (const z of [-.5, .08, .66]) q.cyl(A.metal, x + Math.sign(x) * .1, -.14, z, .16, .14, 'x').cyl(this.mats.wheels, x + Math.sign(x) * .16, -.14, z, .08, .06, 'x'); for (let i = 0; i < 7; i++) q.box(A.dark, x, .12, -.5 + i * .19, .33, .06, .09, .02); } q.box(s, 0, .3, .5, .4, .06, .3, .02).to(f); g.userData.knee = f; g.userData.foot = f;
  }
  stance(c) { return { hip: 1.5 - Math.max(c.kL, c.kR) * .1, z: 0, body: [0, .02, 0], head: [0, 1.6, .02], hs: .92 }; }
  limbs(k, q) {
    const { c } = k; for (const [L, sd] of L_R) {
      const g = this.parts['arm' + L], u = g.userData, rest = Math.abs(c['a' + L + 'z'] - .1) < .35 && Math.abs(c['a' + L + 'x']) < .8; this.tuck(g, q, sd * 1.6, 1.18 + k.br, .05, sd * .6, .35, -.6); g.rotation.set(lerp(c['a' + L + 'x'] - (rest ? .28 : 0), PI / 2, q), 0, sd * lerp(c['a' + L + 'z'] + (rest ? .34 : .1), 0, q)); u.elbow.rotation.x = lerp(c['e' + L] - (rest ? .75 : 0), 0, q); u.elbow.rotation.z = rest ? -sd * .3 * k.rb : 0;
      const o = .2 + .16 * Math.sin(k.tm * 2.4 + sd) * k.on + (rest ? 0 : .3 * Math.abs(Math.sin(k.tm * 7)) * k.on); u.jaws[0].rotation.z = -o; u.jaws[1].rotation.z = o;
      const l = this.parts['leg' + L]; this.tuck(l, q, sd * .62, 0, 0, sd * .5, .2, -.6); l.rotation.set(lerp(c['l' + L] * .45, 1.2, q), 0, 0); u.k = 0; l.userData.foot.rotation.x = lerp(-c['l' + L] * .45, 0, q);
    }
    this.shell(k, { y: .1, z: -.5, rx: .1, sx: .8, sy: .92, sz: .42 }); this.topAt(k, [this.topK.R[0], this.topK.R[1] + .02, this.topK.R[2] - .44, this.topK.R[3]]);
    this.roll(k, (rear, sd) => rear ? { x: sd * .98, y: .36, z: -.86, s: .7 } : { x: sd * 1.02, y: 1.62, z: -.12, s: .6, rz: 0 });
  }
  stickAt() { return [-1, 1].map(sd => [this.parts['arm' + (sd < 0 ? 'L' : 'R')].userData.elbow, 0, -.72, .54, 0, .62]); }
};

// ================= 등 장비 =================
const U = (y = 1, z = -.95) => ({ R: [0, y, z, -PI / 2], C: [0, 1.26, -.85, 0] });
Object.assign(TOPS, {
  turbine(b) { b.box(A.dark, 0, 0, 0, .8, .2, 1.3, .08); for (const x of [-1, 1]) b.cyl(this.mats.body, x * .5, .16, .1, .34, 1.2, 'z', .3).cyl(A.chrome, x * .5, .16, .72, .35, .08, 'z').cyl(A.dark, x * .5, .16, .76, .28, .06, 'z').add(new T.ConeGeometry(.1, .24, 16), this.sub, x * .5, .16, .84, PI / 2).cyl(this.core, x * .5, .16, -.53, .22, .04, 'z'); for (const x of [-1, 1]) for (let i = 0; i < 6; i++) b.box(A.metal, x * .5 + Math.cos(i * PI / 3) * .15, .16 + Math.sin(i * PI / 3) * .15, .79, .2, .05, .02, .01, 0, 0, i * PI / 3); return U(1.0, -.98); },
  fan(b) { b.box(this.mats.body, 0, 0, 0, 1.2, .24, 1.3, .1).cyl(A.dark, 0, .3, 0, .12, .5); const c = [0xff5a4d, 0xffc62b, 0x3fa9f5, 0xffffff]; for (let i = 0; i < 4; i++) b.add(poly([[0, 0], [.72, .1], [.8, .42], [.1, .24]], .06, .02).rotateX(-PI / 2), std(c[i], 0, .5), 0, .56, 0, 0, i * PI / 2); b.sph(A.hazard, 0, .62, 0, .14); return U(1.0, -.95); },
  spool(b) { b.box(A.dark, 0, 0, 0, 1.0, .18, 1.3, .06).cyl(std(0xf4f7ff, 0, .7), 0, .42, 0, .42, .9, 'x', .42, 28).cyl(this.sub, -.5, .42, 0, .58, .12, 'x').cyl(this.sub, .5, .42, 0, .58, .12, 'x').cyl(A.chrome, 0, .42, 0, .12, 1.3, 'x'); for (let i = 0; i < 6; i++) b.add(new T.TorusGeometry(.43, .025, 6, 26).rotateY(PI / 2), A.metal, -.36 + i * .145, .42, 0); b.cyl(A.metal, 0, .2, -.8, .06, .5, 'z').add(new T.ConeGeometry(.1, .22, 12), this.sub, 0, .2, -1.1, -PI / 2); return { ...U(1.0, -.95), C: [0, 1.22, -.8, 0] }; },
  shell(b) { const m = std(0xffd9a0, .1, .5), n = std(0xf59a5a, .1, .5); b.box(A.dark, 0, 0, 0, 1.0, .16, 1.3, .06); for (let i = 0; i < 16; i++) { const a = i * .62, r = .62 * Math.exp(-i * .115), q = .44 * Math.exp(-i * .11); b.sph(i % 2 ? m : n, Math.cos(a) * r * .8, .34 + i * .045, Math.sin(a) * r * .8, q); } b.add(new T.ConeGeometry(.1, .4, 12), n, 0, 1.18, 0); return U(1.0, -.95); },
  ridge(b) { b.box(this.mats.body, 0, 0, .05, 1.5, .24, 1.9, .1); for (let i = 0; i < 4; i++) { const w = 1.3 - i * .14, z = .72 - i * .46; b.prism(this.sub, [[z - .28, .1], [z + .2, .1], [z + .02, .46 - i * .04], [z - .22, .3]], 0, w, .04); } b.sph(A.joint, 0, .02, -1.0, .16).cyl(this.mats.body, 0, .1, -1.25, .09, .5, 'z', .05).sph(this.sub, 0, .12, -1.55, .15); return { ...U(1.0, -.95), C: [0, 1.22, -.75, 0] }; },
  tank(b) { b.box(A.dark, 0, 0, 0, 1.1, .18, 1.2, .06).sph(new T.MeshPhysicalMaterial({ color: 0xbfeeff, transparent: true, opacity: .38, roughness: .03, clearcoat: 1, depthWrite: false }), 0, .56, 0, .62).add(new T.TorusGeometry(.5, .08, 10, 30).rotateX(PI / 2), this.sub, 0, .16, 0); for (let i = 0; i < 6; i++) b.sph(std([0x5fd6ff, 0xffffff, 0xff8fc0][i % 3], 0, .3), Math.cos(i * 2.2) * .28, .36 + i * .08, Math.sin(i * 2.2) * .26, .1 + (i % 3) * .025); return U(1.0, -.92); },
  // 고장 수리로 모으는 희귀 등 장비
  drill(b) { b.box(A.dark, 0, 0, -.3, .9, .3, .9, .1).cyl(A.hazard, 0, .3, -.1, .42, .5, 'z').cyl(A.dark, 0, .3, .2, .46, .12, 'z'); for (let i = 0; i < 9; i++) b.add(new T.TorusGeometry(.4 - i * .042, .065, 8, 22), i % 2 ? A.metal : A.chrome, 0, .3, .32 + i * .12); b.add(new T.ConeGeometry(.37, 1.25, 22), A.metal, 0, .3, .86, PI / 2); return U(.95, -.98); },
  umbrella(b) { const c = [0xff5a4d, 0xffc62b, 0x39c06a, 0x3fa9f5, 0xb06cf0, 0xff8fc0]; b.box(A.dark, 0, 0, 0, .9, .18, 1.0, .06).cyl(A.wood, 0, .5, 0, .06, 1.1); for (let i = 0; i < 12; i++) { const g = new T.SphereGeometry(.95, 4, 8, i * PI / 6, PI / 6 + .01, 0, 1.15); g.scale(1, .7, 1); b.add(g, std(c[i % 6], 0, .55, { side: T.DoubleSide }), 0, .52, 0); } b.sph(A.white, 0, 1.22, 0, .09); for (const [x, z, r] of [[-.3, .2, .2], [.05, .3, .24], [.34, .1, .18]]) b.sph(A.white, x, .16, z, r, 1.2, .8, 1); return U(.95, -.9); },
  jet(b) { const v = std(0x4b2bb5, .4, .3), p = std(0xff6fd0, .2, .3); b.box(A.dark, 0, 0, 0, .9, .2, 1.3, .08); for (const [x, y, r] of [[-.5, .16, .26], [.5, .16, .26], [0, .42, .32]]) { b.cyl(v, x, y, 0, r, 1.4, 'z').add(new T.ConeGeometry(r, .5, 24), p, x, y, .95, PI / 2).cyl(A.chrome, x, y, -.76, r * 1.1, .14, 'z', r * .8).cyl(this.core, x, y, -.85, r * .75, .04, 'z').add(shapeGeo('star', r * .6, .03).rotateX(-PI / 2), A.hazard, x, y + r, .2); } return U(1.0, -.98); },
  cannon(b) { b.box(A.dark, 0, 0, 0, 1.1, .2, 1.1, .08).cyl(A.joint, 0, .26, -.1, .2, .9, 'x').cyl(this.sub, 0, .4, .3, .36, 1.3, 'z', .3).cyl(A.hazard, 0, .4, .95, .42, .16, 'z').cyl(A.dark, 0, .4, 1.02, .3, .08, 'z').sph(this.sub, 0, .4, -.4, .36).add(shapeGeo('star', .2, .05), this.core, 0, .4, 1.04); for (const x of [-1, 1]) b.add(shapeGeo('star', .22, .06).rotateY(PI / 2), A.hazard, x * .52, .3, -.1); return U(.95, -.95); }
});

// ================= 머리 =================
const own = f => { f.own = 1; return f; };
Object.assign(HEADX, {
  beak: own(function (b, m, s) { for (const x of [-1, 1]) b.cyl(A.dark, x * .2, .5, .3, .19, .1, 'z').sph(this.eye, x * .2, .5, .35, .14, 1, 1.05, .4).sph(A.white, x * .2 + .04, .56, .41, .035); const g = new T.ConeGeometry(.2, .56, 4); g.rotateY(PI / 4); g.scale(1, 1, .72); b.add(g, A.hazard, 0, .27, .56, PI / 2 + .18); for (let i = 0; i < 3; i++) b.add(poly([[-.09, 0], [.09, 0], [.05, .5], [-.12, .44]], .05, .015).rotateY(PI / 2), i % 2 ? m : s, 0, .72, .12 - i * .2, -.35 - i * .25); }),
  goggle: own(function (b, m, s) { b.sph(s, 0, .62, -.06, .45, 1, .72, 1.02).box(A.dark, 0, .46, .3, .78, .16, .1, .04); for (const x of [-1, 1]) b.cyl(A.chrome, x * .2, .46, .36, .2, .12, 'z').cyl(A.dark, x * .2, .46, .4, .165, .08, 'z').sph(this.eye, x * .2, .46, .42, .13, 1, 1, .4); const sm = new T.TorusGeometry(.12, .024, 8, 20, PI * .8); sm.rotateZ(PI * 1.1); b.add(sm, this.eye, 0, .27, .36).box(m, 0, .94, -.06, .12, .1, .7, .04); }),
  spider: own(function (b, m, s) { b.sph(m, 0, .4, .05, .52, 1.05, .8, .95).box(A.dark, 0, .4, .36, .86, .4, .24, .12); for (const [x, y, r] of [[.17, .43, .14], [.4, .5, .09], [.27, .64, .075], [.09, .66, .06]]) for (const q of [-1, 1]) b.sph(this.eye, q * x, y, .5 - x * .28, r, 1, 1, .5); for (const q of [-1, 1]) b.add(new T.ConeGeometry(.07, .28, 12), A.white, q * .13, .1, .44, PI + .2, 0, q * .15).sph(A.white, q * .17 + .05, .5, .53, .032); b.box(s, 0, .8, .02, .16, .08, .6, .03); }),
  crab: own(function (b, m, s) { b.box(m, 0, .3, .1, 1.1, .5, .7, .2).box(s, 0, .14, .4, .8, .14, .2, .06); for (const x of [-1, 1]) b.cyl(A.joint, x * .28, .72, .16, .07, .5).sph(m, x * .28, 1.02, .16, .22).sph(this.eye, x * .28, 1.03, .3, .15, 1, 1, .6).sph(A.dark, x * .28, 1.03, .39, .055).sph(std(0xff9a8a, 0, .8), x * .4, .3, .44, .09, 1, .7, .4); const sm = new T.TorusGeometry(.16, .03, 8, 20, PI * .8); sm.rotateZ(PI * 1.1); b.add(sm, A.dark, 0, .38, .46); }),
  rhino: own(function (b, m, s) { b.box(m, 0, .4, .1, .84, .64, .9, .2).box(m, 0, .26, .6, .7, .44, .6, .18).box(s, 0, .12, .66, .56, .14, .5, .05); for (const x of [-1, 1]) b.sph(A.dark, x * .4, .5, .38, .13, .6, 1, 1).sph(this.eye, x * .43, .51, .42, .095, .6, 1, 1).sph(m, x * .36, .82, -.18, .17, .6, 1.2, .8).sph(A.dark, x * .16, .32, .9, .045); b.add(new T.ConeGeometry(.15, .62, 18), A.white, 0, .72, .74, .35).add(new T.ConeGeometry(.1, .3, 16), A.white, 0, .76, .38, .15); }),
  octo: own(function (b, m, s) { b.sph(m, 0, .66, -.08, .62, 1, 1.08, 1).box(m, 0, .2, .05, .8, .3, .7, .14); for (const x of [-1, 1]) b.sph(A.white, x * .24, .5, .42, .17, 1, 1.1, .5).sph(this.eye, x * .24, .5, .48, .115, 1, 1.1, .5).sph(A.dark, x * .24, .5, .53, .05); b.add(new T.TorusGeometry(.09, .05, 10, 20), s, 0, .24, .46); for (const [x, y, z] of [[.3, 1.05, .1], [-.32, .98, .14], [0, 1.2, .12], [.42, .8, .16]]) b.sph(s, x, y, z, .09, 1, 1, .5); }),
  // 고장 수리로 모으는 희귀 머리
  unicorn(b, m, s) { const c = [0xff5a4d, 0xffa51f, 0xffe14d, 0x39c06a, 0x3fa9f5, 0xb06cf0]; for (let i = 0; i < 6; i++) b.cyl(std(c[i], .1, .3), 0, .8 + i * .1, .14, .13 - i * .02, .1, 'y', .15 - i * .02); b.add(new T.ConeGeometry(.03, .1, 10), A.white, 0, 1.4, .14); for (let i = 0; i < 6; i++) b.sph(std(c[i], 0, .5), 0, .78 - i * .12, -.32 - Math.sin(i * .6) * .12, .15); },
  pirate(b, m, s) { const k = std(0x23262f, .1, .6); b.sph(k, 0, .74, -.04, .44, 1, .6, 1).add(poly([[-.72, .0], [-.4, .42], [0, .54], [.4, .42], [.72, .0], [0, .12]], .1, .03), k, 0, .72, .26).add(new T.TorusGeometry(.42, .03, 8, 30, PI), A.hazard, 0, .74, .39).add(shapeGeo('star', .13, .03), A.white, 0, .98, .38); b.cyl(A.dark, .15, .43, .39, .15, .05, 'z'); },
  wizard(b) { const v = std(0x4a35b8, .1, .55); b.cyl(v, 0, .76, -.02, .62, .07).add(new T.ConeGeometry(.4, .7, 24), v, 0, 1.1, -.06, -.12).add(new T.ConeGeometry(.13, .42, 16), v, .04, 1.5, -.22, -.8).cyl(A.hazard, 0, .84, -.03, .4, .1); for (const [x, y] of [[-.12, 1.05], [.14, 1.18]]) b.add(shapeGeo('star', .08, .02), A.hazard, x, y, .24, -.3); b.sph(A.hazard, .06, 1.62, -.4, .07); },
  bolt(b, m, s) { for (const x of [-1, 1]) b.add(poly([[.06, .0], [.2, .34], [.08, .34], [.24, .8], [-.12, .28], [.0, .28], [-.1, 0]].map(q => [q[0] * x, q[1]]), .08, .02), A.hazard, x * .22, .72, -.06, 0, 0, -x * .3).sph(this.core, x * .5, 1.42, -.03, .09); b.cyl(A.chrome, 0, .8, -.05, .3, .1); }
});

RM.FORM = FORM; RM.formOf = formOf; RM.TOPT = TOPT; RM.WH = WH;
})();
