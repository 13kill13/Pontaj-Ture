/* Pontaj Ture — interfață: preferințe, ecran de pornire, navigare pe categorii,
   filtre de sărbători vizibile sub calendar, setări. Se încarcă după app.js. */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Preferințe de aspect (salvate pe dispozitiv) ---------- */
  var PREF_KEY = 'pontaj-ture-prefs-v1';
  var defaults = { theme: 'auto', text: 'm', density: 'normal', layout: 'tabs', motion: true, today: false, haptic: false };
  var prefs = (function () {
    try { return Object.assign({}, defaults, JSON.parse(localStorage.getItem(PREF_KEY) || '{}')); } catch (e) { return Object.assign({}, defaults); }
  })();
  var activeView = 'calendar';
  function savePrefs() { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {} }
  function applyPrefs() {
    root.dataset.text = prefs.text; root.dataset.density = prefs.density;
    root.dataset.motion = (prefs.motion && !reduce) ? 'on' : 'off';
    if (prefs.theme === 'auto') {
      var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(dark ? 'dark' : 'light');
    } else { applyTheme(prefs.theme); }
    var isTabs = (prefs.layout || 'tabs') === 'tabs';
    document.body.classList.toggle('view-tabs', isTabs);
    if (!isTabs) document.body.classList.remove('view-with-cal');
    var sync = function (id, v) { var w = $(id); if (w) w.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); }); };
    sync('pref-theme', prefs.theme); sync('pref-text', prefs.text); sync('pref-density', prefs.density); sync('pref-layout', prefs.layout || 'tabs');
    var m = $('pref-motion'); if (m) m.checked = !!prefs.motion;
    var t = $('pref-today'); if (t) t.checked = !!prefs.today;
    var h = $('pref-haptic'); if (h) h.checked = !!prefs.haptic;
    if (isTabs && typeof setView === 'function') setView(activeView, { skipScroll: true });
    if (window.Professions && typeof Professions.applyVisuals === 'function') Professions.applyVisuals();
  }
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function () { if (prefs.theme === 'auto') applyPrefs(); });
  }
  // butonul de temă din antet fixează alegerea (luminos/întunecat)
  var _toggleTheme = window.toggleTheme;
  window.toggleTheme = function () {
    prefs.theme = (root.getAttribute('data-theme') === 'dark') ? 'light' : 'dark';
    savePrefs(); applyPrefs();
    try { state.theme = prefs.theme; saveState(); } catch (e) {}
    updateThemeBtn();
  };
  var themeBtn = $('theme-toggle');
  if (themeBtn) themeBtn.onclick = window.toggleTheme;
  // Butoanele „Luminos / Întunecat” din Setări → Pontaj salvau doar în calendar, iar la reîncărcare câștiga „Automat”.
  window.setTheme = function (t) {
    prefs.theme = t; savePrefs(); applyPrefs();
    try { state.theme = t; saveState(); } catch (e) {}
    updateThemeBtn();
    var l = $('set-theme-light'), d = $('set-theme-dark');
    if (l) l.classList.toggle('active-mode', t !== 'dark'); if (d) d.classList.toggle('active-mode', t === 'dark');
  };
  function updateThemeBtn() { var b = $('theme-toggle'); if (b) b.textContent = root.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙'; }

  function bindSeg(id, key) {
    var w = $(id); if (!w) return;
    w.querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { prefs[key] = b.dataset.v; savePrefs(); applyPrefs(); updateThemeBtn(); };
    });
  }
  bindSeg('pref-theme', 'theme'); bindSeg('pref-text', 'text'); bindSeg('pref-density', 'density'); bindSeg('pref-layout', 'layout');
  [['pref-motion', 'motion'], ['pref-today', 'today'], ['pref-haptic', 'haptic']].forEach(function (p) {
    var el = $(p[0]); if (el) el.onchange = function () { prefs[p[1]] = el.checked; savePrefs(); applyPrefs(); };
  });
  var sv = $('set-version');
  if (sv) { var l = document.querySelector('link[rel="stylesheet"]'); var m = l && /v=([0-9a-f]+)/.exec(l.href); sv.textContent = 'Versiune: ' + (m ? m[1] : 'locală'); }
  var se = $('set-export'); if (se) se.onclick = function () { exportBackup(); };
  var si = $('set-import'); if (si) si.onclick = function () { closeSettings(); openImportModal(); };
  var sr = $('set-reset-ui'); if (sr) sr.onclick = function () { prefs = Object.assign({}, defaults); savePrefs(); applyPrefs(); uiToast('Preferințele de aspect au fost resetate.', 'ok'); };
  var sf = $('set-refresh');
  if (sf) sf.onclick = function () {
    var done = function () { location.reload(); };
    var jobs = [];
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
    if (window.caches) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
    Promise.all(jobs).then(done, done);
  };

  /* ---------- Ecran de pornire (o singură dată pe sesiune) ---------- */
  (function preloader() {
    var pl = $('preloader'); if (!pl) return;
    var seen = false; try { seen = sessionStorage.getItem('pt-pl') === '1'; } catch (e) {}
    var off = function () { pl.classList.add('done'); setTimeout(function () { pl.remove(); }, 700); try { sessionStorage.setItem('pt-pl', '1'); } catch (e) {} };
    if (seen || reduce || !prefs.motion) { pl.remove(); return; }
    pl.classList.add('run');
    setTimeout(off, 1500);
  })();

  /* ---------- Înălțimea barelor lipite ---------- */
  function setBars() {
    var t = $('topbar'), n = $('section-nav');
    if (t) root.style.setProperty('--topbar-h', t.offsetHeight + 'px');
    if (n) root.style.setProperty('--nav-h', window.innerWidth <= 760 ? '0px' : n.offsetHeight + 'px');
  }
  setBars(); window.addEventListener('resize', setBars); window.addEventListener('load', setBars);
  var _rps = window.renderPaintState;
  window.renderPaintState = function () {
    _rps.apply(this, arguments);
    var w = $('wb-tools'), button = $('tools-disclosure');
    if (w) w.classList.toggle('painting', !!ui.paint);
    if (button) {
      var label = button.querySelector('.tools-label');
      if (label) label.textContent = ui.paint ? 'Marcare activă · modifică' : 'Marchează ture și concedii';
    }
  };

  /* ---------- Navigare pe categorii (File separate sau Tot pe o pagină) ---------- */
  var track = $('nav-track'), nav = $('section-nav'), topbar = $('topbar');
  function stickyH() { return (topbar ? topbar.offsetHeight : 0) + (nav && window.innerWidth > 760 ? nav.offsetHeight : 0); }

  var CAL_VIEWS = { program: 1, calcule: 1 };

  // Un singur subiect vizibil în navigarea pe file. Modul continuu păstrează toate secțiunile.
  const selectedTopic = {};
  function focusTopic(view, requested, tabs) {
    const intro=document.querySelector('.wrap > .view-intro[data-view="'+view+'"]');
    const choices=Array.from(intro?.querySelectorAll('[data-jump]')||[]);
    if(!choices.length)return null;
    const pick=choices.find(a=>a.dataset.jump===requested) ||
      choices.find(a=>a.dataset.jump===selectedTopic[view]) || choices[0];
    const id=pick.dataset.jump;
    selectedTopic[view]=id;
    for(const a of choices){
      const on=a===pick;
      $(a.dataset.jump)?.classList.toggle('topic-away',!on);
      if(on && tabs)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    if(tabs && pick.dataset.open)applyMenuOpen(pick.dataset.open,true);
    return id;
  }
  function setView(viewId, opts) {
    opts = opts || {};
    var panels = document.querySelectorAll('.wrap > [data-view]');
    if (!panels.length) return;
    var found = false;
    panels.forEach(function (el) { if (el.dataset.view === viewId) found = true; });
    if (!found) viewId = 'calendar';
    var prevView = activeView;
    var oldTopic=selectedTopic[viewId];
    activeView = viewId;
    document.body.dataset.activeView = viewId;
    if (viewId === 'operativ' && window.OperativeAdmin) OperativeAdmin.refreshStatus(true);
    try { sessionStorage.setItem('pt-active-view', viewId); } catch (e) {}
    var isTabs = document.body.classList.contains('view-tabs');
    const topic=focusTopic(viewId,opts.topic,isTabs);
    document.body.classList.toggle('view-with-cal', isTabs && !!CAL_VIEWS[viewId]);
    panels.forEach(function (el) {
      el.classList.toggle('view-active', el.dataset.view === viewId);
    });
    if (track) {
      var activeLink = null;
      track.querySelectorAll('a').forEach(function (a) {
        var on = (a.dataset.view || 'calendar') === viewId;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
        if (on) activeLink = a;
      });
      if (activeLink) {
        if (!opts.skipHash && activeLink.dataset.target && !/^#(access_token|error|type=|coleg=)/i.test(location.hash || '')) {
          try {
            var nextHash = viewId === 'calendar' ? '' : ('#' + (topic || activeLink.dataset.target));
            var nextUrl = location.pathname + location.search + nextHash;
            var hState = { ptView: viewId, topic:topic, opSubtab: opts.opSubtab || (viewId === 'operativ' && window.OperativeModule && OperativeModule.getSubtab ? OperativeModule.getSubtab() : null) };
            if (viewId === 'operativ' && window.OperativeModule?.route) hState.opRoute = OperativeModule.route();
            if (!opts.fromPop && !opts.init && (prevView !== viewId || (topic && topic!==oldTopic))) {
              history.pushState(hState, '', nextUrl);
            } else {
              history.replaceState(hState, '', nextUrl);
            }
          } catch (e) {}
        }
        var openList = (prevView !== viewId && !opts.skipScroll ? (activeLink.dataset.open || '').split(',').filter(Boolean) : []).concat(opts.openIds || []);
        openList.forEach(function (m) { if (typeof menuOpen === 'function' && menuOpen(m) === false) applyMenuOpen(m, true); });
        var center = activeLink.offsetLeft - (track.clientWidth - activeLink.offsetWidth) / 2;
        if (Math.abs(track.scrollLeft - center) > 40) track.scrollTo({ left: Math.max(0, center), behavior: 'smooth' });
      }
    }
    if (!opts.skipScroll) window.scrollTo({ top: 0, behavior: 'auto' });
  }
  window.setAppView = setView;
  window.getAppView = function () { return activeView; };
  window.pushAppHistory = function (extra) {
    try {
      var st = Object.assign({ ptView: activeView }, extra || {});
      history.pushState(st, '', location.pathname + location.search + location.hash);
    } catch (e) {}
  };

  // Butonul Back al browserului / telefonului revine la ecranul sau sub-fila anterioară
  window.addEventListener('popstate', function (e) {
    var openModals = Array.prototype.slice.call(document.querySelectorAll('.modal-overlay')).filter(function (m) {
      return m.style.display && m.style.display !== 'none';
    });
    if (openModals.length) {
      var topModal = openModals[openModals.length - 1];
      topModal.style.display = 'none';
      if (topModal.id !== 'op-art-modal') return;
    }
    var st = e && e.state;
    var targetView = (st && st.ptView) || null;
    if (!targetView && location.hash && !/^#(access_token|error|type=|coleg=)/i.test(location.hash)) {
      var targetEl = $(location.hash.slice(1));
      var hv = targetEl && targetEl.closest ? targetEl.closest('[data-view]') : null;
      if (hv && hv.dataset.view) targetView = hv.dataset.view;
    }
    if (!targetView) targetView = 'calendar';
    setView(targetView, { fromPop: true, skipHash: true, topic:st?.topic || location.hash.slice(1) });
    if (targetView === 'operativ' && st && st.opSubtab && window.OperativeModule && OperativeModule.setSubtab) {
      OperativeModule.restoreRoute(st);
    }
  });

  function goTo(id, openIds) {
    var el = $(id); if (!el) return;
    (openIds || []).forEach(function (m) { if (typeof menuOpen === 'function' && menuOpen(m) === false) applyMenuOpen(m, true); });
    if (document.body.classList.contains('view-tabs')) {
      var hostView = el.closest('[data-view]');
      if (hostView) setView(hostView.dataset.view, { skipScroll: true, openIds: openIds, topic:hostView.id });
      if(hostView && selectedTopic[hostView.dataset.view]===hostView.id){
        window.scrollTo({top:0,behavior:'instant'});
        return;
      }
      if (!hostView || (el === hostView && !['calcule','resurse','mai-mult'].includes(hostView.dataset.view))) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        var ySub = el.getBoundingClientRect().top + window.pageYOffset - stickyH() - 10;
        window.scrollTo({ top: Math.max(0, ySub), behavior: prefs.motion && !reduce ? 'smooth' : 'auto' });
      }
      return;
    }
    var y = el.getBoundingClientRect().top + window.pageYOffset - stickyH() - 10;
    window.scrollTo({ top: Math.max(0, y), behavior: prefs.motion && !reduce ? 'smooth' : 'auto' });
  }
  window.goToSection = goTo;
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('[data-jump]');
    if (!link) return;
    e.preventDefault();
    goTo(link.dataset.jump, (link.dataset.open || '').split(',').filter(Boolean));
  });


  if (track) {
    track.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var opens = (a.dataset.open || '').split(',').filter(Boolean);
        var targetView = a.dataset.view;
        if (document.body.classList.contains('view-tabs') && targetView) {
          if (targetView === activeView && window.openSectionChoices) {
            openSectionChoices(targetView);
            return;
          }
          setView(targetView, { openIds: opens });
          return;
        }
        goTo(a.dataset.target, opens);
      });
    });
    var arrows = nav.querySelectorAll('.nav-arrow');
    function arrowState() {
      var over = track.scrollWidth > track.clientWidth + 4;
      arrows[0].hidden = !over || track.scrollLeft < 8;
      arrows[1].hidden = !over || track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
      nav.classList.toggle('fade-l', !arrows[0].hidden); nav.classList.toggle('fade-r', !arrows[1].hidden);
    }
    arrows[0].onclick = function () { track.scrollBy({ left: -220, behavior: 'smooth' }); };
    arrows[1].onclick = function () { track.scrollBy({ left: 220, behavior: 'smooth' }); };
    track.addEventListener('scroll', arrowState, { passive: true });
    window.addEventListener('resize', arrowState);
    track.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && track.scrollWidth > track.clientWidth) { track.scrollLeft += e.deltaY; e.preventDefault(); }
    }, { passive: false });
    var drag = null;
    track.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') drag = { x: e.clientX, l: track.scrollLeft, moved: false }; });
    window.addEventListener('pointermove', function (e) { if (drag) { var dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true; track.scrollLeft = drag.l - dx; } });
    window.addEventListener('pointerup', function () { setTimeout(function () { drag = null; }, 0); });
    track.addEventListener('click', function (e) { if (drag && drag.moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    setTimeout(arrowState, 60);
    // pastila activă urmează secțiunea vizibilă doar în modul „Tot pe o pagină”
    var links = {}; track.querySelectorAll('a').forEach(function (a) { links[a.dataset.target] = a; });
    var ids = Object.keys(links);
    var ticking = false;
    function spy() {
      ticking = false;
      if (document.body.classList.contains('view-tabs')) return;
      var line = stickyH() + 24, cur = ids[0];
      ids.forEach(function (id) { var el = $(id); if (el && el.getBoundingClientRect().top <= line) cur = id; });
      if (window.innerHeight + window.pageYOffset >= document.body.scrollHeight - 4) cur = ids[ids.length - 1];
      ids.forEach(function (id) { links[id].classList.toggle('active', id === cur); });
      var a = links[cur];
      if (a) { var c = a.offsetLeft - (track.clientWidth - a.offsetWidth) / 2; if (Math.abs(track.scrollLeft - c) > 40) track.scrollTo({ left: c, behavior: 'smooth' }); }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
  }

  // Inițializare preferințe & filă activă (păstrează pagina curentă la refresh: #hash sau sessionStorage)
  var restoredFromHash = false;
  if (location.hash && !/^#(access_token|error|type=|coleg=)/i.test(location.hash)) {
    var targetEl = $(location.hash.slice(1));
    var hv = targetEl && targetEl.closest ? targetEl.closest('[data-view]') : null;
    if (hv && hv.dataset.view) { activeView = hv.dataset.view; restoredFromHash = true; }
  }
  if (!restoredFromHash) {
    try {
      var savedView = sessionStorage.getItem('pt-active-view');
      if (savedView) activeView = savedView;
    } catch (e) {}
  }
  const initialTopic=location.hash.slice(1);
  applyPrefs(); updateThemeBtn();
  setView(activeView, { init: true, skipScroll: true, topic:initialTopic, openIds:activeView==='program'?['gen','tip','per']:[] });

  /* ---------- Acasă (numele aplicației) — aduce mereu Calendarul în prim-plan ---------- */
  function focusCalendarForeground(smooth) {
    window.scrollTo({ top: 0, behavior: smooth && prefs.motion && !reduce ? 'smooth' : 'auto' });
  }
  var brand = $('brand-home');
  if (brand) brand.onclick = function () {
    document.querySelectorAll('.modal-overlay').forEach(function (m) { m.style.display = 'none'; });
    var ap = $('auth-page'); if (ap) ap.classList.remove('open');
    document.querySelectorAll('[data-menu-id]').forEach(function (h) { applyMenuOpen(h.dataset.menuId, false); });
    if (document.body.classList.contains('view-tabs')) setView('calendar', { skipScroll: true });
    var c = cal(), n = new Date();
    c.view = 'month'; c.year = n.getFullYear(); c.month = n.getMonth();
    if (typeof saveStateLocalOnly === 'function') saveStateLocalOnly();
    renderAll();
    focusCalendarForeground(true);
  };

  /* ---------- Filtre de sărbători: vizibile sub calendar, cu număr pe lună ---------- */
  window.renderFilterButtons = function () {
    var c = cal();
    ['holiday-filters', 'holiday-filters-main'].forEach(function (id) {
      var wrap = $(id); if (!wrap) return;
      wrap.innerHTML = HOLIDAY_CATEGORIES.map(function (cat) {
        var on = c.filters[cat.id] !== false, n = 0;
        if (c.view !== 'year') for (var d = 1; d <= daysInMonth(c.year, c.month); d++) if (holidaysFor(c.year, c.month, d).some(function (h) { return h.cat === cat.id; })) n++;
        return '<button type="button" class="filter-btn ' + (on ? 'active-' + cat.id : '') + '" data-type="' + cat.id + '" aria-pressed="' + on + '">' +
          '<span class="fdot"></span>' + escapeHtml(cat.name) + (c.view !== 'year' ? '<b class="fcount">' + n + '</b>' : '') + '</button>';
      }).join('');
      wrap.querySelectorAll('.filter-btn').forEach(function (b) {
        b.onclick = function () {
          var c2 = cal(), t = b.dataset.type, turnOn = c2.filters[t] === false;
          c2.filters[t] = turnOn;
          saveState(); renderFilterButtons(); renderCalendar(); renderSDSL();
          var cat = HOLIDAY_CATEGORIES.find(function (x) { return x.id === t; });
          var n = 0; for (var d = 1; d <= daysInMonth(c2.year, c2.month); d++) if (holidaysFor(c2.year, c2.month, d).some(function (h) { return h.cat === t; })) n++;
          if (turnOn) uiToast(n ? cat.name + ': ' + n + (n === 1 ? ' zi' : ' zile') + ' în ' + MONTHS_RO[c2.month].toLowerCase() + '.' : 'Nicio zi „' + cat.name.toLowerCase() + '” în ' + MONTHS_RO[c2.month].toLowerCase() + '. Răsfoiește alte luni.');
        };
      });
    });
    var st = c.holidaysUpdated ? 'Sursă: ' + HOLIDAYS_DATA.source + ' · actualizat ' + c.holidaysUpdated + '.' : null;
    ['holiday-status', 'holiday-status-main'].forEach(function (id) { var el = $(id); if (el && st && !/↻|⚠|✓|ℹ/.test(el.textContent)) el.textContent = st; });
    var note = $('hol-month-note');
    if (note) {
      var legal = []; for (var d2 = 1; d2 <= daysInMonth(c.year, c.month); d2++) holidaysFor(c.year, c.month, d2).forEach(function (h) { if (h.cat === 'legal') legal.push(d2 + ' ' + h.name); });
      note.textContent = c.view === 'year' ? '' : (legal.length ? 'Zile libere legale în ' + MONTHS_RO[c.month].toLowerCase() + ': ' + legal.join(' · ') : 'Nicio zi liberă legală în ' + MONTHS_RO[c.month].toLowerCase() + '.');
    }
  };
  var q = $('btn-update-holidays-quick');
  if (q) q.onclick = function () { q.classList.add('spin'); Promise.resolve(updateHolidays()).finally(function () { q.classList.remove('spin'); }); };

  /* ---------- Calendar: apariție treptată la schimbarea lunii + vibrație ---------- */
  var lastKey = null, _rc = window.renderCalendar;
  window.renderCalendar = function () {
    _rc.apply(this, arguments);
    var c = cal(), k = c.year + '-' + c.month + '-' + c.view;
    if (k !== lastKey) {
      lastKey = k;
      var g = $('cal');
      if (g && root.dataset.motion === 'on' && c.view !== 'year') {
        g.querySelectorAll('.day:not(.empty)').forEach(function (el, i) { el.style.setProperty('--i', i); });
        g.classList.remove('cal-enter'); void g.offsetWidth; g.classList.add('cal-enter');
      }
      renderFilterButtons();
    }
  };
  var _odc = window.onDayClick;
  window.onDayClick = function (d) { if (prefs.haptic && ui.paint && navigator.vibrate) navigator.vibrate(8); return _odc.apply(this, arguments); };

  var nb = $('wb-new-shift');
  if (nb) nb.onclick = function () {
    ['gen', 'cat'].forEach(function (m) { if (menuOpen(m) === false) applyMenuOpen(m, true); });
    var f = $('shift-form'), t = $('btn-new-shift');
    if (f && f.style.display === 'none' && t) t.click();
    goTo('shift-form');
    setTimeout(function () { var n = $('f-name'); if (n) n.focus({ preventScroll: true }); }, 400);
  };

  /* ---------- Tură personalizată: construiește secvența din butoane ---------- */
  var keys = $('seq-keys'), seq = $('pt-seq');
  if (keys && seq) {
    keys.querySelectorAll('button[data-seq]').forEach(function (b) { b.onclick = function () { seq.value = (seq.value.trim() + ' ' + b.dataset.seq).trim(); seq.focus(); }; });
    var back = $('seq-back'); if (back) back.onclick = function () { var p = seq.value.trim().split(/\s+/); p.pop(); seq.value = p.join(' '); };
  }

  /* Pe telefon, instrumentele de marcare se deschid la cerere. */
  (function () {
    var button = $('tools-disclosure'), controls = $('tools-controls'), apply = $('btn-apply');
    if (!button || !controls) return;
    function expand(open) {
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      button.querySelector('.caret').textContent = open ? '▾' : '▶';
      controls.classList.toggle('collapsed', !open);
    }
    expand(false);
    button.addEventListener('click', function () { expand(button.getAttribute('aria-expanded') !== 'true'); });
    if (apply) apply.addEventListener('click', function () {
      if (window.innerWidth <= 760 && ui.paint) {
        expand(false);
        var calendar = document.querySelector('.wb-cal');
        if (calendar) window.scrollTo({ top: Math.max(0, calendar.getBoundingClientRect().top + window.pageYOffset - stickyH() - 8), behavior: prefs.motion && !reduce ? 'smooth' : 'auto' });
      }
    });
  })();

  /* ---------- Pe PC: Stânga = Alege tura + Ture libere/Concedii · Centru = Calendar (sticky) · Dreapta = Raport lunar ---------- */
  var wide = window.matchMedia('(min-width:1000px)');
  function placeStats() {
    var tools = $('wb-tools'), right = $('wb-right'), calw = document.querySelector('.wb-cal'), bp = $('bilant-panel'), fw = $('free-widget');
    if (!tools || !calw || !bp) return;
    if (wide.matches && right) {
      right.appendChild(bp);
      if (fw) right.appendChild(fw);
      right.append($('hol-det'),$('legend-section'));
    } else {
      $('year-hint').after($('hol-det'));
      $('day-editor').before($('legend-section'));
      var anchor = $('hol-det') || $('holiday-filters-main');
      if (anchor) { anchor.after(bp); if (fw) bp.after(fw); }
    }
  }
  (wide.addEventListener ? wide.addEventListener.bind(wide, 'change') : wide.addListener.bind(wide))(placeStats);
  placeStats();

  /* ---------- Buton plutitor „Sus” (Up) ---------- */
  (function scrollTopBtn() {
    var btn = $('btn-scroll-top');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'btn-scroll-top'; btn.className = 'scroll-top-btn';
      btn.setAttribute('aria-label', 'Înapoi sus'); btn.title = 'Înapoi sus';
      btn.innerHTML = '↑<span>Sus</span>';
      document.body.appendChild(btn);
    }
    var ticking = false;
    function upd() { ticking = false; btn.classList.toggle('show', window.pageYOffset > 260); }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    btn.onclick = function () { window.scrollTo({ top: 0, behavior: prefs.motion && !reduce ? 'smooth' : 'auto' }); };
    upd();
  })();

  /* ---------- Început: luna curentă (opțional) și calendarul în prim-plan ---------- */
  if (prefs.today) { var c0 = cal(), n0 = new Date(); c0.year = n0.getFullYear(); c0.month = n0.getMonth(); c0.view = 'month'; if (typeof saveStateLocalOnly === 'function') saveStateLocalOnly(); }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (activeView === 'calendar') focusCalendarForeground(false);
  else window.scrollTo(0, 0);
})();
