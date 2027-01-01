// 수학 공책을 인터넷이 없을 때도 열 수 있게 저장한다. 인터넷이 되면 늘 새 파일을 쓴다.
const CACHE = 'mathbook-15';
const FILES = ['./', './index.html', './style.css', './problems.js', './avatar.js', './people.js', './rides.js', './app.js', './scene.js', './sound.js', './say.js', './fx.js', './net.js', './three.global.js', './fonts/Pretendard-Medium.subset.woff2', './fonts/Pretendard-Bold.subset.woff2', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mathbook-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* 읽어 주는 목소리는 바뀌지 않는 파일이라 한 번 들으면 저장해 두고 쓴다 */
  if (/\/voice\/.+\.mp3$/.test(u.pathname)) { e.respondWith(caches.open('mathvoice').then(c => c.match(e.request, { ignoreSearch: true }).then(h => h || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })))); return; }
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
