/* Pontaj Ture 2.0 — Reinterpretare Arhitecturală & UI/UX
   Organigramă pe 5 piloni (Calendar · Planificare · Bilanț · Legislație · Operativ),
   Sidebar Context Card, Topbar Contextual CTA, Quick-Paint Dock 2.0 (cu CO/CM/R la 1 tap),
   Catalog vizual de ture, Bilanț KPI Strip + Comutator mod Salariu,
   Legislație cu Biblioteca offline 222 acte & Pastile Zile libere,
   Centru Aplicație (Instalare & Ajutor), Desfășurător 00–24, Explicație sold & Export PNG offline. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const SVG = {
    sun: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
    list: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    help: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.8.8c0 1.6-2.3 2.1-2.3 3.4M12 17h.01"/></svg>',
    image: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-4.5-4.5a2 2 0 0 0-2.8 0L6 18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>',
    calc: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v3M8 18h4"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10a7 7 0 0 1 14 0q0 4 2 7H3q2-3 2-7m5 10q2 2 4 0"/></svg>',
    chat: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11a9 8 0 0 1-9 8 10 10 0 0 1-4-1l-5 2 1.4-5A9 8 0 1 1 21 11Z"/></svg>',
    undo: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/></svg>',
    edit: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16"/></svg>'
  };

  /* ---------- 1. Titluri, Topbar Contextual CTA & Temă 1-click ---------- */
  document.querySelectorAll('.topic-art').forEach(el => el.remove());

  const TITLE_MAP = {
    program: 'Planificare',
    calcule: 'Bilanț',
    resurse: 'Legislație',
    operativ: 'Operativ'
  };

  function buildQuickThemeBtn() {
    const topbar = $('topbar');
    if (!topbar || $('quick-theme')) return;
    const btn = document.createElement('button');
    btn.id = 'quick-theme';
    btn.type = 'button';
    btn.className = 'hub-btn';
    btn.setAttribute('aria-label', 'Schimbă tema lumină/întunecată');
    btn.title = 'Schimbă tema lumină / întunecată';
    const paint = () => {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      btn.innerHTML = dark ? SVG.sun : SVG.moon;
    };
    btn.onclick = () => {
      if (typeof window.toggleTheme === 'function') window.toggleTheme();
      paint();
    };
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    paint();
    const notify = $('top-notify');
    if (notify) notify.before(btn);
    else topbar.append(btn);
  }
  buildQuickThemeBtn();

  // CTA Contextual în Topbar (se adaptează la pagina activă pe Desktop)
  function ensureContextualCta() {
    const topbar = $('topbar');
    if (!topbar) return null;
    const existing = $('top-ctx-cta');
    if (existing) return existing;
    const btn = document.createElement('button');
    btn.id = 'top-ctx-cta';
    btn.type = 'button';
    btn.className = 'mini-btn primary top-ctx-cta';
    btn.hidden = true;
    topbar.appendChild(btn);
    return btn;
  }

  function syncTopbarContext() {
    const view = document.body.dataset.activeView || 'calendar';
    const topic = document.body.dataset.activeTopic || '';
    const wt = $('workspace-title');
    if (wt) wt.textContent = TITLE_MAP[view] || '';

    const cta = ensureContextualCta();
    if (!cta) return;
    if (view === 'calendar') {
      cta.hidden = true;
      cta.onclick = null;
    } else if (view === 'program') {
      cta.hidden = false;
      if (topic === 'sec-concedii') {
        cta.innerHTML = '📄 <span>Cerere CO</span>';
        cta.onclick = () => window.CalendarExtras?.openRequestsModal?.();
      } else if (topic === 'sec-catalog') {
        cta.innerHTML = '＋ Tură nouă';
        cta.onclick = () => $('btn-new-shift')?.click();
      } else if (topic === 'sec-export') {
        cta.innerHTML = SVG.image + '<span>Imagine PNG</span>';
        cta.onclick = () => exportMonthPng();
      } else {
        cta.innerHTML = SVG.spark + '<span>Generează</span>';
        cta.onclick = () => $('gen-pattern')?.click();
      }
    } else if (view === 'calcule') {
      cta.hidden = false;
      if (topic === 'sec-anual') {
        cta.innerHTML = SVG.download + '<span>Export anual</span>';
        cta.onclick = () => $('an-export-csv')?.click();
      } else {
        cta.innerHTML = SVG.calc + '<span>Studio de calcul</span>';
        cta.onclick = () => window.CalcUI?.toggle?.();
      }
    } else if (view === 'resurse') {
      cta.hidden = false;
      cta.innerHTML = SVG.book + '<span>Biblioteca (222)</span>';
      cta.onclick = () => window.SectorReader?.open?.();
    } else if (view === 'operativ') {
      const ok = !!(window.OperativeModule?.isVerified?.() && window.OperativeModule?.allowed?.('menus', 'pv'));
      cta.hidden = !ok;
      if (ok) {
        cta.innerHTML = '＋ PV nou';
        cta.onclick = () => window.OperativeModule?.chooseDocument?.();
      }
    } else {
      cta.hidden = true;
    }
  }
  new MutationObserver(syncTopbarContext).observe(document.body, {
    attributes: true,
    attributeFilter: ['data-active-view', 'data-active-topic']
  });
  syncTopbarContext();

  /* ---------- 2. Sidebar Desktop Context Card (Calendar activ + Profil/Meserie) ---------- */
  function buildSidebarContext() {
    const nav = $('section-nav');
    const track = $('nav-track');
    if (!nav || !track || $('sb-context')) return;
    const card = document.createElement('button');
    card.id = 'sb-context';
    card.type = 'button';
    card.className = 'sb-context';
    card.title = 'Schimbă calendarul, profilul profesional sau compară cu un coleg';
    card.innerHTML =
      '<span class="sbc-dot" aria-hidden="true"></span>' +
      '<span class="sbc-text"><b id="sbc-cal">Calendarul meu</b><small id="sbc-prof">Profil standard</small></span>' +
      '<span class="sbc-chev">' + SVG.chev + '</span>';
    card.onclick = () => $('manage-cal')?.click();
    track.before(card);

    // Separatoare semantice discrete în sidebar-ul desktop (fără să afecteze mobilul!)
    const navLinks = track.querySelectorAll('a[data-view]');
    navLinks.forEach(a => {
      if (a.dataset.view === 'resurse' && !track.querySelector('.nav-group-sep')) {
        const sep = document.createElement('div');
        sep.className = 'nav-group-sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = 'REFERINȚĂ & TEREN';
        a.before(sep);
      }
    });
  }
  buildSidebarContext();

  function syncSidebarContext() {
    const calEl = $('sbc-cal'), profEl = $('sbc-prof');
    if (!calEl || !profEl || typeof cal !== 'function') return;
    const c = cal();
    calEl.textContent = c.name || 'Calendarul meu';
    const sel = $('prof-select');
    const badge = $('prof-badge');
    let profTxt = '';
    if (badge && badge.textContent.trim()) profTxt = badge.textContent.trim();
    else if (sel && sel.selectedOptions?.[0]) profTxt = sel.selectedOptions[0].textContent.trim();
    profEl.textContent = profTxt || 'Profil standard';
  }
  if ($('calendar-select')) new MutationObserver(syncSidebarContext).observe($('calendar-select'), { childList: true, subtree: true });
  if ($('prof-badge')) new MutationObserver(syncSidebarContext).observe($('prof-badge'), { childList: true, characterData: true, subtree: true });

  /* ---------- 3. Centru Aplicație (Instalare & Ajutor) + Setări grupate ---------- */
  const appDlg = $('app-center-dialog');
  function openAppCenter(tab) {
    if (!appDlg) return;
    const target = tab === 'despre' ? 'despre' : 'install';
    appDlg.querySelectorAll('[data-ac-tab]').forEach(b => {
      const on = b.dataset.acTab === target;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    });
    appDlg.querySelectorAll('[data-ac-pane]').forEach(p => {
      p.hidden = p.dataset.acPane !== target;
    });
    if (!appDlg.open) appDlg.showModal();
  }
  if (appDlg) {
    $('app-center-close')?.addEventListener('click', () => appDlg.close());
    appDlg.addEventListener('click', e => { if (e.target === appDlg) appDlg.close(); });
    appDlg.querySelectorAll('[data-ac-tab]').forEach(b => {
      b.onclick = () => openAppCenter(b.dataset.acTab);
    });
  }
  document.querySelectorAll('[data-app-center]').forEach(b => {
    b.onclick = () => openAppCenter(b.dataset.appCenter);
  });
  window.PontajAppCenter = { open: openAppCenter };

  // Unificare Setări: clic pe Setări deschide direct #settings-modal
  const prefOpen = $('preferences-open');
  if (prefOpen) {
    prefOpen.onclick = () => {
      if (typeof window.openSettings === 'function') window.openSettings();
      else $('settings-btn')?.click();
    };
  }
  // Strip de instrumente rapide în Setări -> Aspect + Instalare/Ajutor în Date și backup + Grupuri vizuale în sidebar Setări
  (function enhanceSettingsModal() {
    const pane = document.querySelector('#settings-modal .set-pane[data-pane="aspect"]');
    if (pane && !$('set-quick-strip')) {
      const bar = document.createElement('div');
      bar.id = 'set-quick-strip';
      bar.className = 'set-quick-strip';
      bar.innerHTML =
        '<button type="button" class="sq-btn" data-sq="studio">' + SVG.calc + '<span>Studio de calcul</span></button>' +
        '<button type="button" class="sq-btn" data-sq="notify">' + SVG.bell + '<span>Notificări</span></button>' +
        '<button type="button" class="sq-btn" data-sq="community">' + SVG.chat + '<span>Comunitate</span></button>' +
        '<button type="button" class="sq-btn" data-sq="install">' + SVG.download + '<span>Instalare &amp; Ajutor</span></button>';
      pane.prepend(bar);
      bar.onclick = e => {
        const b = e.target.closest('[data-sq]');
        if (!b) return;
        if (typeof window.closeSettings === 'function') window.closeSettings();
        if (b.dataset.sq === 'studio') window.CalcUI?.toggle?.();
        else if (b.dataset.sq === 'notify') window.openNotifyModal?.();
        else if (b.dataset.sq === 'community') $('community-open')?.click();
        else if (b.dataset.sq === 'install') openAppCenter('install');
      };
    }

    const datePane = document.querySelector('#settings-modal .set-pane[data-pane="date"]');
    if (datePane && !$('set-open-appcenter')) {
      const box = document.createElement('div');
      box.className = 'row wrap-row';
      box.style.marginTop = '10px';
      box.innerHTML =
        '<button type="button" class="mini-btn" id="set-open-appcenter">' + SVG.download + ' Instalare pe telefon / PC (.zip)</button>' +
        '<button type="button" class="mini-btn" id="set-open-help">' + SVG.help + ' Despre &amp; Întrebări frecvente</button>';
      datePane.insertBefore(box, datePane.querySelector('#set-version'));
      $('set-open-appcenter').onclick = () => { window.closeSettings?.(); openAppCenter('install'); };
      $('set-open-help').onclick = () => { window.closeSettings?.(); openAppCenter('despre'); };
    }

    // Etichete discrete de grupare în bara de tab-uri din Setări (desktop)
    const tabsWrap = document.querySelector('#settings-modal .settings-tabs');
    if (tabsWrap && !tabsWrap.querySelector('.set-grp-lbl')) {
      const groups = { aspect: 'INTERFAȚĂ', general: 'PROGRAM & CALCULE', original: 'SISTEM & DATE' };
      Object.entries(groups).forEach(([tabKey, label]) => {
        const target = tabsWrap.querySelector('.set-tab[data-tab="' + tabKey + '"]');
        if (target) {
          const g = document.createElement('div');
          g.className = 'set-grp-lbl';
          g.textContent = label;
          target.before(g);
        }
      });
    }
  })();

  /* ---------- 4. Documente & Export (PNG în #sec-export și în #calendar-actions) ---------- */
  const exportBar = document.querySelector('#sec-export .action-bar');
  if (exportBar && !exportBar.querySelector('#btn-export-png')) {
    const pngBtn = document.createElement('button');
    pngBtn.type = 'button';
    pngBtn.id = 'btn-export-png';
    pngBtn.className = 'action-btn';
    pngBtn.title = 'Descarcă calendarul lunii ca imagine PNG (gata de WhatsApp)';
    pngBtn.innerHTML = SVG.image + '<b>Luna ca imagine (PNG)</b><small>Gata de trimis pe WhatsApp</small>';
    pngBtn.onclick = () => exportMonthPng();
    exportBar.insertBefore(pngBtn, exportBar.lastElementChild);
  }

  const calActions = $('calendar-actions');
  if (calActions && !$('cal-act-png')) {
    const b = document.createElement('button');
    b.id = 'cal-act-png';
    b.type = 'button';
    b.title = 'Salvează luna curentă ca imagine PNG';
    b.innerHTML = SVG.image + 'Imagine';
    b.onclick = () => exportMonthPng();
    calActions.insertBefore(b, calActions.lastElementChild);
  }

  // Buton discret „Planifică” direct în antetul calendarului (1 click la Generator)
  const calHead = document.querySelector('#sec-calendar .cal-header');
  if (calHead && !$('cal-quick-plan')) {
    const qp = document.createElement('button');
    qp.id = 'cal-quick-plan';
    qp.type = 'button';
    qp.className = 'cal-quick-plan';
    qp.title = 'Deschide Planificatorul de program (tipare 12/24, 24/48, 3 schimburi)';
    qp.innerHTML = SVG.spark + '<span>Planifică</span>';
    qp.onclick = () => window.goToSection?.('sec-generator', ['gen', 'tip', 'per']);
    const vt = calHead.querySelector('.view-toggle');
    if (vt) vt.before(qp);
    else calHead.appendChild(qp);
  }

  /* ---------- 5. Acțiuni Planificare, Bilanț & Legislație ---------- */
  document.querySelectorAll('[data-go-calendar]').forEach(b => {
    b.onclick = () => window.setAppView?.('calendar');
  });
  $('cat-open-colors')?.addEventListener('click', () => {
    window.openSettings?.();
    document.querySelector('#settings-modal .set-tab[data-tab="categorii"]')?.click();
  });
  $('bilant-studio-btn')?.addEventListener('click', () => window.CalcUI?.toggle?.());
  $('hero-open-library')?.addEventListener('click', () => window.SectorReader?.open?.());
  $('hero-open-sis')?.addEventListener('click', () => window.PTSis?.open?.());

  // Pastile interactive pentru Zile libere (sincronizate bidirecțional cu #days-category)
  const daysSelect = $('days-category');
  const daysPills = $('days-cat-pills');
  function syncDaysPills() {
    if (!daysSelect || !daysPills) return;
    const v = daysSelect.value;
    daysPills.querySelectorAll('[data-dcat]').forEach(b => {
      const on = b.dataset.dcat === v;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    });
  }
  if (daysPills && daysSelect) {
    daysPills.onclick = e => {
      const b = e.target.closest('[data-dcat]');
      if (!b) return;
      daysSelect.value = b.dataset.dcat;
      daysSelect.dispatchEvent(new Event('change', { bubbles: true }));
      syncDaysPills();
    };
    daysSelect.addEventListener('change', syncDaysPills);
    syncDaysPills();
  }

  // Comutator de mod în Salariu (Estimare Brut -> Net vs Plată fixă pe tură)
  const salSec = $('sec-salariu');
  const salSwitch = $('sal-mode-switch');
  function setSalaryMode(mode) {
    if (!salSec || !salSwitch) return;
    const m = mode === 'shift' ? 'shift' : 'brut';
    salSec.dataset.salMode = m;
    salSwitch.querySelectorAll('[data-sal-mode]').forEach(b => {
      const on = b.dataset.salMode === m;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    });
    salSec.querySelectorAll('[data-sal-pane]').forEach(p => {
      p.hidden = p.dataset.salPane !== m;
    });
    if (m === 'shift') {
      const st = $('sal-panel-setari');
      const pay = Number($('pay-per-shift')?.value || 0);
      if (st && !pay) st.style.display = 'block';
    }
  }
  if (salSwitch) {
    salSwitch.onclick = e => {
      const b = e.target.closest('[data-sal-mode]');
      if (b) setSalaryMode(b.dataset.salMode);
    };
    // Dacă utilizatorul are deja plată pe tură fără brut setat, pornim pe modul tură
    const initShift = typeof cal === 'function' && Number(cal().payPerShift) > 0 && !Number(cal().estBrut);
    setSalaryMode(initShift ? 'shift' : 'brut');
  }

  /* ---------- 6. Catalog Vizual de Ture & Concedii (#catalog-cards în Planificare) ---------- */
  const ROLE_LABELS = {
    work: 'Tură lucrată',
    free: 'Zi liberă',
    recup: 'Recuperare',
    co: 'Concediu odihnă',
    cos: 'COS',
    cm: 'Concediu medical',
    leave: 'Alt concediu'
  };

  function renderVisualCatalog() {
    const host = $('catalog-cards');
    if (!host || typeof cal !== 'function') return;
    const c = cal();
    const raw = (typeof allTypesOf === 'function' ? allTypesOf(c) : (c.types || [])).filter(t => !t.blank);
    const seen = new Set();
    const all = raw.filter(t => {
      const sig = String(t.id) + '|' + String(t.code) + '|' + String(t.name);
      if (seen.has(t.id) || seen.has(sig)) return false;
      seen.add(t.id); seen.add(sig);
      return true;
    });
    const apkRow = $('f-apk-row'), apkSel = $('apk-shift-select');
    if (apkRow && apkSel) apkRow.style.display = apkSel.options.length ? '' : 'none';
    const groups = [
      { id: 'work', title: 'Ture de lucru', items: [] },
      { id: 'leave', title: 'Concedii și recuperări', items: [] },
      { id: 'other', title: 'Alte tipuri', items: [] }
    ];
    all.forEach(t => {
      const r = typeof shiftRole === 'function' ? shiftRole(t) : (t.role || 'work');
      if (t.group === 'leave' || ['co', 'cos', 'cm', 'leave', 'recup'].includes(r)) groups[1].items.push(t);
      else if (r === 'work' || r === 'free') groups[0].items.push(t);
      else groups[2].items.push(t);
    });

    host.innerHTML = groups.filter(g => g.items.length).map(g =>
      '<div class="cat-group">' +
        '<div class="cat-group-head"><span>' + esc(g.title) + '</span><b>' + g.items.length + '</b></div>' +
        '<div class="cat-grid">' +
          g.items.map(t => {
            const hrs = MECHANICS.shiftHours(t);
            const sched = MECHANICS.scheduleText(t.clock);
            const r = typeof shiftRole === 'function' ? shiftRole(t) : (t.role || 'work');
            const tone = shiftShortTone(t);
            const swatch = t.bg ? (' style="background:' + esc(t.bg) + ';color:' + esc(t.fg || '#0f172a') + '"') : '';
            return '<button type="button" class="cat-card tone-' + tone.cls + '" data-cat-edit="' + esc(t.id) + '">' +
              '<span class="cat-code"' + swatch + '>' + esc(t.code) + '</span>' +
              '<span class="cat-meta">' +
                '<b>' + esc(t.name) + '</b>' +
                '<small>' + (hrs > 0 ? fmtHours(hrs) + ' h' : '0 h') + (sched ? (' · ' + esc(sched)) : '') + ' · ' + esc(ROLE_LABELS[r] || t.category || 'Tură') + '</small>' +
              '</span>' +
              '<span class="cat-edit-ico" aria-hidden="true">' + SVG.edit + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>'
    ).join('');

    host.onclick = e => {
      const card = e.target.closest('[data-cat-edit]');
      if (card && typeof openEditor === 'function') openEditor(card.dataset.catEdit);
    };
  }

  /* ---------- 7. Bilanț KPI Strip Live (#bilant-kpis) ---------- */
  function updateBilantKpis() {
    if (typeof cal !== 'function' || !$('bilant-kpis')) return;
    const c = cal(), y = c.year, m = c.month;
    const res = runEngine(c, y, m);
    const req = Number(res.bind.required != null ? res.bind.required : res.vars.Norma) || 0;
    const done = Number(res.bind.planned != null ? res.bind.planned : res.vars.ORE_PONTATE) || 0;
    const prev = Number(res.vars.RP) || 0;
    const sold = round2(done - req + prev);
    const sdsl = typeof computeSDSLDetails === 'function' ? computeSDSLDetails(c, y, m) : { total: 0 };

    const set = (id, v) => { const e = $(id); if (e) e.textContent = v; };
    const soldEl = $('bk-sold');
    if (soldEl) {
      soldEl.textContent = (sold > 0 ? '+' : sold < 0 ? '−' : '') + fmtHours(Math.abs(sold)) + ' h';
      soldEl.className = sold > 0 ? 'is-pos' : (sold < 0 ? 'is-neg' : '');
    }
    set('bk-norma', fmtHours(done) + 'h / ' + fmtHours(req) + 'h normă' + (prev ? (' · report ' + (prev > 0 ? '+' : '') + fmtHours(prev) + 'h') : ''));

    // Ture libere estimate din sold
    const dayH = Number(c.dayHours) || 12;
    const freeCount = sold >= dayH ? Math.floor(sold / dayH) : 0;
    set('bk-free', freeCount > 0 ? (freeCount + (freeCount === 1 ? ' tură' : ' ture')) : '0 ture');
    set('bk-free-sub', sold > 0 ? ('din +' + fmtHours(sold) + ' h disponibile') : 'fără ore disponibile');

    set('bk-sdsl', fmtHours(sdsl.total) + ' h');
    const plan = typeof planningLimit === 'function' ? planningLimit(c.domain, y, req, sdsl.total) : null;
    set('bk-sdsl-sub', plan ? ('plafon ' + fmtHours(plan.cap) + ' h (40%)') : 'weekend + zile legale');

    // Salariu estimat (Net dacă e completat Brut, altfel plată pe tură)
    const netText = $('est-out')?.querySelector('.est-net b, strong')?.textContent?.trim();
    const shiftTotal = $('sal-total')?.textContent?.trim();
    if (Number($('est-brut')?.value) > 0 && netText) {
      set('bk-sal', netText);
      set('bk-sal-sub', 'estimare netă cu sporuri');
    } else if (shiftTotal && shiftTotal !== '—' && Number(c.payPerShift) > 0) {
      set('bk-sal', shiftTotal + ' lei');
      set('bk-sal-sub', 'plată pe tură');
    } else {
      set('bk-sal', 'Neconfigurat');
      set('bk-sal-sub', 'apasă Salariu & Sporuri');
    }
  }

  /* ---------- 8. Card Live „Programul tău” (Banda 7 zile + Bară segmentată) ---------- */
  let lastNextShift = null;
  let lastTotals = { req: 0, done: 0, pct: 0 };

  function buildAgendaDom() {
    const ag = $('agenda');
    if (!ag || ag.dataset.redesign === '1') return;
    ag.dataset.redesign = '1';
    const scenery = ag.querySelector('.scenery');
    if (scenery) scenery.remove();
    const copy = ag.querySelector('.agenda-copy');
    const pill = $('next-shift-pill');
    ag.innerHTML =
      '<div class="ag-top">' +
        '<span class="agenda-kicker" id="agenda-kicker">Programul tău</span>' +
        '<span class="ag-badge" id="ag-live-badge">Astăzi</span>' +
      '</div>' +
      '<div class="ag-main">' +
        '<strong id="agenda-status">Fără ture</strong>' +
        '<button type="button" id="agenda-link">Planifică ture</button>' +
      '</div>' +
      '<div class="ag-week" id="ag-week" role="list" aria-label="Săptămâna curentă"></div>' +
      '<div class="ag-prog" id="ag-prog">' +
        '<div class="ag-segs" id="ag-segs" aria-hidden="true"></div>' +
        '<div class="ag-prog-meta"><span id="ag-prog-hrs">0h / 0h</span><b id="ag-prog-delta"></b></div>' +
      '</div>';
    if (pill) {
      pill.style.display = 'none';
      ag.appendChild(pill);
    }
    if (copy) copy.remove();
  }
  buildAgendaDom();

  function shiftShortTone(t) {
    if (!t || t.blank) return { cls: 'free', code: 'L' };
    const r = typeof shiftRole === 'function' ? shiftRole(t) : (t.role || '');
    if (r === 'recup' || t.cls === 'rec') return { cls: 'rec', code: t.code || 'R' };
    if (r === 'co' || r === 'cos' || r === 'leave' || t.cls === 'co' || t.cls === 'cos') return { cls: 'leave', code: t.code || 'CO' };
    if (r === 'cm' || t.cls === 'cm') return { cls: 'cm', code: t.code || 'CM' };
    if (r === 'free') return { cls: 'free', code: t.code || 'L' };
    const isNight = t.cls === 'noapte' || t.isNight || /^N\b|noapte|S3|G24/i.test((t.code || '') + ' ' + (t.name || ''));
    if (isNight) return { cls: 'night', code: t.code || 'N' };
    return { cls: 'day', code: t.code || 'Z' };
  }

  function renderWeekStrip() {
    const host = $('ag-week');
    if (!host || typeof cal !== 'function') return;
    const c = cal();
    const now = new Date();
    const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const inCurrentMonth = (c.year === today0.getFullYear() && c.month === today0.getMonth());
    const anchor = inCurrentMonth ? today0 : new Date(c.year, c.month, 1);
    const dow = (anchor.getDay() + 6) % 7;
    const monday = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - dow);
    const dayNames = ['LUN', 'MAR', 'MIE', 'JOI', 'VIN', 'SÂM', 'DUM'];
    let html = '';
    for (let i = 0; i < 7; i++) {
      const dt = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const y = dt.getFullYear(), m = dt.getMonth(), d = dt.getDate();
      const k = key(y, m, d);
      const ids = c.assignments[k] || [];
      const types = ids.map(id => typeById(c, id)).filter(t => t && !t.blank);
      const primary = types[types.length - 1] || null;
      const tone = shiftShortTone(primary);
      const isToday = (y === today0.getFullYear() && m === today0.getMonth() && d === today0.getDate());
      const isWknd = i >= 5;
      const title = dt.toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'short' }) +
        (primary ? (' · ' + primary.name) : ' · Liber');
      html += '<button type="button" class="ag-day tone-' + tone.cls + (isToday ? ' is-today' : '') + (isWknd ? ' is-wknd' : '') + '" ' +
        'data-wy="' + y + '" data-wm="' + m + '" data-wd="' + d + '" title="' + esc(title) + '">' +
        '<span class="ag-dn">' + (isToday ? 'AZI' : dayNames[i]) + '</span>' +
        '<b class="ag-dc">' + esc(tone.code.slice(0, 4)) + '</b>' +
        '<small class="ag-dd">' + d + '</small>' +
      '</button>';
    }
    host.innerHTML = html;
    host.querySelectorAll('.ag-day').forEach(btn => {
      btn.onclick = () => {
        const c2 = cal();
        c2.year = Number(btn.dataset.wy);
        c2.month = Number(btn.dataset.wm);
        c2.view = 'month';
        saveState();
        renderAll();
        if (typeof openDayEditor === 'function') openDayEditor(Number(btn.dataset.wd));
      };
    });
  }

  function renderSegmentedBar(req, done) {
    const segHost = $('ag-segs'), hrsEl = $('ag-prog-hrs'), deltaEl = $('ag-prog-delta');
    if (!segHost || !hrsEl || !deltaEl) return;
    const totalSegs = 12;
    const filled = req > 0 ? Math.min(totalSegs, Math.round((Math.min(done, req) / req) * totalSegs)) : 0;
    const over = req > 0 && done > req;
    let html = '';
    for (let i = 0; i < totalSegs; i++) {
      html += '<i class="' + (i < filled ? (over ? 'on over' : 'on') : '') + '"></i>';
    }
    segHost.innerHTML = html;
    hrsEl.textContent = fmtHours(done) + 'h / ' + fmtHours(req) + 'h';
    if (req > 0) {
      const diff = round2(done - req);
      deltaEl.textContent = diff === 0 ? 'La normă' : ((diff > 0 ? '+' : '−') + fmtHours(Math.abs(diff)) + 'h');
      deltaEl.className = diff > 0 ? 'is-pos' : (diff < 0 ? 'is-neg' : 'is-ok');
    } else {
      deltaEl.textContent = '';
      deltaEl.className = '';
    }
  }

  function renderAgendaCard(next) {
    lastNextShift = next;
    buildAgendaDom();
    const kicker = $('agenda-kicker'), badge = $('ag-live-badge'), status = $('agenda-status'), link = $('agenda-link');
    if (!kicker || !badge || !status || !link) return;
    const now = new Date();
    const todayLabel = now.toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'short' });
    kicker.textContent = todayLabel.charAt(0).toUpperCase() + todayLabel.slice(1);
    const clock = d => new Date(d).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' });
    const fmtLeft = ms => {
      const m = Math.max(1, Math.round(ms / 60000));
      const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), rm = m % 60;
      if (d >= 2) return 'în ' + d + ' zile';
      if (d === 1) return 'mâine' + (h ? ' (' + h + 'h)' : '');
      if (h > 0) return 'mai ' + (next?.active ? 'ai ' : 'sunt ') + h + 'h ' + (rm ? rm + 'm' : '');
      return (next?.active ? 'mai ai ' : 'în ') + rm + ' min';
    };

    if (next && next.active) {
      badge.textContent = '● În tură';
      badge.className = 'ag-badge live';
      status.innerHTML = 'În tură · <em>termini la ' + esc(clock(next.endAt)) + '</em>';
      link.innerHTML = esc((next.type.code || next.type.name) + ' · ' + clock(next.startAt) + '–' + clock(next.endAt) + ' · ' + fmtLeft(next.endAt - Date.now())) + SVG.arrow;
    } else if (next) {
      const isTonight = next.off === 0 && (next.type.cls === 'noapte' || /noapte|N/i.test(next.type.code || ''));
      const isToday = next.off === 0;
      const isTomorrow = next.off === 1;
      const dayTxt = isToday ? 'Astăzi' : (isTomorrow ? 'Mâine' : next.date.toLocaleDateString('ro-RO', { weekday: 'short', day: 'numeric', month: 'short' }));
      const friendly = ({ Zi: 'Zi', Noapte: 'Noapte' }[next.type.name] || next.type.name);
      badge.textContent = isToday ? '● Azi' : (isTomorrow ? 'Mâine' : dayTxt);
      badge.className = 'ag-badge' + (isToday ? ' soon' : '');
      status.innerHTML = isTonight
        ? 'De <em>Noapte</em> diseară.'
        : (isToday
            ? 'Tură de <em>' + esc(friendly) + '</em> azi.'
            : 'Zi liberă · <em>' + esc(friendly) + ' ' + esc(dayTxt.toLowerCase()) + '</em>');
      link.innerHTML = esc((next.type.code || friendly) + ' · ' + clock(next.startAt) + '–' + clock(next.endAt) + ' · ' + fmtLeft(next.startAt - Date.now())) + SVG.arrow;
    } else {
      badge.textContent = 'Liber';
      badge.className = 'ag-badge';
      status.innerHTML = 'Fără ture <em>planificate</em>';
      link.innerHTML = 'Generează programul' + SVG.arrow;
    }

    link.onclick = () => {
      if (!next) { goToSection('sec-generator', ['gen', 'tip', 'per']); return; }
      const c = cal();
      c.year = next.date.getFullYear();
      c.month = next.date.getMonth();
      c.view = 'month';
      saveState();
      renderAll();
      openDayEditor(next.date.getDate());
    };
    renderWeekStrip();
    renderSegmentedBar(lastTotals.req, lastTotals.done);
  }

  /* ---------- 9. Îmbogățire „Luna în cifre” ---------- */
  function ensureSummaryExtras() {
    const tile = document.querySelector('#wb-right .summary-tile');
    if (!tile || $('sum-extras')) return;
    const div = document.createElement('div');
    div.id = 'sum-extras';
    div.className = 'sum-extras';
    div.innerHTML =
      '<div class="sum-metrics" id="sum-metrics">' +
        '<div title="Ore de noapte în intervalul 22:00 – 06:00"><span>Noapte</span><b id="sm-night">0 h</b></div>' +
        '<div title="Ore lucrate în weekend și sărbători legale (SDSL)"><span>SDSL</span><b id="sm-sdsl">0 h</b></div>' +
        '<div title="Zile cu ture lucrate în luna afișată"><span>Zile lucrate</span><b id="sm-days">0</b></div>' +
      '</div>' +
      '<div class="sum-cap" id="sum-cap" hidden></div>' +
      '<div class="sum-tools">' +
        '<button type="button" class="sum-tool-btn" id="btn-open-daily">' + SVG.list + '<span>Desfășurător 00–24</span></button>' +
        '<button type="button" class="sum-tool-btn" id="btn-open-balance-help">' + SVG.help + '<span>Cum se calculează</span></button>' +
      '</div>';
    tile.appendChild(div);
    $('btn-open-daily').onclick = openDailyBreakdownModal;
    $('btn-open-balance-help').onclick = openBalanceExplainModal;
  }
  ensureSummaryExtras();

  function updateSummaryExtras(req, done, pct) {
    lastTotals = { req, done, pct };
    ensureSummaryExtras();
    renderSegmentedBar(req, done);
    renderWeekStrip();
    syncSidebarContext();
    updateBilantKpis();
    if (typeof cal !== 'function') return;
    const c = cal();
    const sdsl = typeof computeSDSLDetails === 'function' ? computeSDSLDetails(c, c.year, c.month) : { total: 0 };
    const nightH = typeof window.nightHoursInMonth === 'function' ? window.nightHoursInMonth(c, c.year, c.month) : 0;
    let workDays = 0;
    const dim = daysInMonth(c.year, c.month);
    for (let d = 1; d <= dim; d++) {
      const info = effectiveDayInfo(c, c.year, c.month, d);
      if (info && info.hours > 0 && !info.leave) workDays++;
    }
    const set = (id, v) => { const e = $(id); if (e) e.textContent = v; };
    set('sm-night', fmtHours(nightH) + ' h');
    set('sm-sdsl', fmtHours(sdsl.total) + ' h');
    set('sm-days', String(workDays));
    const capBox = $('sum-cap');
    if (capBox && typeof planningLimit === 'function') {
      const plan = planningLimit(c.domain, c.year, req, sdsl.total);
      capBox.hidden = !plan;
      if (plan) {
        const over = plan.remaining < 0;
        const barPct = Math.min(100, Math.round((sdsl.total / Math.max(1, plan.cap)) * 100));
        capBox.className = 'sum-cap' + (over ? ' over' : '');
        capBox.innerHTML =
          '<div class="sum-cap-top"><span>Plafon SDSL (max 40% · ' + c.year + ')</span><b>' + fmtHours(sdsl.total) + ' / ' + fmtHours(plan.cap) + ' h</b></div>' +
          '<div class="sum-cap-bar"><i style="width:' + barPct + '%"></i></div>';
      }
    }
  }

  if (window.PontajWorkspace) {
    const origTotals = window.PontajWorkspace.totals;
    window.PontajWorkspace.totals = (req, done, pct) => {
      origTotals(req, done, pct);
      updateSummaryExtras(req, done, pct);
    };
    window.PontajWorkspace.agenda = next => {
      renderAgendaCard(next);
    };
  }

  /* ---------- 10. Modal „Desfășurător zilnic (00:00 – 24:00)” ---------- */
  function openDailyBreakdownModal() {
    if (typeof cal !== 'function') return;
    const c = cal(), y = c.year, m = c.month, dim = daysInMonth(y, m);
    const det = typeof computeSDSLDetails === 'function' ? computeSDSLDetails(c, y, m) : { days: [], total: 0 };
    const byDay = new Map();
    (det.days || []).forEach(row => {
      if (row.y === y && row.m === m) byDay.set(row.d, row);
    });
    const norm = effectiveNorma(c, y, m);
    const nightH = typeof window.nightHoursInMonth === 'function' ? window.nightHoursInMonth(c, y, m) : 0;
    let totalWork = 0;
    const dn = ['Dum', 'Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm'];
    const rowsHtml = [];
    for (let d = 1; d <= dim; d++) {
      const dt = new Date(y, m, d);
      const dow = dt.getDay();
      const k = key(y, m, d);
      const ids = c.assignments[k] || [];
      const types = ids.map(id => typeById(c, id)).filter(t => t && !t.blank);
      const effH = effectiveDayHours(c, y, m, d);
      const info = effectiveDayInfo(c, y, m, d);
      if (effH > 0 && !info?.leave) totalWork = round2(totalWork + effH);
      const sdslRow = byDay.get(d);
      const isLegal = holidaysFor(y, m, d).some(h => h.cat === 'legal' && c.filters.legal !== false);
      const isWknd = dow === 0 || dow === 6;
      const isSdslDay = isLegal || isWknd;
      const sdslH = (sdslRow && sdslRow.kind) ? round2(sdslRow.minutes / 60) : 0;
      const partsTxt = sdslRow?.parts?.length
        ? sdslRow.parts.map(p => esc(p.label) + ' (' + fmtHours(p.hours) + 'h)').join(' · ')
        : (types.length ? types.map(t => esc(t.name) + (t.clock?.start ? ' ' + t.clock.start + '–' + (t.clock.end || '') : '')).join(' + ') : 'Liber');
      const codeStr = types.length ? types.map(t => t.code).join('+') : (effH > 0 ? '00–' : '—');
      const dayTag = isLegal ? '<span class="db-tag legal">ZL</span>' : (isWknd ? '<span class="db-tag wknd">WK</span>' : '');
      rowsHtml.push(
        '<div class="db-row' + (effH > 0 ? ' has-h' : '') + (isSdslDay ? ' is-sdsl' : '') + '">' +
          '<div class="db-date"><b>' + d + '</b><small>' + dn[dow] + '</small>' + dayTag + '</div>' +
          '<div class="db-desc"><span class="db-code">' + esc(codeStr) + '</span><span>' + partsTxt + '</span></div>' +
          '<div class="db-hrs"><b>' + (effH > 0 ? fmtHours(effH) + 'h' : '—') + '</b>' +
            (sdslH > 0 ? '<small>SDSL ' + fmtHours(sdslH) + 'h</small>' : '') +
          '</div>' +
        '</div>'
      );
    }

    const dlg = document.createElement('dialog');
    dlg.className = 'sector-reader pt-redesign-dlg';
    dlg.setAttribute('aria-label', 'Desfășurător zilnic 00:00–24:00');
    dlg.innerHTML =
      '<header>' +
        '<div><h2>Desfășurător 00:00 – 24:00</h2><small>' + esc(MONTHS_RO[m] + ' ' + y + ' · ' + c.name) + '</small></div>' +
        '<button type="button" class="mini-btn" data-close>Închide</button>' +
      '</header>' +
      '<div class="db-summary">' +
        '<div><span>Normă lună</span><b>' + fmtHours(norm) + ' h</b></div>' +
        '<div><span>Total lucrat</span><b>' + fmtHours(totalWork) + ' h</b></div>' +
        '<div><span>Noapte 22–06</span><b>' + fmtHours(nightH) + ' h</b></div>' +
        '<div><span>SDSL total</span><b>' + fmtHours(det.total) + ' h</b></div>' +
      '</div>' +
      '<div class="db-actions">' +
        '<button type="button" class="mini-btn primary" data-png>' + SVG.image + ' Salvează luna ca imagine (PNG)</button>' +
        '<button type="button" class="mini-btn" data-pdf>Fișă pontaj (PDF / Print)</button>' +
      '</div>' +
      '<div class="reader-body db-list" tabindex="0">' + rowsHtml.join('') + '</div>';
    document.body.appendChild(dlg);
    dlg.querySelector('[data-close]').onclick = () => dlg.close();
    dlg.querySelector('[data-png]').onclick = () => exportMonthPng();
    dlg.querySelector('[data-pdf]').onclick = () => { dlg.close(); window.Professions?.openTimesheetPrint?.(); };
    dlg.onclose = () => dlg.remove();
    dlg.showModal();
  }

  /* ---------- 11. Modal „Cum se calculează soldul” ---------- */
  function openBalanceExplainModal() {
    if (typeof cal !== 'function') return;
    const c = cal(), y = c.year, m = c.month;
    const res = runEngine(c, y, m);
    const req = Number(res.bind.required != null ? res.bind.required : res.vars.Norma) || 0;
    const done = Number(res.bind.planned != null ? res.bind.planned : res.vars.ORE_PONTATE) || 0;
    const prev = Number(res.vars.RP) || 0;
    const delta = round2(done - req);
    const carry = round2(delta + prev);
    const st = monthCalendarStats(y, m);
    let recCount = 0;
    for (let d = 1; d <= daysInMonth(y, m); d++) {
      const ids = c.assignments[key(y, m, d)] || [];
      if (ids.some(id => { const t = typeById(c, id); return t && (String(t.code).toUpperCase() === 'R' || t.role === 'recup' || t.cls === 'rec'); })) recCount++;
    }
    const uniform = ['pol', 'pol-8h', 'pfr', 'jand', 'isu', 'anp'].includes(c.domain);
    const budget = ['bug', 'local', 'med', 'asis', 'asis-8h'].includes(c.domain);
    const ruleText = uniform
      ? 'Personal MAI / ANP (' + y + '): prioritar timp liber compensator în 90 de zile; orele suplimentare operative necompensate în 90 de zile se plătesc cu raport justificativ și aprobare (plafon 180 h/an, respectiv 360 h). Planificarea SDSL în ture are plafon de 40% din norma lunară.'
      : (budget
          ? 'Sector bugetar (' + y + '): regula generală este 60 de zile (Legea 153/2017 art. 21), dar derogarea activă prevede compensarea exclusiv cu timp liber corespunzător în 90 de zile.'
          : 'Sector privat (Codul muncii): orele suplimentare se compensează cu ore libere plătite în următoarele 90 de zile calendaristice (art. 122); dacă nu este posibil, se plătesc cu un spor negociat de minimum 75% (art. 123).');
    const legalBtns = uniform
      ? '<button type="button" class="mini-btn" data-open-law="l141:XVIII">Legea 141/2025 · art. XVIII (offline)</button><button type="button" class="mini-btn" data-open-law="l153:21">Legea 153/2017 · art. 21</button>'
      : (budget
          ? '<button type="button" class="mini-btn" data-open-law="l141:XVIII">Legea 141/2025 · art. XVIII (offline)</button><button type="button" class="mini-btn" data-open-law="l153:21">Legea 153/2017 · art. 21</button>'
          : '<button type="button" class="mini-btn" data-open-law="cm:122">Codul muncii · art. 122 (offline)</button><button type="button" class="mini-btn" data-open-law="cm:123">Codul muncii · art. 123</button>');

    const dlg = document.createElement('dialog');
    dlg.className = 'sector-reader pt-redesign-dlg';
    dlg.setAttribute('aria-label', 'Cum se calculează soldul');
    dlg.innerHTML =
      '<header>' +
        '<div><h2>Cum se calculează soldul</h2><small>' + esc(MONTHS_RO[m] + ' ' + y + ' · ' + c.name) + '</small></div>' +
        '<button type="button" class="mini-btn" data-close>Închide</button>' +
      '</header>' +
      '<div class="reader-body be-body" tabindex="0">' +
        '<div class="be-step"><span>1</span><div><b>Norma lunii · ' + fmtHours(req) + ' h</b><p>' + st.workN + ' zile lucrătoare (luni–vineri) fără ' + st.legalN + ' ' + (st.legalN === 1 ? 'sărbătoare legală' : 'sărbători legale') + ' care pică în timpul săptămânii.</p></div></div>' +
        '<div class="be-step"><span>2</span><div><b>Ore pontate în lună · ' + fmtHours(done) + ' h</b><p>Diferență față de normă: <b>' + (delta > 0 ? '+' : '') + fmtHours(delta) + ' h</b>. Turele de noapte sunt împărțite automat la 00:00 pe zile calendaristice.</p></div></div>' +
        '<div class="be-step"><span>3</span><div><b>Report din luna trecută &amp; recuperări</b><p>Report adus: <b>' + (prev > 0 ? '+' : '') + fmtHours(prev) + ' h</b> · Recuperări marcate (R): <b>' + recCount + '</b>. Recuperările consumă din soldul acumulat.</p></div></div>' +
        '<div class="be-step accent"><span>4</span><div><b>Sold rezultat · ' + (carry > 0 ? '+' : '') + fmtHours(carry) + ' h</b><p>' + esc(ruleText) + '</p></div></div>' +
        '<div class="be-refs"><small>Verifică articolul oficial din Biblioteca offline (222 acte):</small><div class="row wrap-row" style="gap:8px;margin-top:8px">' + legalBtns + '</div></div>' +
        '<div class="row wrap-row" style="gap:8px;margin-top:14px">' +
          '<button type="button" class="mini-btn primary" data-go-studio>Personalizează formulele în Studio</button>' +
          '<button type="button" class="mini-btn" data-go-calcule>Deschide Bilanț &amp; Report</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dlg);
    dlg.querySelector('[data-close]').onclick = () => dlg.close();
    dlg.querySelectorAll('[data-open-law]').forEach(b => {
      b.onclick = () => {
        const [id, art] = b.dataset.openLaw.split(':');
        dlg.close();
        window.SectorReader?.open(id, art);
      };
    });
    dlg.querySelector('[data-go-studio]').onclick = () => { dlg.close(); window.CalcUI?.open?.('profil'); };
    dlg.querySelector('[data-go-calcule]').onclick = () => { dlg.close(); goToSection('calc-section', ['calc', 'nextbox']); };
    dlg.onclose = () => dlg.remove();
    dlg.showModal();
  }

  /* ---------- 12. Export „Luna ca imagine (PNG)” — 100% offline HiDPI Canvas ---------- */
  function exportMonthPng() {
    if (typeof cal !== 'function') return;
    const c = cal(), y = c.year, m = c.month;
    const dim = daysInMonth(y, m);
    const first = (new Date(y, m, 1).getDay() + 6) % 7;
    const weeks = Math.ceil((dim + first) / 7);
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#1D9E75';
    const res = runEngine(c, y, m);
    const req = Number(res.bind.required != null ? res.bind.required : res.vars.Norma) || 0;
    const done = Number(res.bind.planned != null ? res.bind.planned : res.vars.ORE_PONTATE) || 0;
    const diff = round2(done - req);
    const sdsl = typeof computeSDSLDetails === 'function' ? computeSDSLDetails(c, y, m) : { total: 0 };
    const nightH = typeof window.nightHoursInMonth === 'function' ? window.nightHoursInMonth(c, y, m) : 0;

    const W = 1080, headerH = 148, statsH = 98, colHeadH = 44, cellH = 112, footerH = 74;
    const pad = 42, gridW = W - pad * 2, cellW = gridW / 7;
    const H = headerH + statsH + colHeadH + weeks * cellH + footerH + 36;
    const canvas = document.createElement('canvas');
    canvas.width = W * 2;
    canvas.height = H * 2;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    const bg = dark ? '#090d14' : '#f3f5f8';
    const card = dark ? '#111722' : '#ffffff';
    const subtle = dark ? '#161f2e' : '#f1f5f9';
    const border = dark ? 'rgba(255,255,255,0.09)' : '#e2e8f0';
    const fg = dark ? '#f1f5fb' : '#0f172a';
    const muted = dark ? '#8f9fb5' : '#526073';

    function roundRect(x, y0, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y0);
      ctx.arcTo(x + w, y0, x + w, y0 + h, r);
      ctx.arcTo(x + w, y0 + h, x, y0 + h, r);
      ctx.arcTo(x, y0 + h, x, y0, r);
      ctx.arcTo(x, y0, x + w, y0, r);
      ctx.closePath();
    }

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = accent;
    roundRect(pad, 36, 46, 46, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px Manrope, system-ui, sans-serif';
    ctx.fillText('PT', pad + 9, 67);

    ctx.fillStyle = fg;
    ctx.font = '800 34px Manrope, system-ui, sans-serif';
    ctx.fillText(MONTHS_RO[m] + ' ' + y, pad + 62, 62);
    ctx.fillStyle = muted;
    ctx.font = '600 17px Manrope, system-ui, sans-serif';
    ctx.fillText(c.name + ' · Pontaj Ture', pad + 62, 88);

    const kpis = [
      ['NORMĂ LUNĂ', fmtHours(req) + ' h', fg],
      ['ORE LUCRATE', fmtHours(done) + ' h', fg],
      ['SOLD', (diff > 0 ? '+' : '') + fmtHours(diff) + ' h', diff >= 0 ? '#18a878' : '#e08b26'],
      ['NOAPTE / SDSL', fmtHours(nightH) + 'h / ' + fmtHours(sdsl.total) + 'h', fg]
    ];
    const kw = (gridW - 36) / 4;
    kpis.forEach((k, i) => {
      const kx = pad + i * (kw + 12), ky = 114;
      ctx.fillStyle = card;
      roundRect(kx, ky, kw, 74, 14);
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = muted;
      ctx.font = '700 12px Manrope, system-ui, sans-serif';
      ctx.fillText(k[0], kx + 16, ky + 27);
      ctx.fillStyle = k[2];
      ctx.font = '800 24px Manrope, system-ui, sans-serif';
      ctx.fillText(k[1], kx + 16, ky + 57);
    });

    const gx = pad, gy = headerH + statsH - 28;
    const gh = colHeadH + weeks * cellH;
    ctx.fillStyle = card;
    roundRect(gx, gy, gridW, gh, 18);
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.stroke();

    const wdays = ['LUNI', 'MARȚI', 'MIERCURI', 'JOI', 'VINERI', 'SÂMBĂTĂ', 'DUMINICĂ'];
    wdays.forEach((wd, i) => {
      const cx = gx + i * cellW;
      ctx.fillStyle = i >= 5 ? accent : muted;
      ctx.font = '800 13px Manrope, system-ui, sans-serif';
      ctx.fillText(wd, cx + 14, gy + 28);
    });

    for (let cell = 0; cell < weeks * 7; cell++) {
      const r = Math.floor(cell / 7), col = cell % 7;
      const d = cell - first + 1;
      const cx = gx + col * cellW, cy = gy + colHeadH + r * cellH;
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.strokeRect(cx, cy, cellW, cellH);
      if (d < 1 || d > dim) continue;

      const k = key(y, m, d);
      const ids = c.assignments[k] || [];
      const types = ids.map(id => typeById(c, id)).filter(t => t && !t.blank);
      const primary = types[types.length - 1] || null;
      const tone = shiftShortTone(primary);
      const effH = effectiveDayHours(c, y, m, d);
      const isLegal = holidaysFor(y, m, d).some(h => h.cat === 'legal' && c.filters.legal !== false);

      let cellBg = col >= 5 ? subtle : card;
      let cellFg = fg;
      if (tone.cls === 'day') { cellBg = dark ? '#342713' : '#ffefd6'; cellFg = dark ? '#ffd08a' : '#815010'; }
      else if (tone.cls === 'night') { cellBg = dark ? '#1f2d47' : '#344563'; cellFg = '#ffffff'; }
      else if (tone.cls === 'leave') { cellBg = dark ? '#133127' : '#def7ec'; cellFg = dark ? '#7ee4bc' : '#126348'; }
      else if (tone.cls === 'rec') { cellBg = dark ? '#162b3d' : '#e0f2fe'; cellFg = dark ? '#8bd3ff' : '#0b5a8a'; }
      else if (tone.cls === 'cm') { cellBg = dark ? '#3a1b24' : '#fee2e2'; cellFg = dark ? '#fca5a5' : '#991b1b'; }

      ctx.fillStyle = cellBg;
      ctx.fillRect(cx + 1, cy + 1, cellW - 2, cellH - 2);

      ctx.fillStyle = cellFg;
      ctx.font = '800 18px Manrope, system-ui, sans-serif';
      ctx.fillText(String(d), cx + 12, cy + 28);

      if (effH > 0) {
        ctx.fillStyle = tone.cls === 'night' ? 'rgba(255,255,255,0.82)' : muted;
        ctx.font = '700 13px Manrope, system-ui, sans-serif';
        const ht = fmtHours(effH) + 'h';
        ctx.fillText(ht, cx + cellW - ctx.measureText(ht).width - 12, cy + 26);
      }

      if (primary) {
        const label = types.map(t => t.code).join('+');
        ctx.fillStyle = cellFg;
        ctx.font = '800 24px Manrope, system-ui, sans-serif';
        ctx.fillText(label.slice(0, 7), cx + 12, cy + 68);
      }
      if (isLegal) {
        ctx.fillStyle = '#e05252';
        roundRect(cx + 12, cy + cellH - 24, 32, 16, 4);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 10px Manrope, system-ui, sans-serif';
        ctx.fillText('ZL', cx + 21, cy + cellH - 12);
      }
    }

    ctx.fillStyle = muted;
    ctx.font = '600 14px Manrope, system-ui, sans-serif';
    ctx.fillText('Generat cu Pontaj Ture · 100% offline · ' + new Date().toLocaleDateString('ro-RO'), pad, H - 24);

    canvas.toBlob(blob => {
      if (!blob) return;
      const fname = 'pontaj-ture-' + y + '-' + String(m + 1).padStart(2, '0') + '.png';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fname;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      window.uiToast?.('Imaginea lunii (' + fname + ') a fost descărcată.', 'ok');
    }, 'image/png');
  }

  /* ---------- 13. Quick-Paint Dock 2.0 (Z/N/R/CO/CM/COS la 1 tap + Interval + Anulează) ---------- */
  function prioritizeQuickShifts(all) {
    const clean = all.filter(t => !t.blank);
    const priority = ['Z', 'N', 'R', 'CO', 'CM', 'COS', 'X'];
    const picked = [];
    const seen = new Set();
    priority.forEach(code => {
      const hit = clean.find(t => String(t.code).toUpperCase() === code && !seen.has(t.id));
      if (hit) { picked.push(hit); seen.add(hit.id); }
    });
    clean.forEach(t => {
      if (!seen.has(t.id) && picked.length < 14) { picked.push(t); seen.add(t.id); }
    });
    return picked;
  }

  function ensurePaintDock() {
    const calWrap = document.querySelector('#sec-calendar .wb-cal');
    if (!calWrap || $('pt-paint-dock')) return;
    const dock = document.createElement('div');
    dock.id = 'pt-paint-dock';
    dock.className = 'pt-paint-dock';
    dock.hidden = true;
    dock.innerHTML =
      '<div class="ppd-head">' +
        '<span class="ppd-status">Atinge zilele pe calendar · <b id="ppd-active">—</b></span>' +
        '<div class="ppd-btns">' +
          '<button type="button" class="mini-btn" id="ppd-undo" title="Anulează ultima modificare">' + SVG.undo + ' Anulează</button>' +
          '<button type="button" class="mini-btn" id="ppd-more">Interval / Toate</button>' +
          '<button type="button" class="mini-btn primary" id="ppd-done">✓ Gata</button>' +
        '</div>' +
      '</div>' +
      '<div class="ppd-chips" id="ppd-chips"></div>';
    calWrap.prepend(dock);
    $('ppd-undo').onclick = () => $('btn-undo')?.click();
    $('ppd-more').onclick = () => {
      const tools = $('wb-tools');
      if (tools) {
        tools.classList.add('editing');
        $('tools-controls')?.classList.remove('collapsed');
      }
    };
    $('ppd-done').onclick = () => {
      const fab = $('paint-fab');
      if (typeof ui !== 'undefined' && ui.paint) {
        if (fab && typeof fab.onclick === 'function') fab.click();
        else { ui.paint = false; renderPaintState(); }
      }
      $('wb-tools')?.classList.remove('editing');
      syncPaintDock();
    };
    $('ppd-chips').onclick = e => {
      const b = e.target.closest('.ppd-chip[data-tid]');
      if (!b || typeof ui === 'undefined') return;
      ui.selected = b.dataset.tid;
      if (typeof renderPalettes === 'function') renderPalettes();
      else if (typeof renderPaintState === 'function') renderPaintState();
      const fab = $('paint-fab');
      if (fab && ui.paint) {
        const selT = typeById(cal(), ui.selected);
        fab.textContent = '✓ Gata · ' + (selT?.code || '');
      }
      syncPaintDock();
    };
  }

  function syncPaintDock() {
    ensurePaintDock();
    const dock = $('pt-paint-dock');
    if (!dock || typeof cal !== 'function' || typeof ui === 'undefined') return;
    const active = !!ui.paint;
    dock.hidden = !active;
    if (!active) return;
    const c = cal();
    const sel = typeById(c, ui.selected);
    const lbl = $('ppd-active');
    if (lbl) lbl.textContent = sel ? (sel.code + ' · ' + sel.name) : '—';
    const undoBtn = $('ppd-undo');
    if (undoBtn) undoBtn.disabled = !!$('btn-undo')?.disabled;
    const chips = $('ppd-chips');
    if (chips) {
      const all = typeof allTypesOf === 'function' ? allTypesOf(c) : (c.types || []);
      const list = prioritizeQuickShifts(all);
      chips.innerHTML = list.map(t => {
        const on = t.id === ui.selected;
        const hrs = MECHANICS.shiftHours(t);
        const tone = shiftShortTone(t);
        return '<button type="button" class="ppd-chip tone-' + tone.cls + (on ? ' on' : '') + '" data-tid="' + esc(t.id) + '">' +
          '<b>' + esc(t.code) + '</b>' + (hrs > 0 ? '<small>' + fmtHours(hrs) + 'h</small>' : '') +
        '</button>';
      }).join('');
    }
  }

  // Conectăm actualizările live la funcțiile globale din app.js
  if (typeof window.renderPaintState === 'function') {
    const _rp = window.renderPaintState;
    window.renderPaintState = function () {
      _rp.apply(this, arguments);
      syncPaintDock();
    };
  }
  if (typeof window.renderCalendar === 'function') {
    const _rc = window.renderCalendar;
    window.renderCalendar = function () {
      _rc.apply(this, arguments);
      renderWeekStrip();
      syncPaintDock();
      syncSidebarContext();
    };
  }
  if (typeof window.renderPalettes === 'function') {
    const _rpal = window.renderPalettes;
    window.renderPalettes = function () {
      _rpal.apply(this, arguments);
      renderVisualCatalog();
    };
  }
  ['renderCalc', 'renderSDSL', 'renderSalary'].forEach(fnName => {
    if (typeof window[fnName] === 'function') {
      const orig = window[fnName];
      window[fnName] = function () {
        const out = orig.apply(this, arguments);
        updateBilantKpis();
        return out;
      };
    }
  });

  window.PontajRedesign = {
    exportMonthPng,
    openDailyBreakdownModal,
    openBalanceExplainModal,
    openAppCenter,
    updateBilantKpis,
    refresh() {
      syncTopbarContext();
      syncSidebarContext();
      renderWeekStrip();
      renderVisualCatalog();
      updateBilantKpis();
      if (window.CalendarExtras?.renderNextShift) CalendarExtras.renderNextShift();
      if (typeof renderConfiguredLedger === 'function') renderConfiguredLedger();
      syncPaintDock();
      window.PontajChronos?.refresh?.();
    }
  };
  window.PontajRedesign.refresh();
})();
