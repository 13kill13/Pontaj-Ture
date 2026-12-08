/* Pontaj Ture — editorul „Calcul personalizat” (Setări → Formule):
   profiluri, roluri semantice, abrevieri (ture), categorii de ore, constante, formule, carduri și legături.
   Toate modificările se salvează pe calendar și se văd imediat în pagină. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return escapeHtml(String(s == null ? '' : s)); };
  var lastExpr = null, timer = null;
  var FORMATS = [['ore', 'ore (14 h)'], ['ore+', 'ore cu semn (+3 h)'], ['zile', 'zile'], ['nr', 'număr simplu'], ['lei', 'lei'], ['proc', 'procent']];
  var HOURS_MODES = [['own', 'orele tipului (cu modificările din zi)'], ['under', 'orele turei de dedesubt (pentru R, X)'], ['effective', 'orele pontate ale zilei'], ['count', 'numără zilele']];
  var DAY_FILTERS = [['all', 'toate zilele'], ['workdays', 'doar zile lucrătoare'], ['weekend', 'doar weekend'], ['legal', 'doar sărbători legale'], ['nonworking', 'weekend + sărbători legale']];
  var BIND_LABELS = [
    ['worked', 'Ore pontate (cardul „ore pontate”)'], ['required', 'Ore de efectuat luna curentă (cardul normă)'], ['planned', 'Ore planificate în serviciu'],
    ['delta', 'Ore extra / minus (cardul de lângă calendar)'], ['carryOut', 'Report către luna viitoare'], ['freePrev', 'Ore din luna trecută pentru recuperare (ture libere)'],
    ['freeBase', 'Ore ale lunii curente pentru ture libere'], ['overtime', 'Ore suplimentare pentru estimarea salariului']
  ];
  function C() { return cal(); } function P() { return calcProfile(); }
  function persist() { saveState(); try { renderAll(); } catch (e) {} }
  function soft() { clearTimeout(timer); timer = setTimeout(function () { persist(); refreshLive(); }, 300); }
  function uid(prefix) { return prefix + Math.random().toString(36).slice(2, 7); }
  function opt(list, cur) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(cur) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function inp(list, i, f, val, kind, extra) { return '<input class="ce-in" data-list="' + list + '" data-i="' + i + '" data-f="' + f + '" data-kind="' + (kind || 'text') + '" value="' + esc(val) + '" ' + (extra || '') + ' />'; }
  function sel(list, i, f, opts, cur) { return '<select class="ce-in" data-list="' + list + '" data-i="' + i + '" data-f="' + f + '" data-kind="text">' + opt(opts, cur) + '</select>'; }
  function chk(list, i, f, val, label) { return '<label class="ce-chk"><input type="checkbox" data-list="' + list + '" data-i="' + i + '" data-f="' + f + '" data-kind="bool"' + (val !== false && val ? ' checked' : '') + ' /> ' + label + '</label>'; }
  function sec(id, title, body, open) { return '<details class="ce-sec" data-sec="' + id + '"' + (open ? ' open' : '') + '><summary>' + title + '</summary><div class="ce-body">' + body + '</div></details>'; }

  function varList(p) {
    var v = CalcEngine.BUILTIN_VARS.map(function (b) { return [b[0], b[1]]; });
    (p.constants || []).forEach(function (c) { v.push([c.id, c.label || 'Constantă']); });
    (p.categories || []).forEach(function (c) { v.push([c.id, c.label || c.id]); });
    (p.formulas || []).forEach(function (f) { v.push([f.id, f.label || f.id]); });
    return v;
  }
  function chips(p) { return '<div class="ce-chips" title="Apasă pe o variabilă ca s-o inserezi în formula selectată">' + varList(p).map(function (v) { return '<button type="button" class="ce-chip" data-ins="' + esc(v[0]) + '" title="' + esc(v[1]) + '">' + esc(v[0]) + '</button>'; }).join('') + '</div>'; }

  function render() {
    var host = $('calc-editor'); if (!host) return;
    var c = C(), cc = ensureCalc(c), p = P(), open = {};
    host.querySelectorAll('details.ce-sec').forEach(function (d) { open[d.dataset.sec] = d.open; });
    var o = function (id, dflt) { return open[id] != null ? open[id] : !!dflt; };
    var html = '<p class="hint">Aici îți faci propriul sistem de calcul: <b>abrevieri</b> (ture) cu <b>rol</b> → <b>categorii de ore</b> → <b>formule</b> → <b>carduri</b>. Tot ce setezi se aplică automat în calendar, în cifre, în ture libere și în salariu. Fiecare calendar are profilurile lui.</p>';
    // --- profil
    html += sec('profil', '1 · Profil de calcul', '<div class="ce-row"><label class="ce-f grow">Profil activ <select id="ce-profile">' + cc.profiles.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === cc.activeId ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></label>' +
      '<label class="ce-f grow">Numele profilului <input id="ce-pname" class="ce-in" maxlength="60" value="' + esc(p.name) + '" /></label></div>' +
      '<div class="ce-row"><button class="mini-btn" data-act="new-profile">+ Profil nou</button><button class="mini-btn" data-act="dup-profile">Duplică</button><button class="mini-btn" data-act="tpl-profile" title="Înlocuiește conținutul profilului curent cu un șablon">Încarcă șablon</button><button class="mini-btn" data-act="export">⬇ Exportă</button><button class="mini-btn" data-act="import">⬆ Importă</button><button class="mini-btn danger" data-act="del-profile">Șterge profilul</button></div>' +
      '<label class="ce-f">Norma lunii afișate (ore; gol = calcul automat) <input id="ce-norm" class="ce-in" type="number" min="0" max="744" step="0.5" value="' + esc((c.monthNormOverrides || {})[monthKey(c.year, c.month)] == null ? '' : c.monthNormOverrides[monthKey(c.year, c.month)]) + '" /></label>' +
      '<p class="hint">Șabloane: MAI 24/48 (bilanț cu R, X, concedii), Program normal 8h, Profil gol. Exportul include profilul și turele tale, ca să le muți pe alt dispozitiv sau să le dai unui coleg.</p>', o('profil', true));
    // --- roluri
    html += sec('roluri', '2 · Roluri semantice (ce înseamnă o abreviere)', '<p class="hint">Rolul hotărăște cum se comportă o tură în calcule, nu litera ei. Efecte: <b>tură lucrată</b> (orele se pontează), <b>zero</b> (nimic), <b>anulează</b> (anulează tura de dedesubt, ca X sau R), <b>concediu</b> (orele setate, doar în zile lucrătoare). Poți adăuga roluri proprii (ex. „Ore plătite +75%”).</p>' +
      (p.roles || []).map(function (r, i) { return '<div class="ce-card">' + '<div class="ce-row"><label class="ce-f">Cod rol <input class="ce-in" value="' + esc(r.id) + '" disabled /></label><label class="ce-f grow">Denumire ' + inp('roles', i, 'label', r.label) + '</label><label class="ce-f grow">Efect ' + sel('roles', i, 'effect', Object.keys(CalcEngine.EFFECTS).map(function (k) { return [k, CalcEngine.EFFECTS[k]]; }), r.effect) + '</label></div><div class="ce-row">' + chk('roles', i, 'visible', r.visible, 'Se vede litera în calendar') + (r.builtin ? '<span class="hint inline">rol de bază</span>' : '<button class="mini-btn danger" data-act="del-role" data-i="' + i + '">Șterge rolul</button>') + '</div></div>'; }).join('') +
      '<button class="mini-btn" data-act="add-role">+ Rol nou</button>', o('roluri'));
    // --- abrevieri (tipuri)
    var types = allTypesOf(c), rolesOpt = (p.roles || []).map(function (r) { return [r.id, r.label]; });
    html += sec('abrevieri', '3 · Abrevieri / ture (CO, X, R, Z, N, Psih…)', '<p class="hint">Fiecare tură are o abreviere, un rol și ore. Aici le schimbi rapid; pentru ceas, culoare și pauze apasă „Editează complet”. Poți șterge orice tură, inclusiv cele de bază.</p>' +
      '<div class="ce-types">' + types.map(function (t) {
        return '<div class="ce-type" data-tid="' + esc(t.id) + '"><b class="ce-code">' + esc(t.code) + '</b>' + '<input class="ce-tin" data-tf="name" value="' + esc(t.name) + '" />' +
          '<select class="ce-tin" data-tf="role">' + opt(rolesOpt, shiftRole(t)) + '</select><input class="ce-tin num" data-tf="hours" type="number" min="0" max="24" step="0.5" value="' + esc(t.hours) + '" title="Ore" />' +
          '<input class="ce-tin tag" data-tf="balanceBucket" value="' + esc(t.balanceBucket || '') + '" placeholder="etichetă" maxlength="12" title="Etichetă de categorie (pentru concedii cu rol „Alt concediu”)" />' +
          '<button class="mini-btn" data-act="edit-type" data-tid="' + esc(t.id) + '">Editează complet</button><button class="mini-btn danger" data-act="del-type" data-tid="' + esc(t.id) + '">Șterge</button></div>'; }).join('') + '</div>' +
      '<button class="mini-btn" data-act="add-type">+ Abreviere nouă</button>', o('abrevieri'));
    // --- categorii
    var roleCheck = function (i, cat) { return '<div class="ce-roles">' + (p.roles || []).map(function (r) { return '<label class="ce-chk"><input type="checkbox" data-list="categories" data-i="' + i + '" data-f="roles" data-kind="rolelist" value="' + esc(r.id) + '"' + ((cat.roles || []).indexOf(r.id) >= 0 ? ' checked' : '') + ' /> ' + esc(r.label) + '</label>'; }).join('') + '</div>'; };
    html += sec('categorii', '4 · Categorii de ore (variabilele din formule)', '<p class="hint">O categorie adună orele (sau zilele) turelor care se potrivesc cu condiția ta. Exemplu: <b>RC</b> = orele recuperate prin R (cele ale turei peste care pui R).</p>' +
      (p.categories || []).map(function (k, i) { return '<div class="ce-card"><div class="ce-row"><label class="ce-f">Nume (ex. ThP) ' + inp('categories', i, 'id', k.id, 'id') + '</label><label class="ce-f grow">Denumire ' + inp('categories', i, 'label', k.label) + '</label></div>' +
        '<label class="ce-f">Explicație (pentru tine) ' + inp('categories', i, 'desc', k.desc) + '</label>' +
        '<div class="ce-f">Intră tipurile cu rolul:' + roleCheck(i, k) + '</div>' +
        '<div class="ce-row"><label class="ce-f grow">Etichete (virgulă) ' + inp('categories', i, 'buckets', (k.buckets || []).join(', '), 'csv') + '</label><label class="ce-f grow">Coduri de tură (virgulă) ' + inp('categories', i, 'codes', (k.codes || []).join(', '), 'csv') + '</label></div>' +
        '<div class="ce-row"><label class="ce-f grow">Ce se adună ' + sel('categories', i, 'hours', HOURS_MODES, k.hours) + '</label><label class="ce-f grow">În ce zile ' + sel('categories', i, 'dayFilter', DAY_FILTERS, k.dayFilter) + '</label><label class="ce-f">Dacă sunt mai multe ture în zi ' + sel('categories', i, 'combine', [['last', 'doar ultima'], ['all', 'toate']], k.combine) + '</label></div>' +
        '<div class="ce-row"><span class="ce-val" data-prev="cat:' + i + '"></span><button class="mini-btn danger" data-act="del-cat" data-i="' + i + '">Șterge categoria</button></div></div>'; }).join('') +
      '<button class="mini-btn" data-act="add-cat">+ Categorie nouă</button>', o('categorii'));
    // --- constante
    html += sec('constante', '5 · Constante (numere pe care le folosești în formule)', (p.constants || []).map(function (k, i) { return '<div class="ce-row"><label class="ce-f">Nume ' + inp('constants', i, 'id', k.id, 'id') + '</label><label class="ce-f grow">Denumire ' + inp('constants', i, 'label', k.label) + '</label><label class="ce-f">Valoare ' + inp('constants', i, 'value', k.value, 'num', 'type="number" step="0.01"') + '</label><button class="mini-btn danger" data-act="del-const" data-i="' + i + '">Șterge</button></div>'; }).join('') + '<button class="mini-btn" data-act="add-const">+ Constantă nouă</button>', o('constante'));
    // --- formule
    html += sec('formule', '6 · Formule', '<p class="hint">Operații: + − × ÷ % paranteze, comparații (&gt; &lt; &gt;= &lt;= == !=), && ||, funcții IF(condiție; da; nu), MAX, MIN, ABS, ROUND(x; zecimale), FLOOR, CEIL, AND, OR, NOT, SUM. Formulele se calculează de sus în jos și pot folosi doar ce e definit mai sus.</p>' + chips(p) +
      (p.formulas || []).map(function (f, i) { return '<div class="ce-card"><div class="ce-row"><label class="ce-f">Nume ' + inp('formulas', i, 'id', f.id, 'id') + '</label><label class="ce-f grow">Denumire ' + inp('formulas', i, 'label', f.label) + '</label><label class="ce-f">Format ' + sel('formulas', i, 'format', FORMATS, f.format) + '</label></div>' +
        '<label class="ce-f">Formula ' + inp('formulas', i, 'expr', f.expr, 'text', 'class="ce-in expr-in"').replace('class="ce-in"', '') + '</label><label class="ce-f">Explicație ' + inp('formulas', i, 'desc', f.desc) + '</label>' +
        '<div class="ce-row"><span class="ce-val" data-prev="f:' + i + '"></span><button class="mini-btn" data-act="up-formula" data-i="' + i + '">↑</button><button class="mini-btn" data-act="down-formula" data-i="' + i + '">↓</button><button class="mini-btn danger" data-act="del-formula" data-i="' + i + '">Șterge</button></div></div>'; }).join('') +
      '<button class="mini-btn" data-act="add-formula">+ Formulă nouă</button>', o('formule', true));
    // --- carduri
    html += sec('carduri', '7 · Carduri (blocuri afișate)', '<p class="hint">Un card arată rezultatul unei variabile sau al unei formule. „Bilanț” = în cardul de bilanț; „Lângă calendar” = alături de cifrele principale.</p>' +
      (p.cards || []).map(function (k, i) { return '<div class="ce-card"><div class="ce-row"><label class="ce-f grow">Titlu ' + inp('cards', i, 'title', k.title) + '</label><label class="ce-f grow">Valoare (variabilă sau formulă) ' + inp('cards', i, 'expr', k.expr, 'text', 'class="ce-in expr-in"').replace('class="ce-in"', '') + '</label></div>' +
        '<div class="ce-row"><label class="ce-f">Format ' + sel('cards', i, 'format', FORMATS, k.format) + '</label><label class="ce-f">Loc ' + sel('cards', i, 'place', [['ledger', 'Bilanț'], ['summary', 'Lângă calendar']], k.place) + '</label><label class="ce-f">Culoare ' + inp('cards', i, 'color', k.color || '#1D9E75', 'text', 'type="color"') + '</label></div>' +
        '<div class="ce-row">' + chk('cards', i, 'visible', k.visible, 'Afișat') + chk('cards', i, 'desktop', k.desktop, 'Desktop') + chk('cards', i, 'mobile', k.mobile, 'Telefon') + '<span class="ce-val" data-prev="card:' + i + '"></span><button class="mini-btn" data-act="up-card" data-i="' + i + '">↑</button><button class="mini-btn" data-act="down-card" data-i="' + i + '">↓</button><button class="mini-btn danger" data-act="del-card" data-i="' + i + '">Șterge</button></div></div>'; }).join('') +
      '<button class="mini-btn" data-act="add-card">+ Card nou</button>', o('carduri'));
    // --- legături
    html += sec('legaturi', '8 · Legături (ce alimentează restul paginii)', '<p class="hint">Alegi ce variabilă sau formulă alimentează cifrele din pagină, recomandarea de ture libere, reportul și estimarea salariului. Schimbi aici și se actualizează peste tot.</p>' + chips(p) +
      BIND_LABELS.map(function (b) { return '<label class="ce-f">' + b[1] + ' <input class="ce-in expr-in" data-bind="' + b[0] + '" value="' + esc((p.bindings || {})[b[0]] || '') + '" /><span class="ce-val" data-prev="bind:' + b[0] + '"></span></label>'; }).join(''), o('legaturi'));
    html += '<div class="ce-valid" id="ce-valid"></div>';
    host.innerHTML = html;
    refreshLive();
  }

  function refreshLive() {
    var host = $('calc-editor'); if (!host) return;
    var p = P(), res; try { res = runEngine(C(), C().year, C().month); } catch (e) { return; }
    var put = function (k, t, bad) { var el = host.querySelector('[data-prev="' + k + '"]'); if (el) { el.textContent = t; el.classList.toggle('bad', !!bad); } };
    (p.categories || []).forEach(function (k, i) { put('cat:' + i, '= ' + CalcEngine.fmt(res.vars[k.id], 'nr') + (k.hours === 'count' ? ' zile' : ' h')); });
    res.formulas.forEach(function (f, i) { put('f:' + i, f.error ? '⚠ ' + f.error : '= ' + CalcEngine.fmt(f.value, f.format), !!f.error); });
    res.cards.forEach(function (k, i) { put('card:' + i, k.error ? '⚠ ' + k.error : '= ' + CalcEngine.fmt(k.value, k.format), !!k.error); });
    Object.keys(res.bind).forEach(function (k) { var e = res.errors['bind:' + k]; put('bind:' + k, e ? '⚠ ' + e : (res.bind[k] == null ? '' : '= ' + res.bind[k]), !!e); });
    var vb = $('ce-valid'), probs = CalcEngine.validate(p);
    if (vb) vb.innerHTML = probs.length ? '<b>Verifică:</b><ul>' + probs.map(function (x) { return '<li>' + esc(x.msg) + '</li>'; }).join('') + '</ul>' : '<span class="ok">✓ Profilul este valid.</span>';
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

  function download(name, text) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400); }
  function typeCopy(c, id) { var t = c.types.find(function (x) { return x.id === id; }); if (!t) { var b = LEAVE_TYPES.find(function (x) { return x.id === id; }); if (b) { t = Object.assign({}, b); c.types.push(t); } } return t; }

  async function act(a, el) {
    var c = C(), cc = ensureCalc(c), p = P(), i = Number(el.dataset.i);
    var move = function (arr, i, d) { var j = i + d; if (j < 0 || j >= arr.length) return false; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; return true; };
    switch (a) {
      case 'new-profile': {
        var tpls = CalcEngine.templates(), ids = Object.keys(tpls);
        var pick = await uiChoice('Alege un șablon pentru profilul nou', ids.map(function (k) { return tpls[k].name; })); if (pick == null) return;
        var name = await uiPrompt('Numele noului profil', tpls[ids[pick]].name, 'Creează'); if (!name || !name.trim()) return;
        var np = CalcEngine.newProfile(ids[pick]); np.name = name.trim(); cc.profiles.push(np); cc.activeId = np.id; break; }
      case 'dup-profile': { var d = JSON.parse(JSON.stringify(p)); d.id = uid('p'); d.name = p.name + ' (copie)'; cc.profiles.push(d); cc.activeId = d.id; break; }
      case 'tpl-profile': {
        var t2 = CalcEngine.templates(), k2 = Object.keys(t2), pk = await uiChoice('Încarcă un șablon peste profilul curent (înlocuiește rolurile, categoriile, formulele și cardurile)', k2.map(function (k) { return t2[k].name; })); if (pk == null) return;
        if (!(await uiConfirm('Înlocuiești conținutul profilului „' + p.name + '” cu șablonul ales?', 'Înlocuiește'))) return;
        var nt = CalcEngine.newProfile(k2[pk], p.id); nt.name = p.name; cc.profiles[cc.profiles.indexOf(p)] = nt; break; }
      case 'del-profile': { if (cc.profiles.length < 2) { uiAlert('Trebuie să rămână cel puțin un profil.'); return; } if (!(await uiConfirm('Ștergi profilul „' + p.name + '”?', 'Șterge'))) return; cc.profiles = cc.profiles.filter(function (x) { return x !== p; }); cc.activeId = cc.profiles[0].id; break; }
      case 'export': { download('profil-calcul-' + String(p.name).replace(/[^\w\-]+/g, '_') + '.json', JSON.stringify({ format: 'pontaj-ture-profil', version: 1, profile: p, types: allTypesOf(c) }, null, 2)); return; }
      case 'import': { var fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'application/json,.json'; fi.onchange = function () { var f = fi.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = async function () { try {
        var j = JSON.parse(rd.result); if (j.format !== 'pontaj-ture-profil' || !j.profile) throw new Error('Fișierul nu este un profil Pontaj Ture.');
        var ip = j.profile; ip.id = uid('p'); var probs = CalcEngine.validate(ip); if (probs.length && !(await uiConfirm('Profilul are ' + probs.length + ' probleme (ex. ' + probs[0].msg + '). Îl imporți oricum?', 'Importă'))) return;
        cc.profiles.push(ip); cc.activeId = ip.id;
        if (Array.isArray(j.types)) { var add = j.types.filter(function (t) { return !allTypesOf(c).some(function (x) { return x.id === t.id; }); }); if (add.length && await uiConfirm('Adaug și cele ' + add.length + ' ture lipsă din fișier?', 'Adaugă')) add.forEach(function (t) { c.types.push(t); }); }
        persist(); render(); uiToast('Profilul a fost importat.', 'ok'); } catch (e) { uiAlert('Import eșuat: ' + e.message); } }; rd.readAsText(f); }; fi.click(); return; }
      case 'add-role': { var rid = (await uiPrompt('Cod scurt pentru rolul nou (litere, fără spații)', 'plata75', 'Adaugă')); if (!rid) return; rid = rid.trim().replace(/\s+/g, '_'); if ((p.roles || []).some(function (r) { return r.id === rid; })) { uiAlert('Există deja un rol cu acest cod.'); return; } p.roles.push({ id: rid, label: rid, effect: 'work', visible: true }); break; }
      case 'del-role': { var rr = p.roles[i]; if (!rr || rr.builtin) return; if (allTypesOf(c).some(function (t) { return shiftRole(t) === rr.id; })) { uiAlert('Rolul e folosit de unele ture. Schimbă întâi rolul acelor ture.'); return; } p.roles.splice(i, 1); break; }
      case 'add-cat': p.categories.push({ id: 'CAT' + (p.categories.length + 1), label: 'Categorie nouă', desc: '', unit: 'ore', roles: [], buckets: [], typeIds: [], codes: [], hours: 'own', dayFilter: 'all', combine: 'last' }); break;
      case 'del-cat': p.categories.splice(i, 1); break;
      case 'add-const': p.constants.push({ id: 'K' + (p.constants.length + 1), label: 'Constantă', value: 0 }); break;
      case 'del-const': p.constants.splice(i, 1); break;
      case 'add-formula': p.formulas.push({ id: 'F' + (p.formulas.length + 1), label: 'Formulă nouă', expr: 'Norma', format: 'ore', desc: '' }); break;
      case 'del-formula': p.formulas.splice(i, 1); break;
      case 'up-formula': if (!move(p.formulas, i, -1)) return; break;
      case 'down-formula': if (!move(p.formulas, i, 1)) return; break;
      case 'add-card': p.cards.push({ id: uid('c'), title: 'Card nou', expr: 'Norma', format: 'ore', color: '', desktop: true, mobile: true, visible: true, place: 'summary' }); break;
      case 'del-card': p.cards.splice(i, 1); break;
      case 'up-card': if (!move(p.cards, i, -1)) return; break;
      case 'down-card': if (!move(p.cards, i, 1)) return; break;
      case 'edit-type': { var m = $('settings-modal'); if (m) m.style.display = 'none'; openEditor(el.dataset.tid); return; }
      case 'add-type': { var m2 = $('settings-modal'); if (m2) m2.style.display = 'none'; applyMenuOpen('gen', true); applyMenuOpen('cat', true); var nb = $('btn-new-shift'); if (nb) nb.click(); if (window.goToSection) setTimeout(function () { goToSection('shift-form'); }, 80); return; }
      case 'del-type': { ui.editing = el.dataset.tid; ui.formMode = 'edit'; await deleteShift(); persist(); render(); return; }
    }
    persist(); render();
  }

  function fillRoleSelects() {
    var s = $('f-role'); if (!s) return; var cur = s.value, p = P();
    s.innerHTML = (p.roles || []).map(function (r) { return '<option value="' + esc(r.id) + '">' + esc(r.label) + '</option>'; }).join('');
    if (cur) s.value = cur;
  }

  function bind() {
    var host = $('calc-editor'); if (!host || host.dataset.bound) return; host.dataset.bound = '1';
    host.addEventListener('focusin', function (e) { if (e.target.classList && e.target.classList.contains('expr-in')) lastExpr = e.target; });
    host.addEventListener('click', function (e) {
      var ch = e.target.closest('[data-ins]'); if (ch) { if (lastExpr) { var s = lastExpr.selectionStart == null ? lastExpr.value.length : lastExpr.selectionStart; lastExpr.value = lastExpr.value.slice(0, s) + ch.dataset.ins + lastExpr.value.slice(lastExpr.selectionEnd == null ? s : lastExpr.selectionEnd); lastExpr.dispatchEvent(new Event('input', { bubbles: true })); lastExpr.focus(); } else uiToast('Apasă întâi în câmpul formulei.'); return; }
      var b = e.target.closest('[data-act]'); if (b) act(b.dataset.act, b);
    });
    host.addEventListener('input', function (e) {
      var t = e.target;
      if (t.dataset.bind) { var p = P(); p.bindings = p.bindings || {}; p.bindings[t.dataset.bind] = t.value.trim(); soft(); return; }
      if (t.dataset.list && t.type !== 'checkbox' && t.tagName !== 'SELECT') { setField(t.dataset.list, Number(t.dataset.i), t.dataset.f, t.dataset.kind, t); soft(); return; }
      if (t.id === 'ce-pname') { P().name = t.value; soft(); return; }
      if (t.id === 'ce-norm') { var c = C(); c.monthNormOverrides = c.monthNormOverrides || {}; var v = t.value === '' ? null : Number(t.value); if (v == null) delete c.monthNormOverrides[monthKey(c.year, c.month)]; else if (isFinite(v) && v >= 0 && v <= 744) c.monthNormOverrides[monthKey(c.year, c.month)] = v; soft(); return; }
      if (t.dataset.tf) { typeInput(t); return; }
    });
    host.addEventListener('change', function (e) {
      var t = e.target;
      if (t.id === 'ce-profile') { ensureCalc(C()).activeId = t.value; persist(); render(); return; }
      if (t.dataset.list && (t.type === 'checkbox' || t.tagName === 'SELECT')) { setField(t.dataset.list, Number(t.dataset.i), t.dataset.f, t.dataset.kind, t); persist(); refreshLive(); return; }
      if (t.dataset.tf) { typeInput(t); return; }
    });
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

  window.CalcUI = { render: function () { bind(); render(); fillRoleSelects(); }, fillRoleSelects: fillRoleSelects };
  // formularul turei folosește rolurile profilului
  var _oe = window.openEditor; if (typeof _oe === 'function') window.openEditor = function () { fillRoleSelects(); var r = _oe.apply(this, arguments); return r; };
  var nsb = $('btn-new-shift'); if (nsb) nsb.addEventListener('click', function () { fillRoleSelects(); });
  var _ra = window.renderAll; window.renderAll = function () { var r = _ra.apply(this, arguments); fillRoleSelects(); return r; };
  bind(); fillRoleSelects();
})();
