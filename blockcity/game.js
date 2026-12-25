// 뚝딱 블록섬 : 문제를 풀어 건물을 짓는 3D 블록 도시
(() => {
'use strict';
const { VS, C, Vox, Geo, buildGeo, B, CATS, ED, PAL, designVox, designStr, hash } = City;
const $ = id => document.getElementById(id), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const N = 24, T = 4, HALF = N * T / 2, DEF = Object.fromEntries(B.map(b => [b.id, b]));
DEF.my = { id: 'my', name: '내 건물', cat: 'my', s: 1, cost: 60, lv: 1, pop: 4, fun: 2, say: '내가 만든 건물이에요. 정말 멋져요!' };
const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1];
const KIDS = {
  siwoo: { name: '시우', ic: '🧢', lv: 'g6', easy: false, c: [0x3f82e6, 0x2f4a86], txt: '코인을 모아 도시 키우기' },
  yeonwoo: { name: '연우', ic: '⭐', lv: 'k7', easy: true, c: [0xffb020, 0xb9750c], txt: '마음대로 짓기' },
  rinwoo: { name: '린우', ic: '🎀', lv: 'k6', easy: true, c: [0xf26ea2, 0xb23f70], txt: '마음대로 짓기' }
};
const LVS = [0, 20, 45, 80, 130, 200, 300, 420, 600, 800], LAND = [6, 8, 10, 12], LANDCOST = [0, 400, 1000, 2200], LANDLV = [1, 2, 4, 6];

// ================= 저장 =================
const mem = {};
const store = { get(k) { try { return localStorage.getItem(k) ?? mem[k] ?? null; } catch { return mem[k] ?? null; } }, set(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch { /* 저장이 막힌 곳에서는 켜 있는 동안만 기억 */ } }, del(k) { delete mem[k]; try { localStorage.removeItem(k); } catch { /* 위와 같음 */ } } };
const KEY = k => 'blockcity.v1.' + k;
let S = null, kid = null, state = 'home', occ = [], roads = new Set();
const fresh = k => ({ v: 1, kid: k, coin: 500, star: 0, easy: KIDS[k].easy, qlv: KIDS[k].lv, land: KIDS[k].easy ? 1 : 0, lvl: 1, mis: 0, walked: 0, ups: 0, roads: [], b: [], designs: [], sky: 'auto', last: Date.now(), q: 0, q1: 0 });
function save() {
  if (!S || S.demo) return;
  S.last = Date.now(); store.set(KEY(S.kid), JSON.stringify({ ...S, roads: [...roads], b: S.b.map(b => ({ i: b.id, x: b.x, z: b.z, r: b.r, l: b.lv, k: b.k, t: Math.round(b.t), ...(b.d ? { d: b.d } : {}) })) }));
}
function load(k) {
  try { const o = JSON.parse(store.get(KEY(k))); if (!o || o.v !== 1) return null; o.b = o.b.filter(b => DEF[b.i]).map(b => ({ id: b.i, x: b.x, z: b.z, r: b.r, lv: b.l, k: b.k, t: b.t || 0, d: b.d })); return { ...fresh(k), ...o }; } catch { return null; }
}
setInterval(save, 8000); addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); Quiz.stop(); } });
let conf = {}; try { conf = JSON.parse(store.get('blockcity.conf')) || {}; } catch { conf = {}; }
Quiz.sound = conf.sound !== false;

// ================= 소리 =================
let ac = null;
function tone(f, t = 0, d = 0.12, type = 'triangle', g = 0.12, f2) {
  if (!Quiz.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), v = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d); v.gain.setValueAtTime(g, s); v.gain.exponentialRampToValueAtTime(0.001, s + d); o.connect(v).connect(ac.destination); o.start(s); o.stop(s + d + 0.02); } catch { /* 소리를 못 내는 기기 */ }
}
const SFX = {
  tap: () => tone(520, 0, 0.06, 'square', 0.04), put: () => { tone(180, 0, 0.1, 'square', 0.08, 90); tone(420, 0.05, 0.08, 'triangle', 0.08); }, road: () => tone(260 + Math.random() * 60, 0, 0.05, 'square', 0.04),
  build: () => [0, 1, 2, 3, 4].forEach(i => tone(220 + i * 70, i * 0.09, 0.09, 'square', 0.06)), coin: () => { tone(988, 0, 0.08, 'square', 0.05); tone(1319, 0.07, 0.2, 'square', 0.05); }, right: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.2)),
  wrong: () => { tone(230, 0, 0.18, 'triangle', 0.12, 170); }, level: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.22)), del: () => tone(300, 0, 0.2, 'sawtooth', 0.05, 80), jump: () => tone(300, 0, 0.14, 'triangle', 0.08, 620), horn: () => { tone(392, 0, 0.12, 'square', 0.05); tone(392, 0.16, 0.2, 'square', 0.05); }
};

// ================= 3D 준비 =================
const cv = $('cv'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 0.3, 420), U = { uNight: { value: 0 }, uSnow: { value: 0 } };
scene.fog = new THREE.Fog(0x9fdcf7, 130, 330); scene.background = new THREE.Color(0x9fdcf7);
const hemi = new THREE.HemisphereLight(0xe8f6ff, 0x8aa07a, 1.7), sun = new THREE.DirectionalLight(0xfff0d2, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; scene.add(hemi, sun, sun.target);
function blockMat(opt = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...opt });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = U.uNight; s.uniforms.uSnow = U.uSnow;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; varying float vGlow; varying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow; vUp = normal.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; uniform float uSnow; varying float vGlow; varying float vUp;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.92,1.), uSnow * step(.5, vUp) * .78);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .66, .24) * vGlow * uNight;');
  }; return m;
}
const mat = blockMat();
const boxG = (...list) => { const g = new Geo(); for (const a of list) g.box(...a, a.length < 8 ? 0 : a[7], true); return g.build(); };   // [x,y,z,w,h,d,색,불빛]
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), COL = new THREE.Color(), EU = new THREE.Euler();
const put = (mesh, i, x, y, z, ry = 0, s = 1, sy = s, rx = 0, rz = 0) => mesh.setMatrixAt(i, M4.compose(V.set(x, y, z), Q.setFromEuler(EU.set(rx, ry, rz, 'YXZ')), SC.set(s, sy, s)));
function inst(geo, n, shadow = true) { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; }
const wx = (x, s = 1) => (x + s / 2) * T - HALF;

// ---- 바다·구름·섬 ----
const sea = new THREE.Mesh(new THREE.CircleGeometry(400, 48), new THREE.MeshLambertMaterial({ color: 0x3fb4e8 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -1.6; sea.receiveShadow = false; scene.add(sea);
{ // 섬 가장자리: 모래와 흙
  const g = new Geo(), W = HALF + 8; for (let i = -W; i < W; i += 4) for (const s of [-1, 1]) { for (const [x, z] of [[i + 2, s * (HALF + 4)], [s * (HALF + 4), i + 2]]) { const h = hash(x, 1, z); g.box(x, -2.5, z, x === i + 2 ? 4 : 8, 2.42 - (h > .8 ? .06 : 0), x === i + 2 ? 8 : 4, h > .5 ? 0xf3dfa8 : 0xeed597); } }
  for (let i = -W - 2; i < W + 2; i += 4) for (const s of [-1, 1]) { const h = hash(i, s, 5); g.box(i + 2, -2.5, s * (W + 1 + h), 4, 1.5, 3 + h * 2, 0xe0c17e).box(s * (W + 1 + h), -2.5, i + 2, 3 + h * 2, 1.5, 4, 0xe0c17e); }
  const m = new THREE.Mesh(g.build(), mat); m.receiveShadow = true; scene.add(m);
}
const waves = inst(boxG([0, 0, 0, 5, .1, .35, 0xd9f4ff]), 90, false); const WV = Array.from({ length: 90 }, (_, i) => ({ a: i * 2.399, r: 66 + (i * 37 % 100), p: i })); waves.receiveShadow = false;
const cloudM = inst(boxG([0, 0, 0, 9, 2.4, 5, 0xffffff], [-3.5, 0, 1.5, 6, 1.8, 5, 0xf4fbff], [2.5, 1.6, 0, 5, 2.2, 4, 0xffffff], [4.5, 0, -1, 5, 1.6, 4, 0xf4fbff]), 14, false); cloudM.receiveShadow = false;
const boatM = inst(boxG([0, 0, 0, 1.6, .7, 3.6, C.red], [0, .7, 0, 1.7, .15, 3.7, C.white], [0, .8, -.6, 1, .8, 1.3, C.white], [0, .85, .9, .15, 3, .15, C.dbrown], [0, 1.4, 1.6, .1, 1.8, 1.2, C.yellow], [0, 1.1, .1, .4, .3, .1, C.lamp, 1]), 4);

// ---- 땅과 길 ----
let ground = null, roadMesh = null, forest = null, landMesh = null;
const half = () => LAND[S.land], open = (x, z) => x >= N / 2 - half() && x < N / 2 + half() && z >= N / 2 - half() && z < N / 2 + half();
function drop(m) { if (m) { scene.remove(m); m.geometry.dispose(); if (m.dispose) m.dispose(); } }
function drawGround() {
  drop(ground); drop(forest); const g = new Geo(), tr = [];
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const o = open(x, z), edge = x === 0 || z === 0 || x === N - 1 || z === N - 1;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const h = hash(x * 4 + i, 2, z * 4 + j), c = o ? ((x + z) % 2 ? [0x8fd15a, 0x96d862, 0x88ca54] : [0x9bdb68, 0xa2e070, 0x94d560]) : [0x5da04c, 0x579847, 0x64a852]; const px = wx(x) - 1.5 + i, pz = wx(z) - 1.5 + j, col = City.rgb(c[h * 3 | 0]); g.quad([px - .5, 0, pz + .5], [px + .5, 0, pz + .5], [px + .5, 0, pz - .5], [px - .5, 0, pz - .5], [0, 1, 0], [col, col, col, col], 0); }
    if (edge) for (const [e, ax, az] of [[x === 0, -1, 0], [x === N - 1, 1, 0], [z === 0, 0, -1], [z === N - 1, 0, 1]]) if (e) g.box(wx(x) + ax * 2, -.3, wx(z) + az * 2, ax ? .1 : 4, .3, az ? .1 : 4, 0x5b9a45);
    if (!o && hash(x, 9, z) > .45) tr.push([x, z]);
  }
  ground = new THREE.Mesh(g.build(), mat); ground.receiveShadow = true; scene.add(ground);
  forest = new THREE.InstancedMesh(buildGeo('tree', 1, 1), mat, Math.max(1, tr.length)); forest.count = tr.length; tr.forEach(([x, z], i) => put(forest, i, wx(x) + hash(x, 1, z) - .5, 0, wx(z) + hash(x, 2, z) - .5, hash(x, 3, z) * 6, .8 + hash(x, 4, z) * .5)); forest.castShadow = forest.receiveShadow = true; scene.add(forest);
}
const isRoad = (x, z) => x >= 0 && z >= 0 && x < N && z < N && roads.has(x + z * N);
function drawRoads() {
  drop(roadMesh); const g = new Geo(), A = 0x59616e, W = 0xd7dade, L = 0xfdfdfd;
  for (const k of roads) {
    const x = k % N, z = k / N | 0, X = wx(x), Z = wx(z), con = [0, 1, 2, 3].map(d => isRoad(x + DX[d], z + DZ[d])), n = con.filter(Boolean).length;
    g.box(X, 0, Z, 4, .06, 4, A);
    for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.box(X + i * 1.65, 0, Z + j * 1.65, .7, .16, .7, W);
    for (let d = 0; d < 4; d++) {
      const ax = DX[d], az = DZ[d];
      if (!con[d]) g.box(X + ax * 1.65, 0, Z + az * 1.65, ax ? .7 : 2.6, .16, ax ? 2.6 : .7, W);
      else if (n >= 3) for (let q = -1; q <= 1; q += .5) g.box(X + ax * 1.65 + (ax ? 0 : q), .06, Z + az * 1.65 + (az ? 0 : q), ax ? .6 : .25, .015, ax ? .25 : .6, L);
      else for (const q of [.55, 1.5]) g.box(X + ax * q, .06, Z + az * q, ax ? .5 : .1, .015, ax ? .1 : .5, 0xffe08a);
    }
  }
  roadMesh = new THREE.Mesh(g.build(), mat); roadMesh.receiveShadow = true; scene.add(roadMesh);
}

// ---- 건물 ----
const geoMemo = new Map(), voxMemo = new Map();
const keyOf = b => b.id + '|' + b.lv + '|' + b.k + '|' + (b.d || '');
function geoOf(b) { const k = keyOf(b); let g = geoMemo.get(k); if (!g) geoMemo.set(k, g = buildGeo(b.id, b.lv, b.k, b.d)); return g; }
let blocks = new Map(), extras = [];
const ang = r => r * Math.PI / 2, center = b => { const s = DEF[b.id].s; return [wx(b.x, s), wx(b.z, s)]; };
function drawBuildings() {
  for (const m of blocks.values()) { scene.remove(m); m.dispose(); } blocks = new Map(); for (const e of extras) scene.remove(e.o); extras = [];
  const by = new Map(); for (const b of S.b) { const k = keyOf(b); if (!by.has(k)) by.set(k, []); by.get(k).push(b); }
  for (const [k, list] of by) {
    const m = new THREE.InstancedMesh(geoOf(list[0]), mat, list.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    list.forEach((b, i) => { b._m = m; b._i = i; const [x, z] = center(b); put(m, i, x, 0, z, ang(b.r), 1, b._a > 0 ? .001 : 1); }); scene.add(m); blocks.set(k, m);
  }
  for (const b of S.b) addExtra(b);
}
const mesh = geo => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; return m; };
let wheelG, cabG, bladeG, dropG, rocketG, flameG, beamG;
function addExtra(b) {
  const [x, z] = center(b), o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = ang(b.r); let up = null;
  if (b.id === 'fair') {
    wheelG = wheelG || (() => { const g = new Geo(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.box(Math.cos(a) * 3, Math.sin(a) * 3 - .2, 0, .5, .5, .4, i % 2 ? C.white : C.pink, i % 2, true); } for (let i = 0; i < 6; i++) for (let k = 1; k < 6; k++) g.box(Math.cos(i / 6 * Math.PI) * (k - 3) * .95, Math.sin(i / 6 * Math.PI) * (k - 3) * .95, 0, .28, .28, .2, C.white, 0, true); return g.build(); })();
    cabG = cabG || City.PAL.slice(2, 10).map(c => boxG([0, -.9, 0, .8, .7, .8, c], [0, -.2, 0, .9, .18, .9, C.white]));
    const w = mesh(wheelG), cs = []; w.position.set(0, 4.6, -1.7); o.add(w); for (let i = 0; i < 8; i++) { const c = mesh(cabG[i]); o.add(c); cs.push(c); }
    up = t => { w.rotation.z = t * .35; cs.forEach((c, i) => { const a = t * .35 + i * Math.PI / 4; c.position.set(Math.cos(a) * 3, 4.6 + Math.sin(a) * 3, -1.35); }); };
  } else if (b.id === 'mill') { bladeG = bladeG || boxG([0, -.2, 0, .4, .4, .4, C.dbrown], [0, .3, 0, .6, 2.5, .12, C.cream], [0, -2.8, 0, .6, 2.5, .12, C.cream], [1.55, -.3, 0, 2.5, .6, .12, C.cream], [-1.55, -.3, 0, 2.5, .6, .12, C.cream]); const w = mesh(bladeG); w.position.set(0, 4.4, 1.35); o.add(w); up = t => { w.rotation.z = t * .9 + b.x; }; }
  else if (b.id === 'fountain') { dropG = dropG || boxG([0, 0, 0, .18, .18, .18, 0xd8f4ff]); const m = new THREE.InstancedMesh(dropG, mat, 26); m.frustumCulled = false; o.add(m); up = t => { for (let i = 0; i < 26; i++) { const p = (t * .8 + i / 26) % 1, a = i * 2.4; put(m, i, Math.cos(a) * p * 1.25, 2.3 + p * 2.6 - p * p * 4.2, Math.sin(a) * p * 1.25); } m.instanceMatrix.needsUpdate = true; }; }
  else if (b.id === 'light') { beamG = beamG || new THREE.ConeGeometry(2.4, 22, 4, 1, true).translate(0, -11, 0).rotateX(-Math.PI / 2).rotateX(.1); const m = new THREE.Mesh(beamG, new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.y = 8; o.add(m); up = t => { m.rotation.y = t * .6; m.material.opacity = U.uNight.value * .22; m.visible = U.uNight.value > .05; }; }
  else if (b.id === 'rocket') {
    rocketG = rocketG || (() => { const v = new Vox(6, 17, 6); v.box(1, 2, 1, 4, 11, 4, C.white).box(1, 5, 1, 4, 5, 4, C.red).box(1, 12, 1, 4, 12, 4, C.red).box(1, 13, 1, 4, 13, 4, C.red).box(2, 14, 2, 3, 16, 3, C.red).set(2, 9, 4, C.win).set(3, 9, 4, C.win).set(2, 8, 4, C.win).set(3, 8, 4, C.win).box(0, 1, 2, 0, 4, 3, C.blue).box(5, 1, 2, 5, 4, 3, C.blue).box(2, 1, 0, 3, 4, 0, C.blue).box(2, 1, 5, 3, 4, 5, C.blue).box(2, 1, 2, 3, 1, 3, C.dgray); return City.voxGeo(v).build(); })(); flameG = flameG || boxG([0, -1.6, 0, 1, 1.6, 1, C.lamp, 1], [0, -2.6, 0, .6, 1, .6, C.orange, 1]);
    const m = mesh(rocketG), f = mesh(flameG); m.position.y = .5; m.add(f); f.castShadow = false; o.add(m); let clock = 14; b._launch = () => { clock = Math.min(clock, 0); }; up = (t, dt) => { clock -= dt; const q = -clock; f.visible = q > -2 && q < 9; f.scale.y = .8 + Math.sin(t * 40) * .25; if (q < 0) { m.visible = true; m.position.y = .5; } else if (q < 9) { m.position.y = .5 + q * q * 1.6; } else if (q < 14) m.visible = false; else { m.visible = true; m.position.y = Math.max(.5, (18 - q) * 9); f.visible = q < 18; if (q >= 18) clock = 55; } };
  }
  if (up) { scene.add(o); extras.push({ o, up, b }); }
}
// 걸어 다닐 때 부딪히는 블록 찾기
function voxOf(b) { const k = keyOf(b); let v = voxMemo.get(k); if (!v) { v = b.id === 'my' ? designVox(b.d) : City.model(b.id, b.lv, b.k); voxMemo.set(k, v); } return v; }
function solid(x, y, z) {
  if (y < 0) return true; const tx = Math.floor((x + HALF) / T), tz = Math.floor((z + HALF) / T); if (tx < 0 || tz < 0 || tx >= N || tz >= N) return false; const b = occ[tx + tz * N]; if (!b || b.id === 'flower') return false;
  const [cx, cz] = center(b), a = ang(b.r), dx = x - cx, dz = z - cz, lx = dx * Math.cos(a) - dz * Math.sin(a), lz = dx * Math.sin(a) + dz * Math.cos(a), v = voxOf(b);
  const c = v.get(Math.floor(lx / VS + v.w / 2), Math.floor((y - .07) / VS), Math.floor(lz / VS + v.d / 2)); return c >= 0 && c !== C.water;
}

// ================= 도시 셈 =================
let st = {};
function refreshOcc() { occ = new Array(N * N).fill(null); for (const b of S.b) { const s = DEF[b.id].s; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) occ[b.x + i + (b.z + j) * N] = b; } }
function linked(b) { if (S.easy) return true; const s = DEF[b.id].s; for (let i = 0; i < s; i++) if (isRoad(b.x + i, b.z - 1) || isRoad(b.x + i, b.z + s) || isRoad(b.x - 1, b.z + i) || isRoad(b.x + s, b.z + i)) return true; return false; }
const mul = lv => [0, 1, 1.8, 3][lv];
function compute() {
  const s = { n: {}, pop: 0, fun: 0, eco: 0, safe: 0, edu: 0, shop: 0, roads: roads.size, total: 0 };
  for (const b of S.b) { const d = DEF[b.id]; s.n[b.id] = (s.n[b.id] || 0) + 1; b._ok = d.cat === 'nature' || linked(b); if (d.cat !== 'nature' || b.id === 'park') s.total++; if (!b._ok) continue; s.pop += Math.round((d.pop || 0) * mul(b.lv)); s.fun += d.fun || 0; s.eco += d.eco || 0; s.safe += d.safe || 0; s.edu += d.edu || 0; if (d.cat === 'shop') s.shop += b.lv; }
  const p = s.pop, r = (have, per, from = 0) => p <= from ? 1 : Math.min(1, have / ((p - from) / per));
  s.need = [['놀이', '🎡', r(s.fun, 12), '놀이터나 분수를 지어 주세요'], ['자연', '🌳', r(s.eco, 9), '나무와 공원이 더 있으면 좋겠어요'], ['가게', '🥐', r(s.shop, 16), '가게가 더 필요해요'], ['안전', '🚒', r(s.safe, 45, 30), '소방서나 경찰서가 필요해요'], ['배움', '📚', r(s.edu, 50, 60), '학교나 책방이 있으면 좋겠어요']];
  s.happy = p ? Math.round(35 + 65 * s.need.reduce((a, q) => a + q[2], 0) / 5) : 100; st = s;
}
function changed() { refreshOcc(); compute(); crowd(); checkLevel(); checkMission(); hud(); }

// ================= 사람·자동차·새 =================
const SKIN = 0xf6c79b;
const pBody = inst(boxG([0, .36, 0, .34, .42, .24, 0xffffff], [-.23, .42, 0, .1, .34, .16, 0xf2f2f2], [.23, .42, 0, .1, .34, .16, 0xf2f2f2]), 90), pHead = inst(boxG([0, .78, 0, .34, .32, .32, SKIN], [-.08, .92, .165, .05, .07, .02, C.black], [.08, .92, .165, .05, .07, .02, C.black]), 90), pHair = inst(boxG([0, 1.04, -.02, .4, .13, .38, 0xffffff], [0, .84, -.17, .4, .24, .08, 0xffffff]), 90), pLeg = inst(boxG([0, -.36, 0, .14, .36, .16, 0x3d4b6e]), 180);
const wheels = [[-.42, .5], [.42, .5], [-.42, -.5], [.42, -.5]].map(([x, z]) => [x, 0, z, .14, .32, .34, C.black]);
const carKinds = {
  car: { body: inst(boxG([0, .16, 0, .84, .36, 1.6, 0xffffff], [0, .72, -.1, .7, .06, .72, 0xffffff]), 44), det: inst(boxG([0, .5, -.1, .7, .23, .84, 0x9fd8f2], ...wheels, [-.26, .28, .8, .16, .12, .04, C.lamp, 1], [.26, .28, .8, .16, .12, .04, C.lamp, 1], [-.26, .3, -.81, .16, .1, .04, C.red], [.26, .3, -.81, .16, .1, .04, C.red]), 44) },
  truck: { body: inst(boxG([0, .16, -.3, .92, .98, 1.25, 0xffffff]), 14), det: inst(boxG([0, .16, .72, .88, .6, .6, C.cream], [0, .5, 1, .74, .26, .08, 0x9fd8f2], ...wheels.map(w => [w[0], 0, w[2] * 1.3, .14, .34, .36, C.black])), 14) },
  fire: { det: inst(boxG([0, .16, 0, .92, .7, 2, C.red], [0, .52, 1, .74, .26, .04, 0x9fd8f2], [0, .4, -.2, .96, .1, 1.3, C.white], [0, .9, -.3, .34, .1, 1.7, C.gray], [-.2, .88, .7, .2, .14, .2, C.lamp, 1], [.2, .88, .7, .2, .14, .2, C.lamp, 1], ...wheels.map(w => [w[0], 0, w[2] * 1.4, .16, .36, .38, C.black])), 8) },
  police: { det: inst(boxG([0, .16, 0, .84, .36, 1.6, C.white], [0, .3, 0, .87, .12, 1.2, C.blue], [0, .52, -.1, .7, .26, .8, 0x4a6a92], [-.15, .78, -.1, .24, .12, .2, C.red], [.15, .78, -.1, .24, .12, .2, C.blue], [0, .28, .8, .6, .12, .04, C.lamp, 1], ...wheels), 8) },
  amb: { det: inst(boxG([0, .16, -.15, .9, .86, 1.5, C.white], [0, .16, .8, .86, .5, .4, C.white], [0, .5, .72, .7, .3, .2, 0x9fd8f2], [0, .5, -.15, .93, .12, 1.4, C.red], [0, 1.02, .2, .3, .12, .2, C.red], [0, 1.02, -.4, .5, .02, .16, C.red], [0, 1.02, -.4, .16, .03, .5, C.red], ...wheels), 8) },
  bus: { det: inst(boxG([0, .18, 0, .96, .92, 2.3, C.yellow], [0, .62, -.05, .99, .3, 1.9, 0x9fd8f2], [0, .55, 1.15, .8, .36, .04, 0x9fd8f2], [0, .3, 0, .99, .08, 2.2, C.black], [0, 1.1, 0, .86, .06, 2.1, C.white], ...wheels.map(w => [w[0], 0, w[2] * 1.5, .16, .38, .4, C.black])), 8) },
  ice: { det: inst(boxG([0, .16, -.1, .92, .84, 1.5, C.pink], [0, .16, .82, .86, .46, .4, C.white], [0, .55, .8, .7, .25, .3, 0x9fd8f2], [0, .55, -.2, .95, .26, .7, C.cream], [0, 1, -.2, .24, .26, .24, C.wood], [0, 1.26, -.2, .36, .3, .36, C.white], ...wheels), 8) }
};
const birdB = inst(boxG([0, 0, 0, .2, .2, .46, 0xffffff], [0, .1, .26, .16, .16, .16, 0xffffff], [0, .13, .37, .06, .06, .1, C.orange]), 80, false), birdW = inst(boxG([.24, .08, 0, .46, .05, .24, 0xffffff]), 160, false);
const dogM = inst(boxG([0, .2, 0, .24, .24, .5, 0xffffff], [0, .36, .3, .26, .26, .24, 0xffffff], [-.1, .6, .3, .08, .12, .08, C.dbrown], [.1, .6, .3, .08, .12, .08, C.dbrown], [0, .38, .44, .12, .1, .08, C.black], [0, .4, -.28, .07, .2, .07, 0xffffff], [-.08, 0, .18, .08, .22, .08, 0xffffff], [.08, 0, .18, .08, .22, .08, 0xffffff], [-.08, 0, -.18, .08, .22, .08, 0xffffff], [.08, 0, -.18, .08, .22, .08, 0xffffff]), 24);
const duckM = inst(boxG([0, 0, 0, .3, .22, .44, C.white], [0, .18, .16, .2, .24, .2, C.white], [0, .24, .3, .12, .07, .12, C.orange], [0, .16, -.24, .14, .12, .1, C.white]), 30);
const puffM = inst(boxG([0, -.5, 0, 1, 1, 1, 0xffffff]), 160, false); const puffs = [];
const SHIRT = [0xef5148, 0x3f82e6, 0xffcf3f, 0x4fb153, 0x9068e0, 0xff94bb, 0x21b5a8, 0xfdfaf3, 0xff9838], HAIR = [0x2c2420, 0x5a3a22, 0x8a5a2b, 0x34281e, 0x9b9ba3], PAINT = [0xef5148, 0x3f82e6, 0xffcf3f, 0xfdfaf3, 0x21b5a8, 0xff9838, 0x9068e0, 0x6fd08a];
let people = [], cars = [], birds = [], dogs = [], ducks = [];
const right = d => (d + 1) % 4;
function exits(x, z, d) { const r = []; for (const e of [d, (d + 1) % 4, (d + 3) % 4]) if (isRoad(x + DX[e], z + DZ[e])) r.push(e); return r.length ? r : [(d + 2) % 4]; }
function onRoad(a, k) { const x = k % N, z = k / N | 0, ds = [0, 1, 2, 3].filter(d => isRoad(x - DX[d], z - DZ[d])); a.x = x; a.z = z; a.d = ds.length ? pick(ds) : Math.random() * 4 | 0; a.o = pick(exits(x, z, a.d)); a.t = Math.random(); a.free = false; return a; }
// 새 건물에서 가장 가까운 길 (방금 지은 곳에서 나타나게)
function nearRoad(b) { let best = null, bd = 1e9; const [cx, cz] = b ? [b.x, b.z] : [rnd(0, N), rnd(0, N)]; for (const k of roads) { const d = Math.abs(k % N - cx) + Math.abs((k / N | 0) - cz) + Math.random(); if (d < bd) { bd = d; best = k; } } return best; }
let newest = null;
function crowd() {
  const homes = S.b.filter(b => DEF[b.id].cat !== 'nature' && b._ok), small = quality.lv > 1 ? .5 : 1;
  const want = homes.length ? Math.min(80 * small, Math.round(homes.length * 1.5 + st.pop / 7 + 1)) : 0;
  while (people.length > want) people.pop();
  while (people.length < want) { const b = newest || pick(homes), p = { c: pick(SHIRT), h: pick(HAIR), s: rnd(.75, 1.1), v: rnd(.55, .95), ph: rnd(0, 6), off: rnd(1.5, 1.8) }; if (Math.random() < .25) p.s *= .72; const k = roads.size > 3 ? nearRoad(newest && b) : null; if (k !== null) onRoad(p, k); else wander(p, b); people.push(p); }
  for (const p of people) if (p.free ? roads.size > 3 : !isRoad(p.x, p.z)) { const k = roads.size > 3 ? nearRoad(null) : null; if (k !== null) onRoad(p, k); else if (homes.length) wander(p, pick(homes)); }
  // 자동차: 건물 수만큼 늘고, 소방서·병원 같은 곳은 제 차가 있다
  const need = []; if (roads.size > 1) { for (const b of S.b) { const c = b.id === 'ice' ? 'ice' : DEF[b.id].car; if (c && b._ok && need.filter(q => q === c).length < 6) need.push(c); } const plain = Math.min(40 * small, Math.ceil(st.total * .7), Math.floor(roads.size * .6)); for (let i = 0; i < plain; i++) need.push(i % 5 === 4 ? 'truck' : 'car'); }
  const left = need.slice(); cars = cars.filter(c => { const i = left.indexOf(c.kind); if (i < 0 || !isRoad(c.x, c.z)) return false; left.splice(i, 1); return true; });
  for (const kind of left) cars.push(onRoad({ kind, c: pick(PAINT), v: rnd(2.2, 3.2), sp: 0, jam: 0 }, nearRoad(newest)));
  // 새·나비·강아지·오리
  const nat = S.b.filter(b => DEF[b.id].cat === 'nature'), wantB = S.b.length ? Math.min(56 * small, 3 + Math.floor(st.total / 2) + Math.floor(st.eco * .7)) : 0;
  birds = birds.filter(b => !b.b || S.b.includes(b.b)).slice(0, wantB);
  while (birds.length < wantB) { const b = nat.length && Math.random() < .75 ? (newest && nat.includes(newest) ? newest : pick(nat)) : null, fly = b && b.id === 'flower'; birds.push({ b, fly, r: fly ? rnd(.5, 1.5) : rnd(3, 13), y: fly ? rnd(1, 1.8) : rnd(5, 13), a: rnd(0, 6.3), w: rnd(.25, .5) * (Math.random() < .5 ? -1 : 1) * (fly ? 2.4 : 1), c: fly ? pick([C.yellow, C.pink, C.white, C.orange]) : pick([C.white, C.white, 0x6fa8e8, 0xf2a35e, 0xe8655c]), x: rnd(-HALF * .6, HALF * .6), z: rnd(-HALF * .6, HALF * .6) }); }
  dogs = S.b.filter(b => b.id === 'park' || b.id === 'play').slice(0, 24).map((b, i) => ({ b, c: [0xc98b55, 0xfdfaf3, 0x7b5a3e, 0xf0c98a][(b.x + b.z) % 4], p: i * 1.7, dir: i % 2 ? 1 : -1 }));
  ducks = S.b.filter(b => b.id === 'pond').slice(0, 10).flatMap(b => [0, 1, 2].map(i => ({ b, i })));
  newest = null; paintCrowd();
}
function paintCrowd() {
  people.forEach((p, i) => { pBody.setColorAt(i, COL.setHex(p.c)); pHair.setColorAt(i, COL.setHex(p.h)); }); const n = {};
  for (const c of cars) { const k = carKinds[c.kind]; c.i = n[c.kind] = (n[c.kind] ?? -1) + 1; if (k.body) k.body.setColorAt(c.i, COL.setHex(c.c)); }
  for (const k in carKinds) { const q = carKinds[k]; q.det.count = (n[k] ?? -1) + 1; if (q.body) { q.body.count = q.det.count; if (q.body.instanceColor) q.body.instanceColor.needsUpdate = true; } }
  birds.forEach((b, i) => { COL.setHex(b.c); birdB.setColorAt(i, COL); birdW.setColorAt(i * 2, COL); birdW.setColorAt(i * 2 + 1, COL); }); dogs.forEach((d, i) => dogM.setColorAt(i, COL.setHex(d.c)));
  pBody.count = pHead.count = pHair.count = people.length; pLeg.count = people.length * 2; birdB.count = birds.length; birdW.count = birds.length * 2; dogM.count = dogs.length; duckM.count = ducks.length;
  for (const m of [pBody, pHair, birdB, birdW, dogM]) if (m.instanceColor) m.instanceColor.needsUpdate = true;
}
function wander(p, b) { const s = DEF[b.id].s; p.free = true; p.home = b; p.gx = b.x + (Math.random() < .5 ? 0 : s); p.gz = b.z + (Math.random() < .5 ? 0 : s); p.d = Math.random() * 4 | 0; p.t = 0; }
// 한 칸 안에서 들어온 쪽 → 나가는 쪽으로 부드럽게 이어지는 길
const PT = [0, 0, 0, 0];
function along(a, off) {
  const cx = wx(a.x), cz = wx(a.z), r1 = right(a.d), r2 = right(a.o), t = a.t, u = 1 - t, x0 = cx - DX[a.d] * 2 + DX[r1] * off, z0 = cz - DZ[a.d] * 2 + DZ[r1] * off, x2 = cx + DX[a.o] * 2 + DX[r2] * off, z2 = cz + DZ[a.o] * 2 + DZ[r2] * off; let x1, z1;
  if (a.o === a.d) { x1 = (x0 + x2) / 2; z1 = (z0 + z2) / 2; } else if (a.o === (a.d + 2) % 4) { x1 = cx + DX[a.d] * 2.6; z1 = cz + DZ[a.d] * 2.6; } else { x1 = cx + (DX[r1] + DX[r2]) * off; z1 = cz + (DZ[r1] + DZ[r2]) * off; }
  PT[0] = u * u * x0 + 2 * u * t * x1 + t * t * x2; PT[1] = u * u * z0 + 2 * u * t * z1 + t * t * z2; const dx = u * (x1 - x0) + t * (x2 - x1), dz = u * (z1 - z0) + t * (z2 - z1); PT[2] = dx; PT[3] = dz; return PT;
}
function step(a, dist) {
  const len = a.o === a.d ? 4 : a.o === right(a.d) ? 2.4 : 5; a.t += dist / len;
  if (a.t >= 1) { const nx = a.x + DX[a.o], nz = a.z + DZ[a.o]; a.t -= 1; if (a.t > 1) a.t = 0; if (!isRoad(nx, nz)) { a.d = (a.o + 2) % 4; a.o = pick(exits(a.x, a.z, a.d)); return; } a.x = nx; a.z = nz; a.d = a.o; const e = exits(nx, nz, a.d); a.o = e[0] === a.d && Math.random() < .55 ? a.d : pick(e); }
}
function moveCrowd(t, dt) {
  let i = 0; for (const p of people) {
    let x, z, ry; const wait = p.talk > 0; if (wait) p.talk -= dt; const go = wait ? 0 : p.v * dt;
    if (p.free) { p.t += go / 4; if (p.t >= 1) { p.t = 0; p.gx += DX[p.d]; p.gz += DZ[p.d]; const ok = [0, 1, 2, 3].filter(d => { const nx = p.gx + DX[d], nz = p.gz + DZ[d]; return d !== (p.d + 2) % 4 && Math.abs(nx - p.home.x) < 4 && Math.abs(nz - p.home.z) < 4 && nx >= 0 && nz >= 0 && nx <= N && nz <= N; }); p.d = ok.length ? pick(ok) : (p.d + 2) % 4; } x = (p.gx + DX[p.d] * p.t) * T - HALF; z = (p.gz + DZ[p.d] * p.t) * T - HALF; ry = Math.atan2(DX[p.d], DZ[p.d]); }
    else { step(p, go); const q = along(p, p.off); x = q[0]; z = q[1]; ry = Math.atan2(q[2], q[3]); }
    if (wait && player.on) ry = Math.atan2(player.x - x, player.z - z);
    p.px = x; p.pz = z; const s = p.s, sw = wait ? 0 : Math.sin(t * 9 * p.v + p.ph), y = (p.free ? 0 : .14) + Math.abs(sw) * .05 * s, cx = Math.cos(ry) * .09 * s, sx = -Math.sin(ry) * .09 * s;
    put(pBody, i, x, y, z, ry, s); put(pHead, i, x, y, z, ry, s); put(pHair, i, x, y, z, ry, s); put(pLeg, i * 2, x + cx, y + .37 * s, z + sx, ry, s, s, sw * .6); put(pLeg, i * 2 + 1, x - cx, y + .37 * s, z - sx, ry, s, s, -sw * .6); i++;
  }
  for (const m of [pBody, pHead, pHair, pLeg]) m.instanceMatrix.needsUpdate = true;
  for (const c of cars) {
    let block = false; if (c.jam < 3) { for (const o of cars) if (o !== c && o.px !== undefined && c.px !== undefined) { const dx = o.px - c.px, dz = o.pz - c.pz, f = dx * c.hx + dz * c.hz; if (f > 0 && f < 2.6 && Math.abs(dx * c.hz - dz * c.hx) < .7 && o.hx * c.hx + o.hz * c.hz > -.3) { block = true; break; } } if (!block && player.on && c.px !== undefined) { const dx = player.x - c.px, dz = player.z - c.pz, f = dx * c.hx + dz * c.hz; if (f > 0 && f < 2.6 && Math.abs(dx * c.hz - dz * c.hx) < .9) block = true; } }
    c.jam = block ? c.jam + dt : c.jam > 3 && c.jam < 5 ? c.jam + dt : 0; c.sp += ((block ? 0 : c.v * (c.o === c.d ? 1 : .65)) - c.sp) * Math.min(1, dt * 5); step(c, c.sp * dt);
    const q = along(c, .65), l = Math.hypot(q[2], q[3]) || 1; c.px = q[0]; c.pz = q[1]; c.hx = q[2] / l; c.hz = q[3] / l; const ry = Math.atan2(c.hx, c.hz), k = carKinds[c.kind]; put(k.det, c.i, c.px, .07, c.pz, ry); if (k.body) put(k.body, c.i, c.px, .07, c.pz, ry);
  }
  for (const k in carKinds) { carKinds[k].det.instanceMatrix.needsUpdate = true; if (carKinds[k].body) carKinds[k].body.instanceMatrix.needsUpdate = true; }
  i = 0; for (const b of birds) {
    let bx = b.x, bz = b.z; if (b.b) [bx, bz] = center(b.b); const a = b.a + t * b.w, x = bx + Math.cos(a) * b.r, z = bz + Math.sin(a) * b.r * .8, y = b.y + Math.sin(t * .7 + b.a) * (b.fly ? .25 : 1.2), ry = Math.atan2(-Math.sin(a) * b.w, Math.cos(a) * b.w * .8), f = Math.sin(t * (b.fly ? 16 : 9) + b.a) * .7, s = b.fly ? .55 : 1.25;
    put(birdB, i, x, y, z, ry, b.fly ? .25 : s); put(birdW, i * 2, x, y, z, ry, s, s, 0, f); put(birdW, i * 2 + 1, x, y, z, ry + Math.PI, s, s, 0, f); i++;
  }
  birdB.instanceMatrix.needsUpdate = birdW.instanceMatrix.needsUpdate = true;
  dogs.forEach((d, j) => { const [cx, cz] = center(d.b), q = (((t * .16 * d.dir + d.p) % 1) + 1) % 1 * 4, e = q | 0, u = (q - e) * 2 - 1, r = 1.86, P = [[u, -1, 1, 0], [1, u, 0, 1], [-u, 1, -1, 0], [-1, -u, 0, -1]][e]; put(dogM, j, cx + P[0] * r, .02 + Math.abs(Math.sin(t * 10 + j)) * .07, cz + P[1] * r, Math.atan2(P[2] * d.dir, P[3] * d.dir)); }); dogM.instanceMatrix.needsUpdate = true;
  ducks.forEach((d, j) => { const [cx, cz] = center(d.b), a = t * .35 + d.i * .7, r = 1; put(duckM, j, cx + Math.cos(a) * r, .5 + Math.sin(t * 2 + j) * .03, cz + Math.sin(a) * r, Math.atan2(-Math.sin(a), Math.cos(a)), d.i ? .65 : 1); }); duckM.instanceMatrix.needsUpdate = true;
}
// 기차·비행기·열기구
const RR = HALF + 3.4, rail = (() => { const g = new Geo(); for (const s of [-1, 1]) for (const o of [-.45, .45]) { g.box(0, -.08, s * (RR + o), RR * 2 + .9, .14, .12, C.dgray); g.box(s * (RR + o), -.08, 0, .12, .14, RR * 2 + .9, C.dgray); } for (let i = -RR; i <= RR; i += 1.2) for (const s of [-1, 1]) { g.box(i, -.08, s * RR, .35, .07, 1.5, C.brown); g.box(s * RR, -.08, i, 1.5, .07, .35, C.brown); } return mesh(g.build()); })(); rail.receiveShadow = true; scene.add(rail);
const train = [boxG([0, .15, 0, 1.3, .5, 2.6, C.navy], [0, .65, .5, 1, .9, 1.5, C.red], [0, .65, -.8, 1.25, 1.4, 1, C.red], [0, 1.2, -.8, 1.3, .5, .7, C.win, 1], [0, 2.05, -.8, 1.4, .15, 1.2, C.navy], [0, 1.5, .9, .35, .6, .35, C.black], [0, .9, 1.27, .4, .4, .06, C.lamp, 1]), ...[C.yellow, C.teal, C.pink].map(c => boxG([0, .15, 0, 1.2, .3, 2.5, C.navy], [0, .45, 0, 1.25, 1.2, 2.5, c], [0, .9, 0, 1.29, .5, 2, C.win, 1], [0, 1.65, 0, 1.35, .15, 2.6, C.white]))].map(g => { const m = mesh(g); scene.add(m); return m; });
function railAt(d) { const L = RR * 2, P = L * 4; d = ((d % P) + P) % P; const e = d / L | 0, u = d - e * L - RR; return [[u, -RR, 1, 0], [RR, u, 0, 1], [-u, RR, -1, 0], [-RR, -u, 0, -1]][e]; }
const plane = mesh(boxG([0, 0, 0, 1.1, 1.1, 5.6, C.white], [0, .3, 2.9, .8, .6, .6, C.white], [0, .55, 2.7, .9, .35, .5, 0x4a6a92], [0, .1, .2, 7, .16, 1.4, C.sky], [0, .9, -2.4, .2, 1.4, .9, C.red], [0, .9, -2.5, 2.4, .14, .7, C.sky], [-1.8, -.35, .5, .5, .5, 1, C.dgray], [1.8, -.35, .5, .5, .5, 1, C.dgray])); scene.add(plane);
const balloon = (() => { const v = new Vox(11, 17, 11); v.ball(5, 11, 5, 5.2, C.red); for (let y = 0; y < 17; y++) for (let z = 0; z < 11; z++) for (let x = 0; x < 11; x++) if (v.get(x, y, z) >= 0) v.set(x, y, z, [C.red, C.yellow, C.white, C.teal][((Math.atan2(z - 5, x - 5) + 3.2) / .8 | 0) % 4]); v.box(4, 0, 4, 6, 1, 6, C.brown).box(4, 2, 4, 4, 5, 4, C.dbrown).box(6, 2, 6, 6, 5, 6, C.dbrown).set(5, 3, 5, C.lamp); return mesh(City.voxGeo(v, new Geo(), 0, .42).build()); })(); scene.add(balloon);
function moveBig(t) {
  const hasTrain = !!st.n.station; rail.visible = hasTrain; train.forEach((m, i) => { m.visible = hasTrain; if (!hasTrain) return; const d = t * 6 - i * 2.75, p = railAt(d + 1), q = railAt(d - 1); m.position.set((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2); m.rotation.y = Math.atan2(p[0] - q[0], p[1] - q[1]); });
  plane.visible = !!st.n.airport; if (plane.visible) { const a = -t * .16; plane.position.set(Math.cos(a) * 54, 21 + Math.sin(t * .3) * 2, Math.sin(a) * 42); plane.rotation.set(0, Math.atan2(Math.sin(a) * 54, -Math.cos(a) * 42), -.22, 'YXZ'); }
  balloon.visible = st.pop >= 40; balloon.position.set(Math.cos(t * .03) * 34, 17 + Math.sin(t * .4) * 1.2, Math.sin(t * .03) * 34);
  WV.forEach((w, i) => { const r = w.r + Math.sin(t * .5 + w.p) * 1.5; put(waves, i, Math.cos(w.a) * r * 1.15, -1.6 + Math.sin(t * .8 + w.p) * .06, Math.sin(w.a) * r * 1.15, w.p % 2 * .4, .5 + (Math.sin(t * .5 + w.p) + 1) * .35, 1); }); waves.count = WV.length; waves.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 14; i++) { const x = ((i * 53 + t * .8) % 300) - 150, z = (i % 2 ? 1 : -1) * (74 + i * 37 % 60); put(cloudM, i, x, 15 + i * 7 % 14, z, 0, 1 + i % 3 * .4); } cloudM.count = 14; cloudM.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 4; i++) { const a = t * .02 * (i % 2 ? 1 : -1) + i * 1.6, r = 72 + i * 7; put(boatM, i, Math.cos(a) * r, -1.7 + Math.sin(t + i) * .1, Math.sin(a) * r, i % 2 ? -a : Math.PI - a, 1.5); } boatM.count = 4; boatM.instanceMatrix.needsUpdate = true;
}
function burst(x, y, z, n = 26, cols = PAINT) { for (let i = 0; i < n && puffs.length < 160; i++) { const a = rnd(0, 6.3), v = rnd(1.5, 5); puffs.push({ x, y, z, vx: Math.cos(a) * v, vy: rnd(3, 8), vz: Math.sin(a) * v, l: rnd(.7, 1.3), c: pick(cols), s: rnd(.12, .3), r: rnd(0, 6) }); } }
function movePuffs(dt) { let i = 0; for (let k = puffs.length - 1; k >= 0; k--) { const p = puffs[k]; p.l -= dt; if (p.l <= 0) { puffs.splice(k, 1); continue; } p.vy -= 14 * dt; p.x += p.vx * dt; p.y = Math.max(.1, p.y + p.vy * dt); p.z += p.vz * dt; put(puffM, i, p.x, p.y, p.z, p.r + p.l * 6, p.s * Math.min(1, p.l * 3)); puffM.setColorAt(i++, COL.setHex(p.c)); } puffM.count = i; puffM.instanceMatrix.needsUpdate = true; if (puffM.instanceColor) puffM.instanceColor.needsUpdate = true; }

// ---- 낮과 밤, 비와 눈 ----
const skies = { auto: '🌤️', day: '☀️', night: '🌙', rain: '🌧️', snow: '❄️' };
let tod = .2, wet = 0, snowy = 0; const FN = 900, fallG = new THREE.BufferGeometry(), fallP = new Float32Array(FN * 6); fallG.setAttribute('position', new THREE.BufferAttribute(fallP, 3)); const fall = new THREE.LineSegments(fallG, new THREE.LineBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: .7 })); fall.frustumCulled = false; scene.add(fall);
const flakeG = new THREE.BufferGeometry(), flakeP = new Float32Array(FN * 3); flakeG.setAttribute('position', new THREE.BufferAttribute(flakeP, 3)); const flakes = new THREE.Points(flakeG, new THREE.PointsMaterial({ color: 0xffffff, size: .4 })); flakes.frustumCulled = false; scene.add(flakes); const FD = Array.from({ length: FN }, () => [Math.random(), Math.random(), Math.random()]);
const SK = [[0x9fdcf7, 1.7, 2.5, 0xfff0d2], [0xf9b98a, 1.35, 1.7, 0xffb27a], [0x1b2a55, .62, .55, 0x9fb6ff]].map(a => ({ c: new THREE.Color(a[0]), h: a[1], s: a[2], l: new THREE.Color(a[3]) })), GRAY = new THREE.Color(0xa9bccb);
let nightNow = 0;
function moveSky(t, dt) {
  const m = S.sky; if (m === 'auto') tod = (tod + dt / 260) % 1;
  const wantN = m === 'night' ? 1 : m === 'auto' ? clamp((Math.abs(tod - .5) < .5 ? (tod > .55 ? (tod < .9 ? (tod - .55) / .1 : (1 - tod) / .1) : 0) : 0), 0, 1) : 0; nightNow += (wantN - nightNow) * Math.min(1, dt * 1.5);
  wet += ((m === 'rain' ? 1 : 0) - wet) * Math.min(1, dt * 2); snowy += ((m === 'snow' ? 1 : 0) - snowy) * Math.min(1, dt * .8);
  const n = nightNow, a = n < .5 ? SK[0] : SK[1], b = n < .5 ? SK[1] : SK[2], k = n < .5 ? n * 2 : n * 2 - 1; scene.background.copy(a.c).lerp(b.c, k).lerp(GRAY, wet * .7 + snowy * .4); scene.fog.color.copy(scene.background); hemi.intensity = a.h + (b.h - a.h) * k; sun.intensity = (a.s + (b.s - a.s) * k) * (1 - wet * .55 - snowy * .3); sun.color.copy(a.l).lerp(b.l, k); U.uNight.value = clamp(n * 1.3 - .2, 0, 1); U.uSnow.value = snowy;
  const w = 60, h = 34, tx = view.x, tz = view.z; fall.visible = wet > .1; flakes.visible = snowy > .1;
  if (fall.visible) { for (let i = 0; i < FN; i++) { const f = FD[i], x = tx + (f[0] - .5) * w * 1.6, z = tz + (f[2] - .5) * w * 1.6, y = h - ((t * 26 + f[1] * h) % h), j = i * 6; fallP[j] = x; fallP[j + 1] = y; fallP[j + 2] = z; fallP[j + 3] = x; fallP[j + 4] = y + .8; fallP[j + 5] = z; } fallG.attributes.position.needsUpdate = true; }
  if (flakes.visible) { for (let i = 0; i < FN; i++) { const f = FD[i], j = i * 3; flakeP[j] = tx + (f[0] - .5) * w * 1.6 + Math.sin(t + i); flakeP[j + 1] = h - ((t * 3.5 + f[1] * h) % h); flakeP[j + 2] = tz + (f[2] - .5) * w * 1.6 + Math.cos(t * .8 + i); } flakeG.attributes.position.needsUpdate = true; }
}

// ================= 카메라 =================
const view = { x: 0, z: 0, yaw: .7, pitch: .82, dist: 62, wyaw: .7, wdist: 62, wx: 0, wz: 0 };
function resize() { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, quality.lv > 0 ? 1 : 2) * (quality.lv > 2 ? .75 : 1)); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 52 : 38; cam.updateProjectionMatrix(); if (state === 'edit') edCam(); }
const quality = { lv: 0, n: 0, sum: 0, hold: 0 };
function watchSpeed(raw) {   // 느린 태블릿이면 저절로 가볍게
  if (raw > .5 || document.hidden || conf.fixed) return; quality.sum += raw; if (++quality.n < 90) return; const avg = quality.sum / quality.n; quality.n = quality.sum = 0; if (avg > .036 && quality.lv < 3) { quality.lv++; if (quality.lv === 2) { sun.shadow.mapSize.set(1024, 1024); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } crowd(); } if (quality.lv === 3) sun.castShadow = false; resize(); }
}
function moveCam(dt) {
  const e = Math.min(1, dt * 9); view.wdist = clamp(view.wdist, 13, 118); view.wx = clamp(view.wx, -HALF, HALF); view.wz = clamp(view.wz, -HALF, HALF); view.dist += (view.wdist - view.dist) * e; view.x += (view.wx - view.x) * e; view.z += (view.wz - view.z) * e; view.yaw += (view.wyaw - view.yaw) * e;
  const c = Math.cos(view.pitch) * view.dist; cam.position.set(view.x + Math.sin(view.yaw) * c, Math.sin(view.pitch) * view.dist, view.z + Math.cos(view.yaw) * c); cam.lookAt(view.x, 0, view.z); lightAt(view.x, view.z, clamp(view.dist * .85, 22, 62));
}
let lastExt = 0;
function lightAt(x, z, ext) { sun.target.position.set(x, 0, z); sun.position.set(x + 38, 62, z + 24); if (Math.abs(ext - lastExt) > 1) { lastExt = ext; const c = sun.shadow.camera; c.left = c.bottom = -ext; c.right = c.top = ext; c.near = 1; c.far = 170; c.updateProjectionMatrix(); } }
const RC = new THREE.Raycaster(), P2 = new THREE.Vector2();
const ray = (px, py) => { P2.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); RC.setFromCamera(P2, cam); return RC.ray; };
function floorAt(px, py) { const r = ray(px, py), k = -r.origin.y / r.direction.y; return k > 0 ? [r.origin.x + r.direction.x * k, r.origin.z + r.direction.z * k] : null; }
const tileAt = (px, py) => { const f = floorAt(px, py); if (!f) return null; const x = Math.floor((f[0] + HALF) / T), z = Math.floor((f[1] + HALF) / T); return x < 0 || z < 0 || x >= N || z >= N ? null : [x, z]; };
function buildingAt(px, py) {   // 높은 건물의 윗부분을 눌러도 찾기
  const r = ray(px, py), d = r.direction, o = r.origin; for (let k = Math.max(0, (24 - o.y) / d.y); k < 260; k += .3) { const y = o.y + d.y * k; if (y < 0) break; const x = Math.floor((o.x + d.x * k + HALF) / T), z = Math.floor((o.z + d.z * k + HALF) / T); if (x < 0 || z < 0 || x >= N || z >= N) continue; const b = occ[x + z * N]; if (b && y < Math.max(1, geoOf(b).userData.h * .9)) return b; } return null;
}
const PV = new THREE.Vector3(), scr = (x, y, z) => { PV.set(x, y, z).project(cam); return [(PV.x + 1) / 2 * innerWidth, (1 - PV.y) / 2 * innerHeight, PV.z < 1]; };

// ================= 짓기 =================
let tool = null, cat = null, ghost = null, sel = null, busy = false;
const ghostMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .72 }), padMat = new THREE.MeshBasicMaterial({ color: 0x20c997, transparent: true, opacity: .5, depthWrite: false }), pad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), padMat), ghostMesh = new THREE.Mesh(new THREE.BufferGeometry(), ghostMat), arrow = new THREE.Mesh(boxG([0, 0, 0, .5, .1, 1, C.white], [0, 0, .7, 1.2, .1, .5, C.white]), new THREE.MeshBasicMaterial({ vertexColors: true })); pad.position.y = .2; pad.visible = ghostMesh.visible = arrow.visible = false; scene.add(pad, ghostMesh, arrow);
const free = (x, z, s, me) => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const a = x + i, b = z + j; if (a < 0 || b < 0 || a >= N || b >= N || !open(a, b) || roads.has(a + b * N)) return false; const o = occ[a + b * N]; if (o && o !== me) return false; } return true; };
function faceRoad(x, z, s) { for (let i = 0; i < s; i++) { if (isRoad(x + i, z + s)) return 0; if (isRoad(x + s, z + i)) return 1; if (isRoad(x + i, z - 1)) return 2; if (isRoad(x - 1, z + i)) return 3; } return null; }
const cost = d => S.easy ? 0 : d.cost, canPay = c => S.easy || S.coin >= c;
function beginGhost(id, o = {}) {
  closeCard(); const d = DEF[id], s = d.s, tv = [Math.floor((view.wx + HALF) / T), Math.floor((view.wz + HALF) / T)]; ghost = { id, lv: 1, k: Math.random() * (d.vars || 1) | 0, r: 0, d: o.d, move: o.move, auto: true };
  if (o.move) Object.assign(ghost, { lv: o.move.lv, k: o.move.k, r: o.move.r, d: o.move.d, auto: false });
  // 화면 가운데에서 가장 가까운 빈자리(되도록 길 옆)
  let best = null, bs = 1e9; for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (free(x, z, s, o.move)) { const q = Math.hypot(x + s / 2 - .5 - tv[0], z + s / 2 - .5 - tv[1]) + (roads.size && faceRoad(x, z, s) === null ? 4 : 0); if (q < bs) { bs = q; best = [x, z]; } }
  if (!best && !o.move) { toast('빈 땅이 없어요. 땅을 넓혀 보세요!'); ghost = null; return; } const g = o.move ? [o.move.x, o.move.z] : best; ghostMesh.geometry = geoOf(ghost); ghostMesh.visible = pad.visible = arrow.visible = true; moveGhost(g[0], g[1]);
  $('place').hidden = false; $('hint').hidden = true; $('p-ok').textContent = o.move ? '✔ 여기로 옮기기' : '✔ 여기에 짓기'; $('tray').hidden = true;
}
function moveGhost(x, z) { const s = DEF[ghost.id].s; ghost.x = clamp(x, 0, N - s); ghost.z = clamp(z, 0, N - s); if (ghost.auto) { const f = faceRoad(ghost.x, ghost.z, s); if (f !== null) ghost.r = f; } ghost.ok = free(ghost.x, ghost.z, s, ghost.move); const [cx, cz] = center(ghost); ghostMesh.position.set(cx, .05, cz); ghostMesh.rotation.y = ang(ghost.r); pad.position.set(cx, .2, cz); pad.scale.set(s * T, 1, s * T); padMat.color.setHex(ghost.ok ? 0x20c997 : 0xef5148); const q = s * T / 2 + 1; arrow.position.set(cx + Math.sin(ang(ghost.r)) * q, .35, cz + Math.cos(ang(ghost.r)) * q); arrow.rotation.y = ang(ghost.r); $('p-ok').disabled = !ghost.ok; }
function endGhost() { ghost = null; ghostMesh.visible = pad.visible = arrow.visible = false; $('place').hidden = true; }
function okGhost() {
  if (!ghost || !ghost.ok || busy) return; const g = ghost, d = DEF[g.id];
  if (g.move) { Object.assign(g.move, { x: g.x, z: g.z, r: g.r }); endGhost(); SFX.put(); drawBuildings(); changed(); save(); return; }
  if (!canPay(d.cost)) return toast('코인이 모자라요. 가게의 코인을 모아 보세요!');
  askQuiz(`${d.name} 짓기`, first => { if (!S.easy) { S.coin -= d.cost; } endGhost(); addBuilding({ id: g.id, x: g.x, z: g.z, r: g.r, lv: 1, k: g.k, d: g.d, t: 0 }, first); setTool(null); openTray(null); }, d.cost);
}
let anims = [];
function addBuilding(b, first) {
  b._a = d0(b.id); S.b.push(b); newest = b; drawBuildings(); anims.push(b); const d = DEF[b.id], [x, z] = center(b); if (d.quick) SFX.put(); else { SFX.build(); setTimeout(() => { burst(x, 2, z, 40); const p = people.find(q => Math.hypot(q.px - x, q.pz - z) < 9); if (p) talk(p, pick(['우리 도시 최고!', '와, 새 건물이다!', '여기로 이사 왔어요!'])); }, 900); }
  changed(); if (!S.b.length) return; if (S.easy || first === undefined) speak(d.say); if (!b._ok) toast('길과 이어야 주민이 와요. 옆에 길을 놓아 보세요!'); save();
}
const d0 = id => DEF[id].quick ? .35 : 1.1;
const speak = t => { if (S.easy && state !== 'home') Quiz.say(t); };
function paintRoad(x, z) {
  const k = x + z * N; if (roads.has(k) || !open(x, z) || occ[k]) return; if (!canPay(5)) return toast('코인이 모자라요!'); if (!S.easy) S.coin -= 5; roads.add(k); SFX.road(); drawRoads(); changed(); if (roads.size > 1 && roads.size % 6 === 0) newest = null;
}
function quickPut(x, z) { const d = DEF[tool]; if (!free(x, z, 1)) return; if (!canPay(d.cost)) return toast('코인이 모자라요!'); if (!S.easy) S.coin -= d.cost; addBuilding({ id: d.id, x, z, r: Math.random() * 4 | 0, lv: 1, k: Math.random() * d.vars | 0, t: 0 }, true); }
function removeAt(x, z) {
  const k = x + z * N; if (roads.has(k)) { roads.delete(k); SFX.del(); drawRoads(); changed(); if (!S.easy) S.coin += 2; return; } const b = occ[k]; if (!b) return; if (DEF[b.id].quick) return removeB(b); if (S.b.includes(b)) openCard(b);
}
function removeB(b) { S.b.splice(S.b.indexOf(b), 1); const [x, z] = center(b), d = DEF[b.id]; if (!S.easy) S.coin += Math.floor(d.cost / 2); SFX.del(); burst(x, 1, z, 16, [C.gray, C.wood, C.white]); anims = anims.filter(a => a !== b); closeCard(); drawBuildings(); changed(); save(); }

// ---- 건물 카드 ----
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
function openCard(b) {
  sel = b; const d = DEF[b.id], c = $('card'), row = el('div', { className: 'row' }); c.replaceChildren(el('button', { className: 'close', textContent: '✕', ariaLabel: '닫기', onclick: closeCard }), el('h3', { textContent: d.name + (b.lv > 1 ? ' ' + '⭐'.repeat(b.lv) : '') })); const bits = [];
  if (d.pop) bits.push(`주민 ${Math.round(d.pop * mul(b.lv))}명이 살아요.`); if (d.pay && !S.easy) bits.push(`코인을 ${Math.round(d.pay * mul(b.lv))}개씩 벌어요.`); if (d.fun) bits.push('주민이 즐거워해요.'); if (d.eco) bits.push('공기가 맑아져요.'); if (d.safe) bits.push('도시를 안전하게 지켜요.'); if (d.edu) bits.push('새로운 것을 배워요.'); if (!b._ok) bits.unshift('길과 이어지지 않아서 쉬고 있어요.'); c.append(el('p', { textContent: bits.join(' ') }));
  if (d.up && b.lv < 3) { const p = Math.round(d.cost * (b.lv + .5)); row.append(el('button', { className: 'btn go', textContent: S.easy ? '⬆ 더 크게' : `⬆ 더 크게 🪙${p}`, onclick: () => { if (!canPay(p)) return toast('코인이 모자라요!'); askQuiz(`${d.name} 더 크게 짓기`, () => { if (!S.easy) S.coin -= p; b.lv++; S.ups++; b._a = 1.1; if (!anims.includes(b)) anims.push(b); newest = b; closeCard(); SFX.build(); drawBuildings(); const [x, z] = center(b); setTimeout(() => burst(x, 3, z, 40), 900); changed(); save(); }, p); } })); }
  if (b._launch) row.append(el('button', { className: 'btn go', textContent: '🚀 발사!', onclick: () => { b._launch(); SFX.level(); closeCard(); } }));
  row.append(el('button', { className: 'btn', textContent: '✋ 옮기기', onclick: () => beginGhost(b.id, { move: b }) })); let sure = false; const del = el('button', { className: 'btn', textContent: '🧹 치우기', onclick: () => { if (sure) return removeB(b); sure = true; del.textContent = '정말 치울까요?'; del.className = 'btn warn'; } }); row.append(del); c.append(row); c.hidden = false; $('tray').hidden = true; speak(d.say);
}
function closeCard() { sel = null; $('card').hidden = true; if (cat && !ghost) $('tray').hidden = false; }
function landCard() {
  const c = $('card'), n = S.land + 1; if (n > 3) return; sel = null; const p = LANDCOST[n], ok = S.easy || S.lvl >= LANDLV[n]; c.replaceChildren(el('button', { className: 'close', textContent: '✕', ariaLabel: '닫기', onclick: closeCard }), el('h3', { textContent: '🌲 숲을 열어 땅 넓히기' }), el('p', { textContent: ok ? '숲을 정리하면 건물을 더 많이 지을 수 있어요.' : `도시가 ${LANDLV[n]}단계가 되면 열 수 있어요.` }));
  if (ok) c.append(el('div', { className: 'row' }, el('button', { className: 'btn go', textContent: S.easy ? '땅 넓히기' : `땅 넓히기 🪙${p.toLocaleString()}`, onclick: () => { if (!canPay(p)) return toast('코인이 모자라요!'); if (!S.easy) S.coin -= p; S.land = n; closeCard(); drawGround(); SFX.level(); view.wdist = 70 + n * 10; for (let i = 0; i < 4; i++) burst(rnd(-20, 20), 2, rnd(-20, 20), 20); toast('땅이 넓어졌어요!'); changed(); save(); } }))); c.hidden = false; $('tray').hidden = true;
}

// ================= 문제 =================
function askQuiz(title, ok, price = 0) {
  busy = true; const q = Quiz.make(S.qlv); Quiz.current = q; let tries = 0; S.q++;
  const msg = el('div', { className: 'q-msg' }), ch = el('div', { className: 'q-ch' + (q.ch.length === 3 ? ' three' : '') }), sayB = el('button', { className: 'btn small', textContent: '🔊 읽어 주기', onclick: () => Quiz.read(q) });
  const text = el('div', { className: 'q-text' }); text.innerHTML = q.q; q.ch.forEach(c => { const b = el('button'); b.innerHTML = c; if (q.ch.some(o => Quiz.plain(o).length > 6)) b.classList.add('long'); b.onclick = () => { if (q.done || b.classList.contains('no')) return; if (c === q.ans) { q.done = true; b.classList.add('yes'); SFX.right(); Quiz.stop(); const first = tries === 0; if (first) { S.q1++; S.star++; } const bonus = first && !S.easy ? Math.max(10, Math.round(price * .2)) : 0; S.coin += bonus; msg.textContent = first ? (bonus ? `정답! 보너스 🪙${bonus}` : '정답! 별 하나를 얻었어요 ⭐') : '맞았어요! 🎉'; setTimeout(() => { closeModal(); ok(first); hud(); }, 950); } else { tries++; b.classList.add('no'); SFX.wrong(); msg.textContent = pick(['다시 생각해 봐요!', '아깝다! 한 번 더!', '천천히 다시 풀어 봐요.']); } }; ch.append(b); });
  openModal(el('div', { className: 'q-head' }, el('span', { textContent: `${Quiz.SUBJ_NAME[q.subj]} · ${title}` }), ...(Quiz.canSpeak ? [sayB] : [])), el('div', { className: 'q-pic', textContent: q.pic || '' }), text, ch, msg, el('div', { className: 'row' }, el('button', { className: 'btn small', textContent: '나중에 지을래요', onclick: () => { if (!q.done) closeModal(); } })));
  if (S.qlv !== 'g6' || q.en) Quiz.read(q);
}
function openModal(...n) { $('box').replaceChildren(...n); $('modal').hidden = false; $('box').scrollTop = 0; hideToast(); }
function closeModal() { $('modal').hidden = true; busy = false; Quiz.current = null; Quiz.stop(); }
let toastT = 0; const hideToast = () => $('toast').classList.remove('on'); function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2600); speak(t); }

// ================= 부탁(미션)과 단계 =================
const n = id => st.n[id] || 0, cnt = c => S.b.filter(b => DEF[b.id].cat === c).length;
const MIS = [
  ['길을 6칸 놓아 주세요', () => roads.size, 6, 60], ['길 옆에 작은 집을 3채 지어 주세요', () => n('house'), 3, 120], ['식빵 가게가 필요해요', () => n('bakery'), 1, 100], ['공원에서 놀고 싶어요', () => n('park'), 1, 100], ['가게 위에 뜬 코인을 3번 모아 봐요', () => S.got || 0, 3, 100], ['🧱 내 건물을 직접 만들어 지어 봐요', () => n('my'), 1, 200], ['주민을 30명으로 늘려 주세요', () => st.pop, 30, 200], ['소방서를 지어 주세요', () => n('fire'), 1, 200], ['나무나 꽃밭을 8개 심어 주세요', () => n('tree') + n('flower'), 8, 150], ['건물 하나를 더 크게 지어 봐요', () => S.ups, 1, 200], ['🚶 내려가서 도시를 걸어 봐요', () => S.walked, 1, 150], ['주민을 80명으로 늘려 주세요', () => st.pop, 80, 300], ['땅을 한 번 넓혀 주세요', () => S.land, 1, 300], ['학교에 가고 싶어요', () => n('school'), 1, 400], ['칙칙폭폭 기차역을 지어 주세요', () => n('station'), 1, 500], ['행복을 85까지 올려 주세요', () => st.pop >= 80 ? st.happy : 0, 85, 400], ['구름 아파트를 지어 주세요', () => n('apt'), 1, 500], ['놀이공원에 가고 싶어요!', () => n('fair'), 1, 700], ['공항을 지어 비행기를 띄워요', () => n('airport'), 1, 900], ['주민을 300명으로 늘려 주세요', () => st.pop, 300, 1000], ['로켓 기지를 지어 우주로!', () => n('rocket'), 1, 2000]
];
const EASYM = [['작은 집을 지어 볼까요?', () => n('house'), 1], ['길을 4칸 놓아 볼까요?', () => roads.size, 4], ['나무를 3그루 심어 볼까요?', () => n('tree'), 3], ['식빵 가게를 지어 볼까요?', () => n('bakery'), 1], ['오리 연못을 만들어 볼까요?', () => n('pond'), 1], ['소방서를 지어 볼까요?', () => n('fire'), 1], ['꽃밭을 3개 만들어 볼까요?', () => n('flower'), 3], ['내 건물을 만들어 볼까요?', () => n('my'), 1], ['내려가서 걸어 볼까요?', () => S.walked, 1], ['기차역을 지어 볼까요?', () => n('station'), 1], ['놀이공원을 지어 볼까요?', () => n('fair'), 1], ['학교를 지어 볼까요?', () => n('school'), 1], ['공항을 지어 볼까요?', () => n('airport'), 1], ['보라 성을 지어 볼까요?', () => n('castle'), 1], ['로켓 기지를 지어 볼까요?', () => n('rocket'), 1]];
const missions = () => S.easy ? EASYM : MIS;
function curMission() { const L = missions(); if (S.mis < L.length) return L[S.mis]; const k = S.mis - L.length + 1, base = S.easy ? [`건물을 ${k * 5 + 15}개로 늘려 볼까요?`, () => st.total, k * 5 + 15] : [`주민을 ${300 + k * 60}명으로 늘려 주세요`, () => st.pop, 300 + k * 60, 800]; return base; }
let misWait = 0;
function checkMission() { if (S.demo || misWait || state === 'home') return; const m = curMission(); if (m[1]() < m[2]) return; misWait = 1; setTimeout(() => { misWait = 0; if (!S || S.demo) return; S.mis++; S.star += 1; if (m[3] && !S.easy) S.coin += m[3]; SFX.level(); toast(S.easy ? '참 잘했어요! 별을 하나 받았어요' : `부탁을 들어줬어요! 🪙${m[3]}`); hud(); const nx = curMission(); if (S.easy) setTimeout(() => { if (state === 'play' && !busy) speak(nx[0]); }, 3400); save(); checkMission(); }, 1500); }
function checkLevel() {
  if (S.demo || S.easy) return; let l = 1; while (l < LVS.length && st.pop >= LVS[l]) l++; if (l <= S.lvl) return; const from = S.lvl; S.lvl = l; const gift = 100 * l; S.coin += gift; const list = B.filter(b => b.lv > from && b.lv <= l);
  const show = () => { if (state !== 'play' || busy) return setTimeout(show, 700); busy = true; SFX.level(); openModal(el('h2', { textContent: `🎉 도시가 ${l}단계가 되었어요!` }), el('p', { textContent: `선물로 🪙${gift}을 받았어요.` + (list.length ? ' 새 건물도 열렸어요!' : '') }), el('div', { className: 'news' }, ...list.map(b => el('div', {}, el('img', { src: thumb(b.id), alt: '' }), b.name))), el('div', { className: 'row' }, el('button', { className: 'btn go', textContent: '좋아요!', onclick: closeModal }))); }; setTimeout(show, 2200);
}

// ================= 화면 글자와 단추 =================
let shownPop = 0;
function hud() {
  if (S.demo || state === 'home') return; const m = curMission(), v = m[1]();
  $('c-coin').firstElementChild.textContent = S.easy ? '⭐' : '🪙'; $('v-coin').textContent = Math.floor(S.easy ? S.star : S.coin).toLocaleString(); $('v-pop').textContent = st.pop.toLocaleString(); $('v-happy').textContent = st.happy; $('v-face').textContent = st.happy > 80 ? '😄' : st.happy > 60 ? '🙂' : '😟'; $('c-lv').hidden = S.easy; $('v-lv').textContent = S.lvl + '단계'; const a = LVS[S.lvl - 1], b = LVS[S.lvl] || a + 1; $('v-xp').style.width = clamp((st.pop - a) / (b - a), 0, 1) * 100 + '%'; $('m-text').textContent = m[0]; $('m-bar').style.width = clamp(v / m[2], 0, 1) * 100 + '%'; $('b-sky').textContent = skies[S.sky];
  document.querySelectorAll('#tray .item[data-cost]').forEach(e => e.classList.toggle('poor', !canPay(+e.dataset.cost)));
}
function tabs() {
  const t = $('tabs'); t.replaceChildren(...CATS.map(c => { const b = el('button', { className: 'tab' + (cat === c.id ? ' on' : ''), onclick: () => { SFX.tap(); if (ghost) endGhost(); setTool(null); closeCard(); if (c.id === 'road') { const off = cat === 'road'; openTray(null); if (!off) { cat = 'road'; setTool('road'); tabs(); } } else openTray(cat === c.id ? null : c.id); speak(cat ? c.name : ''); } }, el('i', { textContent: c.ic }), c.name); return b; }),
    el('button', { className: 'tab del' + (tool === 'del' ? ' on' : ''), onclick: () => { SFX.tap(); if (ghost) endGhost(); const on = tool !== 'del'; openTray(null); setTool(on ? 'del' : null); tabs(); } }, el('i', { textContent: '🧹' }), '치우기'), el('button', { className: 'tab walk', onclick: startWalk }, el('i', { textContent: '🚶' }), '걷기'));
}
const HINT = { road: '땅을 손가락으로 쓱 그어서 길을 놓아요. 두 손가락으로 화면을 움직여요.', del: '치우고 싶은 길이나 건물을 눌러요.', tree: '나무를 심을 곳을 콕콕 눌러요.', flower: '꽃밭을 만들 곳을 콕콕 눌러요.' };
function setTool(t) { tool = t; const h = HINT[t]; $('hint').hidden = !h; $('hint').textContent = h || ''; if (h) speak(h.split('.')[0]); }
function openTray(c) {
  cat = c; tabs(); const t = $('tray'); t.hidden = !c; if (!c) return; t.scrollLeft = 0;
  if (c === 'my') { t.replaceChildren(el('button', { className: 'item', onclick: () => openEditor(-1) }, el('div', { className: 'plus', textContent: '＋' }), '새로 만들기'), ...S.designs.map((d, i) => { const w = el('div', { className: 'item' }); w.dataset.cost = DEF.my.cost; w.append(el('button', { onclick: () => beginGhost('my', { d }) }, el('img', { src: thumb('my', d), alt: '내 건물 ' + (i + 1) }), el('span', { textContent: '내 건물 ' + (i + 1) }), el('em', { textContent: S.easy ? '짓기' : '🪙60' })), el('button', { className: 'x', textContent: '✏️', ariaLabel: '고치기', onclick: () => openEditor(i) })); return w; })); hud(); return; }
  t.replaceChildren(...B.filter(b => b.cat === c).map(b => { const lock = !S.easy && b.lv > S.lvl, e = el('button', { className: 'item' + (lock ? ' lock' : ''), onclick: () => { if (lock) return toast(`도시가 ${b.lv}단계가 되면 지을 수 있어요`); SFX.tap(); if (b.quick) { t.hidden = true; setTool(b.id); } else { setTool(null); beginGhost(b.id); speak(b.name); } } }, el('img', { src: thumb(b.id), alt: '' }), el('span', { textContent: b.name }), el('em', { textContent: lock ? `🔒 ${b.lv}단계` : S.easy ? '' : `🪙${b.cost.toLocaleString()}` })); if (!lock) e.dataset.cost = b.cost; return e; })); hud();
}
// 작은 그림 (건물 고르는 칸)
let TR = null, TS, TC; const thumbs = new Map();
function thumb(id, d) {
  const key = id + (d || ''); if (thumbs.has(key)) return thumbs.get(key);
  if (!TR) { TR = new THREE.WebGLRenderer({ antialias: true, alpha: true }); TR.setSize(168, 168, false); TS = new THREE.Scene(); TS.add(new THREE.HemisphereLight(0xffffff, 0xa9b59a, 2.1)); const l = new THREE.DirectionalLight(0xfff2da, 2.4); l.position.set(3, 6, 5); TS.add(l); TC = new THREE.PerspectiveCamera(24, 1, .1, 100); }
  const g = buildGeo(id, 1, 0, d), m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })), h = g.userData.h, w = (DEF[id].s) * 4, r = Math.hypot(w * .74, h * .55) + .3, e = r / Math.sin(12 * Math.PI / 180) * .92; TS.add(m); TC.position.set(e * .5, h / 2 + e * .5, e * .72); TC.lookAt(0, h / 2 - .1, 0); TR.render(TS, TC); const u = TR.domElement.toDataURL(); TS.remove(m); g.dispose(); m.material.dispose(); thumbs.set(key, u); return u;
}
function cityInfo() {
  busy = true; openModal(el('h2', { textContent: `행복 ${st.happy}` }), el('p', { textContent: S.easy ? '주민들이 무엇을 좋아하는지 볼까요?' : '모자란 것을 채우면 행복이 오르고 세금도 많이 들어와요.' }), el('div', { className: 'need' }, ...st.need.flatMap(q => { const s = el('span'); s.style.width = q[2] * 100 + '%'; if (q[2] < .6) s.style.background = 'var(--red)'; return [el('span', { textContent: q[1] + ' ' + q[0] }), el('span', { className: 'bar' }, s)]; })), el('p', { textContent: S.q ? `지금까지 문제 ${S.q}개 중 ${S.q1}개를 한 번에 맞혔어요.` : '' }), el('div', { className: 'row' }, el('button', { className: 'btn go', textContent: '닫기', onclick: closeModal })));
}
function settings() {
  busy = true; const opt = (list, cur, f) => el('div', {}, ...list.map(([v, t]) => el('button', { className: 'btn small' + (v === cur ? ' on' : ''), textContent: t, onclick: () => { f(v); hud(); settings(); } }))); let sure = false;
  const reset = el('button', { className: 'btn small', textContent: '처음부터 다시', onclick: () => { if (!sure) { sure = true; reset.textContent = '정말요? 도시가 사라져요'; reset.className = 'btn small warn'; return; } const k = S.kid; store.del(KEY(k)); S = null; closeModal(); start(k); } });
  openModal(el('h2', { textContent: '설정' }), el('div', { className: 'set' }, '소리', opt([[true, '켜기'], [false, '끄기']], Quiz.sound, v => { Quiz.sound = v; conf.sound = v; store.set('blockcity.conf', JSON.stringify(conf)); if (!v) Quiz.stop(); }), '문제', opt([['k6', '6살'], ['k7', '7살'], ['g6', '초등 6학년']], S.qlv, v => { S.qlv = v; }), '놀이 방법', opt([[true, '마음대로 짓기'], [false, '코인 모으기']], S.easy, v => { if (v !== S.easy) { S.easy = v; S.mis = 0; changed(); openTray(null); } })), el('div', { className: 'row' }, reset, el('button', { className: 'btn small', textContent: '🏠 처음 화면', onclick: () => { closeModal(); save(); goHome(); } }), el('button', { className: 'btn small go', textContent: '닫기', onclick: closeModal })));
}

// ================= 말풍선과 코인 =================
const LINES = ['오늘도 좋은 하루!', '우리 도시 참 예쁘다', '산책하기 좋은 날이야', '점심은 뭐 먹지?', '안녕하세요!', '새가 날아간다!', '블록 쌓기 재미있어'];
let talks = []; function talk(p, text) { if (talks.length > 3 || talks.some(q => q.p === p)) return; const e = el('div', { className: 'bub', textContent: text }); $('bubbles').append(e); p.talk = 3; talks.push({ p, e, l: 3 }); }
const signTex = (txt, bg) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = bg; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.font = '70px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const signs = [], sMat = { coin: new THREE.SpriteMaterial({ map: signTex('🪙', '#ffe28a'), depthTest: false, fog: false }), star: new THREE.SpriteMaterial({ map: signTex('⭐', '#ffe9f2'), depthTest: false, fog: false }), road: new THREE.SpriteMaterial({ map: signTex('🚧', '#ffd9d2'), depthTest: false, fog: false }) };
let signList = [];
function moveSigns(t) {
  signList = []; if (state === 'play') for (const b of S.b) { const d = DEF[b.id]; if (d.cat === 'shop' && b._ok && b.t >= payT()) signList.push([b, 'coin']); else if (!b._ok) signList.push([b, 'road']); }
  while (signs.length < signList.length) { const s = new THREE.Sprite(sMat.coin); s.renderOrder = 9; scene.add(s); signs.push(s); } const sc = clamp(view.dist * .045, 1.3, 4);
  signs.forEach((s, i) => { const q = signList[i]; s.visible = !!q; if (!q) return; s.material = sMat[q[1] === 'coin' && S.easy ? 'star' : q[1]]; const [x, z] = center(q[0]); s.position.set(x, geoOf(q[0]).userData.h + 1.2 + sc * .4 + Math.sin(t * 3 + i) * .15, z); s.scale.setScalar(sc); });
}
const payT = () => S.easy ? 70 : 30;
function collect(b) { b.t = 0; S.got = (S.got || 0) + 1; const v = S.easy ? 1 : Math.max(1, Math.round(DEF[b.id].pay * mul(b.lv) * (.5 + st.happy / 200))); if (S.easy) S.star += v; else S.coin += v; SFX.coin(); const [x, z] = center(b), p = scr(x, geoOf(b).userData.h + 1, z), e = el('div', { className: 'pop', textContent: '+' + v }); $('bubbles').append(e); const an = e.animate([{ transform: `translate(${p[0] - 14}px,${p[1] - 20}px)`, opacity: 1 }, { transform: `translate(${p[0] - 14}px,${p[1] - 90}px)`, opacity: 0 }], 900); an.onfinish = () => e.remove(); hud(); checkMission(); }
let tick = 0, tax = 0, chat = 6;
function economy(dt) {
  if (S.demo) return; for (const b of S.b) if (DEF[b.id].cat === 'shop' && b._ok) b.t += dt; tick += dt; if (tick > 1) { tick = 0; tax++; if (tax >= 10) { tax = 0; if (!S.easy) S.coin += Math.floor(st.pop * .25 * st.happy / 100); } hud(); }
  chat -= dt; if (chat < 0 && people.length && !busy) { chat = rnd(7, 13); const low = st.need.filter(q => q[2] < .7), vis = people.filter(p => { if (p.px === undefined) return false; const q = scr(p.px, 1, p.pz); return q[2] && q[0] > 90 && q[0] < innerWidth - 90 && q[1] > 130 && q[1] < innerHeight - 170; }); if (vis.length) talk(pick(vis), low.length && Math.random() < .6 ? pick(low)[3] : pick(LINES)); }
}

// ================= 손가락과 마우스 =================
const ptr = new Map(); let gest = null, moved = 0, lastTile = null;
const tiles = (a, b) => { const out = []; let [x, z] = a; while (x !== b[0] || z !== b[1]) { if (Math.abs(b[0] - x) >= Math.abs(b[1] - z)) x += Math.sign(b[0] - x); else z += Math.sign(b[1] - z); out.push([x, z]); } return out; };
cv.addEventListener('pointerdown', e => {
  try { cv.setPointerCapture(e.pointerId); } catch { /* 이미 떨어진 손가락 */ } ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, b: e.button }); if (ptr.size === 1) moved = 0; else { moved = 99; gest = null; lastTile = null; }
  if (state === 'walk') { look = e.pointerId; return; } if (state === 'play' && ptr.size === 1 && e.button === 0 && tool === 'road') { lastTile = tileAt(e.clientX, e.clientY); }
  if (ghost && ptr.size === 1) { const t = tileAt(e.clientX, e.clientY), s = DEF[ghost.id].s; ghost.drag = t && t[0] >= ghost.x && t[0] < ghost.x + s && t[1] >= ghost.z && t[1] < ghost.z + s ? [t[0] - ghost.x, t[1] - ghost.z] : null; }
});
cv.addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; const before = ptr.size === 1 ? floorAt(p.x, p.y) : null; p.x = e.clientX; p.y = e.clientY; moved = Math.max(moved, Math.hypot(p.x - p.x0, p.y - p.y0)); if (state === 'home' || moved < 7) return;
  if (state === 'walk') { player.yaw -= dx * .006; player.pitch = clamp(player.pitch + dy * .004, .02, 1.1); return; }
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], g = { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(a.y - b.y, a.x - b.x), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; if (gest) { let da = g.a - gest.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; if (state === 'edit') { ed.dist = clamp(ed.dist * gest.d / g.d, 6, 26); ed.yaw += da; } else { view.wdist *= gest.d / g.d; view.dist = view.wdist; view.wyaw += da; view.yaw = view.wyaw; pan(g.x - gest.x, g.y - gest.y); } } gest = g; return; }
  if (ptr.size > 2) return; if (state === 'edit') { ed.yaw -= dx * .008; ed.pitch = clamp(ed.pitch + dy * .006, -.1, 1.45); return; }
  if (p.b === 2) { view.wyaw -= dx * .006; view.pitch = clamp(view.pitch + dy * .004, .28, 1.4); return; }
  if (tool === 'road' && p.b === 0) { const t = tileAt(p.x, p.y); if (t && lastTile) { paintRoad(...lastTile); for (const q of tiles(lastTile, t)) paintRoad(...q); } if (t) lastTile = t; return; }
  if (ghost && ghost.drag) { const t = tileAt(p.x, p.y); if (t && (t[0] - ghost.drag[0] !== ghost.x || t[1] - ghost.drag[1] !== ghost.z)) { moveGhost(t[0] - ghost.drag[0], t[1] - ghost.drag[1]); SFX.tap(); } return; }
  const now = floorAt(p.x, p.y); if (before && now && Math.hypot(before[0] - now[0], before[1] - now[1]) < 20) { view.wx += before[0] - now[0]; view.wz += before[1] - now[1]; view.x = view.wx; view.z = view.wz; }
});
function pan(dx, dy) { const k = view.dist * .0011, s = Math.sin(view.yaw), c = Math.cos(view.yaw); view.wx -= (dx * c + dy * s) * k; view.wz -= (-dx * s + dy * c) * k; }
function up(e) {
  const p = ptr.get(e.pointerId); if (!p) return; ptr.delete(e.pointerId); if (ptr.size < 2) gest = null; if (state === 'walk') { if (moved < 7) greet(p.x, p.y); return; } if (moved >= 7 || e.type === 'pointercancel' || ptr.size || p.b === 2) return; if (state === 'edit') return edTap(p.x, p.y); if (state === 'play') tap(p.x, p.y);
}
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); if (state === 'edit') ed.dist = clamp(ed.dist * (1 + e.deltaY * .001), 6, 26); else view.wdist *= 1 + clamp(e.deltaY, -200, 200) * .0012; }, { passive: false });
function nearPerson(px, py) { let best = null, bd = 34; for (const p of people) { if (p.px === undefined) continue; const q = scr(p.px, .8, p.pz), d = Math.hypot(q[0] - px, q[1] - py); if (q[2] && d < bd) { bd = d; best = p; } } return best; }
function tap(px, py) {
  if (busy) return; const t = tileAt(px, py);
  if (ghost) { if (t) { const s = DEF[ghost.id].s; moveGhost(t[0] - (s > 1 ? 1 : 0), t[1] - (s > 1 ? 1 : 0)); SFX.tap(); } return; } if (tool === 'road') { if (t) { if (!open(...t)) landCard(); else paintRoad(...t); } return; } if (tool && DEF[tool]) { if (t) quickPut(...t); return; }
  if (tool === 'del') { const b = buildingAt(px, py); if (b) removeAt(b.x, b.z); else if (t) removeAt(...t); return; }
  for (let i = 0; i < signList.length; i++) { const s = signs[i], q = scr(s.position.x, s.position.y, s.position.z); if (Math.hypot(q[0] - px, q[1] - py) < 34) { if (signList[i][1] === 'coin') collect(signList[i][0]); else toast('옆에 길을 놓아 주면 주민이 와요!'); return; } }
  const who = nearPerson(px, py); if (who) { SFX.tap(); talk(who, pick(LINES)); return; } const b = buildingAt(px, py); if (b) { if (DEF[b.id].cat === 'shop' && b._ok && b.t >= payT()) return collect(b); SFX.tap(); openCard(b); return; } if (t && !open(...t)) return landCard(); if (!$('card').hidden) closeCard(); else if (cat) openTray(null);
}

// ================= 도시 걸어 다니기 =================
const player = { on: false, x: 0, y: 0, z: 0, vy: 0, yaw: 0, pitch: .32, face: 0, car: false, sp: 0, ph: 0 }, joy = { x: 0, y: 0, id: null }, keys = {}; let look = null, hero = null, myCar = null;
function makeHero(k) { const g = new THREE.Group(), c = KIDS[k].c, hair = 0x3a2a1e; const body = mesh(boxG([0, .36, 0, .4, .44, .26, c[0]], [-.26, .4, 0, .11, .38, .16, c[0]], [.26, .4, 0, .11, .38, .16, c[0]], [0, .8, 0, .42, .38, .38, SKIN], [-.1, .96, .195, .06, .09, .02, C.black], [.1, .96, .195, .06, .09, .02, C.black], [0, 1.14, 0, .46, .14, .42, hair], [0, .86, -.2, .46, .3, .08, hair], ...(k === 'siwoo' ? [[0, 1.2, 0, .5, .16, .46, c[1]], [0, 1.2, .3, .4, .06, .22, c[1]]] : k === 'yeonwoo' ? [[0, 1.28, 0, .12, .3, .12, C.yellow], [0, 1.37, 0, .34, .12, .12, C.yellow]] : [[-.16, 1.26, .05, .2, .18, .12, C.pink], [.16, 1.26, .05, .2, .18, .12, C.pink], [0, 1.28, .05, .12, .12, .14, C.red], [-.26, .7, -.1, .1, .4, .12, hair], [.26, .7, -.1, .1, .4, .12, hair]]))); const lg = boxG([0, -.36, 0, .16, .36, .18, 0x3d4b6e]), l1 = mesh(lg), l2 = mesh(lg); l1.position.set(-.1, .37, 0); l2.position.set(.1, .37, 0); g.add(body, l1, l2); g.userData = { l1, l2 }; return g; }
function startWalk() {
  if (busy) return; SFX.tap(); if (ghost) endGhost(); openTray(null); setTool(null); closeCard(); state = 'walk'; save(); const k = nearRoad({ x: (view.x + HALF) / T, z: (view.z + HALF) / T });
  let x = view.x, z = view.z; let yaw = view.yaw + Math.PI; if (k !== null) { const rx = k % N, rz = k / N | 0; x = wx(rx); z = wx(rz); let len = -1; for (let d = 0; d < 4; d++) { let q = 0; while (isRoad(rx + DX[d] * (q + 1), rz + DZ[d] * (q + 1))) q++; if (q > len) { len = q; yaw = Math.atan2(DX[d], DZ[d]); } } } /* 길이 길게 뻗은 쪽을 보고 시작 */ else { let q = 0; while (solid(x, .6, z) && q++ < 60) { x += 1; z += .6; } } Object.assign(player, { on: true, x, z, y: 0, vy: 0, yaw, pitch: .32, car: false, face: yaw, sp: 0 });
  if (hero) scene.remove(hero); hero = makeHero(S.kid); scene.add(hero); if (!myCar) { myCar = new THREE.Group(); const c = mesh(boxG([0, .16, 0, .96, .36, 1.8, 0xffffff], [0, .5, .35, .8, .2, .06, 0x9fd8f2], [0, .5, -.7, .8, .3, .1, C.black], ...wheels.map(w => [w[0] * 1.15, 0, w[2] * 1.15, .18, .38, .4, C.black]), [-.28, .3, .9, .18, .13, .04, C.lamp, 1], [.28, .3, .9, .18, .13, .04, C.lamp, 1])); myCar.add(c); scene.add(myCar); } myCar.visible = false;
  $('hud').hidden = true; $('walk').hidden = false; $('w-car').textContent = '🚗'; if (!S.walked) toast('왼쪽 동그라미로 걷고, 화면을 밀어 둘러봐요'); S.walked = 1;
}
function endWalk() { state = 'play'; player.on = false; hero.visible = false; myCar.visible = false; view.wx = view.x = player.x; view.wz = view.z = player.z; view.wdist = 40; view.dist = 14; view.wyaw = view.yaw = player.yaw - Math.PI; $('walk').hidden = true; $('hud').hidden = false; cam.near = .3; cam.updateProjectionMatrix(); hud(); checkMission(); save(); }
const hit = (x, y, z, r, h) => { for (let q = y + .08; q < y + h; q += .4) for (const [a, b] of [[r, r], [r, -r], [-r, r], [-r, -r]]) if (solid(x + a, q, z + b)) return true; return solid(x + r, y + h, z) || solid(x - r, y + h, z); };
function walk(dt, t) {
  const p = player; let jx = joy.x, jy = joy.y; if (keys.KeyW || keys.ArrowUp) jy = -1; if (keys.KeyS || keys.ArrowDown) jy = 1; if (keys.KeyA || keys.ArrowLeft) jx = -1; if (keys.KeyD || keys.ArrowRight) jx = 1; const l = Math.hypot(jx, jy), max = p.car ? 11 : 4.6, r = p.car ? .5 : .24, h = 1.1;
  if (l > .12) { const a = Math.atan2(-jx, -jy) + p.yaw; let da = a - p.face; da = Math.atan2(Math.sin(da), Math.cos(da)); p.face += da * Math.min(1, dt * (p.car ? 4 : 12)); if (jy < .3) { let q = p.face - p.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); p.yaw += q * dt * (p.car ? 1.6 : .7); } } p.sp += (Math.min(1, l) * (l > .12 ? max : 0) - p.sp) * Math.min(1, dt * (p.car ? 2.2 : 9));
  const mx = Math.sin(p.face) * p.sp * dt, mz = Math.cos(p.face) * p.sp * dt, lim = HALF + 6; let bump = false;
  for (const [ax, az] of [[mx, 0], [0, mz]]) { const nx = clamp(p.x + ax, -lim, lim), nz = clamp(p.z + az, -lim, lim); if (!hit(nx, p.y, nz, r, h)) { p.x = nx; p.z = nz; } else if (!p.car && p.vy <= .1 && !hit(nx, p.y + .53, nz, r, h)) { p.x = nx; p.z = nz; p.y += .53; } else if (ax || az) bump = true; } if (bump && p.car) p.sp *= .5;
  p.vy -= 17 * dt; const ny = p.y + p.vy * dt; p.ground = false; if (p.vy <= 0 && (ny <= 0 || hit(p.x, ny, p.z, r * .8, .2))) { p.vy = 0; p.ground = true; if (ny <= 0) p.y = 0; } else if (p.vy > 0 && hit(p.x, ny, p.z, r, h)) p.vy = 0; else p.y = ny;
  if (keys.Space) jump(); p.ph += p.sp * dt * 3; const base = p.y + (p.y === 0 && isRoad(Math.floor((p.x + HALF) / T), Math.floor((p.z + HALF) / T)) ? .1 : 0); hero.position.set(p.x, base + (p.car ? .25 : 0), p.z); hero.rotation.y = p.face; const sw = p.car ? 0 : Math.sin(p.ph) * Math.min(1, p.sp) * .7; hero.userData.l1.rotation.x = p.car ? -1.4 : sw; hero.userData.l2.rotation.x = p.car ? -1.4 : -sw; myCar.visible = p.car; if (p.car) { myCar.position.set(p.x, base, p.z); myCar.rotation.y = p.face; }
  // 뒤따라오는 카메라: 건물에 가리면 가까이 당긴다
  const want = p.car ? 8 : 6, cp = Math.cos(p.pitch), sp = Math.sin(p.pitch), hx = -Math.sin(p.yaw) * cp, hz = -Math.cos(p.yaw) * cp, oy = p.y + 1.35; let d = .6; while (d < want && !solid(p.x + hx * (d + .4), oy + sp * (d + .4), p.z + hz * (d + .4))) d += .2; p.cd = (p.cd || want) + (d - (p.cd || want)) * Math.min(1, dt * (d < (p.cd || want) ? 20 : 3)); cam.near = .1; cam.updateProjectionMatrix(); cam.position.set(p.x + hx * p.cd, oy + sp * p.cd, p.z + hz * p.cd); cam.lookAt(p.x, oy, p.z); hero.visible = p.cd > 1.1; view.x = p.x; view.z = p.z; lightAt(p.x + Math.sin(p.yaw) * 12, p.z + Math.cos(p.yaw) * 12, 32);
  for (const q of people) if (q.px !== undefined && !(q.met > t) && Math.hypot(q.px - p.x, q.pz - p.z) < 2.4) { q.met = t + 25; talk(q, pick(['안녕하세요!', `${KIDS[S.kid].name} 시장님이다!`, '도시가 정말 멋져요!', '반가워요!'])); }
}
function jump() { if (player.ground) { player.vy = 7.2; player.ground = false; SFX.jump(); } }
function greet(px, py) { const w = nearPerson(px, py); if (w) talk(w, pick(LINES)); }
$('w-exit').onclick = endWalk; $('w-jump').addEventListener('pointerdown', e => { e.preventDefault(); player.car ? SFX.horn() : jump(); }); $('w-car').onclick = () => { player.car = !player.car; if (player.car && hit(player.x, player.y, player.z, .5, 1.1)) { player.car = false; return toast('넓은 곳에서 탈 수 있어요'); } $('w-car').textContent = player.car ? '🚶' : '🚗'; $('w-jump').textContent = player.car ? '빵빵' : '점프'; SFX.horn(); };
{ const s = $('stick'), k = s.firstElementChild, mv = e => { if (e.pointerId !== joy.id) return; const r = s.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 52, y = (e.clientY - r.top - r.height / 2) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; k.style.transform = `translate(${x * 42}px,${y * 42}px)`; }, off = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; k.style.transform = ''; }; s.addEventListener('pointerdown', e => { joy.id = e.pointerId; s.setPointerCapture(e.pointerId); mv(e); }); s.addEventListener('pointermove', mv); s.addEventListener('pointerup', off); s.addEventListener('pointercancel', off); }
addEventListener('keydown', e => { keys[e.code] = true; if (state === 'walk' && (e.code === 'Space' || e.code.startsWith('Arrow'))) e.preventDefault(); if (e.code === 'Escape' && !busy) { if (state === 'walk') endWalk(); else if (ghost) endGhost(); else if (state === 'play') { setTool(null); openTray(null); closeCard(); } } if (e.code === 'KeyR' && ghost) $('p-rot').click(); }); addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

// ================= 내 건물 만들기 =================
const ed = { v: null, i: -1, tool: 'add', c: 4, mir: false, undo: [], yaw: .6, pitch: .5, dist: 13, tpl: 0 }, eScene = new THREE.Scene(), eCam = new THREE.PerspectiveCamera(40, 1, .1, 100); eScene.background = new THREE.Color(0xbfe9fb); { eScene.add(new THREE.HemisphereLight(0xffffff, 0x9fb08a, 1.9)); const l = new THREE.DirectionalLight(0xfff2da, 2.3); l.position.set(5, 9, 7); eScene.add(l); const g = new Geo(); for (let z = 0; z < ED.d; z++) for (let x = 0; x < ED.w; x++) g.box((x - ED.w / 2 + .5) * VS, -.2, (z - ED.d / 2 + .5) * VS, VS, .2, VS, (x + z) % 2 ? 0x9bdb68 : 0x86c955); g.box(0, -.7, 0, 4.4, .5, 4.4, 0xb98452); g.box(0, -.19, 2.6, 1, .1, .6, 0xd7dade); eScene.add(new THREE.Mesh(g.build(), mat)); } let eMesh = null;
function edCam() { eCam.aspect = innerWidth / innerHeight; eCam.setViewOffset(innerWidth, innerHeight, 0, 50, innerWidth, innerHeight); eCam.updateProjectionMatrix(); }
function openEditor(i) {
  if (i < 0 && S.designs.length >= 12) return toast('내 건물은 12개까지예요. 연필을 눌러 고쳐 보세요!'); if (ghost) endGhost(); state = 'edit'; ed.i = i; ed.undo = []; ed.v = i < 0 ? new Vox(ED.w, ED.h, ED.d) : designVox(S.designs[i]); $('hud').hidden = true; $('edit').hidden = false; hideToast(); ed.dist = clamp(13 * 700 / innerHeight, 13, 17); ed.yaw = .6; ed.pitch = .5; edCam(); edDraw(); U.uNight.value = 0; U.uSnow.value = 0; speak('블록을 톡톡 눌러 건물을 쌓아 보세요');
  $('e-pal').replaceChildren(...PAL.map((c, k) => { const b = el('button', { className: k === ed.c ? 'on' : '', ariaLabel: '색 ' + (k + 1), textContent: k === 16 ? '🪟' : k === 17 ? '💡' : '', onclick: () => { ed.c = k; if (ed.tool === 'del') edTool('add'); [...$('e-pal').children].forEach((q, j) => q.classList.toggle('on', j === k)); SFX.tap(); } }); b.style.background = '#' + c.toString(16).padStart(6, '0'); return b; }));
}
function edTool(t) { ed.tool = t; document.querySelectorAll('#e-tools button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); }
function edDraw() { if (eMesh) { eScene.remove(eMesh); eMesh.geometry.dispose(); } eMesh = new THREE.Mesh(City.voxGeo(ed.v).build(), mat); eScene.add(eMesh); $('e-undo').disabled = !ed.undo.length; $('e-ok').disabled = !ed.v.a.some(c => c >= 0); }
const edPush = () => { ed.undo.push(ed.v.a.slice()); if (ed.undo.length > 60) ed.undo.shift(); };
function edPick(px, py) { P2.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); RC.setFromCamera(P2, eCam); const o = RC.ray.origin, d = RC.ray.direction; let last = null; for (let k = 0; k < 40; k += .015) { const x = Math.floor((o.x + d.x * k) / VS + ED.w / 2), y = Math.floor((o.y + d.y * k) / VS), z = Math.floor((o.z + d.z * k) / VS + ED.d / 2); if (last && last[0] === x && last[1] === y && last[2] === z) continue; if (ed.v.get(x, y, z) >= 0) return { hit: [x, y, z], air: last }; if (y < 0 && last && last[1] >= 0) return ed.v.in(x, 0, z) ? { hit: null, air: last } : null; last = [x, y, z]; if (o.y + d.y * k < -1) return null; } return null; }
function edTap(px, py) {
  const q = edPick(px, py); if (!q) return; const cells = [], add = p => { if (p && ed.v.in(...p)) { cells.push(p); if (ed.mir) cells.push([ED.w - 1 - p[0], p[1], p[2]]); } }; add(ed.tool === 'add' ? q.air : q.hit); if (!cells.length) { if (ed.tool === 'add' && q.air && q.air[1] >= ED.h) toast('여기까지 쌓을 수 있어요!'); return; }
  edPush(); for (const p of cells) { if (ed.tool === 'paint' && ed.v.get(...p) < 0) continue; ed.v.set(...p, ed.tool === 'del' ? -1 : PAL[ed.c]); } ed.tool === 'del' ? SFX.del() : SFX.put(); edDraw();
}
const near = c => { if (PAL.includes(c)) return c; const f = [c >> 16, c >> 8 & 255, c & 255]; return PAL.slice(0, 16).reduce((b, q) => { const d = (q >> 16) - f[0], e = (q >> 8 & 255) - f[1], g = (q & 255) - f[2], s = d * d + e * e + g * g; return s < b[1] ? [q, s] : b; }, [PAL[0], 1e9])[0]; };
document.querySelectorAll('#e-tools button').forEach(b => { b.onclick = () => { edTool(b.dataset.t); SFX.tap(); }; });
$('e-undo').onclick = () => { if (ed.undo.length) { ed.v.a = ed.undo.pop(); edDraw(); SFX.tap(); } }; $('e-mir').onclick = () => { ed.mir = !ed.mir; $('e-mir').classList.toggle('on', ed.mir); toast(ed.mir ? '양쪽에 똑같이 쌓여요' : '한쪽만 쌓아요'); };
$('e-tpl').onclick = () => { const list = [['house', 1, 1], ['ice', 1, 0], ['bakery', 1, 0], ['house', 2, 2], ['fire', 1, 0]], m = City.model(...list[ed.tpl++ % list.length]); edPush(); ed.v = new Vox(ED.w, ED.h, ED.d); for (let y = 0; y < ED.h; y++) for (let z = 0; z < 8; z++) for (let x = 0; x < 8; x++) { const c = m.get(x, y, z); if (c >= 0) ed.v.set(x, y, z, near(c)); } edDraw(); SFX.build(); };
function closeEditor() { state = 'play'; $('edit').hidden = true; $('hud').hidden = false; openTray('my'); }
$('e-no').onclick = () => { if (!ed.undo.length) return closeEditor(); busy = true; openModal(el('h2', { textContent: '만들던 건물을 그만둘까요?' }), el('div', { className: 'row' }, el('button', { className: 'btn', textContent: '그만두기', onclick: () => { closeModal(); closeEditor(); } }), el('button', { className: 'btn go', textContent: '계속 만들기', onclick: closeModal }))); };
$('e-ok').onclick = () => { const d = designStr(ed.v); if (ed.i < 0) S.designs.push(d); else S.designs[ed.i] = d; save(); SFX.level(); closeEditor(); beginGhost('my', { d }); toast('멋진 건물이에요! 어디에 지을까요?'); };

// ================= 단추 =================
$('p-no').onclick = () => { endGhost(); if (cat) $('tray').hidden = false; }; $('p-ok').onclick = okGhost; $('p-rot').onclick = () => { if (!ghost) return; ghost.auto = false; ghost.r = (ghost.r + 1) % 4; moveGhost(ghost.x, ghost.z); SFX.tap(); };
$('b-rl').onclick = () => { view.wyaw -= Math.PI / 4; }; $('b-rr').onclick = () => { view.wyaw += Math.PI / 4; }; $('b-zi').onclick = () => { view.wdist *= .75; }; $('b-zo').onclick = () => { view.wdist *= 1.33; };
$('b-sky').onclick = () => { const k = Object.keys(skies); S.sky = k[(k.indexOf(S.sky) + 1) % k.length]; hud(); toast({ auto: '낮과 밤이 저절로 바뀌어요', day: '맑은 낮이에요', night: '반짝반짝 밤이에요', rain: '비가 와요', snow: '눈이 와요!' }[S.sky]); }; $('b-set').onclick = settings; $('c-happy').onclick = $('c-pop').onclick = cityInfo; $('c-coin').onclick = () => toast(S.easy ? '문제를 한 번에 맞히면 별을 받아요' : '가게 위의 코인을 누르고, 주민의 부탁을 들어주면 코인이 생겨요'); $('c-lv').onclick = () => toast(LVS[S.lvl] ? `주민이 ${LVS[S.lvl]}명이 되면 다음 단계예요` : '가장 높은 단계예요!'); $('mission').onclick = () => { SFX.tap(); Quiz.say(curMission()[0]); };

// ================= 처음 화면과 시작 =================
function setWorld() { people = []; cars = []; birds = []; anims = []; for (const q of talks) q.e.remove(); talks = []; roads = new Set(S.roads); refreshOcc(); compute(); drawGround(); drawRoads(); drawBuildings(); crowd(); }
function demoCity() {   // 처음 화면에서 뒤에 보이는 도시
  const s = { ...fresh('siwoo'), demo: true, easy: true, land: 3, roads: [], b: [] }, rs = new Set(), used = new Set(), add = (id, x, z, r, lv = 1, k = 0) => { const q = DEF[id].s; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) if (used.has(x + i + (z + j) * N) || rs.has(x + i + (z + j) * N)) return; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) used.add(x + i + (z + j) * N); s.b.push({ id, x, z, r, lv, k, t: 0 }); };
  for (const l of [5, 9, 14, 18]) for (let i = 4; i < 20; i++) { rs.add(i + l * N); rs.add(l + i * N); }
  add('castle', 11, 12, 2); add('fair', 6, 10, 1); add('station', 16, 6, 3); add('apt', 10, 7, 0, 2); add('apt', 12, 7, 0, 1, 1); add('school', 15, 15, 2); add('hospital', 7, 15, 2); add('soccer', 10, 15, 2); add('rocket', 16, 10, 3); add('airport', 6, 7, 0); add('fountain', 11, 10, 2); add('fountain', 12, 10, 2); add('mill', 3, 8, 1); add('light', 21, 20, 0);
  const mix = ['house', 'villa', 'bakery', 'house', 'toy', 'park', 'ice', 'house', 'book', 'fire', 'pond', 'villa', 'police', 'play', 'tree', 'flower', 'house']; let q = 0; for (let z = 3; z < 21; z++) for (let x = 3; x < 21; x++) { const k = x + z * N; if (rs.has(k) || used.has(k)) continue; const h = hash(x, 5, z), f = [[x, z + 1], [x + 1, z], [x, z - 1], [x - 1, z]].findIndex(p => rs.has(p[0] + p[1] * N)); if (f >= 0) add(h > .8 ? 'tree' : mix[q++ % mix.length], x, z, f, 1 + (h * 7 | 0) % 3, h * 30 | 0); else if (h > .4) add(h > .7 ? 'tree' : 'flower', x, z, 0, 1, h * 30 | 0); }
  s.b.forEach(b => { b.k %= DEF[b.id].vars || 1; if (!DEF[b.id].up) b.lv = 1; }); s.roads = [...rs]; return s;
}
function goHome() { state = 'home'; if (ghost) endGhost(); closeCard(); setTool(null); openTray(null); Quiz.stop(); S = demoCity(); setWorld(); $('hud').hidden = $('walk').hidden = $('edit').hidden = true; $('home').hidden = false; Object.assign(view, { wx: 0, wz: 0, wdist: innerWidth < innerHeight ? 92 : 72, pitch: .55 }); drawKids(); }
function drawKids() { $('kids').replaceChildren(...Object.entries(KIDS).map(([k, d]) => { const o = load(k), b = el('button', { className: 'kid', onclick: () => start(k) }, el('i', { textContent: d.ic }), el('b', { textContent: d.name }), el('small', { textContent: o && o.b.length ? `건물 ${o.b.length}개 · 이어 하기` : d.txt })); const h = c => '#' + c.toString(16).padStart(6, '0'); b.style.setProperty('--k1', h(d.c[0])); b.style.setProperty('--k2', h(d.c[1])); return b; })); }
function start(k) {
  SFX.level(); kid = k; const old = load(k); S = old || fresh(k); if (!old) { for (let i = 10; i < 14; i++) S.roads.push(i + 12 * N); [[8, 9], [15, 8], [14, 15], [9, 15]].forEach(([x, z], i) => S.b.push({ id: 'tree', x, z, r: 0, lv: 1, k: i % 3, t: 0 })); }
  state = 'play'; $('home').hidden = true; $('hud').hidden = false; setWorld(); Object.assign(view, { wx: 0, wz: 2, wdist: innerWidth < innerHeight ? 62 : 46, pitch: .86, wyaw: .6 }); view.yaw %= Math.PI * 2; openTray(null); hud();
  if (old && !S.easy) { const min = Math.min(180, (Date.now() - S.last) / 60000), g = Math.min(600, Math.floor(min * st.pop * .15)); if (g > 5) { S.coin += g; toast(`쉬는 동안 세금이 🪙${g} 모였어요!`); hud(); } } else if (S.easy) toast(old ? '다시 만나서 반가워요!' : '내 섬에 도시를 만들어 봐요!'); if (!S.easy && !old) toast('주민의 부탁을 들어주며 도시를 키워 봐요!'); setTimeout(() => { if (S.easy && state === 'play' && !busy) speak(curMission()[0]); }, 3600); checkLevel(); checkMission(); save();
}

// ================= 계속 그리기 =================
let T0 = 0, tm = 0;
function frame(raw, draw = true) {
  const dt = Math.min(.05, raw); tm += dt; const t = tm;
  if (state === 'edit') { const c = Math.cos(ed.pitch) * ed.dist, y = 2; eCam.position.set(Math.sin(ed.yaw) * c, y + Math.sin(ed.pitch) * ed.dist, Math.cos(ed.yaw) * c); eCam.lookAt(0, y, 0); if (draw) R.render(eScene, eCam); return; }
  if (state === 'home') view.wyaw += dt * .05; if (state === 'walk') walk(dt, t); else moveCam(dt);
  if (!busy || state === 'home') economy(dt); moveCrowd(t, dt); moveBig(t); movePuffs(dt); moveSky(t, dt); for (const e of extras) { e.up(t, dt); e.o.visible = !(e.b._a > 0); }
  for (let i = anims.length - 1; i >= 0; i--) { const b = anims[i]; b._a -= dt; const D = d0(b.id), k = clamp(1 - b._a / D, 0, 1), s = b._a <= 0 ? 1 : k < .75 ? k / .75 * 1.08 : 1.08 - (k - .75) / .25 * .08, [x, z] = center(b); if (b._m) { put(b._m, b._i, x, 0, z, ang(b.r), 1, Math.max(.01, s)); b._m.instanceMatrix.needsUpdate = true; } if (!DEF[b.id].quick && b._a > 0 && Math.random() < dt * 30) burst(x + rnd(-1.5, 1.5), geoOf(b).userData.h * s, z + rnd(-1.5, 1.5), 2, [C.wood, C.white, C.yellow]); if (b._a <= 0) anims.splice(i, 1); }
  if (ghost) ghostMesh.position.y = .15 + Math.sin(t * 4) * .1; moveSigns(t); if (draw) R.render(scene, cam);
  for (let i = talks.length - 1; i >= 0; i--) { const q = talks[i]; q.l -= dt; if (q.l <= 0 || state === 'home') { q.e.remove(); talks.splice(i, 1); continue; } const p = scr(q.p.px, 1.5 * q.p.s + .3, q.p.pz); q.e.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-115%)`; q.e.style.visibility = p[2] ? '' : 'hidden'; }
}
function loop(now) { const raw = (now - T0) / 1000 || 0; T0 = now; if (!window.__bcStop) { frame(raw); watchSpeed(raw); } requestAnimationFrame(loop); }
addEventListener('resize', resize); goHome(); resize(); view.dist = view.wdist; requestAnimationFrame(loop);
window.__bc = { frame, view, player, joy, ed, quality, start, goHome, get S() { return S; }, get st() { return st; }, get state() { return state; }, people: () => people, cars: () => cars, birds: () => birds, beginGhost, moveGhost, okGhost, paintRoad, addBuilding, tap, scr, wx, changed, setWorld, demoCity, info: R.info, solid, hit };
})();
