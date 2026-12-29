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

  /* ---------- Stocare locală ciorne & jurnal anonimizat (strict pe dispozitiv) ---------- */
  function scoped(key){
    return typeof currentUser!=='undefined' && currentUser?.id && !currentUser._p ? key+':'+currentUser.id : key;
  }
  function loadDrafts() {
    try { return JSON.parse(localStorage.getItem(scoped(DRAFTS_KEY)) || '[]') || []; } catch (e) { return []; }
  }
  function saveDrafts(arr) {
    try {
      localStorage.setItem(scoped(DRAFTS_KEY), JSON.stringify(arr));
      return true;
    } catch (e) {
      if (typeof uiToast === 'function') uiToast('Nu am putut salva ciornele. Verifică spațiul disponibil și accesul la stocarea locală.', 'err');
      return false;
    }
  }
  function loadLog() {
    try { return JSON.parse(localStorage.getItem(scoped(LOG_KEY)) || '[]') || []; } catch (e) { return []; }
  }
  function saveLog(arr) {
    try { localStorage.setItem(scoped(LOG_KEY), JSON.stringify((arr || []).slice(0, 200))); } catch (e) {}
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
      model: clone.model || 'igpf',
      seriesNr: ((clone.series || '') + ' ' + (clone.number || '')).trim() || 'Fără nr.',
      personLabel: clone.fullName ? (clone.fullName.slice(0, 24) + (clone.fullName.length > 24 ? '…' : '')) : 'Contravenient necompletat',
      itemsCount: (clone.items || []).length,
      totalFine: totObj ? (totObj.totalFine || 0) : 0,
      hasWarning: (clone.items || []).some(function (x) { return x.mode === 'avertisment'; }),
      pv: clone
    };
    var idx = drafts.findIndex(function (d) { return d.id === id; });
    if (idx < 0 && drafts.length >= 30) {
      uiToast('Ai 30 de ciorne. Eliberează un loc în Ciorne și istoric înainte de a salva.', 'err');
      return null;
    }
    if (idx >= 0) drafts.splice(idx,1);
    drafts.unshift(entry);
    if (!saveDrafts(drafts)) return null;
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
      model: pvObj.model || 'igpf',
      laws: laws.length ? laws.join('; ') : 'PV fără articole',
      itemsCount: (pvObj.items || []).length,
      sanction: hasFine ? ((pvObj.items || []).some(x=>x.mode === 'avertisment') ? 'Amendă și avertisment' : 'Amendă') : (pvObj.items.length ? 'Avertisment' : 'Fără sancțiune'),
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
    try { return localStorage.getItem(GUIDE_DISMISSED_KEY) === '1'; } catch (e) { return false; }
  }
  function setGuideHidden(v) {
    try { localStorage.setItem(GUIDE_DISMISSED_KEY, v ? '1' : '0'); } catch (e) {}
  }
  function renderQuickGuideBanner() {
    if (isGuideHidden()) return '';
    var steps = (L().QUICK_GUIDE || []).map(function (g) {
      return '<div class="op-qg-item">' +
        '<div class="op-qg-num">' + g.icon + '</div>' +
        '<div><b>' + esc(g.step + '. ' + g.title) + '</b><p>' + esc(g.desc) + '</p></div>' +
      '</div>';
    }).join('');
    return '<div class="op-qg-box" id="op-qg-box">' +
      '<div class="op-qg-head">' +
        '<b>📖 Ghid rapid operativ — cum folosești eficient modulul</b>' +
        '<button type="button" class="mini-btn" id="op-qg-hide">✕ Ascunde ghidul</button>' +
      '</div>' +
      '<div class="op-qg-grid">' + steps + '</div>' +
    '</div>';
  }

  /* ---------- 2. Fișă detaliată articol (Modal intuitiv stil JAC) ---------- */
  function openArticleModal(offense, pvVal, onAddPv, onAddOpen) {
    if (!offense) return;
    var modal = $('op-art-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'op-art-modal';
      modal.className = 'modal-overlay';
      modal.onclick = function (e) { if (e.target === modal) $('op-art-close').click(); };
      document.body.appendChild(modal);
    }
    var minL = offense.pointsMin ? (offense.pointsMin * pvVal) : (offense.minLei || 0);
    var maxL = offense.pointsMax ? (offense.pointsMax * pvVal) : (offense.maxLei || 0);
    var applied = !!offense.halfBasis || /^Legea (?:nr\. )?61\/1991/.test(offense.law) && !/pct\.\s*6\b/.test(offense.prevArt);
    var halfL = (offense.halfIn15Days && minL > 0) ? (minL / 2) : 0;

    var badge = offense.isCrimeAlert
      ? '<span class="op-art-badge crime">INFRACȚIUNE · SESIZARE PENALĂ</span>'
      : (offense.isGuideNote
        ? '<span class="op-art-badge guide">Orientare · fără amendă automată</span>'
        : '<span class="op-art-badge contra">CONTRAVENȚIE</span>');

    var fmtLei = function (n) {
      if (!isFinite(n)) return '—';
      return Number(n).toLocaleString('ro-RO', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
    };
    var kpis = '';
    if (!offense.isCrimeAlert && !offense.isGuideNote) {
      kpis =
        '<div class="op-minor-bar" role="group" aria-label="Vârsta contravenientului (art. 11 OG 2/2001)">' +
          '<span class="op-minor-lbl">Contravenient</span>' +
          '<div class="op-minor-seg">' +
            '<button type="button" class="on" data-age="major">Major 18+</button>' +
            '<button type="button" data-age="minor14">Minor 14–18</button>' +
            '<button type="button" data-age="sub14">Sub 14 ani</button>' +
          '</div>' +
        '</div>' +
        '<div class="op-art-kpis" id="op-art-kpis">' +
          '<div class="op-akpi"><span id="op-akpi-base-lbl">Cuantum amendă</span><b id="op-akpi-base-val">' + esc(offense.pointsMin ? (offense.pointsMin + '–' + offense.pointsMax + ' pct. (' + fmtLei(minL) + '–' + fmtLei(maxL) + ' lei)') : (fmtLei(minL) + '–' + fmtLei(maxL) + ' lei')) + '</b></div>' +
          '<div class="op-akpi ok"><span id="op-akpi-half-lbl">Plată redusă în 15 zile</span><b id="op-akpi-half-val">' + (applied && offense.halfIn15Days ? '½ din suma aplicată' : halfL ? (offense.pjMin ? 'PF '+fmtLei(halfL)+' lei · PJ '+fmtLei(offense.pjMin/2)+' lei' : fmtLei(halfL) + ' lei') : 'Nu se calculează') + '</b></div>' +
          (offense.penalPoints ? '<div class="op-akpi"><span>Puncte penalizare</span><b>' + offense.penalPoints + ' pct.</b></div>' : '') +
        '</div>' +
        '<div id="op-age-note" class="op-age-note" hidden></div>';
    }

    modal.innerHTML =
      '<div class="modal-card op-art-card">' +
        '<div class="modal-header">' +
          '<div>' + badge + '<h2 style="margin:6px 0 0;font-size:17px">' + esc(offense.law) + ' · ' + esc(offense.prevArt) + '</h2></div>' +
          '<button type="button" class="modal-close" id="op-art-close" aria-label="Închide">✕</button>' +
        '</div>' +
        '<h3 class="op-art-title">' + esc(offense.title) + '</h3>' +
        (offense.edition ? '<p class="hint">'+esc(offense.edition)+'</p>':'')+
        (offense.reviewNote && offense.reviewNote!==offense.edition ? '<p class="hint">'+esc(offense.reviewNote)+'</p>' : '') +
        kpis +
        (offense.pjMin ? '<p class="op-pj-line">Persoană juridică · <b>'+fmtLei(offense.pjMin)+'–'+fmtLei(offense.pjMax)+' lei</b></p>' : '') +
        (offense.isGuideNote || offense.isCrimeAlert ? '<p>'+esc(offense.sancArt||'')+'</p>' : '<p class="article-sanction">Faptă prevăzută de <strong>'+esc(offense.prevArt)+'</strong>'+(/ din Regulamentul/.test(offense.prevArt)?'':' din '+esc(offense.law))+'<br>Sancționată de <strong>' + esc(offense.sancArt) + '</strong> din '+esc(offense.law)+'</p>') +
        '<button type="button" class="mini-btn law-local" data-sector-case="'+esc(offense.id)+'">Citește articolele aplicabile · offline</button>'+
        '<details class="op-options"'+ (offense.isGuideNote || offense.isCrimeAlert ? ' open' : '') + '><summary>Condiții de aplicare</summary>' +
          '<p>' + esc(offense.legalSummary || offense.classification) + '</p>' +
          '<p>' + esc(offense.reviewFlow || '') + '</p>' +
        '</details>' +
        [...(offense.variants||[]).map(([label,art,description])=>[label,art+' · '+description]),...(offense.guidance||[])]
          .map(([label,body])=>'<details class="op-options"><summary>'+esc(label)+'</summary><p>'+esc(body)+'</p></details>').join('')+
        '<details class="op-options"><summary>Pași în teren</summary>' +
          (offense.facts?'<ol>'+offense.facts.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ol>':'')+
          '<p>' + esc(offense.fieldGuide || 'Verifică competența, consemnează exact locul, data și fapta concretă.') + '</p>' +
        '</details>' +
        (offense.competenceConst || offense.complementary ?
          '<details class="op-options"><summary>Competență, minori și măsuri</summary><div class="op-det-grid">'+
          [['Cine poate constata',offense.competenceConst],['Cine aplică sancțiunea',offense.competenceApply],
           ['Contravenient minor',offense.minorRule],['Măsuri complementare și documente',[offense.complementary,offense.retainsDoc,offense.dovada].filter(Boolean).join(' · ')]]
          .filter(([,value])=>value).map(([label,value])=>'<div><b>'+label+'</b>'+esc(value)+'</div>').join('')+
          '</div></details>' : '')+
        '<div class="row wrap-row" style="margin-top:12px;gap:8px;justify-content:space-between;align-items:center">' +
          '<div class="row wrap-row" style="gap:6px">' +
            ((!offense.isCrimeAlert && !offense.isGuideNote && window.OperativeModule?.allowed?.('menus','pv')!==false)
              ? '<button type="button" class="mini-btn" id="op-art-add">Adaugă și rămâi aici</button>' +
                '<button type="button" class="mini-btn primary" id="op-art-open">Deschide PV</button>'
              : (offense.isCrimeAlert ? '<span class="op-crime-note">Verifică sesizarea penală și condițiile de flagranță separat.</span>' : '')) +
          '</div>' +
          '<details class="op-options op-source-list"><summary>Surse oficiale</summary>'+
            '<a href="'+esc(offense.lawUrl)+'" target="_blank" rel="noopener">'+esc(offense.law)+' · Portalul Legislativ ↗</a>'+
            (offense.defaultModel==='rutiera'?'<a href="legislatie/omai125pv.html" target="_blank" rel="noopener">Ordin MAI 125/2018 · formulare PV offline</a>':'')+
            (offense.evidenceUrl ? '<a href="'+esc(offense.evidenceUrl)+'" target="_blank" rel="noopener">'+esc(new URL(offense.evidenceUrl).hostname)+' · document suplimentar ↗</a>' : '')+
            (offense.additionalSources||[]).map(([url,title])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(title)+' ↗</a>').join('')+
            '<p class="hint">Verifică forma în vigoare la data faptei. Documentele suplimentare pot acoperi doar o parte din act.</p>'+
          '</details>'+
        '</div>' +
      '</div>';

    modal.style.display = 'flex';
    var card = modal.querySelector('.op-art-card');
    card.querySelector('.op-art-title').after(card.lastElementChild);
    const decision=card.querySelector('.article-sanction');
    if(decision)decision.after(card.querySelector('.law-local'),card.querySelector('.op-source-list'));
    card.querySelectorAll('.op-minor-seg [data-age]').forEach(function (btn) {
      btn.onclick = function () {
        var mode = btn.dataset.age;
        card.querySelectorAll('.op-minor-seg [data-age]').forEach(function (b) { b.classList.toggle('on', b === btn); });
        var baseLbl = card.querySelector('#op-akpi-base-lbl'), baseVal = card.querySelector('#op-akpi-base-val');
        var halfVal = card.querySelector('#op-akpi-half-val'), noteEl = card.querySelector('#op-age-note');
        if (!baseVal || !halfVal || !noteEl) return;
        if (mode === 'sub14') {
          baseLbl.textContent = 'Răspundere contravențională';
          baseVal.textContent = 'Nu răspunde (sub 14 ani)';
          halfVal.textContent = 'Nu se aplică amendă';
          noteEl.hidden = false;
          noteEl.textContent = 'Art. 11 alin. (2) OG nr. 2/2001: minorul sub 14 ani nu răspunde contravențional. Verifică răspunderea părinților / reprezentantului legal în actul special.';
        } else if (mode === 'minor14') {
          var mMin = minL / 2, mMax = maxL / 2, mHalf = mMin / 2;
          baseLbl.textContent = 'Amendă minor 14–18 ani (½)';
          baseVal.textContent = minL > 0 ? (fmtLei(mMin) + '–' + fmtLei(mMax) + ' lei') : 'Vezi regula specială';
          halfVal.textContent = applied && offense.halfIn15Days ? '½ din suma aplicată' : (offense.halfIn15Days && mMin > 0 ? (fmtLei(mHalf) + ' lei') : 'Nu se calculează');
          noteEl.hidden = false;
          noteEl.textContent = 'Art. 11 alin. (3) OG nr. 2/2001: pentru minorii de 14–18 ani, minimul și maximul amenzii se reduc la jumătate. Sub 16 ani nu se poate aplica sancțiunea muncii în folosul comunității (alin. 4).';
        } else {
          baseLbl.textContent = 'Cuantum amendă';
          baseVal.textContent = offense.pointsMin ? (offense.pointsMin + '–' + offense.pointsMax + ' pct. (' + fmtLei(minL) + '–' + fmtLei(maxL) + ' lei)') : (fmtLei(minL) + '–' + fmtLei(maxL) + ' lei');
          halfVal.textContent = applied && offense.halfIn15Days ? '½ din suma aplicată' : halfL ? (offense.pjMin ? 'PF ' + fmtLei(halfL) + ' lei · PJ ' + fmtLei(offense.pjMin / 2) + ' lei' : fmtLei(halfL) + ' lei') : 'Nu se calculează';
          noteEl.hidden = true;
        }
      };
    });
    card.scrollTop = 0;
    $('op-art-close').onclick = function () {
      modal.style.display = 'none';
      if(history.state?.articleId) history.back();
    };
    var ba = $('op-art-add');
    if (ba) ba.onclick = function () { modal.style.display = 'none'; if(history.state?.articleId){const {articleId,...page}=history.state;history.replaceState(page,'',location.href);} if (onAddPv) onAddPv(offense.id); };
    var bo = $('op-art-open');
    if (bo) bo.onclick = function () { modal.style.display = 'none'; if (onAddOpen) onAddOpen(offense.id); };
  }

  /* ---------- 3. Sub-fila „📑 Tipizate & Modele (Completate / Albe)” ---------- */
  function renderTipizateTabHtml() {
    var list = (L().TIPIZATE || []).filter(function (t) {
      if(t.kind==='pv'&&window.OperativeModule?.allowsModel&&!OperativeModule.allowsModel(t.pvModel))return false;
      if (uiState.tplFilter === 'all') return true;
      return t.kind === uiState.tplFilter;
    });
    var filterBar =
      '<div class="op-tpl-bar">' +
        '<div class="row wrap-row" style="gap:6px">' +
          [['all', 'Toate'], ['pv', 'Procese-verbale'], ['anexa', 'Acte și anexe']].map(function (f) {
            return '<button type="button" class="mini-btn' + (uiState.tplFilter === f[0] ? ' primary' : '') + '" data-tpl-filt="' + f[0] + '">' + f[1] + '</button>';
          }).join('') +
        '</div>' +
        '<div class="seg" id="op-tpl-mode">' +
          '<button type="button" class="' + (uiState.tplMode === 'filled' ? 'on' : '') + '" data-tpl-mode="filled">Exemple completate</button>' +
          '<button type="button" class="' + (uiState.tplMode === 'blank' ? 'on' : '') + '" data-tpl-mode="blank">Formulare goale</button>' +
        '</div>' +
      '</div>';

    var cards = list.map(function (t) {
      if (t.kind === 'pv') {
        var sp = t.samplePv || {};
        var isBlank = uiState.tplMode === 'blank';
        return '<article class="op-tpl-card">' +
          '<div class="op-tpl-head">' +
            '<span class="op-tpl-ico">' + t.icon + '</span>' +
            '<div>' +
              '<span class="op-law-tag">' + (isBlank ? 'Formular gol · 3 exemplare' : 'Exemplu fictiv · 3 exemplare') + '</span>' +
              '<h4>' + esc(t.title) + '</h4>' +
              '<p class="hint" style="margin:3px 0 0">' + esc(t.subtitle) + '</p>' +
            '</div>' +
          '</div>' +
          (!isBlank
            ? '<div class="op-tpl-preview"><b>Exemplu inclus:</b> Seria ' + esc(sp.series) + ' nr. ' + esc(sp.number) + ' · ' + esc(sp.agentUnit) + ' · ' + esc(sp.fullName) + ' · Loc: ' + esc(sp.actPlace) + '</div>'
            : '<div class="op-tpl-preview">Vezi fiecare exemplar înainte să începi. Previzualizarea nu modifică ciorna curentă.</div>') +
          '<div class="row wrap-row" style="gap:6px">' +
            '<button type="button" class="mini-btn" data-preview-form="'+esc(t.id)+'">Vezi formularul alb</button>'+
            '<button type="button" class="mini-btn primary" data-load-pv-tpl="' + esc(t.id) + '" data-blank="' + (isBlank ? '1' : '0') + '">' +
              (isBlank ? 'Completează acest model' : 'Deschide exemplul') +
            '</button>' +
            (!isBlank ? '<button type="button" class="mini-btn" data-load-pv-tpl="' + esc(t.id) + '" data-blank="1">Începe fără exemplu</button>' : '<button type="button" class="mini-btn" data-load-pv-tpl="' + esc(t.id) + '" data-blank="0">Vezi exemplul completat</button>') +
          '</div>' +
        '</article>';
      }
      var txt = uiState.tplMode === 'blank' ? t.blankText : t.filledText;
      var expanded = uiState.openAnexaId === t.id;
      return '<article class="op-tpl-card anexa">' +
        '<div class="op-tpl-head">' +
          '<span class="op-tpl-ico">' + t.icon + '</span>' +
          '<div>' +
            '<span class="op-law-tag">' + (uiState.tplMode === 'blank' ? '⬜ TIPIZAT ALB · PRINTABIL A4' : '✍️ MODEL COMPLETAT FICTIV · A4') + '</span>' +
            '<h4>' + esc(t.title) + '</h4>' +
            '<p class="hint" style="margin:3px 0 0">' + esc(t.subtitle) + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="row wrap-row" style="gap:6px">' +
          '<button type="button" class="mini-btn primary" data-toggle-anexa="' + esc(t.id) + '">' + (expanded ? '▾ Ascunde previzualizarea' : '👁️ Previzualizează tipizatul') + '</button>' +
          '<button type="button" class="mini-btn" data-print-anexa="' + esc(t.id) + '">🖨️ Printează A4</button>' +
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
    var drafts = loadDrafts().filter(d=>window.OperativeModule?.availableDraft?.(d)!==false);
    var logs = loadLog();
    var totalFines = logs.reduce(function (s, x) { return s + (Number(x.totalFine) || 0); }, 0);
    var warnsCount = logs.filter(function (x) { return x.sanction === 'Avertisment'; }).length;
    var finesCount = logs.filter(function (x) { return x.sanction === 'Amendă'; }).length;

    var finished=drafts.filter(d=>d.status==='finalizat');
    drafts=drafts.filter(d=>d.status!=='finalizat');
    var draftsHtml = drafts.length ? drafts.map(function (d) {
      return '<div class="op-draft-card">' +
        '<div class="op-draft-top">' +
          '<div>' +
            '<span class="op-st-pill ' + (d.status === 'finalizat' ? 'approved' : 'pending') + '">' + (d.status === 'finalizat' ? '✓ Finalizat' : 'În lucru') + '</span> ' +
            '<b>'+esc(d.model.toUpperCase())+' · PV ' + esc(d.seriesNr) + '</b> · ' + esc(d.personLabel) +
          '</div>' +
          '<span>Pasul '+Number(d.pv._step||1)+' · '+Number(d.pv._progress||0)+'% <progress max="100" value="'+Number(d.pv._progress||0)+'"></progress></span><small class="hint" style="margin:0">' + esc(fmtDateShort(d.updatedAt)) + '</small>' +
        '</div>' +
        '<div class="hint" style="margin:0">' + (d.pv?.items?.[0]?.title?esc(d.pv.items[0].title)+' · ':'') + d.itemsCount + (d.itemsCount === 1 ? ' faptă' : ' fapte') + ' · Total: <b>' + (d.totalFine ? (d.totalFine + ' lei') : 'Avertisment / 0 lei') + '</b></div>' +
        '<div class="row wrap-row" style="gap:6px">' +
          '<button type="button" class="mini-btn primary" data-resume-draft="' + esc(d.id) + '">▶ Deschide în Asistentul PV</button>' +
          '<button type="button" class="mini-btn" data-toggle-draft="' + esc(d.id) + '">' + (d.status === 'finalizat' ? '↩ Mută în lucru' : '✓ Marchează finalizat') + '</button>' +
          '<button type="button" class="mini-btn danger" data-del-draft="' + esc(d.id) + '">🗑 Șterge</button>' +
        '</div>' +
      '</div>';
    }).join('') : '<p class="hint" style="margin:0">Nu ai ciorne. Folosește „PV nou” ca să începi un document.</p>';

    var logsRows = logs.length ? logs.slice(0, 30).map(function (x) {
      return '<tr>' +
        '<td data-label="Data">' + esc(x.date) + '</td>' +
        '<td data-label="Structura">' + esc(String(x.model || '').toUpperCase()) + '</td>' +
        '<td data-label="Temei legal">' + esc(x.laws) + '</td>' +
        '<td data-label="Sancțiune"><span class="op-st-pill ' + (x.sanction === 'Amendă' ? 'pending' : 'approved') + '">' + esc(x.sanction) + '</span></td>' +
        '<td data-label="Cuantum"><b>' + (x.totalFine ? (x.totalFine + ' lei') : '—') + '</b></td>' +
        '<td data-label="Acțiune"><button type="button" class="mini-btn danger" data-del-log="' + esc(x.id) + '" title="Șterge intrarea">✕</button></td>' +
      '</tr>';
    }).join('') : '<tr><td colspan="6" class="hint">Nu există încă intrări în jurnalul de activitate. Când finalizezi un PV în Pasul 5, îl poți înregistra anonimizat (fără nume/CNP) aici.</td></tr>';

    return '<div class="op-wiz-card">' +
      '<div class="row wrap-row" style="justify-content:space-between;align-items:center">' +
        '<h3>Ciorne pe acest dispozitiv</h3>' +
        '<div class="row wrap-row" style="gap:6px">' +
          '<button type="button" class="mini-btn primary" id="op-act-new-pv">＋ PV nou</button>' +
          (drafts.length || finished.length ? '<button type="button" class="mini-btn danger" id="op-act-wipe-drafts">Șterge toate ciornele</button>' : '') +
        '</div>' +
      '</div>' +
      '<p class="hint" style="margin:0">Ciornele se păstrează local. Șterge documentele cu date personale când nu mai sunt necesare.</p>' +
      '<div class="op-draft-list">' + draftsHtml + '</div><details><summary>Finalizate ('+finished.length+')</summary>'+finished.map(d=>'<p>'+esc(d.seriesNr)+' · '+esc(d.model)+' <button class="mini-btn" data-toggle-draft="'+esc(d.id)+'">Redeschide</button> <button class="mini-btn" data-del-draft="'+esc(d.id)+'">Șterge</button></p>').join('')+'</details>' +
    '</div>' +
    '<div class="op-wiz-card">' +
      '<div class="row wrap-row" style="justify-content:space-between;align-items:center">' +
        '<h3>Jurnal de activitate</h3>' +
        (logs.length ? '<button type="button" class="mini-btn" id="op-act-copy-log">Copiază raportul</button>' : '') +
      '</div>' +
      '<div class="ys-kpis">' +
        '<div class="ys-box"><span>Total PV-uri înregistrate</span><b>' + logs.length + '</b></div>' +
        '<div class="ys-box"><span>Avertismente</span><b>' + warnsCount + '</b></div>' +
        '<div class="ys-box"><span>Amenzi aplicate</span><b>' + finesCount + '</b></div>' +
        '<div class="ys-box pos"><span>Valoare totală amenzi</span><b>' + totalFines + ' lei</b></div>' +
      '</div>' +
      '<div style="overflow-x:auto"><table class="ys-tbl activity-history"><thead><tr><th>Data</th><th>Armă</th><th>Temei legal</th><th>Sancțiune</th><th>Cuantum</th><th></th></tr></thead><tbody>' + logsRows + '</tbody></table></div>' +
    '</div>';
  }

  function bindActivityEvents(host, onResumeDraft, onNewPv) {
    var np = $('op-act-new-pv');
    if (np) np.onclick = function () { if (onNewPv) onNewPv(); };
    var wd = $('op-act-wipe-drafts');
    if (wd) wd.onclick = function () { if (!confirm('Ștergi definitiv toate ciornele locale?') || !saveDrafts(loadDrafts().filter(d=>window.OperativeModule?.availableDraft?.(d)===false))) return; OperativeModule.detachDraft(); uiToast('🗑️ Toate ciornele locale au fost șterse.', 'ok'); if (window.OperativeModule) OperativeModule.render(); };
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
        if(d){
          if(d.status!=='finalizat'){
            var issues=OperativeModule.checkDraft(d);
            if(issues[0]?.blocking){
              uiToast(issues[0].message,'err');
              d.pv._step=issues[0].step; onResumeDraft(d);
              document.querySelector(issues[0].target)?.focus();return;
            }
            if(issues.length && !confirm(issues.map(x=>'Pasul '+x.step+' · '+x.message).join('\n')+'\nFinalizezi cu verificări restante? Anulează pentru corectare.')){
              d.pv._step=issues[0].step; onResumeDraft(d);
              document.querySelector(issues[0].target)?.focus();return;
            }
          }
          d.status=d.status==='finalizat'?'in_lucru':'finalizat';
          if(saveDrafts(arr)) OperativeModule.detachDraft(d.id);
        }
        if (window.OperativeModule) OperativeModule.render();
      };
    });
    host.querySelectorAll('[data-del-draft]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm('Ștergi această ciornă de pe dispozitiv?')) return;
        if(saveDrafts(loadDrafts().filter(x=>x.id!==b.dataset.delDraft))) OperativeModule.detachDraft(b.dataset.delDraft);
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
    deleteDraft: id=>saveDrafts(loadDrafts().filter(d=>d.id!==id)),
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
