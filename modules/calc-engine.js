/* Pontaj Ture — motor de calcul configurabil (fără eval).
   Profil = roluri + categorii de ore + constante + formule (inclusiv Norma) + carduri + legături.
   Modulul e pur (fără DOM), deci rulează și în browser, și în Node (teste). */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.CalcEngine = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var r2 = function (n) { return Math.round((Number(n) || 0) * 100) / 100; };

  /* ---------------------------------------------------------------- expresii */
  var ID = '[A-Za-z_\\u0102\\u00C2\\u00CE\\u0218\\u021A\\u0103\\u00E2\\u00EE\\u0219\\u021B][A-Za-z0-9_\\u0102\\u00C2\\u00CE\\u0218\\u021A\\u0103\\u00E2\\u00EE\\u0219\\u021B]*';
  var TOK = new RegExp('\\s*(?:(\\d+(?:\\.\\d+)?)|(' + ID + ')|(>=|<=|==|!=|&&|\\|\\||[()+\\-*\\/%<>,;=!]))', 'y');
  function tokenize(src) {
    var s = String(src == null ? '' : src), out = [], pos = 0, m;
    while (pos < s.length) {
      if (/^\s*$/.test(s.slice(pos))) break;
      TOK.lastIndex = pos; m = TOK.exec(s);
      if (!m) throw new Error('Caracter neacceptat în formulă: „' + s.slice(pos).trim().charAt(0) + '”.');
      if (m[1] !== undefined) out.push({ t: 'num', v: Number(m[1]) });
      else if (m[2] !== undefined) out.push({ t: 'id', v: m[2] });
      else out.push({ t: 'op', v: m[3] === '=' ? '==' : m[3] });
      pos = TOK.lastIndex;
    }
    return out;
  }
  var FUNCS = { IF: 3, MAX: -1, MIN: -1, ABS: 1, ROUND: -1, FLOOR: 1, CEIL: 1, AND: -1, OR: -1, NOT: 1, SUM: -1 };
  function parse(src) {
    var tk = tokenize(src), i = 0;
    if (!tk.length) throw new Error('Formula este goală.');
    var peek = function () { return tk[i]; }, isOp = function (v) { return tk[i] && tk[i].t === 'op' && tk[i].v === v; };
    function expect(v, msg) { if (!isOp(v)) throw new Error(msg || ('Lipsește „' + v + '”.')); i++; }
    function orE() { var l = andE(); while (isOp('||')) { i++; l = { k: 'bin', op: '||', l: l, r: andE() }; } return l; }
    function andE() { var l = cmp(); while (isOp('&&')) { i++; l = { k: 'bin', op: '&&', l: l, r: cmp() }; } return l; }
    function cmp() { var l = add(); var t = peek(); if (t && t.t === 'op' && ['>', '<', '>=', '<=', '==', '!='].indexOf(t.v) >= 0) { i++; l = { k: 'bin', op: t.v, l: l, r: add() }; } return l; }
    function add() { var l = mul(); while (isOp('+') || isOp('-')) { var op = tk[i++].v; l = { k: 'bin', op: op, l: l, r: mul() }; } return l; }
    function mul() { var l = un(); while (isOp('*') || isOp('/') || isOp('%')) { var op = tk[i++].v; l = { k: 'bin', op: op, l: l, r: un() }; } return l; }
    function un() { if (isOp('-')) { i++; return { k: 'un', op: '-', e: un() }; } if (isOp('+')) { i++; return un(); } if (isOp('!')) { i++; return { k: 'un', op: '!', e: un() }; } return prim(); }
    function prim() {
      var t = tk[i++];
      if (!t) throw new Error('Formula este incompletă.');
      if (t.t === 'num') return { k: 'num', v: t.v };
      if (t.t === 'op' && t.v === '(') { var e = orE(); expect(')', 'Lipsește paranteza închisă.'); return e; }
      if (t.t === 'id') {
        if (isOp('(')) {
          var f = t.v.toUpperCase(); if (!(f in FUNCS)) throw new Error('Funcție necunoscută: ' + t.v + '.');
          i++; var args = [];
          if (!isOp(')')) { args.push(orE()); while (isOp(',') || isOp(';')) { i++; args.push(orE()); } }
          expect(')', 'Lipsește paranteza închisă la ' + f + '.');
          var need = FUNCS[f]; if (need >= 0 && args.length !== need) throw new Error(f + ' cere ' + need + ' argument' + (need === 1 ? '' : 'e') + '.');
          if (need < 0 && !args.length) throw new Error(f + ' cere cel puțin un argument.');
          return { k: 'call', f: f, args: args };
        }
        return { k: 'var', n: t.v };
      }
      throw new Error('Formulă invalidă la „' + t.v + '”.');
    }
    var ast = orE();
    if (i < tk.length) throw new Error('Formulă invalidă la „' + tk[i].v + '”.');
    return ast;
  }
  function refs(ast, set) {
    set = set || {};
    if (!ast) return set;
    if (ast.k === 'var') set[ast.n] = 1; else if (ast.k === 'bin') { refs(ast.l, set); refs(ast.r, set); } else if (ast.k === 'un') refs(ast.e, set);
    else if (ast.k === 'call') ast.args.forEach(function (a) { refs(a, set); });
    return set;
  }
  function run(ast, vars) {
    switch (ast.k) {
      case 'num': return ast.v;
      case 'var': if (!Object.prototype.hasOwnProperty.call(vars, ast.n)) throw new Error('Variabilă necunoscută: ' + ast.n + '.'); return Number(vars[ast.n]) || 0;
      case 'un': return ast.op === '-' ? -run(ast.e, vars) : (run(ast.e, vars) ? 0 : 1);
      case 'bin': {
        if (ast.op === '&&') return (run(ast.l, vars) && run(ast.r, vars)) ? 1 : 0;
        if (ast.op === '||') return (run(ast.l, vars) || run(ast.r, vars)) ? 1 : 0;
        var a = run(ast.l, vars), b = run(ast.r, vars);
        switch (ast.op) {
          case '+': return a + b; case '-': return a - b; case '*': return a * b;
          case '/': if (b === 0) throw new Error('Împărțire la zero.'); return a / b;
          case '%': if (b === 0) throw new Error('Împărțire la zero.'); return a % b;
          case '>': return a > b ? 1 : 0; case '<': return a < b ? 1 : 0; case '>=': return a >= b ? 1 : 0; case '<=': return a <= b ? 1 : 0;
          case '==': return Math.abs(a - b) < 1e-9 ? 1 : 0; case '!=': return Math.abs(a - b) < 1e-9 ? 0 : 1;
        }
        break;
      }
      case 'call': {
        if (ast.f === 'IF') return run(ast.args[0], vars) ? run(ast.args[1], vars) : run(ast.args[2], vars);
        var v = ast.args.map(function (x) { return run(x, vars); });
        switch (ast.f) {
          case 'MAX': return Math.max.apply(null, v); case 'MIN': return Math.min.apply(null, v); case 'ABS': return Math.abs(v[0]);
          case 'ROUND': { var d = v.length > 1 ? v[1] : 0, p = Math.pow(10, d); return Math.round(v[0] * p) / p; }
          case 'FLOOR': return Math.floor(v[0] + 1e-9); case 'CEIL': return Math.ceil(v[0] - 1e-9);
          case 'AND': return v.every(Boolean) ? 1 : 0; case 'OR': return v.some(Boolean) ? 1 : 0; case 'NOT': return v[0] ? 0 : 1;
          case 'SUM': return v.reduce(function (q, x) { return q + x; }, 0);
        }
      }
    }
    throw new Error('Formulă invalidă.');
  }
  function evaluate(expr, vars) {
    var v = run(parse(expr), vars || {});
    if (!isFinite(v)) throw new Error('Rezultatul nu este un număr.');
    return r2(v);
  }

  /* ---------------------------------------------------------------- profil */
  var EFFECTS = {
    work: 'Tură lucrată: orele turei se adună la orele pontate',
    zero: 'Zero ore: nu adaugă ore (ex. repaus L)',
    cancel: 'Anulează tura de dedesubt: ziua nu se pontează (ex. X, R)',
    leave: 'Concediu: orele setate se pontează doar în zile lucrătoare (sau în toate, după metoda turei)'
  };
  var BUILTIN_VARS = [
    ['ZILE_LUNA', 'Total zile în lună (28, 29, 30 sau 31 — automat, inclusiv ani bisecți)', 'cal'],
    ['ZILE_LUCRATOARE', 'Zile lucrătoare (luni–vineri, fără sărbători legale)', 'cal'],
    ['ZILE_NELUCRATOARE', 'Total zile nelucrătoare (weekend + sărbători legale L–V)', 'cal'],
    ['ZILE_WEEKEND', 'Zile de sâmbătă și duminică din lună', 'cal'],
    ['ZILE_LEGALE_LV', 'Zile libere legale care pică de luni până vineri', 'cal'],
    ['ZILE_LEGALE', 'Toate zilele libere legale din lună (inclusiv cele din weekend)', 'cal'],
    ['NORMA_AUTO', 'Norma standard calculată automat (ZILE_LUCRATOARE × 8)', 'cal'],
    ['NORMA_MANUALA', 'Valoare manuală introdusă doar pentru luna afișată (0 dacă lipsește)', 'cal'],
    ['AN', 'Anul afișat', 'cal'],
    ['LUNA', 'Luna afișată (1–12)', 'cal'],
    ['RP', 'Report anterior: ore aduse din luna trecută (editabile)', 'pontaj'],
    ['ORE_PONTATE', 'Ore pontate efectiv în lună (după anulări și concedii)', 'pontaj'],
    ['ORE_EXTRA_ZILE', 'Ore extra adăugate manual pe zile', 'pontaj'],
    ['SDSL', 'Ore lucrate în weekend și zile libere legale', 'pontaj'],
    ['SDSL_WEEKEND', 'Din SDSL: ore în weekend', 'pontaj'],
    ['SDSL_LEGAL', 'Din SDSL: ore în zile libere legale', 'pontaj'],
    ['ORE_NOAPTE', 'Ore lucrate între 22:00 și 06:00', 'pontaj'],
    ['DAY_H', 'Ore tură de zi (setare ture libere)', 'pontaj'],
    ['NIGHT_H', 'Ore tură de noapte (setare ture libere)', 'pontaj']
  ];
  function defaultRoles() {
    return [
      { id: 'work', label: 'Tură lucrată', effect: 'work', visible: true, builtin: true },
      { id: 'free', label: 'Liber luat (X)', effect: 'cancel', visible: true, builtin: true },
      { id: 'rest', label: 'Repaus (L)', effect: 'zero', visible: false, builtin: true },
      { id: 'recup', label: 'Recuperare (R)', effect: 'cancel', visible: true, builtin: true },
      { id: 'co', label: 'Concediu de odihnă (CO)', effect: 'leave', visible: true, builtin: true },
      { id: 'cos', label: 'Concediu de odihnă suplimentar (COS)', effect: 'leave', visible: true, builtin: true },
      { id: 'cs', label: 'Concediu de studii (CS)', effect: 'leave', visible: true, builtin: true },
      { id: 'cm', label: 'Concediu medical (CM)', effect: 'leave', visible: true, builtin: true },
      { id: 'leave', label: 'Alt concediu (cu etichetă)', effect: 'leave', visible: true, builtin: true }
    ];
  }
  function cat(id, label, o) { return Object.assign({ id: id, label: label, desc: '', unit: 'ore', roles: [], buckets: [], typeIds: [], codes: [], hours: 'own', dayFilter: 'all', combine: 'last' }, o || {}); }
  function maiCategories() {
    return [
      cat('ThP', 'Total ore planificate', { desc: 'Orele turelor lucrate din program, păstrate chiar dacă ulterior sunt anulate cu X, R sau concediu.', roles: ['work'] }),
      cat('RC', 'Recuperare curentă', { desc: 'Orele recuperate prin R: orele turei peste care e pus R (cu modificările tale); dacă R e singur, orele lui.', roles: ['recup'], hours: 'under' }),
      cat('TL', 'Ture libere (X)', { desc: 'Orele turelor planificate pe care le-ai anulat cu X.', roles: ['free'], hours: 'under' }),
      cat('H_CO', 'Ore CO', { desc: 'Concediu de odihnă.', roles: ['co'], buckets: ['CO'] }),
      cat('H_COS', 'Ore COS', { desc: 'Concediu de odihnă suplimentar.', roles: ['cos'], buckets: ['COS'] }),
      cat('H_CS', 'Ore CS', { desc: 'Concediu de studii.', roles: ['cs'], buckets: ['CS'] }),
      cat('H_CM', 'Ore CM', { desc: 'Concediu medical.', roles: ['cm'], buckets: ['CM'] }),
      cat('H_ST', 'Ore ST', { desc: 'Concedii marcate cu eticheta ST.', buckets: ['ST'] }),
      cat('H_DG', 'Ore DG', { desc: 'Concedii marcate cu eticheta DG.', buckets: ['DG'] }),
      cat('H_IV', 'Ore IV', { desc: 'Concedii marcate cu eticheta IV.', buckets: ['IV'] }),
      cat('H_OTHER', 'Alte concedii', { desc: 'Alte concedii fără etichetă cunoscută.', buckets: ['OTHER'] })
    ];
  }
  function card(id, title, expr, o) { return Object.assign({ id: id, title: title, expr: expr, format: 'ore', color: '', tier: 'normal', desktop: true, mobile: true, visible: true, place: 'ledger' }, o || {}); }
  function normaFormula() {
    return {
      id: 'Norma',
      label: 'Norma lunară de lucru',
      expr: 'IF(NORMA_MANUALA > 0, NORMA_MANUALA, ZILE_LUCRATOARE * ORE_ZI_NORMA)',
      format: 'ore',
      desc: 'Se calculează automat pentru fiecare lună (28/29/30/31 zile minus weekend și sărbători legale L–V) × ore/zi. O poți modifica liber.'
    };
  }
  function stdShiftProfile(name, desc, oreZi, extraCats, extraFormulas, cards) {
    var baseCats = [
      cat('ThP', 'Ore planificate (ture lucrate)', { roles: ['work'] }),
      cat('H_CO', 'Ore concediu odihnă (CO)', { roles: ['co', 'cos'], buckets: ['CO', 'COS'] }),
      cat('H_CM', 'Ore concediu medical (CM)', { roles: ['cm'], buckets: ['CM'] })
    ].concat(extraCats || []);
    var baseFormulas = [
      normaFormula(),
      { id: 'O', label: 'Ore de efectuat', expr: 'Norma', format: 'ore', desc: 'Norma lunară de lucru.' },
      { id: 'HP', label: 'Ore lucrate efectiv (fără concedii)', expr: 'ORE_PONTATE - H_CO - H_CM', format: 'ore', desc: 'Orele lucrate efectiv în serviciu, fără concedii.' }
    ].concat(extraFormulas || []).concat([
      { id: 'S', label: 'Sold luna curentă', expr: 'ORE_PONTATE - Norma', format: 'ore+', desc: 'Ore pontate minus norma lunară.' },
      { id: 'Report', label: 'Report luna viitoare', expr: 'RP + S', format: 'ore+', desc: 'Soldul adunat cu reportul din luna trecută.' }
    ]);
    return {
      name: name, description: desc,
      roles: defaultRoles(),
      categories: baseCats,
      constants: [{ id: 'ORE_ZI_NORMA', label: 'Ore normă / zi lucrătoare', value: oreZi }],
      formulas: baseFormulas,
      cards: cards,
      bindings: { required: 'O', planned: 'ORE_PONTATE', worked: 'ORE_PONTATE', delta: 'S', carryOut: 'Report', freePrev: 'RP', freeBase: 'S', overtime: 'MAX(0, S)' }
    };
  }
  function maiTemplate(name, desc) {
    return {
      name: name, description: desc,
      roles: defaultRoles(), categories: maiCategories(),
      constants: [{ id: 'ORE_ZI_NORMA', label: 'Ore normă / zi lucrătoare', value: 8 }],
      formulas: [
        normaFormula(),
        { id: 'O', label: 'Obligația curentă', expr: 'Norma - RC - H_CO - H_COS - H_CS', format: 'ore', desc: 'Orele de efectuat în luna curentă.' },
        { id: 'HP', label: 'Ore planificate în serviciu', expr: 'ThP - RC - TL - H_CO - H_COS - H_CS', format: 'ore', desc: 'Orele rămase de efectuat în serviciu după recuperări, libere și concedii.' },
        { id: 'S', label: 'Sold luna curentă', expr: 'HP - O', format: 'ore+', desc: 'Surplus (+) sau deficit (−) al lunii.' },
        { id: 'Report', label: 'Report luna viitoare', expr: 'RP - RC + S', format: 'ore+', desc: 'Orele care se duc în luna viitoare.' }
      ],
      cards: [
        card('c7', 'Norma lunară', 'Norma', { tier: 'hero' }),
        card('c10', 'Sold (S)', 'S', { format: 'ore+', tier: 'hero' }),
        card('c9', 'Planificate în serviciu (HP)', 'HP', { tier: 'hero' }),
        card('c8', 'Obligație curentă (O)', 'O', { tier: 'normal' }),
        card('c1', 'Total planificate inițial (ThP)', 'ThP', { tier: 'normal' }),
        card('c0', 'Ore pontate efectiv', 'ORE_PONTATE', { tier: 'normal' }),
        card('c11', 'Report luna viitoare', 'Report', { format: 'ore+', tier: 'normal' }),
        card('c2', 'Recuperare anterioară (RP)', 'RP', { tier: 'compact' }),
        card('c3', 'Recuperare curentă (RC)', 'RC', { tier: 'compact' }),
        card('c4', 'Ture libere X (TL)', 'TL', { tier: 'compact' }),
        card('c5', 'Concediu CO', 'H_CO', { tier: 'compact' }),
        card('c5b', 'Concediu COS', 'H_COS', { tier: 'compact' }),
        card('c6', 'Studii CS', 'H_CS', { tier: 'compact' }),
        card('c12', 'Ore SDSL (informativ)', 'SDSL', { tier: 'compact' })
      ],
      bindings: { required: 'O', planned: 'HP', worked: 'ORE_PONTATE', delta: 'S', carryOut: 'Report', freePrev: 'RP - RC', freeBase: 'S', overtime: 'MAX(0, S)' }
    };
  }
  function templates() {
    return {
      'mai-3x8': maiTemplate('🚔 MAI – Poliție (3 schimburi × 8h)', 'Program în 3 schimburi de 8h (06–14 / 14–22 / 22–06), normă 8h/zi, recuperare (R), libere (X), CO/COS/CS și report între luni.'),
      'mai-24-48': maiTemplate('🛡️ MAI – Poliție / Jandarmerie / ANP (12/24–12/48)', 'Raport lunar 12/24–12/48 (implicit 12h zi / 12h noapte, editabile), normă 8h/zi, recuperare (R), ture libere (X), CO/COS/CS și report.'),
      'mai-isu': maiTemplate('🚒 MAI – Pompieri / ISU (24/48)', 'Raport lunar pentru ture 24/48 (implicit 12h/12h, editabile după ordinul unității), normă 8h/zi, recuperare (R), libere (X), concedii și report.'),
      'medic-7h': stdShiftProfile(
        '🩺 Sănătate – Medic (7h/zi + gărzi)',
        'Normă 7h/zi lucrătoare (OMS 870/2004 & OMS 1.077/2026) + evidență separată pentru gărzi (G24 / G12).',
        7,
        [cat('Ore_Garzi', 'Ore gărzi (G24 / G12)', { desc: 'Ture marcate cu codul G24 sau G12.', codes: ['G24', 'G12'] })],
        [{ id: 'Ore_Curente', label: 'Ore activitate curentă', expr: 'MAX(0, HP - Ore_Garzi)', format: 'ore', desc: 'Orele din programul curent de zi, fără gărzi.' }],
        [
          card('m1', 'Norma lunară (7h/zi)', 'Norma', { tier: 'hero' }),
          card('m2', 'Sold (S)', 'S', { format: 'ore+', tier: 'hero' }),
          card('m3', 'Total ore pontate', 'ORE_PONTATE', { tier: 'hero' }),
          card('m4', 'Activitate curentă', 'Ore_Curente', { tier: 'normal' }),
          card('m5', 'Ore gărzi (G24/G12)', 'Ore_Garzi', { tier: 'normal' }),
          card('m6', 'Report luna viitoare', 'Report', { format: 'ore+', tier: 'normal' }),
          card('m7', 'Ore SDSL (informativ)', 'SDSL', { tier: 'compact' }),
          card('m8', 'Ore de noapte', 'ORE_NOAPTE', { tier: 'compact' }),
          card('m9', 'Concediu CO', 'H_CO', { tier: 'compact' }),
          card('m10', 'Medical CM', 'H_CM', { tier: 'compact' })
        ]
      ),
      'asistent-12h': stdShiftProfile(
        '🏥 Sănătate – Asistent medical (ture 12/24)',
        'Ture 12/24–12/48 (OMS 870/2004 art. 13), normă 8h/zi lucrătoare, ore de noapte (22–06) și SDSL.',
        8, [], [],
        [
          card('a1', 'Norma lunară', 'Norma', { tier: 'hero' }),
          card('a2', 'Sold (S)', 'S', { format: 'ore+', tier: 'hero' }),
          card('a3', 'Ore pontate', 'ORE_PONTATE', { tier: 'hero' }),
          card('a4', 'Ore lucrate efectiv', 'HP', { tier: 'normal' }),
          card('a5', 'Report luna viitoare', 'Report', { format: 'ore+', tier: 'normal' }),
          card('a6', 'Ore de noapte (22–06)', 'ORE_NOAPTE', { tier: 'compact' }),
          card('a7', 'Ore SDSL (weekend/ZL)', 'SDSL', { tier: 'compact' }),
          card('a8', 'Concediu CO', 'H_CO', { tier: 'compact' }),
          card('a9', 'Medical CM', 'H_CM', { tier: 'compact' })
        ]
      ),
      'asistent-8h': stdShiftProfile(
        '👩‍⚕️ Sănătate – Asistent medical (8h / 3 schimburi + gărzi)',
        'Program 8h/zi (3 schimburi 8/16: S1/S2/S3) + opțional gărzi/continuitate (G12/G24), normă 8h/zi, noapte și SDSL.',
        8,
        [cat('Ore_Garzi', 'Ore gărzi / continuitate (G12/G24)', { desc: 'Ture marcate cu codul G12 sau G24.', codes: ['G12', 'G24'] })],
        [],
        [
          card('a81', 'Norma lunară (8h/zi)', 'Norma', { tier: 'hero' }),
          card('a82', 'Sold (S)', 'S', { format: 'ore+', tier: 'hero' }),
          card('a83', 'Ore pontate', 'ORE_PONTATE', { tier: 'hero' }),
          card('a84', 'Ore lucrate efectiv', 'HP', { tier: 'normal' }),
          card('a85', 'Ore gărzi (G12/G24)', 'Ore_Garzi', { tier: 'normal' }),
          card('a86', 'Report luna viitoare', 'Report', { format: 'ore+', tier: 'normal' }),
          card('a87', 'Ore de noapte (22–06)', 'ORE_NOAPTE', { tier: 'compact' }),
          card('a88', 'Ore SDSL (weekend/ZL)', 'SDSL', { tier: 'compact' }),
          card('a89', 'Concediu CO', 'H_CO', { tier: 'compact' }),
          card('a810', 'Medical CM', 'H_CM', { tier: 'compact' })
        ]
      ),
      'industrie-3x8': stdShiftProfile(
        '🏭 Industrie / Port (3 schimburi × 8h)',
        '3 schimburi rotative de 8h (S1/S2/S3), normă 8h/zi lucrătoare, spor noapte și weekend.',
        8, [], [],
        [
          card('i1', 'Norma lunară', 'Norma', { tier: 'hero' }),
          card('i2', 'Sold (S)', 'S', { format: 'ore+', tier: 'hero' }),
          card('i3', 'Ore pontate', 'ORE_PONTATE', { tier: 'hero' }),
          card('i4', 'Ore de noapte (S3)', 'ORE_NOAPTE', { tier: 'normal' }),
          card('i5', 'Report luna viitoare', 'Report', { format: 'ore+', tier: 'normal' }),
          card('i6', 'Ore SDSL (weekend/ZL)', 'SDSL', { tier: 'compact' }),
          card('i7', 'Concediu CO', 'H_CO', { tier: 'compact' }),
          card('i8', 'Medical CM', 'H_CM', { tier: 'compact' })
        ]
      ),
      'paza-12h': stdShiftProfile(
        '🔒 Pază / Dispecerat (ture 12h)',
        'Ture 12/24–12/48 (12h reale), evidență noapte 22–06, weekend/sărbători și ore suplimentare.',
        8, [], [],
        [
          card('pz1', 'Norma lunară', 'Norma', { tier: 'hero' }),
          card('pz2', 'Sold (S)', 'S', { format: 'ore+', tier: 'hero' }),
          card('pz3', 'Ore pontate', 'ORE_PONTATE', { tier: 'hero' }),
          card('pz4', 'Ore de noapte (22–06)', 'ORE_NOAPTE', { tier: 'normal' }),
          card('pz5', 'Report luna viitoare', 'Report', { format: 'ore+', tier: 'normal' }),
          card('pz6', 'Ore SDSL (weekend/ZL)', 'SDSL', { tier: 'compact' }),
          card('pz7', 'Concediu CO', 'H_CO', { tier: 'compact' }),
          card('pz8', 'Medical CM', 'H_CM', { tier: 'compact' })
        ]
      ),
      'transport-ture': stdShiftProfile(
        '🚛 Transport / Logistică',
        'Ture 12h / program flexibil, evidență noapte, weekend și ore suplimentare.',
        8, [], [],
        [
          card('tr1', 'Norma lunară', 'Norma', { tier: 'hero' }),
          card('tr2', 'Sold (S)', 'S', { format: 'ore+', tier: 'hero' }),
          card('tr3', 'Ore pontate', 'ORE_PONTATE', { tier: 'hero' }),
          card('tr4', 'Ore de noapte', 'ORE_NOAPTE', { tier: 'normal' }),
          card('tr5', 'Report luna viitoare', 'Report', { format: 'ore+', tier: 'normal' }),
          card('tr6', 'Ore SDSL (weekend/ZL)', 'SDSL', { tier: 'compact' }),
          card('tr7', 'Concediu CO', 'H_CO', { tier: 'compact' })
        ]
      ),
      'standard-8h': stdShiftProfile(
        '💼 Privat – Program normal 8h (L–V)',
        'Program standard 8h/zi (Codul Muncii), normă automată pe lună și ore suplimentare.',
        8, [], [],
        [
          card('c1', 'Norma lunară', 'Norma', { tier: 'hero' }),
          card('c2', 'Ore pontate', 'ORE_PONTATE', { tier: 'hero' }),
          card('c3', 'Sold', 'S', { format: 'ore+', tier: 'hero' }),
          card('c4', 'Report luna viitoare', 'Report', { format: 'ore+', tier: 'normal' }),
          card('c5', 'Ore SDSL (informativ)', 'SDSL', { tier: 'compact' }),
          card('c6', 'Ore de noapte', 'ORE_NOAPTE', { tier: 'compact' }),
          card('c7', 'Concediu CO', 'H_CO', { tier: 'compact' }),
          card('c8', 'Medical CM', 'H_CM', { tier: 'compact' })
        ]
      ),
      'bugetar-8h': stdShiftProfile(
        '🏛️ Bugetar – Administrație (8h)',
        'Program 8h/zi (Legea 153/2017), compensare ore suplimentare în 60 zile și evidență concedii.',
        8, [], [],
        [
          card('b1', 'Norma lunară', 'Norma', { tier: 'hero' }),
          card('b2', 'Ore pontate', 'ORE_PONTATE', { tier: 'hero' }),
          card('b3', 'Sold', 'S', { format: 'ore+', tier: 'hero' }),
          card('b4', 'Report luna viitoare', 'Report', { format: 'ore+', tier: 'normal' }),
          card('b5', 'Concediu CO', 'H_CO', { tier: 'compact' }),
          card('b6', 'Medical CM', 'H_CM', { tier: 'compact' }),
          card('b7', 'Ore SDSL (informativ)', 'SDSL', { tier: 'compact' })
        ]
      ),
      'gol': {
        name: 'Profil gol (de la zero)', description: 'Pornire curată: fără formule sau categorii predefinite. Îți construiești propriile variabile, norme și formule.',
        roles: defaultRoles(), categories: [], constants: [], formulas: [], cards: [],
        bindings: { required: '', planned: '', worked: 'ORE_PONTATE', delta: '', carryOut: '', freePrev: 'RP', freeBase: '', overtime: '' }
      }
    };
  }
  function newProfile(templateId, id) {
    var t = JSON.parse(JSON.stringify(templates()[templateId || 'mai-24-48'] || templates()['mai-24-48']));
    t.id = id || ('p' + Date.now().toString(36)); t.template = templateId || 'mai-24-48'; return t;
  }

  /* ---------------------------------------------------------------- validare */
  function reserved() { var o = {}; BUILTIN_VARS.forEach(function (b) { o[b[0]] = 1; }); Object.keys(FUNCS).forEach(function (f) { o[f] = 1; }); return o; }
  function validate(p) {
    var out = [], seen = reserved(), re = new RegExp('^' + ID + '$');
    function addId(kind, id, where) {
      if (!re.test(String(id || ''))) { out.push({ where: where, msg: kind + ': „' + (id || '') + '” nu e un nume valid (litere, cifre, _ ; fără spații, nu începe cu cifră).' }); return; }
      if (seen[id]) { out.push({ where: where, msg: kind + ': numele „' + id + '” este deja folosit (sau rezervat).' }); return; }
      seen[id] = 1;
    }
    (p.constants || []).forEach(function (c, i) { addId('Constantă', c.id, 'const:' + i); });
    (p.categories || []).forEach(function (c, i) {
      addId('Categorie', c.id, 'cat:' + i);
      if (!(c.roles || []).length && !(c.buckets || []).length && !(c.typeIds || []).length && !(c.codes || []).length) out.push({ where: 'cat:' + i, msg: 'Categoria „' + c.id + '” nu are nicio condiție (rol, etichetă, tip sau cod).' });
    });
    // Norma rămâne disponibilă implicit și pentru profilurile mai vechi care nu au o formulă proprie „Norma”.
    var defined = { Norma: 1 }; BUILTIN_VARS.forEach(function (b) { defined[b[0]] = 1; });
    (p.constants || []).forEach(function (c) { defined[c.id] = 1; }); (p.categories || []).forEach(function (c) { defined[c.id] = 1; });
    (p.formulas || []).forEach(function (f, i) {
      addId('Formulă', f.id, 'f:' + i);
      try { var ast = parse(f.expr); Object.keys(refs(ast)).forEach(function (r) { if (!defined[r]) out.push({ where: 'f:' + i, msg: 'Formula „' + f.id + '”: variabila „' + r + '” nu există sau este definită mai jos.' }); }); } catch (e) { out.push({ where: 'f:' + i, msg: 'Formula „' + f.id + '”: ' + e.message }); }
      defined[f.id] = 1;
    });
    (p.cards || []).forEach(function (c, i) {
      try { Object.keys(refs(parse(c.expr))).forEach(function (r) { if (!defined[r]) out.push({ where: 'card:' + i, msg: 'Cardul „' + (c.title || c.id) + '”: variabila „' + r + '” nu există.' }); }); } catch (e) { out.push({ where: 'card:' + i, msg: 'Cardul „' + (c.title || c.id) + '”: ' + e.message }); }
    });
    Object.keys(p.bindings || {}).forEach(function (k) {
      var ex = p.bindings[k]; if (!ex) return;
      try { Object.keys(refs(parse(ex))).forEach(function (r) { if (!defined[r]) out.push({ where: 'bind:' + k, msg: 'Legătura „' + k + '”: variabila „' + r + '” nu există.' }); }); } catch (e) { out.push({ where: 'bind:' + k, msg: 'Legătura „' + k + '”: ' + e.message }); }
    });
    return out;
  }

  /* ---------------------------------------------------------------- calcul */
  function roleEffect(profile, roleId) { var r = (profile.roles || []).filter(function (x) { return x.id === roleId; })[0]; return r ? r.effect : 'work'; }
  function matches(c, t, profile, ctx) {
    var role = ctx.roleOf(t);
    if ((c.roles || []).indexOf(role) >= 0) return true;
    if ((c.typeIds || []).indexOf(t.id) >= 0) return true;
    if ((c.codes || []).some(function (x) { return String(x).toUpperCase() === String(t.code || '').toUpperCase(); })) return true;
    // etichetele (ex. ST, DG) se aplică la tipurile de concediu generice, fără rol propriu de concediu
    if ((c.buckets || []).length && roleEffect(profile, role) === 'leave') {
      var b = String(t.balanceBucket || (role === 'co' ? 'CO' : role === 'cos' ? 'COS' : role === 'cs' ? 'CS' : role === 'cm' ? 'CM' : 'OTHER')).toUpperCase();
      if (role === 'leave' || !t.balanceBucket) { if (c.buckets.map(function (x) { return String(x).toUpperCase(); }).indexOf(b) >= 0) return true; }
    }
    return false;
  }
  function dayOk(f, day) {
    switch (f) { case 'workdays': return !day.weekend && !day.legal; case 'weekend': return day.weekend; case 'legal': return day.legal; case 'nonworking': return day.weekend || day.legal; default: return true; }
  }
  function underType(day, idx, profile, ctx) {
    for (var i = idx - 1; i >= 0; i--) if (roleEffect(profile, ctx.roleOf(day.types[i])) === 'work') return day.types[i];
    for (var j = day.types.length - 1; j >= 0; j--) if (roleEffect(profile, ctx.roleOf(day.types[j])) === 'work') return day.types[j];
    return null;
  }
  function compute(ctx, profile) {
    var vars = Object.assign({}, ctx.builtins || {}), errors = {};
    // Compatibilitate cu apeluri simple (ex. teste) care pasează direct { Norma: 168 } fără zilele calendarului:
    if (vars.NORMA_MANUALA == null && vars.ZILE_LUCRATOARE == null && vars.Norma != null) {
      vars.NORMA_MANUALA = Number(vars.Norma) || 0;
      vars.NORMA_AUTO = vars.NORMA_MANUALA;
      vars.ZILE_LUCRATOARE = 0;
    }
    if (vars.NORMA_MANUALA == null) vars.NORMA_MANUALA = 0;
    if (vars.NORMA_AUTO == null) vars.NORMA_AUTO = vars.ZILE_LUCRATOARE != null ? r2((Number(vars.ZILE_LUCRATOARE) || 0) * 8) : (Number(vars.Norma) || 0);
    if (vars.Norma == null) vars.Norma = Number(vars.NORMA_MANUALA) > 0 ? Number(vars.NORMA_MANUALA) : Number(vars.NORMA_AUTO) || 0;
    (profile.constants || []).forEach(function (c) { vars[c.id] = Number(c.value) || 0; });
    (profile.categories || []).forEach(function (c) {
      var sum = 0;
      ctx.days.forEach(function (day) {
        if (!dayOk(c.dayFilter, day)) return;
        var found = [];
        day.types.forEach(function (t, i) { if (matches(c, t, profile, ctx)) found.push({ t: t, i: i }); });
        if (!found.length) return;
        if (c.hours === 'count') { sum += 1; return; }
        if (c.hours === 'effective') { sum += day.effectiveHours; return; }
        (c.combine === 'all' ? found : [found[found.length - 1]]).forEach(function (f) {
          var role = ctx.roleOf(f.t), eff = roleEffect(profile, role), h;
          if (c.hours === 'under') {
            var own = day.shiftHours && day.shiftHours[f.t.id] != null ? Number(day.shiftHours[f.t.id]) : null, u = underType(day, f.i, profile, ctx);
            h = own != null ? own : (u ? ctx.typeHours(u, day) : ctx.typeHours(f.t, day));
          } else h = ctx.typeHours(f.t, day);
          if (eff === 'leave' && f.t.calc !== 'all' && (day.weekend || day.legal)) h = 0;
          sum += Number(h) || 0;
        });
      });
      vars[c.id] = r2(sum);
    });
    var out = { vars: vars, errors: errors, formulas: [], cards: [], bind: {} };
    (profile.formulas || []).forEach(function (f) {
      var row = { id: f.id, label: f.label, expr: f.expr, format: f.format, desc: f.desc, value: 0, error: '' };
      try { row.value = evaluate(f.expr, vars); } catch (e) { row.error = e.message; errors[f.id] = e.message; }
      vars[f.id] = row.value; out.formulas.push(row);
    });
    (profile.cards || []).forEach(function (c) {
      var row = Object.assign({}, c, { value: 0, error: '' });
      try { row.value = evaluate(c.expr, vars); } catch (e) { row.error = e.message; }
      out.cards.push(row);
    });
    Object.keys(profile.bindings || {}).forEach(function (k) {
      var ex = profile.bindings[k]; if (!ex) { out.bind[k] = null; return; }
      try { out.bind[k] = evaluate(ex, vars); } catch (e) { out.bind[k] = null; errors['bind:' + k] = e.message; }
    });
    return out;
  }
  function fmt(v, format, unit) {
    var n = Number(v) || 0, s = Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
    if (format === 'ore+') return (n > 0 ? '+' : '') + s + ' h';
    if (format === 'ore') return s + ' h'; if (format === 'zile') return s + (n === 1 ? ' zi' : ' zile');
    if (format === 'lei') return s + ' lei'; if (format === 'proc') return s + '%';
    return s;
  }
  return { parse: parse, evaluate: evaluate, refs: refs, validate: validate, compute: compute, fmt: fmt, newProfile: newProfile, templates: templates, defaultRoles: defaultRoles,
    roleEffect: roleEffect, BUILTIN_VARS: BUILTIN_VARS, EFFECTS: EFFECTS, FUNCS: Object.keys(FUNCS), round2: r2 };
});
