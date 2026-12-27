// 변신 로봇 정비소: 3D 모양 (로봇, 도시, 동물 친구)
(() => {
const T = THREE, PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };

// ================= 재질 =================
const std = (color, metalness, roughness, o = {}) => new T.MeshStandardMaterial({ color, metalness, roughness, ...o });
const paint = color => new T.MeshPhysicalMaterial({ color, metalness: .42, roughness: .3, clearcoat: 1, clearcoatRoughness: .08 });
const MAT = {
  metal: std(0xaeb7c2, .92, .32), chrome: std(0xeef3f8, 1, .12), dark: std(0x2b313c, .65, .48), joint: std(0x596270, .85, .4),
  rubber: std(0x17191d, 0, .86), glass: new T.MeshPhysicalMaterial({ color: 0x12324d, metalness: .3, roughness: .06, clearcoat: 1, clearcoatRoughness: .03 }),
  lamp: std(0xffffff, 0, .3, { emissive: 0xfff2cc, emissiveIntensity: .9 }), tail: std(0xc21818, 0, .3, { emissive: 0xff2010, emissiveIntensity: .5 }),
  amber: std(0xffa51f, 0, .35, { emissive: 0xff8800, emissiveIntensity: .35 }), white: paint(0xf6f8fb), hazard: std(0xf6b21b, .1, .5),
  wood: std(0xb9854f, 0, .8), leaf: std(0x4fa548, 0, .85), leaf2: std(0x6fbd4c, 0, .85), stone: std(0x9aa0a8, 0, .9), cream: std(0xf7ead2, 0, .8)
};

// ================= 모양 쌓기: 재질별로 하나로 합친다 =================
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), ONE = new T.Vector3(1, 1, 1);
function roundBox(w, h, d, r) {
  r = Math.min(r, w / 2, h / 2, d / 2);
  const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r, hs = 1 / 6, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sx = Math.sign(x), sy = Math.sign(y), sz = Math.sign(z);
    v.set(x - sx * hs, y - sy * hs, z - sz * hs).normalize();
    p.setXYZ(i, bx * sx + v.x * r, by * sy + v.y * r, bz * sz + v.z * r); n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
class Build {
  constructor() { this.m = new Map(); }
  add(g, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed();
    g.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), ONE));
    if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g); return this;
  }
  box(mat, x, y, z, w, h, d, r = .05, rx = 0, ry = 0, rz = 0) { return this.add(roundBox(w, h, d, r), mat, x, y, z, rx, ry, rz); }
  // 축: 'x','y','z'
  cyl(mat, x, y, z, r, h, ax = 'y', r2 = r, seg = 24) { return this.add(new T.CylinderGeometry(r, r2, h, seg), mat, x, y, z, ax === 'z' ? PI / 2 : 0, 0, ax === 'x' ? PI / 2 : 0); }
  sph(mat, x, y, z, r, sx = 1, sy = 1, sz = 1) { const g = new T.SphereGeometry(r, 22, 16); g.scale(sx, sy, sz); return this.add(g, mat, x, y, z); }
  // 옆모습(z,y 점들)을 x 방향으로 늘린 모양
  prism(mat, pts, x, w, r = .05) {
    const s = new T.Shape(pts.map(([z, y]) => new T.Vector2(z, y)));
    const g = new T.ExtrudeGeometry(s, { depth: w - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelOffset: -r, bevelSegments: 2, curveSegments: 6 });
    g.translate(0, 0, -(w - 2 * r) / 2); g.rotateY(-PI / 2); return this.add(g, mat, x, 0, 0);
  }
  to(group, shadow = true) {
    for (const [mat, gs] of this.m) {
      let n = 0; const prims = []; gs.forEach(g => { prims.push([n, g.attributes.position.count]); n += g.attributes.position.count; });
      const g = new T.BufferGeometry(); g.userData.prims = prims;
      for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * s); let o = 0; gs.forEach(q => { a.set(q.attributes[k].array, o); o += q.attributes[k].array.length; }); g.setAttribute(k, new T.BufferAttribute(a, s)); }
      const q = new T.Mesh(g, mat); q.castShadow = shadow; q.receiveShadow = shadow; group.add(q);
    }
    return group;
  }
}
const canvasTex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const FONT = '"RobotDo","Do Hyeon","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
function textPlane(text, w, h, { fg = '#fff', bg = null, edge = null, round = .18, size = .74 } = {}) {
  const H = 160, W = Math.round(H * w / h);
  const map = canvasTex(W, H, c => {
    if (bg) { c.fillStyle = bg; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, H * round); c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = 9; c.stroke(); } }
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = H * size; c.font = s + 'px ' + FONT; const m = c.measureText(text).width; if (m > W * .86) c.font = (s *= W * .86 / m) + 'px ' + FONT; c.fillText(text, W / 2, H * .54);
  });
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, transparent: true, roughness: .5, metalness: .05, polygonOffset: true, polygonOffsetFactor: -2 }));
}

// ================= 도형 =================
const SHAPES = { circle: '동그라미', tri: '세모', square: '네모', star: '별', heart: '하트' };
function shape2d(kind, r) {
  const s = new T.Shape();
  if (kind === 'circle') s.absarc(0, 0, r * .92, 0, PI * 2);
  else if (kind === 'heart') { s.moveTo(0, -r); s.bezierCurveTo(-r * 1.5, -r * .05, -r * 1.02, r * 1.05, 0, r * .45); s.bezierCurveTo(r * 1.02, r * 1.05, r * 1.5, -r * .05, 0, -r); }
  else {
    const n = kind === 'tri' ? 3 : kind === 'square' ? 4 : 10, off = kind === 'square' ? PI / 4 : PI / 2;
    for (let i = 0; i < n; i++) { const a = off + i * 2 * PI / n, q = kind === 'star' && i % 2 ? r * .48 : r * (kind === 'tri' ? 1.12 : 1.05); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q - (kind === 'tri' ? r * .2 : 0)); }
    s.closePath();
  }
  return s;
}
const shapeGeo = (kind, r, d) => new T.ExtrudeGeometry(shape2d(kind, r), { depth: d, bevelEnabled: true, bevelSize: r * .08, bevelThickness: r * .08, bevelSegments: 2, curveSegments: 20 });

// ================= 로봇 =================
const DEFS = {
  yeonwoo: { name: '연우봇', car: '별똥별차',  main: 0x1fa7e0, sub: 0xffd23c, num: '6',  eye: 0xffe14d, siren: [0xffe14d, 0xffe14d], hello: '안녕! 나는 연우봇이야! 같이 출동하자!', size: 1 },
  siwoo:   { name: '시우봇', car: '로켓차',    main: 0xf3f5fa, sub: 0x3a5bd9, num: '10', eye: 0x5fe3ff, siren: [0x5fe3ff, 0x5fe3ff], hello: '안녕! 나는 시우봇이야! 우주까지 날아가자!', size: 1.06, rd: 1 },
  rinwoo:  { name: '린우봇', car: '얼음과자차', main: 0xff7fb2, sub: 0xffd6e6, num: '5',  eye: 0xffa6d2, siren: [0xff6fae, 0xffa6d2], hello: '안녕! 나는 린우봇이야! 달콤한 간식 먹을래?', size: .84, rd: 1 },
  papa:    { name: '아빠봇', car: '캠핑차',    main: 0x2b4568, sub: 0xf08a3c, num: '1',  eye: 0xffc46b, siren: [0xffa31a, 0xffa31a], hello: '안녕! 나는 아빠봇이야! 힘쓰는 일은 맡겨 줘!', size: 1.2, big: 1.08 },
  mama:    { name: '엄마봇', car: '꽃차',      main: 0xa98be8, sub: 0xfff1d6, num: '1',  eye: 0xffb7e6, siren: [0xffb7e6, 0xffb7e6], hello: '안녕! 나는 엄마봇이야! 우리 모두 사이좋게 놀자!', size: 1.08, rd: 1 },
  curi:    { name: '큐리봇', car: '도마뱀차',  main: 0xc06a2c, sub: 0xf6e3bd, num: '4',  eye: 0xffc46a, siren: [0xffb648, 0xffb648], colors: { arms: 0x4a2f22, legs: 0x4a2f22 }, hello: '안녕! 나는 도마뱀 로봇 큐리봇이야! 꼬리를 살랑살랑!', size: .86, rd: 1 },
  fire:   { name: '불끄미', car: '소방차',   main: 0xd9202b, sub: 0xf5f7fa, num: '119', eye: 0x5fe3ff, siren: [0xff2a1c, 0xff2a1c], hello: '안녕! 나는 소방 로봇 불끄미야!' },
  police: { name: '번쩍이', car: '경찰차',   main: 0x1f56c9, sub: 0xf5f7fa, num: '112', eye: 0xffe14d, siren: [0xff2a1c, 0x2a6bff], hello: '안녕! 나는 경찰 로봇 번쩍이야!' },
  ambul:  { name: '호호',   car: '구급차',   main: 0xf4f6f9, sub: 0xe8432e, num: '119', eye: 0x64f2a4, siren: [0x35d06a, 0x35d06a], hello: '안녕! 나는 구급 로봇 호호야!' },
  digger: { name: '영차',   car: '포클레인', main: 0xf5ae15, sub: 0x343b48, num: '7',   eye: 0xff9a3d, siren: [0xffa31a, 0xffa31a], hello: '안녕! 나는 일꾼 로봇 영차야!' },
  racer:  { name: '쌩쌩이', car: '경주차',   main: 0xff5a1f, sub: 0x22c1c3, num: '3',   eye: 0x7dffea, siren: [0x35e0ff, 0x35e0ff], hello: '안녕! 나는 날쌘 로봇 쌩쌩이야!', size: .9, slim: .86, low: 1 },
  tiger:  { name: '어흥이', car: '호랑이차', main: 0x7a3fd1, sub: 0xffc22e, num: '5',   eye: 0xb6ff4d, siren: [0xffd21f, 0xffd21f], hello: '어흥! 나는 호랑이 로봇 어흥이야!', size: .97 },
  dump:   { name: '듬직이', car: '덤프차',   main: 0x1f9e78, sub: 0xffe9c2, num: '8',   eye: 0xffd66b, siren: [0xffa31a, 0xffa31a], hello: '안녕! 나는 커다란 로봇 듬직이야!', size: 1.2, big: 1.1 },
  dino:   { name: '쿵쿵이', car: '공룡차',   main: 0x5fae2e, sub: 0xf06a3a, num: '6',   eye: 0xffe14d, siren: [0xff7a1f, 0xff7a1f], hello: '크앙! 나는 공룡 로봇 쿵쿵이야!', size: 1.1, big: 1.22 }
};
// 다른 파일(forms.js)에서 더하는 머리와 등 장비
const TOPS = {}, HEADX = {};
const HEADS = ['round', 'visor', 'horn', 'crown', 'fin', 'tiger', 'hat', 'dino', 'star', 'space', 'ribbon', 'cap', 'flower', 'gecko'];
const HEAD0 = { yeonwoo: 'star', siwoo: 'space', rinwoo: 'ribbon', papa: 'cap', mama: 'flower', curi: 'gecko', fire: 'round', police: 'visor', ambul: 'round', digger: 'horn', racer: 'fin', tiger: 'tiger', dump: 'hat', dino: 'dino' };

class Robot {
  constructor(id, look = {}) {
    this.id = id; const d = this.def = DEFS[id]; this.t = 0; this.time = Math.random() * 9; this.power = 1; this.sirenOn = 0; this.dig = 0; this.pose = {}; this.cur = {}; this.wheelSpin = 0; this.moving = 0; this.steer = 0;
    this.root = new T.Group(); this.root.scale.setScalar(d.size || 1); this.hip = new T.Group(); this.root.add(this.hip);
    const c = this.colors = { body: d.main, head: d.main, arms: d.main, legs: d.main, wheels: { yeonwoo: 0xffd23c, siwoo: 0x3a5bd9, rinwoo: 0xff4f93, papa: 0xf08a3c, curi: 0xc06a2c, mama: 0xfff1d6, digger: 0xf5ae15, racer: 0x22c1c3, tiger: 0xffc22e, dino: 0xf06a3a }[id] || 0xdfe5ec, ...(d.colors || {}), ...(look.colors || {}) };
    this.mats = {}; for (const k in c) { this.mats[k] = paint(c[k]); this.setColor(k, c[k]); }
    this.sub = paint(d.sub);
    this.eye = std(0x222831, 0, .25, { emissive: d.eye, emissiveIntensity: 1.6 });
    this.core = std(0xffffff, 0, .3, { emissive: d.eye, emissiveIntensity: 1.3 });
    this.sir = d.siren.map(q => std(q, 0, .25, { emissive: q, emissiveIntensity: .25, transparent: true, opacity: .93 }));
    this.topKind = look.top || d.top || id; this.parts = {}; this.torso(); this.arm(-1); this.arm(1); this.leg(-1); this.leg(1); this.wheels(); this.topper();
    this.setHead(look.head || HEAD0[id]); this.setCore(look.core || 'star'); this.setSticker(look.sticker || null);
    this.update(0);
  }
  part(name, region, parent) { const g = new T.Group(); g.userData.part = name; g.userData.region = region; parent.add(g); this.parts[name] = g; return g; }
  setColor(region, c) { this.colors[region] = c; const m = this.mats[region]; if (!m) return; const gold = c === 0xe8b030, silver = c === 0xc9d1da; m.color.set(c); m.metalness = gold || silver ? .95 : .42; m.roughness = gold || silver ? .2 : .3; }

  torso() {
    const g = this.part('body', 'body', this.hip), b = new Build(), m = this.mats.body, s = this.sub, id = this.id, A = MAT;
    const pol = this.def.pol || id === 'police' || id === 'racer' || id === 'yeonwoo', dig = id === 'digger'; this.pol = pol;
    // 운전석 겸 가슴
    if (id === 'racer') b.prism(m, [[-.65, .06], [.6, .06], [.62, .8], [.0, 1.42], [-.65, 1.5]], 0, 1.98, .1);
    else if (pol) b.prism(m, [[-.65, .06], [.6, .06], [.62, .86], [.12, 1.52], [-.65, 1.56]], 0, 1.98, .07);
    else if (this.def.rd) b.prism(m, [[-.65, .06], [.6, .06], [.69, .3], [.7, .6], [.62, .95], [.42, 1.38], [.2, 1.58], [-.1, 1.66], [-.65, 1.62]], 0, 1.98, .14);
    else if (id === 'ambul') b.prism(m, [[-.65, .06], [.62, .06], [.68, .5], [.62, .88], [.32, 1.56], [-.65, 1.62]], 0, 1.98, .08);
    else b.prism(m, [[-.65, .06], [.62, .06], [.66, .82], [.5, 1.58], [-.65, 1.62]], 0, 1.98, dig ? .04 : .07);
    // 앞유리와 옆유리
    const gl = id === 'racer' ? [.325, 1.13, -.78, .68] : pol ? [.375, 1.19, -.65, .72] : this.def.rd ? [.55, 1.18, -.43, .56] : id === 'ambul' ? [.482, 1.22, -.415, .6] : [.595, 1.2, -.208, .62];
    b.box(A.dark, 0, gl[1], gl[0] - .015, 1.8, gl[3] + .08, .05, .02, gl[2]).box(A.glass, 0, gl[1], gl[0], 1.7, gl[3], .06, .03, gl[2]);
    b.box(A.dark, -.32, gl[1] - gl[3] * .34, gl[0] + .075, .56, .025, .02, .01, gl[2], 0, .22).box(A.dark, .4, gl[1] - gl[3] * .34, gl[0] + .075, .56, .025, .02, .01, gl[2], 0, .22);
    for (const x of [-1, 1]) {
      b.box(A.glass, x * .985, 1.16, -.16, .03, .46, .72, .015).box(A.dark, x * .98, 1.16, -.16, .025, .52, .78, .01);
      b.box(A.dark, x * .992, .62, -.16, .008, 1.0, .015, .003).box(A.chrome, x * 1.0, .82, -.36, .04, .05, .18, .02);
      b.box(s, x * .985, .66, -.05, .03, .16, 1.16, .01);
      b.box(A.dark, x * 1.08, 1.12, .5, .16, .05, .05, .02).box(m, x * 1.17, 1.16, .5, .09, .3, .16, .04);
    }
    // 등쪽 기계 장치
    b.box(A.dark, 0, .8, -.68, 1.7, 1.3, .1, .04);
    for (let i = 0; i < 5; i++) b.box(A.metal, 0, .36 + i * .2, -.74, 1.2, .07, .05, .02);
    b.box(A.dark, 0, .02, 0, 1.5, .16, 1.0, .05).cyl(A.joint, 0, -.02, 0, .24, 1.55, 'x');
    b.box(A.dark, 0, 1.64, -.12, .8, .06, .7, .02);  // 목 구멍
    b.to(g);
    // 앞부분 (경찰차는 앞뒤로 미끄러짐)
    const nose = this.nose = new T.Group(); g.add(nose); const n = new Build(), z = pol ? .64 : this.def.rd ? .69 : id === 'ambul' ? .67 : .66;
    if (pol) n.box(m, 0, .45, z - .28, 1.96, .72, .62, .12);
    if (this.def.rd) n.box(s, 0, .46, z + .01, 1.06, .52, .08, .2); else n.box(A.dark, 0, .46, z + .01, 1.06, .52, .08, .05);
    if (!this.def.rd) for (const y of [.26, .36, .56, .66]) n.box(A.chrome, 0, y, z + .05, .98, .035, .05, .015);
    for (const x of [-1, 1]) {
      n.box(A.dark, x * .74, .52, z + .02, .36, .32, .08, .06);
      if (dig || this.def.rd) n.cyl(A.chrome, x * .74, .52, z + .07, .15, .06, 'z').cyl(A.lamp, x * .74, .52, z + .09, .12, .06, 'z');
      else n.box(A.chrome, x * .74, .54, z + .045, .31, .23, .06, .05).box(A.lamp, x * .74, .54, z + .065, .26, .18, .06, .05);
      n.box(A.amber, x * .74, .34, z + .05, .28, .06, .05, .02);
    }
    n.box(id === 'fire' ? A.chrome : A.dark, 0, .11, z + .06, 2.04, .22, .2, .06).box(s, 0, .11, z + .16, .6, .13, .03, .02);
    n.cyl(A.chrome, 0, .47, z + .06, .25, .07, 'z').cyl(A.dark, 0, .47, z + .085, .205, .05, 'z');
    n.to(nose); this.coreAt = new T.Vector3(0, .47, z + .1);
    // 이름표 (첫 글자 끼우기 자리)
    const plate = this.part('plate', 'body', nose); const tp = textPlane(this.def.car, .58, .14, { fg: '#1b2433', bg: '#ffffff', edge: '#1b2433' }); tp.position.set(0, .11, z + .178); plate.add(tp);
    this.partCore = this.part('core', 'body', nose);
    // 보닛 또는 삽날: 로봇일 때 가슴 방패
    if (pol || dig) {
      const f = this.flip = new T.Group(); g.add(f); const q = new Build();
      if (pol) { q.prism(m, [[0, -.06], [.62, -.12], [.62, -.03], [0, .06]], 0, 1.9, .03).box(s, 0, .0, .3, .5, .03, .56, .01, .13); q.box(A.dark, 0, -.12, .3, 1.5, .04, .44, .03, .1); q.box(this.eye, -.45, -.145, .3, .34, .03, .07, .015, .1).box(this.eye, .45, -.145, .3, .34, .03, .07, .015, .1); f.position.set(0, .86, .62); }
      else { q.prism(A.metal, [[.12, -.3], [.3, -.34], [.2, 0], [.32, .34], [.16, .34], [.06, 0]], 0, 2.2, .03); for (let i = 0; i < 5; i++) q.box(i % 2 ? A.dark : A.hazard, -.84 + i * .42, .3, .29, .4, .1, .07, .02); q.box(A.dark, -.6, 0, -.02, .14, .16, .4, .04).box(A.dark, .6, 0, -.02, .14, .16, .4, .04); f.position.set(0, .1, .84); }
      q.to(f);
    }
    // 경광등
    const lb = this.lightbar = new T.Group(); g.add(lb); lb.position.set(0, id === 'racer' ? 1.46 : pol ? 1.56 : 1.64, pol ? -.02 : .28); const l = new Build();
    if (id === 'racer') l.box(A.dark, 0, .02, 0, .5, .06, .4, .02).box(this.sir[0], 0, .06, .05, .3, .06, .2, .03);
    else if (id === 'tiger' || id === 'dino') { l.cyl(A.chrome, 0, .1, .05, .045, 1.7, 'x'); for (const x of [-.6, -.2, .2, .6]) l.cyl(A.dark, x, .14, .08, .13, .14, 'z').cyl(this.sir[0], x, .14, .16, .105, .04, 'z'); }
    else if (dig || id === 'dump') l.cyl(A.dark, .72, .02, -.2, .13, .06).cyl(this.sir[0], .72, .13, -.2, .1, .18).cyl(A.dark, -.72, .02, -.2, .13, .06).cyl(this.sir[1], -.72, .13, -.2, .1, .18);
    else l.box(A.dark, 0, .03, 0, 1.6, .07, .26, .03).box(this.sir[0], -.5, .12, 0, .56, .14, .22, .06).box(this.sir[1], .5, .12, 0, .56, .14, .22, .06).box(A.chrome, 0, .11, 0, .36, .13, .2, .05);
    l.to(lb);
    if (id === 'tiger') { const q = new Build(); for (const x of [-1, 1]) for (let i = 0; i < 3; i++) q.box(s, x * 1.0, .25 + i * .16, -.38 + i * .06, .03, .07, .42 - i * .08, .01, .35); q.box(A.chrome, 0, .2, z + .2, 1.5, .07, .07, .03).box(A.chrome, -.42, .42, z + .16, .06, .5, .06, .02).box(A.chrome, .42, .42, z + .16, .06, .5, .06, .02); q.to(nose); }
    if (id === 'dino') { const q = new Build(); for (let i = 0; i < 7; i++) q.add(new T.ConeGeometry(.07, .2, 10), A.white, -.6 + i * .2, .26, z + .16, PI); q.to(nose); }
    if (id === 'dump') { const q = new Build(); q.box(s, 0, .9, z + .02, 1.94, .1, .06, .02); for (const x of [-1, 1]) q.cyl(A.chrome, x * .9, 1.35, -.72, .07, 1.3); q.to(g); }
    this.stickers = [];
  }

  arm(sd) {
    const L = sd < 0 ? 'L' : 'R', g = this.part('arm' + L, 'arms', this.hip), b = new Build(), m = this.mats.arms, s = this.sub, A = MAT;
    const rd = this.def.rd; if (rd) b.sph(m, 0, .02, 0, .44, .93, .86, .9).cyl(s, sd * .36, .02, 0, .22, .06, 'x'); else b.box(m, 0, .02, 0, .8, .7, .78, .12).box(s, sd * .385, .02, 0, .05, .42, .5, .02);
    b.cyl(A.joint, -sd * .42, .02, 0, .17, .16, 'x').box(A.dark, -sd * .3, .0, 0, .3, .4, .5, .05);
    b.cyl(A.chrome, sd * .41, .02, 0, .09, .04, 'x').cyl(A.joint, 0, -.42, 0, .2, .3).cyl(A.metal, .13, -.5, .13, .035, .5).cyl(A.metal, -.13, -.5, .13, .035, .5);
    b.box(A.dark, 0, -.56, -.06, .46, .42, .42, .08); b.to(g);
    const e = new T.Group(); e.position.y = -.74; g.add(e); const f = new Build();
    f.cyl(A.joint, 0, 0, 0, .17, .56, 'x').cyl(A.chrome, 0, 0, 0, .1, .62, 'x');
    if (rd) f.cyl(m, 0, -.56, 0, .34, .88, 'y', .4, 32).cyl(s, 0, -1.03, 0, .415, .12, 'y', .415, 32).cyl(s, 0, -.13, 0, .33, .06, 'y', .33, 32); else f.box(m, 0, -.62, 0, .78, 1.0, .7, .1);
    f.box(s, sd * .385, -.62, 0, .04, .82, .3, .015).box(A.dark, 0, -1.13, 0, .62, .08, .56, .03);
    if (!rd) { f.box(A.dark, 0, -.62, .35, .44, .6, .03, .02); for (let i = 0; i < 4; i++) f.box(A.metal, 0, -.42 - i * .13, .37, .36, .05, .03, .015); }
    f.box(A.dark, 0, -.18, .1, .6, .1, .6, .04);
    for (const y of [-.24, -1.0]) for (const z of [-.24, .24]) f.cyl(A.chrome, sd * .395, y, z, .028, .025, 'x', .028, 10);
    f.to(e);
    const num = textPlane(this.def.num, .62, .4, { fg: this.id === 'ambul' ? '#e8432e' : this.id === 'digger' ? '#232a35' : '#ffffff' });
    num.position.set(sd * .41, -.62, 0); num.quaternion.setFromEuler(new T.Euler(-PI / 2, 0, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, sd * PI / 2, 0))); e.add(num);
    // 손
    const h = new T.Group(); h.position.y = -1.16; e.add(h); const k = new Build();
    k.cyl(A.joint, 0, -.03, 0, .13, .14).box(A.dark, 0, -.2, 0, .4, .28, .36, .08);
    for (let i = 0; i < 3; i++) k.box(A.metal, -.03 * sd, -.4, -.12 + i * .125, .24, .24, .105, .045).box(A.joint, -.1 * sd, -.52, -.12 + i * .125, .2, .12, .1, .045);
    k.box(A.metal, -.2 * sd, -.28, .2, .14, .26, .12, .05, .3); k.to(h);
    if (sd > 0 && this.id === 'fire') { const w = new Build(); w.cyl(A.chrome, 0, -.9, .5, .09, .8, 'y', .13).cyl(A.dark, 0, -.6, .5, .15, .26).cyl(A.hazard, 0, -1.3, .5, .15, .07); this.gun = w.to(new T.Group()); e.add(this.gun); this.nozzle = new T.Object3D(); this.nozzle.position.set(0, -1.4, .5); e.add(this.nozzle); }
    if (this.id === 'curi') { const t = new Build(); for (let i = 0; i < 4; i++) t.sph(s, (-.2 + i * .13), -.62 + Math.abs(i - 1.5) * .06, .16, .085); t.to(h); }
    g.userData.elbow = e; g.userData.hand = h;
  }

  leg(sd) {
    const L = sd < 0 ? 'L' : 'R', g = this.part('leg' + L, 'legs', this.hip), b = new Build(), m = this.mats.legs, s = this.sub, A = MAT;
    b.sph(A.joint, 0, 0, 0, .24).box(A.dark, 0, -.42, 0, .56, .74, .5, .08).box(m, sd * .12, -.44, .02, .66, .6, .68, .09).box(s, sd * .44, -.44, 0, .05, .4, .4, .02);
    b.cyl(A.metal, -sd * .24, -.6, -.28, .04, .6).cyl(A.chrome, -sd * .24, -.8, -.28, .026, .5); b.to(g);
    const k = new T.Group(); k.position.y = -.98; g.add(k); const f = new Build();
    f.cyl(A.joint, 0, 0, 0, .19, .74, 'x').cyl(A.chrome, 0, 0, 0, .1, .8, 'x').box(m, 0, .02, .27, .5, .36, .2, .08);
    if (this.def.rd) f.cyl(m, 0, -.56, 0, .38, .82, 'y', .47, 32).cyl(s, 0, -1.0, 0, .48, .14, 'y', .48, 32); else f.box(m, 0, -.6, 0, .92, .96, .8, .1);
    f;
    if (!this.def.rd) { f.box(s, 0, -.55, .41, .5, .62, .04, .02).box(A.dark, 0, -.62, .43, .3, .4, .03, .02); for (let i = 0; i < 3; i++) f.box(A.metal, 0, -.5 - i * .12, .445, .24, .05, .03, .015); }
    // 자동차일 때 뒤쪽 모습
    f.box(A.dark, 0, -1.09, 0, .84, .05, .72, .02).box(A.tail, sd * .28, -1.115, -.12, .24, .04, .3, .015).box(A.amber, sd * .28, -1.115, .12, .24, .04, .12, .015);
    f.box(A.dark, sd * .3, -.55, .28, .4, .92, .3, .08); f.to(k);
    const a = new T.Group(); a.position.y = -1.13; k.add(a); const q = new Build();
    q.prism(m, [[-.38, -.34], [.62, -.34], [.62, -.2], [.28, -.02], [-.38, -.02]], 0, .9, .05).box(A.dark, 0, -.33, .12, .94, .1, 1.02, .04).box(s, 0, -.2, .52, .6, .08, .2, .03, .5).cyl(A.joint, 0, .0, 0, .18, .5, 'x'); q.to(a);
    if (this.id === 'curi') { const t = new Build(); for (let i = 0; i < 4; i++) t.sph(s, -.33 + i * .22, -.27, .66, .12, 1, .8, 1.1); t.to(a); }
    g.userData.knee = k; g.userData.foot = a;
  }

  wheels() {
    const big = this.id === 'digger' ? 1.12 : this.def.big || 1;
    ['FL', 'FR', 'RL', 'RR'].forEach((n, i) => {
      const sd = i % 2 ? 1 : -1, rear = i > 1, g = this.part('wheel' + n, 'wheels', rear && !this.def.form ? this.parts['leg' + 'LR'[i % 2]].userData.knee : this.hip), sp = new T.Group(); g.add(sp); const b = new Build(), A = MAT;
      for (const h of [0, PI]) { const tire = new T.LatheGeometry([[.24, -.15], [.36, -.16], [.415, -.12], [.43, -.05], [.43, .05], [.415, .12], [.36, .16], [.24, .15]].map(p => new T.Vector2(p[0], p[1])), 18, h, PI); tire.rotateZ(PI / 2); b.add(tire, A.rubber); } // 반쪽 둘: 반으로 접을 수 있게
      for (let k = 0; k < 18; k++) { const a = k * PI / 9; b.box(A.rubber, k % 2 ? .06 : -.06, Math.cos(a) * .428, Math.sin(a) * .428, .16, .035, .06, .01, a); }
      b.cyl(A.dark, 0, 0, 0, .27, .2, 'x').cyl(this.mats.wheels, sd * .1, 0, 0, .25, .08, 'x', .25, 28).cyl(A.dark, sd * .125, 0, 0, .19, .05, 'x');
      for (let k = 0; k < 5; k++) { const a = k * PI * .4; b.box(this.mats.wheels, sd * .14, Math.cos(a) * .11, Math.sin(a) * .11, .05, .22, .075, .02, a); }
      b.cyl(A.chrome, sd * .165, 0, 0, .06, .05, 'x'); b.to(sp); g.userData.spin = sp; g.userData.big = big;
      if (rear) g.position.set(sd * .5, -.55, .38);
      g.scale.setScalar(big);
    });
  }

  topper() {
    const g = this.part('top', 'body', this.hip), b = new Build(), A = MAT, s = this.sub, id = this.topKind; this.boom1 = null;
    if (TOPS[id]) { this.topK = TOPS[id].call(this, b, g); b.to(g); return; }
    if (id === 'fire') { // 사다리 (z 방향으로 누움)
      for (const [w, y, z0, z1] of [[.62, 0, -1.25, 1.15], [.46, .1, -.95, 1.55]]) {
        for (const x of [-1, 1]) b.box(A.chrome, x * w / 2, y, (z0 + z1) / 2, .06, .09, z1 - z0, .02);
        for (let z = z0 + .15; z < z1; z += .27) b.cyl(A.metal, 0, y, z, .028, w, 'x', .028, 10);
      }
      b.box(A.dark, 0, -.12, -.6, .8, .14, .5, .05).cyl(A.hazard, 0, -.1, -.6, .3, .12);
      this.topK = { R: [0, .85, -.98, -PI / 2], C: [0, 1.36, -.75, 0] };
    } else if (id === 'police') { // 날개와 추진기
      b.box(A.dark, 0, 0, 0, .7, .2, 1.2, .08).box(s, 0, .1, 0, .5, .08, 1.0, .03);
      for (const x of [-1, 1]) b.cyl(A.metal, x * .5, 0, .1, .19, .9, 'z').cyl(A.dark, x * .5, 0, -.4, .23, .22, 'z', .17).cyl(this.core, x * .5, 0, -.505, .15, .03, 'z').add(new T.ConeGeometry(.19, .3, 24), this.mats.body, x * .5, 0, .7, PI / 2).box(this.mats.body, x * .84, .03, -.1, .6, .06, .5, .025, 0, x * .3, x * .12);
      this.topK = { R: [0, 1.0, -.95, -PI / 2], C: [0, 1.3, -1.05, 0] };
    } else if (id === 'ambul') { // 약상자 배낭
      b.box(A.white, 0, .06, 0, 1.1, .34, 1.3, .1).box(s, 0, .24, 0, .74, .04, .24, .015).box(s, 0, .24, 0, .24, .04, .74, .015).box(A.dark, 0, -.13, 0, 1.0, .08, 1.2, .03);
      for (const z of [-.45, .45]) b.box(A.chrome, 0, .06, z, 1.14, .07, .06, .02);
      this.topK = { R: [0, .95, -.92, -PI / 2], C: [0, 1.3, -.95, 0] };
    } else if (id === 'yeonwoo') { // 별 날개
      b.box(A.dark, 0, 0, 0, .8, .2, 1.3, .08).box(this.mats.body, 0, .14, .1, .56, .2, 1.1, .09); const st = shapeGeo('star', .3, .08); st.rotateX(-PI / 2); b.add(st, s, 0, .24, .15);
      for (const x of [-1, 1]) { const sh = new T.Shape([[0, .5], [1.05, -.25], [1.15, -.75], [0, -.45]].map(q => new T.Vector2(q[0] * x, q[1]))), w = new T.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }); w.rotateX(PI / 2); b.add(w, this.mats.body, x * .38, .06, 0, 0, 0, x * .16); const t2 = new T.ExtrudeGeometry(new T.Shape([[.72, -.02], [1.05, -.25], [1.15, -.75], [.82, -.66]].map(q => new T.Vector2(q[0] * x, q[1]))), { depth: .07, bevelEnabled: false }); t2.rotateX(PI / 2); b.add(t2, s, x * .38, .075, 0, 0, 0, x * .16); b.cyl(A.metal, x * .26, -.02, -.66, .15, .24, 'z', .12).cyl(this.core, x * .26, -.02, -.79, .1, .03, 'z'); }
      this.topK = { R: [0, 1.0, -.95, -PI / 2], C: [0, 1.32, -.85, 0] };
    } else if (id === 'curi') { // 통통한 도마뱀 꼬리
      const tail = std(0xf3e6cf, 0, .62), dot = std(0x3a251b, 0, .7), back = std(0x8a4a20, 0, .7); b.sph(this.mats.body, 0, .02, .15, .5, 1.15, .52, 1.75);
      for (const q of [[.1, .5], [-.16, .2], [.14, -.05], [-.05, -.35], [.05, .8]]) b.sph(back, q[0], .24 - Math.abs(q[1] - .15) * .07, q[1], .13, 1.2, .35, 1);
      for (const x of [-1, 1]) for (let i = 0; i < 13; i++) { const z = .92 - i * .128, w = Math.sqrt(Math.max(.05, 1 - Math.pow((z - .15) / .9, 2))); b.add(new T.ConeGeometry(.055, .15, 8), s, x * .44 * w, .05 + .2 * w, z, 0, 0, -x * .5); }
      const c = new T.CatmullRomCurve3([[0, .02, -.6], [0, .02, -1.0], [.05, .05, -1.45], [.3, .12, -1.85], [.75, .25, -1.95], [1.1, .4, -1.75]].map(q => new T.Vector3(...q))); for (let i = 0; i <= 46; i++) { const u = i / 46, q = c.getPoint(u); b.sph(tail, q.x, q.y, q.z, .215 * (1 - u) + .035); }
      for (const [u, k] of [[.3, 1], [.36, -1], [.55, .4], [.72, -.5]]) { const q = c.getPoint(u), w = .215 * (1 - u) + .035; b.sph(dot, q.x + k * w * .45, q.y + w * .86, q.z, .032); }
      this.topK = { R: [0, .85, -.92, -PI / 2], C: [0, 1.2, -.55, 0] };
    } else if (id === 'siwoo') { // 로켓
      const L = new T.LatheGeometry([[0, 1.45], [.1, 1.3], [.24, 1.0], [.34, .6], [.36, .1], [.34, -.5], [.27, -.85], [0, -.85]].map(q => new T.Vector2(q[0], q[1])).reverse(), 32); L.rotateX(PI / 2); b.add(L, A.white, 0, .2, 0); const N = new T.LatheGeometry([[0, 1.5], [.11, 1.32], [.25, 1.0], [.25, .98]].map(q => new T.Vector2(q[0] + (q[0] ? .008 : 0), q[1])).reverse(), 32); N.rotateX(PI / 2); b.add(N, s, 0, .2, 0);
      b.cyl(s, 0, .2, -.3, .368, .16, 'z', .365, 32).cyl(A.chrome, 0, .55, .3, .15, .06).cyl(A.glass, 0, .57, .3, .11, .06).cyl(A.dark, 0, .2, -.92, .2, .2, 'z', .28).cyl(this.core, 0, .2, -1.03, .2, .03, 'z');
      for (const a of [-1.15, 0, 1.15]) b.add(new T.ExtrudeGeometry(new T.Shape([[-.3, 0], [-.35, .38], [-.7, .55], [-1.0, .5], [-.8, 0]].map(q => new T.Vector2(q[0], q[1]))), { depth: .06, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 1 }).translate(0, .33, -.03).rotateY(-PI / 2).rotateZ(a), this.mats.wheels, 0, .2, 0);
      b.box(A.dark, 0, -.12, -.1, .5, .12, 1.0, .04); this.topK = { R: [0, .75, -1.1, -PI / 2], C: [0, 1.3, -.75, 0] };
    } else if (id === 'rinwoo') { // 커다란 아이스크림
      const c1 = std(0xffd9e6, 0, .55), c2 = std(0xff8fbd, 0, .55), c3 = std(0xffe9f2, 0, .55), cn = std(0xd99a4e, 0, .75); b.box(this.mats.body, 0, 0, 0, 1.2, .22, 1.3, .1).box(s, 0, .13, 0, 1.0, .06, 1.1, .03);
      b.add(new T.ConeGeometry(.4, .95, 28), cn, 0, .3, .28, PI / 2 + PI).sph(c1, 0, .36, -.32, .44).sph(c2, .1, .42, -.72, .38).sph(c3, -.06, .46, -1.06, .3).sph(MAT.tail, 0, .52, -1.36, .12); for (let i = 0; i < 14; i++) b.box([s, A.white, A.tail, this.mats.wheels][i % 4], Math.cos(i * 2.4) * .3, .72 - (i % 3) * .03, -.3 - (i % 5) * .12, .05, .05, .13, .02, 0, i);
      this.topK = { R: [0, .75, -1.0, PI / 2], C: [0, 1.24, -.75, 0] };
    } else if (id === 'papa') { // 카누와 텐트
      const c = this.mats.wheels; for (const x of [-.75, .75]) b.box(A.dark, x, .06, 0, .08, .1, 2.0, .03); for (const z of [-.7, .5]) b.cyl(A.chrome, 0, .12, z, .045, 1.7, 'x');
      const h = new T.SphereGeometry(1, 30, 12, 0, PI * 2, 0, PI / 2); h.scale(.36, .34, 1.35); b.add(h, c, .4, .17, -.1).cyl(A.white, .4, .19, -.1, .02, .02); b.box(A.wood, .4, .17, -.1, .7, .05, .1, .02);
      b.prism(std(0x3f9c62, 0, .8), [[-.62, .16], [.62, .16], [0, .72]], -.42, .8, .03).box(A.lamp, -.42, .3, .32, .3, .24, .04, .02, -.7);
      this.topK = { R: [0, .95, -.92, -PI / 2], C: [0, 1.2, -.65, 0] };
    } else if (id === 'mama') { // 꽃 정원
      b.box(A.wood, 0, .08, 0, 1.6, .36, 1.7, .08).box(A.leaf, 0, .27, 0, 1.44, .12, 1.54, .05).box(s, 0, .1, .86, 1.2, .14, .05, .02);
      const pc = [std(0xff7fa8, 0, .6), std(0xffd24a, 0, .6), std(0xffffff, 0, .6), std(0xff9a5a, 0, .6)]; for (let i = 0; i < 12; i++) { const x = -.51 + (i % 4) * .34, z = -.5 + (i / 4 | 0) * .5, y = .5 + (i * 7 % 3) * .07; b.cyl(A.leaf2, x, .38, z, .022, .3, 'y', .022, 8).sph(A.hazard, x, y + .02, z, .07); for (let k = 0; k < 5; k++) b.sph(pc[(i * 5 + 1) % 4], x + Math.cos(k * 1.257) * .1, y, z + Math.sin(k * 1.257) * .1, .075, 1, .6, 1); }
      this.topK = { R: [0, .95, -.92, -PI / 2], C: [0, 1.18, -.75, 0] };
    } else if (id === 'racer') { // 뒷날개
      for (const x of [-1, 1]) b.box(A.dark, x * .55, .18, -.5, .08, .5, .3, .03, -.2).box(this.mats.body, x * .98, .46, -.6, .06, .36, .7, .03);
      b.prism(this.mats.body, [[-.95, .42], [-.25, .36], [-.25, .44], [-.95, .56]], 0, 1.96, .025).box(s, 0, .5, -.62, .5, .05, .56, .015, .16).box(A.dark, 0, -.02, .1, 1.0, .16, 1.3, .06);
      for (const x of [-.28, .28]) b.cyl(A.metal, x, .1, .2, .13, .9, 'z').cyl(this.core, x, .1, -.26, .1, .03, 'z');
      this.topK = { R: [0, .95, -.92, -PI / 2], C: [0, 1.28, -1.25, 0] };
    } else if (id === 'tiger') { // 지붕 짐칸과 꼬리
      for (const x of [-.7, .7]) b.box(A.dark, x, .12, 0, .08, .08, 1.7, .03); for (let i = 0; i < 5; i++) b.box(A.dark, 0, .12, -.76 + i * .38, 1.4, .06, .07, .02);
      b.box(s, -.3, .3, .3, .6, .3, .7, .08).cyl(A.rubber, .35, .26, .3, .3, .2).cyl(A.chrome, .35, .37, .3, .12, .03);
      const c = new T.CatmullRomCurve3([[0, .1, -.75], [0, .3, -1.15], [0, .75, -1.35], [0, 1.15, -1.2]].map(p => new T.Vector3(...p))); b.add(new T.TubeGeometry(c, 24, .1, 12), this.mats.body).sph(s, 0, 1.18, -1.18, .15);
      for (let i = 1; i < 4; i++) { const q = c.getPoint(i * .24); b.sph(s, q.x, q.y, q.z, .12, 1, .55, 1); }
      this.topK = { R: [0, .8, -.92, -PI / 2], C: [0, 1.18, -.75, 0] };
    } else if (id === 'dump') { // 짐칸: 로봇일 때 등 방패
      const m = this.mats.body; b.box(A.metal, 0, 0, 0, 1.9, .1, 2.2, .03).box(m, 0, .5, 1.08, 2.0, 1.0, .12, .04).box(m, 0, .38, -1.08, 2.0, .76, .12, .04);
      for (const x of [-1, 1]) { b.box(m, x * .97, .42, 0, .12, .84, 2.2, .04); for (let i = 0; i < 4; i++) b.box(s, x * 1.04, .42, -.8 + i * .53, .05, .74, .1, .02); }
      for (const [x, z, q] of [[-.4, .5, .4], [.35, .3, .46], [0, -.4, .44], [.5, -.6, .3], [-.55, -.5, .3]]) b.add(new T.IcosahedronGeometry(q, 0), A.stone, x, .24, z, x, z, 0);
      this.topK = { R: [0, 1.0, -.86, -PI / 2], C: [0, 1.24, -1.15, 0] };
    } else if (id === 'dino') { // 등뿔과 꼬리
      b.box(this.mats.body, 0, 0, .1, .9, .24, 1.7, .1); for (let i = 0; i < 4; i++) { const h = [.42, .62, .55, .38][i]; b.add(new T.ConeGeometry(.24, h, 4), s, 0, .1 + h / 2, .72 - i * .42, 0, 0, 0); }
      for (let i = 0; i < 4; i++) b.sph(i % 2 ? s : this.mats.body, 0, .03 + i * i * .035, -.9 - i * .26, .3 - i * .055);
      b.add(new T.ConeGeometry(.12, .3, 12), A.white, 0, .5, -1.98, -PI / 3);
      this.topK = { R: [0, 1.0, -.9, -PI / 2], C: [0, 1.28, -.8, 0] };
    } else { // 포클레인 팔
      b.cyl(A.dark, 0, 0, 0, .3, .2).box(A.dark, 0, .15, 0, .5, .3, .4, .06);
      const m = this.mats.body, B1 = this.boom1 = new T.Group(), B2 = this.boom2 = new T.Group(), B3 = this.boom3 = new T.Group(); B1.position.y = .2; g.add(B1); B2.position.set(0, 1.75, 0); B1.add(B2); B3.position.set(0, 1.35, 0); B2.add(B3);
      new Build().box(m, 0, .85, 0, .28, 1.8, .34, .06).cyl(A.joint, 0, 0, 0, .16, .44, 'x').cyl(A.metal, 0, .75, .26, .06, .9).cyl(A.chrome, 0, 1.3, .26, .035, .6).box(A.dark, .148, .85, 0, .02, 1.2, .12, .01).box(A.dark, -.148, .85, 0, .02, 1.2, .12, .01).to(B1);
      new Build().box(m, 0, .65, 0, .24, 1.4, .26, .05).cyl(A.joint, 0, 0, 0, .15, .4, 'x').cyl(A.metal, 0, .6, -.2, .045, .8).cyl(A.chrome, 0, .1, -.2, .03, .4).to(B2);
      const q = new Build(); q.cyl(A.joint, 0, 0, 0, .12, .36, 'x').prism(A.metal, [[-.1, -.12], [.5, -.12], [.62, .25], [.45, .62], [.36, .6], [.5, .25], [.42, 0], [-.1, 0]], 0, .74, .02).box(A.metal, -.36, .22, .27, .04, .6, .56, .02).box(A.metal, .36, .22, .27, .04, .6, .56, .02);
      for (let i = 0; i < 4; i++) q.box(A.chrome, -.27 + i * .18, .66, .38, .09, .16, .07, .02); q.to(B3);
      this.topK = { R: [-.72, 1.55, -.6, 0], C: [0, 1.22, -.35, 0] };
    }
    b.to(g);
  }

  setHead(kind) {
    this.head = kind; if (this.parts.head) this.hip.remove(this.parts.head);
    const g = this.part('head', 'head', this.hip), b = new Build(), m = this.mats.head, s = this.sub, A = MAT;
    b.cyl(A.joint, 0, -.02, 0, .17, .24).box(A.metal, 0, .36, .1, .62, .56, .5, .12).box(m, 0, .44, -.06, .78, .66, .6, .16);
    for (const x of [-1, 1]) b.cyl(A.dark, x * .4, .4, -.02, .15, .1, 'x').cyl(A.chrome, x * .45, .4, -.02, .09, .06, 'x');
    const own = kind === 'gecko' || (HEADX[kind] && HEADX[kind].own); if (!own) b.box(A.dark, 0, .42, .33, .64, .3, .06, .06);
    if (kind === 'visor' || kind === 'star') b.box(this.eye, 0, .43, .37, .5, .13, .05, .05).box(m, 0, .62, .3, .7, .1, .2, .05).box(s, 0, .75, -.04, .1, .16, .5, .04);
    else if (!own) for (const x of [-1, 1]) b.sph(this.eye, x * .15, .425, .355, .105, .92, 1.12, .32).sph(A.white, x * .15 + .035, .475, .385, .03, 1, 1, .5);
    // 웃는 입
    if (kind === 'gecko' || !own) { const sm = new T.TorusGeometry(.12, .022, 8, 20, PI * .8); sm.rotateZ(PI * 1.1); b.add(sm, this.eye, 0, .27, .36); }
    if (kind === 'round') b.box(s, 0, .78, -.02, .16, .12, .52, .05).cyl(A.chrome, -.42, .7, -.05, .02, .44).sph(this.core, -.42, .94, -.05, .055);
    if (kind === 'horn') for (const x of [-1, 1]) b.add(new T.ConeGeometry(.09, .5, 16), A.hazard, x * .27, .9, .05, .1, 0, -x * .5).cyl(A.dark, x * .19, .74, .03, .11, .1);
    if (kind === 'crown') { const gold = std(0xf2b92e, .95, .2); for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7 + PI / 2; b.add(new T.ConeGeometry(.09, .3, 4), gold, Math.cos(a) * .27, .92, Math.sin(a) * .24 - .04).sph(this.core, Math.cos(a) * .27, 1.08, Math.sin(a) * .24 - .04, .035); } b.cyl(gold, 0, .79, -.04, .33, .12); }
    if (kind === 'star') { const st = shapeGeo('star', .2, .06); b.add(st, s, 0, .74, .27, -.15); for (const x of [-1, 1]) b.box(s, x * .46, .72, -.1, .06, .5, .26, .025, -.35, 0, -x * .18); b.box(m, 0, .8, -.12, .5, .1, .5, .05); }
    if (kind === 'space') { b.sph(new T.MeshPhysicalMaterial({ color: 0xcfefff, transparent: true, opacity: .2, roughness: .02, metalness: 0, clearcoat: 1, depthWrite: false }), 0, .46, .02, .62).add(new T.TorusGeometry(.5, .06, 10, 40), s, 0, .1, 0, PI / 2).cyl(A.chrome, .3, .92, -.2, .02, .4).sph(this.core, .3, 1.14, -.2, .06); }
    if (kind === 'ribbon') { const rb = std(0xff4f8e, 0, .5); for (const x of [-1, 1]) b.sph(rb, x * .22, .88, 0, .2, 1.1, .8, .5).sph(m, x * .5, .5, -.1, .2, .8, 1, 1).sph(m, x * .56, .22, -.1, .15); b.sph(A.hazard, 0, .87, .06, .09); }
    if (kind === 'gecko') { b.sph(m, 0, .3, .3, .46, 1.12, .58, .95).sph(s, 0, .17, .32, .42, 1.08, .42, .92); for (const x of [-1, 1]) { b.sph(m, x * .34, .72, .16, .25).sph(A.dark, x * .37, .73, .28, .2, 1, 1, .85).sph(this.eye, x * .375, .73, .33, .165, 1, 1, .8).sph(A.dark, x * .38, .73, .43, .062, .55, 1.6, .7).sph(A.white, x * .38 + .05, .8, .44, .032); b.sph(A.dark, x * .09, .4, .7, .022).sph(std(0xff9aa8, 0, .8), x * .4, .26, .56, .07, 1, .7, .4); } for (const x of [-1, 1]) for (let i = 0; i < 7; i++) b.add(new T.ConeGeometry(.045, .13, 8), s, x * (.36 + Math.sin(i * .5) * .1), .99 - i * i * .014, .3 - i * .1, -i * .08, 0, -x * (.25 + i * .06)); for (const q of [[0, .56, .2], [.12, .56, 0], [-.13, .55, -.02]]) b.sph(std(0x8a4a20, 0, .7), q[0], q[1], q[2], .1, 1.2, .4, 1); const lip = new T.TorusGeometry(.3, .02, 8, 24, PI * .7); lip.rotateZ(PI * 1.15); lip.rotateX(-.25); b.add(lip, A.dark, 0, .5, .665); }
    if (kind === 'cap') { b.sph(s, 0, .68, -.05, .44, 1, .62, 1).box(s, 0, .7, .42, .6, .06, .4, .03, .12).box(A.dark, -.1, .27, .39, .2, .07, .05, .03, 0, 0, -.25).box(A.dark, .1, .27, .39, .2, .07, .05, .03, 0, 0, .25); }
    if (kind === 'flower') { const h1 = std(0x8a5a3c, 0, .6), pk = std(0xff8ab5, 0, .6); b.sph(h1, 0, .62, -.1, .47, 1.02, .72, .95); for (const x of [-1, 1]) b.sph(h1, x * .42, .36, -.14, .2, .9, 1.5, 1).sph(h1, x * .4, .1, -.12, .15); for (let k = 0; k < 5; k++) b.sph(pk, .3 + Math.cos(k * 1.257) * .11, .8 + Math.sin(k * 1.257) * .11, .27, .08); b.sph(A.hazard, .3, .8, .32, .06); }
    if (kind === 'fin') { b.prism(s, [[-.42, .72], [.2, .76], [-.3, 1.12], [-.55, 1.1]], 0, .1, .02); for (const x of [-1, 1]) b.box(this.mats.head, x * .46, .62, -.16, .07, .4, .3, .03, -.5); }
    if (kind === 'tiger') { for (const x of [-1, 1]) b.sph(m, x * .33, .86, -.02, .18, 1, 1, .6).sph(s, x * .33, .86, .06, .1, 1, 1, .5).box(s, x * .26, .7, .25, .2, .05, .06, .02, 0, 0, x * .5).add(new T.ConeGeometry(.035, .12, 8), A.white, x * .09, .18, .37, PI); b.box(s, 0, .72, .26, .07, .18, .06, .02).box(A.dark, 0, .33, .375, .1, .06, .05, .02); }
    if (kind === 'hat') b.sph(A.hazard, 0, .74, -.05, .47, 1, .62, 1).cyl(A.hazard, 0, .73, .02, .56, .05).box(s, 0, 1.02, -.05, .12, .08, .6, .03).cyl(A.chrome, 0, .84, .4, .11, .08, 'z').cyl(A.lamp, 0, .84, .44, .085, .03, 'z');
    if (kind === 'dino') { b.box(m, 0, .72, .22, .74, .16, .62, .07); for (let i = 0; i < 5; i++) b.add(new T.ConeGeometry(.05, .13, 8), A.white, -.24 + i * .12, .6, .47, PI); for (let i = 0; i < 3; i++) b.add(new T.ConeGeometry(.13, .34 - i * .05, 4), s, 0, .92 - i * .06, .22 - i * .28, -.2 * i); for (const x of [-1, 1]) b.add(new T.ConeGeometry(.06, .22, 10), A.white, x * .24, .88, .42, .5); }
    if (HEADX[kind]) HEADX[kind].call(this, b, m, s);
    b.to(g); this.update(0);
  }
  setCore(kind) { this.coreKind = kind; const g = this.partCore; g.clear(); const q = new T.Mesh(shapeGeo(kind, .15, .03), this.core); q.position.copy(this.coreAt); g.add(q); }
  setSticker(k) {
    this.sticker = k; (this.stickers || []).forEach(q => q.parent.remove(q)); this.stickers = []; if (!k) return;
    for (const sd of [-1, 1]) { const m = stickerMesh(k, .5); m.position.set(0, .06, .4); this.parts['arm' + (sd < 0 ? 'L' : 'R')].add(m); this.stickers.push(m); }
    const c = stickerMesh(k, .4); c.position.set(0, .62, .47); c.visible = true; for (const L of 'LR') { const q = c.clone(); q.scale.setScalar(.72); q.position.set(0, -.2, .425); this.parts['leg' + L].userData.knee.add(q); this.stickers.push(q); }
  }

  // t: 0 로봇, 1 자동차
  update(dt) {
    this.time += dt; const t = this.t, w = (a, b) => ease((t - a) / (b - a)), H = this.hip, p = this.parts, tm = this.time, rb = 1 - w(0, .3);
    const wh = w(0, .16), wt = w(.08, .34), wa = w(.08, .4), wi = w(.38, .6), wl = w(.32, .76), wf = w(.62, .86), ww = w(.5, .86), wp = w(.6, .95), wn = w(.6, .9);
    // 자세 부드럽게 따라가기
    const hr = 1 - w(.04, .4), L1 = 1 + .24 * hr, L2 = 1.45 + .25 * hr, B = Robot.BODY; // hr: 로봇일 때 1. 다리는 길게, 가슴은 높게 펴진다
    const want = { aLx: .06, aRx: -.1, aLz: .24, aRz: .26, eL: -.3, eR: -.5, lL: 0, lR: 0, kL: 0, kR: 0, hy: 0, hx: 0, tw: 0, bob: 0, lz: .13, ...this.pose }, c = this.cur, f = dt ? 1 - Math.exp(-dt * (this.snap || 10)) : 1;
    for (const k in want) c[k] = c[k] === undefined || !dt ? want[k] : lerp(c[k], want[k], f);
    const on = this.power ? 1 : 0, br = Math.sin(tm * 2.2) * .018 * on * rb;
    const th = wl * PI / 2, tall = L1 + L2, stand = tall * Math.cos(th);
    let drop = 0; if (rb > 0) { const l = (a, k) => L1 * Math.cos(a) + L2 * Math.cos(a + k); drop = tall - Math.max(l(c.lL, c.kL), l(c.lR, c.kR)); }
    H.position.set(0, Math.max(.8, stand - drop * rb) + Math.sin(PI * clamp(t)) * .45 + c.bob * rb + (this.moving && t > .98 ? Math.sin(tm * 21) * .012 : 0), .65 * wl); H.rotation.set(0, c.tw * rb, (t > .98 ? -this.steer * .05 : 0));
    p.body.position.set(0, lerp(-.02 + br + B.y * hr, -.42, wt), .72 * wt); p.body.scale.set(lerp(1, B.sx, hr), lerp(1, B.sy, hr), lerp(1, B.sz, hr));
    if (this.nose && this.pol) this.nose.position.z = lerp(0, .62, w(.55, .82));
    if (this.flip) this.pol ? this.flip.rotation.x = lerp(-PI / 2 - .12, 0, w(.62, .9)) : this.flip.rotation.x = lerp(0, 0, wn);
    if (this.flip && this.id === 'digger') { this.flip.position.set(0, lerp(1.02, .1, w(.6, .88)), lerp(.62, .84, w(.6, .88))); this.flip.scale.setScalar(lerp(.62, 1, w(.6, .88))); }
    p.head.position.set(0, lerp(1.92 + br, .25, wh), lerp(-.06, .72, wt)); p.head.scale.setScalar(1.04); p.head.rotation.set(c.hx * rb, c.hy * rb, 0); p.head.visible = p.head.userData.off ? false : t < .2;
    for (const [L, sd] of [['L', -1], ['R', 1]]) {
      const a = p['arm' + L], ax = c['a' + L + 'x'], az = c['a' + L + 'z'];
      a.position.set(sd * lerp(1.54, .42, wi), lerp(1.56 + br, .79, wi), lerp(0, -.32, wa)); a.rotation.set(lerp(ax, PI / 2, wa), 0, sd * lerp(az, 0, wa)); a.userData.elbow.rotation.x = lerp(c['e' + L], 0, wa); a.userData.hand.position.y = lerp(-1.16, -.72, wa); a.userData.hand.scale.setScalar(lerp(1, .8, wa)); a.userData.hand.visible = t < .6; if (this.gun) this.gun.visible = t < .6; a.userData.elbow.position.y = lerp(-.74, -.27, wi); a.scale.set(lerp(1, .84, hr), 1, lerp(1, .84, hr));
      const l = p['leg' + L]; l.position.set(sd * (.5 + .08 * hr), 0, 0); l.rotation.set(lerp(c['l' + L], PI / 2, wl), 0, sd * lerp(c.lz, 0, wl)); l.userData.knee.rotation.x = lerp(c['k' + L], 0, wl); l.userData.knee.position.y = lerp(-.98 - .24 * hr, -.68, wf); for (const o of l.children) if (o.isMesh) o.scale.set(1 - .1 * hr, 1 + .24 * hr, 1 - .08 * hr); for (const o of l.userData.knee.children) if (o.isMesh && !o.material.map) o.scale.set(1 - .08 * hr, 1 + .2 * hr, 1 - .06 * hr); const rw = p['wheelR' + L]; rw.position.set(sd * lerp(.5, .56, hr), lerp(-.55, -.72, hr), lerp(.38, -.2, hr)); rw.scale.setScalar(rw.userData.big * lerp(1, .8, hr)); const ft = l.userData.foot; ft.rotation.set(lerp(-(c['l' + L] + c['k' + L]), PI / 2, wf), 0, -sd * lerp(c.lz, 0, wl)); ft.position.set(0, lerp(-1.13 - .25 * hr, -1.0, wf), lerp(0, .42, wf)); ft.scale.set(1, 1, lerp(1, .42, wf)); if (this.def.slim) { a.scale.set(this.def.slim, 1, this.def.slim); l.scale.set(lerp(this.def.slim, 1, wl), 1, this.def.slim); }
      // 앞바퀴: 로봇 어깨 <-> 자동차 앞
      const wg = p['wheelF' + L], sc = wg.userData.big; a.updateMatrix(); V1.set(sd * lerp(.54, .1, hr), lerp(.02, .26, hr), -.62 * hr).applyMatrix4(a.matrix); V2.set(sd * .93, -.38 + (sc - 1) * .4, .78); wg.position.lerpVectors(V1, V2, ww); wg.position.x += sd * Math.sin(PI * ww) * .5; wg.quaternion.slerpQuaternions(a.quaternion, Q0.setFromEuler(E.set(0, -this.steer * .35 * (t > .98 ? 1 : 0), 0)), ww); wg.scale.setScalar(sc * lerp(lerp(.86, .74, hr), 1, ww));
    }
    const R = this.topK.R, C = this.topK.C, g = p.top; g.position.set(lerp(R[0], C[0], wp), lerp(R[1] + br + .42 * hr, C[1], wp) + Math.sin(PI * wp) * .7, lerp(R[2] - .12 * hr, C[2], wp)); g.rotation.x = lerp(R[3], C[3], wp);
    if (this.boom1) { const d = this.dig; this.boom1.rotation.x = lerp(lerp(-.32, .55, d), .5, wp); this.boom2.rotation.x = lerp(lerp(1.5, 1.35, d), 1.75, wp); this.boom3.rotation.x = lerp(lerp(.7, 1.3, d), .9, wp); }
    if (this.moving) this.wheelSpin += dt * this.moving * 2.2; for (const n of ['FL', 'FR', 'RL', 'RR']) { p['wheel' + n].userData.spin.rotation.x = n[0] === 'R' ? this.wheelSpin * w(.9, 1) : this.wheelSpin * w(.9, 1); }
    const bl = on && Math.sin(tm * 1.7) > .995 ? .2 : 1; this.eye.emissiveIntensity = on ? 1.7 * bl : .02; this.core.emissiveIntensity = on ? 1.2 + Math.sin(tm * 3) * .35 : .15;
    this.sir.forEach((m, i) => m.emissiveIntensity = this.sirenOn > 0 ? (Math.sin(tm * 14 + i * PI) > 0 ? 3.4 : .2) : .25); if (this.sirenOn > 0) this.sirenOn -= dt;
  }
  look() { return { colors: { ...this.colors }, head: this.head, core: this.coreKind, sticker: this.sticker }; }
}
// 몸 형태에 맞는 로봇을 만든다 (형태는 forms.js가 등록)
const FORMS = {}; const make = (id, look) => { const f = FORMS[DEFS[id].form], b = f ? new f(id, look) : new Robot(id, look); if (DEFS[id].fx && RM.dress) RM.dress(b, DEFS[id].fx); return b; };
const V1 = new T.Vector3(), V2 = new T.Vector3(), Q0 = new T.Quaternion();

const STICKERS = ['star', 'bolt', 'heart', 'dino', 'paw', '1', '2', '3', '연', '우'];
function drawSticker(c, k, S) {
  const h = S / 2; c.save(); c.translate(h, h); c.lineJoin = 'round';
  const body = (path, col) => { path(); c.lineWidth = S * .14; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = col; c.fill(); };
  if (k === 'star') body(() => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? h * .38 : h * .8; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }, '#ffc91f');
  else if (k === 'bolt') body(() => { c.beginPath(); [[.15, -.8], [-.5, .1], [-.08, .1], [-.2, .8], [.5, -.18], [.08, -.18]].forEach(p => c.lineTo(p[0] * h, p[1] * h)); c.closePath(); }, '#ff8a00');
  else if (k === 'heart') body(() => { c.beginPath(); c.moveTo(0, h * .7); c.bezierCurveTo(-h * 1.2, -h * .1, -h * .7, -h * .9, 0, -h * .3); c.bezierCurveTo(h * .7, -h * .9, h * 1.2, -h * .1, 0, h * .7); }, '#ff4d7e');
  else if (k === 'paw') { const e = (x, y, r) => { c.moveTo(x * h + r * h, y * h); c.arc(x * h, y * h, r * h, 0, PI * 2); }; body(() => { c.beginPath(); e(0, .25, .36); e(-.48, -.12, .17); e(-.17, -.42, .18); e(.19, -.42, .18); e(.5, -.12, .17); }, '#7b4bd1'); }
  else if (k === 'dino') body(() => { c.beginPath(); c.moveTo(-h * .78, h * .5); c.quadraticCurveTo(-h * .5, h * .1, -h * .25, -h * .05); c.quadraticCurveTo(-h * .1, -h * .75, h * .35, -h * .72); c.quadraticCurveTo(h * .8, -h * .68, h * .76, -h * .36); c.quadraticCurveTo(h * .5, -h * .22, h * .34, -h * .22); c.quadraticCurveTo(h * .42, h * .2, h * .3, h * .7); c.lineTo(h * .05, h * .7); c.lineTo(0, h * .42); c.lineTo(-h * .2, h * .7); c.lineTo(-h * .42, h * .7); c.quadraticCurveTo(-h * .4, h * .45, -h * .78, h * .5); }, '#35b56a');
  else { body(() => { c.beginPath(); c.arc(0, 0, h * .78, 0, PI * 2); }, '#1f56c9'); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = h * 1.15 + 'px ' + FONT; c.fillText(k, 0, h * .06); }
  if (k === 'dino') { c.fillStyle = '#12301e'; c.beginPath(); c.arc(h * .36, -h * .52, h * .07, 0, 7); c.fill(); }
  c.restore();
}
const stickerTex = {};
function stickerMesh(k, s) { const map = stickerTex[k] = stickerTex[k] || canvasTex(192, 192, c => drawSticker(c, k, 192)); return new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshStandardMaterial({ map, transparent: true, roughness: .4, polygonOffset: true, polygonOffsetFactor: -3 })); }

// ================= 합체 로봇: 자동차 다섯 대가 몸통·팔·다리가 된다 =================
const SLOTS = ['body', 'armL', 'armR', 'legL', 'legR'];
class Giant {
  constructor(id, team, looks = {}) {
    this.id = id; this.giant = true; this.team = team; this.t = 0; this.pose = {}; this.cur = {}; this.time = 0; this.power = 0; this.sirenOn = 0; this.root = new T.Group(); this.hip = new T.Group(); this.root.add(this.hip); this.on = {}; const A = MAT;
    const cols = team.map(k => DEFS[k].main), main = paint(cols[0]), trim = paint(DEFS[team[0]].sub), deep = std(0x26303f, .6, .42); this.mats = { main, trim };
    this.eye = std(0x222831, 0, .25, { emissive: 0xffe9a0, emissiveIntensity: .02 }); this.gems = cols.map(c => std(c, .1, .22, { emissive: c, emissiveIntensity: .1 }));
    const gr = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; }, H = this.hip, B = this.torso = gr(H);
    this.pivot = { body: B, armL: gr(B, -2.5, 3.55, 0), armR: gr(B, 2.5, 3.55, 0), legL: gr(H, -1.22, 0, 0), legR: gr(H, 1.22, 0, 0) };
    this.mount = {}; this.cars = {}; this.armor = [];
    SLOTS.forEach((n, i) => { const m = this.mount[n] = gr(this.pivot[n]), z = n === 'body' ? 1.12 : n[0] === 'a' ? .84 : .98; if (n === 'body') { m.rotation.x = -PI / 2; m.position.set(0, 1.85, 1.05); } else { m.rotation.x = PI / 2; m.position.set(0, n[0] === 'a' ? -1.85 : -1.95, n[0] === 'a' ? -.85 : -1.0); }
      const c = make(team[i], looks[team[i]] || {}); c.t = 1; c.update(0); this.k = z / (DEFS[team[i]].size || 1); c.root.scale.multiplyScalar(this.k); c.root.userData.slot = n; this.cars[n] = c; });
    const arm = (p, b) => { const g = b.to(gr(p)); g.visible = false; this.armor.push(g); return g; };
    // 가슴: 다섯 보석 고리와 방패
    { const b = new Build(); b.prism(main, [[1.0, .7], [1.75, 1.7], [1.8, 3.2], [1.3, 4.0], [.9, 4.0]], 0, 3.1, .16).box(trim, 0, 3.72, 1.35, 3.3, .3, .5, .12, .35).box(deep, 0, .75, 1.05, 1.9, 1.1, .5, .14); for (let i = 0; i < 4; i++) b.box(A.metal, 0, .38 + i * .25, 1.33, 1.5 - i * .1, .1, .08, .03);
      b.cyl(A.chrome, 0, 2.5, 1.86, .98, .16, 'z', 1.02, 48).cyl(deep, 0, 2.5, 1.93, .86, .14, 'z', .86, 48); b.add(shapeGeo('star', .42, .1), this.eye, 0, 2.5, 2.0); this.gems.forEach((m, i) => { const a = PI / 2 - i * PI * .4; b.sph(m, Math.cos(a) * .66, 2.5 + Math.sin(a) * .66, 2.0, .15, 1, 1, .6); });
      b.box(deep, 0, 3.9, -.1, 1.6, .5, 1.5, .15).cyl(A.joint, 0, 4.2, 0, .42, .5); arm(B, b); }
    // 허리띠
    { const b = new Build(); b.box(deep, 0, 0, 0, 3.0, .7, 1.7, .2).box(trim, 0, .1, .85, 2.7, .4, .25, .1).prism(main, [[.8, .35], [1.15, .2], [1.05, -.75], [.75, -.75]], 0, .9, .08); for (const x of [-1, 1]) b.cyl(A.chrome, x * 1.55, 0, 0, .42, .24, 'x').box(main, x * 1.15, -.2, .95, .95, .75, .2, .08, -.15); arm(H, b); }
    for (const [n, sd] of [['armL', -1], ['armR', 1]]) {
      const b = new Build(); b.sph(trim, sd * .1, .25, 0, 1.15, 1, .78, 1.05).cyl(this.gems[sd < 0 ? 1 : 2], sd * 1.12, .25, 0, .4, .2, 'x').cyl(A.joint, -sd * .95, 0, 0, .45, .7, 'x').box(main, 0, 1.0, 0, .3, .5, 1.5, .1); arm(this.pivot[n], b);
      const h = new Build(); h.cyl(deep, 0, -3.72, 0, .85, .4, 'y', .72).box(trim, 0, -4.4, 0, 1.25, 1.0, 1.2, .25); for (let i = 0; i < 4; i++) h.box(A.metal, 0, -4.82, -.45 + i * .3, 1.05, .42, .27, .1); h.box(A.metal, -sd * .6, -4.45, .42, .35, .65, .35, .12); arm(this.pivot[n], h);
    }
    for (const [n, sd] of [['legL', -1], ['legR', 1]]) {
      const b = new Build(); b.sph(deep, 0, -.05, 0, .72).box(main, 0, -.45, 1.0, 1.5, .8, .4, .15, -.1).cyl(this.gems[sd < 0 ? 3 : 4], 0, -.42, 1.22, .26, .14, 'z'); arm(this.pivot[n], b);
      const f = new Build(); f.prism(trim, [[-1.3, -5.05], [1.95, -5.05], [2.0, -4.6], [1.0, -4.0], [-1.3, -4.0]], 0, 2.1, .16).box(deep, 0, -5.06, .3, 2.2, .24, 3.4, .08).box(main, 0, -4.35, 1.45, 1.3, .22, .9, .08, .5); arm(this.pivot[n], f);
    }
    // 머리: 다섯 색 왕관
    { const g = this.headG = gr(B, 0, 4.35, 0), b = new Build(); b.box(main, 0, .9, -.05, 1.75, 1.5, 1.45, .4).box(A.metal, 0, .7, .45, 1.35, 1.1, .7, .28).box(deep, 0, .95, .78, 1.45, .62, .18, .16); for (const x of [-1, 1]) b.sph(this.eye, x * .36, .96, .86, .24, 1, 1.1, .35).sph(A.white, x * .36 + .08, 1.07, .94, .06).cyl(trim, x * .92, .85, 0, .38, .26, 'x').cyl(A.chrome, x * 1.06, .85, 0, .2, .1, 'x');
      const sm = new T.TorusGeometry(.3, .05, 8, 24, PI * .8); sm.rotateZ(PI * 1.1); b.add(sm, this.eye, 0, .52, .8); b.box(trim, 0, 1.62, .1, 1.6, .22, 1.35, .1); this.gems.forEach((m, i) => { const a = (i - 2) * .5; b.add(new T.ConeGeometry(.17, i === 2 ? .85 : .62, 5), m, Math.sin(a) * .85, i === 2 ? 2.1 : 1.98, Math.cos(a) * .62 + .02, .08, 0, -Math.sin(a) * .35); }); arm(g, b); this.headArmor = this.armor.at(-1); }
    this.update(0);
  }
  // 자동차를 자기 자리에 바로 붙이기
  dock(n) { const c = this.cars[n].root; this.mount[n].add(c); c.position.set(0, 0, 0); c.quaternion.identity(); this.on[n] = 1; }
  full() { SLOTS.forEach(n => this.dock(n)); this.armor.forEach(a => { a.visible = true; }); this.power = 1; return this; }
  setSticker() {} look() { return {}; }
  update(dt) {
    this.time += dt; const c = this.cur, want = { aLx: 0, aRx: 0, aLz: .1, aRz: .1, lL: 0, lR: 0, hy: 0, hx: 0, tw: 0, bob: 0, lz: .06, ...this.pose }, f = dt ? 1 - Math.exp(-dt * Math.min(9, this.snap || 9)) : 1; for (const k in want) c[k] = c[k] === undefined || !dt ? want[k] : lerp(c[k], want[k], f); const on = this.power, br = Math.sin(this.time * 1.6) * .05 * on, p = this.pivot;
    this.hip.position.y = 5.18 - (1 - Math.cos(Math.max(Math.abs(c.lL), Math.abs(c.lR)))) * 5 + c.bob * 1.6; this.hip.rotation.y = c.tw; this.torso.position.y = .32 + br;
    p.armL.rotation.set(c.aLx, 0, -Math.min(c.aLz, 2.6)); p.armR.rotation.set(c.aRx, 0, Math.min(c.aRz, 2.6)); p.legL.rotation.set(c.lL * .6, 0, -c.lz); p.legR.rotation.set(c.lR * .6, 0, c.lz); this.headG.rotation.set(c.hx, c.hy, 0);
    const bl = Math.sin(this.time * 1.7) > .995 ? .2 : 1; this.eye.emissiveIntensity = on ? 1.7 * bl : .02; this.gems.forEach((m, i) => { m.emissiveIntensity = on ? .5 + Math.sin(this.time * 4 - i * 1.25) * .45 : .1; });
  }
  dispose() { this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); Object.values(this.cars).forEach(c => c.root.traverse(o => { if (o.geometry) o.geometry.dispose(); })); }
}
Object.assign(DEFS, { giant: { name: '자이언트봇', size: 1.3 }, rescue: { name: '우르르킹', size: 1.3 }, wild: { name: '정글대장', size: 1.3 }, mix: { name: '뒤죽박죽봇', size: 1.3 } });

// ================= 정비소 =================
function garage() {
  const g = new T.Group(), b = new Build(), A = MAT, wall = std(0x2f6f86, 0, .8), wall2 = std(0x25586c, 0, .8), orange = std(0xf28a2e, .1, .5), pale = std(0xd9e6ea, 0, .7), red = std(0xd24a3c, .2, .45), blue = std(0x3a7bd0, .2, .45);
  // 바닥
  const ft = canvasTex(1024, 1024, (c, W) => {
    c.fillStyle = '#7f93a0'; c.fillRect(0, 0, W, W); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = (x * 7 + y * 13) % 5; c.fillStyle = `hsl(202 ${13 + v}% ${52 + v * 1.1}%)`; c.fillRect(x * 128 + 2, y * 128 + 2, 124, 124); }
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(20,35,45,${Math.random() * .05})`; c.beginPath(); c.arc(Math.random() * W, Math.random() * W, Math.random() * 9, 0, 7); c.fill(); }
  }); ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(3, 3);
  const fl = new T.Mesh(new T.PlaneGeometry(44, 44), std(0xffffff, .15, .42, { map: ft })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; g.add(fl);
  // 회전판
  b.cyl(A.dark, 0, .06, 0, 3.7, .12, 'y', 3.85, 64).cyl(A.metal, 0, .13, 0, 3.35, .06, 'y', 3.4, 64);
  for (let i = 0; i < 24; i++) { const a = i * PI / 12; b.box(i % 2 ? A.hazard : A.dark, Math.sin(a) * 3.52, .135, Math.cos(a) * 3.52, .8, .04, .26, .01, 0, a); }
  // 벽
  const hw = 13, zb = -9; b.box(wall, 0, 5.5, zb - .3, hw * 2 + 1, 11, .6, .02).box(wall, -hw - .3, 5.5, 2, .6, 11, 24, .02).box(wall, hw + .3, 5.5, 2, .6, 11, 24, .02);
  b.box(wall2, 0, .9, zb + .05, hw * 2, 1.8, .14, .02).box(orange, 0, 1.86, zb + .08, hw * 2, .16, .2, .03);
  for (const x of [-hw, hw]) b.box(wall2, x, .9, 2, .14, 1.8, 24, .02).box(orange, x, 1.86, 2, .2, .16, 24, .03);
  for (let x = -12; x <= 12; x += 6) b.box(pale, x, 5.5, zb + .1, .5, 11, .4, .06);
  for (let z = -8; z < 12; z += 6) for (const x of [-hw + .1, hw - .1]) b.box(pale, x, 5.5, z, .4, 11, .5, .06);
  // 큰 문
  b.box(A.dark, 0, 3.5, zb + .12, 9.4, 7.2, .2, .05); for (let y = .45; y < 7; y += .62) b.box(pale, 0, y, zb + .24, 8.8, .56, .12, .05); for (const x of [-2.6, 0, 2.6]) b.box(A.glass, x, 5.1, zb + .33, 1.9, .9, .06, .05);
  for (let i = 0; i < 12; i++) b.box(i % 2 ? A.dark : A.hazard, -4.7, .35 + i * .6, zb + .3, .3, .6, .25, .02).box(i % 2 ? A.dark : A.hazard, 4.7, .35 + i * .6, zb + .3, .3, .6, .25, .02);
  // 공구 벽, 선반
  b.box(A.wood, -9.1, 4.4, zb + .2, 4.4, 3, .16, .04);
  for (let i = 0; i < 6; i++) { const x = -10.8 + i * .68; b.box(i % 2 ? red : blue, x, 3.9, zb + .36, .16, .8, .1, .05).box(A.chrome, x, 4.6, zb + .36, .09, .8, .07, .02).box(A.chrome, x, 5.02, zb + .36, .3, .18, .07, .04); }
  b.box(red, -9.1, .85, zb + 1.0, 3.6, 1.7, 1.1, .08); for (let i = 0; i < 3; i++) b.box(A.dark, -9.1, .4 + i * .5, zb + 1.57, 3.2, .4, .05, .03).box(A.chrome, -9.1, .5 + i * .5, zb + 1.63, 1.1, .06, .06, .02); b.box(A.metal, -9.1, 1.74, zb + 1.0, 3.8, .1, 1.3, .03);
  for (const y of [.3, 1.9, 3.5, 5.1]) b.box(A.metal, 9.1, y, zb + .9, 4.4, .1, 1.3, .02); for (const x of [7, 11.2]) for (const z of [.35, 1.45]) b.box(orange, x, 2.8, zb + z, .12, 5.6, .12, .02);
  [[7.8, .85, red], [9.2, .75, blue], [10.5, .85, A.hazard], [7.9, 2.4, blue], [10.3, 2.45, red], [8.8, 4.0, A.hazard], [10.4, 3.95, pale]].forEach(([x, y, m]) => b.box(m, x, y, zb + .9, 1.05, .92, .9, .08).box(A.dark, x, y + .12, zb + 1.37, .5, .2, .03, .02));
  for (let i = 0; i < 4; i++) { const r = new T.TorusGeometry(.62, .24, 12, 28); r.rotateX(PI / 2); b.add(r, A.rubber, 11, .28 + i * .46, -3.6); } for (let i = 0; i < 2; i++) { const r = new T.TorusGeometry(.62, .24, 12, 28); r.rotateX(PI / 2); b.add(r, A.rubber, 10, .28 + i * .46, -2.3); }
  b.cyl(red, -11.3, .8, -4, .6, 1.6).cyl(A.dark, -11.3, 1.62, -4, .5, .06).cyl(blue, -11.1, .8, -2.4, .6, 1.6).cyl(A.dark, -11.1, 1.62, -2.4, .5, .06);
  // 천장 레일
  for (const x of [-6, 6]) b.box(orange, x, 9.6, 0, .4, .5, 20, .05); b.box(orange, 0, 9.2, -1.6, 12.6, .5, .5, .05).box(A.dark, 0, 8.9, -1.6, 1.4, .5, .8, .08);
  b.to(g);
  const sign = textPlane('변신 로봇 정비소', 7.6, 1.15, { fg: '#fff3d0', bg: '#e8682a', edge: '#fff3d0', round: .3 }); sign.position.set(0, 7.9, zb + .4); g.add(sign);
  // 둥근 불빛 고리
  const ring = new T.Mesh(new T.TorusGeometry(3.78, .05, 8, 90), std(0x9af0ff, 0, .3, { emissive: 0x45dcff, emissiveIntensity: 2 })); ring.rotation.x = PI / 2; ring.position.y = .13; g.add(ring); g.userData.ring = ring;
  // 천장 조명
  const lm = std(0xffffff, 0, .5, { emissive: 0xfff6e0, emissiveIntensity: 2.2 }); for (const x of [-4.5, 4.5]) for (const z of [-5, 1]) { const q = new T.Mesh(new T.BoxGeometry(2.6, .12, .5), lm); q.position.set(x, 8.8, z); g.add(q); }
  return g;
}

// ================= 동물 친구 =================
const PETS = { bear: [0xa8704a, 0xe9c9a4], bunny: [0xf4f0ee, 0xffc2cf], cat: [0xf2a341, 0xfff0d8], panda: [0xf7f7f7, 0x2b2b30], pig: [0xffb3c4, 0xff8ea8], dog: [0xd9b37a, 0xfff0d8] };
function animal(kind) {
  const [c1, c2] = PETS[kind], g = new T.Group(), a = std(c1, 0, .82), c = std(c2, 0, .82), k = std(0x20222a, 0, .3), b = new Build();
  b.sph(a, 0, .62, 0, .5, 1, 1.12, .92).sph(c, 0, .6, .16, .38, 1, 1.05, .9); for (const x of [-1, 1]) b.sph(kind === 'panda' ? c : a, x * .24, .12, .2, .19, .95, .8, 1.35);
  b.to(g);
  const hd = new T.Group(); hd.position.y = 1.45; g.add(hd); const h = new Build(); h.sph(a, 0, 0, 0, .56, 1.08, .96, .96).sph(kind === 'panda' ? a : c, 0, -.15, .38, .24, 1.15, .8, .8).sph(k, 0, -.05, .58, .06, 1.3, .9, .8);
  for (const x of [-1, 1]) {
    if (kind === 'panda') h.sph(c, x * .22, .07, .42, .15, 1, 1.15, .7); h.sph(k, x * .22, .08, .5, .075).sph(MAT.white, x * .22 + .025, .11, .565, .024).sph(std(0xff8d8d, 0, .9), x * .37, -.12, .4, .08, 1, .7, .5);
    if (kind === 'bunny') h.sph(a, x * .2, .78, 0, .15, 1, 2.6, .7).sph(c, x * .2, .78, .07, .09, 1, 2.6, .6);
    else if (kind === 'cat' || kind === 'pig') h.add(new T.ConeGeometry(.2, .36, 20), a, x * .33, .5, 0, 0, 0, -x * .3).add(new T.ConeGeometry(.11, .22, 20), c, x * .33, .5, .08, 0, 0, -x * .3);
    else if (kind === 'dog') h.sph(std(0x9b6b3d, 0, .85), x * .56, .06, 0, .18, .7, 1.7, 1);
    else h.sph(kind === 'panda' ? c : a, x * .42, .42, 0, .2).sph(c, x * .42, .42, .1, .12);
  }
  h.to(hd);
  const arms = [-1, 1].map(x => { const q = new T.Group(); q.position.set(x * .42, .92, .05); new Build().sph(kind === 'panda' ? c : a, 0, -.24, 0, .16, 1, 1.75, 1).to(q); q.rotation.z = x * .5; g.add(q); return q; });
  g.userData = { head: hd, arms, wave(tm, on) { arms[1].rotation.z = on ? 2.5 + Math.sin(tm * 9) * .35 : .5; arms[0].rotation.z = on === 2 ? -2.5 - Math.sin(tm * 9) * .35 : -.5; hd.rotation.z = Math.sin(tm * 3) * .08; g.position.y = (g.userData.y || 0) + (on ? Math.abs(Math.sin(tm * 6)) * .13 : 0); } };
  return g;
}
function duck(size = 1, white) {
  const g = new T.Group(), y = std(white ? 0xffffff : 0xffd53d, 0, .75), o = std(0xff8f1f, 0, .6), k = std(0x20222a, 0, .3), b = new Build();
  b.sph(y, 0, .36, 0, .32, 1, .85, 1.25).sph(y, 0, .78, .2, .23).add(new T.ConeGeometry(.08, .2, 14), o, 0, .74, .47, PI / 2).sph(y, 0, .5, -.38, .13, .8, .8, 1.3); for (const x of [-1, 1]) b.sph(k, x * .11, .84, .37, .035).sph(y, x * .3, .4, -.04, .17, .4, .8, 1.3).box(o, x * .12, .04, .06, .14, .05, .24, .02);
  b.to(g); g.scale.setScalar(size); return g;
}

// ================= 도시 =================
function tree(s = 1, k = 0) { const g = new T.Group(), b = new Build(), l = k % 2 ? MAT.leaf : MAT.leaf2; b.cyl(MAT.wood, 0, .8, 0, .13, 1.6, 'y', .2, 10).sph(l, 0, 2.2, 0, .95, 1, .95, 1).sph(l, .5, 1.75, .25, .6).sph(l, -.5, 1.8, -.2, .62); b.to(g); g.scale.setScalar(s); return g; }
const FACADE = [[0xf3c98b, 0xc9764a], [0xa9d3e8, 0x40718f], [0xf2a99b, 0xa8483f], [0xc7dfae, 0x5d8a4a], [0xe9e2f3, 0x7d68ad], [0xffe08a, 0xc48a1c]];
const facadeM = FACADE.map(f => [std(f[0], 0, .8), std(f[1], 0, .7)]), winM = std(0x35566e, .4, .15, { emissive: 0xffd98a, emissiveIntensity: 0 }), frameM = std(0xffffff, 0, .6);
function building(k, w, h, d, cols, rows, noWin) {
  const g = new T.Group(), b = new Build(), [m, r] = facadeM[k % 6]; b.box(m, 0, h / 2, 0, w, h, d, .06).box(r, 0, h + .12, 0, w + .3, .32, d + .3, .06).box(r, 0, .3, 0, w + .12, .6, d + .12, .04).box(MAT.stone, w * .2, h + .6, 0, w * .22, .8, d * .3, .05);
  const cw = w / cols, ch = (h - 1.2) / rows, at = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const px = (x + .5) * cw - w / 2, py = 1.1 + (y + .5) * ch; at.push([px, py]); if (noWin) continue; b.box(frameM, px, py, d / 2, cw * .66, ch * .68, .12, .03).box(winM, px, py, d / 2 + .04, cw * .54, ch * .56, .1, .02).box(frameM, px, py - ch * .36, d / 2 + .1, cw * .74, .09, .26, .02); }
  b.to(g); g.userData.at = at; g.userData.cw = cw; g.userData.ch = ch; g.userData.d = d; return g;
}
function shop(k) { const g = building(k, 6.4, 6.6, 5, 3, 2), b = new Build(), r = facadeM[k % 6][1]; b.box(winM, -.9, 1.05, 2.56, 3.6, 1.5, .1, .03).box(r, 2, 1.0, 2.56, 1.1, 1.9, .12, .04); for (let i = 0; i < 8; i++) b.box(i % 2 ? frameM : r, -2.75 + i * .78, 2.15, 3.0, .78, .09, 1.15, .02, .32); b.to(g); return g; }
function dumpTruck() { const g = new T.Group(), b = new Build(), m = paint(0x35a06a), A = MAT; b.box(m, 0, 1.25, 2.1, 1.9, 1.5, 1.4, .12).box(A.glass, 0, 1.6, 2.78, 1.6, .6, .08, .03).box(A.dark, 0, .6, 0, 1.6, .3, 5, .05).box(A.lamp, -.7, .85, 2.82, .3, .2, .08, .04).box(A.lamp, .7, .85, 2.82, .3, .2, .08, .04).box(A.metal, 0, .95, -.65, 2.2, .14, 3.6, .03).box(m, -1.1, 1.45, -.65, .12, 1.1, 3.6, .04).box(m, 1.1, 1.45, -.65, .12, 1.1, 3.6, .04).box(m, 0, 1.55, 1.15, 2.3, 1.3, .12, .04).box(m, 0, 1.4, -2.45, 2.3, 1, .12, .04); for (const x of [-.95, .95]) for (const z of [2, -.6, -1.7]) b.cyl(A.rubber, x, .45, z, .45, .32, 'x').cyl(A.metal, x * 1.12, .45, z, .22, .14, 'x'); b.to(g); return g; }
function littleCar(col) { const g = new T.Group(), b = new Build(), m = paint(col), A = MAT; b.box(m, 0, .6, 0, 1.6, .55, 3.1, .2).box(A.glass, 0, 1.05, -.15, 1.4, .55, 1.6, .2).box(m, 0, 1.33, -.15, 1.3, .1, 1.2, .05).box(A.lamp, -.55, .65, 1.54, .3, .17, .06, .04).box(A.lamp, .55, .65, 1.54, .3, .17, .06, .04).box(A.tail, -.55, .65, -1.54, .3, .17, .06, .04).box(A.tail, .55, .65, -1.54, .3, .17, .06, .04); for (const x of [-.75, .75]) for (const z of [-1, 1]) b.cyl(A.rubber, x, .33, z, .33, .24, 'x').cyl(A.chrome, x * 1.12, .33, z, .16, .1, 'x'); b.to(g); return g; }

window.RM = { FORMS, TOPS, HEADX, make, SLOTS, Giant, T, HEAD0, MAT, Build, Robot, DEFS, HEADS, STICKERS, SHAPES, stickerMesh, drawSticker, shapeGeo, shape2d, garage, animal, PETS, duck, tree, building, shop, dumpTruck, littleCar, textPlane, canvasTex, std, paint, winM, clamp, lerp, ease };
})();
