/* Art+ — service worker du mode hors connexion.
   - « core » : l’application, le moteur de reconnaissance, les empreintes et les vignettes. Mis en cache à l’installation.
   - « media » : les images HD des œuvres. Téléchargées à la demande (bouton « Télécharger ») ou au fil des consultations.
   Les deux caches sont décrits par offline.json (généré par scripts/offline-manifest.mjs). */
const VERSION = '29ec8f0f13'; // remplacé par scripts/offline-manifest.mjs
const CORE = 'artplus-core';
const MEDIA = 'artplus-media';
const FONTS = 'artplus-fonts';

async function manifest() {
  const r = await fetch('offline.json', { cache: 'no-store' });
  if (!r.ok) throw new Error('offline.json introuvable');
  return r.json();
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const m = await manifest();
    const cache = await caches.open(CORE + '-' + VERSION);
    await cache.addAll(['./', ...m.core].map(u => new Request(u, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const m = await manifest().catch(() => null);
    if (m) {
      const keep = CORE + '-' + VERSION;
      for (const k of await caches.keys()) if (k.startsWith(CORE + '-') && k !== keep) await caches.delete(k);
      // retire du cache média les images qui ne sont plus au catalogue
      const media = await caches.open(MEDIA), valid = new Set(m.media.map(([f]) => new URL(f, self.registration.scope).href));
      for (const req of await media.keys()) if (!valid.has(req.url)) await media.delete(req);
    }
    await self.clients.claim();
  })());
});

const isMedia = url => (/\/img\/[^/]+\.jpe?g$/i.test(url.pathname) && !url.pathname.includes('/img/thumb/') && !url.pathname.includes('/img/hero/'))
  || /\/audio\/[^/]+\/[^/]+\.mp3$/i.test(url.pathname); // voix off : une piste par slide

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Polices Google : cache d’abord
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(FONTS).then(async c => (await c.match(req)) || fetch(req).then(r => { c.put(req, r.clone()); return r; })));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/offline.json')) return; // toujours le réseau

  // Images HD : cache d’abord, puis réseau (et on garde une copie), sinon la vignette
  if (isMedia(url)) {
    e.respondWith((async () => {
      const media = await caches.open(MEDIA);
      const hit = await media.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try {
        const r = await fetch(req);
        if (r.ok) media.put(req, r.clone());
        return r;
      } catch (err) {
        if (!url.pathname.includes('/img/')) return Response.error();
        const thumb = url.pathname.replace('/img/', '/img/thumb/');
        return (await caches.match(thumb, { ignoreSearch: true })) || Response.error();
      }
    })());
    return;
  }

  // Le reste (application) : cache d’abord, sinon réseau
  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(req); }
    catch (err) {
      if (req.mode === 'navigate') return (await caches.match('index.html')) || Response.error();
      return Response.error();
    }
  })());
});
