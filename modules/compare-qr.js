/* Pontaj Ture — Compară Calendare cu:
   1) Cod QR 100% offline + Scanare Cameră (jsQR / BarcodeDetector) + Poză QR
   2) Alternativă fără cameră: Generare Cod Text scurt (PTQ1:...) & Introducere Cod Text
   3) Slide-to-Reveal pixel-perfect (cortină glisantă Stânga = Al tău · Dreapta = Coleg)
   4) Salvare definitivă a calendarului colegului din banner */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var slideModeActive = false;
  var splitPct = 50;
  var qrCamStream = null;
  var qrScanRaf = null;
  var qrLibPromise = null;
  var jsQrPromise = null;

  function loadScriptOnce(src, checkFn) {
    if (checkFn()) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('Nu am putut încărca ' + src)); };
      document.head.appendChild(s);
    });
  }
  function ensureQrGen() {
    if (!qrLibPromise) qrLibPromise = loadScriptOnce('vendor/qr/qrcode.js', function () { return typeof window.qrcode === 'function'; });
    return qrLibPromise;
  }
  function ensureJsQr() {
    if (!jsQrPromise) jsQrPromise = loadScriptOnce('vendor/qr/jsQR.js', function () { return typeof window.jsQR === 'function'; });
    return jsQrPromise;
  }

  function b64UrlEncode(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64UrlDecode(b64) {
    var s = String(b64 || '').replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  /* ---------- 1. Payload compact pentru Cod QR & Cod Text (PTQ1:...) ---------- */
  function buildCompactQrPayload(c, monthsRadius) {
    c = c || cal();
    var r = monthsRadius == null ? 1 : monthsRadius;
    var allowedMonths = {};
    for (var off = -r; off <= r; off++) {
      var dt = new Date(c.year, c.month + off, 1);
      var mk = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0');
      allowedMonths[mk] = 1;
    }
    var monthsMap = {};
    var usedTypeIds = {};
    Object.keys(c.assignments || {}).forEach(function (k) {
      var mk = k.slice(0, 7);
      if (r >= 0 && !allowedMonths[mk]) return;
      var ids = c.assignments[k];
      if (!Array.isArray(ids) || !ids.length) return;
      var dayNum = parseInt(k.slice(8, 10), 10);
      if (!dayNum) return;
      ids.forEach(function (id) { usedTypeIds[id] = 1; });
      if (!monthsMap[mk]) monthsMap[mk] = [];
      monthsMap[mk].push(dayNum + ':' + ids.join('+'));
    });
    var dOut = {};
    Object.keys(monthsMap).sort().forEach(function (mk) {
      dOut[mk] = monthsMap[mk].join(',');
    });
    var customTypes = (c.types || []).filter(function (t) { return !t.builtin && usedTypeIds[t.id]; }).map(function (t) {
      return [t.id, t.code || t.id, t.name || t.id, t.cls || 'zi', Number(t.hours) || 0, t.bg || t.color || ''];
    });
    var obj = {
      ptQr: 1,
      n: String(c.name || 'Coleg').slice(0, 28),
      y: c.year,
      m: c.month,
      d: dOut
    };
    if (customTypes.length) obj.t = customTypes;
    return obj;
  }

  function buildTextShareCode(c, radius) {
    var payload = buildCompactQrPayload(c || cal(), radius == null ? 1 : radius);
    return 'PTQ1:' + b64UrlEncode(JSON.stringify(payload));
  }

  function expandCompactQrPayload(obj) {
    if (!obj || !obj.ptQr || !obj.d) return null;
    var assignments = {};
    Object.keys(obj.d).forEach(function (mk) {
      var parts = String(obj.d[mk] || '').split(',').filter(Boolean);
      parts.forEach(function (pair) {
        var idx = pair.indexOf(':');
        if (idx <= 0) return;
        var dd = String(parseInt(pair.slice(0, idx), 10)).padStart(2, '0');
        var ids = pair.slice(idx + 1).split('+').filter(Boolean);
        if (ids.length) assignments[mk + '-' + dd] = ids;
      });
    });
    var types = typeof builtinTypes === 'function' ? builtinTypes() : [];
    if (Array.isArray(obj.t)) {
      obj.t.forEach(function (row) {
        if (!Array.isArray(row) || !row[0]) return;
        if (!types.some(function (x) { return x.id === row[0]; })) {
          types.push({ id: row[0], code: row[1] || row[0], name: row[2] || row[0], cls: row[3] || 'zi', hours: Number(row[4]) || 0, bg: row[5] || '', group: 'shift', role: 'work', category: 'Ture' });
        }
      });
    }
    return {
      id: '__qr_temp_' + Date.now(),
      _tempQr: true,
      name: obj.n || 'Coleg',
      year: obj.y != null ? obj.y : cal().year,
      month: obj.m != null ? obj.m : cal().month,
      types: types,
      assignments: assignments,
      blankDays: {},
      dayDetails: {},
      filters: { legal: true, religios: true, vacanta: true, punte: true }
    };
  }

  function decodeQrRawText(rawText) {
    var txt = String(rawText || '').trim();
    if (!txt) throw new Error('Introdu un cod de calendar valid (PTQ1:... sau link #coleg=...).');
    var m = /#coleg=([A-Za-z0-9\-_]+)/.exec(txt);
    var jsonStr = txt;
    if (m) jsonStr = b64UrlDecode(m[1]);
    else if (txt.indexOf('PTQ1:') === 0) jsonStr = b64UrlDecode(txt.slice(5).replace(/\s+/g, ''));
    else if (!txt.startsWith('{') && /^[A-Za-z0-9\-_=\s]+$/.test(txt)) jsonStr = b64UrlDecode(txt.replace(/\s+/g, ''));
    var obj = JSON.parse(jsonStr);
    if (obj && obj.ptQr) return expandCompactQrPayload(obj);
    if (obj && obj.ptShareCalendar && obj.calendar) {
      var c0 = Object.assign({ id: '__qr_temp_' + Date.now(), _tempQr: true, blankDays: {}, dayDetails: {}, filters: { legal: true, religios: true, vacanta: true, punte: true } }, obj.calendar);
      if (!Array.isArray(c0.types) && typeof builtinTypes === 'function') c0.types = builtinTypes();
      return c0;
    }
    if (obj && obj.assignments && typeof obj.assignments === 'object') {
      return Object.assign({ id: '__qr_temp_' + Date.now(), _tempQr: true, name: obj.name || 'Coleg', types: typeof builtinTypes === 'function' ? builtinTypes() : [], blankDays: {}, dayDetails: {} }, obj);
    }
    throw new Error('Codul introdus nu conține un calendar Pontaj Ture valid.');
  }

  function applyScannedCalendar(srcCal, openSlide) {
    if (!srcCal || !srcCal.assignments) return;
    srcCal._tempQr = true;
    window._ptTempCompareCal = srcCal;
    slideModeActive = openSlide !== false;
    splitPct = 50;
    var active = cal();
    if (active && srcCal.year != null && srcCal.month != null && !Object.keys(srcCal.assignments).some(function (k) { return k.indexOf(monthKey(active.year, active.month)) === 0; })) {
      active.year = srcCal.year;
      active.month = srcCal.month;
    }
    if (typeof renderCompareSelect === 'function') renderCompareSelect();
    if (typeof renderCalendar === 'function') renderCalendar();
    var m = $('compare-io-modal');
    if (m) m.style.display = 'none';
    stopQrCamera();
    if (typeof uiToast === 'function') {
      uiToast('🪟 Calendarul „' + srcCal.name + '” a fost suprapus cu Slide-to-Reveal! Trage bara verticală sau apasă „💾 Salvează calendarul”.', 'ok');
    }
  }

  function saveTempCompareCalendar() {
    var tmp = window._ptTempCompareCal;
    if (!tmp) return;
    if (window.Professions && typeof Professions.importCompareCalendar === 'function') {
      var res = Professions.importCompareCalendar(tmp, { name: tmp.name, updateExisting: true });
      window._ptTempCompareCal = null;
      if (typeof renderCompareSelect === 'function') renderCompareSelect();
      if (typeof renderCalendar === 'function') renderCalendar();
      if (typeof uiToast === 'function') uiToast('💾 Calendarul „' + res.calendar.name + '” a fost salvat permanent pe dispozitiv!', 'ok');
      return;
    }
    var active = cal();
    var dest = makeCalendar(tmp.name || 'Coleg');
    dest.assignments = JSON.parse(JSON.stringify(tmp.assignments || {}));
    if (Array.isArray(tmp.types)) {
      tmp.types.forEach(function (st) {
        if (st && st.id && !dest.types.some(function (t) { return t.id === st.id; })) dest.types.push(st);
      });
    }
    state.calendars.push(dest);
    active.compareWithId = dest.id;
    window._ptTempCompareCal = null;
    saveState();
    renderAll();
    if (typeof uiToast === 'function') uiToast('💾 Calendarul „' + dest.name + '” a fost salvat permanent!', 'ok');
  }

  /* ---------- 2. Randare QR Canvas + Scanner Cameră + Alternativă Cod Text (fără cameră) ---------- */
  async function drawMyQr(canvasEl, radius) {
    if (!canvasEl) return '';
    await ensureQrGen();
    var c = cal();
    var payload = buildCompactQrPayload(c, radius == null ? 1 : radius);
    var encoded = b64UrlEncode(JSON.stringify(payload));
    var textCode = 'PTQ1:' + encoded;
    var qrText = textCode;
    var fullUrl = (location.origin && location.origin !== 'null' ? (location.origin + location.pathname) : 'https://pontajture.pages.dev/') + '#coleg=' + encoded;
    if (fullUrl.length <= 1200) qrText = fullUrl;

    var qr = window.qrcode(0, 'L');
    qr.addData(qrText);
    qr.make();
    var cnt = qr.getModuleCount();
    var cell = 6;
    var pad = cell * 4;
    var size = cell * (cnt+8);
    canvasEl.style.imageRendering='pixelated';
    canvasEl.width = size;
    canvasEl.height = size;
    var ctx = canvasEl.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#0f172a';
    for (var r = 0; r < cnt; r++) {
      for (var col = 0; col < cnt; col++) {
        if (qr.isDark(r, col)) {
          ctx.fillRect(Math.floor(pad + col * cell), Math.floor(pad + r * cell), Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
    var cntDays = Object.keys(payload.d || {}).reduce(function (acc, mk) {
      return acc + String(payload.d[mk] || '').split(',').filter(Boolean).length;
    }, 0);
    return { qrText: qrText, textCode: textCode, daysCount: cntDays, monthsCount: Object.keys(payload.d || {}).length };
  }

  function stopQrCamera() {
    if (qrScanRaf) { cancelAnimationFrame(qrScanRaf); qrScanRaf = null; }
    if (qrCamStream) {
      qrCamStream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
      qrCamStream = null;
    }
    var box = $('cmp-qr-cam-box');
    if (box) box.style.display = 'none';
  }

  async function startQrCamera() {
    var box = $('cmp-qr-cam-box'), vid = $('cmp-qr-video'), st = $('cmp-qr-cam-status');
    if (!box || !vid) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (typeof uiToast === 'function') uiToast('Camera nu este disponibilă — folosește opțiunea „🔤 Cod text (fără cameră)” sau „🖼️ Poză cu QR”!', 'err');
      return;
    }
    stopQrCamera();
    box.style.display = 'grid';
    if (st) st.textContent = '📷 Pornesc camera și decodorul QR local…';
    try {
      await ensureJsQr();
      var stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      qrCamStream = stream;
      vid.srcObject = stream;
      await vid.play();
      if (st) st.textContent = '🔍 Îndreaptă camera spre codul QR al colegului…';

      var detector = ('BarcodeDetector' in window) ? new window.BarcodeDetector({ formats: ['qr_code'] }) : null;
      var scanCanvas = document.createElement('canvas');
      var scanCtx = scanCanvas.getContext('2d', { willReadFrequently: true });
      var lastTick = 0;

      var loop = function (ts) {
        if (!qrCamStream) return;
        qrScanRaf = requestAnimationFrame(loop);
        if (ts - lastTick < 220 || !vid.videoWidth) return;
        lastTick = ts;
        if (detector) {
          detector.detect(vid).then(function (codes) {
            if (codes && codes.length && codes[0].rawValue) {
              try {
                var parsed = decodeQrRawText(codes[0].rawValue);
                try { if (navigator.vibrate) navigator.vibrate(70); } catch (e) {}
                applyScannedCalendar(parsed, true);
              } catch (err) {
                if (st) st.textContent = '⚠ ' + (err.message || 'QR necunoscut');
              }
            }
          }).catch(function () {});
        } else if (typeof window.jsQR === 'function') {
          var w = Math.min(640, vid.videoWidth);
          var h = Math.round(vid.videoHeight * (w / vid.videoWidth));
          scanCanvas.width = w; scanCanvas.height = h;
          scanCtx.drawImage(vid, 0, 0, w, h);
          var imgData = scanCtx.getImageData(0, 0, w, h);
          var res = window.jsQR(imgData.data, w, h, { inversionAttempts: 'dontInvert' });
          if (res && res.data) {
            try {
              var parsed2 = decodeQrRawText(res.data);
              try { if (navigator.vibrate) navigator.vibrate(70); } catch (e) {}
              applyScannedCalendar(parsed2, true);
            } catch (err2) {
              if (st) st.textContent = '⚠ ' + (err2.message || 'QR necunoscut');
            }
          }
        }
      };
      qrScanRaf = requestAnimationFrame(loop);
    } catch (err) {
      stopQrCamera();
      if (typeof uiToast === 'function') uiToast('Nu am putut porni camera — folosește opțiunea „🔤 Cod text (fără cameră)”!', 'err');
    }
  }

  async function scanQrFromPhotoFile(file) {
    if (!file) return;
    try {
      await ensureJsQr();
      var img = new Image();
      var url = URL.createObjectURL(file);
      await new Promise(function (res, rej) { img.onload = res; img.onerror = rej; img.src = url; });
      URL.revokeObjectURL(url);
      var maxDim = 960;
      var scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      var w = Math.round(img.width * scale), h = Math.round(img.height * scale);
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      var data = ctx.getImageData(0, 0, w, h);
      var code = window.jsQR(data.data, w, h, { inversionAttempts: 'attemptBoth' });
      if (!code || !code.data) throw new Error('Nu am detectat un cod QR clar în imagine.');
      var parsed = decodeQrRawText(code.data);
      applyScannedCalendar(parsed, true);
    } catch (err) {
      if (typeof uiToast === 'function') uiToast('⚠ ' + (err && err.message ? err.message : 'Nu am putut citi codul QR din imagine.'), 'err');
    }
  }

  function mountQrPanel(modal) {
    if (!modal) return;
    var card = modal.querySelector('.cmp-io-card');
    if (!card) return;
    var panel = $('cmp-qr-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'cmp-qr-panel';
      panel.dataset.comparePage='qr';
      panel.className = 'cmp-io-box cmp-qr-box';
      panel.innerHTML =
        '<p class="hint">Arată codul unui coleg sau scanează codul primit.</p>' +
        '<div class="cmp-qr-grid">' +
          '<div class="cmp-qr-left">' +
            '<canvas id="cmp-qr-canvas" width="216" height="216" aria-label="Cod QR calendar"></canvas>' +
            '<div id="cmp-qr-meta" class="hint" style="margin:4px 0 0;text-align:center;font-size:11.5px"></div>' +
          '</div>' +
          '<div class="cmp-qr-right">' +
            '<label style="display:grid;gap:4px;font-size:12px;font-weight:700">Interval inclus în QR / Cod' +
              '<select id="cmp-qr-radius" style="min-height:36px;border-radius:10px;border:1px solid var(--border);background:var(--bg-input);color:var(--text-main);padding:0 10px">' +
                '<option value="0" selected>Luna curentă</option>' +
                '<option value="1">Trei luni</option>' +
                '<option value="2">Luna curentă ± 2 luni (5 luni)</option>' +
              '</select>' +
            '</label>' +
            '<button type="button" class="mini-btn primary" id="cmp-qr-scan-btn">📷 Scanează QR-ul colegului (Cameră)</button>' +
            '<label class="mini-btn" style="cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px">🖼️ Încarcă poză / captură QR<input type="file" id="cmp-qr-file" accept="image/*" style="display:none" /></label>' +
            '<button type="button" class="mini-btn" id="cmp-qr-dl">⬇ Salvează codul QR (.png)</button>' +
          '</div>' +
        '</div>' +
        '<div id="cmp-qr-cam-box" class="op-cam-box" style="display:none;margin-top:8px">' +
          '<div class="op-cam-stage"><video id="cmp-qr-video" playsinline muted></video><div class="cmp-qr-reticle"></div></div>' +
          '<div id="cmp-qr-cam-status" class="op-cam-status"></div>' +
          '<button type="button" class="mini-btn" id="cmp-qr-cam-stop">✕ Închide camera</button>' +
        '</div>' +
        '<div class="cmp-code-alt">' +
          '<div class="cmp-code-col">' +
            '<b>Codul tău de calendar</b>' +
            '<div class="row" style="gap:6px">' +
              '<input type="text" id="cmp-code-out" readonly aria-label="Codul calendarului tău" class="grow" />' +
              '<button type="button" class="mini-btn primary" id="cmp-code-copy">📋 Copiază cod</button>' +
            '</div>' +
          '</div>' +
          '<div class="cmp-code-col">' +
            '<b>Codul colegului</b>' +
            '<div class="row wrap-row" style="gap:6px">' +
              '<input type="text" id="cmp-code-in" placeholder="Lipește aici codul PTQ1:... primit de la coleg" class="grow" />' +
              '<input type="text" id="cmp-code-name" placeholder="Nume coleg (opțional)" maxlength="28" style="max-width:155px" />' +
              '<button type="button" class="mini-btn primary" id="cmp-code-apply">Compară calendarele</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      var firstBox = card.querySelector('.cmp-io-box');
      if (firstBox) card.insertBefore(panel, firstBox);
      else card.appendChild(panel);

      $('cmp-qr-scan-btn').onclick = startQrCamera;
      $('cmp-qr-cam-stop').onclick = stopQrCamera;
      $('cmp-qr-file').onchange = function (e) {
        if (e.target.files && e.target.files[0]) {
          scanQrFromPhotoFile(e.target.files[0]);
          e.target.value = '';
        }
      };
      $('cmp-qr-radius').onchange = function () { refreshQrCanvas(); };
      $('cmp-qr-dl').onclick = function () {
        var cv = $('cmp-qr-canvas');
        if (!cv) return;
        var a = document.createElement('a');
        a.href = cv.toDataURL('image/png');
        a.download = 'pontaj-ture-qr-' + String(cal().name || 'calendar').replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.png';
        document.body.appendChild(a); a.click(); a.remove();
        if (typeof uiToast === 'function') uiToast('📱 Imaginea QR a fost salvată!', 'ok');
      };
      $('cmp-code-copy').onclick = function () {
        var inp = $('cmp-code-out');
        if (!inp || !inp.value) return;
        inp.select();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(inp.value).then(function () {
            if (typeof uiToast === 'function') uiToast('🔑 Codul calendarului a fost copiat! Trimite-l colegului pe WhatsApp/SMS.', 'ok');
          }, function () {
            if (typeof uiToast === 'function') uiToast('🔑 Cod selectat — copiază-l și trimite-l colegului.', 'ok');
          });
        } else if (typeof uiToast === 'function') {
          uiToast('🔑 Cod selectat — copiază-l și trimite-l colegului.', 'ok');
        }
      };
      $('cmp-code-apply').onclick = function () {
        try {
          var raw = ($('cmp-code-in') && $('cmp-code-in').value || '').trim();
          var parsed = decodeQrRawText(raw);
          var customName = ($('cmp-code-name') && $('cmp-code-name').value || '').trim();
          if (customName) parsed.name = customName;
          if ($('cmp-code-in')) $('cmp-code-in').value = '';
          if ($('cmp-code-name')) $('cmp-code-name').value = '';
          applyScannedCalendar(parsed, true);
        } catch (err) {
          if (typeof uiToast === 'function') uiToast('⚠ ' + (err && err.message ? err.message : 'Cod invalid.'), 'err');
        }
      };
      var closeBtn = $('cmp-io-close');
      if (closeBtn) {
        var origClose = closeBtn.onclick;
        closeBtn.onclick = function () { stopQrCamera(); if (origClose) origClose.apply(this, arguments); };
      }
      modal.addEventListener('click', function (e) { if (e.target === modal) stopQrCamera(); });
    }
    refreshQrCanvas();
  }

  function refreshQrCanvas() {
    var cv = $('cmp-qr-canvas');
    var radEl = $('cmp-qr-radius');
    var meta = $('cmp-qr-meta');
    var codeOut = $('cmp-code-out');
    var r = radEl ? Number(radEl.value) : 1;
    try {
      if (codeOut) codeOut.value = buildTextShareCode(cal(), r);
    } catch (e) {}
    if (!cv) return;
    drawMyQr(cv, r).then(function (info) {
      if (meta) meta.textContent = 'Calendar „' + cal().name + '” · ' + info.daysCount + ' zile incluse';
      if (codeOut && info.textCode) codeOut.value = info.textCode;
    }).catch(function () {
      if (meta) meta.textContent = '⚠ Prea multe zile pentru QR — alege „Doar luna curentă” sau folosește codul text de jos.';
    });
  }

  /* ---------- 3. Slide-to-Reveal PIXEL-PERFECT (identic cu #cal .cal-grid!) ---------- */
  function buildColleagueGridHtml(activeCal, cmpCal) {
    var y = activeCal.year, m = activeCal.month;
    var firstDay = new Date(y, m, 1).getDay();
    var offset = firstDay === 0 ? 6 : firstDay - 1;
    var days = daysInMonth(y, m);
    var names = ({ en: ['Mo','Tu','We','Th','Fr','Sa','Su'], es: ['Lu','Ma','Mi','Ju','Vi','Sá','Do'] })[activeCal.language] || ['Lu','Ma','Mi','Jo','Vi','Sâ','Du'];
    var html = names.map(function (n, i) { return '<div class="cal-day-name' + (i >= 5 ? ' weekend' : '') + '">' + n + '</div>'; }).join('');
    for (var i = 0; i < offset; i++) html += '<div class="day empty"></div>';
    var todayStr = new Date().toDateString();
    var badgeFont = Number(activeCal.badgeFont) || 10;

    for (var d = 1; d <= days; d++) {
      var dateObj = new Date(y, m, d);
      var k = key(y, m, d);
      var ids = (cmpCal.assignments && cmpCal.assignments[k]) || [];
      var types = ids.map(function (id) { return typeById(cmpCal, id) || typeById(activeCal, id); }).filter(Boolean);
      var primary = types[0] || null;
      var hols = typeof visibleHolidays === 'function' ? visibleHolidays(activeCal, y, m, d) : [];
      var hasLegal = hols.some(function (h) { return h.cat === 'legal'; });

      var cls = 'day' + (primary && primary.cls ? (' ' + primary.cls) : '');
      if (types.length) cls += ' has-shift';
      if (dateObj.getDay() === 0 || dateObj.getDay() === 6) cls += ' weekend';
      if (dateObj.toDateString() === todayStr) cls += ' today';
      if (hasLegal) cls += ' legal-holiday';
      if (types.length > 1) cls += ' overlap split-overlap';

      var styleAttr = '';
      if (types.length > 1 && typeof typeColor === 'function') {
        var n = types.length;
        var stops = types.map(function (t, idx) {
          return typeColor(t) + ' ' + ((idx * 100) / n).toFixed(2) + '%, ' + typeColor(t) + ' ' + (((idx + 1) * 100) / n).toFixed(2) + '%';
        }).join(', ');
        styleAttr = ' style="background:linear-gradient(135deg, ' + stops + ');color:#1a1a1a;border-color:var(--accent)"';
      } else if (primary && (primary.bg || primary.color) && !primary.cls) {
        var bgc = primary.bg || primary.color;
        styleAttr = ' style="background:' + esc(bgc) + ';color:' + esc(primary.fg || '#000') + ';border-color:' + esc(bgc) + '"';
      }

      var badges = types.map(function (t) {
        return '<span class="shift-badge" style="font-size:' + badgeFont + 'px">' + esc(t.code || t.id) + '</span>';
      }).join('');

      var dayH = 0;
      try { if (typeof effectiveDayHours === 'function') dayH = effectiveDayHours(cmpCal, y, m, d); } catch (e) {}
      var hoursBadge = dayH > 0 ? ('<span class="hours-badge">' + (typeof fmtHours === 'function' ? fmtHours(dayH) : dayH) + 'h</span>') : '';

      var holHtml = hols.length
        ? '<div class="hols">' + hols.map(function (h) {
            return '<span class="hol-name hol-' + h.cat + '"><span class="hol-tag">' + (typeof holTag === 'function' ? holTag(h.cat) : '') + '</span><span class="holiday-caption">' + esc(h.name) + '</span></span>';
          }).join('') + '</div>'
        : '';

      html += '<div class="' + cls + '" data-d="' + d + '"' + styleAttr + '>' +
        '<span class="dnum">' + d + '</span>' + hoursBadge + '<div class="badges">' + badges + '</div>' + holHtml +
      '</div>';
    }
    return html;
  }

  function syncOverlayRowHeights(grid, overlayGrid) {
    if (!grid || !overlayGrid) return;
    if(window.PontajWorkspace){
      overlayGrid.style.setProperty('--weeks',grid.style.getPropertyValue('--weeks'));
      for(let i=0;i<grid.children.length;i++){
        const cell=grid.children[i];
        if(cell.classList.contains('empty')){
          if(!overlayGrid.children[i])overlayGrid.append(cell.cloneNode(true));
          else overlayGrid.children[i].dataset.adjacent=cell.dataset.adjacent;
        }
      }
      return;
    }
    var aKids = grid.children;
    var bKids = overlayGrid.children;
    var n = Math.min(aKids.length, bKids.length);
    for (var i = 0; i < n; i++) {
      aKids[i].style.minHeight = '';
      bKids[i].style.minHeight = '';
    }
    // Aliniem înălțimea pe fiecare rând de 7 celule ca ambele straturi să fie IDENTICE la pixel!
    for (var r = 0; r < n; r += 7) {
      var maxH = 0;
      for (var j = r; j < Math.min(r + 7, n); j++) {
        var ha = aKids[j].getBoundingClientRect().height;
        var hb = bKids[j].getBoundingClientRect().height;
        if (ha > maxH) maxH = ha;
        if (hb > maxH) maxH = hb;
      }
      if (maxH > 0) {
        var px = Math.ceil(maxH) + 'px';
        for (var j2 = r; j2 < Math.min(r + 7, n); j2++) {
          aKids[j2].style.minHeight = px;
          bKids[j2].style.minHeight = px;
        }
      }
    }
  }

  function applySplitVisual(host, pct) {
    splitPct = Math.max(4, Math.min(96, pct));
    host.style.setProperty('--cmp-split', splitPct + '%');
    var rng = $('cmp-slide-range');
    if (rng && document.activeElement !== rng) rng.value = Math.round(splitPct);
  }

  function enhanceCompareUi() {
    var c = typeof cal === 'function' ? cal() : null;
    if (!c || c.view === 'year') {
      cleanupSlideOverlay();
      return;
    }
    var cmp = typeof compareCalendar === 'function' ? compareCalendar(c) : null;
    var banner = $('compare-banner');
    var grid = $('cal');
    if (!cmp || !banner || !grid) {
      slideModeActive = false;
      cleanupSlideOverlay();
      return;
    }

    var actWrap = banner.querySelector('.cmp-banner-actions');
    if (actWrap) {
      if (!$('cmp-slide-toggle-btn')) {
        var sbtn = document.createElement('button');
        sbtn.type = 'button';
        sbtn.id = 'cmp-slide-toggle-btn';
        sbtn.className = 'mini-btn' + (slideModeActive ? ' primary' : '');
        sbtn.title = 'Împarte calendarul în două cu o bară glisantă (Stânga = al tău · Dreapta = al colegului)';
        sbtn.textContent = slideModeActive ? 'Glisare activă' : 'Glisează';
        sbtn.onclick = function () {
          slideModeActive = !slideModeActive;
          renderCalendar();
        };
        actWrap.insertBefore(sbtn, actWrap.firstChild);
      }
      if (cmp._tempQr && !$('cmp-save-colleague-btn')) {
        var svb = document.createElement('button');
        svb.type = 'button';
        svb.id = 'cmp-save-colleague-btn';
        svb.className = 'mini-btn primary';
        svb.textContent = '💾 Salvează calendarul';
        svb.title = 'Salvează definitiv calendarul colegului în lista ta de calendare';
        svb.onclick = saveTempCompareCalendar;
        actWrap.insertBefore(svb, actWrap.firstChild);
      }
    }

    if (!slideModeActive) {
      cleanupSlideOverlay();
      return;
    }

    // Wrap #cal într-un host relativ
    var host = grid.parentElement;
    if (!host || !host.classList.contains('cal-slide-host')) {
      host = document.createElement('div');
      host.className = 'cal-slide-host';
      grid.parentNode.insertBefore(host, grid);
      host.appendChild(grid);
    }
    host.classList.add('active');
    host.style.setProperty('--cmp-split', splitPct + '%');

    // Header deasupra grilei (NU peste zile!) cu etichetele Stânga = Tu / Dreapta = Coleg
    var hdr = $('cmp-slide-hdr');
    if (!hdr) {
      hdr = document.createElement('div');
      hdr.id = 'cmp-slide-hdr';
      hdr.className = 'cmp-slide-hdr';
      host.parentNode.insertBefore(hdr, host);
    }
    hdr.innerHTML =
      '<span class="csl-pill left">← ' + esc(c.name) + '</span>' +
      '<span class="csl-mid-hint">Trage separatorul</span>' +
      '<span class="csl-pill right">' + esc(cmp.name) + ' →</span>';

    // Stratul colegului (identic .cal-grid!)
    var overlay = host.querySelector('.cal-slide-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'cal-slide-overlay';
      host.appendChild(overlay);
    }
    overlay.innerHTML = '<div class="cal-grid cmp-slide-grid">' + buildColleagueGridHtml(c, cmp) + '</div>';
    var ovGrid = overlay.querySelector('.cmp-slide-grid');
    requestAnimationFrame(function () { syncOverlayRowHeights(grid, ovGrid); });

    // Mânerul vertical interactiv (touch + mouse + tastatură)
    var handle = host.querySelector('.cal-slide-handle');
    if (!handle) {
      handle = document.createElement('div');
      handle.className = 'cal-slide-handle';
      handle.setAttribute('role', 'slider');
      handle.setAttribute('aria-label', 'Mișcă stânga sau dreapta pentru a compara calendarele');
      handle.setAttribute('tabindex', '0');
      handle.innerHTML = '<div class="csl-line"></div><div class="csl-knob" title="Trage stânga / dreapta">◂ ⋮ ▸</div>';
      host.appendChild(handle);

      var dragging = false;
      var moveFromClientX = function (cx) {
        var rect = host.getBoundingClientRect();
        if (!rect.width) return;
        var pct = ((cx - rect.left) / rect.width) * 100;
        applySplitVisual(host, pct);
      };
      handle.addEventListener('pointerdown', function (e) {
        dragging = true;
        if (handle.setPointerCapture) { try { handle.setPointerCapture(e.pointerId); } catch (x) {} }
        moveFromClientX(e.clientX);
        e.preventDefault();
      });
      window.addEventListener('pointermove', function (e) {
        if (dragging) moveFromClientX(e.clientX);
      });
      window.addEventListener('pointerup', function () { dragging = false; });
      handle.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { applySplitVisual(host, splitPct - 6); e.preventDefault(); }
        else if (e.key === 'ArrowRight') { applySplitVisual(host, splitPct + 6); e.preventDefault(); }
      });
    }

    // Bară rapidă sub calendar
    var bar = $('cmp-slide-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'cmp-slide-bar';
      bar.className = 'cmp-slide-bar';
      bar.innerHTML =
        '<button type="button" class="mini-btn" data-snap="96">Al meu</button>' +
        '<input type="range" id="cmp-slide-range" min="4" max="96" value="' + Math.round(splitPct) + '" aria-label="Slide to Reveal poziție" />' +
        '<button type="button" class="mini-btn" data-snap="50">50 / 50</button>' +
        '<button type="button" class="mini-btn" data-snap="4">Coleg</button>';
      host.after(bar);
      $('cmp-slide-range').oninput = function (e) { applySplitVisual(host, Number(e.target.value)); };
      bar.querySelectorAll('[data-snap]').forEach(function (b) {
        b.onclick = function () { applySplitVisual(host, Number(b.dataset.snap)); };
      });
    }
    var rng = $('cmp-slide-range');
    if (rng) rng.value = Math.round(splitPct);
  }

  function cleanupSlideOverlay() {
    var grid = $('cal');
    if (grid) {
      Array.prototype.forEach.call(grid.children, function (el) { el.style.minHeight = ''; });
      if (grid.parentElement && grid.parentElement.classList.contains('cal-slide-host')) {
        var host = grid.parentElement;
        host.classList.remove('active');
        var ov = host.querySelector('.cal-slide-overlay'); if (ov) ov.remove();
        var hd = host.querySelector('.cal-slide-handle'); if (hd) hd.remove();
      }
    }
    var hdr = $('cmp-slide-hdr'); if (hdr) hdr.remove();
    var bar = $('cmp-slide-bar'); if (bar) bar.remove();
  }

  /* ---------- Hook pe renderCalendar și Professions.openCompareIO ---------- */
  function hook() {
    if (typeof window.renderCalendar === 'function') {
      var origRC = window.renderCalendar;
      window.renderCalendar = function () {
        var r = origRC.apply(this, arguments);
        try { enhanceCompareUi(); } catch (e) {}
        return r;
      };
    }
    if (window.Professions && typeof Professions.openCompareIO === 'function') {
      var origOpen = Professions.openCompareIO;
      Professions.openCompareIO = function () {
        var r = origOpen.apply(this, arguments);
        var modal = $('compare-io-modal');
        if (modal) mountQrPanel(modal);
        return r;
      };
    }
    window.addEventListener('resize', function () {
      if (!slideModeActive) return;
      var g = $('cal'), ov = document.querySelector('.cmp-slide-grid');
      if (g && ov) syncOverlayRowHeights(g, ov);
    });
    try { enhanceCompareUi(); } catch (e) {}
  }

  window.CompareQR = {
    buildCompactQrPayload: buildCompactQrPayload,
    buildTextShareCode: buildTextShareCode,
    expandCompactQrPayload: expandCompactQrPayload,
    decodeQrRawText: decodeQrRawText,
    applyScannedCalendar: applyScannedCalendar,
    saveTempCompareCalendar: saveTempCompareCalendar,
    drawMyQr: drawMyQr,
    mountQrPanel: mountQrPanel,
    setSlideMode: function (on) { slideModeActive = !!on; if (typeof renderCalendar === 'function') renderCalendar(); },
    setSplitPct: function (p) {
      var grid = $('cal');
      if (grid && grid.parentElement && grid.parentElement.classList.contains('cal-slide-host')) {
        applySplitVisual(grid.parentElement, p);
      } else { splitPct = p; }
    }
  };

  if (document.readyState !== 'loading') hook();
  else document.addEventListener('DOMContentLoaded', hook);
})();
