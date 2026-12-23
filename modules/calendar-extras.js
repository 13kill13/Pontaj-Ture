/* Pontaj Ture — Extra funcții utile pentru toți utilizatorii:
   1) Indicator „Următoarea tură” cu numărătoare inversă
   2) Filtru „Zile libere comune” la compararea a 2 calendare
   3) Generator automat de Cereri & Rapoarte (CO/COS, Recuperare R/X, Centralizator ore/SDSL) */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var commonFreeActive = false;

  /* ---------- 1. Indicator „Următoarea tură” cu numărătoare inversă ---------- */
  function parseStartDate(y, m, d, ty) {
    var st = (ty && ty.clock && ty.clock.start) || (ty && ty.id === 'N' ? '19:00' : '07:00');
    var p = String(st).split(':').map(Number);
    return new Date(y, m, d, isFinite(p[0]) ? p[0] : 7, isFinite(p[1]) ? p[1] : 0, 0, 0);
  }
  function findNextShift(c) {
    if (!c || !c.assignments) return null;
    var now = new Date();
    var best = null;
    for (var off = -1; off <= 365; off++) {
      var dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + off);
      var k = key(dt.getFullYear(), dt.getMonth(), dt.getDate());
      var ids = c.assignments[k] || [];
      if (!ids.length) continue;
      var types = ids.map(function (id) { return typeById(c, id); }).filter(Boolean);
      // Ignorăm zilele anulate cu X/R sau doar repaus L
      var hasCancel = types.some(function (t) {
        var r = typeof shiftRole === 'function' ? shiftRole(t) : t.role;
        return r === 'free' || r === 'recup';
      });
      if (hasCancel) continue;
      var workList = types.filter(function (t) {
        var r = typeof shiftRole === 'function' ? shiftRole(t) : t.role;
        return r === 'work' && !t.blank && (Number(t.hours) > 0 || (t.clock && t.clock.start));
      });
      for(var work of workList){
        var startAt=parseStartDate(dt.getFullYear(), dt.getMonth(), dt.getDate(), work);
        var endAt=new Date(+startAt+Number(work.hours||0)*3600000);
        if(work.clock?.end){
          var [hour,min]=work.clock.end.split(':').map(Number);
          endAt=new Date(+startAt);
          endAt.setHours(hour,min||0,0,0);
          if(endAt<=startAt) endAt.setDate(endAt.getDate()+1);
        }
        if(endAt<=now || !isFinite(+endAt)) continue;
        var active=startAt<=now;
        if(!best || (active && !best.active) || (active===best.active && startAt<best.startAt))
          best={date:dt,startAt,endAt,active,type:work,off};
      }
      if(best) break;
    }
    return best;
  }
  function fmtCountdown(ms) {
    var mins = Math.max(0, Math.round(ms / 60000));
    var days = Math.floor(mins / 1440);
    var hrs = Math.floor((mins % 1440) / 60);
    var m = mins % 60;
    if (days >= 2) return 'peste ' + days + ' zile' + (hrs ? ' și ' + hrs + 'h' : '');
    if (days === 1) return 'peste 1 zi' + (hrs ? ' și ' + hrs + 'h' : '');
    if (hrs > 0) return 'peste ' + hrs + 'h' + (m ? ' ' + m + 'm' : '');
    return 'peste ' + m + ' min';
  }
  function renderNextShiftPill() {
    var host = $('next-shift-pill');
    if (!host || typeof cal !== 'function') return;
    var c = cal();
    var next = findNextShift(c);
    window.PontajWorkspace?.agenda(next);
    if (!next) {
      host.style.display = 'none';
      host.innerHTML = '';
      return;
    }
    var dayWord = next.off === 0 ? 'Azi' : (next.off === 1 ? 'Mâine' : next.date.toLocaleDateString('ro-RO', { weekday: 'short', day: 'numeric', month: 'short' }));
    var clk = next.type.clock && next.type.clock.start ? (' (' + next.type.clock.start + (next.type.clock.end ? '–' + next.type.clock.end : '') + ')') : '';
    var left=(next.active?next.endAt:next.startAt)-Date.now();
    var diff=fmtCountdown(left);
    var duration=next.active?next.endAt-next.startAt:86400000;
    var pct=Math.min(100,Math.max(0,100-100*left/duration));
    host.style.display = 'flex';
    if(window.PontajWorkspace){
      host.textContent=next.active?'Timp rămas · '+diff:'Începe '+diff;
      host.title=dayWord+' · '+(next.type.code||next.type.name)+clk;
      const progress=document.createElement('progress');
      progress.max=100;progress.value=pct;
      progress.setAttribute('aria-label',next.active?'Progres tură':'Ultimele 24 de ore înainte de tură');
      host.append(progress);
      return;
    }
    host.innerHTML =
      '<span class="nsp-dot"></span>' +
      '<span>'+ (next.active?'Din tură mai rămân ':'Următoarea tură în ') + '<b>'+esc(diff)+'</b> · ' + esc(dayWord) + ' · ' + esc(next.type.code || next.type.name) + esc(clk) + '</span><progress max="100" value="'+pct+'" aria-label="'+(next.active?'Progres tură':'Ultimele 24 de ore înainte de tură')+'"></progress>';
  }

  /* ---------- 2. Zile libere comune la compararea a 2 calendare ---------- */
  function isDayFreeIn(c, y, m, d) {
    if (!c) return true;
    var k = key(y, m, d);
    var ids = c.assignments[k] || [];
    if (!ids.length) return true;
    var types = ids.map(function (id) { return typeById(c, id); }).filter(Boolean);
    var hasCancel = types.some(function (t) {
      var r = typeof shiftRole === 'function' ? shiftRole(t) : t.role;
      return r === 'free' || r === 'recup';
    });
    if (hasCancel) return true;
    var hasWork = types.some(function (t) {
      var r = typeof shiftRole === 'function' ? shiftRole(t) : t.role;
      return r === 'work' && !t.blank && Number(t.hours) > 0;
    });
    return !hasWork;
  }
  function enhanceCompareBannerAndGrid() {
    var c = typeof cal === 'function' ? cal() : null;
    if (!c || c.view === 'year') return;
    var cmp = typeof compareCalendar === 'function' ? compareCalendar(c) : null;
    var banner = $('compare-banner');
    var grid = $('cal');
    if (!cmp || !banner || !grid) {
      commonFreeActive = false;
      return;
    }
    var y = c.year, m = c.month, dim = daysInMonth(y, m);
    var commonDays = [];
    for (var d = 1; d <= dim; d++) {
      if (isDayFreeIn(c, y, m, d) && isDayFreeIn(cmp, y, m, d)) commonDays.push(d);
    }
    var actWrap = banner.querySelector('.cmp-banner-actions');
    if (actWrap && !$('cmp-common-free-btn')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'cmp-common-free-btn';
      btn.className = 'mini-btn' + (commonFreeActive ? ' primary' : '');
      btn.title = 'Evidențiază zilele în care amândoi sunteți liberi';
      btn.textContent = 'Libere comune (' + commonDays.length + ')';
      btn.onclick = function () {
        commonFreeActive = !commonFreeActive;
        renderCalendar();
      };
      actWrap.insertBefore(btn, actWrap.firstChild);
    }
    if (commonFreeActive) {
      var set = {};
      commonDays.forEach(function (dd) { set[dd] = 1; });
      grid.querySelectorAll('.day[data-d]').forEach(function (cell) {
        var dd = Number(cell.dataset.d);
        if (set[dd]) {
          cell.classList.add('common-free');
          if (!cell.querySelector('.cf-pill')) {
            var sp = document.createElement('span');
            sp.className = 'cf-pill';
            sp.title = 'Zi liberă comună cu ' + cmp.name;
            sp.textContent = '✨ Liber';
            cell.appendChild(sp);
          }
        }
      });
    }
  }

  /* ---------- 3. Generator automat de Cereri & Rapoarte (CO/COS, Recuperare R/X, Centralizator) ---------- */
  var REQ_PREF_KEY = 'pt-req-profile-v1';
  function loadReqProfile() {
    try { return JSON.parse(localStorage.getItem(REQ_PREF_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveReqProfile(p) {
    try { localStorage.setItem(REQ_PREF_KEY, JSON.stringify(p)); } catch (e) {}
  }
  function collectMarkedDays(c, y, m, matcher) {
    var out = [], dim = daysInMonth(y, m);
    for (var d = 1; d <= dim; d++) {
      var k = key(y, m, d);
      var ids = c.assignments[k] || [];
      var types = ids.map(function (id) { return typeById(c, id); }).filter(Boolean);
      if (types.some(matcher)) {
        var dt = new Date(y, m, d);
        var isWe = dt.getDay() === 0 || dt.getDay() === 6;
        var isLeg = holidaysFor(y, m, d).some(function (h) { return h.cat === 'legal'; });
        out.push({ d: d, date: dt, isWorkday: !isWe && !isLeg, types: types });
      }
    }
    return out;
  }
  function fmtDateRo(dt) {
    return String(dt.getDate()).padStart(2, '0') + '.' + String(dt.getMonth() + 1).padStart(2, '0') + '.' + dt.getFullYear();
  }
  function groupRanges(items) {
    if (!items.length) return [];
    var ranges = [], start = items[0], prev = items[0];
    for (var i = 1; i < items.length; i++) {
      if (items[i].d === prev.d + 1) { prev = items[i]; }
      else { ranges.push([start, prev]); start = items[i]; prev = items[i]; }
    }
    ranges.push([start, prev]);
    return ranges;
  }
  function openRequestsModal(defaultTab) {
    var modal = $('requests-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'requests-modal';
      modal.className = 'modal-overlay';
      modal.innerHTML =
        '<div class="modal-card req-modal-card">' +
          '<div class="modal-header"><h2>📄 Generator Cereri & Rapoarte (completate din calendar)</h2><button type="button" class="modal-close" id="req-close" aria-label="Închide">✕</button></div>' +
          '<div class="cs-tabs" id="req-tabs" style="margin:-2px 0 10px;border-radius:12px">' +
            '<button type="button" class="cs-tab on" data-rtab="co">🏖 Cerere Concediu (CO / COS)</button>' +
            '<button type="button" class="cs-tab" data-rtab="recup">🔄 Cerere Recuperare / Timp liber</button>' +
            '<button type="button" class="cs-tab" data-rtab="sdsl">📊 Centralizator Ore & SDSL</button>' +
          '</div>' +
          '<div class="req-fields">' +
            '<label>Grad / Funcție & Nume prenume <input type="text" id="req-name" placeholder="ex. Ag. șef pr. Popescu Andrei" /></label>' +
            '<label>Unitate / Structură / Angajator <input type="text" id="req-unit" placeholder="ex. I.P.J. / S.P.F. / Spitalul …" /></label>' +
            '<label>Către (Șef / Director / Comandant) <input type="text" id="req-to" placeholder="ex. Domnului Șef al …" /></label>' +
            '<label>Telefon / Loc de plecare (opțional) <input type="text" id="req-contact" placeholder="ex. 07xx xxx xxx · domiciliu" /></label>' +
          '</div>' +
          '<div id="req-auto-info" class="hint" style="margin:6px 0"></div>' +
          '<textarea id="req-preview" class="req-preview" rows="13" aria-label="Text cerere"></textarea>' +
          '<div class="row wrap-row" style="margin-top:10px;gap:8px">' +
            '<button type="button" class="mini-btn primary" id="req-print">🖨️ Printează / Salvează PDF</button>' +
            '<button type="button" class="mini-btn" id="req-copy">📋 Copiază textul</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(modal);
      var closeM = function () { modal.style.display = 'none'; document.body.classList.remove('printing-req'); };
      modal.onclick = function (e) { if (e.target === modal) closeM(); };
      $('req-close').onclick = closeM;
    }

    var prof = loadReqProfile();
    $('req-name').value = prof.name || '';
    $('req-unit').value = prof.unit || '';
    $('req-to').value = prof.to || 'Domnului Șef / Director,';
    $('req-contact').value = prof.contact || '';

    var curTab = defaultTab || 'co';
    function rebuild() {
      var c = cal(), y = c.year, m = c.month;
      var p = {
        name: ($('req-name').value || '').trim(),
        unit: ($('req-unit').value || '').trim(),
        to: ($('req-to').value || '').trim(),
        contact: ($('req-contact').value || '').trim()
      };
      saveReqProfile(p);
      var nume = p.name || '............................................';
      var unit = p.unit || '............................................';
      var catre = p.to || 'Domnului Șef / Director,';
      var azi = fmtDateRo(new Date());
      var txt = '', info = '';

      if (curTab === 'co') {
        var coItems = collectMarkedDays(c, y, m, function (t) {
          var r = typeof shiftRole === 'function' ? shiftRole(t) : t.role;
          return r === 'co' || r === 'cos' || t.id === 'CO' || t.id === 'COS';
        });
        var workCount = coItems.filter(function (x) { return x.isWorkday; }).length;
        var hasCos = coItems.some(function (x) { return x.types.some(function (t) { return t.id === 'COS' || (typeof shiftRole === 'function' && shiftRole(t) === 'cos'); }); });
        var ranges = groupRanges(coItems);
        var perStr = ranges.length
          ? ranges.map(function (rg) { return rg[0].d === rg[1].d ? fmtDateRo(rg[0].date) : (fmtDateRo(rg[0].date) + ' – ' + fmtDateRo(rg[1].date)); }).join(', ')
          : ('__.' + String(m + 1).padStart(2, '0') + '.' + y + ' – __.' + String(m + 1).padStart(2, '0') + '.' + y);
        info = coItems.length
          ? ('✓ Am detectat automat ' + coItems.length + ' zile marcate cu CO/COS (' + workCount + ' zile lucrătoare) în ' + MONTHS_RO[m] + ' ' + y + '.')
          : ('ℹ Nu ai zile marcate cu CO/COS în ' + MONTHS_RO[m] + ' ' + y + ' — poți completa perioada manual mai jos sau marca întâi pe calendar.');
        txt =
          'A P R O B,\n' + catre + '\n\n' +
          '                    RAPORT / CERERE DE CONCEDIU DE ODIHNĂ\n\n' +
          '    Subsemnatul(a) ' + nume + ', încadrat(ă) în cadrul ' + unit + ',\n' +
          'vă rog să îmi aprobați efectuarea unui număr de ' + (workCount || '__') + ' zile lucrătoare din ' +
          (hasCos ? 'concediul de odihnă / concediul de odihnă suplimentar' : 'concediul de odihnă') +
          ' aferent anului ' + y + ', în perioada: ' + perStr + '.\n\n' +
          (p.contact ? ('    Date de contact pe perioada concediului: ' + p.contact + '.\n\n') : '') +
          '    Menționez că pe durata absenței, atribuțiile de serviciu sunt preluate conform planificării unității.\n\n' +
          '    Față de cele raportate, vă rog să dispuneți.\n\n' +
          'Data: ' + azi + '                                        Semnătura:\n' +
          '                                                    ________________________';
      } else if (curTab === 'recup') {
        var recItems = collectMarkedDays(c, y, m, function (t) {
          var r = typeof shiftRole === 'function' ? shiftRole(t) : t.role;
          return r === 'recup' || r === 'free' || t.id === 'R' || t.id === 'X';
        });
        var res = null; try { res = runEngine(c, y, m); } catch (e) {}
        var rcH = (res && res.vars && res.vars.RC) || 0;
        var tlH = (res && res.vars && res.vars.TL) || 0;
        var totalRec = Math.round((rcH + tlH) * 100) / 100;
        var recDates = recItems.length ? recItems.map(function (x) { return fmtDateRo(x.date); }).join(', ') : ('__.' + String(m + 1).padStart(2, '0') + '.' + y);
        info = recItems.length
          ? ('✓ Am detectat ' + recItems.length + ' zile marcate cu R / X (' + fmtHours(totalRec) + ' h) în ' + MONTHS_RO[m] + ' ' + y + '.')
          : ('ℹ Nu ai zile marcate cu R / X în ' + MONTHS_RO[m] + ' ' + y + ' — completează manual data dorită mai jos.');
        txt =
          'A P R O B,\n' + catre + '\n\n' +
          '              RAPORT / CERERE DE TIMP LIBER COMPENSATOR (RECUPERARE)\n\n' +
          '    Subsemnatul(a) ' + nume + ', încadrat(ă) în cadrul ' + unit + ',\n' +
          'vă rog să îmi aprobați acordarea de timp liber corespunzător (recuperare) pentru orele lucrate suplimentar / în zilele de repaus și sărbători legale,\n' +
          'în data / datele de: ' + recDates + (totalRec > 0 ? (' (total ' + fmtHours(totalRec) + ' ore)') : '') + '.\n\n' +
          '    Temei orientativ: Codul Muncii art. 122 / Legea 153/2017 / ordinele aplicabile unității.\n\n' +
          'Data: ' + azi + '                                        Semnătura:\n' +
          '                                                    ________________________';
      } else {
        var res2 = null; try { res2 = runEngine(c, y, m); } catch (e) {}
        var sd = typeof computeSdslDetail === 'function' ? computeSdslDetail(c, y, m) : { total: 0, weekend: 0, legal: 0 };
        var norma = (res2 && res2.vars && res2.vars.Norma) || getNorma(y, m);
        var pont = (res2 && res2.vars && res2.vars.ORE_PONTATE) || 0;
        var sold = (res2 && res2.vars && res2.vars.S != null) ? res2.vars.S : Math.round((pont - norma) * 100) / 100;
        var nightH = (res2 && res2.vars && res2.vars.ORE_NOAPTE) || 0;
        info = '✓ Centralizator generat automat din pontajul lunii ' + MONTHS_RO[m] + ' ' + y + '.';
        txt =
          '                    CENTRALIZATOR ORIENTATIV ORE & SDSL\n' +
          '                         ' + MONTHS_RO[m].toUpperCase() + ' ' + y + '\n\n' +
          'Nume și prenume: ' + nume + '\n' +
          'Unitate / Structură: ' + unit + '\n' +
          'Calendar: ' + c.name + '\n\n' +
          '• Norma lunară de lucru: ' + fmtHours(norma) + ' h\n' +
          '• Total ore pontate efectiv: ' + fmtHours(pont) + ' h\n' +
          '• Sold ore suplimentare / minus: ' + (sold > 0 ? '+' : '') + fmtHours(sold) + ' h\n' +
          '• Ore lucrate în weekend & sărbători legale (SDSL): ' + fmtHours(sd.total || 0) + ' h' +
          ' (weekend: ' + fmtHours(sd.weekend || 0) + ' h, sărbători legale: ' + fmtHours(sd.legal || 0) + ' h)\n' +
          '• Ore lucrate pe timp de noapte (22:00–06:00): ' + fmtHours(nightH) + ' h\n\n' +
          'Document orientativ de evidență personală (verifică pontajul oficial al unității).\n' +
          'Generat la: ' + azi;
      }
      $('req-auto-info').textContent = info;
      $('req-preview').value = txt;
    }

    $('req-tabs').querySelectorAll('button[data-rtab]').forEach(function (b) {
      b.classList.toggle('on', b.dataset.rtab === curTab);
      b.onclick = function () {
        curTab = b.dataset.rtab;
        $('req-tabs').querySelectorAll('button[data-rtab]').forEach(function (x) { x.classList.toggle('on', x.dataset.rtab === curTab); });
        rebuild();
      };
    });
    ['req-name', 'req-unit', 'req-to', 'req-contact'].forEach(function (id) {
      $(id).oninput = rebuild;
    });
    $('req-copy').onclick = function () {
      var v = $('req-preview').value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(v).then(function () { uiToast('📋 Textul cererii a fost copiat!', 'ok'); });
      } else {
        $('req-preview').select(); document.execCommand('copy');
        uiToast('📋 Textul cererii a fost copiat!', 'ok');
      }
    };
    $('req-print').onclick = function () {
      var v = $('req-preview').value;
      var w = window.open('', '_blank', 'width=820,height=900');
      if (w) {
        w.document.write('<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>Cerere — Pontaj Ture</title><style>body{font-family:"Times New Roman",Georgia,serif;font-size:13pt;line-height:1.55;margin:22mm;color:#111}pre{white-space:pre-wrap;font-family:inherit;margin:0}</style></head><body><pre>' + esc(v) + '</pre><script>window.onload=function(){window.print();};<\/script></body></html>');
        w.document.close();
      } else {
        uiToast('Activează ferestrele pop-up sau folosește „Copiază textul”.');
      }
    };
    rebuild();
    modal.style.display = 'flex';
  }

  function init() {
    if (typeof window.renderCalendar === 'function') {
      var _rc = window.renderCalendar;
      window.renderCalendar = function () {
        var r = _rc.apply(this, arguments);
        enhanceCompareBannerAndGrid();
        renderNextShiftPill();
        return r;
      };
    }
    if (typeof window.renderAll === 'function') {
      var _ra = window.renderAll;
      window.renderAll = function () {
        var r = _ra.apply(this, arguments);
        renderNextShiftPill();
        return r;
      };
    }
    renderNextShiftPill();
    enhanceCompareBannerAndGrid();
    setInterval(renderNextShiftPill, 60000);
  }

  window.CalendarExtras = {
    renderNextShift: renderNextShiftPill,
    openRequestsModal: openRequestsModal
  };

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
