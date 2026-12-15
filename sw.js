// Moon Volley service worker. Deliberately minimal: network-first for every same-origin GET, so a deploy
// reaches players on their next visit. The cache is only a fallback for when the network is gone (offline
// CPU matches, opening the installed app on a plane). It never answers before the network has had its say,
// so it cannot keep an old version alive. Cross-origin traffic (PeerJS CDN) and WebRTC are not touched.
const CACHE = 'moon-volley-offline';
const CORE = ['./', 'manifest.webmanifest', 'assets/icon-192.png', 'assets/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, req.mode === 'navigate' ? undefined : { cache: 'no-cache' })
      .then(res => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || (req.mode === 'navigate' ? caches.match('./') : undefined) || Response.error()))
  );
});
