/* Service worker: instalare ca aplicație și funcționare offline.
   Fișierele statice sunt cache-uite pe URL-ul propriu; rețeaua se încearcă prima dată,
   iar offline se servește copia exactă a paginii sau resursei cerute.
   __BUILD_VERSION__ este înlocuit de build cu un hash nou la fiecare reconstrucție. */
const CACHE = 'pontaj-ture-v__BUILD_VERSION__-ui10';
const ASSETS = [
  './', './index.html', './calculator-salariu.html', './instalare.html', './iphone.html',
  './styles.css', './theme.js', './app.js', './supabase.js',
  './holidays-data.js', './holidays-data.json',
  './mechanics-data.js', './mechanics-data.json',
  './guides-data.js', './guides-data.json', './guides.js',
  './modules/day-details.js', './modules/dialogs.js',
  './modules/calc-engine.js', './modules/calc-ui.js',
  './modules/salary.js', './modules/sectors.js', './modules/professions.js',
  './modules/hub.js', './modules/ux.js', './modules/ux2.js',
  './modules/calendar-extras.js', './modules/compare-qr.js',
  './vendor/ocr/tesseract.min.js', './vendor/ocr/worker.min.js',
  './vendor/ocr/tesseract-core-lstm.wasm.js', './vendor/ocr/ocrb.traineddata.gz',
  './vendor/qr/qrcode.js', './vendor/qr/jsQR.js',
  './modules/operative-scanners.js', './modules/operative-data.js', './modules/operative-laws.js', './modules/operative-guides.js', './modules/operative-activity.js', './modules/operative-pv.js', './modules/operative-admin.js',
  './modules/auth.js', './modules/i18n.js',
  './PV%20Contraventie.pdf', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.allSettled(ASSETS.map(function (a) { return c.add(a); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || caches.match('./index.html');
      }).then(function (hit) {
        return hit || new Response('', { status: 404 });
      });
    }));
    return;
  }
  e.respondWith(fetch(req).then(function (res) {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
    }
    return res;
  }).catch(function () {
    return caches.match(req).then(function (hit) {
      return hit || caches.match(req, { ignoreSearch: true });
    }).then(function (hit) {
      return hit || new Response('', { status: 404 });
    });
  }));
});
self.addEventListener('message', function (e) {
  const msg = e.data || {};
  if (msg.type === 'notify' && msg.title) {
    e.waitUntil(self.registration.showNotification(msg.title, msg.options || {}));
  }
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (let i = 0; i < list.length; i++) {
      if (list[i].focus) return list[i].focus();
    }
    return clients.openWindow('./index.html');
  }));
});
