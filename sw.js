/* Service worker: instalare ca aplicație și funcționare offline.
   Fișierele statice sunt cache-uite pe URL-ul propriu; rețeaua se încearcă prima dată,
   iar offline se servește copia exactă a paginii sau resursei cerute.
   __BUILD_VERSION__ este înlocuit de build cu un hash nou la fiecare reconstrucție. */
const CACHE = 'pontaj-ture-v__BUILD_VERSION__-ui23';
const ASSETS = [
  './', './index.html', './calculator-salariu.html', './instalare.html', './iphone.html',
  './styles.css', './workspace.css', './sections.css', './modules/workspace.js', './vendor/manrope/Manrope.ttf', './vendor/manrope/OFL.txt', './theme.js', './app.js', './supabase.js',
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
    return c.addAll(ASSETS);
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.startsWith("pontaj-ture-v") && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Nu păstra răspunsuri dinamice, adrese cu tokenuri sau copii din altă versiune.
  const path = new URL(req.url).pathname;
  const asset = ASSETS.find(a => new URL(a, self.registration.scope).pathname === path);
  if (!asset || req.headers.has('Range')) return;
  e.respondWith((async () => {
    let response;
    try {
      response = await fetch(req);
      if (response.status < 500) return response;
    } catch (_) { /* dispozitiv offline */ }
    const cache = await caches.open(CACHE);
    return await cache.match(asset) || response || new Response('', {status:503});
  })());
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
