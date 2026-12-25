// 뚝딱 블록섬 : 시대 8가지 × 환경 6가지 (물·산의 모양, 색, 도전 미션)
(() => {
'use strict';
const HALF = 120, R = HALF + 60;   // 섬 절반 크기, 바다 색을 계산하는 범위
const noise = CityMat.noiseMap(64, 4, 4), nz = (x, z) => noise[((z * .5 + 640 | 0) & 63) * 64 + ((x * .5 + 640 | 0) & 63)];
// 부드럽게 이어지는 얼룩 (산 모양용)
const soft = (x, z) => { const u = x * .5 + 640, v = z * .5 + 640, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = (p, q) => noise[(q & 63) * 64 + (p & 63)]; return (a(i, j) * (1 - f) + a(i + 1, j) * f) * (1 - g) + (a(i, j + 1) * (1 - f) + a(i + 1, j + 1) * f) * g; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// 물: 0보다 크면 물속 (클수록 깊다)
const coast = (x, z) => { const q = HALF - 5, a = Math.abs(x) - q, b = Math.abs(z) - q, d = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - 5; return d - 4.8 + (d > 5 ? (nz(x, z) - .5) * 9 * Math.min(1, (d - 5) / 5) : 0); };
const lake = (x, z, cx, cz, r) => r - Math.hypot(x - cx, z - cz) + (soft(x * 1.7, z * 1.7) - .5) * 5;
const river = (v, w) => w - Math.abs(v);
// 산: 땅 위 높이. 섬 가장자리는 늘 평평하다
const edge = (x, z) => 1 - sm(HALF - 7, HALF - 1, Math.max(Math.abs(x), Math.abs(z)));
const peak = (x, z, cx, cz, r, h) => { const d = Math.hypot(x - cx, z - cz) / r; return d >= 1 ? 0 : h * Math.pow(1 - d, 1.25) * (.65 + soft(x * 1.3, z * 1.3) * .7); };
const hill = (x, z, cx, cz, r, h) => { const d = Math.hypot(x - cx, z - cz) / r; return d >= 1 ? 0 : h * (1 - sm(0, 1, d)); };
const mesa = (x, z, cx, cz, r, h) => { const d = Math.hypot(x - cx, z - cz) + (soft(x * 2, z * 2) - .5) * r * .9; return h * sm(r, r * .72, d) * (.8 + .2 * sm(r * .7, r * .5, d)); };
const top = (...a) => Math.max(0, ...a);

// 미션 조건: [무엇, 시우 목표, 동생 목표, 건물]. 무엇은 game.js의 GOAL에 있다
const n = (id, a, b = 1) => ['n', a, b, id];
const W = [
  { id: 'green', name: '초록 섬', sub: '높은 건물이 있는 지금 시대 도시', open: 1, sky: [0x3a78b8, 0xc6dcea], sea: [0x59b0b0, 0x1d5f7b], grass: [1, 1, 1], sand: [0.40, 0.33, 0.22], rock: [0.31, 0.30, 0.28], trees: [1, 1, 0, 3],
    wet: (x, z) => lake(x, z, 62, -58, 10), hi: (x, z) => top(peak(x, z, -64, -64, 21, 17), peak(x, z, -40, -67, 16, 10)),
    util: ['햇빛 발전소', '햇빛 발전소예요. 가까운 집에 전기를 보내요.', '전기가 들어와요.'], special: ['하늘나무 전망대', '하늘나무 전망대예요. 섬이 한눈에 보여요!'], surprise: ['fire', 'pup'],
    steps: [['푸른 도시 만들기', ['nature', 12, 4]], ['모든 집에 햇빛 전기 보내기', n('util', 1), ['served', 6, 3]], ['즐거운 놀이 도시', n('play', 2), n('fountain', 1)], ['바람 언덕', n('mill', 2, 1), n('pond', 2, 1)], ['살기 좋은 도시', ['pop', 200, 40], ['happy', 85, 70]]] },
  { id: 'joseon', name: '조선시대', sub: '산 아래 시냇가의 기와 마을', open: 1, sky: [0x4a86bd, 0xd6e2e6], sea: [0x6fb0a8, 0x22586b], grass: [1.3, 1.0, 0.95], sand: [0.41, 0.36, 0.27], rock: [0.33, 0.32, 0.31], cap: 21, trees: ['pine', 'pine', 2, 'pine'],
    wet: (x, z) => river(z - 25 - 8 * Math.sin(x * .055), 4.6), hi: (x, z) => top(peak(x, z, -34, -62, 30, 25), peak(x, z, 14, -66, 28, 20), peak(x, z, 54, -58, 24, 16), peak(x, z, -66, -30, 18, 13), hill(x, z, 62, 58, 16, 6)),
    util: ['봉수대', '봉수대예요. 불빛으로 마을을 지켜요.', '봉수대가 지켜 줘요.'], special: ['구름 누각', '연못 위에 떠 있는 구름 누각이에요!'], surprise: ['fire', 'pup'],
    steps: [['시냇가에 마을 열기', n('house', 5, 2), ['roads', 10, 5]], ['봉수대로 마을 지키기', n('util', 1), ['served', 6, 3]], ['시냇물에 돌다리 놓기', ['bridge', 3, 1]], ['글 읽는 소리', n('book', 1), n('school', 1)], ['온 마을 큰 잔치', ['pop', 120, 30], ['shops', 5, 3], ['nature', 10, 4]]] },
  { id: 'medieval', name: '중세', sub: '강가 언덕의 성벽 마을', open: 1, sky: [0x5a8bb5, 0xd9e0dc], sea: [0x6aa3a0, 0x1f5266], grass: [1.12, 0.98, 0.9], sand: [0.36, 0.32, 0.25], rock: [0.30, 0.30, 0.30], trees: [0, 1, 3, 4],
    wet: (x, z) => river(x + 17 + 6 * Math.sin(z * .05), 5.2), hi: (x, z) => top(hill(x, z, 56, -54, 26, 11), hill(x, z, 34, -66, 18, 7), hill(x, z, 64, 40, 18, 7), peak(x, z, -66, -62, 18, 12)),
    util: ['마을 종탑', '마을 종탑이에요. 종소리로 소식을 알려요.', '종소리가 들려요.'], special: ['하늘 시계탑', '하늘 시계탑이에요. 댕, 댕! 멀리서도 시간이 보여요.'], surprise: ['snow', 'pup'],
    steps: [['농부들의 첫 마을', n('house', 5, 2), n('bakery', 1)], ['종소리가 닿는 마을', n('util', 1), ['served', 6, 3]], ['강 건너 새 땅', ['bridge', 4, 2], ['across', 3, 1]], ['시장이 열렸어요', ['shops', 6, 3], n('fountain', 1)], ['기사들의 도시', ['pop', 140, 30], n('police', 2, 1), n('mill', 2, 1)]] },
  { id: 'stone', name: '석기시대', sub: '화산과 매머드의 들판', open: 1, sky: [0x5b8fb0, 0xe6d9bf], sea: [0x5fab9c, 0x1c5560], grass: [2.0, 1.18, 0.75], sand: [0.30, 0.26, 0.21], rock: [0.20, 0.19, 0.18], trees: [1, 'bone', 4, 'boulder'], lava: [-46, -46],
    wet: (x, z) => lake(x, z, 44, 38, 14), hi: (x, z) => { const h = peak(x, z, -46, -46, 33, 34); return top(h > 20 ? 20 - (h - 20) * .55 : h, hill(x, z, 60, -56, 18, 7)); },
    util: ['큰 모닥불', '큰 모닥불이에요. 밤에도 따뜻해요.', '모닥불이 따뜻해요.'], special: ['매머드 뼈 전당', '커다란 뼈로 지은 전당이에요!'], surprise: ['ash', 'pup'],
    steps: [['움집 짓고 모여 살기', n('house', 5, 2)], ['불을 나눠 쓰는 마을', n('util', 1), ['served', 6, 3]], ['화산에서 떨어져 살기', ['safe', 8, 3]], ['함께 나누는 먹거리', n('bakery', 2, 1), n('ice', 2, 1)], ['큰 부족 만들기', ['pop', 120, 30], n('play', 2, 1), ['nature', 8, 4]]] },
  { id: 'jungle', name: '정글', sub: '두 강이 만나는 깊은 숲', need: 3, sky: [0x3f86a8, 0xcfe6d2], sea: [0x62b896, 0x176057], grass: [0.72, 0.88, 0.62], sand: [0.36, 0.29, 0.19], rock: [0.25, 0.26, 0.22], trees: ['palm', 0, 'palm', 3], dense: 1,
    wet: (x, z) => Math.max(river(x - 21 - 5 * Math.sin(z * .06), 4.8), river(z + 23 - 5 * Math.sin(x * .06), 4.5)), hi: (x, z) => top(mesa(x, z, -58, -58, 15, 17), mesa(x, z, 58, -60, 13, 13), hill(x, z, -60, 48, 20, 9)),
    util: ['반딧불 등대', '반딧불 등대예요. 어두운 숲길을 밝혀요.', '숲길이 밝아요.'], special: ['거대 나무 신전', '거대 나무 신전이에요. 뿌리 사이로 들어가 봐요!'], surprise: ['log', 'pup'],
    steps: [['탐험가의 첫 야영지', n('house', 5, 2)], ['강 위에 나무다리 놓기', ['bridge', 4, 2]], ['반딧불로 길 밝히기', n('util', 1), ['served', 6, 3]], ['세 갈래 땅 탐험', ['lands', 3, 2]], ['숲과 함께 사는 도시', ['nature', 20, 6], ['pop', 140, 30]]] },
  { id: 'desert', name: '사막', sub: '오아시스를 둘러싼 모래 도시', need: 6, sky: [0x4f93c4, 0xecd9b4], sea: [0x5cc4bd, 0x1a6f8a], grass: [1.7, 1.12, 0.7], sand: [0.52, 0.335, 0.17], rock: [0.43, 0.27, 0.17], strata: 1, dry: 1, trees: ['cactus', 'boulder', 'palm', 'cactus'],
    wet: (x, z) => lake(x, z, 24, -23, 11), hi: (x, z) => top(mesa(x, z, -56, -52, 16, 16), mesa(x, z, 58, 46, 14, 12), mesa(x, z, -60, 28, 11, 9), hill(x, z, 60, -58, 20, 8), hill(x, z, -20, 66, 22, 6)),
    util: ['우물 탑', '우물 탑이에요. 가까운 집에 물을 보내요.', '시원한 물이 나와요.'], special: ['별 천문대', '별 천문대예요. 밤하늘의 별을 봐요!'], surprise: ['sand', 'pup'],
    steps: [['오아시스 곁에 자리 잡기', n('house', 5, 2), ['nearwet', 3, 1]], ['모든 집에 물 끌어오기', n('util', 1), ['served', 6, 3]], ['초록 그늘 만들기', ['nature', 10, 4]], ['낙타 상인들의 장터', ['shops', 6, 3]], ['사막의 보석 도시', ['pop', 150, 30], n('fountain', 2, 1), n('util', 3, 1)]] },
  { id: 'egypt', name: '고대 도시', sub: '큰 강과 피라미드의 나라', need: 10, sky: [0x4a90c8, 0xeedfbe], sea: [0x58b8b0, 0x1c6480], grass: [1.4, 1.05, 0.7], sand: [0.5, 0.37, 0.205], rock: [0.47, 0.37, 0.25], strata: 1, dry: 1, trees: ['palm', 'palm', 'boulder', 'palm'],
    wet: (x, z) => river(x - 24 - 5 * Math.sin(z * .045), 8), hi: (x, z) => top(mesa(x, z, -60, -56, 15, 13), mesa(x, z, -64, 4, 10, 9), hill(x, z, -56, 56, 22, 7)),
    util: ['두레박 물길', '두레박 물길이에요. 강물을 길어 나눠 줘요.', '강물이 흘러와요.'], special: ['돌사자 신전', '거대한 돌사자가 지키는 신전이에요!'], surprise: ['sand', 'pup'],
    steps: [['강가의 첫 도시', n('house', 5, 2), ['nearwet', 3, 1]], ['모든 집에 강물 나누기', n('util', 1), ['served', 7, 3]], ['큰 강에 다리 놓기', ['bridge', 5, 3], ['across', 3, 1]], ['지혜의 도시', n('book', 2, 1), n('school', 1)], ['피라미드 건설', n('castle', 1), ['pop', 180, 30]]] },
  { id: 'rome', name: '로마시대', sub: '바다가 보이는 일곱 언덕', need: 14, sky: [0x3f86c4, 0xdbe6ea], sea: [0x55bcc4, 0x1a628c], grass: [1.65, 1.1, 0.85], sand: [0.44, 0.38, 0.29], rock: [0.41, 0.39, 0.35], trees: ['cypress', 0, 'cypress', 3],
    wet: (x, z) => 34 - Math.hypot(x - 24, Math.min(0, z - 60) * 1.2) + Math.max(0, z - 60) * .25 + (soft(x, z) - .5) * 6, hi: (x, z) => top(hill(x, z, -56, -56, 22, 10), hill(x, z, -20, -64, 17, 8), hill(x, z, 22, -62, 19, 9), hill(x, z, 60, -50, 19, 10), hill(x, z, 63, -4, 14, 7), hill(x, z, -64, -8, 15, 7), hill(x, z, -60, 48, 18, 8)),
    util: ['수도교 샘', '수도교 샘이에요. 산에서 온 맑은 물을 나눠 줘요.', '맑은 물이 나와요.'], special: ['대수도교 분수', '산에서 온 물이 쏟아지는 대수도교 분수예요!'], surprise: ['fire', 'pup'],
    steps: [['모든 길은 광장으로', ['roads', 24, 10], n('fountain', 1)], ['모든 집에 맑은 물 보내기', n('util', 1), ['served', 7, 3]], ['바다 위로 길 내기', ['bridge', 4, 2]], ['시민을 위한 도시', n('school', 1), n('hospital', 1)], ['원형 경기장의 도시', n('castle', 1), ['pop', 200, 30], ['happy', 80, 70]]] }
];
// 섬 바깥쪽에 더해지는 산과 언덕: 메마른 땅은 바위산, 나머지는 봉우리와 언덕
const RIM = [[-98, -40], [-100, 60], [-52, -100], [20, -102], [98, -84], [101, 6], [94, 84], [-46, 100], [-100, -98]];
const rim = (w, i, x, z) => { const [cx, cz] = RIM[i], k = (WI[w.id] * 3 + i * 5) % 7, r = 15 + k, h = 8 + k * 1.6; return w.dry ? mesa(x, z, cx, cz, r * .8, h) : (k + i) % 3 ? peak(x, z, cx, cz, r, h * 1.25) : hill(x, z, cx, cz, r, h * .7); };
const WI = Object.fromEntries(W.map((w, i) => [w.id, i]));
// 땅이 바다로 끝나지 않는 환경에서는 멀리까지 언덕과 산이 이어진다
const range = (x, z, k, from = 118, to = 225) => { const r = Math.max(Math.abs(x), Math.abs(z)); return r <= from ? 0 : sm(from, to, r) * k * clamp((soft(x * .31 + 40, z * .31 + 90) - .34) * 3.1, 0, 1.25) * (.8 + soft(x * 1.1, z * 1.1) * .4); };
const blobs = (list, f, x, z) => { let h = 0; for (const a of list) h = Math.max(h, f(x, z, ...a)); return h; };
const PEAKS = [], ISLES = [[0, 0, 31]];
for (let i = 0; i < 8; i++) { const a = i * .785 + .5; PEAKS.push([Math.cos(a) * 73, Math.sin(a) * 73, 20 + i % 3 * 3, 20 + i * 5 % 12]); PEAKS.push([Math.cos(a + .39) * 118, Math.sin(a + .39) * 118, 27, 34 + i * 7 % 15]); }
for (const [a, r] of [[.25, 25], [1.35, 20], [2.45, 27], [3.6, 21], [4.7, 26], [5.6, 17]]) ISLES.push([Math.cos(a) * (40 + r), Math.sin(a) * (40 + r), r]);
for (let i = 0; i < 9; i++) { const a = i * .7 + .75, d = 108 + i * 7 % 17; ISLES.push([Math.cos(a) * d, Math.sin(a) * d, 11 + i * 3 % 9]); }
const isle = (x, z) => { let d = 1e9; for (const [a, b, r] of ISLES) d = Math.min(d, Math.hypot(x - a, z - b) - r); return d + (soft(x * 1.3, z * 1.3) - .5) * 7; };
const seaLine = x => 35 + 9 * Math.sin(x * .045 + .6) + 5 * Math.sin(x * .11) - 20 * Math.exp(-(((x + 62) / 24) ** 2));
// 같은 시대에서 고르는 환경. wet: 물(낭떠러지는 골짜기), hi: 산 높이
const n0 = (id, a, b = 1) => ['n', a, b, id];
const ENV = [
  { id: 'base', name: '원래 땅', sub: '이 시대의 섬에서 도전 5가지' },
  { id: 'coast', name: '해안가', sub: '긴 모래밭과 작은 섬', wet: (x, z) => Math.min(z - seaLine(x), Math.hypot(x - 34, z - 66) - 13, Math.hypot(x + 6, z - 88) - 9, Math.hypot(x - 84, z - 92) - 15), hi: (x, z, f) => Math.max(blobs([[-84, -70, 26, 17], [30, -92, 28, 19], [92, -60, 24, 15], [-20, -104, 20, 11]], f, x, z), hill(x, z, 84, 94, 13, 5), range(x, z, 26)),
    steps: [['바닷가 첫 마을', ['nearwet', 4, 2]], ['바다 위로 길 내기', ['bridge', 4, 2], n0('ice', 1)], ['북적이는 항구 도시', ['shops', 5, 2], ['pop', 120, 30]]] },
  { id: 'mount', name: '산악', sub: '높은 산에 둘러싸인 골짜기', wet: (x, z) => 3.4 - Math.abs(x + 25 + 9 * Math.sin(z * .043)), hi: (x, z, f, dry) => { let h = 0; for (const [a, b, r, k] of PEAKS) h = Math.max(h, dry ? mesa(x, z, a, b, r * .8, k * .55) : peak(x, z, a, b, r, k)); return Math.max(h, range(x, z, dry ? 52 : 78, 112, 195)) * sm(4, 15, Math.abs(x + 25 + 9 * Math.sin(z * .043))); },
    steps: [['산기슭에 모여 살기', ['foot', 4, 2]], ['산을 지키는 숲', ['nature', 12, 5], ['bridge', 2, 1]], ['높은 산의 도시', ['pop', 120, 30], n0('police', 1)]] },
  { id: 'river', name: '강가', sub: '넓은 강이 땅을 셋으로 나눠요', wet: (x, z) => Math.max(8.5 - Math.abs(x - 30 - 9 * Math.sin(z * .04)), x < 32 ? 3.8 - Math.abs(z - 30 - 6 * Math.sin(x * .06)) : -99), hi: (x, z, f) => Math.max(blobs([[-88, -84, 26, 14], [96, -96, 22, 13], [98, 40, 20, 10], [-96, 86, 24, 12]], f, x, z), range(x, z, 17)),
    steps: [['강가에 자리 잡기', ['nearwet', 4, 2]], ['큰 강에 다리 놓기', ['bridge', 5, 2], ['across', 3, 1]], ['세 갈래 땅의 도시', ['lands', 3, 2], ['pop', 120, 30]]] },
  { id: 'cliff', name: '낭떠러지', sub: '깊은 골짜기와 바다 절벽', deep: 17, wet: (x, z) => { const nn = (soft(x * 1.9, z * 1.9) - .5) * 4; return Math.max(6.4 - Math.abs(x - 28 - 6 * Math.sin(z * .06)) + nn * .5, z - 56 - 6 * Math.sin(x * .07) + 16 * Math.exp(-(((x + 52) / 16) ** 2)) + nn); }, hi: (x, z, f) => Math.max(blobs([[-84, -62, 27, 20], [-30, -100, 24, 15], [70, -96, 27, 21], [102, -20, 20, 14]], f, x, z), range(x, z, 34)),
    steps: [['낭떠러지 위 첫 마을', n0('house', 4, 2), ['nearwet', 2, 1]], ['골짜기를 잇는 다리', ['bridge', 4, 2], ['across', 3, 1]], ['절벽 위의 도시', ['pop', 120, 30], ['nature', 8, 4]]] },
  { id: 'isles', name: '여러 섬', sub: '다리로 이어 가는 작은 섬들', sea: 1, wet: isle, hi: (x, z, f) => blobs([[ISLES[1][0] + 7, ISLES[1][1], 13, 9], [ISLES[3][0] - 8, ISLES[3][1], 15, 13], [ISLES[5][0], ISLES[5][1] - 8, 14, 10], [ISLES[8][0], ISLES[8][1], 11, 9], [ISLES[11][0], ISLES[11][1], 10, 8]], f, x, z),
    steps: [['첫 섬 가꾸기', n0('house', 4, 2), ['nature', 4, 2]], ['섬과 섬 잇기', ['bridge', 3, 2], ['lands', 2, 2]], ['세 섬의 나라', ['lands', 3, 2], ['pop', 120, 30]]] }
];
const EBY = Object.fromEntries(ENV.map(e => [e.id, e])), BY = {}, lim = v => clamp(v, -R, R);
// 도시 하나 = '시대' 또는 '시대@환경'. 처음 쓸 때 땅 모양을 만든다
function get(id) {
  if (BY[id]) return BY[id]; const [era, en = 'base'] = String(id).split('@'), b = W[WI[era]], e = EBY[en]; if (!b || !e || !b.wet || id === era + '@base') return null;
  if (en === 'base') { const w = b, ws = b.wet, hs = b.hi, rail = id === 'green'; w.era = w.id; w.env = 'base'; w.sea2 = 1; w.D = (x, z) => Math.max(coast(x, z), ws(x, z)); w.M = (x, z) => { if (Math.max(Math.abs(x), Math.abs(z)) > HALF) return 0; let h = hs(x, z); for (let i = 0; i < RIM.length; i++) h = Math.max(h, rim(w, i, x, z)); h *= edge(x, z); return h < .12 ? 0 : h * sm(2, -3, ws(x, z)); }; return BY[id] = w; }
  const f = b.dry || era === 'jungle' && en === 'cliff' ? (x, z, a, c, r, h) => mesa(x, z, a, c, r * .85, h * .8) : peak, D = (x, z) => e.wet(lim(x), lim(z)), rail = (x, z) => era !== 'green' ? 1 : sm(4, 9, Math.abs(Math.max(Math.abs(x), Math.abs(z)) - HALF - 3.4));   // 초록 섬에서는 기찻길 자리를 비워 둔다
  return BY[id] = { ...b, id, era, env: en, name: `${b.name} ${e.name}`, sub: e.sub, open: 0, lava: null, surprise: b.surprise.map(k => k === 'ash' ? 'log' : k), steps: e.steps, wet: D, D, sea2: e.sea, deep: e.deep || 0, strata: b.strata || (en === 'cliff' ? .7 : 0), cap: en === 'mount' && !b.dry && era !== 'jungle' ? 34 : b.cap,
    M: (x, z) => { const h = e.hi(x, z, f, b.dry) * rail(x, z); return h < .12 ? 0 : h * sm(2, -3, D(x, z)); } };
}
W.forEach(w => get(w.id));
// 도시 능력: 작은 미션을 깰 때마다 하나씩 자란다
const AB = {
  tax: ['세금 더하기', '주민 세금이 단계마다 10%씩 늘어요'], shop: ['가게 솜씨', '가게가 버는 코인이 단계마다 15%씩 늘어요'], fast: ['바쁜 가게', '가게에 코인과 별이 더 빨리 생겨요'], sale: ['건물 할인', '건물값이 단계마다 5%씩 내려가요'],
  joy: ['행복한 마을', '주민 행복이 단계마다 3씩 올라요'], study: ['공부 왕', '문제를 한 번에 맞히면 선물이 더 커져요'], hero: ['돌발 해결사', '돌발 미션 선물이 단계마다 30%씩 커져요'], festa: ['불꽃놀이', '밤마다 하늘에 불꽃이 더 자주 터져요'],
  bird: ['동물 친구', '새와 나비가 더 많이 놀러 와요'], crowd: ['북적북적', '거리에 사람들이 더 많이 나와요']
};
const ABN = ['shop', 'joy', 'festa', 'sale', 'tax', 'study', 'fast', 'hero'], ABE = ['festa', 'bird', 'fast', 'crowd', 'joy', 'study', 'hero', 'bird'];
const abilityFor = (wi, step, easy) => (easy ? ABE : ABN)[(wi * 3 + step * (easy ? 1 : 1) + (wi >> 1)) % 8];
window.Worlds = { W, ENV, get, R, HALF, AB, abilityFor, sm, soft, COIN: [150, 250, 350, 500, 1500], STAR: [2, 2, 3, 3, 10], ECOIN: [150, 300, 800], ESTAR: [2, 2, 5] };
})();
