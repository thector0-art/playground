// 수학 공책을 인터넷이 없을 때도 열 수 있게 저장한다. 인터넷이 되면 늘 새 파일을 쓴다.
const CACHE = 'mathbook-4';
const FILES = ['./', './index.html', './style.css', './problems.js', './avatar.js', './people.js', './app.js', './three.global.js', './fonts/Pretendard-Medium.subset.woff2', './fonts/Pretendard-Bold.subset.woff2', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
// 사람 캐릭터 파일은 커서(모두 12MB쯤) 앱을 여는 데 꼭 필요한 파일과 따로 뒤에서 받는다
const KIDS = ['./kids/ao_long.webp', './kids/ao_tee.webp', './kids/brow.webp', './kids/eye.webp', './kids/face_rinwoo.webp', './kids/face_siwoo.webp', './kids/face_yeonwoo.webp', './kids/jeans.webp', './kids/lash1.webp', './kids/lash2.webp', './kids/n_long.webp', './kids/n_tee.webp', './kids/n_work.webp', './kids/rinwoo.bin', './kids/rinwoo.json', './kids/shoe_blue.webp', './kids/shoe_green.webp', './kids/shoe_pink.webp', './kids/shoe_red.webp', './kids/siwoo.bin', './kids/siwoo.json', './kids/skin_rinwoo.webp', './kids/skin_siwoo.webp', './kids/skin_yeonwoo.webp', './kids/strand.webp', './kids/work.webp', './kids/yeonwoo.bin', './kids/yeonwoo.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
// 캐릭터 파일을 고치면 KCACHE 이름의 숫자를 올린다
const KCACHE = 'mathbook-kids-1';
const kid = async r => { const c = await caches.open(KCACHE), h = await c.match(r, { ignoreSearch: true }); if (h) return h; const f = await fetch(r); if (f.ok) await c.put(r, f.clone()); return f; };
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mathbook-') && k !== CACHE && k !== KCACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); (async () => { for (const f of KIDS) await kid(new Request(f)).catch(() => { }); })(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/kids/')) return e.respondWith(kid(e.request));
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
