// 연우의 변신 로봇 정비소: 놀이 진행
(() => {
const { T, MAT, Robot, DEFS, HEADS, STICKERS, SHAPES, clamp, lerp, ease } = RM, PI = Math.PI, $ = id => document.getElementById(id), V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pickOne = a => a[Math.floor(Math.random() * a.length)], shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const NUM = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c % 28 ? a : b); };

// ================= 저장 =================
const KEY = 'robot-garage-v1', FREE = ['yeonwoo', 'siwoo', 'rinwoo', 'papa', 'mama', 'curi', 'fire'], LOCKED = ['police', 'digger', 'tiger', 'ambul', 'racer', 'dino', 'dump'], ORDER = [...FREE, ...LOCKED];
let save = { medals: 0, bots: {}, runs: {}, last: 'yeonwoo', sfx: true, music: true, voice: true };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* 저장을 못 쓰는 기기 */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* 그대로 진행 */ } };
Snd.sfx = save.sfx; Snd.music = save.music; Snd.voice = save.voice;
const isOpen = id => FREE.includes(id) || LOCKED.indexOf(id) < save.medals;

// ================= 3D 준비 =================
const cv = $('cv'), R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
const cam = new T.PerspectiveCamera(36, 1, .2, 420), env = (() => {
  const s = new T.Scene(); s.background = new T.Color(0x9db4c0); const add = (w, h, d, x, y, z, c, k) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); s.add(m); };
  add(2.2, .1, 9, -4, 6, 0, 0xfff4e0, 7); add(2.2, .1, 9, 4, 6, 0, 0xffffff, 6); add(.1, 5, 6, -10, 2, 3, 0xbfe6ff, 2.5); add(30, .1, 30, 0, -3, 0, 0x5b6a72, 1); add(26, 7, .1, 0, 1, -13, 0x35647a, 1);
  const g = new T.PMREMGenerator(R), t = g.fromScene(s, .03).texture; g.dispose(); return t;
})();
const S1 = new T.Scene(); S1.background = new T.Color(0x25586c); S1.environment = env; S1.environmentIntensity = .85; const room = RM.garage(); S1.add(room);
function lights(sc, k) { const h = new T.HemisphereLight(0xe8f4ff, 0x5a6a60, .7 * k), l = new T.DirectionalLight(0xfff0dc, 2.7 * k); l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.bias = -.0004; l.shadow.normalBias = .04; Object.assign(l.shadow.camera, { left: -11, right: 11, top: 13, bottom: -9, near: 1, far: 60 }); sc.add(h, l, l.target); return { h, l }; }
const L1 = lights(S1, 1); L1.l.position.set(6, 13, 10); const spot = new T.PointLight(0xffb066, 40, 22); spot.position.set(-8, 6, 1); S1.add(spot);
const stand = new T.Group(); new RM.Build().cyl(MAT.metal, 0, 1.2, -.25, .16, 2.4).cyl(MAT.dark, 0, .2, -.25, .7, .16, 'y', .85).box(MAT.hazard, 0, 2.38, -.2, .9, .14, .5, .04).to(stand); S1.add(stand); stand.visible = false;

// 화질: 느리면 자동으로 낮춘다
let q = 0, slow = 0; function resize() { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, [1.75, 1.25, 1][q])); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } addEventListener('resize', resize); resize();
const portrait = () => cam.aspect < 1;

// ================= 작은 도구 =================
const tweens = []; const tween = (d, fn, end) => tweens.push({ t: 0, d, fn, end }); const wait = (d, fn) => tween(d, null, fn);
let line = ''; function say(t, show) { line = t; $('line').textContent = show || t; Snd.speak(t); }
let cntT; function showCount(n) { const e = $('count'); e.hidden = true; void e.offsetWidth; e.textContent = n; e.hidden = false; clearTimeout(cntT); cntT = setTimeout(() => e.hidden = true, 850); Snd.count(n); }
const count = (n, unit = '') => { showCount(n); Snd.speak(NUM[n] || String(n)); };
function flash(k = 'on') { const f = $('flash'); f.className = ''; void f.offsetWidth; f.className = k; }
const show = (...ids) => ['home', 'top', 'word', 'tray', 'deco', 'hub', 'drive', 'stagebtn', 'win'].forEach(i => $(i).hidden = !ids.includes(i));
const press = (id, fn) => $(id).addEventListener('click', () => { Snd.unlock(); fn(); });

// 반짝이 조각
const PN = 320, pG = new T.InstancedMesh(new T.OctahedronGeometry(.1, 0), new T.MeshBasicMaterial({ toneMapped: false }), PN), ps = [], O = new T.Object3D(), C3 = new T.Color(); pG.frustumCulled = false; for (let i = 0; i < PN; i++) { ps.push({ l: 0, p: V3(), v: V3() }); pG.setColorAt(i, C3.set(0xffffff)); } let pi = 0;
function burst(p, n, cols, sp = 4, up = 2, s = 1, life = .9, g = 9) { for (let i = 0; i < n; i++) { const k = pi++ % PN, o = ps[k]; o.p.copy(p); o.v.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(sp * rnd(.4, 1)); o.v.y += up; o.m = o.l = life * rnd(.6, 1.2); o.s = s * rnd(.6, 1.3); o.g = g; pG.setColorAt(k, C3.set(pickOne(cols))); } pG.instanceColor.needsUpdate = true; }
const SPARK = [0xffe08a, 0xffb52e, 0xffffff], CONF = [0xff5a4d, 0xffc62b, 0x39c06a, 0x3fa9f5, 0xff7fb2, 0xffffff];
function partTick(dt) { for (let i = 0; i < PN; i++) { const o = ps[i]; if (o.l > 0) { o.l -= dt; o.v.y -= o.g * dt; o.p.addScaledVector(o.v, dt); O.position.copy(o.p); O.rotation.set(o.l * 7, o.l * 5, 0); O.scale.setScalar(Math.max(0, o.l / o.m) * o.s); } else O.scale.setScalar(0); O.updateMatrix(); pG.setMatrixAt(i, O.matrix); } pG.instanceMatrix.needsUpdate = true; }

// ================= 카메라 =================
let scene = S1, bot = null, mode = 'home'; S1.add(pG);
const orb = { yaw: .45, pitch: .17, dist: 13, ty: 2.6, yaw0: .45 }, camP = V3(0, 5, 14), camL = V3(0, 2.6, 0), wantP = V3(), wantL = V3(); let camK = 5;
function camOrbit() { const f = portrait() ? 1.02 + (1 - cam.aspect) * 1.12 : 1.02, z = bot ? Math.max(.92, DEFS[bot.id].size || 1) : 1, ty = orb.ty * z, d = orb.dist * f * z, sh = orb.low ? d * (portrait() ? .055 : .035) : mode === 'home' ? d * (portrait() ? .06 : .085) : 0; wantL.set(0, ty - sh, 0); wantP.set(Math.sin(YAW) * Math.cos(orb.pitch) * d, ty - sh * .5 + Math.sin(orb.pitch) * d, Math.cos(YAW) * Math.cos(orb.pitch) * d); if (bot && scene === S1) bot.root.rotation.y = YAW - orb.yaw; wantP.y = Math.max(.6, wantP.y); }
const YAW = .42; // 카메라는 앞에 두고 회전판이 돈다
const cut = () => { camP.copy(wantP); camL.copy(wantL); };

// ================= 로봇 바꾸기 =================
const cache = new Map();
function setBot(id) {
  if (bot) bot.root.parent && bot.root.parent.remove(bot.root); let b = cache.get(id); if (!b) { b = new Robot(id, (save.bots[id] || {}).look); cache.set(id, b); if (cache.size > 3) { const k = [...cache.keys()].find(x => x !== id); const o = cache.get(k); cache.delete(k); o.root.traverse(m => { if (m.geometry) m.geometry.dispose(); }); } }
  bot = b; bot.t = 0; bot.pose = {}; bot.moving = 0; bot.dig = 0; bot.root.position.set(0, .16, 0); bot.root.rotation.set(0, 0, 0); allParts(true); S1.add(bot.root); bot.update(0); save.last = id; act.k = null; goal = 0;
}
const NAMES = ['legL', 'legR', 'armL', 'armR', 'head', 'wheelFL', 'wheelFR', 'wheelRL', 'wheelRR', 'core', 'top', 'plate'];
function allParts(on) { for (const n of NAMES) if (bot.parts[n]) bot.parts[n].visible = on; bot.parts.head.userData.off = !on; bot.power = on ? 1 : 0; bot.lightbar.visible = true; stand.visible = !on; }
const setPart = (n, on) => { bot.parts[n].visible = on; if (n === 'head') bot.parts.head.userData.off = !on; };
const remember = o => { save.bots[bot.id] = { ...(save.bots[bot.id] || {}), look: bot.look(), ...o }; store(); };

// 변신
let goal = 0, morphing = false; const DUR = 2.15;
function morph(to, done) { if (morphing || !bot) return; goal = to === undefined ? (bot.t < .5 ? 1 : 0) : to; if (Math.abs(bot.t - goal) < .01) { done && done(); return; } morphing = true; const a = bot.t, b = bot; act.k = null; Snd.transform(); const c = V3(); tween(DUR, u => { b.t = lerp(a, goal, u); if (Math.random() < .35) { b.root.getWorldPosition(c); c.y += rnd(1, 3); c.x += rnd(-1.4, 1.4); burst(c, 2, SPARK, 3, 1, .8, .5); } }, () => { b.t = goal; morphing = false; flash(); b.root.getWorldPosition(c); c.y += 1.6; burst(c, 46, [0x45dcff, 0xffffff, 0xffe08a], 8, 2, 1.2, .8, 3); done && done(); }); }

// 로봇 몸짓
const act = { k: null, t: 0, d: 0 };
const ACTS = {
  wave: [2.2, u => ({ aRz: 2.5 + Math.sin(u * 26) * .3, eR: -.35, hy: -.2, hx: -.05 })],
  jump: [1.5, u => { const c = Math.max(0, Math.sin(clamp(u / .3) * PI)), a = Math.sin(clamp((u - .25) / .5) * PI), z = Math.sin(clamp((u - .72) / .28) * PI), k = c * .8 + z * .6; return { bob: a * 1.7, lL: -k * .8, lR: -k * .8, kL: k * 1.5, kR: k * 1.5, aLz: .1 + a * 2.2, aRz: .1 + a * 2.2 }; }],
  punch: [1.7, u => { const s = Math.sin(u * PI * 4) > 0; return { aRx: s ? -1.6 : -.6, eR: s ? 0 : -1.8, aLx: s ? -.6 : -1.6, eL: s ? -1.8 : 0, tw: s ? .35 : -.35, lL: -.35, kL: .3, lR: .3, kR: .15, lz: .16 }; }],
  dance: [3.6, u => { const b = u * PI * 12, s = Math.sin(b); return { bob: Math.abs(Math.sin(b)) * .22, tw: s * .35, aLz: 1.3 + s * .9, aRz: 1.3 - s * .9, eL: -.8, eR: -.8, hy: -s * .3, kL: Math.max(0, s) * .7, kR: Math.max(0, -s) * .7, lL: -Math.max(0, s) * .5, lR: -Math.max(0, -s) * .5 }; }],
  flex: [2, u => ({ aLz: 1.45, aRz: 1.45, aLx: 0, eL: -1.9 + Math.sin(u * 20) * .18, eR: -1.9 + Math.sin(u * 20) * .18, hy: Math.sin(u * 6) * .4, lz: .2 })],
  cheer: [2.2, u => ({ aLz: 2.7 + Math.sin(u * 24) * .15, aRz: 2.7 + Math.sin(u * 24) * .15, bob: Math.abs(Math.sin(u * 16)) * .35, hx: -.15 })],
  spin: [1.6, u => ({ tw: ease(u) * PI * 2, aLz: 1.2, aRz: 1.2, kL: .3, lL: -.2 })]
};
const doAct = k => { act.k = k; act.t = 0; act.d = ACTS[k][0]; if (k === 'jump') { Snd.whoosh(); wait(1.12, () => { Snd.boom(); }); } else if (k === 'punch') { Snd.whoosh(); wait(.8, Snd.whoosh); } else if (k !== 'wave') Snd.good(); if (k === 'spin') wait(1.6, () => { if (bot) bot.cur.tw = 0; }); };
const WALK = (t, a = .55) => { const s = Math.sin(t); return { lL: -s * a, lR: s * a, kL: Math.max(0, -Math.cos(t)) * a * 1.4, kR: Math.max(0, Math.cos(t)) * a * 1.4, aLx: s * a, aRx: -s * a, eL: -.5, eR: -.5, bob: Math.abs(Math.cos(t)) * .08 }; };

// ================= 부품 그림 만들기 =================
const TS = new T.Scene(), TC = new T.PerspectiveCamera(24, 1, .1, 100); TS.environment = env; { const l = new T.DirectionalLight(0xfff4e4, 2.6); l.position.set(3, 6, 6); TS.add(l, new T.HemisphereLight(0xffffff, 0x8899a0, .8)); }
function thumb(obj, yaw = .6, pitch = .25, px = 230) {
  const w = new T.Group(); w.add(obj); TS.add(w); w.updateMatrixWorld(true); const b = new T.Box3().setFromObject(w), c = b.getCenter(V3()), r = b.getBoundingSphere(new T.Sphere()).radius, d = r / Math.sin(PI * 12 / 180) * 1.0; TC.position.set(c.x + Math.sin(yaw) * Math.cos(pitch) * d, c.y + Math.sin(pitch) * d, c.z + Math.cos(yaw) * Math.cos(pitch) * d); TC.lookAt(c);
  const pr = R.getPixelRatio(), sh = R.shadowMap.enabled; R.shadowMap.enabled = false; R.setPixelRatio(1); R.setSize(px, px, false); R.setClearColor(0, 0); R.render(TS, TC); const k = document.createElement('canvas'); k.width = k.height = px; k.getContext('2d').drawImage(cv, 0, 0); TS.remove(w); w.remove(obj); R.shadowMap.enabled = sh; R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight, false); return k;
}
// 부품 하나만 복사 (안에 붙은 다른 부품은 뺀다)
function copyPart(n, mat) { const s = bot.parts[n], c = s.clone(true), rm = []; c.visible = true; c.traverse(o => { if (o !== c && o.userData.part) rm.push(o); if (mat && o.isMesh) { o.material = mat; o.castShadow = false; } }); rm.forEach(o => o.parent.remove(o)); return c; }
const ghostM = new T.MeshBasicMaterial({ color: 0x5fe9ff, transparent: true, opacity: .34, depthWrite: false }); let ghosts = [];
function ghost(names) { ghosts.forEach(g => g.o.parent && g.o.parent.remove(g.o)); ghosts = names.map(n => { const o = copyPart(n, ghostM); o.userData.part = 'ghost'; bot.parts[n].parent.add(o); return { n, o }; }); }
function shapeCanvas(kind, col, px = 200, dash) { const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), p = RM.shape2d(kind, px * .36).getPoints(24); g.translate(px / 2, px / 2 + (kind === 'tri' ? px * .02 : 0)); g.beginPath(); p.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](v.x, -v.y)); g.closePath(); g.lineJoin = 'round'; if (dash) { g.fillStyle = '#ffffffcc'; g.fill(); g.setLineDash([px * .08, px * .06]); g.lineWidth = px * .05; g.strokeStyle = col; g.stroke(); } else { g.lineWidth = px * .09; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = col; g.fill(); } return c; }
const SCOL = { circle: '#2f8df0', tri: '#ff7a1f', square: '#25a566', star: '#f2b200', heart: '#f04f86' };

// ================= 부품 끌어다 끼우기 =================
let tray = null; // {items, onDrop(item,x,y,tap)}
function setTray(items, onDrop, many) {
  const el = $('tray'); el.innerHTML = ''; el.className = many ? 'many' : ''; el.hidden = !items.length; tray = { onDrop, busy: false };
  items.forEach((it, i) => { const b = document.createElement('button'); b.className = 'item idle'; b.style.animationDelay = i * .13 + 's'; b.setAttribute('aria-label', it.label || '부품'); if (it.canvas) b.append(it.canvas); else b.textContent = it.text; it.el = b; el.append(b);
    b.addEventListener('pointerdown', e => { if (it.used) return; e.preventDefault(); Snd.unlock(); Snd.grab(); const d = $('drag'), sx = e.clientX, sy = e.clientY, id = e.pointerId; let mv = 0; d.innerHTML = ''; if (it.canvas) { const c = document.createElement('canvas'); c.width = it.canvas.width; c.height = it.canvas.height; c.getContext('2d').drawImage(it.canvas, 0, 0); d.append(c); } else { d.textContent = it.text; } const at = (x, y) => { d.style.left = x + 'px'; d.style.top = y + 'px'; }; at(sx, sy); d.hidden = false; b.style.opacity = .3;
      const move = v => { if (v.pointerId !== id) return; mv = Math.max(mv, Math.hypot(v.clientX - sx, v.clientY - sy)); at(v.clientX, v.clientY); };
      const up = v => { if (v.pointerId !== id) return; removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); d.hidden = true; b.style.opacity = ''; if (v.type !== 'pointercancel' && !it.used && tray) tray.onDrop(it, v.clientX, v.clientY - 20, mv < 14); };
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); });
    b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !it.used) { e.preventDefault(); tray.onDrop(it, 0, 0, true); } });
  });
}
const useItem = it => { it.used = true; it.el.classList.add('used'); it.el.classList.remove('idle'); }, shake = it => { it.el.classList.remove('shake'); void it.el.offsetWidth; it.el.classList.add('shake'); };
const toScreen = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
const centerOf = o => new T.Box3().setFromObject(o).getCenter(V3());
// 화면의 손가락 자리에서 부품이 날아가 철컥
function fly(name, x, y, tap, done) {
  const part = bot.parts[name], c = copyPart(name), w = new T.Group(); bot.root.updateMatrixWorld(true); const target = V3(), qt = new T.Quaternion(), sc = V3(); part.updateWorldMatrix(true, false); part.matrixWorld.decompose(target, qt, sc); c.position.set(0, 0, 0); c.quaternion.identity(); c.scale.set(1, 1, 1); w.add(c); w.quaternion.copy(qt); w.scale.copy(sc);
  const cen = centerOf((ghosts.find(g => g.n === name) || { o: part }).o), n = cen.clone().project(cam), from = tap ? V3(0, -.95, n.z) : V3(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, n.z); from.unproject(cam).add(target).sub(cen); scene.add(w); const q0 = qt.clone(), sp = new T.Quaternion().setFromEuler(new T.Euler(.5, .9, .2));
  tween(tap ? .55 : .3, u => { const e = ease(u); w.position.lerpVectors(from, target, e); w.position.y += Math.sin(u * PI) * (tap ? .9 : .2); w.quaternion.copy(q0).multiply(new T.Quaternion().slerpQuaternions(sp, new T.Quaternion(), e)); }, () => { scene.remove(w); setPart(name, true); const g = ghosts.findIndex(k => k.n === name); if (g >= 0) { ghosts[g].o.parent.remove(ghosts[g].o); ghosts.splice(g, 1); } Snd.clank(0, 1); burst(cen, 26, SPARK, 6, 2, .9, .6); kick = .16; done && done(); });
}
let kick = 0;

// ================= 정비소: 조립 =================
let run = 0; // 화면이 바뀌면 예전 예약을 무시
const later = (d, fn) => { const r = run; wait(d, () => { if (r === run) fn(); }); };
function build(id) {
  run++; mode = 'build'; setBot(id); allParts(false); show('top', 'tray'); Snd.song('garage'); orb.dist = 13.5; orb.ty = 2.75; orb.yaw = .42; orb.pitch = .13; orb.low = 1; const d = DEFS[id], steps = [];
  const shapes = Object.keys(SHAPES), want = pickOne(shapes); bot.setCore(want); bot.parts.core.visible = false;
  const parts = (names, text, yaw, unit) => ({ parts: names, text, yaw, tray: () => names.map((n, i) => ({ canvas: thumb(copyPart(n), yaw), any: 1 })), unit });
  steps.push(parts(['legL', 'legR'], '다리 두 개를 끼워 주세요!', .5)); steps.push(parts(['armL', 'armR'], '팔 두 개를 끼워 주세요!', .5)); steps.push(parts(['head'], '머리를 끼워 주세요!', .35));
  steps.push({ ...parts(['wheelFL', 'wheelFR', 'wheelRL', 'wheelRR'], '바퀴 4개를 끼워 주세요!', 1.1), many: 1, say: '바퀴 네 개를 끼워 주세요!', yaw: .6 });
  steps.push(parts(['top'], { fire: '사다리를', police: '날개를', ambul: '약상자를', digger: '포클레인 팔을', racer: '날개를', tiger: '꼬리를', dump: '짐칸을', dino: '공룡 꼬리를', yeonwoo: '별 날개를', siwoo: '로켓을', rinwoo: '아이스크림을', papa: '캠핑 짐을', mama: '꽃밭을', curi: '도마뱀 꼬리를' }[id] + ' 끼워 주세요!', 2.7));
  steps.push({ parts: ['core'], text: `${SHAPES[want]} 모양 에너지를 찾아 주세요!`, yaw: .12, near: 1, quiz: () => shuf([want, ...shuf(shapes.filter(s => s !== want)).slice(0, 2)]).map(k => ({ canvas: shapeCanvas(k, SCOL[k]), k, ok: k === want, no: `이건 ${SHAPES[k]}예요. ${josa(SHAPES[want], '을', '를')} 찾아볼까요?`.replace('네모예요', '네모예요').replace('별예요', '별이에요') })) });
  const w = d.car, li = ri(0, Math.min(w.length, 3) - 1), pool = '가나다라마바사아자차카파하고노도로모보소오조초코포호구두루무수우주'.split('').filter(c => !w.includes(c));
  steps.push({ parts: ['plate'], text: `이름표를 완성해요. '${w[li]}'를 찾아 주세요!`, say: `이름표를 완성해요! ${w}! ${w[li]}, 글자를 찾아 주세요!`, yaw: .12, near: 1, word: [w, li], quiz: () => shuf([w[li], ...shuf(pool).slice(0, 2)]).map(k => ({ text: k, k, ok: k === w[li], no: `이건 ${k}예요. ${w[li]}, 글자를 찾아볼까요?` })) });
  let si = 0; const first = !(save.bots[id] || {}).built;
  const step = () => {
    if (si >= steps.length) return finish(first); const s = steps[si]; orb.goYaw = s.yaw; orb.goDist = s.near ? 8.5 : 13.5; orb.goTy = s.near ? 3.0 : 2.75; ghost(s.parts); let n = 0; const items = s.quiz ? s.quiz() : s.tray(); show('top', 'tray', ...(s.word ? ['word'] : []));
    if (s.word) { $('word').innerHTML = ''; [...s.word[0]].forEach((c, i) => { const b = document.createElement('b'); b.textContent = c; if (i === s.word[1]) b.className = 'q'; $('word').append(b); }); }
    say(s.say || s.text, s.text); const total = s.parts.length;
    setTray(items, (it, x, y, tap) => {
      if (!s.quiz || it.ok) {
        const left = ghosts.filter(g => !g.taken); if (!left.length) return; let best = left[0];
        if (!tap) { let bd = 1e9; for (const g of left) { const p = toScreen(centerOf(g.o)), dd = Math.hypot(p[0] - x, p[1] - y); if (dd < bd) { bd = dd; best = g; } } const mid = toScreen(V3(0, 2.6, 0)); if (bd > Math.min(innerWidth, innerHeight) * .3 && Math.hypot(mid[0] - x, mid[1] - y) > Math.min(innerWidth, innerHeight) * .36) { Snd.back(); return; } }
        best.taken = 1; useItem(it); fly(best.n, x, y, tap, () => { n++; if (best.n === 'legL' || best.n === 'legR') stand.visible = !(bot.parts.legL.visible && bot.parts.legR.visible); if (total > 1) count(n); if (s.word) { $('word').children[s.word[1]].className = ''; Snd.good(); } if (n === total) { si++; later(total > 1 ? .9 : .7, step); } });
      } else { shake(it); Snd.no(); say(it.no); }
    }, s.many);
  };
  later(.4, step); camOrbit();
}
function finish(first) {
  show('top'); orb.goYaw = .3; orb.goDist = 14; orb.goTy = 2.7; const d = DEFS[bot.id]; allParts(true); bot.power = 0; Snd.power(); const c = V3(0, 3, 0); say('전원을 켭니다!');
  later(1.1, () => { bot.power = 1; flash(); burst(c, 70, CONF, 8, 4, 1.3, 1.6, 6); doAct('cheer'); say(d.hello); remember({ built: 1 }); later(3.6, () => { hub(); }); });
}

// ================= 정비소: 놀기 =================
function toGarage() { if (scene !== S1) { scene = S1; S1.add(pG); S1.add(bot.root); bot.root.position.set(0, .16, 0); bot.root.rotation.set(0, 0, 0); bot.pose = {}; bot.dig = 0; bot.moving = 0; bot.steer = 0; bot.cur.tw = 0; Snd.engine(0); Snd.song('garage'); clearCity(); } }
function hub(quiet) { run++; mode = 'hub'; toGarage(); ghost([]); stand.visible = false; allParts(true); show('top', 'hub'); orb.low = 1; orb.goDist = 14; orb.goTy = 2.7; orb.goYaw = .45; if (!quiet) say(`${josa(DEFS[bot.id].name, '이랑', '랑')} 무엇을 할까요?`); }
press('h-morph', () => { if (morphing) return; const car = bot.t < .5; say(car ? `${DEFS[bot.id].car}로 변신!` : '로봇으로 변신!'); morph(undefined, () => { if (goal) { Snd.horn(); bot.sirenOn = 2; } else doAct(pickOne(['flex', 'punch', 'cheer'])); }); });
press('h-paint', () => { if (!morphing) decorate(); }); press('h-again', () => { if (!morphing) build(bot.id); }); press('h-go', () => { if (!morphing) mission(bot.id); });
const LINES = ['헤헤, 간지러워요!', '나는 힘이 세요!', '출동 준비 완료!', '빙글빙글, 신난다!', '우리는 친구예요!'];
function poke() { if (morphing) return; if (bot.t > .5) { Snd.horn(); bot.sirenOn = 1.6; Snd.siren(); return; } const k = pickOne(['wave', 'jump', 'punch', 'dance', 'flex', 'spin']); doAct(k); say(pickOne(LINES)); }

// ================= 꾸미기 =================
const COLORS = [0xd9202b, 0xff7a1f, 0xffc62b, 0x3fae49, 0x1fa7e0, 0x1f56c9, 0x7a3fd1, 0xff7fb2, 0xf6f8fb, 0x2b313c, 0xe8b030, 0xc9d1da], CNAME = ['빨강', '주황', '노랑', '초록', '하늘색', '파랑', '보라', '분홍', '하양', '검정', '금색', '은색'];
let color = COLORS[4];
function decorate() { run++; mode = 'paint'; if (bot.t > .5) morph(0); show('top', 'deco'); orb.low = 1; orb.goDist = 14.5; orb.goTy = 2.5; tab(0); }
function tab(i) {
  $('tabs').innerHTML = ''; ['색칠', '스티커', '머리'].forEach((n, k) => { const b = document.createElement('button'); b.textContent = n; b.className = k === i ? 'on' : ''; b.onclick = () => { Snd.tap(); tab(k); }; $('tabs').append(b); }); const o = $('opts'); o.innerHTML = ''; o.scrollLeft = 0;
  const add = (cls, fill, on, fn, label) => { const b = document.createElement('button'); b.className = cls + (on ? ' on' : ''); fill(b); b.setAttribute('aria-label', label); b.onclick = () => { [...o.children].forEach(x => x.classList.remove('on')); b.classList.add('on'); fn(); }; o.append(b); };
  if (i === 0) { COLORS.forEach((c, k) => add('c', b => { b.style.background = '#' + c.toString(16).padStart(6, '0'); }, c === color, () => { color = c; Snd.tap(); say(CNAME[k]); }, CNAME[k])); say('색을 고르고, 로봇을 콕 눌러 칠해요!'); }
  if (i === 1) { [null, ...STICKERS].forEach(k => add('', b => { const c = document.createElement('canvas'); c.width = c.height = 120; if (k) RM.drawSticker(c.getContext('2d'), k, 120); else { const g = c.getContext('2d'); g.strokeStyle = '#7d929c'; g.lineWidth = 10; g.beginPath(); g.arc(60, 60, 38, 0, 7); g.moveTo(33, 87); g.lineTo(87, 33); g.stroke(); } b.append(c); }, bot.sticker === k, () => { bot.setSticker(k); if (k) { Snd.star(); burst(V3(0, 3.6, 1), 26, CONF, 5, 2, .9, .8); } else Snd.back(); remember(); }, k || '스티커 떼기')); say('어떤 스티커를 붙일까요?'); }
  if (i === 2) { const cur = bot.head; HEADS.forEach(h => { bot.setHead(h); const c = copyPart('head'); c.position.set(0, 0, 0); const k = thumb(c, .45, .15, 130); add('', b => b.append(k), h === cur, () => { bot.setHead(h); Snd.clank(); burst(V3(0, 5, 0), 20, SPARK, 5, 1, .8, .5); doAct('wave'); remember(); }, '머리'); }); bot.setHead(cur); say('머리를 바꿔 볼까요?'); }
}
const ray = new T.Raycaster(); const rayAt = (x, y) => { ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); return ray; };
const hitBot = (x, y) => { const h = rayAt(x, y).intersectObject(bot.root, true)[0]; if (!h) return null; let o = h.object; while (o && !o.userData.region) o = o.parent; return o ? { region: o.userData.region, p: h.point } : null; };
function paintAt(x, y) { const h = hitBot(x, y); if (!h) return; bot.setColor(h.region, color); Snd.paint(); burst(h.p, 34, [color, 0xffffff, color], 5, 1.5, 1.1, .8); const m = bot.mats[h.region]; m.emissive.set(color); tween(.5, u => { m.emissiveIntensity = (1 - u) * .7; }, () => { m.emissiveIntensity = 0; }); remember(); }

// ================= 도시 =================
let S2 = null, L2, sky, chunks = [], stage = null, city = {}; const CL = 40;
function initCity() {
  S2 = new T.Scene(); S2.environment = env; S2.environmentIntensity = .6; L2 = lights(S2, 1); S2.fog = new T.Fog(0xcfe9f5, 60, 190);
  sky = new T.Mesh(new T.SphereGeometry(300, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(0.,.55,d.y)),1.);\n#include <colorspace_fragment>\n}' })); S2.add(sky);
  const gr = new T.Mesh(new T.PlaneGeometry(400, 500), RM.std(0x86bf5f, 0, .95)); gr.rotation.x = -PI / 2; gr.position.y = -.06; gr.receiveShadow = true; S2.add(gr); city.ground = gr;
  const rt = RM.canvasTex(256, 1024, (c, W, H) => { c.fillStyle = '#5d6771'; c.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},.05)`; c.fillRect(Math.random() * W, Math.random() * H, 2, 3); } c.fillStyle = '#ffffff'; c.fillRect(7, 0, 5, H); c.fillRect(W - 12, 0, 5, H); for (const x of [W / 3, W * 2 / 3]) for (let y = 0; y < 4; y++) c.fillRect(x - 3, y * 256 + 50, 6, 130); });
  const roadM = RM.std(0xffffff, 0, .85, { map: rt }), walkM = RM.std(0xd9d3c6, 0, .9), curbM = RM.std(0xb9b3a7, 0, .9), lampM = RM.std(0xfff3cf, 0, .4, { emissive: 0xffd98a, emissiveIntensity: 0 }); city.lampM = lampM;
  const proto = []; for (let k = 0; k < 6; k++) proto.push(k % 2 ? RM.shop(k) : RM.building(k, 6.4, rnd(8, 14), 5.4, 3, ri(3, 4))); const trees = [0, 1].map(k => RM.tree(1.15, k));
  for (let i = 0; i < 6; i++) { const g = new T.Group(), r = new T.Mesh(new T.PlaneGeometry(9.6, CL), roadM); r.rotation.x = -PI / 2; r.receiveShadow = true; g.add(r); const b = new RM.Build(); for (const s of [-1, 1]) { b.box(walkM, s * 6.9, .06, 0, 3.8, .2, CL, .02).box(curbM, s * 4.92, .08, 0, .24, .26, CL, .02); for (const z of [-14, 6]) b.cyl(MAT.dark, s * 5.4, 2.3, z, .07, 4.6, 'y', .1, 10).box(MAT.dark, s * 4.8, 4.6, z, 1.3, .09, .12, .03).box(lampM, s * 4.3, 4.5, z, .55, .12, .26, .04); } b.to(g); for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) { const m = proto[(i * 5 + k * 2 + (s > 0 ? 3 : 0)) % 6].clone(); m.position.set(s * 12.6, 0, -15 + k * 10); m.rotation.y = -s * PI / 2; g.add(m); } for (const z of [-9, 1, 11]) { const t = trees[(i + z & 1)].clone(); t.position.set(s * 7.6, .1, z + rnd(-1, 1)); t.scale.multiplyScalar(rnd(.8, 1.15)); g.add(t); } } S2.add(g); chunks.push(g); }
  const cl = RM.std(0xffffff, 0, 1, { emissive: 0xffffff, emissiveIntensity: .25, fog: false }); city.clouds = []; for (let i = 0; i < 9; i++) { const g = new T.Group(), b = new RM.Build(); for (let k = 0; k < 4; k++) b.sph(cl, (k - 1.5) * 4.4, rnd(-1, 1), rnd(-1, 1), rnd(3, 4.8), 1, .62, .8); b.to(g, false); g.position.set(rnd(-90, 90), rnd(38, 62), rnd(60, 190)); S2.add(g); city.clouds.push(g); }
  city.starG = RM.shapeGeo('star', .55, .16); city.starM = RM.std(0xffc62b, .5, .25, { emissive: 0xff9d00, emissiveIntensity: .45 });
}
const DAY = [{ a: 0x3f9be8, b: 0xd9f1fb, s: 0xfff0dc, k: 2.9, h: .8, n: 0 }, { a: 0x5a6fc4, b: 0xffc58e, s: 0xffb27a, k: 2.6, h: .7, n: .5 }, { a: 0x0f1c4a, b: 0x3c5ba0, s: 0xaec6ff, k: 1.15, h: .55, n: 1.6 }];
function daytime(i) { const d = DAY[i]; sky.material.uniforms.a.value.set(d.a); sky.material.uniforms.b.value.set(d.b); S2.fog.color.set(d.b); L2.l.color.set(d.s); L2.l.intensity = d.k; L2.h.intensity = d.h; S2.environmentIntensity = i === 2 ? .35 : .6; RM.winM.emissiveIntensity = d.n; city.lampM.emissiveIntensity = d.n * 1.6; }
let items = []; function clearCity() { if (stage) { S2.remove(stage); stage.traverse(o => { if (o.isMesh && o.geometry && !o.userData.keep) o.geometry.dispose(); }); } stage = null; items.forEach(i => S2.remove(i.o)); items = []; mis = null; $('tray').hidden = true; tray = null; }

// ================= 출동: 달리기 =================
const JOBS = {
  yeonwoo: ['hide', 'balloon'], siwoo: ['balloon', 'rocks'], rinwoo: ['snack', 'heal'], papa: ['rocks', 'hide'], mama: ['snack', 'heal'], curi: ['hide', 'balloon'], fire: ['fire'], police: ['hide', 'balloon'],
  ambul: ['heal', 'snack'], digger: ['rocks'], racer: ['balloon', 'snack'], tiger: ['hide', 'balloon'], dump: ['rocks', 'snack'], dino: ['rocks', 'hide']
};
const CALL = { fire: '불이 났어요! 불을 끄러 출동!', hide: '아기 오리들이 길을 잃었어요! 찾으러 출동!', heal: '친구가 다쳤어요! 도와주러 출동!', rocks: '바위가 길을 막았어요! 치우러 출동!', balloon: '글자 풍선이 날아가요! 잡으러 출동!', snack: '친구들이 배고파요! 간식 배달 출동!' };
let mis = null; const drv = {}, END = 430;
function mission(id) {
  run++; mode = 'alarm'; show('top'); const r = save.runs[id] || 0, kind = JOBS[id][r % JOBS[id].length]; bot.sirenOn = 9; flash('alarm'); Snd.siren(); say(CALL[kind]);
  later(1.2, () => morph(1, () => later(.9, () => { flash(); drive(kind, r); })));
}
function drive(kind, r) {
  if (!S2) initCity(); run++; mode = 'drive'; scene = S2; S2.add(pG); S2.add(bot.root); clearCity(); show('top', 'drive'); $('d-morph').textContent = '변신!'; daytime(save.medals % 3); Snd.song('drive'); bot.t = 1; goal = 1; bot.root.position.set(0, 0, 0); bot.root.rotation.set(0, 0, 0); bot.pose = {}; act.k = null; bot.sirenOn = 3;
  Object.assign(drv, { z: 0, x: 0, tx: 0, v: 0, boost: 0, stars: 0, kind, r, gate: 0, bump: 0, walk: 0 }); chunks.forEach((c, i) => { c.visible = true; c.position.set(0, 0, (i - .7) * CL); }); city.ground.position.z = 0;
  const lvl = Math.floor(save.medals / 3), LAN = [-3, 0, 3];
  for (let z = 45; z < END - 45; z += 15) { if (Math.abs(z - 150) < 22 || Math.abs(z - 300) < 22) continue; const l = pickOne(LAN); if (z / 15 % 4 < 1) { const g = new T.Group(); new RM.Build().add(new T.ConeGeometry(.34, .95, 20), RM.std(0xff6a1f, 0, .5), 0, .55, 0).cyl(MAT.white, 0, .55, 0, .19, .18, 'y', .25).box(MAT.dark, 0, .05, 0, .8, .1, .8, .03).to(g); g.position.set(l, 0, z); S2.add(g); items.push({ k: 'cone', o: g, x: l, z }); }
    else for (let i = 0; i < 3; i++) { const m = new T.Mesh(city.starG, city.starM); m.castShadow = true; m.position.set(l, 1.1, z + i * 3); S2.add(m); items.push({ k: 'star', o: m, x: l, z: z + i * 3 }); } }
  const SYL = '가나다라마바사아자차카타파하고노도로모보소오조'.split('');
  [150, 300].forEach((z, gi) => { const num = gi === 0, set = num ? shuf([...Array(9 + (lvl > 0 ? 11 : 0)).keys()].map(i => i + 1)).slice(0, 3) : shuf(SYL).slice(0, 3), ans = ri(0, 2), g = new T.Group(), b = new RM.Build(), cs = [0x2f8df0, 0xf2542d, 0x25a566]; for (const x of [-4.7, -1.5, 1.5, 4.7]) b.box(MAT.white, x, 2.3, 0, .26, 4.6, .3, .06); b.box(MAT.white, 0, 4.7, 0, 9.7, .3, .36, .08); LAN.forEach((x, i) => b.box(RM.std(cs[i], 0, .5), x, 3.6, 0, 2.8, 1.9, .2, .1)); b.to(g); LAN.forEach((x, i) => { const p = RM.textPlane(String(set[i]), 2.5, 1.7, { size: .95 }); p.position.set(x, 3.6, -.13); p.rotation.y = PI; g.add(p); }); g.position.z = z; S2.add(g); items.push({ k: 'gate', o: g, z, ans: LAN[ans], text: num ? `숫자 ${set[ans]}` : `글자 ${set[ans]}`, num, v: set[ans] }); });
  mis = MIS[kind](r, END + 17); S2.add(stage); drv.end = END; say('화면을 밀어서 운전해요! 별을 모아요!'); camK = 4; drvCam(); camP.copy(wantP); camL.copy(wantL);
}
function drvCam() { const p = portrait(); wantP.set(drv.x * .55, p ? 6.6 : 5, drv.z - (p ? 14.5 : 9.8)); wantL.set(drv.x * .75, p ? 1.6 : 1.7, drv.z + 7); }
press('d-siren', () => { bot.sirenOn = 2; Snd.siren(); }); press('d-morph', () => { if (mode === 'drive' && !morphing && drv.z < drv.end - 40) morph(undefined, () => { $('d-morph').textContent = goal ? '변신!' : '자동차로!'; }); });
const keys = {}; addEventListener('keydown', e => { keys[e.key] = 1; }); addEventListener('keyup', e => { keys[e.key] = 0; });
function driveTick(dt) {
  if (keys.ArrowLeft) drv.tx = Math.min(3.3, drv.tx + dt * 8); if (keys.ArrowRight) drv.tx = Math.max(-3.3, drv.tx - dt * 8);
  const left = drv.end - drv.z, car = bot.t > .9, top = drv.boost > 0 ? 24 : car ? 16 : 13; drv.v = lerp(drv.v, left < 26 ? Math.max(3, left * .6) : drv.bump > 0 ? 6 : top, Math.min(1, dt * 2.4)); drv.boost -= dt; drv.bump -= dt; drv.z += drv.v * dt; const ox = drv.x; drv.x = lerp(drv.x, left < 40 ? 0 : drv.tx, Math.min(1, dt * 5)); const vx = (drv.x - ox) / Math.max(dt, .001); bot.steer = clamp(-vx * .12, -1, 1); bot.moving = drv.v; bot.root.position.set(drv.x, 0, drv.z); bot.root.rotation.y = clamp(vx * .045, -.35, .35); Snd.engine(car ? drv.v : 0);
  if (!car && !morphing) { drv.walk += dt * drv.v * .72; bot.pose = WALK(drv.walk, .75); const s = Math.floor(drv.walk / PI); if (s !== drv.st) { drv.st = s; Snd.step(); } }
  for (const c of chunks) { if (c.position.z < drv.z - 50) c.position.z += CL * chunks.length; c.visible = c.position.z < drv.end - 2; } city.ground.position.z = drv.z; sky.position.z = drv.z; city.clouds.forEach(c => { if (c.position.z < drv.z) c.position.z += 190; });
  for (const it of items) { if (it.done) continue; const dz = it.z - drv.z; if (it.k === 'star') { it.o.rotation.y += dt * 3; if (Math.abs(dz) < 2 && Math.abs(it.x - drv.x) < 1.55) { it.done = 1; it.o.visible = false; drv.stars++; Snd.star(); burst(V3(it.x, 1.4, it.z), 12, [0xffc62b, 0xffffff], 4, 3, .8, .5); } } else if (it.k === 'cone') { if (Math.abs(dz) < 2.2 && Math.abs(it.x - drv.x) < 1.3) { it.done = 1; drv.bump = .5; Snd.bump(); kick = .2; const o = it.o, sx = Math.sign(it.x - drv.x) || 1; tween(1, u => { o.position.set(it.x + sx * u * 4, Math.sin(u * PI) * 3, it.z + u * 8); o.rotation.set(u * 8, 0, u * 6); }); } } else if (dz < 75 && !it.told) { it.told = 1; say(`${josa(String(it.text), '', '')} 문으로 지나가요!`); } else if (it.k === 'gate' && dz < .5) { it.done = 1; if (Math.abs(it.ans - drv.x) < 1.6) { drv.boost = 2.2; Snd.whoosh(); Snd.good(); say('딩동댕! 슈퍼 부스터!'); burst(V3(drv.x, 2.5, drv.z + 6), 60, CONF, 9, 3, 1.3, 1.1, 5); } else { say('괜찮아요! 다음 문을 찾아봐요!'); } } }
  $('prog').firstElementChild.style.width = $('prog').lastElementChild.style.left = clamp(drv.z / drv.end) * 100 + '%'; drvCam();
  if (left < .6) arrive();
}
function arrive() { run++; mode = 'arrive'; bot.moving = 0; Snd.engine(0); bot.steer = 0; bot.root.rotation.y = 0; stageCam(); camK = 2.4; Snd.song('garage'); if (bot.t > .5) { show('top', 'stagebtn'); say('도착했어요! 변신 버튼을 눌러요!'); } else { bot.pose = {}; startStage(); } }
press('s-morph', () => { if (mode !== 'arrive') return; $('stagebtn').hidden = true; say('변신!'); morph(0, startStage); });
function stageCam() { const p = portrait(), z = drv.z; wantP.set(p ? 0 : 1, p ? 11 : 7.2, z - (p ? 13.5 : 11.5)); wantL.set(0, p ? 3.1 : 3.5, z + 12); }
function startStage() { mode = 'stage'; show('top'); const x = portrait() ? 0 : -3; act.k = null; tween(.8, u => { bot.root.position.x = x * ease(u); bot.pose = x ? WALK(u * PI * 3) : {}; }, () => doAct('cheer')); later(1.4, () => mis.start()); }
function clear(text) {
  if (mode !== 'stage') return; mode = 'win'; run++; $('tray').hidden = true; tray = null; const id = bot.id, had = ORDER.filter(isOpen); save.medals++; save.runs[id] = (save.runs[id] || 0) + 1; const nw = ORDER.find(k => isOpen(k) && !had.includes(k)); store(); Snd.win(); bot.pose = {}; bot.dig = 0; const x0 = bot.root.position.x; tween(.7, u => { bot.root.rotation.y = PI * ease(u); bot.root.position.x = x0 * (1 - ease(u)); });
  const z = drv.z, p = portrait(); const sz = Math.max(1, DEFS[id].size || 1); const bx = 0; wantP.set(bx - (p ? 0 : 2), 4, z - (p ? 19 : 17) * sz); wantL.set(bx, (p ? .4 : 1.05) * sz, z); camK = 3; doAct('dance'); for (let i = 0; i < 5; i++) later(i * .5, () => burst(V3(bx + rnd(-3, 3), 6, z - 1), 40, CONF, 6, 3, 1.4, 1.9, 5));
  later(1.6, () => { doAct('cheer'); show('top', 'win'); $('w-medal').textContent = save.medals; $('w-title').textContent = '임무 성공!'; $('w-sub').textContent = text; const n = $('w-new'); n.innerHTML = ''; let t = '임무 성공! ' + text; if (nw) { const i = new Image(); i.src = `img/${nw}.webp`; i.alt = ''; const s = document.createElement('span'); s.textContent = `새 로봇 ${josa(DEFS[nw].name, '이', '가')} 왔어요!`; n.append(i, s); t += ` 새 로봇, ${josa(DEFS[nw].name, '이', '가')} 왔어요!`; } say(t, '임무 성공!'); });
}
press('w-home', () => { flash(); toGarage(); bot.t = 0; goal = 0; hub(); camOrbit(); cut(); }); press('w-again', () => { flash(); $('win').hidden = true; toGarage(); bot.t = 0; goal = 0; camOrbit(); cut(); mission(bot.id); });

// ================= 임무 =================
const lvlN = (r, a, b) => Math.min(b, a + r); // 할수록 조금씩 많아짐
const paved = (z, col = 0xe6dcc6) => { const g = new T.Group(); const p = new T.Mesh(new T.CircleGeometry(17, 48), RM.std(col, 0, .95)); p.rotation.x = -PI / 2; p.position.set(0, -.01, z - 6); p.receiveShadow = true; g.add(p); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const t = RM.tree(rnd(1, 1.4), i); t.position.set(s * rnd(8.5, 12), 0, z - 14 + i * 5); g.add(t); } return g; };
const glowTex = RM.canvasTex(128, 128, c => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, '#ffffffdd'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const flameTex = ['#ff5a12', '#ffa51f', '#fff0a0'].map(col => RM.canvasTex(128, 192, c => { const g = c.createLinearGradient(0, 0, 0, 192); g.addColorStop(0, col + '00'); g.addColorStop(.35, col + 'dd'); g.addColorStop(1, col); c.fillStyle = g; c.filter = 'blur(5px)'; c.beginPath(); c.moveTo(64, 10); c.bezierCurveTo(74, 70, 118, 96, 108, 140); c.bezierCurveTo(102, 184, 26, 184, 20, 140); c.bezierCurveTo(12, 104, 54, 80, 64, 10); c.fill(); }));
function flame(s) { const g = new T.Group(); g.userData.f = flameTex.map((t, i) => { const m = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: i ? T.AdditiveBlending : T.NormalBlending, toneMapped: false })); m.center.set(.5, .08); const k = s * [1, .72, .42][i]; m.userData.k = k; m.position.z = -i * .06; g.add(m); return m; }); return g; }
const flicker = (g, tm, k) => g.userData.f.forEach((m, i) => { const b = m.userData.k * k; m.scale.set(b * (1 + Math.sin(tm * 11 + i * 2 + g.id) * .1), b * 1.5 * (1 + Math.sin(tm * 14 + i * 3 + g.id) * .16), 1); });
const dropG = new T.SphereGeometry(.13, 8, 6), dropM = new T.MeshBasicMaterial({ color: 0x9fe4ff, transparent: true, opacity: .85 });
const KIDS = ['bear', 'bunny', 'cat', 'panda', 'pig', 'dog'];
const tapObj = (x, y, list) => { rayAt(x, y); let best = null, bd = 1e9; for (const o of list) { const p = toScreen(o.getWorldPosition(V3()).add(V3(0, o.userData.ty || .8, 0))), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = o; } } return bd < Math.max(70, Math.min(innerWidth, innerHeight) * .11) ? best : null; };

const MIS = {
  // 불 끄기: 화면을 누르면 물이 나간다
  fire(r, z) {
    const n = lvlN(r, 3, 8); stage = paved(z); const b = RM.building(r + 2, 10, 10.5, 4, 3, 3); b.position.set(0, 0, z); b.rotation.y = PI; stage.add(b); const face = z - 2.1, spots = shuf(b.userData.at).slice(0, n).map((a, i) => { const f = flame(1.75), k = RM.animal(KIDS[i % 6]); f.position.set(-a[0], a[1] - .8, face - .35); k.scale.setScalar(.78); k.userData.y = a[1] - 1.05; k.position.set(-a[0], a[1] - 1.05, face - .12); k.rotation.y = PI; k.visible = false; stage.add(f, k); return { f, k, hp: 1, p: V3(-a[0], a[1], face) }; });
    const W = new T.InstancedMesh(dropG, dropM, 46); W.frustumCulled = false; W.visible = false; W.userData.keep = 1; stage.add(W); let aim = null, on = 0, done = 0, tm = 0, ws = 0; const from = V3();
    const aimAt = (x, y) => { rayAt(x, y); const t = (face - ray.ray.origin.z) / ray.ray.direction.z, p = ray.ray.at(t, V3()); let best = null, bd = 2.1; for (const s of spots) if (s.hp > 0) { const d = s.p.distanceTo(p); if (d < bd) { bd = d; best = s; } } aim = best ? best.p.clone() : p; on = Math.max(on, .5); };
    return { start: () => say('불을 콕 눌러서 물을 뿌려요!'), down: aimAt, move: aimAt, held: 1, tick(dt, hold) {
      tm += dt; if (hold) on = .3; else on -= dt; const act2 = on > 0 && aim && mode === 'stage'; W.visible = !!act2; if (act2) { act.k = null; bot.pose = { aRx: -1.35 - clamp((aim.y - 4) * .06, -.2, .35), eR: 0, aRz: .05, tw: clamp((aim.x) * .05, -.3, .3), lL: -.25, kL: .25, lR: .2, lz: .14 }; const h = bot.nozzle || bot.parts.armR.userData.hand; h.getWorldPosition(from); for (let i = 0; i < 46; i++) { const u = ((i / 46) + tm * 1.6) % 1; O.position.lerpVectors(from, aim, u); O.position.y += Math.sin(u * PI) * 1.5; O.position.x += Math.sin(i * 7.3 + tm * 9) * .16 * u; O.scale.setScalar(.7 + u * 1.1); O.rotation.set(0, 0, 0); O.updateMatrix(); W.setMatrixAt(i, O.matrix); } W.instanceMatrix.needsUpdate = true; ws -= dt; if (ws < 0) { ws = .16; Snd.splash(); burst(aim, 5, [0xbdeeff, 0xffffff], 3, 1, .8, .5); } } else if (mode === 'stage' && !act.k) bot.pose = {};
      for (const s of spots) { if (s.hp > 0) { flicker(s.f, tm, .55 + s.hp * .45); if (act2 && s.p.distanceTo(aim) < 1.2) { s.hp -= dt * 1.15; if (s.hp <= 0) { s.f.visible = false; s.k.visible = true; done++; Snd.sizzle(); burst(s.p, 26, [0xffffff, 0xd6dde2], 3, 3, 1.5, 1.1, -1); count(done); if (done === n) later(1.4, () => clear(`불을 ${n}개 모두 껐어요!`)); } } } else s.k.userData.wave(tm + s.p.x, 1); }
    }, hint: () => spots.find(s => s.hp > 0) && [spots.find(s => s.hp > 0).p] };
  },
  // 숨은 아기 오리 찾기
  hide(r, z) {
    const n = lvlN(r, 3, 7); stage = paved(z, 0xb9d98c); const pond = new T.Mesh(new T.CircleGeometry(4.2, 40), RM.std(0x49b4e0, .2, .12)); pond.rotation.x = -PI / 2; pond.position.set(0, .02, z + 1); pond.scale.y = .6; stage.add(pond); const mom = RM.duck(1.9, 1); mom.position.set(0, .05, z + .6); mom.rotation.y = PI; stage.add(mom);
    const sp = [[-3.1, -9], [3.0, -8.6], [-1.4, -5.8], [1.7, -5.4], [-3.9, -4.4], [4.0, -4.2], [0.1, -2.9]], has = shuf(sp.map((_, i) => i)).slice(0, n); const hs = sp.map((p, i) => { const g = new T.Group(), b = new RM.Build(), k = i % 3; if (k === 0) b.sph(MAT.leaf, 0, .5, 0, .8, 1.1, .85, .7).sph(MAT.leaf2, .5, .35, -.1, .5).sph(MAT.leaf2, -.55, .35, -.1, .5); else if (k === 1) b.box(MAT.wood, 0, .6, 0, 1.4, 1.15, .9, .04).box(RM.std(0x8f6236, 0, .8), 0, .6, -.46, 1.5, .16, .05, .02).box(RM.std(0x8f6236, 0, .8), 0, 1.1, -.46, 1.5, .14, .05, .02); else b.cyl(RM.std(0xd24a3c, .2, .5), 0, .65, 0, .58, 1.3).cyl(MAT.white, 0, .65, 0, .595, .25); b.to(g); g.position.set(p[0], 0, z + p[1]); g.userData.ty = .9; stage.add(g); let d = null; if (has.includes(i)) { d = RM.duck(1.05); d.position.set(p[0] + .25, .45, z + p[1] + .75); d.rotation.y = PI; stage.add(d); } return { g, d }; });
    let found = 0, tm = 0;
    return { start: () => say(`아기 오리 ${NUM[n]} 마리가 숨었어요! 찾아서 콕 눌러요!`.replace('하나 ', '한 ').replace('셋 ', '세 ').replace('넷 ', '네 '), `아기 오리 ${n}마리를 찾아요!`), tick(dt) { tm += dt; mom.rotation.z = Math.sin(tm * 3) * .06; hs.forEach((h, i) => { if (h.d && !h.f) { h.d.position.y = .42 + Math.max(0, Math.sin(tm * 2.2 + i * 1.7)) * .42; } else if (h.d && h.f === 2) h.d.position.y = .05 + Math.abs(Math.sin(tm * 5 + i)) * .16; }); },
      down(x, y) { const o = tapObj(x, y, hs.filter(h => !h.o).map(h => h.g)); if (!o) return; const h = hs.find(q => q.g === o); if (h.d && h.f) return; tween(.4, u => { o.rotation.z = Math.sin(u * PI * 4) * .14 * (1 - u); }); if (h.d) { h.f = 1; found++; Snd.quack(); count(found); act.k = null; doAct('wave'); const a = h.d.position.clone(), b = V3((found - (n + 1) / 2) * .95, .05, z - 1.1); burst(a, 16, [0xffe14d, 0xffffff], 4, 3, .8, .7); tween(1.1, u => { h.d.position.lerpVectors(a, b, ease(u)); h.d.position.y += Math.abs(Math.sin(u * PI * 3)) * .9; }, () => { h.f = 2; }); if (found === n) later(1.9, () => clear(`아기 오리 ${n}마리를 모두 찾았어요!`)); } else { h.o = 1; Snd.pop(); burst(o.position.clone().add(V3(0, 1.4, 0)), 12, [0x8fd45f, 0xffffff], 3, 3, .8, .8); say('여기는 없어요! 다른 곳을 볼까요?'); } }, hint: () => { const h = hs.find(q => q.d && !q.f); return h && [h.g.position.clone().add(V3(0, 1, 0))]; } };
  },
  // 같은 모양 반창고 붙이기
  heal(r, z) {
    const n = lvlN(r, 3, 5); stage = paved(z, 0xf3d9dd); const kind = KIDS[r % 6], a = RM.animal(kind); a.scale.setScalar(3); a.position.set(0, 0, z - 4); a.rotation.y = PI; stage.add(a); const mat = new T.Group(); new RM.Build().cyl(MAT.white, 0, .1, 0, 3, .2, 'y', 3.1, 48).to(mat); mat.position.set(0, 0, z - 4); stage.add(mat); a.position.y = .2; a.userData.y = .2;
    const at = shuf([[0, .66, -.63], [.34, 1.92, -.44], [-.3, 1.95, -.44], [.47, .78, -.2], [-.24, .16, -.5]].map(p => V3(p[0] * 3, .2 + p[1] * 3, z - 4 + p[2] * 3))).slice(0, n), ks = shuf(Object.keys(SHAPES)); let i = -1, tm = 0, mark = null, ok = 0;
    const plane = (c, s) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false })); m.rotation.y = PI; m.renderOrder = 5; return m; };
    const next = () => { i++; if (i >= n) { a.userData.happy = 1; return later(1.1, () => clear(`${{ bear: '곰', bunny: '토끼', cat: '고양이', panda: '판다', pig: '돼지', dog: '강아지' }[kind]} 친구가 다 나았어요!`)); } const k = ks[i % 5]; mark = plane(shapeCanvas(k, '#e8432e', 200, 1), 1.9); mark.position.copy(at[i]); mark.scale.x = -1; mark.material.side = T.DoubleSide; stage.add(mark); show('top', 'tray'); say(`${SHAPES[k]} 반창고를 붙여 주세요!`); setTray(shuf([k, ...shuf(Object.keys(SHAPES).filter(q => q !== k)).slice(0, 2)]).map(q => ({ canvas: shapeCanvas(q, '#f4a56c'), k: q })), it => { if (it.used || !mark) return; if (it.k !== k) { shake(it); Snd.no(); return say(`이건 ${josa(SHAPES[it.k], '이에요', '예요')}. ${josa(SHAPES[k], '을', '를')} 찾아볼까요?`); } useItem(it); const m = mark; mark = null; stage.remove(m); const p = plane(shapeCanvas(k, '#f4a56c'), 1.7); p.position.copy(at[i]); stage.add(p); tween(.35, u => p.scale.setScalar(2 - ease(u))); ok++; Snd.good(); showCount(ok); burst(at[i], 34, [0xff9ec6, 0xffffff, 0x9af0c0], 5, 2, 1, .9, 2); act.k = null; doAct('wave'); say('아야가 나았어요!'); later(1.5, next); }); };
    return { start: next, tick(dt) { tm += dt; if (a.userData.happy) a.userData.wave(tm, 2); else a.userData.head.rotation.x = .08 + Math.sin(tm * 2) * .04; if (mark) { const s = 1 + Math.sin(tm * 5) * .08; mark.scale.set(-s, s, 1); } } };
  },
  // 숫자 차례로 바위 치우기
  rocks(r, z) {
    const n = lvlN(r * 2, 5, 10); stage = paved(z, 0xd8c3a0); const SYL = '가나다라마바사아자차'.split(''), let2 = r % 2 === 1, lab = i => let2 ? SYL[i] : String(i + 1); const car = RM.littleCar(0xff8fb4), pal = RM.animal('bunny'); pal.scale.setScalar(.8); pal.position.set(0, .75, -.1); car.add(pal); car.position.set(0, 0, z + 2.6); car.rotation.y = PI; stage.add(car); const tr = RM.dumpTruck(); tr.position.set(portrait() ? 5.4 : 6.8, 0, z - 6.5); tr.rotation.y = -.25; stage.add(tr);
    const cols = portrait() ? 3 : 4, rm = [0x9aa0a8, 0xa89a8a, 0x8d949c].map(c => RM.std(c, 0, .92)), rocks = shuf([...Array(n).keys()]).map((v, i) => { const g = new T.Group(), ge = new T.IcosahedronGeometry(.98, 1), p = ge.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), w = p.getZ(k), q = 1 + Math.sin(x * 5 + i) * .06 + Math.cos(y * 6 + w * 4) * .06; p.setXYZ(k, x * q, y * q * .92, w * q); } ge.computeVertexNormals(); const m = new T.Mesh(ge, rm[i % 3]); m.castShadow = m.receiveShadow = true; g.add(m); const t = RM.textPlane(lab(v), 1.35, 1.35, { size: .92, fg: '#ffffff', bg: '#14303d', round: .5 }); t.position.set(0, .12, -1.06); t.rotation.y = PI; g.add(t); const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols); g.position.set((i % cols - (inRow - 1) / 2) * 2.02, .9 + row * 1.72, z - 3 + row * .25); g.userData.v = v; g.userData.ty = 0; stage.add(g); return g; });
    let at = 0, tm = 0, busy = 0;
    return { start: () => say(let2 ? '가, 나, 다, 라 차례로 바위를 눌러요!' : '숫자 1부터 차례로 바위를 눌러요!'), tick(dt) { tm += dt; busy -= dt; pal.userData.wave(tm, at >= n ? 1 : 0); pal.position.y = .75; rocks.forEach(g => { if (!g.userData.go) { const w = g.userData.want; if (w !== undefined) g.position.y = lerp(g.position.y, w, Math.min(1, dt * 8)); } }); if (busy < 0 && !act.k) { bot.pose = {}; } bot.dig = lerp(bot.dig, busy > .3 ? 1 : 0, Math.min(1, dt * 7)); },
      down(x, y) { if (at >= n || busy > .35) return; const g = tapObj(x, y, rocks.filter(q => !q.userData.go)); if (!g) return; if (g.userData.v !== at) { tween(.35, u => { g.rotation.z = Math.sin(u * PI * 4) * .12 * (1 - u); }); Snd.no(); return say(let2 ? `${lab(at)}, 바위를 찾아요!` : `숫자 ${at + 1}을 찾아요!`.replace(/([245 9])을/, '$1를')); } g.userData.go = 1; busy = .85; act.k = null; if (bot.id !== 'digger') bot.pose = { aRx: -1.7, eR: 0, aLx: .3, eL: -1.2, tw: .35, lL: -.35, kL: .3, lR: .3, lz: .15 }; at++; const a = g.position.clone(), b = tr.position.clone().add(V3(rnd(-.4, .4), 1.6 + at * .08, rnd(-1.5, .4))); later(.22, () => { Snd.boom(); kick = .14; burst(a, 24, [0xc9b79a, 0x9aa0a8], 5, 3, 1.3, .8); if (let2) { Snd.speak(lab(at - 1)); } else count(at); tween(.8, u => { g.position.lerpVectors(a, b, u); g.position.y += Math.sin(u * PI) * 4.5; g.rotation.set(u * 6, u * 4, 0); g.scale.setScalar(1 - u * .45); }, () => { Snd.clank(0, .6); }); }); if (at === n) { later(1.6, () => { Snd.horn(); say('길이 뚫렸어요! 고마워요!'); const c0 = car.position.clone(); tween(2.4, u => { car.position.z = c0.z - ease(u) * 9; car.position.x = Math.sin(ease(u) * PI * .5) * 2.6; car.rotation.y = PI - Math.sin(u * PI) * .3; }, () => clear(`바위 ${n}개를 모두 치웠어요!`)); }); } }, hint: () => { const g = rocks.find(q => q.userData.v === at && !q.userData.go); return g && [g.position.clone()]; } };
  },
  // 글자 풍선 잡기
  balloon(r, z) {
    const n = lvlN(r, 3, 6); stage = paved(z, 0xcfe7ee); const pal = RM.animal(KIDS[(r + 3) % 6]); pal.scale.setScalar(1.7); pal.position.set(2.6, 0, z - 4.5); pal.rotation.y = PI + .2; stage.add(pal); const EASY = '가나다라마바사아자차카타파하'.split(''), WORD = ['나비', '사과', '우유', '기차', '오리', '포도', '모자', '바다', '토끼', '연우', '시우', '린우', '로봇', '구름', '별', '달']; const cs = [0xff5a4d, 0x3fa9f5, 0xffc62b, 0x39c06a, 0xb06cf0]; let got = 0, tm = 0, bs = [], want = '', lock = 0, used = [];
    const next = () => { bs.forEach(b => { const y0 = b.position.y; tween(1.4, u => { b.position.y = y0 + u * u * 16; }, () => stage && stage.remove(b)); }); bs = []; const pool = (r > 1 ? WORD : EASY).filter(w => !used.includes(w)), set = shuf(pool).slice(0, 3); want = pickOne(set); used.push(want); lock = 0; set.forEach((w, i) => { const g = new T.Group(), b = new RM.Build(), m = RM.paint(cs[(got + i * 2) % 5]); b.sph(m, 0, 0, 0, 1.1, 1, 1.15, 1).add(new T.ConeGeometry(.16, .2, 12), m, 0, -1.32, 0).cyl(MAT.white, 0, -2.2, 0, .015, 1.7, 'y', .015, 6); b.to(g); const t = RM.textPlane(w, 1.75, 1.2, { size: .88 }); t.position.set(0, .05, -1.13); t.rotation.y = PI; g.add(t); const x = (1 - i) * 2.75, y = 5.6 + (i % 2) * .7; g.userData = { w, x, y, ty: 0 }; g.position.set(x, 12, z - 5); stage.add(g); bs.push(g); }); say(`${want}! ${want}, 풍선을 잡아 주세요!`, `'${want}' 풍선을 잡아 주세요!`); };
    return { start: next, tick(dt) { tm += dt; pal.userData.wave(tm, got ? 1 : 0); bs.forEach((b, i) => { if (b.userData.go) return; b.position.y = lerp(b.position.y, b.userData.y + Math.sin(tm * 1.6 + i * 2) * .3, Math.min(1, dt * 2.4)); b.position.x = b.userData.x + Math.sin(tm + i) * .15; b.rotation.z = Math.sin(tm * 1.3 + i) * .07; }); },
      down(x, y) { if (lock) return; const g = tapObj(x, y, bs); if (!g) return; if (g.userData.w !== want) { Snd.no(); tween(.4, u => { g.position.x = g.userData.x + Math.sin(u * PI * 4) * .3; }); return say(`이건 ${g.userData.w}. ${want}, 풍선을 찾아요!`); } lock = 1; act.k = null; doAct('jump'); later(.65, () => { g.userData.go = 1; bs = bs.filter(b => b !== g); got++; Snd.good(); showCount(got); burst(g.position, 30, CONF, 5, 2, 1, .9); const a = g.position.clone(), b = V3(3.6 - got * .42, 4.4 + (got % 2) * .5, z - 4.3); tween(1, u => { g.position.lerpVectors(a, b, ease(u)); g.scale.setScalar(1 - .45 * u); }); say(`${want}! 잘했어요!`); later(1.7, () => got === n ? (bs.forEach(b => stage.remove(b)), clear(`글자 풍선 ${n}개를 잡았어요!`)) : next()); }); }, hint: () => { const g = bs.find(b => b.userData.w === want); return g && [g.position.clone()]; } };
  },
  // 개수만큼 간식 주기
  snack(r, z) {
    const rounds = 3, flower = bot.id === 'mama'; stage = paved(z, 0xffe6cf); const ks = shuf(KIDS).slice(0, 3), pals = ks.map((k, i) => { const a = RM.animal(k); a.scale.setScalar(1.9); a.position.set(9, 0, z - 4); a.rotation.y = PI; stage.add(a); return a; }); const tb = new T.Group(); new RM.Build().box(MAT.wood, 0, 1.0, 0, 6.6, .16, 1.5, .05).box(MAT.wood, -2.9, .5, 0, .2, 1, 1.1, .03).box(MAT.wood, 2.9, .5, 0, .2, 1, 1.1, .03).box(RM.std(0xff8a9a, 0, .7), 0, .86, -.77, 6.6, .4, .05, .02).to(tb); tb.position.set(0, 0, z - 6.2); stage.add(tb);
    const make = () => { const g = new T.Group(), b = new RM.Build(); if (flower) { const c = RM.std(pickOne([0xff7fa8, 0xffd24a, 0xffffff, 0xff9a5a]), 0, .6); b.cyl(RM.std(0xc9764a, 0, .7), 0, .18, 0, .2, .34, 'y', .15).cyl(MAT.leaf, 0, .5, 0, .03, .4).sph(MAT.hazard, 0, .8, -.04, .1); for (let i = 0; i < 6; i++) b.sph(c, Math.cos(i * PI / 3) * .17, .8 + Math.sin(i * PI / 3) * .17, 0, .11); } else b.add(new T.ConeGeometry(.17, .5, 18), RM.std(0xd99a4e, 0, .75), 0, .27, 0, PI).sph(RM.std(pickOne([0xffb3cf, 0xfff0c9, 0xb98560, 0xa9efd8]), 0, .5), 0, .62, 0, .22).sph(MAT.tail, 0, .85, 0, .06); b.to(g); return g; }; let i = -1, want = 0, given = [], tm = 0, lock = 1; const icon = thumb(make(), .3, .15), no = document.createElement('canvas'), yes = document.createElement('canvas'); [no, yes].forEach((c, k) => { c.width = c.height = 200; const g = c.getContext('2d'); g.lineWidth = 26; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = k ? '#22a565' : '#e8682a'; g.beginPath(); if (k) { g.moveTo(45, 105); g.lineTo(85, 145); g.lineTo(158, 58); } else { g.moveTo(52, 100); g.lineTo(148, 100); } g.stroke(); });
    const what = flower ? '꽃' : '아이스크림', unit = flower ? '송이' : '개', lay = () => given.forEach((g, k) => { const per = 5, row = Math.floor(k / per), c = Math.min(per, given.length - row * per); g.userData.to = V3(-(k % per - (c - 1) / 2) * 1.05, 1.08, z - 6.45 + row * .55); });
    const cnt = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
    const ask = () => say(`${what} ${cnt[want]} ${unit} 주세요!`, `${what} ${want}${unit} 주세요!`);
    const next = () => { i++; if (i > 0) { const o = pals[i - 1], x0 = o.position.x; tween(1, u => { o.position.x = lerp(x0, -9, ease(u)); }); given.forEach(g => stage.remove(g)); given = []; } if (i >= rounds) return clear('친구들이 배부르대요! 고마워요!'); const a = pals[i]; tween(1, u => { a.position.x = lerp(9, 0, ease(u)); }); const mx = Math.min(10, 4 + r * 2); let w; do w = ri(2, mx); while (w === want); want = w; lock = 1; later(1.1, () => { lock = 0; show('top', 'tray'); ask(); setTray([{ canvas: no, k: '-', label: '빼기' }, { canvas: icon, k: '+', label: what }, { canvas: yes, k: 'ok', label: '다 됐어요' }], it => { if (lock) return; if (it.k === '+') { if (given.length >= 10) return Snd.no(); const g = make(); g.position.set(0, 2.6, z - 10); stage.add(g); given.push(g); lay(); count(given.length); } else if (it.k === '-') { const g = given.pop(); if (g) { stage.remove(g); Snd.back(); lay(); if (given.length) Snd.speak(NUM[given.length]); } } else if (given.length === want) { lock = 1; $('tray').hidden = true; Snd.good(); a.userData.happy = 1; burst(V3(0, 4, z - 5), 40, CONF, 6, 3, 1.1, 1.1); act.k = null; doAct('cheer'); say('딱 맞아요! 고마워요!'); later(2, next); } else { Snd.no(); shake(it); say(given.length < want ? `조금 더 주세요! 모두 ${cnt[want]} ${unit}예요!`.replace('개예요', '개예요') : `너무 많아요! 모두 ${cnt[want]} ${unit}예요!`); } }); }); };
    return { start: next, tick(dt) { tm += dt; pals.forEach(p => p.userData.wave(tm, p.userData.happy ? 2 : 0)); given.forEach(g => { if (g.userData.to) g.position.lerp(g.userData.to, Math.min(1, dt * 7)); g.rotation.y += dt * .6; }); } };
  }
};

// ================= 손가락 =================
const ptr = new Map(); let pinch = 0, moved = 0;
cv.addEventListener('pointerdown', e => { Snd.unlock(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* 괜찮음 */ } ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (mode === 'drive') drv.gx = [e.clientX, drv.tx]; if (mode === 'stage' && mis && mis.down) { mis.down(e.clientX, e.clientY); idle = 0; } });
cv.addEventListener('pointermove', e => {
  const o = ptr.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; moved += Math.abs(dx) + Math.abs(dy); ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (mode === 'drive') { drv.tx = clamp(drv.gx[1] - (e.clientX - drv.gx[0]) / Math.min(innerWidth, 700) * 9.5, -3.3, 3.3); return; } if (mode === 'stage') { if (mis && mis.move) mis.move(e.clientX, e.clientY); return; }
  if (scene === S1) { if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) orb.dist = orb.goDist = clamp(orb.dist * pinch / d, 7, 19); pinch = d; } else { orb.yaw -= dx * .008; orb.pitch = clamp(orb.pitch + dy * .005, .02, .8); orb.goYaw = undefined; } }
});
const pup = e => { const had = ptr.delete(e.pointerId); if (ptr.size < 2) pinch = 0; if (!had || e.type === 'pointercancel') return; if (moved < 14) { if (mode === 'drive') { drv.tx = clamp((.5 - e.clientX / innerWidth) * 2 > .33 ? drv.gx[1] + 3 : (.5 - e.clientX / innerWidth) * 2 < -.33 ? drv.gx[1] - 3 : 0, -3, 3); } if (mode === 'paint') paintAt(e.clientX, e.clientY); if (mode === 'hub' && hitBot(e.clientX, e.clientY)) poke(); if (mode === 'home' && hitBot(e.clientX, e.clientY)) poke(); } }; cv.addEventListener('pointerup', pup); cv.addEventListener('pointercancel', pup);
cv.addEventListener('wheel', e => { orb.dist = orb.goDist = clamp(orb.dist * (1 + e.deltaY * .001), 7, 19); }, { passive: true });

// ================= 처음 화면 =================
function home() {
  run++; Snd.hush(); mode = 'home'; const last = isOpen(save.last) ? save.last : 'yeonwoo'; if (!bot || scene !== S1) { if (bot) { toGarage(); } } ghost([]); setBot(last); show('home'); orb.low = 0; orb.goDist = 15; orb.goTy = 2.1; orb.goYaw = .45; $('medals').innerHTML = `🏅 ${save.medals}`;
  const box = $('cards'); box.innerHTML = ''; ORDER.forEach(id => { const d = DEFS[id], op = isOpen(id), b = document.createElement('button'); b.className = 'card' + (op ? '' : ' lock'); b.style.setProperty('--c', '#' + d.main.toString(16).padStart(6, '0').replace('f3f5fa', '3a5bd9').replace('f4f6f9', 'e8432e')); b.innerHTML = `<img src="img/${id}.webp" alt="" draggable="false"><b>${op ? d.name : '?'}</b><small>${op ? d.car : '출동하면 와요'}</small>${op && (save.bots[id] || {}).built ? '<span class="ok">✔</span>' : ''}`; b.setAttribute('aria-label', op ? d.name : '아직 잠긴 로봇'); b.onclick = () => { Snd.unlock(); if (!op) { Snd.no(); Snd.speak('출동해서 임무를 끝내면 새 로봇이 와요!'); return; } Snd.clank(); if ((save.bots[id] || {}).built) { setBot(id); hub(); doAct('wave'); } else { build(id); } }; box.append(b); }); doAct('wave');
}
press('b-back', () => { Snd.tap(); if (mode === 'paint') return hub(); if (mode === 'home') return; if (scene !== S1) { flash(); toGarage(); bot.t = 0; goal = 0; morphing = false; tweens.length = 0; hub(); camOrbit(); cut(); return; } morphing = false; tweens.length = 0; home(); });
press('talk', () => { if (line) Snd.speak(line); });
function settings() { const l = $('set-list'); l.innerHTML = ''; [['voice', '목소리'], ['sfx', '효과음'], ['music', '음악']].forEach(([k, n]) => { const b = document.createElement('button'); b.className = save[k] ? 'on' : ''; b.innerHTML = `<span>${n}</span><span>${save[k] ? '켜짐' : '꺼짐'}</span>`; b.onclick = () => { save[k] = Snd[k] = !save[k]; if (k === 'voice' && !save[k]) Snd.hush(); store(); settings(); }; l.append(b); }); $('set').hidden = false; }
press('b-set', settings); press('set-ok', () => { $('set').hidden = true; });

// ================= 반복 =================
let prev = performance.now(), idle = 0;
function frame(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; if (!w) continue; w.t += dt; if (w.fn) w.fn(clamp(w.t / w.d)); if (w.t >= w.d) { const k = tweens.indexOf(w); if (k >= 0) tweens.splice(k, 1); if (w.end) w.end(); } }
  if (act.k && bot) { act.t += dt; if (act.t >= act.d) { act.k = null; bot.pose = {}; } else { bot.pose = ACTS[act.k][1](act.t / act.d); } }
  if (mode === 'drive') driveTick(dt); if ((mode === 'stage' || mode === 'win' || mode === 'arrive') && mis) { mis.tick(dt, mis.held && ptr.size > 0); if (mode === 'stage') { stageCam(); idle += dt; if (idle > 7 && mis.hint) { idle = 3; const h = mis.hint(); if (h) burst(h[0], 26, [0xffe14d, 0xffffff], 5, 2, 1.2, .9, 2); } } }
  if (mode === 'drive' || mode === 'arrive' || mode === 'stage' || mode === 'win') { L2.l.position.set(drv.x - 9, 17, drv.z - 7); L2.l.target.position.set(drv.x, 0, drv.z + 4); }
  if (bot) { bot.snap = act.k ? 16 : mode === 'drive' ? 30 : 10; bot.update(dt); }
  if (ghosts.length) ghostM.opacity = .28 + Math.sin(performance.now() * .005) * .14; room.userData.ring.material.emissiveIntensity = 1.6 + Math.sin(performance.now() * .002) * .5;
  if (scene === S1) { const f = 1 - Math.exp(-dt * 3); if (orb.goYaw !== undefined) orb.yaw = lerp(orb.yaw, orb.goYaw, f); if (orb.goDist) orb.dist = lerp(orb.dist, orb.goDist, f); if (orb.goTy) orb.ty = lerp(orb.ty, orb.goTy, f); camOrbit(); camK = 9; }
  const f = 1 - Math.exp(-dt * camK); camP.lerp(wantP, f); camL.lerp(wantL, f); if (mode === 'drive') { camP.z = wantP.z; camL.z = wantL.z; } kick = Math.max(0, kick - dt * .6); cam.position.copy(camP); if (kick) cam.position.add(V3(rnd(-kick, kick), rnd(-kick, kick), 0)); cam.lookAt(camL); partTick(dt); R.render(scene, cam);
}
let auto = true;
function loop(t) { requestAnimationFrame(loop); if (!auto) return; const raw = (t - prev) / 1000; prev = t; if (document.hidden) return; frame(Math.min(.05, Math.max(0, raw))); if (raw > .034 && raw < .5) slow++; else slow = Math.max(0, slow - .5); if (slow > 50 && q < 2) { q++; slow = 0; resize(); if (q === 2) { L1.l.shadow.mapSize.set(768, 768); if (L2) L2.l.shadow.mapSize.set(768, 768); [L1, L2].forEach(l => { if (l && l.l.shadow.map) { l.l.shadow.map.dispose(); l.l.shadow.map = null; } }); } } }
window.GAME = { get mode() { return mode; }, get bot() { return bot; }, get yaw() { return orb.yaw; }, save, drv, frame, get mis() { return mis; }, toScreen, manual() { auto = false; }, home, hub, build, drive, setBot, thumb, R, MIS };
const boot = () => { home(); camOrbit(); cut(); requestAnimationFrame(loop); };
if (document.fonts && document.fonts.load) Promise.race([document.fonts.load('40px RobotDo', '가'), new Promise(r => setTimeout(r, 1500))]).then(boot, boot); else boot();
})();
