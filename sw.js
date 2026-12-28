/* Pages et code : le réseau d'abord, la copie locale sinon. Images et polices : la copie locale d'abord.
   Augmenter CACHE quand une image ou une police existante change. */
const CACHE = 'sans-un-mot-27', FIXES = /\.(webp|woff2|png)$/;
const FILES = ['./', 'style.css', 'manifest.webmanifest', 'js/images.js', 'js/moteur.js', 'js/liaison.js', 'js/idees.js', 'js/robot.js', 'js/app.js', 'js/peerjs.min.js', 'fonts/rammetto.woff2', 'fonts/gabarito.woff2', 'icons/icone-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('sans-un-mot-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const reseau = () => fetch(e.request).then(r => { if (r.ok) { const copie = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copie))); } return r; });
  const copie = () => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }));
  e.respondWith(FIXES.test(u.pathname) ? copie().then(r => r || reseau()) : reseau().catch(async () => (await copie()) || Response.error()));
});
