// 피아노 타자 극장: 악보
// 가락은 저작권 보호기간이 끝난 곡, 구전 민요, 이 게임에 새로 지은 곡만 넣어요. 반주는 모두 게임이 새로 만들어 연주해요.
//  m  가락: 음이름+옥타브:길이(박). 옥타브와 길이는 안 쓰면 앞의 것을 이어 써요. R은 쉼표, |는 마디.
//  c  마디마다 화음(한 마디에 둘이면 쉼표). 못갖춘마디가 있으면 첫 화음은 '-'.
//  st 반주 모양: arp 펼침 · waltz 왈츠 · march 행진 · pop 드럼 · soft 잔잔 · rag 래그타임 · chip 8비트 · jig 뱃노래 · dance 댄스 · epic 웅장
//  key 조표(없으면 C) · ts 박자표(없으면 bar로 정해요)
//  src 저작권 근거
window.SONGS = [
  // ───────── 동요
  { id: 'twinkle', g: 'kids', t: '작은 별', by: '프랑스 옛 노래', bpm: 100, bar: 4, st: 'arp', easy: 1, src: '1761년에 처음 출판된 프랑스 옛 노래',
    m: 'C4:1 C G G | A A G:2 | F:1 F E E | D D C:2 | G:1 G F F | E E D:2 | G:1 G F F | E E D:2 | C:1 C G G | A A G:2 | F:1 F E E | D D C:2',
    c: 'C F,C F,C G,C C,F C,G C,F C,G C F,C F,C G,C' },
  { id: 'butterfly', g: 'kids', t: '나비야', by: '독일 민요', bpm: 104, bar: 4, st: 'arp', easy: 1, src: '19세기 독일 민요 가락',
    m: 'G4:1 E E:2 | F:1 D D:2 | C:1 D E F | G G G:2 | G:1 E E E | F D D D | C E G G | E E E:2 | D:1 D D D | D E F:2 | E:1 E E E | E F G:2 | G:1 E E:2 | F:1 D D:2 | C:1 E G G | E E E:2',
    c: 'C G C G C G C C G G C C C G C C' },
  { id: 'plane', g: 'kids', t: '비행기', by: '로웰 메이슨', bpm: 108, bar: 4, st: 'arp', easy: 1, rep: 2, src: '작곡가가 1872년에 세상을 떠나 보호기간이 끝남',
    m: 'E4:1.5 D:.5 C:1 D | E E E:2 | D:1 D D:2 | E:1 G G:2 | E:1.5 D:.5 C:1 D | E E E E | D D E D | C:4', c: 'C C G C C C G C' },
  { id: 'london', g: 'kids', t: '런던 다리', by: '영국 옛 노래', bpm: 112, bar: 4, st: 'march', easy: 1, rep: 2, src: '영국 전래 동요',
    m: 'G4:1.5 A:.5 G:1 F | E F G:2 | D:1 E F:2 | E:1 F G:2 | G:1.5 A:.5 G:1 F | E F G:2 | D:2 G | E:1 C:3', c: 'C C G C C C G C' },
  { id: 'jacques', g: 'kids', t: '우리 서로 학교 길에', by: '프랑스 옛 노래', bpm: 108, bar: 4, st: 'arp', easy: 1, rep: 2, src: '프랑스 전래 동요(프레르 자크)',
    m: 'C4:1 D E C | C D E C | E F G:2 | E:1 F G:2 | G:.5 A G F E:1 C | G:.5 A G F E:1 C | C G3 C4:2 | C:1 G3 C4:2', c: 'C C C C C C C,G C' },
  { id: 'birthday', g: 'kids', t: '생일 축하 노래', by: '밀드레드 힐', bpm: 96, bar: 3, st: 'waltz', easy: 1, rep: 2, src: '작곡가 1916년, 함께 쓴 동생 1946년에 세상을 떠나 보호기간이 끝남',
    m: 'G4:.75 G:.25 | A:1 G C5 | B4:2 G:.75 G:.25 | A:1 G D5 | C:2 G4:.75 G:.25 | G5:1 E C | B4 A F5:.75 F:.25 | E:1 C D | C:2', c: '- C G G C C F C,G C' },
  { id: 'jingle', g: 'kids', t: '징글벨', by: '제임스 피어폰트', bpm: 126, bar: 4, st: 'march', easy: 1, src: '1857년 곡, 보호기간이 끝남',
    m: 'E4:1 E E:2 | E:1 E E:2 | E:1 G C:1.5 D:.5 | E:4 | F:1 F F:1.5 F:.5 | F:1 E E E:.5 E | E:1 D D E | D:2 G | E:1 E E:2 | E:1 E E:2 | E:1 G C:1.5 D:.5 | E:4 | F:1 F F:1.5 F:.5 | F:1 E E E:.5 E | G:1 G F D | C:4',
    c: 'C C C C F C G G C C C C F C G C' },
  { id: 'macdonald', g: 'kids', t: '맥도날드 아저씨네 농장', by: '미국 옛 노래', bpm: 116, bar: 4, st: 'march', easy: 1, src: '구전 동요',
    m: 'C5:1 C C G4 | A A G:2 | E5:1 E D D | C:3 G4:1 | C5 C C G4 | A A G:2 | E5:1 E D D | C:3 G4:.5 G | C5:1 C C G4:.5 G | C5:1 C C:2 | C:.5 C C:1 C:.5 C C:1 | C:.5 C C C C:1 C | C C C G4 | A A G:2 | E5:1 E D D | C:4',
    c: 'C F,C C,G C C F,C C,G C C C C C C F,C C,G C' },
  { id: 'rowboat', g: 'kids', t: '노를 저어라', by: '미국 옛 노래', bpm: 108, ts: '6/8', bar: 3, st: 'jig', easy: 1, rep: 2, src: '1852년에 출판된 돌림노래',
    m: 'C4:1.5 C | C:1 D:.5 E:1.5 | E:1 D:.5 E:1 F:.5 | G:3 | C5:.5 C C G4 G G | E E E C C C | G:1 F:.5 E:1 D:.5 | C:3', c: 'C C C C C C G C' },

  // ───────── 클래식
  { id: 'joy', g: 'classic', t: '환희의 송가', by: '베토벤', bpm: 116, bar: 4, st: 'march', easy: 1, seen: '만화 블루이', src: '1824년 초연, 보호기간이 끝남',
    m: 'E4:1 E F G | G F E D | C C D E | E:1.5 D:.5 D:2 | E:1 E F G | G F E D | C C D E | D:1.5 C:.5 C:2 | D:1 D E C | D E:.5 F E:1 C | D E:.5 F E:1 D | C D G3:2 | E4:1 E F G | G F E D | C C D E | D:1.5 C:.5 C:2',
    c: 'C G C G C G C G,C G G,C G,E Am,G C G C G,C' },
  { id: 'elise', g: 'classic', t: '엘리제를 위하여', by: '베토벤', bpm: 66, bar: 1.5, st: 'arp', src: '1867년 출판, 보호기간이 끝남', rep: 2,
    m: 'E5:.25 D# | E D# E B4 D5 C | A4:.75 C:.25 E A | B:.75 E:.25 G# B | C5:.75 E4:.25 E5 D# | E D# E B4 D5 C | A4:.75 C:.25 E A | B:.75 E:.25 C5 B4 | A:.75 B:.25 C5 D | E:.75 G4:.25 F5 E | D:.75 F4:.25 E5 D | C:.75 E4:.25 D5 C | B4:.75 E:.25 E5 D# | E D# E B4 D5 C | A4:.75 C:.25 E A | B:.75 E:.25 C5 B4 | A:1',
    c: '- Am Am E Am Am Am E Am C G Am E Am Am E Am' },
  { id: 'turkish', g: 'classic', t: '터키 행진곡', by: '모차르트', bpm: 104, bar: 2, st: 'march', seen: '만화 블루이', src: '작곡가가 1791년에 세상을 떠나 보호기간이 끝남', rep: 2,
    m: 'B4:.25 A G# A | C5:1 D:.25 C B4 C5 | E:1 F:.25 E D# E | B A G# A B A G# A | C6:1 A5:.5 C6 | B5 A G A | B A G A | B A G F# | E:1',
    c: '- Am Am Am Am Em Em Em,B Em' },
  { id: 'minuet', g: 'classic', t: '미뉴에트', by: '페촐트', bpm: 120, key: 'G', bar: 3, st: 'waltz', src: '작곡가가 1733년에 세상을 떠나 보호기간이 끝남',
    m: 'D5:1 G4:.5 A B C5 | D:1 G4 G | E5:1 C:.5 D E F# | G:1 G4 G | C5:1 D:.5 C B4 A | B:1 C5:.5 B4 A G | F#:1 G:.5 A B G | A:3 | D5:1 G4:.5 A B C5 | D:1 G4 G | E5:1 C:.5 D E F# | G:1 G4 G | C5:1 D:.5 C B4 A | B:1 C5:.5 B4 A G | A:1 B:.5 A G F# | G:3',
    c: 'G G C G Am G D D G G C G Am G D G' },
  { id: 'spring', g: 'classic', t: '사계 중 봄', by: '비발디', bpm: 100, bar: 4, st: 'march', rep: 2, src: '작곡가가 1741년에 세상을 떠나 보호기간이 끝남',
    m: 'C5:.5 | E E E D:.25 C G:1.5 G:.25 F | E:.5 E E D:.25 C G:1.5 G:.25 F | E:.5 F:.25 G F:.5 E D:1.5 C:.5 | E E E D:.25 C G:1.5 G:.25 F | E:.5 E E D:.25 C G:1.5 G:.25 F | E:.5 F:.25 G F:.5 E D:1 C:.5',
    c: '- C C C,G C C C,G' },
  { id: 'lullaby', g: 'classic', t: '브람스의 자장가', by: '브람스', bpm: 84, bar: 3, st: 'soft', easy: 1, seen: '만화 블루이', src: '작곡가가 1897년에 세상을 떠나 보호기간이 끝남',
    m: 'E4:.5 E | G:2 E:.5 E | G:2 E:.5 G | C5:1 B4:1.5 A:.5 | A:1 G D:.5 E | F:1 D D:.5 E | F:2 D:.5 F | B A G:1 B | C5:2 C4:.5 C | C5:2 A4:.5 F | G:2 E:.5 C | F:1 G A | G:2 C4:.5 C | C5:2 A4:.5 F | G:2 E:.5 C | F:1 E D | C:2',
    c: '- C C C G G G G C F C G C F C G C' },
  { id: 'cancan', g: 'classic', t: '캉캉', by: '오펜바흐', bpm: 126, bar: 4, st: 'march', src: '작곡가가 1880년에 세상을 떠나 보호기간이 끝남', rep: 2,
    m: 'C5:2 D:.5 F E D | G:1 G G:.5 A E F | D:1 D D:.5 F E D | C C6 B5 A G F E D | C:2 D:.5 F E D | G:1 G G:.5 A E F | D:1 D D:.5 F E D | C G D E C:2',
    c: 'C,G C G C,G C,G C G G,C' },
  { id: 'newworld', g: 'classic', t: '신세계 교향곡 중 꿈속의 고향', by: '드보르자크', bpm: 72, bar: 4, st: 'soft', easy: 1, src: '작곡가가 1904년에 세상을 떠나 보호기간이 끝남',
    m: 'E4:.75 G:.25 G:1 E:.75 D:.25 C:1 | D:.75 E:.25 G:.75 E:.25 D:2 | E:.75 G:.25 G:1 E:.75 D:.25 C:1 | D:.75 E:.25 D:.75 C:.25 C:2 | A4:.75 C5:.25 C:1 B4:.5 G A:1 | A:.5 C5 B4 G A:2 | A:.75 C5:.25 C:1 B4:.5 G A:1 | A:.5 C5 B4 G A:2 | E:.75 G:.25 G:1 E:.75 D:.25 C:1 | D:.75 E:.25 G:.75 E:.25 D:2 | E:.75 G:.25 G:1 E:.75 D:.25 C:1 | D:.75 E:.25 D:.75 C:.25 C:2',
    c: 'C G C G,C F,Em Am F,Em Am C G C G,C' },
  { id: 'toreador', g: 'classic', t: '투우사의 노래', by: '비제', bpm: 108, bar: 4, st: 'march', src: '작곡가가 1875년에 세상을 떠나 보호기간이 끝남', rep: 2,
    m: 'G4:1 A:.75 G:.25 E:1 E | E:.75 D:.25 E:.75 F:.25 E:2 | F:1 D:.75 G:.25 E:2 | C:1 A3:.75 D4:.25 G3:2', c: 'C C G,C Am,G' },

  // ───────── 영화·애니메이션에 나온 곡
  { id: 'canon', g: 'movie', t: '캐논', by: '파헬벨', bpm: 72, bar: 4, st: 'arp', seen: '영화 엽기적인 그녀', src: '작곡가가 1706년에 세상을 떠나 보호기간이 끝남',
    m: 'E5:2 D | C B4 | A G | A B | C5:1 E G F | E C E D | C A4 C5 G | F A G F | G:.5 E:.25 F G:.5 E:.25 F G G4 A B C5 D E F | E:.5 C:.25 D E:.5 E4:.25 F G A G F G C5 B4 C5 | A4:.5 C5:.25 B4 A:.5 G:.25 F G F E F G A B C5 | A4:.5 C5:.25 B4 C5:.5 B4:.25 A B C5 D C B4 C5 A4 B | C5:4',
    c: 'C,G Am,Em F,C F,G C,G Am,Em F,C F,G C,G Am,Em F,C F,G C' },
  { id: 'danube', g: 'movie', t: '아름답고 푸른 도나우', by: '요한 슈트라우스 2세', bpm: 150, bar: 3, st: 'waltz', seen: '영화 2001 스페이스 오디세이', src: '작곡가가 1899년에 세상을 떠나 보호기간이 끝남',
    m: 'C4:1 | C E G | G:2 G5:1 | G:2 E:1 | E:2 C4:1 | C E G | G:2 G5:1 | G:2 F:1 | F:2 B3:1 | B D4 A | A:2 A5:1 | A:2 F:1 | F:2 B3:1 | B D4 A | A:2 A5:1 | A:2 E:1 | E:2 C4:1 | C E G | C5:2 C6:1 | C:2 G5:1 | G:2 C4:1 | C E G | C5:2 C6:1 | C:2 A5:1 | A:2 D4:1 | D F A | A:2 F#:.5 G | E5:2 C:1 | E4:2 D:1 | A:2 G:1 | C:3',
    c: '- C C C C C C G G G G G G G G C C C C C C C C F F Dm Dm C G G C' },
  { id: 'mountain', g: 'movie', t: '산왕의 궁전에서', by: '그리그', bpm: 126, bar: 4, st: 'march', seen: '애니메이션 트롤헌터', src: '작곡가가 1907년에 세상을 떠나 보호기간이 끝남',
    m: 'A3:.5 B C4 D E C E:1 | D#:.5 B3 D#4:1 D:.5 Bb3 D4:1 | A3:.5 B C4 D E C E A | G E C E G:2 | A3:.5 B C4 D E C E:1 | D#:.5 B3 D#4:1 D:.5 Bb3 D4:1 | A3:.5 B C4 D E C E A | G E C E G:2 | E:.5 F# G# A B G# B:1 | C5:.5 G#4 C5:1 B4:.5 G# B:1 | E:.5 F# G# A B G# B:1 | C5:.5 G#4 C5:1 B4:2 | A:.5 B C5 D E C E:1 | D#:.5 B4 D#5:1 D:.5 Bb4 D5:1 | A4:.5 B C5 D E C E A | G E C E A:2',
    c: 'Am B,A# Am C Am B,A# Am C E G#,E E G#,E Am B,A# Am C,Am' },
  { id: 'tell', g: 'movie', t: '윌리엄 텔 서곡', by: '로시니', bpm: 126, bar: 2, st: 'march', seen: '미키 마우스 만화 악단 연주회(1935)', src: '작곡가가 1868년에 세상을 떠나 보호기간이 끝남', rep: 2,
    m: 'G4:.25 G | G:.5 G:.25 G G:.5 G:.25 G | G:.5 C5 D E | G4 G:.25 G G:.5 C5 | E:.5 D B4 G:.25 G | G:.5 G:.25 G G:.5 G:.25 G | G:.5 C5 D E:.25 E | G:1 F:.25 E D:.5 | C E C',
    c: '- C C C G C C G C' },
  { id: 'valkyrie', g: 'movie', t: '발퀴레의 기행', by: '바그너', bpm: 126, bar: 4.5, st: 'march', seen: '벅스 버니 만화 오페라가 뭐야(1957)', src: '작곡가가 1883년에 세상을 떠나 보호기간이 끝남', rep: 3,
    m: 'E4:.5 | A:.75 E:.25 A:.5 C5:1.5 A4 | C5:.75 A4:.25 C5:.5 E:1.5 C | E:.75 C:.25 E:.5 G:1.5 G4 | C5:.75 G4:.25 C5:.5 E:2.5', c: '- Am Am C C' },
  { id: 'entertainer', g: 'movie', t: '엔터테이너', by: '스콧 조플린', bpm: 72, bar: 4, st: 'rag', seen: '영화 스팅', src: '작곡가가 1917년에 세상을 떠나 보호기간이 끝남',
    m: 'D4:.25 D# | E C5:.5 E4:.25 C5:.5 E4:.25 C5:1.5 C:.25 D D# | E C D E:.5 B4:.25 D5:.5 C:1.5 D4:.25 D# | E C5:.5 E4:.25 C5:.5 E4:.25 C5:1.75 A4:.25 G | F# A C5 E:.5 D:.25 C A4 D5:1.5 D4:.25 D# | E C5:.5 E4:.25 C5:.5 E4:.25 C5:1.5 C:.25 D D# | E C D E:.5 B4:.25 D5:.5 C:2 | C:.25 D E C D E:.5 C:.25 D C E C D E:.5 C:.25 | D C E C D E:.5 B4:.25 D5:.5 C:1.5',
    c: '- C,F C,G C,F D,G C,F C,G C,F C,G' },
  { id: 'chopsticks', g: 'movie', t: '젓가락 행진곡', by: '유피미아 앨런', bpm: 150, bar: 3, st: 'waltz', easy: 1, seen: '영화 빅', src: '1877년 곡, 보호기간이 끝남', rep: 2,
    m: 'F4+G4:1 F4+G4 F4+G4 | F4+G4 F4+G4 F4+G4 | E4+G4 E4+G4 E4+G4 | E4+G4 E4+G4 E4+G4 | D4+B4 D4+B4 D4+B4 | D4+B4 D4+B4 D4+B4 | C4+C5 C4+C5 C4+C5 | C4+C5:1 D4+B4 E4+A4', c: 'G G C C G G C C' },
  { id: 'swan', g: 'movie', t: '백조의 호수', by: '차이콥스키', bpm: 88, bar: 4, st: 'soft', seen: '발레 백조의 호수', src: '작곡가가 1893년에 세상을 떠나 보호기간이 끝남',
    m: 'E5:2 A4:.5 B C5 D | E:1.5 C:.5 E:1.5 C:.5 | E:1.5 A4:.5 C5 A4 F C5 | A4:2.5 D5:.5 C B4 | E5:2 A4:.5 B C5 D | E:1.5 C:.5 E:1.5 C:.5 | E:1.5 A4:.5 C5 A4 F C5 | A4:4', c: 'Am Am F,Dm Am,E Am Am F,Dm Am' },
  { id: 'jupiter', g: 'movie', t: '목성', by: '홀스트', bpm: 80, bar: 3, st: 'soft', seen: '만화 블루이의 잠자는 시간 편', src: '작곡가가 1934년에 세상을 떠나 보호기간이 끝남',
    m: 'E4:.5 G | A:1.5 C5:.5 B4:.75 G:.25 | C5:.5 D C:1 B4 | A:.5 B A:1 G | E:2 E:.5 G | A:1.5 C5:.5 B4:.75 G:.25 | C5:.5 D E:1 E | E:.5 D C:1 D | C:2 G:.5 E | D:1 D C:.5 E | D:1 G4 G5:.5 E | D:1 D E:.5 G | A:2 A:.5 B | C6:1 B5 A | G C6 E5 | D:.5 C D:1 E | G:2 E:.5 G | A:1.5 C6:.5 B5:.75 G:.25 | C6:.5 D C:1 B5 | A:.5 B A:1 G | E:2 E:.5 G | A:1.5 C6:.5 B5:.75 G:.25 | C6:.5 D E:1 E | E:.5 D C:1 D | C:2',
    c: '- F G F,G C Am C F,G C G G G F F C G C F G F,G C Am C F,G C' },
  { id: 'aloha', g: 'movie', t: '알로하 오에', by: '릴리우오칼라니 여왕', bpm: 84, key: 'G', bar: 4, st: 'arp', easy: 1, seen: '애니메이션 릴로 앤 스티치', src: '1878년 곡, 작곡가가 1917년에 세상을 떠나 보호기간이 끝남',
    m: 'G4:.5 G F# | E:1 G C5:.5 E4 E E | D:1 G B G:.5 G | F# F# F# G A G# A C5 | B4:2 G:1.5 F#:.5 | E:1 G C5:1.5 E4:.5 | D D G G B:1.5 G:.5 | F#:1.5 G:.5 B A:1 F#:.5 | G:4', c: '- C G D G C G D G' },

  // ───────── 옛 가요와 세계의 노래
  { id: 'saui', g: 'oldpop', t: '사의 찬미', by: '이바노비치 (다뉴브강의 잔물결)', bpm: 138, key: 'F', bar: 3, st: 'waltz', src: '1926년 윤심덕이 부른 노래의 원곡. 작곡가가 1902년에 세상을 떠나 보호기간이 끝남',
    m: 'A4:3 | A:1 C#5 D | E:3 | E:1 C# A4 | F5:3 | F:1 E D | A:3 | A:3 | Bb:3 | Bb:1 A G | A:3 | A:1 G F | E:3 | E:1 F E | D:3 | D:3 | D:1 D:1.5 D:.5 | D:1 D:1.5 D:.5 | D:1 C:1.5 Bb4:.5 | C5:3 | Bb4:1 Bb:1.5 Bb:.5 | Bb:1 Bb:1.5 Bb:.5 | Bb:1 A:1.5 G#:.5 | A:3 | G:1 G:1.5 G:.5 | G:1 G:1.5 G:.5 | G:1 F:1.5 E:.5 | D:2 D5:1 | Bb4 G E | F:2 E:1 | D:3 | D:3',
    c: 'A A A A Dm Dm Dm Dm Gm Gm Dm Dm A A Dm Dm Gm Gm Gm F Gm Gm Gm A A A A Dm Gm A Dm Dm' },
  { id: 'arirang', g: 'oldpop', t: '아리랑', by: '우리 민요', bpm: 92, key: 'G', bar: 3, st: 'soft', easy: 1, seen: '영화 아리랑(1926)', src: '구전 민요',
    m: 'D4:1.5 E:.5 D E | G:1.5 A:.5 G A | B:1 A:.5 B G E | D:1.5 E:.5 D E | G:1.5 A:.5 G A | B A G E D E | G:1.5 A:.5 G:1 | G:3 | D5:2 D:1 | D B4 A | B A:.5 B G E | D:1.5 E:.5 D E | G:1.5 A:.5 G A | B A G E D E | G:1.5 A:.5 G:1 | G:3',
    c: 'G G G D G G C,G G G G G D G G C,G G' },
  { id: 'clementine', g: 'oldpop', t: '클레멘타인 (넓고 넓은 바닷가에)', by: '미국 옛 노래', bpm: 104, bar: 3, st: 'waltz', easy: 1, src: '19세기 미국 노래, 보호기간이 끝남', rep: 2,
    m: 'C4:.75 C:.25 | C:1 G3 E4:.75 E:.25 | E:1 C C:.75 E:.25 | G:1.5 G:.5 F E | D:2 D:.75 E:.25 | F:1 F E:.75 D:.25 | E:1 C C:.75 E:.25 | D:1 G3 B:.75 D4:.25 | C:2', c: '- C C C G G C G C' },
  { id: 'susanna', g: 'oldpop', t: '오 수재나', by: '포스터', bpm: 104, bar: 2, st: 'march', easy: 1, src: '작곡가가 1864년에 세상을 떠나 보호기간이 끝남',
    m: 'C4:.25 D | E:.5 G G:.75 A:.25 | G:.5 E C:.75 D:.25 | E:.5 E D C | D:1.5 C:.25 D | E:.5 G G:.75 A:.25 | G:.5 E C:.75 D:.25 | E:.5 E D D | C:2 | F:1 F | A:.5 A:1 A:.5 | G G E C | D:1.5 C:.25 D | E:.5 G G:.75 A:.25 | G:.5 E C:.75 D:.25 | E:.5 E D D | C:2', c: '- C C C G C C C,G C F F C G C C C,G C' },
  { id: 'auld', g: 'oldpop', t: '올드 랭 사인', by: '스코틀랜드 민요', bpm: 92, bar: 4, st: 'soft', easy: 1, src: '스코틀랜드 옛 가락',
    m: 'G3:1 | C4:1.5 C:.5 C:1 E | D:1.5 C:.5 D:1 E | C:1.5 C:.5 E:1 G | A:3 A:1 | G:1.5 E:.5 E:1 C | D:1.5 C:.5 D:1 E | C:1.5 A3:.5 A:1 G | C4:3 A:1 | G:1.5 E:.5 E:1 C | D:1.5 C:.5 D:1 A | G:1.5 E:.5 E:1 G | A:3 C5:1 | G4:1.5 E:.5 E:1 C | D:1.5 C:.5 D:1 E | C:1.5 A3:.5 A:1 G | C4:3',
    c: '- C G C F C G Am,G C C G C F C G Am,G C' },
  { id: 'greensleeves', g: 'oldpop', t: '푸른 옷소매', by: '영국 민요', bpm: 112, bar: 3, st: 'waltz', src: '16세기 영국 가락',
    m: 'A4:1 | C5:2 D:1 | E:1.5 F:.5 E:1 | D:2 B4:1 | G:1.5 A:.5 B:1 | C5:2 A4:1 | A:1.5 G#:.5 A:1 | B:2 G#:1 | E:2 A:1 | C5:2 D:1 | E:1.5 F:.5 E:1 | D:2 B4:1 | G:1.5 A:.5 B:1 | C5:1.5 B4:.5 A:1 | G#:1.5 F#:.5 G#:1 | A:3 | A:3 | G5:3 | G:1.5 F#:.5 E:1 | D:2 B4:1 | G:1.5 A:.5 B:1 | C5:2 A4:1 | A:1.5 G#:.5 A:1 | B:2 G#:1 | E:3 | G5:3 | G:1.5 F#:.5 E:1 | D:2 B4:1 | G:1.5 A:.5 B:1 | C5:1.5 B4:.5 A:1 | G#:1.5 F#:.5 G#:1 | A:3 | A:3',
    c: '- Am Am G G Am Am E E Am Am G G Am E Am Am C C G G Am Am E E C C G G Am E Am Am' },
  { id: 'danny', g: 'oldpop', t: '대니 보이', by: '아일랜드 민요', bpm: 76, bar: 4, st: 'soft', src: '1855년에 채록된 아일랜드 민요 가락',
    m: 'B3:.5 C4 D | E:1.5 D:.5 E A G E | D C A3:1.5 C4:.5 E F | G:1.5 A:.5 G E C E | D:2.5 B3:.5 C4 D | E:1.5 D:.5 E A G E | D C A3:1.5 B:.5 C4 D | E:1.5 F:.5 E D C D | C:2.5 G:.5 A B | C5:1.5 B4:.5 B A G A | G E C:1.5 G:.5 A B | C5:1.5 B4:.5 B A G E | D:2.5 G:.5 G G | E5:1.5 D:.5 D C A4 C5 | G4 E C:1.5 B3:.5 C4 D | E A G E D C A3 B | C4:4',
    c: '- C C,F C G C C,F C,G C C C,Am F,C G C,F C,Am C,G C' },
  { id: 'saints', g: 'oldpop', t: '성자의 행진', by: '미국 옛 노래', bpm: 132, bar: 4, st: 'rag', easy: 1, src: '구전 영가',
    m: 'C4:1 E F | G:4 | R:1 C E F | G:4 | R:1 C E F | G:2 E | C E | D:4 | R:1 E E D | C:3 C:1 | E:2 G:1 G | F:4 | R:2 E:1 F | G:2 E | C D | C:4', c: '- C C C C C C G G C C F F C G C' },
  { id: 'ballgame', g: 'oldpop', t: '야구장에 데려가 줘요', by: '앨버트 폰 틸저', bpm: 156, bar: 3, st: 'waltz', src: '1908년 곡, 작곡가가 1956년에 세상을 떠나 보호기간이 끝남',
    m: 'C4:2 C5:1 | A4 G E | G:3 | D:3 | C:2 C5:1 | A4 G E | G:3 | G:3 | A:1 G# A | E F G | A:2 F:1 | D:3 | A:2 A:1 | A B C5 | D B4 A | G E D | C:2 C5:1 | A4 G E | G:3 | D:2 D:1 | C:2 D:1 | E F G | A:3 | A:2 B:1 | C5:3 | C:3 | C:1 B4 A | G F# G | A:3 | B:3 | C5:3',
    c: 'C C G G C C G G A A Dm Dm D D G G C C G G C C F F C C D C,D D G C' },

  // ───────── 이 게임에 새로 지은 곡
  { id: 'o_stage', g: 'new', t: '무지개 무대로', by: '새로 지은 댄스곡', bpm: 124, bar: 4, st: 'pop', src: '이 게임을 위해 새로 지음',
    m: 'E4:.5 G A G E:1 D | C:.5 D E C A3:2 | F4:.5 A C5 A4 F:1 E | D:.5 E G D G:2 | E:.5 G A G C5:1 B4 | A:.5 G E G A:2 | F:.5 F A C5 B4:1 A | G:4 | C5:1 C:.5 B4 C5 E D C | A4:1 C5:.5 A4 G:2 | F:.5 A C5 A4 D5:1 C | B4:.5 C5 D B4 G:2 | C5:1 C:.5 B4 C5 E D C | A4:1 C5:.5 E D:2 | F:.5 E D C D:1 B4 | C5:4',
    c: 'C Am F G C Am F G C Am F G C Am F,G C' },
  { id: 'o_snow', g: 'new', t: '첫눈 오는 창가', by: '새로 지은 발라드', bpm: 76, bar: 4, st: 'soft', easy: 1, src: '이 게임을 위해 새로 지음',
    m: 'G4:1 E:.5 G C5:2 | B4:1 G:.5 B D5:2 | C:1 A4:.5 C5 E:1.5 D:.5 | B4:1 C5:.5 B4 G:2 | A:1 F:.5 A C5:1 D | E C:.5 G4 G:2 | A:.5 B C5 D E:1 D | D:3 R:1 | G4:1 E:.5 G C5:2 | B4:1 G:.5 B D5:2 | C:1 A4:.5 C5 E:1.5 D:.5 | B4:1 C5:.5 D G:2 | F:1 E:.5 D C:1 A4 | G C5 E:2 | D:1 C:.5 A4 B:1 D5 | C:4',
    c: 'C G Am Em F C F G C G Am Em F C Dm,G C' },
  { id: 'o_opening', g: 'new', t: '출발! 삼남매 탐험대', by: '새로 지은 만화 주제곡풍', bpm: 144, bar: 4, st: 'pop', src: '이 게임을 위해 새로 지음',
    m: 'A4:1 A:.5 B C5:1 E | D:1.5 C:.5 A4:2 | F:1 A C5 A4 | B:1.5 A:.5 G:2 | A:1 A:.5 B C5:1 E | G:1.5 E:.5 D:2 | F:1 E D C | B4:2 E5 | E:1.5 D:.5 C:1 D | E G E:2 | D:1.5 C:.5 B4:1 G | B D5 C:2 | A4:1 C5 F E | D C D:2 | E:.5 E E:1 D B4 | A:4',
    c: 'Am G F G Am C Dm E C C G Am F G E Am' },
  { id: 'o_star', g: 'new', t: '별바다 항해', by: '새로 지은 우주 영화풍', bpm: 104, bar: 4, st: 'march', easy: 1, src: '이 게임을 위해 새로 지음',
    m: 'G4:1 C5:2 G4:1 | E5:1.5 D:.5 C:2 | A4:1 C5 F E | D:4 | G4:1 C5:2 G4:1 | G5:1.5 E:.5 C:2 | F:1 E D B4 | C5:4 | Ab4:1 C5 Eb:2 | D:1 Bb4 F:2 | Ab:1 C5 Eb:1.5 D:.5 | D:4 | G4:1 C5:2 G4:1 | G5:1.5 E:.5 C:2 | F:1 E D G | C6:4',
    c: 'C C F G C C G C G# A# G# G C C F,G C' },
  { id: 'o_moon', g: 'new', t: '달빛 마법 왈츠', by: '새로 지은 마법 영화풍', bpm: 132, bar: 3, st: 'waltz', rep: 2, src: '이 게임을 위해 새로 지음',
    m: 'E4:1 | A:1.5 C5:.5 B4:1 | A:2 E5:1 | D#:3 | B4:2 E:1 | G:1.5 B:.5 A:1 | F:2 A:1 | G#:3 | E:2 E:1 | A:1.5 C5:.5 B4:1 | A:2 E5:1 | G:2 F#:1 | F:2 D:1 | F:1.5 E:.5 D:1 | C B4 G# | A:3 | A:2',
    c: '- Am Am B B Em F E E Am Am C D Dm E Am Am' },
  { id: 'o_forest', g: 'new', t: '초록 숲의 비밀 문', by: '새로 지은 애니메이션풍', bpm: 96, bar: 4, st: 'arp', easy: 1, src: '이 게임을 위해 새로 지음',
    m: 'C5:1 G4:.5 A C5:1 D | E:2 D:.5 C A4:1 | G:1 A:.5 C5 D:1 C | D:4 | C:1 G4:.5 A C5:1 D | E:1 G E:2 | D:1 C:.5 A4 C5:1 D | C:4 | A4:1 C5 A4:2 | G:1 E G:2 | F:1 A C5 D | E D:.5 C D:2 | C:1 G4:.5 A C5:1 D | E G E:2 | D:1 C:.5 A4 C5:1 D | C:4',
    c: 'C Am F G C C F,G C F C F G C C F,G C' },
  { id: 'o_pixel', g: 'new', t: '픽셀 용사 출동', by: '새로 지은 8비트 게임풍', bpm: 138, bar: 4, st: 'chip', src: '이 게임을 위해 새로 지음',
    m: 'C5:.5 E4 G C5 E:1 D:.5 C | D F4 A D5 F:1 E:.5 D | E C G4 C5 E G E C | D:1 B4 G:2 | C5:.5 E4 G C5 E:1 D:.5 C | F E D C A4:1 C5 | B4:.5 C5 D E F D B4 D5 | C:1 G4:.5 G C5:2 | A4:.5 C5 E A E:1 C | G4:.5 B D5 G D:1 B4 | F:.5 A C5 F C:1 A4 | G:.5 A B C5 D:2 | C:.5 E4 G C5 E:1 D:.5 C | F E D C A4:1 C5 | B4:.5 C5 D E F D B4 D5 | C:1 G4:.5 G C5:2',
    c: 'C Dm C G C F G C Am G F G C F G C' },

  // ───────── 모험·만화·게임 느낌으로 새로 지은 곡
  { id: 'o_monster', g: 'play', t: '몬스터 친구들의 모험', by: '새로 지은 노래', bpm: 132, bar: 4, st: 'pop', seen: '몬스터 모험 느낌', src: '이 게임을 위해 새로 지음',
    m: 'C5:.5 G4 C5 D E:1 G | F:.5 E D C D:2 | B4:.5 G B C5 D:1 F | E:.5 D C B4 C5:2 | A4:.5 C5 F E D:1 C | B4:.5 D5 G F E:2 | F:.5 E D E F:1 A | G:3 R:1 | E5:1 E:.5 D C:1 E | A:1.5 G:.5 E:2 | F:1 F:.5 E D:1 F | B:1.5 A:.5 G:2 | C6:1 B5:.5 A G:1 E | F A G:2 | E:1 D:.5 C D:1 B4 | C5:4',
    c: 'C Dm G C F G F G C Am Dm G C F,C G C' },
  { id: 'o_run', g: 'play', t: '바람보다 빨리 달려', by: '새로 지은 노래', bpm: 144, bar: 4, st: 'pop', easy: 1, seen: '신나는 달리기 느낌', src: '이 게임을 위해 새로 지음',
    m: 'G4:.5 G A B C5:1 C | D:.5 C B4 A G:2 | A:.5 A B C5 D:1 D | E:.5 D C B4 C5:2 | E:.5 E F G A:1 G | F:.5 E D C D:2 | E:1 C:.5 D E:1 C | D:3 G4:1 | C5 E G:.5 F E:1 | D F A:.5 G F:1 | E G C6:.5 B5 A:1 | G:3 E:1 | F:.5 F E D C:1 A4 | G:.5 C5 E G F:1 D | C:1 E:.5 D C:1 B4 | C5:4',
    c: 'C G Dm C C Dm Am G C Dm Am C F C,G C,G C' },
  { id: 'o_dodge', g: 'play', t: '불꽃 피구 대결', by: '새로 지은 노래', bpm: 152, bar: 4, st: 'epic', seen: '피구 대결 느낌', src: '이 게임을 위해 새로 지음',
    m: 'A4:1 A:.5 C5 E:1 D | C:.5 B4 A G A:2 | F:1 F:.5 A C5:1 B4 | A:.5 G F E G:2 | A:1 A:.5 C5 E:1 G | F:.5 E D C D:2 | E:.5 E D C B4:1 D5 | E:3 R:1 | A:1.5 G:.5 E:1 C | D:.5 E G E D:2 | F:1.5 E:.5 C:1 A4 | B:.5 C5 D B4 G#:2 | A:.5 A C5 C E:1 A | G:.5 F E D C:2 | B4:.5 C5 D F E:1 G#4 | A:4',
    c: 'Am Am F C Am Dm G E Am G F E Am C E Am' },
  { id: 'o_block', g: 'play', t: '네모 마을의 아침', by: '새로 지은 노래', bpm: 84, bar: 4, st: 'arp', easy: 1, seen: '블록 세상 느낌', src: '이 게임을 위해 새로 지음',
    m: 'G4:1.5 E:.5 A:2 | G:1 C5 B4:2 | A:1.5 F:.5 C5:2 | B4:1 A G:2 | E:1.5 G:.5 D5:2 | C:1 B4 A:2 | F:1 A D5:1.5 C:.5 | B4:3 R:1 | C5:1.5 G4:.5 E5:2 | D:1 C A4:2 | B:1.5 G:.5 D5:2 | C:1 B4 G:2 | A:1.5 C5:.5 F:1 E | D C G4:2 | F:1 A G B | C5:4',
    c: 'C,F C,G F G C,G Am Dm G C F G Em F C F,G C' },
  { id: 'o_hero', g: 'play', t: '지구를 지키는 영웅들', by: '새로 지은 노래', bpm: 112, bar: 4, st: 'epic', seen: '영웅 영화 느낌', src: '이 게임을 위해 새로 지음',
    m: 'C4:1.5 G:.5 G:1 A | E:3 D:1 | F:1.5 C5:.5 C:1 D | B4:3 G:1 | A:1.5 E5:.5 D:1 C | G4:2 C5:1 D | E:1.5 D:.5 C:1 A4 | D5:4 | E:1 E:.5 F G:2 | D:1 D:.5 E F:2 | C:1 C:.5 D E:1 A | G:3 F:1 | E:1.5 D:.5 C:1 F | E D C:2 | A4:1 C5 D B4 | C5:4',
    c: 'C C F G Am C Am G C Dm Am C F C F,G C' },
  { id: 'o_galaxy', g: 'play', t: '은하 사령부', by: '새로 지은 노래', bpm: 120, bar: 4, st: 'epic', seen: '우주 전쟁 느낌', src: '이 게임을 위해 새로 지음',
    m: 'A4:1 E5 D:.5 E B4:1 | C5:1.5 D:.5 E:2 | F:1 E:.5 D C:1 F | E:4 | A4:1 E5 G:.5 F E:1 | D:1.5 E:.5 F:2 | E:1 D:.5 C B4:1 G# | A:4 | C5:1 G D:.5 E C:1 | B4:1.5 C5:.5 D:2 | A4:1 E5 C:.5 D B4:1 | G#:4 | F:.5 A C5 F E:1 C | D:.5 B4 G B D5:2 | C:1 B4:.5 A G#:1 B | A:4',
    c: 'Am Am F E Am Dm E Am C G Am E F G E Am' },
  { id: 'o_pirate', g: 'play', t: '해적선 출항', by: '새로 지은 노래', bpm: 168, bar: 3, st: 'jig', ts: '6/8', rep: 2, seen: '해적 모험 느낌', src: '이 게임을 위해 새로 지음',
    m: 'E4:.5 | A:1 B:.5 C5:1 A4:.5 | B:1 G:.5 E:1.5 | A:.5 B C5 D:1 B4:.5 | C5:1 A4:.5 A:1 E:.5 | F:1 A:.5 C5:1 F:.5 | E:1 C:.5 G4:1.5 | B:.5 C5 B4 G#:1 B:.5 | A:1.5 E5 | E:.5 D C E:1 A4:.5 | D5:.5 C B4 D5:1.5 | C:.5 B4 A C5:1 F4:.5 | E:1 G#:.5 B:1.5 | A:1 C5:.5 E:1 A:.5 | G:1 E:.5 C:1 D:.5 | E:.5 D C B4:1 G#:.5 | A:2.5',
    c: '- Am Em G Am F C E Am Am G F E Am C E Am' },
  { id: 'o_kpop', g: 'play', t: '무대 위 반짝 별', by: '새로 지은 노래', bpm: 122, bar: 4, st: 'dance', seen: '케이팝 무대 느낌', src: '이 게임을 위해 새로 지음',
    m: 'E5:.5 E D E G:1 E | D:.5 C A4 C5 D:2 | C:.5 C B4 C5 E:1 C | B4:.5 A G A B:2 | E5:.5 E D E G:1 A | G:.5 E D C A4:2 | F:.5 A C5 D E:1 D | E:3 R:1 | A:1 G:.5 E G:1 E | D:.5 E G E D:1 C | F:1 E:.5 C E:1 C | D:.5 E D B4 G:2 | A:.5 C5 E A G:1 E | F:.5 E C D E:2 | D:.5 C A4 C5 D:1 B4 | A:4',
    c: 'C F Am G C Am F Em Am G F G Am F F,G Am' },
  { id: 'o_debut', g: 'play', t: '꿈꾸는 첫 무대', by: '새로 지은 노래', bpm: 108, bar: 4, st: 'dance', easy: 1, seen: '아이돌 데뷔 느낌', src: '이 게임을 위해 새로 지음',
    m: 'G4:.5 C5 C D E:1 D | C:.5 D E G D:2 | C:.5 A4 A C5 D:1 C | A4:.5 C5 D E C:2 | G:.5 G E D E:1 C | D:.5 D C A4 G:2 | F:.5 A C5 E D:1 C | D:3 G:1 | E:1.5 G:.5 C:1 D | E:.5 D C D G:2 | A:1.5 G:.5 E:1 C | D:.5 E G A G:2 | F:1.5 E:.5 C:1 A4 | C5:.5 D E G E:2 | D:1 C:.5 A4 C5:1 D | C:4',
    c: 'C G F Am C G F G C G Am G F C Dm,G C' },
  { id: 'o_robot', g: 'play', t: '변신 로봇 출동', by: '새로 지은 노래', bpm: 132, bar: 4, st: 'chip', seen: '로봇 만화 느낌', src: '이 게임을 위해 새로 지음',
    m: 'C5:.5 C C E G:1 E | D:.5 D D F A:1 F | G:.5 F E D C:1 E | D:.5 C B4 A G:2 | C5:.5 C C E G:1 C6 | B5:.5 A G F A:1 F | E:.5 G F E D:1 B4 | C5:3 R:1 | A4:.5 A C5 A4 F:1 A | G:.5 G C5 G4 E:1 G | F:.5 F A C5 D:1 C | B4:.5 C5 D E D:2 | C:1 E:.5 G C6:1 G5 | A:.5 G F E F:1 A | G:.5 E D C B4:1 D5 | C:4',
    c: 'C Dm C G C F G C F C F G C F C,G C' },
  { id: 'o_dino', g: 'play', t: '공룡들의 행진', by: '새로 지은 노래', bpm: 104, bar: 4, st: 'march', easy: 1, seen: '공룡 시대 느낌', src: '이 게임을 위해 새로 지음',
    m: 'C4:1 C:.5 E G:1 E | F:.5 E D C D:2 | D:1 D:.5 F A:1 F | G:.5 F E D E:2 | C:1 E:.5 G C5:1 A4 | G:.5 E F D C:2 | F:1 A G E | D:3 R:1 | G:1 G:.5 A G:1 E | C5:.5 B4 A G A:2 | F:1 F:.5 G F:1 D | B:.5 A G F G:2 | C:1 C:.5 E G:1 E | A G F:2 | E:.5 G F D C:1 D | C:4',
    c: 'C G Dm C C C F,C G C F Dm G C F C,G C' },
  { id: 'o_fairy', g: 'play', t: '요정 나라 무도회', by: '새로 지은 노래', bpm: 126, bar: 3, st: 'waltz', easy: 1, rep: 2, seen: '공주 만화 느낌', src: '이 게임을 위해 새로 지음',
    m: 'G4:1 | E5:2 D:1 | C:1.5 D:.5 E:1 | A4:2 C5:1 | G4:3 | F:1 A C5 | E:2 D:1 | B4:1.5 C5:.5 D:1 | G4:2 G:1 | G5:2 F:1 | E:1.5 D:.5 C:1 | A:2 G:1 | E:3 | F:1 E D | C A4 D5 | B4:1.5 A:.5 B:1 | C5:2',
    c: '- C C F C F C G G C C F C F Dm G C' }
];
window.SONG_GROUPS = [
  { id: 'kids', t: '동요', s: '귀에 익은 가락으로 시작해요' },
  { id: 'play', t: '모험·만화·게임 느낌', s: '몬스터, 해적, 영웅, 케이팝 무대' },
  { id: 'movie', t: '영화·만화 속 명곡', s: '어디선가 들어 본 바로 그 곡' },
  { id: 'new', t: '새로 지은 노래', s: '댄스, 발라드, 만화 주제곡 느낌' },
  { id: 'oldpop', t: '옛 가요와 세계 노래', s: '할머니 할아버지도 아는 노래' },
  { id: 'classic', t: '클래식', s: '오래 사랑받은 명곡' }
];

// 악보 글을 음표 목록으로 바꿔요: {notes:[{t,d,p:[미디 번호]}], chords:[{t,d,name}], len, warn}
window.parseSong = function (s) {
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, notes = [], chords = [], warn = [];
  const bars = s.m.split('|').map(b => b.trim().split(/\s+/)), names = s.c.trim().split(/\s+/);
  if (bars.length !== names.length) warn.push(`마디 ${bars.length} ≠ 화음 ${names.length}`);
  let t = 0, oct = 4, dur = 1;
  for (let r = 0; r < (s.rep || 1); r++) bars.forEach((b, i) => {
    const t0 = t;
    for (const tok of b) {
      const [ps, d] = tok.split(':'); if (d) dur = +d; const p = [];
      if (ps !== 'R') for (const one of ps.split('+')) { const k = /^([A-G])([#b]?)(\d?)$/.exec(one); if (!k) { warn.push('모르는 음 ' + tok); continue; } if (k[3]) oct = +k[3]; p.push(12 * (oct + 1) + PC[k[1]] + (k[2] === '#' ? 1 : k[2] === 'b' ? -1 : 0)); }
      if (p.length) notes.push({ t, d: dur, p }); t += dur;
    }
    const got = t - t0, last = i === bars.length - 1, pick = names[i] === '-';
    if (!pick && Math.abs(got - s.bar) > 1e-6 && !(last && got < s.bar)) warn.push(`${i + 1}번째 마디 ${got}박`);
    if (!pick && names[i]) { const cs = names[i].split(','), w = got / cs.length; cs.forEach((n, j) => chords.push({ t: t0 + j * w, d: w, name: n })); }
  });
  return { notes, chords, len: t, warn, pick: names[0] === '-' ? chords[0].t : 0 };
};
