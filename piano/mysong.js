// 피아노 타자 극장: 내 음원. 고른 파일(MIDI, MP3 등)은 이 기기 안에서만 읽고 저장해요. 밖으로 보내는 코드는 없어요.
window.MySongs = (() => {
  'use strict';
  const list = []; let dbp = null;
  const idb = () => dbp || (dbp = new Promise((ok, no) => { try { const r = indexedDB.open('piano-my', 1); r.onupgradeneeded = () => r.result.createObjectStore('songs', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }));
  const tx = async (mode, f) => { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction('songs', mode), r = f(t.objectStore('songs')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); };
  let kept = true; const put = async x => { try { await tx('readwrite', s => s.put({ id: x.id, name: x.name, kind: x.kind, data: x.data, part: x.part, an: x.an })); } catch (e) { kept = false; } };

  // ───── MIDI
  function parseMidi(buf) {
    const u = new Uint8Array(buf); let p = 0; const txt = n => { let s = ''; while (n--) s += String.fromCharCode(u[p++]); return s; }, num = n => { let v = 0; while (n--) v = v * 256 + u[p++]; return v; }, vl = () => { let v = 0, b; do { b = u[p++]; v = v * 128 + (b & 127); } while (b & 128 && p < u.length); return v; };
    if (txt(4) === 'RIFF') { p = 0; const i = [...u.slice(0, 64)].findIndex((_, i) => String.fromCharCode(...u.slice(i, i + 4)) === 'MThd'); if (i < 0) throw Error('midi'); p = i + 4; } else if (String.fromCharCode(...u.slice(0, 4)) !== 'MThd') throw Error('midi');
    const hl = num(4), end = p + hl; num(2); num(2); const div = num(2); p = end; if (div & 0x8000) throw Error('smpte');
    const parts = new Map(), tempos = []; let sig = null, last = 0, tr = 0; const dec = b => { try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { try { return new TextDecoder('euc-kr').decode(b); } catch (e2) { return ''; } } };
    while (p + 8 <= u.length) {
      const id = txt(4), len = num(4), stop = Math.min(u.length, p + len); if (id !== 'MTrk') { p = stop; continue; } let t = 0, run = 0, name = ''; const on = new Map(), mine = []; tr++;
      while (p < stop) {
        t += vl(); let b = u[p]; if (b & 128) p++; else b = run; const beat = t / div;
        if (b === 0xff) { const k = u[p++], n = vl(), d = u.slice(p, p + n); p += n; if (k === 3) name = dec(d).trim(); else if (k === 0x51) tempos.push({ t: beat, bpm: 6e7 / ((d[0] << 16) + (d[1] << 8) + d[2]) }); else if (k === 0x58 && !sig) sig = [d[0], 2 ** d[1]]; else if (k === 0x2f) break; }
        else if (b === 0xf0 || b === 0xf7) p += vl();
        else { run = b; const h = b >> 4, ch = b & 15, x = u[p++], y = h === 12 || h === 13 ? 0 : u[p++]; if (h === 9 && y) { const k = ch * 128 + x; off(k, beat); on.set(k, { t: beat, v: y }); } else if (h === 8 || h === 9) off(ch * 128 + x, beat); }
      }
      for (const k of [...on.keys()]) off(k, t / div); p = stop;
      for (const x of mine) x.name = name;
      function off(k, beat) { const n = on.get(k); if (!n) return; on.delete(k); const ch = k >> 7, key = tr + ':' + ch; if (!parts.has(key)) { parts.set(key, { key, ch, notes: [] }); mine.push(parts.get(key)); } parts.get(key).notes.push({ t: n.t, d: Math.max(.05, beat - n.t), m: k & 127, v: n.v / 127 }); last = Math.max(last, beat); }
    }
    // 가장 오래 쓰인 빠르기 하나로 연주해요
    tempos.sort((a, b) => a.t - b.t); const w = new Map(); if (!tempos.length || tempos[0].t > 0) tempos.unshift({ t: 0, bpm: 120 }); tempos.forEach((x, i) => { const d = (i + 1 < tempos.length ? tempos[i + 1].t : last) - x.t, k = Math.round(x.bpm); w.set(k, (w.get(k) || 0) + Math.max(0, d)); });
    const bpm = [...w].sort((a, b) => b[1] - a[1])[0][0]; return { parts: [...parts.values()].map(x => ({ ...x, notes: x.notes.sort((a, b) => a.t - b.t || b.m - a.m) })), bpm: Math.min(240, Math.max(40, bpm)), sig: sig || [4, 4], last };
  }
  const isMel = x => x.ch !== 9 && x.notes.length > 3;
  function score(x, last) {
    let mono = 0, sum = 0; const ns = x.notes, bars = new Set(); ns.forEach((n, i) => { if (!ns[i + 1] || ns[i + 1].t > n.t + n.d * .5) mono++; sum += n.m; bars.add(Math.floor(n.t / 4)); }); const avg = sum / ns.length;
    return (/mel|vocal|vox|voice|lead|sing|보컬|멜로디|노래|가락/i.test(x.name || '') ? 60 : 0) + mono / ns.length * 40 + bars.size / Math.max(1, last / 4) * 45 - Math.abs(avg - 71) * 1.6 - (ns.length < 12 ? 40 : 0);
  }
  const WH = [0, 2, 4, 5, 7, 9, 11], SP = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
  function midiSong(x) {
    const M = x.midi || (x.midi = parseMidi(x.data)), mel = M.parts.filter(isMel).sort((a, b) => score(b, M.last) - score(a, M.last)); if (!mel.length) throw Error('empty'); const pick = mel.find(z => z.key === x.part) || mel[0]; x.part = pick.key; x.parts = mel.map(z => ({ key: z.key, name: z.name || '', n: z.notes.length }));
    // 흰건반을 가장 많이 쓰는 조로 옮겨요 (아이들이 치기 쉽게)
    const hist = Array(12).fill(0); for (const z of M.parts) if (z.ch !== 9) for (const n of z.notes) hist[n.m % 12] += Math.min(2, n.d) * (z === pick ? 3 : 1); let sh = 0, best = -1; for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6]) { const s = hist.reduce((a, v, i) => a + (WH.includes((i + k + 12) % 12) ? v : 0), 0); if (s > best + 1e-6) { best = s; sh = k; } }
    // 가락: 같은 때 울리는 음은 맨 위 하나만, 16분음표 자리에 맞춰요
    const at = new Map(); for (const n of pick.notes) { const q = Math.round(n.t * 4) / 4, o = at.get(q); if (!o || n.m > o.m) at.set(q, { t: q, d: n.d, m: n.m }); } const line = [...at.values()].sort((a, b) => a.t - b.t); const med = [...line].map(n => n.m + sh).sort((a, b) => a - b)[line.length >> 1], oct = Math.round((71 - med) / 12) * 12;
    line.forEach((n, i) => { const nx = line[i + 1]; let d = Math.max(.25, Math.round(n.d * 4) / 4); if (nx) { const g = nx.t - n.t; if (d > g || g - d <= .25) d = g; } n.d = Math.min(d, 8); n.m += sh + oct; while (n.m > 88) n.m -= 12; while (n.m < 52) n.m += 12; });
    const [a, b] = M.sig, ok = { '4/4': 4, '3/4': 3, '2/4': 2, '3/8': 1.5, '6/8': 3, '9/8': 4.5, '2/2': 4 }, ts0 = a + '/' + b, bar = ok[ts0] || 4, ts = ts0 === '2/2' || !ok[ts0] ? '4/4' : ts0, zero = Math.floor(line[0].t / bar + 1e-6) * bar; line.forEach(n => { n.t -= zero; });
    // 반주: 나머지 파트. 한꺼번에 울리는 음이 너무 많으면 줄여요
    const back = [], cnt = new Map(); for (const z of M.parts) if (z !== pick) for (const n of z.notes) { const t = n.t - zero; if (t < -.01) continue; if (z.ch === 9) { const k = [35, 36].includes(n.m) ? 'kick' : [38, 39, 40].includes(n.m) ? 'snare' : [42, 44, 46].includes(n.m) ? 'hat' : null; if (k) back.push({ t, k, d: .2 }); continue; } const q = Math.round(t * 8), c = cnt.get(q) || 0; if (c > 5) continue; cnt.set(q, c + 1); back.push({ t: Math.max(0, t), k: 'p', p: [n.m + sh], d: Math.min(4, n.d), v: .12 + n.v * .22 }); } back.sort((p, q) => p.t - q.t);
    // 악보: 마디를 넘는 음은 붙임줄로 이어요
    const end = line[line.length - 1].t + line[line.length - 1].d, nb = Math.ceil(end / bar - 1e-6), bars = Array.from({ length: nb }, (_, i) => ({ t: i * bar, d: bar, off: 0, ns: [] })), key = m => { const s = SP[m % 12]; return { l: s[0], a: s[1] || '', o: Math.floor(m / 12) - 1, m }; };
    const add = (t, d, m, tie) => { while (d > .01) { const i = Math.min(nb - 1, Math.floor(t / bar + 1e-6)), room = (i + 1) * bar - t, w = Math.min(d, room); if (w < .01) break; bars[i].ns.push({ t, d: w, keys: m === null ? [] : [key(m)], tie }); t += w; d -= w; tie = m !== null; } }; let t = 0; for (const n of line) { if (n.t - t > .01) add(t, n.t - t, null, false); add(n.t, n.d, n.m, false); t = n.t + n.d; } if (nb * bar - t > .01) add(t, nb * bar - t, null, false);
    return { id: x.id, my: 'midi', src: x, g: 'my', t: x.name, by: '내 음원', bpm: M.bpm, bar, ts, bars, back, ps: { notes: line.map(n => ({ t: n.t, d: n.d, p: [n.m] })), chords: [], len: nb * bar } };
  }

  // ───── MP3 같은 음악: 소리가 새로 시작되는 때와 그때 가장 또렷한 음을 찾아요
  function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let l = 2; l <= n; l <<= 1) { const h = l >> 1, a = -2 * Math.PI / l, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += l) { let cr = 1, ci = 0; for (let k = 0; k < h; k++) { const p = i + k, q = p + h, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } }
  const nap = () => new Promise(r => setTimeout(r));
  async function analyze(buf, tell) {
    const sr = 11025, O = window.OfflineAudioContext || window.webkitOfflineAudioContext, o = new O(1, Math.ceil(buf.duration * sr), sr), s = o.createBufferSource(); s.buffer = buf; s.connect(o.destination); s.start(); const x = (await o.startRendering()).getChannelData(0);
    const N = 1024, hop = 256, nf = Math.max(0, Math.floor((x.length - N) / hop)), flux = new Float32Array(nf), win = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)); let prev = new Float32Array(N / 2); const re = new Float32Array(N), im = new Float32Array(N);
    for (let f = 0; f < nf; f++) { for (let i = 0; i < N; i++) { re[i] = x[f * hop + i] * win[i]; im[i] = 0; } fft(re, im); let sum = 0; const m = new Float32Array(N / 2); for (let k = 3; k < N / 2; k++) { m[k] = Math.log1p(20 * Math.hypot(re[k], im[k])); const d = m[k] - prev[k]; if (d > 0) sum += d; } prev = m; flux[f] = f ? sum : 0; if (f % 700 === 0) { tell && tell(Math.round(f / nf * 80)); await nap(); } }
    const on = [], R = 20, top = flux.reduce((a, b) => Math.max(a, b), 0); for (let f = 1; f < nf - 1; f++) { if (flux[f] < flux[f - 1] || flux[f] < flux[f + 1] || flux[f] < top * .05) continue; let mean = 0, c = 0; for (let j = Math.max(0, f - R); j <= Math.min(nf - 1, f + R); j++) { mean += flux[j]; c++; } mean /= c; if (flux[f] < mean * 1.35) continue; const t = (f * hop + N * .5) / sr, l = on[on.length - 1]; if (l && t - l.t < .11) { if (flux[f] > l.s) { l.t = t; l.s = flux[f]; } } else on.push({ t, s: flux[f] }); }
    const B = 4096, r2 = new Float32Array(B), i2 = new Float32Array(B); let pm = 0; for (let i = 0; i < on.length; i++) { const st = Math.round((on[i].t + .02) * sr), len = Math.min(B, Math.max(1100, Math.round(((on[i + 1] ? on[i + 1].t : on[i].t + .4) - on[i].t) * sr))); for (let k = 0; k < B; k++) { r2[k] = k < len ? (x[st + k] || 0) * (.5 - .5 * Math.cos(2 * Math.PI * k / len)) : 0; i2[k] = 0; } fft(r2, i2); const mag = f => { const b = f * B / sr, a = Math.floor(b); let v = 0; for (let j = a - 1; j <= a + 2; j++) if (j > 0 && j < B / 2) v = Math.max(v, Math.hypot(r2[j], i2[j]) * (1 - Math.abs(j - b) * .3)); return v; }; let bv = -1, bm = 72; for (let m = 60; m <= 84; m++) { const f = 440 * 2 ** ((m - 69) / 12), v = (mag(f) + .5 * mag(f * 2) + .33 * mag(f * 3) - .35 * mag(f / 2)) * (pm && Math.abs(m - pm) > 9 ? .8 : 1); if (v > bv) { bv = v; bm = m; } } on[i].m = pm = bm; if (i % 60 === 0) { tell && tell(80 + Math.round(i / on.length * 20)); await nap(); } }
    return { dur: buf.duration, on: on.map(n => [+n.t.toFixed(3), n.m, +n.s.toFixed(1)]) };
  }
  async function decode(data) { const c = window.Sound.ctx; if (!c) throw Error('audio'); return new Promise((ok, no) => { const p = c.decodeAudioData(data.slice(0), ok, no); if (p && p.catch) p.catch(no); }); }
  const mono = b => { if (b.numberOfChannels < 2) return b; const o = window.Sound.ctx.createBuffer(1, b.length, b.sampleRate), d = o.getChannelData(0), l = b.getChannelData(0), r = b.getChannelData(1); for (let i = 0; i < d.length; i++) d[i] = (l[i] + r[i]) / 2; return o; };
  let cache = null;   // 큰 음악은 한 곡만 풀어 둬요
  async function audioSong(x, tell) {
    if (!cache || cache.id !== x.id) { cache = null; cache = { id: x.id, buf: mono(await decode(x.data)) }; } if (!x.an) { x.an = await analyze(cache.buf, tell); await put(x); } if (x.an.on.length < 8) throw Error('empty');
    const on = x.an.on; return { id: x.id, my: 'audio', src: x, g: 'my', t: x.name, by: '내 음원', bpm: 60, bar: 4, buf: cache.buf, ps: { notes: on.map(([t, m, s], i) => ({ t, d: Math.min(.6, (on[i + 1] ? on[i + 1][0] : t + .5) - t), p: [m], s })), chords: [], len: x.an.dur } };
  }
  const song = (x, tell) => x.kind === 'midi' ? Promise.resolve().then(() => midiSong(x)) : audioSong(x, tell);
  async function add(file, tell) {
    if (file.size > 60e6) throw Error('big'); const data = await file.arrayBuffer(), h = String.fromCharCode(...new Uint8Array(data.slice(0, 4))), midi = h === 'MThd' || /\.(midi?|kar|rmi)$/i.test(file.name), x = { id: 'my' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: file.name.replace(/\.[^.]+$/, '').slice(0, 60) || '내 음원', kind: midi ? 'midi' : 'audio', data };
    await song(x, tell); list.push(x); await put(x); return x;
  }
  async function remove(id) { const i = list.findIndex(x => x.id === id); if (i >= 0) list.splice(i, 1); if (cache && cache.id === id) cache = null; try { await tx('readwrite', s => s.delete(id)); } catch (e) {} }
  const ready = tx('readonly', s => s.getAll()).then(a => { list.push(...a); }).catch(() => { kept = false; });
  return { list, add, remove, song, ready, save: put, get kept() { return kept; }, parseMidi, analyze };
})();
