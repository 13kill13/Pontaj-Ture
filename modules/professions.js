/* Pontaj Ture — Profiluri pe meserii, culoare accent adaptivă, marcare interval,
   scurtături tastatură și fișă de pontaj lunar printabilă (PDF). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* --------------------------------------------------------------- Meserii */
  var LIST = [
    {
      id: 'pol-8h', icon: '🚔', short: 'MAI – Poliție (3×8h)', label: 'MAI – Poliție (3 schimburi × 8h)',
      template: 'mai-3x8', sector: 'pol', pattern: '8/3-rotativ', dayH: 8, nightH: 8, co: 32, cos: 5,
      accent: '#1d5fa7', accentDk: '#15477e',
      desc: 'Cel mai frecvent program la Poliția Română: 3 schimburi × 8h (06–14 / 14–22 / 22–06) · exemplu editabil: 32 zile CO și 5 COS.'
    },
    {
      id: 'pol', icon: '🛡️', short: 'MAI – Poliție (12h)', label: 'MAI – Poliție (12/24–12/48)',
      template: 'mai-24-48', sector: 'pol', pattern: '12/24-12/48', dayH: 12, nightH: 12, syncZN: true, co: 32, cos: 5,
      accent: '#1d5fa7', accentDk: '#15477e',
      desc: 'Ture 12/24–12/48 · implicit 12h zi / 12h noapte (editabile dacă unitatea pontează 14h/13h) · exemplu editabil: 32 CO și 5 COS.'
    },
    {
      id: 'pfr', icon: '🛂', short: 'Poliția de Frontieră', label: 'Poliția de Frontieră (12/24–12/48)',
      template: 'mai-24-48', sector: 'pfr', pattern: '12/24-12/48', dayH: 12, nightH: 12, syncZN: true, co: 32, cos: 0,
      accent: '#08756e', accentDk: '#055550',
      desc: 'Model în ture de 12 ore. Ajustează concediul după vechimea în serviciu și drepturile suplimentare aprobate.'
    },
    {
      id: 'jand', icon: '🛡️', short: 'Jandarmerie', label: 'Jandarmerie (12/24–12/48)',
      template: 'mai-24-48', sector: 'jand', pattern: '12/24-12/48', dayH: 12, nightH: 12, syncZN: true, co: 32, cos: 0,
      accent: '#3c5094', accentDk: '#303e74',
      desc: 'Cadre militare în ture. Verifică orele recunoscute în graficul unității și vechimea în serviciu.'
    },
    {
      id: 'local', icon: '🏙️', short: 'Poliția Locală', label: 'Poliția Locală (8h)',
      template: 'bugetar-8h', sector: 'local', pattern: '8/5-birou', dayH: 8, nightH: 8, co: 21, cos: 0,
      accent: '#425f70', accentDk: '#284656',
      desc: 'Program de 8 ore. Alege statutul de funcționar sau personal contractual în ghidul legislativ.'
    },
    {
      id: 'isu', icon: '🚒', short: 'MAI – Pompieri / ISU', label: 'MAI – Pompieri / ISU (24/48)',
      template: 'mai-isu', sector: 'isu', pattern: '24/48', dayH: 12, nightH: 12, syncZN: true, co: 32, cos: 5,
      accent: '#c8432b', accentDk: '#9e321e',
      desc: 'Ture 24/48 · implicit 12h/12h (editabile după ordinul inspectoratului, ex. 14h/13h sau 24h) · exemplu editabil: 32 CO și 5 COS.'
    },
    {
      id: 'anp', icon: '⚖️', short: 'ANP – Penitenciare', label: 'ANP – Penitenciare (12/24–12/48)',
      template: 'mai-24-48', sector: 'anp', pattern: '12/24-12/48', dayH: 12, nightH: 12, syncZN: true, co: 32, cos: 5,
      accent: '#2b547e', accentDk: '#1e3d5c',
      desc: 'Ture 12/24–12/48 · implicit 12h zi / 12h noapte (editabile) · exemplu editabil: 32 zile CO și 5 COS.'
    },
    {
      id: 'med', icon: '🩺', short: 'Medic (7h + gărzi)', label: 'Sănătate – Medic (7h/zi + gărzi)',
      template: 'medic-7h', sector: 'med', pattern: '7/5-medic', dayH: 7, nightH: 24, co: 21, cos: 0,
      accent: '#0d8397', accentDk: '#096373',
      desc: 'Normă 7h/zi (OMS 870/2004 & OMS 1.077/2026) + ture Program 7h (M7) și Gardă 24h (G24).',
      extraTypes: [
        { id: 'M7', name: 'Program 7h', code: 'M7', hours: 7, group: 'shift', role: 'work', calc: 'workdays', category: 'Ture', cls: 'zi', builtin: false, breakMin: 0, clock: { start: '08:00', end: '15:00' } },
        { id: 'G24', name: 'Gardă 24h', code: 'G24', hours: 24, group: 'shift', role: 'work', calc: 'workdays', category: 'Ture', cls: 'noapte', builtin: false, breakMin: 0, clock: { start: '08:00', end: '08:00' } }
      ]
    },
    {
      id: 'asis', icon: '🏥', short: 'Asistent medical (12/24)', label: 'Sănătate – Asistent medical (ture 12/24)',
      template: 'asistent-12h', sector: 'asis', pattern: '12h-zi-noapte-2L', dayH: 12, nightH: 12, co: 21, cos: 0,
      accent: '#0e8d7c', accentDk: '#0a6c5f',
      desc: 'Ture 12/24–12/48 (12h reale · OMS 870/2004 art. 13) · normă 8h/zi · evidență noapte & SDSL.'
    },
    {
      id: 'asis-8h', icon: '👩‍⚕️', short: 'Asistent medical (8h / gărzi)', label: 'Sănătate – Asistent medical (8h / 3 schimburi + gărzi)',
      template: 'asistent-8h', sector: 'asis', pattern: '8/3-rotativ', dayH: 8, nightH: 8, co: 21, cos: 0,
      accent: '#0f7e8c', accentDk: '#0a5e69',
      desc: 'Program 8h/zi (3 schimburi 8/16: S1/S2/S3) + ture opționale de gardă/continuitate (G12 / G24) · normă 8h/zi.',
      extraTypes: [
        { id: 'G12', name: 'Gardă / Continuitate 12h', code: 'G12', hours: 12, group: 'shift', role: 'work', calc: 'workdays', category: 'Ture', cls: 'cont', builtin: false, breakMin: 0, clock: { start: '07:00', end: '19:00' } },
        { id: 'G24', name: 'Gardă 24h', code: 'G24', hours: 24, group: 'shift', role: 'work', calc: 'workdays', category: 'Ture', cls: 'noapte', builtin: false, breakMin: 0, clock: { start: '08:00', end: '08:00' } }
      ]
    },
    {
      id: 'ind', icon: '🏭', short: 'Industrie / 3 schimburi', label: 'Industrie / Port (3 schimburi × 8h)',
      template: 'industrie-3x8', sector: 'alt', pattern: '8/3-rotativ', dayH: 8, nightH: 8, co: 21, cos: 0,
      accent: '#b86418', accentDk: '#8f4c10',
      desc: '3 schimburi rotative de 8h (S1 / S2 / S3) · normă 8h/zi · spor noapte & weekend.'
    },
    {
      id: 'paza', icon: '🔒', short: 'Pază / Dispecerat (12h)', label: 'Pază / Securitate / Dispecerat (12h)',
      template: 'paza-12h', sector: 'paza', pattern: '12h-zi-noapte-2L', dayH: 12, nightH: 12, co: 21, cos: 0,
      accent: '#3d5a99', accentDk: '#2c4273',
      desc: 'Ture 12/24–12/48 (12h reale) · normă 8h/zi · verifică repausul și condițiile sporului de noapte.'
    },
    {
      id: 'trans', icon: '🚛', short: 'Transport / Logistică', label: 'Transport / Șoferi / Logistică',
      template: 'transport-ture', sector: 'trans', pattern: '12h-2zi-2noapte-4L', dayH: 12, nightH: 12, co: 21, cos: 0,
      accent: '#1c718c', accentDk: '#14556b',
      desc: 'Rotație orientativă 2-2-4. Pentru lucrătorii mobili care lucrează noaptea, verifică limita de 10 ore în 24 de ore înainte de planificare.'
    },
    {
      id: 'priv', icon: '💼', short: 'Privat – Birou (8h)', label: 'Privat – Program normal 8h (L–V)',
      template: 'standard-8h', sector: 'priv', pattern: '8/5-birou', dayH: 8, nightH: 8, co: 21, cos: 0,
      accent: '#1D9E75', accentDk: '#147556',
      desc: 'Program L–V 8h/zi (Codul Muncii) · exemplu de 21 zile CO · compensare ore suplimentare în 90 zile.'
    },
    {
      id: 'bug', icon: '🏛️', short: 'Bugetar – Administrație', label: 'Bugetar – Administrație publică (8h)',
      template: 'bugetar-8h', sector: 'bug', pattern: '8/5-birou', dayH: 8, nightH: 8, co: 21, cos: 0,
      accent: '#23787d', accentDk: '#195b5f',
      desc: '8 ore pe zi · în 2026 și 2027, de regulă timp liber în 90 de zile.'
    }
  ];

  var ACCENT_PRESETS = [
    { id: 'auto', name: 'După meserie (automat)', hex: '', dk: '' },
    { id: 'emerald', name: 'Smarald (oficial)', hex: '#1D9E75', dk: '#147556' },
    { id: 'navy', name: 'Albastru MAI', hex: '#1d5fa7', dk: '#15477e' },
    { id: 'crimson', name: 'Roșu ISU', hex: '#c8432b', dk: '#9e321e' },
    { id: 'teal', name: 'Teal Medical', hex: '#0d8397', dk: '#096373' },
    { id: 'amber', name: 'Chihlimbar Industrial', hex: '#b86418', dk: '#8f4c10' },
    { id: 'indigo', name: 'Indigo Pază', hex: '#3d5a99', dk: '#2c4273' }
  ];

  function byId(id) {
    if (!id) return null;
    if (id === 'alt') id = 'ind';
    return LIST.find(function (x) { return x.id === id; }) || null;
  }

  function hexToRgba(hex, alpha) {
    var h = String(hex || '').replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return 'rgba(29,158,117,' + alpha + ')';
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
  }
  function darkenHex(hex, factor) {
    var h = String(hex || '').replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return '#147556';
    var n = parseInt(h, 16);
    var r = Math.max(0, Math.round(((n >> 16) & 255) * factor));
    var g = Math.max(0, Math.round(((n >> 8) & 255) * factor));
    var b = Math.max(0, Math.round((n & 255) * factor));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function lightenHex(hex, ratio) {
    var h = String(hex || '').replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return '#5ee0b4';
    var n = parseInt(h, 16);
    var r = Math.min(255, Math.round(((n >> 16) & 255) + (255 - ((n >> 16) & 255)) * ratio));
    var g = Math.min(255, Math.round(((n >> 8) & 255) + (255 - ((n >> 8) & 255)) * ratio));
    var b = Math.min(255, Math.round((n & 255) + (255 - (n & 255)) * ratio));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function relativeLuminance(hex) {
    var h = String(hex || '').replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return 0.25;
    var n = parseInt(h, 16);
    var ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) {
      var s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }
  function ensureButtonBg(hex, dk, isDark) {
    // Garantăm contrast WCAG >= 4.5:1 cu text alb (#ffffff -> L = 1.0 => bg L <= 0.183)
    var base = isDark ? hex : dk;
    var c = base;
    for (var step = 0; step < 6 && relativeLuminance(c) > 0.175; step++) {
      c = darkenHex(c, 0.86);
    }
    return c;
  }

  /* ---------- Aplicare temă accent + pictogramă meserie ---------- */
  let lastCalendar, lastYear;
  function applyVisuals(c) {
    c = c || (typeof cal === 'function' ? cal() : null);
    if (!c) return;
    var prof = byId(c.domain);
    if (lastCalendar!==c && prof && window.SectorInfo && SectorInfo.get()!==prof.sector)
      SectorInfo.setDomain(prof.sector,prof.pattern);
    if(lastYear!==c.year)window.SectorInfo?.setYear(c.year);
    lastCalendar=c;
    lastYear=c.year;
    var pref = c.accentTheme || 'auto';
    var hex = '#1D9E75', dk = '#147556';
    if (pref === 'auto') {
      if (prof) { hex = prof.accent; dk = prof.accentDk; }
    } else if (/^#[0-9a-fA-F]{3,6}$/.test(pref)) {
      hex = pref; dk = darkenHex(pref, 0.76);
    } else {
      var found = ACCENT_PRESETS.find(function (x) { return x.id === pref; });
      if (found && found.hex) { hex = found.hex; dk = found.dk; }
    }
    var root = document.documentElement;
    var isDark = root.getAttribute('data-theme') === 'dark';
    var btnBg = ensureButtonBg(hex, dk, isDark);
    var btnHover = isDark ? lightenHex(btnBg, 0.08) : darkenHex(btnBg, 0.88);
    root.style.setProperty('--accent', hex);
    // --accent-dk: text/linkuri/iconițe (deschis pe dark, profund pe light)
    root.style.setProperty('--accent-dk', isDark ? lightenHex(hex, 0.42) : dk);
    // --accent-btn: fundal sigur pentru butoane primare și badge Azi cu text #fff
    root.style.setProperty('--accent-btn', btnBg);
    root.style.setProperty('--accent-btn-hover', btnHover);
    root.style.setProperty('--accent-soft', hexToRgba(hex, isDark ? 0.18 : 0.11));
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#0b0f17' : hex);

    // Pictogramă discretă a meseriei în bara de sus (lângă logo-ul oficial Pontaj Ture)
    var badge = $('prof-badge');
    if (badge) {
      if (prof) {
        badge.textContent = prof.icon + ' ' + prof.short;
        badge.title = 'Profil activ: ' + prof.label + ' (apasă pentru a schimba meseria)';
        badge.style.display = 'inline-flex';
      } else {
        badge.style.display = 'none';
      }
    }
    var sel = $('prof-select');
    if (sel) {
      var val = prof ? prof.id : '';
      if (sel.value !== val) sel.value = val;
    }
    var asel = $('pref-accent');
    if (asel) {
      asel.querySelectorAll('button[data-acc]').forEach(function (b) {
        b.classList.toggle('on', b.dataset.acc === (pref || 'auto'));
      });
    }
  }

  /* ---------- Aplicare completă a unei meserii pe calendarul activ ---------- */
  function applyProfession(profId, opts) {
    var prof = byId(profId);
    if (!prof || typeof cal !== 'function') return false;
    opts = opts || {};
    var c = cal();
    const calendarLeave=['pfr','pol','pol-8h','jand','isu','anp'].includes(prof.id);
    if(c.domain!==prof.id || c.coCountAll==null)c.coCountAll=calendarLeave;
    c.domain = prof.id;
    c.pattern = prof.pattern;
    c.dayHours = prof.dayH;
    c.nightHours = prof.nightH;
    c.coDays = prof.co;
    c.cosDays = prof.cos;
    try { localStorage.setItem('pt-onboarded-v1', '1'); } catch (e) {}

    // Sincronizăm Z / N / R la 12h/12h implicit pentru meseriile MAI/ANP în ture de 12h
    if (prof.syncZN && Array.isArray(c.types)) {
      c.types.forEach(function (t) {
        if (t.id === 'Z' || t.id === 'TZ_TureZ') {
          t.hours = prof.dayH;
          if (t.clock && prof.dayH === 12) { t.clock.start = '07:00'; t.clock.end = '19:00'; }
        } else if (t.id === 'N' || t.id === 'TZ_Noapte') {
          t.hours = prof.nightH;
          if (t.clock && prof.nightH === 12) { t.clock.start = '19:00'; t.clock.end = '07:00'; }
        } else if (t.id === 'R' || t.id === 'TZ_Recuperare') {
          t.hours = prof.nightH;
          t.balanceHours = prof.nightH;
        }
      });
    }

    // Asigurăm turele specifice meseriei (ex. M7, G12, G24 pentru sănătate)
    if (Array.isArray(prof.extraTypes)) {
      prof.extraTypes.forEach(function (et) {
        if (!c.types.some(function (t) { return t.id === et.id || t.code === et.code; })) {
          c.types.push(Object.assign({}, et));
        }
      });
    }
    // Creăm sau activăm profilul de calcul dedicat meseriei
    if (typeof ensureCalc === 'function' && window.CalcEngine) {
      var cc = ensureCalc(c);
      var targetId = 'prof-' + prof.id;
      var existing = cc.profiles.find(function (x) { return x.id === targetId; });
      if (!existing) {
        var np = CalcEngine.newProfile(prof.template, targetId);
        np.name = prof.icon + ' ' + prof.label;
        np.professionId = prof.id;
        cc.profiles.push(np);
        cc.activeId = np.id;
      } else {
        cc.activeId = existing.id;
      }
    }
    // Sincronizăm secțiunea de legislație pe domenii
    if (window.SectorInfo && typeof SectorInfo.setDomain === 'function' && prof.sector) {
      SectorInfo.setDomain(prof.sector,prof.pattern);
    }
    if (typeof saveState === 'function') saveState();
    applyVisuals(c);
    if (typeof renderAll === 'function') renderAll();
    if (window.CalcUI && typeof CalcUI.render === 'function') CalcUI.render();
    if (!opts.quiet && typeof uiToast === 'function') {
      uiToast(prof.icon + ' Profil „' + prof.label + '” activat (normă, formule, ture, concedii și temă).', 'ok');
    }
    return true;
  }

  /* ---------- Onboarding rapid la prima deschidere ---------- */
  function openOnboarding() {
    var modal = $('onboarding-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'onboarding-modal';
      modal.className = 'modal-overlay';
      modal.innerHTML =
        '<div class="modal-card ob-modal-card">' +
          '<div class="modal-header"><h2>👋 Bine ai venit la Pontaj Ture!</h2><button type="button" class="modal-close" id="ob-close" aria-label="Închide">✕</button></div>' +
          '<p class="ob-lead">Alege domeniul tău în 5 secunde — setăm automat <b>norma lunară</b>, <b>tiparele de ture</b>, <b>formulele din Raport lunar</b>, <b>zilele de concediu</b> și <b>culoarea temei</b>. Poți modifica absolut orice ulterior.</p>' +
          '<div class="ob-grid" id="ob-grid">' +
            LIST.map(function (p) {
              return '<button type="button" class="ob-card" data-prof="' + p.id + '">' +
                '<div class="ob-card-head"><span class="ob-card-ico">' + p.icon + '</span><span>' + esc(p.label) + '</span></div>' +
                '<div class="ob-card-desc">' + esc(p.desc) + '</div>' +
              '</button>';
            }).join('') +
          '</div>' +
          '<div class="ob-foot">' +
            '<span class="hint" style="margin:0">Poți schimba meseria oricând din selectorul de deasupra calendarului.</span>' +
            '<button type="button" class="mini-btn" id="ob-skip">Sar peste (configurez singur)</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(modal);
      var closeOb = function () {
        try { localStorage.setItem('pt-onboarded-v1', '1'); } catch (e) {}
        modal.style.display = 'none';
      };
      modal.onclick = function (e) { if (e.target === modal) closeOb(); };
      $('ob-close').onclick = closeOb;
      $('ob-skip').onclick = closeOb;
      $('ob-grid').addEventListener('click', function (e) {
        var card = e.target.closest('button[data-prof]');
        if (!card) return;
        applyProfession(card.dataset.prof);
        closeOb();
      });
    }
    modal.style.display = 'flex';
  }

  /* ---------- Export Excel / CSV (UTF-8 BOM + separator `;`) ---------- */
  function csvCell(v) {
    var s = String(v == null ? '' : v).replace(/\r?\n/g, ' ');
    if (/[;"\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function exportCsv() {
    var c = cal(), y = c.year, m = c.month, dim = daysInMonth(y, m);
    var prof = byId(c.domain), p = calcProfile(c);
    var res = null; try { res = runEngine(c, y, m); } catch (e) {}
    var dn = ['Dum', 'Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm'];
    var lines = [];
    lines.push(['Pontaj Ture — Fișă lunară', MONTHS_RO[m] + ' ' + y].map(csvCell).join(';'));
    lines.push(['Calendar', c.name, 'Profil', (prof ? prof.label : (p.name || 'Standard'))].map(csvCell).join(';'));
    lines.push('');
    lines.push(['Data', 'Ziua', 'Tură / Concediu', 'Ore pontate', 'Tip zi', 'Observații / Sărbători legale'].map(csvCell).join(';'));
    var totalWorked = 0;
    for (var d = 1; d <= dim; d++) {
      var dt = new Date(y, m, d), k = key(y, m, d);
      var ids = c.assignments[k] || [];
      var types = ids.map(function (id) { return typeById(c, id); }).filter(Boolean);
      var codes = types.map(function (t) { return (t.code || t.id) + (t.name && t.name !== t.code ? ' (' + t.name + ')' : ''); }).join(' + ');
      var h = effectiveDayHours(c, y, m, d);
      totalWorked += h;
      var det = (c.dayDetails || {})[k];
      var hols = holidaysFor(y, m, d).filter(function (x) { return x.cat === 'legal'; }).map(function (x) { return x.name; }).join(', ');
      var isWe = dt.getDay() === 0 || dt.getDay() === 6;
      var dayType = hols ? 'Sărbătoare legală' : (isWe ? 'Weekend' : 'Lucrătoare');
      var note = [hols ? 'ZL: ' + hols : '', det && det.note ? det.note : ''].filter(Boolean).join(' · ');
      var dateStr = String(d).padStart(2, '0') + '.' + String(m + 1).padStart(2, '0') + '.' + y;
      lines.push([dateStr, dn[dt.getDay()], codes || '', h > 0 ? String(h).replace('.', ',') : '0', dayType, note].map(csvCell).join(';'));
    }
    lines.push(['TOTAL', '', 'Ore pontate efectiv', String(Math.round(totalWorked * 100) / 100).replace('.', ','), '', ''].map(csvCell).join(';'));
    var cards = (res && res.cards || []).filter(function (x) { return x.visible !== false; });
    if (cards.length) {
      lines.push('');
      lines.push(['Indicator Raport lunar', 'Valoare'].map(csvCell).join(';'));
      cards.forEach(function (x) {
        lines.push([x.title, x.error ? '—' : CalcEngine.fmt(x.value, x.format)].map(csvCell).join(';'));
      });
    }
    var csv = '\uFEFF' + lines.join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'pontaj-' + y + '-' + String(m + 1).padStart(2, '0') + '.csv';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    if (typeof uiToast === 'function') uiToast('📊 Fișierul Excel (.csv) a fost descărcat.', 'ok');
  }

  /* ---------- Populare controale meserie & accent ---------- */
  function initUI() {
    var sel = $('prof-select');
    if (sel) {
      sel.innerHTML = '<option value="">✨ Alege meseria / profilul…</option>' +
        LIST.map(function (p) { return '<option value="' + p.id + '">' + p.icon + ' ' + esc(p.label) + '</option>'; }).join('');
      sel.onchange = function () {
        if (!sel.value) return;
        applyProfession(sel.value);
      };
    }
    var badge = $('prof-badge');
    if (badge) {
      badge.onclick = function () {
        if (window.goToSection) window.goToSection('sec-calendar');
        var s = $('prof-select');
        if (s) { s.focus(); s.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      };
    }
    // Picker culoare accent în Setări → Aspect
    var accHost = $('pref-accent');
    if (accHost) {
      accHost.innerHTML = ACCENT_PRESETS.map(function (a) {
        var dot = a.hex ? '<i class="acc-dot" style="background:' + a.hex + '"></i>' : '<i class="acc-dot acc-auto"></i>';
        return '<button type="button" class="acc-btn" data-acc="' + a.id + '">' + dot + '<span>' + esc(a.name) + '</span></button>';
      }).join('') +
      '<label class="acc-custom" title="Alege orice culoare accent"><span>Altă culoare</span><input type="color" id="pref-accent-color" value="#1D9E75" /></label>';
      accHost.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-acc]'); if (!b) return;
        var c = cal(); c.accentTheme = b.dataset.acc;
        saveState(); applyVisuals(c);
        uiToast('Culoarea de accent a fost actualizată.', 'ok');
      });
      var cc = $('pref-accent-color');
      if (cc) cc.addEventListener('input', function () {
        var c = cal(); c.accentTheme = cc.value;
        saveState(); applyVisuals(c);
      });
    }

    // Marcare rapidă pe interval (de la ziua X la ziua Y) în paleta de ture
    var intBtn = $('btn-range-paint');
    var intPanel = $('range-paint-panel');
    if (intBtn && intPanel) {
      intBtn.onclick = function () {
        var open = intPanel.style.display !== 'none';
        intPanel.style.display = open ? 'none' : 'grid';
        intBtn.classList.toggle('on', !open);
        if (!open) {
          var dim = daysInMonth(cal().year, cal().month);
          var toEl = $('rp-to'); if (toEl) { toEl.max = dim; if (Number(toEl.value) > dim) toEl.value = dim; }
          var fromEl = $('rp-from'); if (fromEl) fromEl.max = dim;
        }
      };
      var applyRange = function (clearMode) {
        var c = cal(), dim = daysInMonth(c.year, c.month);
        var f = Math.max(1, Math.min(dim, parseInt(($('rp-from') || {}).value, 10) || 1));
        var t = Math.max(f, Math.min(dim, parseInt(($('rp-to') || {}).value, 10) || f));
        var skipNW = !!($('rp-skip-nw') && $('rp-skip-nw').checked);
        var sid = ui.selected || (c.types[0] && c.types[0].id);
        if (!clearMode && !sid) { uiToast('Alege întâi o tură din paletă.'); return; }
        if (typeof window.pushUndo === 'function') window.pushUndo();
        var changed = 0;
        for (var d = f; d <= t; d++) {
          var dt = new Date(c.year, c.month, d);
          var isNW = dt.getDay() === 0 || dt.getDay() === 6 || (typeof isSdslDate === 'function' && isSdslDate(dt));
          if (skipNW && isNW) continue;
          var k = key(c.year, c.month, d);
          if (clearMode) {
            if (c.assignments[k] || (c.blankDays && c.blankDays[k])) { delete c.assignments[k]; if (c.blankDays) delete c.blankDays[k]; changed++; }
          } else {
            var ty = typeById(c, sid);
            if (ty && ty.blank) { delete c.assignments[k]; c.blankDays = c.blankDays || {}; c.blankDays[k] = 1; }
            else { if (c.blankDays) delete c.blankDays[k]; c.assignments[k] = [sid]; }
            changed++;
          }
        }
        saveState(); renderAll();
        uiToast(clearMode ? ('Au fost golite ' + changed + ' zile (' + f + '–' + t + ').') : ('Tura a fost aplicată pe ' + changed + ' zile (' + f + '–' + t + ').'), 'ok');
      };
      var rApply = $('rp-apply'), rClear = $('rp-clear');
      if (rApply) rApply.onclick = function () { applyRange(false); };
      if (rClear) rClear.onclick = function () { applyRange(true); };
    }

    // Scurtături tastatură pe desktop (← / → schimbă luna, T = Azi, Ctrl+Z = Anulează)
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable)) return;
      if (document.querySelector('.modal-overlay[style*="flex"], .dlg-overlay')) return;
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        var ub = $('btn-undo');
        if (ub && !ub.disabled) { e.preventDefault(); ub.click(); }
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowLeft' && cal().view !== 'year') { e.preventDefault(); changeMonth(-1); }
      else if (e.key === 'ArrowRight' && cal().view !== 'year') { e.preventDefault(); changeMonth(1); }
      else if (e.key === 't' || e.key === 'T') {
        var bt = $('btn-today'); if (bt) { e.preventDefault(); bt.click(); }
      }
    });

    // Sincronizare vizuală la fiecare renderAll și la schimbarea temei (luminos/întunecat)
    if (typeof window.renderAll === 'function') {
      var _ra = window.renderAll;
      window.renderAll = function () {
        var r = _ra.apply(this, arguments);
        applyVisuals();
        return r;
      };
    }
    if (typeof window.applyTheme === 'function') {
      var _at = window.applyTheme;
      window.applyTheme = function () {
        var r = _at.apply(this, arguments);
        applyVisuals();
        return r;
      };
    }
    applyVisuals();


  }

  /* ---------- Fișă de pontaj lunar printabilă / PDF (modal previzualizare + Print / Descărcare / Excel CSV) ---------- */
  function openTimesheetPrint() {
    var c = cal(), y = c.year, m = c.month, dim = daysInMonth(y, m);
    var prof = byId(c.domain), p = calcProfile(c);
    var res = null; try { res = runEngine(c, y, m); } catch (e) {}
    var dn = ['Dum', 'Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm'];
    var rows = '';
    var totalWorked = 0;
    for (var d = 1; d <= dim; d++) {
      var dt = new Date(y, m, d), k = key(y, m, d);
      var ids = c.assignments[k] || [];
      var types = ids.map(function (id) { return typeById(c, id); }).filter(Boolean);
      var codes = types.map(function (t) { return (t.code || t.id) + (t.name && t.name !== t.code ? ' (' + t.name + ')' : ''); }).join(' + ');
      var h = effectiveDayHours(c, y, m, d);
      totalWorked += h;
      var det = (c.dayDetails || {})[k];
      var hols = holidaysFor(y, m, d).filter(function (x) { return x.cat === 'legal'; }).map(function (x) { return x.name; }).join(', ');
      var isWe = dt.getDay() === 0 || dt.getDay() === 6;
      var note = [hols ? 'ZL: ' + hols : '', det && det.note ? det.note : ''].filter(Boolean).join(' · ');
      rows += '<tr class="' + (hols ? 'ts-zl' : (isWe ? 'ts-we' : '')) + '">' +
        '<td class="c">' + String(d).padStart(2, '0') + '</td>' +
        '<td class="c">' + dn[dt.getDay()] + '</td>' +
        '<td>' + esc(codes || '—') + '</td>' +
        '<td class="r">' + (h > 0 ? esc(fmtHours(h) + ' h') : '—') + '</td>' +
        '<td>' + esc(note) + '</td>' +
      '</tr>';
    }
    var cards = (res && res.cards || []).filter(function (x) { return x.visible !== false; });
    var sumHtml = cards.map(function (x) {
      return '<div class="ts-sc"><span>' + esc(x.title) + '</span><b>' + esc(x.error ? '—' : CalcEngine.fmt(x.value, x.format)) + '</b></div>';
    }).join('');
    var sheetBody =
      '<div class="ts-sheet" id="ts-print-sheet">' +
        '<h3>Fișă de pontaj lunar — ' + esc(MONTHS_RO[m]) + ' ' + y + '</h3>' +
        '<div class="ts-meta"><span><b>Calendar:</b> ' + esc(c.name) + (prof ? ' · ' + esc(prof.label) : '') + ' · <b>Profil:</b> ' + esc(p.name || 'Profil') + '</span><span>Generat: ' + new Date().toLocaleDateString('ro-RO') + '</span></div>' +
        (sumHtml ? '<div class="ts-cards">' + sumHtml + '</div>' : '') +
        '<table class="ts-tbl"><thead><tr><th class="c" style="width:34px">Zi</th><th class="c" style="width:40px">Săpt.</th><th>Tură / Concediu</th><th class="r" style="width:66px">Ore</th><th>Observații / Sărbători legale</th></tr></thead><tbody>' +
        rows + '</tbody><tfoot><tr><th colspan="3">Total ore pontate efectiv în lună</th><th class="r">' + esc(fmtHours(totalWorked) + ' h') + '</th><th></th></tr></tfoot></table>' +
        '<p class="ts-foot">Document orientativ de evidență personală (verifică pontajul oficial al unității) · Pontaj Ture</p>' +
      '</div>';

    var modal = $('timesheet-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'timesheet-modal';
      modal.className = 'modal-overlay';
      modal.innerHTML =
        '<div class="modal-card ts-modal-card">' +
          '<div class="modal-header"><h2>📋 Fișă de pontaj lunar</h2><button type="button" class="modal-close" id="ts-close" aria-label="Închide">✕</button></div>' +
          '<div class="row wrap-row" style="margin-bottom:10px;gap:8px">' +
            '<button type="button" class="mini-btn primary" id="ts-print-btn">🖨️ Printează / Salvează PDF</button>' +
            '<button type="button" class="mini-btn" id="ts-csv-btn">📊 Export Excel (.csv)</button>' +
            '<button type="button" class="mini-btn" id="ts-dl-btn">⬇ Descarcă fișa (.html)</button>' +
          '</div>' +
          '<div id="ts-body" class="ts-body"></div>' +
        '</div>';
      document.body.appendChild(modal);
      modal.onclick = function (e) { if (e.target === modal) { modal.style.display = 'none'; document.body.classList.remove('printing-sheet'); } };
      $('ts-close').onclick = function () { modal.style.display = 'none'; document.body.classList.remove('printing-sheet'); };
    }
    $('ts-body').innerHTML = sheetBody;
    modal.style.display = 'flex';

    $('ts-print-btn').onclick = function () {
      document.body.classList.add('printing-sheet');
      setTimeout(function () { window.print(); setTimeout(function () { document.body.classList.remove('printing-sheet'); }, 400); }, 50);
    };
    var csvBtn = $('ts-csv-btn');
    if (csvBtn) csvBtn.onclick = exportCsv;
    $('ts-dl-btn').onclick = function () {
      var fullHtml = '<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>Fișă pontaj — ' + esc(MONTHS_RO[m]) + ' ' + y + '</title>' +
        '<style>*{box-sizing:border-box}body{font-family:system-ui,sans-serif;color:#111;margin:0;padding:18px;font-size:11.5px}h3{margin:0 0 4px;font-size:18px}' +
        '.ts-meta{color:#555;margin-bottom:10px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}.ts-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px}' +
        '.ts-sc{border:1px solid #d5ddd9;border-radius:8px;padding:6px 8px;background:#f7faf8}.ts-sc span{display:block;font-size:9.5px;color:#555}.ts-sc b{font-size:13px}' +
        '.ts-tbl{width:100%;border-collapse:collapse;font-size:11px}.ts-tbl th,.ts-tbl td{border:1px solid #d5ddd9;padding:3.5px 6px;text-align:left}.ts-tbl th{background:#eef4f1}' +
        '.ts-tbl td.c,.ts-tbl th.c{text-align:center}.ts-tbl td.r,.ts-tbl th.r{text-align:right;font-variant-numeric:tabular-nums}tr.ts-we{background:#fafafa}tr.ts-zl{background:#fff4f3}' +
        '.ts-foot{margin-top:10px;font-size:10px;color:#666}</style></head><body>' + sheetBody + '</body></html>';
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([fullHtml], { type: 'text/html' }));
      a.download = 'fisa-pontaj-' + y + '-' + String(m + 1).padStart(2, '0') + '.html';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
      uiToast('Fișa de pontaj a fost descărcată.', 'ok');
    };
  }

  /* ---------- Comparație calendare: Import / Export (.json + link / cod partajare coleg) ---------- */
  function b64UrlEncode(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64UrlDecode(b64) {
    var s = String(b64 || '').trim().replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function buildSharePayload(c, compactForUrl) {
    c = c || cal();
    var usedIds = {};
    var assign = {};
    var keys = Object.keys(c.assignments || {});
    if (compactForUrl && keys.length > 130) {
      // Pentru link URL scurt, păstrăm luna curentă ± 2 luni (pentru JSON păstrăm absolut tot)
      var minD = new Date(c.year, c.month - 1, 1), maxD = new Date(c.year, c.month + 3, 0);
      keys.forEach(function (k) {
        var p = k.split('-').map(Number);
        if (p.length === 3) {
          var dt = new Date(p[0], p[1] - 1, p[2]);
          if (dt >= minD && dt <= maxD) assign[k] = c.assignments[k];
        }
      });
    } else {
      assign = c.assignments || {};
    }
    Object.keys(assign).forEach(function (k) {
      (assign[k] || []).forEach(function (id) { usedIds[id] = 1; });
    });
    var types = (c.types || []).filter(function (t) { return !compactForUrl || usedIds[t.id]; }).map(function (t) {
      return { id: t.id, name: t.name, code: t.code, hours: t.hours, group: t.group, role: t.role, cls: t.cls, bg: t.bg, fg: t.fg, blank: !!t.blank };
    });
    return {
      ptShareCalendar: 1,
      exportedAt: new Date().toISOString().slice(0, 10),
      calendar: {
        name: c.name || 'Coleg',
        year: c.year,
        month: c.month,
        pattern: c.pattern,
        types: types,
        assignments: assign,
        blankDays: compactForUrl ? {} : (c.blankDays || {})
      }
    };
  }
  function exportCompareJson(targetCal) {
    var c = targetCal || cal();
    var payload = buildSharePayload(c, false);
    var slug = String(c.name || 'calendar').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'calendar';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    a.download = 'calendar-coleg-' + slug + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    if (typeof uiToast === 'function') uiToast('📤 Fișierul calendarului „' + c.name + '” a fost descărcat.', 'ok');
  }
  function parseSharedInput(raw) {
    var txt = String(raw || '').trim();
    if (!txt) throw new Error('Nu ai introdus niciun fișier sau cod.');
    var m = /#coleg=([A-Za-z0-9\-_]+)/.exec(txt);
    if (m) txt = b64UrlDecode(m[1]);
    else if (!txt.startsWith('{') && /^[A-Za-z0-9\-_=]+$/.test(txt)) txt = b64UrlDecode(txt);
    var obj = JSON.parse(txt);
    if (obj && obj.ptQr && window.CompareQR && typeof CompareQR.expandCompactQrPayload === 'function') {
      return CompareQR.expandCompactQrPayload(obj);
    }
    if (obj && obj.ptShareCalendar && obj.calendar) return obj.calendar;
    if (obj && Array.isArray(obj.calendars) && obj.calendars.length) {
      return obj.calendars.find(function (x) { return x.id === obj.activeId; }) || obj.calendars[0];
    }
    if (obj && obj.assignments && typeof obj.assignments === 'object') return obj;
    throw new Error('Format necunoscut. Folosește un fișier .json sau un link exportat din Pontaj Ture.');
  }
  function importCompareCalendar(src, opts) {
    opts = opts || {};
    var active = cal();
    var baseName = String(opts.name || src.name || 'Coleg').trim() || 'Coleg';
    if (baseName.toLowerCase() === String(active.name || '').trim().toLowerCase() && !opts.allowSameAsActive) {
      baseName = baseName + ' (coleg)';
    }
    var existing = opts.updateExisting
      ? state.calendars.find(function (x) { return x.id !== active.id && String(x.name || '').trim().toLowerCase() === baseName.toLowerCase(); })
      : null;
    var dest = existing || makeCalendar(baseName);
    if (!existing) state.calendars.push(dest);
    // Combinăm / actualizăm tipurile custom și turele importate
    if (Array.isArray(src.types)) {
      src.types.forEach(function (st) {
        if (!st || !st.id) return;
        if (!dest.types.some(function (t) { return t.id === st.id; })) {
          dest.types.push(Object.assign({ group: 'shift', role: 'work', cls: 'zi', category: 'Ture' }, st));
        }
      });
    }
    if (existing && opts.mergeAssignments) {
      dest.assignments = Object.assign({}, dest.assignments || {}, src.assignments || {});
    } else {
      dest.assignments = JSON.parse(JSON.stringify(src.assignments || {}));
    }
    dest.blankDays = JSON.parse(JSON.stringify(src.blankDays || {}));
    if (src.pattern) dest.pattern = src.pattern;
    active.compareWithId = dest.id;
    saveState();
    renderAll();
    return { calendar: dest, updated: !!existing, count: Object.keys(src.assignments || {}).length };
  }
  function openCompareIO() {
    var modal = $('compare-io-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'compare-io-modal';
      modal.className = 'modal-overlay';
      modal.innerHTML =
        '<div class="modal-card cmp-io-card">' +
          '<div class="modal-header"><h2>Compară calendare</h2><button type="button" class="modal-close" id="cmp-io-close" aria-label="Închide">✕</button></div>' +
          '<nav class="compare-tabs" aria-label="Metoda de comparare">' +
            '<button data-compare="qr">Cod QR</button><button data-compare="saved">Salvate</button>' +
            '<button data-compare="import">Importă</button><button data-compare="export">Exportă</button></nav>' +
          '<div class="cmp-io-box" data-compare-page="export" hidden>' +
            '<h3>Trimite calendarul tău</h3>' +
            '<p class="hint" style="margin:0">Trimite doar calendarul activ (<b id="cmp-io-active-name"></b>) — fără celelalte calendare sau parole.</p>' +
            '<div class="row wrap-row" style="gap:8px">' +
              '<button type="button" class="mini-btn primary" id="cmp-exp-json">⬇ Descarcă fișier (.json)</button>' +
              '<button type="button" class="mini-btn" id="cmp-exp-link">🔗 Copiază link / cod WhatsApp</button>' +
            '</div>' +
            '<textarea id="cmp-exp-out" readonly style="display:none" aria-label="Link sau cod de partajare"></textarea>' +
          '</div>' +
          '<div class="cmp-io-box" data-compare-page="import" hidden>' +
            '<h3>Adaugă calendarul unui coleg</h3>' +
            '<p class="hint" style="margin:0">Încarcă fișierul <code>.json</code> sau lipește link-ul / codul primit. Calendarul tău nu se modifică — cel importat se adaugă separat și se suprapune automat cu <b>👥</b>.</p>' +
            '<div class="row wrap-row" style="gap:8px">' +
              '<label class="mini-btn primary" style="cursor:pointer;display:inline-flex;align-items:center;gap:6px">📂 Alege fișier .json<input type="file" id="cmp-imp-file" accept=".json,application/json" style="display:none" /></label>' +
              '<label class="chk" style="margin:0;font-size:12px"><input type="checkbox" id="cmp-imp-update" checked /> Actualizează dacă există deja același nume</label>' +
            '</div>' +
            '<textarea id="cmp-imp-text" placeholder="Sau lipește aici link-ul (#coleg=...) ori conținutul JSON primit de la coleg…"></textarea>' +
            '<div class="row wrap-row" style="justify-content:space-between;align-items:center">' +
              '<input type="text" id="cmp-imp-name" class="grow" placeholder="Nume opțional (ex. Partener / Coleg Ion)" maxlength="32" style="min-height:36px;padding:0 10px;border-radius:10px;border:1px solid var(--border);background:var(--bg-input)" />' +
              '<button type="button" class="mini-btn primary" id="cmp-imp-go">📥 Importă și compară</button>' +
            '</div>' +
          '</div>' +
          '<div class="cmp-io-box" id="cmp-io-existing-wrap" data-compare-page="saved" hidden>' +
            '<h3>Calendare salvate pe acest dispozitiv</h3>' +
            '<div class="cmp-io-list" id="cmp-io-list"></div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(modal);
      var closeM = function () { modal.style.display = 'none'; };
      modal.onclick = function (e) { if (e.target === modal) closeM(); };
      $('cmp-io-close').onclick = closeM;
      modal.setAttribute('role','dialog');
      modal.setAttribute('aria-label','Compară calendare');
      modal.setAttribute('aria-modal','true');
      modal.addEventListener('keydown',e=>{if(e.key==='Escape')$('cmp-io-close').click()});
      const tabs=modal.querySelectorAll('[data-compare]');
      tabs.forEach(tab=>tab.onclick=()=>{
        if(tab.dataset.compare!=='qr')$('cmp-qr-cam-stop')?.click();
        tabs.forEach(b=>b.setAttribute('aria-pressed',String(tab===b)));
        modal.querySelectorAll('[data-compare-page]').forEach(page=>{
          page.hidden=page.dataset.comparePage!==tab.dataset.compare;
          if(!page.hidden)page.scrollTop=0;
        });
      });
      tabs[0].click();
      $('cmp-exp-json').onclick = function () { exportCompareJson(cal()); };
      $('cmp-exp-link').onclick = function () {
        var payload = buildSharePayload(cal(), true);
        var encoded = b64UrlEncode(JSON.stringify(payload));
        var url = location.origin + location.pathname + '#coleg=' + encoded;
        var out = $('cmp-exp-out');
        if (out) { out.value = url; out.style.display = 'block'; out.select(); }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () {
            uiToast('🔗 Link-ul a fost copiat! Trimite-l colegului pe WhatsApp sau mesaj.', 'ok');
          }, function () {
            uiToast('🔗 Link generat mai jos — copiază-l și trimite-l colegului.', 'ok');
          });
        } else {
          uiToast('🔗 Link generat mai jos — copiază-l și trimite-l colegului.', 'ok');
        }
      };
      var doImport = function (rawText) {
        try {
          var src = parseSharedInput(rawText);
          var customName = ($('cmp-imp-name') && $('cmp-imp-name').value || '').trim();
          var upd = !!($('cmp-imp-update') && $('cmp-imp-update').checked);
          var res = importCompareCalendar(src, { name: customName || undefined, updateExisting: upd, mergeAssignments: false });
          if ($('cmp-imp-text')) $('cmp-imp-text').value = '';
          if ($('cmp-imp-name')) $('cmp-imp-name').value = '';
          modal.style.display = 'none';
          uiToast('👥 Calendarul „' + res.calendar.name + '” a fost ' + (res.updated ? 'actualizat' : 'importat') + ' (' + res.count + ' zile) și suprapus pe calendar!', 'ok');
        } catch (err) {
          uiToast('⚠ ' + (err && err.message ? err.message : 'Nu am putut importa calendarul.'), 'err');
        }
      };
      $('cmp-imp-file').onchange = function (e) {
        var f = e.target.files && e.target.files[0]; if (!f) return;
        var r = new FileReader();
        r.onload = function () { doImport(r.result); e.target.value = ''; };
        r.readAsText(f);
      };
      $('cmp-imp-go').onclick = function () { doImport(($('cmp-imp-text') || {}).value || ''); };
    }
    var c = cal();
    var an = $('cmp-io-active-name'); if (an) an.textContent = c.name;
    var out = $('cmp-exp-out'); if (out) { out.style.display = 'none'; out.value = ''; }
    var list = $('cmp-io-list');
    if (list) {
      var others = state.calendars.filter(function (x) { return x.id !== c.id; });
      if (!others.length) {
        list.innerHTML = '<p class="hint" style="margin:0">Încă nu ai alt calendar salvat. Alege „Importă” pentru a adăuga calendarul unui coleg.</p>';
      } else {
        list.innerHTML = others.map(function (o) {
          var on = c.compareWithId === o.id;
          var cnt = Object.keys(o.assignments || {}).length;
          return '<div class="cmp-io-item' + (on ? ' on' : '') + '">' +
            '<span><b>👥 ' + esc(o.name) + '</b> <small class="muted">(' + cnt + ' zile marcate)</small></span>' +
            '<span class="row" style="gap:5px">' +
              '<button type="button" class="mini-btn' + (on ? ' primary' : '') + '" data-cmp-pick="' + o.id + '">' + (on ? '✓ Activ' : 'Suprapune') + '</button>' +
              '<button type="button" class="mini-btn" data-cmp-exp="' + o.id + '" title="Exportă acest calendar (.json)">⬇</button>' +
            '</span>' +
          '</div>';
        }).join('');
        list.querySelectorAll('[data-cmp-pick]').forEach(function (b) {
          b.onclick = function () {
            var id = b.dataset.cmpPick;
            cal().compareWithId = (cal().compareWithId === id) ? '' : id;
            saveState(); renderCompareSelect(); renderCalendar(); openCompareIO();
          };
        });
        list.querySelectorAll('[data-cmp-exp]').forEach(function (b) {
          b.onclick = function () {
            var found = state.calendars.find(function (x) { return x.id === b.dataset.cmpExp; });
            if (found) exportCompareJson(found);
          };
        });
      }
    }
    modal.style.display = 'flex';
    modal.querySelector('[data-compare][aria-pressed="true"]')?.focus({preventScroll:true});
  }

  // Import automat dacă pagina a fost deschisă cu un link de partajare #coleg=...
  (function checkSharedHash() {
    if (!location.hash || location.hash.indexOf('#coleg=') !== 0) return;
    try {
      var src = parseSharedInput(location.hash);
      setTimeout(function () {
        var ask = typeof uiConfirm === 'function'
          ? uiConfirm('Ai primit calendarul „' + (src.name || 'Coleg') + '” (' + Object.keys(src.assignments || {}).length + ' zile). Vrei să îl imporți și să îl suprapui pentru comparație?', 'Importă și compară')
          : Promise.resolve(confirm('Importă calendarul „' + (src.name || 'Coleg') + '” pentru comparație?'));
        ask.then(function (ok) {
          try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
          if (!ok) return;
          var res = importCompareCalendar(src, { updateExisting: true });
          if (typeof uiToast === 'function') uiToast('👥 Calendarul „' + res.calendar.name + '” a fost importat și suprapus!', 'ok');
        });
      }, 450);
    } catch (e) {}
  })();

  window.Professions = {
    list: LIST,
    presets: ACCENT_PRESETS,
    byId: byId,
    apply: applyProfession,
    applyVisuals: applyVisuals,
    openOnboarding: openOnboarding,
    openTimesheetPrint: openTimesheetPrint,
    exportCsv: exportCsv,
    openCompareIO: openCompareIO,
    importCompareCalendar: importCompareCalendar
  };

  if (document.readyState !== 'loading') initUI();
  else document.addEventListener('DOMContentLoaded', initUI);
})();
