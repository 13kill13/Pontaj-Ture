/* Pontaj Ture — Modul Operativ: Bibliotecă Tipizate (Completate & Albe),
   „Activitatea mea & PV în lucru” (local, zero cloud PII) și Fișă detaliată articol (stil JAC). */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function L() { return window.OperativeLaws || { TIPIZATE: [], CATEGORIES: [], ACTS: [], QUICK_GUIDE: [] }; }

  var DRAFTS_KEY = 'pt-op-drafts-v1';
  var LOG_KEY = 'pt-op-activity-log-v1';
  var GUIDE_DISMISSED_KEY = 'pt-op-guide-hide-v1';

  var uiState = {
    tplFilter: 'all',      // 'all' | 'pv' | 'anexa'
    tplMode: 'filled',     // 'filled' | 'blank'
    openAnexaId: null
  };

  /* ---------- Stocare locală ciorne & jurnal anonimizat (strict pe dispozitiv, rezilient la erori) ---------- */
  function safeRead(key, fallback) {
    try {
      if (window.LocalDataStore && typeof LocalDataStore.safeGetItem === 'function') {
        var r = LocalDataStore.safeGetItem(key);
        return (r && r.value !== null && r.value !== undefined) ? r.value : fallback;
      }
      var v = localStorage.getItem(key);
      return v !== null ? v : fallback;
    } catch (e) { return fallback; }
  }
  function safeWrite(key, val) {
    try {
      if (window.LocalDataStore && typeof LocalDataStore.safeSetItem === 'function') {
        var res = LocalDataStore.safeSetItem(key, val);
        if (res && !res.ok && res.messageRo && typeof uiToast === 'function') uiToast(res.messageRo, 'err');
        return;
      }
      localStorage.setItem(key, val);
    } catch (e) {}
  }
  function loadDrafts() {
    try { return JSON.parse(safeRead(DRAFTS_KEY, '[]') || '[]') || []; } catch (e) { return []; }
  }
  function saveDrafts(arr) {
    safeWrite(DRAFTS_KEY, JSON.stringify((arr || []).slice(0, 30)));
  }
  function loadLog() {
    try { return JSON.parse(safeRead(LOG_KEY, '[]') || '[]') || []; } catch (e) { return []; }
  }
  function saveLog(arr) {
    safeWrite(LOG_KEY, JSON.stringify((arr || []).slice(0, 200)));
  }

  function savePvDraft(pvObj, totObj, status) {
    var drafts = loadDrafts();
    var id = pvObj._draftId || ('pv-' + Date.now() + '-' + Math.floor(Math.random() * 999));
    var clone = JSON.parse(JSON.stringify(pvObj));
    clone._draftId = id;
    var entry = {
      id: id,
      status: status || 'in_lucru',
      updatedAt: new Date().toISOString(),
      model: clone.model || '',
      rutieraAnnex: clone.model === 'rutiera' ? (clone.rutieraAnnex || 'anexa1') : '',
      seriesNr: ((clone.series || '') + ' ' + (clone.number || '')).trim() || 'Fără nr.',
      personLabel: clone.fullName ? (clone.fullName.slice(0, 24) + (clone.fullName.length > 24 ? '…' : '')) : (clone.companyName ? clone.companyName.slice(0, 24) : 'Contravenient necompletat'),
      itemsCount: (clone.items || []).length,
      totalFine: totObj ? (totObj.totalFine || 0) : 0,
      hasWarning: (clone.items || []).some(function (x) { return x.mode === 'avertisment' || x.sanctionType === 'avertisment'; }),
      pv: clone
    };
    var idx = drafts.findIndex(function (d) { return d.id === id; });
    if (idx >= 0) drafts[idx] = entry;
    else drafts.unshift(entry);
    saveDrafts(drafts);
    pvObj._draftId = id;
    return entry;
  }

  function logActivityAnon(pvObj, totObj) {
    var logs = loadLog();
    var now = new Date();
    var ym = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    var laws = (pvObj.items || []).map(function (it) { return it.law + ' ' + it.prevArt; }).filter(Boolean);
    var hasFine = totObj && totObj.totalFine > 0;
    var entry = {
      id: 'log-' + Date.now(),
      date: pvObj.date || now.toLocaleDateString('ro-RO'),
      ym: ym,
      model: pvObj.model || 'neselectat',
      laws: laws.length ? laws.join('; ') : 'PV fără articole',
      itemsCount: (pvObj.items || []).length,
      sanction: hasFine ? 'Amendă' : 'Avertisment',
      totalFine: totObj ? (totObj.totalFine || 0) : 0,
      half15: totObj ? (totObj.totalHalf15 || 0) : 0
    };
    logs.unshift(entry);
    saveLog(logs);
    return entry;
  }

  function fmtDateShort(iso) {
    if (!iso) return '';
    try {
      var d = new Date(iso);
      return d.toLocaleDateString('ro-RO', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' +
        d.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  /* ---------- 1. Ghid Rapid „Cum folosești Modulul Operativ” ---------- */
  function isGuideHidden() {
    return safeRead(GUIDE_DISMISSED_KEY, '0') === '1';
  }
  function setGuideHidden(v) {
    safeWrite(GUIDE_DISMISSED_KEY, v ? '1' : '0');
  }
  function renderQuickGuideBanner() {
    if (isGuideHidden()) return '';
    var steps = (L().QUICK_GUIDE || []).map(function (g) {
      return '<div class="op-qg-item">' +
        '<div class="op-qg-num">' + g.icon + '</div>' +
        '<div><b>' + esc(g.step + '. ' + g.title) + '</b><p>' + esc(g.desc) + '</p></div>' +
      '</div>';
    }).join('');
    return '<details class="op-qg-box" id="op-qg-box">' +
      '<summary class="op-qg-head"><b>📖 Ghid rapid operativ</b><small>Deschide explicațiile</small></summary>' +
      '<div class="op-qg-grid">' + steps + '</div>' +
      '<div class="row" style="justify-content:flex-end;margin-top:8px"><button type="button" class="mini-btn" id="op-qg-hide">Ascunde definitiv acest ajutor</button></div>' +
    '</details>';
  }

  /* ---------- 2. Fișă detaliată articol (Modal intuitiv stil JAC) ---------- */
  function openArticleModal(offense, pvVal, onAddPv, onAddOpen) {
    if (!offense) return;
    var modal = $('op-art-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'op-art-modal';
      modal.className = 'modal-overlay';
      modal.onclick = function (e) { if (e.target === modal) modal.style.display = 'none'; };
      document.body.appendChild(modal);
    }
    var minL = offense.pointsMin ? Math.round(offense.pointsMin * pvVal) : (offense.minLei || 0);
    var maxL = offense.pointsMax ? Math.round(offense.pointsMax * pvVal) : (offense.maxLei || 0);
    var halfDisabled = offense.halfIn15Days === false;
    var halfL = (!halfDisabled && minL > 0) ? Math.round(minL / 2) : 0;
    var isAnp48 = /254\/2013/i.test(String(offense.law || ''));
    var is48h = Number(offense.paymentDeadlineHours) === 48 || /legea\s*(?:nr\.?\s*)?4\/2008/i.test(String(offense.law || '')) || (isAnp48 && !offense.isCrimeAlert);
    var law48Tag = isAnp48 ? 'L. 254/2013 art. 186!' : 'L. 4/2008!';

    var badge = offense.isCrimeAlert
      ? '<span class="op-art-badge crime">⛔ INFRACȚIUNE · SESIZARE PENALĂ</span>'
      : (offense.isGuideNote
        ? '<span class="op-art-badge guide">📖 REGULĂ DE PROCEDURĂ · OG 2/2001</span>'
        : '<span class="op-art-badge contra">⚖️ CONTRAVENȚIE</span>');
    var extraBadges = '';
    if (offense.noWarning) extraBadges += ' <span class="op-art-badge crime">⛔ FĂRĂ AVERTISMENT</span>';
    if (!offense.isCrimeAlert && !offense.isGuideNote && halfDisabled) extraBadges += ' <span class="op-art-badge crime">⛔ FĂRĂ ½ ÎN 15 ZILE</span>';
    if (!offense.isCrimeAlert && !offense.isGuideNote && is48h) extraBadges += ' <span class="op-art-badge guide">⏱️ TERMEN 48 ORE</span>';

    var kpis = '';
    if (!offense.isCrimeAlert && !offense.isGuideNote) {
      kpis = '<div class="op-art-kpis">' +
        '<div class="op-akpi"><span>Cuantum amendă</span><b>' + esc(offense.pointsMin ? (offense.pointsMin + '–' + offense.pointsMax + ' pct. (' + minL + '–' + maxL + ' lei)') : (minL + '–' + maxL + ' lei')) + '</b></div>' +
        '<div class="op-akpi ' + (halfDisabled ? 'warn' : (is48h ? 'warn' : 'ok')) + '"><span>' + (halfDisabled ? 'Plata ½ din minim' : (is48h ? ('½ în 48 de ore (' + law48Tag + ')') : '½ în 15 zile (art. 28)')) + '</span><b>' + (halfDisabled ? '⛔ EXCLUSĂ DE LEGE' : (halfL ? (halfL + ' lei') : 'Conform legii')) + '</b></div>' +
        '<div class="op-akpi warn"><span>Minor 14–18 ani (art. 11)</span><b>' + (minL > 0 ? (Math.round(minL / 2) + '–' + Math.round(maxL / 2) + ' lei') : 'Vezi regula') + '</b></div>' +
        (offense.penalPoints ? '<div class="op-akpi"><span>Puncte penalizare</span><b>' + offense.penalPoints + ' pct.</b></div>' : '') +
        (offense.noWarning ? '<div class="op-akpi warn"><span>Avertisment</span><b>⛔ INTERZIS (' + esc(offense.noWarningRef || 'lege specială') + ')</b></div>' : '') +
      '</div>';
    }

    modal.innerHTML =
      '<div class="modal-card op-art-card">' +
        '<div class="modal-header">' +
          '<div>' + badge + extraBadges + '<h2 style="margin:6px 0 0;font-size:17px">' + esc(offense.law) + ' · ' + esc(offense.prevArt) + '</h2></div>' +
          '<button type="button" class="modal-close" id="op-art-close" aria-label="Închide">✕</button>' +
        '</div>' +
        '<h3 class="op-art-title">' + esc(offense.title) + '</h3>' +
        kpis +
        '<div class="op-art-section">' +
          '<div class="op-art-sec-lbl">📜 Ce prevede norma legală</div>' +
          '<p>' + esc(offense.legalSummary || offense.classification) + '</p>' +
        '</div>' +
        '<div class="op-art-section guide">' +
          '<div class="op-art-sec-lbl">🧭 Ghid operativ în teren (cum procedezi)</div>' +
          '<p>' + esc(offense.fieldGuide || 'Verifică competența, consemnează exact locul, data și fapta concretă.') + '</p>' +
        '</div>' +
        '<div class="op-det-grid">' +
          '<div><b>Temei legal exact</b>Prevăzut de ' + esc(offense.prevArt) + ' · Sancționat de ' + esc(offense.sancArt) + ' (' + esc(offense.law) + ')</div>' +
          '<div><b>Clasificare</b>' + esc(offense.classification) + '</div>' +
          '<div><b>Cine poate constata</b>' + esc(offense.competenceConst) + '</div>' +
          '<div><b>Cine aplică sancțiunea</b>' + esc(offense.competenceApply) + '</div>' +
          '<div><b>Contravenient minor</b>' + esc(offense.minorRule) + '</div>' +
          '<div><b>Măsuri complementare & Documente</b>' + esc(offense.complementary) + ' · ' + esc(offense.retainsDoc) + (offense.dovada ? (' (' + esc(offense.dovada) + ')') : '') + '</div>' +
        '</div>' +
        '<div class="row wrap-row" style="margin-top:12px;gap:8px;justify-content:space-between;align-items:center">' +
          '<div class="row wrap-row" style="gap:6px">' +
            ((!offense.isCrimeAlert && !offense.isGuideNote)
              ? '<button type="button" class="mini-btn primary" id="op-art-add">+ Adaugă în PV</button>' +
                '<button type="button" class="mini-btn" id="op-art-open">📝 Adaugă & Deschide Wizard PV</button>'
              : (offense.isCrimeAlert ? '<span class="op-crime-note">⛔ NU se întocmește PV contravențional — folosește modelul orientativ din 📑 Exemple & ciorne / actele unității!</span>' : '')) +
          '</div>' +
          '<a class="mini-btn" href="' + esc(offense.lawUrl) + '" target="_blank" rel="noopener" style="text-decoration:none">📖 Text oficial pe legislatie.just.ro ↗</a>' +
        '</div>' +
      '</div>';

    modal.style.display = 'flex';
    $('op-art-close').onclick = function () { modal.style.display = 'none'; };
    var ba = $('op-art-add');
    if (ba) ba.onclick = function () { modal.style.display = 'none'; if (onAddPv) onAddPv(offense.id); };
    var bo = $('op-art-open');
    if (bo) bo.onclick = function () { modal.style.display = 'none'; if (onAddOpen) onAddOpen(offense.id); };
  }

  /* ---------- 3. Sub-fila „📑 Exemple & ciorne (Completate / Albe)” ---------- */
  function renderTipizateTabHtml() {
    var list = (L().TIPIZATE || []).filter(function (t) {
      if (uiState.tplFilter === 'all') return true;
      return t.kind === uiState.tplFilter;
    });
    var filterBar =
      '<div class="op-tpl-bar">' +
        '<div class="row wrap-row" style="gap:6px">' +
          [['all', '📚 Toate documentele'], ['pv', '📄 Exemple PV'], ['anexa', '📋 Acte & Anexe orientative']].map(function (f) {
            return '<button type="button" class="mini-btn' + (uiState.tplFilter === f[0] ? ' primary' : '') + '" data-tpl-filt="' + f[0] + '">' + f[1] + '</button>';
          }).join('') +
        '</div>' +
        '<div class="seg" id="op-tpl-mode">' +
          '<button type="button" class="' + (uiState.tplMode === 'filled' ? 'on' : '') + '" data-tpl-mode="filled">✍️ Spețe demonstrative</button>' +
          '<button type="button" class="' + (uiState.tplMode === 'blank' ? 'on' : '') + '" data-tpl-mode="blank">⬜ Ciorne de completare</button>' +
        '</div>' +
      '</div>';

    var cards = list.map(function (t) {
      if (t.kind === 'pv') {
        var sp = t.samplePv || {};
        var isBlank = uiState.tplMode === 'blank';
        var pvModelMeta = (window.OperativeData && window.OperativeData.PV_MODELS && window.OperativeData.PV_MODELS[t.pvModel]) || {};
        var pvFormVerified = !!(pvModelMeta.formVerifiedCurrent === true && pvModelMeta.formSourceUrl && pvModelMeta.formVerifiedAt && Number(pvModelMeta.exemplars) > 0);
        return '<article class="op-tpl-card">' +
          '<div class="op-tpl-head">' +
            '<span class="op-tpl-ico">' + t.icon + '</span>' +
            '<div>' +
              '<span class="op-law-tag">' + (pvFormVerified ? (isBlank ? '⬜ FORMULAR OFICIAL VERIFICAT' : '✍️ EXEMPLU FICTIV') : (isBlank ? '⬜ CIORNĂ DE DATE · FORMULAR OFICIAL NEVERIFICAT' : '✍️ EXEMPLU FICTIV · MODEL NEVERIFICAT')) + '</span>' +
              '<h4>' + esc(t.title) + '</h4>' +
              '<p class="hint" style="margin:3px 0 0">' + esc(t.subtitle) + '</p>' +
            '</div>' +
          '</div>' +
          (!isBlank
            ? '<div class="op-tpl-preview"><b>Exemplu inclus:</b> Seria ' + esc(sp.series) + ' nr. ' + esc(sp.number) + ' · ' + esc(sp.agentUnit) + ' · ' + esc(sp.fullName) + ' · Loc: ' + esc(sp.actPlace) + '</div>'
            : '<div class="op-tpl-preview">Ciornă pentru introducerea datelor. Nu este formular oficial și nu poate fi tipărit ca PV până la verificarea facsimilului curent.</div>') +
          '<div class="row wrap-row" style="gap:6px">' +
            '<button type="button" class="mini-btn primary" data-load-pv-tpl="' + esc(t.id) + '" data-blank="' + (isBlank ? '1' : '0') + '">' +
              (isBlank ? '⬜ Deschide ciornă în Wizard' : '✍️ Încarcă exemplul fictiv în Wizard PV') +
            '</button>' +
            (!isBlank ? '<button type="button" class="mini-btn" data-load-pv-tpl="' + esc(t.id) + '" data-blank="1">⬜ Vezi varianta albă</button>' : '<button type="button" class="mini-btn" data-load-pv-tpl="' + esc(t.id) + '" data-blank="0">✍️ Vezi exemplul completat</button>') +
          '</div>' +
        '</article>';
      }
      var txt = uiState.tplMode === 'blank' ? t.blankText : t.filledText;
      var expanded = uiState.openAnexaId === t.id;
      return '<article class="op-tpl-card anexa">' +
        '<div class="op-tpl-head">' +
          '<span class="op-tpl-ico">' + t.icon + '</span>' +
          '<div>' +
            '<span class="op-law-tag">' + (uiState.tplMode === 'blank' ? '⬜ MODEL ORIENTATIV ALB · A4' : '✍️ MODEL ORIENTATIV COMPLETAT (FICTIV)') + '</span>' +
            '<h4>' + esc(t.title) + '</h4>' +
            '<p class="hint" style="margin:3px 0 0">' + esc(t.subtitle) + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="row wrap-row" style="gap:6px">' +
          '<button type="button" class="mini-btn primary" data-toggle-anexa="' + esc(t.id) + '">' + (expanded ? '▾ Ascunde previzualizarea' : '👁️ Previzualizează modelul') + '</button>' +
          '<button type="button" class="mini-btn" data-print-anexa="' + esc(t.id) + '">🖨️ Printează A4 (ciornă)</button>' +
          '<button type="button" class="mini-btn" data-copy-anexa="' + esc(t.id) + '">📋 Copiază textul</button>' +
        '</div>' +
        (expanded ? '<pre class="op-anexa-paper">' + esc(txt) + '</pre>' : '') +
      '</article>';
    }).join('');

    return filterBar + '<div class="op-tpl-list">' + cards + '</div>';
  }

  function bindTipizateEvents(host, onLoadPvSample) {
    host.querySelectorAll('[data-tpl-filt]').forEach(function (b) {
      b.onclick = function () { uiState.tplFilter = b.dataset.tplFilt; if (window.OperativeModule) OperativeModule.render(); };
    });
    host.querySelectorAll('[data-tpl-mode]').forEach(function (b) {
      b.onclick = function () { uiState.tplMode = b.dataset.tplMode; if (window.OperativeModule) OperativeModule.render(); };
    });
    host.querySelectorAll('[data-load-pv-tpl]').forEach(function (b) {
      b.onclick = function () {
        var tpl = (L().TIPIZATE || []).find(function (x) { return x.id === b.dataset.loadPvTpl; });
        if (tpl && onLoadPvSample) onLoadPvSample(tpl, b.dataset.blank === '1');
      };
    });
    host.querySelectorAll('[data-toggle-anexa]').forEach(function (b) {
      b.onclick = function () {
        uiState.openAnexaId = uiState.openAnexaId === b.dataset.toggleAnexa ? null : b.dataset.toggleAnexa;
        if (window.OperativeModule) OperativeModule.render();
      };
    });
    host.querySelectorAll('[data-copy-anexa]').forEach(function (b) {
      b.onclick = function () {
        var tpl = (L().TIPIZATE || []).find(function (x) { return x.id === b.dataset.copyAnexa; });
        if (!tpl) return;
        var txt = uiState.tplMode === 'blank' ? tpl.blankText : tpl.filledText;
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { uiToast('📋 Tipizat copiat!', 'ok'); });
      };
    });
    host.querySelectorAll('[data-print-anexa]').forEach(function (b) {
      b.onclick = function () {
        var tpl = (L().TIPIZATE || []).find(function (x) { return x.id === b.dataset.printAnexa; });
        if (!tpl) return;
        var txt = uiState.tplMode === 'blank' ? tpl.blankText : tpl.filledText;
        var w = window.open('', '_blank', 'width=860,height=920');
        if (!w) { uiToast('Permite ferestrele pop-up pentru printare A4.'); return; }
        w.document.write(
          '<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>' + esc(tpl.title) + '</title>' +
          '<style>@page{size:A4;margin:16mm}body{font-family:"Times New Roman",Georgia,serif;font-size:11.5pt;line-height:1.45;color:#111;margin:0}pre{white-space:pre-wrap;font-family:inherit;margin:0}</style>' +
          '</head><body><pre>' + esc(txt) + '</pre><script>window.onload=function(){window.print();};<\/script></body></html>'
        );
        w.document.close();
      };
    });
  }

  /* ---------- 4. Sub-fila „📊 Activitatea mea & PV în lucru” ---------- */
  function renderActivityTabHtml() {
    var drafts = loadDrafts();
    var logs = loadLog();
    var totalFines = logs.reduce(function (s, x) { return s + (Number(x.totalFine) || 0); }, 0);
    var warnsCount = logs.filter(function (x) { return x.sanction === 'Avertisment'; }).length;
    var finesCount = logs.filter(function (x) { return x.sanction === 'Amendă'; }).length;

    var draftsHtml = drafts.length ? drafts.map(function (d) {
      return '<div class="op-draft-card">' +
        '<div class="op-draft-top">' +
          '<div>' +
            '<span class="op-st-pill ' + (d.status === 'finalizat' ? 'approved' : 'pending') + '">' + (d.status === 'finalizat' ? '✓ Finalizat' : '📝 În lucru') + '</span> ' +
            '<b>PV ' + esc(d.seriesNr) + '</b> · ' + esc(d.personLabel) +
          '</div>' +
          '<small class="hint" style="margin:0">' + esc(fmtDateShort(d.updatedAt)) + '</small>' +
        '</div>' +
        '<div class="hint" style="margin:0">' + d.itemsCount + (d.itemsCount === 1 ? ' faptă' : ' fapte') + ' · Total: <b>' + (d.totalFine ? (d.totalFine + ' lei') : 'Avertisment / 0 lei') + '</b></div>' +
        '<div class="row wrap-row" style="gap:6px">' +
          '<button type="button" class="mini-btn primary" data-resume-draft="' + esc(d.id) + '">▶ Deschide în Wizard PV</button>' +
          '<button type="button" class="mini-btn" data-toggle-draft="' + esc(d.id) + '">' + (d.status === 'finalizat' ? '↩ Mută în lucru' : '✓ Marchează finalizat') + '</button>' +
          '<button type="button" class="mini-btn danger" data-del-draft="' + esc(d.id) + '">🗑 Șterge</button>' +
        '</div>' +
      '</div>';
    }).join('') : '<p class="hint" style="margin:0">Nu ai niciun PV salvat în lucru. Din <b>Wizard PV</b> poți apăsa <b>💾 Salvează în „PV în lucru”</b> ca să păstrezi o ciornă locală.</p>';

    var logsRows = logs.length ? logs.slice(0, 30).map(function (x) {
      return '<tr>' +
        '<td>' + esc(x.date) + '</td>' +
        '<td>' + esc(String(x.model || '').toUpperCase()) + '</td>' +
        '<td>' + esc(x.laws) + '</td>' +
        '<td><span class="op-st-pill ' + (x.sanction === 'Amendă' ? 'pending' : 'approved') + '">' + esc(x.sanction) + '</span></td>' +
        '<td><b>' + (x.totalFine ? (x.totalFine + ' lei') : '—') + '</b></td>' +
        '<td><button type="button" class="mini-btn danger" data-del-log="' + esc(x.id) + '" title="Șterge intrarea">✕</button></td>' +
      '</tr>';
    }).join('') : '<tr><td colspan="6" class="hint">Nu există încă intrări în jurnalul de activitate. Când finalizezi un PV în Pasul 5, îl poți înregistra anonimizat (fără nume/CNP) aici.</td></tr>';

    return '<div class="op-wiz-card">' +
      '<div class="row wrap-row" style="justify-content:space-between;align-items:center">' +
        '<h3>📝 PV-uri în lucru (ciorne strict locale pe acest dispozitiv)</h3>' +
        '<div class="row wrap-row" style="gap:6px">' +
          '<button type="button" class="mini-btn primary" id="op-act-new-pv">+ PV Nou în Wizard</button>' +
          (drafts.length ? '<button type="button" class="mini-btn danger" id="op-act-wipe-drafts">🗑️ Șterge toate ciornele (GDPR)</button>' : '') +
        '</div>' +
      '</div>' +
      '<p class="hint" style="margin:0">Ciornele rămân strict în memoria browserului de pe dispozitivul tău (nu se trimit niciodată în cloud). Șterge ciornele cu date personale după încheierea turei!</p>' +
      '<div class="op-draft-list">' + draftsHtml + '</div>' +
    '</div>' +
    '<div class="op-wiz-card">' +
      '<div class="row wrap-row" style="justify-content:space-between;align-items:center">' +
        '<h3>📊 Jurnal Activitatea Mea (statistică anonimizată — fără nume / CNP)</h3>' +
        (logs.length ? '<button type="button" class="mini-btn" id="op-act-copy-log">📋 Copiază raport activitate</button>' : '') +
      '</div>' +
      '<div class="ys-kpis">' +
        '<div class="ys-box"><span>Total PV-uri înregistrate</span><b>' + logs.length + '</b></div>' +
        '<div class="ys-box"><span>Avertismente</span><b>' + warnsCount + '</b></div>' +
        '<div class="ys-box"><span>Amenzi aplicate</span><b>' + finesCount + '</b></div>' +
        '<div class="ys-box pos"><span>Valoare totală amenzi</span><b>' + totalFines + ' lei</b></div>' +
      '</div>' +
      '<div style="overflow-x:auto"><table class="ys-tbl"><thead><tr><th>Data</th><th>Armă</th><th>Temei legal</th><th>Sancțiune</th><th>Cuantum</th><th></th></tr></thead><tbody>' + logsRows + '</tbody></table></div>' +
    '</div>';
  }

  function bindActivityEvents(host, onResumeDraft, onNewPv) {
    var np = $('op-act-new-pv');
    if (np) np.onclick = function () { if (onNewPv) onNewPv(); };
    var wd = $('op-act-wipe-drafts');
    if (wd) wd.onclick = function () { saveDrafts([]); uiToast('🗑️ Toate ciornele locale au fost șterse.', 'ok'); if (window.OperativeModule) OperativeModule.render(); };
    host.querySelectorAll('[data-resume-draft]').forEach(function (b) {
      b.onclick = function () {
        var d = loadDrafts().find(function (x) { return x.id === b.dataset.resumeDraft; });
        if (d && onResumeDraft) onResumeDraft(d);
      };
    });
    host.querySelectorAll('[data-toggle-draft]').forEach(function (b) {
      b.onclick = function () {
        var arr = loadDrafts();
        var d = arr.find(function (x) { return x.id === b.dataset.toggleDraft; });
        if (d) { d.status = d.status === 'finalizat' ? 'in_lucru' : 'finalizat'; saveDrafts(arr); }
        if (window.OperativeModule) OperativeModule.render();
      };
    });
    host.querySelectorAll('[data-del-draft]').forEach(function (b) {
      b.onclick = function () {
        saveDrafts(loadDrafts().filter(function (x) { return x.id !== b.dataset.delDraft; }));
        if (window.OperativeModule) OperativeModule.render();
      };
    });
    host.querySelectorAll('[data-del-log]').forEach(function (b) {
      b.onclick = function () {
        saveLog(loadLog().filter(function (x) { return x.id !== b.dataset.delLog; }));
        if (window.OperativeModule) OperativeModule.render();
      };
    });
    var cp = $('op-act-copy-log');
    if (cp) cp.onclick = function () {
      var logs = loadLog();
      var txt = 'RAPORT ACTIVITATE OPERATIVĂ (anonimizat)\n' +
        logs.map(function (x, i) { return (i + 1) + '. ' + x.date + ' | ' + String(x.model).toUpperCase() + ' | ' + x.laws + ' | ' + x.sanction + (x.totalFine ? (' ' + x.totalFine + ' lei') : ''); }).join('\n');
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { uiToast('📋 Raportul de activitate a fost copiat!', 'ok'); });
    };
  }

  window.OperativeActivity = {
    loadDrafts: loadDrafts,
    savePvDraft: savePvDraft,
    logActivityAnon: logActivityAnon,
    isGuideHidden: isGuideHidden,
    setGuideHidden: setGuideHidden,
    renderQuickGuideBanner: renderQuickGuideBanner,
    openArticleModal: openArticleModal,
    renderTipizateTabHtml: renderTipizateTabHtml,
    bindTipizateEvents: bindTipizateEvents,
    renderActivityTabHtml: renderActivityTabHtml,
    bindActivityEvents: bindActivityEvents
  };
})();
