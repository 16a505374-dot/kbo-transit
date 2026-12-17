/* ⚾ K-베이스볼 카드 감독 키우기 — 홈 화면 앱(PWA) 껍데기 서비스 워커
   · 네트워크 우선: 온라인일 때는 항상 최신 페이지를 받아 옵니다(업데이트가 바로 반영).
   · 오프라인일 때만 마지막으로 받아 둔 화면을 보여 줍니다.
   · 설치 조건(오프라인 대응 fetch 핸들러)을 채워 크롬·삼성 인터넷에서 '앱 설치'가 뜨게 합니다. */
const CACHE = 'kbo-fm-shell-v1';
const SHELL = ['./', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./')))
  );
});
