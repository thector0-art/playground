// 블록 건물 모양과 건물 목록. 한 칸 = 블록 8×8, 블록 한 개 = 0.5
(() => {
'use strict';
const VS = 0.5;
const C = {
  white: 0xfdfaf3, cream: 0xffeccb, gray: 0xb9c0c9, dgray: 0x6b7480, black: 0x2c3240, red: 0xef5148, dred: 0xb93a3a, orange: 0xff9838, yellow: 0xffcf3f,
  lime: 0x9bd84f, green: 0x4fb153, dgreen: 0x35853f, teal: 0x21b5a8, sky: 0x74cdf5, blue: 0x3f82e6, navy: 0x2f4a86, purple: 0x9068e0, pink: 0xff94bb, brown: 0xa5693d, dbrown: 0x74472b, wood: 0xd59d60,
  brick: 0xd77553, stone: 0x9aa4ae, sand: 0xf0d79a, water: 0x4fbdf0, choco: 0x5f3b28, mint: 0xa5ead0,
  win: 0xbfe8ff, lamp: 0xfff0ad   // win, lamp: 밤에 불이 켜지는 블록
};
const GLOW = new Set([C.win, C.lamp]);

class Vox {
  constructor(w, h, d) { this.w = w; this.h = h; this.d = d; this.a = new Int32Array(w * h * d).fill(-1); }
  i(x, y, z) { return x + this.w * (z + this.d * y); }
  in(x, y, z) { return x >= 0 && y >= 0 && z >= 0 && x < this.w && y < this.h && z < this.d; }
  get(x, y, z) { return this.in(x, y, z) ? this.a[this.i(x, y, z)] : -1; }
  set(x, y, z, c) { if (this.in(x, y, z)) this.a[this.i(x, y, z)] = c; return this; }
  box(x0, y0, z0, x1, y1, z1, c) { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) this.set(x, y, z, c); return this; }
  // 네 면에 창문을 줄지어 넣기
  windows(x0, z0, x1, z1, ys, c = C.win, step = 2) {
    for (const y of ys) { for (let x = x0 + 1; x < x1; x += step) { this.set(x, y, z0, c); this.set(x, y, z1, c); } for (let z = z0 + 1; z < z1; z += step) { this.set(x0, y, z, c); this.set(x1, y, z, c); } }
    return this;
  }
  // 앞에서 보면 세모인 지붕
  gable(x0, y, z0, x1, z1, c, c2) { for (let k = 0; x0 + k <= x1 - k; k++) { this.box(x0 + k, y + k, z0, x1 - k, y + k, z1, c2 ?? c); this.box(x0 + k, y + k, z0, x0 + k, y + k, z1, c); this.box(x1 - k, y + k, z0, x1 - k, y + k, z1, c); } return this; }
  pyramid(x0, y, z0, x1, z1, c) { for (let k = 0; x0 + k <= x1 - k && z0 + k <= z1 - k; k++) this.box(x0 + k, y + k, z0 + k, x1 - k, y + k, z1 - k, c); return this; }
  ball(cx, cy, cz, r, c, c2) { for (let y = 0; y < this.h; y++) for (let z = 0; z < this.d; z++) for (let x = 0; x < this.w; x++) if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 <= r * r) this.set(x, y, z, c2 && (x * 7 + y * 5 + z * 3) % 5 === 0 ? c2 : c); return this; }
  tree(x, z, h = 2, c = C.green, c2 = C.dgreen, y = 0) { this.box(x, y, z, x, y + h - 1, z, C.dbrown); this.box(x - 1, y + h, z - 1, x + 1, y + h + 1, z + 1, c); this.set(x, y + h + 2, z, c); this.set(x - 1, y + h, z + 1, c2); this.set(x + 1, y + h + 1, z - 1, c2); this.set(x + 1, y + h, z + 1, c2); return this; }
  awning(x0, x1, y, z, a, b) { for (let x = x0; x <= x1; x++) this.set(x, y, z, x % 2 ? a : b); return this; }
}

// ---- 도형 모으기: 색(+밤 불빛)을 가진 면들 ----
class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.ix = []; }
  quad(a, b, c, d, n, cols, glow, flip) {
    const k = this.p.length / 3; for (const v of [a, b, c, d]) { this.p.push(v[0], v[1], v[2]); this.n.push(n[0], n[1], n[2]); this.g.push(glow); }
    for (const q of cols) this.c.push(q[0], q[1], q[2]);
    if (flip) this.ix.push(k + 1, k + 2, k + 3, k + 1, k + 3, k); else this.ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  // 가운데 바닥 (x,y,z)에 놓이는 상자
  box(x, y, z, w, h, d, col, glow = 0, bottom = false) {
    const c = rgb(col), x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2, cc = [c, c, c, c];
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], cc, glow);
    this.quad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], cc, glow);
    this.quad([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], cc, glow);
    this.quad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], cc, glow);
    this.quad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], cc, glow);
    if (bottom) this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, -1, 0], cc, glow);
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('glow', f(this.g, 1)); g.setIndex(this.ix); return g;
  }
}
const _c = new THREE.Color(), rgbMemo = new Map();
function rgb(hex) { let r = rgbMemo.get(hex); if (!r) { _c.setHex(hex); r = [_c.r, _c.g, _c.b]; rgbMemo.set(hex, r); } return r; }
const hash = (x, y, z) => { const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return n - Math.floor(n); };

const DIRS = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]];
// 블록 → 겉면만 (블록마다 조금씩 다른 색, 구석은 살짝 어둡게)
function voxGeo(v, geo = new Geo(), oy = 0, size = VS) {
  const dims = [v.w, v.h, v.d], solid = (x, y, z) => v.get(x, y, z) >= 0 || y < 0 ? 1 : 0;
  for (let y = 0; y < v.h; y++) for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++) {
    const col = v.get(x, y, z); if (col < 0) continue;
    const base = rgb(col), glow = GLOW.has(col) ? 1 : 0, j = glow ? 1 : 0.93 + hash(x, y, z) * 0.12, P = [x, y, z];
    for (const [ax, s] of DIRS) {
      const q = P.slice(); q[ax] += s; if (q[1] < 0 || v.get(...q) >= 0) continue;
      const u = (ax + 1) % 3, w = (ax + 2) % 3, corners = s > 0 ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[0, 0], [0, 1], [1, 1], [1, 0]];
      const n = [0, 0, 0]; n[ax] = s; const pts = [], cols = [], aos = [];
      for (const [a, b] of corners) {
        const c = P.slice(); c[ax] += s > 0 ? 1 : 0; c[u] += a; c[w] += b;
        pts.push([(c[0] - dims[0] / 2) * size, c[1] * size + oy, (c[2] - dims[2] / 2) * size]);
        const s1 = q.slice(), s2 = q.slice(), s3 = q.slice(), du = a ? 1 : -1, dw = b ? 1 : -1; s1[u] += du; s2[w] += dw; s3[u] += du; s3[w] += dw;
        const A = solid(...s1), B = solid(...s2), D = solid(...s3), ao = A && B ? 3 : A + B + D, k = j * (1 - ao * 0.11); aos.push(ao); cols.push([base[0] * k, base[1] * k, base[2] * k]);
      }
      geo.quad(...pts, n, cols, glow, aos[0] + aos[2] > aos[1] + aos[3]);
    }
  }
  return geo;
}

// ---- 건물 모양 ----
const HOUSE = [[C.cream, C.red], [C.white, C.blue], [0xffd9e4, C.purple], [0xdff3d8, C.dgreen], [0xffe7a8, C.orange]];
const M = {
  house(lv, k) {
    const [wall, roof] = HOUSE[k % 5], H = 3 + (lv - 1) * 3, v = new Vox(8, H + 6, 8);
    v.box(1, 0, 1, 6, H - 1, 5, wall); for (let f = 0; f < lv; f++) v.windows(1, 1, 6, 5, [1 + f * 3], C.win, 2);
    for (let f = 1; f < lv; f++) v.box(1, f * 3 - 1 + 0, 1, 6, f * 3 - 1, 5, 0xe8d5b5);
    v.gable(0, H, 0, 7, 6, roof, wall); v.box(5, H + 1, 1, 5, H + 4, 1, C.brick);
    v.box(3, 0, 5, 4, 1, 5, C.dbrown).set(4, 1, 5, C.brown); v.box(2, 2, 6, 5, 2, 6, roof);
    v.set(0, 0, 7, C.green).set(1, 0, 7, C.pink).set(6, 0, 7, C.yellow).set(7, 0, 7, C.green); return v;
  },
  villa(lv, k) {
    const col = [C.brick, 0x7fb6c9, 0xe9b44c][k % 3], n = 3 + lv, v = new Vox(8, n * 3 + 4, 8);
    v.box(1, 0, 1, 6, n * 3 - 1, 6, col);
    for (let f = 0; f < n; f++) { v.windows(1, 1, 6, 6, [f * 3 + 1], C.win, 2); v.box(1, f * 3 + 2, 1, 6, f * 3 + 2, 6, C.white); if (f) v.box(2, f * 3, 7, 5, f * 3, 7, C.white); }
    v.box(3, 0, 6, 4, 1, 6, C.dbrown); v.box(1, n * 3, 1, 6, n * 3, 6, C.white).box(2, n * 3, 2, 5, n * 3, 5, C.lime); v.tree(3, 3, 1, C.green, C.dgreen, n * 3); return v;
  },
  apt(lv, k) {
    const col = [0x6fb8ea, 0xf29b8b, 0x9bd6b5][k % 3], n = 6 + lv * 2, v = new Vox(16, n * 3 + 7, 16);
    const T = (x0, z0, x1, z1, m) => { v.box(x0, 0, z0, x1, m * 3 - 1, z1, C.white); for (let f = 0; f < m; f++) { v.windows(x0, z0, x1, z1, [f * 3 + 1], C.win, 2); } for (const x of [x0, x1]) for (const z of [z0, z1]) v.box(x, 0, z, x, m * 3 - 1, z, col); v.box(x0, m * 3, z0, x1, m * 3, z1, col).box(x0 + 1, m * 3 + 1, z0 + 1, x1 - 1, m * 3 + 1, z1 - 1, C.white); };
    T(1, 1, 7, 7, n); T(9, 3, 14, 8, n - 2); v.box(4, n * 3 + 2, 4, 4, n * 3 + 5, 4, C.dgray).set(4, n * 3 + 6, 4, C.red);
    v.box(3, 0, 7, 5, 1, 7, C.navy); v.tree(3, 12).tree(12, 12, 2, C.lime, C.green); v.box(7, 0, 9, 8, 0, 15, C.sand); v.box(6, 0, 13, 6, 0, 13, C.red); return v;
  },
  bakery(lv) {
    const v = new Vox(8, 12, 8), H = 3 + lv; v.box(1, 0, 1, 6, H, 5, 0xffdca0).windows(1, 1, 6, 5, [1, 2]); v.box(3, 0, 5, 4, 1, 5, C.brown); v.awning(1, 6, 3, 6, C.red, C.white).awning(1, 6, 3, 7, C.red, C.white);
    v.box(1, H + 1, 1, 6, H + 1, 5, C.brown); const y = H + 2; v.box(2, y, 3, 5, y + 1, 4, C.wood).box(3, y + 2, 3, 4, y + 2, 4, C.wood).set(2, y + 1, 4, C.orange).set(4, y + 2, 4, C.orange); return v;   // 지붕 위 큰 식빵
  },
  ice(lv) {
    const v = new Vox(8, 14, 8), H = 2 + lv; v.box(1, 0, 1, 6, H, 5, C.mint).windows(1, 1, 6, 5, [1]); v.box(3, 0, 5, 4, 1, 5, C.pink); v.awning(1, 6, 3, 6, C.pink, C.white); v.box(1, H + 1, 1, 6, H + 1, 5, C.white);
    const y = H + 2; v.set(3, y, 3, C.wood).set(4, y, 3, C.wood).box(2, y + 1, 2, 5, y + 2, 4, C.wood).box(2, y + 3, 2, 5, y + 4, 4, C.pink).box(3, y + 5, 2, 4, y + 6, 4, C.white).set(3, y + 7, 3, C.red); return v;
  },
  toy(lv) {
    const v = new Vox(8, 13, 8), H = 3 + lv; const cs = [C.red, C.yellow, C.blue, C.lime]; v.box(1, 0, 1, 6, H, 5, C.yellow); for (let y = 0; y <= H; y++) for (const x of [1, 6]) for (const z of [1, 5]) v.set(x, y, z, cs[y % 4]);
    v.windows(1, 1, 6, 5, [1, 2]); v.box(3, 0, 5, 4, 1, 5, C.blue); v.awning(1, 6, 3, 6, C.blue, C.white); const y = H + 1; v.box(1, y, 1, 6, y, 5, C.red);
    v.box(2, y + 1, 2, 5, y + 3, 4, C.brown).set(2, y + 4, 3, C.brown).set(5, y + 4, 3, C.brown).set(3, y + 3, 5, C.black).set(4, y + 2, 5, C.cream).set(3, y + 2, 5, C.cream).set(4, y + 3, 5, C.black); return v;   // 곰 인형
  },
  book(lv) {
    const v = new Vox(8, 12, 8), H = 3 + lv; v.box(1, 0, 1, 6, H, 5, 0x5a8f7b).windows(1, 1, 6, 5, [1, 2]); v.box(3, 0, 5, 4, 1, 5, C.dbrown); v.awning(1, 6, 3, 6, C.dgreen, C.cream); let y = H + 1;
    v.box(1, y, 1, 6, y, 5, C.dbrown); [[C.red, 1, 6], [C.blue, 2, 6], [C.yellow, 1, 5]].forEach(([c, a, b], k) => { v.box(a, y + 1 + k, 2, b, y + 1 + k, 4, c); v.box(a + 1, y + 1 + k, 4, b, y + 1 + k, 4, C.white); }); return v;
  },
  fire() {
    const v = new Vox(8, 14, 8); v.box(1, 0, 1, 6, 5, 6, C.red).windows(1, 1, 6, 6, [4]); v.box(2, 0, 6, 5, 2, 6, C.gray).box(2, 1, 6, 5, 1, 6, C.white); v.box(1, 6, 1, 6, 6, 6, C.white);
    v.box(1, 7, 1, 2, 11, 2, C.red).set(1, 10, 2, C.lamp).set(2, 10, 2, C.lamp).box(1, 12, 1, 2, 12, 2, C.white).set(5, 7, 5, C.yellow); return v;
  },
  police() {
    const v = new Vox(8, 11, 8); v.box(1, 0, 1, 6, 5, 6, C.white).box(1, 3, 1, 6, 3, 6, C.blue).windows(1, 1, 6, 6, [1, 4]); v.box(3, 0, 6, 4, 1, 6, C.navy); v.box(1, 6, 1, 6, 6, 6, C.navy);
    v.set(3, 7, 4, C.red).set(4, 7, 4, C.blue).box(3, 4, 7, 4, 5, 7, C.yellow); return v;
  },
  hospital() {
    const v = new Vox(16, 17, 8 + 8); v.box(1, 0, 2, 14, 7, 9, C.white).box(5, 0, 1, 10, 11, 9, C.white).windows(1, 2, 14, 9, [1, 4, 6]).windows(5, 1, 10, 9, [1, 4, 6]); v.box(1, 8, 2, 4, 8, 9, C.mint).box(11, 8, 2, 14, 8, 9, C.mint).box(5, 12, 1, 10, 12, 9, C.mint);
    v.box(7, 8, 10, 8, 11, 10, C.red).box(6, 9, 10, 9, 10, 10, C.red); v.box(6, 0, 9, 9, 2, 9, C.sky).box(5, 3, 10, 10, 3, 12, C.mint).box(5, 0, 12, 5, 2, 12, C.gray).box(10, 0, 12, 10, 2, 12, C.gray); v.tree(2, 13).tree(13, 13); return v;
  },
  school() {
    const v = new Vox(16, 16, 16); v.box(1, 0, 1, 14, 6, 6, 0xffc97c).windows(1, 1, 14, 6, [1, 4]); v.box(1, 7, 1, 14, 7, 6, C.red); v.box(6, 0, 1, 9, 9, 7, C.cream).box(7, 0, 7, 8, 2, 7, C.dbrown).box(7, 7, 7, 8, 8, 7, C.lamp).pyramid(5, 10, 0, 10, 8, C.red);
    v.box(1, 0, 9, 14, 0, 14, C.sand); for (let x = 3; x <= 12; x++) { v.set(x, 0, 10, C.orange).set(x, 0, 13, C.orange); } v.box(2, 1, 11, 2, 7, 11, C.gray).box(3, 6, 11, 4, 7, 11, C.white).set(4, 7, 11, C.red).set(3, 6, 11, C.blue); v.box(11, 1, 11, 13, 1, 12, C.yellow).box(11, 2, 11, 11, 3, 12, C.blue).set(12, 2, 11, C.yellow).set(12, 2, 12, C.yellow); return v;
  },
  park() {
    const v = new Vox(8, 7, 8); v.box(3, 0, 0, 4, 0, 7, C.sand); v.tree(1, 2).tree(6, 5, 2, C.lime, C.green); v.box(6, 0, 1, 6, 0, 2, C.wood).box(1, 0, 6, 1, 0, 6, C.pink).set(0, 0, 5, C.yellow).set(2, 0, 6, C.red); v.box(5, 0, 7, 5, 3, 7, C.black).set(5, 4, 7, C.lamp); return v;
  },
  play() {
    const v = new Vox(8, 9, 8); v.box(0, 0, 0, 7, 0, 7, C.sand); v.box(1, 1, 1, 1, 4, 1, C.red).box(3, 1, 1, 3, 4, 1, C.red).box(1, 1, 3, 1, 4, 3, C.red).box(3, 1, 3, 3, 4, 3, C.red).box(1, 4, 1, 3, 4, 3, C.yellow).pyramid(0, 6, 0, 4, 4, C.blue).box(1, 5, 1, 1, 5, 1, C.red).box(3, 5, 3, 3, 5, 3, C.red);
    v.set(4, 4, 2, C.teal).set(5, 3, 2, C.teal).set(6, 2, 2, C.teal).set(7, 1, 2, C.teal); v.box(1, 1, 6, 1, 4, 6, C.purple).box(6, 1, 6, 6, 4, 6, C.purple).box(1, 5, 6, 6, 5, 6, C.purple); v.box(3, 2, 6, 3, 2, 6, C.orange).box(3, 3, 6, 3, 4, 6, C.gray); v.box(5, 2, 6, 5, 2, 6, C.lime).box(5, 3, 6, 5, 4, 6, C.gray); return v;
  },
  fountain() {
    const v = new Vox(8, 7, 8); v.box(0, 0, 0, 7, 0, 7, 0xe5ded0); v.box(1, 1, 1, 6, 1, 6, C.stone).box(2, 1, 2, 5, 1, 5, C.water); v.box(3, 1, 3, 4, 3, 4, C.white).box(2, 4, 2, 5, 4, 5, C.white).box(3, 4, 3, 4, 4, 4, C.water); for (const [x, z] of [[0, 0], [7, 0], [0, 7], [7, 7]]) v.set(x, 1, z, C.green).set(x, 2, z, C.pink); return v;
  },
  pond() {
    const v = new Vox(8, 6, 8); const R = [[2, 5], [1, 6], [0, 7], [0, 7], [0, 7], [1, 7], [1, 6], [3, 5]]; R.forEach(([a, b], z) => { for (let x = a; x <= b; x++) v.set(x, 0, z, x === a || x === b || z === 0 || z === 7 ? C.sand : C.water); }); v.set(0, 0, 0, C.stone).set(7, 0, 0, C.green).set(7, 1, 0, C.green).set(7, 2, 0, C.dbrown).set(0, 0, 7, C.green).set(0, 1, 7, C.green).set(0, 2, 7, C.dbrown); return v;
  },
  mill() {
    const v = new Vox(8, 14, 8); v.box(2, 0, 2, 5, 9, 5, C.white).box(1, 0, 1, 6, 2, 6, C.brick).set(3, 0, 6, C.dbrown).set(4, 0, 6, C.dbrown).set(3, 1, 6, C.dbrown).set(4, 1, 6, C.dbrown).set(3, 5, 5, C.win).set(4, 5, 5, C.win).pyramid(1, 10, 1, 6, 6, C.red); return v;
  },
  station() {
    const v = new Vox(16, 15, 16); v.box(1, 0, 1, 14, 5, 8, C.brick).windows(1, 1, 14, 8, [1, 3]); v.gable(0, 6, 0, 15, 9, 0x3e6f8e, C.cream); v.box(6, 0, 8, 9, 3, 8, C.lamp).box(7, 0, 8, 8, 2, 8, C.dbrown); v.box(7, 7, 10, 8, 8, 10, C.white).set(7, 8, 10, C.black);
    v.box(0, 0, 11, 15, 0, 15, C.gray).box(0, 0, 11, 15, 0, 11, C.yellow); for (const x of [2, 13]) v.box(x, 1, 13, x, 4, 13, C.navy); v.box(1, 5, 12, 14, 5, 15, C.teal); return v;
  },
  soccer() {
    const v = new Vox(16, 7, 16); for (let x = 0; x < 16; x++) v.box(x, 0, 1, x, 0, 14, (x >> 1) % 2 ? 0x57bd55 : 0x6acb5f); v.box(1, 0, 2, 14, 0, 2, C.white).box(1, 0, 13, 14, 0, 13, C.white).box(1, 0, 2, 1, 0, 13, C.white).box(14, 0, 2, 14, 0, 13, C.white).box(7, 0, 2, 7, 0, 13, C.white).box(6, 0, 7, 8, 0, 8, C.white);
    for (const x of [0, 15]) { v.box(x, 1, 5, x, 3, 5, C.white).box(x, 1, 10, x, 3, 10, C.white).box(x, 4, 5, x, 4, 10, C.white); } v.box(2, 0, 0, 13, 1, 0, C.blue).box(2, 2, 0, 13, 2, 0, C.yellow); v.set(9, 1, 6, C.white); for (const [x, z] of [[0, 0], [15, 0], [0, 15], [15, 15]]) v.box(x, 0, z, x, 5, z, C.dgray).set(x, 6, z, C.lamp); return v;
  },
  fair() {
    const v = new Vox(16, 12, 16); v.box(0, 0, 0, 15, 0, 15, 0xf6e3c0); v.box(3, 1, 4, 3, 8, 4, C.purple).box(12, 1, 4, 12, 8, 4, C.purple); for (let k = 0; k < 4; k++) v.box(3 + k, 5 + k, 4, 3 + k, 6 + k, 4, C.purple).box(12 - k, 5 + k, 4, 12 - k, 6 + k, 4, C.purple);
    v.box(2, 1, 11, 5, 3, 14, C.white).awning(1, 6, 4, 15, C.red, C.white).pyramid(1, 4, 10, 6, 15, C.red); v.box(10, 1, 11, 13, 2, 13, C.yellow).awning(10, 13, 3, 14, C.pink, C.white).box(10, 3, 11, 13, 3, 13, C.pink); v.box(8, 1, 15, 8, 3, 15, C.black).set(8, 4, 15, C.lamp); return v;
  },
  airport() {
    const v = new Vox(16, 17, 16); v.box(0, 0, 9, 15, 0, 15, C.dgray); for (let x = 1; x < 15; x += 3) v.box(x, 0, 12, x + 1, 0, 12, C.white); v.box(1, 0, 1, 10, 4, 6, C.white).box(1, 1, 6, 10, 3, 6, C.win).box(0, 5, 0, 11, 5, 7, C.sky).box(2, 6, 2, 9, 6, 5, C.white); v.box(12, 0, 2, 14, 10, 4, C.cream).box(11, 11, 1, 15, 13, 5, C.win).box(11, 14, 1, 15, 14, 5, C.red).set(13, 15, 3, C.red); return v;
  },
  rocket() {
    const v = new Vox(16, 14, 16); v.box(1, 0, 1, 14, 0, 14, C.gray).box(4, 0, 4, 11, 0, 11, C.yellow).box(5, 0, 5, 10, 0, 10, C.dgray); v.box(2, 1, 6, 3, 12, 9, C.red); for (let y = 2; y < 12; y += 2) v.box(2, y, 7, 3, y, 8, C.white); v.box(4, 9, 7, 4, 9, 8, C.dgray).box(4, 5, 7, 4, 5, 8, C.dgray); v.box(11, 1, 12, 14, 3, 14, C.white).box(11, 2, 14, 14, 2, 14, C.win).box(12, 4, 13, 13, 5, 13, C.blue); return v;
  },
  castle() {
    const v = new Vox(16, 24, 16); const w = 0xe9e4f5, r = 0x7a5fd3; v.box(2, 0, 2, 13, 6, 13, w); for (let k = 2; k <= 13; k += 2) v.set(k, 7, 2, w).set(k, 7, 13, w).set(2, 7, k, w).set(13, 7, k, w); v.windows(2, 2, 13, 13, [4], C.win, 3);
    for (const [x, z] of [[1, 1], [12, 1], [1, 12], [12, 12]]) { v.box(x, 0, z, x + 2, 10, z + 2, w).set(x + 1, 8, z + 2, C.win).set(x + 1, 8, z, C.win).pyramid(x - 1, 11, z - 1, x + 3, z + 3, r).set(x + 1, 14, z + 1, C.yellow); }
    v.box(5, 7, 5, 10, 14, 10, w).windows(5, 5, 10, 10, [9, 12]).pyramid(4, 15, 4, 11, 11, r).box(7, 19, 7, 7, 21, 7, C.dgray).box(8, 20, 7, 9, 21, 7, C.pink); v.box(6, 0, 13, 9, 3, 13, C.dbrown).set(6, 3, 13, w).set(9, 3, 13, w).box(6, 0, 14, 9, 0, 15, C.sand); return v;
  },
  light() {
    const v = new Vox(8, 20, 8); for (let y = 0; y < 14; y++) v.box(2, y, 2, 5, y, 5, (y / 3 | 0) % 2 ? C.white : C.red); v.box(1, 0, 1, 6, 0, 6, C.stone).box(3, 0, 6, 4, 1, 5, C.dbrown).box(1, 14, 1, 6, 14, 6, C.dgray).box(2, 15, 2, 5, 16, 5, C.lamp).pyramid(1, 17, 1, 6, 6, C.red); return v;
  },
  tree(lv, k) { const v = new Vox(8, 11, 8); if (k % 3 === 0) { v.box(3, 0, 3, 4, 2, 4, C.dbrown).box(1, 3, 1, 6, 5, 6, C.green).box(2, 6, 2, 5, 7, 5, C.green); for (const [x, y, z] of [[1, 3, 1], [6, 5, 6], [2, 7, 5], [5, 6, 2], [6, 3, 2]]) v.set(x, y, z, C.lime); for (const [x, y, z] of [[1, 5, 1], [6, 5, 1], [1, 3, 6]]) v.set(x, y, z, -1); }
    else if (k % 3 === 1) { v.box(3, 0, 3, 4, 1, 4, C.dbrown).pyramid(1, 2, 1, 6, 6, C.dgreen).box(2, 4, 2, 5, 4, 5, C.dgreen).box(3, 5, 3, 4, 7, 4, C.dgreen).box(2, 5, 2, 5, 5, 5, C.green); }
    else { v.box(3, 0, 3, 4, 2, 4, C.brown).box(1, 3, 2, 6, 5, 5, C.pink).box(2, 3, 1, 5, 5, 6, C.pink).box(2, 6, 2, 5, 6, 5, 0xffc4d9); for (const [x, y, z] of [[1, 4, 3], [5, 5, 6], [3, 6, 4], [6, 3, 4]]) v.set(x, y, z, C.white); } return v; },
  flower(lv, k) { const v = new Vox(8, 3, 8), cs = [C.red, C.yellow, C.pink, C.purple, C.white, C.orange]; for (let x = 1; x < 7; x++) for (let z = 1; z < 7; z++) { const h = hash(x + k, 3, z); if (h > .35) { v.set(x, 0, z, C.green); if (h > .55) v.set(x, 1, z, cs[(x + z + k) % 6]); } } return v; }
};

// ---- 건물 목록 ----
// cat: road 길, home 집, shop 가게, help 도움, fun 놀이, nature 자연, my 내 건물 / s: 크기(칸) / cost 값 / lv 열리는 도시 레벨 / pop 주민 / pay 가게 수입
const B = [
  { id: 'road', name: '길', cat: 'road', s: 1, cost: 5, lv: 1, say: '길이에요. 자동차가 다녀요.' },
  { id: 'house', name: '작은 집', cat: 'home', s: 1, cost: 50, lv: 1, pop: 5, up: 1, vars: 5, say: '작은 집이에요. 주민이 이사 와요.' },
  { id: 'villa', name: '벽돌 빌라', cat: 'home', s: 1, cost: 160, lv: 2, pop: 12, up: 1, vars: 3, say: '벽돌 빌라예요. 여러 가족이 함께 살아요.' },
  { id: 'apt', name: '구름 아파트', cat: 'home', s: 2, cost: 600, lv: 5, pop: 45, up: 1, vars: 3, say: '구름 아파트예요. 정말 높아요!' },
  { id: 'bakery', name: '식빵 가게', cat: 'shop', s: 1, cost: 90, lv: 1, pay: 20, up: 1, say: '식빵 가게예요. 고소한 냄새가 나요.' },
  { id: 'ice', name: '아이스크림 가게', cat: 'shop', s: 1, cost: 130, lv: 2, pay: 28, up: 1, say: '아이스크림 가게예요. 시원하고 달콤해요.' },
  { id: 'toy', name: '곰돌이 장난감 가게', cat: 'shop', s: 1, cost: 200, lv: 3, pay: 42, up: 1, say: '곰돌이 장난감 가게예요.' },
  { id: 'book', name: '책방', cat: 'shop', s: 1, cost: 180, lv: 3, pay: 34, up: 1, edu: 1, say: '책방이에요. 재미있는 책이 가득해요.' },
  { id: 'fire', name: '소방서', cat: 'help', s: 1, cost: 220, lv: 2, safe: 2, car: 'fire', say: '소방서예요. 소방차가 나왔어요!' },
  { id: 'police', name: '경찰서', cat: 'help', s: 1, cost: 260, lv: 3, safe: 2, car: 'police', say: '경찰서예요. 경찰차가 나왔어요!' },
  { id: 'school', name: '학교', cat: 'help', s: 2, cost: 420, lv: 4, edu: 4, car: 'bus', say: '학교예요. 노란 버스가 나왔어요!' },
  { id: 'hospital', name: '병원', cat: 'help', s: 2, cost: 480, lv: 4, safe: 4, car: 'amb', say: '병원이에요. 구급차가 나왔어요!' },
  { id: 'station', name: '기차역', cat: 'help', s: 2, cost: 700, lv: 4, fun: 2, say: '기차역이에요. 칙칙폭폭, 기차가 섬을 한 바퀴 돌아요!' },
  { id: 'airport', name: '공항', cat: 'help', s: 2, cost: 1500, lv: 6, fun: 3, say: '공항이에요. 비행기가 날아가요!' },
  { id: 'play', name: '놀이터', cat: 'fun', s: 1, cost: 80, lv: 1, fun: 2, say: '놀이터예요. 미끄럼틀 타러 가요!' },
  { id: 'fountain', name: '분수 광장', cat: 'fun', s: 1, cost: 180, lv: 3, fun: 3, say: '분수 광장이에요. 물이 퐁퐁 솟아요.' },
  { id: 'soccer', name: '축구장', cat: 'fun', s: 2, cost: 500, lv: 5, fun: 6, say: '축구장이에요. 슛, 골인!' },
  { id: 'fair', name: '놀이공원', cat: 'fun', s: 2, cost: 1100, lv: 6, fun: 9, say: '놀이공원이에요. 대관람차가 빙글빙글 돌아요!' },
  { id: 'castle', name: '보라 성', cat: 'fun', s: 2, cost: 1800, lv: 7, fun: 10, say: '보라 성이에요. 임금님이 살 것 같아요!' },
  { id: 'rocket', name: '로켓 기지', cat: 'fun', s: 2, cost: 2500, lv: 8, fun: 12, say: '로켓 기지예요. 삼, 이, 일, 발사!' },
  { id: 'tree', name: '나무', cat: 'nature', s: 1, cost: 10, lv: 1, eco: 1, vars: 3, quick: 1, say: '나무예요. 새들이 놀러 와요.' },
  { id: 'flower', name: '꽃밭', cat: 'nature', s: 1, cost: 10, lv: 1, eco: 1, vars: 6, quick: 1, say: '꽃밭이에요. 예쁜 꽃이 피었어요.' },
  { id: 'park', name: '공원', cat: 'nature', s: 1, cost: 70, lv: 1, eco: 3, fun: 1, say: '공원이에요. 강아지가 산책해요.' },
  { id: 'pond', name: '오리 연못', cat: 'nature', s: 1, cost: 110, lv: 2, eco: 4, say: '오리 연못이에요. 꽥꽥, 오리가 헤엄쳐요.' },
  { id: 'mill', name: '풍차', cat: 'nature', s: 1, cost: 240, lv: 3, eco: 5, say: '풍차예요. 바람으로 빙글빙글 돌아요.' },
  { id: 'light', name: '등대', cat: 'nature', s: 1, cost: 400, lv: 5, eco: 3, fun: 2, say: '등대예요. 밤에 배를 안내해요.' }
];
const CATS = [
  { id: 'road', name: '길', ic: '🛣️' }, { id: 'home', name: '집', ic: '🏠' }, { id: 'shop', name: '가게', ic: '🥐' }, { id: 'help', name: '도움', ic: '🚒' }, { id: 'fun', name: '놀이', ic: '🎡' }, { id: 'nature', name: '자연', ic: '🌳' }, { id: 'my', name: '내 건물', ic: '🧱' }
];
const PLATE = { shop: 0xe3dccb, help: 0xd5d9df, home: 0x9fce74, fun: 0xe9e0cc, my: 0xd9d4c6 };
const ED = { w: 8, h: 14, d: 8 };   // 내 건물 크기
const PAL = [C.white, C.cream, C.yellow, C.orange, C.red, C.pink, C.purple, C.blue, C.sky, C.teal, C.lime, C.dgreen, C.brown, C.dbrown, C.gray, C.black, C.win, C.lamp];
function designVox(str) { const v = new Vox(ED.w, ED.h, ED.d); for (let i = 0; i < v.a.length; i++) { const k = str.charCodeAt(i) - 97; if (k >= 0 && k < PAL.length) v.a[i] = PAL[k]; } return v; }
function designStr(v) { let s = ''; for (const c of v.a) { const k = PAL.indexOf(c); s += k < 0 ? '.' : String.fromCharCode(97 + k); } return s; }
// 건물 하나의 도형
function buildGeo(id, lv, k, design) {
  const g = new Geo(), def = B.find(b => b.id === id), v = id === 'my' ? designVox(design) : M[id](lv, k), plate = PLATE[def ? def.cat : 'my'];
  if (plate) g.box(0, 0, 0, v.w * VS - 0.12, 0.07, v.d * VS - 0.12, plate);
  voxGeo(v, g, plate ? 0.07 : 0.02);
  let top = 0; for (let y = v.h - 1; y >= 0 && !top; y--) for (let i = 0; i < v.w * v.d; i++) if (v.a[i + y * v.w * v.d] >= 0) { top = y + 1; break; }
  const geo = g.build(); geo.userData.h = top * VS; return geo;
}
window.City = { model: (id, lv, k) => M[id](lv, k), VS, C, Vox, Geo, voxGeo, buildGeo, B, CATS, ED, PAL, designVox, designStr, hash, rgb };
})();
