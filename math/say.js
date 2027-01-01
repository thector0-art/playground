/* 연우와 린우에게 읽어 주는 말: 글을 입말로 바꾸고, 짧은 토막으로 나누어 미리 만든 목소리(voice/)를 이어 들려준다.
   목소리 파일을 만드는 도구도 이 파일의 parts()를 그대로 쓴다 */
(root => {
'use strict';
const S = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'], N1 = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'], N10 = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
const sino = n => { n = +n; if (!n) return '영'; let o = ''; for (const [d, u] of [[1000, '천'], [100, '백'], [10, '십']]) { const q = Math.floor(n / d); if (q) o += (q > 1 ? S[q] : '') + u; n %= d; } return o + S[n]; };
const native = n => { n = +n; if (!n || n > 99) return sino(n); return n === 20 ? '스무' : N10[Math.floor(n / 10)] + N1[n % 10]; };
const end = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 > 0; };
const SET = new Set(); for (let i = 0; i < 1000; i++) SET.add(sino(i));
const UNIT = '개|장|마리|명|대|권|번|묶음|줄|봉지|상자|시|송이|자루|살|접시|주머니';
/* 숫자와 기호가 섞인 글 → 읽는 말 */
function spoken(t) {
  return String(t).replace(/<[^>]+>/g, ' ').replace(/[‘’'"“”]/g, '').replace(/[−–]/g, '-').replace(/□/g, '몇').replace(/\((\d)\)/g, ' $1')
    .replace(/(\d+)\s*=\s*(\d+)(?=\s*(?:[,.]|$|\s))/g, (m, a, b) => `${a}${end(sino(a)) ? '은' : '는'} ${b}${end(sino(b)) ? '이에요' : '예요'}`).replace(/(\d+)\s*=\s*/g, (m, a) => `${a}${end(sino(a)) ? '은' : '는'} `)
    .replace(/\s*×\s*/g, ' 곱하기 ').replace(/\s*\+\s*/g, ' 더하기 ').replace(/(\d)\s*-\s*(?=\d)/g, '$1 빼기 ').replace(/십 개씩/g, '열 개씩')
    .replace(new RegExp(`(\\d+)\\s?(${UNIT})(?![가-힣]*분)`, 'g'), (m, n, u) => `${native(n)} ${u}`).replace(/\d+/g, sino).replace(/\s+/g, ' ').trim();
}
const TAIL = /^(과|와|을|를|은|는|이|가|에서|까지|보다|부터|이에요|예요|이라서|으로|로|씩|의|에|만큼|분이에요|분|묶음이니까|이면|면|점을|등이에요)?([,.?!]*)$/, NAT = new RegExp(`^(${N10.slice(1).concat('스무').join('|')}|${N1.slice(1).join('|')}|(?:${N10.slice(1).join('|')})(?:${N1.slice(1).join('|')}))$`), OP = /^(더하기|빼기|곱하기)$/;
const num = w => { if (/^사과/.test(w)) return false; for (let i = Math.min(6, w.length); i; i--) if (SET.has(w.slice(0, i)) && TAIL.test(w.slice(i))) return true; return false; };
/* 글 한 덩이 → [[토막, 토막], [토막] …] (문장마다 한 묶음) */
function parts(t) {
  const out = []; for (const line of Array.isArray(t) ? t : [t]) for (let s of spoken(line).split(/(?<=[.?!])\s+/)) {
    s = s.trim().replace(/([^.?!])$/, '$1.'); const w = s.split(' ').filter(Boolean); if (!w.length) continue; const ch = []; let cur = [], i = 0; const cut = () => { if (cur.length) ch.push(cur.join(' ')); cur = []; };
    while (i < w.length) {
      const nat = NAT.test(w[i]) && w[i + 1] && new RegExp(`^(${UNIT})`).test(w[i + 1]); if (!nat && (!num(w[i]) || (w[i] === '오는' && w[i - 1] === '다음에'))) { cur.push(w[i++]); continue; }
      cut(); cur.push(w[i++]); if (nat) cur.push(w[i++]); if (w[i] && OP.test(w[i])) { cur.push(w[i++]); cut(); continue; } if (/[,.?!]$/.test(cur.at(-1))) { cut(); continue; }
      let j = i; while (j < w.length && !num(w[j]) && !(NAT.test(w[j]) && w[j + 1] && new RegExp(`^(${UNIT})`).test(w[j + 1]))) j++; if (j - i <= (j === w.length ? 2 : 1)) { while (i < j) cur.push(w[i++]); } else if (/^(중에서|사이에)$/.test(w[i])) cur.push(w[i++]); cut();
    } cut(); out.push(ch.map(c => c.replace(/,$/, ''))); } return out.filter(c => c.length);
}
/* 끝 문장부호가 없는 토막은 말이 이어진다는 뜻 */
const key = c => c.replace(/\s+/g, '');
root.Say = { spoken, parts, key };

/* ---------- 들려주기 ---------- */
if (!root.document) return;
let idx = null, load = null, bag = new Map(), now = [], turn = 0;
const ready = () => load || (load = fetch('voice/index.json').then(r => r.ok ? r.json() : null).then(j => { idx = j; return j; }).catch(() => { load = null; return null; }));
async function clip(ctx, k) { const f = idx[k]; if (!f) return null; if (bag.has(f)) return bag.get(f); const p = fetch(`voice/${f}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).catch(() => { bag.delete(f); return null; }); bag.set(f, p); if (bag.size > 260) bag.delete(bag.keys().next().value); return p; }
Say.stop = () => { turn++; now.forEach(s => { try { s.stop(); } catch (e) { } }); now = []; };
/* 미리 받아 두기 */
Say.warm = t => { if (root.Sfx && Sfx.ctx()) ready().then(() => idx && parts(t).flat().forEach(c => clip(Sfx.ctx(), key(c)))); };
/* 모든 토막이 있으면 들려주고 true. 하나라도 없으면 false (기기 목소리가 대신 읽는다) */
Say.play = async (t, wait) => { Say.stop(); const me = turn, t0 = performance.now(), ctx = root.Sfx && Sfx.ctx(); if (!ctx) return false; await ready(); if (!idx) return false; const ls = parts(t); if (ls.flat().some(c => !idx[key(c)])) return false;
  const bs = await Promise.all(ls.map(l => Promise.all(l.map(c => clip(ctx, key(c)))))); if (me !== turn) return true; if (bs.flat().some(b => !b) || ctx.state !== 'running') return false; let at = ctx.currentTime + Math.max(.03, (wait || 0) - (performance.now() - t0) / 1000); for (const l of bs) { for (const b of l) { const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(at); now.push(s); at += b.duration + .03; } at += .26; } return true; };
})(typeof window === 'undefined' ? globalThis : window);
