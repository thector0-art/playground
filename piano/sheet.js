// 피아노 타자 극장: 악보 보기. 진짜 피아노 위에 태블릿을 세워 두고 보며 쳐요. (악보 그리기: vexflow.js)
window.Sheet = (() => {
  'use strict';
  const S = window.Sound, NS = 'http://www.w3.org/2000/svg', el = document.querySelector('#sheet'), SOL = { C: '도', D: '레', E: '미', F: '파', G: '솔', A: '라', B: '시' }, PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const mark = a => a === '#' ? '♯' : a === 'b' ? '♭' : '', LEN = [[4, 'w'], [3, 'hd'], [2, 'h'], [1.5, 'qd'], [1, 'q'], [.75, '8d'], [.5, '8'], [.25, '16']];
  let song = null, bars = [], notes = [], lines = [], chords = [], opt, back = null, st = null, raf = 0, at = 0, lock = null, scale = 1.5, chordSpots = [];

  // 악보 글을 음이름 그대로 읽어요 (파♯과 솔♭을 구별해야 악보를 그릴 수 있어요)
  function read(s) {
    let oct = 4, dur = 1, t = 0; const pick = /^-/.test(s.c);
    return s.m.split('|').map((b, i) => { const t0 = t, ns = b.trim().split(/\s+/).map(tok => { const [ps, d] = tok.split(':'); if (d) dur = +d; const keys = ps === 'R' ? [] : ps.split('+').map(x => { const k = /^([A-G])([#b]?)(\d?)$/.exec(x); if (k[3]) oct = +k[3]; return { l: k[1], a: k[2], o: oct, m: 12 * (oct + 1) + PC[k[1]] + (k[2] === '#' ? 1 : k[2] === 'b' ? -1 : 0) }; }), n = { t, d: dur, keys }; t += dur; return n; }); return { t: t0, d: t - t0, off: i === 0 && pick ? s.bar - (t - t0) : 0, ns }; });
  }
  const tsOf = s => s.ts || { 4: '4/4', 3: '3/4', 2: '2/4', 1.5: '3/8', 4.5: '9/8' }[s.bar], comp = s => tsOf(s).endsWith('/8'), beatOf = s => tsOf(s) === '3/8' ? .5 : comp(s) ? 1.5 : 1;
  const cut = (d, c) => { const o = []; while (d > .01) { const x = LEN.find(([v]) => v <= d + .001 && !(c && (v === 2 && d > 2.01 || v === 4))); o.push(x); d -= x[0]; } return o; };
  const txt = (svg, s, x, y, px, fill, anchor = 'middle') => { const e = document.createElementNS(NS, 'text'); e.textContent = s; for (const [k, v] of Object.entries({ x, y, fill, 'text-anchor': anchor, 'font-size': px, 'font-family': "Jua, 'Noto Sans KR', sans-serif", stroke: 'none' })) e.setAttribute(k, v); svg.appendChild(e); return e; };

  function build() {
    const V = window.Vex.Flow, paper = el.querySelector('#paper'); paper.innerHTML = ''; notes = []; lines = []; chordSpots = [];
    const W = (paper.clientWidth - 24) / scale, key = song.key || 'C', ts = tsOf(song), grp = tsOf(song) === '3/8' || comp(song) ? 1.5 : 1, L = 10, R = W - 10;
    let carry = null; const made = bars.map(b => {
      const vs = [], ties = [], groups = []; let g = null, gi = -1;
      for (const n of b.ns) {
        let prev = n.tie ? carry : null, t = n.t; n.v = []; for (const [v, code] of cut(n.d, comp(song))) {
          const rest = !n.keys.length, sorted = [...n.keys].sort((a, c) => a.m - c.m), x = new V.StaveNote({ clef: 'treble', keys: rest ? ['b/4'] : sorted.map(k => `${k.l.toLowerCase()}${k.a}/${k.o}`), duration: code.replace('d', '') + (code.endsWith('d') ? 'd' : '') + (rest ? 'r' : ''), auto_stem: true });
          if (code.endsWith('d')) V.Dot.buildAndAttach([x], { all: true });
          const q = Math.floor((t - b.t + b.off + 1e-6) / grp); if (!rest && v < 1) { if (g && gi === q) g.push(x); else { g = [x]; gi = q; groups.push(g); } } else g = null;
          if (prev) ties.push([prev, x, prev === carry]); prev = x; vs.push(x); n.v.push(x); t += v;
        }
        carry = n.keys.length ? prev : null;
      }
      const voice = new V.Voice({ num_beats: 4, beat_value: 4 }).setMode(V.Voice.Mode.SOFT).addTickables(vs); V.Accidental.applyAccidentals([voice], key);
      const beams = groups.filter(x => x.length > 1).map(x => new V.Beam(x, true)), f = new V.Formatter().joinVoices([voice]), min = f.preCalculateMinTotalWidth([voice]);
      return { b, voice, ties, beams, f, need: Math.max(min * 1.15 + 26, vs.length * (opt.sol ? 25 : 21) + 24, 74) };
    });
    // 줄 나누기: 들어가는 만큼 넣고, 줄마다 고르게 펴요
    const rows = []; let row = null, used = 0; made.forEach((m, i) => { const head = rows.length ? 52 : 86; if (!row || used + m.need > R - L - (rows.length > 1 ? 52 : head) || row.length >= 4 + (bars[1] && bars[0].d < bars[1].d && rows.length === 1 ? 1 : 0)) { row = []; rows.push(row); used = 0; } row.push(m); used += m.need; });
    const RH = 146 - (opt.sol ? 0 : 14), TOP = 64, H = TOP + rows.length * RH + 10, r = new V.Renderer(paper, V.Renderer.Backends.SVG); r.resize(W * scale, H * scale); const cx = r.getContext(); cx.scale(scale, scale); const svg = paper.querySelector('svg');
    const cur = document.createElementNS(NS, 'rect'); cur.id = 'cur'; for (const [k, v] of Object.entries({ rx: 7, fill: '#f0b13e', opacity: .5, width: 0, height: 0, stroke: 'none' })) cur.setAttribute(k, v); svg.appendChild(cur);
    txt(svg, song.t, W / 2, 28, 24, '#1d2f33'); txt(svg, song.by, R, 48, 12, '#56676a', 'end');
    rows.forEach((rw, ri) => {
      const y = TOP + ri * RH, head = ri ? (key === 'C' ? 40 : 52) : (key === 'C' ? 70 : 82), sum = rw.reduce((a, m) => a + m.need, 0), last = ri === rows.length - 1, full = R - L - head, k = last ? Math.min(full / sum, 1.45) : full / sum; let x = L; lines.push({ y: y * scale, h: RH * scale });
      rw.forEach((m, i) => {
        const w = m.need * k + (i ? 0 : head), sv = new V.Stave(x, y, w, { space_above_staff_ln: 4 }); if (!i) { sv.addClef('treble').addKeySignature(key); if (!ri) sv.addTimeSignature(ts); } if (last && i === rw.length - 1) sv.setEndBarType(V.Barline.type.END); sv.setContext(cx).draw();
        m.f.format([m.voice], sv.getNoteEndX() - sv.getNoteStartX() - 16); m.voice.draw(cx, sv); m.beams.forEach(b => b.setContext(cx).draw()); m.ties.forEach(([a, b, far]) => { const z = a.keys.map((_, j) => j), one = (f, l) => new V.StaveTie({ first_note: f, last_note: l, first_indices: z, last_indices: z }).setContext(cx).draw(); if (far && !i) { one(a, null); one(null, b); } else one(a, b); });
        const t0 = sv.getYForLine(0), b0 = sv.getYForLine(4);
        for (const n of m.b.ns) { const v = n.v[0], nx = v.getAbsoluteX() + 6; const z = { t: n.t, d: n.d, keys: n.keys, tie: n.tie, x: nx, y: t0 - 14, h: b0 - t0 + (opt.sol ? 60 : 40), line: ri, bar: m.b }; notes.push(z); if (opt.sol && n.keys.length && !n.tie) { const q = n.keys.reduce((a, c) => c.m > a.m ? c : a); txt(svg, SOL[q.l] + mark(q.a), nx, b0 + 42, 13, '#1f6f6c'); } }
        chordSpots.push({ m, sv, t0 }); x += w;
      });
    });
    if (opt.ch) for (const c of chords) { const spot = chordSpots.find(z => c.t >= z.m.b.t - 1e-6 && c.t < z.m.b.t + z.m.b.d - 1e-6); if (!spot) continue; const ns = notes.filter(n => n.bar === spot.m.b), a = [...ns].reverse().find(n => n.t <= c.t + 1e-6) || ns[0], b = ns.find(n => n.t > c.t + 1e-6), f = (c.t - a.t) / a.d, end = b ? b.x : spot.sv.getNoteEndX(), nm = c.name.replace('A#', 'B♭').replace('G#', song.id === 'o_star' ? 'A♭' : 'G♯').replace('#', '♯'); txt(svg, nm, a.x + (end - a.x) * f, spot.t0 - 25, 15, '#a43431'); }
    moveTo(at, false);
  }
  const noteAt = t => { let i = notes.findIndex(n => t < n.t + n.d - 1e-4); return i < 0 ? notes.length - 1 : i; };
  function moveTo(i, smooth = true) {
    at = Math.max(0, Math.min(notes.length - 1, i)); const n = notes[at], c = el.querySelector('#cur'); if (!n || !c) return; const w = 26; c.setAttribute('x', n.x - w / 2); c.setAttribute('y', n.y); c.setAttribute('width', w); c.setAttribute('height', n.h);
    const box = el.querySelector('#paperbox'), ln = lines[n.line], y = ln.y + 12; if (moveTo.line !== n.line || !smooth) { moveTo.line = n.line; box.scrollTo({ top: n.line ? y - Math.max(8, Math.min(ln.h * .8, box.clientHeight - ln.h * 1.6)) : 0, behavior: smooth ? 'smooth' : 'auto' }); }
    keyStrip(n.keys.map(k => k.m));
  }
  // 아래 작은 건반: 지금 음이 진짜 피아노의 어디인지 알려 줘요
  const isB = m => [1, 3, 6, 8, 10].includes(m % 12);
  function keyStrip(on) {
    const all = notes.flatMap(n => n.keys.map(k => k.m)); let lo = Math.min(60, ...all), hi = Math.max(72, ...all); while (lo % 12 !== 0 && lo % 12 !== 5) lo--; while (hi % 12 !== 4 && hi % 12 !== 11) hi++;
    const ws = []; for (let m = lo; m <= hi; m++) if (!isB(m)) ws.push(m); const w = 100 / ws.length; el.querySelector('#strip').innerHTML = ws.map((m, i) => `<i class="${on.includes(m) ? 'on' : ''}" style="left:${i * w}%;width:${w}%">${m === 60 ? `<s${i ? '' : ' style="left:2px;transform:none"'}>가운데 도</s>` : ''}</i>`).join('') + ws.map((m, i) => isB(m + 1) && m + 1 < hi ? `<b class="${on.includes(m + 1) ? 'on' : ''}" style="left:${(i + .68) * w}%;width:${w * .64}%"></b>` : '').join('');
  }

  // 들어 보기 / 반주에 맞춰 치기
  function stop() { cancelAnimationFrame(raf); if (st) S.hush(); st = null; buttons(); }
  function buttons() { const l = el.querySelector('#s-listen'), p = el.querySelector('#s-with'); if (!l) return; l.textContent = st && st.kind === 'listen' ? '⏹ 멈추기' : '👂 들어 보기'; p.textContent = st && st.kind === 'with' ? '⏹ 멈추기' : '🎹 반주에 맞춰 치기'; const c = el.querySelector('#s-count'); c.hidden = true; }
  function play(kind) {
    if (st && st.kind === kind) return stop(); if (st) stop(); S.init(); if (at >= notes.length - 1) moveTo(0);
    const from = notes[at].bar.t, spb = 60 / (song.bpm * opt.speed), beat = beatOf(song), bar = song.bar, end = bars[bars.length - 1].t + bars[bars.length - 1].d, off = bars[0].off, lead = kind === 'with' ? bar * (bar < 3 ? 2 : 1) + (from === 0 ? off : 0) : .3 / spb;
    const ev = [...(song.back || S.backing(chords, song.st, bar)).map(e => ({ ...e, d: (e.d || 0) * spb })), ...(kind === 'listen' ? notes.filter(n => n.keys.length && !n.tie).map(n => { let d = n.d; for (let j = notes.indexOf(n) + 1; notes[j] && notes[j].tie; j++) d += notes[j].d; return { t: n.t, k: 'p', p: n.keys.map(k => k.m), d: d * spb, v: .85 }; }) : [])];
    if (kind === 'with') for (let t = from - lead; t < end - 1e-6; t += beat) { const inBar = ((t + off) % bar + bar) % bar; ev.push({ t, k: 'tick', hi: inBar < .01 || bar - inBar < .01, soft: t >= from }); }
    st = { kind, ev: ev.filter(e => e.k === 'tick' || e.t >= from - 1e-6).sort((a, b) => a.t - b.t), i: 0, pos: from - lead - .1 / spb, end, from, spb, beat, last: 0 }; buttons(); raf = requestAnimationFrame(loop);
  }
  function loop(ts) {
    if (!st) return; raf = requestAnimationFrame(loop); const dt = st.last ? Math.min(.1, (ts - st.last) / 1000) : 0; st.last = ts; st.pos += dt / st.spb; const now = S.now();
    while (st.i < st.ev.length && st.ev[st.i].t <= st.pos + .1 / st.spb) { const e = st.ev[st.i++], w = now + Math.max(0, (e.t - st.pos) * st.spb); e.k === 'tick' ? S.tick(w, e.hi) : S.play(e, w); }
    const c = el.querySelector('#s-count'); if (st.kind === 'with' && st.pos < st.from) { c.hidden = false; c.textContent = Math.max(1, Math.ceil((st.from - st.pos) / st.beat - 1e-3)); } else c.hidden = true;
    if (st.pos >= st.from) { const i = noteAt(st.pos); if (i !== at) moveTo(i); } if (st.pos > st.end + .8) { stop(); moveTo(0); }
  }

  const keep = async () => { try { lock = await navigator.wakeLock.request('screen'); } catch (e) {} };
  function open(s, o, onBack) {
    song = s; opt = o; back = onBack; at = 0; moveTo.line = -1; bars = s.bars ? s.bars.map(b => ({ ...b, ns: b.ns.map(n => ({ ...n })) })) : read(s); chords = s.bars ? [] : window.parseSong({ ...s, rep: 1 }).chords; el.hidden = false;
    el.innerHTML = `<header><button class="btn" id="s-out">← 나가기</button><button class="btn go" id="s-listen"></button><button class="btn go" id="s-with"></button><span class="sp"><button class="btn" id="s-slow" aria-label="느리게">−</button><output id="s-sp"></output><button class="btn" id="s-fast" aria-label="빠르게">+</button></span><button class="btn" id="s-sol" aria-pressed="${opt.sol}">도레미</button><button class="btn" id="s-ch" aria-pressed="${opt.ch}">화음</button><button class="btn" id="s-big">크기</button></header><div id="paperbox"><div id="paper"></div></div><div id="strip" aria-hidden="true"></div><div id="s-count" hidden></div>`;
    const q = x => el.querySelector(x), sp = d => { opt.speed = Math.round(Math.min(1.3, Math.max(.4, opt.speed + d)) * 10) / 10; q('#s-sp').textContent = '빠르기 ' + Math.round(opt.speed * 100) + '%'; if (d) { const k = st && st.kind; if (k) { stop(); play(k); } opt.save(); } }, SZ = [1.15, 1.45, 1.8], size = () => { scale = SZ[opt.size] * Math.min(1, Math.max(.62, innerWidth / 1100)); };
    sp(0); size(); buttons(); build(); if (document.fonts) document.fonts.ready.then(() => !el.hidden && song === s && !st && build());
    q('#s-out').onclick = close; q('#s-listen').onclick = () => play('listen'); q('#s-with').onclick = () => play('with'); q('#s-slow').onclick = () => sp(-.1); q('#s-fast').onclick = () => sp(.1);
    q('#s-sol').onclick = e => { opt.sol = !opt.sol; e.target.setAttribute('aria-pressed', opt.sol); opt.save(); build(); }; q('#s-ch').onclick = e => { opt.ch = !opt.ch; e.target.setAttribute('aria-pressed', opt.ch); opt.save(); build(); }; q('#s-big').onclick = () => { opt.size = (opt.size + 1) % 3; size(); opt.save(); build(); };
    q('#paper').onclick = e => { const b = q('#paper svg').getBoundingClientRect(), x = (e.clientX - b.left) / scale, y = (e.clientY - b.top) / scale; let best = -1, d = 40; notes.forEach((n, i) => { if (y < n.y - 30 || y > n.y + n.h + 10) return; const z = Math.abs(n.x - x); if (z < d) { d = z; best = i; } }); if (best < 0) return; const k = st && st.kind; if (k) stop(); moveTo(best); if (k) play(k); else { S.init(); notes[best].keys.forEach(z => S.piano(z.m, 0, .8, 1)); } };
    keep();
  }
  function close() { stop(); el.hidden = true; el.innerHTML = ''; if (lock) { lock.release().catch(() => {}); lock = null; } const f = back; back = null; song = null; if (f) f(); }
  let rz = 0; addEventListener('resize', () => { if (el.hidden) return; clearTimeout(rz); rz = setTimeout(() => { if (!el.hidden) { scale = [1.15, 1.45, 1.8][opt.size] * Math.min(1, Math.max(.62, innerWidth / 1100)); build(); } }, 200); });
  document.addEventListener('visibilitychange', () => { if (el.hidden) return; if (document.hidden) stop(); else keep(); });
  addEventListener('keydown', e => { if (el.hidden) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (st) stop(); moveTo(at + (e.key === 'ArrowRight' ? 1 : -1)); } });
  return { open, close, get notes() { return notes; }, get at() { return at; }, get st() { return st; }, read, cut, tsOf };
})();
