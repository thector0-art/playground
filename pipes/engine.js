// 게임 규칙 (화면·소리와 분리). 1초에 60번 step(w, 입력)을 부른다.
(() => {
'use strict';
const T = 16, H = 15, FLOOR = 13;   // 칸 크기, 세로 칸 수, 바닥이 시작되는 줄
const AIR = 0, GROUND = 1, BRICK = 2, QBLOCK = 3, USED = 4, STONE = 5, PIPE = 6, SEMI = 7, LAVA = 8, BRIDGE = 9, COIN = 10, HIDDEN = 11, CEIL = 12, CANNON = 13;
const SOLID = []; [GROUND, BRICK, QBLOCK, USED, STONE, PIPE, BRIDGE, CEIL, CANNON].forEach(t => SOLID[t] = true);
const solid = t => SOLID[t] === true;

// 난이도: speed 적 빠르기, max 달리기 최고 속도, rescue 구덩이에서 구해 주기, lives 목숨(0 = 무한), time 제한 시간
const DIFF = {
  easy:    { name: '쉬움', speed: 0.6,  max: 2.0, rescue: true,  lives: 0, time: 0 },
  normal:  { name: '보통', speed: 0.85, max: 2.3, rescue: false, lives: 5, time: 0 },
  classic: { name: '고전', speed: 1,    max: 2.4, rescue: false, lives: 3, time: 300 }
};
const SIZE = { potato: [14, 14], snail: [14, 14], shell: [14, 13], bee: [14, 12], hog: [14, 13], frog: [14, 13], mole: [14, 20], rocket: [16, 12], ember: [12, 12], spring: [16, 14],
  carrot: [14, 14], pepper: [14, 14], star: [14, 14], heart: [14, 14], bosspotato: [30, 32], bossmole: [30, 30], bosscrow: [32, 26], bossboar: [36, 30], rock: [10, 10], flame: [16, 9], feather: [8, 12], bell: [14, 16], cage: [28, 30] };
const BOSS = { bosspotato: 6, bossmole: 6, bosscrow: 6, bossboar: 8 };
const ENEMY = new Set(['potato', 'snail', 'shell', 'bee', 'hog', 'frog', 'mole', 'rocket']);
const ITEMS = new Set(['carrot', 'pepper', 'star', 'heart']);
const key = (x, y) => x + ',' + y;

const tile = (w, x, y) => (y < 0 || y >= H) ? AIR : (x < 0 || x >= w.W) ? STONE : w.map[y * w.W + x];
const setTile = (w, x, y, t) => { if (y >= 0 && y < H && x >= 0 && x < w.W) w.map[y * w.W + x] = t; };
const emit = (w, s, x, y, d) => w.ev.push({ s, x, y, d });
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function spawn(w, t, cx, feetY, o) {   // cx: 가운데 x, feetY: 발 y
  const [bw, bh] = SIZE[t] || [16, 16];
  const e = Object.assign({ id: ++w.nid, t, x: cx - bw / 2, y: feetY - bh, w: bw, h: bh, vx: 0, vy: 0, dir: -1, c: 0, on: false }, o);
  if (BOSS[t]) { e.boss = true; e.hp = BOSS[t]; e.home = cx; e.inv = 0; }
  w.ents.push(e); return e;
}

function create(lv, o = {}) {
  const w = { W: lv.W, map: Uint8Array.from(lv.map), theme: lv.theme, world: lv.world, sub: lv.sub, contents: Object.assign({}, lv.contents), pipes: lv.pipes, zones: lv.zones, goal: lv.goal, arena: lv.arena,
    ice: !!lv.ice, checks: lv.checks, nid: 0, ents: [], plats: [], ev: [], bumps: [], t: 0, diff: o.diff || 'classic', coins: 0, score: 0, safe: !!o.safe || DIFF[o.diff || 'classic'].rescue, time: o.safe ? 0 : DIFF[o.diff || 'classic'].time, tc: 0,
    state: 'play', st: 0, zone: 0, cp: o.cp || 0, camX: 0, viewW: o.viewW || 400, bossDead: false, chain: 0 };
  for (const e of lv.ents) spawn(w, e.t, e.x, e.y, Object.assign({}, e.o));
  w.plats = lv.plats.map((p, i) => Object.assign({ id: i, dx0: 0, px: p.x, py: p.y, fall: 0 }, p));
  const sx = w.cp || lv.start;
  w.p = { x: sx * T + 2, y: 0, w: 12, h: 15, vx: 0, vy: 0, dir: 1, power: 0, ground: true, coyote: 0, buf: 0, inv: 0, star: 0, held: false, fheld: false, fire: 0, plat: -1, run: 0, crouch: 0, safeX: sx * T, safeY: 0, warp: null };
  setPower(w, o.power || 0);
  // 서 있을 수 있는 가장 낮은 자리를 찾는다 (하늘 스테이지의 중간 지점은 구름 위)
  const stand = (x, y) => { const t = tile(w, x, y); return ((solid(t) && t !== BRIDGE) || t === SEMI) && !solid(tile(w, x, y - 1)) && !solid(tile(w, x, y - 2)); };
  let gx = sx, gy = 13; if (o.at && o.at[0] < lv.main && stand(o.at[0], o.at[1])) [gx, gy] = o.at; else while (gy > 3 && !stand(gx, gy)) gy--;
  w.p.x = gx * T + 2; w.p.y = gy * T - w.p.h; w.p.safeX = w.p.x; w.p.safeY = gy * T; if (o.at) w.p.inv = 120;
  return w;
}
function setPower(w, n) { const p = w.p, f = p.y + p.h; p.power = n; p.h = n ? 26 : 15; p.y = f - p.h; }

// ---- 이동과 벽 ----
function moveX(w, e) {
  e.x += e.vx; let h = 0;
  const y0 = Math.floor((e.y + 0.01) / T), y1 = Math.floor((e.y + e.h - 0.01) / T);
  if (e.vx > 0) { const c = Math.floor((e.x + e.w - 0.01) / T); for (let y = y0; y <= y1; y++) if (solid(tile(w, c, y))) { e.x = c * T - e.w; h = 1; break; } }
  else if (e.vx < 0) { const c = Math.floor(e.x / T); for (let y = y0; y <= y1; y++) if (solid(tile(w, c, y))) { e.x = (c + 1) * T; h = -1; break; } }
  return h;
}
function moveY(w, e) {   // 1: 바닥에 섬, -1: 머리 부딪힘
  const bottom0 = e.y + e.h; e.y += e.vy;
  const x0 = Math.floor((e.x + 0.01) / T), x1 = Math.floor((e.x + e.w - 0.01) / T);
  if (e.vy >= 0) {
    const r = Math.floor((e.y + e.h) / T);
    for (let r2 = Math.floor((bottom0 - 0.01) / T); r2 <= r; r2++) for (let x = x0; x <= x1; x++) {
      const t = tile(w, x, r2);
      if ((solid(t) && bottom0 <= r2 * T + 6) || (t === SEMI && bottom0 <= r2 * T + 0.01)) if (e.y + e.h >= r2 * T) { e.y = r2 * T - e.h; e.vy = 0; return 1; }
    }
  } else {
    const r = Math.floor(e.y / T);
    for (let x = x0; x <= x1; x++) if (solid(tile(w, x, r))) { e.y = (r + 1) * T; e.vy = 0; return -1; }
  }
  return 0;
}

// ---- 블록 치기 ----
function bump(w, x, y) {
  const p = w.p, t = tile(w, x, y), k = key(x, y), c = w.contents[k], cx = x * T + 8;
  if (t !== BRICK && t !== QBLOCK && t !== HIDDEN) { emit(w, 'bonk', cx, y * T + 16); return; }
  for (const e of w.ents) if (ENEMY.has(e.t) && !e.dead && e.t !== 'mole' && Math.abs(e.y + e.h - y * T) < 5 && e.x + e.w > x * T && e.x < x * T + T) knock(w, e, e.x + e.w / 2 < cx ? -1 : 1);
  for (const e of w.ents) if (ITEMS.has(e.t) && !e.rise && Math.abs(e.y + e.h - y * T) < 5 && e.x + e.w > x * T && e.x < x * T + T) e.vy = -3;
  if (tile(w, x, y - 1) === COIN) { setTile(w, x, y - 1, AIR); getCoin(w, cx, y * T - 8); }
  if (t === BRICK && !c) {
    if (p.power) { setTile(w, x, y, AIR); w.score += 50; emit(w, 'break', cx, y * T + 8); }
    else { w.bumps.push({ x, y, t: 0 }); emit(w, 'bonk', cx, y * T + 16); }
    return;
  }
  w.bumps.push({ x, y, t: 0 });
  if (c && c.startsWith('multi')) {
    const n = +c.slice(5) - 1; getCoin(w, cx, y * T - 8, true);
    if (n <= 0) { delete w.contents[k]; setTile(w, x, y, USED); } else w.contents[k] = 'multi' + n;
    return;
  }
  setTile(w, x, y, USED); delete w.contents[k];
  if (!c || c === 'coin') { getCoin(w, cx, y * T - 8, true); return; }
  const it = c === 'power' ? (p.power ? 'pepper' : 'carrot') : c;
  spawn(w, it, cx, y * T + 14, { rise: 16, dir: 1, on: true }); emit(w, 'sprout', cx, y * T);
}
function getCoin(w, x, y, pop) { w.coins++; w.score += 200; emit(w, 'coin', x, y, pop); }

// ---- 적 물리치기 ----
const PTS = [100, 200, 400, 500, 800, 1000, 2000, 4000];
function points(w, x, y) { const n = w.chain++; if (n >= PTS.length) { emit(w, 'life', x, y); return; } w.score += PTS[n]; emit(w, 'pts', x, y, PTS[n]); }
function knock(w, e, dir) { if (e.dead) return; e.dead = 'fly'; e.vx = dir * 1.2; e.vy = -3.6; e.c = 0; w.score += 200; emit(w, 'kick', e.x + e.w / 2, e.y); emit(w, 'pts', e.x + e.w / 2, e.y, 200); }
function stomp(w, e) {
  const cx = e.x + e.w / 2;
  emit(w, 'stomp', cx, e.y); points(w, cx, e.y);
  if (e.t === 'snail') { e.t = 'shell'; e.y += 1; e.h = 13; e.vx = 0; e.c = 0; e.moving = false; }
  else if (e.t === 'shell') { e.moving = false; e.vx = 0; e.c = 0; }
  else if (e.t === 'potato' || e.t === 'frog') { e.dead = 'flat'; e.c = 0; }
  else { e.dead = 'fly'; e.vx = 0; e.vy = 0.5; e.c = 0; }
}
function hurtBoss(w, b, n) {
  if (b.inv || b.dead) return; b.hp -= n; b.inv = n > 1 ? 70 : 24; emit(w, 'bosshit', b.x + b.w / 2, b.y);
  if (b.hp <= 0) { b.dead = 'fly'; b.vy = -4; b.vx = 0.4; b.c = 0; w.bossDead = true; w.score += 5000; emit(w, 'bossdie', b.x + b.w / 2, b.y); }
}
function hurt(w) {
  const p = w.p; if (p.inv || p.star || w.state !== 'play') return;
  if (p.power) { setPower(w, p.power - 1); p.inv = 110; emit(w, 'shrink', p.x + 6, p.y); return; }
  if (w.safe) { p.inv = 130; p.vy = -2.6; emit(w, 'ouch', p.x + 6, p.y); return; }
  die(w);
}
function die(w) { const p = w.p; w.state = 'die'; w.st = 0; p.vx = 0; p.vy = -5; emit(w, 'die', p.x + 6, p.y); }
function fell(w) {
  const p = w.p;
  if (w.safe) { w.state = 'bubble'; w.st = 0; p.fx = p.x; p.fy = Math.min(p.y, H * T); p.vx = p.vy = 0; helpAcross(w); emit(w, 'bubble', p.x, p.fy); }
  else { die(w); p.vy = -6; }
}

// 쉬움: 같은 곳에서 세 번 빠지면 건너편으로 데려다 준다
function helpAcross(w) {
  const p = w.p; if (Math.abs(p.safeX - (w.fallAt || -999)) < 64) w.falls++; else { w.falls = 1; w.fallAt = p.safeX; }
  if (w.falls < 3) return; const z = zoneOf(w), from = Math.floor(Math.max(p.fx, p.safeX) / T) + 2;
  for (let x = from; x < z.x1 - 2; x++) for (let y = 4; y < H; y++) {
    const ok = c => { const t = tile(w, c, y); return ((solid(t) && t !== BRIDGE && t !== PIPE && t !== BRICK) || t === SEMI) && !solid(tile(w, c, y - 1)) && !solid(tile(w, c, y - 2)); };
    if (ok(x) && ok(x + 1) && ok(x - 1) && !w.ents.some(e => ENEMY.has(e.t) && Math.abs(e.x - x * T) < 20)) { p.safeX = x * T + 2; p.safeY = y * T; w.falls = 0; emit(w, 'across', p.x, p.fy); return; }
  }
}

// ---- 주인공 ----
function zoneOf(w) { return w.zones[w.zone]; }
function pipeUnder(w) {   // 내려갈 수 있는 토관 위에 서 있는지
  const p = w.p; if (!p.ground || w.state !== 'play') return null; const cx = p.x + p.w / 2, f = p.y + p.h;
  return w.pipes.find(q => q.to && Math.abs(f - (FLOOR + 0 - q.h + (q.base || 0)) * T) < 3 && cx > q.x * T + 6 && cx < (q.x + 2) * T - 6) || null;
}
function stepPlayer(w, i) {
  const p = w.p, D = DIFF[w.diff], z = zoneOf(w);
  const ax = (i.right ? 1 : 0) - (i.left ? 1 : 0);
  // 좌우: 계속 누르고 있으면 점점 달리기 속도가 된다
  if (ax) {
    p.run = Math.sign(p.vx) === ax ? Math.min(60, p.run + 1) : 0;
    const top = p.run > 26 ? D.max : 1.6, turn = p.vx * ax < 0;
    p.vx += ax * (turn ? (w.ice ? 0.08 : 0.2) : p.ground ? 0.085 : 0.075);
    if (p.vx * ax > top) p.vx = Math.max(top, Math.abs(p.vx) - 0.1) * ax;
    if (p.ground || turn) p.dir = ax;
    p.skid = p.ground && turn && Math.abs(p.vx) > 0.8;
  } else { p.run = 0; p.skid = false; if (p.ground) { const f = w.ice ? 0.035 : 0.13; p.vx = Math.abs(p.vx) <= f ? 0 : p.vx - Math.sign(p.vx) * f; } else p.vx *= 0.985; }
  // 점프: 살짝 늦거나 빨라도 받아 준다
  if (i.jump && !p.held) p.buf = 7; p.held = !!i.jump;
  p.coyote = p.ground ? 6 : Math.max(0, p.coyote - 1);
  if (p.buf && p.coyote) { p.vy = -(5.15 + Math.abs(p.vx) * 0.22); p.buf = p.coyote = 0; p.ground = false; p.plat = -1; p.jumping = true; emit(w, p.power ? 'jumpbig' : 'jump', p.x + 6, p.y + p.h); }
  if (p.buf) p.buf--;
  p.vy += (p.vy < 0 && (i.jump || p.sprung) && (p.jumping || p.sprung)) ? 0.19 : 0.42; if (p.vy > 4.6) p.vy = 4.6;
  // 불꽃
  if (p.fire) p.fire--;
  if (i.fire && !p.fheld && p.power === 2 && w.ents.filter(e => e.t === 'ball').length < 2) {
    p.fire = 12; w.ents.push({ id: ++w.nid, t: 'ball', x: p.x + (p.dir > 0 ? 10 : -6), y: p.y + 7, w: 8, h: 8, vx: p.dir * 3.6, vy: 1.5, c: 0, on: true }); emit(w, 'fire', p.x + 6, p.y + 8);
  }
  p.fheld = !!i.fire;
  // 토관으로 내려가기
  if (i.down) { const q = pipeUnder(w); if (q) { p.warp = q; w.state = 'pipein'; w.st = 0; p.vx = p.vy = 0; p.x = q.x * T + 16 - p.w / 2; emit(w, 'pipe', p.x, p.y); return; } }
  // 이동
  const hx = moveX(w, p); if (hx) { p.vx = 0; p.run = 0; }
  if (p.x < z.x0 * T) { p.x = z.x0 * T; p.vx = 0; } if (p.x + p.w > z.x1 * T) { p.x = z.x1 * T - p.w; p.vx = 0; }
  const wasUp = p.vy < 0, f0 = p.y + p.h, y0 = p.y;
  if (wasUp) headCheck(w, p);
  const r = moveY(w, p);
  if (r === -1 && wasUp) headHit(w);
  p.wasGround = p.ground; p.ground = r === 1;
  if (r === 1) { p.jumping = p.sprung = false; w.chain = 0; p.plat = -1; }
  // 움직이는 발판
  if (p.vy >= 0 && r !== 1) for (const q of w.plats) if (!q.gone && p.x + p.w > q.x && p.x < q.x + q.w && f0 <= q.y + 5 && p.y + p.h >= q.y - 1.5) {
    p.y = q.y - p.h; p.vy = 0; p.ground = true; p.jumping = p.sprung = false; p.plat = q.id; w.chain = 0; if (q.kind === 'fall' && !q.fall) q.fall = 1; break;
  }
  if (!p.ground) p.plat = -1; else if (!p.wasGround) emit(w, 'land', p.x + 6, p.y + p.h);
  // 안전한 자리 기억 (구덩이에 빠지면 여기로)
  if (r === 1) { const c = Math.floor((p.x + 6) / T), g = Math.round((p.y + p.h) / T), ok = x => { const t = tile(w, x, g); return (solid(t) && t !== BRIDGE) || t === SEMI; };
    if (ok(c) && ok(c - 1) && ok(c + 1)) { p.safeX = c * T + 2; p.safeY = g * T; } }
  // 동전 칸, 용암
  for (let y = Math.floor(p.y / T); y <= Math.floor((p.y + p.h - 1) / T); y++) for (let x = Math.floor(p.x / T); x <= Math.floor((p.x + p.w - 1) / T); x++) {
    const t = tile(w, x, y);
    if (t === COIN) { setTile(w, x, y, AIR); getCoin(w, x * T + 8, y * T + 8); }
    else if (t === LAVA && p.y + p.h > y * T + 6) { emit(w, 'sizzle', p.x + 6, y * T); fell(w); return; }
  }
  if (p.y > H * T + 8) { fell(w); return; }
  if (p.inv) p.inv--; if (p.star) { p.star--; if (!p.star) emit(w, 'starend'); }
  // 중간 지점과 골인
  for (const c of w.checks) if (w.cp < c && w.zone === 0 && Math.abs(p.x + 6 - (c * T + 8)) < 12) { w.cp = c; emit(w, 'check', c * T + 8, p.y); }
  if (w.goal && w.zone === 0 && p.x + p.w >= w.goal * T - 0.5 && w.state === 'play') {
    const top = (FLOOR - 10) * T, h = Math.max(0, Math.min(1, (FLOOR * T - 16 - (p.y + p.h)) / (FLOOR * T - 16 - top)));
    const s = [100, 400, 800, 2000, 5000][Math.min(4, Math.floor(h * 5))]; w.score += s; w.state = 'flag'; w.st = 0; w.flagY = 0; p.vx = p.vy = 0; p.star = 0; p.x = w.goal * T - 3; p.y = Math.min(FLOOR * T - 16 - p.h, Math.max(top, p.y)); p.dir = 1;
    emit(w, 'flag', p.x + 12, p.y, s);
  }
}
function headCheck(w, p) {   // 블록 모서리에 살짝 걸리면 옆으로 비켜 준다
  const r = Math.floor((p.y + p.vy) / T), l = Math.floor(p.x / T), g = Math.floor((p.x + p.w - 0.01) / T);
  if (l === g || r === Math.floor(p.y / T)) return; const a = solid(tile(w, l, r)), b = solid(tile(w, g, r));
  if (a && !b && (l + 1) * T - p.x <= 4) p.x = (l + 1) * T; else if (b && !a && p.x + p.w - g * T <= 4) p.x = g * T - p.w;
}
function headHit(w) {
  const p = w.p, r = Math.round(p.y / T) - 1, l = Math.floor(p.x / T), g = Math.floor((p.x + p.w - 0.01) / T), m = Math.floor((p.x + p.w / 2) / T);
  const c = solid(tile(w, m, r)) ? m : solid(tile(w, l, r)) ? l : g; p.vy = 0.5; bump(w, c, r);
}
function hiddenCheck(w, y0) {   // 숨은 블록: 아래에서 위로 칠 때만 나타난다
  const p = w.p; if (p.vy >= 0) return; const r = Math.floor(p.y / T), m = Math.floor((p.x + p.w / 2) / T);
  if (tile(w, m, r) === HIDDEN && y0 >= (r + 1) * T - 1) { p.y = (r + 1) * T; p.vy = 0.5; bump(w, m, r); }
}

// ---- 발판, 적, 아이템 ----
function stepPlats(w) {
  const p = w.p;
  for (const q of w.plats) {
    const ox = q.x, oy = q.y;
    if (q.kind === 'fall') { if (q.fall) { q.fall++; if (q.fall > 28) q.y += Math.min(3, (q.fall - 28) * 0.08); if (q.y > H * T + 40) { q.gone = true; if (q.fall > 260) { q.gone = false; q.fall = 0; q.y = q.py; } } } }
    else if (q.kind === 'lift') { q.y += q.v; if (q.v < 0 && q.y < -12) q.y = H * T + 8; if (q.v > 0 && q.y > H * T + 8) q.y = -12; }
    else { const a = Math.sin((w.t / q.per + (q.ph || 0)) * Math.PI * 2); q.x = q.px + a * (q.ax || 0); q.y = q.py + a * (q.ay || 0); }
    if (p.plat === q.id && w.state === 'play') { const sv = p.vx; p.vx = q.x - ox; if (p.vx) moveX(w, p); p.vx = sv; if (Math.abs(q.y - oy) < 20) p.y = q.y - p.h; }
  }
}
function ledge(w, e) { const c = Math.floor((e.vx > 0 ? e.x + e.w + 1 : e.x - 1) / T), r = Math.floor((e.y + e.h + 2) / T), t = tile(w, c, r); return !(solid(t) || t === SEMI); }
function walk(w, e, v, careful) {
  e.vx = e.dir * v; if (moveX(w, e)) { e.dir *= -1; }
  e.vy = Math.min(4.5, e.vy + 0.3); const r = moveY(w, e); if (r === 1 && careful && ledge(w, Object.assign({}, e, { vx: e.dir }))) e.dir *= -1; e.g = r === 1; return r;
}
function stepEnts(w) {
  const p = w.p, D = DIFF[w.diff], cam = w.camX, add = [], sp = D.speed;
  for (const e of w.ents) {
    if (!e.on) { const near = e.x < cam + w.viewW + 24 && e.x + e.w > cam - 40; if (!near) continue; e.on = true; if (ENEMY.has(e.t) && e.t !== 'mole') e.dir = e.dir0 || (p.x < e.x ? -1 : 1); }
    e.c++;
    if (e.dead) { if (e.dead === 'flat') { if (e.c > 30) e.gone = true; } else { e.vy += 0.3; e.x += e.vx; e.y += e.vy; if (e.y > H * T + 60) e.gone = true; } continue; }
    if ((w.zone === 0 && ENEMY.has(e.t) && e.x < cam - 500) || (e.y > H * T + 40 && e.t !== 'bar')) { e.gone = true; continue; }
    switch (e.t) {
      case 'potato': walk(w, e, 0.55 * sp, tile(w, Math.floor((e.x + 7) / T), Math.round((e.y + e.h) / T)) === SEMI); break;
      case 'hog': walk(w, e, 0.4 * sp, true); break;
      case 'snail': walk(w, e, 0.45 * sp, true); break;
      case 'shell':
        if (e.moving) {
          e.vx = e.dir * 3.2; if (moveX(w, e)) { const c = Math.floor((e.dir > 0 ? e.x + e.w + 2 : e.x - 2) / T), r = Math.floor((e.y + 6) / T); if (tile(w, c, r) === BRICK && !w.contents[key(c, r)]) { setTile(w, c, r, AIR); emit(w, 'break', c * T + 8, r * T + 8); } else emit(w, 'bonk', e.x, e.y); e.dir *= -1; }
          e.vy = Math.min(4.5, e.vy + 0.3); moveY(w, e); if (e.safe) e.safe--;
          for (const o of w.ents) if (o !== e && ENEMY.has(o.t) && !o.dead && o.on && o.t !== 'mole' && hit(e, o)) knock(w, o, e.dir);
          for (const o of w.ents) if (o.t === 'mole' && !o.dead && o.up > 6 && hit(e, o)) knock(w, o, e.dir);
          if (e.x > cam + w.viewW + 200 || e.x < cam - 200) e.gone = true;
        } else { e.vy = Math.min(4.5, e.vy + 0.3); moveY(w, e); if (e.safe) e.safe--; if (e.c > 480) { e.t = 'snail'; e.h = 14; e.y -= 1; e.dir = p.x < e.x ? -1 : 1; } }
        break;
      case 'bee': e.x += e.dir * 0.6 * sp; if (e.by === undefined) { e.by = e.y; e.bx = e.x; } e.y = e.by + Math.sin(e.c / 28) * (e.amp || 20); if (Math.abs(e.x - e.bx) > (e.range || 9999) && (e.x - e.bx) * e.dir > 0) e.dir *= -1; break;
      case 'frog': if (e.g) { e.vx = 0; e.wait = (e.wait || 0) + 1; if (e.wait > 50 / sp) { e.wait = 0; e.dir = p.x < e.x ? -1 : 1; e.vy = -4.6; e.g = false; } else { e.vy = 0.5; e.g = moveY(w, e) === 1; } } else { e.vx = e.dir * 1.1 * sp; if (e.vy < 0 || e.air) moveX(w, e); e.air = 1; e.vy = Math.min(4.5, e.vy + 0.22); if (moveY(w, e) === 1) e.g = true; } break;
      case 'mole': {
        if (e.py === undefined) { e.py = e.y; e.up = 0; e.ph = 0; e.pc = e.c0 || 0; }
        const near = Math.abs(p.x + 6 - (e.x + 7)) < 26; e.pc++;
        if (e.ph === 0) { if (e.pc > 80 / sp) { if (near) e.pc = 60; else { e.ph = 1; e.pc = 0; } } }
        else if (e.ph === 1) { e.up = Math.min(22, e.up + 0.8); if (e.up >= 22) { e.ph = 2; e.pc = 0; } }
        else if (e.ph === 2) { if (e.pc > 60) { e.ph = 3; e.pc = 0; } }
        else { e.up = Math.max(0, e.up - 0.8); if (!e.up) { e.ph = 0; e.pc = 0; } }
        e.y = e.py + 20 - e.up; break;
      }
      case 'cannon': if (e.c % Math.round(150 / sp) === 60 && Math.abs(p.x - e.x) > 40 && w.zone === 0 && e.x > cam - 8 && e.x < cam + w.viewW + 8) { const d = p.x < e.x ? -1 : 1; add.push(['rocket', e.x + 8 + d * 10, e.y + 14, { dir: d, dir0: d, on: true, fly: d }]); emit(w, 'boom', e.x + 8, e.y + 8); } break;
      case 'rocket': e.x += e.fly * 1.5 * sp; e.dir = e.fly; if (e.x < cam - 60 || e.x > cam + w.viewW + 60) e.gone = true; break;
      case 'ember': if (e.by === undefined) { e.by = H * T + 6; e.wait = e.c0 || 0; e.y = e.by; e.j = false; } if (!e.j) { if (++e.wait > 100 / sp) { e.j = true; e.wait = 0; e.vy = -(e.pow || 6.2); emit(w, 'ember', e.x, H * T); } } else { e.vy += 0.13; e.y += e.vy; if (e.y > e.by) { e.y = e.by; e.j = false; } } break;
      case 'bar': e.a = (e.a || 0) + (e.spin || 1) * 0.028 * sp; break;
      case 'spring': if (e.sq) e.sq--; break;
      case 'carrot': case 'heart': case 'pepper': case 'star':
        if (e.rise) { e.rise -= 0.5; e.y -= 0.5; if (e.rise <= 0) e.rise = 0; break; }
        if (e.t === 'pepper') break;
        e.vx = e.dir * (e.t === 'star' ? 1.3 : 1); if (moveX(w, e)) e.dir *= -1; e.vy = Math.min(4, e.vy + (e.t === 'star' ? 0.2 : 0.3)); if (moveY(w, e) === 1 && e.t === 'star') e.vy = -4; break;
      case 'ball': {
        const v = e.vx; if (moveX(w, e)) { e.gone = true; emit(w, 'poof', e.x + 4, e.y + 4); break; } e.vx = v;
        e.vy = Math.min(3.6, e.vy + 0.3); const r = moveY(w, e); if (r === 1) e.vy = -2.9; if (e.c > 110 || e.x < cam - 20 || e.x > cam + w.viewW + 20) { e.gone = true; break; }
        for (const o of w.ents) if (!o.dead && o.on && hit(e, o)) {
          if (o.boss) { hurtBoss(w, o, 1); e.gone = true; emit(w, 'poof', e.x + 4, e.y + 4); break; }
          if (ENEMY.has(o.t) && (o.t !== 'mole' || o.up > 4)) { if (o.t !== 'rocket') knock(w, o, Math.sign(v)); e.gone = true; emit(w, 'poof', e.x + 4, e.y + 4); break; }
        } break;
      }
      case 'rock': e.vy += 0.14; e.x += e.vx; e.y += e.vy; break;
      case 'feather': e.vy = 1.3; e.x += Math.sin(e.c / 12) * 1.2; e.y += e.vy; break;
      case 'flame': e.x += e.vx; if (e.x < cam - 40) e.gone = true; break;
      case 'bosspotato': case 'bossmole': case 'bosscrow': case 'bossboar': stepBoss(w, e, add, sp); break;
    }
  }
  for (const a of add) spawn(w, ...a);
  if (w.state === 'play') collide(w);
  if (w.ents.some(e => e.gone)) w.ents = w.ents.filter(e => !e.gone);
}
function stepBoss(w, b, add, sp) {
  const p = w.p, A = w.arena, cx = b.x + b.w / 2, lo = A.x * T + 8, hi = (A.x + A.n) * T - 8, rage = b.hp <= BOSS[b.t] / 2 ? 1.35 : 1;
  if (b.inv) b.inv--;
  if (p.x < (A.x - 7) * T && !b.awake) { b.vy = Math.min(4, b.vy + 0.3); if (b.t !== 'bosscrow') moveY(w, b); return; }
  if (!b.awake) { b.awake = true; b.c = 1; emit(w, 'roar', cx, b.y); }
  b.face = p.x + 6 < cx ? -1 : 1;
  const every = n => b.c % Math.round(n / (sp * rage)) === 0;
  if (b.t === 'bosscrow') {   // 까마귀 대장: 날다가 내려앉는다
    if (b.by === undefined) { b.by = b.y; b.cyc = 0; b.dir = -1; }
    b.cyc += sp * rage; const ph = b.cyc % 420, floor = FLOOR * T - b.h, up = FLOOR * T - 104;
    const ty = ph < 230 ? up + Math.sin(b.c / 20) * 8 : floor; b.y += Math.max(-1.6, Math.min(2.2, (ty - b.y) * 0.06));
    if (ph < 230) { b.x += b.dir * 1.15 * sp * rage; if (every(75)) { add.push(['feather', cx, b.y + 30, { on: true }]); emit(w, 'throw', cx, b.y); } } else b.rest = true;
    if (b.x < lo) { b.x = lo; b.dir = 1; } if (b.x + b.w > hi) { b.x = hi - b.w; b.dir = -1; }
    return;
  }
  const v = { bosspotato: 0.5, bossmole: 0.6, bossboar: 0.65 }[b.t] * sp * rage;
  let vv = v;
  if (b.t === 'bossboar') { const ph = b.c % 300; if (ph > 220) { vv = ph < 245 ? 0 : 2 * sp; if (ph === 221) b.dir = b.face; } if (ph === 222) emit(w, 'roar', cx, b.y); if (ph < 220 && every(110)) { add.push(['flame', b.x + (b.face < 0 ? -8 : b.w + 8), b.y + 18 + (b.c % 3) * 5, { on: true, vx: b.face * 1.7 * sp, dir: b.face }]); emit(w, 'fire', cx, b.y); } }
  b.vx = b.dir * vv; moveX(w, b); if (b.x < lo) { b.x = lo; b.dir = 1; } if (b.x + b.w > hi) { b.x = hi - b.w; b.dir = -1; }
  if (every(170)) b.dir = b.face;
  b.vy = Math.min(4.5, b.vy + 0.2); b.g = moveY(w, b) === 1;
  if (b.g && every(b.t === 'bosspotato' ? 105 : 160)) { b.vy = b.t === 'bosspotato' ? -4.4 : -3.6; b.g = false; }
  if (b.t === 'bossmole' && every(80)) { add.push(['rock', cx, b.y + 4, { on: true, vx: b.face * (1 + (b.c % 5) * 0.22) * (0.6 + sp * 0.4), vy: -3.6 }]); emit(w, 'throw', cx, b.y); }
}
function barBalls(e, sp) { const n = (e.n || 5) - (sp < 0.7 ? 1 : 0), out = []; for (let k = 0; k < n; k++) out.push([e.x + 8 + Math.cos(e.a || 0) * k * 9, e.y + 8 + Math.sin(e.a || 0) * k * 9]); return out; }
function collide(w) {
  const p = w.p, sp = DIFF[w.diff].speed;
  for (const e of w.ents) {
    if (e.dead || e.gone || !e.on) continue;
    if (e.t === 'bar') { if (!p.inv && !p.star) for (const [bx, by] of barBalls(e, sp)) if (bx > p.x - 3 && bx < p.x + p.w + 3 && by > p.y - 2 && by < p.y + p.h + 2) { hurt(w); break; } continue; }
    if (e.t === 'cannon' || e.t === 'ball' || !hit(p, e)) continue;
    const cx = e.x + e.w / 2, above = p.vy > 0 && p.y + p.h - p.vy <= e.y + e.h * 0.55 + 2;
    if (ITEMS.has(e.t)) {
      if (e.rise > 6) continue; e.gone = true;
      if (e.t === 'heart') emit(w, 'life', cx, e.y);
      else if (e.t === 'star') { p.star = 600; w.score += 1000; emit(w, 'star', cx, e.y); }
      else { w.score += 1000; emit(w, 'pts', cx, e.y, 1000); emit(w, 'power', cx, e.y); setPower(w, e.t === 'pepper' ? 2 : Math.max(1, p.power)); }
      continue;
    }
    if (e.t === 'spring') { if (p.vy > 0 && p.y + p.h < e.y + 11) { p.y = e.y - p.h; p.vy = -7.6; p.sprung = true; p.ground = false; e.sq = 14; emit(w, 'spring', cx, e.y); } continue; }
    if (e.t === 'bell') { if (w.state === 'play') { w.state = 'bridge'; w.st = 0; p.vx = 0; e.rung = true; emit(w, 'bell', cx, e.y); } continue; }
    if (e.t === 'cage') continue;
    if (e.boss) {
      if (p.star) { hurtBoss(w, e, 2); continue; }
      if (above) { hurtBoss(w, e, 2); p.vy = -5.2; p.sprung = true; p.vx = (p.x + 6 < cx ? -1 : 1) * 1.6; } else if (!e.inv) hurt(w); continue;
    }
    if (ENEMY.has(e.t)) {
      if (e.t === 'mole' && e.up < 5) continue;
      if (e.t === 'shell' && !e.moving) { if (e.safe) continue; e.moving = true; e.dir = p.x + 6 < cx ? 1 : -1; e.safe = 14; e.c = 0; if (above) p.vy = -3; w.score += 400; emit(w, 'kick', cx, e.y); continue; }
      if (p.star) { knock(w, e, p.x + 6 < cx ? 1 : -1); continue; }
      if (above && e.t !== 'hog' && e.t !== 'mole') { stomp(w, e); p.y = Math.min(p.y, e.y - p.h + 6); p.vy = p.held ? -5 : -3.4; p.jumping = true; if (e.t === 'shell') e.safe = 14; continue; }
      if (e.t === 'shell' && e.safe) continue;
      hurt(w); continue;
    }
    if (e.t === 'ember' && !e.j) continue;
    hurt(w);   // 불씨, 돌, 깃털, 불길
  }
}

// ---- 한 걸음 ----
function step(w, i) {
  const p = w.p; w.t++; w.ev.length = 0; w.st++;
  for (const b of w.bumps) b.t++; if (w.bumps.length && w.bumps[0].t > 12) w.bumps.shift();
  switch (w.state) {
    case 'play': {
      stepPlats(w); const y0 = p.y; stepPlayer(w, i); if (w.state === 'play') { hiddenCheck(w, y0); }
      camera(w); stepEnts(w);
      if (w.time && w.state === 'play' && ++w.tc >= 36) { w.tc = 0; w.time--; if (w.time === 60) emit(w, 'hurry'); if (w.time <= 0) { w.time = 0; setPower(w, 0); die(w); } }
      break;
    }
    case 'die': if (w.st > 24) { p.vy += 0.2; p.y += p.vy; } if (w.st === 150) emit(w, 'dead'); break;
    case 'bubble': { stepPlats(w); stepEnts(w); const k = Math.min(1, w.st / 60), s = k * k * (3 - 2 * k); p.x = p.fx + (p.safeX - p.fx) * s; p.y = p.fy + (p.safeY - p.h - p.fy) * s - Math.sin(k * Math.PI) * 50; p.ground = false; camera(w); if (k >= 1) { w.state = 'play'; p.inv = 100; p.vx = p.vy = 0; emit(w, 'pop', p.x + 6, p.y + 8); } break; }
    case 'pipein': p.y += 0.7; if (w.st > 44) { const to = p.warp.to; w.zone = to.zone; p.x = to.x * T + (to.pipe ? 16 - p.w / 2 : 2); p.warp = null; w.st = 0;
        if (to.pipe) { w.state = 'pipeout'; p.fy = to.y * T - p.h; p.y = to.y * T; emit(w, 'zone', p.x, p.y, 'pipe'); } else { w.state = 'play'; p.y = 2 * T; p.vy = 0; emit(w, 'zone', p.x, p.y); } camera(w, true); } break;
    case 'pipeout': p.y -= 0.7; if (p.y <= p.fy) { p.y = p.fy; p.vy = 0; w.state = 'play'; p.inv = Math.max(p.inv, 40); } stepEntsQuiet(w); break;
    case 'flag': {
      const ground = FLOOR * T - 16; w.flagY = Math.min(1, w.st / 50);
      if (w.st < 70) { if (p.y + p.h < ground) p.y = Math.min(ground - p.h, p.y + 2.4); }
      else { p.vx = 1.2; if (w.st === 70) { p.x = w.goal * T + 12; } moveX(w, p); p.vy = Math.min(4, p.vy + 0.3); p.ground = moveY(w, p) === 1; if (p.x + 6 >= (w.goal + 7) * T + 8) { w.state = 'done'; w.st = 0; p.vx = 0; emit(w, 'enter', p.x, p.y); } }
      camera(w); break;
    }
    case 'bridge': {   // 종을 울리면 다리가 무너진다
      const A = w.arena, n = Math.floor(w.st / 4); if (w.st % 4 === 0 && n <= A.n) { setTile(w, A.x + A.n - n, FLOOR, AIR); emit(w, 'crumble', (A.x + A.n - n) * T + 8, FLOOR * T); }
      const b = w.ents.find(e => e.boss && !e.dead); if (b) { if (n > 5) { b.vy += 0.25; b.y += b.vy; if (b.y > H * T) { b.gone = true; w.bossDead = true; emit(w, 'bossdie', b.x, H * T - 20); w.score += 3000; } } }
      p.vy = Math.min(4, p.vy + 0.3); moveY(w, p); w.ents = w.ents.filter(e => !e.gone && !['rock', 'flame', 'feather', 'ember'].includes(e.t));
      if (w.st > 90) { w.state = 'rescue'; w.st = 0; } break;
    }
    case 'rescue': {
      const c = w.ents.find(e => e.t === 'cage'); p.dir = 1; p.vx = 1.3; if (p.x + p.w < c.x - 4) { moveX(w, p); p.run = 30; } else { p.vx = 0; if (!c.open) { c.open = true; w.st = 0; emit(w, 'free', c.x + 14, c.y); } }
      p.vy = Math.min(4, p.vy + 0.3); p.ground = moveY(w, p) === 1; camera(w); if (c.open && w.st > 150) { w.state = 'done'; w.st = 0; emit(w, 'enter', p.x, p.y); } break;
    }
  }
  if (w.state !== 'play' && w.state !== 'die') p.walk = (p.walk || 0) + Math.abs(p.vx); else p.walk = (p.walk || 0) + Math.abs(p.vx);
}
function stepEntsQuiet(w) { const s = w.p.inv; w.p.inv = 9; stepEnts(w); w.p.inv = s; }
function camera(w, snap) {
  const p = w.p, z = zoneOf(w), lo = z.x0 * T, hi = Math.max(lo, z.x1 * T - w.viewW); let tx = p.x + 6 - w.viewW * (p.dir > 0 ? 0.42 : 0.52);
  tx = Math.max(lo, Math.min(hi, tx)); if (snap) w.camX = tx; else { const d = tx - w.camX; w.camX += Math.abs(d) < 0.5 ? d : Math.sign(d) * Math.min(Math.abs(d) * 0.12, 4.5); }
  if (z.x1 * T - lo < w.viewW) w.camX = lo - (w.viewW - (z.x1 * T - lo)) / 2;
}
const E = { T, H, FLOOR, AIR, GROUND, BRICK, QBLOCK, USED, STONE, PIPE, SEMI, LAVA, BRIDGE, COIN, HIDDEN, CEIL, CANNON, DIFF, SIZE, BOSS, solid, tile, create, step, camera, pipeUnder, barBalls, setPower };
if (typeof module !== 'undefined') module.exports = E; else window.Engine = E;
})();
