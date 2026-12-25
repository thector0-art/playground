// 재질: 벽돌·유리·아스팔트 같은 무늬를 코드로 그려서 텍스처 묶음 하나로 만들고, 모든 물체가 한 재질을 함께 쓴다
(() => {
'use strict';
// 층(layer) 이름. metal: 금속 정도
const NAMES = ['PLAIN', 'PLASTER', 'BRICK', 'CONC', 'SIDING', 'SHINGLE', 'CLAY', 'ROOF', 'CURTAIN', 'APTWIN', 'BRICKWIN', 'OFFICE', 'STORE', 'DOOR', 'ASPHALT', 'PAVER', 'GRASS', 'SAND', 'WOOD', 'METAL', 'LEAF', 'BARK', 'SIGN', 'STONE', 'PAINT', 'CHROME', 'GLASS', 'LAMP', 'WATER', 'CLOTH', 'ROLLER', 'ROCK'];
const L = Object.fromEntries(NAMES.map((n, i) => [n, i])), METAL = { METAL: .55, CHROME: .95, GLASS: .35, CURTAIN: .25, PAINT: .25, ROLLER: .4 };
let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rand() * (b - a);
// 이어 붙여도 티가 안 나는 잡음
function noiseMap(S, cells, oct = 4) {
  const out = new Float32Array(S * S); let amp = .5, tot = 0;
  for (let o = 0; o < oct; o++) { const c = cells << o; if (c > S) break; const g = new Float32Array(c * c).map(() => rand()), st = c / S; for (let y = 0; y < S; y++) { const fy = y * st, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), a = (y0 % c) * c, b = ((y0 + 1) % c) * c; for (let x = 0; x < S; x++) { const fx = x * st, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % c, p = g[a + x0] + (g[a + x1] - g[a + x0]) * sx, q = g[b + x0] + (g[b + x1] - g[b + x0]) * sx; out[y * S + x] += (p + (q - p) * sy) * amp; } } tot += amp; amp *= .55; }
  for (let i = 0; i < out.length; i++) out[i] /= tot; return out;
}
const SIGNS = ['식빵 가게', '아이스크림', '곰돌이 장난감', '책 방', '소방서 119', '경찰서 112', '병 원', '학 교', '기차역', '공 항', '놀이공원', 'CAFE'];
const SIGNC = [['#7a3b1d', '#fff1d8'], ['#f7f7f4', '#d8457c'], ['#14506e', '#ffe08a'], ['#1f3d33', '#f1e4c3'], ['#b3231c', '#ffffff'], ['#173a6b', '#ffffff'], ['#f5f8f8', '#0c7a6c'], ['#5a3424', '#fff4de'], ['#1d2e44', '#ffffff'], ['#13598c', '#ffffff'], ['#5b2a7c', '#ffe58a'], ['#2b2b2b', '#f3dcae']];
function build(big) {
  const S = big ? 512 : 256, H = 256, n = NAMES.length, alb = new Uint8Array(S * S * 4 * n), nrm = new Uint8Array(H * H * 4 * n), mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(S / 512, S / 512); return g; };
  const A = mk(), Hh = mk(), Rr = mk(), Gg = mk(), Tt = mk(), N1 = noiseMap(S, 4, 6), N2 = noiseMap(S, 32, 4), all = (g, c) => { g.globalAlpha = 1; g.fillStyle = c; g.fillRect(0, 0, 512, 512); };
  const gr = v => { v = Math.max(0, Math.min(255, v | 0)); return `rgb(${v},${v},${v})`; };
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  // 창문 하나: 틀, 유리, 커튼. 벽 색은 유리·틀에 물들지 않는다
  function win(x, y, w, h, o = {}) {
    const f = o.f ?? 9; R(A, x - f, y - f, w + 2 * f, h + 2 * f, o.fc || '#f0efeb'); R(Hh, x - f, y - f, w + 2 * f, h + 2 * f, gr(190)); R(Tt, x - f, y - f, w + 2 * f, h + 2 * f, '#000');
    const q = A.createLinearGradient(x, y, x + w * .4, y + h); q.addColorStop(0, o.g1 || '#5d7689'); q.addColorStop(.5, o.g2 || '#34495a'); q.addColorStop(1, '#22323f'); A.fillStyle = q; A.fillRect(x, y, w, h); R(Hh, x, y, w, h, gr(70)); R(Rr, x, y, w, h, gr(22)); R(Gg, x, y, w, h, '#fff');
    if (o.cur) { A.globalAlpha = .55; R(A, x, y, w * .2, h, '#d8d2c4'); R(A, x + w * .8, y, w * .2, h, '#d8d2c4'); A.globalAlpha = 1; } if (o.blind) { A.globalAlpha = .4; for (let k = 0; k < h * o.blind; k += 9) R(A, x, y + k, w, 5, '#dfe3e4'); A.globalAlpha = 1; }
    for (const m of o.mv || []) { R(A, x + w * m - f * .35, y, f * .7, h, o.fc || '#f0efeb'); R(Gg, x + w * m - f * .35, y, f * .7, h, '#000'); R(Hh, x + w * m - f * .35, y, f * .7, h, gr(180)); } for (const m of o.mh || []) { R(A, x, y + h * m - f * .35, w, f * .7, o.fc || '#f0efeb'); R(Gg, x, y + h * m - f * .35, w, f * .7, '#000'); R(Hh, x, y + h * m - f * .35, w, f * .7, gr(180)); }
    if (o.sill) { R(A, x - f - 8, y + h + f, w + 2 * f + 16, 12, '#d9d6ce'); R(Hh, x - f - 8, y + h + f, w + 2 * f + 16, 12, gr(240)); R(Tt, x - f - 8, y + h + f, w + 2 * f + 16, 12, '#000'); A.globalAlpha = .25; R(A, x - f - 4, y + h + f + 12, w + 2 * f + 8, 10, '#000'); A.globalAlpha = 1; } A.globalAlpha = .35; R(A, x, y, w, 9, '#000'); R(A, x, y, 6, h, '#000'); A.globalAlpha = 1;
  }
  function bricks(rows, cols, lo = 205, hi = 250) { all(A, gr(178)); all(Hh, gr(80)); all(Rr, gr(225)); const h = 512 / rows, w = 512 / cols; for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) { const x = (i + (j % 2) / 2) * w, k = ((i + cols) % cols) * 31 + j * 17, v = lo + (Math.sin(k * 12.9) * .5 + .5) * (hi - lo); for (const g of [[A, gr(v)], [Hh, gr(170 + v % 40)]]) R(g[0], x + 1.6, j * h + 1.6, w - 3.2, h - 3.2, g[1]); } }
  const rough = { PLAIN: 175, PLASTER: 225, CONC: 205, SIDING: 170, ROOF: 235, ASPHALT: 225, PAVER: 210, GRASS: 245, SAND: 240, WOOD: 175, METAL: 105, LEAF: 215, BARK: 235, SIGN: 110, STONE: 215, PAINT: 62, CHROME: 60, GLASS: 22, LAMP: 100, WATER: 18, CLOTH: 230, ROLLER: 110, SHINGLE: 225, CLAY: 190, DOOR: 120, ROCK: 230, CURTAIN: 30, OFFICE: 190, APTWIN: 215, BRICKWIN: 220, STORE: 120, BRICK: 222 };
  const grain = { PLASTER: 14, BRICK: 26, CONC: 26, SIDING: 10, SHINGLE: 34, CLAY: 30, ROOF: 34, APTWIN: 12, BRICKWIN: 22, OFFICE: 14, ASPHALT: 42, PAVER: 26, GRASS: 70, SAND: 26, WOOD: 24, LEAF: 90, BARK: 60, STONE: 40, CLOTH: 10, ROCK: 80, DOOR: 8, METAL: 10 }, bump = { PLASTER: 14, CONC: 16, ASPHALT: 60, GRASS: 120, SAND: 50, LEAF: 200, BARK: 120, ROOF: 60, SHINGLE: 40, CLAY: 20, STONE: 60, ROCK: 170, BRICK: 30, BRICKWIN: 20, WATER: 255, PAVER: 20, WOOD: 20 };
  const draw = {
    CONC() { all(A, gr(226)); all(Hh, gr(180)); for (const v of [0, 256]) { R(A, v, 0, 3, 512, gr(165)); R(A, 0, v, 512, 3, gr(165)); R(Hh, v, 0, 5, 512, gr(60)); R(Hh, 0, v, 512, 5, gr(60)); } for (const x of [40, 216, 296, 472]) for (const y of [40, 216, 296, 472]) { A.fillStyle = gr(190); A.beginPath(); A.arc(x, y, 5, 0, 7); A.fill(); } },
    BRICK() { bricks(16, 8); },
    SIDING() { all(A, gr(240)); for (let j = 0; j < 10; j++) { const y = j * 51.2, q = Hh.createLinearGradient(0, y, 0, y + 51.2); q.addColorStop(0, gr(90)); q.addColorStop(1, gr(220)); Hh.fillStyle = q; Hh.fillRect(0, y, 512, 51.2); R(A, 0, y, 512, 4, gr(168)); R(A, 0, y + 46, 512, 5, gr(252)); } },
    SHINGLE() { all(A, gr(150)); all(Hh, gr(60)); for (let j = 0; j < 12; j++) for (let i = -1; i < 9; i++) { const w = 64, h = 42.67, x = (i + (j % 2) / 2) * w, v = 165 + Math.sin(((i + 8) % 8) * 7.7 + j * 3.1) * 45, q = Hh.createLinearGradient(0, j * h, 0, j * h + h); q.addColorStop(0, gr(80)); q.addColorStop(1, gr(230)); R(A, x + 2, j * h, w - 4, h - 4, gr(v)); Hh.fillStyle = q; Hh.fillRect(x + 2, j * h, w - 4, h - 4); } },
    CLAY() { all(A, gr(140)); for (let i = 0; i < 12; i++) { const x = i * 42.67, q = A.createLinearGradient(x, 0, x + 42.67, 0), q2 = Hh.createLinearGradient(x, 0, x + 42.67, 0); for (const [t, a, b] of [[0, 110, 40], [.5, 250, 240], [1, 110, 40]]) { q.addColorStop(t, gr(a)); q2.addColorStop(t, gr(b)); } A.fillStyle = q; A.fillRect(x, 0, 42.67, 512); Hh.fillStyle = q2; Hh.fillRect(x, 0, 42.67, 512); } A.globalAlpha = .35; for (let j = 0; j < 8; j++) R(A, 0, j * 64, 512, 8, '#000'); A.globalAlpha = 1; },
    ROOF() { all(A, gr(205)); all(Hh, gr(128)); for (const v of [0, 170, 340]) R(A, v, 0, 3, 512, gr(172)); },
    CURTAIN() { all(Tt, '#fff'); all(Gg, '#fff'); const q = A.createLinearGradient(0, 0, 200, 512); q.addColorStop(0, '#dfeaf0'); q.addColorStop(.5, '#a9bfcc'); q.addColorStop(1, '#8aa3b3'); A.fillStyle = q; A.fillRect(0, 0, 512, 512); all(Hh, gr(80)); for (const x of [0, 256]) { R(A, x, 0, 14, 512, '#dfe5e8'); R(Hh, x, 0, 14, 512, gr(240)); R(Gg, x, 0, 14, 512, '#000'); R(Rr, x, 0, 14, 512, gr(90)); } R(A, 0, 400, 512, 112, '#7e95a4'); R(Gg, 0, 400, 512, 112, '#000'); R(A, 0, 396, 512, 12, '#dfe5e8'); R(A, 0, 0, 512, 10, '#dfe5e8'); R(Hh, 0, 396, 512, 12, gr(240)); },
    APTWIN() { all(A, gr(240)); all(Hh, gr(170)); R(A, 0, 0, 512, 5, gr(205)); R(Hh, 0, 0, 512, 6, gr(60)); win(70, 110, 372, 262, { mv: [.5], cur: 1, sill: 1, fc: '#e9ebec' }); },
    BRICKWIN() { bricks(16, 8); win(148, 88, 216, 306, { mv: [.5], mh: [.45], sill: 1, cur: 1 }); R(A, 128, 46, 256, 32, gr(232)); R(Hh, 128, 46, 256, 32, gr(235)); },
    OFFICE() { all(A, gr(236)); all(Hh, gr(190)); win(-20, 120, 552, 270, { mv: [.05, .5, .95].map(v => v), f: 8, fc: '#8d979e', blind: .35, g1: '#7a98ab', g2: '#4a6679' }); R(A, 0, 440, 512, 4, gr(190)); },
    STORE() { all(A, '#3a3734'); all(Tt, '#000'); all(Hh, gr(200)); win(26, 60, 460, 380, { f: 10, fc: '#2f2c2a', mv: [.5], g1: '#8b7a5c', g2: '#5f5240' }); for (let i = 0; i < 26; i++) { A.globalAlpha = .75; R(A, 40 + rr(0, 400), 200 + (i % 3) * 74, rr(14, 34), rr(20, 48), `hsl(${rr(0, 360)},45%,55%)`); } A.globalAlpha = 1; for (let k = 0; k < 3; k++) R(A, 30, 250 + k * 74, 452, 5, '#cbb48a'); A.globalAlpha = .18; A.fillStyle = '#fff'; A.beginPath(); A.moveTo(60, 60); A.lineTo(170, 60); A.lineTo(60, 330); A.fill(); A.globalAlpha = 1; },
    DOOR() { all(A, gr(200)); all(Hh, gr(200)); for (const [x, y, w, h] of [[60, 50, 170, 180], [282, 50, 170, 180], [60, 280, 170, 190], [282, 280, 170, 190]]) { R(A, x, y, w, h, gr(170)); R(Hh, x, y, w, h, gr(110)); } R(A, 440, 256, 26, 26, '#e8c763'); R(Tt, 440, 256, 26, 26, '#000'); },
    ASPHALT() { all(A, gr(196)); all(Hh, gr(128)); },
    PAVER() { all(A, gr(176)); all(Hh, gr(70)); for (let j = 0; j < 8; j++) for (let i = -1; i < 8; i++) { const v = 214 + Math.sin(((i + 8) % 8) * 5.3 + j * 9.1) * 22; R(A, (i + (j % 2) / 2) * 64 + 1.5, j * 64 + 1.5, 61, 61, gr(v)); R(Hh, (i + (j % 2) / 2) * 64 + 2, j * 64 + 2, 60, 60, gr(190)); } },
    WOOD() { for (let j = 0; j < 8; j++) { const v = 205 + Math.sin(j * 4.4) * 28; R(A, 0, j * 64, 512, 64, gr(v)); R(A, 0, j * 64, 512, 4, gr(90)); R(Hh, 0, j * 64, 512, 64, gr(200)); R(Hh, 0, j * 64, 512, 5, gr(40)); A.globalAlpha = .16; for (let k = 0; k < 14; k++) R(A, 0, j * 64 + rr(5, 60), 512, rr(1, 3), '#000'); A.globalAlpha = 1; } },
    METAL() { for (let i = 0; i < 16; i++) { const x = i * 32, q = A.createLinearGradient(x, 0, x + 32, 0), q2 = Hh.createLinearGradient(x, 0, x + 32, 0); for (const [t, a] of [[0, 170], [.3, 245], [.7, 235], [1, 170]]) { q.addColorStop(t, gr(a)); q2.addColorStop(t, gr((a - 150) * 2.4)); } A.fillStyle = q; A.fillRect(x, 0, 32, 512); Hh.fillStyle = q2; Hh.fillRect(x, 0, 32, 512); } },
    ROLLER() { for (let i = 0; i < 12; i++) { const y = i * 42.67; R(A, 0, y, 512, 42, gr(232)); R(A, 0, y, 512, 6, gr(150)); R(Hh, 0, y, 512, 42, gr(200)); R(Hh, 0, y, 512, 7, gr(40)); } for (let k = 0; k < 4; k++) { const x = 34 + k * 120; R(A, x, 140, 88, 60, '#3a4c59'); R(Tt, x, 140, 88, 60, '#000'); R(Rr, x, 140, 88, 60, gr(25)); R(Gg, x, 140, 88, 60, '#fff'); } },
    BARK() { all(A, gr(190)); A.globalAlpha = .4; for (let k = 0; k < 60; k++) R(A, rr(0, 512), rr(-60, 512), rr(3, 9), rr(60, 240), gr(rr(60, 150))); A.globalAlpha = 1; },
    STONE() { all(A, gr(150)); all(Hh, gr(60)); for (let j = 0; j < 8; j++) { let x = -rr(0, 60); const x0 = x; while (x < 512) { const w = rr(70, 130), v = rr(188, 246); R(A, x + 2, j * 64 + 2, w - 4, 60, gr(v)); R(Hh, x + 3, j * 64 + 3, w - 6, 58, gr(rr(160, 230))); x += w; } R(A, 0, j * 64 + 2, 2, 60, gr(150)); void x0; } },
    SIGN() { SIGNS.forEach((s, i) => { const y = i * 42.6; R(A, 0, y, 512, 42.7, SIGNC[i][0]); A.fillStyle = SIGNC[i][1]; A.font = '900 30px "NanumSquareRound","Noto Sans KR","Malgun Gothic",sans-serif'; A.textAlign = 'center'; A.textBaseline = 'middle'; const w = A.measureText(s).width; A.save(); A.translate(256, y + 22); A.scale(Math.min(2.1, 460 / w), 1); A.fillText(s, 0, 0); A.restore(); }); all(Tt, '#000'); },
    CLOTH() { all(A, gr(240)); all(Hh, gr(128)); }, GLASS() { all(A, gr(225)); all(Gg, '#000'); }, LEAF() { all(A, gr(190)); }, GRASS() { all(A, gr(198)); }, SAND() { all(A, gr(232)); }, ROCK() { all(A, gr(200)); }, WATER() { all(A, '#fff'); }
  };
  NAMES.forEach((name, li) => {
    all(A, gr(245)); all(Hh, gr(128)); all(Rr, gr(rough[name] ?? 200)); all(Gg, '#000'); all(Tt, '#fff'); if (draw[name]) draw[name](); const a = A.getImageData(0, 0, S, S).data, h = Hh.getImageData(0, 0, S, S).data, r = Rr.getImageData(0, 0, S, S).data, g = Gg.getImageData(0, 0, S, S).data, t = Tt.getImageData(0, 0, S, S).data, o = li * S * S * 4, am = grain[name] || 0, bm = bump[name] || 0;
    // 큰 얼룩 + 고운 알갱이. 캔버스는 위가 0이므로 뒤집어 넣는다
    const ht = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const s = y * S + x, d = o + ((S - 1 - y) * S + x) * 4, k = (N1[s] - .5) * am * 1.6 + (N2[s] - .5) * am * 1.8, c = s * 4, fl = g[c] > 128 ? .15 : 1; alb[d] = Math.max(0, Math.min(255, a[c] + k * fl)); alb[d + 1] = Math.max(0, Math.min(255, a[c + 1] + k * fl)); alb[d + 2] = Math.max(0, Math.min(255, a[c + 2] + k * fl)); alb[d + 3] = t[c]; ht[(S - 1 - y) * S + x] = h[c] + (name === 'WATER' ? N1[s] * 520 : (N2[s] * .7 + N1[s] * .5 - .6) * bm * fl); }
    const no = li * H * H * 4, q = S / H; for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) { const X = x * q, Y = y * q, at = (i, j) => ht[((Y + j * q + S) % S) * S + (X + i * q + S) % S], dx = (at(-1, 0) - at(1, 0)) / 255 * 1.7, dy = (at(0, -1) - at(0, 1)) / 255 * 1.7, l = 1 / Math.hypot(dx, dy, 1), d = no + (y * H + x) * 4, c = ((S - 1 - Y) * S + X) * 4; nrm[d] = (dx * l * .5 + .5) * 255; nrm[d + 1] = (dy * l * .5 + .5) * 255; nrm[d + 2] = r[c]; nrm[d + 3] = g[c]; }
  });
  const tex = (data, s, srgb) => { const t = new THREE.DataArrayTexture(data, s, s, n); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 6; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { alb: tex(alb, S, true), nrm: tex(nrm, H, false) };
}
const U = { uAlb: { value: null }, uNrm: { value: null }, uMetal: { value: NAMES.map(n => METAL[n] || 0) }, uNight: { value: 0 }, uSnow: { value: 0 }, uWet: { value: 0 }, uTime: { value: 0 }, uShore: { value: null }, uGrass: { value: new THREE.Vector3(1, 1, 1) }, uSand: { value: new THREE.Vector3(.8, .66, .45) }, uRock: { value: new THREE.Vector3(.5, .5, .5) }, uSea1: { value: new THREE.Color(0x1a6e70) }, uSea2: { value: new THREE.Color(0x031d33) }, uLand: { value: new THREE.Vector4(0, 999, 140, 0) } };   // uLand: 줄무늬 바위, 눈 쌓이는 높이, 바다 범위, 풀 없는 화산
function material(kind = '', opt = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, ...opt });
  m.customProgramCacheKey = () => 'city' + kind;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); if (kind) s.defines = { ...s.defines, [kind]: 1 };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec2 auv; attribute vec3 tint; attribute float lay; attribute float pnt; uniform float uTime;
varying vec2 vAuv; varying vec3 vTint; varying float vLay; varying float vPnt; varying float vSeed; varying float vUp; varying vec3 vWP;`).replace('#include <begin_vertex>', `#include <begin_vertex>
vAuv = auv; vTint = tint; vLay = lay; vPnt = pnt; vUp = normal.y; vec4 cwp = vec4(transformed, 1.); vSeed = 0.;
#ifdef USE_INSTANCING
cwp = instanceMatrix * cwp; vSeed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 437.585);
#endif
cwp = modelMatrix * cwp; vWP = cwp.xyz;
if (abs(lay - ${L.LEAF}.) < .5) { float sw = sin(uTime * 1.4 + cwp.x * .7 + cwp.z * .9) * .018 * max(0., position.y); transformed.x += sw; transformed.z += sw * .6; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray;
uniform sampler2DArray uAlb; uniform sampler2DArray uNrm; uniform float uMetal[${NAMES.length}]; uniform float uNight, uSnow, uWet, uTime; uniform sampler2D uShore; uniform vec3 uGrass, uSand, uRock, uSea1, uSea2; uniform vec4 uLand;
varying vec2 vAuv; varying vec3 vTint; varying float vLay; varying float vPnt; varying float vSeed; varying float vUp; varying vec3 vWP;
float ch(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec4 cN; float cSnow; float cIs(int a, float b) { return abs(float(a) - b) < .5 ? 1. : 0.; }`)
    .replace('#include <color_fragment>', `
float lay = floor(vLay + .5); vec3 gA = abs(cross(dFdx(vWP), dFdy(vWP))); vec2 cuv = lay == ${L.GRASS}. && vUp > .5 ? vWP.xz * .45 : lay == ${L.LEAF}. ? (gA.y > gA.x && gA.y > gA.z ? vWP.xz : gA.x > gA.z ? vWP.zy : vWP.xy) * 1.5 : vAuv; vec4 cA = texture(uAlb, vec3(cuv, lay)); cN = texture(uNrm, vec3(cuv, lay)); vec3 tn = vTint;
#ifdef USE_COLOR
tn = mix(tn, vColor.rgb, step(.5, vPnt));
#endif
vec3 cB = cA.rgb * mix(vec3(1.), tn, cA.a);
float macro = texture(uAlb, vec3(vWP.xz * .021, ${L.GRASS}.)).g, macro2 = texture(uAlb, vec3(vWP.zx * .07 + .3, ${L.GRASS}.)).g;
#ifdef TERRAIN
{ vec3 sd = texture(uAlb, vec3(vAuv, ${L.SAND}.)).rgb * uSand; float f = smoothstep(.35, .65, vPnt + (macro2 - .75) * 1.1); vec3 gs = cB * mix(vec3(.62, .74, .5), vec3(1.18, 1.1, .92), smoothstep(.55, 1., macro)) * (.75 + macro2 * .4) * uGrass; cB = mix(gs, sd * mix(1., .55, smoothstep(-.5, -1.7, vWP.y)), f); cN = mix(cN, texture(uNrm, vec3(vAuv, ${L.SAND}.)), f);
  float rk = smoothstep(.88, .68, vUp + (macro2 - .75) * .3) * smoothstep(.15, .8, max(vWP.y, -vWP.y - .5)); rk = max(rk, uLand.w * smoothstep(9., 14., vWP.y + macro2 * 4.)); vec3 rc = texture(uAlb, vec3(vec2(vWP.x + vWP.z, vWP.y * 1.3) * .16, ${L.ROCK}.)).rgb * uRock * 1.25 * (.7 + macro2 * .4); rc *= mix(1., .72 + .5 * smoothstep(.2, .8, sin(vWP.y * 2.1 + macro2 * 5.) * .5 + .5), uLand.x); cB = mix(cB, rc, rk);
  cB = mix(cB, vec3(.88, .92, .97), smoothstep(uLand.y - 3., uLand.y + 3., vWP.y + macro2 * 6. - 4.) * smoothstep(.45, .75, vUp)); }
#elif defined(SEA)
{ vec2 w = vWP.xz; float dd = texture(uShore, w / (uLand.z * 2.) + .5).r * 42.5 + 3.5 + (macro2 - .75) * 5.; vec2 a = texture(uNrm, vec3(w * .045 + uTime * vec2(.012, .008), ${L.WATER}.)).rg, b = texture(uNrm, vec3(w.yx * .11 - uTime * vec2(.016, .011), ${L.WATER}.)).rg; cN = vec4((a + b) * .5 * .34 + .33, .1, 0.); cB = mix(uSea1, uSea2, smoothstep(5., 36., dd)); float fm = smoothstep(.80, .95, sin(dd * 1.5 - uTime * .9) * .5 + .5) * smoothstep(13., 6., dd) * smoothstep(.62, 1.05, macro2 + a.x * .3); cB = mix(cB, vec3(.8, .88, .9), fm * .35); }
#else
if (cIs(${L.GRASS}, lay) > .5) cB *= mix(vec3(.66, .78, .55), vec3(1.15, 1.08, .92), smoothstep(.55, 1., macro)) * (.75 + macro2 * .4) * uGrass;
else { cB *= .93 + .14 * vSeed; if (abs(vUp) < .5) cB *= mix(.72, 1., smoothstep(-.05, .8, vWP.y)); }
#endif
if (cIs(${L.ASPHALT}, lay) > .5) cB *= .78 + macro2 * .3;
cSnow = ${kind === 'SEA' ? '0.' : 'uSnow'} * smoothstep(.45, .85, vUp + (macro2 - .8) * .8) * (1. - step(.5, cIs(${L.LAMP}, lay))) * (cIs(${L.ASPHALT}, lay) > .5 ? .55 : 1.);
if (lay == ${L.LEAF}.) { float lf = cA.g / .75, rim = abs(dot(normalize(vNormal), normalize(vViewPosition))), gn = ch(floor(vWP.xz * 17.) + floor(vWP.y * 17.) * 7.); if (rim < .42 && gn * .5 + rim < .40) discard; cB *= .62 + .5 * lf * lf * (.7 + .6 * gn); }
cB = mix(cB, vec3(.88, .92, .97), cSnow * .92); diffuseColor.rgb = cB;`)
    .replace('#include <roughnessmap_fragment>', `float roughnessFactor = mix(mix(cN.b, cN.b * .28, uWet * step(.5, vUp)), .8, cSnow);`)
    .replace('#include <metalnessmap_fragment>', `float metalnessFactor = uMetal[int(lay)] * (1. - cSnow);`)
    .replace('#include <normal_fragment_maps>', `
{ vec2 nxy = (cN.rg * 2. - 1.) * (1. - cSnow * .8); vec3 mp = vec3(nxy, sqrt(max(.05, 1. - dot(nxy, nxy)))); vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vAuv), s1 = dFdy(vAuv); vec3 q1p = cross(q1, normal), q0p = cross(normal, q0); vec3 tT = q1p * s0.x + q0p * s1.x, tB = q1p * s0.y + q0p * s1.y; float dt = max(dot(tT, tT), dot(tB, tB)), sc = dt < 1e-12 ? 0. : inversesqrt(dt) * faceDirection; normal = normalize(tT * (mp.x * sc) + tB * (mp.y * sc) + normal * mp.z); }`)
    .replace('#include <emissivemap_fragment>', `
{ vec2 cell = floor(vAuv); float h = ch(cell + floor(vSeed * 97.) + lay), k = ch(cell * 1.7 + vSeed * 31. + 5.); float on = lay == ${L.STORE}. ? 1. : step(.52, h);
totalEmissiveRadiance += cN.a * on * uNight * mix(vec3(1., .62, .28), vec3(.86, .92, 1.), step(.8, k)) * (.35 + .75 * k) * (.45 + cA.rgb);
if (lay == ${L.LAMP}.) totalEmissiveRadiance += tn * (.12 + uNight * 3.4); if (lay == ${L.SIGN}.) totalEmissiveRadiance += cA.rgb * (.04 + uNight * 1.1); }`);
  };
  return m;
}
window.CityMat = { L, U, material, init(big) { const t = build(big); U.uAlb.value = t.alb; U.uNrm.value = t.nrm; }, SIGNS, noiseMap };
})();
