// 슈연린팜 playground 게임 목록
// 새 게임을 만들면 아래에 한 줄(한 덩어리)만 추가하면 메인 화면에 자동으로 나와요.
//  kids: 'siwoo' 시우, 'yeonwoo' 연우, 'rinwoo' 린우
//  say : 아이에게 읽어 주는 한 줄, learn : 부모님께 보이는 설명
//  플레이 화면은 shots/<id>.webp (1280×800 화면을 800×500으로). 없으면 emoji만 나와요.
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
    desc: '빙글빙글 탑을 올라 로켓 타고 우주로!', kids: ['siwoo'], cat: 'move', bg: ['#1d2b64', '#6a5af9'],
    say: '폴짝폴짝 뛰어서 우주까지 올라가요!',
    learn: '타이밍 맞추기와 집중력. 중간중간 아이 수준에 맞춘 수학·영어·과학 문제가 나옵니다.' },
  { id: 'monster',   title: '지우와 연우의 몬스터 대모험', emoji: '🐾', url: 'https://thector0-art.github.io/Pokemon/',
    desc: '몬스터 친구를 모으고 퀴즈로 모험해요', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'move', bg: ['#ff9a3c', '#ffd23f'],
    say: '몬스터 친구랑 마을을 걸어 다니며 모험해요!',
    learn: '퀴즈를 맞혀 몬스터를 모으고 키우는 모험. 문제 풀이와 계획 세우기.' },
  { id: 'hangul',    title: '몬스터 한글 먹이주기',     emoji: '🍪', url: 'https://thector0-art.github.io/Monsterkorean/',
    desc: '한글을 맞히고 몬스터에게 밥을 줘요', kids: ['yeonwoo', 'rinwoo'], cat: 'study', bg: ['#43c6ac', '#a8e063'],
    say: '글자를 골라서 몬스터에게 밥을 줘요!',
    learn: '한글 글자와 낱말, 숫자, 영어. 시우는 사자성어와 초6 수준 문제로 나옵니다.' },
  { id: 'salon',     title: '린우의 헤어살롱',         emoji: '💇', url: 'https://thector0-art.github.io/hairshop/',
    desc: '3D 인형 머리를 자르고 염색하고 꾸며요', kids: ['rinwoo', 'yeonwoo'], cat: 'make', bg: ['#ff8fb1', '#ffc3d8'],
    say: '인형 머리를 자르고 예쁘게 꾸며 줘요!',
    learn: '색과 모양을 고르는 미적 감각, 순서대로 하기. 동물 미용실도 있습니다.' },
  { id: 'book',      title: '함께 만드는 그림책',       emoji: '📖', url: 'https://thector0-art.github.io/makePictureBook/',
    desc: '문장을 고르고 그림을 그려 나만의 책을', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'make', bg: ['#f7b733', '#fc4a1a'],
    say: '이야기를 고르고 그림을 그려서 내 책을 만들어요!',
    learn: '문장 고르기, 이야기 순서 이해, 그림으로 표현하기.' },
  { id: 'origami',   title: '종이접기 스튜디오',       emoji: '🦢', url: 'https://thector0-art.github.io/Paper_art/',
    desc: '단계별로 따라 접고 자유롭게도 접어요', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'make', bg: ['#56ccf2', '#2f80ed'],
    say: '종이를 차례차례 접어서 코끼리를 만들어요!',
    learn: '순서대로 따라 하기, 도형과 대칭, 손끝 조절. 실제 종이로 함께 접어도 좋습니다.' },
  { id: 'unfold',    title: '종이 펼치기 퍼즐',        emoji: '🧩', url: 'https://thector0-art.github.io/paperPuzzle/',
    desc: '접고 자른 종이를 펼치면 어떤 모양일까?', kids: ['siwoo', 'yeonwoo'], cat: 'think', bg: ['#8e6cf0', '#c29ffa'],
    say: '접어서 자른 종이를 펼치면 뭐가 될까요?',
    learn: '대칭과 공간 감각, 머릿속으로 모양을 돌려 보는 힘.' },
  { id: 'chest',     title: '시우의 보물상자 뽑기',     emoji: '🗝️', url: 'https://thector0-art.github.io/draw/',
    desc: '전설 장비를 뽑고, 5번마다 문제를 풀어요', kids: ['siwoo'], cat: 'study', bg: ['#3b2a5c', '#f6b52e'],
    say: '반짝! 상자를 열면 어떤 보물이 나올까요?',
    learn: '확률과 문제 풀이. 5번 뽑을 때마다 문제가 나오고, 실제 돈은 쓰지 않습니다.' },
  { id: 'gecko',     title: '게코와 불씨: 시우의 리듬 모험', emoji: '🦎', url: 'https://thector0-art.github.io/playground/gecko/',
    desc: '박자에 맞춰 톡! 리듬 세계지도와 대장 대결, 동생 놀이도 있어요', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'move', bg: ['#3fb36b', '#ff9d57'],
    say: '쿵짝! 음악에 맞춰서 톡 눌러요!',
    learn: '박자와 음표, 귀 기울여 듣기. 동생을 위한 쉬운 놀이도 있습니다.' },
  { id: 'letters',   title: '반짝섬 글자 모험',         emoji: '🏝️', url: 'https://thector0-art.github.io/playground/letters/',
    desc: '하루 두 쪽씩 한글과 숫자를 쓰는 60일 동화책', kids: ['rinwoo', 'yeonwoo'], cat: 'study', bg: ['#f2688f', '#3d8be8'],
    say: '글자를 따라 써서 요정 초롱이를 도와줘요!',
    learn: '한글과 숫자를 획순대로 쓰기. 하루 두 쪽씩 60일 동안 이어집니다.' },
  { id: 'drawing',   title: '린우의 그림 꽃밭',         emoji: '🖍️', url: 'https://thector0-art.github.io/playground/drawing/',
    desc: '따라 그리고 색칠하면 그림이 살아나 꽃밭에서 놀아요', kids: ['rinwoo'], cat: 'make', bg: ['#ff8fbf', '#8edb8a'],
    say: '점선을 따라 그리면 그림이 살아나요!',
    learn: '선 따라 긋기, 색칠하기, 손 힘 조절. 글자를 배우기 전 연습으로 좋습니다.' },
  { id: 'tidy',      title: '우리집 정리 대작전',        emoji: '🧺', url: 'https://thector0-art.github.io/playground/tidy/',
    desc: '방을 화면 가득 키워 치우고, 미션을 깨서 내 방처럼 꾸며요', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'think', bg: ['#8fd8c6', '#ffb36b'],
    say: '방을 크게 키워서 물건을 제자리에 쏙 넣어요!',
    learn: '같은 것끼리 나누기, 수 세기, 정리 습관. 방마다 미션 네 가지가 있고, 진짜 우리 집 미션은 부모님이 비밀번호로 확인해 줍니다. 시우는 수납 퍼즐과 방 배치까지 합니다.' },
  { id: 'blockcity', title: '뚝딱 블록섬',              emoji: '🏙️', url: 'https://thector0-art.github.io/playground/blockcity/',
    desc: '시대와 환경을 골라 문제를 풀며 도시를 짓고 걸어 다녀요', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'make', bg: ['#17a398', '#ffcf3f'],
    say: '길을 놓고 집을 지어서 내 도시를 만들어요!',
    learn: '계획 세우기와 코인 쓰기, 옛 시대 알아보기. 건물을 지을 때 문제를 풉니다.' },
  { id: 'pipes',     title: '삼남매 토관 대모험',       emoji: '🥕', url: 'https://thector0-art.github.io/playground/pipes/',
    desc: '점프와 불꽃으로 4개 월드 16스테이지를 모험해요', kids: ['siwoo', 'yeonwoo', 'rinwoo'], cat: 'move', bg: ['#5cc3f2', '#5fc748'],
    say: '달리고 점프해서 동물 친구를 구해요!',
    learn: '순발력과 끈기. 어려움을 쉬움·보통·고전에서 고를 수 있습니다.' },
  { id: 'robot',     title: '연우의 변신 로봇 정비소',   emoji: '🤖', url: 'https://thector0-art.github.io/playground/robot/',
    desc: '접힌 부품을 돌리고 펴서 조립하고, 고장 난 로봇도 고쳐 출동해요', kids: ['yeonwoo', 'siwoo', 'rinwoo'], cat: 'make', bg: ['#1d6f8c', '#ffc62b'],
    say: '부품을 돌리고 펴서 로봇을 변신시켜요!',
    learn: '모양 맞추기와 공간 감각, 원인을 찾아 고치기.' },
  { id: 'darts',     title: '다트 게임',                emoji: '🎯', url: 'https://thector0-art.github.io/playground/darts/',
    desc: '조준하고 위로 휙! 카운트업·크리켓 대결과 혼자 연습까지', kids: ['siwoo'], cat: 'move', bg: ['#1f6b4a', '#e0593f'],
    say: '다트판을 보고 휙! 가운데를 맞혀요!',
    learn: '집중과 힘 조절, 점수 더하기. 혼자 기록에 도전하거나 가족과 겨룰 수 있습니다.' }
];
