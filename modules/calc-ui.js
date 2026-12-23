/* Pontaj Ture — „Studio de calcul” (panou lateral non-blocant, lângă calendar):
   îți permite să construiești de la zero sau din șabloane: Norma lunii (28/29/30/31 zile automat),
   roluri semantice, abrevieri (ture), constante, variabile (categorii), formule, carduri și legături,
   cu calendarul vizibil și interactiv în timp real lângă editor. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return escapeHtml(String(s == null ? '' : s)); };
  var lastExpr = null, timer = null;
  var activeTab = 'profil'; // profil | ture | variabile | formule | afisare
  var chipGroup = 'cal';    // cal | vars | funcs
  var isOpen = false, isPeeking = false;

  var FORMATS = [['ore', 'ore (14 h)'], ['ore+', 'ore cu semn (+3 h)'], ['zile', 'zile'], ['nr', 'număr simplu'], ['lei', 'lei'], ['proc', 'procent']];
  var HOURS_MODES = [['own', 'orele tipului (cu modificările din zi)'], ['under', 'orele turei de dedesubt (pentru R, X)'], ['effective', 'orele pontate ale zilei'], ['count', 'numără zilele']];
  var DAY_FILTERS = [['all', 'toate zilele'], ['workdays', 'doar zile lucrătoare'], ['weekend', 'doar weekend'], ['legal', 'doar sărbători legale'], ['nonworking', 'weekend + sărbători legale']];
  var EFFECT_SHORT = { work: '+ ore lucrate', zero: '0 ore', cancel: 'anulează tura', leave: 'concediu' };
  var BIND_LABELS = [
    ['worked', 'Ore pontate (cardul „ore pontate”)'],
    ['required', 'Norma / obligația (cardul „norma lunară”)'],
    ['planned', 'Ore planificate în serviciu'],
    ['delta', 'Ore extra / minus (cardul sold)'],
    ['carryOut', 'Report către luna viitoare'],
    ['freePrev', 'Ore din luna trecută pentru recuperare'],
    ['freeBase', 'Ore ale lunii curente pentru ture libere'],
    ['overtime', 'Ore suplimentare pentru estimarea salariului']
  ];
  var FUNC_SNIPPETS = [
    ['IF(cond, da, nu)', 'IF(S > 0, S, 0)', 'Condiție: dacă e adevărată ia „da”, altfel „nu” (merg și ; și ,)'],
    ['MAX(a, b)', 'MAX(0, )', 'Maximul dintre valori'],
    ['MIN(a, b)', 'MIN(, )', 'Minimul dintre valori'],
    ['ABS(x)', 'ABS()', 'Valoarea absolută (fără semn)'],
    ['ROUND(x, 2)', 'ROUND(, 2)', 'Rotunjire la zecimale'],
    ['FLOOR(x)', 'FLOOR()', 'Rotunjire în jos'],
    ['CEIL(x)', 'CEIL()', 'Rotunjire în sus'],
    ['SUM(a, b)', 'SUM(, )', 'Suma valorilor']
  ];

  function C() { return cal(); }
  function P() { return calcProfile(); }
  function persist() { saveState(); try { renderAll(); } catch (e) {} }
  function soft() { clearTimeout(timer); timer = setTimeout(function () { persist(); refreshLive(); }, 250); }
  function uid(prefix) { return prefix + Math.random().toString(36).slice(2, 7); }
  function opt(list, cur) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(cur) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function inp(list, i, f, val, kind, extra) { return '<input class="ce-in" data-list="' + list + '" data-i="' + i + '" data-f="' + f + '" data-kind="' + (kind || 'text') + '" value="' + esc(val) + '" ' + (extra || '') + ' />'; }
  function sel(list, i, f, opts, cur) { return '<select class="ce-in" data-list="' + list + '" data-i="' + i + '" data-f="' + f + '" data-kind="text">' + opt(opts, cur) + '</select>'; }
  function chk(list, i, f, val, label) { return '<label class="ce-chk"><input type="checkbox" data-list="' + list + '" data-i="' + i + '" data-f="' + f + '" data-kind="bool"' + (val !== false && val ? ' checked' : '') + ' /> ' + label + '</label>'; }

  /* ---------- Container lateral non-blocant (lângă calendar) ---------- */
  var studio = document.createElement('aside');
  studio.id = 'calc-studio';
  studio.className = 'calc-studio';
  studio.setAttribute('aria-label', 'Studio de calcul');
  studio.innerHTML =
    '<div class="cs-head">' +
      '<div class="cs-title"><strong>Studio de calcul</strong><span id="cs-month-tag" class="tag"></span></div>' +
      '<div class="cs-head-actions">' +
        '<button type="button" class="mini-btn ghost cs-peek-btn" id="cs-peek" title="Ascunde temporar ca să lucrezi pe calendar">👁 Calendar</button>' +
        '<button type="button" class="modal-close" id="cs-close" aria-label="Închide studioul de calcul">✕</button>' +
      '</div>' +
    '</div>' +
    '<div class="cs-tabs" role="tablist">' +
      '<button type="button" class="cs-tab" data-ctab="profil">Profil și normă</button>' +
      '<button type="button" class="cs-tab" data-ctab="ture">Ture și roluri</button>' +
      '<button type="button" class="cs-tab" data-ctab="variabile">Variabile</button>' +
      '<button type="button" class="cs-tab" data-ctab="formule">Formule</button>' +
      '<button type="button" class="cs-tab" data-ctab="afisare">Carduri și legături</button>' +
    '</div>' +
    '<div class="cs-body" id="cs-body"></div>' +
    '<div class="cs-foot" id="cs-foot"></div>';
  document.body.appendChild(studio);

  // Pastilă plutitoare pe mobil când apeși „👁 Calendar” ca să vezi calendarul și să revii într-un click
  var peekBar = document.createElement('div');
  peekBar.id = 'cs-peek-bar';
  peekBar.className = 'cs-peek-bar';
  peekBar.innerHTML = '<span id="cs-peek-stats">Studio de calcul</span><button type="button" class="mini-btn primary" id="cs-unpeek">🧮 Reia editarea</button><button type="button" class="mini-btn ghost" id="cs-peek-close" aria-label="Închide">✕</button>';
  document.body.appendChild(peekBar);

  function openStudio(tab, focusIdx) {
    if (tab) activeTab = tab;
    isOpen = true;
    isPeeking = false;
    studio.classList.add('open');
    studio.classList.remove('peeking');
    peekBar.classList.remove('show');
    document.body.classList.add('calc-studio-open');
    renderStudio();
    if (focusIdx != null) {
      setTimeout(function () {
        var el = studio.querySelector('[data-card-idx="' + focusIdx + '"]');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('cs-flash');
          setTimeout(function () { el.classList.remove('cs-flash'); }, 1500);
        }
      }, 60);
    }
  }
  function closeStudio() {
    isOpen = false;
    isPeeking = false;
    studio.classList.remove('open', 'peeking');
    peekBar.classList.remove('show');
    document.body.classList.remove('calc-studio-open');
  }
  function togglePeek(on) {
    if (!isOpen) return;
    isPeeking = on == null ? !isPeeking : !!on;
    studio.classList.toggle('peeking', isPeeking);
    peekBar.classList.toggle('show', isPeeking);
    if (isPeeking) document.body.classList.remove('calc-studio-open');
    else document.body.classList.add('calc-studio-open');
    refreshLive();
  }

  $('cs-close').onclick = closeStudio;
  $('cs-peek').onclick = function () { togglePeek(true); };
  $('cs-unpeek').onclick = function () { togglePeek(false); };
  $('cs-peek-close').onclick = closeStudio;
  studio.querySelectorAll('[data-ctab]').forEach(function (b) {
    b.onclick = function () { activeTab = b.dataset.ctab; renderStudio(); };
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen && !document.querySelector('.dlg-overlay')) closeStudio();
  });

  /* ---------- Bara lipită cu variabile + valori live ---------- */
  function chipPaletteHtml(p, res) {
    var vars = (res && res.vars) || {};
    var calList = CalcEngine.BUILTIN_VARS.filter(function (b) { return b[2] === 'cal'; });
    var pontajList = CalcEngine.BUILTIN_VARS.filter(function (b) { return b[2] !== 'cal'; });
    var userList = [];
    (p.constants || []).forEach(function (c) { userList.push([c.id, c.label || 'Constantă']); });
    (p.categories || []).forEach(function (c) { userList.push([c.id, c.label || c.id]); });
    (p.formulas || []).forEach(function (f) { userList.push([f.id, f.label || f.id]); });

    function renderVarChips(list) {
      if (!list.length) return '<span class="hint">Nu ai definit încă variabile sau constante. Adaugă în fila „Variabile”.</span>';
      return list.map(function (v) {
        var val = vars[v[0]];
        var valTxt = val != null && isFinite(Number(val)) ? ' <b>' + esc(CalcEngine.fmt(val, 'nr')) + '</b>' : '';
        return '<button type="button" class="ce-chip" data-ins="' + esc(v[0]) + '" title="' + esc(v[1]) + '">' + esc(v[0]) + valTxt + '</button>';
      }).join('');
    }
    var body = '';
    if (chipGroup === 'cal') {
      body = renderVarChips(calList);
    } else if (chipGroup === 'vars') {
      body = renderVarChips(userList.concat(pontajList));
    } else {
      body = FUNC_SNIPPETS.map(function (f) {
        return '<button type="button" class="ce-chip func" data-ins="' + esc(f[1]) + '" title="' + esc(f[2]) + '">' + esc(f[0]) + '</button>';
      }).join('');
    }
    return '<div class="cs-palette">' +
      '<div class="cs-pal-tabs">' +
        '<span class="cs-pal-lbl">Inserează în formulă:</span>' +
        '<button type="button" class="cs-ptab' + (chipGroup === 'cal' ? ' on' : '') + '" data-cgrp="cal">Calendar & Normă</button>' +
        '<button type="button" class="cs-ptab' + (chipGroup === 'vars' ? ' on' : '') + '" data-cgrp="vars">Variabilele tale</button>' +
        '<button type="button" class="cs-ptab' + (chipGroup === 'funcs' ? ' on' : '') + '" data-cgrp="funcs">Funcții</button>' +
      '</div>' +
      '<div class="ce-chips">' + body + '</div>' +
    '</div>';
  }

  /* ---------- Randarea filelor din Studio ---------- */
  function renderTabProfil(c, cc, p, res) {
    var st = (typeof monthCalendarStats === 'function') ? monthCalendarStats(c.year, c.month) : { dim: daysInMonth(c.year, c.month), workN: 0, nonWorkN: 0, weekendN: 0, legalWeekdayN: 0, normaAuto: getNorma(c.year, c.month) };
    var normaIdx = (p.formulas || []).findIndex(function (f) { return f.id === 'Norma'; });
    var normaF = normaIdx >= 0 ? p.formulas[normaIdx] : null;
    var oreZiIdx = (p.constants || []).findIndex(function (k) { return k.id === 'ORE_ZI_NORMA'; });
    var ov = (c.monthNormOverrides || {})[monthKey(c.year, c.month)];
    var effNorm = (res && res.vars && res.vars.Norma != null) ? res.vars.Norma : getNorma(c.year, c.month);

    var legalWeekendN = Math.max(0, (st.legalN || 0) - (st.legalWeekdayN || 0));
    var legalNote = st.legalN
      ? '<p class="hint" style="margin:0">În ' + esc(MONTHS_RO[c.month]) + ' ' + c.year + ' sunt <b>' + st.legalN + ' ' + (st.legalN === 1 ? 'zi liberă legală' : 'zile libere legale') + '</b>' +
        (legalWeekendN > 0
          ? ' (<b>' + st.legalWeekdayN + '</b> pică L–V și scad norma; <b>' + legalWeekendN + '</b> ' + (legalWeekendN === 1 ? 'pică în weekend' : 'pică în weekend') + ', deja inclusă în cele ' + st.weekendN + ' zile de weekend).'
          : ' (toate pică L–V și scad norma).') + '</p>'
      : '';

    var profOpts = window.Professions
      ? '<label class="ce-f grow">Meserie (configurează tot automat) <select id="ce-prof">' +
          '<option value="">— alege o meserie —</option>' +
          Professions.list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === c.domain ? ' selected' : '') + '>' + x.icon + ' ' + esc(x.label) + '</option>'; }).join('') +
        '</select></label>'
      : '';

    return '<div class="cs-card">' +
      '<div class="cs-card-head"><h3>Profil activ</h3></div>' +
      (profOpts ? '<div class="ce-row">' + profOpts + '</div>' : '') +
      '<div class="ce-row">' +
        '<label class="ce-f grow">Profil de calcul <select id="ce-profile">' + cc.profiles.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === cc.activeId ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></label>' +
        '<label class="ce-f grow">Denumire <input id="ce-pname" class="ce-in" maxlength="60" value="' + esc(p.name) + '" /></label>' +
      '</div>' +
      '<div class="ce-row">' +
        '<button type="button" class="mini-btn primary" data-act="new-empty">+ De la zero (gol)</button>' +
        '<button type="button" class="mini-btn" data-act="new-profile">+ Din șablon</button>' +
        '<button type="button" class="mini-btn" data-act="dup-profile">Duplică</button>' +
        '<button type="button" class="mini-btn" data-act="tpl-profile">Înlocuiește cu șablon</button>' +
        '<button type="button" class="mini-btn" data-act="export">⬇ Exportă</button>' +
        '<button type="button" class="mini-btn" data-act="import">⬆ Importă</button>' +
        '<button type="button" class="mini-btn danger" data-act="del-profile">🗑 Șterge</button>' +
      '</div>' +
    '</div>' +

    '<div class="cs-card cs-norm-card">' +
      '<div class="cs-card-head"><h3>Norma lunară de lucru (' + esc(MONTHS_RO[c.month]) + ' ' + c.year + ')</h3><strong class="cs-big-val" data-live="norma">' + esc(CalcEngine.fmt(effNorm, 'ore')) + '</strong></div>' +
      '<p class="hint">Calendarul calculează automat numărul de zile al fiecărei luni (<b>28, 29, 30 sau 31 zile</b>, inclusiv ani bisecți) și scade weekendurile și sărbătorile legale care pică L–V:</p>' +
      '<div class="cs-facts">' +
        '<div><span>ZILE_LUNA</span><b>' + st.dim + '</b></div>' +
        '<div><span>ZILE_LUCRATOARE</span><b>' + st.workN + '</b></div>' +
        '<div><span>ZILE_WEEKEND</span><b>' + st.weekendN + '</b></div>' +
        '<div title="Total zile libere legale în lună (inclusiv cele din weekend)"><span>ZILE_LEGALE</span><b>' + (st.legalN || 0) + (legalWeekendN > 0 ? ' <small>(' + st.legalWeekdayN + ' L–V)</small>' : '') + '</b></div>' +
        '<div><span>ZILE_NELUCRATOARE</span><b>' + st.nonWorkN + '</b></div>' +
        '<div><span>NORMA_AUTO</span><b>' + st.normaAuto + ' h</b></div>' +
      '</div>' +
      legalNote +
      (normaF
        ? '<label class="ce-f">Formula pentru Norma (se aplică automat tuturor lunilor)' +
            '<input class="ce-in expr-in mono" data-list="formulas" data-i="' + normaIdx + '" data-f="expr" data-kind="text" value="' + esc(normaF.expr) + '" />' +
          '</label>' +
          (oreZiIdx >= 0
            ? '<div class="ce-row"><label class="ce-f">Ore normă / zi lucrătoare (ORE_ZI_NORMA) ' + inp('constants', oreZiIdx, 'value', p.constants[oreZiIdx].value, 'num', 'type="number" min="1" max="24" step="0.5"') + '</label>'
            : '<div class="ce-row">') +
          '<button type="button" class="mini-btn" data-norm-preset="8">8h × zile lucrătoare</button>' +
          '<button type="button" class="mini-btn" data-norm-preset="7">7h × zile lucrătoare</button>' +
          '<button type="button" class="mini-btn" data-norm-preset="manual">Formula (ZILE_LUNA − ZILE_NELUCRATOARE) × 8</button>' +
          '</div>'
        : '<p class="hint">Acest profil nu are o formulă proprie pentru <code>Norma</code> (folosește implicit <code>ZILE_LUCRATOARE × 8 = ' + st.normaAuto + ' h</code>). O poți defini manual de la zero:</p>' +
          '<div class="ce-row"><button type="button" class="mini-btn primary" data-act="add-norma-formula">+ Adaugă formula Norma (editabilă)</button></div>'
      ) +
      '<label class="ce-f" style="margin-top:6px">Suprascriere manuală doar pentru ' + esc(MONTHS_RO[c.month]) + ' ' + c.year + ' (variabila NORMA_MANUALA; gol = automat)' +
        '<input id="ce-norm" class="ce-in" type="number" min="0" max="744" step="0.5" placeholder="Automat (' + st.normaAuto + ' h)" value="' + esc(ov == null ? '' : ov) + '" />' +
      '</label>' +
    '</div>';
  }

  function renderTabTure(c, p) {
    var types = allTypesOf(c), rolesOpt = (p.roles || []).map(function (r) { return [r.id, r.label]; });
    return '<div class="cs-card">' +
      '<div class="cs-card-head"><h3>1 · Roluri semantice (ce înseamnă o tură în calcule)</h3><button type="button" class="mini-btn primary" data-act="add-role">+ Rol nou</button></div>' +
      '<p class="hint">Rolul hotărăște cum se comportă o tură (nu litera ei). Poți adăuga oricâte roluri noi (ex. „Garda 24h”, „Ore +75%”).</p>' +
      '<div class="cs-list">' +
      (p.roles || []).map(function (r, i) {
        return '<div class="cs-role-row">' +
          '<span class="cs-badge">' + esc(r.id) + '</span>' +
          inp('roles', i, 'label', r.label, 'text', 'placeholder="Denumire rol"') +
          sel('roles', i, 'effect', Object.keys(EFFECT_SHORT).map(function (k) { return [k, EFFECT_SHORT[k]]; }), r.effect) +
          chk('roles', i, 'visible', r.visible, 'Vizibil') +
          (r.builtin ? '<span class="tag">bază</span>' : '<button type="button" class="mini-btn danger" data-act="del-role" data-i="' + i + '" title="Șterge rolul">🗑</button>') +
        '</div>';
      }).join('') +
      '</div>' +
    '</div>' +

    '<div class="cs-card">' +
      '<div class="cs-card-head"><h3>2 · Abrevieri / ture</h3><button type="button" class="mini-btn primary" data-act="quick-add-type">+ Abreviere nouă</button></div>' +
      '<p class="hint">Schimbi rapid abrevierea, rolul sau orele direct aici (fără să ieși din studio). Pentru ceas, culoare și pauze apasă ⚙.</p>' +
      '<div class="ce-types">' + types.map(function (t) {
        return '<div class="ce-type" data-tid="' + esc(t.id) + '">' +
          '<input class="ce-tin ce-code-in" data-tf="code" value="' + esc(t.code) + '" maxlength="6" title="Abreviere" />' +
          '<input class="ce-tin" data-tf="name" value="' + esc(t.name) + '" title="Denumire" />' +
          '<select class="ce-tin" data-tf="role" title="Rol">' + opt(rolesOpt, shiftRole(t)) + '</select>' +
          '<input class="ce-tin num" data-tf="hours" type="number" min="0" max="24" step="0.5" value="' + esc(t.hours) + '" title="Ore" />' +
          '<input class="ce-tin tag" data-tf="balanceBucket" value="' + esc(t.balanceBucket || '') + '" placeholder="etichetă" maxlength="12" title="Etichetă opțională (ex. CO, ST, DG)" />' +
          '<button type="button" class="mini-btn" data-act="edit-type" data-tid="' + esc(t.id) + '" title="Editează complet (ceas, culoare, pauză)">⚙</button>' +
          '<button type="button" class="mini-btn danger" data-act="del-type" data-tid="' + esc(t.id) + '" title="Șterge tura">🗑</button>' +
        '</div>';
      }).join('') + '</div>' +
    '</div>';
  }

  function renderTabVariabile(p, res) {
    var vars = (res && res.vars) || {};
    var roleCheck = function (i, cat) {
      return '<div class="ce-roles">' + (p.roles || []).map(function (r) {
        return '<label class="ce-chk"><input type="checkbox" data-list="categories" data-i="' + i + '" data-f="roles" data-kind="rolelist" value="' + esc(r.id) + '"' + ((cat.roles || []).indexOf(r.id) >= 0 ? ' checked' : '') + ' /> ' + esc(r.label) + '</label>';
      }).join('') + '</div>';
    };
    return '<div class="cs-card">' +
      '<div class="cs-card-head"><h3>1 · Constante (numere fixe pentru formule)</h3><button type="button" class="mini-btn primary" data-act="add-const">+ Constantă</button></div>' +
      ((p.constants || []).length
        ? (p.constants || []).map(function (k, i) {
            return '<div class="ce-row cs-const-row">' +
              '<label class="ce-f">Nume ' + inp('constants', i, 'id', k.id, 'id') + '</label>' +
              '<label class="ce-f grow">Denumire ' + inp('constants', i, 'label', k.label) + '</label>' +
              '<label class="ce-f" style="width:92px">Valoare ' + inp('constants', i, 'value', k.value, 'num', 'type="number" step="0.01"') + '</label>' +
              '<button type="button" class="mini-btn danger" data-act="del-const" data-i="' + i + '" title="Șterge">🗑</button>' +
            '</div>';
          }).join('')
        : '<p class="hint">Nicio constantă. Exemplu: <code>ORE_ZI_NORMA = 8</code> sau <code>TARIF = 35</code>.</p>') +
    '</div>' +

    '<div class="cs-card">' +
      '<div class="cs-card-head"><h3>2 · Categorii de ore (variabile adunate din calendar)</h3><button type="button" class="mini-btn primary" data-act="add-cat">+ Categorie</button></div>' +
      '<p class="hint">Fiecare categorie adună orele (sau zilele) turelor care se potrivesc cu condițiile ei și devine o variabilă disponibilă în Formule.</p>' +
      ((p.categories || []).length
        ? (p.categories || []).map(function (k, i) {
            var val = vars[k.id] != null ? CalcEngine.fmt(vars[k.id], 'nr') + (k.hours === 'count' ? ' zile' : ' h') : '0 h';
            return '<details class="ce-sec cs-cat-item" data-citem="cat-' + i + '">' +
              '<summary><span class="cs-badge">' + esc(k.id) + '</span><span class="cs-cat-lbl">' + esc(k.label || k.id) + '</span><span class="ce-val" data-prev="cat:' + i + '">= ' + esc(val) + '</span></summary>' +
              '<div class="ce-body">' +
                '<div class="ce-row"><label class="ce-f">Variabilă ' + inp('categories', i, 'id', k.id, 'id') + '</label><label class="ce-f grow">Denumire ' + inp('categories', i, 'label', k.label) + '</label></div>' +
                '<label class="ce-f">Explicație ' + inp('categories', i, 'desc', k.desc) + '</label>' +
                '<div class="ce-f">Intră turele cu rolul:' + roleCheck(i, k) + '</div>' +
                '<div class="ce-row"><label class="ce-f grow">Etichete (virgulă) ' + inp('categories', i, 'buckets', (k.buckets || []).join(', '), 'csv') + '</label><label class="ce-f grow">Coduri de tură (virgulă) ' + inp('categories', i, 'codes', (k.codes || []).join(', '), 'csv') + '</label></div>' +
                '<div class="ce-row"><label class="ce-f grow">Ce se adună ' + sel('categories', i, 'hours', HOURS_MODES, k.hours) + '</label><label class="ce-f grow">În ce zile ' + sel('categories', i, 'dayFilter', DAY_FILTERS, k.dayFilter) + '</label><label class="ce-f">Mai multe în zi ' + sel('categories', i, 'combine', [['last', 'doar ultima'], ['all', 'toate']], k.combine) + '</label></div>' +
                '<div class="ce-row"><button type="button" class="mini-btn danger" data-act="del-cat" data-i="' + i + '">🗑 Șterge categoria</button></div>' +
              '</div>' +
            '</details>';
          }).join('')
        : '<p class="hint">Nicio categorie încă. Apasă „+ Categorie” pentru a aduna orele anumitor roluri sau coduri din calendar.</p>') +
    '</div>';
  }

  function renderTabFormule(p, res) {
    return chipPaletteHtml(p, res) +
      '<div class="cs-card">' +
        '<div class="cs-card-head"><h3>Formule (calculate de sus în jos)</h3><button type="button" class="mini-btn primary" data-act="add-formula">+ Formulă nouă</button></div>' +
        '<p class="hint">Apasă în câmpul unei formule, apoi click pe orice variabilă sau funcție de mai sus ca s-o inserezi. Merg atât <code>,</code> cât și <code>;</code> în funcții.</p>' +
        ((p.formulas || []).length
          ? (p.formulas || []).map(function (f, i) {
              return '<div class="ce-card">' +
                '<div class="ce-row">' +
                  '<label class="ce-f" style="width:110px">Nume ' + inp('formulas', i, 'id', f.id, 'id') + '</label>' +
                  '<label class="ce-f grow">Denumire ' + inp('formulas', i, 'label', f.label) + '</label>' +
                  '<label class="ce-f" style="width:125px">Format ' + sel('formulas', i, 'format', FORMATS, f.format) + '</label>' +
                '</div>' +
                '<label class="ce-f">Expresie ' + inp('formulas', i, 'expr', f.expr, 'text', 'class="ce-in expr-in mono"').replace('class="ce-in"', '') + '</label>' +
                '<div class="ce-row">' +
                  '<span class="ce-val" data-prev="f:' + i + '"></span>' +
                  '<button type="button" class="mini-btn" data-act="up-formula" data-i="' + i + '" title="Mută mai sus">↑</button>' +
                  '<button type="button" class="mini-btn" data-act="down-formula" data-i="' + i + '" title="Mută mai jos">↓</button>' +
                  '<button type="button" class="mini-btn danger" data-act="del-formula" data-i="' + i + '" title="Șterge">🗑</button>' +
                '</div>' +
              '</div>';
            }).join('')
          : '<p class="hint">Nu ai încă nicio formulă. Apasă „+ Formulă nouă” (de ex. <code>Norma = ZILE_LUCRATOARE * 8</code> sau <code>Sold = ORE_PONTATE - Norma</code>).</p>') +
      '</div>';
  }

  var QUICK_CARDS = [
    ['Norma lunară', 'Norma', 'ore', 'hero'],
    ['Total planificate inițial (ThP)', 'ThP', 'ore', 'normal'],
    ['Ore pontate efectiv', 'ORE_PONTATE', 'ore', 'normal'],
    ['Sold luna curentă', 'S', 'ore+', 'hero'],
    ['Report luna viitoare', 'Report', 'ore+', 'normal'],
    ['Ore SDSL (informativ)', 'SDSL', 'ore', 'compact'],
    ['Ore de noapte', 'ORE_NOAPTE', 'ore', 'compact']
  ];
  var TIER_OPTS = [['hero', 'Principal (mare)'], ['normal', 'Normal'], ['compact', 'Compact']];

  function renderTabAfisare(p, res) {
    return chipPaletteHtml(p, res) +
      '<div class="cs-card">' +
        '<div class="cs-card-head"><h3>1 · Cardurile din Raport lunar (lângă calendar)</h3><button type="button" class="mini-btn primary" data-act="add-card">+ Card gol</button></div>' +
        '<p class="hint">Adaugă, editează sau reordonează liber cardurile care apar în panoul <b>Raport lunar</b> din dreapta calendarului. Poți alege mărimea (Principal / Normal / Compact).</p>' +
        '<div class="ce-row" style="gap:5px"><span class="cs-pal-lbl">Adaugă rapid:</span>' +
          QUICK_CARDS.map(function (q, qi) {
            return '<button type="button" class="ce-chip" data-quick-card="' + qi + '" title="Adaugă cardul: ' + esc(q[0]) + ' = ' + esc(q[1]) + '">+ ' + esc(q[0]) + '</button>';
          }).join('') +
        '</div>' +
        ((p.cards || []).length
          ? (p.cards || []).map(function (k, i) {
              return '<div class="ce-card" data-card-idx="' + i + '">' +
                '<div class="ce-row"><label class="ce-f grow">Titlu ' + inp('cards', i, 'title', k.title) + '</label><label class="ce-f grow">Valoare (variabilă / formulă) ' + inp('cards', i, 'expr', k.expr, 'text', 'class="ce-in expr-in mono"').replace('class="ce-in"', '') + '</label></div>' +
                '<div class="ce-row">' +
                  '<label class="ce-f">Mărime ' + sel('cards', i, 'tier', TIER_OPTS, k.tier || 'normal') + '</label>' +
                  '<label class="ce-f">Format ' + sel('cards', i, 'format', FORMATS, k.format) + '</label>' +
                  '<label class="ce-f">Culoare ' + inp('cards', i, 'color', k.color || '#1D9E75', 'text', 'type="color"') + '</label>' +
                  (k.color ? '<button type="button" class="mini-btn ghost" data-act="clear-card-color" data-i="' + i + '" title="Culoare implicită">Reset</button>' : '') +
                '</div>' +
                '<div class="ce-row">' +
                  chk('cards', i, 'visible', k.visible, 'Afișat') +
                  chk('cards', i, 'desktop', k.desktop, 'Desktop') +
                  chk('cards', i, 'mobile', k.mobile, 'Telefon') +
                  '<span class="ce-val" data-prev="card:' + i + '"></span>' +
                  '<button type="button" class="mini-btn" data-act="up-card" data-i="' + i + '" title="Mută mai sus">↑</button>' +
                  '<button type="button" class="mini-btn" data-act="down-card" data-i="' + i + '" title="Mută mai jos">↓</button>' +
                  '<button type="button" class="mini-btn danger" data-act="del-card" data-i="' + i + '" title="Șterge">🗑</button>' +
                '</div>' +
              '</div>';
            }).join('')
          : '<p class="hint">Niciun card configurat încă. Folosește butoanele „Adaugă rapid” sau „+ Card gol”.</p>') +
      '</div>' +

      '<div class="cs-card">' +
        '<div class="cs-card-head"><h3>2 · Legături cu restul aplicației</h3></div>' +
        '<p class="hint">Alegi ce variabilă sau formulă alimentează reportul lunar, turele libere și estimarea de salariu.</p>' +
        BIND_LABELS.map(function (b) {
          return '<label class="ce-f cs-bind-row">' + b[1] +
            '<div class="ce-row"><input class="ce-in expr-in mono grow" data-bind="' + b[0] + '" value="' + esc((p.bindings || {})[b[0]] || '') + '" placeholder="(implicit)" /><span class="ce-val" data-prev="bind:' + b[0] + '"></span></div>' +
          '</label>';
        }).join('') +
      '</div>';
  }

  function renderStudio() {
    var body = $('cs-body'); if (!body) return;
    var c = C(), cc = ensureCalc(c), p = P();
    var res = null; try { res = runEngine(c, c.year, c.month); } catch (e) {}
    var mt = $('cs-month-tag'); if (mt) mt.textContent = MONTHS_RO[c.month] + ' ' + c.year + ' · ' + daysInMonth(c.year, c.month) + ' zile';
    studio.querySelectorAll('[data-ctab]').forEach(function (b) { b.classList.toggle('active', b.dataset.ctab === activeTab); });
    var openCats = {};
    body.querySelectorAll('details[data-citem]').forEach(function (d) { openCats[d.dataset.citem] = d.open; });

    var html = '';
    if (activeTab === 'profil') html = renderTabProfil(c, cc, p, res);
    else if (activeTab === 'ture') html = renderTabTure(c, p);
    else if (activeTab === 'variabile') html = renderTabVariabile(p, res);
    else if (activeTab === 'formule') html = renderTabFormule(p, res);
    else html = renderTabAfisare(p, res);

    body.innerHTML = html;
    body.querySelectorAll('details[data-citem]').forEach(function (d) { if (openCats[d.dataset.citem]) d.open = true; });
    refreshLive(res);
  }

  function refreshLive(precomputed) {
    if (!isOpen) return;
    var c = C(), p = P(), res = precomputed;
    if (!res) { try { res = runEngine(c, c.year, c.month); } catch (e) { return; } }
    var mt = $('cs-month-tag'); if (mt) mt.textContent = MONTHS_RO[c.month] + ' ' + c.year + ' · ' + daysInMonth(c.year, c.month) + ' zile';
    var body = $('cs-body');
    var put = function (k, t, bad) {
      if (!body) return;
      var el = body.querySelector('[data-prev="' + k + '"]');
      if (el) { el.textContent = t; el.classList.toggle('bad', !!bad); }
    };
    (p.categories || []).forEach(function (k, i) { put('cat:' + i, '= ' + CalcEngine.fmt(res.vars[k.id], 'nr') + (k.hours === 'count' ? ' zile' : ' h')); });
    res.formulas.forEach(function (f, i) { put('f:' + i, f.error ? '⚠ ' + f.error : '= ' + CalcEngine.fmt(f.value, f.format), !!f.error); });
    res.cards.forEach(function (k, i) { put('card:' + i, k.error ? '⚠ ' + k.error : '= ' + CalcEngine.fmt(k.value, k.format), !!k.error); });
    Object.keys(res.bind).forEach(function (k) { var e = res.errors['bind:' + k]; put('bind:' + k, e ? '⚠ ' + e : (res.bind[k] == null ? '' : '= ' + res.bind[k]), !!e); });
    var nl = body && body.querySelector('[data-live="norma"]');
    if (nl) nl.textContent = CalcEngine.fmt(res.vars.Norma, 'ore');

    var probs = CalcEngine.validate(p);
    var foot = $('cs-foot');
    var summary = 'Norma ' + CalcEngine.fmt(res.vars.Norma, 'ore') + ' · Pontate ' + CalcEngine.fmt(res.vars.ORE_PONTATE, 'ore') +
      (res.bind.delta != null ? ' · Sold ' + CalcEngine.fmt(res.bind.delta, 'ore+') : '');
    if (foot) {
      foot.innerHTML = probs.length
        ? '<details class="cs-errs"><summary class="bad">⚠ ' + probs.length + (probs.length === 1 ? ' problemă' : ' probleme') + ' de verificat</summary><ul>' + probs.map(function (x) { return '<li>' + esc(x.msg) + '</li>'; }).join('') + '</ul></details><span class="cs-foot-sum">' + esc(summary) + '</span>'
        : '<span class="ok">✓ Profil valid</span><span class="cs-foot-sum">' + esc(summary) + '</span>';
    }
    var ps = $('cs-peek-stats'); if (ps) ps.textContent = summary;
  }

  function setField(list, i, f, kind, el) {
    var p = P(), row = (p[list] || [])[i]; if (!row) return;
    if (kind === 'bool') row[f] = el.checked;
    else if (kind === 'num') row[f] = el.value === '' ? 0 : Number(el.value);
    else if (kind === 'csv') row[f] = el.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    else if (kind === 'rolelist') { var out = []; el.closest('.ce-roles').querySelectorAll('input:checked').forEach(function (x) { out.push(x.value); }); row[f] = out; }
    else if (kind === 'id') row[f] = el.value.replace(/\s+/g, '_');
    else row[f] = el.value;
    if (list === 'roles') fillRoleSelects();
  }

  function download(name, text) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }
  function typeCopy(c, id) {
    var t = c.types.find(function (x) { return x.id === id; });
    if (!t) { var b = LEAVE_TYPES.find(function (x) { return x.id === id; }); if (b) { t = Object.assign({}, b); c.types.push(t); } }
    return t;
  }

  async function act(a, el) {
    var c = C(), cc = ensureCalc(c), p = P(), i = Number(el.dataset.i);
    var move = function (arr, i, d) { var j = i + d; if (j < 0 || j >= arr.length) return false; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; return true; };
    switch (a) {
      case 'new-empty': {
        var nm = await uiPrompt('Numele profilului nou (de la zero)', 'Profilul meu', 'Creează'); if (!nm || !nm.trim()) return;
        var np0 = CalcEngine.newProfile('gol'); np0.name = nm.trim(); cc.profiles.push(np0); cc.activeId = np0.id; break;
      }
      case 'new-profile': {
        var tpls = CalcEngine.templates(), ids = Object.keys(tpls);
        var pick = await uiChoice('Alege un șablon pentru profilul nou', ids.map(function (k) { return tpls[k].name; })); if (pick == null) return;
        var name = await uiPrompt('Numele noului profil', tpls[ids[pick]].name, 'Creează'); if (!name || !name.trim()) return;
        var np = CalcEngine.newProfile(ids[pick]); np.name = name.trim(); cc.profiles.push(np); cc.activeId = np.id; break;
      }
      case 'dup-profile': {
        var d = JSON.parse(JSON.stringify(p)); d.id = uid('p'); d.name = p.name + ' (copie)'; cc.profiles.push(d); cc.activeId = d.id; break;
      }
      case 'tpl-profile': {
        var t2 = CalcEngine.templates(), k2 = Object.keys(t2);
        var pk = await uiChoice('Încarcă un șablon peste profilul curent', k2.map(function (k) { return t2[k].name; })); if (pk == null) return;
        if (!(await uiConfirm('Înlocuiești conținutul profilului „' + p.name + '” cu șablonul ales?', 'Înlocuiește'))) return;
        var nt = CalcEngine.newProfile(k2[pk], p.id); nt.name = p.name; cc.profiles[cc.profiles.indexOf(p)] = nt; break;
      }
      case 'del-profile': {
        if (cc.profiles.length < 2) { uiAlert('Trebuie să rămână cel puțin un profil.'); return; }
        if (!(await uiConfirm('Ștergi profilul „' + p.name + '”?', 'Șterge'))) return;
        cc.profiles = cc.profiles.filter(function (x) { return x !== p; }); cc.activeId = cc.profiles[0].id; break;
      }
      case 'add-norma-formula': {
        p.constants = p.constants || []; p.formulas = p.formulas || [];
        if (!p.constants.some(function (k) { return k.id === 'ORE_ZI_NORMA'; })) p.constants.unshift({ id: 'ORE_ZI_NORMA', label: 'Ore normă / zi lucrătoare', value: 8 });
        if (!p.formulas.some(function (f) { return f.id === 'Norma'; })) {
          p.formulas.unshift({ id: 'Norma', label: 'Norma lunară de lucru', expr: 'IF(NORMA_MANUALA > 0, NORMA_MANUALA, ZILE_LUCRATOARE * ORE_ZI_NORMA)', format: 'ore', desc: 'Zile lucrătoare × ore/zi (28/29/30/31 zile automat).' });
        }
        p.bindings = p.bindings || {};
        if (!p.bindings.required) p.bindings.required = 'Norma';
        break;
      }
      case 'export': {
        download('profil-calcul-' + String(p.name).replace(/[^\w\-]+/g, '_') + '.json', JSON.stringify({ format: 'pontaj-ture-profil', version: 1, profile: p, types: allTypesOf(c) }, null, 2));
        return;
      }
      case 'import': {
        var fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'application/json,.json';
        fi.onchange = function () {
          var f = fi.files[0]; if (!f) return;
          var rd = new FileReader();
          rd.onload = async function () {
            try {
              var j = JSON.parse(rd.result);
              if (j.format !== 'pontaj-ture-profil' || !j.profile) throw new Error('Fișierul nu este un profil Pontaj Ture.');
              var ip = j.profile; ip.id = uid('p');
              var probs = CalcEngine.validate(ip);
              if (probs.length && !(await uiConfirm('Profilul are ' + probs.length + ' probleme (ex. ' + probs[0].msg + '). Îl imporți oricum?', 'Importă'))) return;
              cc.profiles.push(ip); cc.activeId = ip.id;
              if (Array.isArray(j.types)) {
                var add = j.types.filter(function (t) { return !allTypesOf(c).some(function (x) { return x.id === t.id; }); });
                if (add.length && await uiConfirm('Adaug și cele ' + add.length + ' ture lipsă din fișier?', 'Adaugă')) add.forEach(function (t) { c.types.push(t); });
              }
              persist(); renderStudio(); uiToast('Profilul a fost importat.', 'ok');
            } catch (e) { uiAlert('Import eșuat: ' + e.message); }
          };
          rd.readAsText(f);
        };
        fi.click(); return;
      }
      case 'add-role': {
        var rid = await uiPrompt('Cod scurt pentru rolul nou (litere, fără spații, ex. garda24)', 'rol_nou', 'Adaugă');
        if (!rid) return;
        rid = rid.trim().replace(/\s+/g, '_');
        if ((p.roles || []).some(function (r) { return r.id === rid; })) { uiAlert('Există deja un rol cu acest cod.'); return; }
        p.roles.push({ id: rid, label: rid, effect: 'work', visible: true }); break;
      }
      case 'del-role': {
        var rr = p.roles[i]; if (!rr || rr.builtin) return;
        if (allTypesOf(c).some(function (t) { return shiftRole(t) === rr.id; })) { uiAlert('Rolul e folosit de unele ture. Schimbă întâi rolul acelor ture.'); return; }
        p.roles.splice(i, 1); break;
      }
      case 'quick-add-type': {
        var code = await uiPrompt('Abrevierea turei noi (ex. G24, S1, P75)', 'T1', 'Adaugă');
        if (!code || !code.trim()) return;
        code = code.trim().slice(0, 6);
        c.types.push({ id: 'x_' + Date.now().toString(36), name: 'Tură ' + code, code: code, hours: 8, group: 'shift', role: 'work', calc: 'workdays', category: 'Altele', cls: 'zi', builtin: false, breakMin: 0, clock: null });
        break;
      }
      case 'add-cat': p.categories.push({ id: 'CAT' + (p.categories.length + 1), label: 'Categorie nouă', desc: '', unit: 'ore', roles: ['work'], buckets: [], typeIds: [], codes: [], hours: 'own', dayFilter: 'all', combine: 'last' }); break;
      case 'del-cat': p.categories.splice(i, 1); break;
      case 'add-const': p.constants.push({ id: 'K' + (p.constants.length + 1), label: 'Constantă', value: 0 }); break;
      case 'del-const': p.constants.splice(i, 1); break;
      case 'add-formula': p.formulas.push({ id: 'F' + (p.formulas.length + 1), label: 'Formulă nouă', expr: 'ZILE_LUCRATOARE * 8', format: 'ore', desc: '' }); break;
      case 'del-formula': p.formulas.splice(i, 1); break;
      case 'up-formula': if (!move(p.formulas, i, -1)) return; break;
      case 'down-formula': if (!move(p.formulas, i, 1)) return; break;
      case 'add-card': p.cards.push({ id: uid('c'), title: 'Card nou', expr: (p.formulas[0] && p.formulas[0].id) || 'ORE_PONTATE', format: 'ore', color: '', desktop: true, mobile: true, visible: true, place: 'ledger' }); break;
      case 'del-card': p.cards.splice(i, 1); break;
      case 'clear-card-color': if (p.cards[i]) p.cards[i].color = ''; break;
      case 'up-card': if (!move(p.cards, i, -1)) return; break;
      case 'down-card': if (!move(p.cards, i, 1)) return; break;
      case 'edit-type': { if (window.innerWidth < 1024) togglePeek(true); openEditor(el.dataset.tid); return; }
      case 'del-type': { ui.editing = el.dataset.tid; ui.formMode = 'edit'; await deleteShift(); persist(); renderStudio(); return; }
    }
    persist(); renderStudio();
  }

  function applyNormPreset(kind) {
    var p = P();
    p.constants = p.constants || []; p.formulas = p.formulas || [];
    var f = p.formulas.find(function (x) { return x.id === 'Norma'; });
    if (!f) {
      f = { id: 'Norma', label: 'Norma lunară de lucru', expr: '', format: 'ore', desc: '' };
      p.formulas.unshift(f);
    }
    if (kind === '8' || kind === '7') {
      var k = p.constants.find(function (x) { return x.id === 'ORE_ZI_NORMA'; });
      if (!k) { k = { id: 'ORE_ZI_NORMA', label: 'Ore normă / zi lucrătoare', value: Number(kind) }; p.constants.unshift(k); }
      else k.value = Number(kind);
      f.expr = 'IF(NORMA_MANUALA > 0, NORMA_MANUALA, ZILE_LUCRATOARE * ORE_ZI_NORMA)';
    } else {
      f.expr = 'IF(NORMA_MANUALA > 0, NORMA_MANUALA, (ZILE_LUNA - ZILE_NELUCRATOARE) * 8)';
    }
    persist(); renderStudio();
  }

  function fillRoleSelects() {
    var s = $('f-role'); if (!s) return; var cur = s.value, p = P();
    s.innerHTML = (p.roles || []).map(function (r) { return '<option value="' + esc(r.id) + '">' + esc(r.label) + '</option>'; }).join('');
    if (cur) s.value = cur;
  }

  function typeInput(t) {
    var row = t.closest('.ce-type'), c = C(), ty = typeCopy(c, row.dataset.tid); if (!ty) return;
    var f = t.dataset.tf, v = t.value;
    if (f === 'hours') { ty.hours = v === '' ? 0 : Number(v); ty.hoursFixed = ty.hoursFixed && !!ty.clock ? true : ty.hoursFixed; }
    else if (f === 'role') { ty.role = v; ty.group = roleIsLeave(v) ? 'leave' : 'shift'; ty.blank = (roleDef(v) && roleDef(v).visible === false) || v === 'rest'; }
    else if (f === 'balanceBucket') ty.balanceBucket = v.trim().toUpperCase();
    else ty[f] = v;
    soft();
  }

  var body = $('cs-body');
  body.addEventListener('focusin', function (e) {
    if (e.target.classList && e.target.classList.contains('expr-in')) lastExpr = e.target;
  });
  body.addEventListener('click', function (e) {
    var cg = e.target.closest('[data-cgrp]');
    if (cg) { chipGroup = cg.dataset.cgrp; renderStudio(); return; }
    var np = e.target.closest('[data-norm-preset]');
    if (np) { applyNormPreset(np.dataset.normPreset); return; }
    var qc = e.target.closest('[data-quick-card]');
    if (qc) {
      var q = QUICK_CARDS[Number(qc.dataset.quickCard)];
      if (q) {
        var p = P(); p.cards = p.cards || [];
        p.cards.push({ id: uid('c'), title: q[0], expr: q[1], format: q[2], tier: q[3], color: '', desktop: true, mobile: true, visible: true, place: 'ledger' });
        persist(); renderStudio();
        uiToast('Cardul „' + q[0] + '” a fost adăugat în Raport lunar.', 'ok');
      }
      return;
    }
    var ch = e.target.closest('[data-ins]');
    if (ch) {
      if (!lastExpr || !document.body.contains(lastExpr)) lastExpr = body.querySelector('.expr-in');
      if (lastExpr) {
        var s = lastExpr.selectionStart == null ? lastExpr.value.length : lastExpr.selectionStart;
        var en = lastExpr.selectionEnd == null ? s : lastExpr.selectionEnd;
        lastExpr.value = lastExpr.value.slice(0, s) + ch.dataset.ins + lastExpr.value.slice(en);
        var pos = s + ch.dataset.ins.length;
        lastExpr.dispatchEvent(new Event('input', { bubbles: true }));
        lastExpr.focus();
        try { lastExpr.setSelectionRange(pos, pos); } catch (err) {}
      } else {
        uiToast('Apasă întâi în câmpul unei formule.');
      }
      return;
    }
    var b = e.target.closest('[data-act]');
    if (b) act(b.dataset.act, b);
  });
  body.addEventListener('input', function (e) {
    var t = e.target;
    if (t.dataset.bind) { var p = P(); p.bindings = p.bindings || {}; p.bindings[t.dataset.bind] = t.value.trim(); soft(); return; }
    if (t.dataset.list && t.type !== 'checkbox' && t.tagName !== 'SELECT') { setField(t.dataset.list, Number(t.dataset.i), t.dataset.f, t.dataset.kind, t); soft(); return; }
    if (t.id === 'ce-pname') { P().name = t.value; soft(); return; }
    if (t.id === 'ce-norm') {
      var c = C(); c.monthNormOverrides = c.monthNormOverrides || {};
      var v = t.value === '' ? null : Number(t.value);
      if (v == null || v <= 0) delete c.monthNormOverrides[monthKey(c.year, c.month)];
      else if (isFinite(v) && v <= 744) c.monthNormOverrides[monthKey(c.year, c.month)] = v;
      soft(); return;
    }
    if (t.dataset.tf) { typeInput(t); return; }
  });
  body.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'ce-prof') { if (t.value && window.Professions) Professions.apply(t.value); return; }
    if (t.id === 'ce-profile') { ensureCalc(C()).activeId = t.value; persist(); renderStudio(); return; }
    if (t.dataset.list && (t.type === 'checkbox' || t.tagName === 'SELECT')) {
      setField(t.dataset.list, Number(t.dataset.i), t.dataset.f, t.dataset.kind, t);
      persist();
      if (t.dataset.list === 'roles') renderStudio();
      else refreshLive();
      return;
    }
    if (t.dataset.tf) { typeInput(t); return; }
  });

  // Reîmprospătăm valorile live în Studio de fiecare dată când utilizatorul modifică calendarul
  window.CalcUI = {
    open: openStudio,
    close: closeStudio,
    toggle: function () { if (isOpen) closeStudio(); else openStudio(); },
    render: function () { fillRoleSelects(); if (isOpen) renderStudio(); },
    refreshLive: refreshLive,
    fillRoleSelects: fillRoleSelects
  };

  var _oe = window.openEditor;
  if (typeof _oe === 'function') window.openEditor = function () { fillRoleSelects(); return _oe.apply(this, arguments); };
  var nsb = $('btn-new-shift');
  if (nsb) nsb.addEventListener('click', function () { fillRoleSelects(); });
  var _ra = window.renderAll;
  window.renderAll = function () {
    var r = _ra.apply(this, arguments);
    fillRoleSelects();
    if (isOpen) {
      // Dacă s-a schimbat luna în calendar și suntem pe fila Profil și normă, re-randăm cifrele zilelor lunii
      if (activeTab === 'profil' && (!document.activeElement || !studio.contains(document.activeElement))) renderStudio();
      else refreshLive();
    }
    return r;
  };
  fillRoleSelects();
})();
