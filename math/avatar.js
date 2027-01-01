/* 3D 캐릭터와 꾸미기 물건 (THREE 전역 사용) */
(function (root) {
'use strict';
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
const cache = {};
const mat = (c, o) => { const k = c + JSON.stringify(o || {}); return cache[k] || (cache[k] = new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .62 }, o))); };
const fur = c => mat(c, { roughness: .85, sheen: .3, sheenRoughness: .5, sheenColor: 0xffffff });
const shiny = c => mat(c, { roughness: .22, clearcoat: 1, clearcoatRoughness: .15 });
const metal = c => mat(c, { roughness: .28, metalness: .85 });
const cloth = c => mat(c, { roughness: .92 });
const two = c => mat(c, { roughness: .9, side: T.DoubleSide });
function M(g, m, p, r, s) { const o = new T.Mesh(g, m); if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); o.castShadow = o.receiveShadow = true; return o; }
const G = (...k) => { const g = new T.Group(); g.add(...k); return g; };
const at = (o, p, r, s) => { if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s) o.scale.setScalar(s); return o; };
const sph = (r, a) => new T.SphereGeometry(r, 48, 36, 0, Math.PI * 2, 0, a || Math.PI);
const cyl = (a, b, h, n) => new T.CylinderGeometry(a, b, h, n || 40);
const cap = (r, h) => new T.CapsuleGeometry(r, h, 10, 24);
const tor = (r, t, a) => new T.TorusGeometry(r, t, 18, 56, a || Math.PI * 2);
const lathe = p => new T.LatheGeometry(new T.SplineCurve(p.map(q => new T.Vector2(...q))).getPoints(56), 80);
const tube = (p, r) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => V(...q))), 40, r, 14);
function solid(pts, d, b) { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b || .02, bevelThickness: b || .02, bevelSegments: 4 }); g.center(); return g; }
const star = (R, d) => solid(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .48 : R; return [Math.cos(a) * r, Math.sin(a) * r]; }), d || .05);
function heart(R, d) { const s = new T.Shape(); s.moveTo(0, -R); s.bezierCurveTo(-R * 1.6, 0, -R * .9, R * 1.2, 0, R * .4); s.bezierCurveTo(R * .9, R * 1.2, R * 1.6, 0, 0, -R); const g = new T.ExtrudeGeometry(s, { depth: d || .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 4, curveSegments: 20 }); g.center(); return g; }
function rbox(w, h, d, r) { const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2); const b = Math.min(r, d * .3), g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b * .6, bevelThickness: b, bevelSegments: 5, curveSegments: 10 }); g.center(); return g; }
/* 무늬 천 */
function pattern(name, a, b, rx, ry) { const k = name + a + b; if (cache[k]) return cache[k]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 128, 128); x.fillStyle = b;
  if (name === 'stripe') x.fillRect(0, 0, 128, 56); if (name === 'dot') for (const [u, v] of [[32, 32], [96, 96]]) { x.beginPath(); x.arc(u, v, 17, 0, 7); x.fill(); } if (name === 'check') { x.globalAlpha = .55; x.fillRect(0, 0, 64, 128); x.fillRect(0, 0, 128, 64); }
  if (name === 'star') for (const [u, v] of [[34, 36], [98, 98]]) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 21; x.lineTo(u + r * Math.cos(q), v + r * Math.sin(q)); } x.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx || 8, ry || 4); t.anisotropy = 4; return cache[k] = new T.MeshPhysicalMaterial({ map: t, roughness: .9, side: T.DoubleSide }); }

/* 몸통 옆선. 옷은 이 선을 조금 부풀려 만든다 */
const BODY = [[0, .3], [.3, .31], [.5, .42], [.56, .62], [.5, .88], [.38, 1.1], [.26, 1.24], [0, 1.28]];
const bodyR = y => { for (let i = 1; i < BODY.length; i++) if (y <= BODY[i][1]) { const [a, b] = [BODY[i - 1], BODY[i]], t = (y - a[1]) / (b[1] - a[1] || 1); return a[0] + (b[0] - a[0]) * t; } return 0; };
function wrap(y0, y1, f, m) { const p = []; for (let i = 0; i <= 12; i++) { const y = y0 + (y1 - y0) * i / 12; p.push([bodyR(y) + f, y]); } return M(lathe(p), m); }
const sleeves = (A, m) => { A.armL.add(M(cap(.158, .12), m, [0, -.1, 0])); A.armR.add(M(cap(.158, .12), m, [0, -.1, 0])); };
const legsOn = (A, m) => { A.legL.add(M(cyl(.2, .19, .2), m, [0, .06, 0])); A.legR.add(M(cyl(.2, .19, .2), m, [0, .06, 0])); };

const BASES = {
  cat: { name: '고양이', body: '#f2a65a', belly: '#fff1df' }, dino: { name: '공룡', body: '#6fbf73', belly: '#f3f0c4' },
  rabbit: { name: '토끼', body: '#f6e9e6', belly: '#ffffff' }, bear: { name: '곰', body: '#a9744f', belly: '#ead0b0' }
};
function animal(kind, color) {
  const B = BASES[kind], c = color || B.body, F = fur(c), L = fur(B.belly), A = { root: new T.Group(), parts: [] };
  const dark = new T.Color(c).multiplyScalar(.72).getStyle(), D = fur(dark);
  A.torso = new T.Group(); A.head = at(new T.Group(), [0, 1.2, 0]); A.root.add(A.torso); A.torso.add(A.head);
  A.torso.add(M(lathe(BODY), F)); A.belly = M(new T.SphereGeometry(.42, 72, 54), L, [0, .7, .21], 0, [.84, .92, .9]); A.torso.add(A.belly);
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const arm = at(new T.Group(), [s * .43, 1.03, .04], [0, 0, s * .62]); arm.add(M(cap(.125, .3), F, [0, -.2, 0]), M(sph(.14), F, [0, -.4, .01])); A['arm' + k] = arm; A.torso.add(arm);
    const leg = at(new T.Group(), [s * .25, .26, .04]); leg.add(M(cyl(.18, .17, .26), F, [0, -.02, 0]), M(sph(.2), kind === 'rabbit' ? F : D, [0, -.13, .08], 0, [1, .62, 1.3])); A['leg' + k] = leg; A.root.add(leg);
  }
  const h = A.head; h.add(M(sph(.68), F, [0, .5, 0], 0, [1.08, .95, .98]));
  A.eyes = [];
  for (const s of [1, -1]) { const e = at(new T.Group(), [s * .27, .5, .6], [-.02, s * .36, 0]); e.add(M(sph(.092), shiny('#20222e'), 0, 0, [.92, 1.2, .5])); const g = M(sph(.03), new T.MeshBasicMaterial({ color: 0xffffff }), [.022, .05, .044]); g.castShadow = false; const g2 = M(sph(.014), new T.MeshBasicMaterial({ color: 0xffffff }), [-.03, -.035, .046]); g2.castShadow = false; e.add(g, g2); h.add(e); A.eyes.push(e);
    const ck = M(sph(.1), mat('#f58f8f', { transparent: true, opacity: .55, roughness: 1 }), [s * .43, .32, .515], [0, s * .7, 0], [1, .66, .3]); ck.castShadow = false; h.add(ck); }
  const smile = () => { const m = shiny('#5a3134'); h.add(M(tor(.055, .011, Math.PI), m, [.055, .33, kind === 'dino' ? .775 : .765], [0, 0, Math.PI]), M(tor(.055, .011, Math.PI), m, [-.055, .33, kind === 'dino' ? .775 : .765], [0, 0, Math.PI])); };
  h.add(M(sph(.22), L, [0, .34, .57], 0, [1.15, .78, .86])); smile();
  if (kind !== 'dino') h.add(M(sph(.055), shiny(kind === 'bear' ? '#3a2a26' : '#e8788a'), [0, .425, .755], 0, [1.25, .8, .7]));
  if (kind === 'cat') { for (const s of [1, -1]) { const ear = at(new T.Group(), [s * .43, 1.0, 0], [0, 0, -s * .38]); ear.add(M(new T.ConeGeometry(.23, .42, 32), F, 0, 0, [1, 1, .6]), M(new T.ConeGeometry(.14, .28, 32), fur('#f7b5b0'), [0, -.03, .075], 0, [1, 1, .5])); h.add(ear); for (const y of [0, 1]) h.add(M(cap(.008, .24), mat('#fff'), [s * .56, .34 - y * .07, .52], [0, s * .5, Math.PI / 2 + s * (y ? .16 : -.05)])); }
    for (const x of [-.11, 0, .11]) h.add(M(cap(.028, x ? .1 : .16), D, [x, 1.02, .42], [-.75, 0, 0])); A.tail = M(tube([[0, .5, -.45], [0, .42, -.8], [.12, .7, -1], [.2, 1.02, -.9]], .085), F); }
  if (kind === 'bear') { for (const s of [1, -1]) h.add(M(sph(.2), F, [s * .5, .98, 0], 0, [1, 1, .6]), M(sph(.12), fur('#e6b48f'), [s * .5, .98, .08], 0, [1, 1, .5])); A.tail = M(sph(.14), F, [0, .55, -.56]); }
  if (kind === 'rabbit') { A.ears = []; for (const s of [1, -1]) { const ear = at(new T.Group(), [s * .36, 1.02, -.02], [0, 0, -s * .24]); ear.add(M(cap(.135, .5), F, [0, .3, 0], 0, [1, 1, .6]), M(cap(.075, .4), fur('#f7b5bd'), [0, .3, .058], 0, [1, 1, .4])); h.add(ear); A.ears.push(ear); } A.tail = M(sph(.17), fur('#ffffff'), [0, .52, -.58]); }
  if (kind === 'dino') { for (const s of [1, -1]) h.add(M(sph(.02), mat('#3f6b45'), [s * .06, .45, .755])); const S = fur('#f6c04d'); [[0, .5, -.64, .15, -1.75], [0, .88, -.52, .17, -1.05], [0, 1.13, -.22, .16, -.45]].forEach(([x, y, z, r, a]) => h.add(M(new T.ConeGeometry(r, .3, 4), S, [x, y, z], [a, 0, 0], [.45, 1, 1])));
    A.tail = new T.Group(); A.tail.add(M(tube([[0, .5, -.3], [0, .38, -.62], [0, .3, -.9]], .19), F), M(new T.ConeGeometry(.19, .42, 32), F, [0, .24, -1.08], [-1.85, 0, 0]), M(new T.ConeGeometry(.12, .24, 4), S, [0, .66, -.62], [-.7, 0, 0], [.45, 1, 1]), M(new T.ConeGeometry(.09, .18, 4), S, [0, .5, -.92], [-.7, 0, 0], [.45, 1, 1])); }
  A.torso.add(A.tail); A.kind = kind; return A;
}
/* ---------- 꾸미기 물건: [이름, 점수, 만들기(A)] ---------- */
const top = (A, o) => { A.head.add(at(o, [0, 1.1, -.02])); return o; };
const flower = (c, r) => { const g = new T.Group(); for (let i = 0; i < 5; i++) g.add(M(sph(r * .55), cloth(c), [Math.cos(i * 1.2566) * r * .75, Math.sin(i * 1.2566) * r * .75, 0], 0, [1, 1, .45])); g.add(M(sph(r * .42), cloth('#f7c843'), [0, 0, r * .18])); return g; };
const shoe = (A, f) => { for (const k of ['legL', 'legR']) A[k].add(f()); };
const ITEMS = {
  hat: { name: '모자', list: {
    cap: ['야구 모자', 80, A => top(A, G(M(sph(.45, Math.PI / 2), cloth('#2f64d8'), [0, -.08, 0], 0, [1, .85, 1]), M(sph(.045), cloth('#fff'), [0, .31, 0]), M(cyl(.36, .36, .035), cloth('#1f479f'), [0, -.06, .4], [.12, 0, 0], [1, 1, .85]), M(star(.11, .03), cloth('#ffd34d'), [0, .1, .44], [-.42, 0, 0])))],
    beanie: ['방울 털모자', 90, A => top(A, G(M(sph(.52, Math.PI / 2), pattern('stripe', '#d8483f', '#fff4e6', 1, 5), [0, -.13, 0], 0, [1, 1, 1]), M(tor(.5, .085), cloth('#fff4e6'), [0, -.13, 0], [Math.PI / 2, 0, 0]), M(sph(.14), fur('#fff4e6'), [0, .46, 0])))],
    straw: ['밀짚모자', 110, A => top(A, G(M(cyl(.82, .84, .035), cloth('#ecc777'), [0, -.03, 0]), M(sph(.42, Math.PI / 2), cloth('#ecc777'), [0, -.02, 0], 0, [1, .9, 1]), M(cyl(.425, .43, .11), cloth('#d8483f'), [0, .05, 0])))],
    party: ['고깔모자', 70, A => top(A, G(M(new T.ConeGeometry(.33, .7, 48), pattern('dot', '#ffcc3d', '#ec5a7a', 6, 3), [0, .24, 0]), M(sph(.1), fur('#4fb3e8'), [0, .62, 0])))],
    crown: ['왕관', 260, A => { const g = new T.Group(), m = metal('#ffc93c'); g.add(M(cyl(.4, .38, .16, 48), m, [0, 0, 0])); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.add(M(new T.ConeGeometry(.12, .28, 20), m, [Math.sin(a) * .36, .18, Math.cos(a) * .36]), M(sph(.045), shiny(i % 2 ? '#3f8cf0' : '#e8405a'), [Math.sin(a) * .36, .34, Math.cos(a) * .36]), M(sph(.045), shiny(i % 2 ? '#e8405a' : '#36b37a'), [Math.sin(a) * .4, 0, Math.cos(a) * .4])); } return top(A, at(g, [0, 0, 0])); }],
    wizard: ['마법사 모자', 200, A => top(A, G(M(cyl(.72, .74, .04), cloth('#5b3fa8'), [0, -.03, 0]), M(lathe([[.43, 0], [.34, .3], [.18, .66], [.02, .98]]), pattern('star', '#5b3fa8', '#ffd34d', 5, 2)), M(cyl(.425, .435, .1), cloth('#ffd34d'), [0, .06, 0])))],
    flower: ['꽃 머리띠', 100, A => { const g = new T.Group(); ['#ff8fb1', '#ffffff', '#ffb74d', '#9bd3ff', '#ff8fb1'].forEach((c, i) => { const a = (i - 2) * .36; g.add(at(flower(c, .13), [Math.sin(a) * .7, Math.cos(a) * .66 - .62, .18], [-.4, 0, -a])); }); return top(A, g); }],
    space: ['우주 헬멧', 320, A => { const g = G(M(sph(.93), mat('#dff1ff', { transparent: true, opacity: .2, roughness: .03, clearcoat: 1, depthWrite: false }), [0, .52, 0]), M(tor(.62, .09), shiny('#f4f6fb'), [0, -.1, 0], [Math.PI / 2, 0, 0]), M(cyl(.12, .12, .1), shiny('#ff8a3d'), [.93, .5, 0], [0, 0, Math.PI / 2]), M(cyl(.12, .12, .1), shiny('#ff8a3d'), [-.93, .5, 0], [0, 0, Math.PI / 2])); g.children[0].castShadow = false; A.head.add(g); return g; }] } },
  face: { name: '안경', list: {
    round: ['동그란 안경', 60, A => glasses(A, s => M(tor(.155, .022), shiny('#3b2f2f'), [s * .255, .5, .7], [0, s * .22, 0]), '#3b2f2f')],
    sun: ['선글라스', 120, A => glasses(A, s => M(rbox(.36, .24, .05, .09), shiny('#15171f'), [s * .235, .5, .71], [0, s * .22, 0]), '#15171f')],
    star: ['별 안경', 140, A => glasses(A, s => G(at(M(star(.21, .03), mat('#ffcf3f', { roughness: .15, transparent: true, opacity: .72 })), [s * .25, .5, .71], [0, s * .22, 0])), '#ff7a59')],
    goggle: ['물안경', 130, A => { const g = G(M(rbox(.8, .33, .1, .15), shiny('#2ea7c9'), [0, .51, .68]), M(rbox(.68, .22, .06, .1), mat('#c9f4ff', { transparent: true, opacity: .45, roughness: .05 }), [0, .51, .745]), M(tor(.71, .035), cloth('#1f5f78'), [0, .53, 0], [Math.PI / 2, 0, 0], [1.05, 1, 1])); A.head.add(g); return g; }] } },
  top: { name: '옷', list: {
    tee: ['줄무늬 티셔츠', 80, A => { A.torso.add(wrap(.62, 1.22, .03, pattern('stripe', '#ffffff', '#2f64d8', 1, 5))); sleeves(A, cloth('#2f64d8')); }],
    overall: ['멜빵바지', 130, A => { const m = cloth('#3f6fb5'); A.torso.add(wrap(.32, .8, .03, m), M(rbox(.5, .38, .05, .06), m, [0, .9, .47], [-.26, 0, 0])); legsOn(A, m); for (const s of [1, -1]) A.torso.add(M(tube([[s * .2, 1.04, .44], [s * .27, 1.2, .2], [s * .24, 1.16, -.22], [s * .2, .8, -.55]], .035), m), M(sph(.045), metal('#ffc93c'), [s * .2, 1.03, .47])); A.torso.add(M(rbox(.24, .16, .03, .04), cloth('#335c98'), [0, .87, .52], [-.26, 0, 0])); }],
    hoodie: ['빨간 후드티', 140, A => { const m = cloth('#d9453d'); A.torso.add(wrap(.55, 1.24, .05, m), M(tor(.32, .11), m, [0, 1.17, -.06], [Math.PI / 2 + .25, 0, 0]), M(rbox(.5, .24, .05, .09), cloth('#b93730'), [0, .7, .59], [.06, 0, 0])); sleeves(A, m); for (const s of [1, -1]) A.torso.add(M(cap(.015, .2), cloth('#fff'), [s * .1, .98, .47], [-.35, 0, 0])); }],
    dress: ['꽃무늬 원피스', 160, A => { A.torso.add(wrap(.8, 1.22, .03, cloth('#f28aae')), M(lathe([[.52, .85], [.62, .66], [.78, .42], [.83, .32]]), pattern('dot', '#f28aae', '#fff3f7', 14, 3)), M(tor(.525, .035), cloth('#fff'), [0, .85, 0], [Math.PI / 2, 0, 0])); sleeves(A, cloth('#f28aae')); }],
    robe: ['별무늬 잠옷', 120, A => { const m = pattern('star', '#31508f', '#ffe27a', 7, 3); A.torso.add(wrap(.33, 1.22, .035, m)); sleeves(A, m); legsOn(A, m); }],
    soccer: ['축구 유니폼', 150, A => { A.torso.add(wrap(.6, 1.22, .03, cloth('#e23b3b')), wrap(.33, .62, .04, cloth('#1d2f63')), numberOn('7')); sleeves(A, cloth('#e23b3b')); legsOn(A, cloth('#1d2f63')); }],
    suit: ['우주복', 320, A => { const m = shiny('#eef1f7'); A.torso.add(wrap(.32, 1.24, .06, m), M(rbox(.42, .28, .08, .05), shiny('#c9d1df'), [0, .82, .56], [-.12, 0, 0]), M(tor(.63, .035), shiny('#ff8a3d'), [0, .6, 0], [Math.PI / 2, 0, 0])); ['#e8405a', '#36b37a', '#3f8cf0'].forEach((c, i) => A.torso.add(M(sph(.035), shiny(c), [(i - 1) * .11, .83, .615]))); for (const k of ['armL', 'armR']) A[k].add(M(cap(.165, .3), m, [0, -.18, 0])); legsOn(A, m); }] } },
  neck: { name: '목', list: {
    scarf: ['목도리', 90, A => { const m = pattern('stripe', '#3aa56b', '#fff4e6', 14, 1); A.torso.add(M(tor(.35, .1), m, [0, 1.17, .02], [Math.PI / 2, 0, 0]), M(rbox(.17, .46, .06, .03), m, [.2, .93, .5], [-.22, 0, .1])); }],
    bow: ['나비넥타이', 70, A => { const m = cloth('#e8405a'), g = G(M(sph(.07), m)); for (const s of [1, -1]) g.add(M(new T.ConeGeometry(.12, .24, 24), m, [s * .14, 0, 0], [0, 0, s * Math.PI / 2], [1, 1, .5])); A.torso.add(at(g, [0, 1.1, .47])); }],
    medal: ['금메달', 180, A => { A.torso.add(M(tube([[.27, 1.18, .1], [.17, 1.05, .43], [0, .87, .55]], .025), cloth('#3f6fd8')), M(tube([[-.27, 1.18, .1], [-.17, 1.05, .43], [0, .87, .55]], .025), cloth('#3f6fd8')), M(cyl(.14, .14, .04), metal('#ffc93c'), [0, .78, .62], [Math.PI / 2, 0, 0]), M(star(.08, .02), metal('#fff0b0'), [0, .78, .65])); }],
    cape: ['망토', 200, A => { const g = new T.CylinderGeometry(.34, .82, 1.0, 40, 8, true, Math.PI * .62, Math.PI * .76); A.torso.add(M(g, two('#c8323c'), [0, .72, .02]), M(tor(.33, .05), metal('#ffc93c'), [0, 1.18, .02], [Math.PI / 2, 0, 0])); A.cape = 1; }] } },
  back: { name: '등', list: {
    bag: ['책가방', 110, A => { const g = G(M(rbox(.66, .64, .3, .12), cloth('#f0a030'), [0, 0, 0]), M(rbox(.5, .28, .12, .07), cloth('#d98a1e'), [0, -.13, -.19]), M(rbox(.68, .24, .33, .1), cloth('#e8932a'), [0, .22, -.01])); A.torso.add(at(g, [0, .84, -.68])); for (const s of [1, -1]) A.torso.add(M(tube([[s * .27, 1.1, -.45], [s * .33, 1.2, 0], [s * .36, .98, .4], [s * .47, .68, .3], [s * .4, .6, -.45]], .045), cloth('#d98a1e'))); }],
    wing: ['나비 날개', 220, A => { for (const s of [1, -1]) { const g = G(M(sph(.42), mat('#7cc7ff', { roughness: .3, transparent: true, opacity: .88 }), [s * .45, .24, 0], [0, 0, -s * .5], [1, 1.25, .07]), M(sph(.28), mat('#ff9ecb', { roughness: .3, transparent: true, opacity: .88 }), [s * .36, -.3, 0], [0, 0, s * .4], [1, 1.2, .07]), M(sph(.17), mat('#fff3a8'), [s * .5, .34, 0], [0, 0, -s * .5], [1, 1.2, .2])); at(g, [s * .08, .95, -.6], [0, s * .32, 0]); A.torso.add(g); (A.wings = A.wings || []).push([g, s]); } }],
    rocket: ['로켓 배낭', 340, A => { for (const s of [1, -1]) A.torso.add(at(G(M(cyl(.17, .17, .56), shiny('#eef1f7')), M(new T.ConeGeometry(.17, .26, 40), shiny('#e8405a'), [0, .41, 0]), M(cyl(.09, .15, .14), metal('#7d8794'), [0, -.35, 0]), M(new T.ConeGeometry(.1, .32, 24), new T.MeshBasicMaterial({ color: 0xffa52e }), [0, -.56, 0], [Math.PI, 0, 0])), [s * .22, .88, -.7])); }] } },
  hand: { name: '손', list: {
    pencil: ['큰 연필', 60, A => hold(A, G(M(cyl(.07, .07, .8, 6), shiny('#ffc93c'), [0, .1, 0]), M(new T.ConeGeometry(.07, .16, 6), cloth('#f3d9b0'), [0, .58, 0]), M(new T.ConeGeometry(.025, .06, 6), cloth('#333'), [0, .64, 0]), M(cyl(.072, .072, .1), cloth('#f28aae'), [0, -.35, 0])))],
    balloon: ['풍선', 80, A => hold(A, G(M(cyl(.007, .007, 1.3), mat('#ffffff'), [0, .6, 0]), M(sph(.33), mat('#f0475f', { roughness: .15, clearcoat: 1, transparent: true, opacity: .93 }), [0, 1.52, 0], 0, [1, 1.18, 1]), M(new T.ConeGeometry(.05, .07, 20), shiny('#c93349'), [0, 1.11, 0]))).rotation.z = .95],
    wand: ['마법봉', 150, A => hold(A, G(M(cyl(.028, .035, .8), shiny('#ffffff'), [0, .15, 0]), M(star(.2, .06), metal('#ffcf3f'), [0, .68, 0])))],
    ball: ['축구공', 120, A => { const g = G(M(sph(.25), shiny('#ffffff'))); const t = (1 + Math.sqrt(5)) / 2; for (const a of [-1, 1]) for (const b of [-t, t]) for (const p of [[0, a, b], [a, b, 0], [b, 0, a]]) { const v = V(...p).normalize(); const d = M(cyl(.075, .075, .012, 5), shiny('#22252f'), v.clone().multiplyScalar(.246).toArray()); d.quaternion.setFromUnitVectors(V(0, 1, 0), v); g.add(d); } A.root.add(at(g, [-.72, .25, .5])); }],
    kite: ['막대 사탕', 90, A => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#f0567e'; x.lineWidth = 11; x.beginPath(); for (let i = 0; i < 90; i++) { const a = i * .22, r = i * .72; x.lineTo(64 + r * Math.cos(a), 64 + r * Math.sin(a)); } x.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const f = new T.MeshPhysicalMaterial({ map: t, roughness: .15, clearcoat: 1 }); const e = shiny('#f0567e'); return hold(A, G(M(cyl(.025, .025, .75), shiny('#fff'), [0, .12, 0]), M(cyl(.24, .24, .09), [e, f, f], [0, .68, 0], [Math.PI / 2, 0, 0]))); }] } },
  shoes: { name: '신발', list: {
    sneaker: ['운동화', 80, A => shoe(A, () => G(M(sph(.215), cloth('#e23b3b'), [0, -.11, .08], 0, [1.02, .66, 1.32]), M(sph(.22), cloth('#fff'), [0, -.18, .09], 0, [1.04, .34, 1.36])))],
    boots: ['노란 장화', 100, A => shoe(A, () => G(M(cyl(.205, .2, .26), shiny('#ffcb3a'), [0, 0, 0]), M(sph(.215), shiny('#ffcb3a'), [0, -.12, .09], 0, [1.04, .68, 1.34])))],
    ribbon: ['리본 구두', 110, A => shoe(A, () => { const m = shiny('#e76a9b'); return G(M(sph(.212), m, [0, -.12, .08], 0, [1.02, .64, 1.32]), M(new T.ConeGeometry(.05, .1, 20), m, [.055, .02, .22], [0, 0, Math.PI / 2]), M(new T.ConeGeometry(.05, .1, 20), m, [-.055, .02, .22], [0, 0, -Math.PI / 2])); })] } },
  color: { name: '색깔', list: { sky: ['하늘색', 50, '#7cc0ea'], mint: ['민트색', 50, '#7fd1b9'], pink: ['분홍색', 50, '#f5a3bd'], violet: ['보라색', 50, '#a98be0'], yellow: ['노란색', 50, '#f7cf57'], white: ['하얀색', 50, '#f7f7f5'], gray: ['회색', 50, '#8f98a8'], gold: ['황금색', 400, 'gold'] } },
  bg: { name: '배경', list: { field: ['초록 들판', 120, 1], beach: ['바닷가', 160, 1], snow: ['눈 오는 날', 180, 1], night: ['별밤', 220, 1], moon: ['달나라', 300, 1] } }
};
function glasses(A, lens, c) { const g = G(lens(1), lens(-1), M(cap(.018, .06), shiny(c), [0, .52, .745], [0, 0, Math.PI / 2])); for (const s of [1, -1]) g.add(M(tube([[s * .41, .53, .64], [s * .66, .55, .36], [s * .74, .54, 0]], .018), shiny(c))); A.head.add(g); return g; }
function hold(A, g) { A.armR.add(at(g, [0, -.42, .12], [.12, 0, .5])); A.holding = 1; return g; }
function numberOn(n) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = '700 110px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 64, 70); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = M(new T.PlaneGeometry(.34, .34), new T.MeshStandardMaterial({ map: t, transparent: true }), [0, .88, .545], [-.28, 0, 0]); m.castShadow = false; return m; }

/* 입은 것으로 캐릭터 한 벌 만들기. look = {base, color, hat, face, ...} */
function dress(look) { /* 큰 물건은 두 손을 쓰니 손에 든 것은 잠시 내려놓는다 */
  const r = look.ride && root.Rides && ITEMS.ride.list[look.ride] && look.ride, A = body(r ? { ...look, hand: null, neck: look.neck === 'cape' && (r === 'car' || r === 'game') ? null : look.neck } : { ...look, ride: null }); return r ? Rides.on(A, r) : A;
}
function body(look) {
  if (root.People && People.is(look.base)) return People.person(look.base, look);
  const col = look.color && ITEMS.color.list[look.color], A = animal(look.base || 'cat', col && col[2] !== 'gold' ? col[2] : col ? '#ffc93c' : null);
  if (col && col[2] === 'gold') A.root.traverse(o => { if (o.isMesh && o.material.sheen) { if (o.material.color.getHexString() === 'ffc93c' || o.parent === A.legL || o.parent === A.legR) o.material = metal('#ffc93c'); } });
  for (const k of ['hat', 'face', 'top', 'neck', 'back', 'hand', 'shoes']) { const it = look[k] && ITEMS[k].list[look[k]]; if (it) it[2](A); }
  if (look.top) A.belly.visible = look.top === 'tee' || look.top === 'overall' ? A.belly.visible : false;
  if (['tee', 'overall'].includes(look.top)) A.belly.scale.multiplyScalar(.93);
  return A;
}
/* ---------- 배경 ---------- */
const SKY = { none: ['#fdfdfb', '#e9ecf2', '#f3f4f7'], field: ['#8fd0f5', '#dff3fb', '#86c96a'], beach: ['#6fc4ee', '#e4f6fb', '#f3dca4'], snow: ['#a9c4e4', '#eef4fb', '#ffffff'], night: ['#141b45', '#40468a', '#3d5a72'], moon: ['#07090f', '#1b2036', '#b9bcc6'] };
function skyTex(a, b) { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, a); g.addColorStop(.75, b); x.fillStyle = g; x.fillRect(0, 0, 4, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
function scenery(name) {
  const g = new T.Group(), c = SKY[name] || SKY.none, r = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); const add = (...o) => g.add(...o);
  const floor = M(cyl(name === 'none' ? 1.55 : 9, name === 'none' ? 1.62 : 9, .12, 96), cloth(name === 'none' ? '#ffffff' : c[2]), [0, -.12, name === 'none' ? 0 : -3]); floor.castShadow = false; add(floor);
  const cloud = (x, y, z, s) => add(at(G(M(sph(.5), cloth('#fff')), M(sph(.38), cloth('#fff'), [.5, -.08, 0]), M(sph(.36), cloth('#fff'), [-.5, -.1, 0])), [x, y, z], 0, s));
  const tree = (x, z, s, cs, tr) => { const t = at(new T.Group(), [x, -.06, z], 0, s); t.add(M(cyl(.12, .16, .7), cloth(tr || '#8a5f3d'), [0, .35, 0])); cs.forEach((k, i) => t.add(k)); add(t); };
  const round = c => [M(sph(.62), cloth(c), [0, 1.15, 0]), M(sph(.42), cloth(c), [.4, .95, .15]), M(sph(.4), cloth(c), [-.4, .98, .1])], fir = (c, s) => [0, 1, 2].map(i => M(new T.ConeGeometry(.72 - i * .17, .8, 28), cloth(i && s ? '#f6fbff' : c), [0, .85 + i * .42, 0]));
  const stars = (n, y) => { for (let i = 0; i < n; i++) { const m = M(sph(.02 + r() * .035), new T.MeshBasicMaterial({ color: 0xfff6cf }), [(r() - .5) * 15, y + r() * 5, -7 - r()]); m.castShadow = false; add(m); } };
  if (name === 'field') { cloud(-3.2, 4, -6, 1.1); cloud(3, 4.6, -7, 1.3); tree(-2.6, -2.4, 1.15, round('#4fa653')); tree(2.8, -3, 1.3, round('#5fb85a')); add(M(sph(3), cloth('#79bd62'), [3.4, -2, -7]), M(sph(3.4), cloth('#6fb35b'), [-3.4, -2.3, -7])); ['#ff8fb1', '#fff', '#ffd34d', '#ff8fb1', '#fff', '#c9a5ff'].forEach((c, i) => add(at(flower(c, .1), [[-1.5, 1.45, -1.15, 1.8, -1.95, 1.2][i], .16, [.4, .2, -.9, -.6, -.4, .9][i]], [-.3, 0, 0]), M(cyl(.012, .012, .2), cloth('#3f8f45'), [[-1.5, 1.45, -1.15, 1.8, -1.95, 1.2][i], .04, [.4, .2, -.9, -.6, -.4, .9][i]]))); }
  if (name === 'beach') { cloud(-2.8, 4.2, -7, 1.2); const sea = M(cyl(12, 12, .1, 64), shiny('#2f9fd0'), [0, -.13, -13.5]); add(sea, M(sph(.6), new T.MeshBasicMaterial({ color: 0xfff0b0 }), [3.2, 4.8, -8])); const p = at(new T.Group(), [2.1, -.06, -1.8]); p.add(M(tube([[0, 0, 0], [.1, .9, 0], [-.12, 1.8, 0], [-.4, 2.6, 0]], .11), cloth('#a5764a'))); for (let i = 0; i < 7; i++) { const a = i * .9, l = M(sph(.62), cloth('#3f9f55'), [-.4 + Math.cos(a) * .52, 2.55, Math.sin(a) * .52], [0, -a, -.42], [1, .09, .3]); p.add(l); } add(p, M(sph(.32), pattern('stripe', '#ffffff', '#ec4a5c', 6, 1), [-1.45, .24, -.3]), at(G(M(star(.17, .06), cloth('#ff9a5c'))), [1.25, -.02, .75], [-Math.PI / 2, 0, .3])); }
  if (name === 'snow') { tree(-2.4, -2.2, 1.1, fir('#3f7f62', 1)); tree(2.6, -2.8, 1.35, fir('#3f7f62', 1)); const s = at(new T.Group(), [1.75, -.05, -.7], [0, -.4, 0], .8); s.add(M(sph(.42), cloth('#fff'), [0, .36, 0]), M(sph(.3), cloth('#fff'), [0, .93, 0]), M(new T.ConeGeometry(.045, .24, 16), cloth('#f08a30'), [0, .93, .36], [Math.PI / 2, 0, 0]), M(sph(.032), shiny('#222'), [.1, 1.02, .27]), M(sph(.032), shiny('#222'), [-.1, 1.02, .27])); add(s); g.userData.snow = []; for (let i = 0; i < 60; i++) { const f = M(sph(.03), new T.MeshBasicMaterial({ color: 0xffffff }), [(r() - .5) * 7, r() * 5, (r() - .7) * 5]); f.castShadow = false; add(f); g.userData.snow.push(f); } }
  if (name === 'night') { stars(90, .6); add(M(sph(.62), new T.MeshBasicMaterial({ color: 0xfff1c0 }), [-2.6, 4.7, -7])); tree(-2.5, -2.4, 1.2, fir('#2b4f5e')); tree(2.7, -2.9, 1.4, fir('#25475a')); }
  if (name === 'moon') { stars(130, .4); add(M(sph(.95), shiny('#3f86d8'), [2.6, 3.9, -7]), M(sph(.5), cloth('#6bbf6e'), [2.85, 4.1, -6.45], 0, [1, .7, .6])); for (const [x, z, s] of [[-1.7, -.8, .4], [1.7, -.3, .3], [-1.1, 1.1, .2], [2.6, -2.2, .6]]) add(M(tor(s, s * .22), cloth('#a5a9b5'), [x, -.05, z], [Math.PI / 2, 0, 0])); add(M(cyl(.02, .02, 1.3), metal('#ddd'), [-1.75, .6, -.8]), M(new T.BoxGeometry(.62, .4, .02), pattern('star', '#2f64d8', '#ffd34d', 1.5, 1), [-1.43, 1.05, -.8])); }
  g.userData.sky = skyTex(c[0], c[1]); g.userData.dark = name === 'night' || name === 'moon'; return g;
}
/* ---------- 무대 ---------- */
class Stage {
  constructor(canvas) {
    this.r = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: true }); const r = this.r;
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    this.s = new T.Scene(); this.c = new T.PerspectiveCamera(28, 1, .1, 60);
    const e = new T.Scene(); e.background = new T.Color('#c9d3e2'); const lamp = (c, i, p, s) => { const m = new T.Mesh(new T.PlaneGeometry(...s), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); e.add(m); }; lamp('#ffffff', 7, [0, 6, 3], [6, 4]); lamp('#fff0dc', 3, [6, 2, 4], [3, 5]); lamp('#dfeaff', 2.5, [-6, 2, 2], [3, 5]);
    const pm = new T.PMREMGenerator(r); this.s.environment = pm.fromScene(e, .04).texture; pm.dispose(); this.s.environmentIntensity = .62;
    this.key = new T.DirectionalLight('#fff4e4', 2.1); this.key.position.set(2.6, 5.4, 4.2); this.key.castShadow = true; this.key.shadow.mapSize.set(1536, 1536); this.key.shadow.radius = 6; this.key.shadow.normalBias = .03; Object.assign(this.key.shadow.camera, { left: -3, right: 3, top: 3.6, bottom: -1.5, near: 1, far: 14 });
    this.rim = new T.DirectionalLight('#cfe0ff', 1.1); this.rim.position.set(-3, 3, -4); this.fill = new T.DirectionalLight('#fff1e6', 0); this.fill.position.set(-1.5, 2.2, 6); this.s.add(this.key, this.rim, this.fill); this.yaw = 0; this.t = 0; this.wave = -9;
  }
  show(look) { const hu = root.People && People.is(look.base); this.want = look;
    if (hu && !People.ready(look.base)) { People.prep(look.base).then(() => { if (this.want === look && !this.dead) this.show(look); }).catch(() => { }); if (this.A) return; }
    if (this.A) { this.s.remove(this.A.root); this.A.root.traverse(o => o.geometry && !o.geometry.userData.keep && o.geometry.dispose()); this.A.skel && this.A.skel.dispose(); } this.A = hu && !People.ready(look.base) ? null : dress(look); if (this.A) this.s.add(this.A.root); this.fill.intensity = hu ? .75 : 0; if (this.hu !== hu) { this.hu = hu; if (this.last) this.size(...this.last); } this.r.toneMapping = hu ? T.NeutralToneMapping : T.ACESFilmicToneMapping; this.r.toneMappingExposure = hu ? 1.02 : 1.02; const b = look.bg || 'none'; if (b !== this.bgn) { if (this.bg) { this.s.remove(this.bg); this.bg.userData.sky.dispose(); } this.bg = scenery(b); this.bgn = b; this.s.add(this.bg); this.s.background = this.bg.userData.sky; this.key.intensity = this.bg.userData.dark ? 1.7 : 2.1; this.s.environmentIntensity = this.bg.userData.dark ? .42 : .62; } }
  size(w, h, pr) { this.last = [w, h, pr]; this.r.setPixelRatio(pr || Math.min(devicePixelRatio || 1, 2)); this.r.setSize(w, h, false); this.c.aspect = w / h; const d = this.hu ? Math.max(7.5, 4.6 / Math.min(1, w / h)) : Math.max(7.9, 5.6 / Math.min(1, w / h)); this.c.position.set(0, 1.85, d); this.c.lookAt(0, this.hu ? 1.5 : 1.42, 0); this.c.updateProjectionMatrix(); }
  hello() { this.wave = this.t; }
  frame(dt) { this.t += dt; const t = this.t, A = this.A; if (!A) return; const w = t - this.wave, on = w < 1.8, br = Math.sin(t * 2.1);
    if (A.human) { A.root.rotation.y = this.yaw; A.root.position.y = on ? Math.abs(Math.sin(w * 5.2)) * .09 * (1 - w / 1.8) : 0; People.move(A, t, w); this.m = (this.m || 0) + ((this.mood || 0) - (this.m || 0)) * Math.min(1, dt * 5); if (this.m > .01) { A.head.rotation.z += this.m * .17; A.head.rotation.x += this.m * .06; } this.extras(A, t, dt); this.r.render(this.s, this.c); return; }
    A.root.rotation.y = this.yaw; A.root.position.y = on ? Math.abs(Math.sin(w * 5.2)) * .16 * (1 - w / 1.8) : 0; A.torso.scale.set(1 + br * .006, 1 + br * .012, 1 + br * .006); A.head.rotation.set(Math.sin(t * .9) * .025, Math.sin(t * .55) * .09, Math.sin(t * .8) * .03);
    A.armL.rotation.z = on ? 2.35 + Math.sin(w * 13) * .28 : .62 + br * .03; A.armR.rotation.z = -.62 - br * .03; const bl = (t % 3.7) > 3.56 ? .12 : 1; A.eyes.forEach(e => e.scale.y = bl);
    this.extras(A, t, dt);
    this.r.render(this.s, this.c); }
  extras(A, t, dt) {
    if (A.ride) { A.root.position.y = 0; A.ride(t, t - this.wave, dt); }
    if (A.wings) A.wings.forEach(([g, s]) => g.rotation.y = s * (.32 + Math.sin(t * 3) * .2)); if (A.ears) A.ears.forEach((e, i) => e.rotation.x = Math.sin(t * 1.3 + i) * .05); const sn = this.bg.userData.snow; if (sn) sn.forEach((f, i) => { f.position.y -= dt * (.35 + i % 5 * .06); if (f.position.y < -.1) f.position.y = 5; });
  }
  /* 정지 사진: 처음 화면과 물건 그림에 쓴다 */
  shot(look, w, h, cam, clear) { this.show(look); this.size(w, h, 1); const y = this.yaw; this.yaw = cam && cam.yaw || 0; if (cam) { this.c.position.set(...cam.p); this.c.lookAt(...cam.l); } const bg = this.s.background; if (clear) { this.s.background = null; this.bg.visible = false; } this.t = 1.2; this.frame(0); const u = this.r.domElement.toDataURL('image/webp', .9); this.s.background = bg; this.bg.visible = true; this.yaw = y; return u; }
}
const CAM = { hat: { p: [0, 2.7, 4.6], l: [0, 2.2, 0] }, face: { p: [0, 1.75, 3.7], l: [0, 1.7, 0] }, top: { p: [0, 1.1, 3.9], l: [0, .74, 0] }, neck: { p: [0, 1.25, 3.5], l: [0, .92, 0] }, back: { yaw: Math.PI * .8, p: [0, 1.2, 4.9], l: [0, .85, 0] }, hand: { p: [-.6, 1.4, 5.2], l: [-.55, 1.05, 0] }, shoes: { p: [0, .7, 3.1], l: [0, .16, 0] }, color: { p: [0, 1.7, 6], l: [0, 1.2, 0] }, ride: { p: [0, 1.7, 7.3], l: [0, 1.22, 0], yaw: .1 }, bg: null };
root.Avatar = { cam: (b, c) => root.People && People.is(b) ? People.cam(b, c) : CAM[c], prep: b => root.People && People.is(b) && !People.ready(b) ? People.prep(b) : null, ITEMS, BASES, Stage, CAM };
root.AvatarKit = { mesh: M, group: G, at, cloth, shiny, metal, mat, tor, tube, cyl, sph, rbox, cap, star, flower, numberOn, pattern, lathe, animal, ITEMS };
})(this);
