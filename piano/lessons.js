// 피아노 타자 극장: 연습할 글자와 낱말
window.LESSONS = (() => {
  // 두벌식: 자판 위치(event.code) → 한글
  const ROW = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  const KO = { Q: 'ㅂ', W: 'ㅈ', E: 'ㄷ', R: 'ㄱ', T: 'ㅅ', Y: 'ㅛ', U: 'ㅕ', I: 'ㅑ', O: 'ㅐ', P: 'ㅔ', A: 'ㅁ', S: 'ㄴ', D: 'ㅇ', F: 'ㄹ', G: 'ㅎ', H: 'ㅗ', J: 'ㅓ', K: 'ㅏ', L: 'ㅣ', Z: 'ㅋ', X: 'ㅌ', C: 'ㅊ', V: 'ㅍ', B: 'ㅠ', N: 'ㅜ', M: 'ㅡ' };
  const SH = { Q: 'ㅃ', W: 'ㅉ', E: 'ㄸ', R: 'ㄲ', T: 'ㅆ', O: 'ㅒ', P: 'ㅖ' };
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
  const SPLIT = { ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ', ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ' };
  // 글자 하나를 치는 순서로 나눠요. 값 → ㄱㅏㅂㅅ
  const keysOf = ch => { const n = ch.charCodeAt(0) - 0xAC00; if (n < 0 || n > 11171) return [ch.toLowerCase()]; const a = [CHO[Math.floor(n / 588)], JUNG[Math.floor(n % 588 / 28)], JONG[n % 28]].filter(x => x !== ' '); return a.flatMap(x => [...(SPLIT[x] || x)]); };
  const NAME = { ㄱ: '기역', ㄴ: '니은', ㄷ: '디귿', ㄹ: '리을', ㅁ: '미음', ㅂ: '비읍', ㅅ: '시옷', ㅇ: '이응', ㅈ: '지읒', ㅊ: '치읓', ㅋ: '키읔', ㅌ: '티읕', ㅍ: '피읖', ㅎ: '히읗', ㅏ: '아', ㅑ: '야', ㅓ: '어', ㅕ: '여', ㅗ: '오', ㅛ: '요', ㅜ: '우', ㅠ: '유', ㅡ: '으', ㅣ: '이', ㅐ: '애', ㅔ: '에', ㄲ: '쌍기역', ㄸ: '쌍디귿', ㅃ: '쌍비읍', ㅆ: '쌍시옷', ㅉ: '쌍지읒', ㅒ: '얘', ㅖ: '예',
    1: '일', 2: '이', 3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠', 8: '팔', 9: '구', 10: '십' };
  const w = s => s.trim().split(/\s+/).map(x => ({ w: x }));
  const m = s => s.trim().split('\n').map(l => { const i = l.indexOf(':'); return { w: l.slice(0, i).trim(), m: l.slice(i + 1).trim() }; });

  const easyWords = w('나비 나무 모자 바나나 우유 포도 토마토 구두 가지 거미 고기 기차 노루 다리 도토리 두부 머리 무지개 바다 바지 버스 보리 비누 사자 소나무 아기 아버지 어머니 오리 오이 이마 자두 조개 주스 지도 치마 카드 코 코끼리 타조 파도 피리 하마 호두 호수 가수 고구마 다리미 라디오 미소 배 새우 세수 해 개미 매미 노래 모래 베개 지우개 네모 세모').filter(x => ![...x.w].some(c => keysOf(c).some(k => 'ㄲㄸㅃㅆㅉ'.includes(k))));
  const finalWords = w('감 곰 공 김밥 강 산 눈 별 달 밤 문 손 발 집 책 컵 콩 풀 기린 가방 거울 건물 구름 나물 농장 당근 동생 라면 마늘 물감 바람 반지 비행기 사탕 수박 시장 신발 안경 양말 연필 우산 운동장 인형 자동차 잠자리 전철 창문 친구 칫솔 침대 크레용 필통 하늘 학교 한글 할머니 호랑이 강아지 공룡 냉장고 눈사람 선물 생일 줄넘기 김치 달팽이 장난감');
  const words = w('가족 거북선 경찰서 계단 고속도로 공기청정기 과일 교과서 국어사전 그림자 기차역 나침반 냉장고 놀이공원 대한민국 도서관 돋보기 망원경 문화유산 미끄럼틀 바이올린 박물관 발전소 비밀번호 사과나무 색연필 세계지도 소방관 수영장 숙제 신호등 아이스크림 여행 연주회 올림픽 우체국 운동회 음악회 자전거 전화기 정류장 지하철 체육관 축구공 컴퓨터 태권도 텔레비전 피아노 한라산 할아버지 햄버거 호랑이 화요일 태극기 건반 무대 박수 지휘자 관객 악보 리듬 화음');
  const idioms = m(`일석이조: 한 가지 일로 두 가지 이득을 봄
고진감래: 힘든 일 끝에 즐거움이 옴
대기만성: 큰 사람은 늦게 이루어짐
유비무환: 미리 준비하면 걱정이 없음
동문서답: 묻는 말과 다른 엉뚱한 대답
작심삼일: 결심이 사흘을 가지 못함
다다익선: 많으면 많을수록 좋음
이심전심: 말하지 않아도 마음이 통함
역지사지: 처지를 바꾸어 생각해 봄
우공이산: 꾸준히 하면 큰일도 이룸
칠전팔기: 여러 번 실패해도 다시 일어남
십중팔구: 열 가운데 여덟이나 아홉
막상막하: 누가 더 나은지 가리기 어려움
구사일생: 여러 번 죽을 고비를 넘기고 살아남
백발백중: 쏘는 것마다 모두 맞음
온고지신: 옛것을 익혀 새것을 앎
죽마고우: 어릴 때부터 친한 벗
전화위복: 나쁜 일이 오히려 좋은 일이 됨
오리무중: 어떻게 된 일인지 알 길이 없음
선견지명: 앞일을 미리 내다보는 지혜
자업자득: 자기가 한 일의 결과를 자기가 받음
금시초문: 이제야 처음 들음
어부지리: 둘이 다투는 사이 다른 사람이 이득을 봄
청출어람: 제자가 스승보다 나음
형설지공: 어려움 속에서도 부지런히 공부함
결초보은: 죽어서도 은혜를 잊지 않고 갚음
과유불급: 지나친 것은 모자란 것과 같음
마이동풍: 남의 말을 귀담아듣지 않음
사필귀정: 모든 일은 바르게 돌아감
풍전등화: 바람 앞의 등불처럼 위태로움`);
  const science = m(`광합성: 식물이 빛으로 양분을 만드는 일
증산작용: 잎에서 물이 수증기로 나가는 것
기공: 잎에서 공기가 드나드는 작은 구멍
지진: 땅이 흔들리며 갈라지는 현상
화산: 마그마가 땅 위로 나온 산
퇴적암: 쌓인 알갱이가 굳어서 된 돌
화석: 옛 생물의 몸이나 흔적이 남은 것
자전: 지구가 스스로 도는 것
공전: 지구가 태양 둘레를 도는 것
위성: 행성 둘레를 도는 천체
중력: 지구가 물체를 끌어당기는 힘
마찰력: 닿은 면에서 움직임을 막는 힘
부력: 물이 물체를 밀어 올리는 힘
전도체: 전기가 잘 통하는 물질
전자석: 전기가 흐를 때만 자석이 되는 것
산소: 불이 타는 데 필요한 기체
이산화탄소: 불을 끌 때 쓰는 기체
용해: 물질이 액체에 고르게 녹는 것
산성: 푸른 리트머스를 붉게 바꾸는 성질
염기성: 붉은 리트머스를 푸르게 바꾸는 성질
렌즈: 빛을 모으거나 퍼뜨리는 유리
굴절: 빛이 꺾여 나아가는 현상
반사: 빛이 부딪쳐 되돌아오는 현상
습도: 공기 속에 수증기가 있는 정도
기압: 공기가 누르는 힘
세균: 아주 작은 한 개짜리 생물
생태계: 생물과 환경이 서로 주고받는 세계
단열: 열이 오가지 못하게 막는 것`);
  const sentences = m(`천천히 정확하게 치면 음악이 살아나요: 
가는 말이 고와야 오는 말이 곱다: 내가 좋게 말해야 남도 좋게 말함
천 리 길도 한 걸음부터: 무슨 일이든 시작이 중요함
낮말은 새가 듣고 밤말은 쥐가 듣는다: 말은 늘 조심해야 함
백지장도 맞들면 낫다: 쉬운 일도 함께하면 더 쉬움
돌다리도 두들겨 보고 건너라: 아는 일도 조심해야 함
티끌 모아 태산: 작은 것도 모이면 커짐
원숭이도 나무에서 떨어진다: 잘하는 사람도 실수할 때가 있음
공든 탑이 무너지랴: 정성을 다한 일은 헛되지 않음
우물을 파도 한 우물을 파라: 한 가지 일을 끝까지 해야 함
세 살 버릇 여든까지 간다: 어릴 때 버릇은 고치기 어려움
호랑이도 제 말 하면 온다: 그 자리에 없다고 흉보면 안 됨
오늘 배운 것을 동생에게 가르쳐 주자: 
별은 밤하늘에서 반짝이고 우리는 무대에서 빛난다: `);
  const enShort = m(`cat: 고양이
dog: 개
sun: 해
red: 빨간색
pig: 돼지
bus: 버스
hat: 모자
cup: 컵
egg: 달걀
ant: 개미
bed: 침대
box: 상자
bee: 벌
cow: 소
fox: 여우
hen: 암탉
pen: 펜
map: 지도
ten: 열, 10
sea: 바다
tea: 차
bat: 박쥐
nut: 견과
net: 그물`);
  const enWords = m(`music: 음악
piano: 피아노
stage: 무대
planet: 행성
friend: 친구
family: 가족
winter: 겨울
summer: 여름
school: 학교
science: 과학
history: 역사
library: 도서관
dinosaur: 공룡
mountain: 산
rainbow: 무지개
kitchen: 부엌
weather: 날씨
picture: 그림
teacher: 선생님
morning: 아침
airplane: 비행기
hospital: 병원
language: 언어
question: 질문
answer: 답
animal: 동물
orange: 오렌지
yellow: 노란색
strong: 힘센
quiet: 조용한
brave: 용감한
journey: 여행
treasure: 보물
energy: 에너지
nature: 자연
future: 미래`);
  const enSent = m(`practice makes perfect: 연습하면 완벽해진다
i can play the piano: 나는 피아노를 칠 수 있다
the music is beautiful: 음악이 아름답다
we are a happy family: 우리는 행복한 가족이다
the earth goes around the sun: 지구는 태양 둘레를 돈다
better late than never: 늦더라도 안 하는 것보다 낫다
look before you leap: 뛰기 전에 살펴라
two heads are better than one: 두 사람이 한 사람보다 낫다
my brother is good at soccer: 내 동생은 축구를 잘한다
where there is a will there is a way: 뜻이 있는 곳에 길이 있다`);

  const muls = []; for (let a = 2; a <= 5; a++) for (let b = 2; b <= 9; b++) muls.push({ w: a + '×' + b, a: a * b });
  const calc = [['12×4', 48], ['96÷8', 12], ['15×6', 90], ['7×8', 56], ['144÷12', 12], ['25×4', 100], ['9×9', 81], ['80의 25%', 20], ['60의 ½', 30], ['0.5×40', 20], ['90의 ⅓', 30], ['72÷6', 12], ['16×3', 48], ['8×7', 56], ['200의 10%', 20], ['3×27', 81], ['450÷5', 90], ['50의 2배', 100], ['¾×40', 30], ['1.2×10', 12], ['0.1×480', 48], ['⅔×84', 56], ['0.9×100', 90], ['12.5×8', 100], ['36의 ⅓', 12]].map(([w, a]) => ({ w, a }));

  // lang: ko 한글 · num 수 · en 영어(한글 단계 세 개에서 별 2개를 받으면 열려요)
  const letters = (id, t, set, lang = 'ko', say) => ({ id, t, set: set.split(' '), kind: 'letter', lang, say });
  const STAGES = {
    rinwoo: [
      letters('r1', 'ㄱ ㄴ ㅏ', 'ㄱ ㄴ ㅏ'), letters('r2', 'ㄷ ㄹ ㅗ', 'ㄷ ㄹ ㅗ'), letters('r3', 'ㅁ ㅂ ㅜ', 'ㅁ ㅂ ㅜ'), letters('r4', 'ㅅ ㅇ ㅣ', 'ㅅ ㅇ ㅣ'), letters('r5', 'ㅈ ㅎ ㅓ', 'ㅈ ㅎ ㅓ'), letters('r6', '다섯 글자', 'ㄱ ㄴ ㅁ ㅏ ㅗ'),
      letters('rn1', '1 2 3', '1 2 3', 'num'), letters('rn2', '4 5 6', '4 5 6', 'num'), letters('rn3', '1 2 3 4 5', '1 2 3 4 5', 'num'),
      letters('re1', 'A B C', 'a b c', 'en'), letters('re2', 'D E F', 'd e f', 'en')],
    yeonwoo: [
      letters('y1', '글자 여섯 개', 'ㄱ ㄴ ㅁ ㅅ ㅏ ㅗ'), { id: 'y2', t: '낱말', s: '나비, 우유', pool: easyWords, kind: 'word', lang: 'ko', keys: 7 }, { id: 'y3', t: '받침 낱말', s: '곰, 기린', pool: finalWords, kind: 'word', lang: 'ko', keys: 8 },
      { id: 'y4', t: '곱하기', s: '2×3 = 6', pool: muls, kind: 'calc', lang: 'num', keys: 5 }, letters('y5', 'A부터 F까지', 'a b c d e f', 'en'), { id: 'y6', t: '영어 낱말', s: 'cat, sun', pool: enShort, kind: 'word', lang: 'en', keys: 8 }],
    siwoo: [
      { id: 's1', t: '낱말', s: '도서관, 태권도', pool: words, kind: 'word', lang: 'ko', keys: 12 }, { id: 's2', t: '사자성어', s: '일석이조', pool: idioms, kind: 'word', lang: 'ko', keys: 13 }, { id: 's3', t: '과학 용어', s: '광합성, 부력', pool: science, kind: 'word', lang: 'ko', keys: 13 },
      { id: 's4', t: '빠른 셈', s: '12×4, 80의 25%', pool: calc, kind: 'calc', lang: 'num', keys: 7 }, { id: 's5', t: '영어 단어', s: 'planet, music', pool: enWords, kind: 'word', lang: 'en', keys: 13 }],
    siwooKey: [
      letters('k1', '기본 자리', 'ㅁ ㄴ ㅇ ㄹ ㅓ ㅏ ㅣ'), letters('k2', '가운데와 윗자리', 'ㅎ ㅗ ㅂ ㅈ ㄷ ㄱ ㅅ ㅛ ㅕ ㅑ ㅐ ㅔ'), letters('k3', '아랫자리', 'ㅋ ㅌ ㅊ ㅍ ㅠ ㅜ ㅡ'), letters('k4', '쌍자음 (Shift)', 'ㅃ ㅉ ㄸ ㄲ ㅆ ㅏ ㅗ ㅣ'),
      { id: 'k5', t: '낱말', s: '도서관, 태권도', pool: words, kind: 'word', lang: 'ko' }, { id: 'k6', t: '사자성어', s: '뜻도 함께 나와요', pool: idioms, kind: 'word', lang: 'ko' }, { id: 'k7', t: '과학 용어', s: '뜻도 함께 나와요', pool: science, kind: 'word', lang: 'ko' }, { id: 'k8', t: '속담과 문장', s: '띄어쓰기까지', pool: sentences, kind: 'word', lang: 'ko' },
      letters('ke1', '영어 기본 자리', 'a s d f g h j k l', 'en'), letters('ke2', '영어 모든 자리', 'q w e r t y u i o p z x c v b n m', 'en'), { id: 'ke3', t: '영어 단어', s: 'planet, music', pool: enWords, kind: 'word', lang: 'en' }, { id: 'ke4', t: '영어 문장', s: 'practice makes perfect', pool: enSent, kind: 'word', lang: 'en' }]
  };
  return { ROW, KO, SH, NAME, STAGES, keysOf };
})();
