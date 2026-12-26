// 진짜처럼 보이는 3D 큐브: 검은 플라스틱 조각, 반들거리는 색판, 책상 위 그림자, 손가락을 따라 도는 층
(() => {
'use strict';
const T = window.THREE, C = window.Cube, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const HEX = { yellow: 0xffc400, white: 0xf4f3ee, green: 0x00913f, blue: 0x0a45b8, orange: 0xff5a00, red: 0xc20d1c };
const HALF = Math.PI / 2, ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const rand = (s => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296))(7);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

window.makeCube3D = canvas => {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 120);

  // ---------- 빛: 창문과 스탠드가 있는 방을 비춰 색판에 반사시켜요 ----------
  { const room = new T.Scene(), box = (w, h, d, x, y, z, col, k) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); room.add(m); };
    box(30, 16, 30, 0, 3, 0, 0xcdbfae, .34); box(30, .2, 30, 0, -4.8, 0, 0x8a5a34, .5);
    for (const [x, y] of [[-3.4, 7], [.2, 7], [-3.4, 3.2], [.2, 3.2]]) box(3.2, 3.4, .2, x - 5, y, 13, 0xeaf4ff, 7);   // 창문 네 칸
    box(.2, 9, 14, 14, 2.5, 3, 0xfff4e4, 3.4); box(7, .2, 5, 3, 10.8, 2, 0xffffff, 6); box(6, 4, .2, 6, 4, -14, 0xffe6c4, 1.4);
    const P = new T.PMREMGenerator(R); scene.environment = P.fromScene(room, .015).texture; P.dispose(); }
  scene.environmentIntensity = .82;
  const sun = new T.DirectionalLight(0xfff3e2, 2.1); sun.position.set(-5, 11, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 2, far: 30 }); scene.add(sun);
  const fill = new T.DirectionalLight(0xe4eeff, 1.25); fill.position.set(8, 3, 10); scene.add(fill);

  // ---------- 나무 책상 ----------
  const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = R.capabilities.getMaxAnisotropy(); return t; };
  const wood = paint(1024, 1024, (g, w, h) => {
    const planks = 4, ph = h / planks;
    for (let p = 0; p < planks; p++) { const L = 47 + rand() * 7; g.save(); g.beginPath(); g.rect(0, p * ph, w, ph); g.clip(); g.fillStyle = `hsl(${27 + rand() * 4} 42% ${L}%)`; g.fillRect(0, p * ph, w, ph);
      const cx = w * (.2 + rand() * .6), cy = p * ph + ph * (.3 + rand() * .4);
      for (let i = 0; i < 90; i++) { const y0 = p * ph + rand() * ph, dark = rand(); g.strokeStyle = `hsla(${22 + rand() * 8} 48% ${L - 8 - dark * 17}% / ${.1 + rand() * .22})`; g.lineWidth = .5 + rand() * rand() * 5; g.beginPath();
        for (let k = 0; k <= 32; k++) { const x = k / 32 * w, near = Math.exp(-(((x - cx) / 170) ** 2)), side = y0 > cy ? 1 : -1, y = y0 + side * near * 26 * Math.exp(-Math.abs(y0 - cy) / 60) + Math.sin(k / 32 * Math.PI * 2 + p) * 3; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      for (let i = 0; i < 700; i++) { g.fillStyle = `hsla(20 45% 20% / ${rand() * .2})`; g.fillRect(rand() * w, p * ph + rand() * ph, 4 + rand() * 22, 1); }
      g.restore(); g.fillStyle = 'rgba(38,20,8,.62)'; g.fillRect(0, p * ph, w, 2.4); g.fillStyle = 'rgba(255,226,186,.22)'; g.fillRect(0, p * ph + 3, w, 1.6); }
  }); wood.colorSpace = T.SRGBColorSpace; wood.repeat.set(5, 5);
  const fade = paint(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(.3, '#fff'); r.addColorStop(.95, '#000'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const desk = new T.Mesh(new T.PlaneGeometry(70, 70), new T.MeshPhysicalMaterial({ map: wood, alphaMap: fade, transparent: true, roughness: .5, clearcoat: .22, clearcoatRoughness: .42, envMapIntensity: .75 }));
  desk.rotation.x = -HALF; desk.position.y = -2.95; desk.receiveShadow = true; scene.add(desk);
  // 뒤쪽은 초점이 흐린 방 (창문 빛과 책장)
  scene.background = paint(512, 320, (g, w, h) => { const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#c9ab8b'); bg.addColorStop(.3, '#b98f68'); bg.addColorStop(1, '#a87447'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const soft = (x, y, rx, ry, col) => { g.save(); g.translate(x, y); g.scale(rx, ry); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, col); r.addColorStop(.55, col); r.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); };
    soft(70, 10, 130, 80, 'rgba(255,246,226,.75)'); soft(250, 6, 90, 60, 'rgba(255,240,214,.4)');
    [['120,52,38', 360], ['40,78,96', 392], ['196,140,58', 420], ['62,92,62', 450], ['140,60,48', 486]].forEach(([c, x]) => soft(x, 20, 34, 66, `rgba(${c},.2)`)); });
  scene.background.colorSpace = T.SRGBColorSpace;
  const under = paint(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(24,11,4,.62)'); r.addColorStop(.45, 'rgba(24,11,4,.32)'); r.addColorStop(1, 'rgba(24,11,4,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const pool = new T.Mesh(new T.PlaneGeometry(8.4, 8.4), new T.MeshBasicMaterial({ map: under, transparent: true, depthWrite: false })); pool.rotation.x = -HALF; pool.position.y = -2.94; scene.add(pool);

  // ---------- 조각 ----------
  const smudge = paint(256, 256, (g, w) => { g.fillStyle = 'rgb(0,150,0)'; g.fillRect(0, 0, w, w); for (let i = 0; i < 60; i++) { const x = rand() * w, y = rand() * w, r = 14 + rand() * 46, k = g.createRadialGradient(x, y, 0, x, y, r), v = rand() < .5 ? 105 : 205; k.addColorStop(0, `rgba(0,${v},0,.3)`); k.addColorStop(1, `rgba(0,${v},0,0)`); g.fillStyle = k; g.fillRect(0, 0, w, w); } g.lineWidth = .6; for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(0,235,0,${rand() * .35})`; const x = rand() * w, y = rand() * w, a = rand() * 6.3, l = 5 + rand() * 34; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
  const roundBox = (size, rad, seg) => { const g = new T.BoxGeometry(size, size, size, seg, seg, seg), p = g.attributes.position, n = g.attributes.normal, h = size / 2 - rad, v = V(), c = V();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const k of ['x', 'y', 'z']) v[k] = Math.sign(v[k]) * Math.pow(Math.abs(v[k]) / (size / 2), .42) * size / 2; c.copy(v).clampScalar(-h, h); v.sub(c); if (v.lengthSq() < 1e-9) v.fromBufferAttribute(n, i); v.normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(rad).add(c); p.setXYZ(i, v.x, v.y, v.z); } return g; };
  const bodyGeo = roundBox(.985, .115, 12);
  const tileGeo = (() => { const s = .335, r = .13, a = s + .06, sh = new T.Shape(); sh.moveTo(-a + r, -a); sh.lineTo(a - r, -a); sh.absarc(a - r, -a + r, r, -HALF, 0); sh.lineTo(a, a - r); sh.absarc(a - r, a - r, r, 0, HALF); sh.lineTo(-a + r, a); sh.absarc(-a + r, a - r, r, HALF, Math.PI); sh.lineTo(-a, -a + r); sh.absarc(-a + r, -a + r, r, Math.PI, Math.PI * 1.5);
    const g = new T.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: true, bevelThickness: .022, bevelSize: .022, bevelSegments: 4, curveSegments: 8 }); g.translate(0, 0, .478); return g; })();
  const plastic = new T.MeshPhysicalMaterial({ color: 0x0d0d0f, roughness: .36, roughnessMap: smudge, clearcoat: .25, clearcoatRoughness: .35 });
  const litPlastic = plastic.clone(); litPlastic.emissive = new T.Color(0xff2f8e); litPlastic.emissiveIntensity = .34;
  const paintMat = {}, mute = new T.MeshPhysicalMaterial({ color: 0x5a5d64, roughness: .5, clearcoat: .3, clearcoatRoughness: .3 });
  for (const k in HEX) paintMat[k] = new T.MeshPhysicalMaterial({ color: HEX[k], roughness: .42, roughnessMap: smudge, clearcoat: .85, clearcoatRoughness: .11, envMapIntensity: .95 });
  const cube = new T.Group(); scene.add(cube);
  cube.add(new T.Mesh(new T.SphereGeometry(.98, 32, 24), new T.MeshStandardMaterial({ color: 0x17181b, roughness: .5 })));   // 돌릴 때 틈으로 보이는 속 구슬
  const pieces = [], tiles = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) { if (!x && !y && !z) continue; const g = new T.Group(), b = new T.Mesh(bodyGeo, plastic); b.castShadow = b.receiveShadow = true; g.add(b); const pc = { g, b, home: [x, y, z], spots: [], pos: [x, y, z] };
    C.SPOTS.forEach((s, i) => { if (s.p.join() !== pc.home.join()) return; const m = new T.Mesh(tileGeo, paintMat[C.FACES[s.face].c]); m.quaternion.setFromUnitVectors(V(0, 0, 1), V(...s.n)); m.receiveShadow = true; g.add(m); pc.spots.push(i); tiles[i] = m; });
    b.userData.pc = pc; pieces.push(pc); cube.add(g); }

  // ---------- 돌리기 ----------
  const S = { at: C.fresh(), onTurn: null, locked: false };
  const qOf = (a, ang) => new T.Quaternion().setFromAxisAngle(V(...C.AX[a]), ang), quatOfGrip = f => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(...C.AX.map(v => V(...f(v)))));
  const gripQ = C.GRIPS.map(g => quatOfGrip(g.f));
  function setAt(at) { cancel(); S.at = at.slice(); for (const p of pieces) { const k = C.GRIPS.findIndex(g => p.spots.every(i => g.f(C.SPOTS[i].p).join() === C.SPOTS[at[i]].p.join() && g.f(C.SPOTS[i].n).join() === C.SPOTS[at[i]].n.join())); p.pos = C.GRIPS[k].f(p.home); p.g.quaternion.copy(gripQ[k]); p.g.position.set(...p.pos); } draw(); }
  const layer = (a, l) => pieces.filter(p => p.pos[a] === l);
  function pose(set, a, ang) { const q = qOf(a, ang); for (const p of set) { p.g.position.set(...p.pos).applyQuaternion(q); p.g.quaternion.copy(q).multiply(p.q0); } }
  const hold = set => set.forEach(p => { p.q0 = p.g.quaternion.clone(); });
  function commit(set, m) { const at = S.at; for (const p of set) { p.pos = C.spin(p.pos, m.a, m.q); p.g.quaternion.copy(qOf(m.a, m.q * HALF)).multiply(p.q0); p.g.position.set(...p.pos); } S.at = m.q ? C.apply(at, m) : at; }
  let anim = null, gen = 0;
  function cancel() { gen++; if (anim) { const x = anim; anim = null; x.done(false); } if (drag && drag.set) { pose(drag.set, drag.a, 0); } drag = null; }
  const signed = q => q === 3 ? -1 : q;   // 3번은 거꾸로 한 번이 빨라요
  function spinTo(set, m, from, ms) { return new Promise(done => { const to = signed(m.q) * HALF; anim = { set, m, from, to, ms, t0: performance.now(), done }; draw(); }); }
  async function turn(m, ms = 330) { if (anim) return false; const set = layer(m.a, m.l); hold(set); return spinTo(set, m, 0, m.q === 2 ? ms * 1.55 : ms); }
  async function run(moves, ms, each) { const g = gen; for (let i = 0; i < moves.length; i++) { if (g !== gen) return false; if (each) each(i); if (!await turn(moves[i], ms)) return false; } return g === gen; }

  // ---------- 보는 방향 ----------
  const view = { yaw: -.62, pitch: .5, base: new T.Quaternion() }, goal = { yaw: -.62, pitch: .5, base: new T.Quaternion() };
  function look(o) { if (o.yaw !== undefined) { while (view.yaw - o.yaw > Math.PI) view.yaw -= 2 * Math.PI; while (o.yaw - view.yaw > Math.PI) view.yaw += 2 * Math.PI; goal.yaw = o.yaw; } if (o.pitch !== undefined) goal.pitch = o.pitch; if (o.hold) goal.base.copy(quatOfGrip(o.hold.f)); if (o.now) { view.yaw = goal.yaw; view.pitch = goal.pitch; view.base.copy(goal.base); } draw(); }

  // ---------- 화살표와 조각 표시 ----------
  const arrow = new T.Group(); cube.add(arrow); arrow.visible = false; let arrowDir = 1;
  { const mat = new T.MeshPhysicalMaterial({ color: 0xff2f8e, emissive: 0xff2f8e, emissiveIntensity: .55, roughness: .35, clearcoat: .6 }), rad = 2.42;
    for (let k = 0; k < 3; k++) { const w = new T.Group(), arc = new T.Mesh(new T.TorusGeometry(rad, .075, 12, 40, 1.35), mat), tip = new T.Mesh(new T.ConeGeometry(.21, .46, 24), mat); tip.position.set(Math.cos(1.42) * rad, Math.sin(1.42) * rad, 0); tip.rotation.z = 1.42; w.add(arc, tip); w.rotation.z = k * Math.PI * 2 / 3; arrow.add(w); } }
  let marked = null;
  function point(m) { pieces.forEach(p => { p.b.material = plastic; }); arrow.visible = !!m; if (m) { arrowDir = m.q === 3 ? -1 : 1; arrow.userData.a = m.a; arrow.position.set(0, 0, 0).setComponent(m.a, m.l); arrow.userData.q = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), V(...C.AX[m.a]).multiplyScalar(arrowDir)); layer(m.a, m.l).forEach(p => { p.b.material = litPlastic; }); } draw(); }
  function mark(spots) { pieces.forEach(p => { p.g.scale.setScalar(1); }); marked = spots && spots.length ? pieces.filter(p => p.spots.some(i => spots.includes(i))) : null; draw(); }
  function mask(spots) { tiles.forEach((m, i) => { m.material = !spots || spots.includes(i) ? paintMat[C.FACES[C.SPOTS[i].face].c] : mute; }); draw(); }

  // ---------- 손가락 ----------
  let drag = null; const ray = new T.Raycaster(), ptr = e => { const r = canvas.getBoundingClientRect(); return new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); };
  const screen = v => { const p = cube.localToWorld(v.clone()).project(cam), r = canvas.getBoundingClientRect(); return new T.Vector2(p.x * r.width / 2, -p.y * r.height / 2); };
  canvas.addEventListener('pointerdown', e => {
    if (drag || !e.isPrimary) return; canvas.setPointerCapture(e.pointerId); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY };
    if (!S.locked && !anim) { ray.setFromCamera(ptr(e), cam); const h = ray.intersectObjects(pieces.map(p => p.b), false)[0];
      if (h) { const p = h.object.userData.pc, at = cube.worldToLocal(h.point.clone()), k = ['x', 'y', 'z'].reduce((b, c, i) => Math.abs(at.getComponent(i)) > Math.abs(at.getComponent(b)) ? i : b, 0); drag.hit = { p, at, n: V().setComponent(k, Math.sign(at.getComponent(k))), k }; } } });
  canvas.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag, dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.hit) { goal.yaw = view.yaw += (e.clientX - d.lx) * .009; goal.pitch = view.pitch = Math.max(-1.35, Math.min(1.35, view.pitch + (e.clientY - d.ly) * .009)); d.lx = e.clientX; d.ly = e.clientY; return draw(); }
    if (!d.set) { if (Math.hypot(dx, dy) < 9) return; const v = new T.Vector2(dx, dy); let best = null;
      for (let k = 0; k < 3; k++) { if (k === d.hit.k) continue; const t = V().setComponent(k, 1), s = screen(d.hit.at.clone().add(t)).sub(screen(d.hit.at)), len = s.length(), fit = Math.abs(v.dot(s)) / len; if (!best || fit > best.fit) best = { fit, t, s, len }; }
      const w = d.hit.n.clone().cross(best.t), a = [0, 1, 2].find(k => Math.abs(w.getComponent(k)) > .5); d.a = a; d.sgn = Math.sign(w.getComponent(a)); d.l = d.hit.p.pos[a]; d.dir = best.s.clone().divideScalar(best.len); d.len = best.len; d.set = layer(a, d.l); hold(d.set); d.off = v.dot(d.dir); d.ang = 0; d.v = 0; d.t = performance.now(); if (S.onGrab) S.onGrab(); }
    const raw = (new T.Vector2(dx, dy).dot(d.dir) - d.off * .35) / d.len / 1.45 * d.sgn, now = performance.now(); d.v = .6 * d.v + .4 * (raw - d.ang) / Math.max(1, now - d.t) * 1000; d.t = now; d.ang = raw; pose(d.set, d.a, raw); draw(); });
  const up = async e => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.set) return;
    if (performance.now() - d.t > 90) d.v = 0; let k = Math.round((d.ang + Math.max(-.8, Math.min(.8, d.v * .13))) / HALF); if (!k && Math.abs(d.ang) > .42) k = Math.sign(d.ang); if (e.type === 'pointercancel') k = 0;
    const m = { a: d.a, l: d.l, q: ((k % 4) + 4) % 4 }, set = d.set, gap = Math.abs(k * HALF - d.ang);
    const ok = await new Promise(done => { anim = { set, m, from: d.ang, to: k * HALF, ms: 90 + gap * 130, t0: performance.now(), done, out: true }; draw(); });
    if (ok && m.q && S.onTurn) S.onTurn(m); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  // ---------- 그리기 (움직일 때만) ----------
  let slow = 0, ratio = Math.min(devicePixelRatio || 1, 2), W = 0, H = 0, room = { x: 0, y: 0, w: 1, h: 1 }, idle = false, asked = false, jolt = 0, last = performance.now();
  function size() { const r = canvas.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; R.setSize(W, H, false); frameCam(); }
  function frameCam() { if (!W) return; cam.aspect = W / H; const f = Math.tan(cam.fov * Math.PI / 360), need = 3.02, dist = Math.max(need / (f * room.h), need / (f * cam.aspect * room.w)); cam.position.set(0, Math.sin(.36) * dist, Math.cos(.36) * dist); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, -(room.x + room.w / 2 - .5) * W, -(room.y + room.h / 2 - .5) * H, W, H); draw(); }
  const draw = () => { if (!asked) { asked = true; requestAnimationFrame(tick); } };
  function tick(now) { asked = false; const gap = now - last, dt = Math.min(.05, gap / 1000 || .016); last = now;
    if (gap < 400) { slow = gap > 34 ? slow + 1 : Math.max(0, slow - 1); if (slow > 40 && ratio > .8) { slow = 0; ratio = Math.max(.8, ratio * .75); R.setPixelRatio(ratio); size(); } }
    // 위: 느린 기기에서는 화질을 조금 낮춰 부드럽게
    let more = false;
    if (anim) { const x = anim, t = Math.min(1, (performance.now() - x.t0) / x.ms), e = x.out ? 1 - (1 - t) ** 3 : ease(t); pose(x.set, x.m.a, x.from + (x.to - x.from) * e); more = true; if (t >= 1) { anim = null; commit(x.set, x.m); if (x.m.q || Math.abs(x.from) > .2) { if (S.onClick) S.onClick(x.ms); jolt = calm ? 0 : Math.min(1, 200 / x.ms) * .018 * Math.sign(x.to - x.from || 1); } x.done(true); } }
    const k = 1 - Math.exp(-dt * 9), dy = goal.yaw - view.yaw, dp = goal.pitch - view.pitch, dq = view.base.angleTo(goal.base); if (idle) { goal.yaw += dt * .28; more = true; }
    if (Math.abs(dy) + Math.abs(dp) + dq > .001) { view.yaw += dy * k; view.pitch += dp * k; view.base.slerp(goal.base, k); more = true; } else view.base.copy(goal.base);
    cube.rotation.set(view.pitch - .36 + .1, view.yaw + jolt, 0, 'XYZ'); cube.quaternion.multiply(view.base); if (Math.abs(jolt) > .0004) { jolt *= Math.exp(-dt * 16); more = true; } else jolt = 0;
    if (arrow.visible) { arrow.quaternion.copy(arrow.userData.q).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), calm ? 0 : now / 900 % (Math.PI * 2))); if (!calm) more = true; }
    if (marked) { const s = calm ? 1.05 : 1.03 + .05 * Math.sin(now / 170); marked.forEach(p => p.g.scale.setScalar(s)); if (!calm) more = true; }
    R.render(scene, cam); if (more) draw(); }
  new ResizeObserver(size).observe(canvas); size();
  return Object.assign(S, { setAt, turn, run, look, point, mark, mask, cancel, draw, view, busy: () => !!anim || !!(drag && drag.set), spin: v => { idle = v && !calm; draw(); }, frame: r => { room = r; frameCam(); }, screen });
};
})();
