# 슈연린팜 playground 🏡

시우·연우·린우가 만든 게임을 한곳에서 여는 메인 페이지예요.

- 주소: https://thector0-art.github.io/playground/
- 앱 내려받기(늘 최신판): https://github.com/thector0-art/playground/raw/main/app/playground.apk
- 앱으로 만들기: [앱_만들기_가이드.md](앱_만들기_가이드.md)

## 보기 방식 6가지 (아래 메뉴에서 바꾸면 기억해요)
1. 👧 아이별 방: 위에서 시우·연우·린우를 고르면 그 아이 게임만 보여요 (기본)
2. 🗂️ 종류별 선반: 모험·액션 / 공부 놀이 / 만들기·꾸미기 / 생각 퍼즐로 나눠요
3. 🔲 큰 버튼: 글을 몰라도 그림만 보고 누르는 큰 버튼 (린우용)
4. 🪐 우주 지도: 가운데 슈연린팜 집 둘레를 도는 행성을 눌러요
5. 🌟 오늘의 추천: 날마다 바뀌는 추천 놀이 + 최근에 논 게임
6. 🖼️ 게임 설명: 한 줄에 게임 하나씩, 큰 플레이 화면 + 읽어 주는 한 줄 + 부모님용 설명

## 새 게임 추가하는 법
`games.js`의 `GAMES` 목록에 한 덩어리만 추가하면 모든 보기에 자동으로 나와요.

```js
{ id: 'new', title: '새 게임 이름', emoji: '🎈', url: 'https://thector0-art.github.io/저장소이름/',
  desc: '한 줄 설명', kids: ['siwoo', 'yeonwoo'], cat: 'study', bg: ['#색1', '#색2'],
  say: '아이에게 읽어 주는 한 줄', learn: '부모님께 보이는 설명' },
```
플레이 화면은 `shots/<id>.webp`(1280×800 화면을 800×500으로 줄인 것)로 넣어요. 없으면 그림(emoji)만 크게 나와요.

## 파일
- `index.html` 화면 · `games.js` 게임 목록 · `manifest.webmanifest`, `sw.js`, `icon*` 앱(홈 화면 설치) 준비 파일
- `gecko/` 게코와 불씨: 시우의 리듬 모험 · `letters/` 반짝섬 글자 모험 · `blockcity/` 뚝딱 블록섬 · `pipes/` 삼남매 토관 대모험 · `robot/` 연우의 변신 로봇 정비소 · `tidy/` 우리집 정리 대작전 · `drawing/` 린우의 그림 꽃밭 · `darts/` 다트 게임 · `cube/` 시우의 큐브 연구소 · `curie/` 큐리 키우기 3D · `piano/` 삼남매 피아노 타자 극장 · `science/` 과학 실험섬 (이 저장소 안에 들어 있는 게임)
- `letters/index.html`은 책(60일 학습), `letters/plus.js`는 내 섬·낱말 카드·새 놀이·큰 모험·다시 나오는 복습. 두 파일이 같은 폴더에 있어야 해요.
