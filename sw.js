// Uygulama kabuğu internetsiz açılsın diye saklanır; veri sayfanın kendi deposunda şifreli durur.
const AD = '3a1b-13', DOSYA = ['./', 'index.html', 'motor.js', 'yonetici.js', 'manifest.webmanifest', 'logo.webp', 'simge-180.png', 'simge-192.png', 'simge-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(DOSYA)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== AD).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => {
    if (r.ok) { const k = r.clone(); caches.open(AD).then(c => c.put(e.request, k)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
