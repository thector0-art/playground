// 변신 조립: 접힌 부품을 돌리고, 펴고, 늘려서 자리 모양에 맞춘 다음 철컥 끼운다
(() => {
const { T, MAT, ease, clamp, lerp } = RM, PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), $ = id => document.getElementById(id);
const M1 = new T.Matrix4(), M2 = new T.Matrix4(), M3 = new T.Matrix4(), Q1 = new T.Quaternion(), ONE = V(1, 1, 1);

// ================= 부품을 조각으로 나누어 접었다 펴기 =================
// 도형 조각 하나하나가 단단한 채로 움직인다. chain = 접이식 자처럼, pop = 몸통 속에서 튀어나옴
const POP = { head: 1, top: 1 };
class PartView {
  constructor(bot, name, dir) {
    this.name = name; const part = bot.parts[name], inv = new T.Matrix4(); bot.root.updateMatrixWorld(true); inv.copy(part.matrixWorld).invert(); this.root = new T.Group(); this.bits = []; const box = new T.Box3(), v = V();
    const walk = o => { if (o !== part && (o.userData.part || o.userData.skip)) return; if (o.isMesh) { const rel = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), g = o.geometry, p = g.attributes.position; for (const [st, n] of g.userData.prims || [[0, g.index ? g.index.count : p.count]]) {
      const q = new T.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); if (g.index) q.setIndex(g.index); q.setDrawRange(st, n); q.boundingSphere = new T.Sphere(V(), 1e3); const b = new T.Box3(); for (let i = 0; i < n; i += Math.max(1, n >> 7)) b.expandByPoint(v.fromBufferAttribute(p, g.index ? g.index.getX(st + i) : st + i).applyMatrix4(rel));
      const m = new T.Mesh(q, o.material); m.frustumCulled = false; m.matrixAutoUpdate = false; m.castShadow = false; m.renderOrder = o.renderOrder; this.root.add(m); this.bits.push({ m, rel, box: b, c: b.getCenter(V()), size: b.getSize(V()) }); box.union(b); } } o.children.forEach(walk); };
    walk(part); this.box = box; this.size = box.getSize(V()); this.center = box.getCenter(V()); this.kind = POP[name] ? 'pop' : name.slice(0, 5) === 'wheel' ? 'wheel' : 'chain';
    // 긴 쪽이 펴지는 방향. 화면에서 옆으로 접히도록 보는 방향(dir)에 가까운 축을 접는 축으로
    const s = this.size, ax = ['x', 'y', 'z'], long = this.kind === 'wheel' ? 'y' : ax.reduce((a, b) => s[b] > s[a] * 1.04 ? b : a, 'y'), rest = ax.filter(a => a !== long), f = Math.abs(dir[rest[0]]) > Math.abs(dir[rest[1]]) ? rest[0] : rest[1], d = rest.find(a => a !== f);
    Object.assign(this, { long, f, d, sg: Math.abs(box.max[long]) > Math.abs(box.min[long]) ? 1 : -1 }); this.lo = this.sg > 0 ? box.min[long] : box.max[long]; this.len = s[long];
    if (this.kind === 'pop') { const big = this.bits.reduce((a, b) => (b.size.x * b.size.y * b.size.z > a.size.x * a.size.y * a.size.z ? b : a)); this.big = big; const o = this.bits.filter(b => b !== big && b.size.length() < big.size.length() * 1.6).sort((a, b) => a.c.distanceTo(big.c) - b.c.distanceTo(big.c)); o.forEach((b, i) => { b.u = i / Math.max(1, o.length); }); this.bits.forEach(b => { if (b.u === undefined) b.u = -1; }); }
    this.folds(1); this.set(1, 1);
  }
  folds(n) { // 마디 나누기
    this.n = n; if (this.kind === 'pop') return; const at = b => (b.c[this.long] - this.lo) * this.sg / this.len; this.cut = []; const cs = this.bits.map(at).sort((a, b) => a - b);
    for (let k = 1; k <= n; k++) { const want = this.kind === 'wheel' ? .5 : k / (n + 1); let best = want, bd = 9; for (let i = 1; i < cs.length; i++) { const m = (cs[i] + cs[i - 1]) / 2, gap = cs[i] - cs[i - 1], q = Math.abs(m - want) - gap * .8; if (gap > .015 && q < bd && Math.abs(m - want) < .2) { bd = q; best = m; } } this.cut.push(best); }
    this.bits.forEach(b => { const u = at(b); b.s = this.cut.filter(c => u > c + (this.kind === 'wheel' ? .06 : 0)).length; }); const cw = []; for (let k = 0; k <= n; k++) { const w = new T.Box3(); this.bits.forEach(b => { if (b.s === k) w.union(b.box); }); cw.push(w.isEmpty() ? this.box : w); } this.seg = cw;
  }
  // open: 0 접힘 ~ 1 다 펴짐 (여러 마디면 차례로), len: 길이 비율
  set(open, len) {
    this.open = open; this.k = len; const n = this.n, { long, d, f, sg, lo } = this;
    if (this.kind === 'pop') { const c = this.big.c; for (const b of this.bits) { let q = 1; if (b.u >= 0) q = clamp((open * n - Math.floor(b.u * n * .999)) * 1.35 - (b.u * n % 1) * .35); const e = q < 1 ? 1 - Math.pow(1 - q, 3) : 1, s = b.u < 0 ? 1 : lerp(.12, 1, e); M1.makeTranslation(lerp(c.x, b.c.x, e), lerp(c.y, b.c.y, e), lerp(c.z, b.c.z, e)); Q1.setFromAxisAngle(M_AX[Math.abs(b.u) * 97 % 3 | 0], (1 - e) * PI); M2.makeRotationFromQuaternion(Q1).scale(V(s, s, s)); M3.makeTranslation(-b.c.x, -b.c.y, -b.c.z); b.m.matrix.copy(M1).multiply(M2).multiply(M3).multiply(b.rel); b.m.visible = e > .03; } if (len !== 1) this.root.scale.setScalar(len); else this.root.scale.set(1, 1, 1); return; }
    if (this.kind === 'wheel') this.root.scale.setScalar(len); const T0 = [new T.Matrix4()], tele = this.kind === 'wheel' ? 1 : len;
    for (let k = 1; k <= n; k++) {
      const q = clamp(open * n - (k - 1)), e = q < 1 ? 1 - Math.pow(1 - q, 2.4) : 1, h = V(), c = lo + sg * this.cut[k - 1] * this.len, end = k < n ? lo + sg * this.cut[k] * this.len : lo + sg * this.len, w = this.seg[k].getSize(V())[d] / 2, side = k % 2 ? 1 : -1, w0 = Math.max(w, this.seg[k - 1].getSize(V())[d] / 2);
      h[long] = c; h[d] = this.center[d] + side * Math.min(w0 * .8, this.len * (this.kind === 'wheel' ? .5 : .2)); const a = V(); a[f] = 1; const m = T0[k - 1].clone(); const sl = V(); sl[long] = sg * (tele - 1) * Math.abs(end - c); m.multiply(M1.makeTranslation(h.x + sl.x, h.y + sl.y, h.z + sl.z)); m.multiply(M2.makeRotationAxis(a, side * sg * hand(long, d, f) * PI * (1 - e))); m.multiply(M3.makeTranslation(-h.x, -h.y, -h.z)); T0.push(m);
    }
    for (const b of this.bits) { b.m.matrix.multiplyMatrices(T0[b.s], b.rel); b.m.visible = true; }
  }
}
const M_AX = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)];
// 접히는 쪽이 늘 자기 마디 쪽으로 오도록 하는 부호
const hand = (l, d, f) => ({ xyz: 1, yzx: 1, zxy: 1 }[l + d + f] ? 1 : -1);

window.BENCH = G => {
  const { R, env, tween, later, say, burst, SPARK, CONF } = G, S = new T.Scene(), C = new T.PerspectiveCamera(22, 1, .1, 60); S.environment = env; S.environmentIntensity = .95;
  { const l = new T.DirectionalLight(0xfff4e4, 2.5); l.position.set(3, 6, 7); S.add(l, new T.HemisphereLight(0xffffff, 0x8fa3ac, .9)); }
  const DIST = 10, spinner = new T.Group(), viewer = new T.Group(), holder = new T.Group(); S.add(spinner); spinner.add(viewer); viewer.add(holder); C.position.set(0, 0, DIST); C.lookAt(0, 0, 0);
  const boardC = document.createElement('canvas'); boardC.width = boardC.height = 512; const boardT = new T.CanvasTexture(boardC); boardT.colorSpace = T.SRGBColorSpace; const back = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: boardT, toneMapped: false, depthWrite: false })); back.renderOrder = -5; { const z = -6, h = 2 * (DIST - z) * Math.tan(C.fov * PI / 360); back.position.z = z; back.scale.set(h, h, 1); } S.add(back);
  const flat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); let P = null, rect = null, off = [0, 0], offT = [0, 0], open = false, wob = 0;
  // ---------- 화면 자리 ----------
  function layout() {
    const W = innerWidth, H = innerHeight, port = W < H, el = $('bench'); let s, x, y; const bh = H < 480 ? 62 : 84;
    if (port) { s = Math.min(W * .74, H * .38); x = (W - s) / 2; y = H - s - bh - 34; } else { s = Math.min(W * .4, H - bh - 128); x = Math.min(W - s - Math.max(26, W * .045), W - (H < 480 ? 235 : 300) - s / 2); y = Math.max(78, (H - s - bh) / 2 - 2); }
    rect = { x, y, s }; const cx = x + s / 2; el.style.cssText = `left:${cx}px;top:${y - 10}px;--s:${s + 20}px`; $('b-view').style.width = $('b-view').style.height = s + 20 + 'px'; offT = port ? [0, H * .19] : [W * .2, H < 480 ? 0 : H * .02];
  }
  addEventListener('resize', () => { if (open) layout(); });
  // ---------- 자리 그림: 완성된 모양의 그림자를 판에 새긴다 ----------
  function board() {
    const pr = R.getPixelRatio(), px = 360; P.v.set(1, 1); spinner.rotation.z = 0; back.visible = false; S.overrideMaterial = flat; R.setRenderTarget(null); R.setPixelRatio(1); R.setSize(px, px, false); R.setClearColor(0, 0); R.render(S, C); const k = document.createElement('canvas'); k.width = k.height = 512; const q = k.getContext('2d'); q.drawImage(R.domElement, 0, 0, 512, 512); S.overrideMaterial = null; back.visible = true; R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight, false);
    const tint = c => { const t = document.createElement('canvas'); t.width = t.height = 512; const g = t.getContext('2d'); g.drawImage(k, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, 512, 512); return t; };
    const g = boardC.getContext('2d'); g.fillStyle = '#cfe3ea'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#b7d1da'; g.lineWidth = 2; for (let i = 0; i <= 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
    const edge = tint(P.ok ? '#22a565' : '#f2542d'), hole = tint('#5d7f8d'); for (let a = 0; a < 16; a++) g.drawImage(edge, Math.cos(a * PI / 8) * 8, Math.sin(a * PI / 8) * 8); g.drawImage(hole, 0, 0); boardT.needsUpdate = true; P.edge = edge; P.hole = hole;
  }
  // ---------- 부품 올려놓기 ----------
  const VIEW = { head: [.55, .12], top: [2.55, .42], wheel: [1.15, .1], arm: [.5, .06], leg: [.5, .06], wing: [.25, .04], tail: [2.7, .06] };
  function viewOf(name) { if (name.startsWith('wheel') && name.endsWith('L')) return [-1.15, .1]; const k = Object.keys(VIEW).find(q => name.startsWith(q)); return VIEW[k] || [.5, .1]; }
  function partView(name) { const b = G.bot; b.views = b.views || {}; if (!b.views[name]) { const [yaw, pit] = viewOf(name); b.views[name] = new PartView(b, name, V(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit))); } return b.views[name]; }
  function mount(name, folds) {
    holder.clear(); pull.set(0, 0, 0); spinner.position.set(0, 0, 0); spinner.rotation.z = 0; const v = partView(name), [yaw, pit] = viewOf(name); v.folds(folds); v.set(1, 1); v.root.position.copy(v.center).negate(); v.root.quaternion.identity(); v.root.scale.set(1, 1, 1); holder.add(v.root); viewer.rotation.set(pit, -yaw, 0, 'XYZ'); const r = Math.max(v.size.length() * .5, .3); holder.scale.setScalar(DIST * Math.tan(C.fov * PI / 360) * .76 / r); return v;
  }
  const lenK = (n, t) => clamp(1 - (t - n) * .125, .3, 1.35);
  const good = p => (p.turn % p.full === 0 || p.v.kind === 'wheel') && p.open === p.folds && p.len === p.want;
  // 접힌 부품이 판 밖으로 나가지 않게 가운데로 조금 당긴다 (다 맞으면 제자리)
  const pull = V(); function keep() { const v = P.v; pull.set(0, 0, 0); if (v.kind === 'chain') { const q = V(); for (const b of v.bits) pull.add(q.copy(b.c).applyMatrix4(M1.copy(b.rel).invert().premultiply(b.m.matrix)).sub(b.c)); const k = clamp(1 - P.o + Math.abs(1 - P.k) * .6); pull.multiplyScalar(-k * holder.scale.x / v.bits.length).applyQuaternion(viewer.quaternion).applyAxisAngle(M_AX[2], P.a); } }
  const apply = () => { P.v.set(P.o, P.k); keep(); spinner.rotation.z = P.a; if (P.v.kind === 'wheel') { P.v.root.position.copy(P.v.center).multiplyScalar(-P.k); } };
  function info() {
    const e = $('b-info'); e.innerHTML = ''; e.hidden = !P.useLen; if (P.useLen) { const wheel = P.v.kind === 'wheel', row = (t, n, cls) => { const d = document.createElement('div'); d.className = cls; const s = document.createElement('small'); s.textContent = t; d.append(s); for (let i = 0; i < 8; i++) { const q = document.createElement('i'); if (i < n) q.className = 'on'; d.append(q); } const b = document.createElement('b'); b.textContent = n; d.append(b); e.append(d); }; row(wheel ? '필요한 바람' : '자리', P.want, 'w'); row(wheel ? '지금 바람' : '부품', P.len, 'n'); }
    $('b-turn').hidden = !P.useTurn; $('b-open').hidden = !P.folds0; $('b-less').hidden = $('b-more').hidden = !P.useLen; $('b-open').lastChild.textContent = P.open < P.folds ? '펴기' : '접기'; $('b-more').lastChild.textContent = P.v.kind === 'wheel' ? '바람 넣기' : '늘리기'; $('b-less').lastChild.textContent = P.v.kind === 'wheel' ? '바람 빼기' : '줄이기';
  }
  const pulse = id => { ['b-turn', 'b-open', 'b-more', 'b-less', 'b-lock'].forEach(k => $(k).classList.toggle('hint', k === id)); };
  // 무엇이 다른지
  const wrong = () => P.v.kind !== 'wheel' && P.turn % P.full ? 'turn' : P.open !== P.folds ? 'open' : P.len < P.want ? 'more' : P.len > P.want ? 'less' : null;
  const HELP = { turn: ['방향이 달라요! 빙글 돌려 볼까요?', '돌리기를 눌러서 그림자와 똑같이 세워요!'], open: ['아직 접혀 있어요! 쭉 펴 볼까요?', '펴기를 눌러서 끝까지 펴요!'], more: null, less: null };
  function help(k) { const w = P.v.kind === 'wheel', n = Math.abs(P.want - P.len); if (k === 'more') return w ? `바람이 모자라요! ${n}번 더 넣어요!` : `조금 짧아요! ${n}칸 더 늘려요!`; if (k === 'less') return w ? `바람이 너무 많아요! ${n}번 빼 줘요!` : `너무 길어요! ${n}칸 줄여요!`; return HELP[k][P.miss > 1 ? 1 : 0]; }
  function step(k, n = 1) {
    if (!open || !P || P.busy || P.pick) return; const p = P; p.busy = 1; pulse(p.hintK && p.hintK !== k ? p.hintK : null); const a0 = p.a, o0 = p.o, k0 = p.k; let d = .3;
    if (k === 'turn') { p.turn = (p.turn + 1) % p.full; p.tot++; Snd.servo && Snd.servo(); } else if (k === 'open') { p.open = p.open < p.folds ? p.open + 1 : 0; d = .42; Snd.unfold && Snd.unfold(p.open); } else { p.len = clamp(p.len + (k === 'more' ? 1 : -1), 1, 8); Snd.count(p.len); d = .22; }
    const a1 = k === 'turn' ? p.a - PI * 2 / p.full : p.a, o1 = p.open / p.folds, k1 = lenK(p.len, p.want); info();
    tween(d, u => { if (P !== p) return; const e = ease(u); p.a = lerp(a0, a1, e); p.o = lerp(o0, o1, u); p.k = lerp(k0, k1, e); apply(); }, () => { if (P !== p) return; p.busy = 0; if (k !== 'turn') Snd.tap(); if (good(p)) { p.hintK = null; if (p.auto) return lock(); pulse('b-lock'); if (!p.told) { p.told = 1; if (p.first) say('딱 맞아요! 철컥 단추를 눌러요!'); } } else pulse(p.hintK && wrong() === p.hintK ? p.hintK : (p.auto ? 'b-' + wrong() : null)); });
  }
  function lock() {
    if (!open || !P || P.busy || P.pick) return; const p = P;
    if (!good(p)) { p.miss++; G.stat.miss++; const k = wrong(); Snd.no(); Snd.bump(); wob = 1; say('덜컹! ' + help(k)); p.hintK = p.miss > 1 ? k : null; p.hintB = 'b-' + k; pulse(p.miss > 1 ? 'b-' + k : null); p.hintK = p.miss > 1 ? 'b-' + k : null; if (p.miss > 2) later(1.2, () => { if (P === p && !p.busy && wrong() === k) step(k); }); return; }
    p.busy = 1; pulse(null); Snd.good(); const el = $('b-view'); el.classList.add('yes'); later(.28, () => { if (P !== p) return; const done = p.done; close(); el.classList.remove('yes'); done(); });
  }
  // ---------- 가짜 부품 고르기 ----------
  function pick(p) {
    const b = G.bot, pool = Object.keys(b.parts).filter(n => !p.same.includes(n) && !['body', 'rear', 'core', 'plate'].includes(n) && b.parts[n].children.length && n.replace(/[LR]$/, '') !== p.name.replace(/[LR]$/, '')), kinds = new Set([p.name.slice(0, 3)]), dec = []; for (const n of G.shuf(pool)) { if (kinds.has(n.slice(0, 3)) || dec.length === 2) continue; kinds.add(n.slice(0, 3)); dec.push(n); }
    p.pick = 1; $('b-btns').hidden = true; $('b-pick').hidden = false; const box = $('b-pick'); box.innerHTML = '';
    G.shuf([p.name, ...dec]).forEach(n => { const v = mount(n, 1); v.set(n === p.name ? .35 : .35, .8); const c = snap(); const q = document.createElement('button'); q.className = 'item'; q.append(c); q.setAttribute('aria-label', '접힌 부품'); q.onclick = () => { if (!open || P !== p || p.busy) return; Snd.unlock(); if (n === p.name) { Snd.clank(); p.pick = 0; box.hidden = true; $('b-btns').hidden = false; place(p); say(p.say); return; }
      G.stat.miss++; p.busy = 1; Snd.no(); q.classList.add('used'); say('가짜 부품이에요! 펴 보니 모양이 달라요. 그림자를 잘 봐요!'); const w = mount(n, 1); tween(.9, u => { if (P === p) w.set(u, 1); }, () => { }); later(1.9, () => { if (P !== p) return; p.busy = 0; holder.clear(); }); }; box.append(q); }); holder.clear();
  }
  function snap() { const pr = R.getPixelRatio(); back.visible = false; R.setPixelRatio(1); R.setSize(200, 200, false); R.setClearColor(0, 0); R.render(S, C); const k = document.createElement('canvas'); k.width = k.height = 200; k.getContext('2d').drawImage(R.domElement, 0, 0); back.visible = true; R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight, false); return k; }
  function place(p) { p.v = mount(p.name, p.folds); p.o = p.folds0 ? p.open / p.folds : 1; p.k = lenK(p.len, p.want); p.a = -p.turn * PI * 2 / p.full; apply(); info(); pulse(p.auto ? 'b-' + wrong() : null); }
  // ---------- 문제 하나 열기 ----------
  // o: {name, same, label, easy, lv, i(몇 번째), done}
  function start(o) {
    const { lv, easy, i } = o, wheel = o.name.startsWith('wheel'), pop = POP[o.name], p = { ...o, miss: 0, tot: 0, auto: easy, full: !easy && lv >= 3 && !wheel ? 8 : 4, first: o.first }; open = true;
    p.v = mount(o.name, 1); const chain = p.v.kind === 'chain'; let folds = easy ? 1 : lv < 1 ? 1 : lv < 3 ? (chain ? 2 : 1 + i % 2) : chain ? 3 : 2; if (wheel) folds = 1; p.folds = folds; p.useTurn = !wheel && (!easy || i % 2 === 0); p.folds0 = !easy || i % 2 === 1 || wheel; p.useLen = !easy && (wheel || (chain && lv >= 1)); p.turn = p.useTurn ? (p.full === 8 ? G.ri(2, 7) : G.ri(1, 3)) : 0; p.open = p.folds0 ? 0 : folds; p.want = G.ri(4, 6); p.len = p.useLen ? (Math.random() < .25 && !wheel ? p.want + G.ri(1, 2) : p.want - G.ri(2, 3)) : p.want; P = p; p.v = mount(o.name, folds); layout(); board();
    $('bench').hidden = false; $('b-btns').hidden = false; $('b-pick').hidden = true; $('b-lock').hidden = !!easy; const dn = p.want - p.len;
    p.say = wheel ? (easy ? '접힌 바퀴예요! 펴기를 눌러요!' : `반으로 접힌 바퀴를 펴요! 바람은 ${p.want}번이 필요해요!`) : easy ? (p.useTurn ? `${o.label}예요! 돌려서 그림자와 맞춰요!` : `접힌 ${o.label}예요! 펴기를 눌러요!`) : p.useLen ? `${o.label} 자리는 ${p.want}칸이에요! 부품은 ${p.len}칸, 몇 칸을 ${dn > 0 ? '늘릴까요' : '줄일까요'}?` : `접힌 ${o.label}예요! 돌리고 펴서 그림자와 맞춰요!`; p.say = p.say.replace(/([가-힣])예요!/g, (m, c) => (c.charCodeAt(0) - 0xac00) % 28 ? c + '이에요!' : m);
    if (o.decoy) { pick(p); say(`${o.label} 자리예요! 이 그림자가 되는 부품은 무엇일까요?`.replace(/([가-힣]) 자리예요/, '$1 자리예요')); } else { place(p); say(p.say); }
  }
  function close() { open = false; $('bench').hidden = true; P = null; offT = [0, 0]; pulse(null); }
  // ---------- 접힌 채 날아가 자리에서 변신하며 끼워지기 ----------
  function dockPart(name, from, done, folds) {
    const b = G.bot, part = b.parts[name], v = partView(name); v.folds(folds || (v.kind === 'chain' ? 2 : v.kind === 'pop' ? 2 : 1)); const w = new T.Group(), par = part.parent; b.root.updateMatrixWorld(true); G.scene.add(w); w.add(v.root); v.root.position.set(0, 0, 0); v.root.scale.set(1, 1, 1); v.root.quaternion.identity(); const tp = V(), tq = new T.Quaternion(), ts = V(); const target = () => { par.updateWorldMatrix(true, false); part.updateMatrix(); M1.multiplyMatrices(par.matrixWorld, part.matrix).decompose(tp, tq, ts); }; target();
    const cen = v.center.clone().applyQuaternion(tq).multiply(ts).add(tp), n = cen.clone().project(G.cam), src = from ? V(from[0] / innerWidth * 2 - 1, 1 - from[1] / innerHeight * 2, n.z).unproject(G.cam).add(tp).sub(cen) : V(tp.x, tp.y - 3, tp.z + 3), q0 = new T.Quaternion().setFromEuler(new T.Euler(1.1, 2.2, .5)); v.set(0, .5);
    tween(.42, u => { target(); const e = ease(u); w.position.lerpVectors(src, tp, e); w.position.y += Math.sin(u * PI) * .8; w.quaternion.copy(tq).multiply(new T.Quaternion().slerpQuaternions(q0, new T.Quaternion(), e)); w.scale.copy(ts); }, () => {
      Snd.clank(0, .8); burst(cen, 12, SPARK, 4, 1, .8, .5); const N = v.n; let last = -1; tween(.34 + N * .2, u => { target(); w.position.copy(tp); w.quaternion.copy(tq); w.scale.copy(ts); const o = clamp(u * 1.12), st = Math.floor(o * N); v.set(o, v.kind === 'chain' ? lerp(.5, 1, ease(u)) : 1); if (st !== last) { last = st; if (st) Snd.clank(0, .9 + st * .12); } }, () => { G.scene.remove(w); v.set(1, 1); G.setPart(name, true); G.unghost(name); Snd.clank(0, 1.1); burst(cen, 26, SPARK, 6, 2, .9, .6); G.kick(.16); done && done(); });
    });
  }
  const mid = () => rect ? [rect.x + rect.s / 2, rect.y + rect.s / 2] : null;
  // ---------- 단추 ----------
  [['b-turn', 'turn'], ['b-open', 'open'], ['b-less', 'less'], ['b-more', 'more']].forEach(([id, k]) => $(id).addEventListener('click', () => { Snd.unlock(); step(k); })); $('b-lock').addEventListener('click', () => { Snd.unlock(); lock(); });
  { let s = null; const v = $('b-view'); v.addEventListener('pointerdown', e => { Snd.unlock(); s = [e.clientX, e.clientY]; try { v.setPointerCapture(e.pointerId); } catch (x) { /* 괜찮음 */ } }); v.addEventListener('pointerup', e => { if (!s) return; const d = Math.hypot(e.clientX - s[0], e.clientY - s[1]); s = null; if (!P || P.pick) return; if (d < 14) { if (P.useTurn) step('turn'); else if (P.folds0) step('open'); } else if (d > rect.s * .45 && !P.auto) lock(); }); v.addEventListener('pointercancel', () => { s = null; }); }
  // ---------- 그리기 ----------
  function camera(dt) { const f = dt ? 1 - Math.exp(-dt * 6) : 1; if (!open && G.mode !== 'fix' && G.mode !== 'name') offT = [0, 0]; for (let i = 0; i < 2; i++) off[i] = lerp(off[i], offT[i], f); const W = innerWidth, H = innerHeight; if (Math.abs(off[0]) + Math.abs(off[1]) > .5) G.cam.setViewOffset(W, H, off[0], off[1], W, H); else if (G.cam.view && G.cam.view.enabled) G.cam.clearViewOffset(); }
  function draw(dt) {
    if (!open || !rect) return; wob = Math.max(0, wob - dt * 2.4); spinner.position.set(pull.x + Math.sin(wob * 26) * wob * .22, pull.y, 0); const { x, y, s } = rect, H = innerHeight, ac = R.autoClear; R.autoClear = false; R.setScissorTest(true); R.setScissor(x, H - y - s, s, s); R.setViewport(x, H - y - s, s, s); R.clearDepth(); R.render(S, C); R.setScissorTest(false); R.setViewport(0, 0, innerWidth, H); R.autoClear = ac;
  }
  return { start, close, dockPart, partView, PartView, draw, camera, mid, layout, shift: v => { offT = v; }, get open() { return open; }, get P() { return P; }, step, lock, good: () => P && good(P), wrong: () => P && wrong() };
};
})();
