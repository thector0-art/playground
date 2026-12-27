// 이름 짓기: 첫소리, 가운뎃소리, 받침을 골라 글자를 만든다
window.NAMER = G => {
const $ = id => document.getElementById(id), { DEFS, NAME0 } = RM;
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const C = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉ'], V = [...'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅔ'], B = ['', ...'ㄱㄴㄹㅁㅂㅅㅇ'], TAIL = ['봇', '이', '킹', '왕'], MAX = 5;
const join = (c, v, b) => String.fromCharCode(0xac00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(b));
const split = s => { const k = s.charCodeAt(0) - 0xac00; return [CHO[Math.floor(k / 588)], JUNG[Math.floor(k % 588 / 28)], JONG[k % 28]]; };
let id = '', word = [], back = null;           // word: [첫소리, 가운뎃소리, 받침] 묶음들
const text = q => q[1] ? join(...q) : q[0], name = () => word.filter(q => q[1]).map(text).join(''), last = () => word[word.length - 1];
function draw() {
  const box = $('n-word'); box.innerHTML = ''; for (let i = 0; i < Math.max(2, Math.min(MAX, word.length + 1)); i++) { const b = document.createElement('b'); b.textContent = word[i] ? text(word[i]) : ''; if (i === word.length - 1) b.className = 'on'; box.append(b); }
  const q = last(); $('n-v').classList.toggle('want', !!q && !q[1]); $('n-c').classList.toggle('want', !q); $('n-ok').disabled = !name() || (q && !q[1]);
}
function tap(kind, k) {
  const q = last(); Snd.tap();
  if (kind === 'c') { if (q && !q[1]) q[0] = k; else if (word.length < MAX) word.push([k, '', '']); else return G.say('이름은 다섯 글자까지예요!'); }
  else if (!q) return G.say('첫소리를 먼저 골라요!');
  else if (kind === 'v') { q[1] = k; Snd.speak(text(q)); }
  else if (!q[1]) return G.say('가운뎃소리를 먼저 골라요!');
  else { q[2] = k; Snd.speak(text(q)); }
  draw();
}
const row = (el, list, kind) => list.forEach(k => { const b = document.createElement('button'); b.textContent = k || '없음'; if (!k) b.className = 'no'; b.setAttribute('aria-label', k || '받침 없음'); b.onclick = () => tap(kind, k); el.append(b); });
row($('n-c'), C, 'c'); row($('n-v'), V, 'v'); row($('n-b'), B, 'b');
TAIL.forEach(t => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { if (last() && !last()[1]) word.pop(); if (word.length >= MAX) return G.say('이름은 다섯 글자까지예요!'); Snd.tap(); word.push(split(t)); Snd.speak(name()); draw(); }; $('n-t').append(b); });
const set = n => { word = [...n].map(split); draw(); };
G.press('n-del', () => { Snd.back(); const q = last(); if (!q) return; if (q[2]) q[2] = ''; else if (q[1]) q[1] = ''; else word.pop(); draw(); });
G.press('n-new', () => { Snd.back(); word = []; draw(); G.say('첫소리부터 골라요!'); });
G.press('n-org', () => { Snd.tap(); set(NAME0[id]); Snd.speak(NAME0[id]); });
G.press('n-ok', () => {
  const n = name(); if (!n || !last()[1]) return; const names = G.save.names = G.save.names || {}; if (n === NAME0[id]) delete names[id]; else names[id] = n; RM.rename(id, names[id]); G.store(); $('name').hidden = true; Snd.good(); G.burst(G.V3(0, 4, 1), 60, G.CONF, 7, 4, 1.3, 1.5, 6); G.doAct('cheer'); const f = back; back = null; G.say(`내 이름은 ${G.josa(n, '이야', '야')}! 고마워!`); G.later(2.4, () => f && f());
});
return {
  can: k => !!NAME0[k],
  // done: 이름을 정한 다음 돌아갈 곳
  open(k, done) { id = k; back = done; G.bump(); G.mode = 'name'; G.show('top', 'name'); set(DEFS[k].name); G.say(`${DEFS[k].name}! 이 이름이 좋아요? 바꾸고 싶으면 글자를 골라요!`, '이름을 지어 주세요!'); },
  leave() { const f = back; back = null; $('name').hidden = true; if (f) f(); }
};
};
