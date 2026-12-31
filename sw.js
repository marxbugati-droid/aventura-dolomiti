/* Mod offline. Schimbați VERSIUNE la fiecare publicare. Aplicația cere întâi versiunea nouă din rețea; copia locală e pentru drumurile fără semnal. */
const VERSIUNE = 'v20261231-1', BAZA = 'dolomiti-' + VERSIUNE, POZE = 'dolomiti-poze-1';
const ESENTIAL = ['./','index.html','css/app.css','js/app.js','js/data.js','js/motor.js','js/meteo.js','js/harta.js','js/ziua2.js','data/rute.json','data/credite.json','vendor/leaflet.js','vendor/leaflet.css','icon/semne.svg','icon/icon.svg','icon/icon-192.png','manifest.webmanifest','font/forum-latin-400-normal.woff2','font/forum-latin-ext-400-normal.woff2','font/figtree-latin-wght-normal.woff2','font/figtree-latin-ext-wght-normal.woff2'];
const MICI = ['braies','trecime2','landro1','misurina','dobbiaco1','rienz1','monterota6','sesto1','fiscalina','sancandido','brunico','f_canederli','home1','siusi','merano'].map(k => `foto/${k}-640.webp`).concat('foto/erou-p.webp');
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => { const c = await caches.open(BAZA); await c.addAll(ESENTIAL.map(u => new Request(u, { cache: 'reload' }))); caches.open(POZE).then(p => Promise.allSettled(MICI.map(async u => (await p.match(u)) || p.add(u)))); })()); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('dolomiti-') && k !== BAZA && k !== POZE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (u.pathname.includes('/foto/')) { e.respondWith((async () => { const c = await caches.open(POZE), h = await c.match(e.request, { ignoreSearch: true }); if (h) return h; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; })()); return; }
  e.respondWith((async () => {
    const c = await caches.open(BAZA), cheie = e.request.mode === 'navigate' ? 'index.html' : e.request;
    const net = fetch(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(cheie, r.clone()); return r; });
    const loc = async () => c.match(cheie, { ignoreSearch: true });
    try { return await Promise.race([net, new Promise((_, x) => setTimeout(() => x(0), 3500))]); } catch { return (await loc()) || net; }
  })());
});
