// 뚝딱 블록섬 : 문제를 풀어 건물을 짓는 3D 도시
(() => {
'use strict';
const { VS, C, Vox, Geo, m, MT, P, pm, paint, buildGeo, B, CATS, ED, PAL, designVox, designStr, hash } = City, { L, U } = CityMat;
const $ = id => document.getElementById(id), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const N = 60, T = 4, HALF = N * T / 2, DEF = Object.fromEntries(B.map(b => [b.id, b])), WS = Worlds.W, WB = Worlds.get, SHIFT = 18;   // SHIFT: 24칸이던 처음 섬을 넓은 땅 가운데로 옮기는 칸 수
for (const b of B) { b.name0 = b.name; b.say0 = b.say; }
DEF.my = { id: 'my', name: '내 건물', cat: 'my', s: 1, cost: 60, lv: 1, pop: 4, fun: 2, say: '내가 만든 건물이에요. 정말 멋져요!' };
const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1];
const KIDS = {
  siwoo: { name: '시우', ic: '🧢', lv: 'g6', easy: false, c: [0x3f82e6, 0x2f4a86], txt: '코인을 모아 도시 키우기' },
  yeonwoo: { name: '연우', ic: '⭐', lv: 'k7', easy: true, c: [0xffb020, 0xb9750c], txt: '마음대로 짓기' },
  rinwoo: { name: '린우', ic: '🎀', lv: 'k6', easy: true, c: [0xf26ea2, 0xb23f70], txt: '마음대로 짓기' }
};
const LVS = [0, 20, 45, 80, 130, 200, 300, 420, 600, 800], LAND = [10, 12, 14, 17, 20, 25, 30], LANDCOST = [0, 400, 1000, 2200, 4000, 7000, 10000], LANDLV = [1, 2, 4, 6, 8, 9, 10];

// ================= 저장 =================
const mem = {};
const store = { get(k) { try { return localStorage.getItem(k) ?? mem[k] ?? null; } catch { return mem[k] ?? null; } }, set(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch { /* 저장이 막힌 곳에서는 켜 있는 동안만 기억 */ } }, del(k) { delete mem[k]; try { localStorage.removeItem(k); } catch { /* 위와 같음 */ } } };
const KEY = k => 'blockcity.v3.' + k, OLD2 = k => 'blockcity.v2.' + k, OLD = k => 'blockcity.v1.' + k;   // v1(섬 하나, 24칸)과 v2(40칸)는 지우지 않고 남겨 둔다
let S = null, kid = null, state = 'home', occ = [], roads = new Set();
const newCity = easy => ({ land: easy ? 1 : 0, roads: [], b: [], step: 0, pop: 0 });
const fresh = k => ({ v: 3, kid: k, coin: 500, star: 0, easy: KIDS[k].easy, qlv: KIDS[k].lv, lvl: 1, mis: 0, walked: 0, ups: 0, designs: [], sky: 'auto', last: Date.now(), q: 0, q1: 0, terr: 'green', cities: {}, ab: {}, sp: [], ...newCity(KIDS[k].easy) });
const packB = l => l.map(b => ({ i: b.id, x: b.x, z: b.z, r: b.r, l: b.lv, k: b.k, t: Math.round(b.t), ...(b.d ? { d: b.d } : {}) })), openB = l => (l || []).filter(b => DEF[b.i]).map(b => ({ id: b.i, x: b.x, z: b.z, r: b.r, lv: b.l, k: b.k, t: b.t || 0, d: b.d }));
const stash = () => { S.cities[S.terr] = { land: S.land, roads: [...roads], b: packB(S.b), step: S.step, pop: st.pop || 0, n: S.b.length }; };
function enter(id) { const c = S.cities[id] || newCity(S.easy); S.terr = id; Object.assign(S, { land: Math.min(c.land || 0, LAND.length - 1), roads: c.roads || [], b: openB(c.b), step: c.step || 0, pop: c.pop || 0 }); if (!S.cities[id]) starter(); }
function save() {
  if (!S || S.demo) return;
  S.last = Date.now(); stash(); const { land, roads: _r, b, step, pop, ...o } = S; store.set(KEY(S.kid), JSON.stringify(o));
}
const moveCity = (c, n, d) => ({ ...c, roads: (c.roads || []).map(q => q % n + d + ((q / n | 0) + d) * N), b: (c.b || []).map(q => ({ ...q, x: q.x + d, z: q.z + d })) });   // n칸 땅의 도시를 d칸씩 옮긴다
function load(k) {
  try {
    let o = JSON.parse(store.get(KEY(k)));
    if (!o && (o = JSON.parse(store.get(OLD2(k)))) && o.v === 2) o = { ...o, v: 3, cities: Object.fromEntries(Object.entries(o.cities || {}).map(([id, c]) => [id, moveCity(c, 40, 10)])) };
    if (!o) { o = JSON.parse(store.get(OLD(k))); if (!o || o.v !== 1) return null; const { land, roads, b, v, ...g } = o; o = { ...g, v: 3, terr: 'green', cities: { green: { ...moveCity({ roads, b }, 24, SHIFT), land, step: 0, pop: 0, n: b.length } } }; }
    const f = { ...fresh(k), ...o }; if (!WB(f.terr)) f.terr = 'green'; return f;
  } catch { return null; }
}
const totalPop = () => { let n = st.pop || 0; for (const k in S.cities) if (k !== S.terr) n += S.cities[k].pop || 0; return n; };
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
  build: () => [0, 1, 2, 3, 4].forEach(i => tone(220 + i * 70, i * 0.09, 0.09, 'square', 0.06)), work: k => { if (k === 'thud') tone(95, 0, .16, 'triangle', .13, 45); else if (k === 'chisel') { tone(1500, 0, .04, 'square', .025, 900); tone(700, .03, .06, 'triangle', .04); } else { tone(330, 0, .05, 'square', .04, 190); tone(150, .02, .08, 'triangle', .07, 90); } }, coin: () => { tone(988, 0, 0.08, 'square', 0.05); tone(1319, 0.07, 0.2, 'square', 0.05); }, right: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.2)),
  wrong: () => { tone(230, 0, 0.18, 'triangle', 0.12, 170); }, level: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.22)), del: () => tone(300, 0, 0.2, 'sawtooth', 0.05, 80), jump: () => tone(300, 0, 0.14, 'triangle', 0.08, 620), horn: () => { tone(392, 0, 0.12, 'square', 0.05); tone(392, 0.16, 0.2, 'square', 0.05); }
};

// ================= 3D 준비 =================
const cv = $('cv'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;
CityMat.init((navigator.deviceMemory || 8) > 3);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, 0.3, 1200); scene.fog = new THREE.Fog(0xbfd6e4, 110, 430);
const hemi = new THREE.HemisphereLight(0xcfe4f5, 0x6f7a5c, .55), sun = new THREE.DirectionalLight(0xffefd6, 3.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035; scene.add(hemi, sun, sun.target);
const mat = CityMat.material(), terrainMat = CityMat.material('TERRAIN'), seaMat = CityMat.material('SEA');
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), COL = new THREE.Color(), EU = new THREE.Euler();
const put = (mesh, i, x, y, z, ry = 0, s = 1, sy = s, rx = 0, rz = 0) => mesh.setMatrixAt(i, M4.compose(V.set(x, y, z), Q.setFromEuler(EU.set(rx, ry, rz, 'YXZ')), SC.set(s, sy, s)));
function inst(geo, n, shadow = true, mt = mat) { const q = new THREE.InstancedMesh(geo, mt, n); q.count = 0; q.castShadow = shadow; q.receiveShadow = shadow; q.frustumCulled = false; q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(q); return q; }
const geo = fn => { const g = new Geo(); fn(g); return g.build(); }, wx = (x, s = 1) => (x + s / 2) * T - HALF;
const canvasTex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---- 하늘 ----
const SUN = new THREE.Vector3(38, 46, 24).normalize(), skyU = { zen: { value: new THREE.Color(0x3f7fc0) }, hor: { value: new THREE.Color(0xc9dfea) }, sunC: { value: new THREE.Color(0xfff1d6) }, sunD: { value: SUN }, night: U.uNight, time: U.uTime, cover: { value: .5 } };
const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p; }', fragmentShader: `
varying vec3 d; uniform vec3 zen, hor, sunC, sunD; uniform float night, time, cover;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
void main() { vec3 q = normalize(d); float y = max(q.y, 0.); vec3 c = mix(hor, zen, pow(y, .45)); float s = max(dot(q, sunD), 0.); c += sunC * (pow(s, 900.) * 6. + pow(s, 12.) * .22) * (1. - night);
  if (q.y > .02) { vec2 u = q.xz / (q.y + .12); float k = smoothstep(1. - cover, 1.15 - cover * .55, fb(u * 1.5 + time * .008)) * smoothstep(.02, .2, q.y); float lit = fb(u * 1.5 + time * .008 + sunD.xz * .18); c = mix(c, mix(vec3(1.), hor * .8, smoothstep(.35, .75, lit)) * mix(1., .13, night), k * .85); vec2 g = floor(q.xz / (q.y + .3) * 90.); c += step(.9965, h(g)) * night * (1. - k) * h(g + 3.); }
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
const dome = new THREE.Mesh(new THREE.SphereGeometry(950, 40, 20), skyMat); dome.frustumCulled = false; dome.renderOrder = -9; scene.add(dome);
{ // 반사에 쓸 하늘: 한 번만 만들어 두고 밝기만 바꾼다
  const s = new THREE.Scene(), dm = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMat), fl = new THREE.Mesh(new THREE.CircleGeometry(49, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x5f6a58 })); fl.position.y = -3; s.add(dm, fl); const g = new THREE.PMREMGenerator(R); scene.environment = g.fromScene(s, 0, .1, 100).texture; g.dispose();
}
// ---- 바다와 섬 ----
const sea = new THREE.Mesh(new Geo().flat(0, 0, 0, 2600, 2600, m(L.WATER)).build(), seaMat); sea.position.y = -1.15; scene.add(sea);
let W = WS[0], TH = Eras.theme.green, landG = null, lava = null; const wm = new Uint8Array(N * N), mm = new Uint8Array(N * N), comp = new Int16Array(N * N);
const shoreT = (() => { const t = new THREE.DataTexture(new Uint8Array(256 * 256), 256, 256, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; U.uShore.value = t; return t; })();
let boatAt = [];
// 지형을 고를 때마다 땅의 높이, 물, 바위를 새로 만든다
function buildTerrain() {
  if (landG) { scene.remove(landG); landG.traverse(q => q.geometry && q.geometry.dispose()); } landG = new THREE.Group(); lava = null;
  // 가운데는 촘촘하게, 먼 곳은 성글게 나눈 그물. 땅이 이어지는 환경은 아주 멀리까지 만든다
  const E = HALF + 42, wide = !W.sea2, ax = []; for (let i = 0; i <= 180; i++) ax.push(-E + i * E / 90); if (wide) for (let d = 1.8 * 1.12, p = E; p < 470; d *= 1.12) { p += d; ax.push(p); ax.unshift(-p); }
  const n = ax.length - 1, g = new Geo(), gm = { ...MT.grass }, dp = W.deep || 0; sea.position.y = -(dp || 1.15);
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = ax[i], z = ax[j], d = W.D(x, z), h = d < -.6 ? W.M(x, z) : 0, q = clamp((d + .7) / 4.6, 0, 1), y = h > 0 ? h : d < -.6 ? -.012 : dp ? -.012 - (dp + 3) * clamp(q + Math.sin(q * 19) * .035 * (1 - q), 0, 1) : -.012 - Math.pow(d + .6, 1.15) * .45; gm.k = dp && !W.dry ? 0 : W.dry ? clamp(1 - Math.max(0, 1 - Math.abs(d + 9) / 7) * (W.wet(x, z) > d - .01 ? 1 : 0), 0, 1) : clamp((d + (W.env === 'coast' ? 6.5 : 2.6)) / 2.2, 0, 1); g.v([x, Math.max(-dp - 6, y), z], [0, 1, 0], x / 2.2, z / 2.2, gm); if (i && j) { const q = j * (n + 1) + i; g.ix.push(q - n - 2, q - 1, q, q - n - 2, q, q - n - 1); } }
  const q = g.build(); q.computeVertexNormals(); const t = new THREE.Mesh(q, terrainMat); t.receiveShadow = true; t.castShadow = true; landG.add(t);
  if (!dp) landG.add(new THREE.Mesh(geo(g => { let c = 0; for (let i = 0; i < 1600 && c < 110; i++) { const a = i * 2.4, r = 20 + (i * 37 % 140), x = Math.cos(a) * r, z = Math.sin(a) * r, d = W.D(x, z); if (d > .9 && d < 3.4) { c++; g.blob(x, -1, z, (.3 + hash(i, 2, 2) * .9) * (W.wet(x, z) > d - .1 ? .5 : 1), MT.rock, 1, .7); } } }), mat));
  // 바다 건너 멀리 보이는 섬들
  const farM = W.dry ? m(L.ROCK, W.id.startsWith('desert') ? 0xb08a5c : 0xb09a70, 14) : m(L.LEAF, 0x4f6a4a, 14); landG.add(new THREE.Mesh(geo(g => { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + hash(i, 3, 3) * .2, r = 330 + hash(i, 4, 4) * 160, x = Math.cos(a) * r, z = Math.sin(a) * r; if (W.D(x, z) > 20) g.blob(x, -6 - dp, z, 26 + hash(i, 5, 5) * 44, farM, 2, .34 + hash(i, 6, 6) * .5, .34); } }), mat));
  boatAt = []; for (let i = 0; i < 400 && boatAt.length < 6; i++) { const a = i * 2.4, r = 40 + (i * 53 % 125), x = Math.cos(a) * r, z = Math.sin(a) * r; if (W.D(x, z) > (W.env === 'river' ? 6 : 11) && Math.hypot(x, z) > (dp ? 70 : 0) && boatAt.every(b => Math.hypot(b[0] - x, b[1] - z) > 45)) boatAt.push([x, z]); }
  if (W.lava) { const [lx, lz] = W.lava, y0 = W.M(lx, lz); landG.add(new THREE.Mesh(geo(g => { const A = m(L.LAMP, 0xff6a1e), B2 = m(L.LAMP, 0xffc25a); g.disc(lx, y0 + 3, lz, 8, 24, A); for (let i = 0; i < 9; i++) g.disc(lx + Math.cos(i * 2.4) * i * .6, y0 + 3.05, lz + Math.sin(i * 2.4) * i * .6, .5 + hash(i, 1, 2) * .7, 9, B2); for (const a0 of [.4, .95, 1.6, 3.6]) { let a = a0, rr = 3; for (let q = 3; q < 16; q += .5) if (W.M(lx + Math.cos(a) * q, lz + Math.sin(a) * q) > W.M(lx + Math.cos(a) * rr, lz + Math.sin(a) * rr)) rr = q; let x = lx + Math.cos(a) * rr, z = lz + Math.sin(a) * rr; for (let i = 0; i < 17; i++) { a += (hash(i, 7, a0 * 10 | 0) - .5) * .5; const nx = x + Math.cos(a) * 1.3, nz = z + Math.sin(a) * 1.3, h = W.M(nx, nz); if (h < 2) break; g.rod([x, W.M(x, z) + .02, z], [nx, h + .02, nz], .6 - i * .022, A, 6).rod([x, W.M(x, z) + .3, z], [nx, h + .3, nz], .3 - i * .012, B2, 5); x = nx; z = nz; } } }), mat)); lava = [lx, y0 + 4, lz]; }
  scene.add(landG);
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) shoreT.image.data[j * 256 + i] = clamp((W.D((i + .5) / 128 * Worlds.R - Worlds.R, (j + .5) / 128 * Worlds.R - Worlds.R) - 1.1) * 6, 0, 255); shoreT.needsUpdate = true;
  U.uGrass.value.set(...W.grass); U.uSand.value.set(...W.sand); U.uRock.value.set(...W.rock); U.uSea1.value.setHex(W.sea[0]).multiplyScalar(.55); U.uSea2.value.setHex(W.sea[1]).multiplyScalar(.5); U.uLand.value.set(W.strata || 0, W.cap || 999, Worlds.R, W.lava ? 1 : 0); SK.zen[0].setHex(W.sky[0]); SK.hor[0].setHex(W.sky[1]);
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { let d = -99, h = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = x * T - HALF + i * 2, b = z * T - HALF + j * 2; d = Math.max(d, W.D(a, b)); h = Math.max(h, W.M(a, b)); } wm[x + z * N] = d > -.55 ? 1 : 0; mm[x + z * N] = h > .25 ? 1 : 0; }
  // 물로 나뉜 땅마다 번호를 붙인다
  comp.fill(-1); let id = 0; for (let k = 0; k < N * N; k++) { if (wm[k] || comp[k] >= 0) continue; const q = [k]; comp[k] = id; while (q.length) { const c = q.pop(), x = c % N, z = c / N | 0; for (let d = 0; d < 4; d++) { const a = x + DX[d], b = z + DZ[d], e = a + b * N; if (a >= 0 && b >= 0 && a < N && b < N && !wm[e] && comp[e] < 0) { comp[e] = id; q.push(e); } } } id++; }
}
// ---- 땅과 길 ----
let forest = [], gridL = null; const CH = 10, NC = N / CH, chunkOf = (x, z) => (x / CH | 0) + (z / CH | 0) * NC, roadCh = Array.from({ length: NC * NC }, () => []);
const half = () => LAND[S.land], open = (x, z) => x >= N / 2 - half() && x < N / 2 + half() && z >= N / 2 - half() && z < N / 2 + half();
function drop(q) { if (q) { scene.remove(q); q.geometry.dispose(); if (q.dispose) q.dispose(); } }
const FT = new Map(), FK = { pine: 1.7, palm: 1.5, cactus: 1.4, boulder: 1.8, bone: 1.5, cypress: 1.5 };
function treeG(k, near) { const key = k + (near ? '+' : ''); if (!FT.has(key)) { const th = City.theme; City.theme = null; P.cheap = !near; FT.set(key, geo(g => typeof k === 'string' ? P[k](g, 0, 0, FK[k]) : P.tree(g, 0, 0, 1.7, k, near && k !== 1 ? 1 : 0))); P.cheap = false; City.theme = th; } return FT.get(key); }
const clumpG = geo(g => { for (const [x, z, k] of [[0, 0, 1], [.9, .3, .7], [-.7, .6, .75], [.1, -.9, .65]]) g.blob(x, .3 * k, z, .62 * k, m(L.LEAF, 0x4a6b36, 3), 0, .9, .3); });
function drawGround() {
  for (const f of forest) { scene.remove(f); f.dispose(); } forest = []; const by = new Map(), hf = half();
  const O = W.sea2 || quality.lv > 1 ? 1 : 16; for (let z = -O; z < N + O; z++) for (let x = -O; x < N + O; x++) {
    const inn = x >= 0 && z >= 0 && x < N && z < N, k = x + z * N; if (!inn && hash(x, 77, z) < .4) continue; if (inn && (wm[k] || occ[k] || roads.has(k)) || open(x, z) && !(inn && mm[k])) continue; const dist = Math.max(Math.abs(x + .5 - N / 2), Math.abs(z + .5 - N / 2)) - hf, cnt = dist < 5 ? 3 : dist < 10 ? 2 : 1;
    for (let i = 0; i < cnt; i++) { const h = hash(x, i + 9, z); if (h < (W.dry ? .72 : W.dense ? .1 : .3)) continue; const px = wx(x) + (hash(x, i, z) - .5) * 3.4, pz = wx(z) + (hash(z, i + 3, x) - .5) * 3.4, y = W.M(px, pz); if (W.D(px, pz) > -1 || y > (W.env === 'mount' ? 24 : 11) || y > 3 && h < .55) continue; const u = hash(x, i + 21, z), kd = W.trees[u < .5 ? 0 : u < .72 ? 1 : u < .87 ? 2 : 3], nr = dist < 3, sh = dist < 7, key = kd + '|' + nr + sh + chunkOf(clamp(x, 0, N - 1), clamp(z, 0, N - 1)); if (!by.has(key)) by.set(key, [kd, nr, sh]); by.get(key).push([px, y, pz, hash(x, i + 5, z) * (dist > 10 ? 1.35 : 1)]); }
  }
  // 아주 먼 숲은 나무 덩어리로
  if (!W.sea2 && !W.dry) { const a = []; for (let i = 0; i < (quality.lv > 1 ? 400 : 1000); i++) { const r = 186 + hash(i, 1, 9) * 150, t = i * 2.39996, x = Math.cos(t) * r, z = Math.sin(t) * r, y = W.M(x, z); if (W.D(x, z) < -6 && y < 30) a.push([x, y, z, hash(i, 2, 9)]); } if (a.length) { const q = new THREE.InstancedMesh(clumpG, mat, a.length); a.forEach(([x, y, z, h], i) => put(q, i, x, y - .6, z, h * 6, 3 + h * 4)); scene.add(q); forest.push(q); } }
  for (const [kd, nr, sh, ...a] of by.values()) { const q = new THREE.InstancedMesh(treeG(kd, nr), mat, a.length); a.forEach(([x, y, z, h], i) => put(q, i, x, y - (y ? .15 : 0), z, h * 6, .75 + h * .6)); q.castShadow = sh; q.receiveShadow = true; q.computeBoundingSphere(); scene.add(q); forest.push(q); }
  drop(gridL); const pts = [], a = -hf * T, b = hf * T; for (let i = a; i <= b; i += T) pts.push(i, .07, a, i, .07, b, a, .07, i, b, .07, i); const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); gridL = new THREE.LineSegments(bg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .28 })); scene.add(gridL);
}
const isRoad = (x, z) => x >= 0 && z >= 0 && x < N && z < N && roads.has(x + z * N);
const glowT = canvasTex(128, 128, g => { const q = g.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, 'rgba(255,205,130,.85)'); q.addColorStop(.4, 'rgba(255,180,95,.32)'); q.addColorStop(1, 'rgba(255,160,70,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }), beamT = canvasTex(64, 128, g => { const q = g.createLinearGradient(0, 128, 0, 0); q.addColorStop(0, 'rgba(255,244,214,.75)'); q.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(22, 128); g.lineTo(42, 128); g.lineTo(62, 0); g.lineTo(2, 0); g.fill(); });
const addM = map => new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false }), poolM = addM(glowT), beamM = addM(beamT), flatG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const lampG0 = geo(g => { g.cyl(0, 0, 0, .06, .045, .16, 8, MT.dark, { nc: 1 }); g.rod([0, .1, 0], [0, 1.45, 0], .024, MT.dark, 6).rod([0, 1.45, 0], [0, 1.55, .5], .018, MT.dark, 5); g.rbox(0, 1.5, .56, .1, .05, .26, .02, MT.dark); g.box(0, 1.488, .56, .07, .012, .2, m(L.LAMP, 0xffcf8a), { nc: 1 }); }), sigG = geo(g => { g.rod([0, 0, 0], [0, 1.25, 0], .024, MT.dark, 6).rod([0, 1.2, 0], [0, 1.2, .8], .018, MT.dark, 5); g.box(0, 1.02, .72, .09, .3, .1, MT.black, { nc: 1 }); [[.22, 0xff3a2a], [.13, 0xffb020], [.04, 0x34e07a]].forEach(([y, c]) => { for (const s of [-1, 1]) g.box(s * .048, 1.02 + y, .72, .008, .05, .05, m(L.LAMP, c), { nc: 1 }); }); }), stTree = geo(g => { g.box(0, 0, 0, .42, .02, .42, MT.dark, { nc: 1 }); P.tree(g, 0, 0, .95, 0, 1); });
const eraLamp = geo(g => P.torch(g, 0, 0, .8));
// x, z를 주면 그 칸이 든 구역과 바로 옆 구역만 다시 그린다
function drawRoads(x0, z0) { if (x0 === undefined) { for (let i = 0; i < NC * NC; i++) roadChunk(i); return; } const s = new Set([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => chunkOf(clamp(x0 + i, 0, N - 1), clamp(z0 + j, 0, N - 1)))); for (const c of s) roadChunk(c); }
function roadChunk(ci) {
  for (const q of roadCh[ci]) { scene.remove(q); if (q.isInstancedMesh) q.dispose(); else q.geometry.dispose(); } roadCh[ci] = []; const list = [...roads].filter(k => chunkOf(k % N, k / N | 0) === ci); if (!list.length) return; const era = TH.era, streets = roadCh[ci], g = new Geo(), A = era ? TH.road[0] : MT.asph, W = era ? TH.road[1] : m(L.PAVER, 0xb9b3a6, 1), K = era ? TH.road[1] : m(L.CONC, 0xd2d0c9, 1), ln = m(L.PLAIN, 0xf0f0ea), yl = m(L.PLAIN, 0xe8b53a), lamps = [], sig = [], trees = [], CB = .07;
  const walk = (x, z, w, d) => g.box(x, 0, z, w, CB, d, { ...W, top: W }, { nc: 1 }), curb = (x, z, w, d) => g.box(x, 0, z, w, CB + .012, d, K, { nc: 1 });
  for (const k of list) {
    const x = k % N, z = k / N | 0, X = wx(x), Z = wx(z), con = [0, 1, 2, 3].map(d => isRoad(x + DX[d], z + DZ[d])), n = con.filter(Boolean).length; g.flat(X, .012, Z, 4, 4, A);
    if (wm[k]) { // 물 위는 다리: 상판, 기둥, 난간
      const S1 = era ? TH.E.frame : m(L.CONC, 0xc9c8c2, 1), S2 = era ? TH.E.base : m(L.CONC, 0xb4b5b2, 1); g.box(X, -.32, Z, 4, .33, 4, S2, {}); for (const i of [-1.3, 1.3]) for (const j of [-1.3, 1.3]) g.box(X + i, -4 - (W.deep || 0), Z + j, .45, 3.7 + (W.deep || 0), .45, S2, { nc: 1 });
      if (W.deep) for (let y = -3.5; y > -W.deep; y -= 3.5) { g.box(X, y, Z - 1.3, 2.9, .22, .22, S1, { nc: 1 }).box(X, y, Z + 1.3, 2.9, .22, .22, S1, { nc: 1 }).box(X - 1.3, y, Z, .22, .22, 2.9, S1, { nc: 1 }).box(X + 1.3, y, Z, .22, .22, 2.9, S1, { nc: 1 }); }
      for (let d = 0; d < 4; d++) if (!con[d]) { const ax = DX[d], az = DZ[d]; g.box(X + ax * 1.94, .42, Z + az * 1.94, ax ? .08 : 4, .07, ax ? 4 : .08, S1, { nc: 1 }); for (let q = -1.8; q < 2; q += .9) g.box(X + ax * 1.94 + (ax ? 0 : q), .05, Z + az * 1.94 + (az ? 0 : q), .09, .4, .09, S1, { nc: 1 }); }
    }
    for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { walk(X + i * 1.665, Z + j * 1.665, .67, .67); curb(X + i * 1.33, Z + j * 1.665, .06, .67); curb(X + i * 1.665, Z + j * 1.33, .67, .06); }
    for (let d = 0; d < 4; d++) {
      const ax = DX[d], az = DZ[d]; if (!con[d]) { walk(X + ax * 1.665, Z + az * 1.665, ax ? .67 : 2.66, ax ? 2.66 : .67); curb(X + ax * 1.33, Z + az * 1.33, ax ? .06 : 2.66, ax ? 2.66 : .06); continue; }
      if (era) continue;
      if (n >= 3) { for (let q = -1.1; q <= 1.11; q += .275) g.flat(X + ax * 1.66 + (ax ? 0 : q), .02, Z + az * 1.66 + (az ? 0 : q), ax ? .5 : .13, ax ? .13 : .5, ln); g.flat(X + ax * 1.96 + (ax ? 0 : ax || -az * .65), .02, Z + az * 1.96 + (az ? 0 : ax * .65), ax ? .05 : 1.2, ax ? 1.2 : .05, ln); }
      else for (const s of [-.04, .04]) g.flat(X + ax + (ax ? 0 : s), .018, Z + az + (az ? 0 : s), ax ? 2 : .025, ax ? .025 : 2, yl);
      if (n < 3) for (const s of [-1.2, 1.2]) g.flat(X + ax + (ax ? 0 : s), .018, Z + az + (az ? 0 : s), ax ? 2 : .025, ax ? .025 : 2, ln);
    }
    if (!era && !wm[k] && hash(x, 3, z) > .6) g.disc(X + .5, .019, Z + .4, .13, 14, m(L.CHROME, 0x55585b));
    if (n >= 3) { for (const [i, j, a] of [[1, 1, Math.PI], [-1, -1, 0]]) if (!era) sig.push([X + i * 1.45, Z + j * 1.45, a]); lamps.push([X + 1.55, Z - 1.55, -Math.PI / 4 * 1]); }
    else { const side = [0, 1, 2, 3].filter(d => !con[d]); side.forEach((d, i) => { const a = Math.atan2(-DX[d], -DZ[d]), t = DX[d] ? 0 : 1, o = i % 2 ? .9 : -.9, px = X + DX[d] * 1.52, pz = Z + DZ[d] * 1.52; if ((x + z + i) % 2 === 0) lamps.push([px, pz, a]); else if (!wm[k] && hash(x, d, z) > (era ? .7 : .35)) trees.push([px + DX[d] * .1 + (t ? o : 0), pz + DZ[d] * .1 + (t ? 0 : o), hash(z, d, x)]); }); }
  }
  const rm = new THREE.Mesh(g.build(), mat); rm.receiveShadow = true; scene.add(rm); streets.push(rm);
  const mk = (gg, mt, list, fn, sh) => { if (!list.length) return; const q = new THREE.InstancedMesh(gg, mt, list.length); list.forEach((e, i) => fn(q, i, e)); q.castShadow = q.receiveShadow = sh; q.computeBoundingSphere(); scene.add(q); streets.push(q); };
  mk(era ? eraLamp : lampG0, mat, lamps, (q, i, [x, z, a]) => put(q, i, x, CB, z, a), true); mk(sigG, mat, sig, (q, i, [x, z, a]) => put(q, i, x, CB, z, a), true); mk(era ? eraTree() : stTree, mat, trees, (q, i, [x, z, h]) => put(q, i, x, CB, z, h * 6, .7 + h * .3), true); mk(flatG, poolM, lamps, (q, i, [x, z, a]) => put(q, i, x + Math.sin(a) * .55, .1, z + Math.cos(a) * .55, 0, 4.2), false);
}

const ET = {}, eraTree = () => ET[TH.id] || (ET[TH.id] = geo(g => P.tree(g, 0, 0, .8, 0, 1)));

// ---- 건물 ----
const geoMemo = new Map();
const keyOf = b => b.id + '|' + b.lv + '|' + b.k + '|' + (b.d || '');
function geoOf(b) { const k = keyOf(b); let g = geoMemo.get(k); if (!g) { geoMemo.set(k, g = buildGeo(b.id, b.lv, b.k, b.d)); lodOf(g); if (lodOn) g.setIndex(g.userData.lod); } return g; }
// 멀리서 볼 때는 눈에 안 보이는 작은 조각을 빼고 그린다
let lodOn = false;
function lodOf(g) { const a = g.attributes.position.array, ix = g.index.array, o = [], E = .19 * .19; for (let i = 0; i < ix.length; i += 3) { const p = ix[i] * 3, q = ix[i + 1] * 3, r = ix[i + 2] * 3, d = (u, v) => (a[u] - a[v]) ** 2 + (a[u + 1] - a[v + 1]) ** 2 + (a[u + 2] - a[v + 2]) ** 2; if (d(p, q) > E || d(q, r) > E || d(r, p) > E) o.push(ix[i], ix[i + 1], ix[i + 2]); } g.userData.full = g.index; g.userData.lod = new THREE.BufferAttribute(new ix.constructor(o), 1); }
function setLod(on) { if (on === lodOn) return; lodOn = on; const f = g => { if (!g.userData.lod) lodOf(g); g.setIndex(on ? g.userData.lod : g.userData.full); }; for (const g of geoMemo.values()) f(g); for (const g of FT.values()) f(g); for (const k in carKinds) f(carKinds[k].det.geometry); }
let blocks = new Map(), extras = [];
const ang = r => r * Math.PI / 2, center = b => { const s = DEF[b.id].s; return [wx(b.x, s), wx(b.z, s)]; };
function drawBuildings() {
  for (const m of blocks.values()) { scene.remove(m); m.dispose(); } blocks = new Map(); for (const e of extras) scene.remove(e.o); extras = [];
  const by = new Map(); for (const b of S.b) { const k = keyOf(b) + '|' + (b.x / 20 | 0) + (b.z / 20 | 0); if (!by.has(k)) by.set(k, []); by.get(k).push(b); }
  for (const [k, list] of by) {
    const m = new THREE.InstancedMesh(geoOf(list[0]), mat, list.length); m.castShadow = m.receiveShadow = true;
    list.forEach((b, i) => { b._m = m; b._i = i; const [x, z] = center(b); put(m, i, x, 0, z, ang(b.r)); }); m.computeBoundingSphere(); for (const b of list) if (b._a > 0) { const [x, z] = center(b); put(m, b._i, x, 0, z, ang(b.r), 1, .001); } scene.add(m); blocks.set(k, m);
  }
  for (const b of S.b) addExtra(b);
}
const mesh = g => { const q = new THREE.Mesh(g, mat); q.castShadow = q.receiveShadow = true; return q; };
const XG = {}; const xg = (k, fn) => XG[k] || (XG[k] = geo(fn));
function addExtra(b) {
  if (TH.era && (b.id === 'mill' || b.id === 'fountain' && !['rome', 'egypt', 'desert'].includes(TH.id))) return; const [x, z] = center(b), o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = ang(b.r); let up = null;
  if (b.id === 'fair') {
    const r = 2.75, W = pm(0xf2f3f0), w = mesh(xg('wheel', g => { for (const s of [-.22, .22]) { for (let i = 0; i < 36; i++) { const a = i / 36 * 6.2832, c = (i + 1) / 36 * 6.2832; for (const q of [r, r * .86]) g.rod([Math.cos(a) * q, Math.sin(a) * q, s], [Math.cos(c) * q, Math.sin(c) * q, s], .03, W, 4); if (i % 3 === 0) g.rod([0, 0, s * .5], [Math.cos(a) * r, Math.sin(a) * r, s], .016, W, 3); g.box(Math.cos(a) * r, Math.sin(a) * r - .03, s * 1.15, .06, .06, .03, m(L.LAMP, [0xff5a7a, 0x5ab0ff, 0xffd36a][i % 3]), { nc: 1 }); } } g.rod([0, 0, -.34], [0, 0, .34], .16, pm(0xd8432f), 12); })), cs = []; w.position.set(-1.6, 3.6, -2.2); o.add(w);
    for (let i = 0; i < 12; i++) { const c = mesh(xg('cab' + i % 4, g => { const t = pm([0xd8432f, 0x2f73b8, 0xe0a52e, 0x4c9a53][i % 4]); g.rbox(0, -.42, 0, .34, .2, .34, .06, t); g.rbox(0, -.24, 0, .3, .16, .3, .04, m(L.GLASS, 0x7fa0ae)); g.rbox(0, -.09, 0, .36, .06, .36, .03, t); })); o.add(c); cs.push(c); }
    up = t => { w.rotation.z = t * .22; cs.forEach((c, i) => { const a = t * .22 + i * Math.PI / 6; c.position.set(-1.6 + Math.cos(a) * r, 3.6 + Math.sin(a) * r, -2.2); }); };
  } else if (b.id === 'mill') { const w = mesh(xg('blade', g => { const W = pm(0xf4f5f4); g.rbox(0, -.13, 0, .26, .26, .3, .12, W); for (let i = 0; i < 3; i++) { const a = i * 2.0944, ux = Math.sin(a), uy = Math.cos(a), px = uy, py = -ux; for (let k = 0; k < 6; k++) { const f = q => [.09 + q * .47, (.05 + Math.sin(Math.min(1, q * 1.6 / 6 + .22) * 2.6) * .09) * (1 - q / 7)], [d0a, w0] = f(k), [d1, w1] = f(k + 1), A = [ux * d0a - px * w0 * .35, uy * d0a - py * w0 * .35, .1], B = [ux * d0a + px * w0, uy * d0a + py * w0, .04], C2 = [ux * d1 + px * w1, uy * d1 + py * w1, .04], D = [ux * d1 - px * w1 * .35, uy * d1 - py * w1 * .35, .1]; g.face(B, A, D, C2, [0, 0, 1], [0, 0, 1, 1], W).face(A, B, C2, D, [0, 0, -1], [0, 0, 1, 1], W); } } })); w.position.set(0, 7.32, .58); o.add(w); up = t => { w.rotation.z = -t * .8 - b.x; }; }
  else if (b.id === 'fountain') { const q = new THREE.InstancedMesh(xg('drop', g => g.blob(0, 0, 0, .035, m(L.WATER, 0xe6f4fa), 0, 1.3, 0)), mat, 70); q.frustumCulled = false; o.add(q); up = t => { for (let i = 0; i < 70; i++) { const p = (t * .75 + i * .137) % 1, a = i * 2.4, r = i % 2; put(q, i, Math.cos(a) * p * (r ? .42 : .2) + (r ? Math.cos(a) * .5 : 0), (r ? .8 : 1.2) + p * (r ? .6 : 1.9) - p * p * (r ? 1.25 : 2.3), Math.sin(a) * p * (r ? .42 : .2) + (r ? Math.sin(a) * .5 : 0), 0, .7 + p * .7); } q.instanceMatrix.needsUpdate = true; }; }
  else if (b.id === 'light') { XG.beam = XG.beam || new THREE.ConeGeometry(2.2, 24, 20, 1, true).translate(0, -12, 0).rotateX(-Math.PI / 2 + .08); const q = new THREE.Mesh(XG.beam, new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); q.position.set(-.3, 5.42, -.2); o.add(q); up = t => { q.rotation.y = t * .6; q.material.opacity = U.uNight.value * .13; q.visible = U.uNight.value > .05; }; }
  else if (b.id === 'rocket') {
    const q = mesh(xg('rocket', g => { const W = pm(0xf4f6f6), D = m(L.PLAIN, 0x25282c); g.lathe(0, .25, 0, [[.36, 0], [.38, .06], [.38, 3.5], [.34, 3.62], [.34, 5], [.3, 5.4], [.18, 5.95], [.05, 6.3], [0, 6.36]], 22, (u, j) => (j === 1 && u < .5) || j === 4 ? D : W); for (const s of [-1, 1]) { g.lathe(s * .56, .2, 0, [[.18, 0], [.18, 2.6], [.11, 2.95], [0, 3.15]], 14, W); g.box(s * .56, .9, .17, .1, .5, .03, D, { nc: 1 }); } for (const [a, b] of [[0, 0], [-.56, 0], [.56, 0], [0, .2], [0, -.2]]) g.lathe(a, 0, b, [[.15, 0], [.08, .26]], 10, MT.dark); g.box(0, 2.1, .385, .16, .9, .02, pm(0x2f73b8), { nc: 1 }); })), f = mesh(xg('flame', g => { g.lathe(0, -2.2, 0, [[0, 0], [.22, .9], [.2, 2.2]], 10, m(L.LAMP, 0xff9a3a)); g.lathe(0, -1.3, 0, [[0, 0], [.12, .5], [.12, 1.3]], 8, m(L.LAMP, 0xfff0c0)); })); q.position.set(0, .34, -.4); q.add(f); f.castShadow = false; o.add(q); let clock = 14; b._launch = () => { clock = Math.min(clock, 0); };
    up = (t, dt) => { clock -= dt; const k = -clock; f.visible = k > -2 && k < 9; f.scale.y = .8 + Math.sin(t * 40) * .2; if (k > -2 && k < 4 && Math.random() < dt * 60) burst(x + rnd(-.6, .6), Math.max(.3, q.position.y - 1), z + rnd(-.6, .6), 2, [0xffffff, 0xd9d9d6, 0xc4c4c0], 1.4); if (k < 0) { q.visible = true; q.position.y = .34; } else if (k < 10) q.position.y = .34 + k * k * 1.3; else if (k < 14) q.visible = false; else { q.visible = true; q.position.y = Math.max(.34, (18 - k) * 12); f.visible = k < 18; if (k >= 18) clock = 55; } };
  }
  if (up) { scene.add(o); extras.push({ o, up, b }); }
}
// 걸어 다닐 때 부딪히는지: 건물마다 가진 상자들과 비교한다 (건물은 90도씩만 돈다)
function hit(x, y, z, r, h) {
  const t = v => Math.floor((v + HALF) / T), x0 = t(x - r), x1 = t(x + r), z0 = t(z - r), z1 = t(z + r); let last = null;
  for (let tz = z0; tz <= z1; tz++) for (let tx = x0; tx <= x1; tx++) { const b = tx < 0 || tz < 0 || tx >= N || tz >= N ? null : occ[tx + tz * N]; if (!b || b === last) continue; last = b; const [cx, cz] = center(b), a = ang(b.r), c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)), dx = x - cx, dz = z - cz, lx = dx * c - dz * s, lz = dx * s + dz * c; for (const q of geoOf(b).userData.col) if (lx + r > q[0] && lx - r < q[3] && lz + r > q[2] && lz - r < q[5] && y + h > q[1] && y < q[4]) return true; }
  return false;
}
const wetAt = (x, z) => W.D(x, z) > -.2 && !isRoad(Math.floor((x + HALF) / T), Math.floor((z + HALF) / T)), blocked = (x, z) => W.M(x, z) > .25 || wetAt(x, z);
const solid = (x, y, z) => y < .03 || y < 24 && W.M(x, z) > y - .15 || hit(x, y, z, .04, .05);

// ================= 도시 셈 =================
let st = {};
function refreshOcc() { occ = new Array(N * N).fill(null); for (const b of S.b) { const s = DEF[b.id].s; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) occ[b.x + i + (b.z + j) * N] = b; } }
function linked(b) { if (S.easy) return true; const s = DEF[b.id].s; for (let i = 0; i < s; i++) if (isRoad(b.x + i, b.z - 1) || isRoad(b.x + i, b.z + s) || isRoad(b.x - 1, b.z + i) || isRoad(b.x + s, b.z + i)) return true; return false; }
const UR = 5.6 * T, abl = k => (S.ab && S.ab[k]) || 0, price = d => Math.round(d.cost * (1 - Math.min(.4, .05 * abl('sale'))));   // UR: 돌보는 건물이 닿는 거리
const mul = lv => [0, 1, 1.8, 3][lv];
function compute() {
  const s = { n: {}, pop: 0, fun: 0, eco: 0, safe: 0, edu: 0, shop: 0, roads: roads.size, total: 0, served: 0, homes: 0 }, ut = S.b.filter(b => b.id === 'util').map(b => center(b));
  for (const b of S.b) { const d = DEF[b.id]; s.n[b.id] = (s.n[b.id] || 0) + 1; b._ok = d.cat === 'nature' || linked(b); if (d.cat !== 'nature' || b.id === 'park') s.total++; if (!b._ok) continue; s.pop += Math.round((d.pop || 0) * mul(b.lv)); if (d.pop) { s.homes++; const [x, z] = center(b); b._srv = ut.some(u => Math.hypot(u[0] - x, u[1] - z) <= UR); if (b._srv) s.served++; } s.fun += d.fun || 0; s.eco += d.eco || 0; s.safe += d.safe || 0; s.edu += d.edu || 0; if (d.cat === 'shop') s.shop += b.lv; }
  const p = s.pop, r = (have, per, from = 0) => p <= from ? 1 : Math.min(1, have / ((p - from) / per));
  s.need = [['놀이', '🎡', r(s.fun, 12), '놀이터나 분수를 지어 주세요'], ['자연', '🌳', r(s.eco, 9), '나무와 공원이 더 있으면 좋겠어요'], ['가게', '🥐', r(s.shop, 16), '가게가 더 필요해요'], ['안전', '🚒', r(s.safe, 45, 30), '소방서나 경찰서가 필요해요'], ['배움', '📚', r(s.edu, 50, 60), '학교나 책방이 있으면 좋겠어요']];
  s.happy = p ? Math.min(100, Math.round(35 + 65 * s.need.reduce((a, q) => a + q[2], 0) / 5 + 5 * s.served / Math.max(1, s.homes)) + 3 * abl('joy')) : 100; st = s;
}
function changed() { refreshOcc(); compute(); crowd(); checkLevel(); checkMission(); checkStep(); hud(); }

// ================= 사람·자동차·새 =================
const SKIN = 0xe9b48f, skin = m(L.PLAIN, SKIN), jean = m(L.CLOTH, 0x34425c, .5);
const PMAX = 120, NONE = new THREE.BufferGeometry(), bodies = [0, 1, 2, 3, 4].map(() => inst(NONE, PMAX)), hairs = [0, 1, 2, 3, 4].map(() => inst(NONE, PMAX));   // 0~3 이웃, 4 일꾼
const pHead = inst(geo(g => { for (const s of [-1, 1]) g.rbox(s * .025, .54, .06, .012, .014, .006, .003, MT.black); }), PMAX, false), pLeg = inst(NONE, PMAX * 2), yardM = inst(NONE, 6);
const carKinds = {}; for (const [k, n] of [['car', 44], ['truck', 14], ['fire', 8], ['police', 8], ['amb', 8], ['bus', 8], ['ice', 8]]) carKinds[k] = { det: inst(geo(g => City.CARS[k](g)), n) };
const beams = inst(flatG, 90, false, beamM);
const birdB = inst(geo(g => { g.lathe(0, 0, 0, [[0, -.2], [.035, -.1], [.05, 0], [.035, .1], [.03, .14], [0, .2]].map(q => q), 7, { ...paint, l: L.PLAIN }); }).rotateX(Math.PI / 2), 80, false), birdW = inst(geo(g => { const W = { ...paint, l: L.PLAIN }; g.face([.02, .01, .08], [.24, .03, .02], [.24, .03, -.05], [.02, .01, -.07], [0, 1, 0], [0, 0, 1, 1], W).face([.24, .03, .02], [.46, .0, -.1], [.46, 0, -.12], [.24, .03, -.05], [0, 1, 0], [0, 0, 1, 1], W).face([.02, .005, -.07], [.24, .025, -.05], [.24, .025, .02], [.02, .005, .08], [0, -1, 0], [0, 0, 1, 1], W).face([.24, .025, -.05], [.46, -.005, -.12], [.46, -.005, -.1], [.24, .025, .02], [0, -1, 0], [0, 0, 1, 1], W); }), 160, false);
const dogM = inst(geo(g => { const F = { ...paint, l: L.CLOTH, su: .3, sv: .3 }; g.rbox(0, .11, 0, .1, .1, .24, .045, F); g.rbox(0, .19, .15, .085, .09, .1, .04, F); g.rbox(0, .195, .215, .045, .04, .06, .018, F); g.rbox(0, .215, .245, .02, .018, .015, .007, MT.black); for (const s of [-1, 1]) { g.rbox(s * .045, .24, .14, .022, .06, .035, .01, m(L.CLOTH, 0x5b4030)); for (const z of [.08, -.08]) g.rod([s * .032, .13, z], [s * .032, 0, z], .014, F, 5); } g.rod([0, .19, -.11], [0, .28, -.19], .012, F, 5); }), 24);
const duckM = inst(geo(g => { const W = m(L.PLAIN, 0xf6f4ee); g.rbox(0, -.02, 0, .12, .1, .22, .048, W); g.rod([0, .05, .07], [0, .13, .1], .025, W, 6); g.rbox(0, .11, .105, .06, .06, .075, .028, W); g.rbox(0, .125, .155, .035, .018, .045, .008, m(L.PLAIN, 0xe59a2c)); }), 30);
const puffM = inst(geo(g => g.blob(0, 0, 0, .55, m(L.PLASTER, 0xffffff, 1, 1, { paint: 1 }), 1, 1, .2)), 160, false); const puffs = [];
const HAIR = [0x1c1613, 0x35241a, 0x5b3b22, 0x231b17, 0x8f8d8a], PAINT = [0xe9ebec, 0xe9ebec, 0x1d2023, 0x8b9196, 0xb9bec2, 0x8e1f1c, 0x24487a, 0x2f5a4a, 0xc9a23a, 0x5a3b2c], RUG = [0xa8322a, 0x2f5a88, 0xd9a93a, 0x3f7a4c, 0xe9e2d0, 0x7a4a86], DUST = [0xd8cdb8, 0xc6bba6, 0xe6dfd0, 0xb3a994];
// 시대에 맞춰 옷과 탈것의 모양을 바꾼다
const TG = {}, RK = ['car', 'truck', 'fire', 'police', 'amb', 'bus', 'ice']; for (const k of RK) carKinds[k].g0 = carKinds[k].det.geometry;
const CR = () => Eras.crew[TH.id];
function dress() {
  const q = TG[TH.id] || (TG[TH.id] = { b: CR().looks.map(k => geo(k.b)), h: CR().looks.map(k => geo(k.h)), l: geo(CR().leg), y: geo(CR().yard.g), s: CR().boat ? geo(CR().boat) : boatG0, r: TH.ride && TH.ride.map(f => geo(f)) }); bodies.forEach((m, i) => { m.geometry = q.b[i]; }); hairs.forEach((m, i) => { m.geometry = q.h[i]; }); pLeg.geometry = q.l; yardM.geometry = q.y; boatM.geometry = q.s; for (const k of RK) carKinds[k].det.geometry = q.r ? q.r[k === 'car' ? 0 : 1] : carKinds[k].g0; if (lodOn) { lodOn = false; setLod(true); } else for (const k of RK) { const g = carKinds[k].det.geometry; if (g.userData.full) g.setIndex(g.userData.full); }
}
let people = [], cars = [], birds = [], dogs = [], ducks = [];
const right = d => (d + 1) % 4;
function exits(x, z, d) { const r = []; for (const e of [d, (d + 1) % 4, (d + 3) % 4]) if (isRoad(x + DX[e], z + DZ[e])) r.push(e); return r.length ? r : [(d + 2) % 4]; }
function onRoad(a, k) { const x = k % N, z = k / N | 0, ds = [0, 1, 2, 3].filter(d => isRoad(x - DX[d], z - DZ[d])); a.x = x; a.z = z; a.d = ds.length ? pick(ds) : Math.random() * 4 | 0; a.o = pick(exits(x, z, a.d)); a.t = Math.random(); a.free = false; return a; }
// 새 건물에서 가장 가까운 길 (방금 지은 곳에서 나타나게)
function nearRoad(b) { let best = null, bd = 1e9; const [cx, cz] = b ? [b.x, b.z] : [rnd(0, N), rnd(0, N)]; for (const k of roads) { const d = Math.abs(k % N - cx) + Math.abs((k / N | 0) - cz) + Math.random(); if (d < bd) { bd = d; best = k; } } return best; }
let newest = null;
function crowd() {
  const homes = S.b.filter(b => DEF[b.id].cat !== 'nature' && b._ok), small = quality.lv > 1 ? .5 : 1;
  const want = homes.length ? Math.min(100 * small, Math.round((homes.length * 1.5 + st.pop / 7 + 1) * (1 + .3 * abl('crowd')))) : 0;
  while (people.length > want) people.pop();
  while (people.length < want) { const b = newest || pick(homes), kd = pick([0, 0, 0, 1, 1, 1, 2, 2, 3, 3]), K = CR().looks[kd], p = { kd, c: pick(K.cs), h: pick(K.hc || HAIR), lc: pick(K.lg), s: K.kid ? rnd(.68, .8) : rnd(.92, 1.1), v: rnd(.42, .7), ph: rnd(0, 6), off: rnd(1.5, 1.82) }; const k = roads.size > 3 ? nearRoad(newest && b) : null; if (k !== null) onRoad(p, k); else wander(p, b); people.push(p); }
  placeYards(homes); for (const p of people) if (!p.yard) if (p.free ? roads.size > 3 : !isRoad(p.x, p.z)) { const k = roads.size > 3 ? nearRoad(null) : null; if (k !== null) onRoad(p, k); else if (homes.length) wander(p, pick(homes)); }
  // 자동차: 건물 수만큼 늘고, 소방서·병원 같은 곳은 제 차가 있다
  const need = []; if (roads.size > 1) { for (const b of S.b) { const c = b.id === 'ice' ? 'ice' : DEF[b.id].car; if (c && !TH.era && b._ok && need.filter(q => q === c).length < 6) need.push(c); } const plain = Math.min(40 * small, Math.ceil(st.total * .7), Math.floor(roads.size * .6)); for (let i = 0; i < plain; i++) need.push(i % 5 === 4 ? 'truck' : 'car'); }
  const left = need.slice(); cars = cars.filter(c => { const i = left.indexOf(c.kind); if (i < 0 || !isRoad(c.x, c.z)) return false; left.splice(i, 1); return true; });
  for (const kind of left) cars.push(onRoad({ kind, c: pick(TH.era ? RUG : PAINT), v: TH.era ? rnd(.8, 1.3) : rnd(1.9, 2.8), sp: 0, jam: 0 }, nearRoad(newest)));
  // 새·나비·강아지·오리
  const nat = S.b.filter(b => DEF[b.id].cat === 'nature'), wantB = S.b.length ? Math.min(72 * small, (3 + Math.floor(st.total / 2) + Math.floor(st.eco * .7)) * (1 + .4 * abl('bird'))) | 0 : 0;
  birds = birds.filter(b => !b.b || S.b.includes(b.b)).slice(0, wantB);
  while (birds.length < wantB) { const b = nat.length && Math.random() < .75 ? (newest && nat.includes(newest) ? newest : pick(nat)) : null, fly = b && b.id === 'flower'; birds.push({ b, fly, r: fly ? rnd(.5, 1.5) : rnd(3, 13), y: fly ? rnd(.5, 1.1) : rnd(7, 15), a: rnd(0, 6.3), w: rnd(.25, .5) * (Math.random() < .5 ? -1 : 1) * (fly ? 2.4 : 1), c: fly ? pick([0xe8c04a, 0xd9889c, 0xf4f1e8, 0xd97a35]) : pick([0xf4f4f0, 0xf4f4f0, 0x6b7076, 0x3a3c40]), x: rnd(-HALF * .6, HALF * .6), z: rnd(-HALF * .6, HALF * .6) }); }
  dogs = S.b.filter(b => b.id === 'park' || b.id === 'play').slice(0, 24).map((b, i) => ({ b, c: [0xb07a48, 0xf1eee6, 0x4b3729, 0xd9b27a][(b.x + b.z) % 4], p: i * 1.7, dir: i % 2 ? 1 : -1 }));
  ducks = S.b.filter(b => b.id === 'pond').slice(0, 10).flatMap(b => [0, 1, 2].map(i => ({ b, i })));
  newest = null; paintCrowd();
}
// 건물 옆 빈 땅에 이웃들이 모이는 마당을 연다 (떡메 치기, 모닥불 춤 같은 것)
let yards = [];
function placeYards(homes) {
  for (const p of people) p.yard = null; yards = []; const want = homes.length < 4 ? 0 : Math.min(6, 1 + (homes.length / 7 | 0), people.length / 8 | 0), taken = new Set();
  for (const b of homes) { if (yards.length >= want) break; if (hash(b.x, 4, b.z) < .45) continue; const s = DEF[b.id].s; for (const [x, z] of [[b.x - 1, b.z - 1], [b.x + s, b.z - 1], [b.x - 1, b.z + s], [b.x + s, b.z + s], [b.x - 1, b.z], [b.x + s, b.z], [b.x, b.z - 1], [b.x, b.z + s]]) { if (!free(x, z, 1) || taken.has(x + z * N) || yards.some(y => Math.hypot(y.tx - x, y.tz - z) < 5)) continue; taken.add(x + z * N); yards.push({ tx: x, tz: z, x: wx(x), z: wx(z), act: CR().yard.act }); break; } }
  yards.forEach((y, i) => { put(yardM, i, y.x, .01, y.z, hash(y.tx, 1, y.tz) * 6, 1); for (let j = 0; j < 4; j++) { const p = people[i * 4 + j]; if (p) { p.yard = y; p.ya = j * 1.57 + .8; } } }); yardM.count = yards.length; yardM.instanceMatrix.needsUpdate = true;
}
function paintCrowd() {
  const n = {};
  for (const c of cars) { const k = carKinds[c.kind]; c.i = n[c.kind] = (n[c.kind] ?? -1) + 1; k.det.setColorAt(c.i, COL.setHex(c.c)); }
  for (const k in carKinds) { const q = carKinds[k]; q.det.count = (n[k] ?? -1) + 1; if (q.det.instanceColor) q.det.instanceColor.needsUpdate = true; }
  birds.forEach((b, i) => { COL.setHex(b.c); birdB.setColorAt(i, COL); birdW.setColorAt(i * 2, COL); birdW.setColorAt(i * 2 + 1, COL); }); dogs.forEach((d, i) => dogM.setColorAt(i, COL.setHex(d.c)));
  birdB.count = birds.length; birdW.count = birds.length * 2; dogM.count = dogs.length; duckM.count = ducks.length;
  for (const m of [birdB, birdW, dogM]) if (m.instanceColor) m.instanceColor.needsUpdate = true;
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
// 사람 하나를 그린다. act: 몸짓(기울기), kd: 차림
let pn = 0; const pk = [0, 0, 0, 0, 0];
function drawP(kd, x, y, z, ry, s, sw, lean, c, h, lc) {
  const i = pk[kd]++, cx = Math.cos(ry) * .042 * s, sx = -Math.sin(ry) * .042 * s; put(bodies[kd], i, x, y, z, ry, s, s, lean); put(hairs[kd], i, x, y, z, ry, s, s, lean); bodies[kd].setColorAt(i, COL.setHex(c)); hairs[kd].setColorAt(i, COL.setHex(h)); put(pHead, pn, x, y, z, ry, s, s, lean);
  const q = lean * .285 * s, lx = Math.sin(ry) * q, lz = Math.cos(ry) * q; COL.setHex(lc); pLeg.setColorAt(pn * 2, COL); pLeg.setColorAt(pn * 2 + 1, COL); put(pLeg, pn * 2, x + cx + lx, y + .285 * s, z + sx + lz, ry, s, s, sw * .5); put(pLeg, pn * 2 + 1, x - cx + lx, y + .285 * s, z - sx + lz, ry, s, s, -sw * .5); pn++;
}
function moveCrowd(t, dt) {
  pn = 0; pk.fill(0); for (const p of people) {
    if (p.yard) { const a = p.ya, act = p.yard.act, s = p.s, x = p.yard.x + Math.cos(a) * 1.05, z = p.yard.z + Math.sin(a) * 1.05, w = Math.sin(t * (act === 'pound' ? 5 : 6) + p.ph), ry = Math.atan2(-Math.cos(a), -Math.sin(a)) + (act === 'dance' ? Math.sin(t * 2 + p.ph) * .7 : act === 'chat' ? Math.sin(t * .6 + p.ph) * .3 : 0), y = .02 + (act === 'dance' ? Math.abs(w) * .09 : 0); p.px = x; p.pz = z; drawP(p.kd, x, y, z, p.talk > 0 && player.on ? Math.atan2(player.x - x, player.z - z) : ry, s, act === 'dance' ? w : 0, act === 'pound' && p.kd !== 3 ? Math.max(0, w) * .42 : act === 'chat' ? Math.max(0, Math.sin(t * .9 + p.ph * 3)) * .12 : 0, p.c, p.h, p.lc); if (p.talk > 0) p.talk -= dt; continue; }
    let x, z, ry; const wait = p.talk > 0; if (wait) p.talk -= dt; const go = wait ? 0 : p.v * dt;
    if (p.free) { p.t += go / 4; if (p.t >= 1) { p.t = 0; p.gx += DX[p.d]; p.gz += DZ[p.d]; const ok = [0, 1, 2, 3].filter(d => { const nx = p.gx + DX[d], nz = p.gz + DZ[d]; return d !== (p.d + 2) % 4 && Math.abs(nx - p.home.x) < 4 && Math.abs(nz - p.home.z) < 4 && nx >= 0 && nz >= 0 && nx <= N && nz <= N && !blocked(nx * T - HALF, nz * T - HALF) && !blocked((p.gx + DX[d] / 2) * T - HALF, (p.gz + DZ[d] / 2) * T - HALF); }); p.d = ok.length ? pick(ok) : (p.d + 2) % 4; } x = (p.gx + DX[p.d] * p.t) * T - HALF; z = (p.gz + DZ[p.d] * p.t) * T - HALF; ry = Math.atan2(DX[p.d], DZ[p.d]); }
    else { step(p, go); const q = along(p, p.off); x = q[0]; z = q[1]; ry = Math.atan2(q[2], q[3]); }
    if (wait && player.on) ry = Math.atan2(player.x - x, player.z - z);
    p.px = x; p.pz = z; const s = p.s, sw = wait ? 0 : Math.sin(t * 13 * p.v + p.ph), y = (p.free ? .02 : .075) + Math.abs(sw) * .012 * s;
    drawP(p.kd, x, y, z, ry, s, sw, 0, p.c, p.h, p.lc);
  }
  moveSites(t, dt); bodies.forEach((m, i) => { hairs[i].count = m.count = pk[i]; }); pHead.count = pn; pLeg.count = pn * 2;
  for (const m of [...bodies, ...hairs, pHead, pLeg]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  let i, bi = 0; beams.visible = U.uNight.value > .05 && !TH.era;
  for (const c of cars) {
    let block = false; if (c.jam < 3) { for (const o of cars) if (o !== c && o.px !== undefined && c.px !== undefined) { const dx = o.px - c.px, dz = o.pz - c.pz, f = dx * c.hx + dz * c.hz; if (f > 0 && f < 2.6 && Math.abs(dx * c.hz - dz * c.hx) < .7 && o.hx * c.hx + o.hz * c.hz > -.3) { block = true; break; } } if (!block && player.on && c.px !== undefined) { const dx = player.x - c.px, dz = player.z - c.pz, f = dx * c.hx + dz * c.hz; if (f > 0 && f < 2.6 && Math.abs(dx * c.hz - dz * c.hx) < .5) block = true; } }
    c.jam = block ? c.jam + dt : c.jam > 3 && c.jam < 5 ? c.jam + dt : 0; c.sp += ((block ? 0 : c.v * (c.o === c.d ? 1 : .65)) - c.sp) * Math.min(1, dt * 5); step(c, c.sp * dt);
    const q = along(c, .65), l = Math.hypot(q[2], q[3]) || 1; c.px = q[0]; c.pz = q[1]; c.hx = q[2] / l; c.hz = q[3] / l; const ry = Math.atan2(c.hx, c.hz), k = carKinds[c.kind]; put(k.det, c.i, c.px, .015 + (TH.era ? Math.abs(Math.sin(t * 5 + c.i * 2)) * .025 * Math.min(1, c.sp) : 0), c.pz, ry, 1, 1, TH.era ? Math.sin(t * 5 + c.i * 2) * .02 * Math.min(1, c.sp) : 0); put(beams, bi++, c.px + c.hx * 2, .06, c.pz + c.hz * 2, ry + Math.PI, 2.6);
  }
  for (const k in carKinds) carKinds[k].det.instanceMatrix.needsUpdate = true; beams.count = bi; beams.instanceMatrix.needsUpdate = true;
  i = 0; for (const b of birds) {
    let bx = b.x, bz = b.z; if (b.b) [bx, bz] = center(b.b); const a = b.a + t * b.w, x = bx + Math.cos(a) * b.r, z = bz + Math.sin(a) * b.r * .8, y = b.y + Math.sin(t * .7 + b.a) * (b.fly ? .25 : 1.2), ry = Math.atan2(-Math.sin(a) * b.w, Math.cos(a) * b.w * .8), f = Math.sin(t * (b.fly ? 16 : 9) + b.a) * .7, s = b.fly ? .3 : .85;
    put(birdB, i, x, y, z, ry, b.fly ? .14 : s); put(birdW, i * 2, x, y, z, ry, s, s, 0, f); put(birdW, i * 2 + 1, x, y, z, ry + Math.PI, s, s, 0, f); i++;
  }
  birdB.instanceMatrix.needsUpdate = birdW.instanceMatrix.needsUpdate = true;
  dogs.forEach((d, j) => { const [cx, cz] = center(d.b), q = (((t * .16 * d.dir + d.p) % 1) + 1) % 1 * 4, e = q | 0, u = (q - e) * 2 - 1, r = 1.86, P = [[u, -1, 1, 0], [1, u, 0, 1], [-u, 1, -1, 0], [-1, -u, 0, -1]][e]; put(dogM, j, cx + P[0] * r, .06 + Math.abs(Math.sin(t * 10 + j)) * .03, cz + P[1] * r, Math.atan2(P[2] * d.dir, P[3] * d.dir)); }); dogM.instanceMatrix.needsUpdate = true;
  ducks.forEach((d, j) => { const [cx, cz] = center(d.b), a = t * .22 + d.i * .5, r = .72; put(duckM, j, cx + Math.cos(a) * r, .1 + Math.sin(t * 2 + j) * .008, cz + Math.sin(a) * r, Math.atan2(-Math.sin(a), Math.cos(a)), d.i ? .7 : 1); }); duckM.instanceMatrix.needsUpdate = true;
}
// 기차·비행기·열기구
const RR = HALF + 3.4, rail = mesh(geo(g => { const B = m(L.ROCK, 0x8a837a, 1), W = m(L.WOOD, 0x5f4a39, .5); for (const s of [-1, 1]) { g.box(0, -.06, s * RR, RR * 2 + 1.5, .1, 1.5, B, { nc: 1 }).box(s * RR, -.06, 0, 1.5, .1, RR * 2 - 1.5, B, { nc: 1 }); for (const o of [-.34, .34]) { g.box(0, .06, s * (RR + o), RR * 2 + 2 * o * s * s + .05, .06, .05, MT.metal, { nc: 1 }); g.box(s * (RR + o), .06, 0, .05, .06, RR * 2 + 2 * o + .05, MT.metal, { nc: 1 }); } } for (let i = -RR; i <= RR; i += .7) for (const s of [-1, 1]) { g.box(i, .03, s * RR, .2, .03, 1.05, W, { nc: 1 }); g.box(s * RR, .03, i, 1.05, .03, .2, W, { nc: 1 }); } })); scene.add(rail);
let railP = null, railW = ''; const coach = (g, nose) => { const W = pm(0xf1f3f4), B = pm(0x1f5fa8); g.rbox(0, .18, 0, .86, .95, 3.3, .16, W, p => nose && p[2] > .9 ? [p[0] * (1 - (p[2] - .9) * .28), p[1] - Math.max(0, p[1] + .1) * (p[2] - .9) * .55, p[2]] : p); for (const s of [-1, 1]) { g.box(s * .432, .66, nose ? -.35 : 0, .012, .24, nose ? 2.3 : 2.9, m(L.CURTAIN, 0x49606e, .5, .24), { nc: 1 }).box(s * .434, .46, nose ? -.35 : 0, .01, .08, nose ? 2.4 : 3.1, B, { nc: 1 }); for (const z of [-1, 1]) g.box(s * .3, .1, z, .1, .2, .7, MT.black, { nc: 1 }); } if (nose) { g.rbox(0, .7, 1.12, .6, .2, .5, .06, m(L.GLASS, 0x18242c), p => [p[0], p[1] - p[2] * .55, p[2]]); for (const s of [-.2, .2]) g.box(s, .42, 1.62, .12, .06, .05, m(L.LAMP, 0xfff1d0), { nc: 1 }); } g.box(0, 1.12, -.3, .5, .07, 1.2, MT.steel, { nc: 1 }); };
const train = [0, 1, 2, 3].map(i => { const q = mesh(geo(g => i === 3 ? g.at(0, 0, 0, Math.PI, g => coach(g, 1)) : coach(g, i === 0))); scene.add(q); return q; });
function railAt(d) { const L4 = RR * 2, K = L4 * 4; d = ((d % K) + K) % K; const e = d / L4 | 0, u = d - e * L4 - RR; return [[u, -RR, 1, 0], [RR, u, 0, 1], [-u, RR, -1, 0], [-RR, -u, 0, -1]][e]; }
const plane = mesh(geo(g => P.jet(g, 1.5))); scene.add(plane);
const balloon = mesh(geo(g => { const cs = [0xb8382f, 0xf0ece2, 0x24487a, 0xe0a52e]; g.lathe(0, 1.4, 0, [[.28, 0], [.9, .9], [1.55, 2.1], [1.7, 3], [1.5, 3.9], [.9, 4.55], [0, 4.8]], 24, u => m(L.CLOTH, cs[Math.floor(u * 23.99 / 3) % 4], 1)); g.rbox(0, 0, 0, .6, .45, .6, .08, m(L.WOOD, 0x9a6b3e, .3)); for (const a of [-1, 1]) for (const b of [-1, 1]) g.rod([a * .26, .42, b * .26], [a * .2, 1.4, b * .2], .012, MT.dark, 3); g.rbox(0, 1, 0, .12, .16, .12, .04, m(L.LAMP, 0xffa040)); })); scene.add(balloon);
const boatM = inst(geo(g => { const W = pm(0xf4f5f3); g.rbox(0, 0, 0, 1.3, .7, 4, .2, W, p => [p[0] * (p[2] > 0 ? 1 - Math.pow(p[2] / 2.05, 2) * .9 : 1) * (1 + p[1] * .5), p[1], p[2]]); g.box(0, .66, -.3, .9, .04, 2.6, MT.wood, { nc: 1 }); g.rbox(0, .68, -.1, .8, .36, 1.4, .12, W); g.rbox(0, .76, -.1, .84, .16, 1.2, .06, m(L.GLASS, 0x1d2b34)); g.rod([0, .7, .4], [0, 5, .4], .035, MT.white, 6).rod([0, 1.3, .4], [0, 1.3, -1.7], .03, MT.white, 5); const S = m(L.CLOTH, 0xfbfaf4, 1); for (const s of [1, -1]) { const t = (a, b, c) => { const i = g.v(a, [s, 0, 0], a[2], a[1], S); g.v(b, [s, 0, 0], b[2], b[1], S); g.v(c, [s, 0, 0], c[2], c[1], S); s > 0 ? g.ix.push(i, i + 1, i + 2) : g.ix.push(i, i + 2, i + 1); }; t([s * .01, 1.35, .35], [s * .01, 1.35, -1.65], [s * .01, 4.8, .35]); t([s * .01, .9, 1.85], [s * .01, 1.1, .5], [s * .01, 4.5, .45]); } }), 6); const boatG0 = boatM.geometry;
function moveBig(t) {
  const has = !!st.n.station && !TH.era; rail.visible = has; if (has && railW !== W.id) { railW = W.id; drop(railP); railP = mesh(geo(g => { const C = m(L.CONC, 0xb4b5b2, 1); for (let u = -RR; u < RR; u += 5) for (const [x, z] of [[u, -RR], [RR, u], [-u, RR], [-RR, -u]]) if (W.D(x, z) > -.8) g.box(x, -5 - (W.deep || 0), z, 1, 4.9 + (W.deep || 0), 1, C, { nc: 1 }).box(x, -.35, z, 1.4, .3, 1.4, C, { nc: 1 }); })); scene.add(railP); } if (railP) railP.visible = has; train.forEach((q, i) => { q.visible = has; if (!has) return; const d = t * 5 - i * 3.42, a = railAt(d + 1.2), b = railAt(d - 1.2); q.position.set((a[0] + b[0]) / 2, .1, (a[1] + b[1]) / 2); q.rotation.y = Math.atan2(a[0] - b[0], a[1] - b[1]); });
  plane.visible = !!st.n.airport && !TH.era; if (plane.visible) { const a = -t * .09; plane.position.set(Math.cos(a) * 130, 36 + Math.sin(t * .3) * 2, Math.sin(a) * 108); plane.rotation.set(0, Math.atan2(Math.sin(a) * 130, -Math.cos(a) * 108), -.22, 'YXZ'); }
  balloon.visible = st.pop >= 40 && !TH.era; balloon.position.set(Math.cos(t * .02) * 36, 19 + Math.sin(t * .4) * .8, Math.sin(t * .02) * 36);
  boatAt.forEach(([bx, bz], i) => { const d = i % 2 ? 1 : -1, a = t * .05 * d + i * 1.3, r = W.env === 'river' ? 2 : 6; put(boatM, i, bx + Math.cos(a) * r, sea.position.y - .3 + Math.sin(t + i) * .05, bz + Math.sin(a) * r, d > 0 ? -a : Math.PI - a, 1.1, 1.1, Math.sin(t * .8 + i) * .02, Math.sin(t * .6 + i) * .05); }); boatM.count = boatAt.length; boatM.instanceMatrix.needsUpdate = true;
}
function burst(x, y, z, n = 26, cols = DUST, k = 1) { for (let i = 0; i < n && puffs.length < 160; i++) { const a = rnd(0, 6.3), v = rnd(.4, 1.8) * k; puffs.push({ x, y, z, vx: Math.cos(a) * v, vy: rnd(.2, 1.4), vz: Math.sin(a) * v, l: rnd(.7, 1.5), c: pick(cols), s: rnd(.25, .6) * k, r: rnd(0, 6) }); } }
function movePuffs(dt) { let i = 0; for (let k = puffs.length - 1; k >= 0; k--) { const p = puffs[k]; p.l -= dt; if (p.l <= 0) { puffs.splice(k, 1); continue; } p.vx *= 1 - dt * 1.6; p.vz *= 1 - dt * 1.6; p.x += p.vx * dt; p.y = Math.max(.1, p.y + p.vy * dt); p.z += p.vz * dt; put(puffM, i, p.x, p.y, p.z, p.r + p.l, p.s * Math.min(1, p.l * 1.6)); puffM.setColorAt(i++, COL.setHex(p.c)); } puffM.count = i; puffM.instanceMatrix.needsUpdate = true; if (puffM.instanceColor) puffM.instanceColor.needsUpdate = true; }
// ---- 공사장: 시대마다 다른 방법으로 짓는다 ----
const sites = new Map(), siteG = new Map(), roof0 = b => Math.min(9, Math.max(1.5, geoOf(b).userData.h * .86));
function openSite(b) {
  const w = DEF[b.id].s * 2 - .35, h = Math.round(roof0(b) * 2) / 2, key = TH.id + w + '|' + h; if (!siteG.has(key)) { const q = CR().site(w, h); siteG.set(key, { ...q, w, st: geo(q.st), mv: q.mv.map(e => ({ ...e, g: geo(e.g) })) }); }
  const q = siteG.get(key), o = new THREE.Group(), [x, z] = center(b); o.position.set(x, .05, z); o.rotation.y = ang(b.r); o.add(mesh(q.st)); const mv = q.mv.map(e => { const n = mesh(e.g); o.add(n); return n; }); scene.add(o); const site = { o, q, mv, x, z, a: ang(b.r), k: 0, beat: 0 }; sites.set(b, site); return site;
}
function endSites() { for (const s of sites.values()) scene.remove(s.o); sites.clear(); }
function moveSites(t, dt) {
  const K = CR().looks[4]; for (const [b, s] of sites) {
    if (b._a > 0 && anims.includes(b)) { s.k = clamp(1 - b._a / d0(b.id), 0, 1); s.q.mv.forEach((e, i) => e.up(s.mv[i], s.k, t)); const c = Math.cos(s.a), n = Math.sin(s.a); if (pn < PMAX - 12) s.q.men.forEach((f, i) => { const [x, z, ry, y = 0, lean = 0, go = 0] = f(s.k, t); drawP(4, s.x + x * c + z * n, .06 + y, s.z - x * n + z * c, ry + s.a, 1.05 - i % 3 * .05, go ? Math.sin(t * 11 + i) : 0, lean, K.cs[i % K.cs.length], K.hc ? K.hc[0] : HAIR[i % 4], K.lg[i % K.lg.length]); }); if ((s.beat -= dt) < 0) { s.beat = .42; SFX.work(s.q.snd); const w = s.q.w; burst(s.x + rnd(-w, w), .25, s.z + rnd(-w, w), 3, s.q.dust, .8); } }
    else { scene.remove(s.o); sites.delete(b); burst(s.x, .5, s.z, 22, s.q.dust, 1.3); }
  }
}

// ---- 낮과 밤, 비와 눈 ----
const skies = { auto: '🌤️', day: '☀️', night: '🌙', rain: '🌧️', snow: '❄️' };
let tod = .2, wet = 0, snowy = 0; const FN = 900, fallG = new THREE.BufferGeometry(), fallP = new Float32Array(FN * 6); fallG.setAttribute('position', new THREE.BufferAttribute(fallP, 3)); const fall = new THREE.LineSegments(fallG, new THREE.LineBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: .7 })); fall.frustumCulled = false; scene.add(fall);
const flakeG = new THREE.BufferGeometry(), flakeP = new Float32Array(FN * 3); flakeG.setAttribute('position', new THREE.BufferAttribute(flakeP, 3)); const flakes = new THREE.Points(flakeG, new THREE.PointsMaterial({ color: 0xffffff, size: .4 })); flakes.frustumCulled = false; scene.add(flakes); const FD = Array.from({ length: FN }, () => [Math.random(), Math.random(), Math.random()]);
const K3 = (...a) => a.map(c => new THREE.Color(c)), SK = { zen: K3(0x3a78b8, 0x4a5f92, 0x0a1230), hor: K3(0xc6dcea, 0xf0b48a, 0x1b2a4c), sun: K3(0xffefd6, 0xffa765, 0x93aee0) }, SKV = [[3.4, .5, .85], [2.6, .42, .6], [.7, .5, .3]], GRAY = new THREE.Color(0x9aabb7), lp = (a, k, o) => k < .5 ? o.copy(a[0]).lerp(a[1], k * 2) : o.copy(a[1]).lerp(a[2], k * 2 - 1), lv3 = (i, k) => k < .5 ? SKV[0][i] + (SKV[1][i] - SKV[0][i]) * k * 2 : SKV[1][i] + (SKV[2][i] - SKV[1][i]) * (k * 2 - 1);
let nightNow = 0, evSky = null, dust = 0; const SANDY = new THREE.Color(0xd8b27a);
function moveSky(t, dt) {
  const mo = evSky || S.sky; if (mo === 'auto') tod = (tod + dt / 260) % 1; U.uTime.value = t;
  const wantN = mo === 'night' ? 1 : mo === 'auto' && tod > .55 ? clamp(tod < .9 ? (tod - .55) / .1 : (1 - tod) / .1, 0, 1) : 0; nightNow += (wantN - nightNow) * Math.min(1, dt * 1.5);
  wet += ((mo === 'rain' ? 1 : 0) - wet) * Math.min(1, dt * 2); snowy += ((mo === 'snow' ? 1 : 0) - snowy) * Math.min(1, dt * .8);
  const n = nightNow, g = (wet * .75 + snowy * .6) * (1 - n); lp(SK.zen, n, skyU.zen.value).lerp(GRAY, g); lp(SK.hor, n, skyU.hor.value).lerp(GRAY, g * .8); dust += ((mo === 'dust' ? 1 : 0) - dust) * Math.min(1, dt); if (dust > .01) { skyU.hor.value.lerp(SANDY, dust * .8 * (1 - n)); skyU.zen.value.lerp(SANDY, dust * .6 * (1 - n)); } { const f = Math.max(1, view.dist / 72); scene.fog.near = 120 * f * (1 - dust * .7); scene.fog.far = 460 * f * (1 - dust * .45); } scene.fog.color.copy(skyU.hor.value); skyU.cover.value = .5 + wet * .4 + snowy * .3; lp(SK.sun, n, sun.color); skyU.sunC.value.copy(sun.color).multiplyScalar(1 - g); sun.intensity = lv3(0, n) * (1 - g * .72); hemi.intensity = lv3(1, n) * (1 + g * .9); scene.environmentIntensity = lv3(2, n); U.uNight.value = clamp(n * 1.35 - .3, 0, 1); U.uSnow.value = snowy; U.uWet.value = wet; poolM.opacity = U.uNight.value * .75; beamM.opacity = U.uNight.value * .5;
  const w = 60, h = 34, tx = view.x, tz = view.z; fall.visible = wet > .1; flakes.visible = snowy > .1;
  if (fall.visible) { for (let i = 0; i < FN; i++) { const f = FD[i], x = tx + (f[0] - .5) * w * 1.6, z = tz + (f[2] - .5) * w * 1.6, y = h - ((t * 26 + f[1] * h) % h), j = i * 6; fallP[j] = x; fallP[j + 1] = y; fallP[j + 2] = z; fallP[j + 3] = x; fallP[j + 4] = y + .8; fallP[j + 5] = z; } fallG.attributes.position.needsUpdate = true; }
  if (flakes.visible) { for (let i = 0; i < FN; i++) { const f = FD[i], j = i * 3; flakeP[j] = tx + (f[0] - .5) * w * 1.6 + Math.sin(t + i); flakeP[j + 1] = h - ((t * 3.5 + f[1] * h) % h); flakeP[j + 2] = tz + (f[2] - .5) * w * 1.6 + Math.cos(t * .8 + i); } flakeG.attributes.position.needsUpdate = true; }
}

// ================= 카메라 =================
const view = { x: 0, z: 0, yaw: .7, pitch: .82, dist: 62, wyaw: .7, wdist: 62, wx: 0, wz: 0 };
function resize() { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, quality.lv > 0 ? 1 : 1.75) * (quality.lv > 2 ? .75 : 1)); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 46 : 34; cam.updateProjectionMatrix(); if (state === 'edit') edCam(); }
const quality = { lv: 0, n: 0, sum: 0, hold: 0 };
function watchSpeed(raw) {   // 느린 태블릿이면 저절로 가볍게
  if (raw > .5 || document.hidden || conf.fixed) return; quality.sum += raw; if (++quality.n < 90) return; const avg = quality.sum / quality.n; quality.n = quality.sum = 0; if (avg > .036 && quality.lv < 3) { quality.lv++; if (quality.lv === 2) { sun.shadow.mapSize.set(1024, 1024); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } crowd(); drawGround(); } if (quality.lv === 3) sun.castShadow = false; resize(); }
}
function moveCam(dt) {
  const e = Math.min(1, dt * 9); view.wdist = clamp(view.wdist, 7, 230); view.wx = clamp(view.wx, -HALF, HALF); view.wz = clamp(view.wz, -HALF, HALF); view.dist += (view.wdist - view.dist) * e; view.x += (view.wx - view.x) * e; view.z += (view.wz - view.z) * e; view.yaw += (view.wyaw - view.yaw) * e;
  const pt = view.pitch * clamp(.52 + view.dist / 95, .56, 1), c = Math.cos(pt) * view.dist; dome.position.set(view.x, 0, view.z); { const x = view.x + Math.sin(view.yaw) * c, z = view.z + Math.cos(view.yaw) * c; cam.position.set(x, Math.max(Math.sin(pt) * view.dist, W.M(x, z) + 2.5), z); } setLod(view.dist > 58); { const nr = view.dist > 40 ? 2 : .3; if (cam.near !== nr) { cam.near = nr; cam.updateProjectionMatrix(); } } cam.lookAt(view.x, 0, view.z); lightAt(view.x, view.z, clamp(view.dist * .85, 12, 96));
}
let lastExt = 0;
function lightAt(x, z, ext) { sun.target.position.set(x, 0, z); sun.position.set(x + 85.5, 103.5, z + 54); if (Math.abs(ext - lastExt) > 1) { lastExt = ext; const c = sun.shadow.camera; c.left = c.bottom = -ext; c.right = c.top = ext; c.near = 1; c.far = 320; c.updateProjectionMatrix(); } }
const RC = new THREE.Raycaster(), P2 = new THREE.Vector2();
const ray = (px, py) => { P2.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); RC.setFromCamera(P2, cam); return RC.ray; };
function floorAt(px, py) { const r = ray(px, py), k = -r.origin.y / r.direction.y; return k > 0 ? [r.origin.x + r.direction.x * k, r.origin.z + r.direction.z * k] : null; }
const tileAt = (px, py) => { const f = floorAt(px, py); if (!f) return null; const x = Math.floor((f[0] + HALF) / T), z = Math.floor((f[1] + HALF) / T); return x < 0 || z < 0 || x >= N || z >= N ? null : [x, z]; };
function buildingAt(px, py) {   // 높은 건물의 윗부분을 눌러도 찾기
  const r = ray(px, py), d = r.direction, o = r.origin; for (let k = Math.max(0, (21 - o.y) / d.y); k < 340; k += .2) { const y = o.y + d.y * k; if (y < 0) break; const x = Math.floor((o.x + d.x * k + HALF) / T), z = Math.floor((o.z + d.z * k + HALF) / T); if (x < 0 || z < 0 || x >= N || z >= N) continue; const b = occ[x + z * N]; if (b && (y < .4 || solid(o.x + d.x * k, y, o.z + d.z * k))) return b; } return null;
}
const PV = new THREE.Vector3(), scr = (x, y, z) => { PV.set(x, y, z).project(cam); return [(PV.x + 1) / 2 * innerWidth, (1 - PV.y) / 2 * innerHeight, PV.z < 1]; };

// ================= 짓기 =================
let tool = null, cat = null, ghost = null, sel = null, busy = false;
const ghostMat = CityMat.material('', { transparent: true, opacity: .8 }), padMat = new THREE.MeshBasicMaterial({ color: 0x20c997, transparent: true, opacity: .5, depthWrite: false }), pad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), padMat), ghostMesh = new THREE.Mesh(new THREE.BufferGeometry(), ghostMat), arrow = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-.5, 0], [.5, 0], [0, .8]].map(q => new THREE.Vector2(...q)))).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); pad.position.y = .2; pad.visible = ghostMesh.visible = arrow.visible = false; scene.add(pad, ghostMesh, arrow);
const ringM = new THREE.Mesh(new THREE.RingGeometry(UR - .5, UR, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: .85, depthWrite: false })); ringM.position.y = .25; ringM.visible = false; scene.add(ringM);
const free = (x, z, s, me) => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const a = x + i, b = z + j; if (a < 0 || b < 0 || a >= N || b >= N || !open(a, b) || wm[a + b * N] || mm[a + b * N] || roads.has(a + b * N)) return false; const o = occ[a + b * N]; if (o && o !== me) return false; } return true; };
function faceRoad(x, z, s) { for (let i = 0; i < s; i++) { if (isRoad(x + i, z + s)) return 0; if (isRoad(x + s, z + i)) return 1; if (isRoad(x + i, z - 1)) return 2; if (isRoad(x - 1, z + i)) return 3; } return null; }
const canPay = c => S.easy || S.coin >= c;
function beginGhost(id, o = {}) {
  closeCard(); const d = DEF[id], s = d.s, tv = [Math.floor((view.wx + HALF) / T), Math.floor((view.wz + HALF) / T)]; ghost = { id, lv: 1, k: Math.random() * (d.vars || 1) | 0, r: 0, d: o.d, move: o.move, auto: true };
  if (o.move) Object.assign(ghost, { lv: o.move.lv, k: o.move.k, r: o.move.r, d: o.move.d, auto: false });
  // 화면 가운데에서 가장 가까운 빈자리(되도록 길 옆)
  let best = null, bs = 1e9; for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (free(x, z, s, o.move)) { const q = Math.hypot(x + s / 2 - .5 - tv[0], z + s / 2 - .5 - tv[1]) + (roads.size && faceRoad(x, z, s) === null ? 4 : 0); if (q < bs) { bs = q; best = [x, z]; } }
  if (!best && !o.move) { toast('빈 땅이 없어요. 땅을 넓혀 보세요!'); ghost = null; return; } const g = o.move ? [o.move.x, o.move.z] : best; ghostMesh.geometry = geoOf(ghost); ghostMesh.visible = pad.visible = arrow.visible = true; moveGhost(g[0], g[1]); ringM.visible = id === 'util';
  $('place').hidden = false; $('hint').hidden = true; setT('p-ok', o.move ? '✔ 여기로 옮기기' : '✔ 여기에 짓기'); $('tray').hidden = true;
}
function moveGhost(x, z) { const s = DEF[ghost.id].s; ghost.x = clamp(x, 0, N - s); ghost.z = clamp(z, 0, N - s); if (ghost.auto) { const f = faceRoad(ghost.x, ghost.z, s); if (f !== null) ghost.r = f; } ghost.ok = free(ghost.x, ghost.z, s, ghost.move); const [cx, cz] = center(ghost); ghostMesh.position.set(cx, .05, cz); ringM.position.set(cx, .25, cz); ghostMesh.rotation.y = ang(ghost.r); pad.position.set(cx, .2, cz); pad.scale.set(s * T, 1, s * T); padMat.color.setHex(ghost.ok ? 0x20c997 : 0xef5148); const q = s * T / 2 + 1; arrow.position.set(cx + Math.sin(ang(ghost.r)) * q, .35, cz + Math.cos(ang(ghost.r)) * q); arrow.rotation.y = ang(ghost.r); $('p-ok').disabled = !ghost.ok; }
function endGhost() { ghost = null; ringM.visible = ghostMesh.visible = pad.visible = arrow.visible = false; $('place').hidden = true; }
function okGhost() {
  if (!ghost || !ghost.ok || busy) return; const g = ghost, d = DEF[g.id];
  if (g.move) { Object.assign(g.move, { x: g.x, z: g.z, r: g.r }); endGhost(); SFX.put(); drawBuildings(); changed(); save(); return; }
  const pr = price(d); if (!canPay(pr)) return toast('코인이 모자라요. 가게의 코인을 모아 보세요!');
  askQuiz(`${d.name} 짓기`, first => { if (!S.easy) { S.coin -= pr; } endGhost(); addBuilding({ id: g.id, x: g.x, z: g.z, r: g.r, lv: 1, k: g.k, d: g.d, t: 0 }, first); setTool(null); openTray(null); }, pr);
}
let anims = [];
function addBuilding(b, first) {
  b._a = d0(b.id); S.b.push(b); newest = b; drawBuildings(); anims.push(b); const d = DEF[b.id], [x, z] = center(b); if (d.quick) SFX.put(); else { SFX.build(); setTimeout(() => { burst(x, .4, z, 26); const p = people.find(q => Math.hypot(q.px - x, q.pz - z) < 6); if (p) talk(p, pick(['우리 도시 최고!', '와, 새 건물이다!', '여기로 이사 왔어요!'])); }, d0(b.id) * 1000); }
  changed(); if (!S.b.length) return; if (S.easy || first === undefined) speak(d.say); if (!b._ok) toast('길과 이어야 주민이 와요. 옆에 길을 놓아 보세요!'); save();
}
const d0 = id => DEF[id].quick ? .35 : DEF[id].s > 1 ? 4.6 : 3.6;   // 짓는 데 걸리는 시간(초)
const speak = t => { if (S.easy && state !== 'home') Quiz.say(t); };
function paintRoad(x, z) {
  const k = x + z * N; if (roads.has(k) || !open(x, z) || occ[k] || mm[k]) return; const c = wm[k] ? 20 : 5; if (!canPay(c)) return toast('코인이 모자라요!'); if (!S.easy) S.coin -= c; roads.add(k); SFX.road(); drawRoads(x, z); changed(); if (roads.size > 1 && roads.size % 6 === 0) newest = null;
}
function quickPut(x, z) { const d = DEF[tool]; if (!free(x, z, 1)) return; const pr = price(d); if (!canPay(pr)) return toast('코인이 모자라요!'); if (!S.easy) S.coin -= pr; addBuilding({ id: d.id, x, z, r: Math.random() * 4 | 0, lv: 1, k: Math.random() * d.vars | 0, t: 0 }, true); }
function removeAt(x, z) {
  const k = x + z * N; if (roads.has(k)) { roads.delete(k); SFX.del(); drawRoads(x, z); changed(); if (!S.easy) S.coin += wm[k] ? 10 : 2; return; } const b = occ[k]; if (!b) return; if (DEF[b.id].quick) return removeB(b); if (S.b.includes(b)) openCard(b);
}
function removeB(b) { S.b.splice(S.b.indexOf(b), 1); const [x, z] = center(b), d = DEF[b.id]; if (!S.easy) S.coin += Math.floor(price(d) / 2); SFX.del(); burst(x, .4, z, 24); anims = anims.filter(a => a !== b); closeCard(); drawBuildings(); changed(); save(); }

// ---- 건물 카드 ----
// ---- 그림 단추 ---- (글 속의 그림 글자를 선 굵기가 같은 그림으로 바꿔 보여 준다)
const G1 = 'fill="currentColor"', LN = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"', icP = (d, a = LN) => `<path d="${d}" ${a}/>`;
const CLOUD = 'M7 17a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.5-1A4.5 4.5 0 0 1 17 17z', RAYS = 'M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4', FACE = '<circle cx="12" cy="12" r="9" ' + LN + '/><circle cx="8.8" cy="10" r="1.2" fill="currentColor"/><circle cx="15.2" cy="10" r="1.2" fill="currentColor"/>';
const ICO = { '🛣️': icP('M8 3 4 21h16L16 3z') + icP('M12 5v3M12 11v3M12 17v3'), '🏠': icP('M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-6h4v6'), '🥐': icP('M4 10h16v10H4zM3 10l2-6h14l2 6M8 10V4.5M12 10V4M16 10V4.500M9.5 20v-6h5v6'), '🚒': icP('M12 3l8 3v5.500c0 5-3.5 8-8 9.5-4.5-1.5-8-4.5-8-9.500V6z') + icP('M12 8.500v7M8.5 12h7'), '🎡': '<circle cx="12" cy="10.5" r="7.5" ' + LN + '/>' + icP('M12 3v15M4.5 10.500h15M6.7 5.200l10.6 10.600M17.3 5.2 6.7 15.800M12 10.5 8 21M12 10.5 16 21M6 21h12'), '🌳': icP('M12 21v-8M12 15l3-2.500M8 16a4.5 4.5 0 0 1-2.5-8A5 5 0 0 1 12 3.5 5 5 0 0 1 18.5 8 4.5 4.5 0 0 1 16 16z'), '🌲': icP('M12 3 6.5 10H9l-4 6h14l-4-6h2.500zM12 16v5'), '🧱': icP('M4 20h16M6 20V9l6-5 6 5v11M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01'), '🧹': icP('M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10.5 11v5M13.5 11v5'), '🚶': '<circle cx="13" cy="4.5" r="2" ' + G1 + '/>' + icP('M12.5 8.5 11 14l-3 6.500M11 14l3.5 2.5 1 4M12.5 8.5 8.5 10.5 7.5 13.500M12.5 8.500l2 3 3 1'), '🚗': icP('M4 16v-3.500l2-.5 2-5h8l2.5 5 1.5.5V16zM8 12h8.5') + '<circle cx="7.5" cy="16.5" r="2" ' + G1 + '/><circle cx="16.5" cy="16.5" r="2" ' + G1 + '/>',
  '🪙': '<circle cx="12" cy="12" r="10" fill="#e3a51f"/><circle cx="12" cy="12" r="7" fill="#f7cf57"/><path d="M14.8 9.700a3.6 3.6 0 1 0 0 4.6" fill="none" stroke="#96650a" stroke-width="2.2" stroke-linecap="round"/>', '⭐': '<path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.500L2.5 9.400l6.6-.9z" fill="#f2b632"/>', '🧑‍🤝‍🧑': '<circle cx="8.5" cy="8" r="3.2" ' + LN + '/><circle cx="16.5" cy="9" r="2.5" ' + LN + '/>' + icP('M2.5 19.500c0-4 2.5-6 6-6s6 2 6 6M16.5 14c3 0 5 1.8 5 5'), '😄': FACE + icP('M7.5 13.500a4.8 4.8 0 0 0 9 0z', G1), '😊': FACE + icP('M8 14a5 5 0 0 0 8 0'), '🙂': FACE + icP('M8 14a5 5 0 0 0 8 0'), '😟': FACE + icP('M8.5 16a4.5 4.5 0 0 1 7 0'),
  '☀️': '<circle cx="12" cy="12" r="4.2" ' + LN + '/>' + icP(RAYS), '🌤️': '<circle cx="8" cy="8" r="3" ' + LN + '/>' + icP('M8 2v1.200M2 8h1.200M3.8 3.800l.8.8M12.2 3.800l-.8.8M10 20a3.5 3.5 0 0 1-.3-7 4.7 4.7 0 0 1 9-.8 3.9 3.9 0 0 1-.2 7.800z'), '🌙': icP('M20 14.500A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500z'), '🌧️': icP(CLOUD) + icP('M8 20l-.8 1.500M12.5 20l-.8 1.500M17 20l-.8 1.5'), '❄️': icP('M12 2.500v19M3.8 7.200l16.4 9.600M20.2 7.2 3.8 16.800M9.5 4 12 6.3 14.5 4M9.5 20l2.5-2.3 2.5 2.3'), '⚙️': icP('M4 7h9M18 7h2M4 17h2M11 17h9') + '<circle cx="15.5" cy="7" r="2.5" ' + LN + '/><circle cx="8.5" cy="17" r="2.5" ' + LN + '/>',
  '🔊': icP('M4 9.500v5h3.500L12 18.500v-13L7.5 9.500zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.500a7.8 7.8 0 0 1 0 11'), '🔒': icP('M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3'), '✏️': icP('M4 20l1-4.500L16 4.500l3.5 3.500L8.5 19zM14 6.500l3.5 3.5'), '✋': icP('M12 3v18M3 12h18M9.5 5.5 12 3l2.5 2.500M9.5 18.5 12 21l2.5-2.500M5.5 9.5 3 12l2.5 2.500M18.5 9.5 21 12l-2.5 2.5'), '🚀': icP('M12 2.500c4 3 5 7 4 12.500H8c-1-5.5 0-9.5 4-12.500zM8 11l-3.5 4v3L8 15.500M16 11l3.5 4v3L16 15.500M10.5 18.5 12 21.500l1.5-3') + '<circle cx="12" cy="9" r="1.5" ' + G1 + '/>', '📚': icP('M12 6.500C10 5 7 4.5 3.5 5v13.500c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.500V5C17 4.5 14 5 12 6.500zM12 6.500V20'), '⬆': icP('M12 20V5M6 11l6-6 6 6'), '✔': icP('M5 12.500l4.5 4.500L19 7'), '✕': icP('M6 6l12 12M18 6 6 18'), '🎨': icP('M12 3.500a8.5 8.5 0 1 0 0 17c1.5 0 2-1 1.5-2.2-.6-1.5.3-2.8 2-2.800h2.500a3 3 0 0 0 3-3c0-5-4-9-9-9z') + '<circle cx="8" cy="10" r="1.3" ' + G1 + '/><circle cx="12" cy="7.5" r="1.3" ' + G1 + '/><circle cx="16" cy="10" r="1.3" ' + G1 + '/>', '🧽': icP('M8 20 3.5 15.500l10-10L20 12l-8 8zM8.5 10.5 15 17M8 20h12'), '🦋': icP('M12 3v18M9 7 4 17h5zM15 7l5 10h-5z'), '🎉': '', '⚡': '<path d="M13 2 4.500 13.500H11L9.500 22 19 10h-6.500z" fill="#f2b632"/>', '🗺️': icP('M3.5 6.500 9 4l6 2.500L20.5 4v13.500L15 20l-6-2.500L3.5 20zM9 4v13.500M15 6.500V20'), '🚩': icP('M6 21V4M6 4.500c4-2 7 2 12.500 0V14c-5.500 2-8.500-2-12.500 0') };
const ICRE = new RegExp(Object.keys(ICO).sort((a, b) => b.length - a.length).join('|'), 'gu');
function iconize(e) { const w = document.createTreeWalker(e, 4), l = []; while (w.nextNode()) if (w.currentNode.data.search(ICRE) >= 0) l.push(w.currentNode); for (const n of l) { const f = document.createDocumentFragment(); let at = 0; for (const q of n.data.matchAll(ICRE)) { f.append(n.data.slice(at, q.index)); at = q.index + q[0].length; if (!ICO[q[0]]) continue; const s = document.createElement('span'); s.className = 'ic'; s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[q[0]]}</svg>`; f.append(s); } f.append(n.data.slice(at)); n.replaceWith(f); } return e; }
const setT = (id, t) => { const e = $(id); if (e._t !== t) { e._t = t; e.textContent = t; iconize(e); } };
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return props.className === 'q-pic' ? e : iconize(e); };
function openCard(b) {
  sel = b; const d = DEF[b.id], c = $('card'), row = el('div', { className: 'row' }); c.replaceChildren(el('button', { className: 'close', textContent: '✕', ariaLabel: '닫기', onclick: closeCard }), el('h3', { textContent: d.name + (b.lv > 1 ? ' ' + '⭐'.repeat(b.lv) : '') })); const bits = [];
  if (d.pop) bits.push(`주민 ${Math.round(d.pop * mul(b.lv))}명이 살아요.`); if (d.pay && !S.easy) bits.push(`코인을 ${Math.round(d.pay * mul(b.lv))}개씩 벌어요.`); if (d.fun) bits.push('주민이 즐거워해요.'); if (d.eco) bits.push('공기가 맑아져요.'); if (d.safe) bits.push('도시를 안전하게 지켜요.'); if (d.edu) bits.push('새로운 것을 배워요.'); if (d.pop && b._srv) bits.push(W.util[2]); if (b.id === 'util') bits.push('노란 동그라미 안의 집을 돌봐요.'); if (!b._ok) bits.unshift('길과 이어지지 않아서 쉬고 있어요.'); c.append(el('p', { textContent: bits.join(' ') }));
  if (d.up && b.lv < 3) { const p = Math.round(price(d) * (b.lv + .5)); row.append(el('button', { className: 'btn go', textContent: S.easy ? '⬆ 더 크게' : `⬆ 더 크게 🪙${p}`, onclick: () => { if (!canPay(p)) return toast('코인이 모자라요!'); askQuiz(`${d.name} 더 크게 짓기`, () => { if (!S.easy) S.coin -= p; b.lv++; S.ups++; b._a = d0(b.id); if (!anims.includes(b)) anims.push(b); newest = b; closeCard(); SFX.build(); drawBuildings(); const [x, z] = center(b); setTimeout(() => burst(x, .4, z, 26), 900); changed(); save(); }, p); } })); }
  if (b._launch) row.append(el('button', { className: 'btn go', textContent: '🚀 발사!', onclick: () => { b._launch(); SFX.level(); closeCard(); } }));
  row.append(el('button', { className: 'btn', textContent: '✋ 옮기기', onclick: () => beginGhost(b.id, { move: b }) })); let sure = false; const del = el('button', { className: 'btn', textContent: '🧹 치우기', onclick: () => { if (sure) return removeB(b); sure = true; del.textContent = '정말 치울까요?'; del.className = 'btn warn'; } }); row.append(del); c.append(row); c.hidden = false; $('tray').hidden = true; speak(d.say);
}
function closeCard() { sel = null; $('card').hidden = true; if (cat && !ghost) $('tray').hidden = false; }
function landCard() {
  const c = $('card'), n = S.land + 1; if (n >= LAND.length) return toast('이곳은 전부 우리 땅이에요!'); sel = null; const p = LANDCOST[n], ok = S.easy || S.lvl >= LANDLV[n]; c.replaceChildren(el('button', { className: 'close', textContent: '✕', ariaLabel: '닫기', onclick: closeCard }), el('h3', { textContent: '🌲 땅 넓히기' }), el('p', { textContent: ok ? '땅을 넓히면 건물을 더 많이 지을 수 있어요.' : `도시가 ${LANDLV[n]}단계가 되면 열 수 있어요.` }));
  if (ok) c.append(el('div', { className: 'row' }, el('button', { className: 'btn go', textContent: S.easy ? '땅 넓히기' : `땅 넓히기 🪙${p.toLocaleString()}`, onclick: () => { if (!canPay(p)) return toast('코인이 모자라요!'); if (!S.easy) S.coin -= p; S.land = n; closeCard(); drawGround(); SFX.level(); view.wdist = 80 + n * 12; for (let i = 0; i < 4; i++) burst(rnd(-20, 20), .4, rnd(-20, 20), 20); toast('땅이 넓어졌어요!'); changed(); save(); } }))); c.hidden = false; $('tray').hidden = true;
}

// ================= 문제 =================
// 틀리면 정답을 보여 준 뒤 같은 난이도의 다른 문제로 바꾼다. prev: 방금 틀린 문제, tries: 지금까지 틀린 횟수
function askQuiz(title, ok, price = 0, prev = null, tries = 0) {
  busy = true; const q = Quiz.make(S.qlv, prev); Quiz.current = q; if (!prev) S.q++;
  const msg = el('div', { className: 'q-msg', textContent: prev ? '다른 문제예요. 맞히면 지을 수 있어요!' : '' }), ch = el('div', { className: 'q-ch' + (q.ch.length === 3 ? ' three' : '') }), sayB = el('button', { className: 'btn small', textContent: '🔊 읽어 주기', onclick: () => Quiz.read(q) });
  const text = el('div', { className: 'q-text' }); text.innerHTML = q.q; q.ch.forEach(c => { const b = el('button'); b.innerHTML = c; if (q.ch.some(o => Quiz.plain(o).length > 6)) b.classList.add('long'); b.onclick = () => { if (q.done || b.classList.contains('no')) return; if (c === q.ans) { window.PGPlay?.quiz(true, q.subj); q.done = q.right = true; b.classList.add('yes'); SFX.right(); Quiz.stop(); const first = tries === 0; if (first) { S.q1++; S.star += 1 + (S.easy ? abl('study') : 0); } const bonus = first && !S.easy ? Math.round(Math.max(10, price * .2) * (1 + .5 * abl('study'))) : 0; S.coin += bonus; msg.textContent = first ? (bonus ? `정답! 보너스 🪙${bonus}` : '정답! 별 하나를 얻었어요 ⭐') : '맞았어요! 🎉'; setTimeout(() => { closeModal(); ok(first); hud(); }, 950); } else { window.PGPlay?.quiz(false, q.subj); q.done = true; b.classList.add('no'); SFX.wrong(); Quiz.stop(); const k = q.ch.indexOf(q.ans); if (k >= 0) ch.children[k].classList.add('yes'); msg.textContent = '아깝다! 초록색이 정답이에요. 다른 문제가 나와요!'; if (S.qlv !== 'g6') Quiz.miss(q); setTimeout(() => { if (Quiz.current === q) askQuiz(title, ok, price, q, tries + 1); }, S.qlv === 'g6' ? 2600 : 4200); } }; ch.append(b); });
  openModal(el('div', { className: 'q-head' }, el('span', { textContent: `${Quiz.SUBJ_NAME[q.subj]} · ${title}` }), ...(Quiz.canSpeak ? [sayB] : [])), el('div', { className: 'q-pic', textContent: q.pic || '' }), text, ch, msg, el('div', { className: 'row' }, el('button', { className: 'btn small', textContent: '나중에 지을래요', onclick: () => { if (!q.right) closeModal(); } })));
  if (S.qlv !== 'g6' || q.en) Quiz.read(q);
}
function openModal(...n) { $('box').replaceChildren(...n); $('modal').hidden = false; $('box').scrollTop = 0; hideToast(); }
function closeModal() { $('modal').hidden = true; busy = false; Quiz.current = null; Quiz.stop(); }
let toastT = 0; const hideToast = () => $('toast').classList.remove('on'); function toast(t) { setT('toast', t); $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2600); speak(t.replace(ICRE, '')); }

// ================= 부탁(미션)과 단계 =================
const n = id => st.n[id] || 0, cnt = c => S.b.filter(b => DEF[b.id].cat === c).length;
const MIS = [
  ['길을 6칸 놓아 주세요', () => roads.size, 6, 60], ['길 옆에 작은 집을 3채 지어 주세요', () => n('house'), 3, 120], ['식빵 가게가 필요해요', () => n('bakery'), 1, 100], ['공원에서 놀고 싶어요', () => n('park'), 1, 100], ['가게 위에 뜬 코인을 3번 모아 봐요', () => S.got || 0, 3, 100], ['🧱 내 건물을 직접 만들어 지어 봐요', () => n('my'), 1, 200], ['주민을 30명으로 늘려 주세요', () => st.pop, 30, 200], ['소방서를 지어 주세요', () => n('fire'), 1, 200], ['나무나 꽃밭을 8개 심어 주세요', () => n('tree') + n('flower'), 8, 150], ['건물 하나를 더 크게 지어 봐요', () => S.ups, 1, 200], ['🚶 내려가서 도시를 걸어 봐요', () => S.walked, 1, 150], ['주민을 80명으로 늘려 주세요', () => st.pop, 80, 300], ['땅을 한 번 넓혀 주세요', () => S.land, 1, 300], ['학교에 가고 싶어요', () => n('school'), 1, 400], ['칙칙폭폭 기차역을 지어 주세요', () => n('station'), 1, 500], ['행복을 85까지 올려 주세요', () => st.pop >= 80 ? st.happy : 0, 85, 400], ['구름 아파트를 지어 주세요', () => n('apt'), 1, 500], ['놀이공원에 가고 싶어요!', () => n('fair'), 1, 700], ['공항을 지어 비행기를 띄워요', () => n('airport'), 1, 900], ['주민을 300명으로 늘려 주세요', () => st.pop, 300, 1000], ['로켓 기지를 지어 우주로!', () => n('rocket'), 1, 2000]
];
const EASYM = [['작은 집을 지어 볼까요?', () => n('house'), 1], ['길을 4칸 놓아 볼까요?', () => roads.size, 4], ['나무를 3그루 심어 볼까요?', () => n('tree'), 3], ['식빵 가게를 지어 볼까요?', () => n('bakery'), 1], ['오리 연못을 만들어 볼까요?', () => n('pond'), 1], ['소방서를 지어 볼까요?', () => n('fire'), 1], ['꽃밭을 3개 만들어 볼까요?', () => n('flower'), 3], ['내 건물을 만들어 볼까요?', () => n('my'), 1], ['내려가서 걸어 볼까요?', () => S.walked, 1], ['기차역을 지어 볼까요?', () => n('station'), 1], ['놀이공원을 지어 볼까요?', () => n('fair'), 1], ['학교를 지어 볼까요?', () => n('school'), 1], ['공항을 지어 볼까요?', () => n('airport'), 1], ['돌 성을 지어 볼까요?', () => n('castle'), 1], ['로켓 기지를 지어 볼까요?', () => n('rocket'), 1]];
const missions = () => S.easy ? EASYM : MIS;
function curMission() { if (S.terr !== 'green') return stepLine(); const L = missions(); if (S.mis < L.length) return L[S.mis]; const k = S.mis - L.length + 1, base = S.easy ? [`건물을 ${k * 5 + 15}개로 늘려 볼까요?`, () => st.total, k * 5 + 15] : [`주민을 ${300 + k * 60}명으로 늘려 주세요`, () => st.pop, 300 + k * 60, 800]; return base; }
let misWait = 0;
function checkMission() { if (S.demo || misWait || state === 'home' || S.terr !== 'green') return; const m = curMission(); if (m[1]() < m[2]) return; misWait = 1; setTimeout(() => { misWait = 0; if (!S || S.demo || S.terr !== 'green') return; S.mis++; S.star += 1; if (m[3] && !S.easy) S.coin += m[3]; SFX.level(); toast(S.easy ? '참 잘했어요! 별을 하나 받았어요' : `부탁을 들어줬어요! 🪙${m[3]}`); hud(); const nx = curMission(); if (S.easy) setTimeout(() => { if (state === 'play' && !busy) speak(nx[0]); }, 3400); save(); checkMission(); }, 1500); }
function checkLevel() {
  if (S.demo || S.easy) return; let l = 1; while (l < LVS.length && totalPop() >= LVS[l]) l++; if (l <= S.lvl) return; const from = S.lvl; S.lvl = l; const gift = 100 * l; S.coin += gift; const list = B.filter(b => b.lv > from && b.lv <= l && !TH.hide.includes(b.id));
  const show = () => { if (state !== 'play' || busy) return setTimeout(show, 700); busy = true; SFX.level(); openModal(el('h2', { textContent: `🎉 도시가 ${l}단계가 되었어요!` }), el('p', { textContent: `선물로 🪙${gift}을 받았어요.` + (list.length ? ' 새 건물도 열렸어요!' : '') }), el('div', { className: 'news' }, ...list.map(b => el('div', {}, el('img', { src: thumb(b.id), alt: '' }), b.name))), el('div', { className: 'row' }, el('button', { className: 'btn go', textContent: '좋아요!', onclick: closeModal }))); }; setTimeout(show, 2200);
}

// ================= 지형마다 다른 도전 =================
const CNT = { house: '채', villa: '채', apt: '채' }, homesIn = f => S.b.filter(b => DEF[b.id].pop && b._ok && f(b)).length;
const landsOf = () => { const c = {}; for (const b of S.b) if (DEF[b.id].pop && b._ok) { const k = comp[b.x + b.z * N]; c[k] = (c[k] || 0) + 1; } return Object.values(c).sort((a, b) => b - a); };
const GOAL = {   // 이름, 지금 얼마나 했는지
  nature: [g => `나무·꽃밭·공원 ${g}개`, () => cnt('nature')], served: [g => `${W.util[0]} 가까이에 집 ${g}채`, () => st.served], roads: [g => `길 ${g}칸`, () => roads.size], bridge: [g => `${W.deep ? '골짜기' : '물'} 위에 다리 ${g}칸`, () => [...roads].filter(k => wm[k]).length],
  across: [g => W.deep ? `골짜기 건너편에 집 ${g}채` : `강 건너편에 집 ${g}채`, () => landsOf()[1] || 0], lands: [g => `물로 나뉜 땅 ${g}곳에 집`, () => landsOf().length], pop: [g => `주민 ${g}명`, () => st.pop], happy: [g => `행복 ${g}`, () => st.pop >= 20 ? st.happy : 0], shops: [g => `가게 ${g}곳`, () => cnt('shop')],
  safe: [g => `화산에서 먼 집 ${g}채`, () => homesIn(b => { const [x, z] = center(b); return Math.hypot(x - W.lava[0], z - W.lava[1]) > 52; })], foot: [g => `산기슭에 집 ${g}채`, () => homesIn(b => { const [x, z] = center(b); for (let i = 0; i < 12; i++) for (const r of [8, 15]) if (W.M(x + Math.cos(i * .524) * r, z + Math.sin(i * .524) * r) > 1) return true; return false; })],
  nearwet: [g => W.deep ? `낭떠러지 가까이에 집 ${g}채` : `물가에 집 ${g}채`, () => homesIn(b => { const [x, z] = center(b); return W.wet(x, z) > -12; })]
};
function stepParts(i = S.step) { const s = W.steps[i]; return s ? s.slice(1).map(([k, a, e, id]) => { const g = S.easy ? e : a; return k === 'n' ? [`${DEF[id].name} ${g}${CNT[id] || '곳'}`, n(id), g] : [GOAL[k][0](g), GOAL[k][1](), g]; }) : null; }
function stepLine() { const p = stepParts(); if (!p) { const k = (Math.floor(st.pop / 50) + 1) * 50; return [`도전 끝! 주민을 ${k}명까지 늘려 볼까요?`, () => st.pop, k]; } const q = p.find(a => a[1] < a[2]) || p[0]; return [`${q[0]} (${Math.min(q[1], q[2])}/${q[2]})`, () => q[1], q[2]]; }
const cleared = () => { let c = S.step; for (const k in S.cities) if (k !== S.terr) c += S.cities[k].step || 0; return c; }, isOpen = w => S.easy || w.open || cleared() >= w.need, moreSteps = w => Math.max(0, w.need - cleared());
let stepWait = 0;
function checkStep() {
  if (S.demo || stepWait || state === 'home') return; const p = stepParts(); if (!p || p.some(a => a[1] < a[2])) return; stepWait = 1; const terr = S.terr;
  const go = () => { if (!S || S.demo || S.terr !== terr || state === 'home') { stepWait = 0; return; } if (state !== 'play' || busy) return setTimeout(go, 700); stepWait = 0; giveStep(); }; setTimeout(go, 2300);
}
const envAb = (wi, i) => Worlds.abilityFor(wi, W.env === 'base' ? i : Worlds.ENV.findIndex(e => e.id === W.env) + 1, S.easy);
function giveStep() {
  const i = S.step, wi = WS.findIndex(w => w.id === W.era), env = W.env !== 'base', coin = (env ? Worlds.ECOIN : Worlds.COIN)[i], star = (env ? Worlds.ESTAR : Worlds.STAR)[i], title = W.steps[i][0], before = WS.filter(isOpen).length, gifts = []; S.step++; stash();
  if (S.easy) { S.star += star; gifts.push(['⭐', `별 ${star}개`, '모은 별은 위쪽에서 볼 수 있어요']); } else { S.coin += coin; gifts.push(['🪙', `코인 ${coin.toLocaleString()}`, '도시를 키우는 데 써요']); }
  if (env ? i === 2 : i < 4) { const a = envAb(wi, i); S.ab[a] = abl(a) + 1; gifts.push(['⚡', `도시 능력: ${Worlds.AB[a][0]} ${S.ab[a]}단계`, Worlds.AB[a][1]]); } else if (!env) { const id = 'sp_' + W.id; if (!S.sp.includes(id)) S.sp.push(id); gifts.push([el('img', { src: thumb(id), alt: '' }), `특별 건물: ${W.special[0]}`, '놀이 칸에서 어느 도시에나 지을 수 있어요']); }
  const op = WS.filter(isOpen).slice(before); if (op.length) gifts.push(['🗺️', `새 시대: ${op.map(w => w.name).join(', ')}`, '위쪽 지도 단추에서 고를 수 있어요']);
  window.PGPlay?.mark(title + ' 성공'); changed(); save(); busy = true; SFX.level(); show(3); const nx = W.steps[S.step];
  openModal(el('h2', { textContent: `🎉 ${title}, 성공!` }), el('p', { textContent: `${W.name} 도전 ${S.step}/${W.steps.length}` }), el('div', { className: 'gifts' }, ...gifts.map(([ic, t, d]) => el('div', {}, typeof ic === 'string' ? el('i', { textContent: ic }) : ic, el('span', {}, el('b', { textContent: t }), el('small', { textContent: d }))))), el('div', { className: 'row' }, ...(op.length ? [el('button', { className: 'btn', textContent: '🗺️ 새 시대 보기', onclick: () => { closeModal(); worldPick(); } })] : []), el('button', { className: 'btn go', textContent: nx ? '다음 도전 보기' : '좋아요!', onclick: () => { closeModal(); if (nx) challenge(); checkStep(); } })));
  if (S.easy) Quiz.say(`${title}, 성공! 참 잘했어요. 선물로 ${gifts[gifts.length - 1][1]}, 받았어요!`);
}
function challenge() {
  busy = true; SFX.tap(); const wi = WS.findIndex(w => w.id === W.era), env = W.env !== 'base'; openModal(el('h2', { textContent: `🚩 ${W.name} 도전` }), el('div', { className: 'steps' }, ...W.steps.map((s, i) => {
    const done = i < S.step, now = i === S.step, a = envAb(wi, i), gift = env && i < 2 ? '' : i < 4 ? `, 도시 능력 '${Worlds.AB[a][0]}'` : `, 특별 건물 '${W.special[0]}'`, d = el('div', { className: 'step' + (done ? ' done' : now ? ' now' : '') }, el('i', { textContent: done ? '✔' : String(i + 1) }), el('b', { textContent: s[0] }));
    if (now) d.append(el('div', { className: 'parts' }, ...stepParts(i).flatMap(([t, v, g]) => { const w = el('span'); w.style.width = clamp(v / g, 0, 1) * 100 + '%'; return [el('span', { textContent: `${t} · ${Math.min(v, g)}/${g}` }), el('span', { className: 'bar' }, w)]; }))); d.append(el('small', { textContent: `선물: ${S.easy ? '별 ' + (env ? Worlds.ESTAR : Worlds.STAR)[i] + '개' : '코인 ' + (env ? Worlds.ECOIN : Worlds.COIN)[i].toLocaleString()}${gift}` })); return d;
  })), ...(Object.keys(S.ab).length ? [el('p', { className: 'abs', textContent: '내 도시 능력: ' + Object.entries(S.ab).map(([k, v]) => `${Worlds.AB[k][0]} ${v}단계`).join(', ') })] : []), el('div', { className: 'row' }, el('button', { className: 'btn', textContent: '🗺️ 다른 곳으로', onclick: () => { closeModal(); worldPick(); } }), el('button', { className: 'btn go', textContent: '닫기', onclick: closeModal })));
  if (S.easy && S.step < W.steps.length) Quiz.say(`${W.steps[S.step][0]}. ${stepParts().map(a => a[0]).join(', ')}`);
}
function worldPick(first) {   // 시대를 고르고, 그 시대에서 환경을 고른다
  if (ghost) endGhost(); setTool(null); closeCard(); openTray(null); busy = true; if (!first) { SFX.tap(); save(); }
  const keep = first ? {} : S.cities, stepsAll = w => Worlds.ENV.reduce((a, e) => a + ((keep[w.id + (e.id === 'base' ? '' : '@' + e.id)] || {}).step || 0), 0), made = w => Object.keys(keep).filter(k => k.split('@')[0] === w.id && keep[k].n).length;
  openModal(el('h2', { textContent: first ? '어느 시대에 도시를 만들까요?' : '🗺️ 시대 고르기' }), el('p', { textContent: '시대를 고르면 해안가, 산악, 강가 같은 환경을 고를 수 있어요.' }), el('div', { className: 'worlds' }, ...WS.map(w => {
    const ok = isOpen(w), here = w.id === W.era && !first, n = made(w); return el('button', { className: 'world' + (ok ? '' : ' lock') + (here ? ' here' : ''), onclick: () => { if (!ok) return toast(`도전을 ${moreSteps(w)}개 더 깨면 열려요!`); envPick(w, first); } }, el('img', { src: `worlds/${w.id}.jpg`, alt: '' }), el('b', { textContent: w.name }), el('small', { textContent: w.sub }), el('em', { textContent: !ok ? `🔒 도전 ${moreSteps(w)}개 더` : n ? `도시 ${n}곳 · 도전 ${stepsAll(w)}개` : '새 시대' }));
  })), ...(first ? [] : [el('div', { className: 'row' }, el('button', { className: 'btn go', textContent: '닫기', onclick: closeModal }))])); if (S.easy) Quiz.say(first ? '어느 시대에 도시를 만들까요?' : '가고 싶은 시대를 골라 보세요');
}
function envPick(w, first) {
  SFX.tap(); openModal(el('h2', { textContent: `${w.name}, 어떤 곳에 지을까요?` }), el('p', { textContent: '도시는 환경마다 따로 저장돼요. 언제든 다시 돌아올 수 있어요.' }), el('div', { className: 'worlds envs' }, ...Worlds.ENV.map(e => {
    const id = w.id + (e.id === 'base' ? '' : '@' + e.id), q = WB(id), c = first ? null : S.cities[id], here = id === S.terr && !first; return el('button', { className: 'world' + (here ? ' here' : ''), onclick: () => { closeModal(); if (!here) travel(id, first); } }, el('img', { src: `worlds/${id.replace('@', '-')}.jpg`, alt: '' }), el('b', { textContent: e.name }), el('small', { textContent: e.id === 'base' ? w.sub : e.sub }), el('em', { textContent: here ? '지금 여기' : c && c.n ? `주민 ${(c.pop || 0).toLocaleString()}명 · 도전 ${c.step || 0}/${q.steps.length}` : `새 도시 · 도전 ${q.steps.length}가지` }));
  })), el('div', { className: 'row' }, el('button', { className: 'btn', textContent: '← 다른 시대', onclick: () => { closeModal(); worldPick(first); } }))); if (S.easy) Quiz.say('어떤 곳에 도시를 지을까요?');
}
function lookHome() { Object.assign(view, { wx: 0, wz: 2, wdist: innerWidth < innerHeight ? 66 : 50, pitch: .86, wyaw: .6 }); view.yaw %= Math.PI * 2; }
function travel(id, first) {
  if (ghost) endGhost(); closeCard(); setTool(null); openTray(null); if (first) S.cities = {}; else stash(); stepWait = misWait = 0; enter(id); setWorld(); lookHome(); view.dist = 110; evT = 120; hud(); save(); SFX.level(); toast(`${W.name}에 왔어요!`);
  setTimeout(() => { if (S && !S.demo && S.terr === id && state === 'play' && !busy) { if (S.easy) speak(curMission()[0]); else if (!S.step && id !== 'green') toast(`도전 1: ${W.steps[0][0]}`); } }, 3600); checkLevel(); checkMission(); checkStep();
}
// ---- 불꽃놀이 ----
const FWN = 420, fwP = new Float32Array(FWN * 3).fill(-99), fwC = new Float32Array(FWN * 3), fwG = new THREE.BufferGeometry(); fwG.setAttribute('position', new THREE.BufferAttribute(fwP, 3)); fwG.setAttribute('color', new THREE.BufferAttribute(fwC, 3));
const fwM = new THREE.Points(fwG, new THREE.PointsMaterial({ size: 1.5, map: canvasTex(32, 32, g => { const q = g.createRadialGradient(16, 16, 1, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(.35, 'rgba(255,255,255,.8)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); }), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })), fw = []; fwM.frustumCulled = false; scene.add(fwM); let fwQ = 0, fwT = 0, fwNext = 4;
const show = k => { fwQ = k; fwT = 0; };
function shootFire() { const w = view.dist * .28, x = view.x + rnd(-w, w), z = view.z + rnd(-w, w), y = 3 + view.dist * rnd(.12, .2), c = new THREE.Color().setHSL(Math.random(), .95, .62); tone(180, 0, .25, 'triangle', .04, 60); for (let i = 0; i < 90; i++) { const u = rnd(-1, 1), a = rnd(0, 6.283), q = Math.sqrt(1 - u * u), v = rnd(5, 6.4); fw.push({ x, y, z, vx: q * Math.cos(a) * v, vy: u * v, vz: q * Math.sin(a) * v, l: rnd(1.1, 1.8), c }); } }
function moveFire(dt) {
  if (abl('festa') && U.uNight.value > .6 && state !== 'home' && (fwNext -= dt) < 0) { fwNext = rnd(9, 15) / abl('festa'); show(1 + Math.random() * 2 | 0); } fwT -= dt; if (fwQ > 0 && fwT < 0) { fwQ--; fwT = .45; if (fw.length < FWN - 90) shootFire(); }
  if (!fw.length && !fwM.visible) return; for (let i = fw.length - 1; i >= 0; i--) { const p = fw[i]; p.l -= dt; if (p.l <= 0) { fw.splice(i, 1); continue; } const k = 1 - dt * 1.7; p.vx *= k; p.vz *= k; p.vy = p.vy * k - 2.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
  fwP.fill(-99); fw.forEach((p, i) => { const j = i * 3, b = Math.min(1, p.l); fwP[j] = p.x; fwP[j + 1] = p.y; fwP[j + 2] = p.z; fwC[j] = p.c.r * b; fwC[j + 1] = p.c.g * b; fwC[j + 2] = p.c.b * b; }); fwG.attributes.position.needsUpdate = fwG.attributes.color.needsUpdate = true; fwM.visible = fw.length > 0;
}
// ---- 돌발 미션 ----
const EVK = {
  fire: { n: 4, t: '불이 났어요!', d: '불꽃을 콕콕 눌러 물을 뿌려 주세요', ok: '불을 모두 껐어요! 고마워요!', on: 'b', c: [0xbfe4f2, 0x8fc8e0], g: g => { g.blob(0, .5, 0, .5, m(L.LAMP, 0xff7a24), 1, 1.7, .3); g.blob(.3, .3, .15, .32, m(L.LAMP, 0xffa53a), 1, 1.5, .3); g.blob(-.1, .4, .2, .28, m(L.LAMP, 0xffe39a), 1, 1.6, .2); } },
  snow: { n: 5, sky: 'snow', t: '눈보라가 왔어요!', d: '눈 더미를 콕콕 눌러 길을 치워 주세요', ok: '길이 깨끗해졌어요!', on: 'r', c: [0xffffff, 0xe6eff6], g: g => { const W = m(L.PLASTER, 0xf6f9fc, 1); g.blob(0, .1, 0, .95, W, 2, .6, .18); g.blob(.7, .05, .3, .55, W, 1, .6, .18); g.blob(-.5, .05, -.5, .6, W, 1, .6, .18); } },
  sand: { n: 5, sky: 'dust', t: '모래바람이 불어요!', d: '모래 더미를 콕콕 눌러 치워 주세요', ok: '모래를 모두 치웠어요!', on: 'r', c: [0xe2bc82, 0xc99a5c], g: g => { const W = m(L.SAND, 0xe2bc82, 1); g.blob(0, .05, 0, 1, W, 2, .5, .15); g.blob(.75, 0, .3, .55, W, 1, .5, .15); g.blob(-.6, 0, -.4, .6, W, 1, .5, .15); } },
  ash: { n: 5, t: '화산재가 내려와요!', d: '화산재를 콕콕 눌러 쓸어 주세요', ok: '마을이 다시 깨끗해졌어요!', on: 'r', c: [0x6b6864, 0x8a8782], g: g => { const W = m(L.ROCK, 0x6a6660, 1); g.blob(0, .05, 0, .9, W, 2, .5, .15); g.blob(.6, 0, .4, .5, W, 1, .5, .15); g.blob(-.3, .3, 0, .22, m(L.LAMP, 0xff7a24), 1); } },
  log: { n: 4, sky: 'rain', t: '비바람에 나무가 쓰러졌어요!', d: '통나무를 콕콕 눌러 길을 열어 주세요', ok: '길이 다시 열렸어요!', on: 'r', c: [0x8a6a48, 0x5f8a3c], g: g => { const W = m(L.BARK, 0x7a5a40, .5); g.rod([-1.5, .28, -.3], [1.5, .28, .4], .26, W, 9); g.rod([.3, .3, 0], [.9, .8, -.4], .09, W, 6); g.blob(1.5, .4, .4, .55, m(L.LEAF, 0x5a8a3c, .5), 1); } },
  pup: { n: 1, t: '강아지가 길을 잃었어요!', d: '숨어 있는 강아지를 찾아 콕 눌러 주세요', ok: '강아지를 찾았어요! 멍멍!', on: 'any', c: [0xf2c3cf, 0xffe39a], g: g => { const F = m(L.CLOTH, 0xd9a05a, .3), W = m(L.CLOTH, 0xf4ead8, .3); g.rbox(0, .32, 0, .34, .32, .72, .14, F); g.rbox(0, .6, .42, .32, .3, .32, .12, F); g.rbox(0, .58, .62, .16, .14, .16, .06, W); g.rbox(0, .66, .7, .07, .05, .04, .02, MT.black); for (const s of [-1, 1]) { g.rbox(s * .16, .78, .38, .08, .22, .12, .04, m(L.CLOTH, 0x8a5a30)); g.rbox(s * .08, .72, .58, .04, .05, .02, .01, MT.black); for (const z of [-.24, .24]) g.rod([s * .1, .34, z], [s * .1, .02, z], .05, F, 6); } g.rod([0, .5, -.34], [0, .82, -.52], .04, F, 6); g.box(0, .54, .3, .3, .06, .06, m(L.CLOTH, 0xc8384e), { nc: 1 }); } }
};
let ev = null, evT = 150;
function endEvent() { if (!ev) return; for (const q of ev.list) scene.remove(q.o); ev = null; evSky = null; $('event').hidden = true; }
function startEvent(kind) {
  const E = EVK[kind]; if (!E || ev) return false; let spots = []; if (E.on === 'b') spots = S.b.filter(b => DEF[b.id].cat !== 'nature').map(b => [...center(b), geoOf(b).userData.h * .62]); else if (E.on === 'r') spots = [...roads].map(k => [wx(k % N), wx(k / N | 0), .05]); else for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (free(x, z, 1)) spots.push([wx(x), wx(z), .02]);
  if (spots.length < E.n + (kind === 'pup' ? 5 : 1)) return false; ev = { kind, E, list: [], left: S.easy ? 1e9 : 80, n: E.n }; for (let i = 0; i < E.n; i++) { const [x, z, y] = spots.splice(Math.random() * spots.length | 0, 1)[0], o = mesh(xg('ev' + kind, E.g)); o.position.set(x, y, z); o.rotation.y = rnd(0, 6); o.scale.setScalar(kind === 'pup' ? 1.5 : 1.25); scene.add(o); ev.list.push({ o, x, y, z }); } evSky = E.sky || null;
  $('event').hidden = false; setT('ev-t', E.t); evHud(); SFX.horn(); if (kind !== 'pup') evGo(); if (S.easy) Quiz.say(`${E.t} ${E.d}`); return true;
}
function evHud() { if (!ev) return; const d = ev.n - ev.list.length; setT('ev-d', `${ev.E.d} (${d}/${ev.n})` + (S.easy ? '' : ` · ${Math.max(0, Math.ceil(ev.left))}초`)); }
function evGo() { if (!ev || !ev.list.length) return; const q = ev.list.reduce((a, b) => Math.hypot(a.x - view.wx, a.z - view.wz) < Math.hypot(b.x - view.wx, b.z - view.wz) ? a : b); view.wx = q.x; view.wz = q.z; view.wdist = Math.min(view.wdist, 42); }
function evTap(px, py) {
  if (!ev) return false; let best = null, bd = 52; for (const q of ev.list) { const s = scr(q.x, q.y + .6, q.z), d = Math.hypot(s[0] - px, s[1] - py); if (s[2] && d < bd) { bd = d; best = q; } } if (!best) return false; ev.list.splice(ev.list.indexOf(best), 1); scene.remove(best.o); burst(best.x, best.y + .8, best.z, 24, ev.E.c); SFX.right(); evHud();
  if (!ev.list.length) { const E = ev.E, k = 1 + .3 * abl('hero'), v = S.easy ? 3 + abl('hero') : Math.round((100 + Math.min(400, st.pop)) * k); endEvent(); if (S.easy) S.star += v; else S.coin += v; S.evn = (S.evn || 0) + 1; SFX.level(); show(1); toast(`${E.ok} ${S.easy ? '⭐' : '🪙'}${v}`); hud(); save(); } else if (ev.list.every(q => { const s = scr(q.x, q.y, q.z); return !s[2] || s[0] < 60 || s[0] > innerWidth - 60 || s[1] < 130 || s[1] > innerHeight - 130; })) evGo(); return true;
}
let evS = 0;
function moveEvent(dt, t) {
  if (lava && Math.random() < dt * 3) puffs.push({ x: lava[0] + rnd(-2, 2), y: lava[1], z: lava[2] + rnd(-2, 2), vx: rnd(-.4, .4), vy: rnd(1.6, 2.6), vz: rnd(-.4, .4), l: rnd(3, 5), c: pick([0x6b6864, 0x8a8782, 0x55524e]), s: rnd(1.6, 3), r: rnd(0, 6) });
  if (S.demo || state !== 'play') return; if (!ev) { if (!busy && !ghost && !tool && (evT -= dt) < 0) { evT = rnd(240, 380); if (st.total >= 5 && !startEvent(pick(W.surprise.includes('pup') && Math.random() < .3 ? ['pup'] : W.surprise.filter(k => k !== 'pup')))) evT = 60; } return; }
  for (const q of ev.list) { if (ev.kind === 'fire') { const s = 1.25 + Math.sin(t * 9 + q.x) * .16; q.o.scale.set(1.25, s, 1.25); if (Math.random() < dt * 3 && puffs.length < 120) puffs.push({ x: q.x, y: q.y + 1.4, z: q.z, vx: rnd(-.3, .3), vy: rnd(1, 1.8), vz: rnd(-.3, .3), l: rnd(1.2, 2), c: 0x5d5a57, s: rnd(.4, .8), r: 0 }); } else if (ev.kind === 'pup') q.o.position.y = q.y + Math.abs(Math.sin(t * 5)) * .25; }
  if (!busy) { ev.left -= dt; if ((evS += dt) > 1) { evS = 0; evHud(); } if (ev.left <= 0) { endEvent(); toast('이웃들이 함께 도와서 해결했어요. 다음에는 꼭 같이 해요!'); } }
}
function buildHud() { $('b-world').onclick = () => { if (!busy) worldPick(); }; $('b-step').onclick = () => { if (!busy) challenge(); }; $('ev-go').onclick = evGo; }

// ================= 화면 글자와 단추 =================
let shownPop = 0;
function hud() {
  if (S.demo || state === 'home') return; const m = curMission(), v = m[1]();
  setT('v-coini', S.easy ? '⭐' : '🪙'); $('v-coin').textContent = Math.floor(S.easy ? S.star : S.coin).toLocaleString(); $('v-pop').textContent = st.pop.toLocaleString(); $('v-happy').textContent = st.happy; setT('v-face', st.happy > 80 ? '😄' : st.happy > 60 ? '🙂' : '😟'); $('c-lv').hidden = S.easy; $('v-lv').textContent = S.lvl + '단계'; const a = LVS[S.lvl - 1], b = LVS[S.lvl] || a + 1; $('v-xp').style.width = clamp((totalPop() - a) / (b - a), 0, 1) * 100 + '%'; setT('m-text', m[0]); $('m-bar').style.width = clamp(v / m[2], 0, 1) * 100 + '%'; setT('b-sky', skies[S.sky]); setT('m-title', S.terr === 'green' ? '주민의 부탁' : `${W.name} 도전`); $('v-world').textContent = innerWidth < 690 && W.env !== 'base' ? Worlds.ENV.find(e => e.id === W.env).name : W.name; $('v-step').textContent = `도전 ${Math.min(W.steps.length, S.step)}/${W.steps.length}`;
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
  if (c === 'my') { t.replaceChildren(el('button', { className: 'item', onclick: () => openEditor(-1) }, el('div', { className: 'plus', textContent: '＋' }), '새로 만들기'), ...S.designs.map((d, i) => { const w = el('div', { className: 'item' }); w.dataset.cost = DEF.my.cost; w.append(el('button', { onclick: () => beginGhost('my', { d }) }, el('img', { src: thumb('my', d), alt: '내 건물 ' + (i + 1) }), el('span', { textContent: '내 건물 ' + (i + 1) }), el('em', { textContent: S.easy ? '짓기' : '🪙60' })), el('button', { className: 'x', textContent: '✏️', ariaLabel: '고치기', onclick: () => openEditor(i) })); return w; })); hud(); reshow(); return; }
  t.replaceChildren(...B.filter(b => b.cat === c && !TH.hide.includes(b.id) && (!b.sp || S.sp.includes(b.id))).map(b => { const lock = !S.easy && b.lv > S.lvl, e = el('button', { className: 'item' + (lock ? ' lock' : ''), onclick: () => { if (lock) return toast(`도시가 ${b.lv}단계가 되면 지을 수 있어요`); SFX.tap(); if (b.quick) { t.hidden = true; setTool(b.id); } else { setTool(null); beginGhost(b.id); speak(b.name); } } }, el('img', { src: thumb(b.id), alt: '' }), el('span', { textContent: b.name }), el('em', { textContent: lock ? `🔒 ${b.lv}단계` : S.easy ? '' : `🪙${price(b).toLocaleString()}` })); if (!lock) e.dataset.cost = price(b); return e; })); hud(); reshow();
}
// 작은 그림 (건물 고르는 칸)
let TS, TC, TM; const thumbs = new Map();
function shoot(g, r, h, front) {   // 본 화면 한쪽에 그린 뒤 그림으로 떠내고, 곧바로 본 화면을 다시 그린다
  if (!TS) { TS = new THREE.Scene(); TS.environment = scene.environment; TS.environmentIntensity = .9; TS.background = new THREE.Color(0xe9eef2); const l = new THREE.DirectionalLight(0xfff0da, 3.2); l.position.set(3, 6, 5); TS.add(l, new THREE.HemisphereLight(0xffffff, 0xa9b0a0, .6)); TC = new THREE.PerspectiveCamera(24, 1, .1, 200); TM = new THREE.Mesh(g, mat); TS.add(TM); }
  TM.geometry = g; const e = r / Math.sin(12 * Math.PI / 180) * .88, keep = [U.uNight.value, U.uSnow.value, U.uWet.value]; U.uNight.value = U.uSnow.value = U.uWet.value = 0; TC.position.set(e * (front ? .3 : .52), h / 2 + e * (front ? .12 : .44), e * (front ? .95 : .74)); TC.lookAt(0, h / 2, 0); const px = 176, dpr = R.getPixelRatio(), sz = Math.min(px, R.domElement.width, R.domElement.height); R.setViewport(0, 0, sz / dpr, sz / dpr); R.setScissor(0, 0, sz / dpr, sz / dpr); R.setScissorTest(true); R.render(TS, TC); const c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(R.domElement, 0, R.domElement.height - sz, sz, sz, 0, 0, px, px); R.setScissorTest(false); R.setViewport(0, 0, innerWidth, innerHeight); [U.uNight.value, U.uSnow.value, U.uWet.value] = keep; redraw = true; return c.toDataURL('image/jpeg', .9);
}
let redraw = false; const reshow = () => { if (redraw) { redraw = false; if (state !== 'edit') R.render(scene, cam); } };
function thumb(id, d) { const key = (d ? '' : TH.id + '|') + id + (d || ''); if (thumbs.has(key)) return thumbs.get(key); const g = buildGeo(id, 1, 0, d), h = Math.min(g.userData.h, 13), u = shoot(g, Math.hypot(DEF[id].s * 2.9, h * .5) + .1, h * .92); g.dispose(); thumbs.set(key, u); return u; }
function cityInfo() {
  busy = true; openModal(el('h2', { textContent: `행복 ${st.happy}` }), el('p', { textContent: S.easy ? '주민들이 무엇을 좋아하는지 볼까요?' : '모자란 것을 채우면 행복이 오르고 세금도 많이 들어와요.' }), el('div', { className: 'need' }, ...st.need.flatMap(q => { const s = el('span'); s.style.width = q[2] * 100 + '%'; if (q[2] < .6) s.style.background = 'var(--red)'; return [el('span', { textContent: q[1] + ' ' + q[0] }), el('span', { className: 'bar' }, s)]; })), el('p', { textContent: S.q ? `지금까지 문제 ${S.q}개 중 ${S.q1}개를 한 번에 맞혔어요.` : '' }), el('p', { textContent: st.homes ? `${DEF.util.name}: 집 ${st.homes}채 중 ${st.served}채를 돌보고 있어요.` : '' }), el('div', { className: 'row' }, el('button', { className: 'btn go', textContent: '닫기', onclick: closeModal })));
}
function settings() {
  busy = true; const opt = (list, cur, f) => el('div', {}, ...list.map(([v, t]) => el('button', { className: 'btn small' + (v === cur ? ' on' : ''), textContent: t, onclick: () => { f(v); hud(); settings(); } }))); let sure = false;
  const reset = el('button', { className: 'btn small', textContent: '처음부터 다시', onclick: () => { if (!sure) { sure = true; reset.textContent = '정말요? 모든 도시가 사라져요'; reset.className = 'btn small warn'; return; } const k = S.kid; store.del(KEY(k)); store.del(OLD2(k)); store.del(OLD(k)); S = null; closeModal(); start(k); } });
  openModal(el('h2', { textContent: '설정' }), el('div', { className: 'set' }, '소리', opt([[true, '켜기'], [false, '끄기']], Quiz.sound, v => { Quiz.sound = v; conf.sound = v; store.set('blockcity.conf', JSON.stringify(conf)); if (!v) Quiz.stop(); }), '문제', opt([['k6', '6살'], ['k7', '초등 1~2학년'], ['g6', '초등 6학년']], S.qlv, v => { S.qlv = v; }), '놀이 방법', opt([[true, '마음대로 짓기'], [false, '코인 모으기']], S.easy, v => { if (v !== S.easy) { S.easy = v; S.mis = 0; changed(); openTray(null); } })), el('div', { className: 'row' }, reset, el('button', { className: 'btn small', textContent: '🏠 처음 화면', onclick: () => { closeModal(); save(); goHome(); } }), el('button', { className: 'btn small go', textContent: '닫기', onclick: closeModal })));
}

// ================= 말풍선과 코인 =================
const TALK = { joseon: ['얼쑤, 좋다!', '떡 냄새가 솔솔 나네', '기와지붕이 멋지구나'], medieval: ['종소리가 들려요', '오늘은 장날이래요', '성 구경 갈래요?'], stone: ['우가우가! 반가워', '모닥불에 모이자', '매머드가 지나간다!'], jungle: ['새소리가 들려?', '바나나 먹을래?', '탐험을 떠나자!'], desert: ['오아시스로 가자', '낙타를 탔어요', '밤하늘 별이 많아요'], egypt: ['강물이 시원해요', '피라미드는 정말 커', '파피루스에 그림을 그렸어'], rome: ['광장에서 만나요', '분수가 시원해요', '전차가 달려요!'] }, lines = () => TALK[W.era] && Math.random() < .7 ? TALK[W.era] : LINES;
const LINES = ['오늘도 좋은 하루!', '우리 도시 참 예쁘다', '산책하기 좋은 날이야', '점심은 뭐 먹지?', '안녕하세요!', '새가 날아간다!', '새 건물이 또 생겼네'];
let talks = []; function talk(p, text) { if (talks.length > 3 || talks.some(q => q.p === p)) return; const e = el('div', { className: 'bub', textContent: text }); $('bubbles').append(e); p.talk = 3; talks.push({ p, e, l: 3 }); }
const signTex = (txt, a, b, ink) => canvasTex(128, 160, g => { g.fillStyle = 'rgba(16,26,40,.88)'; g.beginPath(); g.roundRect(6, 6, 116, 116, 34); g.fill(); g.beginPath(); g.moveTo(48, 120); g.lineTo(80, 120); g.lineTo(64, 146); g.fill(); const q = g.createLinearGradient(0, 24, 0, 104); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.beginPath(); g.arc(64, 64, 41, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(64, 64, 33, 0, 7); g.stroke(); g.font = '900 46px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink; g.fillText(txt, 64, 67); });
const signs = [], sMat = { coin: new THREE.SpriteMaterial({ map: signTex('C', '#ffe08a', '#d99a1c', '#7a4c05'), depthTest: false, fog: false, toneMapped: false }), star: new THREE.SpriteMaterial({ map: signTex('★', '#ffe08a', '#e8a317', '#fff'), depthTest: false, fog: false, toneMapped: false }), road: new THREE.SpriteMaterial({ map: signTex('!', '#ff9a6a', '#d4492a', '#fff'), depthTest: false, fog: false, toneMapped: false }) };
let signList = [];
function moveSigns(t) {
  signList = []; if (state === 'play') for (const b of S.b) { const d = DEF[b.id]; if (d.cat === 'shop' && b._ok && b.t >= payT()) signList.push([b, 'coin']); else if (!b._ok) signList.push([b, 'road']); }
  while (signs.length < signList.length) { const s = new THREE.Sprite(sMat.coin); s.renderOrder = 9; scene.add(s); signs.push(s); } const sc = clamp(view.dist * .05, .7, 4);
  signs.forEach((s, i) => { const q = signList[i]; s.visible = !!q; if (!q) return; s.material = sMat[q[1] === 'coin' && S.easy ? 'star' : q[1]]; const [x, z] = center(q[0]); s.position.set(x, geoOf(q[0]).userData.h + .5 + sc * .5 + Math.sin(t * 3 + i) * .15, z); s.scale.set(sc, sc * 1.25, 1); });
}
const payT = () => (S.easy ? 70 : 30) * Math.max(.5, 1 - .1 * abl('fast'));
function collect(b) { b.t = 0; S.got = (S.got || 0) + 1; const v = S.easy ? 1 : Math.max(1, Math.round(DEF[b.id].pay * mul(b.lv) * (.5 + st.happy / 200) * (1 + .15 * abl('shop')))); if (S.easy) S.star += v; else S.coin += v; SFX.coin(); const [x, z] = center(b), p = scr(x, geoOf(b).userData.h + 1, z), e = el('div', { className: 'pop', textContent: '+' + v }); $('bubbles').append(e); const an = e.animate([{ transform: `translate(${p[0] - 14}px,${p[1] - 20}px)`, opacity: 1 }, { transform: `translate(${p[0] - 14}px,${p[1] - 90}px)`, opacity: 0 }], 900); an.onfinish = () => e.remove(); hud(); checkMission(); }
let tick = 0, tax = 0, chat = 6;
function economy(dt) {
  if (S.demo) return; for (const b of S.b) if (DEF[b.id].cat === 'shop' && b._ok) b.t += dt; tick += dt; if (tick > 1) { tick = 0; tax++; if (tax >= 10) { tax = 0; if (!S.easy) S.coin += Math.floor(totalPop() * .25 * st.happy / 100 * (1 + .1 * abl('tax'))); } hud(); }
  chat -= dt; if (chat < 0 && people.length && !busy) { chat = rnd(7, 13); const low = st.need.filter(q => q[2] < .7), vis = people.filter(p => { if (p.px === undefined) return false; const q = scr(p.px, .5, p.pz); return q[2] && q[0] > 90 && q[0] < innerWidth - 90 && q[1] > 130 && q[1] < innerHeight - 170; }); if (vis.length) talk(pick(vis), low.length && Math.random() < .6 ? pick(low)[3] : pick(lines())); }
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
function nearPerson(px, py) { let best = null, bd = 34; for (const p of people) { if (p.px === undefined) continue; const q = scr(p.px, .4, p.pz), d = Math.hypot(q[0] - px, q[1] - py); if (q[2] && d < bd) { bd = d; best = p; } } return best; }
function tap(px, py) {
  if (busy) return; if (evTap(px, py)) return; const t = tileAt(px, py);
  if (ghost) { if (t) { const s = DEF[ghost.id].s; moveGhost(t[0] - (s > 1 ? 1 : 0), t[1] - (s > 1 ? 1 : 0)); SFX.tap(); } return; } if (tool === 'road') { if (t) { if (!open(...t)) landCard(); else paintRoad(...t); } return; } if (tool && DEF[tool]) { if (t) quickPut(...t); return; }
  if (tool === 'del') { const b = buildingAt(px, py); if (b) removeAt(b.x, b.z); else if (t) removeAt(...t); return; }
  for (let i = 0; i < signList.length; i++) { const s = signs[i], q = scr(s.position.x, s.position.y, s.position.z); if (Math.hypot(q[0] - px, q[1] - py) < 34) { if (signList[i][1] === 'coin') collect(signList[i][0]); else toast('옆에 길을 놓아 주면 주민이 와요!'); return; } }
  const who = nearPerson(px, py); if (who) { SFX.tap(); talk(who, pick(lines())); return; } const b = buildingAt(px, py); if (b) { if (DEF[b.id].cat === 'shop' && b._ok && b.t >= payT()) return collect(b); SFX.tap(); openCard(b); return; } if (t && !open(...t)) return landCard(); if (!$('card').hidden) closeCard(); else if (cat) openTray(null);
}

// ================= 도시 걸어 다니기 =================
const RID = {}, SEAT = { joseon: [.36, 0, -1.3], medieval: [.36, 0, -1.3], stone: [.42, -.05, -1.3], jungle: [.62, -.05, -1.3], desert: [.56, 0, -1.3], egypt: [.24, -.42, 0], rome: [.24, -.42, 0] };
const player = { on: false, x: 0, y: 0, z: 0, vy: 0, yaw: 0, pitch: .32, face: 0, car: false, sp: 0, ph: 0 }, joy = { x: 0, y: 0, id: null }, keys = {}; let look = null, hero = null, myCar = null;
function heroGeo(k) { return geo(g => { const [a, b] = KIDS[k].c, top = m(L.CLOTH, a, .4), hair = m(L.CLOTH, 0x2a1c14, .3); g.rbox(0, .26, 0, .18, .2, .115, .05, top, p => [p[0] * (1 + p[1] * .6), p[1], p[2]]); for (const s of [-1, 1]) { g.rod([s * .1, .435, 0], [s * .125, .28, .02], .028, top, 7); g.rbox(s * .127, .24, .022, .042, .05, .042, .02, skin); } g.rbox(0, .455, .004, .15, .165, .155, .072, skin); g.rbox(0, .52, -.014, .165, .115, .165, .06, hair); for (const s of [-1, 1]) g.rbox(s * .034, .535, .078, .018, .022, .008, .004, MT.black); g.rbox(0, .5, .08, .03, .008, .006, .003, m(L.PLAIN, 0xb5554a)); g.rbox(0, .29, -.085, .13, .15, .07, .03, m(L.CLOTH, b, .4)); if (k === 'siwoo') { g.rbox(0, .575, -.012, .175, .07, .175, .034, m(L.CLOTH, b, .4)); g.rbox(0, .578, .095, .13, .014, .09, .007, m(L.CLOTH, b, .4)); } else if (k === 'yeonwoo') { for (let i = 0; i < 5; i++) g.rbox(-.05 + i * .025, .615 + (i % 2) * .012, .01, .035, .04, .06, .015, hair); } else { for (const s of [-1, 1]) { g.rbox(s * .092, .4, -.03, .05, .16, .055, .024, hair); g.rbox(s * .092, .545, -.03, .05, .03, .03, .012, m(L.PLAIN, 0xe05a8a)); } g.lathe(0, .19, 0, [[.15, 0], [.09, .12]], 12, top); } }); }
function makeHero(k) { const g = new THREE.Group(), l1 = mesh(xg('hleg', g => { g.rod([0, 0, 0], [0, -.23, 0], .036, jean, 8); g.rbox(0, -.265, .016, .062, .042, .115, .018, m(L.PLAIN, 0xe9e9e6)); })), l2 = mesh(XG.hleg); l1.position.set(-.045, .27, 0); l2.position.set(.045, .27, 0); g.add(mesh(heroGeo(k)), l1, l2); g.userData = { l1, l2 }; return g; }
function startWalk() {
  if (busy) return; SFX.tap(); if (ghost) endGhost(); openTray(null); setTool(null); closeCard(); state = 'walk'; save(); const k = nearRoad({ x: (view.x + HALF) / T, z: (view.z + HALF) / T });
  let x = view.x, z = view.z; let yaw = view.yaw + Math.PI; if (k !== null) { const rx = k % N, rz = k / N | 0; x = wx(rx); z = wx(rz); let len = -1; for (let d = 0; d < 4; d++) { let q = 0; while (isRoad(rx + DX[d] * (q + 1), rz + DZ[d] * (q + 1))) q++; if (q > len) { len = q; yaw = Math.atan2(DX[d], DZ[d]); } } } /* 길이 길게 뻗은 쪽을 보고 시작 */ else if (hit(x, .1, z, .2, .5) || blocked(x, z)) { for (let q = 1; q < 400; q++) { const a = q * 2.4, d = Math.sqrt(q) * 2.2, nx = clamp(x + Math.cos(a) * d, -HALF, HALF), nz = clamp(z + Math.sin(a) * d, -HALF, HALF); if (!hit(nx, .1, nz, .2, .5) && !blocked(nx, nz)) { x = nx; z = nz; break; } } } Object.assign(player, { on: true, x, z, y: 0, vy: 0, yaw, pitch: .32, car: false, face: yaw, sp: 0 });
  if (hero) scene.remove(hero); hero = makeHero(S.kid); scene.add(hero); if (!myCar) { myCar = new THREE.Group(); const c = mesh(geo(g => { const Rr = pm(0xc4261d); g.rbox(0, .07, 0, .56, .17, 1.26, .07, Rr, p => [p[0], p[1] - Math.max(0, Math.abs(p[2]) - .4) * (p[1] > 0 ? .14 : 0), p[2]]); g.rbox(0, .2, .14, .44, .1, .05, .02, m(L.GLASS, 0x9fc0cc)); g.rbox(0, .16, -.12, .4, .05, .36, .02, m(L.CLOTH, 0x2a2523, .4)); g.rbox(0, .17, -.33, .4, .14, .08, .03, m(L.CLOTH, 0x2a2523, .4)); for (const s of [-1, 1]) { City.wheel(g, s * .26, .39, .11); City.wheel(g, s * .26, -.39, .11); g.box(s * .19, .14, .615, .1, .05, .03, m(L.LAMP, 0xfff1d0), { nc: 1 }).box(s * .19, .15, -.62, .1, .05, .03, m(L.LAMP, 0xff2a1a), { nc: 1 }); } })); myCar.add(c); scene.add(myCar); } { const id = TH.id; if (!RID[id]) RID[id] = TH.era ? mesh(geo(g => TH.E.cart(g))) : myCar.children[0]; myCar.clear(); myCar.add(RID[id]); } myCar.visible = false;
  $('hud').hidden = true; $('walk').hidden = false; setT('w-car', '🚗'); if (!S.walked) toast('왼쪽 동그라미로 걷고, 화면을 밀어 둘러봐요'); S.walked = 1;
}
function endWalk() { state = 'play'; player.on = false; hero.visible = false; myCar.visible = false; view.wx = view.x = player.x; view.wz = view.z = player.z; view.wdist = 30; view.dist = 8; view.wyaw = view.yaw = player.yaw - Math.PI; $('walk').hidden = true; $('hud').hidden = false; cam.near = .3; cam.updateProjectionMatrix(); hud(); checkMission(); save(); }
function walk(dt, t) {
  const p = player; let jx = joy.x, jy = joy.y; if (keys.KeyW || keys.ArrowUp) jy = -1; if (keys.KeyS || keys.ArrowDown) jy = 1; if (keys.KeyA || keys.ArrowLeft) jx = -1; if (keys.KeyD || keys.ArrowRight) jx = 1; const l = Math.hypot(jx, jy), max = p.car ? TH.era ? 4.6 : 6.5 : 1.9, r = p.car ? .3 : .1, h = .56;
  if (l > .12) { const a = Math.atan2(-jx, -jy) + p.yaw; let da = a - p.face; da = Math.atan2(Math.sin(da), Math.cos(da)); p.face += da * Math.min(1, dt * (p.car ? 4 : 12)); if (jy < .3) { let q = p.face - p.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); p.yaw += q * dt * (p.car ? 1.6 : .7); } } p.sp += (Math.min(1, l) * (l > .12 ? max : 0) - p.sp) * Math.min(1, dt * (p.car ? 2.2 : 9));
  const mx = Math.sin(p.face) * p.sp * dt, mz = Math.cos(p.face) * p.sp * dt, lim = HALF + 6; let bump = false;
  for (const [ax, az] of [[mx, 0], [0, mz]]) { const nx = clamp(p.x + ax, -lim, lim), nz = clamp(p.z + az, -lim, lim); if (blocked(nx, nz) && !blocked(p.x, p.z)) { bump = true; continue; } if (!hit(nx, p.y, nz, r, h)) { p.x = nx; p.z = nz; } else if (!p.car && p.vy <= .1 && !hit(nx, p.y + .2, nz, r, h)) { p.x = nx; p.z = nz; p.y += .2; } else if (ax || az) bump = true; } if (bump && p.car) p.sp *= .5;
  p.vy -= 11 * dt; const ny = p.y + p.vy * dt; p.ground = false; if (p.vy <= 0 && (ny <= 0 || hit(p.x, ny, p.z, r * .8, .1))) { p.vy = 0; p.ground = true; if (ny <= 0) p.y = 0; } else if (p.vy > 0 && hit(p.x, ny, p.z, r, h)) p.vy = 0; else p.y = ny;
  if (keys.Space) jump(); p.ph += p.sp * dt * 7; const base = p.y + (p.y === 0 && isRoad(Math.floor((p.x + HALF) / T), Math.floor((p.z + HALF) / T)) ? (Math.max(Math.abs(((p.x + HALF) % T + T) % T - 2) > 1.33 && Math.abs(((p.z + HALF) % T + T) % T - 2) > 1.33 ? 1 : 0, !isRoad(Math.floor((p.x + HALF) / T) + Math.sign(((p.x + HALF) % T) - 2), Math.floor((p.z + HALF) / T)) && Math.abs(((p.x + HALF) % T) - 2) > 1.33 ? 1 : 0, !isRoad(Math.floor((p.x + HALF) / T), Math.floor((p.z + HALF) / T) + Math.sign(((p.z + HALF) % T) - 2)) && Math.abs(((p.z + HALF) % T) - 2) > 1.33 ? 1 : 0) ? .075 : .015) : occ[Math.floor((p.x + HALF) / T) + Math.floor((p.z + HALF) / T) * N] && p.y < .05 ? .05 : 0); const seat = p.car && SEAT[TH.id]; hero.position.set(p.x + (seat ? Math.sin(p.face) * seat[1] : 0), base + (seat ? seat[0] : p.car ? -.05 : 0), p.z + (seat ? Math.cos(p.face) * seat[1] : 0)); hero.rotation.y = p.face; const sw = p.car ? 0 : Math.sin(p.ph) * Math.min(1, p.sp) * .6; hero.userData.l1.rotation.x = seat ? seat[2] : p.car ? -1.5 : sw; hero.userData.l2.rotation.x = seat ? seat[2] : p.car ? -1.5 : -sw; myCar.visible = p.car; if (p.car) { myCar.position.set(p.x, base, p.z); myCar.rotation.y = p.face; }
  // 뒤따라오는 카메라: 건물에 가리면 가까이 당긴다
  const want = p.car ? TH.era ? 4.2 : 3.6 : 2.3, cp = Math.cos(p.pitch), sp = Math.sin(p.pitch), hx = -Math.sin(p.yaw) * cp, hz = -Math.cos(p.yaw) * cp, oy = p.y + (seat ? 1 : .66); let d = .35; while (d < want && !solid(p.x + hx * (d + .15), oy + sp * (d + .15), p.z + hz * (d + .15))) d += .08; p.cd = (p.cd || want) + (d - (p.cd || want)) * Math.min(1, dt * (d < (p.cd || want) ? 20 : 3)); cam.near = .06; cam.updateProjectionMatrix(); cam.position.set(p.x + hx * p.cd, oy + sp * p.cd, p.z + hz * p.cd); cam.lookAt(p.x, oy, p.z); hero.visible = p.cd > .5; dome.position.set(p.x, 0, p.z); view.x = p.x; view.z = p.z; lightAt(p.x + Math.sin(p.yaw) * 8, p.z + Math.cos(p.yaw) * 8, 18);
  for (const q of people) if (q.px !== undefined && !(q.met > t) && Math.hypot(q.px - p.x, q.pz - p.z) < 1.3) { q.met = t + 25; talk(q, pick(['안녕하세요!', `${KIDS[S.kid].name} 시장님이다!`, '도시가 정말 멋져요!', '반가워요!'])); }
}
function jump() { if (player.ground) { player.vy = 3.3; player.ground = false; SFX.jump(); } }
function greet(px, py) { const w = nearPerson(px, py); if (w) talk(w, pick(lines())); }
$('w-exit').onclick = endWalk; $('w-jump').addEventListener('pointerdown', e => { e.preventDefault(); player.car ? SFX.horn() : jump(); }); $('w-car').onclick = () => { player.car = !player.car; if (player.car && hit(player.x, player.y, player.z, .3, .5)) { player.car = false; return toast('넓은 곳에서 탈 수 있어요'); } setT('w-car', player.car ? '🚶' : '🚗'); $('w-jump').textContent = player.car ? TH.era ? '이랴!' : '빵빵' : '점프'; SFX.horn(); };
{ const s = $('stick'), k = s.firstElementChild, mv = e => { if (e.pointerId !== joy.id) return; const r = s.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 52, y = (e.clientY - r.top - r.height / 2) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; k.style.transform = `translate(${x * 42}px,${y * 42}px)`; }, off = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; k.style.transform = ''; }; s.addEventListener('pointerdown', e => { joy.id = e.pointerId; s.setPointerCapture(e.pointerId); mv(e); }); s.addEventListener('pointermove', mv); s.addEventListener('pointerup', off); s.addEventListener('pointercancel', off); }
addEventListener('keydown', e => { keys[e.code] = true; if (state === 'walk' && (e.code === 'Space' || e.code.startsWith('Arrow'))) e.preventDefault(); if (e.code === 'Escape' && !busy) { if (state === 'walk') endWalk(); else if (ghost) endGhost(); else if (state === 'play') { setTool(null); openTray(null); closeCard(); } } if (e.code === 'KeyR' && ghost) $('p-rot').click(); }); addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

// ================= 내 건물 만들기 =================
const ed = { v: null, i: -1, tool: 'add', c: 4, mir: false, undo: [], yaw: .6, pitch: .5, dist: 13, tpl: 0 }, eScene = new THREE.Scene(), eCam = new THREE.PerspectiveCamera(40, 1, .1, 100); eScene.background = new THREE.Color(0xc3d5e0); eScene.environment = scene.environment; eScene.environmentIntensity = .8; { eScene.add(new THREE.HemisphereLight(0xdcebf7, 0x7f8a70, .7)); const l = new THREE.DirectionalLight(0xffefd6, 3.2); l.position.set(5, 9, 7); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -6, right: 6, top: 7, bottom: -6 }); l.shadow.normalBias = .03; eScene.add(l); const q = mesh(geo(g => { g.box(0, -.5, 0, 60, .3, 60, m(L.GRASS, 0x6f9a45, 2.2), { nc: 1 }); g.box(0, -.2, 0, 4.2, .2, 4.2, MT.paver, { nc: 1 }); g.box(0, -.19, 3.1, 60, .06, 1.5, MT.asph, { nc: 1 }); })); eScene.add(q); const gl = new THREE.GridHelper(4, 8, 0xffffff, 0xffffff); gl.material.transparent = true; gl.material.opacity = .5; gl.position.y = .01; eScene.add(gl); } let eMesh = null;
function edCam() { eCam.aspect = innerWidth / innerHeight; eCam.setViewOffset(innerWidth, innerHeight, 0, 50, innerWidth, innerHeight); eCam.updateProjectionMatrix(); }
function openEditor(i) {
  if (i < 0 && S.designs.length >= 12) return toast('내 건물은 12개까지예요. 연필을 눌러 고쳐 보세요!'); if (ghost) endGhost(); state = 'edit'; ed.i = i; ed.undo = []; ed.v = i < 0 ? new Vox(ED.w, ED.h, ED.d) : designVox(S.designs[i]); $('hud').hidden = true; $('edit').hidden = false; hideToast(); ed.dist = clamp(13 * 700 / innerHeight, 13, 17); ed.yaw = .6; ed.pitch = .5; edCam(); edDraw(); U.uNight.value = U.uSnow.value = U.uWet.value = 0; speak('재료를 고르고 톡톡 눌러 건물을 쌓아 보세요');
  $('e-pal').replaceChildren(...PAL.map((c, k) => { const b = el('button', { className: k === ed.c ? 'on' : '', ariaLabel: City.PALN[k], title: City.PALN[k], textContent: '', onclick: () => { ed.c = k; if (ed.tool === 'del') edTool('add'); $('e-name').textContent = City.PALN[k]; [...$('e-pal').children].forEach((q, j) => q.classList.toggle('on', j === k)); SFX.tap(); } }); b.style.backgroundImage = `url(${swatch(k)})`; return b; })); $('e-name').textContent = City.PALN[ed.c]; reshow();
}
function edTool(t) { ed.tool = t; document.querySelectorAll('#e-tools button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); }
function edDraw() { if (eMesh) { eScene.remove(eMesh); eMesh.geometry.dispose(); } eMesh = mesh(City.voxGeo(ed.v).build()); eScene.add(eMesh); $('e-undo').disabled = !ed.undo.length; $('e-ok').disabled = !ed.v.a.some(c => c >= 0); }
const edPush = () => { ed.undo.push(ed.v.a.slice()); if (ed.undo.length > 60) ed.undo.shift(); };
function edPick(px, py) { P2.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); RC.setFromCamera(P2, eCam); const o = RC.ray.origin, d = RC.ray.direction; let last = null; for (let k = 0; k < 40; k += .015) { const x = Math.floor((o.x + d.x * k) / VS + ED.w / 2), y = Math.floor((o.y + d.y * k) / VS), z = Math.floor((o.z + d.z * k) / VS + ED.d / 2); if (last && last[0] === x && last[1] === y && last[2] === z) continue; if (ed.v.get(x, y, z) >= 0) return { hit: [x, y, z], air: last }; if (y < 0 && last && last[1] >= 0) return ed.v.in(x, 0, z) ? { hit: null, air: last } : null; last = [x, y, z]; if (o.y + d.y * k < -1) return null; } return null; }
function edTap(px, py) {
  const q = edPick(px, py); if (!q) return; const cells = [], add = p => { if (p && ed.v.in(...p)) { cells.push(p); if (ed.mir) cells.push([ED.w - 1 - p[0], p[1], p[2]]); } }; add(ed.tool === 'add' ? q.air : q.hit); if (!cells.length) { if (ed.tool === 'add' && q.air && q.air[1] >= ED.h) toast('여기까지 쌓을 수 있어요!'); return; }
  edPush(); for (const p of cells) { if (ed.tool === 'paint' && ed.v.get(...p) < 0) continue; ed.v.set(...p, ed.tool === 'del' ? -1 : PAL[ed.c]); } ed.tool === 'del' ? SFX.del() : SFX.put(); edDraw();
}
const swatch = k => { const key = 'sw' + k; if (!thumbs.has(key)) { const v = new Vox(3, 3, 3); v.box(0, 0, 0, 2, 2, 2, PAL[k]); const g = City.voxGeo(v).build(); thumbs.set(key, shoot(g, .95, 1.5)); g.dispose(); } return thumbs.get(key); };
document.querySelectorAll('#e-tools button').forEach(b => { b.onclick = () => { edTool(b.dataset.t); SFX.tap(); }; });
$('e-undo').onclick = () => { if (ed.undo.length) { ed.v.a = ed.undo.pop(); edDraw(); SFX.tap(); } }; $('e-mir').onclick = () => { ed.mir = !ed.mir; $('e-mir').classList.toggle('on', ed.mir); toast(ed.mir ? '양쪽에 똑같이 쌓여요' : '한쪽만 쌓아요'); };
$('e-tpl').onclick = () => { edPush(); ed.v = City.template(ed.tpl++); edDraw(); SFX.build(); };
function closeEditor() { state = 'play'; $('edit').hidden = true; $('hud').hidden = false; openTray('my'); }
$('e-no').onclick = () => { if (!ed.undo.length) return closeEditor(); busy = true; openModal(el('h2', { textContent: '만들던 건물을 그만둘까요?' }), el('div', { className: 'row' }, el('button', { className: 'btn', textContent: '그만두기', onclick: () => { closeModal(); closeEditor(); } }), el('button', { className: 'btn go', textContent: '계속 만들기', onclick: closeModal }))); };
$('e-ok').onclick = () => { const d = designStr(ed.v); if (ed.i < 0) S.designs.push(d); else S.designs[ed.i] = d; save(); SFX.level(); closeEditor(); beginGhost('my', { d }); toast('멋진 건물이에요! 어디에 지을까요?'); };

// ================= 단추 =================
$('p-no').onclick = () => { endGhost(); if (cat) $('tray').hidden = false; }; $('p-ok').onclick = okGhost; $('p-rot').onclick = () => { if (!ghost) return; ghost.auto = false; ghost.r = (ghost.r + 1) % 4; moveGhost(ghost.x, ghost.z); SFX.tap(); };
$('b-rl').onclick = () => { view.wyaw -= Math.PI / 4; }; $('b-rr').onclick = () => { view.wyaw += Math.PI / 4; }; $('b-zi').onclick = () => { view.wdist *= .75; }; $('b-zo').onclick = () => { view.wdist *= 1.33; };
$('b-sky').onclick = () => { const k = Object.keys(skies); S.sky = k[(k.indexOf(S.sky) + 1) % k.length]; hud(); toast({ auto: '낮과 밤이 저절로 바뀌어요', day: '맑은 낮이에요', night: '반짝반짝 밤이에요', rain: '비가 와요', snow: '눈이 와요!' }[S.sky]); }; $('b-set').onclick = settings; $('c-happy').onclick = $('c-pop').onclick = cityInfo; $('c-coin').onclick = () => toast(S.easy ? '문제를 한 번에 맞히면 별을 받아요' : '가게 위의 코인을 누르고, 주민의 부탁을 들어주면 코인이 생겨요'); $('c-lv').onclick = () => toast(LVS[S.lvl] ? `주민이 ${LVS[S.lvl]}명이 되면 다음 단계예요` : '가장 높은 단계예요!'); $('mission').onclick = () => { SFX.tap(); Quiz.say(curMission()[0]); };

// ================= 처음 화면과 시작 =================
function applyWorld() {
  if (S.terr !== W.id || !landG) { W = WB(S.terr); TH = City.theme = Eras.theme[W.era]; for (const g of geoMemo.values()) g.dispose(); geoMemo.clear(); for (const b of B) { b.name = (TH.names && TH.names[b.id]) || b.name0; b.say = (TH.says && TH.says[b.id]) || b.say0; } DEF.util.name = W.util[0]; DEF.util.say = W.util[1]; buildTerrain(); dress(); }
}
function starter() { const id = S.terr, c = N / 2; for (let i = c - 2; i < c + 2; i++) S.roads.push(i + c * N); [[c - 4, c - 3], [c + 3, c - 4], [c + 2, c + 3], [c - 3, c + 3]].forEach(([x, z], i) => { if (WB(id).D(wx(x), wx(z)) < -3) S.b.push({ id: 'tree', x, z, r: 0, lv: 1, k: i % 3, t: 0 }); }); }
// 땅이 넓어지며 산이나 물에 걸린 건물은 가까운 빈 땅으로 옮긴다
function settle() {
  roads = new Set([...S.roads].filter(k => !mm[k])); refreshOcc(); const bad = S.b.filter(b => { const s = DEF[b.id].s; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const k = b.x + i + (b.z + j) * N; if (wm[k] || mm[k] || occ[k] !== b) return true; } return false; });
  for (const b of bad) { const s = DEF[b.id].s; let best = null, bd = 1e9; for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { const d = Math.hypot(x - b.x, z - b.z); if (d < bd && free(x, z, s)) { bd = d; best = [x, z]; } } if (best) { [b.x, b.z] = best; refreshOcc(); } }
}
function setWorld() { endEvent(); applyWorld(); endSites(); people = []; cars = []; birds = []; anims = []; for (const q of talks) q.e.remove(); talks = []; settle(); refreshOcc(); compute(); S.pop = st.pop; drawGround(); drawRoads(); drawBuildings(); crowd(); }
function demoCity(id = 'green') {   // 처음 화면에서 뒤에 보이는 도시
  const w = WB(id), era = w.era, hid = Eras.theme[era].hide, bad = (x, z, wet) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = (x + SHIFT) * T - HALF + i * 2, b = (z + SHIFT) * T - HALF + j * 2; if (w.M(a, b) > .25 || !wet && w.D(a, b) > -.55) return true; } return false; }, s = { ...fresh('siwoo'), demo: true, easy: true, terr: id, land: 3, roads: [], b: [] }, rs = new Set(), used = new Set(), add = (id, x, z, r, lv = 1, k = 0) => { const q = DEF[id].s; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) if (used.has(x + i + (z + j) * N) || rs.has(x + i + (z + j) * N) || bad(x + i, z + j)) return; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) used.add(x + i + (z + j) * N); s.b.push({ id, x: x + SHIFT, z: z + SHIFT, r, lv, k, t: 0 }); };
  for (const l of [5, 9, 14, 18]) for (let i = 4; i < 20; i++) { if (!bad(i, l, 1)) rs.add(i + l * N); if (!bad(l, i, 1)) rs.add(l + i * N); }
  if (era !== 'green') { add('sp_' + era, 10, 10, 2); add('util', 13, 10, 0); add('util', 6, 6, 0); add('util', 16, 16, 0); } add('castle', 11, 12, 2); add('fair', 6, 10, 1); add('station', 16, 6, 3); add('apt', 10, 7, 0, 2); add('apt', 12, 7, 0, 1, 1); add('school', 15, 15, 2); add('hospital', 7, 15, 2); add('soccer', 10, 15, 2); add('rocket', 16, 10, 3); add('airport', 6, 7, 0); add('fountain', 11, 10, 2); add('fountain', 12, 10, 2); add('mill', 3, 8, 1); add('light', 21, 20, 0);
  const mix = ['house', 'villa', 'bakery', 'house', 'toy', 'park', 'ice', 'house', 'book', 'fire', 'pond', 'villa', 'police', 'play', 'tree', 'flower', 'house']; let q = 0; for (let z = 3; z < 21; z++) for (let x = 3; x < 21; x++) { const k = x + z * N; if (rs.has(k) || used.has(k)) continue; const h = hash(x, 5, z), f = [[x, z + 1], [x + 1, z], [x, z - 1], [x - 1, z]].findIndex(p => rs.has(p[0] + p[1] * N)); if (f >= 0) add(h > .8 ? 'tree' : mix[q++ % mix.length], x, z, f, 1 + (h * 7 | 0) % 3, h * 30 | 0); else if (h > .4) add(h > .7 ? 'tree' : 'flower', x, z, 0, 1, h * 30 | 0); }
  s.b.forEach(b => { b.k %= DEF[b.id].vars || 1; if (!DEF[b.id].up) b.lv = 1; }); s.b = s.b.filter(b => !hid.includes(b.id)); s.roads = [...rs].map(k => k % N + SHIFT + ((k / N | 0) + SHIFT) * N); return s;
}
function goHome() { state = 'home'; if (ghost) endGhost(); closeCard(); setTool(null); openTray(null); Quiz.stop(); S = demoCity(); setWorld(); $('hud').hidden = $('walk').hidden = $('edit').hidden = true; $('home').hidden = false; Object.assign(view, { wx: 0, wz: 0, wdist: innerWidth < innerHeight ? 98 : 78, pitch: .55 }); drawKids(); }
function face(k) { if (!thumbs.has(k)) { const g = heroGeo(k); thumbs.set(k, shoot(g, .235, .9, 1)); g.dispose(); } return thumbs.get(k); }
function drawKids() { $('kids').replaceChildren(...Object.entries(KIDS).map(([k, d]) => { const o = load(k), b = el('button', { className: 'kid', onclick: () => start(k) }, el('img', { src: face(k), alt: '' }), el('b', { textContent: d.name }), el('small', { textContent: o ? `${WB(o.terr).name} · 이어 하기` : d.txt })); const h = c => '#' + c.toString(16).padStart(6, '0'); b.style.setProperty('--k1', h(d.c[0])); b.style.setProperty('--k2', h(d.c[1])); return b; })); reshow(); }
function start(k) {
  window.PGPlay?.who(k); SFX.level(); kid = k; const old = load(k); S = old || fresh(k); enter(S.terr);
  state = 'play'; $('home').hidden = true; $('hud').hidden = false; setWorld(); if (old) S.pop = st.pop; lookHome(); openTray(null); hud(); evT = 150;
  if (old && !S.easy) { const min = Math.min(180, (Date.now() - S.last) / 60000), g = Math.min(600, Math.floor(min * totalPop() * .15)); if (g > 5) { S.coin += g; toast(`쉬는 동안 세금이 🪙${g} 모였어요!`); hud(); } } else if (S.easy && old) toast('다시 만나서 반가워요!'); if (!old) worldPick(true); else setTimeout(() => { if (S.easy && state === 'play' && !busy) speak(curMission()[0]); }, 3600); checkLevel(); checkMission(); checkStep(); save();
}

// ================= 계속 그리기 =================
let T0 = 0, tm = 0;
function frame(raw, draw = true) {
  const dt = Math.min(.05, raw); tm += dt; const t = tm;
  if (state === 'edit') { const c = Math.cos(ed.pitch) * ed.dist, y = 2; eCam.position.set(Math.sin(ed.yaw) * c, y + Math.sin(ed.pitch) * ed.dist, Math.cos(ed.yaw) * c); eCam.lookAt(0, y, 0); if (draw) R.render(eScene, eCam); return; }
  if (state === 'home') view.wyaw += dt * .05; if (state === 'walk') walk(dt, t); else moveCam(dt);
  if (!busy || state === 'home') economy(dt); moveCrowd(t, dt); moveBig(t); movePuffs(dt); moveEvent(dt, t); moveFire(dt, t); moveSky(t, dt); for (const e of extras) { e.up(t, dt); e.o.visible = !(e.b._a > 0); }
  for (let i = anims.length - 1; i >= 0; i--) { const b = anims[i]; b._a -= dt; const D = d0(b.id), k = clamp(1 - b._a / D, 0, 1), s = b._a <= 0 ? 1 : DEF[b.id].quick ? 1 - Math.pow(1 - k, 2.2) : k * (1.25 - .25 * k), [x, z] = center(b); if (b._m) { put(b._m, b._i, x, 0, z, ang(b.r), 1, Math.max(.01, s)); b._m.instanceMatrix.needsUpdate = true; } if (!DEF[b.id].quick && b._a > 0 && !sites.has(b) && sites.size < 4) openSite(b); if (b._a <= 0) anims.splice(i, 1); }
  gridL.visible = state === 'play' && !!(ghost || tool); if (ghost) ghostMesh.position.y = .1 + Math.sin(t * 4) * .05; moveSigns(t); if (draw) R.render(scene, cam);
  for (let i = talks.length - 1; i >= 0; i--) { const q = talks[i]; q.l -= dt; if (q.l <= 0 || state === 'home') { q.e.remove(); talks.splice(i, 1); continue; } const p = scr(q.p.px, .72 * q.p.s + .1, q.p.pz); q.e.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-115%)`; q.e.style.visibility = p[2] ? '' : 'hidden'; }
}
function loop(now) { const raw = (now - T0) / 1000 || 0; T0 = now; if (!window.__bcStop) { frame(raw); watchSpeed(raw); } requestAnimationFrame(loop); }
addEventListener('resize', resize); buildHud(); goHome(); resize(); view.dist = view.wdist; requestAnimationFrame(loop);
iconize(document.body); window.__bc = { scene, frame, view, player, joy, ed, quality, start, goHome, get S() { return S; }, get st() { return st; }, get state() { return state; }, people: () => people, cars: () => cars, birds: () => birds, beginGhost, moveGhost, okGhost, paintRoad, addBuilding, tap, scr, wx, changed, setWorld, demoCity, travel, worldPick, startEvent, stepParts, wm, mm, N, sat: () => scene, get W() { return W; }, get ev() { return ev; }, evTap, checkStep, save, load, info: R.info, solid, hit };
})();
