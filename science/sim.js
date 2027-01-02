// 과학 실험섬: 알갱이 세상. 칸마다 모래·물·불 같은 알갱이가 하나씩 들어가고, 이웃한 알갱이끼리 반응해요.
(() => {
'use strict';
const NAMES = ['E', 'SAND', 'WATER', 'FIRE', 'ICE', 'SEED', 'STONE', 'WOOD', 'SOIL', 'STEAM', 'SMOKE', 'SALT', 'SALTW', 'OIL', 'OILF', 'LAVA', 'VINE', 'GLASS', 'SNOW', 'BURN', 'ROCK', 'WALL', 'FILTER', 'IRON', 'ALU', 'ALUM', 'SUGAR'];
const T = Object.fromEntries(NAMES.map((n, i) => [n, i]));
const R = Math.random, set = (...a) => { const u = new Uint8Array(NAMES.length); a.forEach(k => u[T[k]] = 1); return u; };
const LIQ = set('WATER', 'SALTW', 'OIL', 'OILF', 'LAVA'), GAS = set('E', 'STEAM', 'SMOKE', 'FIRE'), HOT = set('FIRE', 'BURN', 'LAVA', 'OILF'), WET = set('WATER', 'SALTW'), POW = set('SAND', 'SEED', 'SALT', 'SNOW', 'IRON', 'ALU', 'ALUM', 'SUGAR', 'SOIL');
const DENS = new Uint8Array(NAMES.length).fill(20); DENS[T.OIL] = DENS[T.OILF] = 1; DENS[T.WATER] = DENS[T.SALTW] = 3; DENS[T.LAVA] = 9; DENS[T.SEED] = 10; DENS[T.SNOW] = 2;

class World {
  constructor(w, h) {
    this.W = w; this.H = h; const n = w * h; this.t = new Uint8Array(n); this.a = new Uint8Array(n); this.s = new Uint8Array(n); this.m = new Uint8Array(n);
    for (let i = 0; i < n; i++) this.s[i] = R() * 256;
    this.n = new Int32Array(NAMES.length); this.plants = []; this.stamp = 0; this.tick = 0; this.weather = 'sun'; this.onEvent = () => {};
    // sea: 바다 높이 · drain: 가장자리로 물이 빠짐 · burn: 나무가 타는 빠르기 · spread: 불이 번지는 빠르기 · dis: 실험실에서 녹을 수 있는 양 · perco: 모래 사이로 물이 스밈
    this.opt = { sea: 0, drain: false, burn: .25, spread: .012, dis: null, perco: false, trees: true, calm: false };
  }
  get(x, y) { return x < 0 || y < 0 || x >= this.W || y >= this.H ? T.ROCK : this.t[y * this.W + x]; }
  put(x, y, k, a = 0) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.W || y >= this.H) return; const i = y * this.W + x; this.t[i] = k; this.a[i] = a; }
  rect(x0, y0, x1, y1, k, a = 0) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.put(x, y, k, a); return this; }
  to(i, k, a = 0) { this.t[i] = k; this.a[i] = a; this.m[i] = this.stamp; }
  swap(i, j) { const { t, a, s, m } = this; let v = t[i]; t[i] = t[j]; t[j] = v; v = a[i]; a[i] = a[j]; a[j] = v; v = s[i]; s[i] = s[j]; s[j] = v; m[i] = m[j] = this.stamp; }
  count(k, x0 = 0, y0 = 0, x1 = this.W - 1, y1 = this.H - 1) { let n = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (this.t[y * this.W + x] === k) n++; return n; }

  // 손가락으로 그리기. 새로 놓은 칸 수를 돌려줘요
  paint(cx, cy, r, k, max = 1e9) {
    let n = 0; cx = Math.round(cx); cy = Math.round(cy);
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (x * x + y * y > r * r + .5 || n >= max) continue; const X = cx + x, Y = cy + y; if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) continue;
      const i = Y * this.W + X, c = this.t[i];
      if (k === 'sun') { if (c === T.ICE || c === T.SNOW) { this.to(i, T.WATER); this.onEvent('melt', X, Y); n++; } continue; }
      if (k === T.E) { if (c && c !== T.ROCK && c !== T.WALL) { this.to(i, 0); n++; } continue; }
      if (!(GAS[c] || WET[c] && !LIQ[k] && k !== T.FIRE && k !== T.SALT) || c === k) { if (k === T.FIRE) { if (c === T.ICE || c === T.SNOW) { if (R() < .3) { this.to(i, T.WATER); this.onEvent('melt', X, Y); n++; } } else if (WET[c]) { if (R() < .2) { this.boil(i); n++; } } else this.ignite(i, .5); } continue; }
      const loose = POW[k] || k === T.WATER || k === T.OIL || k === T.SALTW; if (loose && R() < (k === T.SEED ? .96 : .45)) continue;
      if (k === T.SEED && this.n[T.SEED] > 50) continue;
      this.to(i, k, k === T.FIRE ? 30 + R() * 40 : k === T.SEED ? this.seedColor || 0 : 0); n++;
    }
    if (k === T.E) this.plants = this.plants.filter(p => Math.hypot(p.x - cx, p.y - 4 - cy) > r + 3 || (n++, false));
    return n;
  }
  ignite(i, p) {
    const k = this.t[i]; if (R() > p) return false;
    if (k === T.WOOD) { if (this.a[i] && R() > .03) return false; this.to(i, T.BURN, 150 + R() * 100); this.onEvent('burn', i % this.W, i / this.W | 0); return true; }
    if (k === T.VINE || k === T.SEED) { this.to(i, T.BURN, 20 + R() * 20); return true; }
    if (k === T.OIL && !this.a[i]) { this.to(i, T.OILF, 160 + R() * 90); this.onEvent('oilfire', i % this.W, i / this.W | 0); return true; }
    return false;
  }
  boil(j) {
    const W = this.W, x = j % W, y = j / W | 0;
    if (this.t[j] === T.SALTW) { this.to(j, T.SALT); if (j >= W && this.t[j - W] === 0) this.to(j - W, T.STEAM, 120 + R() * 100); this.onEvent('saltback', x, y); }
    else { this.to(j, T.STEAM, 120 + R() * 100); this.onEvent('boil', x, y); }
  }
  step() {
    const { W, H, t, a, m, n, opt } = this; this.stamp = this.stamp % 250 + 1; this.tick++; const st = this.stamp, cold = this.weather === 'cold', hot = this.weather === 'hot'; n.fill(0);
    if (this.weather === 'rain' || cold) for (let k = 0; k < 2; k++) if (R() < .6) { const i = W + (R() * W | 0); if (!t[i]) this.to(i, cold ? T.SNOW : T.WATER); }
    const ltr = this.tick & 1;
    for (let y = H - 1; y >= 0; y--) for (let q = 0; q < W; q++) {
      const x = ltr ? q : W - 1 - q, i = y * W + x, k = t[i]; if (!k) continue; n[k]++; if (k === T.ROCK || k === T.WALL || k === T.FILTER || m[i] === st) continue;
      const D = y < H - 1 ? i + W : -1, U = y > 0 ? i - W : -1, L = x > 0 ? i - 1 : -1, RR = x < W - 1 ? i + 1 : -1, nb = [U, L, RR, D];
      switch (k) {
        case T.FIRE: {
          let dead = false; for (const j of nb) { if (j < 0) continue; const c = t[j]; if (WET[c]) { dead = true; if (R() < .3) this.boil(j); } else if (c === T.ICE || c === T.SNOW) { if (R() < .35) { this.to(j, T.WATER); this.onEvent('melt', x, y); } } else if (c === T.SAND && R() < .05) dead = true; else this.ignite(j, .05); }
          if (dead) { this.to(i, R() < .3 ? T.SMOKE : 0, 30); break; }
          if (a[i] < 2) { this.to(i, R() < .2 ? T.SMOKE : 0, 25 + R() * 30); break; } a[i]--;
          const j = U >= 0 && R() < .55 ? U + (R() * 3 | 0) - 1 : -1; if (j >= 0 && j / W >= y - 1 && (j / W | 0) === y - 1 && !t[j]) this.swap(i, j); break;
        }
        case T.BURN: case T.OILF: {
          const oil = k === T.OILF; let out = false;
          for (const j of nb) { if (j < 0) continue; const c = t[j];
            if (!oil && (WET[c] || (c === T.WOOD && a[j] && R() < .12))) { out = true; if (WET[c] && R() < .3) this.to(j, T.STEAM, 100 + R() * 80); }
            else if (oil && (c === T.SAND || c === T.SOIL || (c === T.OIL && a[j] && R() < .03))) { out = true; if (c !== T.OIL) this.onEvent('smother', x, y); }
            else if (oil && WET[c] && R() < .01 && U >= 0 && !t[U]) this.to(U, T.FIRE, 50);
            else if (c === T.ICE || c === T.SNOW) { if (R() < .1) { this.to(j, T.WATER); this.onEvent('melt', x, y); } }
            else if (!c) { if (R() < (j === U ? .1 : .015)) this.to(j, T.FIRE, 10 + R() * 18); }
            else if (c !== k) this.ignite(j, oil ? .1 : opt.spread); }
          if (out) { this.to(i, oil ? T.OIL : T.WOOD, oil ? 250 : 1); if (!oil) this.onEvent('putout', x, y); break; }
          if (R() < opt.burn) { if (a[i] < 2) { this.to(i, T.SMOKE, 40); break; } a[i]--; }
          if (oil) this.flow(i, x, y, k, 2); break;
        }
        case T.STEAM: {
          if (a[i] < 2) { this.to(i, opt.dis ? 0 : T.WATER); this.onEvent('rain', x, y); break; } if (R() < (opt.wind ? .5 : .8)) a[i]--;
          if (U >= 0 && R() < .75) { if (!t[U]) { this.swap(i, U); break; } if (LIQ[t[U]]) { this.swap(i, U); break; } }
          const j = R() < .5 - (opt.wind || 0) ? L : RR; if (j >= 0 && !t[j] && R() < .6) { this.swap(i, j); if (opt.wind && j === RR && x < W - 3 && !t[j + 1]) this.swap(j, j + 1); } break;
        }
        case T.SMOKE: if (a[i] < 2) { this.to(i, 0); break; } a[i]--; if (U >= 0 && !t[U] && R() < .6) this.swap(i, U); else { const j = R() < .5 ? L : RR; if (j >= 0 && !t[j]) this.swap(i, j); } break;
        case T.ICE: if (hot && R() < .004 && (U >= 0 && !t[U] || L >= 0 && !t[L] || RR >= 0 && !t[RR])) { this.to(i, T.WATER); this.onEvent('melt', x, y); } break;
        case T.STONE: case T.GLASS: {
          if (R() > .3) break; let h = 0; for (const j of nb) if (j >= 0) { if (HOT[t[j]]) h = 200; else if (t[j] === T.STONE || t[j] === T.GLASS) h = Math.max(h, a[j] - 14); }
          a[i] = h > a[i] ? h : Math.max(0, a[i] - 2); if (a[i] > 50) for (const j of nb) if (j >= 0 && WET[t[j]] && R() < .05) this.boil(j); break;
        }
        case T.LAVA: {
          let done = false; for (const j of nb) { if (j < 0) continue; const c = t[j];
            if (WET[c]) { this.to(j, T.STEAM, 120 + R() * 100); done = true; break; }
            if (c === T.ICE || c === T.SNOW) this.to(j, T.WATER); else if (c === T.SAND) { if (R() < .03) { this.to(j, T.GLASS, 200); this.onEvent('glass', x, y); } } else this.ignite(j, .08);
            if (j === U && !t[j] && R() < .002) this.to(j, T.FIRE, 20); }
          if (done) { this.to(i, T.STONE, 120); this.onEvent('lavastone', x, y); break; }
          if (R() < .3) this.flow(i, x, y, k, 1); break;
        }
        case T.WATER: case T.SALTW: case T.OIL: {
          if (k === T.OIL) { if (a[i] && R() < .3) a[i]--; if (D >= 0 && WET[t[D]] && R() < .01) this.onEvent('oilfloat', x, y); }
          else if (k === T.WATER) {
            if (cold && !opt.dis && R() < .006 && ((U >= 0 && !t[U] && D >= 0 && t[D]) || nb.some(j => j >= 0 && t[j] === T.ICE))) { this.to(i, T.ICE); this.onEvent('freeze', x, y); break; }
            if (RR >= 0 && t[RR] === T.SALTW && R() < .15) { this.swap(i, RR); break; } if (D >= 0 && t[D] === T.SALTW && R() < .08) { this.swap(i, D); break; }
            if (!opt.dis) { const j = nb[R() * 4 | 0]; if (j >= 0 && t[j] === T.SOIL && a[j] < 60) { a[j] = 220; this.to(i, 0); break; } }
          }
          if (opt.drain && (x < 2 || x > W - 3)) { this.to(i, 0); break; }
          if (opt.sea && y < opt.sea && (x < 2 || x > W - 3)) { this.to(i, 0); break; }
          this.flow(i, x, y, k, 6); break;
        }
        case T.SOIL: {
          if (a[i] > 0) { if (R() < (hot ? .05 : .012)) a[i]--; const j = R() < .6 ? D : R() < .5 ? L : RR; if (j >= 0 && t[j] === T.SOIL && a[i] > 90 && a[j] < a[i] - 40 && R() < .05) { a[j] = a[i] = (a[i] + a[j]) >> 1; } }
          this.fall(i, x, y, k, true); break;
        }
        case T.SEED: {
          if (D >= 0 && t[D] === T.SOIL && R() < .05) { if (this.sprout(x, y, a[i])) { this.to(i, 0); break; } if (R() < .02 && this.crowd(x, y)) { this.to(i, 0); break; } }
          this.fall(i, x, y, k); break;
        }
        case T.SNOW: if (!cold && R() < (hot ? .02 : .003)) { this.to(i, T.WATER); break; } if (R() < .5) this.fall(i, x, y, k, true); break;
        case T.SALT: case T.ALUM: case T.SUGAR: {
          if (opt.dis) { const d = opt.dis[k]; if (d && d.n < d.cap && R() < .035 && nb.some(j => j >= 0 && t[j] === T.WATER)) { d.n++; this.to(i, opt.perco ? 0 : T.WATER); break; } }
          else if (k === T.SALT) { let gone = false; for (const j of nb) if (j >= 0) { if (t[j] === T.WATER && R() < .2) { this.to(j, T.SALTW); gone = true; this.onEvent('saltdis', x, y); break; } if ((t[j] === T.ICE || t[j] === T.SNOW) && R() < .04) { this.to(j, T.SALTW); gone = true; this.onEvent('saltice', x, y); break; } } if (gone) { this.to(i, 0); break; } }
          this.fall(i, x, y, k); break;
        }
        case T.SAND: case T.IRON: case T.ALU: if (k !== T.IRON || !a[i]) this.fall(i, x, y, k); break;
      }
    }
    if (opt.sea) for (let y = opt.sea; y < H; y++) for (const x of [0, 1, W - 2, W - 1]) { const i = y * W + x; if (GAS[t[i]] && R() < .5) this.to(i, T.SALTW); }
    this.grow();
  }
  fall(i, x, y, k, stiff) {
    const { W, H, t } = this; if (y >= H - 1) return; const slow = j => LIQ[t[j]] ? DENS[k] > DENS[t[j]] && R() < .45 : GAS[t[j]];
    if (slow(i + W)) return this.swap(i, i + W); const d = R() < .5 ? 1 : -1;
    for (const e of [d, -d]) { const X = x + e; if (X < 0 || X >= W) continue; const j = i + W + e; if (stiff && !(y < H - 3 && GAS[t[j]] && GAS[t[j + W]] && GAS[t[j + W * 2]])) continue; if (GAS[t[i + e]] || LIQ[t[i + e]]) if (slow(j)) return this.swap(i, j); }
  }
  flow(i, x, y, k, far) {
    const { W, H, t, opt } = this, pass = c => c === 0 || c === T.SMOKE || c === T.STEAM || (LIQ[c] && DENS[c] < DENS[k]);
    if (y < H - 1) {
      let j = i + W; if (pass(t[j])) return this.swap(i, j);
      if (t[j] === T.FILTER) { let y2 = y + 1; while (y2 < H && t[y2 * W + x] === T.FILTER) y2++; if (y2 < H && !t[y2 * W + x]) return this.swap(i, y2 * W + x); }
      if (opt.perco && POW[t[j]] && R() < .3) return this.swap(i, j);
      const d = R() < .5 ? 1 : -1; for (const e of [d, -d]) if (x + e >= 0 && x + e < W && pass(t[j + e]) && !(t[i + e] === T.WALL || t[i + e] === T.ROCK)) return this.swap(i, j + e);
    }
    const d = R() < .5 ? 1 : -1; for (const e of [d, -d]) { let to = -1; for (let s = 1; s <= far; s++) { const X = x + e * s; if (X < 0 || X >= W) break; const j = i + e * s, c = t[j]; if (c === k) continue; if (!pass(c)) break; to = j; if (LIQ[c]) break; if (y < H - 1 && pass(t[j + W])) break; } if (to >= 0) return this.swap(i, to); }
  }

  /* ---------- 꽃과 나무 ---------- */
  // 씨앗 색: 0 아무거나, 1 빨강 2 노랑 3 파랑 4 분홍 5 하양 6 보라
  wetNear(x, y, take) {
    const { W, H, t, a } = this; for (let r = 0; r < 5; r++) for (let X = x - r; X <= x + r; X++) for (let Y = y; Y <= y + 5; Y++) { if (X < 0 || X >= W || Y >= H || Y < 0) continue; const i = Y * W + X; if (t[i] === T.SOIL && a[i] > 60) { if (take) a[i] = 20; return true; } if (t[i] === T.WATER) { if (take) this.to(i, 0); return true; } }
    return false;
  }
  crowd(x, y) { return x < 4 || x > this.W - 5 || this.plants.some(p => Math.abs(p.x - x) < (p.kind === 4 ? 9 : 6) && Math.abs(p.y - y) < 14); }
  sprout(x, y, color) {
    if (this.crowd(x, y) || !this.wetNear(x, y + 1, true)) return false;
    const tree = this.opt.trees && !color && R() < .12; this.plants.push({ x, y, c: color || 1 + (R() * 6 | 0), kind: tree ? 4 : R() * 4 | 0, g: .02, d: 0, h: (tree ? 24 : 11) + R() * 6, f: R() * 6.28, t: 0 }); this.onEvent('sprout', x, y); return true;
  }
  grow() {
    if (this.tick & 1) return; const { W, t } = this;
    this.plants = this.plants.filter(p => {
      const i = p.y * W + p.x; if (((this.tick >> 1) + p.x) % 8 === 0) {
        if (t[i + W] !== T.SOIL) return false;
        if (!this.opt.calm) for (let k = 0; k < p.h * p.g; k += 2) { const Y = p.y - k | 0; for (const X of [p.x - 1, p.x, p.x + 1]) if (HOT[this.get(X, Y)]) { for (let q = 0; q < p.h * p.g; q += 2) { const z = (p.y - q | 0) * W + p.x; if (z > 0 && GAS[t[z]]) this.to(z, T.FIRE, 20 + R() * 20); } this.onEvent('flowerburn', p.x, p.y); return false; } }
        if (p.g < 1 && p.g >= p.d / 3 - .01 && p.d < 3 && this.wetNear(p.x, p.y + 1, true)) p.d++;
      }
      if (p.g < 1 && p.g < p.d / 3) { p.g = Math.min(1, p.g + .007); if (p.g >= 1) this.onEvent(p.kind === 4 ? 'tree' : 'bloom', p.x, p.y - p.h, p); } return true;
    });
  }

  /* ---------- 저장 ---------- */
  save() { let s = '', i = 0; const { t, a } = this, n = t.length; while (i < n) { const k = GAS[t[i]] ? 0 : t[i], w = k === T.SOIL && a[i] > 60 ? 1 : 0; let j = i; while (j < n && (GAS[t[j]] ? 0 : t[j]) === k && (k === T.SOIL && a[j] > 60 ? 1 : 0) === w) j++; s += String.fromCharCode(65 + k + w * 32) + (j - i); i = j; } return { w: this.W, h: this.H, s, p: this.plants.map(p => [p.x, p.y, p.c, p.kind, +p.g.toFixed(2), p.d, Math.round(p.h)]) }; }
  load(d) {
    if (!d || d.w !== this.W || d.h !== this.H || typeof d.s !== 'string') return false; let i = 0; for (const [, c, n] of d.s.matchAll(/(.)(\d+)/g)) { let k = c.charCodeAt(0) - 65, w = 0; if (k >= 32) { k -= 32; w = 220; } for (let e = +n; e > 0 && i < this.t.length; e--, i++) { this.t[i] = k < NAMES.length ? k : 0; this.a[i] = k === T.SEED ? 0 : w || (k === T.BURN ? 200 : 0); } }
    this.plants = (d.p || []).map(([x, y, c, kind, g, dd, h]) => ({ x, y, c, kind, g, d: dd, h, f: x, t: 0 })); return true;
  }
}
window.Sim = { T, World, GAS, LIQ, HOT, WET };
})();
