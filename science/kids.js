// 과학 실험섬: 섬 모양, 린우 꽃밭 할 일, 연우 몬스터 구조대 단계, 동생들 문제
(() => {
'use strict';
const { T, World } = Sim, R = Math.random, pick = a => a[R() * a.length | 0], mix = a => a.map(v => [R(), v]).sort((p, q) => p[0] - q[0]).map(v => v[1]);

/* ---------- 섬 ---------- */
function island() {
  const w = new World(208, 104); w.opt.sea = 74;
  for (let x = 0; x < 208; x++) { const d = Math.abs(x - 104), g = Math.round(64 + 2.5 * Math.sin(x * .07) + Math.max(0, d - 62) * .8 + (x > 126 && x < 148 ? 5 * Math.sin((x - 126) / 22 * Math.PI) : 0)); for (let y = g; y < 104; y++) w.put(x, y, y > Math.max(86, g + 9) || y > 100 ? T.ROCK : d > 54 ? T.SAND : T.SOIL); for (let y = 74; y < g; y++) w.put(x, y, T.SALTW); }
  for (let x = 128; x < 147; x++) for (let y = 66; y < 74; y++) if (!w.get(x, y)) w.put(x, y, T.WATER);
  return w;
}
function garden() {
  const w = new World(208, 104); w.opt.drain = true; w.opt.trees = false; w.opt.calm = true;
  for (let x = 0; x < 208; x++) { const g = Math.round(72 + 5 * Math.sin(x * .045 + 1) + 1.5 * Math.sin(x * .16)); for (let y = g; y < 104; y++) w.put(x, y, y > g + 14 ? T.ROCK : T.SOIL); }
  return w;
}

/* ---------- 린우 꽃밭 ---------- */
// c: 꽃 색(0 아무거나), n: 몇 송이, kind melt: 얼음 녹이기
const COLOR = ['', '빨간', '노란', '파란', '분홍', '하얀', '보라'];
const TASKS = [
  { n: 1, c: 0, t: '씨앗을 심고 물을 줘요' }, { n: 3, c: 0 }, { n: 3, c: 1 }, { n: 4, c: 2 }, { n: 5, c: 0, rain: 1, t: '비구름을 눌러 꽃에 비를 내려요' }, { n: 4, c: 3 },
  { kind: 'melt', n: 60, t: '얼음을 그리고 해님으로 녹여요' }, { n: 6, c: 4 }, { n: 7, c: 0 }, { n: 5, c: 1 }, { n: 8, c: 2 }, { n: 10, c: 0 }
];
const NUM = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'], CNT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
function task(i) { const t = TASKS[i] || { n: 5 + i * 7 % 6, c: i % 5 }; return { ...t, say: t.kind ? t.t : `${t.t ? t.t + '. ' : ''}${t.c ? COLOR[t.c] + ' ' : ''}꽃을 ${CNT[t.n]} 송이 피워요` }; }
const WORDS = [['물', '불', '풀'], ['꽃', '꿀', '공'], ['비', '배', '벼'], ['해', '새', '게'], ['달', '딸', '발'], ['눈', '문', '논'], ['흙', '콩', '흰'], ['나비', '나무', '나라'], ['씨앗', '씨름', '사탕'], ['얼음', '어른', '얼굴'], ['구름', '구슬', '기름'], ['바다', '바지', '버섯']];
function rinQuiz() {
  if (R() < .6) return wordAgain(R() * WORDS.length | 0);
  const n = 2 + (R() * 8 | 0), o = mix([n - 1, n + 1, n + 2].filter(v => v > 0 && v <= 10)).slice(0, 2), e = pick(['🌷', '🌻', '🦋', '🍓', '🐞']); return { q: `<span class="cnt">${e.repeat(n)}</span>모두 몇 개일까요?`, say: '모두 몇 개일까요? 하나씩 세어 봐요.', ch: mix([n, ...o]).map(String), ans: String(n), sub: 'num', big: 1 };
}

/* ---------- 연우 문제 (초등 1~2학년: 절반은 곱하기 2~5단) ---------- */
const SCI = [
  ['얼음이 녹으면 무엇이 될까요?', '물', '돌', '모래'], ['물이 아주 추운 곳에 있으면 무엇이 될까요?', '얼음', '수증기', '기름'], ['물을 끓이면 나오는 하얀 김은 어디로 갈까요?', '위로 올라가요', '땅속으로 가요', '돌이 돼요'], ['씨앗이 싹 트려면 꼭 필요한 것은 무엇일까요?', '물', '소금', '기름'],
  ['물에 넣으면 가라앉는 것은 무엇일까요?', '쇠 숟가락', '나뭇잎', '빈 페트병'], ['물에 뜨는 것은 무엇일까요?', '나무토막', '동전', '돌멩이'], ['눈에 잘 안 보이지만 바람이 불면 느껴지는 것은?', '공기', '모래', '물'], ['식물은 어디로 물을 빨아들일까요?', '뿌리', '꽃잎', '열매'],
  ['불이 나면 어디로 전화할까요?', '119', '114', '131'], ['그림자는 언제 생길까요?', '빛을 막았을 때', '비가 올 때만', '잠잘 때만'], ['자석에 붙는 것은 무엇일까요?', '쇠 클립', '지우개', '종이'], ['설탕을 물에 넣고 저으면 어떻게 될까요?', '녹아서 안 보여요', '돌이 돼요', '불이 붙어요'],
  ['구름에서 떨어지는 물방울은 무엇일까요?', '비', '모래', '꽃가루'], ['겨울에 하늘에서 내리는 하얀 얼음 알갱이는?', '눈', '안개', '이슬'], ['땅속의 아주 뜨거운 녹은 돌이 나오는 산은?', '화산', '눈사람', '모래성'], ['나무에 불이 붙었을 때 불을 끄는 것은?', '물', '기름', '마른 나뭇잎']
];
let lastSci = -1;
function yeonQuiz() {
  if (R() < .5) {
    const a = 2 + (R() * 4 | 0), b = 2 + (R() * 8 | 0), v = a * b, [say, q] = pick([[`물방울이 ${a}개씩 ${b}줄 있어요. 모두 몇 개일까요?`, 0], [`불꽃 몬스터가 불꽃을 한 번에 ${a}개씩 ${b}번 뿜었어요. 모두 몇 개일까요?`, 0], [`화분 ${b}개에 꽃을 ${a}송이씩 심었어요. 모두 몇 송이일까요?`, 0], [`${a} 곱하기 ${b}는 얼마일까요?`, `${a} × ${b} = ?`]]);
    const o = new Set([v]); for (const z of mix([v + a, v - a, v + 1, v - 1, v + b, a + b])) if (z > 0 && o.size < 4) o.add(z); return { q: q || say, say, ch: mix([...o]).map(String), ans: String(v), sub: 'math' };
  }
  let i; do i = R() * SCI.length | 0; while (i === lastSci); lastSci = i; const [q, a, ...o] = SCI[i]; return { q, say: q, ch: mix([a, ...o]), ans: a, sub: 'sci' };
}

/* ---------- 걷는 거북이 ---------- */
class Walker {
  constructor(x, y, goal) { Object.assign(this, { x, y, goal, wait: 0, done: false, f: 0 }); }
  tick(w) {
    if (this.done || w.tick % 4) return; const solid = (x, y) => { const k = w.get(x, y); return !Sim.GAS[k] && !Sim.LIQ[k]; }, hot = (x, y) => Sim.HOT[w.get(x, y)];
    if (!solid(this.x, this.y + 1)) { if (this.y < w.H - 2 && !hot(this.x, this.y + 1)) this.y++; return; } this.wait++;
    for (let d = 1; d < 9; d++) for (let e = -7; e < 2; e++) if (hot(this.x + d, this.y + e)) return;
    if (solid(this.x + 6, this.y - 5) || solid(this.x + 5, this.y - 4)) return; const X = this.x + 1;
    for (let d = -3; d <= 6; d++) if (!solid(X, this.y + d) && solid(X, this.y + d + 1)) { let deep = 0; while (Sim.LIQ[w.get(X, this.y + d - deep)]) deep++; if (deep > 6) return; this.x = X; this.y += d; this.wait = 0; this.f += 3; if (X >= this.goal) this.done = true; return; }
  }
}

/* ---------- 연우 몬스터 구조대 ---------- */
const base = (sky) => { const w = new World(208, 104); w.opt.burn = .03; w.opt.spread = .004; w.opt.trees = false; w.opt.drain = true; w.sky = sky; return w; };
const tree = (w, x, y, h, fire) => { w.rect(x - 1, y - h, x + 2, y, T.WOOD); for (let Y = -9; Y <= 9; Y++) for (let X = -9; X <= 9; X++) if (X * X + Y * Y * 1.5 < 80) w.put(x + X, y - h + Y, ...(fire && R() < .6 ? [T.BURN, 160 + R() * 90] : [T.WOOD, 0])); };
const noFire = w => w.n[T.BURN] + w.n[T.FIRE] + w.n[T.OILF] === 0;
const MISSIONS = [
  { t: '불타는 집을 구해요', tools: { water: 1500 }, say: '집에 불이 났어요! 퐁퐁이와 함께 물을 뿌려 불을 꺼요.', why: '물은 불을 식혀요. 그래서 나무에 붙은 불이 꺼져요.',
    make() { const w = base(); w.rect(0, 86, 207, 103, T.ROCK); w.rect(78, 58, 81, 85, T.WOOD).rect(126, 58, 129, 85, T.WOOD).rect(78, 56, 129, 85, T.WOOD).rect(86, 64, 95, 72, 0).rect(112, 64, 121, 72, 0).rect(100, 70, 107, 85, 0); for (let i = 0; i < 22; i++) w.rect(70 + i * 1.55 | 0, 55 - i, 137 - i * 1.55 | 0, 55 - i, T.WOOD); for (const [x, y] of [[104, 36], [90, 50], [118, 52], [79, 62], [127, 66], [104, 62]]) for (let X = -5; X < 6; X++) for (let Y = -3; Y < 4; Y++) if (w.get(x + X, y + Y) === T.WOOD) w.put(x + X, y + Y, T.BURN, 200); w.wood0 = w.count(T.WOOD) + w.count(T.BURN); return w; },
    prog: w => 1 - Math.min(1, (w.n[T.BURN] + w.n[T.FIRE]) / 170), ok: w => w.tick > 60 && noFire(w), fail: w => w.n[T.WOOD] + w.n[T.BURN] < w.wood0 * .35 && '집이 거의 다 탔어요. 더 빨리 물을 뿌려 봐요!' },
  { t: '얼음 벽을 녹여 물길을 내요', tools: { fire: 4000 }, say: '얼음 벽이 물을 막고 있어요. 화르와 함께 얼음을 녹여 물고기에게 물을 보내요.', why: '얼음에 열을 주면 녹아서 물이 돼요. 물은 높은 곳에서 낮은 곳으로 흘러요.',
    make() { const w = base(); w.rect(0, 96, 207, 103, T.ROCK).rect(0, 22, 8, 95, T.ROCK).rect(0, 42, 90, 95, T.ROCK).rect(198, 60, 207, 95, T.ROCK).rect(9, 25, 79, 41, T.WATER).rect(80, 20, 86, 41, T.ICE); w.fish = { x: 150, y: 92 }; return w; },
    tick(w) { let y = 20; while (y < 95 && w.get(150, y) !== T.WATER) y++; w.fish.y = Math.min(92, y + 5); w.fish.x = 150 + (w.pond > 300 ? Math.sin(w.tick * .02) * 30 : 0); if (w.tick % 10 === 0) w.pond = w.count(T.WATER, 91, 44, 197, 95); }, prog: w => (w.pond || 0) / 650, ok: w => w.pond >= 650 },
  { t: '풀 다리를 놓아요', tools: { vine: 700 }, say: '땅이 끊어져서 거북이가 못 건너가요. 새싹이와 함께 덩굴 다리를 놓아요.', why: '식물의 줄기와 뿌리는 서로 얽히면 아주 튼튼해요. 진짜로 나무뿌리 다리를 건너는 마을도 있어요.',
    make() { const w = base(); w.rect(0, 70, 72, 103, T.ROCK).rect(134, 70, 207, 103, T.ROCK).rect(73, 98, 133, 103, T.ROCK).rect(73, 90, 133, 97, T.WATER); w.walk = new Walker(14, 69, 186); return w; } },
  { t: '용암을 식혀 길을 만들어요', tools: { water: 1600 }, sky: 'volcano', say: '앗, 뜨거운 용암이 길을 막았어요! 퐁퐁이의 물로 용암을 식히면 어떻게 될까요?', why: '뜨거운 용암이 식으면 단단한 돌이 돼요. 하와이와 제주도도 용암이 식어서 생긴 섬이에요.',
    make() { const w = base('volcano'); w.rect(0, 72, 207, 103, T.ROCK).rect(78, 72, 130, 82, T.LAVA); w.walk = new Walker(14, 71, 186); return w; } },
  { t: '얼음으로 나무의 불을 꺼요', tools: { fire: 4000 }, say: '나무에 불이 붙었는데 물이 없어요. 높은 곳의 얼음을 녹이면 물이 생길까요?', why: '얼음이 녹아 물이 되고, 그 물이 떨어져 불을 껐어요. 얼음과 물은 모양만 다른 같은 물이에요.',
    make() { const w = base(); w.opt.burn = .008; w.opt.spread = .002; w.rect(0, 88, 207, 103, T.ROCK).rect(66, 36, 142, 39, T.ROCK).rect(72, 20, 136, 35, T.ICE); tree(w, 61, 87, 20, 1); tree(w, 147, 87, 20, 1); return w; },
    prog: w => 1 - Math.min(1, (w.n[T.BURN]) / 180), ok: w => w.tick > 60 && w.n[T.BURN] === 0, fail: w => w.n[T.ICE] + w.n[T.WATER] + w.n[T.STEAM] < 30 && '얼음을 다 써 버렸어요. 나무 바로 위에서 천천히 녹여 봐요!' },
  { t: '구름을 만들어 비를 내려요', tools: { fire: 7000 }, say: '높은 언덕의 씨앗이 목말라요. 화르가 물을 끓이면 김이 하늘로 올라가요. 그다음에는?', why: '물이 뜨거워지면 수증기가 되어 올라가고, 식으면 다시 물방울이 되어 비로 내려요.',
    make() { const w = base(); w.opt.calm = true; w.opt.wind = .3; w.rect(0, 58, 9, 103, T.ROCK).rect(0, 88, 207, 103, T.ROCK).rect(92, 58, 207, 87, T.ROCK).rect(10, 66, 91, 87, T.WATER).rect(100, 52, 207, 57, T.SOIL); for (const [x, c] of [[112, 1], [132, 2], [152, 4], [172, 3], [192, 6]]) { w.put(x, 51, T.SEED, c); w.put(x, 50, T.SEED, c); } return w; },
    prog: w => w.plants.reduce((s, p) => s + p.g, 0) / 3, ok: w => w.plants.filter(p => p.g >= 1).length >= 3 },
  { t: '기름에 붙은 불을 꺼요', tools: { water: 700, sand: 900 }, say: '기름에 불이 붙었어요! 물과 모래 가운데 무엇으로 꺼야 할까요? 둘 다 해 봐도 돼요.', why: '기름은 물 위에 떠서, 물을 뿌리면 불이 더 번져요. 모래로 덮으면 공기가 막혀서 꺼져요. 진짜 불은 꼭 어른을 부르고 119에 전화해요.',
    make() { const w = base(); w.opt.burn = .004; w.rect(0, 74, 207, 103, T.ROCK).rect(58, 74, 150, 84, T.OIL).rect(58, 74, 150, 75, T.OILF); for (let x = 58; x <= 150; x++) w.a[74 * 208 + x] = w.a[75 * 208 + x] = 240; return w; },
    prog: w => 1 - Math.min(1, w.n[T.OILF] / 300), ok: w => w.tick > 60 && w.n[T.OILF] + w.n[T.FIRE] === 0 },
  { t: '화산섬 대작전', tools: { fire: 2500, water: 1800, vine: 500 }, sky: 'volcano', say: '마지막 모험이에요! 세 몬스터의 힘을 모두 써서 거북이를 집으로 보내요.', why: '불은 얼음을 녹이고, 물은 용암을 식히고, 풀은 다리가 되었어요. 세 몬스터 모두 고마워요!',
    make() { const w = base('volcano'); w.rect(0, 70, 207, 103, T.ROCK).rect(48, 34, 56, 69, T.ICE).rect(84, 70, 112, 79, T.LAVA).rect(140, 70, 166, 95, 0); w.walk = new Walker(14, 69, 192); return w; } }
];
// 며칠 뒤 복습 문제 (모험마다 하나)
const AGAIN = [["나무에 붙은 불에 물을 뿌리면 불이 꺼지는 까닭은?", "물이 불을 식혀서", "물이 불을 키워서", "물이 나무를 태워서"],
  ["얼음이 녹아서 생긴 물은 어디로 흐를까요?", "낮은 곳", "높은 곳", "하늘"],
  ["덩굴로 만든 다리가 튼튼한 까닭은?", "줄기가 서로 얽혀서", "줄기가 얼어서", "줄기가 녹아서"],
  ["뜨거운 용암이 식으면 무엇이 될까요?", "돌", "물", "구름"],
  ["얼음에 열을 주면 어떻게 될까요?", "녹아서 물이 돼요", "더 단단해져요", "돌이 돼요"],
  ["수증기가 하늘에서 식으면 무엇이 될까요?", "물방울", "불꽃", "모래"],
  ["기름에 불이 붙었을 때 뿌리면 안 되는 것은?", "물", "모래", "소화기 가루"],
  ["뜨거운 용암에 물을 부으면 어떻게 될까요?", "식어서 돌이 돼요", "얼음이 돼요", "더 뜨거워져요"]];
const rescueAgain = i => { const [q, a, ...o] = AGAIN[i]; return { q, say: q, ch: mix([a, ...o]), ans: a, sub: 'sci' }; };
const wordAgain = i => { const w = WORDS[i], a = w[0]; return { q: `“${a}” 글자를 찾아요`, say: `${a}. ${a} 글자를 찾아요.`, ch: mix(w), ans: a, sub: 'ko', big: 1, word: i }; };
for (const m of MISSIONS) if (!m.ok) { m.ok = w => w.walk.done; m.prog = w => (w.walk.x - 14) / (w.walk.goal - 14); }
window.Kids = { island, garden, task, TASKS, COLOR, NUM, rinQuiz, yeonQuiz, rescueAgain, wordAgain, MISSIONS, mix, pick };
})();
