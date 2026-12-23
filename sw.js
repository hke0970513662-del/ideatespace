// IdeateSpace 網頁版的離線快取：打開過一次之後，沒有網路也能開。
// 每次更新網頁版，build-web.js 會換掉下面的版本字串，舊的快取自動清掉。
const VER = 'ideate-01ff57aa71';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VER).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// 先用網路拿最新版，拿不到才用快取。12-23：一律跟網站確認（cache: 'no-cache'），不用瀏覽器暫存的舊版（GitHub 會讓網頁暫存 10 分鐘）
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r && r.ok) { const cp = r.clone(); caches.open(VER).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
