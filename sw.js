// Keeps OmegaNotes working without signal. Tries the newest version first, then the saved copy.
const CACHE = 'omeganotes';
const FILES = ['./', 'index.html', 'app.js', 'data.js', 'shot.js', 'order.js', 'voice.js', 'leaflet.js', 'leaflet.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Brand logos never change, so keep the ones already seen for use without signal
  if (url.hostname === 'raw.githubusercontent.com') {
    e.respondWith(caches.open('omeganotes-logos').then(async c => {
      const hit = await c.match(e.request); if (hit) return hit;
      const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
    }));
    return;
  }
  // Something shared to the app: a screenshot or recording waits here until the app opens, and a link goes along in the address
  if (e.request.method === 'POST' && url.origin === location.origin) {
    e.respondWith((async () => {
      const d = await e.request.formData(), f = d.getAll('shot').find(x => x instanceof File && /^(image|video)\//.test(x.type)), to = new URL('./', location.href);
      if (f) { await (await caches.open(CACHE + '-shot')).put('shot', new Response(f, { headers: { 'Content-Type': f.type } })); to.search = '?shot=1'; }
      else for (const k of ['title', 'text', 'url']) if (d.get(k)) to.searchParams.set(k, d.get(k));
      return Response.redirect(to, 303);
    })());
    return;
  }
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // The screenshot reader is large and never changes, so download it once
  if (url.pathname.includes('/ocr/')) {
    e.respondWith(caches.open(CACHE + '-ocr').then(async c => {
      const hit = await c.match(e.request); if (hit) return hit;
      const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
    }));
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok && !url.search) cache.put(e.request, r.clone()); return r; });
    if (!saved) return fresh;
    fresh.catch(() => {});
    const slow = new Promise(r => setTimeout(() => r(saved), 2500));
    return Promise.race([fresh.catch(() => saved), slow]);
  })());
});
