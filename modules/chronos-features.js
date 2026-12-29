/* Pontaj Ture 3.0 — Chronos Studio:
   1. Unified Slide-Over Day Inspector (timeline 24h, 1-tap toggles, dark-native notes, advanced)
   2. Visual Pattern Cards & Live Monthly Impact Preview
   3. Smart Leave & Bridge Planner (CO/COS/CM rings + 1-click holiday bridge optimizer)
   4. Legal Rest & Fatigue Compliance Guard (repaus 12h, medie 48h/săpt, plafon SDSL 40%, 180h/an)
   5. Hours Composition Stacked Bar & Visual Gross -> Net Salary Waterfall
   6. Annual 12-Month Analytics Dashboard (interactive SVG chart + 12-row table + CSV export)
   7. Inline Live Search over all 222 Offline Acts + Full-Year Holidays Timeline
   8. 10-Second Visual Profession & Pattern Setup Wizard (+ empty-month quick prompt) */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const fmtMoney = n => Number(n || 0).toLocaleString('ro-RO', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

  const SVG = {
    prev: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    warn: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 16H3L12 3Z"/><path d="M12 9v4m0 4h.01"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    dl: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14"/></svg>'
  };

  const HOL_FULL = {
    'Sf. Andrei': 'Sfântul Apostol Andrei',
    'Sf. Maria': 'Sfânta Maria'
  };
  const CAT_FULL = {
    legal: 'Sărbătoare legală',
    religios: 'Sărbătoare religioasă',
    vacanta: 'Vacanță școlară',
    punte: 'Punte / concediu sugerat'
  };
  const DN_SHORT = ['Dum', 'Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm'];
  const MONTH_SHORT = ['Ian', 'Feb', 'Mar', 'Apr', 'Mai', 'Iun', 'Iul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function shiftTone(t) {
    if (!t || t.blank) return 'free';
    const r = typeof shiftRole === 'function' ? shiftRole(t) : (t.role || '');
    if (r === 'recup' || t.cls === 'rec') return 'rec';
    if (r === 'co' || r === 'cos' || r === 'leave' || t.cls === 'co' || t.cls === 'cos') return 'leave';
    if (r === 'cm' || t.cls === 'cm') return 'cm';
    if (r === 'free') return 'free';
    const isNight = t.cls === 'noapte' || t.isNight || /^N\b|noapte|S3|G24/i.test((t.code || '') + ' ' + (t.name || ''));
    return isNight ? 'night' : 'day';
  }

  function prioritizeShifts(all) {
    const clean = (all || []).filter(t => t && !t.blank);
    const prio = ['Z', 'N', 'R', 'CO', 'CM', 'COS', 'X'];
    const main = [], rest = [], seen = new Set();
    prio.forEach(code => {
      const hit = clean.find(t => String(t.code).toUpperCase() === code && !seen.has(t.id));
      if (hit) { main.push(hit); seen.add(hit.id); }
    });
    clean.forEach(t => {
      if (!seen.has(t.id)) {
        seen.add(t.id);
        if (main.length < 8) main.push(t);
        else rest.push(t);
      }
    });
    return { main, rest };
  }

  /* =========================================================================
     1. UNIFIED CHRONOS SLIDE-OVER DAY INSPECTOR (replaces 2-modal flow)
     ========================================================================= */
  let activeDay = null;
  let sheetEl = null;

  function ensureDaySheet() {
    if (sheetEl) return sheetEl;
    const wrap = document.createElement('div');
    wrap.id = 'chronos-day-sheet';
    wrap.className = 'cds-backdrop';
    wrap.hidden = true;
    wrap.innerHTML =
      '<aside class="cds-panel" role="dialog" aria-modal="true" aria-labelledby="cds-title">' +
        '<header class="cds-head">' +
          '<div class="cds-nav-row">' +
            '<button type="button" class="cds-icon-btn" id="cds-prev" title="Ziua anterioară (←)" aria-label="Ziua anterioară">' + SVG.prev + '</button>' +
            '<div class="cds-title-wrap"><h2 id="cds-title">—</h2><div class="cds-sub" id="cds-sub"></div></div>' +
            '<button type="button" class="cds-icon-btn" id="cds-next" title="Ziua următoare (→)" aria-label="Ziua următoare">' + SVG.next + '</button>' +
          '</div>' +
          '<button type="button" class="cds-icon-btn cds-close" id="cds-close" title="Închide (Esc)" aria-label="Închide">' + SVG.close + '</button>' +
        '</header>' +
        '<div class="cds-body" id="cds-body"></div>' +
      '</aside>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', e => {
      if (e.target === wrap) closeDaySheet();
    });
    $('cds-close').onclick = closeDaySheet;
    $('cds-prev').onclick = () => stepDaySheet(-1);
    $('cds-next').onclick = () => stepDaySheet(1);
    sheetEl = wrap;
    return wrap;
  }

  function onSheetKeydown(e) {
    if (!sheetEl || sheetEl.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeDaySheet();
      return;
    }
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); stepDaySheet(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stepDaySheet(1); }
  }

  function stepDaySheet(delta) {
    if (activeDay == null || typeof cal !== 'function') return;
    const c = cal();
    const dt = new Date(c.year, c.month, activeDay + delta);
    const ny = dt.getFullYear(), nm = dt.getMonth(), nd = dt.getDate();
    if (ny !== c.year || nm !== c.month) {
      c.year = ny;
      c.month = nm;
      c.view = 'month';
      saveState();
      renderAll();
    }
    openChronosDaySheet(nd);
  }

  function computeDayTimelineSegments(c, y, m, d) {
    const segs = [];
    // 1) Spillover from yesterday (00:00 -> end)
    const prevDate = new Date(y, m, d - 1);
    const py = prevDate.getFullYear(), pm = prevDate.getMonth(), pd = prevDate.getDate();
    const prevIds = c.assignments[key(py, pm, pd)] || [];
    const prevTypes = prevIds.map(id => typeById(c, id)).filter(t => t && !t.blank && t.group !== 'leave');
    const prevLast = prevTypes[prevTypes.length - 1];
    if (prevLast && prevLast.clock && prevLast.clock.start && prevLast.clock.end && typeof timeToMinutes === 'function') {
      const s = timeToMinutes(prevLast.clock.start), e = timeToMinutes(prevLast.clock.end);
      if (e <= s && e > 0) {
        segs.push({
          start: 0,
          end: Math.min(1440, e),
          tone: 'spill',
          label: prevLast.code + ' (din ziua ant.) · 00:00–' + prevLast.clock.end
        });
      }
    }

    // 2) Today's assigned shifts
    const k = key(y, m, d);
    const ids = c.assignments[k] || [];
    const types = ids.map(id => typeById(c, id)).filter(t => t && !t.blank);
    types.forEach(t => {
      const tone = shiftTone(t);
      if (t.group === 'leave' || tone === 'leave' || tone === 'cm' || tone === 'rec') {
        segs.push({
          start: 480,
          end: 960,
          tone,
          label: t.name + (MECHANICS.shiftHours(t) ? ' · ' + fmtHours(MECHANICS.shiftHours(t)) + ' h' : '')
        });
        return;
      }
      if (t.clock && t.clock.start && t.clock.end && typeof timeToMinutes === 'function') {
        const s = timeToMinutes(t.clock.start), e = timeToMinutes(t.clock.end);
        if (e > s) {
          segs.push({ start: s, end: Math.min(1440, e), tone, label: t.code + ' · ' + t.clock.start + '–' + t.clock.end });
        } else {
          segs.push({ start: s, end: 1440, tone, label: t.code + ' · ' + t.clock.start + '–24:00 (+mâine 00–' + t.clock.end + ')' });
        }
        if (t.clock.split && t.clock.start2 && t.clock.end2) {
          const s2 = timeToMinutes(t.clock.start2), e2 = timeToMinutes(t.clock.end2);
          segs.push({ start: s2, end: e2 > s2 ? Math.min(1440, e2) : 1440, tone, label: t.code + ' (2) · ' + t.clock.start2 + '–' + t.clock.end2 });
        }
      } else {
        const hrs = MECHANICS.shiftHours(t);
        if (hrs > 0) {
          const start = tone === 'night' ? 1140 : 420;
          const end = Math.min(1440, start + hrs * 60);
          segs.push({ start, end, tone, label: t.code + ' · ' + fmtHours(hrs) + ' h' });
        }
      }
    });
    return segs;
  }

  function renderDaySheetContent(d) {
    if (typeof cal !== 'function') return;
    const c = cal(), y = c.year, m = c.month, k = key(y, m, d);
    const dt = new Date(y, m, d);
    const dow = dt.getDay();
    const isWknd = dow === 0 || dow === 6;
    const hols = typeof visibleHolidays === 'function' ? visibleHolidays(c, y, m, d) : [];
    const isLegal = holidaysFor(y, m, d).some(h => h.cat === 'legal' && c.filters.legal !== false);
    const det = (c.dayDetails || {})[k] || {};
    const ids = c.assignments[k] || [];
    const types = ids.map(id => typeById(c, id)).filter(t => t && !t.blank);
    const dayH = effectiveDayHours(c, y, m, d);
    const manual = det.hoursOverride != null && det.hoursOverride !== '';

    const fullDate = dt.toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('cds-title').textContent = fullDate.charAt(0).toUpperCase() + fullDate.slice(1);

    const tags = [];
    if (isLegal) tags.push('<span class="cds-pill legal">ZL · Sărbătoare legală</span>');
    else if (isWknd) tags.push('<span class="cds-pill wknd">Weekend · SDSL</span>');
    else tags.push('<span class="cds-pill work">Zi lucrătoare</span>');
    if (dayH > 0) tags.push('<span class="cds-pill hrs">' + fmtHours(dayH) + ' h pontate</span>');
    else tags.push('<span class="cds-pill free">0 h · Liber</span>');
    if (manual) tags.push('<span class="cds-pill manual">Manual</span>');
    $('cds-sub').innerHTML = tags.join('');

    // Timeline 00:00 -> 24:00
    const segs = computeDayTimelineSegments(c, y, m, d);
    const segBars = segs.map(sg => {
      const left = Math.max(0, Math.min(100, (sg.start / 1440) * 100));
      const width = Math.max(2.5, Math.min(100 - left, ((sg.end - sg.start) / 1440) * 100));
      return '<div class="cds-tl-seg tone-' + sg.tone + '" style="left:' + left.toFixed(2) + '%;width:' + width.toFixed(2) + '%" title="' + esc(sg.label) + '"><span>' + esc(sg.label.split(' · ')[0]) + '</span></div>';
    }).join('');
    const segSummary = segs.length
      ? segs.map(sg => '<span>' + esc(sg.label) + '</span>').join(' · ')
      : 'Nicio tură activă în intervalul 00:00 – 24:00.';

    // Active shifts & quick toggles
    const all = typeof allTypesOf === 'function' ? allTypesOf(c) : (c.types || []);
    const { main, rest } = prioritizeShifts(all);
    const chipHtml = t => {
      const on = ids.includes(t.id);
      const tone = shiftTone(t);
      const hrs = MECHANICS.shiftHours(t);
      return '<button type="button" class="cds-chip tone-' + tone + (on ? ' on' : '') + '" data-toggle-shift="' + esc(t.id) + '" aria-pressed="' + on + '">' +
        '<b>' + esc(t.code) + '</b><span>' + esc(t.name) + '</span>' +
        (hrs > 0 ? '<small>' + fmtHours(hrs) + 'h</small>' : '') +
      '</button>';
    };

    const holHtml = hols.length
      ? '<div class="cds-card"><div class="cds-sec-lbl">Sărbători și evenimente</div><div class="cds-hol-list">' +
          hols.map(h => '<span class="cds-hol-tag cat-' + esc(h.cat) + '"><b>' + esc(HOL_FULL[h.name] || h.name) + '</b><small>' + esc(CAT_FULL[h.cat] || h.cat) + '</small></span>').join('') +
        '</div></div>'
      : '';

    const editShiftBtns = types.length
      ? '<div class="cds-shift-links">' +
          types.map(t => '<button type="button" class="mini-btn ghost" data-edit-type="' + esc(t.id) + '">✎ Editează definiția ' + esc(t.code) + '</button>').join('') +
          '<button type="button" class="mini-btn danger ghost" id="cds-clear-day">' + SVG.trash + ' Curăță ziua</button>' +
        '</div>'
      : '';

    const advOpen = manual || (det.hoursMode && det.hoursMode !== 'last') || Number(det.extra || 0) !== 0;

    $('cds-body').innerHTML =
      '<div class="cds-card cds-tl-card">' +
        '<div class="cds-tl-head"><span>Timeline 00:00 – 24:00</span><b>' + (dayH > 0 ? fmtHours(dayH) + ' h' : 'Liber') + '</b></div>' +
        '<div class="cds-tl-track">' +
          '<div class="cds-tl-night-band left" title="Interval de noapte 00:00–06:00"></div>' +
          '<div class="cds-tl-night-band right" title="Interval de noapte 22:00–24:00"></div>' +
          segBars +
        '</div>' +
        '<div class="cds-tl-ticks"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>' +
        '<div class="cds-tl-meta">' + segSummary + '</div>' +
      '</div>' +
      holHtml +
      '<div class="cds-card">' +
        '<div class="cds-sec-lbl">Atinge pentru a marca / scoate tura <small>(salvare instant)</small></div>' +
        '<div class="cds-chip-grid">' + main.map(chipHtml).join('') + '</div>' +
        (rest.length
          ? '<details class="cds-more-shifts"><summary>Alte tipuri de tură (' + rest.length + ')</summary><div class="cds-chip-grid" style="margin-top:8px">' + rest.map(chipHtml).join('') + '</div></details>'
          : '') +
        editShiftBtns +
      '</div>' +
      '<div class="cds-card">' +
        '<label class="cds-sec-lbl" for="cds-note">Notiță pentru această zi</label>' +
        '<textarea id="cds-note" class="cds-note-input" rows="3" placeholder="Ex: schimb de tură cu colegul, delegație, observații…">' + esc(det.note || '') + '</textarea>' +
      '</div>' +
      '<details class="cds-card cds-adv"' + (advOpen ? ' open' : '') + '>' +
        '<summary class="cds-sec-lbl">Ajustări avansate (ore manuale, suprapunere, ore extra)</summary>' +
        '<div class="cds-adv-body">' +
          (types.length
            ? '<div class="cds-adv-shifts">' + types.map(t => {
                const sh = (det.shiftHours || {})[t.id];
                const def = MECHANICS.shiftHours(t);
                return '<label><span>' + esc(t.name) + ' (' + esc(t.code) + ')</span><input type="number" class="ore-input" step="0.5" min="0" max="24" data-shid="' + esc(t.id) + '" data-def="' + def + '" value="' + (sh != null ? sh : def) + '" /></label>';
              }).join('') + '</div>'
            : '') +
          '<div class="cds-adv-grid">' +
            '<label><span>Regulă suprapunere</span><select id="cds-mode">' +
              '<option value="last"' + ((det.hoursMode || 'last') === 'last' ? ' selected' : '') + '>Ultima tură adăugată</option>' +
              '<option value="sum"' + (det.hoursMode === 'sum' ? ' selected' : '') + '>Suma tuturor turelor</option>' +
              '<option value="manual"' + (det.hoursMode === 'manual' ? ' selected' : '') + '>Total stabilit manual</option>' +
            '</select></label>' +
            '<label><span>Ore manuale azi</span><input type="number" id="cds-hours" class="ore-input" step="0.5" min="0" max="24" value="' + (det.hoursMode === 'manual' && det.hoursOverride != null ? det.hoursOverride : '') + '" placeholder="auto" /></label>' +
            '<label><span>Ore suplimentare zi</span><input type="number" id="cds-extra" class="ore-input" step="0.5" value="' + (det.extra || 0) + '" /></label>' +
          '</div>' +
        '</div>' +
      '</details>' +
      '<div class="cds-foot">' +
        '<button type="button" class="mini-btn primary" id="cds-save">' + SVG.check + ' Salvează notița &amp; ajustările</button>' +
        '<button type="button" class="mini-btn ghost" id="cds-done">Închide</button>' +
      '</div>';

    // Wire 1-tap toggles
    $('cds-body').querySelectorAll('[data-toggle-shift]').forEach(btn => {
      btn.onclick = () => {
        const tid = btn.dataset.toggleShift;
        window.pushUndo?.();
        const cur = [...(c.assignments[k] || [])];
        const idx = cur.indexOf(tid);
        if (idx >= 0) cur.splice(idx, 1);
        else cur.push(tid);
        if (cur.length) {
          c.assignments[k] = cur;
          if (c.blankDays) delete c.blankDays[k];
        } else {
          delete c.assignments[k];
        }
        saveState();
        renderAll();
        renderDaySheetContent(d);
      };
    });

    const clearBtn = $('cds-clear-day');
    if (clearBtn) {
      clearBtn.onclick = () => {
        window.pushUndo?.();
        delete c.assignments[k];
        if (c.dayDetails && c.dayDetails[k]) {
          delete c.dayDetails[k].hoursOverride;
          delete c.dayDetails[k].shiftHours;
        }
        saveState();
        renderAll();
        renderDaySheetContent(d);
        window.uiToast?.('Ziua ' + d + ' a fost curățată.', 'ok');
      };
    }

    $('cds-body').querySelectorAll('[data-edit-type]').forEach(btn => {
      btn.onclick = () => {
        closeDaySheet();
        if (typeof openEditor === 'function') openEditor(btn.dataset.editType);
      };
    });

    const saveDetails = () => {
      c.dayDetails = c.dayDetails || {};
      const noteVal = $('cds-note')?.value || '';
      const extraVal = Number($('cds-extra')?.value || 0) || 0;
      const modeVal = $('cds-mode')?.value || 'last';
      const shiftHours = {};
      let edited = false, sum = 0, lastVal = null;
      $('cds-body').querySelectorAll('[data-shid]').forEach(inp => {
        const v = inp.value === '' ? Number(inp.dataset.def) : Number(inp.value);
        shiftHours[inp.dataset.shid] = v;
        sum += v;
        lastVal = v;
        if (Math.abs(v - Number(inp.dataset.def)) > 1e-9) edited = true;
      });
      let ho = null;
      if (modeVal === 'manual') {
        const h = $('cds-hours')?.value;
        ho = h === '' ? null : Number(h);
      } else if (modeVal === 'sum') {
        ho = round2(sum);
      } else if (edited && lastVal != null) {
        ho = round2(lastVal);
      }
      if (!noteVal && !extraVal && ho == null && modeVal === 'last' && !edited) {
        delete c.dayDetails[k];
      } else {
        c.dayDetails[k] = {
          hoursOverride: ho,
          hoursMode: modeVal,
          shiftHours: (edited || modeVal === 'sum') ? shiftHours : null,
          extra: extraVal,
          note: noteVal
        };
      }
      saveState();
      renderAll();
      if (Object.keys(c.assignments || {}).length > 0 && typeof activateWizard === 'function') activateWizard(3);
      closeDaySheet();
      window.uiToast?.('Modificările pentru ziua ' + d + ' au fost salvate.', 'ok');
    };

    $('cds-save').onclick = saveDetails;
    $('cds-done').onclick = closeDaySheet;
    $('cds-note')?.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') saveDetails();
    });
  }

  function openChronosDaySheet(d) {
    const wrap = ensureDaySheet();
    activeDay = d;
    renderDaySheetContent(d);
    wrap.hidden = false;
    requestAnimationFrame(() => wrap.classList.add('open'));
    document.addEventListener('keydown', onSheetKeydown, true);
  }

  function closeDaySheet() {
    if (!sheetEl || sheetEl.hidden) return;
    sheetEl.classList.remove('open');
    document.removeEventListener('keydown', onSheetKeydown, true);
    setTimeout(() => {
      if (sheetEl && !sheetEl.classList.contains('open')) sheetEl.hidden = true;
    }, 180);
    activeDay = null;
  }

  // Intercept both openDayDetails & openDayEditor cleanly!
  window.openDayDetails = openChronosDaySheet;
  window.closeDayDetails = closeDaySheet;
  window.openDayEditor = openChronosDaySheet;
  window.closeDayEditor = closeDaySheet;

  /* =========================================================================
     2. VISUAL PATTERN CARDS & LIVE MONTHLY IMPACT PREVIEW (Planificare)
     ========================================================================= */
  const FEATURED_PATTERNS = [
    { id: '12/24-12/48', title: '12/24 – 12/48', sub: 'MAI, Poliție, Frontieră, Pază', seq: ['Z', 'N', 'L', 'L'] },
    { id: '12h-zi-noapte-2L', title: '12h Zi / Noapte', sub: '12h reale · Sănătate, Dispecerat', seq: ['Z', 'N', 'L', 'L'] },
    { id: '24/48', title: '24/48', sub: 'Pompieri / ISU · 1 zi lucru, 2 libere', seq: ['T', 'L', 'L'] },
    { id: '24/72', title: '24/72', sub: '1 zi lucru, 3 zile libere', seq: ['T', 'L', 'L', 'L'] },
    { id: '8/3-rotativ', title: '3 Schimburi × 8h', sub: 'Poliție, Industrie, Sănătate', seq: ['S1', 'S2', 'S3'] },
    { id: '12h-2zi-2noapte-4L', title: '2 Zi · 2 Noapte · 4 L', sub: 'Transport, Logistică, Dispecerat', seq: ['Z', 'Z', 'N', 'N'] },
    { id: '8/5-birou', title: 'Program 8h (L–V)', sub: 'Birou, Privat, Administrație', seq: ['8h', 'L–V'] },
    { id: 'custom', title: 'Tipar personalizat', sub: 'Construiește secvența ta ciclică', seq: ['✎'] }
  ];

  function badgeClassForToken(tok) {
    if (/^N|S3|24/i.test(tok)) return 't-night';
    if (/^L$/i.test(tok)) return 't-free';
    if (/^✎/.test(tok)) return 't-custom';
    return 't-day';
  }

  function renderPatternCards() {
    const host = $('pattern-cards-host');
    const sel = $('tura-type');
    if (!host || !sel || typeof cal !== 'function') return;
    const c = cal();
    const cur = sel.value || c.pattern;
    const cards = FEATURED_PATTERNS.filter(p => Array.from(sel.options).some(o => o.value === p.id));
    (c.patternTypes || []).forEach(pt => {
      cards.push({
        id: pt.id,
        title: pt.name,
        sub: 'Tipar personalizat salvat',
        seq: (pt.zile || []).slice(0, 6)
      });
    });

    host.innerHTML = cards.map(p => {
      const on = cur === p.id;
      const pills = p.seq.map(tok => '<i class="pc-tok ' + badgeClassForToken(tok) + '">' + esc(tok) + '</i>').join('');
      return '<button type="button" class="pat-card' + (on ? ' on' : '') + '" data-pat-id="' + esc(p.id) + '" aria-pressed="' + on + '">' +
        '<div class="pc-top"><b>' + esc(p.title) + '</b><div class="pc-seq">' + pills + '</div></div>' +
        '<small>' + esc(p.sub) + '</small>' +
      '</button>';
    }).join('');

    host.onclick = e => {
      const btn = e.target.closest('[data-pat-id]');
      if (!btn) return;
      sel.value = btn.dataset.patId;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      renderPatternCards();
      renderPlanImpact();
    };
  }

  function syncKeepMirror() {
    const real = $('keep-existing');
    const mirror = $('gen-keep-mirror');
    if (!real || !mirror || mirror.dataset.wired) return;
    mirror.dataset.wired = '1';
    mirror.checked = real.checked;
    mirror.addEventListener('change', () => {
      real.checked = mirror.checked;
      real.dispatchEvent(new Event('change', { bubbles: true }));
    });
    real.addEventListener('change', () => { mirror.checked = real.checked; });
  }

  function renderPlanImpact() {
    const box = $('plan-impact-box');
    if (!box || typeof cal !== 'function' || typeof patternPlan !== 'function') return;
    const c = cal();
    const plan = patternPlan(c);
    if (plan.error || !plan.shifts || !plan.shifts.length) {
      box.innerHTML = '';
      box.hidden = true;
      return;
    }
    const targetY = plan.first ? plan.first[0] : c.year;
    const targetM = plan.first ? plan.first[1] : c.month;
    let estHrs = 0, estNight = 0, estSdsl = 0, shiftsInMonth = 0;
    const dim = daysInMonth(targetY, targetM);
    const monthPrefix = targetY + '-' + String(targetM + 1).padStart(2, '0') + '-';

    plan.shifts.forEach(item => {
      if (!item.k.startsWith(monthPrefix)) return;
      const t = typeById(c, item.id);
      if (!t || t.blank) return;
      shiftsInMonth++;
      const hrs = MECHANICS.shiftHours(t);
      estHrs += hrs;
      const dayNum = Number(item.k.split('-')[2]);
      const dow = new Date(targetY, targetM, dayNum).getDay();
      const isLegal = holidaysFor(targetY, targetM, dayNum).some(h => h.cat === 'legal' && c.filters.legal !== false);
      if (dow === 0 || dow === 6 || isLegal) estSdsl += hrs;
      if (shiftTone(t) === 'night') estNight += Math.min(hrs, 8);
    });

    const norma = typeof effectiveNorma === 'function' ? effectiveNorma(c, targetY, targetM) : 160;
    const delta = round2(estHrs - norma);
    const planCap = typeof planningLimit === 'function' ? planningLimit(c.domain, targetY, norma, estSdsl) : null;
    const capWarn = planCap && estSdsl > planCap.cap;

    box.hidden = false;
    box.innerHTML =
      '<div class="pi-head"><span>Impact estimat · ' + esc(MONTHS_RO[targetM] + ' ' + targetY) + '</span><b>' + shiftsInMonth + ' ture</b></div>' +
      '<div class="pi-grid">' +
        '<div><span>Ore tipar</span><b>' + fmtHours(estHrs) + ' h</b></div>' +
        '<div><span>Față de normă (' + fmtHours(norma) + 'h)</span><b class="' + (delta > 0 ? 'is-pos' : delta < 0 ? 'is-neg' : '') + '">' + (delta > 0 ? '+' : delta < 0 ? '−' : '') + fmtHours(Math.abs(delta)) + ' h</b></div>' +
        '<div><span>Noapte est.</span><b>' + fmtHours(estNight) + ' h</b></div>' +
        '<div' + (capWarn ? ' class="is-warn"' : '') + '><span>SDSL est.</span><b>' + fmtHours(estSdsl) + ' h' + (planCap ? (' / ' + fmtHours(planCap.cap)) : '') + '</b></div>' +
      '</div>';
  }

  /* =========================================================================
     3. SMART LEAVE & BRIDGE PLANNER (Planificare -> Concedii & Punți)
     ========================================================================= */
  function countAnnualLeaves(c, year) {
    let co = 0, cos = 0, cm = 0, rec = 0;
    const includeAll = !!c.coCountAll;
    for (let m = 0; m < 12; m++) {
      const dim = daysInMonth(year, m);
      for (let d = 1; d <= dim; d++) {
        const ids = c.assignments[key(year, m, d)] || [];
        if (!ids.length) continue;
        const dow = new Date(year, m, d).getDay();
        const isLegal = holidaysFor(year, m, d).some(h => h.cat === 'legal');
        const isWorkday = dow >= 1 && dow <= 5 && !isLegal;
        const types = ids.map(id => typeById(c, id)).filter(Boolean);
        types.forEach(t => {
          const r = typeof shiftRole === 'function' ? shiftRole(t) : (t.role || '');
          const code = String(t.code || '').toUpperCase();
          if (r === 'co' || code === 'CO') { if (includeAll || isWorkday) co++; }
          else if (r === 'cos' || code === 'COS') { if (includeAll || isWorkday) cos++; }
          else if (r === 'cm' || code === 'CM') { cm++; }
          else if (r === 'recup' || code === 'R') { rec++; }
        });
      }
    }
    return { co, cos, cm, rec };
  }

  function findYearBridges(year) {
    // Build full year calendar array
    const days = [];
    for (let m = 0; m < 12; m++) {
      const dim = daysInMonth(year, m);
      for (let d = 1; d <= dim; d++) {
        const dt = new Date(year, m, d);
        const dow = dt.getDay();
        const legals = holidaysFor(year, m, d).filter(h => h.cat === 'legal');
        const isWknd = dow === 0 || dow === 6;
        const isLegal = legals.length > 0;
        days.push({
          y: year, m, d, dow, isWknd, isLegal,
          legalName: legals.map(h => HOL_FULL[h.name] || h.name).join(', '),
          free: isWknd || isLegal
        });
      }
    }

    // Group contiguous free runs & work runs
    const runs = [];
    let i = 0;
    while (i < days.length) {
      const isFree = days[i].free;
      const start = i;
      while (i < days.length && days[i].free === isFree) i++;
      const slice = days.slice(start, i);
      runs.push({
        free: isFree,
        start,
        end: i - 1,
        len: slice.length,
        hasLegal: slice.some(x => x.isLegal),
        legalNames: [...new Set(slice.filter(x => x.isLegal).map(x => x.legalName))],
        days: slice
      });
    }

    const bridges = [];
    const seenSpan = new Set();

    // Case A: Bridge work gap of 1–3 days between two free runs where at least one side has a legal holiday
    for (let r = 0; r < runs.length; r++) {
      const run = runs[r];
      if (!run.free && run.len >= 1 && run.len <= 3 && r > 0 && r < runs.length - 1) {
        const left = runs[r - 1], right = runs[r + 1];
        if (left.hasLegal || right.hasLegal) {
          const totalFree = left.len + run.len + right.len;
          const spanKey = left.start + '-' + right.end;
          if (!seenSpan.has(spanKey) && totalFree >= 4) {
            seenSpan.add(spanKey);
            const names = [...new Set([...left.legalNames, ...right.legalNames])];
            bridges.push({
              startIdx: left.start,
              endIdx: right.end,
              startDay: days[left.start],
              endDay: days[right.end],
              coDates: run.days,
              coNeeded: run.len,
              totalFree,
              ratio: totalFree / run.len,
              names
            });
          }
        }
      }
    }

    // Case B: Natural 3+ day holiday weekends not already strictly covered by a 1-day bridge
    runs.forEach(run => {
      if (run.free && run.hasLegal && run.len >= 3) {
        const covered = bridges.some(b => b.coNeeded <= 1 && b.startIdx <= run.start && run.end <= b.endIdx);
        if (!covered) {
          bridges.push({
            startIdx: run.start,
            endIdx: run.end,
            startDay: run.days[0],
            endDay: run.days[run.days.length - 1],
            coDates: [],
            coNeeded: 0,
            totalFree: run.len,
            ratio: run.len,
            names: run.legalNames
          });
        }
      }
    });

    bridges.sort((a, b) => a.startIdx - b.startIdx);
    return bridges;
  }

  function ringSvg(used, total, color) {
    const r = 24, circ = 2 * Math.PI * r;
    const pct = total > 0 ? Math.min(1, used / total) : (used > 0 ? 1 : 0);
    const off = circ * (1 - pct);
    return '<svg class="leave-ring" viewBox="0 0 60 60" width="60" height="60" aria-hidden="true">' +
      '<circle class="lr-bg" cx="30" cy="30" r="' + r + '" />' +
      '<circle class="lr-fg" cx="30" cy="30" r="' + r + '" style="stroke:' + color + ';stroke-dasharray:' + circ.toFixed(1) + ';stroke-dashoffset:' + off.toFixed(1) + '" />' +
      '<text x="30" y="34" text-anchor="middle">' + used + '</text>' +
    '</svg>';
  }

  function renderConcediiPlanner() {
    const root = $('concedii-planner-root');
    if (!root || typeof cal !== 'function') return;
    const c = cal(), y = c.year;
    const counts = countAnnualLeaves(c, y);
    const coMax = Number(c.coDays) || 21;
    const cosMax = Number(c.cosDays) || 0;
    const cmMax = Number(c.cmDays) || 183;
    const coLeft = Math.max(0, coMax - counts.co);
    const bridges = findYearBridges(y);
    const coType = (typeof allTypesOf === 'function' ? allTypesOf(c) : (c.types || [])).find(t => String(t.code).toUpperCase() === 'CO' || t.role === 'co');

    const ringCard = (title, used, max, sub, color) =>
      '<div class="lr-card">' +
        ringSvg(used, max, color) +
        '<div class="lr-info"><span>' + esc(title) + '</span><b>' + used + (max > 0 ? (' / ' + max + ' zile') : (used === 1 ? ' zi' : ' zile')) + '</b><small>' + esc(sub) + '</small></div>' +
      '</div>';

    const bridgeHtml = bridges.map((b, idx) => {
      const sLbl = b.startDay.d + ' ' + MONTH_SHORT[b.startDay.m];
      const eLbl = b.endDay.d + ' ' + MONTH_SHORT[b.endDay.m];
      const coKeys = b.coDates.map(x => key(x.y, x.m, x.d));
      const allMarked = b.coNeeded > 0 && coType && coKeys.every(k => (c.assignments[k] || []).includes(coType.id));
      const coStr = b.coNeeded > 0
        ? 'Ia CO: ' + b.coDates.map(x => DN_SHORT[x.dow] + ' ' + x.d + ' ' + MONTH_SHORT[x.m]).join(', ')
        : 'Nu necesită zile de concediu';
      const badge = b.coNeeded === 0
        ? '<span class="br-badge free">0 CO → ' + b.totalFree + ' zile libere</span>'
        : '<span class="br-badge' + (b.coNeeded === 1 ? ' best' : '') + '">' + b.coNeeded + (b.coNeeded === 1 ? ' zi CO' : ' zile CO') + ' → ' + b.totalFree + ' libere</span>';
      const actionBtn = b.coNeeded === 0
        ? '<button type="button" class="mini-btn ghost" data-br-jump="' + b.startDay.m + '">Vezi ' + esc(MONTHS_RO[b.startDay.m]) + ' →</button>'
        : (allMarked
            ? '<button type="button" class="mini-btn ghost is-marked" data-br-jump="' + b.startDay.m + '">' + SVG.check + ' Marcat în calendar</button>'
            : '<button type="button" class="mini-btn primary" data-br-apply="' + idx + '">+ Marchează CO</button>');
      return '<div class="br-card' + (allMarked ? ' marked' : '') + '">' +
        '<div class="br-top">' + badge + '<span class="br-dates">' + esc(sLbl + ' – ' + eLbl) + '</span></div>' +
        '<div class="br-name">' + esc(b.names.join(' + ')) + '</div>' +
        '<div class="br-sub">' + esc(coStr) + '</div>' +
        '<div class="br-foot">' + actionBtn + '</div>' +
      '</div>';
    }).join('');

    root.innerHTML =
      '<div class="sec-head-clean">' +
        '<div>' +
          '<h2 class="topic-title">Concedii și optimizator de punți · ' + y + '</h2>' +
          '<p class="hint" style="margin:2px 0 0">Urmărești automat soldul anual de concediu și vezi cele mai bune minivacanțe cu minimum de zile de CO.</p>' +
        '</div>' +
        '<div class="row wrap-row" style="gap:8px">' +
          '<button type="button" class="mini-btn primary" id="cp-open-req">📄 Generează Cerere CO</button>' +
          '<button type="button" class="mini-btn" id="cp-edit-quota">⚙ Zile anuale</button>' +
        '</div>' +
      '</div>' +
      '<div class="lr-grid">' +
        ringCard('Concediu odihnă (CO)', counts.co, coMax, coLeft + ' zile rămase în ' + y, '#1D9E75') +
        (cosMax > 0 || counts.cos > 0 ? ringCard('Concediu suplimentar (COS)', counts.cos, cosMax, Math.max(0, cosMax - counts.cos) + ' zile rămase', '#0d8397') : '') +
        ringCard('Concediu medical (CM)', counts.cm, cmMax, 'limită orientativă OUG 158/2005', '#e05252') +
        ringCard('Recuperări (R)', counts.rec, 0, 'zile marcate în ' + y, '#3b82f6') +
      '</div>' +
      '<div class="br-section">' +
        '<div class="br-sec-head">' +
          '<div><h3>Punți și minivacanțe inteligente în ' + y + '</h3><p class="hint" style="margin:2px 0 0">Calculat automat din zilele libere legale oficiale. Apasă „+ Marchează CO” pentru a bloca instant zilele în calendar.</p></div>' +
          '<span class="tag">' + bridges.length + ' oportunități</span>' +
        '</div>' +
        '<div class="br-grid">' + (bridgeHtml || '<p class="hint">Nu s-au detectat punți pentru acest an.</p>') + '</div>' +
      '</div>';

    $('cp-open-req').onclick = () => window.CalendarExtras?.openRequestsModal?.();
    $('cp-edit-quota').onclick = () => {
      window.openSettings?.();
      document.querySelector('#settings-modal .set-tab[data-tab="calcul"]')?.click();
    };
    root.querySelectorAll('[data-br-jump]').forEach(btn => {
      btn.onclick = () => {
        c.month = Number(btn.dataset.brJump);
        c.view = 'month';
        saveState();
        renderAll();
        window.setAppView?.('calendar');
      };
    });
    root.querySelectorAll('[data-br-apply]').forEach(btn => {
      btn.onclick = () => {
        const b = bridges[Number(btn.dataset.brApply)];
        if (!b || !coType) return;
        window.pushUndo?.();
        b.coDates.forEach(x => {
          const k = key(x.y, x.m, x.d);
          const arr = [...(c.assignments[k] || [])];
          if (!arr.includes(coType.id)) arr.push(coType.id);
          c.assignments[k] = arr;
          if (c.blankDays) delete c.blankDays[k];
        });
        saveState();
        renderAll();
        renderConcediiPlanner();
        window.uiToast?.('Am marcat ' + b.coNeeded + (b.coNeeded === 1 ? ' zi CO' : ' zile CO') + ' pentru ' + b.totalFree + ' zile libere (' + b.names[0] + ').', 'ok');
      };
    });
  }

  /* =========================================================================
     4. LEGAL REST & FATIGUE COMPLIANCE GUARD (Bilanț + Calendar badge)
     ========================================================================= */
  function analyzeCompliance(c, y, m) {
    const dim = daysInMonth(y, m);
    const intervals = [];
    // Include last day of previous month to catch day-1 rest conflicts
    const prevLast = new Date(y, m, 0);
    const checkList = [{ y: prevLast.getFullYear(), m: prevLast.getMonth(), d: prevLast.getDate(), isPrev: true }];
    for (let d = 1; d <= dim; d++) checkList.push({ y, m, d, isPrev: false });

    checkList.forEach(item => {
      const k = key(item.y, item.m, item.d);
      const ids = c.assignments[k] || [];
      const types = ids.map(id => typeById(c, id)).filter(t => t && !t.blank && t.group !== 'leave');
      const last = types[types.length - 1];
      if (!last) return;
      const r = typeof shiftRole === 'function' ? shiftRole(last) : (last.role || '');
      if (r === 'free' || r === 'recup') return;
      const hrs = MECHANICS.shiftHours(last);
      if (!(hrs > 0)) return;
      let startMin = 420, endMin = 420 + hrs * 60;
      if (last.clock && last.clock.start && last.clock.end && typeof timeToMinutes === 'function') {
        startMin = timeToMinutes(last.clock.start);
        endMin = timeToMinutes(last.clock.end);
        if (endMin <= startMin) endMin += 1440;
      } else if (shiftTone(last) === 'night') {
        startMin = 1140;
        endMin = 1140 + hrs * 60;
      }
      const baseMs = new Date(item.y, item.m, item.d, 0, 0, 0).getTime();
      intervals.push({
        day: item.d,
        isPrev: item.isPrev,
        code: last.code,
        start: baseMs + startMin * 60000,
        end: baseMs + endMin * 60000
      });
    });

    const restIssues = [];
    for (let i = 1; i < intervals.length; i++) {
      const a = intervals[i - 1], b = intervals[i];
      if (b.isPrev) continue;
      const gapH = (b.start - a.end) / 3600000;
      if (gapH < 11.99) {
        restIssues.push({
          from: a.isPrev ? 'luna ant.' : ('ziua ' + a.day),
          to: 'ziua ' + b.day,
          gap: Math.max(0, round2(gapH))
        });
      }
    }

    const eng = runEngine(c, y, m);
    const req = Number(eng.bind.required != null ? eng.bind.required : eng.vars.Norma) || 0;
    const done = Number(eng.bind.planned != null ? eng.bind.planned : eng.vars.ORE_PONTATE) || 0;
    const avgWeekly = round2(done / (dim / 7));
    const sdsl = typeof computeSDSLDetails === 'function' ? computeSDSLDetails(c, y, m) : { total: 0 };
    const planCap = typeof planningLimit === 'function' ? planningLimit(c.domain, y, req, sdsl.total) : null;

    // Cumulative positive overtime across year 0..m
    let cumOt = 0;
    for (let mm = 0; mm <= m; mm++) {
      const e2 = runEngine(c, y, mm);
      const r2 = Number(e2.bind.required != null ? e2.bind.required : e2.vars.Norma) || 0;
      const d2 = Number(e2.bind.planned != null ? e2.bind.planned : e2.vars.ORE_PONTATE) || 0;
      if (d2 > r2) cumOt = round2(cumOt + (d2 - r2));
    }

    const uniform = ['pol', 'pol-8h', 'pfr', 'jand', 'isu', 'anp'].includes(c.domain);
    const checks = [
      {
        id: 'rest',
        ok: restIssues.length === 0,
        title: 'Repaus zilnic ≥ 12 ore',
        value: restIssues.length === 0 ? 'Respectat' : (restIssues.length + (restIssues.length === 1 ? ' abatere' : ' abateri')),
        detail: restIssues.length === 0
          ? 'Între toate turele consecutive există cel puțin 12 h de repaus.'
          : ('Sub 12 h repaus: ' + restIssues.slice(0, 3).map(x => x.from + ' → ' + x.to + ' (' + fmtHours(x.gap) + 'h)').join('; ')),
        law: 'cm:135',
        lawLabel: 'Codul muncii · art. 135'
      },
      {
        id: 'weekly',
        ok: avgWeekly <= 48,
        title: 'Medie săptămânală ≤ 48 h',
        value: fmtHours(avgWeekly) + ' h / săpt.',
        detail: avgWeekly <= 48
          ? 'Media lunară respectă plafonul maxim legal de 48 h/săptămână.'
          : 'Depășește 48 h/săptămână pe luna curentă (se verifică pe perioada de referință).',
        law: 'cm:114',
        lawLabel: 'Codul muncii · art. 114'
      },
      {
        id: 'ot',
        ok: cumOt <= 180,
        title: 'Plafon anual ore suplimentare',
        value: fmtHours(cumOt) + ' / 180 h',
        detail: uniform
          ? ('Cumulat Ian–' + MONTH_SHORT[m] + ': plafon standard 180 h/an (extensibil la 360 h cu aprobare).')
          : ('Cumulat Ian–' + MONTH_SHORT[m] + ' față de pragul orientativ de 180 h/an.'),
        law: uniform ? 'l141:XVIII' : 'cm:122',
        lawLabel: uniform ? 'Legea 141/2025' : 'Codul muncii · art. 122'
      }
    ];
    if (planCap) {
      checks.push({
        id: 'sdsl',
        ok: planCap.remaining >= 0,
        title: 'Plafon planificare SDSL (40%)',
        value: fmtHours(sdsl.total) + ' / ' + fmtHours(planCap.cap) + ' h',
        detail: planCap.remaining >= 0
          ? ('Mai poți planifica ' + fmtHours(planCap.remaining) + ' h în weekend / sărbători legale.')
          : ('Depășit cu ' + fmtHours(Math.abs(planCap.remaining)) + ' h peste plafonul de 40%.'),
        law: 'l141:XVIII',
        lawLabel: 'Legea 141/2025'
      });
    }
    const warnings = checks.filter(x => !x.ok).length;
    return { checks, warnings };
  }

  function renderComplianceGuard() {
    if (typeof cal !== 'function') return;
    const c = cal();
    const res = analyzeCompliance(c, c.year, c.month);

    const host = $('bilant-guard');
    if (host) {
      host.innerHTML =
        '<div class="bg-head">' +
          '<div class="bg-title">' + SVG.shield + '<span>Verificare odihnă &amp; plafoane legale</span></div>' +
          '<span class="bg-status ' + (res.warnings ? 'warn' : 'ok') + '">' +
            (res.warnings ? (res.warnings + (res.warnings === 1 ? ' atenționare' : ' atenționări')) : 'Toate regulile respectate') +
          '</span>' +
        '</div>' +
        '<div class="bg-grid">' +
          res.checks.map(ch =>
            '<div class="bg-item ' + (ch.ok ? 'ok' : 'warn') + '">' +
              '<div class="bg-item-top"><span class="bg-ico">' + (ch.ok ? SVG.check : SVG.warn) + '</span><b>' + esc(ch.title) + '</b><span class="bg-val">' + esc(ch.value) + '</span></div>' +
              '<p>' + esc(ch.detail) + '</p>' +
              '<button type="button" class="bg-law-btn" data-guard-law="' + esc(ch.law) + '">' + esc(ch.lawLabel) + ' ↗</button>' +
            '</div>'
          ).join('') +
        '</div>';
      host.querySelectorAll('[data-guard-law]').forEach(b => {
        b.onclick = () => {
          const [id, art] = b.dataset.guardLaw.split(':');
          window.SectorReader?.open?.(id, art);
        };
      });
    }

    // Compact badge inside Calendar's #sum-extras
    const sumExtras = $('sum-extras');
    if (sumExtras) {
      let badge = $('sum-guard-pill');
      if (!badge) {
        badge = document.createElement('button');
        badge.id = 'sum-guard-pill';
        badge.type = 'button';
        badge.className = 'sum-guard-pill';
        badge.onclick = () => window.goToSection?.('sec-calc', ['calc', 'nextbox']);
        const tools = sumExtras.querySelector('.sum-tools');
        if (tools) tools.before(badge);
        else sumExtras.appendChild(badge);
      }
      badge.className = 'sum-guard-pill ' + (res.warnings ? 'warn' : 'ok');
      badge.innerHTML = (res.warnings ? SVG.warn : SVG.shield) +
        '<span>' + (res.warnings
          ? (res.warnings + (res.warnings === 1 ? ' atenționare repaus / plafon' : ' atenționări repaus / plafoane'))
          : 'Repaus 12h &amp; plafoane OK') + '</span><small>Detalii →</small>';
    }
  }

  /* =========================================================================
     5. HOURS COMPOSITION BAR & VISUAL SALARY WATERFALL
     ========================================================================= */
  function renderHoursComposition() {
    const host = $('bilant-comp-bar');
    if (!host || typeof cal !== 'function') return;
    const c = cal(), y = c.year, m = c.month, dim = daysInMonth(y, m);
    let totalWork = 0, leaveH = 0;
    for (let d = 1; d <= dim; d++) {
      const info = effectiveDayInfo(c, y, m, d);
      const eff = effectiveDayHours(c, y, m, d);
      if (info && info.leave) leaveH = round2(leaveH + (info.hours || 0));
      else if (eff > 0) totalWork = round2(totalWork + eff);
    }
    const nightH = typeof window.nightHoursInMonth === 'function' ? window.nightHoursInMonth(c, y, m) : 0;
    const sdsl = typeof computeSDSLDetails === 'function' ? computeSDSLDetails(c, y, m) : { total: 0 };
    const dayCore = Math.max(0, round2(totalWork - nightH));
    const sumParts = dayCore + nightH + sdsl.total + leaveH;

    if (sumParts <= 0) {
      host.innerHTML = '<div class="cb-empty"><span>Structura orelor lunii</span><small>Marchează ture în calendar sau generează un tipar pentru a vedea distribuția.</small></div>';
      return;
    }
    const items = [
      { cls: 'c-day', label: 'Ore zi', val: dayCore },
      { cls: 'c-night', label: 'Noapte (22–06)', val: nightH },
      { cls: 'c-sdsl', label: 'SDSL (weekend & ZL)', val: sdsl.total },
      { cls: 'c-leave', label: 'Concedii', val: leaveH }
    ].filter(x => x.val > 0);

    host.innerHTML =
      '<div class="cb-top"><span>Structura orelor · ' + esc(MONTHS_RO[m] + ' ' + y) + '</span><b>' + fmtHours(round2(totalWork + leaveH)) + ' h total</b></div>' +
      '<div class="cb-track">' +
        items.map(x => '<i class="cb-seg ' + x.cls + '" style="width:' + Math.max(3, (x.val / sumParts) * 100).toFixed(1) + '%" title="' + esc(x.label + ': ' + fmtHours(x.val) + ' h') + '"></i>').join('') +
      '</div>' +
      '<div class="cb-legend">' +
        items.map(x => '<span><i class="cb-dot ' + x.cls + '"></i>' + esc(x.label) + ' <b>' + fmtHours(x.val) + ' h</b></span>').join('') +
      '</div>';
  }

  function renderSalaryWaterfall() {
    const host = $('sal-waterfall');
    if (!host || typeof cal !== 'function' || !window.SalaryCalc) return;
    const c = cal(), s = c.salary || {};
    const brut = Number(s.brut) || 0;
    if (!brut) {
      const sm = SalaryCalc.minWage(c.year, c.month);
      host.innerHTML =
        '<div class="sw-empty">' +
          '<span>Simulare rapidă Brut → Net cu sporurile din ' + esc(MONTHS_RO[c.month]) + '</span>' +
          '<div class="sw-presets">' +
            '<button type="button" class="mini-btn" data-sw-brut="' + sm + '">Minim (' + fmtMoney(sm) + ' lei)</button>' +
            '<button type="button" class="mini-btn" data-sw-brut="6500">6.500 lei</button>' +
            '<button type="button" class="mini-btn" data-sw-brut="9000">9.000 lei</button>' +
          '</div>' +
        '</div>';
      host.querySelectorAll('[data-sw-brut]').forEach(b => {
        b.onclick = () => {
          const inp = $('est-brut');
          if (!inp) return;
          inp.value = b.dataset.swBrut;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
        };
      });
      return;
    }

    const m = computeMonth(), det = computeSDSLDetails(c, c.year, c.month);
    const oreNoapte = typeof window.nightHoursInMonth === 'function' ? window.nightHoursInMonth(c, c.year, c.month) : 0;
    let eng = null;
    try { eng = runEngine(c, c.year, c.month); } catch (e) {}
    const bnd = eng ? eng.bind : {};
    const norma = typeof effectiveNorma === 'function' ? effectiveNorma(c, c.year, c.month, eng) : getNorma(c.year, c.month);
    const oreExtra = s.platite ? Math.max(0, bnd.overtime != null ? bnd.overtime : round2(m.total + m.dayExtra - norma)) : 0;
    const tarif = norma > 0 ? brut / norma : 0;
    let custom = 0;
    try { custom = SalaryCalc.customSporuri(JSON.parse(localStorage.getItem('salariu-net-sporuri-v1') || '[]'), brut, tarif); } catch (e) {}
    const r = SalaryCalc.compute({
      y: c.year, m: c.month, brut, norma, oreNoapte, oreExtra,
      oreWeekend: det.weekend, oreLegale: det.legal,
      pNoapte: s.pNoapte, pExtra: s.pExtra, pWeekend: s.pWeekend, pLegal: s.pLegal,
      dep: s.dep, sub26: s.sub26, altele: custom
    });

    const tot = Math.max(1, r.brutTotal);
    const pNet = Math.round((r.net / tot) * 1000) / 10;
    const pCas = Math.round((r.cas / tot) * 1000) / 10;
    const pCass = Math.round((r.cass / tot) * 1000) / 10;
    const pImp = Math.max(0, Math.round((r.impozit / tot) * 1000) / 10);
    const netPerHour = m.total > 0 ? round2(r.net / m.total) : (norma > 0 ? round2(r.net / norma) : 0);

    host.innerHTML =
      '<div class="sw-card">' +
        '<div class="sw-hero">' +
          '<div><span>NET ESTIMAT ÎN MÂNĂ</span><strong>' + fmtMoney(r.net) + ' <small>lei</small></strong></div>' +
          '<div class="sw-hero-meta"><span>' + pNet + '% din brut total</span>' + (netPerHour ? ('<b>~' + fmtMoney(netPerHour) + ' lei / oră net</b>') : '') + '</div>' +
        '</div>' +
        '<div class="sw-bar" role="img" aria-label="Împărțire salariu brut în net și taxe">' +
          '<i class="sw-s net" style="width:' + pNet + '%" title="Net: ' + fmtMoney(r.net) + ' lei (' + pNet + '%)"></i>' +
          '<i class="sw-s cas" style="width:' + pCas + '%" title="CAS 25%: ' + fmtMoney(r.cas) + ' lei (' + pCas + '%)"></i>' +
          '<i class="sw-s cass" style="width:' + pCass + '%" title="CASS 10%: ' + fmtMoney(r.cass) + ' lei (' + pCass + '%)"></i>' +
          '<i class="sw-s imp" style="width:' + pImp + '%" title="Impozit 10%: ' + fmtMoney(r.impozit) + ' lei (' + pImp + '%)"></i>' +
        '</div>' +
        '<div class="sw-steps">' +
          '<div><span>Brut de bază</span><b>' + fmtMoney(brut) + ' lei</b></div>' +
          '<div class="pos"><span>+ Sporuri ture</span><b>+' + fmtMoney(r.totalSporuri) + ' lei</b></div>' +
          '<div class="neg"><span>− CAS · CASS · Impozit</span><b>−' + fmtMoney(round2(r.cas + r.cass + r.impozit)) + ' lei</b></div>' +
          '<div class="net"><span>= Net în mână</span><b>' + fmtMoney(r.net) + ' lei</b></div>' +
        '</div>' +
      '</div>';
  }

  /* =========================================================================
     6. ANNUAL 12-MONTH ANALYTICS DASHBOARD (Bilanț -> Anual)
     ========================================================================= */
  function computeAnnualData(c, year) {
    const rows = [];
    let totNorma = 0, totWork = 0, totDelta = 0, totNight = 0, totSdsl = 0, totCo = 0, totCm = 0, totRec = 0, posOt = 0;
    for (let m = 0; m < 12; m++) {
      const eng = runEngine(c, year, m);
      const norma = Number(eng.bind.required != null ? eng.bind.required : eng.vars.Norma) || 0;
      const rawWork = Number(eng.bind.worked != null ? eng.bind.worked : (eng.vars.ORE_PONTATE || 0)) || 0;
      const work = Math.max(0, round2(rawWork));
      const night = typeof window.nightHoursInMonth === 'function' ? window.nightHoursInMonth(c, year, m) : 0;
      const sdsl = typeof computeSDSLDetails === 'function' ? computeSDSLDetails(c, year, m).total : 0;
      let co = 0, cm = 0, rec = 0;
      const dim = daysInMonth(year, m);
      for (let d = 1; d <= dim; d++) {
        (c.assignments[key(year, m, d)] || []).forEach(id => {
          const t = typeById(c, id);
          if (!t) return;
          const r = typeof shiftRole === 'function' ? shiftRole(t) : (t.role || '');
          const code = String(t.code || '').toUpperCase();
          if (r === 'co' || code === 'CO') co++;
          else if (r === 'cm' || code === 'CM') cm++;
          else if (r === 'recup' || code === 'R') rec++;
        });
      }
      const hasActivity = work > 0;
      const delta = hasActivity ? round2(work - norma) : 0;
      totNorma = round2(totNorma + norma);
      totWork = round2(totWork + work);
      if (hasActivity) totDelta = round2(totDelta + delta);
      totNight = round2(totNight + night);
      totSdsl = round2(totSdsl + sdsl);
      totCo += co; totCm += cm; totRec += rec;
      if (delta > 0) posOt = round2(posOt + delta);
      rows.push({ m, name: MONTHS_RO[m], short: MONTH_SHORT[m], norma, work, delta, night, sdsl, co, cm, rec });
    }
    return { rows, totNorma, totWork, totDelta, totNight, totSdsl, totCo, totCm, totRec, posOt };
  }

  function exportAnnualCsv(c, year, data) {
    const lines = [['Luna', 'Norma (h)', 'Ore lucrate (h)', 'Sold (h)', 'Noapte (h)', 'SDSL (h)', 'Zile CO', 'Zile CM', 'Recuperari'].join(',')];
    data.rows.forEach(r => {
      lines.push([r.name + ' ' + year, r.norma, r.work, r.delta, r.night, r.sdsl, r.co, r.cm, r.rec].join(','));
    });
    lines.push(['TOTAL ' + year, data.totNorma, data.totWork, data.totDelta, data.totNight, data.totSdsl, data.totCo, data.totCm, data.totRec].join(','));
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pontaj-ture-anual-' + year + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    window.uiToast?.('Rezumatul anual ' + year + ' (.csv) a fost descărcat.', 'ok');
  }

  function renderAnnualDashboard() {
    const root = $('anual-dashboard-root');
    if (!root || typeof cal !== 'function') return;
    const c = cal(), y = c.year;
    const data = computeAnnualData(c, y);
    const maxVal = Math.max(200, ...data.rows.map(r => Math.max(r.norma, r.work)));

    // Build crisp responsive SVG bar chart
    const W = 720, H = 210, padL = 36, padR = 12, padT = 18, padB = 30;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const step = plotW / 12, barW = Math.min(34, step * 0.56);
    const yPos = v => padT + plotH - (Math.max(0, v) / maxVal) * plotH;

    const gridLines = [0, 0.5, 1].map(f => {
      const val = Math.round(maxVal * f);
      const yy = yPos(val);
      return '<line class="an-grid" x1="' + padL + '" y1="' + yy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + yy.toFixed(1) + '" />' +
        '<text class="an-axis" x="' + (padL - 6) + '" y="' + (yy + 4).toFixed(1) + '" text-anchor="end">' + val + '</text>';
    }).join('');

    const bars = data.rows.map((r, i) => {
      const cx = padL + i * step + step / 2;
      const bx = cx - barW / 2;
      const by = yPos(r.work);
      const bh = Math.max(r.work > 0 ? 4 : 1, padT + plotH - by);
      const ny = yPos(r.norma);
      const isActive = r.m === c.month;
      const cls = r.work === 0 ? 'empty' : (r.delta >= 0 ? 'pos' : 'neg');
      return '<g class="an-col' + (isActive ? ' active' : '') + '" data-an-month="' + r.m + '" tabindex="0" role="button" aria-label="' + esc(r.name + ': ' + fmtHours(r.work) + ' h lucrate, normă ' + fmtHours(r.norma) + ' h') + '">' +
        '<rect class="an-hit" x="' + (padL + i * step) + '" y="' + padT + '" width="' + step + '" height="' + (plotH + padB) + '" fill="transparent" />' +
        '<rect class="an-bar ' + cls + '" x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="6" />' +
        '<line class="an-norm" x1="' + (bx - 4).toFixed(1) + '" y1="' + ny.toFixed(1) + '" x2="' + (bx + barW + 4).toFixed(1) + '" y2="' + ny.toFixed(1) + '" />' +
        '<text class="an-lbl" x="' + cx.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle">' + r.short + '</text>' +
      '</g>';
    }).join('');

    root.innerHTML =
      '<div class="sec-head-clean">' +
        '<div>' +
          '<h2 class="topic-title">Tablou anual · ' + y + '</h2>' +
          '<p class="hint" style="margin:2px 0 0">Evoluția pe toate cele 12 luni. Apasă orice bară sau lună din tabel pentru a sări direct în calendar.</p>' +
        '</div>' +
        '<div class="row wrap-row" style="gap:8px">' +
          '<div class="period-step"><button type="button" id="an-yr-prev" aria-label="Anul anterior">‹</button><span>' + y + '</span><button type="button" id="an-yr-next" aria-label="Anul următor">›</button></div>' +
          '<button type="button" class="mini-btn primary" id="an-export-csv">' + SVG.dl + ' Export anual (.csv)</button>' +
        '</div>' +
      '</div>' +
      '<div class="an-kpis">' +
        '<div class="an-kpi"><span>Ore lucrate (' + y + ')</span><b>' + fmtHours(data.totWork) + ' h</b><small>normă an: ' + fmtHours(data.totNorma) + ' h</small></div>' +
        '<div class="an-kpi"><span>Ore suplim. cumulate</span><b class="' + (data.posOt > 180 ? 'is-neg' : 'is-pos') + '">+' + fmtHours(data.posOt) + ' h</b><small>plafon standard: 180 h/an</small></div>' +
        '<div class="an-kpi"><span>Noapte / SDSL</span><b>' + fmtHours(data.totNight) + 'h / ' + fmtHours(data.totSdsl) + 'h</b><small>total pe 12 luni</small></div>' +
        '<div class="an-kpi"><span>Concedii &amp; Recup.</span><b>' + data.totCo + ' CO · ' + data.totCm + ' CM</b><small>' + data.totRec + ' recuperări marcate</small></div>' +
      '</div>' +
      '<div class="an-chart-card">' +
        '<div class="an-chart-legend">' +
          '<span><i class="an-dot pos"></i>La normă / Plus</span>' +
          '<span><i class="an-dot neg"></i>Sub normă</span>' +
          '<span><i class="an-line-ico"></i>Țintă normă lunară</span>' +
        '</div>' +
        '<svg class="an-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet">' + gridLines + bars + '</svg>' +
      '</div>' +
      '<div class="an-table-wrap">' +
        '<table class="an-table">' +
          '<thead><tr><th>Lună</th><th>Normă</th><th>Lucrat</th><th>Sold</th><th>Noapte</th><th>SDSL</th><th>CO</th></tr></thead>' +
          '<tbody>' +
            data.rows.map(r =>
              '<tr class="' + (r.m === c.month ? 'is-cur' : '') + '" data-an-month="' + r.m + '">' +
                '<td><b>' + esc(r.name) + '</b></td>' +
                '<td>' + fmtHours(r.norma) + ' h</td>' +
                '<td>' + (r.work > 0 ? fmtHours(r.work) + ' h' : '—') + '</td>' +
                '<td class="' + (r.work === 0 ? '' : (r.delta > 0 ? 'is-pos' : r.delta < 0 ? 'is-neg' : '')) + '">' + (r.work > 0 ? ((r.delta > 0 ? '+' : r.delta < 0 ? '−' : '') + fmtHours(Math.abs(r.delta)) + ' h') : '—') + '</td>' +
                '<td>' + (r.night > 0 ? fmtHours(r.night) + ' h' : '—') + '</td>' +
                '<td>' + (r.sdsl > 0 ? fmtHours(r.sdsl) + ' h' : '—') + '</td>' +
                '<td>' + (r.co > 0 ? r.co + ' z' : '—') + '</td>' +
              '</tr>'
            ).join('') +
          '</tbody>' +
          '<tfoot><tr><td>TOTAL ' + y + '</td><td>' + fmtHours(data.totNorma) + ' h</td><td>' + fmtHours(data.totWork) + ' h</td><td>' + (data.totDelta > 0 ? '+' : data.totDelta < 0 ? '−' : '') + fmtHours(Math.abs(data.totDelta)) + ' h</td><td>' + fmtHours(data.totNight) + ' h</td><td>' + fmtHours(data.totSdsl) + ' h</td><td>' + data.totCo + ' z</td></tr></tfoot>' +
        '</table>' +
      '</div>';

    $('an-yr-prev').onclick = () => { c.year--; saveState(); renderAll(); };
    $('an-yr-next').onclick = () => { c.year++; saveState(); renderAll(); };
    $('an-export-csv').onclick = () => exportAnnualCsv(c, y, data);
    root.querySelectorAll('[data-an-month]').forEach(el => {
      el.onclick = () => {
        c.month = Number(el.dataset.anMonth);
        c.view = 'month';
        saveState();
        renderAll();
        window.setAppView?.('calendar');
      };
    });
  }

  /* =========================================================================
     7. INLINE 222-ACT LIVE SEARCH & FULL-YEAR HOLIDAYS TIMELINE (Legislație)
     ========================================================================= */
  let libPromise = null;
  function loadSectorLib() {
    if (window.PTSectorLibrary) return Promise.resolve(window.PTSectorLibrary);
    if (!libPromise) {
      libPromise = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'modules/sector-library.js';
        s.onload = () => resolve(window.PTSectorLibrary);
        s.onerror = () => { libPromise = null; reject(new Error('offline-lib')); };
        document.head.appendChild(s);
      });
    }
    return libPromise;
  }

  function wireInlineLibSearch() {
    const inp = $('lib-inline-search');
    const clearBtn = $('lib-inline-clear');
    const out = $('lib-inline-results');
    const chips = $('lib-quick-chips');
    if (!inp || !out || inp.dataset.wired) return;
    inp.dataset.wired = '1';

    let cacheItems = null;
    async function runSearch(rawQ) {
      const q = String(rawQ || '').trim();
      if (clearBtn) clearBtn.hidden = !q;
      if (!q) {
        out.hidden = true;
        out.innerHTML = '';
        return;
      }
      out.hidden = false;
      out.innerHTML = '<div class="lir-loading">Se caută în cele 222 acte offline…</div>';
      try {
        const lib = await loadSectorLib();
        if (!cacheItems) {
          cacheItems = Object.keys(lib).map(k => {
            const act = lib[k];
            const text = fold([act.code, act.title, act.summary, act.celex, k].join(' ')).replace(/(\d)\.(?=\d{3}\b)/g, '$1');
            return { key: k, act, text, words: text.split(/[^a-z0-9]+/).filter(Boolean) };
          });
        }
        const terms = fold(q).replace(/(\d)\.(?=\d{3}\b)/g, '$1').split(/[^a-z0-9]+/).filter(w => w && !['nr', 'din', 'de', 'la'].includes(w));
        const sisHit = window.PTSis?.matches?.(q);
        const found = cacheItems.filter(it => terms.every(t => it.words.some(w => (/^\d+$/.test(t) || ['sis', 'sins', 'sirene'].includes(t)) ? w === t : w.startsWith(t))));
        const top = found.slice(0, 8);
        let html = '';
        if (sisHit) {
          html += '<button type="button" class="lir-row is-sis" data-lir-sis><div><strong>Ghid SIS / SINS &amp; 20 anexe SIRENE</strong><span>Semnalări, proceduri operaționale și formulare Schengen (offline)</span></div><em>Deschide →</em></button>';
        }
        html += top.map(({ key: k, act }) =>
          '<button type="button" class="lir-row" data-lir-key="' + esc(k) + '">' +
            '<div><strong>' + esc(act.code) + '</strong><span>' + esc(act.summary || act.title) + '</span></div>' +
            '<em>Citește →</em>' +
          '</button>'
        ).join('');
        if (!top.length && !sisHit) {
          html = '<div class="lir-empty">Niciun act găsit pentru „' + esc(q) + '”. Încearcă numărul și anul actului (ex. 153/2017).</div>';
        } else if (found.length > 8) {
          html += '<div class="lir-more"><button type="button" class="mini-btn" id="lir-open-all">Vezi toate cele ' + found.length + ' acte în Bibliotecă →</button></div>';
        }
        out.innerHTML = html;
        out.querySelectorAll('[data-lir-key]').forEach(b => {
          b.onclick = () => window.SectorReader?.open?.(b.dataset.lirKey);
        });
        out.querySelector('[data-lir-sis]')?.addEventListener('click', () => window.PTSis?.open?.());
        $('lir-open-all')?.addEventListener('click', () => window.SectorReader?.open?.());
      } catch (e) {
        out.innerHTML = '<div class="lir-empty">Biblioteca nu a putut fi încărcată. Apasă „Deschide Biblioteca →”.</div>';
      }
    }

    inp.addEventListener('input', () => runSearch(inp.value));
    inp.addEventListener('focus', () => { loadSectorLib().catch(() => {}); });
    clearBtn?.addEventListener('click', () => { inp.value = ''; runSearch(''); inp.focus(); });
    chips?.addEventListener('click', e => {
      const b = e.target.closest('[data-lq]');
      if (!b) return;
      inp.value = b.dataset.lq;
      runSearch(inp.value);
    });
  }

  // Full-Year Holidays Timeline
  let daysScope = 'month';
  function renderYearHolidays() {
    const yearBox = $('resource-days-year');
    const monthBox = $('resource-days');
    if (!yearBox || !monthBox || typeof cal !== 'function') return;
    if (daysScope !== 'year') {
      yearBox.hidden = true;
      monthBox.hidden = false;
      return;
    }
    monthBox.hidden = true;
    yearBox.hidden = false;
    const c = cal(), y = c.year;
    const cat = $('days-category')?.value || 'legal';
    let totalCount = 0, weekdayCount = 0;
    const monthCards = [];

    for (let m = 0; m < 12; m++) {
      const dim = daysInMonth(y, m);
      const items = [];
      for (let d = 1; d <= dim; d++) {
        const hs = holidaysFor(y, m, d).filter(h => h.cat === cat);
        hs.forEach(h => {
          const prev = items[items.length - 1];
          if (cat === 'vacanta' && prev && prev.name === h.name && prev.to === d - 1) {
            prev.to = d;
          } else {
            const dow = new Date(y, m, d).getDay();
            items.push({ from: d, to: d, name: HOL_FULL[h.name] || h.name, wk: dow >= 1 && dow <= 5, dow });
          }
        });
      }
      if (!items.length) continue;
      items.forEach(it => {
        const span = it.to - it.from + 1;
        totalCount += span;
        if (cat === 'legal' && it.wk) weekdayCount++;
      });
      monthCards.push(
        '<div class="dy-month">' +
          '<button type="button" class="dy-m-head" data-dy-jump="' + m + '"><b>' + esc(MONTHS_RO[m]) + '</b><span>' + items.length + '</span></button>' +
          '<div class="dy-m-list">' +
            items.map(it => {
              const dTxt = it.from === it.to
                ? (it.from + ' <small>' + DN_SHORT[it.dow] + '</small>')
                : (it.from + '–' + it.to + ' <small>' + (it.to - it.from + 1) + 'z</small>');
              const tag = cat === 'legal'
                ? (it.wk ? '<em class="dy-tag wk">L–V · −normă</em>' : '<em class="dy-tag wknd">Weekend</em>')
                : '';
              return '<div class="dy-row"><span class="dy-d">' + dTxt + '</span><span class="dy-n">' + esc(it.name) + '</span>' + tag + '</div>';
            }).join('') +
          '</div>' +
        '</div>'
      );
    }

    const summary = cat === 'legal'
      ? ('<b>' + totalCount + ' zile libere legale</b> în ' + y + ' · <b>' + weekdayCount + '</b> pică L–V (reduc norma) · ' + (totalCount - weekdayCount) + ' în weekend')
      : ('<b>' + totalCount + ' zile</b> în categoria <b>' + esc(CAT_FULL[cat] || cat) + '</b> pentru anul ' + y);

    yearBox.innerHTML =
      '<div class="dy-summary">' + summary + '</div>' +
      '<div class="dy-grid">' + (monthCards.join('') || '<p class="hint">Nu există zile în această categorie pentru ' + y + '.</p>') + '</div>';

    yearBox.querySelectorAll('[data-dy-jump]').forEach(b => {
      b.onclick = () => {
        c.month = Number(b.dataset.dyJump);
        c.view = 'month';
        saveState();
        renderAll();
        window.setAppView?.('calendar');
      };
    });
  }

  function wireDaysScope() {
    const seg = $('days-scope-seg');
    if (!seg || seg.dataset.wired) return;
    seg.dataset.wired = '1';
    seg.onclick = e => {
      const b = e.target.closest('[data-dscope]');
      if (!b) return;
      daysScope = b.dataset.dscope === 'year' ? 'year' : 'month';
      seg.querySelectorAll('[data-dscope]').forEach(x => {
        const on = x.dataset.dscope === daysScope;
        x.classList.toggle('on', on);
        x.setAttribute('aria-selected', String(on));
      });
      renderYearHolidays();
    };
    $('days-category')?.addEventListener('change', () => {
      if (daysScope === 'year') renderYearHolidays();
    });
  }

  /* =========================================================================
     8. 10-SECOND VISUAL PROFESSION & PATTERN SETUP WIZARD
     ========================================================================= */
  const PROF_GROUPS = [
    { id: 'mai', title: 'MAI, Ordine Publică & Apărare', ids: ['pol-8h', 'pol', 'pfr', 'jand', 'isu', 'anp', 'local'] },
    { id: 'med', title: 'Sănătate & Gărzi', ids: ['med', 'asis', 'asis-8h'] },
    { id: 'civ', title: 'Privat, Bugetar & Industrie', ids: ['priv', 'bug', 'ind', 'paza', 'trans'] }
  ];

  function openQuickSetupWizard() {
    if (!window.Professions?.list || typeof cal !== 'function') return;
    const c = cal();
    const list = window.Professions.list;
    let selectedId = c.profession || c.domain || 'pol';
    if (!list.some(p => p.id === selectedId)) selectedId = list[0].id;

    const dlg = document.createElement('dialog');
    dlg.className = 'sector-reader pt-redesign-dlg chronos-setup-dlg';
    dlg.setAttribute('aria-label', 'Configurare rapidă profil profesional');

    const renderBody = () => {
      const selProf = list.find(p => p.id === selectedId) || list[0];
      const groupsHtml = PROF_GROUPS.map(g => {
        const items = g.ids.map(id => list.find(p => p.id === id)).filter(Boolean);
        return '<div class="qsw-group">' +
          '<div class="qsw-g-title">' + esc(g.title) + '</div>' +
          '<div class="qsw-grid">' +
            items.map(p => {
              const on = p.id === selectedId;
              return '<button type="button" class="qsw-card' + (on ? ' on' : '') + '" data-qsw-id="' + esc(p.id) + '" style="--q-acc:' + esc(p.accent || '#1D9E75') + '">' +
                '<div class="qsw-c-top"><span class="qsw-dot"></span><b>' + esc(p.short) + '</b></div>' +
                '<div class="qsw-c-meta">' + esc(p.pattern) + ' · ' + p.dayH + 'h/' + p.nightH + 'h · ' + p.co + ' CO</div>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>';
      }).join('');

      dlg.innerHTML =
        '<header>' +
          '<div><h2>Configurare rapidă (10 secunde)</h2><small>Alege meseria ta — setăm automat norma, turele, zilele CO, culoarea și legislația relevantă.</small></div>' +
          '<button type="button" class="mini-btn" data-qsw-close>Închide</button>' +
        '</header>' +
        '<div class="reader-body qsw-body" tabindex="0">' +
          groupsHtml +
          '<div class="qsw-preview" style="--q-acc:' + esc(selProf.accent || '#1D9E75') + '">' +
            '<div class="qsw-p-head"><b>' + esc(selProf.label) + '</b><span>' + esc(selProf.pattern) + ' · ' + selProf.co + ' zile CO' + (selProf.cos ? ' + ' + selProf.cos + ' COS' : '') + '</span></div>' +
            '<p>' + esc(selProf.desc) + '</p>' +
            '<div class="qsw-controls">' +
              '<label>Prima zi a ciclului în ' + esc(MONTHS_RO[c.month]) + ' <input type="number" id="qsw-start" class="ore-input small" value="' + (c.genStart || 1) + '" min="1" max="' + daysInMonth(c.year, c.month) + '" /></label>' +
              '<label class="chk"><input type="checkbox" id="qsw-gen" checked /> Generează automat programul pe ' + esc(MONTHS_RO[c.month] + ' ' + c.year) + '</label>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<footer class="qsw-foot">' +
          '<button type="button" class="mini-btn ghost" data-qsw-only>Aplică doar profilul</button>' +
          '<button type="button" class="mini-btn primary" data-qsw-apply>' + SVG.spark + ' Aplică profilul &amp; Generează luna</button>' +
        '</footer>';

      dlg.querySelector('[data-qsw-close]').onclick = () => dlg.close();
      dlg.querySelectorAll('[data-qsw-id]').forEach(b => {
        b.onclick = () => { selectedId = b.dataset.qswId; renderBody(); };
      });
      const finish = doGen => {
        const startDay = Math.max(1, Math.min(daysInMonth(c.year, c.month), Number(dlg.querySelector('#qsw-start')?.value || 1) || 1));
        window.Professions.apply(selectedId);
        const curC = cal();
        curC.genStart = startDay;
        curC.genScope = 'month';
        const gs = $('gen-start');
        if (gs) gs.value = String(startDay);
        saveState();
        renderAll();
        dlg.close();
        if (doGen) {
          if (typeof generatePattern === 'function') generatePattern();
          else $('gen-pattern')?.click();
        } else {
          window.uiToast?.('Profilul „' + selProf.short + '” a fost aplicat.', 'ok');
        }
      };
      dlg.querySelector('[data-qsw-only]').onclick = () => finish(false);
      dlg.querySelector('[data-qsw-apply]').onclick = () => finish(!!dlg.querySelector('#qsw-gen')?.checked);
    };

    document.body.appendChild(dlg);
    dlg.onclose = () => dlg.remove();
    renderBody();
    dlg.showModal();
  }

  // Gentle dismissible empty-month quick-start prompt in Calendar
  let emptyBannerDismissed = false;
  function syncEmptyMonthBanner() {
    const calWrap = document.querySelector('#sec-calendar .wb-cal');
    if (!calWrap || typeof cal !== 'function') return;
    const c = cal();
    const prefix = c.year + '-' + String(c.month + 1).padStart(2, '0') + '-';
    const hasAny = Object.keys(c.assignments || {}).some(k => k.startsWith(prefix) && (c.assignments[k] || []).length > 0);
    let banner = $('chronos-empty-cta');
    if (hasAny || emptyBannerDismissed) {
      if (banner) banner.hidden = true;
      return;
    }
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'chronos-empty-cta';
      banner.className = 'chronos-empty-cta';
      banner.innerHTML =
        '<div class="cec-copy"><b>' + esc(MONTHS_RO[c.month] + ' ' + c.year) + ' este liber</b><span>Configurează meseria și generează turele în 10 secunde, sau atinge zilele manual.</span></div>' +
        '<div class="cec-btns">' +
          '<button type="button" class="mini-btn primary" id="cec-setup">' + SVG.spark + ' Configurare 10 sec.</button>' +
          '<button type="button" class="mini-btn ghost" id="cec-hide" title="Ascunde">✕</button>' +
        '</div>';
      const header = calWrap.querySelector('.cal-header');
      if (header) header.after(banner);
      else calWrap.prepend(banner);
      $('cec-setup').onclick = openQuickSetupWizard;
      $('cec-hide').onclick = () => { emptyBannerDismissed = true; banner.hidden = true; };
    } else {
      const b = banner.querySelector('b');
      if (b) b.textContent = MONTHS_RO[c.month] + ' ' + c.year + ' este liber';
      banner.hidden = false;
    }
  }

  /* =========================================================================
     WIRING & REFRESH ORCHESTRATION
     ========================================================================= */
  $('btn-open-quick-setup')?.addEventListener('click', openQuickSetupWizard);

  function wireInputs() {
    syncKeepMirror();
    wireInlineLibSearch();
    wireDaysScope();
    ['tura-type', 'gen-scope', 'gen-start', 'gen-from-d', 'gen-from-m', 'gen-from-y', 'gen-to-d', 'gen-to-m', 'gen-to-y'].forEach(id => {
      const el = $(id);
      if (el && !el.dataset.chronosWired) {
        el.dataset.chronosWired = '1';
        el.addEventListener('change', () => { renderPatternCards(); renderPlanImpact(); });
        el.addEventListener('input', renderPlanImpact);
      }
    });
    ['est-brut', 'est-dep', 'est-pn', 'est-pe', 'est-pw', 'est-pl', 'est-paid', 'est-u26'].forEach(id => {
      const el = $(id);
      if (el && !el.dataset.chronosSalWired) {
        el.dataset.chronosSalWired = '1';
        el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
          setTimeout(() => {
            renderSalaryWaterfall();
            window.PontajRedesign?.updateBilantKpis?.();
          }, 0);
        });
      }
    });
  }

  let refreshTimer = null;
  function refreshAll() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      wireInputs();
      renderPatternCards();
      renderPlanImpact();
      renderConcediiPlanner();
      renderComplianceGuard();
      renderHoursComposition();
      renderSalaryWaterfall();
      renderAnnualDashboard();
      if (daysScope === 'year') renderYearHolidays();
      syncEmptyMonthBanner();
    }, 0);
  }

  // Hook into global render triggers cleanly
  ['renderCalendar', 'renderCalc', 'renderSDSL', 'renderSalary', 'renderPalettes', 'previewPattern'].forEach(fn => {
    if (typeof window[fn] === 'function') {
      const orig = window[fn];
      window[fn] = function () {
        const out = orig.apply(this, arguments);
        refreshAll();
        return out;
      };
    }
  });

  window.PontajChronos = {
    openDaySheet: openChronosDaySheet,
    closeDaySheet,
    openQuickSetupWizard,
    refresh: refreshAll
  };

  refreshAll();
})();
