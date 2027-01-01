// 메인 화면을 인터넷이 약할 때도 열 수 있게 저장해 둡니다. (각 게임은 각자 저장소에서 관리)
const CACHE = 'playground-v5';
const FILES = ['./', './index.html', './games.js', './play/play.js', './play/net.js', './play/index.html', './play/style.css', './play/view.js', './rank/index.html', './rank/score.js', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 같은 주소(메인 화면) 파일만: 인터넷이 되면 새 파일, 안 되면 저장본
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname.endsWith('.apk') || url.origin !== location.origin || !url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
