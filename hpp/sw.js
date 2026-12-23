/* HPP UMKM: penyimpan halaman untuk versi instal.
   Halaman selalu diambil baru dari internet dulu; salinan hanya dipakai saat sinyal putus.
   Data usaha (script.google.com) tidak pernah disentuh di sini. */
var CACHE = 'hpp-umkm-v1';
var AWAL = ['/hpp/', '/hpp/ikon-192.png', '/hpp/ikon-512.png', '/hpp/ikon-maskable-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(AWAL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.indexOf('/hpp/') !== 0) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok && url.pathname === '/hpp/') { var salin = res.clone(); caches.open(CACHE).then(function (c) { c.put('/hpp/', salin); }); }
      return res;
    }).catch(function () {
      return caches.match('/hpp/').then(function (r) { return r || new Response('Sedang tidak ada sinyal. Coba lagi sebentar.', {headers: {'Content-Type': 'text/plain; charset=utf-8'}}); });
    }));
    return;
  }
  if (/\.(png|jpg|webp)$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then(function (r) {
      return r || fetch(req).then(function (res) { if (res.ok) { var salin = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, salin); }); } return res; });
    }));
  }
});
