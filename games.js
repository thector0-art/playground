// 슈연린팜 playground 게임 목록
// 새 게임을 만들면 아래에 한 줄(한 덩어리)만 추가하면 메인 화면에 자동으로 나와요.
//  kids: 'siwoo' 시우, 'yeonwoo' 연우, 'rinwoo' 린우
//  cat : 'move' 모험·액션, 'study' 공부, 'make' 만들기·꾸미기, 'think' 생각 퍼즐
window.KIDS = [
  { id: 'all',     name: '모두',  emoji: '🏡', color: '#7bc67e' },
  { id: 'siwoo',   name: '시우',  emoji: '🚀', color: '#4f8df5' },
  { id: 'yeonwoo', name: '연우',  emoji: '⭐', color: '#f5a623' },
  { id: 'rinwoo',  name: '린우',  emoji: '🎀', color: '#f06fa4' }
];

window.CATS = [
  { id: 'move',  name: '모험·액션',   emoji: '🏃', color: '#4f8df5' },
  { id: 'study', name: '공부 놀이',   emoji: '📚', color: '#f5a623' },
  { id: 'make',  name: '만들기·꾸미기', emoji: '🎨', color: '#f06fa4' },
  { id: 'think', name: '생각 퍼즐',   emoji: '🧩', color: '#8e6cf0' }
];

window.GAMES = [
  { id: 'jump',      title: '시우의 우주 점프맵',      emoji: '🚀', url: 'https://thector0-art.github.io/Siwoo_jumpgame/',
    desc: '빙글빙글 탑을 올라 로켓 타고 우주로!', kids: ['siwoo'], cat: 'move', bg: ['#1d2b64', '#6a5af9'] },
  { id: 'monster',   title: '지우와 연우의 몬스터 대모험', emoji: '🐾', url: 'https://thector0-art.github.io/Pokemon/',
    desc: '몬스터 친구를 모으고 퀴즈로 모험해요', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'move', bg: ['#ff9a3c', '#ffd23f'] },
  { id: 'hangul',    title: '몬스터 한글 먹이주기',     emoji: '🍪', url: 'https://thector0-art.github.io/Monsterkorean/',
    desc: '한글을 맞히고 몬스터에게 밥을 줘요', kids: ['yeonwoo', 'rinwoo'], cat: 'study', bg: ['#43c6ac', '#a8e063'] },
  { id: 'salon',     title: '린우의 헤어살롱',         emoji: '💇', url: 'https://thector0-art.github.io/hairshop/',
    desc: '3D 인형 머리를 자르고 염색하고 꾸며요', kids: ['rinwoo', 'yeonwoo'], cat: 'make', bg: ['#ff8fb1', '#ffc3d8'] },
  { id: 'book',      title: '함께 만드는 그림책',       emoji: '📖', url: 'https://thector0-art.github.io/makePictureBook/',
    desc: '문장을 고르고 그림을 그려 나만의 책을', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'make', bg: ['#f7b733', '#fc4a1a'] },
  { id: 'origami',   title: '종이접기 스튜디오',       emoji: '🦢', url: 'https://thector0-art.github.io/Paper_art/',
    desc: '단계별로 따라 접고 자유롭게도 접어요', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'make', bg: ['#56ccf2', '#2f80ed'] },
  { id: 'unfold',    title: '종이 펼치기 퍼즐',        emoji: '🧩', url: 'https://thector0-art.github.io/paperPuzzle/',
    desc: '접고 자른 종이를 펼치면 어떤 모양일까?', kids: ['siwoo', 'yeonwoo'], cat: 'think', bg: ['#8e6cf0', '#c29ffa'] },
  { id: 'chest',     title: '시우의 보물상자 뽑기',     emoji: '🗝️', url: 'https://thector0-art.github.io/draw/',
    desc: '전설 장비를 뽑고, 5번마다 문제를 풀어요', kids: ['siwoo'], cat: 'study', bg: ['#3b2a5c', '#f6b52e'] },
  { id: 'gecko',     title: '게코와 불씨: 시우의 리듬 모험', emoji: '🦎', url: 'https://thector0-art.github.io/playground/gecko/',
    desc: '박자에 맞춰 톡! 리듬 세계지도와 대장 대결, 동생 놀이도 있어요', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'move', bg: ['#3fb36b', '#ff9d57'] },
  { id: 'letters',   title: '반짝섬 글자 모험',         emoji: '🏝️', url: 'https://thector0-art.github.io/playground/letters/',
    desc: '하루 두 쪽씩 한글과 숫자를 쓰는 60일 동화책', kids: ['rinwoo', 'yeonwoo'], cat: 'study', bg: ['#f2688f', '#3d8be8'] },
  { id: 'drawing',   title: '린우의 그림 꽃밭',         emoji: '🖍️', url: 'https://thector0-art.github.io/playground/drawing/',
    desc: '따라 그리고 색칠하면 그림이 살아나 꽃밭에서 놀아요', kids: ['rinwoo'], cat: 'make', bg: ['#ff8fbf', '#8edb8a'] },
  { id: 'tidy',      title: '우리집 정리 대작전',        emoji: '🧺', url: 'https://thector0-art.github.io/playground/tidy/',
    desc: '물건을 제자리에 쏙! 수납 퍼즐과 방 배치도 해요', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'think', bg: ['#8fd8c6', '#ffb36b'] },
  { id: 'blockcity', title: '뚝딱 블록섬',              emoji: '🏙️', url: 'https://thector0-art.github.io/playground/blockcity/',
    desc: '시대와 환경을 골라 문제를 풀며 도시를 짓고 걸어 다녀요', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'make', bg: ['#17a398', '#ffcf3f'] },
  { id: 'pipes',     title: '삼남매 토관 대모험',       emoji: '🥕', url: 'https://thector0-art.github.io/playground/pipes/',
    desc: '점프와 불꽃으로 4개 월드 16스테이지를 모험해요', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'move', bg: ['#5cc3f2', '#5fc748'] },
  { id: 'robot',     title: '연우의 변신 로봇 정비소',   emoji: '🤖', url: 'https://thector0-art.github.io/playground/robot/',
    desc: '접힌 부품을 돌리고 펴서 조립하고, 고장 난 로봇도 고쳐 출동해요', kids: ['yeonwoo', 'siwoo', 'rinwoo'], cat: 'make', bg: ['#1d6f8c', '#ffc62b'] },
  { id: 'darts',     title: '다트 게임',                emoji: '🎯', url: 'https://thector0-art.github.io/playground/darts/',
    desc: '조준하고 위로 휙! 카운트업·크리켓 대결과 혼자 연습까지', kids: ['siwoo'], cat: 'move', bg: ['#1f6b4a', '#e0593f'] }
];
