/* Another-gpt — offline service worker
   Precaches the app shell + the compressed offline roster, then caches every
   other same-origin GET as it is fetched so the app keeps working offline from
   its first successful load. Navigations fall back to the cached shell. */
const CACHE = 'another-v4';

const SHELL = [
  './index.html',
  './manifest.json',
  './roster.json.gz',              // offline agents roster (~5.4 MB gzip) — lazy asset, precached so it loads offline
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-192-maskable.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return; // let CDNs/plugins hit the network

  // Page navigations: cached shell first, then network.
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html').then((cached) => cached || fetch(req))
        .catch(() => offlineFallback())
    );
    return;
  }

  // Assets: cache-first; runtime-cache any new successful same-origin response
  // so it is available offline from its first successful load.
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((resp) => {
        if (resp && resp.ok && resp.type === 'basic') {
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return resp;
      });
    }).catch(() => new Response('Offline', { status: 503, statusText: 'Offline', headers: { 'Content-Type': 'text/plain' } }))
  );
});

function offlineFallback() {
  return new Response(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#04040a"><title>Another-gpt — offline</title><style>body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#04040a;color:#eaf6ff;font-family:system-ui,sans-serif;text-align:center;padding:24px}h1{font-size:24px;margin:0;letter-spacing:-.5px}p{color:#8fa3c7;max-width:360px;line-height:1.65;margin:0}.dot{font-size:52px}</style></head><body><div class="dot">📴</div><h1>You are offline</h1><p>Another-gpt works offline — reopen the app once the connection is back, or from its home-screen icon.</p></body></html>',
    { status: 503, statusText: 'Offline', headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}
