/* Pontaj Ture — Modul Operativ (Acces Verificat Supabase + Cache Offline):
   1) Gate verificare prin cod de acces (RPC redeem_operative_code) sau aprobare manuală (operative_access)
   2) Legislație offline căutabilă + Favorite + detalii complete (competență, minor, cuantum, sursă)
   3) Flux de lucru PV pe structuri, cu selectare explicită și câmpuri condiționale;
      tipărirea este blocată până la verificarea facsimilului oficial curent și a versiunii aplicabile
   4) Proceduri operative pe arme (offline)
   5) Hub Verificări (Offline CNP/MRZ/VIN + portaluri oficiale ITP, RCA, Rovinietă, Auto Furate, PRADO, EUVID) */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function D() { return window.OperativeData || { BRANCHES: [], PV_MODELS: {}, OFFENSES: [], PROCEDURES: [], VERIFIERS: [], POINT_VALUE_DEFAULT: 216.25, UPDATED_AT: '' }; }
  function S() { return window.OperativeScanners || {}; }

  var ACCESS_KEY = 'pt-operative-access-v1';
  var FAV_KEY = 'pt-operative-favs-v1';
  var AGENT_KEY = 'pt-operative-agent-v1';

  /* ---------- Stare acces verificat (Supabase + cache offline) ---------- */
  function loadAccess() {
    try {
      var v = JSON.parse(localStorage.getItem(ACCESS_KEY) || 'null');
      return (v && v.verified) ? v : null;
    } catch (e) { return null; }
  }
  function saveAccess(info) {
    try {
      if (!info) localStorage.removeItem(ACCESS_KEY);
      else localStorage.setItem(ACCESS_KEY, JSON.stringify(info));
    } catch (e) {}
    syncNavVisibility();
  }
  function isVerified() { return !!loadAccess(); }

  function loadFavs() {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveFavs(f) { try { localStorage.setItem(FAV_KEY, JSON.stringify(f)); } catch (e) {} }

  function loadAgent() {
    try { return JSON.parse(localStorage.getItem(AGENT_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveAgent(a) { try { localStorage.setItem(AGENT_KEY, JSON.stringify(a)); } catch (e) {} }

  var UI_SESS_KEY = 'pt-op-ui-v1';
  var CHK_KEY = 'pt-op-chk-v1';
  var PROC_PROG_KEY = 'pt-op-proc-prog-v1';
  var VER_FAV_KEY = 'pt-op-ver-favs-v1';
  function safeGet(k, fallback) {
    if (window.LocalDataStore && typeof LocalDataStore.safeGetItem === 'function') {
      var r = LocalDataStore.safeGetItem(k);
      return r.ok ? r.value : fallback;
    }
    try { return localStorage.getItem(k); } catch (e) { return fallback; }
  }
  function safeSet(k, v) {
    if (window.LocalDataStore && typeof LocalDataStore.safeSetItem === 'function') {
      LocalDataStore.safeSetItem(k, v);
      return;
    }
    try { localStorage.setItem(k, v); } catch (e) {}
  }
  function loadChkDone() {
    try { return JSON.parse(safeGet(CHK_KEY, '{}') || '{}') || {}; } catch (e) { return {}; }
  }
  function saveChkDone(m) { safeSet(CHK_KEY, JSON.stringify(m || {})); }
  function loadProcDone() {
    try { return JSON.parse(safeGet(PROC_PROG_KEY, '{}') || '{}') || {}; } catch (e) { return {}; }
  }
  function saveProcDone(m) { safeSet(PROC_PROG_KEY, JSON.stringify(m || {})); }
  function loadVerFavs() {
    try { return JSON.parse(safeGet(VER_FAV_KEY, '{}') || '{}') || {}; } catch (e) { return {}; }
  }
  function saveVerFavs(m) { safeSet(VER_FAV_KEY, JSON.stringify(m || {})); }

  function loadUiSess() {
    try { return JSON.parse(sessionStorage.getItem(UI_SESS_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function normalizeSubtab(st, pvView) {
    if (st === 'tipizate') return { subtab: 'pv', pvView: 'tipizate' };
    if (st === 'activity') return { subtab: 'pv', pvView: 'activity' };
    var valid = ['leg', 'pv', 'proc', 'verify', 'access', 'admin'];
    return { subtab: valid.indexOf(st) >= 0 ? st : 'leg', pvView: pvView || 'wizard' };
  }
  function saveUiSess() {
    try {
      sessionStorage.setItem(UI_SESS_KEY, JSON.stringify({
        subtab: opState.subtab,
        pvView: opState.pvView,
        procMode: opState.procMode,
        guideBranch: opState.guideBranch,
        guideQuery: opState.guideQuery,
        guideCat: opState.guideCat,
        openGuideId: opState.openGuideId,
        verCat: opState.verCat,
        verFavOnly: !!opState.verFavOnly,
        pvZoom: opState.pvZoom,
        branch: opState.branch,
        pvStep: opState.pvStep,
        catFilter: opState.catFilter,
        actFilter: opState.actFilter,
        natureFilter: opState.natureFilter,
        showMarkers: opState.showMarkers
      }));
    } catch (e) {}
  }
  function allOffenses() {
    if (window.OperativeLaws && typeof OperativeLaws.getAllOffenses === 'function') return OperativeLaws.getAllOffenses();
    return D().OFFENSES || [];
  }
  function G() {
    if (window.OperativeGuides) return window.OperativeGuides;
    return { GUIDE_CATS: [], CHAPTERS: [], FIELD_PROCEDURES: [], CHECKLISTS: [], QUIZ_CATS: [], QUIZ: [] };
  }

  function resolveDefaultGuideBranch(candidate) {
    if (candidate && candidate !== 'all') return candidate;
    if (_u0 && _u0.branch && _u0.branch !== 'all') return _u0.branch;
    return 'op';
  }

  /* ---------- Stare UI modul operativ (datele contravenientului rămân strict locale — zero cloud!) ---------- */
  var _u0 = loadUiSess();
  var _norm0 = normalizeSubtab(_u0.subtab || 'leg', _u0.pvView || 'wizard');
  var pvAutosaveTimer = null;
  var pvAutosaveAt = null;
  var pvAutosaveRestored = false;

  var opState = {
    subtab: _norm0.subtab,              // leg | pv | proc | verify | access | admin
    pvView: _norm0.pvView,              // wizard | tipizate | activity
    procMode: _u0.procMode || 'guides', // guides | procedures | checklist | quiz
    guideBranch: resolveDefaultGuideBranch(_u0.guideBranch),
    guideQuery: _u0.guideQuery || '',
    guideCat: _u0.guideCat || 'all',
    openGuideId: _u0.openGuideId || null,
    chkDone: loadChkDone(),
    procDone: loadProcDone(),
    quizCat: 'all',
    quizWrongOnly: false,
    quizAnswers: {},
    verQuery: '',
    verCat: _u0.verCat || 'all',
    verFavs: loadVerFavs(),
    verFavOnly: !!_u0.verFavOnly,
    pvZoom: Number(_u0.pvZoom) || Math.max(0.35, Math.min(1, ((window.innerWidth || 900) - 32) / 794)),
    branch: _u0.branch || 'all',        // implicit toate armele ca să nu pară lacune în legislație
    query: '',
    favOnly: false,
    catFilter: _u0.catFilter || 'all',
    actFilter: _u0.actFilter || 'all',
    natureFilter: _u0.natureFilter || 'all', // all | contraventie | penal | procedura
    pvStep: Number(_u0.pvStep) || 1,    // 1..5
    pvBlankMode: false,                 // false = completat, true = necompletat (alb)
    showMarkers: _u0.showMarkers !== false, // markere roșii pe câmpurile lipsă + benzi de predare pe PV
    pointValue: D().POINT_VALUE_DEFAULT || 216.25,
    pv: makeFreshPv()
  };
  var cameraStream = null;

  /* ---------- Autosalvare locală PV (strict pe dispozitiv, zero cloud PII) ---------- */
  function flushPvAutosave() {
    if (pvAutosaveTimer) { clearTimeout(pvAutosaveTimer); pvAutosaveTimer = null; }
    if (!hasPvWorkInProgress() && !opState.pv.model) return;
    if (window.LocalDataStore && LocalDataStore.savePvAutosave) {
      var res = LocalDataStore.savePvAutosave(opState.pv, { pvStep: opState.pvStep, pvBlankMode: opState.pvBlankMode });
      if (res && res.ok) pvAutosaveAt = new Date().toISOString();
    } else {
      try {
        localStorage.setItem('pt-op-pv-autosave-v1', JSON.stringify({
          version: 1, savedAt: new Date().toISOString(), pvStep: opState.pvStep, pvBlankMode: opState.pvBlankMode, pv: opState.pv
        }));
        pvAutosaveAt = new Date().toISOString();
      } catch (e) {}
    }
    var badge = $('op-pv-autosave-badge');
    if (badge && pvAutosaveAt) {
      var d = new Date(pvAutosaveAt);
      badge.textContent = '✓ Salvat automat local (' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ')';
    }
  }
  function schedulePvAutosave() {
    if (pvAutosaveTimer) clearTimeout(pvAutosaveTimer);
    pvAutosaveTimer = setTimeout(flushPvAutosave, 350);
  }
  function clearPvAutosaveLocal() {
    if (pvAutosaveTimer) { clearTimeout(pvAutosaveTimer); pvAutosaveTimer = null; }
    pvAutosaveAt = null;
    pvAutosaveRestored = false;
    if (window.LocalDataStore && LocalDataStore.clearPvAutosave) LocalDataStore.clearPvAutosave();
    else { try { localStorage.removeItem('pt-op-pv-autosave-v1'); } catch (e) {} }
  }
  function restorePvAutosaveOnInit() {
    var saved = null;
    if (window.LocalDataStore && LocalDataStore.loadPvAutosave) {
      saved = LocalDataStore.loadPvAutosave();
    } else {
      try { saved = JSON.parse(localStorage.getItem('pt-op-pv-autosave-v1') || 'null'); } catch (e) {}
    }
    if (saved && saved.pv && typeof saved.pv === 'object') {
      opState.pv = Object.assign(makeFreshPv(), saved.pv);
      if (saved.pvStep && saved.pvStep >= 1 && saved.pvStep <= 5) opState.pvStep = Number(saved.pvStep);
      opState.pvBlankMode = !!saved.pvBlankMode;
      pvAutosaveAt = saved.savedAt || null;
      pvAutosaveRestored = true;
    }
  }

  /* ---------- Termen special de plată (Legea 4/2008 & Legea 254/2013 art. 186: 48h vs OG 2/2001: 15 zile) & Validare Silvic ---------- */
  function getPaymentDeadlineInfo(p) {
    var pv = p || opState.pv || {};
    var items = pv.items || [];
    var hasAnp48 = pv.model === 'anp' || items.some(function (it) {
      return /254\/2013/i.test(String(it.law || ''));
    });
    var hasLaw4Item = items.some(function (it) {
      return /legea\s*(?:nr\.?\s*)?4\/2008/i.test(String(it.law || '')) || (Number(it.paymentDeadlineHours) === 48 && !/254\/2013/i.test(String(it.law || '')));
    });
    if (hasAnp48) {
      return {
        hours: 48,
        days: 2,
        isSpecial48h: true,
        shortLabel: '48 de ore',
        fullLabel: '48 de ore (termen special Legea nr. 254/2013 art. 186 alin. 4)',
        lawRef: 'Legea nr. 254/2013 art. 186 alin. (4)'
      };
    }
    if (hasLaw4Item || pv.model === 'igjr') {
      return {
        hours: 48,
        days: 2,
        isSpecial48h: true,
        shortLabel: '48 de ore',
        fullLabel: '48 de ore (termen special Legea nr. 4/2008)',
        lawRef: 'Legea nr. 4/2008 (formă consolidată)'
      };
    }
    return {
      hours: 360,
      days: 15,
      isSpecial48h: false,
      shortLabel: '15 zile',
      fullLabel: '15 zile de la înmânare/comunicare (OG nr. 2/2001 art. 28)',
      lawRef: 'OG nr. 2/2001 art. 28'
    };
  }

  function parseRoDate(str) {
    var m = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$/.exec(String(str || ''));
    if (!m) return null;
    var dd = Number(m[1]), mm = Number(m[2]), yy = Number(m[3]);
    var d = new Date(yy, mm - 1, dd);
    if (d.getFullYear() !== yy || d.getMonth() !== mm - 1 || d.getDate() !== dd) return null;
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function validateSilvicRetention(p) {
    var errs = [];
    if (!p || p.model !== 'silvic') return errs;
    // Contul despăgubirilor nu se precompletează cu un cont generic
    var hasDmg = !!(String(p.silvicDamage || '').trim() || (p.hasDamages && String(p.damagesAmount || '').trim()));
    if (hasDmg && !String(p.silvicDamageAccount || '').trim()) {
      errs.push('Anexa nr. 2 (Silvic): ai completat despăgubiri — introdu și confirmă separat contul distinct pentru despăgubiri (nu se preia contul amenzii sau un cont generic).');
    }
    if (hasDmg && String(p.silvicDamageAccount || '').trim() && String(p.treasuryAccount || '').trim() &&
        String(p.silvicDamageAccount).trim() === String(p.treasuryAccount).trim()) {
      errs.push('Anexa nr. 2 (Silvic): contul pentru despăgubiri nu trebuie confundat cu contul amenzii — verifică și confirmă contul distinct.');
    }
    if (!p.silvicHasRetention) return errs;
    if (!String(p.silvicRetainedFrom || '').trim()) {
      errs.push('Anexa nr. 3 (Silvic): lipsește persoana de la care se rețin bunurile.');
    }
    if (!String(p.silvicCustodian || '').trim()) {
      errs.push('Anexa nr. 3 (Silvic): lipsește custodele (ex. Ocolul Silvic) care preia bunurile.');
    }
    if (!String(p.silvicStoragePlace || '').trim()) {
      errs.push('Anexa nr. 3 (Silvic): lipsește locul exact de depozitare al bunurilor.');
    }
    var items = Array.isArray(p.silvicItems) ? p.silvicItems : [];
    if (!items.length) {
      errs.push('Anexa nr. 3 (Silvic): adaugă cel puțin un bun inventariat și selectează explicit categoria 6.1 sau 6.2.');
    } else {
      items.forEach(function (it, idx) {
        if (!String(it.desc || '').trim()) {
          errs.push('Anexa nr. 3 (Silvic): bunul #' + (idx + 1) + ' nu are descriere.');
        }
        if (it.category !== '6.1' && it.category !== '6.2') {
          errs.push('Anexa nr. 3 (Silvic): bunul #' + (idx + 1) + ' necesită selectarea explicită a categoriei (6.1 bunuri dobândite vs 6.2 bunuri folosite) — nu se alege automat.');
        }
      });
    }
    var retDate = parseRoDate(p.silvicRetentionDate);
    var proofDate = parseRoDate(p.silvicProofDeadline);
    if (String(p.silvicProofDeadline || '').trim()) {
      if (!retDate || !proofDate) {
        errs.push('Anexa nr. 3 (Silvic): folosește formatul ZZ.LL.AAAA pentru data reținerii și data-limită de probare.');
      } else {
        var diffDays = Math.round((proofDate.getTime() - retDate.getTime()) / 86400000);
        if (diffDays < 0) {
          errs.push('Anexa nr. 3 (Silvic): data-limită de probare (' + p.silvicProofDeadline + ') nu poate fi anterioară datei reținerii (' + p.silvicRetentionDate + ').');
        } else if (diffDays > 3) {
          errs.push('Anexa nr. 3 (Silvic): data-limită de probare (' + p.silvicProofDeadline + ') depășește maximum 3 zile calendaristice de la data reținerii (' + p.silvicRetentionDate + ').');
        }
      }
    }
    return errs;
  }

  function getSilvicDocumentSummary(p, tot) {
    var hasFineOrDmg = (tot && tot.totalFine > 0) || !!String((p && p.silvicDamage) || '').trim() || !!(p && p.hasDamages && String(p.damagesAmount || '').trim());
    var hasRet = !!(p && p.silvicHasRetention);
    var anexa1Copies = 3;
    var anexa2Copies = hasFineOrDmg ? 1 : 0;
    var anexa3Copies = hasRet ? 4 : 0;
    return {
      anexa1Copies: anexa1Copies,
      anexa2Included: hasFineOrDmg,
      anexa2Copies: anexa2Copies,
      anexa3Included: hasRet,
      anexa3Copies: anexa3Copies,
      totalPages: anexa1Copies + anexa2Copies + anexa3Copies
    };
  }

  function loadPvTemplate(tpl, isBlank) {
    if (!tpl) return;
    opState.pv = makeFreshPv();
    var p = opState.pv;
    p.model = tpl.pvModel || '';
    var mdl = D().PV_MODELS[p.model];
    if (mdl) p.series = mdl.defaultSeries || p.series;
    if (tpl.samplePv && tpl.samplePv.rutieraAnnex) {
      p.rutieraAnnex = tpl.samplePv.rutieraAnnex;
    }
    if (!isBlank && tpl.samplePv) {
      var sp = tpl.samplePv;
      Object.keys(sp).forEach(function (k) {
        if (k === 'offenseIds') return;
        var val = (sp[k] && typeof sp[k] === 'object') ? JSON.parse(JSON.stringify(sp[k])) : sp[k];
        if (k === 'vehPlate') p.plateNo = val;
        else if (k === 'vehMake') p.carMake = val;
        else if (k === 'domAp') p.domApt = val;
        else p[k] = val;
      });
      if (p.cnp) applyCnpToPv(p.cnp);
      (sp.offenseIds || []).forEach(function (oid) { addOffenseToPv(oid, true); });
    }
    opState.pvBlankMode = !!isBlank;
    opState.subtab = 'pv';
    opState.pvView = 'wizard';
    opState.pvStep = 5;
    saveUiSess();
    flushPvAutosave();
    renderOperative();
    uiToast(isBlank ? ('⬜ Ciornă de completare încărcată: ' + tpl.title) : ('✍️ Exemplu fictiv încărcat în Wizard PV: ' + tpl.title), 'ok');
  }

  function resumePvDraft(draft) {
    if (!draft || !draft.pv) return;
    opState.pv = Object.assign(makeFreshPv(), JSON.parse(JSON.stringify(draft.pv)));
    opState.pvBlankMode = false;
    opState.subtab = 'pv';
    opState.pvView = 'wizard';
    opState.pvStep = 5;
    saveUiSess();
    flushPvAutosave();
    renderOperative();
    uiToast('▶ PV-ul în lucru „' + draft.seriesNr + '” a fost reîncărcat.', 'ok');
  }

  function todayRo() {
    var n = new Date();
    return String(n.getDate()).padStart(2, '0') + '.' + String(n.getMonth() + 1).padStart(2, '0') + '.' + n.getFullYear();
  }
  function nowTimeRo() {
    var n = new Date();
    return String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  }
  function plusDaysRo(days) {
    var d = new Date(Date.now() + days * 86400000);
    return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear();
  }

  function makeFreshPv() {
    var ag = loadAgent();
    var mdlId = '';
    var mdl = { defaultSeries: '' };
    return {
      model: mdlId,
      series: ag.series || mdl.defaultSeries || '',
      number: '',
      date: todayRo(),
      time: nowTimeRo(),
      locality: ag.locality || '',
      county: ag.county || '',
      agentName: ag.agentName || '',
      agentUnit: ag.agentUnit || '',
      court: '', // instanța se completează după verificarea competenței teritoriale
      courtBasis: 'fapta', // rutier: fapta | domiciliu; regimul general: locul faptei
      paymentChannel: 'not_set', // not_set | non_electronic | electronic
      rememberAgent: ag.rememberAgent !== false,

      // Contravenient (NEVER saved to cloud!)
      personType: 'pf',
      fullName: '', fatherName: '', motherName: '',
      occupation: '', workplace: '',
      domCity: '', domStr: '', domNr: '', domBl: '', domSc: '', domApt: '', domCounty: '',
      resAddress: '',
      idType: 'C.I.', idSeries: '', idNumber: '', idIssuedBy: '',
      cnp: '', minorStatus: 'adult', age: null,
      citizenship: 'Română', nationality: 'Română',
      nonResidentTaxId: '', // cod identificare fiscală nerezident (Rutieră Ord. MAI 125/2018)
      // PJ
      companyName: '', regCom: '', cui: '', companyRep: '',
      // Poliția Rutieră: Ordinul MAI nr. 125/2018 (Anexa 1 vs Anexa 2)
      rutieraAnnex: 'anexa1', // anexa1 (directă / mijloace tehnice) | anexa2 (exclusiv mijloace tehnice)
      plateNo: '', carMake: '', vehOwner: '', licenseCat: '', licenseNo: '', licenseIssuedBy: '',
      insurer: '', rcaPolicy: '',
      roadDirection: '',
      radarDevice: '', radarCert: '', radarValue: '',
      techRecordRef: '', techLocationKm: '', driverConfirmedBy: '',
      retPermis: false, retTalon: false, retPlacute: false, suspendDays: '',
      // Silvic / Materiale Lemnoase (Legea 171/2010 — Anexa 1, Anexa 2, Anexa 3)
      silvicPreviewTab: 'anexa1', // anexa1 | anexa2 | anexa3
      silvicAviz: '', silvicSpecies: '', silvicSort: '', silvicVolume: '', silvicDamage: '',
      silvicOwner: '', silvicConfType: 'fizica', silvicCustodian: '', silvicVehicleRetained: false,
      silvicDamageAccount: '', // cont distinct despăgubiri (Anexa 2 — nu se precompletează generic!)
      silvicDamageBeneficiary: '',
      silvicNoticeWitness: '',
      silvicHasRetention: false, // activează Anexa 3 (4 exemplare)
      silvicRetainedFrom: '',
      silvicStoragePlace: '',
      silvicRetentionDate: todayRo(),
      silvicProofDeadline: '', // max +3 zile calendaristice de la data reținerii
      silvicRestitutionNote: '',
      silvicItems: [], // [{ id, desc, qty, unit, valueLei, category: '' | '6.1' | '6.2' }]
      // Ordine Publică (IGPR)
      opCall112: '', opBodycam: '',
      // Jandarmerie (IGJR)
      igjrMission: '', igjrStadiumBan: '',
      // ISU / PSI (IGSU)
      isuObjective: '', isuRemedyTerm: '', isuStopActivity: false,

      // Fapte (concurs de contravenții — fără fapte duplicate!)
      items: [], // [{ uid, offenseId, law, prevArt, sancArt, title, mode:'amenda'|'avertisment', minLei, maxLei, amountLei, pointsMin, pointsMax, pointsChosen, penalPoints, halfIn15Days, paymentDeadlineHours, desc }]
      actDate: todayRo(),
      actTime: nowTimeRo(),
      actPlace: '',

      // Pas 4: Înainte de semnare (checklist & rubrici condiționale)
      presentAndSigns: true,
      absentOrRefuses: false,
      absentReason: 'refuză să semneze', // nu este de față | refuză | nu poate lua la cunoștință
      hasWitness: false,
      hasAudioVideoProof: false,
      witName: '', witCity: '', witStr: '', witNr: '', witBl: '', witCounty: '', witIdType: 'C.I.', witIdSeries: '', witIdNr: '', witIdIssuer: '', witCnp: '',
      noWitnessReason: '',
      hasObjections: false,
      objections: 'Nu are obiecțiuni.',
      hasTranslator: false,
      transName: '', transCity: '', transStr: '', transNr: '',
      paidOnSpot: false,
      receiptSeries: '', receiptNumber: '',
      commitHalf15: true,
      treasuryAccount: '', // IBAN-ul nu se deduce din localitate; se introduce numai după verificarea sursei oficiale
      receiptSubmitUnit: ag.agentUnit || '',
      receiptSubmitDate: '', // termenul curge de la înmânare/comunicare, nu de la data creării PV
      hasDamages: false,
      damagesAmount: '', damagesBeneficiary: '',
      hasConfiscation: false,
      confArt: '', confLaw: '', confItems: '', confOwner: '', confOwnerAddr: '', confOwnerCnp: '', confDeposit: '',
      hasComplementary: false,
      compArt: '', compLaw: '', compMeasures: '', compReason: '',
      dovadaMode: 'cu15', // cu15 | fara
      dovadaSeries: '', dovadaNumber: ''
    };
  }

  function hasPvWorkInProgress() {
    var p = opState.pv;
    if (!p) return false;
    return !!(p.items.length || (p.fullName || '').trim() || (p.companyName || '').trim() ||
      (p.cnp || '').trim() || (p.number || '').trim() || (p.actPlace || '').trim() ||
      (p.silvicSpecies || '').trim() || (p.radarValue || '').trim() ||
      (p.silvicItems && p.silvicItems.length));
  }

  async function startNewPvFlow(preferredModel) {
    stopCamera();
    if (hasPvWorkInProgress()) {
      var pick = typeof uiChoice === 'function'
        ? await uiChoice(
            'Ai deja un Proces-Verbal în lucru. Ce dorești să faci cu el înainte de a începe un PV nou?',
            ['💾 Salvează PV-ul curent în „Proces-Verbal → PV în lucru” și începe PV nou', '🗑️ Șterge PV-ul curent și începe PV nou']
          )
        : (confirm('Salvezi PV-ul curent în lucru înainte de a începe unul nou?') ? 0 : 1);
      if (pick === null || pick === undefined) return;
      if (pick === 0 && window.OperativeActivity) {
        OperativeActivity.savePvDraft(opState.pv, computePvTotals(), 'in_lucru');
        if (typeof uiToast === 'function') uiToast('💾 PV-ul anterior a fost salvat în „Proces-Verbal → PV în lucru”.', 'ok');
      } else if (pick === 1) {
        if (typeof uiToast === 'function') uiToast('🗑️ PV-ul anterior a fost șters din memorie.', 'ok');
      }
    }
    clearPvAutosaveLocal();
    opState.pv = makeFreshPv();
    if (preferredModel && D().PV_MODELS[preferredModel]) {
      opState.pv.model = preferredModel;
      opState.pv.series = D().PV_MODELS[preferredModel].defaultSeries || opState.pv.series;
    }
    opState.pvBlankMode = false;
    opState.pvStep = 1;
    opState.subtab = 'pv';
    opState.pvView = 'wizard';
    saveUiSess();
    renderOperative();
    if (typeof uiToast === 'function') uiToast('➕ Proces-Verbal nou pregătit (Pas 1).', 'ok');
  }

  function wipePersonData() {
    var p = opState.pv;
    ['fullName','fatherName','motherName','occupation','workplace','domCity','domStr','domNr','domBl','domSc','domApt','domCounty','resAddress',
     'idSeries','idNumber','idIssuedBy','cnp','nonResidentTaxId','companyName','regCom','cui','companyRep','plateNo','carMake','vehOwner','licenseCat','licenseNo','licenseIssuedBy','insurer','rcaPolicy','driverConfirmedBy',
     'witName','witCity','witStr','witNr','witBl','witCounty','witIdSeries','witIdNr','witIdIssuer','witCnp',
     'transName','transCity','transStr','transNr','confOwner','confOwnerAddr','confOwnerCnp','silvicOwner','silvicRetainedFrom','silvicNoticeWitness'].forEach(function (k) { p[k] = ''; });
    p.idType = 'C.I.'; p.citizenship = 'Română'; p.nationality = 'Română';
    p.minorStatus = 'adult'; p.age = null;
    clearPvAutosaveLocal();
    if (typeof uiToast === 'function') uiToast('🗑️ Toate datele personale ale contravenientului/martorului și ciorna autosalvată au fost șterse.', 'ok');
    renderOperative();
  }

  /* ---------- Calcul sume contravenționale (inclusiv Minor ½ & Concurs) ---------- */
  function offenseBounds(item, minorStatus) {
    var pv = Number(opState.pointValue) || 216.25;
    var minL = item.pointsMin ? Math.round(item.pointsMin * pv) : (Number(item.minLei) || 0);
    var maxL = item.pointsMax ? Math.round(item.pointsMax * pv) : (Number(item.maxLei) || Math.max(minL, 1000));
    if (minorStatus === '14to18') {
      minL = Math.round(minL / 2);
      maxL = Math.round(maxL / 2);
    }
    return { min: minL, max: maxL };
  }
  function removeOffenseFromPv(offId) {
    var p = opState.pv;
    var before = p.items.length;
    p.items = p.items.filter(function (x) { return x.offenseId !== offId; });
    if (p.items.length < before) {
      schedulePvAutosave();
      if (typeof uiToast === 'function') uiToast('✕ Fapta a fost scoasă din PV.', 'ok');
      renderOperative();
    }
  }
  function addOffenseToPv(offId, silent) {
    var off = allOffenses().find(function (x) { return x.id === offId; });
    if (!off) return false;
    if (off.isCrimeAlert) {
      if (!silent && typeof uiToast === 'function') uiToast('⚠️ Aceasta este o INFRACȚIUNE — nu se întocmește PV contravențional! Folosește tipizatul de infracțiune flagrantă din 📝 Proces-Verbal → Tipizate.', 'err');
      return false;
    }
    if (off.isGuideNote) {
      if (!silent && typeof uiToast === 'function') uiToast('📖 Acesta este un articol-ghid de procedură (OG 2/2001) — nu se adaugă ca faptă sancționabilă.', 'ok');
      return false;
    }
    var p = opState.pv;
    // Nu permitem adăugarea aceleiași fapte de două ori pe același PV (ne bis in idem / concurs = fapte distincte)!
    if (p.items.some(function (x) { return x.offenseId === off.id; })) {
      if (!silent && typeof uiToast === 'function') uiToast('ℹ️ Această faptă este deja adăugată în PV (pe același PV în concurs se trec doar fapte distincte).', 'err');
      return false;
    }
    if (!p.items.length && off.defaultModel && D().PV_MODELS[off.defaultModel]) {
      p.model = off.defaultModel;
      p.series = D().PV_MODELS[off.defaultModel].defaultSeries || p.series || 'PV';
    }
    var b = offenseBounds(off, p.minorStatus);
    var item = {
      uid: 'it_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      offenseId: off.id,
      law: off.law,
      prevArt: off.prevArt,
      sancArt: off.sancArt,
      title: off.title,
      mode: 'amenda',
      minLei: off.minLei || 0,
      maxLei: off.maxLei || 0,
      pointsMin: off.pointsMin || 0,
      pointsMax: off.pointsMax || 0,
      pointsChosen: off.pointsMin || 0,
      penalPoints: off.penalPoints || 0,
      amountLei: b.min,
      halfIn15Days: off.halfIn15Days !== false,
      paymentDeadlineHours: off.paymentDeadlineHours || 0,
      noWarning: !!off.noWarning,
      noWarningRef: off.noWarningRef || '',
      desc: off.pvDescTemplate || off.title
    };
    p.items.push(item);
    if (off.complementary && /suspend|rețin|interzic/i.test(off.complementary)) {
      p.hasComplementary = true;
      if (!p.compMeasures) p.compMeasures = off.complementary;
      if (!p.compArt) { p.compArt = off.sancArt; p.compLaw = off.law; }
      if (/permis/i.test(off.complementary + ' ' + (off.retainsDoc || ''))) p.retPermis = true;
      if (/certificat|talon/i.test(off.complementary + ' ' + (off.retainsDoc || ''))) p.retTalon = true;
      if (/plăcuț/i.test(off.complementary + ' ' + (off.retainsDoc || ''))) p.retPlacute = true;
    }
    if (off.dovada && /FĂRĂ/i.test(off.dovada)) p.dovadaMode = 'fara';
    schedulePvAutosave();
    if (!silent) {
      if (typeof uiToast === 'function') uiToast('✓ Adăugat în PV în lucru (' + p.items.length + (p.items.length === 1 ? ' faptă' : ' fapte distincte în concurs') + ').', 'ok');
      renderOperative();
    }
    return true;
  }
  function addCustomOffenseToPv() {
    var p = opState.pv;
    p.items.push({
      uid: 'it_' + Date.now(),
      offenseId: 'custom',
      law: '', prevArt: '', sancArt: '',
      title: 'Faptă contravențională (personalizată)',
      mode: 'amenda',
      minLei: 100, maxLei: 2000,
      pointsMin: 0, pointsMax: 0, pointsChosen: 0, penalPoints: 0,
      amountLei: 100, halfIn15Days: true, paymentDeadlineHours: 0,
      desc: ''
    });
    schedulePvAutosave();
    renderOperative();
  }
  function computePvTotals() {
    var p = opState.pv;
    var totalFine = 0, totalHalf15 = 0, totalPenalPts = 0, warnings = 0;
    p.items.forEach(function (it) {
      if (it.mode === 'avertisment') { warnings++; return; }
      var b = offenseBounds(it, p.minorStatus);
      var amt = Math.max(b.min, Math.min(b.max, Number(it.amountLei) || b.min));
      it.amountLei = amt;
      totalFine += amt;
      if (it.halfIn15Days) totalHalf15 += Math.round((b.min / 2) * 100) / 100;
      totalPenalPts += Number(it.penalPoints) || 0;
    });
    return { totalFine: Math.round(totalFine * 100) / 100, totalHalf15: Math.round(totalHalf15 * 100) / 100, totalPenalPts: totalPenalPts, warnings: warnings };
  }

  function getSupabase() {
    if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient;
    if (typeof window !== 'undefined' && window.supabaseClient) return window.supabaseClient;
    return null;
  }

  /* ---------- Verificare Supabase la pornire / conectare ---------- */
  async function syncSupabaseApproval(quiet) {
    try {
      var client = getSupabase();
      if (!client || typeof currentUser === 'undefined' || !currentUser) return;
      var res = await client.from('operative_access').select('approved,branch,note,updated_at').eq('user_id', currentUser.id).maybeSingle();
      if (res && res.data && res.data.approved) {
        saveAccess({ verified: true, method: 'supabase', branch: res.data.branch || 'mai', label: res.data.note || 'Cont aprobat', verifiedAt: res.data.updated_at || new Date().toISOString() });
        if (!quiet && typeof uiToast === 'function') uiToast('🛡️ Accesul Operativ a fost sincronizat din cont.', 'ok');
      }
    } catch (e) {}
  }

  function syncNavVisibility() {
    var link = $('nav-operativ');
    var sec = $('sec-operativ');
    var verified = isVerified();
    if (link) {
      link.style.display = '';
      if (window.OperativeAdmin && OperativeAdmin.updateNavBadge) OperativeAdmin.updateNavBadge();
      else link.innerHTML = verified ? '🛡️ Operativ' : '🛡️ Operativ <span class="op-nav-lock" aria-hidden="true">🔒</span>';
    }
    if (sec) sec.classList.remove('op-locked');
    var statusBadge = $('set-op-status');
    if (statusBadge) statusBadge.textContent = verified ? '✓ Activ (cache offline)' : 'Restricționat (neverificat)';
    var btnOpen = $('set-op-btn');
    if (btnOpen) btnOpen.textContent = verified ? '🛡️ Deschide Modulul Operativ' : '🔐 Vezi prezentarea / Solicită acces';
  }

  /* ---------- Modal / Navigare Acces Operativ (Cod Supabase / Formular + Chat) ---------- */
  function openAccessModal() {
    if (window.setAppView) window.setAppView('operativ');
    else if (window.goToSection) window.goToSection('sec-operativ');
    renderOperative();
    return;
  }
  function _legacyOpenAccessModal() {
    var modal = $('op-access-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'op-access-modal';
      modal.className = 'modal-overlay';
      modal.innerHTML =
        '<div class="modal-card cmp-io-card">' +
          '<div class="modal-header"><h2>🛡️ Acces Operativ Verificat (MAI / Structuri)</h2><button type="button" class="modal-close" id="opa-close" aria-label="Închide">✕</button></div>' +
          '<p class="hint" style="margin:0 0 10px">Modulul Operativ (Legislație offline, Wizard PV pe arme, Scanare CI/MRZ, Proceduri și Hub Verificări) este dedicat personalului verificat. După activare, funcționează <b>100% offline</b> pe acest dispozitiv.</p>' +
          '<div class="cmp-io-box">' +
            '<h3>1. Activare rapidă cu cod de acces</h3>' +
            '<p class="hint" style="margin:0">Introdu codul de acces primit de la administrator (validat securizat în Supabase, cu cache offline).</p>' +
            '<div class="row wrap-row" style="gap:8px">' +
              '<input type="text" id="opa-code" class="grow" placeholder="ex. MAI-XXXX-2026" autocomplete="off" style="min-height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--border);background:var(--bg-input);color:var(--text-main);font-weight:700;text-transform:uppercase" />' +
              '<button type="button" class="mini-btn primary" id="opa-redeem">🔓 Verifică și activează</button>' +
            '</div>' +
            '<div id="opa-msg" class="hint" style="margin:0"></div>' +
          '</div>' +
          '<div class="cmp-io-box">' +
            '<h3>2. Sau solicită aprobare manuală pe cont</h3>' +
            '<p class="hint" style="margin:0">Dacă ești conectat în contul tău Pontaj Ture, poți trimite o cerere de aprobare manuală către administrator.</p>' +
            '<div class="row wrap-row" style="gap:8px">' +
              '<select id="opa-branch" style="min-height:38px;border-radius:10px;border:1px solid var(--border);background:var(--bg-input);color:var(--text-main);padding:0 10px">' +
                D().BRANCHES.filter(function (b) { return b.id !== 'all'; }).map(function (b) { return '<option value="' + b.id + '">' + b.icon + ' ' + esc(b.name) + '</option>'; }).join('') +
              '</select>' +
              '<input type="text" id="opa-note" class="grow" placeholder="Structură / observație (fără date clasificate)" maxlength="80" style="min-height:38px;padding:0 10px;border-radius:10px;border:1px solid var(--border);background:var(--bg-input);color:var(--text-main)" />' +
              '<button type="button" class="mini-btn" id="opa-req-btn">📩 Trimite cerere</button>' +
            '</div>' +
          '</div>' +
          '<p class="hint" style="margin:4px 0 0;font-size:11.5px"><b>Disclaimer:</b> Pontaj Ture este o aplicație independentă și NU reprezintă MAI, Poliția Română, Poliția de Frontieră, Jandarmeria, ISU sau ANP. Modelele PV și legislația au rol orientativ/educațional; datele persoanelor din PV nu părăsesc dispozitivul.</p>' +
        '</div>';
      document.body.appendChild(modal);
      var closeM = function () { modal.style.display = 'none'; };
      modal.onclick = function (e) { if (e.target === modal) closeM(); };
      $('opa-close').onclick = closeM;
      $('opa-redeem').onclick = async function () {
        var code = ($('opa-code').value || '').trim();
        var msgEl = $('opa-msg');
        if (!code) { msgEl.textContent = '⚠ Introdu codul de acces.'; msgEl.style.color = '#d93838'; return; }
        var client = getSupabase();
        if (!client) { msgEl.textContent = '⚠ Necesită conexiune la internet pentru prima verificare.'; msgEl.style.color = '#d93838'; return; }
        msgEl.textContent = 'Se verifică codul…'; msgEl.style.color = '';
        try {
          var r = await client.rpc('redeem_operative_code', { p_code: code });
          if (r.error) throw r.error;
          var d = r.data || {};
          if (!d.ok) {
            msgEl.textContent = '⚠ ' + (d.error || 'Cod invalid sau expirat.');
            msgEl.style.color = '#d93838';
            return;
          }
          saveAccess({ verified: true, method: 'code', branch: d.branch || 'mai', label: d.label || 'Verificat', verifiedAt: d.verified_at || new Date().toISOString() });
          modal.style.display = 'none';
          if (typeof uiToast === 'function') uiToast('🛡️ Modulul Operativ a fost activat! Funcționează acum și offline.', 'ok');
          if (window.setAppView) window.setAppView('operativ');
          else if (window.goToSection) window.goToSection('sec-operativ');
          renderOperative();
        } catch (err) {
          msgEl.textContent = '⚠ Eroare verificare: ' + (err && err.message ? err.message : 'verifică conexiunea.');
          msgEl.style.color = '#d93838';
        }
      };
      $('opa-req-btn').onclick = async function () {
        var msgEl = $('opa-msg');
        var client = getSupabase();
        if (typeof currentUser === 'undefined' || !currentUser || !client) {
          msgEl.textContent = '⚠ Conectează-te întâi în cont (butonul „👤 Cont” de sus) ca să poți solicita aprobare manuală.';
          msgEl.style.color = '#d93838';
          return;
        }
        try {
          await syncSupabaseApproval(true);
          if (isVerified()) {
            modal.style.display = 'none';
            if (window.setAppView) window.setAppView('operativ');
            renderOperative();
            uiToast('🛡️ Contul tău este deja aprobat! Modulul Operativ s-a deschis.', 'ok');
            return;
          }
          var r = await client.from('operative_access').insert({
            user_id: currentUser.id,
            branch: $('opa-branch').value || 'mai',
            approved: false,
            note: ($('opa-note').value || '').trim().slice(0, 80)
          });
          if (r.error && String(r.error.code) !== '23505') throw r.error;
          msgEl.textContent = (r.error && String(r.error.code) === '23505')
            ? '✓ Ai deja o cerere de aprobare în așteptare. După aprobarea administratorului, modulul se activează automat.'
            : '✓ Cererea de aprobare a fost trimisă în Supabase. După aprobarea administratorului, modulul se activează automat la conectare.';
          msgEl.style.color = '#1D9E75';
        } catch (err) {
          msgEl.textContent = '⚠ ' + (err && err.message ? err.message : 'Necesită conexiune la internet.');
          msgEl.style.color = '#d93838';
        }
      };
    }
    $('opa-msg').textContent = '';
    modal.style.display = 'flex';
  }

  /* ---------- Randare internă PV; disponibilă la tipărire numai după verificarea formularului oficial ---------- */
  function cnpBoxesHtml(cnp, blank, showMarkers, required) {
    var s = blank ? '' : String(cnp || '').replace(/\D/g, '');
    var miss = !blank && showMarkers && required && s.length < 13;
    var out = '<span class="pv-cnp-boxes' + (miss ? ' pv-cnp-miss' : '') + '">';
    for (var i = 0; i < 13; i++) out += '<i>' + esc(s[i] || '\u00A0') + '</i>';
    return out + '</span>' + (miss ? ' <span class="pv-missing">[DE COMPLETAT: CNP 13 cifre]</span>' : '');
  }
  function fld(val, dots, blank, missingLabel, showMarkers) {
    var v = blank ? '' : String(val || '').trim();
    if (!v) {
      if (!blank && showMarkers && missingLabel) {
        return '<span class="pv-missing">[DE COMPLETAT: ' + esc(missingLabel) + ']</span>';
      }
      return '<span class="pv-blank">' + (dots || '............................') + '</span>';
    }
    return '<span class="pv-filled">' + esc(v) + '</span>';
  }

  function exemplarCustodyBanner(exNum, mdl) {
    if (exNum === 1) {
      return '<div class="pv-custody pv-cust-agent">' +
        '<b>📌 EXEMPLARUL 1 — SE PĂSTREAZĂ LA AGENTUL CONSTATATOR / UNITATE</b>' +
        '<span>Exemplarul principal (cu semnătura originală) rămâne la dosarul unității. <b>✂️ „ÎNȘTIINȚAREA DE PLATĂ”</b> detașabilă din josul paginii se înmânează <b>CONTRAVENIENTULUI</b> (dacă nu achită amenda pe loc).</span>' +
      '</div>';
    }
    if (exNum === 2) {
      return '<div class="pv-custody pv-cust-offender">' +
        '<b>📌 EXEMPLARUL 2 — SE ÎNMÂNEAZĂ CONTRAVENIENTULUI</b>' +
        '<span>Se predă pe loc contravenientului (sau se comunică prin poștă cu aviz de primire / afișare în max. 2 luni — OG 2/2001 art. 25–27). <b>✂️ „DOVADA”</b> semnată din josul paginii se păstrează la <b>AGENT / UNITATE</b>.</span>' +
      '</div>';
    }
    return '<div class="pv-custody pv-cust-cotor">' +
      '<b>📌 EXEMPLARUL 3 (COTOR) — RĂMÂNE ÎN CARNETUL / EVIDENȚA UNITĂȚII</b>' +
      '<span>Rămâne la unitatea constatatoare pentru evidență / arhivă.' + (mdl.hasDovadaInlocuitoare ? ' Dacă se reține permisul/certificatul, <b>DOVADA ÎNLOCUITOARE</b> se înmânează <b>CONTRAVENIENTULUI</b>.' : '') + '</span>' +
    '</div>';
  }

  function chkBox(checked, blank) {
    if (blank) return '<span class="pv-chkbox">☐</span>';
    return '<span class="pv-chkbox' + (checked ? ' on' : '') + '">' + (checked ? '☒' : '☐') + '</span>';
  }

  function buildSlipsHtml(exNum, blank, mk, p, mdl, tot) {
    var payInfo = getPaymentDeadlineInfo(p);
    var isRutAnexa2 = p.model === 'rutiera' && p.rutieraAnnex === 'anexa2';
    if (exNum === 1) {
      return '<div class="pv-cut">✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -</div>' +
        '<div class="pv-slip">' +
          (mk ? '<div class="pv-slip-tag">👤 DETAȘABIL — SE ÎNMÂNEAZĂ CONTRAVENIENTULUI (dacă amenda nu se achită pe loc)</div>' : '') +
          '<h4>ÎNȘTIINȚARE DE PLATĂ</h4>' +
          '<p>D-lui / D-nei / S.C. ' + fld(p.personType === 'pj' ? p.companyName : p.fullName, '....................................', blank, 'Nume contravenient', mk) + ', domiciliat (sediu) în ' + fld(p.domCity, '....................', blank, '', false) + ' str. ' + fld(p.domStr, '....................', blank, '', false) + ' nr. ' + fld(p.domNr, '....', blank, '', false) + ' bl. ' + fld(p.domBl, '....', blank, '', false) + ' sc. ' + fld(p.domSc, '....', blank, '', false) + ' apt. ' + fld(p.domApt, '....', blank, '', false) + '.</p>' +
          '<p>C.N.P. ' + cnpBoxesHtml(p.cnp, blank, false, false) + ' cod fiscal ' + fld(p.cui || p.nonResidentTaxId, '................', blank, '', false) + '</p>' +
          '<p>Conform procesului-verbal de constatare a contravenției seria ' + fld(p.series, '....', blank, '', false) + ' nr. ' + fld(p.number, '........', blank, '', false) + ' încheiat la ' + fld(p.date, '............', blank, '', false) + ', s-a stabilit drept amendă suma de ' + fld(tot.totalFine > 0 ? (tot.totalFine + ' lei') : '', '............ lei', blank, '', false) + ' (sau ½ din minim în <b>' + esc(payInfo.shortLabel) + '</b>: ' + fld(tot.totalHalf15 > 0 ? (tot.totalHalf15 + ' lei') : '', '............ lei', blank, '', false) + '), care va fi achitată în contul ' + fld(p.treasuryAccount, '........................', blank, 'Cont oficial verificat', mk) + ' (Trezorerie / ghișeul.ro).' + (p.receiptSubmitDate ? (' Data-limită comunicare dovadă: ' + fld(p.receiptSubmitDate, '............', blank, '', false) + '.') : '') + '</p>' +
          '<p>În caz de neplată a obligațiilor se va trece la executarea silită.</p>' +
          '<div class="pv-signs" style="grid-template-columns:1fr"><div><b>Agent constatator</b><br><br>_____________________</div></div>' +
        '</div>';
    }
    if (exNum === 2) {
      return '<div class="pv-cut">✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -</div>' +
        '<div class="pv-slip">' +
          (mk ? '<div class="pv-slip-tag agent">🛡️ DETAȘABIL — SEMNAT DE CONTRAVENIENT ȘI PĂSTRAT LA AGENT / UNITATE</div>' : '') +
          '<h4>D O V A D Ă</h4>' +
          '<p>Subsemnatul ' + fld(p.personType === 'pj' ? p.companyName : p.fullName, '........................................', blank, 'Nume contravenient', mk) + ' domiciliat în ' + fld(p.domCity, '....................', blank, '', false) + ' str. ' + fld(p.domStr, '....................', blank, '', false) + ' nr. ' + fld(p.domNr, '....', blank, '', false) + ' bl. ' + fld(p.domBl, '....', blank, '', false) + ' sc. ' + fld(p.domSc, '....', blank, '', false) + ' apt. ' + fld(p.domApt, '....', blank, '', false) + '.</p>' +
          '<p>Am primit procesul-verbal seria ' + fld(p.series, '....', blank, '', false) + ' nr. ' + fld(p.number, '........', blank, '', false) + ' și înștiințarea de plată.</p>' +
          '<div class="pv-signs" style="grid-template-columns:1fr 1fr"><div><b>Agent constatator</b><br><br>_____________________</div><div><b>Am primit (Contravenient)</b><br><br>_____________________</div></div>' +
          '<p style="margin-top:8px;border-top:1px dotted #888;padding-top:6px">Subsemnatul ................................................, factor poștal la oficiul poștal din ............................, m-am deplasat în ziua de .................. str. ........................ nr. .... bl. .... sc. .... apt. ...., unde locuiește ...................................., pentru a-i înmâna procesul-verbal de contravenție și înștiințarea de plată seria ...... nr. .......... . Cel în cauză a refuzat să-l primească / nu a fost găsit la domiciliu, motiv pentru care l-am afișat pe ușa apartamentului.</p>' +
          '<div class="pv-signs" style="grid-template-columns:1fr 1fr"><div><b>Factor poștal</b><br><br>_____________________</div><div><b>Martor</b><br><br>_____________________</div></div>' +
        '</div>';
    }
    if (exNum === 3 && !isRutAnexa2 && mdl.hasDovadaInlocuitoare && (p.hasComplementary || p.retPermis || p.retTalon || p.retPlacute || blank)) {
      return '<div class="pv-cut">✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -</div>' +
        '<div class="pv-slip">' +
          (mk ? '<div class="pv-slip-tag">👤 SE ÎNMÂNEAZĂ CONTRAVENIENTULUI (înlocuiește documentul reținut — art. 111 OUG 195/2002)</div>' : '') +
          '<h4>DOVADĂ ÎNLOCUITOARE (POLIȚIA RUTIERĂ · ART. 111 OUG 195/2002)</h4>' +
          '<p>Seria ' + fld(p.dovadaSeries, '....', blank, '', false) + ' nr. ' + fld(p.dovadaNumber, '........', blank, '', false) + ' · Eliberată la data de ' + fld(p.date, '............', blank, '', false) + ', ora ' + fld(p.time, '......', blank, '', false) + ' pentru ' + fld(p.fullName, '............................', blank, '', false) + ', C.N.P. ' + cnpBoxesHtml(p.cnp, blank, false, false) + ', permis cat. ' + fld(p.licenseCat, '....', blank, '', false) + ' nr. ' + fld(p.licenseNo, '............', blank, '', false) + ' / vehicul nr. ' + fld(p.plateNo, '............', blank, '', false) + '.</p>' +
          '<p>Document(e) reținut(e): ' + chkBox(p.retPermis, blank) + ' Permis conducere &nbsp; ' + chkBox(p.retTalon, blank) + ' Certificat înmatriculare &nbsp; ' + chkBox(p.retPlacute, blank) + ' Plăcuțe nr. înmatriculare.</p>' +
          '<p>Regim circulație: ' + chkBox(p.dovadaMode !== 'fara', blank) + ' <b>CU DREPT DE CIRCULAȚIE 15 ZILE</b> (valabilă până la ' + (blank ? '................' : plusDaysRo(15)) + ') &nbsp; | &nbsp; ' + chkBox(p.dovadaMode === 'fara', blank) + ' <b>FĂRĂ DREPT DE CIRCULAȚIE</b>.</p>' +
          '<div class="pv-signs" style="grid-template-columns:1fr 1fr"><div><b>Agent constatator</b><br><br>_____________________</div><div><b>Am primit dovada (Contravenient)</b><br><br>_____________________</div></div>' +
        '</div>';
    }
    return '';
  }

  /* ---------- MODEL STRUCTURAL DISTINCT 1: Poliția Rutieră (Ordinul MAI nr. 125/2018 — Anexa 1 & Anexa 2) ---------- */
  function buildRutieraExemplarHtml(exNum, blank, mk, p, mdl, tot) {
    var isAnexa2 = p.rutieraAnnex === 'anexa2';
    var pvVal = Number(opState.pointValue) || 216.25;
    var descList = blank ? '' : p.items.map(function (it, idx) {
      return (p.items.length > 1 ? ((idx + 1) + ') ') : '') + (it.desc || it.title);
    }).join(' ');
    var rowsHtml = '';
    if (blank || !p.items.length) {
      rowsHtml = '<tr><td>1</td><td>' + fld('', '........................', true) + '</td><td>' + fld('', '........', true) + '</td><td>' + pvVal + ' lei</td><td>' + fld('', '..........', true) + '</td><td>' + fld('', '..........', true) + '</td><td>' + fld('', '....', true) + '</td></tr>' +
        '<tr><td>2</td><td>' + fld('', '........................', true) + '</td><td>' + fld('', '........', true) + '</td><td>' + pvVal + ' lei</td><td>' + fld('', '..........', true) + '</td><td>' + fld('', '..........', true) + '</td><td>' + fld('', '....', true) + '</td></tr>';
    } else {
      rowsHtml = p.items.map(function (it, idx) {
        var b = offenseBounds(it, p.minorStatus);
        var half = it.halfIn15Days ? Math.round((b.min / 2) * 100) / 100 : 0;
        var ptsTxt = it.pointsMin ? (Math.round(it.amountLei / pvVal) + ' pct. (' + it.pointsMin + '–' + it.pointsMax + ')') : 'Sumă fixă';
        return '<tr>' +
          '<td>' + (idx + 1) + '</td>' +
          '<td><b>' + esc(it.law) + '</b><br>Prev.: ' + esc(it.prevArt) + '<br>Sancț.: ' + esc(it.sancArt) + '</td>' +
          '<td>' + (it.mode === 'avertisment' ? 'AVERTISMENT' : esc(ptsTxt)) + '</td>' +
          '<td>' + (it.pointsMin ? (pvVal + ' lei') : '—') + '</td>' +
          '<td><b>' + (it.mode === 'avertisment' ? 'AVERTISMENT' : (it.amountLei + ' lei')) + '</b></td>' +
          '<td>' + (it.mode === 'avertisment' ? '—' : (half ? (half + ' lei') : 'Nu')) + '</td>' +
          '<td><b>' + (it.penalPoints || 0) + '</b></td>' +
        '</tr>';
      }).join('');
    }
    var hasTechMeasures = p.retPermis || p.retTalon || p.retPlacute || p.hasComplementary;
    var annexTitle = isAnexa2
      ? 'Anexa nr. 2 la Ordinul MAI nr. 125/2018 (constatare exclusiv cu mijloace tehnice)'
      : 'Anexa nr. 1 la Ordinul MAI nr. 125/2018 (constatare directă sau cu mijloace tehnice)';
    var measuresBlock = isAnexa2
      ? '<div class="pv-spec-box">' +
          '<b>4. MĂSURI COMPLEMENTARE (Anexa nr. 2 — constatare exclusiv cu mijloace tehnice):</b><br>' +
          'Suspendare exercitare drept de a conduce (după comunicare / predare permis): ' + fld(p.suspendDays ? (p.suspendDays + ' zile') : '', '........ zile', blank, '', false) +
          (p.hasComplementary && p.compMeasures ? (' · Alte mențiuni: ' + fld(p.compMeasures, '........................', blank, '', false)) : '') +
          '<br><small>Notă Anexa 2: rubricile de reținere fizică pe loc a documentelor, dovadă înlocuitoare pe loc, prezență/semnare pe loc și chitanță pe loc nu se aplică constatării exclusiv tehnice.</small>' +
        '</div>'
      : '<div class="pv-spec-box">' +
          '<b>4. MĂSURI TEHNICO-ADMINISTRATIVE & SANCȚIUNI COMPLEMENTARE (art. 96–112 OUG 195/2002):</b>' +
          '<div class="pv-check-grid">' +
            '<span>' + chkBox(p.retPermis, blank) + ' Reținere permis conducere (suspendare ' + fld(p.suspendDays, '....', blank, '', false) + ' zile)</span>' +
            '<span>' + chkBox(p.retTalon, blank) + ' Reținere certificat înmatriculare (talon)</span>' +
            '<span>' + chkBox(p.retPlacute, blank) + ' Reținere plăcuțe nr. înmatriculare</span>' +
            '<span>' + chkBox(p.hasComplementary && !p.retPermis && !p.retTalon && !p.retPlacute, blank) + ' Alte măsuri: ' + fld(p.hasComplementary ? p.compMeasures : '', '........................', blank, '', false) + '</span>' +
          '</div>' +
          '<div style="margin-top:4px">Dovadă înlocuitoare eliberată: Seria ' + fld(hasTechMeasures ? p.dovadaSeries : '', '....', blank, '', false) + ' Nr. ' + fld(hasTechMeasures ? p.dovadaNumber : '', '........', blank, '', false) + ' · ' +
            chkBox(hasTechMeasures && p.dovadaMode !== 'fara', blank) + ' CU drept de circulație 15 zile &nbsp; ' +
            chkBox(hasTechMeasures && p.dovadaMode === 'fara', blank) + ' FĂRĂ drept de circulație.</div>' +
        '</div>';

    var presenceAndSigns = isAnexa2
      ? '<p><b>Comunicare PV (Anexa 2 — constatare exclusiv tehnică):</b> Procesul-verbal se comunică contravenientului în cel mult 2 luni de la data încheierii (OG 2/2001 art. 25 alin. 1²), însoțit de înștiințarea de plată. Împotriva prezentului proces-verbal se poate face plângere în 15 zile de la comunicare la <b>' + fld(p.court, '................................', blank, 'Judecătoria competentă', mk) + '</b> (OUG 195/2002 art. 118).</p>' +
        '<div class="pv-signs" style="grid-template-columns:1fr">' +
          '<div><b>Agent constatator (Poliția Rutieră — Ordin MAI 125/2018 Anexa 2)</b>' + (mk ? '<small class="pv-sign-note">(semnătură obligatorie art. 17)</small>' : '') + '<br><br>_____________________</div>' +
        '</div>'
      : '<p><b>Alte mențiuni / Obiecțiuni contravenient:</b> ' + fld(p.objections, '......................................................................', blank, 'Obiecțiuni / „Nu are obiecțiuni”', mk) + '</p>' +
        '<p>Contravenientul ' + (blank ? 'nu este de față / refuză / nu poate să semneze' : (p.absentOrRefuses ? ('<b>' + esc(p.absentReason) + '</b>') : '<s>nu este de față / refuză / nu poate să semneze</s>')) +
          (p.hasAudioVideoProof && p.absentReason !== 'nu este de față'
            ? ', refuzul/imposibilitatea de semnare este înregistrată audio-video conform OG 2/2001 art. 19 alin. (4)'
            : ', fapt atestat de martorul ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witName : '', '........................', blank, (p.absentOrRefuses && p.hasWitness) ? 'Martor asistent' : '', mk) +
              ', dom. ' + fld((p.absentOrRefuses && p.hasWitness) ? (p.witCity + ' ' + p.witStr) : '', '........................', blank, '', false) +
              ', CI ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witIdSeries : '', '..........', blank, '', false) +
              ', CNP ' + cnpBoxesHtml((p.absentOrRefuses && p.hasWitness) ? p.witCnp : '', blank, false, false) + '. ' +
              'Motiv lipsă martor (art. 19 alin. 3): ' + fld((p.absentOrRefuses && !p.hasWitness) ? p.noWitnessReason : '', '..........................................', blank, (p.absentOrRefuses && !p.hasWitness) ? 'Motiv obiectiv lipsă martor!' : '', mk) + '.') + '</p>' +
        '<p>Împotriva prezentului proces-verbal se poate face plângere în termen de 15 zile la <b>' + fld(p.court, '................................', blank, 'Judecătoria competentă', mk) + '</b> (OUG 195/2002 art. 118).</p>' +
        '<div class="pv-signs">' +
          '<div><b>Agent constatator (Poliția Rutieră)</b>' + (mk ? '<small class="pv-sign-note">(semnătură obligatorie art. 17)</small>' : '') + '<br><br>_____________________</div>' +
          '<div><b>Contravenient (Am primit copia)</b>' + (mk ? '<small class="pv-sign-note">(sau „Refuză” + martor / audio-video)</small>' : '') + '<br><br>_____________________</div>' +
          '<div><b>Martor asistent</b>' + (mk ? '<small class="pv-sign-note">(altul decât colegul)</small>' : '') + '<br><br>_____________________</div>' +
        '</div>';

    var body =
      '<div class="pv-page pv-model-rutiera' + (mk ? ' pv-with-markers' : ' pv-clean') + '">' +
        '<div class="pv-tricolor"><i></i><i></i><i></i></div>' +
        (mk ? exemplarCustodyBanner(exNum, mdl) : '') +
        '<div class="pv-official-top">' +
          '<div class="pv-hdr">ROMÂNIA<br>MINISTERUL AFACERILOR INTERNE<br>INSPECTORATUL GENERAL AL POLIȚIEI ROMÂNE<br>DIRECȚIA RUTIERĂ · BRIGADA / SERVICIUL RUTIER<br><small>' + esc(annexTitle) + '</small></div>' +
          '<div class="pv-series-box">' +
            '<div class="pv-ex-num">CIORNĂ · ' + (isAnexa2 ? 'ANEXA 2 TEHNIC' : ('EX. ' + exNum + ' · ANEXA 1')) + '</div>' +
            '<div class="pv-sn-line">Seria ' + fld(p.series, '....', blank, 'Seria', mk) + ' Nr. <strong class="pv-red">' + fld(p.number, '000000', blank, 'Număr PV', mk) + '</strong></div>' +
          '</div>' +
        '</div>' +
        '<div class="pv-title-row"><h4>PROCES-VERBAL DE CONSTATARE A CONTRAVENȚIEI (' + (isAnexa2 ? 'ANEXA 2' : 'ANEXA 1') + ')</h4></div>' +
        '<p>Încheiat astăzi ' + fld(p.date, '..................', blank, 'Data', mk) + ', ora ' + fld(p.time, '........', blank, 'Ora', mk) + ', în localitatea ' + fld(p.locality, '........................', blank, 'Localitate', mk) + ', județul / sectorul ' + fld(p.county, '..................', blank, 'Județ/Sector', mk) + '.</p>' +
        '<p><b>Agent constatator:</b> ' + fld(p.agentName, '............................................', blank, 'Grad, nume și prenume agent (art. 17!)', mk) + ' din cadrul ' + fld(p.agentUnit, '....................................', blank, 'Brigada / Serviciul Rutier', mk) + ', constat că:</p>' +
        '<div class="pv-spec-box">' +
          '<b>1. DATE IDENTIFICARE CONTRAVENIENT (' + (isAnexa2 ? 'Anexa 2 — Ordin MAI 125/2018' : 'Anexa 1 — Ordin MAI 125/2018') + '):</b> ' +
          (p.personType === 'pj'
            ? ('Persoana juridică ' + fld(p.companyName, '................................', blank, 'Denumire firmă', mk) + ', CUI ' + fld(p.cui, '............', blank, 'CUI', mk) + ', sediu ' + fld(p.domCity, '..................', blank, 'Sediu', mk) + ' str. ' + fld(p.domStr, '..................', blank, '', false) + ', reprezentată de ' + fld(p.companyRep, '........................', blank, '', false))
            : ('Dl./Dna. ' + fld(p.fullName, '......................................', blank, 'Nume și prenume (art. 17!)', mk) + ', C.N.P. ' + cnpBoxesHtml(p.cnp, blank, mk, p.citizenship === 'Română') +
               (p.nonResidentTaxId || p.citizenship !== 'Română' ? (' · CIF nerezident: ' + fld(p.nonResidentTaxId, '................', blank, '', false)) : '') +
               ', act identitate ' + fld(p.idType, '....', blank, 'Tip act', mk) + ' seria ' + fld(p.idSeries, '....', blank, 'Serie', mk) + ' nr. ' + fld(p.idNumber, '........', blank, 'Nr.', mk) + ' eliberat de ' + fld(p.idIssuedBy, '..............', blank, '', false) + '<br>' +
               'Domiciliul: ' + fld(p.domCity, '....................', blank, 'Localitate', mk) + ', str. ' + fld(p.domStr, '....................', blank, 'Stradă', mk) + ' nr. ' + fld(p.domNr, '....', blank, '', false) + ' bl. ' + fld(p.domBl, '....', blank, '', false) + ' sc./ap. ' + fld(p.domApt, '......', blank, '', false) + ', jud./sect. ' + fld(p.domCounty, '..............', blank, 'Județ', mk) + '<br>' +
               '<b>Permis de conducere:</b> cat. ' + fld(p.licenseCat, '........', blank, '', false) + ', nr. ' + fld(p.licenseNo, '................', blank, '', false) + ', eliberat de ' + fld(p.licenseIssuedBy, '..................', blank, '', false) +
               (isAnexa2 ? ('<br><b>Confirmare identitate conducător (art. 39 OUG 195/2002):</b> ' + fld(p.driverConfirmedBy, '............................................', blank, 'Comunicare proprietar / confirmare identitate', mk)) : ('<br><b>Ocupația:</b> ' + fld(p.occupation, '........................', blank, '', false) + ' &nbsp;·&nbsp; <b>Locul de muncă:</b> ' + fld(p.workplace, '............................', blank, '', false))))) +
        '</div>' +
        '<div class="pv-spec-box">' +
          '<b>2. VEHICUL, ASIGURARE RCA & MIJLOC TEHNIC CERTIFICAT / OMOLOGAT:</b><br>' +
          'Marca / tipul: ' + fld(p.carMake, '....................', blank, 'Marca auto', mk) + ' · Nr. înmatriculare: <b>' + fld(p.plateNo, '................', blank, 'Nr. înmatriculare', mk) + '</b> · Proprietar / Deținător: ' + fld(p.vehOwner, '............................', blank, '', false) + '<br>' +
          'Asigurător RCA: ' + fld(p.insurer, '........................', blank, '', false) + ' · Poliță RCA nr.: ' + fld(p.rcaPolicy, '........................', blank, '', false) + '<br>' +
          'Drum / Stradă / Km: ' + fld(p.actPlace, '................................', blank, 'Loc/Drum/Km', mk) + (p.techLocationKm ? (' · Poziție km: ' + fld(p.techLocationKm, '........', blank, '', false)) : '') + (p.roadDirection || blank ? (' · Sens: ' + fld(p.roadDirection, '........................', blank, '', false)) : '') + '<br>' +
          'Mijloc tehnic omologat & verificat metrologic: Aparat ' + fld(p.radarDevice, '........................', blank, isAnexa2 ? 'Mijloc tehnic (obligatoriu Anexa 2)' : '', mk) + ' · BVM ' + fld(p.radarCert, '................', blank, isAnexa2 ? 'BVM (Anexa 2)' : '', mk) +
          (isAnexa2 ? (' · Ref. înregistrare: ' + fld(p.techRecordRef, '....................', blank, 'Nr. înregistrare tehnică', mk)) : '') +
          ' · Valoare măsurată: <b>' + fld(p.radarValue, '........................', blank, '', false) + '</b>.' +
        '</div>' +
        '<p><b>3. DESCRIEREA FAPTEI:</b> În ziua de ' + fld(p.actDate, '................', blank, 'Data faptei (art. 17!)', mk) + ', ora ' + fld(p.actTime, '......', blank, 'Ora', mk) + ', a săvârșit următoarele fapte: ' +
          fld(descList, '........................................................................................................................................................................', blank, 'Descrierea faptei (Pas 3 — art. 17!)', mk) + '</p>' +
        '<table class="pv-tbl">' +
          '<thead><tr><th>Nr.</th><th>Act normativ / Art. prev. & sancț.</th><th>Clasă / Puncte-amendă</th><th>Val. pct.</th><th>Amendă (lei)</th><th>½ în 15 zile</th><th>Pct. pen.</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
          '<tfoot><tr><td colspan="4"><b>TOTAL SANCȚIUNE APLICATĂ (OUG 195/2002 · OG 2/2001 art. 28)</b></td><td><b>' + (blank ? '.......... lei' : (tot.totalFine ? (tot.totalFine + ' lei') : (tot.warnings ? 'AVERTISMENT' : '0 lei'))) + '</b></td><td><b>' + (blank ? '.......... lei' : (tot.totalHalf15 ? (tot.totalHalf15 + ' lei') : '—')) + '</b></td><td><b>' + (blank ? '....' : tot.totalPenalPts) + ' pct.</b></td></tr></tfoot>' +
        '</table>' +
        measuresBlock +
        '<p><b>Plată amendă:</b> Contravenientul poate achita în <b>15 zile</b> de la înmânare/comunicare jumătate din minimul prevăzut de lege (<b>' + fld((tot.totalHalf15 > 0 && p.commitHalf15) ? (tot.totalHalf15 + ' lei') : '', '.......... lei', blank, '', false) + '</b>) prin ghișeul.ro / Trezorerie cont ' + fld(p.treasuryAccount, '........................', blank, 'Cont oficial verificat', mk) + '.</p>' +
        presenceAndSigns +
        (isAnexa2 ? '' : buildSlipsHtml(exNum, blank, mk, p, mdl, tot)) +
        '<div class="pv-watermark">CIORNĂ DE LUCRU PONTAJ TURE · Referință Ordin MAI 125/2018 (' + (isAnexa2 ? 'Anexa 2' : 'Anexa 1') + ') · Nu este facsimilul formularului oficial</div>' +
      '</div>';
    return body;
  }

  /* ---------- MODEL STRUCTURAL DISTINCT 2: Silvic — Legea nr. 171/2010 Anexa 1 (PV principal — 3 exemplare, FĂRĂ inventar inline) ---------- */
  function buildSilvicExemplarHtml(exNum, blank, mk, p, mdl, tot) {
    var prevList = blank ? '' : p.items.map(function (it) { return it.prevArt + ' din ' + it.law; }).join('; ');
    var sancList = blank ? '' : p.items.map(function (it) { return it.sancArt + ' din ' + it.law; }).join('; ');
    var descList = blank ? '' : p.items.map(function (it, idx) { return (p.items.length > 1 ? ((idx + 1) + ') ') : '') + (it.desc || it.title); }).join(' ');
    var sancSummary = blank ? '' : (tot.totalFine > 0 ? ('AMENDĂ ' + tot.totalFine + ' lei' + (tot.warnings ? (' + ' + tot.warnings + ' AVERTISMENT') : '')) : (tot.warnings ? 'AVERTISMENT' : ''));
    var dmgAmount = (p.hasDamages && p.damagesAmount) ? p.damagesAmount : p.silvicDamage;
    var docSum = getSilvicDocumentSummary(p, tot);
    return '<div class="pv-page pv-model-silvic' + (mk ? ' pv-with-markers' : ' pv-clean') + '">' +
      '<div class="pv-tricolor"><i></i><i></i><i></i></div>' +
      (mk ? '<div class="pv-custody ' + (exNum === 2 ? 'pv-cust-offender' : (exNum === 3 ? 'pv-cust-cotor' : 'pv-cust-agent')) + '"><b>📌 ANEXA NR. 1 (PV SILVIC) · EXEMPLARUL ' + exNum + ' din 3 (art. 42 alin. 1 L. 171/2010)</b><span>' +
        (exNum === 1 ? 'Rămâne la instituția agentului; în caz de neplată se transmite organului fiscal competent.' : (exNum === 2 ? 'Se înmânează/comunică contravenientului împreună cu Anexa nr. 2 (Înștiințare de plată separată).' : 'Rămâne la instituția din care face parte agentul constatator.')) + '</span></div>' : '') +
      '<div class="pv-official-top">' +
        '<div class="pv-hdr">ANTET — DENUMIREA ȘI ADRESA INSTITUȚIEI CONSTATATOARE<br><small>Legea nr. 171/2010 (formă consolidată 293248) · Anexa nr. 1 (3 exemplare)</small></div>' +
        '<div class="pv-series-box">' +
          '<div class="pv-ex-num">ANEXA 1 · EX. ' + exNum + '/3 · SILVIC</div>' +
          '<div class="pv-sn-line">Seria ' + fld(p.series || 'CCS', 'CCS', blank, 'Seria CCS', mk) + ' Nr. <strong class="pv-red">' + fld(p.number, '000000', blank, 'Număr PV', mk) + '</strong></div>' +
        '</div>' +
      '</div>' +
      '<div class="pv-title-row"><h4>PROCES-VERBAL DE CONSTATARE ȘI SANCȚIONARE A CONTRAVENȚIILOR SILVICE (ANEXA NR. 1)</h4></div>' +
      '<p>Încheiat astăzi ' + fld(p.date, '..................', blank, 'Data', mk) + ', ora ' + fld(p.time, '........', blank, 'Ora', mk) + ', în localitatea ' + fld(p.locality, '........................', blank, 'Localitatea', mk) + ', județul ' + fld(p.county, '..................', blank, 'Județul', mk) + '.</p>' +
      '<p><b>Agent constatator (art. 24 L. 171/2010):</b> ' + fld(p.agentName, '............................................', blank, 'Grad, nume, prenume agent (art. 17!)', mk) + ' din cadrul ' + fld(p.agentUnit, '....................................', blank, 'Instituția / Unitatea', mk) + '.</p>' +
      '<p><b>Făptuitor / Contravenient (' + (p.personType === 'pj' ? 'Persoană Juridică' : 'Persoană Fizică') + '):</b> ' +
        fld(p.personType === 'pj' ? p.companyName : p.fullName, '......................................', blank, p.personType === 'pj' ? 'Denumire operator economic' : 'Nume și prenume contravenient', mk) +
        (p.personType === 'pj'
          ? (', CUI ' + fld(p.cui, '............', blank, 'CUI', mk) + ', Reg. Com. ' + fld(p.regCom, '................', blank, '', false) + ', reprezentat de ' + fld(p.companyRep, '........................', blank, '', false))
          : (', C.N.P. ' + cnpBoxesHtml(p.cnp, blank, mk, true) + ', act identitate ' + fld(p.idType, '....', blank, 'Tip act', mk) + ' seria ' + fld(p.idSeries, '....', blank, 'Serie', mk) + ' nr. ' + fld(p.idNumber, '........', blank, 'Nr.', mk))) +
        ', domiciliul/sediul în ' + fld(p.domCity, '....................', blank, 'Localitate', mk) + ', str. ' + fld(p.domStr, '....................', blank, '', false) + ' nr. ' + fld(p.domNr, '....', blank, '', false) + ', jud. ' + fld(p.domCounty, '..............', blank, 'Județ', mk) + '.</p>' +
      '<div class="pv-spec-box pv-spec-silvic">' +
        '<b>1. DATE TRANSPORT / VERIFICARE SUMAL 2.0:</b><br>' +
        'Mijloc de transport: Marca/tip ' + fld(p.carMake, '....................', blank, '', false) + ' · Nr. înmatriculare: <b>' + fld(p.plateNo, '......................', blank, '', false) + '</b><br>' +
        'Cod aviz SUMAL 2.0 / Constatare: <b>' + fld(p.silvicAviz, '..........................................', blank, 'Cod SUMAL 2.0 / Lipsă aviz', mk) + '</b> · Specie/Sortiment/Volum: ' + fld([p.silvicSpecies, p.silvicSort, p.silvicVolume].filter(Boolean).join(' · '), '..........................................', blank, '', false) +
      '</div>' +
      '<p><b>2. FAPTA ȘI ÎMPREJURĂRILE CONSTATATE:</b> În ziua de ' + fld(p.actDate, '................', blank, 'Data faptei (art. 17!)', mk) + ', ora ' + fld(p.actTime, '......', blank, 'Ora', mk) + ', locul ' + fld(p.actPlace, '................................', blank, 'Locul exact (drum/km/UP/ua)', mk) + ': ' +
        fld(descList, '................................................................................................................................................', blank, 'Descriere concretă (Pas 3 — art. 17!)', mk) + '</p>' +
      '<p>Faptele sunt prevăzute de ' + fld(prevList, '....................................', blank, 'Art. prevedere', mk) + ' și sancționate de ' + fld(sancList, '....................................', blank, 'Art. sancționare', mk) + '.</p>' +
      '<div class="pv-spec-box pv-spec-silvic">' +
        '<b>3. SANCȚIUNI, PAGUBĂ, DESPĂGUBIRI & TRIMITERE LA ANEXELE DISTINCTE:</b><br>' +
        'Sancțiune aplicată: <b>' + (blank ? 'AMENDĂ .................... lei / AVERTISMENT' : (sancSummary ? esc(sancSummary) : fld('', '.................. lei', false, 'Sancțiune (Pas 3)', mk))) + '</b> · ½ din minim în 15 zile: <b>' + fld((tot.totalHalf15 > 0 && p.commitHalf15) ? (tot.totalHalf15 + ' lei') : '', '.......... lei', blank, '', false) + '</b>.<br>' +
        'Pagubă / Despăgubiri silvice stabilite: <b>' + fld(dmgAmount, '................ lei', blank, '', false) + '</b>' + (p.silvicDamageBeneficiary ? (' (în beneficiul: ' + esc(p.silvicDamageBeneficiary) + ')') : '') + '.<br>' +
        'Proprietar material lemnos (art. 19 alin. 10¹): ' + fld(p.silvicOwner || p.confOwner, '....................................', blank, '', false) + ' · Custode: ' + fld(p.silvicCustodian || p.confDeposit, '....................................', blank, '', false) + '.<br>' +
        '<small><b>Documente separate anexate:</b> ' +
          (docSum.anexa2Included ? '✓ Anexa nr. 2 — Înștiințare de plată (formular distinct, conturi separate amendă/despăgubiri). ' : 'Anexa nr. 2 (dacă se aplică amendă/despăgubiri). ') +
          (docSum.anexa3Included ? ('✓ Anexa nr. 3 — PV reținere/custodie/confiscare (4 exemplare, ' + (p.silvicItems ? p.silvicItems.length : 0) + ' bunuri inventariate separat).') : 'Inventarul bunurilor reținute/confiscate se întocmește separat în Anexa nr. 3 (nu inline în Anexa 1).') +
        '</small>' +
      '</div>' +
      '<p><b>4. OBIECȚIUNI CONTRAVENIENT:</b> ' + fld(p.objections, '..................................................................', blank, 'Obiecțiuni / „Nu are obiecțiuni”', mk) + '</p>' +
      '<p>Contravenientul ' + (blank ? 'nu este de față / refuză / nu poate semna' : (p.absentOrRefuses ? ('<b>' + esc(p.absentReason) + '</b>') : '<s>nu este de față / refuză / nu poate semna</s>')) +
        ', atestat de martorul ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witName : '', '........................', blank, (p.absentOrRefuses && p.hasWitness) ? 'Martor' : '', mk) +
        ' / Motiv lipsă martor: ' + fld((p.absentOrRefuses && !p.hasWitness) ? p.noWitnessReason : '', '....................................', blank, (p.absentOrRefuses && !p.hasWitness) ? 'Motiv lipsă martor!' : '', mk) + '.</p>' +
      '<p>Plângere contravențională în termen de 15 zile la <b>' + fld(p.court, '................................', blank, 'Judecătoria competentă', mk) + '</b>.</p>' +
      '<div class="pv-signs pv-signs-4">' +
        '<div><b>Agent constatator</b>' + (mk ? '<small class="pv-sign-note">(art. 17)</small>' : '') + '<br><br>________________</div>' +
        '<div><b>Contravenient</b>' + (mk ? '<small class="pv-sign-note">(sau Refuză)</small>' : '') + '<br><br>________________</div>' +
        '<div><b>Martor asistent</b>' + (mk ? '<small class="pv-sign-note">(art. 19)</small>' : '') + '<br><br>________________</div>' +
        '<div><b>Personal Silvic / Custode</b>' + (mk ? '<small class="pv-sign-note">(după caz)</small>' : '') + '<br><br>________________</div>' +
      '</div>' +
      '<div class="pv-watermark">CIORNĂ DE LUCRU · Legea nr. 171/2010 Anexa nr. 1 (PV principal — 3 ex.) · Înștiințarea (Anexa 2) și Inventarul/Custodia (Anexa 3) sunt formulare distincte</div>' +
    '</div>';
  }

  /* ---------- SILVIC ANEXA NR. 2: Înștiințare de plată (formular distinct, conturi separate amendă & despăgubiri) ---------- */
  function buildSilvicNoticeHtml(blank, mk, p, mdl, tot) {
    var dmgAmount = (p.hasDamages && p.damagesAmount) ? p.damagesAmount : p.silvicDamage;
    var hasDmg = !!String(dmgAmount || '').trim();
    return '<div class="pv-page pv-model-silvic pv-silvic-anexa2' + (mk ? ' pv-with-markers' : ' pv-clean') + '">' +
      '<div class="pv-tricolor"><i></i><i></i><i></i></div>' +
      (mk ? '<div class="pv-custody pv-cust-offender"><b>📌 ANEXA NR. 2 (LEGEA 171/2010) — ÎNȘTIINȚARE DE PLATĂ SEPARATĂ</b><span>Formular distinct de PV-ul principal (Anexa 1). Contul pentru amendă și contul pentru despăgubiri se confirmă separat — nu se completează niciodată un cont generic!</span></div>' : '') +
      '<div class="pv-official-top">' +
        '<div class="pv-hdr">ANTET — DENUMIREA ȘI ADRESA INSTITUȚIEI CONSTATATOARE<br><small>Legea nr. 171/2010 (formă consolidată 293248) · Anexa nr. 2</small></div>' +
        '<div class="pv-series-box">' +
          '<div class="pv-ex-num">ANEXA 2 · ÎNȘTIINȚARE PLATĂ</div>' +
          '<div class="pv-sn-line">La PV Seria ' + fld(p.series || 'CCS', 'CCS', blank, 'Seria', mk) + ' Nr. <strong class="pv-red">' + fld(p.number, '000000', blank, 'Nr. PV', mk) + '</strong></div>' +
        '</div>' +
      '</div>' +
      '<div class="pv-title-row"><h4>ÎNȘTIINȚARE DE PLATĂ (ANEXA NR. 2 — LEGEA NR. 171/2010)</h4></div>' +
      '<p>Către debitorul (' + (p.personType === 'pj' ? 'Persoană Juridică' : 'Persoană Fizică') + '): <b>' + fld(p.personType === 'pj' ? p.companyName : p.fullName, '........................................', blank, 'Nume / Denumire debitor', mk) + '</b></p>' +
      '<p>' + (p.personType === 'pj'
        ? ('CUI / CIF: ' + fld(p.cui, '................', blank, 'CUI', mk) + ' · Reg. Com.: ' + fld(p.regCom, '................', blank, '', false) + ' · Reprezentat de: ' + fld(p.companyRep, '........................', blank, '', false))
        : ('C.N.P.: ' + cnpBoxesHtml(p.cnp, blank, mk, true) + ' · Act identitate: ' + fld(p.idType, '....', blank, '', false) + ' ' + fld(p.idSeries, '....', blank, '', false) + ' ' + fld(p.idNumber, '........', blank, '', false))) + '</p>' +
      '<p>Domiciliul / Sediul: ' + fld(p.domCity, '....................', blank, 'Localitate', mk) + ', str. ' + fld(p.domStr, '....................', blank, '', false) + ' nr. ' + fld(p.domNr, '....', blank, '', false) + ', jud./sect. ' + fld(p.domCounty, '................', blank, 'Județ', mk) + '.</p>' +
      '<p>Vă facem cunoscut că prin Procesul-Verbal de constatare și sancționare a contravențiilor silvice (Anexa nr. 1) seria ' + fld(p.series || 'CCS', '....', blank, '', false) + ' nr. ' + fld(p.number, '........', blank, '', false) + ' din data de ' + fld(p.date, '............', blank, '', false) + ', aveți de achitat următoarele obligații:</p>' +
      '<table class="pv-tbl pv-tbl-silvic">' +
        '<thead><tr><th>Tip obligație</th><th>Cuantum stabilit</th><th>Plată redusă / Mențiuni</th><th>Cont distinct (confirmat separat)</th></tr></thead>' +
        '<tbody>' +
          '<tr><td><b>1. Amendă contravențională</b></td><td><b>' + fld(tot.totalFine > 0 ? (tot.totalFine + ' lei') : '', '............ lei', blank, '', false) + '</b></td><td>½ din minim în 15 zile: <b>' + fld(tot.totalHalf15 > 0 ? (tot.totalHalf15 + ' lei') : '', '............ lei', blank, '', false) + '</b></td><td>' + fld(p.treasuryAccount, '..................................', blank, 'Cont amendă (Trezorerie)', mk) + '</td></tr>' +
          '<tr><td><b>2. Despăgubiri silvice</b></td><td><b>' + fld(dmgAmount, '............ lei', blank, '', false) + '</b></td><td>Beneficiar: ' + fld(p.silvicDamageBeneficiary || p.damagesBeneficiary, '........................', blank, hasDmg ? 'Beneficiar despăgubiri' : '', mk) + '</td><td>' + fld(p.silvicDamageAccount, '..................................', blank, hasDmg ? 'Cont DISTINCT despăgubiri (obligatoriu!)' : '', mk) + '</td></tr>' +
        '</tbody>' +
      '</table>' +
      '<p><b>Informații privind plata:</b> Plata se efectuează în conturile distincte indicate mai sus. Dovada plății (dacă nu este electronică) se transmite instituției constatatoare: ' + fld(p.receiptSubmitUnit || p.agentUnit, '................................', blank, '', false) + '. În caz de neplată în termenul legal se trece la executarea silită conform legii.</p>' +
      '<p><b>Martor asistent (dacă debitorul lipsește/refuză primirea):</b> ' + fld(p.silvicNoticeWitness || (p.absentOrRefuses && p.hasWitness ? p.witName : ''), '........................................', blank, '', false) + '.</p>' +
      '<div class="pv-signs">' +
        '<div><b>Agent constatator</b>' + (mk ? '<small class="pv-sign-note">(semnătură)</small>' : '') + '<br><br>_____________________</div>' +
        '<div><b>Am primit înștiințarea (Debitor)</b><br><br>_____________________</div>' +
        '<div><b>Martor asistent</b><br><br>_____________________</div>' +
      '</div>' +
      '<div class="pv-watermark">CIORNĂ DE LUCRU · Legea nr. 171/2010 Anexa nr. 2 (Înștiințare de plată distinctă) · Facsimil grafic neverificat 1:1</div>' +
    '</div>';
  }

  /* ---------- SILVIC ANEXA NR. 3: PV distinct reținere / dare în custodie / confiscare (4 exemplare, 6.1 vs 6.2) ---------- */
  function buildSilvicRetentionHtml(exNum, blank, mk, p, mdl) {
    var items = Array.isArray(p.silvicItems) ? p.silvicItems : [];
    var items61 = items.filter(function (x) { return x.category === '6.1'; });
    var items62 = items.filter(function (x) { return x.category === '6.2'; });
    var itemsUnclassified = items.filter(function (x) { return x.category !== '6.1' && x.category !== '6.2'; });
    var renderRows = function (arr, emptyTxt) {
      if (blank) {
        return '<tr><td>1</td><td>........................................</td><td>..........</td><td>........</td><td>..............</td></tr>';
      }
      if (!arr.length) return '<tr><td colspan="5" style="color:#666;font-style:italic">' + esc(emptyTxt) + '</td></tr>';
      return arr.map(function (it, idx) {
        return '<tr><td>' + (idx + 1) + '</td><td>' + fld(it.desc, '........................', false, 'Descriere bun', mk) + '</td><td>' + fld(it.qty, '......', false, '', false) + '</td><td>' + fld(it.unit, '......', false, '', false) + '</td><td>' + fld(it.valueLei ? (it.valueLei + ' lei') : '', '..........', false, '', false) + '</td></tr>';
      }).join('');
    };
    var copyRoles = {
      1: 'Exemplarul 1 din 4 — Rămâne la dosarul instituției constatatoare.',
      2: 'Exemplarul 2 din 4 — Se înmânează persoanei de la care s-au reținut bunurile / proprietarului.',
      3: 'Exemplarul 3 din 4 — Se predă custodelui (Ocolul Silvic) odată cu bunurile.',
      4: 'Exemplarul 4 din 4 — Rămâne la cotorul / evidența agentului constatator.'
    };
    return '<div class="pv-page pv-model-silvic pv-silvic-anexa3' + (mk ? ' pv-with-markers' : ' pv-clean') + '">' +
      '<div class="pv-tricolor"><i></i><i></i><i></i></div>' +
      (mk ? '<div class="pv-custody pv-cust-agent"><b>📌 ANEXA NR. 3 (LEGEA 171/2010) · EXEMPLARUL ' + exNum + ' din 4 — REȚINERE / CUSTODIE / CONFISCARE</b><span>' + esc(copyRoles[exNum] || '') + '</span></div>' : '') +
      '<div class="pv-official-top">' +
        '<div class="pv-hdr">ANTET — DENUMIREA ȘI ADRESA INSTITUȚIEI CONSTATATOARE<br><small>Legea nr. 171/2010 (formă consolidată 293248) · Anexa nr. 3 (4 exemplare)</small></div>' +
        '<div class="pv-series-box">' +
          '<div class="pv-ex-num">ANEXA 3 · EX. ' + exNum + '/4</div>' +
          '<div class="pv-sn-line">La PV ' + fld(p.series || 'CCS', 'CCS', blank, '', false) + ' Nr. <strong class="pv-red">' + fld(p.number, '000000', blank, 'Nr. PV', mk) + '</strong></div>' +
        '</div>' +
      '</div>' +
      '<div class="pv-title-row"><h4>PROCES-VERBAL DE REȚINERE / DARE ÎN CUSTODIE / CONFISCARE (ANEXA NR. 3)</h4></div>' +
      '<p>Încheiat la data de ' + fld(p.silvicRetentionDate || p.date, '................', blank, 'Data reținerii', mk) + ', în localitatea ' + fld(p.locality, '........................', blank, 'Localitatea', mk) + ', județul ' + fld(p.county, '..................', blank, 'Județul', mk) + ', de agentul constatator ' + fld(p.agentName, '....................................', blank, 'Agent constatator', mk) + ' (' + fld(p.agentUnit, '............................', blank, 'Unitate', mk) + ').</p>' +
      '<div class="pv-spec-box pv-spec-silvic">' +
        '<b>1. PĂRȚI IMPLICATE (SEPARATE EXPLICIT):</b><br>' +
        '<b>Persoana de la care se rețin bunurile:</b> ' + fld(p.silvicRetainedFrom, '........................................', blank, 'Persoana de la care se rețin bunurile', mk) + '<br>' +
        '<b>Proprietarul bunurilor (art. 19 alin. 10¹):</b> ' + fld(p.silvicOwner || p.confOwner, '........................................', blank, 'Proprietarul bunurilor', mk) + '<br>' +
        '<b>Custodele (Ocolul Silvic / persoana care preia bunurile):</b> ' + fld(p.silvicCustodian, '........................................', blank, 'Custode (obligatoriu)', mk) + '<br>' +
        '<b>Locul exact al depozitării:</b> ' + fld(p.silvicStoragePlace, '........................................', blank, 'Locul depozitării (obligatoriu)', mk) +
      '</div>' +
      '<p><b>2. INVENTAR BUNURI — PCT. 6.1 (Bunuri dobândite prin săvârșirea faptei):</b></p>' +
      '<table class="pv-tbl pv-tbl-silvic"><thead><tr><th>Nr.</th><th>Descriere bun / specie / sortiment</th><th>Cantitate</th><th>U.M.</th><th>Valoare estimată</th></tr></thead><tbody>' +
        renderRows(items61, 'Niciun bun încadrat la pct. 6.1.') +
      '</tbody></table>' +
      '<p><b>3. INVENTAR BUNURI — PCT. 6.2 (Bunuri folosite la săvârșirea faptei):</b></p>' +
      '<table class="pv-tbl pv-tbl-silvic"><thead><tr><th>Nr.</th><th>Descriere bun / mijloc / unealtă</th><th>Cantitate</th><th>U.M.</th><th>Valoare estimată</th></tr></thead><tbody>' +
        renderRows(items62, 'Niciun bun încadrat la pct. 6.2.') +
      '</tbody></table>' +
      (!blank && itemsUnclassified.length ? ('<p><span class="pv-missing">[ATENȚIE: ' + itemsUnclassified.length + ' bun(uri) nu au categoria 6.1 / 6.2 selectată explicit!]</span></p>') : '') +
      '<div class="pv-spec-box pv-spec-silvic">' +
        '<b>4. TERMEN DE PROBARE, RESTITUIRE & CONFISCARE FINALĂ:</b><br>' +
        'Data reținerii: <b>' + fld(p.silvicRetentionDate, '................', blank, 'Data reținerii', mk) + '</b> · Data-limită probare proveniență (max. 3 zile calendaristice): <b>' + fld(p.silvicProofDeadline, '................', blank, '', false) + '</b>.<br>' +
        'Mențiuni restituire / confiscare finală la expirarea termenului: ' + fld(p.silvicRestitutionNote, '..........................................................................', blank, '', false) +
      '</div>' +
      '<div class="pv-signs pv-signs-4">' +
        '<div><b>Agent constatator</b><br><br>________________</div>' +
        '<div><b>Persoana de la care s-au reținut</b><br><br>________________</div>' +
        '<div><b>Custode (Am primit în custodie)</b><br><br>________________</div>' +
        '<div><b>Martor asistent</b><br><br>________________</div>' +
      '</div>' +
      '<div class="pv-watermark">CIORNĂ DE LUCRU · Legea nr. 171/2010 Anexa nr. 3 (4 exemplare distincte · 6.1 vs 6.2) · Facsimil grafic neverificat 1:1</div>' +
    '</div>';
  }

  /* ---------- MODEL STRUCTURAL DISTINCT 3: PV Control P.S.I. (IGSU · Legea 307/2006 & HG 537/2007) ---------- */
  function buildIsuExemplarHtml(exNum, blank, mk, p, mdl, tot) {
    var prevList = blank ? '' : p.items.map(function (it) { return it.prevArt + ' din ' + it.law; }).join('; ');
    var sancList = blank ? '' : p.items.map(function (it) { return it.sancArt + ' din ' + it.law; }).join('; ');
    var descList = blank ? '' : p.items.map(function (it, idx) { return (p.items.length > 1 ? ((idx + 1) + ') ') : '') + (it.desc || it.title); }).join(' ');
    var sancSummary = blank ? '' : (tot.totalFine > 0 ? ('AMENDĂ ' + tot.totalFine + ' lei' + (tot.warnings ? (' + ' + tot.warnings + ' AVERTISMENT') : '')) : (tot.warnings ? 'AVERTISMENT' : ''));
    return '<div class="pv-page pv-model-isu' + (mk ? ' pv-with-markers' : ' pv-clean') + '">' +
      '<div class="pv-tricolor"><i></i><i></i><i></i></div>' +
      (mk ? exemplarCustodyBanner(exNum, mdl) : '') +
      '<div class="pv-official-top">' +
        '<div class="pv-hdr">ROMÂNIA<br>MINISTERUL AFACERILOR INTERNE<br>DEPARTAMENTUL PENTRU SITUAȚII DE URGENȚĂ · I.G.S.U.<br>INSPECTORATUL PENTRU SITUAȚII DE URGENȚĂ (INSPECȚIA DE PREVENIRE)</div>' +
        '<div class="pv-series-box">' +
          '<div class="pv-ex-num">CIORNĂ · EX. ' + exNum + ' · P.S.I.</div>' +
          '<div class="pv-sn-line">Seria ' + fld(p.series, '....', blank, 'Seria', mk) + ' Nr. <strong class="pv-red">' + fld(p.number, '000000', blank, 'Număr PV', mk) + '</strong></div>' +
        '</div>' +
      '</div>' +
      '<div class="pv-title-row"><h4>PROCES-VERBAL DE CONSTATARE ȘI SANCȚIONARE A CONTRAVENȚIILOR (P.S.I.)</h4></div>' +
      '<p>Încheiat astăzi ' + fld(p.date, '..................', blank, 'Data', mk) + ', ora ' + fld(p.time, '........', blank, 'Ora', mk) + ', în localitatea ' + fld(p.locality, '........................', blank, 'Localitatea', mk) + ', județul ' + fld(p.county, '..................', blank, 'Județul', mk) + '.</p>' +
      '<p><b>Inspector de prevenire / Agent constatator:</b> ' + fld(p.agentName, '............................................', blank, 'Grad, nume, prenume (art. 17!)', mk) + ' din cadrul ' + fld(p.agentUnit, '....................................', blank, 'I.S.U. Județean', mk) + '.</p>' +
      '<table class="pv-tbl">' +
        '<tbody>' +
          '<tr><th style="width:32%">Operator economic / Contravenient</th><td>' + fld(p.personType === 'pj' ? p.companyName : p.fullName, '....................................', blank, 'Denumire PJ / Nume PF', mk) + ' · CUI/CNP: ' + fld(p.personType === 'pj' ? p.cui : p.cnp, '................', blank, 'CUI / CNP', mk) + ' · Reg. Com.: ' + fld(p.regCom, '................', blank, '', false) + '</td></tr>' +
          '<tr><th>Sediu / Punct de lucru & Reprezentant</th><td>' + fld(p.domCity, '..................', blank, 'Localitate', mk) + ', str. ' + fld(p.domStr, '..................', blank, '', false) + ' nr. ' + fld(p.domNr, '....', blank, '', false) + ' · Reprezentat de: ' + fld(p.companyRep, '........................', blank, '', false) + '</td></tr>' +
          '<tr><th>Obiectiv controlat & Destinație</th><td><b>' + fld(p.isuObjective, '................................................', blank, 'Obiectiv & destinație P.S.I.', mk) + '</b></td></tr>' +
          '<tr><th>Termen remediere & Măsură HG 915/2015</th><td>Termen remediere: ' + fld(p.isuRemedyTerm, '..................', blank, '', false) + ' · ' + chkBox(p.isuStopActivity, blank) + ' <b>OPRIREA FUNCȚIONĂRII / SIGILARE OBIECTIV</b></td></tr>' +
        '</tbody>' +
      '</table>' +
      '<p><b>Deficiențe / Fapte P.S.I. constatate</b> la data de ' + fld(p.actDate, '................', blank, 'Data faptei', mk) + ', ora ' + fld(p.actTime, '......', blank, '', false) + ', locul ' + fld(p.actPlace, '..............................', blank, 'Adresă obiectiv', mk) + ': ' +
        fld(descList, '................................................................................................................................................', blank, 'Descrierea deficiențelor (Pas 3)', mk) + '</p>' +
      '<p>Prevăzute de ' + fld(prevList, '....................................', blank, 'Art. prevedere', mk) + ' și sancționate de ' + fld(sancList, '....................................', blank, 'Art. sancționare', mk) + '.</p>' +
      '<p><b>Sancțiune aplicată:</b> <b>' + (blank ? 'AMENDĂ .................... lei / AVERTISMENT' : (sancSummary ? esc(sancSummary) : fld('', '.................. lei', false, 'Sancțiune (Pas 3)', mk))) + '</b>' +
        (!blank && tot.totalFine > 0 && tot.totalHalf15 === 0
          ? ' (<b>⛔ FĂRĂ plata a ½ din minim în 15 zile</b> — exclusă prin OUG nr. 17/2026 / Legea nr. 307/2006 art. 45 pct. V–VI; cont ' + fld(p.treasuryAccount, '........................', blank, 'Cont Trezorerie', mk) + ').'
          : ' (½ din minim în 15 zile: <b>' + fld((tot.totalHalf15 > 0 && p.commitHalf15) ? (tot.totalHalf15 + ' lei') : '', '.......... lei', blank, '', false) + '</b>, cont ' + fld(p.treasuryAccount, '........................', blank, 'Cont Trezorerie', mk) + ').') +
      '</p>' +
      '<p><b>Obiecțiuni:</b> ' + fld(p.objections, '..................................................................', blank, 'Obiecțiuni', mk) + ' · Plângere în 15 zile la <b>' + fld(p.court, '..............................', blank, 'Judecătoria', mk) + '</b>.</p>' +
      '<div class="pv-signs">' +
        '<div><b>Inspector I.S.U. (Agent constatator)</b>' + (mk ? '<small class="pv-sign-note">(art. 17)</small>' : '') + '<br><br>_____________________</div>' +
        '<div><b>Reprezentant operator / Contravenient</b><br><br>_____________________</div>' +
        '<div><b>Martor asistent</b><br><br>_____________________</div>' +
      '</div>' +
      buildSlipsHtml(exNum, blank, mk, p, mdl, tot) +
      '<div class="pv-watermark">CIORNĂ ORIENTATIVĂ PV CONTROL P.S.I. (I.G.S.U. · Legea 307/2006 · HG 537/2007) · Nu este facsimilul formularului oficial</div>' +
    '</div>';
  }

  function buildSingleExemplarHtml(exNum, blank, showMarkers) {
    var p = opState.pv;
    var mdl = D().PV_MODELS[p.model] || {};
    var tot = computePvTotals();
    var mk = !!showMarkers && !blank;
    var payInfo = getPaymentDeadlineInfo(p);

    // Modele structural distincte pe arme & legi speciale!
    if (p.model === 'rutiera') return buildRutieraExemplarHtml(exNum, blank, mk, p, mdl, tot);
    if (p.model === 'silvic') return buildSilvicExemplarHtml(exNum, blank, mk, p, mdl, tot);
    if (p.model === 'igsu') return buildIsuExemplarHtml(exNum, blank, mk, p, mdl, tot);

    var prevList = blank ? '' : p.items.map(function (it) { return it.prevArt + ' din ' + it.law; }).join('; ');
    var sancList = blank ? '' : p.items.map(function (it) { return it.sancArt + ' din ' + it.law; }).join('; ');
    var descList = blank ? '' : p.items.map(function (it, idx) {
      return (p.items.length > 1 ? ((idx + 1) + ') ') : '') + (it.desc || it.title);
    }).join(' ');
    var sancSummary = blank ? '' : (
      tot.totalFine > 0
        ? ('AMENDĂ ' + tot.totalFine + ' lei' + (tot.warnings ? (' + ' + tot.warnings + ' AVERTISMENT') : '') + (tot.totalPenalPts ? (' (' + tot.totalPenalPts + ' pct. penalizare)') : ''))
        : (tot.warnings ? 'AVERTISMENT' : '')
    );

    var opBlock = mdl.hasOpBlock && (p.opCall112 || p.opBodycam || blank)
      ? '<div class="pv-spec-box"><b>Referință intervenție Ordine Publică:</b> Sesizare / fișă 112 nr. ' + fld(p.opCall112, '................', blank, '', false) +
        ' · Înregistrare BodyCam nr. ' + fld(p.opBodycam, '................', blank, '', false) + '.</div>'
      : '';

    var igjrBlock = mdl.hasIgjrBlock && (p.igjrMission || p.igjrStadiumBan || blank)
      ? '<div class="pv-spec-box"><b>Misiune / Competiție (IGJR — Legea 4/2008, termen special plată 48 de ore):</b> Misiune / eveniment ' + fld(p.igjrMission, '............................', blank, '', false) +
        ' · Interdicție acces competiții sportive: ' + fld(p.igjrStadiumBan, '....................', blank, '', false) + '.</div>'
      : '';

    var body =
      '<div class="pv-page' + (mk ? ' pv-with-markers' : ' pv-clean') + '">' +
        '<div class="pv-tricolor"><i></i><i></i><i></i></div>' +
        (mk ? exemplarCustodyBanner(exNum, mdl) : '') +
        '<div class="pv-official-top">' +
          '<div class="pv-hdr">' + esc(mdl.headerTop || '').replace(/\n/g, '<br>') + '</div>' +
          '<div class="pv-series-box">' +
            '<div class="pv-ex-num">CIORNĂ · EX. ' + exNum + '</div>' +
            '<div class="pv-sn-line">Seria ' + fld(p.series, '....', blank, 'Seria', mk) + ' Nr. <strong class="pv-red">' + fld(p.number, '000000', blank, 'Număr PV', mk) + '</strong></div>' +
          '</div>' +
        '</div>' +
        '<div class="pv-title-row"><h4>' + esc(mdl.title || 'PROCES-VERBAL') + '</h4></div>' +
        '<p>Încheiat astăzi ' + fld(p.date, '....................', blank, 'Data încheierii', mk) + ', ora ' + fld(p.time, '........', blank, 'Ora', mk) + ', în localitatea ' + fld(p.locality, '..........................', blank, 'Localitatea', mk) + ', județul ' + fld(p.county, '....................', blank, 'Județul', mk) + '.</p>' +
        '<p>Agent constatator ' + fld(p.agentName, '..................................................', blank, 'Grad, nume și prenume agent (art. 17!)', mk) + ' <small>(grad, nume, prenume)</small> din cadrul ' + fld(p.agentUnit, '..................................', blank, 'Unitatea / Structura', mk) + ' <small>(unitatea)</small>.</p>' +
        '<p>Constat că ' + fld(p.personType === 'pj' ? p.companyName : p.fullName, '..........................................', blank, p.personType === 'pj' ? 'Denumire firmă (art. 17!)' : 'Nume și prenume contravenient (art. 17!)', mk) +
          (p.personType === 'pf' ? (' fiul/fiica lui ' + fld(p.fatherName, '..................', blank, '', false) + ' și al ' + fld(p.motherName, '..................', blank, '', false)) : '') +
          ' cu domiciliul (sediul) în ' + fld(p.domCity, '........................', blank, 'Localitate domiciliu', mk) +
          ' str. ' + fld(p.domStr, '........................', blank, 'Stradă', mk) + ' nr. ' + fld(p.domNr, '......', blank, '', false) + ' bl. ' + fld(p.domBl, '......', blank, '', false) + ' sc. ' + fld(p.domSc, '....', blank, '', false) + ' apt. ' + fld(p.domApt, '....', blank, '', false) + ' județ ' + fld(p.domCounty, '................', blank, 'Județ domiciliu', mk) +
          ' și reședința (filială, punct de lucru) în ' + fld(p.resAddress, '............................', blank, '', false) +
          ', act de identitate ' + fld(p.idType, '......', blank, 'Tip act', mk) + ' seria ' + fld(p.idSeries, '....', blank, 'Serie act', mk) + ' nr. ' + fld(p.idNumber, '..........', blank, 'Număr act', mk) + ' eliberat de ' + fld(p.idIssuedBy, '................', blank, '', false) +
          ', C.N.P. ' + cnpBoxesHtml(p.cnp, blank, mk, p.personType === 'pf') +
          (mdl.hasCompanyBlock ? (', nr. de înmatriculare la Registrul Comerțului ' + fld(p.regCom, '..................', blank, p.personType === 'pj' ? 'Nr. Reg. Comerț' : '', mk) + ' cod fiscal ' + fld(p.cui, '..............', blank, p.personType === 'pj' ? 'CUI / CIF' : '', mk) + ' reprezentată de ' + fld(p.companyRep, '........................', blank, p.personType === 'pj' ? 'Reprezentant legal' : '', mk)) : '') +
          ', cetățenie ' + fld(p.citizenship, '............', blank, 'Cetățenie', mk) + ' naționalitate ' + fld(p.nationality, '............', blank, '', false) + '.</p>' +
        opBlock + igjrBlock +
        '<p>În ziua de ' + fld(p.actDate, '..................', blank, 'Data săvârșirii faptei (art. 17!)', mk) + ', ora ' + fld(p.actTime, '........', blank, 'Ora faptei', mk) + ', locul ' + fld(p.actPlace, '....................................', blank, 'Locul exact al faptei', mk) + ' a săvârșit următoarele: ' +
          fld(descList, '........................................................................................................................................................................', blank, 'Descrierea faptei (adaugă faptă în Pas 3 — art. 17!)', mk) + '</p>' +
        '<p>Faptele comise sunt prevăzute de ' + fld(prevList, '....................................................', blank, 'Articol prevedere legală', mk) + ' și sancționate de ' + fld(sancList, '....................................................', blank, 'Articol sancționare', mk) + '.</p>' +
        '<p>Contravenientul achită pe loc, pe baza chitanței de plată a amenzii seria ' + fld(p.paidOnSpot ? p.receiptSeries : '', '......', blank, p.paidOnSpot ? 'Seria chitanță' : '', mk) + ' nr. ' + fld(p.paidOnSpot ? p.receiptNumber : '', '..........', blank, p.paidOnSpot ? 'Număr chitanță' : '', mk) + '.</p>' +
        '<p>Contravenientul poate achita în termen de <b>' + esc(payInfo.shortLabel) + '</b> (' + esc(payInfo.lawRef) + ') jumătate din minimul amenzii prevăzute de lege, adică suma de ' +
          fld((tot.totalHalf15 > 0 && p.commitHalf15) ? (tot.totalHalf15 + ' lei') : '', '............ lei', blank, '', false) +
          ', la Trezorerie / ghișeul.ro în contul nr. ' + fld(p.treasuryAccount, '............................', blank, '', false) + '.</p>' +
        '<p>Stabilesc ' + (blank ? '<b>AVERTISMENT / AMENDĂ</b> ' + fld('', '........................ lei', true) : (sancSummary ? ('<b>' + esc(sancSummary) + '</b>') : fld('', '........................ lei', false, 'Sancțiunea (Pas 3)', mk))) +
          ', care va fi achitată la Trezorerie / CEC în contul nr. ' + fld(p.treasuryAccount, '........................', blank, '', false) +
          (p.paymentChannel === 'electronic' ? '' : (', iar copia chitanței poate fi depusă la ' + fld(p.receiptSubmitUnit, '........................', blank, '', false) + (p.receiptSubmitDate ? (' până la ' + fld(p.receiptSubmitDate, '............', blank, '', false)) : ''))) +
          (mdl.hasDamagesBlock ? (' și despăgubiri civile în sumă de ' + fld(p.hasDamages ? p.damagesAmount : '', '..........', blank, '', false) + ' în beneficiul ' + fld(p.hasDamages ? p.damagesBeneficiary : '', '........................', blank, '', false)) : '') + '.</p>' +
        (mdl.hasConfiscationBlock
          ? '<p>În baza art. ' + fld(p.hasConfiscation ? p.confArt : '', '........', blank, p.hasConfiscation ? 'Art. confiscare' : '', mk) + ' din ' + fld(p.hasConfiscation ? p.confLaw : '', '................', blank, '', false) + ' dispun confiscarea / ridicarea în vederea confiscării a ' + fld(p.hasConfiscation ? p.confItems : '', '....................................', blank, p.hasConfiscation ? 'Bunuri confiscate' : '', mk) + ' (conform procesului-verbal anexat), aparținând ' + fld(p.hasConfiscation ? p.confOwner : '', '....................', blank, '', false) + ', domiciliat în ' + fld(p.hasConfiscation ? p.confOwnerAddr : '', '....................', blank, '', false) + ', C.N.P. ' + cnpBoxesHtml(p.hasConfiscation ? p.confOwnerCnp : '', blank, false, false) + ', care vor fi depuse la ' + fld(p.hasConfiscation ? p.confDeposit : '', '....................', blank, '', false) + ' până la valorificare.</p>'
          : '') +
        '<p>În temeiul art. ' + fld(p.hasComplementary ? p.compArt : '', '........', blank, '', false) + ' din ' + fld(p.hasComplementary ? p.compLaw : '', '................', blank, '', false) + ' dispun următoarele măsuri complementare: ' + fld(p.hasComplementary ? p.compMeasures : '', '............................................', blank, p.hasComplementary ? 'Măsura complementară' : '', mk) + ' întrucât ' + fld(p.hasComplementary ? p.compReason : '', '..............................', blank, '', false) + '.</p>' +
        '<p>Contravenientul ' + (blank ? 'nu este de față / refuză / nu poate lua la cunoștință' : (p.absentOrRefuses ? ('<b>' + esc(p.absentReason) + '</b>') : '<s>nu este de față / refuză / nu poate lua la cunoștință</s>')) +
          (p.hasAudioVideoProof && p.absentReason !== 'nu este de față'
            ? ', refuzul/imposibilitatea de semnare fiind înregistrată audio-video conform OG 2/2001 art. 19 alin. (4).'
            : ' despre conținutul procesului-verbal, lucru atestat de martorul ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witName : '', '............................', blank, (p.absentOrRefuses && p.hasWitness) ? 'Nume martor asistent' : '', mk) +
              ', domiciliat în ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witCity : '', '................', blank, '', false) +
              ' str. ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witStr : '', '................', blank, '', false) + ' nr. ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witNr : '', '....', blank, '', false) + ' bl. ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witBl : '', '....', blank, '', false) + ' județul ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witCounty : '', '............', blank, '', false) +
              ', act de identitate ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witIdType : '', '....', blank, '', false) + ' seria ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witIdSeries : '', '....', blank, '', false) + ' nr. ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witIdNr : '', '........', blank, '', false) + ' emis de ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witIdIssuer : '', '............', blank, '', false) +
              ', C.N.P. ' + cnpBoxesHtml((p.absentOrRefuses && p.hasWitness) ? p.witCnp : '', blank, false, false) + '.') + '</p>' +
        (!(p.hasAudioVideoProof && p.absentReason !== 'nu este de față') ? '<p>Nu a fost de față niciun martor deoarece ' + fld((p.absentOrRefuses && !p.hasWitness) ? p.noWitnessReason : '', '..................................................................', blank, (p.absentOrRefuses && !p.hasWitness) ? 'Motiv obiectiv lipsă martor (art. 19!)' : '', mk) + '.</p>' : '') +
        '<p>Alte mențiuni (obiecțiuni): ' + fld(p.objections, '..........................................................................', blank, 'Obiecțiuni / „Nu are obiecțiuni”', mk) + '.</p>' +
        '<p>Contravenientul poate face plângere împotriva procesului-verbal de constatare în termen de 15 zile de la data înmânării sau comunicării și va fi depusă la ' + fld(p.court, '....................................', blank, 'Judecătoria competentă', mk) + '.</p>' +
        (mdl.hasTranslatorBlock
          ? '<p>La încheierea procesului-verbal a fost de față și ' + fld(p.hasTranslator ? p.transName : '', '............................', blank, p.hasTranslator ? 'Nume traducător' : '', mk) + ' domiciliat în ' + fld(p.hasTranslator ? p.transCity : '', '................', blank, '', false) + ' str. ' + fld(p.hasTranslator ? p.transStr : '', '................', blank, '', false) + ' nr. ' + fld(p.hasTranslator ? p.transNr : '', '....', blank, '', false) + ' în calitate de traducător (interpret).</p>'
          : '') +
        '<p>Pentru care am încheiat prezentul proces-verbal.</p>' +
        '<div class="pv-signs">' +
          '<div><b>Agent constatator</b>' + (mk ? '<small class="pv-sign-note">(semnătură obligatorie art. 17)</small>' : '') + '<br><br>_____________________</div>' +
          '<div><b>Am luat la cunoștință / Contravenient</b>' + (mk ? '<small class="pv-sign-note">(sau „Refuză” + martor / audio-video)</small>' : '') + '<br><br>_____________________</div>' +
          '<div><b>Martor asistent</b>' + (mk ? '<small class="pv-sign-note">(altul decât colegul)</small>' : '') + '<br><br>_____________________</div>' +
        '</div>' +
        buildSlipsHtml(exNum, blank, mk, p, mdl, tot) +
        '<div class="pv-watermark">CIORNĂ ORIENTATIVĂ (Pontaj Ture) · Nu înlocuiește tipizatul oficial cu regim special</div>' +
      '</div>';
    return body;
  }

  function buildAllExemplarsHtml(blank, showMarkers) {
    var mk = showMarkers === undefined ? opState.showMarkers : !!showMarkers;
    var mdl = D().PV_MODELS[opState.pv.model];
    var count = mdl && Number(mdl.exemplars) > 0 ? Math.floor(Number(mdl.exemplars)) : 0;
    var html = '';
    for (var i = 1; i <= count; i++) html += buildSingleExemplarHtml(i, blank, mk);
    return html;
  }

  function buildWorkingPreviewHtml(blank, showMarkers) {
    var p = opState.pv;
    var mdl = D().PV_MODELS[p.model] || {};
    var tot = computePvTotals();
    var mk = showMarkers === undefined ? opState.showMarkers : !!showMarkers;
    if (p.model === 'silvic') {
      var tab = p.silvicPreviewTab || 'anexa1';
      if (tab === 'anexa2') return buildSilvicNoticeHtml(blank, mk, p, mdl, tot);
      if (tab === 'anexa3') {
        var rHtml = '';
        for (var j = 1; j <= 4; j++) rHtml += buildSilvicRetentionHtml(j, blank, mk, p, mdl);
        return rHtml;
      }
      var sHtml = '';
      for (var s = 1; s <= 3; s++) sHtml += buildSilvicExemplarHtml(s, blank, mk, p, mdl, tot);
      return sHtml;
    }
    var count = Number(mdl.exemplars) > 0 ? Math.floor(Number(mdl.exemplars)) : 1;
    var out = '';
    for (var i = 1; i <= count; i++) out += buildSingleExemplarHtml(i, blank, mk);
    return out;
  }

  function validatePvStructured(targetPv) {
    var p = targetPv || opState.pv;
    var nullities = [];
    var formRequirements = [];
    var advisories = [];
    var isRutAnexa2 = p.model === 'rutiera' && p.rutieraAnnex === 'anexa2';
    var payInfo = getPaymentDeadlineInfo(p);
    var tot = computePvTotals();

    // 1. Nulitate expresă (OG 2/2001 art. 17) și capacitate contravențională (art. 11)
    if (!String(p.agentName || '').trim()) nullities.push('Lipsește numele/gradul agentului constatator (OG 2/2001 art. 17 — nulitate absolută).');
    if (p.personType === 'pf' && !String(p.fullName || '').trim()) nullities.push('Lipsește numele și prenumele contravenientului (OG 2/2001 art. 17 — nulitate absolută).');
    if (p.personType === 'pj' && !String(p.companyName || '').trim()) nullities.push('Lipsește denumirea persoanei juridice (OG 2/2001 art. 17 — nulitate absolută).');
    if (p.personType === 'pf' && p.citizenship === 'Română' && !String(p.cnp || '').trim()) nullities.push('Lipsește CNP-ul contravenientului (OG 2/2001 art. 17 — nulitate absolută pentru persoanele cărora li s-a atribuit CNP).');
    if (p.minorStatus === 'under14') nullities.push('STOP: Contravenientul are SUB 14 ANI — nu răspunde contravențional (OG 2/2001 art. 11 alin. 2).');
    if (!Array.isArray(p.items) || !p.items.length) nullities.push('Nu ai adăugat nicio faptă contravențională în Pasul 3 (descrierea faptei este element esențial — art. 17).');
    if (!String(p.actDate || '').trim()) nullities.push('Lipsește data săvârșirii faptei (OG 2/2001 art. 17 — nulitate absolută).');

    // 2. Cerințe obligatorii de formă, comunicare & anexe speciale
    if (!String(p.court || '').trim()) {
      formRequirements.push('Lipsește denumirea exactă a judecătoriei competente pentru plângere (OG 2/2001 art. 16 & 31–32 / OUG 195/2002 art. 118).');
    }
    if (isRutAnexa2) {
      if (!String(p.radarDevice || '').trim()) formRequirements.push('Rutieră Anexa nr. 2 (exclusiv mijloace tehnice): lipsește denumirea/seria mijlocului tehnic omologat.');
      if (!String(p.techRecordRef || '').trim()) formRequirements.push('Rutieră Anexa nr. 2: lipsește referința înregistrării tehnice (nr. imagine/clip).');
      if (!String(p.driverConfirmedBy || '').trim()) formRequirements.push('Rutieră Anexa nr. 2: completează modalitatea de confirmare a identității conducătorului auto (OUG 195/2002 art. 39).');
    }
    if (!isRutAnexa2 && p.absentOrRefuses && !p.hasWitness && !(p.hasAudioVideoProof && p.absentReason !== 'nu este de față') && !String(p.noWitnessReason || '').trim()) {
      formRequirements.push('Contravenientul refuză / lipsește și nu ai martor asistent: completează motivul obiectiv al lipsei martorului (OG 2/2001 art. 19 alin. 3).');
    }
    if (p.model === 'silvic') {
      validateSilvicRetention(p).forEach(function (e) { formRequirements.push(e); });
    }
    var catalogOffs = allOffenses();
    (p.items || []).forEach(function (it) {
      var refOff = it.offenseId && it.offenseId !== 'custom'
        ? catalogOffs.find(function (x) { return x.id === it.offenseId; })
        : null;
      var forbidWarn = !!(it.noWarning || (refOff && refOff.noWarning));
      var forbidRef = it.noWarningRef || (refOff && refOff.noWarningRef) || 'lege specială în vigoare';
      if (forbidWarn && it.mode === 'avertisment') {
        formRequirements.push('⛔ Avertismentul este INTERZIS de lege pentru „' + (it.title || it.prevArt) + '” (' + forbidRef + ') — selectează „Amendă contravențională” în Pasul 3!');
      }
      if (it.mode !== 'avertisment' && (it.halfIn15Days === false || (refOff && refOff.halfIn15Days === false))) {
        advisories.push('⛔ Fără plata a ½ din minim pentru „' + (it.title || it.prevArt) + '” — beneficiul este exclus expres de lege (ex. OUG nr. 17/2026, Legea 307/2006 art. 45 pct. V–VI).');
      }
    });

    // 3. Atenționări & verificări contextuale (neblocante)
    if (p.minorStatus === '14to18') {
      advisories.push('Minor 14–18 ani: limitele minime și maxime ale amenzii sunt reduse la jumătate (OG 2/2001 art. 11 alin. 2).');
    }
    if (payInfo.isSpecial48h) {
      advisories.push('Derogare ' + payInfo.lawRef + ': termenul de plată ½ din minim este de 48 de ore (nu 15 zile ca în OG 2/2001).');
    }
    if (tot.totalFine > 0 && !String(p.treasuryAccount || '').trim()) {
      advisories.push('Contul de plată (IBAN / Trezorerie) nu este completat — introdu-l numai după verificarea sursei oficiale (nu se deduce automat din localitate).');
    }
    if (tot.totalFine > 0 && p.paymentChannel === 'not_set') {
      advisories.push('Canalul de plată nu este selectat (ghidul de mai jos adaptează obligația predării copiei chitanței conform art. 28 alin. 2–3 OG 2/2001).');
    }
    if (p.model === 'silvic') {
      advisories.push('Anexe silvice distincte (Legea nr. 171/2010 art. 42): pentru controlul fondului forestier/operatorilor economici se folosesc separat Anexa nr. 4 (document de control) și Anexa nr. 5 (calcul puncte de penalizare operatori economici).');
    }

    return { nullities: nullities, formRequirements: formRequirements, advisories: advisories };
  }

  function validatePvNullities() {
    var v = validatePvStructured();
    return v.nullities.concat(v.formRequirements);
  }

  function renderValidationPanels(val) {
    var html = '';
    if (!val.nullities.length && !val.formRequirements.length) {
      html += '<div class="op-alert ok">✓ Toate elementele obligatorii verificate (art. 17/19 OG 2/2001 și cerințele anexei selectate) sunt completate!</div>';
    } else {
      if (val.nullities.length) {
        html += '<div class="op-val-group nullity"><b>🔴 Risc de nulitate expresă / capacitate contravențională (OG 2/2001 art. 17 & art. 11)</b><ul>' +
          val.nullities.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') +
        '</ul></div>';
      }
      if (val.formRequirements.length) {
        html += '<div class="op-val-group form"><b>🟠 Cerințe de formă, competență & anexe speciale</b><ul>' +
          val.formRequirements.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') +
        '</ul></div>';
      }
    }
    if (val.advisories.length) {
      html += '<div class="op-val-group advisory"><b>🔵 Atenționări & verificări contextuale</b><ul>' +
        val.advisories.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') +
      '</ul></div>';
    }
    return html;
  }

  /* ---------- Camera MRZ live + Scanare automată OCR-B locală ---------- */
  var camScanTimer = null;
  var camScanning = false;
  var camAttempt = 0;
  var camLastMatch = '';

  function setCamStatus(msg, kind) {
    var el = $('op-cam-status');
    if (!el) return;
    el.textContent = msg || '';
    el.className = 'op-cam-status' + (kind ? (' ' + kind) : '');
  }

  function stopCamera() {
    if (camScanTimer) { clearTimeout(camScanTimer); camScanTimer = null; }
    camScanning = false;
    camAttempt = 0;
    camLastMatch = '';
    if (cameraStream) {
      cameraStream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
      cameraStream = null;
    }
    var box = $('op-cam-box');
    if (box) box.style.display = 'none';
  }

  async function scanCurrentCameraFrame(forceAccept) {
    var vid = $('op-cam-video');
    if (!cameraStream || !vid || !vid.videoWidth) return false;
    if (camScanning) return false;
    camScanning = true;
    camAttempt++;
    try {
      setCamStatus('🔍 Scanez automat banda MRZ (încercarea ' + camAttempt + ')…', '');
      var best = await S().scanMrzFromVideo(vid, function (st, pct) {
        if (st && st !== 'recognizing text') {
          setCamStatus('⚙️ Inițializez motorul OCR-B local (' + pct + '%) — prima dată ~2–3 sec, apoi 100% offline…', '');
        }
      });
      if (!cameraStream) return false;
      if (best && best.parsed && best.parsed.valid) {
        var sig = (best.parsed.fullName || '') + '|' + (best.parsed.docSeries || '') + (best.parsed.docNumber || '');
        var okStrong = !!best.parsed.checksPassed || forceAccept || (camLastMatch && camLastMatch === sig && best.score >= 28);
        camLastMatch = sig;
        if (okStrong) {
          try { if (navigator.vibrate) navigator.vibrate(70); } catch (e) {}
          stopCamera();
          var inp = $('op-mrz-input');
          if (inp) inp.value = best.mrzText;
          applyMrzToPv(best.mrzText);
          return true;
        }
        setCamStatus('⏳ Detectat „' + best.parsed.fullName + '” — confirm cifrele de control, ține actul nemișcat…', 'ok');
      } else if (forceAccept) {
        setCamStatus('⚠ Nu am detectat clar cele 2–3 linii MRZ. Apropie puțin actul, evită reflexiile sau folosește „🖼️ Poză act”.', 'err');
      } else {
        setCamStatus('🔍 Aliniază cele 2–3 linii MRZ de jos în chenarul verde (încercarea ' + camAttempt + ')…', '');
      }
    } catch (err) {
      setCamStatus('⚠ Eroare OCR: ' + (err && err.message ? err.message : 'verifică lumina și încearcă din nou.'), 'err');
    } finally {
      camScanning = false;
    }
    return false;
  }

  function scheduleLiveScan() {
    if (!cameraStream) return;
    camScanTimer = setTimeout(async function () {
      if (!cameraStream) return;
      var done = await scanCurrentCameraFrame(false);
      if (!done && cameraStream) scheduleLiveScan();
    }, 650);
  }

  function startCamera() {
    var box = $('op-cam-box'), vid = $('op-cam-video');
    if (!box || !vid) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      uiToast('Camera live nu este disponibilă — folosește butonul „🖼️ Poză CI / Pașaport” de lângă el!', 'err');
      return;
    }
    stopCamera();
    box.style.display = 'grid';
    setCamStatus('📷 Pornesc camera și motorul OCR-B local…', '');
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      audio: false
    }).then(function (stream) {
      cameraStream = stream;
      // Încercăm autofocus continuu pe telefoanele care îl suportă
      try {
        var tr = stream.getVideoTracks()[0];
        if (tr && tr.applyConstraints) tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(function () {});
      } catch (e) {}
      vid.srcObject = stream;
      vid.play().catch(function () {});
      // Pre-încălzim worker-ul OCR-B local și pornim scanarea automată
      S().getOcrWorker(function (st, pct) {
        if (st && st !== 'recognizing text') {
          setCamStatus('⚙️ Pregătesc motorul OCR-B local (' + pct + '%) — după prima încărcare merge 100% offline…', '');
        }
      }).then(function () {
        if (cameraStream) {
          setCamStatus('✓ Scanare automată activă — aliniază zona MRZ în chenarul verde!', 'ok');
          scheduleLiveScan();
        }
      }).catch(function (err) {
        setCamStatus('⚠ ' + (err && err.message ? err.message : 'Nu am putut porni motorul OCR.'), 'err');
      });
    }).catch(function () {
      box.style.display = 'none';
      uiToast('Nu am putut accesa camera live (verifică permisiunea) — încearcă butonul „🖼️ Poză CI / Pașaport”.', 'err');
    });
  }

  async function scanMrzPhotoFile(file, targetMode) {
    if (!file || !S().scanMrzFromFile) return;
    var statusEl = targetMode === 'verify' ? $('v-mrz-out') : $('op-scan-status');
    var setMsg = function (t, cls) {
      if (!statusEl) return;
      statusEl.innerHTML = '<span class="' + (cls || '') + '">' + esc(t) + '</span>';
    };
    setMsg('⚙️ Scanez automat fotografia (100% local pe dispozitiv)…', '');
    try {
      var best = await S().scanMrzFromFile(file, function (st, pct) {
        if (st && st !== 'recognizing text') setMsg('⚙️ ' + st + ' (' + pct + '%)…', '');
      });
      if (!best || !best.parsed || !best.parsed.valid) {
        setMsg('⚠ Nu am putut citi clar zona MRZ din poză. Încearcă o fotografie mai luminoasă, fără reflexii, cu cele 2–3 linii de jos clare.', 'bad');
        uiToast('Nu am detectat zona MRZ în fotografie — încearcă o poză mai clară, de aproape.', 'err');
        return;
      }
      if (targetMode === 'verify') {
        var vinp = $('v-mrz-in');
        if (vinp) vinp.value = best.mrzText;
        var vgo = $('v-mrz-go');
        if (vgo) vgo.click();
        uiToast('🪪 MRZ extras automat din poză: ' + best.parsed.fullName, 'ok');
      } else {
        var minp = $('op-mrz-input');
        if (minp) minp.value = best.mrzText;
        applyMrzToPv(best.mrzText);
      }
    } catch (err) {
      setMsg('⚠ Eroare scanare: ' + (err && err.message ? err.message : 'încearcă din nou.'), 'bad');
    }
  }

  function applyMrzToPv(raw) {
    var best = S().extractBestMrzFromText ? S().extractBestMrzFromText(raw) : null;
    var r = (best && best.parsed && best.parsed.valid) ? best.parsed : (S().parseMRZ ? S().parseMRZ(raw) : { valid: false, error: 'Scanner indisponibil.' });
    if (!r.valid) { uiToast('⚠ ' + (r.error || 'MRZ invalid.'), 'err'); return false; }
    var p = opState.pv;
    p.personType = 'pf';
    p.fullName = r.fullName;
    p.idType = r.docType || 'C.I.';
    p.idSeries = r.docSeries || '';
    p.idNumber = r.docNumber || '';
    p.citizenship = r.citizenship || 'Română';
    p.nationality = r.nationality || 'Română';
    if (r.cnp) p.cnp = r.cnp;
    if (r.cnpInfo && r.cnpInfo.county && !p.domCounty) p.domCounty = r.cnpInfo.county;
    p.age = r.age;
    p.minorStatus = r.minorStatus || 'adult';
    var warn = r.expired ? ' ⚠️ DOCUMENT EXPIRAT (' + r.expiryDate + ')!' : '';
    if (p.minorStatus === 'under14') warn += ' ⛔ MINOR SUB 14 ANI!';
    else if (p.minorStatus === '14to18') warn += ' ⚠️ MINOR 14–18 ANI (limite amendă ½)!';
    uiToast('🪪 Date extrase local din ' + r.format + ': ' + r.fullName + (r.checksPassed ? ' (cifre control OK)' : ' (verifică cifrele MRZ)') + warn, r.expired || p.minorStatus === 'under14' ? 'err' : 'ok');
    renderOperative();
    return true;
  }

  function applyCnpToPv(raw) {
    var r = S().parseCNP ? S().parseCNP(raw) : { valid: false };
    var p = opState.pv;
    p.cnp = String(raw || '').replace(/\D/g, '').slice(0, 13);
    if (r.valid) {
      p.age = r.age;
      p.minorStatus = r.minorStatus;
      if (!p.domCounty && r.county) p.domCounty = r.county;
      if (r.minorStatus === 'under14') uiToast('⛔ ATENȚIE: CNP indică MINOR SUB 14 ANI (' + r.age + ' ani) — NU răspunde contravențional!', 'err');
      else if (r.minorStatus === '14to18') uiToast('⚠️ MINOR 14–18 ani (' + r.age + ' ani) — limitele amenzii au fost reduse automat la ½!', 'ok');
    }
    return r;
  }

  /* ---------- Randare principală #sec-operativ (5 file logice interconectate + Admin) ---------- */
  var ACT_TO_GUIDE = {
    og2: 'ch-pv-og2-complet',
    oug195: 'ch-rutier-praguri',
    l132: 'ch-rutier-praguri',
    l226: 'ch-rutier-praguri',
    l171: 'ch-silvic-sumal',
    l331: 'ch-silvic-sumal',
    l217: 'ch-violenta-opp',
    l26: 'ch-violenta-opp',
    l126: 'ch-arme-explozivi',
    l295: 'ch-arme-explozivi',
    oug105: 'ch-frontiera-schengen',
    oug194: 'ch-frontiera-schengen',
    l248: 'ch-frontiera-schengen',
    l86: 'ch-frontiera-schengen',
    l4: 'ch-jandarmerie-stadioane',
    l60: 'ch-jandarmerie-stadioane',
    l550: 'ch-jandarmerie-stadioane',
    l307: 'ch-isu-psi',
    l481: 'ch-isu-psi',
    hg537: 'ch-isu-psi',
    l254: 'ch-anp-penitenciare',
    l145: 'ch-anp-penitenciare',
    l61: 'ch-legitimare-forta',
    l218: 'ch-legitimare-forta',
    l333: 'ch-legitimare-forta'
  };

  function openGuideChapter(chapterId) {
    opState.subtab = 'proc';
    opState.procMode = 'guides';
    opState.guideCat = 'all';
    opState.guideQuery = '';
    opState.openGuideId = chapterId;
    var ch = (G().CHAPTERS || []).find(function (x) { return x.id === chapterId; });
    if (ch && Array.isArray(ch.branch) && ch.branch.length) {
      var fits = opState.guideBranch && (ch.branch.indexOf('all') >= 0 || ch.branch.indexOf(opState.guideBranch) >= 0);
      if (!fits) {
        opState.guideBranch = ch.branch.find(function (b) { return b !== 'all'; }) || 'op';
      }
    } else if (!opState.guideBranch) {
      opState.guideBranch = resolveDefaultGuideBranch();
    }
    saveUiSess();
    pushOperativeHistory();
    renderOperative();
    setTimeout(function () {
      var el = document.getElementById('op-guide-' + chapterId);
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }

  function renderOperative() {
    var host = $('operativ-root');
    if (!host) return;
    if (!isVerified()) {
      if (window.OperativeAdmin && OperativeAdmin.renderLockedShowcase) {
        OperativeAdmin.renderLockedShowcase(host);
      } else {
        host.innerHTML =
          '<div class="op-lock-box">' +
            '<h3>🛡️ Modul Operativ restricționat</h3>' +
            '<p class="hint">Această secțiune este destinată personalului verificat (MAI / ANP / structuri).</p>' +
          '</div>';
      }
      return;
    }

    var pvCount = opState.pv.items.length;
    var draftsCount = (window.OperativeActivity && OperativeActivity.loadDrafts) ? OperativeActivity.loadDrafts().filter(function (d) { return d.status !== 'finalizat'; }).length : 0;
    var pvBadgeCnt = pvCount || draftsCount;
    var acc = loadAccess() || {};
    var isAdm = !!(window.OperativeAdmin && OperativeAdmin.isAdmin && OperativeAdmin.isAdmin());
    var admAlerts = (isAdm && OperativeAdmin.adminAlerts) ? OperativeAdmin.adminAlerts() : 0;
    if (!isAdm && opState.subtab === 'admin') opState.subtab = 'leg';
    saveUiSess();

    var guideHidden = window.OperativeActivity && OperativeActivity.isGuideHidden && OperativeActivity.isGuideHidden();
    var showBranchFilter = opState.subtab === 'leg' || (opState.subtab === 'proc' && opState.procMode === 'checklist');
    var branchHtml = showBranchFilter ? '<div class="op-branch-bar op-branch-context">' +
      '<label for="op-branch-sel"><b>' + (opState.subtab === 'leg' ? 'Filtrează legislația după structură' : 'Filtrează checklist-urile după structură') + '</b>' +
      '<select id="op-branch-sel">' +
        D().BRANCHES.map(function (b) { return '<option value="' + b.id + '"' + (b.id === opState.branch ? ' selected' : '') + '>' + b.icon + ' ' + esc(b.name) + '</option>'; }).join('') +
      '</select></label>' +
    '</div>' : '';

    var currentSubtabName = ({ leg: 'Legislație', pv: 'Proces-Verbal', proc: 'Ghid & proceduri', verify: 'Verificări', access: 'Acces', admin: 'Administrare' })[opState.subtab] || 'Modul Operativ';
    var currentDetailName = opState.subtab === 'proc' ? ({ guides: 'Ghiduri', procedures: 'Proceduri cap-coadă', checklist: 'Checklist-uri', quiz: 'Reinstruire' })[opState.procMode] : (opState.subtab === 'pv' ? ({ wizard: 'Generator PV', tipizate: 'Exemple & ciorne', activity: 'Activitate' })[opState.pvView] : '');
    var contextHtml = '<div class="op-context" aria-label="Poziția curentă în Modulul Operativ">' +
      '<div class="op-breadcrumb"><span>Operativ</span><span class="op-crumb-sep">›</span><strong>' + esc(currentSubtabName) + '</strong>' +
      (currentDetailName ? '<span class="op-crumb-sep">›</span><span aria-current="page">' + esc(currentDetailName) + '</span>' : '') + '</div>' +
      '<div class="op-context-meta"><span class="op-offline-pill" title="Conținut disponibil offline">✓ Offline · ' + allOffenses().length + ' articole · ' + (G().FIELD_PROCEDURES.length || 11) + ' proceduri</span>' +
      (guideHidden ? '<button type="button" class="mini-btn" id="op-qg-show">📖 Ajutor</button>' : '') + '</div>' +
    '</div>';

    var guideHtml = (opState.subtab === 'leg' && window.OperativeActivity && OperativeActivity.renderQuickGuideBanner) ? OperativeActivity.renderQuickGuideBanner() : '';

    var subtabsHtml = '<div class="cs-tabs op-subtabs">' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'leg' ? ' on' : '') + '" data-st="leg">⚖️ Legislație</button>' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'pv' ? ' on' : '') + '" data-st="pv">📝 Proces-Verbal' + (pvBadgeCnt ? (' <b class="op-pill-cnt">' + pvBadgeCnt + '</b>') : '') + '</button>' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'proc' ? ' on' : '') + '" data-st="proc">🎓 Ghid & Proceduri</button>' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'verify' ? ' on' : '') + '" data-st="verify">🌐 Verificări</button>' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'access' ? ' on' : '') + '" data-st="access">🔐 Acces</button>' +
      (isAdm ? ('<button type="button" class="cs-tab' + (opState.subtab === 'admin' ? ' on' : '') + '" data-st="admin">👑 Admin' + (admAlerts ? (' <b class="op-nav-alert">' + admAlerts + '</b>') : '') + '</button>') : '') +
    '</div>';

    var bodyHtml = '';
    if (opState.subtab === 'leg') bodyHtml = renderLegTab();
    else if (opState.subtab === 'pv') bodyHtml = renderPvSection(pvCount, draftsCount);
    else if (opState.subtab === 'proc') bodyHtml = renderProcTab();
    else if (opState.subtab === 'verify') bodyHtml = renderVerifyTab();
    else if (opState.subtab === 'admin' && isAdm) bodyHtml = OperativeAdmin.renderAdminTabHtml();
    else bodyHtml = renderAccessTab(acc);

    host.innerHTML = contextHtml + subtabsHtml + branchHtml + guideHtml + '<div class="op-body">' + bodyHtml + '</div>';
    bindOperativeEvents(host);
    if (opState.subtab === 'admin' && isAdm && OperativeAdmin.loadAdminData) {
      OperativeAdmin.loadAdminData();
    }
  }

  function renderPvSection(pvCount, draftsCount) {
    var v = opState.pvView || 'wizard';
    var innerNav =
      '<div class="op-inner-seg">' +
        '<div class="seg">' +
          '<button type="button" class="' + (v === 'wizard' ? 'on' : '') + '" data-pv-view="wizard">✍️ Wizard PV' + (pvCount ? (' (' + pvCount + ')') : '') + '</button>' +
          '<button type="button" class="' + (v === 'tipizate' ? 'on' : '') + '" data-pv-view="tipizate">📑 Exemple & ciorne</button>' +
          '<button type="button" class="' + (v === 'activity' ? 'on' : '') + '" data-pv-view="activity">📊 PV în lucru & Activitate' + (draftsCount ? (' (' + draftsCount + ')') : '') + '</button>' +
        '</div>' +
        '<div class="row wrap-row" style="gap:6px">' +
          '<button type="button" class="mini-btn" id="pv-goto-leg" title="Caută și adaugă fapte din Legislație">⚖️ + Faptă din Legislație</button>' +
          '<button type="button" class="mini-btn" id="pv-goto-og2" title="Deschide ghidul anti-nulitate OG 2/2001">🎓 Ghid OG 2/2001</button>' +
        '</div>' +
      '</div>';

    if (v === 'tipizate' && window.OperativeActivity) return innerNav + OperativeActivity.renderTipizateTabHtml();
    if (v === 'activity' && window.OperativeActivity) return innerNav + OperativeActivity.renderActivityTabHtml();
    return innerNav + renderPvTab();
  }

  function normRo(s) {
    return String(s || '').toLowerCase()
      .replace(/[ăâ]/g, 'a').replace(/î/g, 'i').replace(/[șş]/g, 's').replace(/[țţ]/g, 't');
  }
  function highlightText(rawText, query) {
    var safe = esc(rawText);
    var terms = String(query || '').trim().split(/\s+/).filter(function (w) { return w.length >= 2; });
    if (!terms.length) return safe;
    terms.forEach(function (t) {
      try {
        var pat = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          .replace(/[aăâ]/gi, '[aăâAĂÂ]').replace(/[iî]/gi, '[iîIÎ]')
          .replace(/[sșş]/gi, '[sșşSȘŞ]').replace(/[tțţ]/gi, '[tțţTȚŢ]');
        safe = safe.replace(new RegExp('(' + pat + ')', 'gi'), '<mark class="op-hl">$1</mark>');
      } catch (e) {}
    });
    return safe;
  }

  function smartExcerpt(o, query) {
    var full = (o.legalSummary || o.classification || '');
    var guide = o.fieldGuide || '';
    var q = normRo(String(query || '').trim()).split(/\s+/).filter(function (w) { return w.length >= 2; })[0] || '';
    if (q) {
      var idxFull = normRo(full).indexOf(q);
      if (idxFull >= 0) {
        var s0 = Math.max(0, idxFull - 55);
        return (s0 > 0 ? '…' : '') + full.slice(s0, s0 + 185) + (s0 + 185 < full.length ? '…' : '');
      }
      var idxGuide = normRo(guide).indexOf(q);
      if (idxGuide >= 0) {
        var g0 = Math.max(0, idxGuide - 45);
        return '🧭 Ghid teren: ' + (g0 > 0 ? '…' : '') + guide.slice(g0, g0 + 175) + (g0 + 175 < guide.length ? '…' : '');
      }
    }
    return full.slice(0, 175) + (full.length > 175 ? '…' : '');
  }
  function matchLawText(hay, q) {
    if (window.OperativeLaws && typeof OperativeLaws.matchesQuery === 'function') {
      return OperativeLaws.matchesQuery(hay, q);
    }
    var terms = normRo(q).trim().split(/\s+/).filter(Boolean);
    var h = normRo(hay);
    return terms.every(function (w) { return h.indexOf(w) >= 0; });
  }
  function renderLegTab() {
    var favs = loadFavs();
    var all = allOffenses();
    var qRaw = opState.query.trim();
    var hasQuery = qRaw.length > 0;
    var acts = (window.OperativeLaws && OperativeLaws.ACTS) ? OperativeLaws.ACTS : [];
    var actMap = {};
    acts.forEach(function (a) { actMap[a.id] = a; });

    function offenseHaystack(o) {
      var act = o.actId ? actMap[o.actId] : null;
      return [
        o.title, o.law, o.prevArt, o.sancArt, o.classification,
        o.legalSummary, o.fieldGuide, o.competenceConst, o.competenceApply,
        o.minorRule, o.complementary, o.retainsDoc, o.pvDescTemplate, o.source, o.keywords,
        act ? (act.code + ' ' + act.title + ' ' + act.summary) : ''
      ].join(' ');
    }

    var textMatchedAll = hasQuery
      ? all.filter(function (o) { return matchLawText(offenseHaystack(o), qRaw); })
      : all;

    function matchesCat(o, catId) {
      if (!catId || catId === 'all') return true;
      if (catId === 'penal') return !!o.isCrimeAlert || o.cat === 'penal';
      return o.cat === catId;
    }

    var baseFiltered = textMatchedAll.filter(function (o) {
      if (opState.branch !== 'all' && o.branch && o.branch.indexOf(opState.branch) < 0) return false;
      if (!matchesCat(o, opState.catFilter)) return false;
      if (opState.actFilter !== 'all' && o.actId !== opState.actFilter) return false;
      if (opState.favOnly && !favs[o.id]) return false;
      return true;
    });

    function matchesNature(o, nf) {
      if (!nf || nf === 'all') return true;
      if (nf === 'penal') return !!o.isCrimeAlert;
      if (nf === 'procedura') return !!o.isGuideNote;
      if (nf === 'contraventie') return !o.isCrimeAlert && !o.isGuideNote;
      return true;
    }

    var list = baseFiltered.filter(function (o) { return matchesNature(o, opState.natureFilter); });

    var hiddenByFilterCount = hasQuery ? Math.max(0, textMatchedAll.length - list.length) : 0;
    var matchedActs = (hasQuery && window.OperativeLaws && OperativeLaws.searchActs)
      ? OperativeLaws.searchActs(qRaw)
      : [];

    var cats = (window.OperativeLaws && OperativeLaws.CATEGORIES) ? OperativeLaws.CATEGORIES : [];

    var catChips = cats.length ? ('<div class="op-cat-chips">' + cats.map(function (c) {
      var cnt = c.id === 'all' ? all.length : all.filter(function (o) { return matchesCat(o, c.id); }).length;
      return '<button type="button" class="op-cat-chip' + (opState.catFilter === c.id ? ' on' : '') + '" data-cat-f="' + c.id + '">' +
        c.icon + ' ' + esc(c.name) + ' <small>' + cnt + '</small></button>';
    }).join('') + '</div>') : '';

    var cntContra = baseFiltered.filter(function (o) { return !o.isCrimeAlert && !o.isGuideNote; }).length;
    var cntPenal = baseFiltered.filter(function (o) { return !!o.isCrimeAlert; }).length;
    var cntProc = baseFiltered.filter(function (o) { return !!o.isGuideNote; }).length;
    var natureBar = '<div class="op-nature-bar" role="group" aria-label="Filtrează după natura sancțiunii">' +
      '<button type="button" class="op-nature-pill' + (opState.natureFilter === 'all' ? ' on' : '') + '" data-nature-f="all">📋 Toate <small>' + baseFiltered.length + '</small></button>' +
      '<button type="button" class="op-nature-pill contra' + (opState.natureFilter === 'contraventie' ? ' on' : '') + '" data-nature-f="contraventie">⚖️ Contravenții <small>' + cntContra + '</small></button>' +
      '<button type="button" class="op-nature-pill penal' + (opState.natureFilter === 'penal' ? ' on' : '') + '" data-nature-f="penal">⛔ Infracțiuni (Penal) <small>' + cntPenal + '</small></button>' +
      '<button type="button" class="op-nature-pill proc' + (opState.natureFilter === 'procedura' ? ' on' : '') + '" data-nature-f="procedura">📖 Reguli procedură <small>' + cntProc + '</small></button>' +
    '</div>';

    var actSel = acts.length ? (
      '<select id="op-act-filter" class="op-act-sel" aria-label="Filtrează după act normativ">' +
        '<option value="all">📘 Toate actele normative (' + acts.length + ' legi)</option>' +
        acts.map(function (a) {
          return '<option value="' + a.id + '"' + (opState.actFilter === a.id ? ' selected' : '') + '>' + a.icon + ' ' + esc(a.code) + ' — ' + esc(a.title) + '</option>';
        }).join('') +
      '</select>'
    ) : '';

    var activeActObj = opState.actFilter !== 'all' ? actMap[opState.actFilter] : null;
    var actGuideId = activeActObj && ACT_TO_GUIDE[activeActObj.id];
    var actInfoBanner = activeActObj
      ? '<div class="op-act-banner"><div><b>' + activeActObj.icon + ' ' + esc(activeActObj.code) + ' — ' + esc(activeActObj.title) + '</b><p>' + esc(activeActObj.summary) + '</p></div><div class="row wrap-row" style="gap:6px">' + (actGuideId ? '<button type="button" class="mini-btn primary" data-open-guide="' + esc(actGuideId) + '">🎓 Vezi Ghidul</button>' : '') + '<a class="mini-btn" href="' + esc(activeActObj.url) + '" target="_blank" rel="noopener" style="text-decoration:none;white-space:nowrap">Text oficial just.ro ↗</a></div></div>'
      : '';

    var matchedActsHtml = matchedActs.length ? (
      '<div class="op-matched-acts">' +
        '<div class="op-matched-acts-h">📘 Acte normative găsite pentru „' + esc(qRaw) + '” (' + matchedActs.length + ')</div>' +
        '<div class="op-matched-acts-grid">' +
          matchedActs.map(function (a) {
            var artCnt = all.filter(function (o) { return o.actId === a.id; }).length;
            var gid = ACT_TO_GUIDE[a.id];
            return '<div class="op-mact-card">' +
              '<div><b>' + a.icon + ' ' + highlightText(a.code + ' — ' + a.title, qRaw) + '</b>' +
              '<p>' + highlightText(a.summary, qRaw) + '</p></div>' +
              '<div class="row wrap-row" style="gap:6px;margin-top:6px">' +
                '<button type="button" class="mini-btn primary" data-pick-act="' + esc(a.id) + '">🔎 Vezi articolele (' + artCnt + ')</button>' +
                (gid ? '<button type="button" class="mini-btn" data-open-guide="' + esc(gid) + '">🎓 Ghid</button>' : '') +
                '<a class="mini-btn" href="' + esc(a.url) + '" target="_blank" rel="noopener" style="text-decoration:none">just.ro ↗</a>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>'
    ) : '';

    var hiddenWarnHtml = hiddenByFilterCount > 0
      ? '<div class="op-alert warn" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">' +
          '<span>ℹ️ Mai există încă <b>' + hiddenByFilterCount + '</b> ' + (hiddenByFilterCount === 1 ? 'articol potrivit' : 'articole potrivite') + ' pentru „' + esc(qRaw) + '” în alte arme/categorii.</span>' +
          '<button type="button" class="mini-btn primary" id="op-show-all-matches">Arată toate rezultatele (' + textMatchedAll.length + ')</button>' +
        '</div>'
      : '';

    var pvVal = Number(opState.pointValue) || 216.25;
    var cards = list.length ? list.map(function (o) {
      var minL = o.pointsMin ? Math.round(o.pointsMin * pvVal) : (o.minLei || 0);
      var maxL = o.pointsMax ? Math.round(o.pointsMax * pvVal) : (o.maxLei || 0);
      var is48h = Number(o.paymentDeadlineHours) === 48 || /legea\s*(?:nr\.?\s*)?4\/2008/i.test(String(o.law || '')) || (/254\/2013/i.test(String(o.law || '')) && !o.isCrimeAlert);
      var halfLabel = is48h ? '48 de ore' : '15 zile';
      var halfDisabled = o.halfIn15Days === false;
      var fineTxt = o.isCrimeAlert
        ? '⛔ INFRACȚIUNE (sesizare penală — NU PV contravențional)'
        : (o.isGuideNote
          ? '📖 GHID PROCEDURAL · OG 2/2001 / CONTROL'
          : (o.pointsMin ? (o.pointsMin + '–' + o.pointsMax + ' pct. (' + minL + '–' + maxL + ' lei)') : (minL + '–' + maxL + ' lei')) +
            (halfDisabled ? ' · ⛔ Fără ½ în 15 zile' : (minL > 0 ? (' · ½ în ' + halfLabel + ': ' + Math.round(minL / 2) + ' lei') : '')) +
            (o.penalPoints ? (' · ' + o.penalPoints + ' pct. pen.') : ''));
      var inPv = opState.pv.items.some(function (x) { return x.offenseId === o.id; });
      var cardCls = o.isCrimeAlert ? ' crime' : (o.isGuideNote ? ' guide' : (inPv ? ' in-pv' : ''));
      var gid = o.actId ? ACT_TO_GUIDE[o.actId] : null;
      var restrictionPills =
        (o.noWarning ? ' <span class="op-st-pill op-pill-warn" title="' + esc(o.noWarningRef || 'Avertisment interzis de lege') + '">⛔ Fără avertisment</span>' : '') +
        (!o.isCrimeAlert && !o.isGuideNote && halfDisabled ? ' <span class="op-st-pill op-pill-warn" title="Plata a ½ din minim este exclusă de lege">⛔ Fără ½</span>' : '') +
        (!o.isCrimeAlert && !o.isGuideNote && is48h ? ' <span class="op-st-pill op-pill-48h" title="Termen special de plată 48 de ore">⏱️ 48 ore</span>' : '');
      return '<article class="op-off-card' + cardCls + '">' +
        '<div class="op-off-top">' +
          '<div class="op-off-click" data-open-art="' + esc(o.id) + '" title="Apasă pentru fișa completă a articolului și ghidul de teren">' +
            '<span class="op-law-tag">' + highlightText(o.law + ' · ' + o.prevArt, opState.query) + '</span>' +
            (inPv ? ' <span class="op-st-pill approved">✓ În PV</span>' : '') +
            restrictionPills +
            '<h4>' + highlightText(o.title, opState.query) + '</h4>' +
            '<p class="op-off-excerpt">' + highlightText(smartExcerpt(o, opState.query), opState.query) + '</p>' +
          '</div>' +
          '<button type="button" class="mini-btn op-fav-btn' + (favs[o.id] ? ' on' : '') + '" data-fav="' + o.id + '" title="Salvează la favorite">' + (favs[o.id] ? '★' : '☆') + '</button>' +
        '</div>' +
        '<div class="op-off-fine">' + esc(fineTxt) + '</div>' +
        '<div class="op-off-actions">' +
          '<button type="button" class="mini-btn" data-open-art="' + esc(o.id) + '">📖 Fișă & Ghid teren</button>' +
          (o.isCrimeAlert
            ? '<button type="button" class="mini-btn danger" data-goto-tipizate="1">📑 Vezi PV Flagrant (Tipizate)</button>'
            : (o.isGuideNote
              ? ''
              : (inPv
                ? '<button type="button" class="mini-btn primary" data-open-wiz-only="1">📝 Vezi în Wizard</button>' +
                  '<button type="button" class="mini-btn danger" data-rm-pv="' + o.id + '" title="Scoate această faptă din PV">✕ Scoate din PV</button>'
                : '<button type="button" class="mini-btn primary" data-add-pv="' + o.id + '">+ Adaugă în PV</button>' +
                  '<button type="button" class="mini-btn" data-add-open="' + o.id + '">📝 În Wizard</button>'))) +
          (gid ? ('<button type="button" class="mini-btn" data-open-guide="' + esc(gid) + '">🎓 Ghid</button>') : '') +
          '<a class="mini-btn" href="' + esc(o.lawUrl) + '" target="_blank" rel="noopener" style="text-decoration:none">just.ro ↗</a>' +
        '</div>' +
      '</article>';
    }).join('') : '<div class="op-wiz-card"><p class="hint" style="margin:0">Nicio faptă găsită pentru filtrul curent. Încearcă alt cuvânt-cheie sau apasă <b>Resetează filtrele</b>.</p><button type="button" class="mini-btn primary" id="op-reset-filters">↻ Resetează filtrele</button></div>';

    return '<div class="op-search-bar">' +
      '<input type="search" id="op-search" value="' + esc(opState.query) + '" placeholder="🔎 Caută ORICE cuvânt din legi/articole (ex. exploziv, lemnos, SUMAL, arme, OPP, viteză, centură, art 17, 112, ANP, ISU)…" />' +
      actSel +
      '<button type="button" class="mini-btn' + (opState.favOnly ? ' primary' : '') + '" id="op-fav-toggle">★ Favorite</button>' +
      (opState.pv.items.length ? '<button type="button" class="mini-btn primary" id="op-go-pv">📝 PV în lucru (' + opState.pv.items.length + ') →</button>' : '') +
    '</div>' +
    catChips +
    natureBar +
    actInfoBanner +
    matchedActsHtml +
    hiddenWarnHtml +
    '<div class="op-leg-count">Afișate <b>' + list.length + '</b> din ' + all.length + ' articole (' + acts.length + ' acte normative · ' + cntContra + ' contravenții, ' + cntPenal + ' infracțiuni) · apasă pe orice card pentru textul legii și ghidul de teren.</div>' +
    '<div class="op-off-list">' + cards + '</div>';
  }


  function renderPvProcedureGuide(p, mdl) {
    var hasFine = (p.items || []).some(function (it) { return it.mode !== 'avertisment'; });
    var traffic = !!(mdl && mdl.id === 'rutiera');
    var isRutAnexa2 = traffic && p.rutieraAnnex === 'anexa2';
    var payInfo = getPaymentDeadlineInfo(p);
    var html = '<section class="pv-procedure-guide" aria-labelledby="pv-procedure-guide-title">' +
      '<h4 id="pv-procedure-guide-title">🧭 Ghid procedural adaptat datelor introduse</h4>' +
      '<p class="hint">Explicațiile de mai jos sunt ajutor de lucru, nu înlocuiesc formularul oficial, legea specială sau verificarea competenței. Câmpurile precompletate rămân editabile.</p>';
    if (isRutAnexa2) {
      html += '<div class="pv-guide-item"><b>Constatare exclusiv cu mijloace tehnice (Ordin MAI 125/2018 — Anexa nr. 2)</b><p>Nu include rubrici de prezență/semnare pe loc, martor asistent pe loc sau chitanță pe loc. Verifică identificarea conducătorului auto (art. 39 OUG 195/2002), referința înregistrării tehnice și comunicarea în cel mult 2 luni de la încheiere (OG 2/2001 art. 25 alin. 1²).</p></div>';
    } else if (p.absentOrRefuses) {
      if (p.absentReason === 'nu este de față') {
        html += '<div class="pv-guide-item"><b>Contravenientul nu este de față</b><p>Consemnează exact absența. Excepția audio-video din OG 2/2001 art. 19 alin. (4) nu înlocuiește martorul pentru simpla absență; aplică art. 19 alin. (1)–(3), inclusiv motivarea lipsei martorului, dacă este cazul.</p></div>';
      } else if (p.hasAudioVideoProof) {
        html += '<div class="pv-guide-item"><b>Refuz / imposibilitate de semnare înregistrată audio-video</b><p>Consemnează împrejurarea și faptul înregistrării. În condițiile art. 19 alin. (4) OG 2/2001, nu mai este necesară confirmarea martorului pentru refuzul/imposibilitatea de semnare.</p></div>';
      } else {
        html += '<div class="pv-guide-item"><b>Refuz / imposibilitate de semnare fără înregistrare audio-video</b><p>Consemnează împrejurarea și urmează procedura martorului asistent potrivit OG 2/2001 art. 19 alin. (1)–(3).</p></div>';
      }
      html += '<div class="pv-guide-item"><b>Comunicarea PV</b><p>Dacă persoana nu este prezentă sau refuză semnarea, verifică termenul legal de comunicare și modalitatea aplicabilă: OG 2/2001 art. 26–27. Nu confunda data întocmirii cu data comunicării.</p></div>';
    } else {
      html += '<div class="pv-guide-item"><b>Contravenient prezent și semnează</b><p>Copia PV și înștiințarea de plată, atunci când se aplică sancțiunea și sunt incidente, se înmânează persoanei, cu mențiunea și semnătura de primire — OG 2/2001 art. 26 alin. (1).</p></div>';
    }
    if (hasFine || payInfo.isSpecial48h) {
      html += '<div class="pv-guide-item"><b>Canalul de plată</b><label class="pv-guide-select">Selectează modalitatea avută în vedere <select data-pv="paymentChannel"><option value="not_set"' + (p.paymentChannel === 'not_set' ? ' selected' : '') + '>Nu este stabilită încă</option><option value="non_electronic"' + (p.paymentChannel === 'non_electronic' ? ' selected' : '') + '>Numerar / ghișeu / altă plată cu chitanță</option><option value="electronic"' + (p.paymentChannel === 'electronic' ? ' selected' : '') + '>Sistem electronic de plată prevăzut de lege</option></select></label>' + (p.paymentChannel === 'electronic' ? '<p><b>Plată electronică selectată:</b> dovada emisă de sistem trebuie să indice data și ora; nu se cere predarea copiei către agent/organ, în condițiile OG 2/2001 art. 28 alin. (3). Câmpurile pentru depunerea copiei chitanței sunt ascunse.</p>' : (p.paymentChannel === 'non_electronic' ? '<p><b>Plată cu chitanță selectată:</b> copia chitanței se predă agentului constatator sau se transmite poștal/electronic organului din care face parte, potrivit OG 2/2001 art. 28 alin. (2). Destinația sugerată este unitatea agentului, dar poate fi modificată.</p>' : '<p>Dacă plata se face printr-un canal care generează chitanță, copia se predă agentului constatator sau se transmite organului din care face parte. Pentru plata electronică prin sistemele prevăzute de lege, dovada cu data și ora înlătură obligația predării copiei (art. 28 alin. (2)–(3)).</p>')) + '</div>';
      html += '<div class="pv-guide-item"><b>Plata amenzii și dovada plății (' + esc(payInfo.shortLabel) + ')</b>' +
        (payInfo.isSpecial48h
          ? '<p><b>⚠️ DEROGARE LEGEA NR. 4/2008:</b> pentru contravențiile prevăzute de Legea nr. 4/2008 (competiții sportive), termenul special de plată a jumătate din minimul amenzii este de <b>48 de ore</b> (nu termenul general de 15 zile din OG 2/2001)! Verifică întotdeauna încadrarea exactă a faptei.</p>'
          : '<p>Termenul de 15 zile pentru plata redusă se raportează la data înmânării/comunicării, nu la data la care ai început completarea PV. Verifică dacă legea specială permite plata a jumătate din minim sau prevede o derogare (OG 2/2001 art. 28 alin. (1) și (1¹)).</p>') +
        '<p>Canalele de plată și bugetul beneficiar se stabilesc potrivit OG 2/2001 art. 28 alin. (2) și normelor speciale. Nu introduce un IBAN dedus din județ/localitate: folosește numai contul oficial verificat pentru bugetul corect.</p></div>';
      if (p.personType === 'pf' && p.domCity && p.domCounty) {
        html += '<div class="pv-guide-item"><b>Destinația bugetară — persoană fizică</b><p>Ai introdus domiciliul în ' + esc(p.domCity) + ', județul ' + esc(p.domCounty) + '. Pentru persoana fizică cu domiciliul în România, verifică bugetul local al unității/subdiviziunii administrativ-teritoriale de domiciliu (Legea 203/2018 art. 8 alin. (4)). Această informație nu identifică singură IBAN-ul; contul trebuie verificat separat.</p></div>';
      } else if (p.personType === 'pf') {
        html += '<div class="pv-guide-item"><b>Destinația bugetară</b><p>Completează și verifică domiciliul contravenientului înainte de stabilirea bugetului beneficiar. Nu deducem contul de plată din locul faptei sau din unitatea agentului.</p></div>';
      } else {
        html += '<div class="pv-guide-item"><b>Persoană juridică</b><p>Verifică sediul și regimul bugetar aplicabil persoanei juridice potrivit legii speciale. Nu reutiliza automat regula domiciliului persoanei fizice și nu completa un IBAN presupus.</p></div>';
      }
    }
    if (mdl && mdl.id === 'silvic') {
      var sSum = getSilvicDocumentSummary(p, computePvTotals());
      html += '<div class="pv-guide-item"><b>Separarea anexelor silvice (Legea nr. 171/2010 — ID 293248)</b><p>Anexa nr. 1 (PV principal — <b>' + sSum.anexa1Copies + ' exemplare</b>, fără inventar inline) · Anexa nr. 2 (Înștiințare de plată distinctă cu conturi separate pentru amendă și despăgubiri) · Anexa nr. 3 (PV distinct de reținere/custodie/confiscare — <b>4 exemplare</b>, cu clasificare manuală 6.1 vs 6.2 și termen de probare de cel mult 3 zile calendaristice).</p></div>';
    }
    if (traffic) {
      html += '<div class="pv-guide-item"><b>Plângere contravențională — regim rutier</b><label class="pv-guide-select">Baza teritorială aleasă <select data-pv="courtBasis"><option value="fapta"' + (p.courtBasis === 'fapta' ? ' selected' : '') + '>Judecătoria de la locul constatării faptei</option><option value="domiciliu"' + (p.courtBasis === 'domiciliu' ? ' selected' : '') + '>Judecătoria de la domiciliul / sediul contravenientului</option></select></label><p>Termenul este de 15 zile de la comunicare. Potrivit OUG 195/2002 art. 118 alin. (1), sunt prevăzute ambele opțiuni. ' + (p.courtBasis === 'domiciliu' ? ('Datele de domiciliu/sediu introduse: ' + esc([p.domCity, p.domCounty].filter(Boolean).join(', ') || 'necompletate') + '.') : ('Locul faptei introdus: ' + esc(p.actPlace || 'necompletat') + '.')) + ' Verifică denumirea exactă a judecătoriei în nomenclatorul oficial; nu o deducem doar din județ.</p><label class="pv-guide-select">Denumirea exactă a judecătoriei (editabilă) <input type="text" data-pv="court" value="' + esc(p.court) + '" placeholder="Completează după verificarea competenței" /></label><p>Dacă plângerea este înregistrată, dovada înregistrării se transmite unității de poliție din care face parte agentul constatator, potrivit art. 118 alin. (3).</p></div>';
    } else {
      html += '<div class="pv-guide-item"><b>Plângere contravențională — regim general</b><p>Termenul general este de 15 zile de la înmânare/comunicare; competența teritorială se verifică potrivit OG 2/2001 art. 31–32 și oricărei norme speciale aplicabile faptei. Locul faptei introdus: ' + esc(p.actPlace || 'necompletat') + '. Completează denumirea instanței numai după verificarea competenței.</p><label class="pv-guide-select">Denumirea exactă a judecătoriei (editabilă) <input type="text" data-pv="court" value="' + esc(p.court) + '" placeholder="Completează după verificarea competenței" /></label></div>';
    }
    if (!isRutAnexa2 && p.hasComplementary && (p.retPermis || p.retTalon || p.retPlacute || p.dovadaSeries || p.dovadaNumber)) {
      html += '<div class="pv-guide-item"><b>Măsuri tehnico-administrative / documente reținute</b><p>Verifică separat documentele efectiv reținute, temeiul, dovada înlocuitoare și mențiunea privind dreptul de circulație. Durata și regimul nu se completează prin presupunere; se verifică pentru fapta și măsura concretă.</p></div>';
    }
    if (p.hasConfiscation) {
      html += '<div class="pv-guide-item"><b>Bunuri ridicate / confiscate</b><p>Verifică dacă este necesar un proces-verbal distinct de ridicare, inventariere, predare sau dare în custodie și cui se predau bunurile. Formularul și numărul de exemplare sunt specifice actului normativ și structurii; nu le deducem dintr-un model generic.</p></div>';
    }
    html += '<div class="pv-guide-foot"><b>Distribuția exemplarelor și anexelor:</b> se confirmă oficial numai după verificarea facsimilului curent și a regulilor instituționale de circulație/arhivare pentru formularul respectiv.</div></section>';
    return html;
  }

  /* ---------- Sub-fila 2: Wizard PV (selectare explicită, date condiționale, validare, autosalvare locală) ---------- */
  function renderPvTab() {
    var p = opState.pv;
    var mdl = D().PV_MODELS[p.model] || {};
    var formVerifiedCurrent = !!(mdl && mdl.formVerifiedCurrent === true && mdl.formSourceUrl && mdl.formVerifiedAt && Number(mdl.exemplars) > 0);
    var tot = computePvTotals();
    var payInfo = getPaymentDeadlineInfo(p);
    var isRutAnexa2 = p.model === 'rutiera' && p.rutieraAnnex === 'anexa2';
    var steps = [
      [1, '1. Model & Agent'],
      [2, '2. Contravenient / CI'],
      [3, '3. Fapte & Sumă (' + p.items.length + ')'],
      [4, '4. Înainte de semnare'],
      [5, '5. Ciornă & Document']
    ];
    var autosaveBadgeTxt = pvAutosaveAt
      ? ('✓ Salvat automat local (' + String(new Date(pvAutosaveAt).getHours()).padStart(2, '0') + ':' + String(new Date(pvAutosaveAt).getMinutes()).padStart(2, '0') + ')')
      : 'Autosalvare locală activă (zero cloud)';
    var nav = '<div class="op-wiz-steps">' +
      steps.map(function (st) {
        return '<button type="button" class="op-step-btn' + (opState.pvStep === st[0] ? ' on' : '') + '" data-pv-step="' + st[0] + '"' + (!p.model && st[0] > 1 ? ' disabled' : '') + '>' + esc(st[1]) + '</button>';
      }).join('') +
      '<button type="button" class="mini-btn primary" id="pv-new-btn" title="Începe un Proces-Verbal nou (cu opțiunea de a salva sau șterge PV-ul curent)">➕ PV nou</button>' +
      '<button type="button" class="mini-btn" id="pv-quick-blank"' + (!p.model ? ' disabled title="Alege mai întâi modelul PV"' : ' title="Deschide ciorna goală (necompletată)"') + '>⬜ Ciornă albă</button>' +
      '<button type="button" class="mini-btn danger" id="pv-wipe-pii" title="Șterge toate datele personale ale contravenientului și autosalvarea locală">🗑️ Curăță date</button>' +
      '<span id="op-pv-autosave-badge" class="op-autosave-pill" title="Ciorna se salvează automat doar pe acest dispozitiv, fără sincronizare cloud">' + esc(autosaveBadgeTxt) + '</span>' +
    '</div>' +
    (pvAutosaveRestored ? '<div class="op-alert ok" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px"><span>💾 Ciorna de lucru din sesiunea anterioară a fost restaurată automat local.</span><button type="button" class="mini-btn" id="pv-dismiss-restored">✓ OK</button></div>' : '');

    var body = '';
    if (!p.model) {
      body = '<div class="op-wiz-card"><h3>Pas 1 · Alege structura și formularul</h3><p class="hint">Nu selectăm automat o armă sau o structură. Alege explicit contextul pentru care întocmești documentul.</p><label class="full">Armă / structură și tipul de document<select data-pv="model"><option value="">— Selectează —</option>' + Object.keys(D().PV_MODELS).map(function (k) { return '<option value="' + esc(k) + '">' + esc(D().PV_MODELS[k].name) + '</option>'; }).join('') + '</select></label><p class="hint">Alegerea stabilește câmpurile specifice (ex. Ordin MAI 125/2018 Anexa 1/2, Silvic Anexele 1/2/3, Jandarmerie termen 48h). Tipărirea oficială se activează numai după verificarea facsimilului actual.</p></div>';
    } else if (opState.pvStep === 1) {
      var extraLinksHtml = (mdl.extraSourceUrls || []).map(function (u) {
        return '<a href="' + esc(u.url) + '" target="_blank" rel="noopener">' + esc(u.label) + ' ↗</a>';
      }).join(' · ');
      var rutAnnexPicker = p.model === 'rutiera'
        ? '<div class="op-spec-form full" style="grid-column:1/-1;margin:4px 0">' +
            '<h4>🚔 Ordinul MAI nr. 125/2018 — Alege Anexa aplicabilă</h4>' +
            '<div class="seg" style="margin:6px 0">' +
              '<button type="button" class="' + (p.rutieraAnnex !== 'anexa2' ? 'on' : '') + '" data-rut-annex="anexa1">Anexa nr. 1 · Directă / mijloace tehnice</button>' +
              '<button type="button" class="' + (p.rutieraAnnex === 'anexa2' ? 'on' : '') + '" data-rut-annex="anexa2">Anexa nr. 2 · Exclusiv mijloace tehnice</button>' +
            '</div>' +
            '<p class="hint" style="margin:4px 0 0">' + esc((mdl.annexes && mdl.annexes[p.rutieraAnnex === 'anexa2' ? 'anexa2' : 'anexa1'] && mdl.annexes[p.rutieraAnnex === 'anexa2' ? 'anexa2' : 'anexa1'].note) || '') + '</p>' +
          '</div>'
        : '';
      body = '<div class="op-wiz-card">' +
        '<h3>Pas 1 · Model Proces-Verbal pe armă / tip faptă, Agent constatator & Loc</h3>' +
        '<div class="op-form-grid">' +
          '<label class="full">Structură de lucru pentru completare (nu confirmă formularul oficial)' +
            '<select data-pv="model">' +
              Object.keys(D().PV_MODELS).map(function (k) {
                var m = D().PV_MODELS[k];
                return '<option value="' + k + '"' + (p.model === k ? ' selected' : '') + '>' + esc(m.name) + '</option>';
              }).join('') +
            '</select>' +
          '</label>' +
          rutAnnexPicker +
          (mdl.distinctNote ? ('<div class="op-alert warn full" style="grid-column:1/-1;margin:0">📌 <b>Specificul machetei de lucru:</b> ' + esc(mdl.distinctNote) + '</div>') : '') +
          '<div class="op-alert warn full" style="grid-column:1/-1;margin:0"><b>Statutul formularului:</b> ' + esc(mdl.formStatus || 'Formular oficial curent neverificat.') +
            (mdl.formSourceUrl ? '<p style="margin:6px 0 0"><a href="' + esc(mdl.formSourceUrl) + '" target="_blank" rel="noopener">' + esc(mdl.formSourceLabel || 'Deschide sursa oficială') + ' ↗</a>' + (extraLinksHtml ? (' · ' + extraLinksHtml) : '') + '</p>' : '') +
          '</div>' +
          '<label>Seria PV <input type="text" data-pv="series" value="' + esc(p.series) + '" placeholder="ex. K / PR / CCS / OP" /></label>' +
          '<label>Număr PV <input type="text" data-pv="number" value="' + esc(p.number) + '" placeholder="ex. 0325451" /></label>' +
          '<label>Data încheierii <input type="text" data-pv="date" value="' + esc(p.date) + '" /></label>' +
          '<label>Ora <input type="text" data-pv="time" value="' + esc(p.time) + '" /></label>' +
          '<label>Localitatea încheierii <input type="text" data-pv="locality" value="' + esc(p.locality) + '" placeholder="ex. București / Timișoara / Nădlac" /></label>' +
          '<label>Județul / Sectorul <input type="text" data-pv="county" value="' + esc(p.county) + '" placeholder="ex. Sector 1 / Timiș / Arad" /></label>' +
          '<label class="full">Agent constatator (grad, nume, prenume) <input type="text" data-pv="agentName" value="' + esc(p.agentName) + '" placeholder="ex. Ag. șef pr. Popescu Ion" /></label>' +
          '<label>Unitatea / Structura <input type="text" data-pv="agentUnit" value="' + esc(p.agentUnit) + '" placeholder="ex. Brigada Rutieră / S.P.F. Nădlac" /></label>' +
        '</div>' +
        '<label class="chk" style="margin-top:8px"><input type="checkbox" data-pv-chk="rememberAgent"' + (p.rememberAgent ? ' checked' : '') + ' /> Reține datele agentului/unității pe acest dispozitiv (nu și datele contravenienților)</label>' +
      '</div>';
    } else if (opState.pvStep === 2) {
      var minorAlert = p.minorStatus === 'under14'
        ? '<div class="op-alert err">⛔ ATENȚIE: Persoana are <b>' + p.age + ' ani (SUB 14 ANI)</b> — conform OG 2/2001 art. 11 alin. 2, <b>NU răspunde contravențional</b>!</div>'
        : (p.minorStatus === '14to18'
          ? '<div class="op-alert warn">⚠️ MINOR 14–18 ani (' + p.age + ' ani): limitele minime și maxime ale amenzii se reduc automat la <b>JUMĂTATE</b> (OG 2/2001 art. 11 alin. 2)!</div>'
          : '');
      var specFieldsHtml = '';
      if (mdl.hasRadarBlock) {
        specFieldsHtml +=
          '<div class="op-spec-form full"><h4>🚔 Rubrici specifice Poliției Rutiere — Ordinul MAI nr. 125/2018 (' + (isRutAnexa2 ? 'Anexa nr. 2 · exclusiv mijloace tehnice' : 'Anexa nr. 1 · directă / mijloace tehnice') + ')</h4><div class="op-form-grid">' +
            '<label>Cod identificare fiscală nerezident (dacă e cazul)<input type="text" data-pv="nonResidentTaxId" value="' + esc(p.nonResidentTaxId) + '" placeholder="ex. NIF / CIF nerezident" /></label>' +
            '<label>Proprietar / Deținător autovehicul<input type="text" data-pv="vehOwner" value="' + esc(p.vehOwner) + '" placeholder="ex. Același / S.C. Leasing S.A." /></label>' +
            '<label>Asigurător RCA<input type="text" data-pv="insurer" value="' + esc(p.insurer) + '" placeholder="ex. Groupama / Allianz / Omniasig" /></label>' +
            '<label>Serie / Nr. poliță RCA<input type="text" data-pv="rcaPolicy" value="' + esc(p.rcaPolicy) + '" placeholder="ex. RO/01/R1/..." /></label>' +
            '<label>Permis eliberat de<input type="text" data-pv="licenseIssuedBy" value="' + esc(p.licenseIssuedBy) + '" placeholder="ex. S.R.P.C.I.V. București" /></label>' +
            '<label>Sens de deplasare (drum / direcție)<input type="text" data-pv="roadDirection" value="' + esc(p.roadDirection) + '" placeholder="ex. Piața Victoriei → Piața Romană" /></label>' +
            '<label>Aparat omologat (Radar / Etilotest / Cameră)<input type="text" data-pv="radarDevice" value="' + esc(p.radarDevice) + '" placeholder="ex. Radar TruCAM II #1042 / Dräger 7510" /></label>' +
            '<label>Buletin verificare metrologică (BVM)<input type="text" data-pv="radarCert" value="' + esc(p.radarCert) + '" placeholder="ex. BRML nr. 04215/2026" /></label>' +
            '<label>Valoare măsurată (km/h sau mg/l)<input type="text" data-pv="radarValue" value="' + esc(p.radarValue) + '" placeholder="ex. 108 km/h (limită 50) / 0,24 mg/l aer" /></label>' +
            '<label>Zile suspendare permis<input type="text" data-pv="suspendDays" value="' + esc(p.suspendDays) + '" placeholder="ex. 30 / 60 / 90 / 120" /></label>' +
            (isRutAnexa2
              ? '<label>Referință înregistrare mijloc tehnic (Anexa 2)<input type="text" data-pv="techRecordRef" value="' + esc(p.techRecordRef) + '" placeholder="ex. IMG-2026-00412 / clip #18" /></label>' +
                '<label>Poziție kilometrică / tronson<input type="text" data-pv="techLocationKm" value="' + esc(p.techLocationKm) + '" placeholder="ex. A1 km 42+300" /></label>' +
                '<label class="full">Confirmare identitate conducător auto (art. 39 OUG 195/2002)<input type="text" data-pv="driverConfirmedBy" value="' + esc(p.driverConfirmedBy) + '" placeholder="ex. Comunicare proprietar nr. ... / declarație electronică" /></label>'
              : '<label>Ocupația contravenientului<input type="text" data-pv="occupation" value="' + esc(p.occupation) + '" placeholder="ex. Șofer / Inginer / Fără ocupație" /></label>' +
                '<label>Locul de muncă<input type="text" data-pv="workplace" value="' + esc(p.workplace) + '" placeholder="ex. S.C. Exemplu S.R.L." /></label>' +
                '<label class="chk"><input type="checkbox" data-pv-chk="retPermis"' + (p.retPermis ? ' checked' : '') + ' /> Reținere permis conducere</label>' +
                '<label class="chk"><input type="checkbox" data-pv-chk="retTalon"' + (p.retTalon ? ' checked' : '') + ' /> Reținere certificat înmatriculare (talon)</label>' +
                '<label class="chk"><input type="checkbox" data-pv-chk="retPlacute"' + (p.retPlacute ? ' checked' : '') + ' /> Reținere plăcuțe nr. înmatriculare</label>') +
          '</div></div>';
      }
      if (mdl.hasSilvicBlock) {
        var sItems = Array.isArray(p.silvicItems) ? p.silvicItems : [];
        var sItemsHtml = sItems.length ? sItems.map(function (it, idx) {
          return '<div class="op-silv-item-row">' +
            '<input type="text" data-silv-idx="' + idx + '" data-silv-k="desc" value="' + esc(it.desc) + '" placeholder="Descriere bun (ex. 4,2 mc buștean molid / autoutilitară)" />' +
            '<input type="text" data-silv-idx="' + idx + '" data-silv-k="qty" value="' + esc(it.qty) + '" placeholder="Cant." style="max-width:74px" />' +
            '<input type="text" data-silv-idx="' + idx + '" data-silv-k="unit" value="' + esc(it.unit) + '" placeholder="U.M." style="max-width:68px" />' +
            '<input type="text" data-silv-idx="' + idx + '" data-silv-k="valueLei" value="' + esc(it.valueLei) + '" placeholder="Val. lei" style="max-width:92px" />' +
            '<select data-silv-idx="' + idx + '" data-silv-k="category" class="' + (!it.category ? 'op-req-select' : '') + '">' +
              '<option value=""' + (!it.category ? ' selected' : '') + '>— Alege 6.1 sau 6.2 (obligatoriu) —</option>' +
              '<option value="6.1"' + (it.category === '6.1' ? ' selected' : '') + '>6.1 · Bunuri dobândite prin săvârșirea faptei</option>' +
              '<option value="6.2"' + (it.category === '6.2' ? ' selected' : '') + '>6.2 · Bunuri folosite la săvârșirea faptei</option>' +
            '</select>' +
            '<button type="button" class="mini-btn danger" data-silv-del="' + idx + '" title="Elimină bun">✕</button>' +
          '</div>';
        }).join('') : '<p class="hint" style="margin:4px 0">Nu ai adăugat încă bunuri în inventarul Anexei nr. 3. Categoria 6.1 / 6.2 nu se alege automat — trebuie selectată explicit pentru fiecare bun.</p>';

        specFieldsHtml +=
          '<div class="op-spec-form op-spec-silvic-form full"><h4>🌲 Silvic — Legea nr. 171/2010 (Anexa 1 PV · Anexa 2 Înștiințare · Anexa 3 Reținere/Custodie)</h4><div class="op-form-grid">' +
            '<label class="full">Cod aviz SUMAL 2.0 / Situație verificare Inspectorul Pădurii<input type="text" data-pv="silvicAviz" value="' + esc(p.silvicAviz) + '" placeholder="ex. Lipsă aviz SUMAL 2.0 / Aviz nr. AP2026... neconform" /></label>' +
            '<label>Specie lemn<input type="text" data-pv="silvicSpecies" value="' + esc(p.silvicSpecies) + '" placeholder="ex. Molid / Fag / Stejar" /></label>' +
            '<label>Sortiment / Formă<input type="text" data-pv="silvicSort" value="' + esc(p.silvicSort) + '" placeholder="ex. Buștean gater / Lemn foc / Cherestea" /></label>' +
            '<label>Volum constatat (m³)<input type="text" data-pv="silvicVolume" value="' + esc(p.silvicVolume) + '" placeholder="ex. 4,20 m³ (atenție: ≥5,01 m³ = infracțiune!)" /></label>' +
            '<label>Despăgubiri silvice stabilite (lei)<input type="text" data-pv="silvicDamage" value="' + esc(p.silvicDamage) + '" placeholder="ex. 3.100 lei (calcul Ocol Silvic)" /></label>' +
            '<label>Beneficiar despăgubiri (Anexa 2)<input type="text" data-pv="silvicDamageBeneficiary" value="' + esc(p.silvicDamageBeneficiary) + '" placeholder="ex. Ocolul Silvic ..." /></label>' +
            '<label class="full">Cont DISTINCT pentru despăgubiri (Anexa 2 — se confirmă separat, NU generic)<input type="text" data-pv="silvicDamageAccount" value="' + esc(p.silvicDamageAccount) + '" placeholder="Introdu contul verificat distinct pentru despăgubiri (altul decât contul amenzii)" /></label>' +
            '<label>Proprietar bunuri / material lemnos (art. 19 alin. 10¹)<input type="text" data-pv="silvicOwner" value="' + esc(p.silvicOwner) + '" placeholder="ex. S.C. Forest S.R.L. / Neidentificat" /></label>' +
            '<label>Martor înștiințare plată (Anexa 2, dacă e cazul)<input type="text" data-pv="silvicNoticeWitness" value="' + esc(p.silvicNoticeWitness) + '" placeholder="Nume martor pentru Anexa 2" /></label>' +
            '<label class="chk full"><input type="checkbox" data-pv-chk="silvicHasRetention"' + (p.silvicHasRetention ? ' checked' : '') + ' /> Întocmește separat <b>Anexa nr. 3 — PV reținere / dare în custodie / confiscare (4 exemplare)</b></label>' +
          '</div>' +
          (p.silvicHasRetention
            ? '<div class="op-cond-box" style="margin-top:8px">' +
                '<div class="op-form-grid">' +
                  '<label>Persoana de la care se rețin bunurile (distinctă de proprietar)<input type="text" data-pv="silvicRetainedFrom" value="' + esc(p.silvicRetainedFrom) + '" placeholder="ex. Conducător auto / deținător faptic" /></label>' +
                  '<label>Custodele (Ocol Silvic / persoană)<input type="text" data-pv="silvicCustodian" value="' + esc(p.silvicCustodian) + '" placeholder="ex. Ocolul Silvic Vatra Dornei" /></label>' +
                  '<label class="full">Locul exact al depozitării bunurilor<input type="text" data-pv="silvicStoragePlace" value="' + esc(p.silvicStoragePlace) + '" placeholder="ex. Depozit Central Ocol Silvic, str. ..." /></label>' +
                  '<label>Data reținerii (ZZ.LL.AAAA)<input type="text" data-pv="silvicRetentionDate" value="' + esc(p.silvicRetentionDate) + '" placeholder="ZZ.LL.AAAA" /></label>' +
                  '<label>Data-limită probare proveniență (max. +3 zile calendaristice)<input type="text" data-pv="silvicProofDeadline" value="' + esc(p.silvicProofDeadline) + '" placeholder="ZZ.LL.AAAA (≥ reținere și ≤ +3 zile)" /></label>' +
                  '<label class="full">Mențiuni restituire / confiscare finală<input type="text" data-pv="silvicRestitutionNote" value="' + esc(p.silvicRestitutionNote) + '" placeholder="Condiții restituire sau confiscare definitivă la expirarea termenului" /></label>' +
                '</div>' +
                '<div class="row wrap-row" style="justify-content:space-between;align-items:center;margin:8px 0 4px"><b>Inventar bunuri Anexa nr. 3 (6.1 dobândite vs 6.2 folosite)</b><button type="button" class="mini-btn primary" id="pv-silv-add-item">+ Adaugă bun în Anexa 3</button></div>' +
                sItemsHtml +
              '</div>'
            : '') +
          '</div>';
      }
      if (mdl.hasOpBlock) {
        specFieldsHtml +=
          '<div class="op-spec-form full"><h4>🛡️ Rubrici specifice Ordine Publică (IGPR)</h4><div class="op-form-grid">' +
            '<label>Nr. apel / Fișă eveniment 112<input type="text" data-pv="opCall112" value="' + esc(p.opCall112) + '" placeholder="ex. Fișă 112 nr. 4812 / 10.12.2026" /></label>' +
            '<label>Nr. înregistrare BodyCam<input type="text" data-pv="opBodycam" value="' + esc(p.opBodycam) + '" placeholder="ex. BWC-024 · 22:14–22:35" /></label>' +
          '</div></div>';
      }
      if (mdl.hasIgjrBlock) {
        specFieldsHtml +=
          '<div class="op-spec-form full"><h4>⚔️ Rubrici specifice Jandarmeria Română (IGJR / Legea 4/2008 — termen plată 48h)</h4><div class="op-form-grid">' +
            '<label>Misiune / Competiție / Eveniment<input type="text" data-pv="igjrMission" value="' + esc(p.igjrMission) + '" placeholder="ex. Meci Liga 1 — Arena Națională, Peluza Nord" /></label>' +
            '<label>Interdicție acces competiții sportive<input type="text" data-pv="igjrStadiumBan" value="' + esc(p.igjrStadiumBan) + '" placeholder="ex. 1 an (art. 22 L. 4/2008)" /></label>' +
          '</div></div>';
      }
      if (mdl.hasIsuBlock) {
        specFieldsHtml +=
          '<div class="op-spec-form full"><h4>🚒 Rubrici specifice Control P.S.I. (IGSU / Legea 307/2006)</h4><div class="op-form-grid">' +
            '<label class="full">Obiectiv controlat & destinație<input type="text" data-pv="isuObjective" value="' + esc(p.isuObjective) + '" placeholder="ex. Hală depozitare / Restaurant — capacitate 120 locuri" /></label>' +
            '<label>Termen remediere deficiențe<input type="text" data-pv="isuRemedyTerm" value="' + esc(p.isuRemedyTerm) + '" placeholder="ex. 30 zile (până la ...)" /></label>' +
            '<label class="chk" style="align-self:end"><input type="checkbox" data-pv-chk="isuStopActivity"' + (p.isuStopActivity ? ' checked' : '') + ' /> Dispusă oprirea funcționării (HG 915/2015)</label>' +
          '</div></div>';
      }
      body = '<div class="op-wiz-card">' +
        '<h3>Pas 2 · Contravenient & Scanare Document de Identitate (100% offline)</h3>' +
        '<div class="op-scan-box">' +
          '<div class="row wrap-row" style="justify-content:space-between;align-items:center;gap:8px">' +
            '<b>🪪 Scaner automat CI / CEI / Pașaport (OCR-B local · 100% pe dispozitiv)</b>' +
            '<div class="row wrap-row" style="gap:6px">' +
              '<button type="button" class="mini-btn primary" id="op-cam-start">📷 Scanează live (auto)</button>' +
              '<label class="mini-btn op-file-btn" title="Fă o poză clară actului sau alege o imagine — extrage automat MRZ">🖼️ Poză CI / Pașaport<input type="file" id="op-mrz-file" accept="image/*" capture="environment" style="display:none" /></label>' +
              '<button type="button" class="mini-btn" id="op-mrz-demo" title="Completează un exemplu fictiv MRZ pentru test">🧪 Test MRZ</button>' +
            '</div>' +
          '</div>' +
          '<div id="op-cam-box" class="op-cam-box" style="display:none">' +
            '<div class="op-cam-stage"><video id="op-cam-video" playsinline muted></video><div class="op-cam-guide"><div class="op-cam-scanline"></div><span>Aliniază cele 2–3 linii MRZ de jos aici (citește automat)</span></div></div>' +
            '<div id="op-cam-status" class="op-cam-status"></div>' +
            '<div class="row wrap-row" style="gap:8px">' +
              '<button type="button" class="mini-btn primary" id="op-cam-snap">📸 Captează acum</button>' +
              '<button type="button" class="mini-btn" id="op-cam-stop">✕ Închide camera</button>' +
              '<span class="hint" style="margin:0">Ține actul paralel cu chenarul, fără reflexii. Citește automat în 1–2 secunde.</span>' +
            '</div>' +
          '</div>' +
          '<div id="op-scan-status" class="op-vtool-out"></div>' +
          '<textarea id="op-mrz-input" rows="2" placeholder="Sau lipește aici cele 2–3 linii MRZ de jos de pe CI / Pașaport (se extrage automat la lipire)…"></textarea>' +
          '<div class="row wrap-row" style="gap:8px">' +
            '<button type="button" class="mini-btn primary" id="op-mrz-parse">⚡ Extrage automat din MRZ</button>' +
            '<span class="hint" style="margin:0">Poți introduce și direct <b>C.N.P.</b> mai jos — verifică automat cifra de control, vârsta, județul și dacă e minor!</span>' +
          '</div>' +
        '</div>' +
        minorAlert +
        '<div class="seg" style="margin:10px 0">' +
          '<button type="button" class="' + (p.personType === 'pf' ? 'on' : '') + '" data-ptype="pf">Persoană Fizică (PF)</button>' +
          '<button type="button" class="' + (p.personType === 'pj' ? 'on' : '') + '" data-ptype="pj">Persoană Juridică (Firmă / PJ)</button>' +
        '</div>' +
        '<div class="op-form-grid">' +
          (p.personType === 'pj'
            ? '<label class="full">Denumire firmă / persoană juridică <input type="text" data-pv="companyName" value="' + esc(p.companyName) + '" /></label>' +
              '<label>Nr. Reg. Comerțului <input type="text" data-pv="regCom" value="' + esc(p.regCom) + '" placeholder="ex. J35/123/2020" /></label>' +
              '<label>Cod fiscal (CUI) <input type="text" data-pv="cui" value="' + esc(p.cui) + '" /></label>' +
              '<label class="full">Reprezentată de (nume, funcție) <input type="text" data-pv="companyRep" value="' + esc(p.companyRep) + '" /></label>'
            : '<label class="full">Nume și prenume contravenient <input type="text" data-pv="fullName" value="' + esc(p.fullName) + '" placeholder="ex. POPESCU ION" /></label>' +
              '<label>Fiul / fiica lui (tată) <input type="text" data-pv="fatherName" value="' + esc(p.fatherName) + '" /></label>' +
              '<label>și al (mamă) <input type="text" data-pv="motherName" value="' + esc(p.motherName) + '" /></label>') +
          '<label>C.N.P. (13 cifre — validare live) <input type="text" id="pv-cnp-in" data-pv="cnp" value="' + esc(p.cnp) + '" maxlength="13" inputmode="numeric" /></label>' +
          '<label>Act de identitate <select data-pv="idType">' + ['C.I.','C.E.I.','Pașaport','Permis ședere','Alt act'].map(function (t) { return '<option' + (p.idType === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></label>' +
          '<label>Seria act <input type="text" data-pv="idSeries" value="' + esc(p.idSeries) + '" maxlength="6" /></label>' +
          '<label>Număr act <input type="text" data-pv="idNumber" value="' + esc(p.idNumber) + '" maxlength="12" /></label>' +
          '<label>Eliberat de <input type="text" data-pv="idIssuedBy" value="' + esc(p.idIssuedBy) + '" placeholder="ex. SPCLEP Timișoara" /></label>' +
          '<label>Cetățenie <input type="text" data-pv="citizenship" value="' + esc(p.citizenship) + '" /></label>' +
          '<label>Naționalitate <input type="text" data-pv="nationality" value="' + esc(p.nationality) + '" /></label>' +
          '<label>Domiciliu / Sediu — Localitate <input type="text" data-pv="domCity" value="' + esc(p.domCity) + '" /></label>' +
          '<label>Județ / Sector <input type="text" data-pv="domCounty" value="' + esc(p.domCounty) + '" /></label>' +
          '<label>Strada <input type="text" data-pv="domStr" value="' + esc(p.domStr) + '" /></label>' +
          '<label>Nr. <input type="text" data-pv="domNr" value="' + esc(p.domNr) + '" /></label>' +
          '<label>Bl. <input type="text" data-pv="domBl" value="' + esc(p.domBl) + '" /></label>' +
          '<label>Sc. / Apt. <input type="text" data-pv="domApt" value="' + esc(p.domApt) + '" placeholder="ex. A / 12" /></label>' +
          '<label class="full">Reședință / Punct de lucru (opțional) <input type="text" data-pv="resAddress" value="' + esc(p.resAddress) + '" /></label>' +
          (mdl.hasAutoBlock
            ? '<label>Nr. înmatriculare auto <input type="text" data-pv="plateNo" value="' + esc(p.plateNo) + '" placeholder="ex. B 123 ABC" /></label>' +
              '<label>Marcă vehicul <input type="text" data-pv="carMake" value="' + esc(p.carMake) + '" placeholder="ex. Dacia Logan / MAN TGA" /></label>' +
              (mdl.hasSilvicBlock ? '' : (
                '<label>Categorie permis <input type="text" data-pv="licenseCat" value="' + esc(p.licenseCat) + '" placeholder="ex. B, BE" /></label>' +
                '<label>Serie / Nr. permis <input type="text" data-pv="licenseNo" value="' + esc(p.licenseNo) + '" /></label>'
              ))
            : '') +
          specFieldsHtml +
        '</div>' +
      '</div>';
    } else if (opState.pvStep === 3) {
      var step3Catalog = allOffenses();
      var itemsHtml = p.items.length ? p.items.map(function (it, idx) {
        var b = offenseBounds(it, p.minorStatus);
        var refOff = it.offenseId && it.offenseId !== 'custom'
          ? step3Catalog.find(function (x) { return x.id === it.offenseId; })
          : null;
        var forbidWarn = !!(it.noWarning || (refOff && refOff.noWarning));
        var forbidRef = it.noWarningRef || (refOff && refOff.noWarningRef) || 'lege specială în vigoare';
        var halfDisabled = it.halfIn15Days === false || (refOff && refOff.halfIn15Days === false);
        var half15 = !halfDisabled ? Math.round((b.min / 2) * 100) / 100 : 0;
        var itemPayLbl = (Number(it.paymentDeadlineHours) === 48 || /legea\s*(?:nr\.?\s*)?4\/2008/i.test(String(it.law || '')) || /254\/2013/i.test(String(it.law || ''))) ? '48 de ore' : payInfo.shortLabel;
        var mid = Math.round((b.min + b.max) / 2);
        var stepVal = (b.max - b.min) > 2000 ? 100 : ((b.max - b.min) > 300 ? 50 : 10);
        return '<div class="op-pv-item" data-idx="' + idx + '">' +
          '<div class="op-pv-item-head">' +
            '<b>Fapta #' + (idx + 1) + ': ' + esc(it.title) + '</b>' +
            '<button type="button" class="mini-btn danger" data-del-item="' + idx + '" title="Elimină fapta">✕</button>' +
          '</div>' +
          '<div class="op-form-grid" style="margin:6px 0">' +
            '<label>Act normativ <input type="text" data-it-idx="' + idx + '" data-it-k="law" value="' + esc(it.law) + '" /></label>' +
            '<label>Prevăzut de art. <input type="text" data-it-idx="' + idx + '" data-it-k="prevArt" value="' + esc(it.prevArt) + '" /></label>' +
            '<label>Sancționat de art. <input type="text" data-it-idx="' + idx + '" data-it-k="sancArt" value="' + esc(it.sancArt) + '" /></label>' +
            '<label>Sancțiune aplicată' +
              '<select data-it-idx="' + idx + '" data-it-k="mode">' +
                '<option value="amenda"' + (it.mode === 'amenda' ? ' selected' : '') + '>Amendă contravențională</option>' +
                '<option value="avertisment"' + (it.mode === 'avertisment' ? ' selected' : '') + '>' + (forbidWarn ? '⛔ Avertisment (INTERZIS de lege!)' : 'Avertisment') + '</option>' +
              '</select>' +
            '</label>' +
          '</div>' +
          (it.mode === 'amenda'
            ? '<div class="op-slider-box">' +
                '<div class="op-slider-top">' +
                  '<span>Cuantum amendă ' + (p.minorStatus === '14to18' ? '<b style="color:#d97706">(MINOR ½ aplicat!)</b>' : '') + '</span>' +
                  '<strong class="op-slider-val" id="pv-sval-' + idx + '">' + it.amountLei + ' lei</strong>' +
                '</div>' +
                '<input type="range" class="op-range" data-slider-idx="' + idx + '" min="' + b.min + '" max="' + b.max + '" step="' + stepVal + '" value="' + it.amountLei + '" />' +
                '<div class="op-slider-foot">' +
                  '<button type="button" class="mini-btn" data-set-amt="' + idx + ':' + b.min + '">Minim (' + b.min + ' lei)</button>' +
                  '<button type="button" class="mini-btn" data-set-amt="' + idx + ':' + mid + '">Mediu (' + mid + ' lei)</button>' +
                  '<button type="button" class="mini-btn" data-set-amt="' + idx + ':' + b.max + '">Maxim (' + b.max + ' lei)</button>' +
                  (halfDisabled
                    ? '<span class="op-half-pill op-half-blocked">⛔ Fără plata ½ din minim (exclusă de lege — OUG 17/2026)</span>'
                    : (half15 > 0 ? ('<span class="op-half-pill">½ în ' + esc(itemPayLbl) + ': <b>' + half15 + ' lei</b></span>') : '')) +
                '</div>' +
              '</div>'
            : (forbidWarn
              ? '<div class="op-alert err">⛔ <b>AVERTISMENTUL ESTE INTERZIS DE LEGE</b> pentru această faptă (' + esc(forbidRef) + ')! Selectează <b>Amendă contravențională</b> — altfel actul încalcă norma legală.</div>'
              : '<div class="op-alert ok">✓ Sancțiune: <b>AVERTISMENT</b> (fără sumă de plată).</div>')) +
          '<label class="full" style="display:grid;gap:4px;margin-top:6px;font-size:12px;font-weight:700">Descrierea concretă a faptei (apare exact în PV)' +
            '<textarea rows="3" data-it-idx="' + idx + '" data-it-k="desc">' + esc(it.desc) + '</textarea>' +
          '</label>' +
        '</div>';
      }).join('') : '<p class="hint">Nu ai adăugat încă nicio faptă. Alege o faptă din lista de mai jos (sau din fila „Legislație”) — poți adăuga mai multe <b>fapte distincte</b> pentru concurs de contravenții.</p>';

      var addedIds = {};
      p.items.forEach(function (it) { if (it.offenseId && it.offenseId !== 'custom') addedIds[it.offenseId] = true; });

      body = '<div class="op-wiz-card">' +
        '<h3>Pas 3 · Fapte (Concurs de contravenții — doar fapte distincte) & Bara de setare a sumei</h3>' +
        '<div class="op-form-grid" style="margin-bottom:10px">' +
          '<label>Data săvârșirii faptei <input type="text" data-pv="actDate" value="' + esc(p.actDate) + '" /></label>' +
          '<label>Ora săvârșirii <input type="text" data-pv="actTime" value="' + esc(p.actTime) + '" /></label>' +
          '<label class="full">Locul săvârșirii faptei <input type="text" data-pv="actPlace" value="' + esc(p.actPlace) + '" placeholder="ex. P.T.F. Nădlac II / DN 7 km 542 / str. ..." /></label>' +
        '</div>' +
        '<div class="row wrap-row" style="gap:8px;margin-bottom:10px">' +
          '<select id="pv-quick-add-sel" class="grow" style="min-height:38px;border-radius:10px;border:1px solid var(--border);background:var(--bg-input);color:var(--text-main);padding:0 10px">' +
            '<option value="">+ Adaugă o faptă distinctă din catalog (concurs)…</option>' +
            allOffenses().filter(function (o) { return !o.isCrimeAlert && !o.isGuideNote; }).map(function (o) {
              var used = !!addedIds[o.id];
              return '<option value="' + o.id + '"' + (used ? ' disabled' : '') + '>' + (used ? '✓ [Deja în PV] ' : '') + esc(o.law + ' · ' + o.title) + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" class="mini-btn" id="pv-add-custom">+ Faptă liberă</button>' +
        '</div>' +
        itemsHtml +
        '<div class="op-tot-bar">' +
          '<div><span>Total amendă' + (p.items.length > 1 ? ' (concurs ' + p.items.length + ' fapte)' : '') + '</span><b>' + tot.totalFine + ' lei</b></div>' +
          '<div><span>½ din minim (plată ' + esc(payInfo.shortLabel) + ')</span><b>' + tot.totalHalf15 + ' lei</b></div>' +
          (tot.totalPenalPts ? ('<div><span>Puncte penalizare</span><b>' + tot.totalPenalPts + ' pct.</b></div>') : '') +
        '</div>' +
      '</div>';
    } else if (opState.pvStep === 4) {
      var val4 = validatePvStructured();
      body = '<div class="op-wiz-card">' +
        '<h3>Pas 4 · „Înainte de semnare” — Checklist procedural & rubrici condiționale</h3>' +
        renderValidationPanels(val4) +
        '<div class="op-chk-stack">' +
          (isRutAnexa2
            ? '<div class="op-alert warn">ℹ️ <b>Rutieră Anexa nr. 2 (exclusiv mijloace tehnice):</b> rubricile de prezență/semnare pe loc, martor asistent pe loc și plată pe loc sunt ascunse deoarece nu apar în formularul constatării exclusiv tehnice.</div>'
            : '<label class="chk"><input type="checkbox" data-pv-chk="absentOrRefuses"' + (p.absentOrRefuses ? ' checked' : '') + ' /> Contravenientul NU este de față / refuză / nu poate semna</label>' +
              (p.absentOrRefuses
                ? '<div class="op-cond-box">' +
                    '<div class="op-form-grid">' +
                      '<label>Situație exactă <select data-pv="absentReason">' +
                        ['refuză să semneze', 'nu este de față', 'nu poate lua la cunoștință / semna'].map(function (r) { return '<option' + (p.absentReason === r ? ' selected' : '') + '>' + r + '</option>'; }).join('') +
                      '</select></label>' +
                      '<label class="chk" style="align-self:end"><input type="checkbox" data-pv-chk="hasWitness"' + (p.hasWitness ? ' checked' : '') + ' /> Există martor asistent (altul decât agentul)</label>' +
                    '</div>' +
                    (p.absentReason !== 'nu este de față' ? '<label class="chk" style="margin-top:8px"><input type="checkbox" data-pv-chk="hasAudioVideoProof"' + (p.hasAudioVideoProof ? ' checked' : '') + ' /> Refuzul / imposibilitatea de a semna este înregistrată audio-video (OG 2/2001 art. 19 alin. 4)</label>' : '<div class="op-alert warn">Pentru persoana care nu este de față, excepția audio-video de la art. 19 alin. (4) nu înlocuiește confirmarea prevăzută de alin. (1)–(3).</div>') +
                    (p.hasWitness
                      ? '<div class="op-form-grid" style="margin-top:6px">' +
                          '<label class="full">Nume și prenume martor <input type="text" data-pv="witName" value="' + esc(p.witName) + '" /></label>' +
                          '<label>Domiciliu localitate <input type="text" data-pv="witCity" value="' + esc(p.witCity) + '" /></label>' +
                          '<label>Str. / Nr. / Bl. <input type="text" data-pv="witStr" value="' + esc(p.witStr) + '" /></label>' +
                          '<label>Județ <input type="text" data-pv="witCounty" value="' + esc(p.witCounty) + '" /></label>' +
                          '<label>CI serie / nr <input type="text" data-pv="witIdSeries" value="' + esc(p.witIdSeries) + '" placeholder="ex. TM 123456" /></label>' +
                          '<label>CNP martor <input type="text" data-pv="witCnp" value="' + esc(p.witCnp) + '" maxlength="13" /></label>' +
                        '</div>'
                      : (p.hasAudioVideoProof && p.absentReason !== 'nu este de față' ? '<div class="op-alert ok">✓ Înregistrarea audio-video documentează refuzul / imposibilitatea de semnare; martorul nu este necesar în condițiile art. 19 alin. (4).</div>' : '<label style="display:grid;gap:4px;margin-top:6px;font-size:12px;font-weight:700">Motivul obiectiv pentru care nu a fost de față niciun martor (art. 19 alin. 3)' +
                          '<input type="text" data-pv="noWitnessReason" value="' + esc(p.noWitnessReason) + '" placeholder="ex. ora înaintată și lipsa altor persoane în zonă / persoanele prezente au refuzat calitatea de martor" />' +
                        '</label>')) +
                  '</div>'
                : '') +
              '<label class="chk"><input type="checkbox" data-pv-chk="hasObjections"' + (p.hasObjections ? ' checked' : '') + ' /> Contravenientul formulează obiecțiuni (altfel se consemnează „Nu are obiecțiuni”)</label>' +
              '<div class="op-cond-box"><label style="display:grid;gap:4px;font-size:12px;font-weight:700">Alte mențiuni / Obiecțiuni (OG 2/2001 art. 16 alin. 7)<textarea rows="2" data-pv="objections">' + esc(p.objections) + '</textarea></label></div>' +
              '<label class="chk"><input type="checkbox" data-pv-chk="hasTranslator"' + (p.hasTranslator ? ' checked' : '') + ' /> A fost prezent traducător / interpret (cetățean străin)</label>' +
              (p.hasTranslator
                ? '<div class="op-cond-box op-form-grid">' +
                    '<label>Nume și prenume traducător <input type="text" data-pv="transName" value="' + esc(p.transName) + '" /></label>' +
                    '<label>Localitate / Stradă / Nr. <input type="text" data-pv="transCity" value="' + esc(p.transCity) + '" /></label>' +
                  '</div>'
                : '')) +

          '<label class="chk"><input type="checkbox" data-pv-chk="commitHalf15"' + (p.commitHalf15 ? ' checked' : '') + ' /> Include plata ½ din minim în <b>' + esc(payInfo.shortLabel) + '</b> (cont trezorerie & termen)</label>' +
          '<div class="op-cond-box op-form-grid">' +
            '<label class="full">Cont de plată amendă / IBAN oficial (nu se completează prin presupunere) <input type="text" data-pv="treasuryAccount" value="' + esc(p.treasuryAccount) + '" placeholder="Completează numai după verificarea contului oficial" /></label>' +
            (p.paymentChannel !== 'electronic' ? '<label>Organul agentului constatator — copie chitanță, dacă este necesară <input type="text" data-pv="receiptSubmitUnit" value="' + esc(p.receiptSubmitUnit) + '" /></label>' : '') +
            (p.paymentChannel !== 'electronic' ? '<label>Data-limită (se stabilește de la înmânare/comunicare) <input type="text" data-pv="receiptSubmitDate" value="' + esc(p.receiptSubmitDate) + '" placeholder="Nu se calculează de la data întocmirii PV" /></label>' : '') +
          '</div>' +

          (!isRutAnexa2
            ? '<label class="chk"><input type="checkbox" data-pv-chk="paidOnSpot"' + (p.paidOnSpot ? ' checked' : '') + ' /> Contravenientul achită pe loc (chitanță)</label>' +
              (p.paidOnSpot
                ? '<div class="op-cond-box op-form-grid"><label>Seria chitanță <input type="text" data-pv="receiptSeries" value="' + esc(p.receiptSeries) + '" /></label><label>Număr chitanță <input type="text" data-pv="receiptNumber" value="' + esc(p.receiptNumber) + '" /></label></div>'
                : '')
            : '') +

          '<label class="chk"><input type="checkbox" data-pv-chk="hasComplementary"' + (p.hasComplementary ? ' checked' : '') + ' /> Măsuri complementare / Reținere documente (Permis / Certificat / Interzicere)</label>' +
          (p.hasComplementary
            ? '<div class="op-cond-box op-form-grid">' +
                '<label>Temei art. <input type="text" data-pv="compArt" value="' + esc(p.compArt) + '" /></label>' +
                '<label>Act normativ <input type="text" data-pv="compLaw" value="' + esc(p.compLaw) + '" /></label>' +
                '<label class="full">Măsura complementară dispusă <input type="text" data-pv="compMeasures" value="' + esc(p.compMeasures) + '" /></label>' +
                '<label class="full">Motiv (întrucât…) <input type="text" data-pv="compReason" value="' + esc(p.compReason) + '" /></label>' +
                (!isRutAnexa2 && mdl.hasDovadaInlocuitoare
                  ? '<label>Dovadă înlocuitoare <select data-pv="dovadaMode"><option value="cu15"' + (p.dovadaMode === 'cu15' ? ' selected' : '') + '>CU drept de circulație 15 zile</option><option value="fara"' + (p.dovadaMode === 'fara' ? ' selected' : '') + '>FĂRĂ drept de circulație</option></select></label>' +
                    '<label>Seria dovadă <input type="text" data-pv="dovadaSeries" value="' + esc(p.dovadaSeries) + '" placeholder="ex. DR" /></label>' +
                    '<label>Număr dovadă <input type="text" data-pv="dovadaNumber" value="' + esc(p.dovadaNumber) + '" placeholder="ex. 0123456" /></label>'
                  : '') +
              '</div>'
            : '') +

          (mdl.hasConfiscationBlock && p.model !== 'silvic'
            ? '<label class="chk"><input type="checkbox" data-pv-chk="hasConfiscation"' + (p.hasConfiscation ? ' checked' : '') + ' /> Confiscare / Ridicare bunuri în vederea confiscării</label>' +
              (p.hasConfiscation
                ? '<div class="op-cond-box op-form-grid">' +
                    '<label>Temei art. / Act <input type="text" data-pv="confArt" value="' + esc(p.confArt) + '" /></label>' +
                    '<label>Bunuri confiscate <input type="text" data-pv="confItems" value="' + esc(p.confItems) + '" /></label>' +
                    '<label>Proprietar bunuri <input type="text" data-pv="confOwner" value="' + esc(p.confOwner) + '" /></label>' +
                    '<label>Loc depunere până la valorificare <input type="text" data-pv="confDeposit" value="' + esc(p.confDeposit) + '" /></label>' +
                  '</div>'
                : '')
            : '') +
        '</div>' +
        renderPvProcedureGuide(p, mdl) +
      '</div>';
    } else {
      var val5 = validatePvStructured();
      var silvicTabsHtml = '';
      if (p.model === 'silvic') {
        var docSum5 = getSilvicDocumentSummary(p, tot);
        var curTab = p.silvicPreviewTab || 'anexa1';
        silvicTabsHtml =
          '<div class="op-silvic-tabs">' +
            '<div class="seg">' +
              '<button type="button" class="' + (curTab === 'anexa1' ? 'on' : '') + '" data-silvic-tab="anexa1">📄 Anexa 1 · PV principal (' + docSum5.anexa1Copies + ' ex.)</button>' +
              '<button type="button" class="' + (curTab === 'anexa2' ? 'on' : '') + '" data-silvic-tab="anexa2">💳 Anexa 2 · Înștiințare plată</button>' +
              '<button type="button" class="' + (curTab === 'anexa3' ? 'on' : '') + '" data-silvic-tab="anexa3">📦 Anexa 3 · Reținere/Custodie (4 ex.)</button>' +
            '</div>' +
            '<span class="hint" style="margin:0">Total pagini/exemplare estimate în set: <b>' + docSum5.totalPages + '</b> (Anexa 1: 3 ex.' + (docSum5.anexa2Included ? ' + Anexa 2' : '') + (docSum5.anexa3Included ? ' + Anexa 3: 4 ex.' : '') + ')</span>' +
          '</div>';
      }
      var extraLinks5 = (mdl.extraSourceUrls || []).map(function (u) {
        return '<a href="' + esc(u.url) + '" target="_blank" rel="noopener">' + esc(u.label) + ' ↗</a>';
      }).join(' · ');

      body = '<div class="op-wiz-card">' +
        '<h3>Pas 5 · Ciornă structurată, Salvare & Verificare finală</h3>' +
        (!formVerifiedCurrent
          ? '<div class="op-alert danger"><b>⛔ Formular oficial neverificat — tipărirea oficială este blocată.</b>' +
              '<p>Nu generăm și nu tipărim o machetă în locul formularului oficial. ' + esc(mdl.formStatus || 'Sursa oficială curentă și reproducerea grafică 1:1 nu sunt verificate.') + '</p>' +
              '<p>Poți salva ciorna în „PV în lucru”, copia textul structurat, verifica câmpurile lipsă (markere roșii) și înregistra activitatea anonimizat, dar tipărirea oficială rămâne dezactivată până la verificarea facsimilului.' +
              (mdl.formSourceUrl ? (' <a href="' + esc(mdl.formSourceUrl) + '" target="_blank" rel="noopener">' + esc(mdl.formSourceLabel || 'Sursă oficială') + ' ↗</a>' + (extraLinks5 ? (' · ' + extraLinks5) : '')) : '') + '</p>' +
            '</div>'
          : '') +
        (!opState.pvBlankMode && (val5.nullities.length || val5.formRequirements.length || val5.advisories.length)
          ? renderValidationPanels(val5)
          : '') +
        '<div class="op-p5-toolbar">' +
          '<button type="button" class="mini-btn" id="pv-print-clean"' + (!formVerifiedCurrent ? ' disabled title="Blocat: formularul oficial curent nu a fost verificat"' : ' title="Tipărește facsimilul oficial verificat"') + '>🖨️ Print oficial CURAT' + (!formVerifiedCurrent ? ' (blocat)' : '') + '</button>' +
          '<button type="button" class="mini-btn" id="pv-print-marked"' + (!formVerifiedCurrent ? ' disabled title="Blocat: formularul oficial curent nu a fost verificat"' : ' title="Tipărește facsimilul oficial cu marcaje"') + '>🖍️ Print cu markere' + (!formVerifiedCurrent ? ' (blocat)' : '') + '</button>' +
          '<button type="button" class="mini-btn primary" id="pv-save-draft" title="Salvează ciorna local în Proces-Verbal → PV în lucru">💾 Salvează „PV în lucru”</button>' +
          '<button type="button" class="mini-btn" id="pv-log-activity" title="Adaugă în statistica Activitatea mea (anonimizat, fără nume/CNP)">📊 Înregistrează activitate</button>' +
          '<button type="button" class="mini-btn" id="pv-copy-txt">📋 Copiază textul</button>' +
          '<button type="button" class="mini-btn' + (opState.showMarkers && !opState.pvBlankMode ? ' primary' : '') + '" id="pv-toggle-markers" title="Afișează sau ascunde pe ciornă ce lipsește (cu roșu)">' + (opState.showMarkers ? '🖍️ Markere roșii: ON' : '🖍️ Markere roșii: OFF') + '</button>' +
          '<button type="button" class="mini-btn' + (opState.pvBlankMode ? ' primary' : '') + '" id="pv-toggle-blank">' + (opState.pvBlankMode ? '✓ Mod completat' : '⬜ Mod alb (necompletat)') + '</button>' +
        '</div>' +
        '<div class="op-handover-grid">' +
          '<div class="op-ho-box"><h4>👤 Ce înmânezi CONTRAVENIENTULUI (orientativ)</h4><ul>' + (mdl.handoverOffender || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
          '<div class="op-ho-box"><h4>🛡️ Ce păstrezi la AGENT / UNITATE (orientativ)</h4><ul>' + (mdl.handoverAgent || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
        '</div>' +
        silvicTabsHtml +
        '<div class="pv-preview-toolbar"><b>Previzualizare ciornă de lucru (orientativă — NU înlocuiește tipizatul oficial)</b><span>Zoom ' + Math.round(opState.pvZoom * 100) + '%</span><button type="button" class="mini-btn" data-pv-zoom="fit">Încadrează</button><button type="button" class="mini-btn" data-pv-zoom="out">−</button><button type="button" class="mini-btn" data-pv-zoom="in">+</button><button type="button" class="mini-btn" data-pv-zoom="reset">100%</button></div>' +
        '<div class="pv-preview-wrap" id="pv-preview-wrap" style="--pv-zoom:' + opState.pvZoom + '">' + buildWorkingPreviewHtml(opState.pvBlankMode, opState.showMarkers) + '</div>' +
      '</div>';
    }

    var footerNav = '<div class="row wrap-row" style="justify-content:space-between;margin-top:10px">' +
      '<button type="button" class="mini-btn" id="pv-prev-step"' + (opState.pvStep <= 1 ? ' disabled' : '') + '>← Pasul anterior</button>' +
      '<button type="button" class="mini-btn primary" id="pv-next-step"' + (opState.pvStep >= 5 ? ' style="display:none"' : (!p.model ? ' disabled' : '')) + '>Pasul următor →</button>' +
    '</div>';

    return nav + body + footerNav;
  }

  /* ---------- Sub-fila 3: Ghid & Proceduri (>100% stil JAC: 12 Capitole, 12 Checklist-uri complexe, 20 Quiz) ---------- */
  function renderProcTab() {
    var gd = G();
    var chapters = gd.CHAPTERS && gd.CHAPTERS.length ? gd.CHAPTERS : [];
    var fieldProcedures = gd.FIELD_PROCEDURES && gd.FIELD_PROCEDURES.length ? gd.FIELD_PROCEDURES : [];
    var checklists = gd.CHECKLISTS && gd.CHECKLISTS.length ? gd.CHECKLISTS : [];
    var quizAll = gd.QUIZ && gd.QUIZ.length ? gd.QUIZ : [];
    var mode = opState.procMode || 'guides';

    var modeBar =
      '<div class="op-inner-seg">' +
        '<div class="seg" id="op-proc-seg">' +
          '<button type="button" class="' + (mode === 'guides' ? 'on' : '') + '" data-proc-mode="guides">📘 Ghid Reinstruire (' + chapters.length + ')</button>' +
          '<button type="button" class="' + (mode === 'procedures' ? 'on' : '') + '" data-proc-mode="procedures">🧭 Proceduri cap-coadă (' + fieldProcedures.length + ')</button>' +
          '<button type="button" class="' + (mode === 'checklist' ? 'on' : '') + '" data-proc-mode="checklist">📋 Checklist-uri (' + checklists.length + ')</button>' +
          '<button type="button" class="' + (mode === 'quiz' ? 'on' : '') + '" data-proc-mode="quiz">🧠 Quiz (' + quizAll.length + ')</button>' +
        '</div>' +
      '</div>';

    if (mode === 'guides') {
      var gq = (opState.guideQuery || '').trim();
      var guideBranch = opState.guideBranch || '';
      var branchChapters = guideBranch ? chapters.filter(function (ch) { return !ch.branch || ch.branch.indexOf('all') >= 0 || ch.branch.indexOf(guideBranch) >= 0; }) : [];
      var filtered = branchChapters.filter(function (ch) {
        if (!guideBranch) return false;
        if (opState.guideCat !== 'all' && ch.cat !== opState.guideCat) return false;
        if (gq) {
          var hay = [ch.title, ch.legalRef, ch.summary, (ch.rules || []).join(' '), ch.script || '', ch.pitfalls || ''].join(' ');
          if (!matchLawText(hay, gq)) return false;
        }
        return true;
      });
      var catBar = '<div class="op-guide-filters"><label for="op-guide-cat">Categorie</label><select id="op-guide-cat">' +
        (gd.GUIDE_CATS || []).map(function (c) {
          var cnt = c.id === 'all' ? branchChapters.length : branchChapters.filter(function (x) { return x.cat === c.id; }).length;
          return '<option value="' + esc(c.id) + '"' + (opState.guideCat === c.id ? ' selected' : '') + '>' + c.icon + ' ' + esc(c.name) + ' (' + cnt + ')</option>';
        }).join('') + '</select></div>';

      var cardsHtml = filtered.length ? filtered.map(function (ch, idx) {
        var isOpen = opState.openGuideId === ch.id;
        var reviewLabel = ch.reviewStatus === 'verified' ? 'Verificat integral' : (ch.reviewStatus === 'partial' ? 'Verificat parțial — auditul continuă' : (ch.reviewStatus === 'draft' ? 'Schiță documentară — nevalidată' : 'În verificare legislativă'));
        var reviewHtml = '<div class="op-guide-status"><span>' + esc(reviewLabel) + '</span>' + (ch.lastVerifiedAt ? '<small>Ultima verificare parțială: ' + esc(ch.lastVerifiedAt) + '</small>' : '') + '</div>';
        var tblHtml = ch.table ? (
          '<div class="op-g-tbl-wrap"><table class="op-g-table">' +
            '<thead><tr>' + ch.table.headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead>' +
            '<tbody>' + ch.table.rows.map(function (r) {
              return '<tr>' + r.map(function (cell, ci) { return '<td>' + (ci === 0 ? ('<b>' + esc(cell) + '</b>') : esc(cell)) + '</td>'; }).join('') + '</tr>';
            }).join('') + '</tbody>' +
          '</table></div>'
        ) : '';
        var actBtns = (ch.actions || []).map(function (a, ai) {
          if (a.type === 'url') {
            return '<a class="mini-btn" href="' + esc(a.url) + '" target="_blank" rel="noopener" style="text-decoration:none">' + esc(a.label) + '</a>';
          }
          return '<button type="button" class="mini-btn' + (ai === 0 ? ' primary' : '') + '" data-gact-ch="' + esc(ch.id) + '" data-gact-idx="' + ai + '">' + esc(a.label) + '</button>';
        }).join('');
        return '<details id="op-guide-' + esc(ch.id) + '" class="op-proc-card op-guide-card"' + (isOpen ? ' open' : '') + '>' +
          '<summary><span><b>' + ch.icon + ' ' + highlightText(ch.title, gq) + '</b></span><small>' + esc(ch.legalRef) + '</small></summary>' +
          '<p class="op-guide-sum">' + highlightText(ch.summary, gq) + '</p>' + reviewHtml +
          '<ol class="op-guide-pts">' +
            (ch.rules || []).map(function (pt) { return '<li>' + highlightText(pt, gq) + '</li>'; }).join('') +
          '</ol>' +
          tblHtml +
          (ch.script ? ('<div class="op-g-script"><b>🎙️ Formulă recomandată în teren / redactare PV:</b><br>' + esc(ch.script) + '</div>') : '') +
          (ch.pitfalls ? ('<div class="op-alert warn" style="margin-top:6px">⚠️ <b>Capcane de instanță / greșeli de evitat:</b> ' + esc(ch.pitfalls) + '</div>') : '') +
          (actBtns ? ('<div class="row wrap-row" style="gap:6px;margin-top:8px">' + actBtns + '</div>') : '') +
        '</details>';
      }).join('') : '<div class="op-wiz-card"><p class="hint" style="margin:0">Niciun capitol nu corespunde filtrului curent pentru structura selectată.</p><button type="button" class="mini-btn primary" id="op-g-reset">↻ Resetează căutarea și categoria</button></div>';

      var guideBranchOptions = D().BRANCHES.filter(function (b) { return b.id !== 'all'; }).map(function (b) { return '<option value="' + esc(b.id) + '"' + (guideBranch === b.id ? ' selected' : '') + '>' + b.icon + ' ' + esc(b.name) + '</option>'; }).join('');
      return modeBar +
        '<div class="op-guide-intro">🎓 <b>Ghiduri filtrate pe o singură armă / structură</b> — ghidurile comune apar în fiecare structură căreia i se aplică.</div>' +
        '<div class="op-wiz-card"><label><b>Arma / structura pentru ghiduri</b><select id="op-guide-branch"><option value="">— Selectează o structură —</option>' + guideBranchOptions + '</select></label></div>' +
        (guideBranch ? '<div class="op-search-bar" style="margin-bottom:8px"><input type="search" id="op-g-search" value="' + esc(gq) + '" placeholder="🔎 Caută în ghidurile structurii selectate…" /></div>' : '<div class="op-alert warn">Selectează mai întâi arma / structura. Nu afișăm toate ghidurile amestecate.</div>') +
        catBar +
        '<div class="op-proc-list" style="margin-top:8px">' + cardsHtml + '</div>';
    }

    if (mode === 'procedures') {
      var pq = (opState.guideQuery || '').trim();
      var procedureBranch = opState.guideBranch || '';
      var actsList = (window.OperativeLaws && OperativeLaws.ACTS) ? OperativeLaws.ACTS : [];
      var actById = {};
      actsList.forEach(function (a) { actById[a.id] = a; });
      var branchProcedures = procedureBranch ? fieldProcedures.filter(function (pr) {
        return !pr.branch || pr.branch.indexOf('all') >= 0 || pr.branch.indexOf(procedureBranch) >= 0;
      }) : [];
      var procedureFiltered = branchProcedures.filter(function (pr) {
        if (!procedureBranch) return false;
        if (!pq) return true;
        var hay = [pr.title, pr.summary, pr.legalRef, pr.scope, pr.roles, pr.guardrails,
          (pr.stages || []).map(function (st) {
            return [st.title, st.objective, (st.actions || []).join(' '), (st.documents || []).join(' '), st.alternatives || '', st.record, st.next].join(' ');
          }).join(' '),
          (pr.closingChecks || []).join(' ')].join(' ');
        return matchLawText(hay, pq);
      });
      var procedureBranchOptions = D().BRANCHES.filter(function (b) { return b.id !== 'all'; }).map(function (b) {
        return '<option value="' + esc(b.id) + '"' + (procedureBranch === b.id ? ' selected' : '') + '>' + b.icon + ' ' + esc(b.name) + '</option>';
      }).join('');
      var procedureCards = procedureFiltered.length ? procedureFiltered.map(function (pr) {
        var openKey = 'procedure:' + pr.id;
        var isOpen = opState.openGuideId === openKey;
        var stages = pr.stages || [];
        var doneStages = 0;
        stages.forEach(function (st, si) { if (opState.procDone[pr.id + ':' + si]) doneStages++; });
        var pctStages = stages.length ? Math.round((doneStages / stages.length) * 100) : 0;
        var statusLabel = pr.reviewStatus === 'verified' ? 'Verificată integral' : (pr.reviewStatus === 'partial' ? 'Verificată parțial — audit în curs' : (pr.reviewStatus === 'draft' ? 'Schiță documentară — nevalidată' : 'În verificare legislativă'));
        var sourceLinks = (pr.sourceUrls || []).map(function (url, i) {
          return '<a class="mini-btn" href="' + esc(url) + '" target="_blank" rel="noopener">Sursă oficială ' + (i + 1) + ' ↗</a>';
        }).join('');
        var relatedActLinks = (pr.relatedActIds || []).map(function (actId) {
          var act = actById[actId];
          return act ? '<button type="button" class="mini-btn" data-procedure-act="' + esc(actId) + '">⚖️ ' + esc(act.code) + '</button>' : '';
        }).join('');
        var relatedGuideLinks = (pr.relatedGuideIds || []).map(function (guideId) {
          var guide = chapters.find(function (item) { return item.id === guideId; });
          return guide ? '<button type="button" class="mini-btn" data-procedure-guide="' + esc(guideId) + '">📘 ' + esc(guide.title.replace(/^\d+\.\s*/, '')) + '</button>' : '';
        }).join('');
        var relatedChecklistLinks = (pr.relatedChecklistIds || []).map(function (checkId) {
          var checklist = checklists.find(function (item) { return item.id === checkId; });
          return checklist ? '<button type="button" class="mini-btn" data-open-checklist="' + esc(checkId) + '">📋 ' + esc(checklist.title.replace(/^\d+\.\s*/, '')) + '</button>' : '';
        }).join('');
        var relatedPvLink = (pr.relatedPvModel && D().PV_MODELS[pr.relatedPvModel])
          ? '<button type="button" class="mini-btn primary" data-procedure-pv="' + esc(pr.relatedPvModel) + '">📝 Generator PV (' + esc(pr.relatedPvModel.toUpperCase()) + ')</button>'
          : '';
        var relatedLinks = (relatedActLinks || relatedGuideLinks || relatedChecklistLinks || relatedPvLink)
          ? '<div class="row wrap-row op-field-related-links" style="gap:6px;margin:9px 13px">' + relatedActLinks + relatedGuideLinks + relatedChecklistLinks + relatedPvLink + '</div>'
          : '';
        var stageHtml = stages.map(function (st, si) {
          var sKey = pr.id + ':' + si;
          var sDone = !!opState.procDone[sKey];
          var docsHtml = Array.isArray(st.documents) && st.documents.length
            ? '<div class="op-stage-docs"><b>📄 Documente / acte implicate:</b> ' + st.documents.map(function (d) { return '<span class="op-doc-pill">' + esc(d) + '</span>'; }).join('') + '</div>'
            : '';
          var altHtml = st.alternatives
            ? '<div class="op-stage-alt"><b>🔀 Situații alternative / escaladare:</b> ' + esc(st.alternatives) + '</div>'
            : '';
          return '<section class="op-field-stage' + (sDone ? ' is-done' : '') + '">' +
            '<div class="op-field-stage-head">' +
              '<label class="op-stage-chk"><input type="checkbox" data-proc-stage="' + esc(sKey) + '"' + (sDone ? ' checked' : '') + ' /><span>' + esc(st.title) + '</span></label>' +
            '</div>' +
            '<p class="op-field-stage-objective"><b>Scop:</b> ' + esc(st.objective || '') + '</p>' +
            '<ol>' + (st.actions || []).map(function (action) { return '<li>' + esc(action) + '</li>'; }).join('') + '</ol>' +
            docsHtml +
            altHtml +
            (st.record ? '<p><b>Consemnezi:</b> ' + esc(st.record) + '</p>' : '') +
            (st.next ? '<p><b>Urmează:</b> ' + esc(st.next) + '</p>' : '') +
          '</section>';
        }).join('');
        return '<details id="op-procedure-' + esc(pr.id) + '" class="op-proc-card op-field-procedure-card"' + (isOpen ? ' open' : '') + ' data-field-procedure-id="' + esc(pr.id) + '">' +
          '<summary><span><b>' + (pr.icon || '🧭') + ' ' + esc(pr.title) + '</b></span><span class="row" style="gap:8px;align-items:center"><span class="op-chk-cnt">' + doneStages + '/' + stages.length + ' etape</span><small>' + esc(pr.legalRef || '') + '</small></span></summary>' +
          '<div class="op-chk-prog"><i style="width:' + pctStages + '%"></i></div>' +
          '<p class="op-guide-sum">' + esc(pr.summary || '') + '</p>' +
          '<div class="op-guide-status"><span>' + esc(statusLabel) + '</span>' + (pr.lastVerifiedAt ? '<small>Ultima verificare: ' + esc(pr.lastVerifiedAt) + '</small>' : '') +
            (doneStages > 0 ? '<button type="button" class="mini-btn" data-proc-prog-reset="' + esc(pr.id) + '">↻ Resetează etapele</button>' : '') +
          '</div>' +
          '<div class="op-field-meta"><b>Domeniu:</b> ' + esc(pr.scope || '') + '</div>' +
          '<div class="op-field-meta"><b>Roluri și coordonare:</b> ' + esc(pr.roles || '') + '</div>' +
          relatedLinks +
          '<div class="op-field-stages">' + stageHtml + '</div>' +
          (pr.closingChecks && pr.closingChecks.length ? '<div class="op-field-close"><b>Verificare înainte de încheiere</b><ul>' + pr.closingChecks.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') +
          (pr.guardrails ? '<div class="op-alert warn" style="margin-top:8px"><b>Limite și atenționări:</b> ' + esc(pr.guardrails) + '</div>' : '') +
          (sourceLinks ? '<div class="row wrap-row" style="gap:6px;margin-top:8px">' + sourceLinks + '</div>' : '<p class="hint">Sursele oficiale specifice acestei proceduri nu sunt încă validate; procedura rămâne schiță.</p>') +
        '</details>';
      }).join('') : '<div class="op-wiz-card"><p class="hint" style="margin:0">Nu există proceduri pentru structura sau căutarea selectată.</p></div>';
      return modeBar +
        '<div class="op-guide-intro">🧭 <b>Proceduri operaționale cap-coadă (' + fieldProcedures.length + ' spețe)</b> — de la sesizare/observare până la predare și închiderea intervenției. Poți bifa fiecare etapă pe măsură ce o parcurgi (local pe dispozitiv).</div>' +
        '<div class="op-wiz-card"><label><b>Arma / structura pentru proceduri</b><select id="op-procedure-branch"><option value="">— Selectează o structură —</option>' + procedureBranchOptions + '</select></label></div>' +
        (procedureBranch ? '<div class="op-search-bar" style="margin-bottom:8px"><input type="search" id="op-procedure-search" value="' + esc(pq) + '" placeholder="🔎 Caută în procedurile cap-coadă, documente sau alternative…" /></div>' : '<div class="op-alert warn">Selectează mai întâi arma / structura. Procedurile comune apar în fiecare structură aplicabilă.</div>') +
        '<div class="op-proc-list op-field-procedure-list">' + procedureCards + '</div>';
    }

    if (mode === 'quiz') {
      var qCats = gd.QUIZ_CATS || [];
      var qFiltered = quizAll.filter(function (q) {
        if (opState.quizCat !== 'all' && q.cat !== opState.quizCat) return false;
        if (opState.quizWrongOnly) {
          var pk = opState.quizAnswers[q.id];
          return pk !== undefined && pk !== q.correct;
        }
        return true;
      });
      var answered = 0, correctCnt = 0, wrongCnt = 0;
      quizAll.forEach(function (q) {
        if (opState.quizAnswers[q.id] !== undefined) {
          answered++;
          if (opState.quizAnswers[q.id] === q.correct) correctCnt++;
          else wrongCnt++;
        }
      });
      var pct = answered ? Math.round((correctCnt / answered) * 100) : 0;
      var qCatBar = '<div class="op-cat-chips" style="margin:8px 0">' +
        qCats.map(function (c) {
          var cnt = c.id === 'all' ? quizAll.length : quizAll.filter(function (x) { return x.cat === c.id; }).length;
          return '<button type="button" class="op-cat-chip' + (opState.quizCat === c.id ? ' on' : '') + '" data-qcat="' + esc(c.id) + '">' +
            c.icon + ' ' + esc(c.name) + ' <small>' + cnt + '</small></button>';
        }).join('') +
      '</div>';

      return modeBar +
        '<div class="op-wiz-card">' +
          '<div class="row wrap-row" style="justify-content:space-between;align-items:center;gap:8px">' +
            '<div><h3 style="margin:0">🧠 Quiz Complet Reinstruire Cadre (' + quizAll.length + ' întrebări)</h3><p class="hint" style="margin:2px 0 0">Testează pragurile critice din OG 2/2001, Cod Rutier, Penal/OPP, Silvic SUMAL 2.0, Arme/Explozivi și Frontieră/ISU.</p></div>' +
            '<div class="row wrap-row" style="gap:6px;align-items:center">' +
              '<span class="op-offline-pill">Scor: <b>' + correctCnt + ' / ' + quizAll.length + '</b>' + (answered ? (' · ' + pct + '% din ' + answered) : '') + '</span>' +
              (wrongCnt ? ('<button type="button" class="mini-btn' + (opState.quizWrongOnly ? ' primary' : '') + '" id="op-quiz-wrong">🔁 Doar greșite (' + wrongCnt + ')</button>') : '') +
              '<button type="button" class="mini-btn" id="op-quiz-reset">↻ Reia</button>' +
            '</div>' +
          '</div>' +
          qCatBar +
          '<div class="op-quiz-list">' +
            (qFiltered.length ? qFiltered.map(function (q, qi) {
              var picked = opState.quizAnswers[q.id];
              var done = picked !== undefined;
              return '<div class="op-quiz-card">' +
                '<div class="op-quiz-q"><b>' + (qi + 1) + '.</b> ' + esc(q.q) + '</div>' +
                '<div class="op-quiz-opts">' +
                  q.options.map(function (opt, oi) {
                    var cls = 'op-quiz-opt';
                    if (done) {
                      if (oi === q.correct) cls += ' ok';
                      else if (oi === picked) cls += ' bad';
                    }
                    return '<button type="button" class="' + cls + '" data-quiz-id="' + esc(q.id) + '" data-quiz-opt="' + oi + '">' +
                      '<span>' + String.fromCharCode(65 + oi) + '.</span> ' + esc(opt) +
                    '</button>';
                  }).join('') +
                '</div>' +
                (done ? ('<div class="op-quiz-exp ' + (picked === q.correct ? 'ok' : 'bad') + '">' + (picked === q.correct ? '✅ Corect! ' : '❌ Greșit. ') + esc(q.explain) + '</div>') : '') +
              '</div>';
            }).join('') : '<p class="hint" style="margin:0">Nu ai nicio întrebare greșită în această categorie! 🎉</p>') +
          '</div>' +
        '</div>';
    }

    // Checklist-uri complexe (12 checklist-uri cu CRITIC + bară progres + legătură PV)
    var chkList = checklists.filter(function (pr) {
      return opState.branch === 'all' || !pr.branch || pr.branch.indexOf('all') >= 0 || pr.branch.indexOf(opState.branch) >= 0;
    });
    return modeBar +
      '<div class="op-guide-intro">📋 <b>Checklist-uri Operative de Teren (' + chkList.length + ' proceduri)</b> — bifează pașii pe măsură ce îi parcurgi (starea se păstrează local); pașii marcați <span class="op-crit-pill">CRITIC</span> sunt esențiali împotriva nulității sau a erorilor procedurale.</div>' +
      '<div class="op-proc-list">' +
        chkList.map(function (pr, idx) {
          var steps = pr.steps || [];
          var doneCnt = 0;
          steps.forEach(function (st, si) { if (opState.chkDone[pr.id + ':' + si]) doneCnt++; });
          var pct = steps.length ? Math.round((doneCnt / steps.length) * 100) : 0;
          var checklistOpen = opState.openGuideId === ('checklist:' + pr.id);
          return '<details id="op-checklist-' + esc(pr.id) + '" class="op-proc-card op-chk-card"' + (checklistOpen || (!opState.openGuideId && idx < 3) ? ' open' : '') + '>' +
            '<summary>' +
              '<span><b>' + (pr.icon || '📋') + ' ' + esc(pr.title) + '</b></span>' +
              '<span class="row" style="gap:8px;align-items:center"><span class="op-chk-cnt">' + doneCnt + '/' + steps.length + ' (' + pct + '%)</span><small>' + esc(pr.ref) + '</small></span>' +
            '</summary>' +
            '<div class="op-chk-prog"><i style="width:' + pct + '%"></i></div>' +
            '<ol class="op-proc-steps">' +
              steps.map(function (st, si) {
                var key = pr.id + ':' + si;
                var checked = !!opState.chkDone[key];
                var txt = typeof st === 'string' ? st : st.text;
                var isCrit = typeof st === 'object' && !!st.critical;
                return '<li class="' + (checked ? 'is-done' : '') + '"><label class="chk" style="margin:0;align-items:flex-start"><input type="checkbox" data-chk-key="' + esc(key) + '"' + (checked ? ' checked' : '') + ' /><span>' + (isCrit ? '<span class="op-crit-pill">CRITIC</span> ' : '') + esc(txt) + '</span></label></li>';
              }).join('') +
            '</ol>' +
            '<div class="row wrap-row" style="gap:6px;margin-top:6px">' +
              (pr.pvModel ? ('<button type="button" class="mini-btn primary" data-chk-pv="' + esc(pr.pvModel) + '">📝 Întocmește PV (' + esc(pr.pvModel.toUpperCase()) + ')</button>') : '') +
              (doneCnt > 0 ? ('<button type="button" class="mini-btn" data-chk-reset="' + esc(pr.id) + '">↻ Resetează bifările</button>') : '') +
            '</div>' +
          '</details>';
        }).join('') +
      '</div>';
  }

  /* ---------- Sub-fila 4: Hub Verificări (4 unelte OFFLINE + Portaluri Oficiale Publice + Favorite) ---------- */
  function renderVerifyTab() {
    var vq = (opState.verQuery || '').trim();
    var allV = D().VERIFIERS || [];
    var favMap = opState.verFavs || {};
    var favCount = allV.filter(function (v) { return !!favMap[v.id || v.url]; }).length;
    var filteredV = allV.filter(function (v) {
      if (opState.verFavOnly && !favMap[v.id || v.url]) return false;
      if (opState.verCat !== 'all' && v.cat !== opState.verCat) return false;
      return !vq || matchLawText([v.name, v.desc, v.cat, v.institution || '', v.url].join(' '), vq);
    });
    var cats = {};
    filteredV.forEach(function (v) { (cats[v.cat] = cats[v.cat] || []).push(v); });
    var catInfoMap = Object.assign({
      '🌲 Silvic & Mediu (SUMAL 2.0)': 'Resurse publice pentru trasabilitatea materialului lemnos și protecția mediului.',
      '🚗 Auto, Rutier & Transport': 'Portaluri publice pentru identificarea vehiculelor și verificarea documentelor și operatorilor.',
      '🛂 Frontieră, Documente & Specimene': 'Surse publice pentru specimene de documente și informații de frontieră.',
      '🔍 Persoane & Alerte Polițienești': 'Surse publice sumare; NU înlocuiesc bazele operative cu acces restricționat (eDAC/DEPABD/SIS/Interpol).',
      '⚖️ Firme, Justiție & Plată Amenzi': 'Portaluri legislative, judiciare și administrative publice.',
      '🇪🇺 Resurse UE & Registre Publice': 'Instrumente europene publice pentru registre de societăți, TVA, alerte alimentare și produse periculoase.'
    }, D().VERIFIER_CAT_INFO || {});
    var categories = Array.from(new Set(allV.map(function (v) { return v.cat; })));
    var categoryBar =
      '<div class="op-cat-chips">' +
        '<button type="button" class="op-cat-chip' + (!opState.verFavOnly && opState.verCat === 'all' ? ' on' : '') + '" data-ver-cat="all">Toate categoriile <small>' + allV.length + '</small></button>' +
        '<button type="button" class="op-cat-chip' + (opState.verFavOnly ? ' on' : '') + '" data-ver-fav-only="1">⭐ Favorite <small>' + favCount + '</small></button>' +
        categories.map(function (c) {
          return '<button type="button" class="op-cat-chip' + (!opState.verFavOnly && opState.verCat === c ? ' on' : '') + '" data-ver-cat="' + esc(c) + '">' + esc(c) + ' <small>' + allV.filter(function (v) { return v.cat === c; }).length + '</small></button>';
        }).join('') +
      '</div>';
    var selectedCatAbout = (!opState.verFavOnly && opState.verCat !== 'all' && catInfoMap[opState.verCat])
      ? '<div class="op-ver-cat-about"><b>ℹ️ Despre categoria selectată:</b> ' + esc(catInfoMap[opState.verCat]) + '</div>'
      : '';
    var portalsHtml = Object.keys(cats).length ? Object.keys(cats).map(function (cat) {
      return '<div class="op-ver-cat">' +
        '<div class="op-ver-cat-head"><h4>' + esc(cat) + '</h4><small>' + cats[cat].length + ' ' + (cats[cat].length === 1 ? 'sursă' : 'surse') + '</small></div>' +
        ((opState.verCat === 'all' || opState.verFavOnly) ? ('<p class="op-ver-cat-desc">' + esc(catInfoMap[cat] || 'Resurse publice relevante pentru verificări.') + '</p>') : '') +
        '<div class="op-ver-grid">' +
          cats[cat].map(function (v) {
            var vid = v.id || v.url;
            var isFav = !!favMap[vid];
            var isSummary = v.accessType === 'summary';
            var badgeHtml = isSummary
              ? '<span class="op-ver-badge summary" title="Portal public cu informații sumare — nu înlocuiește bazele operative MAI / eDAC / SIS">ℹ️ Date publice sumare · nu înlocuiește eDAC/SIS</span>'
              : '<span class="op-ver-badge public" title="Registru sau portal oficial public">🌐 Sursă publică</span>';
            return '<div class="op-ver-card-wrap">' +
              '<a class="op-ver-card" href="' + esc(v.url) + '" target="_blank" rel="noopener">' +
                '<span class="op-ver-ico">' + v.icon + '</span>' +
                '<div class="op-ver-body">' +
                  '<b>' + highlightText(v.name, vq) + '&nbsp;↗</b>' +
                  '<div class="op-ver-meta">' +
                    (v.institution ? '<span class="op-ver-inst">' + highlightText(v.institution, vq) + '</span>' : '') +
                    badgeHtml +
                  '</div>' +
                  '<small>' + highlightText(v.desc, vq) + '</small>' +
                '</div>' +
              '</a>' +
              '<button type="button" class="op-ver-fav-btn' + (isFav ? ' on' : '') + '" data-ver-fav="' + esc(vid) + '" title="' + (isFav ? 'Scoate din favorite' : 'Salvează la favorite (acces rapid)') + '" aria-label="Favorite">' + (isFav ? '★' : '☆') + '</button>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';
    }).join('') : '<div class="op-wiz-card"><p class="hint" style="margin:0">' + (opState.verFavOnly ? 'Nu ai marcat încă niciun portal ca favorit. Apasă pe steaua ☆ de pe orice sursă pentru acces rapid.' : ('Niciun portal găsit pentru „' + esc(vq) + '”.')) + '</p></div>';

    return '<div class="op-verify-offline">' +
      '<h3>⚡ Verificatoare & Calculatoare 100% OFFLINE (fără internet)</h3>' +
      '<div class="op-ver-tools">' +
        '<div class="op-vtool">' +
          '<label><b>1. Validator & Decodor CNP România</b></label>' +
          '<div class="row" style="gap:6px"><input type="text" id="v-cnp-in" maxlength="13" inputmode="numeric" placeholder="13 cifre CNP…" class="grow" /><button type="button" class="mini-btn primary" id="v-cnp-go">Verifică</button></div>' +
          '<div id="v-cnp-out" class="op-vtool-out"></div>' +
        '</div>' +
        '<div class="op-vtool">' +
          '<label><b>2. Validator & Decodor Serie Șasiu (VIN — 17 caractere)</b></label>' +
          '<div class="row" style="gap:6px"><input type="text" id="v-vin-in" maxlength="17" placeholder="ex. UU15SD..." class="grow" style="text-transform:uppercase" /><button type="button" class="mini-btn primary" id="v-vin-go">Verifică</button></div>' +
          '<div id="v-vin-out" class="op-vtool-out"></div>' +
        '</div>' +
        '<div class="op-vtool">' +
          '<label><b>3. Calculator Rapid Viteză & Amendă Rutieră (OUG 195/2002)</b></label>' +
          '<div class="row wrap-row" style="gap:6px">' +
            '<input type="number" id="v-spd-lim" value="50" min="10" max="130" style="width:82px" title="Limită sector (km/h)" placeholder="Lim." />' +
            '<input type="number" id="v-spd-val" value="105" min="10" max="300" style="width:90px" title="Viteză radar (km/h)" placeholder="Radar" />' +
            '<button type="button" class="mini-btn primary" id="v-spd-go">Calculează</button>' +
          '</div>' +
          '<div id="v-spd-out" class="op-vtool-out"></div>' +
        '</div>' +
        '<div class="op-vtool full">' +
          '<label><b>4. Decodor & Validator Cifre Control MRZ (CI / CEI / Pașaport ICAO 9303)</b></label>' +
          '<textarea id="v-mrz-in" rows="2" placeholder="Lipește 2–3 linii MRZ sau încarcă o poză cu actul pentru extragere automată…"></textarea>' +
          '<div class="row wrap-row" style="gap:6px;margin-top:6px"><button type="button" class="mini-btn primary" id="v-mrz-go">Verifică MRZ</button><label class="mini-btn op-file-btn">🖼️ Scanează poză act<input type="file" id="v-mrz-file" accept="image/*" capture="environment" style="display:none" /></label><button type="button" class="mini-btn" id="v-mrz-send-pv">→ Trimite datele direct în Wizard PV</button></div>' +
          '<div id="v-mrz-out" class="op-vtool-out"></div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="op-verify-online">' +
      '<div class="row wrap-row" style="justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">' +
        '<h3 style="margin:0">🌐 Resurse de verificare (' + allV.length + ' portaluri și registre publice — SUMAL 2.0, RAR, AIDA, PRADO, ANAF, UE)</h3>' +
      '</div>' +
      '<div class="op-alert warn" style="margin-bottom:8px">ℹ️ <b>Delimitare surse:</b> Portalurile de mai jos sunt <b>surse publice oficiale</b>. Unele afișează doar date sumare și <b>NU înlocuiesc bazele operative cu acces restricționat</b> (eDAC, DEPABD, SIS, Interpol, SNRI).</div>' +
      '<div class="op-search-bar" style="margin-bottom:10px">' +
        '<input type="search" id="v-portal-search" value="' + esc(vq) + '" placeholder="🔎 Caută după denumire, instituție, categorie sau subiect…" />' +
      '</div>' + categoryBar + selectedCatAbout + portalsHtml +
    '</div>';
  }

  /* ---------- Sub-fila 5: Acces & Statut ---------- */
  function renderAccessTab(acc) {
    return '<div class="op-wiz-card">' +
      '<h3>🔐 Statut Acces Operativ</h3>' +
      '<div class="op-alert ok">✓ <b>Acces activ și salvat offline pe acest dispozitiv</b><br>Metodă: ' + esc(acc.method === 'supabase' ? 'Cont aprobat manual' : 'Cod de acces verificat') + ' · ' + esc(acc.label || '') + '<br>Ultima actualizare bază legislativă offline: <b>' + esc(D().UPDATED_AT) + '</b></div>' +
      '<p class="hint">Legislația României (<code>legislatie.just.ro</code>) nu oferă un API public automat pentru browsere; baza offline din aplicație este actualizată periodic și include link direct către textul consolidat oficial la fiecare articol pentru verificare live.</p>' +
      '<p class="hint"><b>Confidențialitate & GDPR:</b> Datele personale ale contravenienților din Wizard PV și din ciornele locale rămân strict pe acest dispozitiv (nu se sincronizează niciodată în cloud / Supabase) și pot fi șterse oricând prin butonul „🗑️ Curăță date”.</p>' +
      '<div class="row wrap-row" style="gap:8px;margin-top:10px">' +
        '<button type="button" class="mini-btn danger" id="op-revoke-local">🔒 Dezactivează Modul Operativ pe acest dispozitiv</button>' +
      '</div>' +
    '</div>';
  }

  /* ---------- Event Binding ---------- */
  function bindOperativeEvents(host) {
    var bsel = $('op-branch-sel');
    if (bsel) bsel.onchange = function () {
      opState.branch = bsel.value;
      if (opState.branch !== 'all' && D().PV_MODELS[opState.branch] && !opState.pv.items.length) {
        opState.pv.model = opState.branch;
      }
      pushOperativeHistory();
      renderOperative();
    };
    host.querySelectorAll('.op-subtabs [data-st]').forEach(function (b) {
      b.onclick = function () {
        stopCamera();
        var nextSt = b.dataset.st;
        if (nextSt !== opState.subtab) {
          opState.subtab = nextSt;
          if (typeof window.pushAppHistory === 'function') window.pushAppHistory({ ptView: 'operativ', opSubtab: nextSt });
        }
        renderOperative();
      };
    });

    // Sub-nav intern Proces-Verbal (Wizard / Tipizate / Activitate) + Cross-links
    host.querySelectorAll('[data-pv-view]').forEach(function (b) {
      b.onclick = function () { stopCamera(); opState.pvView = b.dataset.pvView; saveUiSess(); pushOperativeHistory(); renderOperative(); };
    });
    var gLeg = $('pv-goto-leg');
    if (gLeg) gLeg.onclick = function () { opState.subtab = 'leg'; saveUiSess(); renderOperative(); };
    var gOg2 = $('pv-goto-og2');
    if (gOg2) gOg2.onclick = function () { openGuideChapter('ch-pv-og2-complet'); };

    // Ghid & Proceduri: sub-bar + căutare + categorii + cross-links + checklist + quiz
    host.querySelectorAll('[data-proc-mode]').forEach(function (b) {
      b.onclick = function () { opState.procMode = b.dataset.procMode; opState.openGuideId = null; saveUiSess(); pushOperativeHistory(); renderOperative(); };
    });
    host.querySelectorAll('.op-guide-card').forEach(function (card) {
      var summary = card.querySelector('summary');
      if (!summary) return;
      summary.addEventListener('click', function () {
        var opening = !card.open;
        opState.openGuideId = opening ? card.id.replace(/^op-guide-/, '') : null;
        saveUiSess();
        pushOperativeHistory();
        if (opening) host.querySelectorAll('.op-guide-card').forEach(function (other) { if (other !== card) other.open = false; });
      });
    });
    host.querySelectorAll('.op-field-procedure-card').forEach(function (card) {
      var summary = card.querySelector('summary');
      if (!summary) return;
      summary.addEventListener('click', function () {
        var opening = !card.open;
        opState.openGuideId = opening ? ('procedure:' + card.dataset.fieldProcedureId) : null;
        saveUiSess();
        pushOperativeHistory();
        if (opening) host.querySelectorAll('.op-field-procedure-card').forEach(function (other) { if (other !== card) other.open = false; });
      });
    });
    var gsrch = $('op-g-search');
    if (gsrch) {
      gsrch.oninput = function () {
        opState.guideQuery = gsrch.value;
        saveUiSess();
        var pos = gsrch.selectionStart;
        renderOperative();
        var g2 = $('op-g-search');
        if (g2) { g2.focus(); try { g2.setSelectionRange(pos, pos); } catch (e) {} }
      };
      gsrch.onchange = function () { opState.guideQuery = gsrch.value; saveUiSess(); pushOperativeHistory(); };
    }
    var procedureSearch = $('op-procedure-search');
    if (procedureSearch) {
      procedureSearch.oninput = function () {
        opState.guideQuery = procedureSearch.value;
        saveUiSess();
        var pos = procedureSearch.selectionStart;
        renderOperative();
        var p2 = $('op-procedure-search');
        if (p2) { p2.focus(); try { p2.setSelectionRange(pos, pos); } catch (e) {} }
      };
      procedureSearch.onchange = function () { opState.guideQuery = procedureSearch.value; saveUiSess(); pushOperativeHistory(); };
    }
    var procedureBranchSelect = $('op-procedure-branch');
    if (procedureBranchSelect) procedureBranchSelect.onchange = function () {
      opState.guideBranch = procedureBranchSelect.value;
      opState.guideQuery = '';
      opState.openGuideId = null;
      saveUiSess(); pushOperativeHistory(); renderOperative();
    };
    var guideCatSelect = $('op-guide-cat');
    if (guideCatSelect) guideCatSelect.onchange = function () { opState.guideCat = guideCatSelect.value; opState.openGuideId = null; pushOperativeHistory(); renderOperative(); };
    var gbranch = $('op-guide-branch');
    if (gbranch) gbranch.onchange = function () { opState.guideBranch = gbranch.value; opState.guideCat = 'all'; opState.guideQuery = ''; opState.openGuideId = null; saveUiSess(); pushOperativeHistory(); renderOperative(); };
    var grst = $('op-g-reset');
    if (grst) grst.onclick = function () { opState.guideCat = 'all'; opState.guideQuery = ''; opState.openGuideId = null; saveUiSess(); pushOperativeHistory(); renderOperative(); };
    host.querySelectorAll('[data-procedure-act]').forEach(function (b) {
      b.onclick = function () {
        opState.subtab = 'leg';
        opState.actFilter = b.dataset.procedureAct || 'all';
        opState.catFilter = 'all';
        opState.branch = 'all';
        opState.query = '';
        saveUiSess();
        pushOperativeHistory();
        renderOperative();
      };
    });
    host.querySelectorAll('[data-proc-stage]').forEach(function (el) {
      el.onchange = function () {
        if (el.checked) opState.procDone[el.dataset.procStage] = 1;
        else delete opState.procDone[el.dataset.procStage];
        saveProcDone(opState.procDone);
        renderOperative();
      };
    });
    host.querySelectorAll('[data-proc-prog-reset]').forEach(function (b) {
      b.onclick = function () {
        var prefix = b.dataset.procProgReset + ':';
        Object.keys(opState.procDone).forEach(function (k) { if (k.indexOf(prefix) === 0) delete opState.procDone[k]; });
        saveProcDone(opState.procDone);
        renderOperative();
      };
    });
    host.querySelectorAll('[data-procedure-guide]').forEach(function (b) {
      b.onclick = function () { openGuideChapter(b.dataset.procedureGuide); };
    });
    host.querySelectorAll('[data-procedure-pv]').forEach(function (b) {
      b.onclick = function () {
        var mdlId = b.dataset.procedurePv;
        opState.subtab = 'pv';
        opState.pvView = 'wizard';
        if (mdlId && D().PV_MODELS[mdlId]) {
          opState.pv.model = mdlId;
          opState.pv.series = D().PV_MODELS[mdlId].defaultSeries || opState.pv.series;
        }
        opState.pvStep = 1;
        schedulePvAutosave();
        saveUiSess();
        pushOperativeHistory();
        renderOperative();
      };
    });
    host.querySelectorAll('[data-open-checklist]').forEach(function (b) {
      b.onclick = function () {
        var checklistId = b.dataset.openChecklist;
        var chk = (G().CHECKLISTS || []).find(function (c) { return c.id === checklistId; });
        if (chk && opState.branch !== 'all' && chk.branch && chk.branch.indexOf('all') < 0 && chk.branch.indexOf(opState.branch) < 0) {
          opState.branch = 'all';
        }
        opState.procMode = 'checklist';
        opState.openGuideId = 'checklist:' + checklistId;
        saveUiSess();
        pushOperativeHistory();
        renderOperative();
        setTimeout(function () {
          var target = document.getElementById('op-checklist-' + checklistId);
          if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      };
    });
    host.querySelectorAll('[data-gact-ch]').forEach(function (b) {
      b.onclick = function () {
        var ch = (G().CHAPTERS || []).find(function (x) { return x.id === b.dataset.gactCh; });
        var act = ch && ch.actions ? ch.actions[Number(b.dataset.gactIdx)] : null;
        if (!act) return;
        if (act.type === 'leg') {
          opState.subtab = 'leg';
          opState.actFilter = act.actId || 'all';
          opState.catFilter = 'all';
          opState.branch = 'all';
          opState.query = '';
          saveUiSess();
          pushOperativeHistory();
          renderOperative();
        } else if (act.type === 'pv') {
          opState.subtab = 'pv';
          opState.pvView = 'wizard';
          if (act.model && D().PV_MODELS[act.model]) {
            opState.pv.model = act.model;
            opState.pv.series = D().PV_MODELS[act.model].defaultSeries || opState.pv.series;
          }
          opState.pvStep = 1;
          schedulePvAutosave();
          saveUiSess();
          pushOperativeHistory();
          renderOperative();
        } else if (act.type === 'verify') {
          opState.subtab = 'verify';
          saveUiSess();
          pushOperativeHistory();
          renderOperative();
        } else if (act.type === 'checklist') {
          opState.procMode = 'checklist';
          saveUiSess();
          pushOperativeHistory();
          renderOperative();
        }
      };
    });
    host.querySelectorAll('[data-chk-key]').forEach(function (el) {
      el.onchange = function () {
        if (el.checked) opState.chkDone[el.dataset.chkKey] = 1;
        else delete opState.chkDone[el.dataset.chkKey];
        saveChkDone(opState.chkDone);
        renderOperative();
      };
    });
    host.querySelectorAll('[data-chk-reset]').forEach(function (b) {
      b.onclick = function () {
        var prefix = b.dataset.chkReset + ':';
        Object.keys(opState.chkDone).forEach(function (k) { if (k.indexOf(prefix) === 0) delete opState.chkDone[k]; });
        saveChkDone(opState.chkDone);
        renderOperative();
      };
    });
    host.querySelectorAll('[data-chk-pv]').forEach(function (b) {
      b.onclick = function () {
        var mdlId = b.dataset.chkPv;
        opState.subtab = 'pv';
        opState.pvView = 'wizard';
        if (mdlId && D().PV_MODELS[mdlId]) {
          opState.pv.model = mdlId;
          opState.pv.series = D().PV_MODELS[mdlId].defaultSeries || opState.pv.series;
        }
        opState.pvStep = 1;
        schedulePvAutosave();
        saveUiSess();
        pushOperativeHistory();
        renderOperative();
      };
    });

    // Quiz
    host.querySelectorAll('[data-qcat]').forEach(function (b) {
      b.onclick = function () { opState.quizCat = b.dataset.qcat; opState.quizWrongOnly = false; renderOperative(); };
    });
    var qwo = $('op-quiz-wrong');
    if (qwo) qwo.onclick = function () { opState.quizWrongOnly = !opState.quizWrongOnly; renderOperative(); };
    host.querySelectorAll('[data-quiz-id]').forEach(function (b) {
      b.onclick = function () {
        opState.quizAnswers[b.dataset.quizId] = Number(b.dataset.quizOpt);
        renderOperative();
      };
    });
    var qrst = $('op-quiz-reset');
    if (qrst) qrst.onclick = function () { opState.quizAnswers = {}; opState.quizWrongOnly = false; renderOperative(); };

    // Ghid rapid operativ
    var qgh = $('op-qg-hide');
    if (qgh) qgh.onclick = function () { if (window.OperativeActivity) OperativeActivity.setGuideHidden(true); renderOperative(); };
    var qgs = $('op-qg-show');
    if (qgs) qgs.onclick = function () { if (window.OperativeActivity) OperativeActivity.setGuideHidden(false); renderOperative(); };

    // Tipizate & Activitatea mea (în sub-vederea Proces-Verbal)
    if (opState.subtab === 'pv' && opState.pvView === 'tipizate' && window.OperativeActivity) {
      OperativeActivity.bindTipizateEvents(host, loadPvTemplate);
    }
    if (opState.subtab === 'pv' && opState.pvView === 'activity' && window.OperativeActivity) {
      OperativeActivity.bindActivityEvents(host, resumePvDraft, function () {
        startNewPvFlow();
      });
    }

    // Legislație (Categorii, Acte, Full-text Search, Fișă detaliată, Fără duplicate, Cross-link Ghid)
    var srch = $('op-search');
    if (srch) srch.oninput = function () {
      opState.query = srch.value;
      var pos = srch.selectionStart;
      renderOperative();
      var s2 = $('op-search');
      if (s2) { s2.focus(); try { s2.setSelectionRange(pos, pos); } catch (e) {} }
    };
    host.querySelectorAll('[data-cat-f]').forEach(function (b) {
      b.onclick = function () { opState.catFilter = b.dataset.catF; opState.actFilter = 'all'; renderOperative(); };
    });
    host.querySelectorAll('[data-nature-f]').forEach(function (b) {
      b.onclick = function () { opState.natureFilter = b.dataset.natureF || 'all'; saveUiSess(); renderOperative(); };
    });
    host.querySelectorAll('[data-pick-act]').forEach(function (b) {
      b.onclick = function () { opState.actFilter = b.dataset.pickAct; opState.catFilter = 'all'; opState.branch = 'all'; opState.natureFilter = 'all'; opState.query = ''; renderOperative(); };
    });
    host.querySelectorAll('[data-open-guide]').forEach(function (b) {
      b.onclick = function () { openGuideChapter(b.dataset.openGuide); };
    });
    host.querySelectorAll('[data-goto-tipizate]').forEach(function (b) {
      b.onclick = function () { opState.subtab = 'pv'; opState.pvView = 'tipizate'; saveUiSess(); pushOperativeHistory(); renderOperative(); };
    });
    host.querySelectorAll('[data-open-wiz-only]').forEach(function (b) {
      b.onclick = function () { opState.subtab = 'pv'; opState.pvView = 'wizard'; opState.pvStep = 3; saveUiSess(); pushOperativeHistory(); renderOperative(); };
    });
    host.querySelectorAll('[data-rm-pv]').forEach(function (b) {
      b.onclick = function () { removeOffenseFromPv(b.dataset.rmPv); };
    });
    var showAllM = $('op-show-all-matches');
    if (showAllM) showAllM.onclick = function () { opState.branch = 'all'; opState.catFilter = 'all'; opState.actFilter = 'all'; opState.natureFilter = 'all'; opState.favOnly = false; renderOperative(); };
    var asel = $('op-act-filter');
    if (asel) asel.onchange = function () { opState.actFilter = asel.value; opState.catFilter = 'all'; renderOperative(); };
    var rfilt = $('op-reset-filters');
    if (rfilt) rfilt.onclick = function () { opState.query = ''; opState.catFilter = 'all'; opState.actFilter = 'all'; opState.branch = 'all'; opState.natureFilter = 'all'; opState.favOnly = false; renderOperative(); };
    host.querySelectorAll('[data-open-art]').forEach(function (el) {
      el.onclick = function () {
        var off = allOffenses().find(function (x) { return x.id === el.dataset.openArt; });
        if (off && window.OperativeActivity && OperativeActivity.openArticleModal) {
          OperativeActivity.openArticleModal(off, Number(opState.pointValue) || 216.25, addOffenseToPv, function (id) {
            addOffenseToPv(id, true); opState.subtab = 'pv'; opState.pvView = 'wizard'; opState.pvStep = 3; renderOperative();
          });
        }
      };
    });
    var ft = $('op-fav-toggle');
    if (ft) ft.onclick = function () { opState.favOnly = !opState.favOnly; renderOperative(); };
    var gpv = $('op-go-pv');
    if (gpv) gpv.onclick = function () { opState.subtab = 'pv'; opState.pvView = 'wizard'; opState.pvStep = 3; renderOperative(); };
    host.querySelectorAll('[data-fav]').forEach(function (b) {
      b.onclick = function () { var f = loadFavs(); if (f[b.dataset.fav]) delete f[b.dataset.fav]; else f[b.dataset.fav] = 1; saveFavs(f); renderOperative(); };
    });
    host.querySelectorAll('[data-add-pv]').forEach(function (b) {
      b.onclick = function () { addOffenseToPv(b.dataset.addPv); };
    });
    host.querySelectorAll('[data-add-open]').forEach(function (b) {
      b.onclick = function () { addOffenseToPv(b.dataset.addOpen, true); opState.subtab = 'pv'; opState.pvView = 'wizard'; opState.pvStep = 3; renderOperative(); };
    });

    // Wizard PV
    var pnew = $('pv-new-btn');
    if (pnew) pnew.onclick = function () { startNewPvFlow(); };
    var dmRest = $('pv-dismiss-restored');
    if (dmRest) dmRest.onclick = function () { pvAutosaveRestored = false; renderOperative(); };
    host.querySelectorAll('[data-pv-step]').forEach(function (b) {
      b.onclick = function () { stopCamera(); if (!opState.pv.model && Number(b.dataset.pvStep) > 1) { uiToast('Alege mai întâi structura și formularul.', 'err'); return; } opState.pvStep = Number(b.dataset.pvStep); opState.pvBlankMode = false; schedulePvAutosave(); renderOperative(); };
    });
    var qb = $('pv-quick-blank');
    if (qb) qb.onclick = function () { stopCamera(); if (!opState.pv.model) { uiToast('Alege mai întâi structura și formularul.', 'err'); return; } opState.pvBlankMode = true; opState.pvStep = 5; renderOperative(); };
    var wp = $('pv-wipe-pii');
    if (wp) wp.onclick = wipePersonData;
    var ps = $('pv-prev-step');
    if (ps) ps.onclick = function () { stopCamera(); if (opState.pvStep > 1) { opState.pvStep--; schedulePvAutosave(); renderOperative(); } };
    var ns = $('pv-next-step');
    if (ns) ns.onclick = function () { stopCamera(); if (!opState.pv.model) { uiToast('Alege mai întâi structura și formularul.', 'err'); return; } if (opState.pvStep < 5) { opState.pvStep++; schedulePvAutosave(); renderOperative(); } };

    // Rutieră Anexa 1 / Anexa 2 (Ordin MAI 125/2018)
    host.querySelectorAll('[data-rut-annex]').forEach(function (b) {
      b.onclick = function () {
        opState.pv.rutieraAnnex = b.dataset.rutAnnex === 'anexa2' ? 'anexa2' : 'anexa1';
        schedulePvAutosave();
        renderOperative();
      };
    });

    // Silvic previzualizare Anexa 1 / Anexa 2 / Anexa 3
    host.querySelectorAll('[data-silvic-tab]').forEach(function (b) {
      b.onclick = function () {
        opState.pv.silvicPreviewTab = b.dataset.silvicTab || 'anexa1';
        renderOperative();
      };
    });

    // Silvic Anexa 3 — inventar bunuri (categoria 6.1/6.2 pornește mereu goală, selecție explicită)
    var silvAdd = $('pv-silv-add-item');
    if (silvAdd) silvAdd.onclick = function () {
      if (!Array.isArray(opState.pv.silvicItems)) opState.pv.silvicItems = [];
      opState.pv.silvicItems.push({ id: 'si_' + Date.now() + '_' + opState.pv.silvicItems.length, desc: '', qty: '', unit: 'm³', valueLei: '', category: '' });
      schedulePvAutosave();
      renderOperative();
    };
    host.querySelectorAll('[data-silv-idx]').forEach(function (el) {
      var ev = el.tagName === 'SELECT' ? 'onchange' : 'oninput';
      el[ev] = function () {
        if (!Array.isArray(opState.pv.silvicItems)) opState.pv.silvicItems = [];
        var it = opState.pv.silvicItems[Number(el.dataset.silvIdx)];
        if (!it) return;
        it[el.dataset.silvK] = el.value;
        schedulePvAutosave();
        if (el.dataset.silvK === 'category') renderOperative();
      };
    });
    host.querySelectorAll('[data-silv-del]').forEach(function (b) {
      b.onclick = function () {
        if (!Array.isArray(opState.pv.silvicItems)) return;
        opState.pv.silvicItems.splice(Number(b.dataset.silvDel), 1);
        schedulePvAutosave();
        renderOperative();
      };
    });

    // Câmpuri PV
    host.querySelectorAll('[data-pv]').forEach(function (el) {
      var ev = (el.tagName === 'SELECT') ? 'onchange' : 'oninput';
      el[ev] = function () {
        var k = el.dataset.pv;
        var previousValue = opState.pv[k];
        opState.pv[k] = el.value;
        if (k === 'agentUnit' && (!opState.pv.receiptSubmitUnit || opState.pv.receiptSubmitUnit === previousValue)) {
          opState.pv.receiptSubmitUnit = el.value;
        }
        if (k === 'model') {
          var m = D().PV_MODELS[el.value];
          if (m) opState.pv.series = m.defaultSeries || opState.pv.series;
          schedulePvAutosave();
          renderOperative();
        } else if (k === 'cnp') {
          var r = applyCnpToPv(el.value);
          schedulePvAutosave();
          if (el.value.replace(/\D/g, '').length === 13 && r.valid) renderOperative();
        } else if (k === 'absentReason' || k === 'courtBasis' || k === 'paymentChannel') {
          schedulePvAutosave();
          renderOperative();
        } else {
          schedulePvAutosave();
        }
        if (opState.pv.rememberAgent && /^(series|locality|county|agentName|agentUnit)$/.test(k)) {
          saveAgent({
            series: opState.pv.series, locality: opState.pv.locality,
            county: opState.pv.county, agentName: opState.pv.agentName, agentUnit: opState.pv.agentUnit,
            rememberAgent: true
          });
        }
      };
    });
    host.querySelectorAll('[data-pv-chk]').forEach(function (el) {
      el.onchange = function () {
        var k = el.dataset.pvChk;
        opState.pv[k] = el.checked;
        if (k === 'rememberAgent' && !el.checked) saveAgent({ rememberAgent: false });
        if (k === 'rememberAgent' && el.checked) {
          saveAgent({
            series: opState.pv.series, locality: opState.pv.locality,
            county: opState.pv.county, agentName: opState.pv.agentName, agentUnit: opState.pv.agentUnit,
            rememberAgent: true
          });
        }
        if (k === 'hasObjections' && !el.checked) opState.pv.objections = 'Nu are obiecțiuni.';
        if (k === 'hasObjections' && el.checked && opState.pv.objections === 'Nu are obiecțiuni.') opState.pv.objections = '';
        if (k === 'silvicHasRetention' && el.checked && !opState.pv.silvicRetentionDate) {
          opState.pv.silvicRetentionDate = opState.pv.date || todayRo();
        }
        schedulePvAutosave();
        renderOperative();
      };
    });
    host.querySelectorAll('[data-ptype]').forEach(function (b) {
      b.onclick = function () { opState.pv.personType = b.dataset.ptype; schedulePvAutosave(); renderOperative(); };
    });

    // Camera & MRZ
    var cs = $('op-cam-start'); if (cs) cs.onclick = startCamera;
    var cst = $('op-cam-stop'); if (cst) cst.onclick = stopCamera;
    var csnap = $('op-cam-snap'); if (csnap) csnap.onclick = function () { scanCurrentCameraFrame(true); };
    var mfile = $('op-mrz-file');
    if (mfile) mfile.onchange = function () {
      if (mfile.files && mfile.files[0]) {
        scanMrzPhotoFile(mfile.files[0], 'pv');
        mfile.value = '';
      }
    };
    var minp = $('op-mrz-input');
    if (minp) minp.onpaste = function () {
      setTimeout(function () {
        var v = (minp.value || '').trim();
        if (v.split(/\r?\n/).filter(function (l) { return l.trim().length >= 24; }).length >= 2) {
          applyMrzToPv(v);
        }
      }, 60);
    };
    var mdemo = $('op-mrz-demo');
    if (mdemo) mdemo.onclick = function () {
      var el = $('op-mrz-input');
      if (el) el.value = 'IDROUPOPESCU<<ANDREI<<<<<<<<<<<<<<<<\nTM123456<0ROU9504121M300412413501290';
    };
    var mgo = $('op-mrz-parse');
    if (mgo) mgo.onclick = function () { applyMrzToPv(($('op-mrz-input') || {}).value || ''); };

    // Pas 3: Concurs & Slider
    var qadd = $('pv-quick-add-sel');
    if (qadd) qadd.onchange = function () { if (qadd.value) { addOffenseToPv(qadd.value); } };
    var cadd = $('pv-add-custom'); if (cadd) cadd.onclick = addCustomOffenseToPv;
    host.querySelectorAll('[data-del-item]').forEach(function (b) {
      b.onclick = function () { opState.pv.items.splice(Number(b.dataset.delItem), 1); schedulePvAutosave(); renderOperative(); };
    });
    host.querySelectorAll('[data-it-idx]').forEach(function (el) {
      var ev = el.tagName === 'SELECT' ? 'onchange' : 'oninput';
      el[ev] = function () {
        var it = opState.pv.items[Number(el.dataset.itIdx)];
        if (!it) return;
        it[el.dataset.itK] = el.value;
        schedulePvAutosave();
        if (el.dataset.itK === 'mode') renderOperative();
      };
    });
    host.querySelectorAll('[data-slider-idx]').forEach(function (el) {
      el.oninput = function () {
        var idx = Number(el.dataset.sliderIdx);
        var it = opState.pv.items[idx];
        if (!it) return;
        it.amountLei = Number(el.value);
        var lbl = $('pv-sval-' + idx); if (lbl) lbl.textContent = it.amountLei + ' lei';
        var tot = computePvTotals();
        var tb = host.querySelector('.op-tot-bar b');
        if (tb) tb.textContent = tot.totalFine + ' lei';
        schedulePvAutosave();
      };
    });
    host.querySelectorAll('[data-set-amt]').forEach(function (b) {
      b.onclick = function () {
        var parts = b.dataset.setAmt.split(':');
        var it = opState.pv.items[Number(parts[0])];
        if (it) { it.amountLei = Number(parts[1]); schedulePvAutosave(); renderOperative(); }
      };
    });

    // Pas 5: Print numai după verificarea formularului oficial curent și a numărului de exemplare
    var tbMk = $('pv-toggle-markers');
    if (tbMk) tbMk.onclick = function () { opState.showMarkers = !opState.showMarkers; saveUiSess(); renderOperative(); };
    var tbBlank = $('pv-toggle-blank');
    if (tbBlank) tbBlank.onclick = function () { opState.pvBlankMode = !opState.pvBlankMode; renderOperative(); };

    function openPvPrintWindow(withMarkers) {
      var mdl = D().PV_MODELS[opState.pv.model];
      if (!mdl || mdl.formVerifiedCurrent !== true || !mdl.formSourceUrl || !mdl.formVerifiedAt || !(Number(mdl.exemplars) > 0)) {
        uiToast('⛔ Tipărirea este blocată: formularul oficial curent nu a fost verificat și reprodus fidel.', 'err');
        return false;
      }
      var html = buildAllExemplarsHtml(opState.pvBlankMode, withMarkers);
      var w = window.open('', '_blank', 'width=900,height=960');
      if (!w) { uiToast('Permite ferestrele pop-up pentru printare PDF.'); return; }
      w.document.write(
        '<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>Proces-Verbal (' + mdl.exemplars + ' exemplare' + (withMarkers ? ' — cu markere' : ' — curat') + ')</title>' +
        '<style>*{box-sizing:border-box}body{margin:0;padding:0;font-family:"Times New Roman",Georgia,serif;color:#111;font-size:10pt;line-height:1.35}' +
        '.pv-page{width:210mm;min-height:282mm;padding:9mm 13mm;margin:0 auto;page-break-after:always;position:relative;border:0}' +
        '.pv-page:last-child{page-break-after:auto}' +
        '.pv-tricolor{display:grid;grid-template-columns:1fr 1fr 1fr;height:3px;margin-bottom:6px}.pv-tricolor i:nth-child(1){background:#002B7F}.pv-tricolor i:nth-child(2){background:#FCD116}.pv-tricolor i:nth-child(3){background:#CE1126}' +
        '.pv-custody{border:1.5px solid #1d4ed8;background:#eff6ff;color:#1e3a8a;padding:5px 8px;margin-bottom:7px;font-family:system-ui,sans-serif;font-size:8.2pt;line-height:1.35;border-radius:4px}' +
        '.pv-custody b{display:block;font-size:8.6pt;margin-bottom:1px}.pv-cust-offender{border-color:#047857;background:#ecfdf5;color:#065f46}.pv-cust-cotor{border-color:#6b7280;background:#f3f4f6;color:#374151}' +
        '.pv-official-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:1.5px solid #111;padding-bottom:5px;margin-bottom:6px}' +
        '.pv-hdr{font-weight:700;font-size:9.3pt;line-height:1.25;text-align:left}' +
        '.pv-series-box{border:1.5px solid #111;padding:4px 8px;text-align:right;min-width:175px}' +
        '.pv-ex-num{font-size:8.3pt;font-weight:700;text-transform:uppercase;border-bottom:1px solid #888;padding-bottom:2px;margin-bottom:3px}' +
        '.pv-sn-line{font-size:10.3pt;font-weight:700}.pv-red{color:#b91c1c;font-size:11.3pt}' +
        '.pv-title-row{text-align:center;margin:4px 0 6px}.pv-title-row h4{margin:0;font-size:12pt;letter-spacing:.07em}' +
        '.pv-page p{margin:3px 0;text-align:justify}' +
        '.pv-filled{font-weight:700;color:#0b2a5b;text-decoration:underline dotted #555}.pv-blank{color:#777}' +
        '.pv-missing{color:#b91c1c;font-weight:700;background:#fee2e2;padding:0 3px;border-radius:3px;font-family:system-ui,sans-serif;font-size:8.2pt}' +
        '.pv-cnp-boxes{display:inline-flex;vertical-align:middle;margin:0 2px}.pv-cnp-boxes i{font-style:normal;display:inline-block;width:13px;height:15px;line-height:15px;text-align:center;border:1px solid #222;border-right:0;font-size:9pt;font-weight:700}.pv-cnp-boxes i:last-child{border-right:1px solid #222}.pv-cnp-miss i{border-color:#b91c1c;background:#fff5f5}' +
        '.pv-tbl{width:100%;border-collapse:collapse;margin:5px 0;font-size:8.8pt}.pv-tbl th,.pv-tbl td{border:1px solid #222;padding:3px 5px;text-align:left;vertical-align:top}.pv-tbl th{background:#f1f5f9;font-weight:700}.pv-tbl-silvic th{background:#dcfce7}' +
        '.pv-check-grid{display:grid;grid-template-columns:1fr 1fr;gap:3px 10px;margin-top:3px}.pv-chkbox{font-family:DejaVu Sans,sans-serif;font-weight:700;font-size:10.5pt}' +
        '.pv-signs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:9px;padding-top:5px;border-top:1px solid #444;text-align:center;font-size:9pt}' +
        '.pv-signs-4{grid-template-columns:repeat(4,1fr)}' +
        '.pv-sign-note{display:block;font-family:system-ui,sans-serif;font-size:7.3pt;color:#b91c1c;font-weight:600}' +
        '.pv-cut{margin:8px 0 5px;text-align:center;font-size:8pt;color:#444;letter-spacing:1px}' +
        '.pv-slip{border:1.5px solid #111;padding:6px 9px}.pv-slip h4{text-align:center;margin:2px 0 4px;letter-spacing:.12em;font-size:10.2pt}' +
        '.pv-slip-tag{font-family:system-ui,sans-serif;font-size:7.6pt;font-weight:700;color:#065f46;background:#ecfdf5;border:1px dashed #047857;padding:2px 6px;margin-bottom:4px;text-align:center}' +
        '.pv-slip-tag.agent{color:#1e3a8a;background:#eff6ff;border-color:#1d4ed8}' +
        '.pv-spec-box{border:1px solid #333;background:#f8fafc;padding:4px 7px;margin:4px 0;font-size:9pt}.pv-spec-silvic{background:#f0fdf4;border-color:#166534}' +
        '.pv-watermark{margin-top:7px;font-size:7.4pt;color:#666;text-align:center;border-top:1px dashed #ccc;padding-top:3px}' +
        '@media print{@page{size:A4;margin:0}}</style></head><body>' + html + '<script>window.onload=function(){window.print();};<\/script></body></html>'
      );
      w.document.close();
    }
    var prClean = $('pv-print-clean');
    if (prClean) prClean.onclick = function () { openPvPrintWindow(false); };
    var prMarked = $('pv-print-marked');
    if (prMarked) prMarked.onclick = function () { openPvPrintWindow(true); };

    var svDraft = $('pv-save-draft');
    if (svDraft) svDraft.onclick = function () {
      if (window.OperativeActivity) {
        OperativeActivity.savePvDraft(opState.pv, computePvTotals(), 'in_lucru');
        flushPvAutosave();
        uiToast('💾 PV-ul a fost salvat local în „📝 Proces-Verbal → PV în lucru”.', 'ok');
        renderOperative();
      }
    };
    var lgAct = $('pv-log-activity');
    if (lgAct) lgAct.onclick = function () {
      if (window.OperativeActivity) {
        OperativeActivity.logActivityAnon(opState.pv, computePvTotals());
        uiToast('📊 PV înregistrat anonimizat (fără nume/CNP) în „PV în lucru & Activitate”!', 'ok');
      }
    };
    var cp = $('pv-copy-txt');
    if (cp) cp.onclick = function () {
      var wrap = $('pv-preview-wrap');
      var txt = wrap ? wrap.innerText : '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { uiToast('📋 Textul PV-ului a fost copiat!', 'ok'); });
      }
    };

    // Hub Verificări offline + Căutare portaluri + Favorite
    host.querySelectorAll('[data-ver-cat]').forEach(function (b) {
      b.onclick = function () {
        opState.verCat = b.dataset.verCat;
        opState.verFavOnly = false;
        saveUiSess();
        renderOperative();
      };
    });
    host.querySelectorAll('[data-ver-fav-only]').forEach(function (b) {
      b.onclick = function () {
        opState.verFavOnly = !opState.verFavOnly;
        if (opState.verFavOnly) opState.verCat = 'all';
        saveUiSess();
        renderOperative();
      };
    });
    host.querySelectorAll('[data-ver-fav]').forEach(function (b) {
      b.onclick = function () {
        var vid = b.dataset.verFav;
        if (!vid) return;
        if (opState.verFavs[vid]) delete opState.verFavs[vid];
        else opState.verFavs[vid] = 1;
        saveVerFavs(opState.verFavs);
        renderOperative();
      };
    });
    host.querySelectorAll('[data-pv-zoom]').forEach(function (b) { b.onclick = function () { var a = b.dataset.pvZoom; if (a === 'fit') opState.pvZoom = Math.max(0.35, Math.min(1, ((window.innerWidth || 900) - 32) / 794)); else if (a === 'out') opState.pvZoom = Math.max(0.3, Math.round((opState.pvZoom - 0.1) * 100) / 100); else if (a === 'in') opState.pvZoom = Math.min(1.6, Math.round((opState.pvZoom + 0.1) * 100) / 100); else opState.pvZoom = 1; saveUiSess(); renderOperative(); }; });
    var vpsrch = $('v-portal-search');
    if (vpsrch) vpsrch.oninput = function () {
      opState.verQuery = vpsrch.value;
      var pos = vpsrch.selectionStart;
      renderOperative();
      var v2 = $('v-portal-search');
      if (v2) { v2.focus(); try { v2.setSelectionRange(pos, pos); } catch (e) {} }
    };
    var vcnp = $('v-cnp-go');
    if (vcnp) vcnp.onclick = function () {
      var r = S().parseCNP ? S().parseCNP($('v-cnp-in').value) : { valid: false };
      var out = $('v-cnp-out');
      if (!r.valid) {
        out.innerHTML = '<span class="bad">✕ ' + esc(r.error || 'CNP invalid') + '</span>';
      } else {
        var minTag = r.minorStatus === 'under14' ? ' · <b class="bad">⛔ MINOR SUB 14 ANI</b>' : (r.minorStatus === '14to18' ? ' · <b class="warn">⚠️ MINOR 14–18 ani (½ amendă)</b>' : ' · Major');
        out.innerHTML = '<span class="ok">✓ CNP Valid</span> · Sex: <b>' + r.sex + '</b> · Născut: <b>' + r.birthDate + '</b> (' + r.age + ' ani' + minTag + ') · Județ: <b>' + esc(r.county) + '</b>';
      }
    };
    var vvin = $('v-vin-go');
    if (vvin) vvin.onclick = function () {
      var r = S().parseVIN ? S().parseVIN($('v-vin-in').value) : { valid: false };
      var out = $('v-vin-out');
      if (!r.valid) out.innerHTML = '<span class="bad">✕ ' + esc(r.error) + '</span>';
      else out.innerHTML = '<span class="ok">✓ Format VIN valid (17 car.)</span> · Țară/WMI: <b>' + esc(r.region) + '</b> · An model: <b>' + esc(r.yearGuess) + '</b><br><small>' + esc(r.checkNote) + '</small>';
    };
    var vspd = $('v-spd-go');
    if (vspd) vspd.onclick = function () {
      var lim = Number(($('v-spd-lim') || {}).value) || 0;
      var spd = Number(($('v-spd-val') || {}).value) || 0;
      var out = $('v-spd-out');
      if (!out) return;
      var diff = spd - lim;
      if (diff < 10) {
        out.innerHTML = '<span class="ok">✓ Depășire +' + Math.max(0, diff) + ' km/h — sub pragul contravențional (+10 km/h).</span>';
        return;
      }
      var pvVal = Number(opState.pointValue) || 216.25;
      var cl = '', pMin = 2, pMax = 3, susp = 'Fără suspendare', dov = '—';
      if (diff <= 20) { cl = 'Clasa I'; pMin = 2; pMax = 3; }
      else if (diff <= 30) { cl = 'Clasa II'; pMin = 4; pMax = 5; }
      else if (diff <= 40) { cl = 'Clasa III'; pMin = 6; pMax = 8; }
      else if (diff <= 50) { cl = 'Clasa IV'; pMin = 9; pMax = 20; }
      else if (diff <= 70) { cl = 'Clasa IV'; pMin = 9; pMax = 20; susp = '⛔ Suspendare 90 zile'; dov = 'Dovadă CU 15 zile'; }
      else { cl = 'Clasa IV'; pMin = 9; pMax = 20; susp = '⛔ Suspendare 120 zile (fără reducere!)'; dov = 'Dovadă CU 15 zile'; }
      var minL = Math.round(pMin * pvVal), maxL = Math.round(pMax * pvVal), halfL = Math.round(minL / 2);
      out.innerHTML = '<b>+' + diff + ' km/h</b> → <b>' + cl + ' (' + pMin + '–' + pMax + ' pct.)</b>: <b>' + minL + '–' + maxL + ' lei</b> · ½ în 15 zile: <b class="ok">' + halfL + ' lei</b><br><small>' + susp + (dov !== '—' ? (' · ' + dov) : '') + '</small>';
    };
    var vmrz = $('v-mrz-go');
    if (vmrz) vmrz.onclick = function () {
      var r = S().parseMRZ ? S().parseMRZ($('v-mrz-in').value) : { valid: false };
      var out = $('v-mrz-out');
      if (!r.valid) out.innerHTML = '<span class="bad">✕ ' + esc(r.error || 'MRZ invalid') + '</span>';
      else out.innerHTML = '<span class="' + (r.checksPassed ? 'ok' : 'warn') + '">' + (r.checksPassed ? '✓ Cifre control ICAO valide' : '⚠ Atenție: verificare cifre control MRZ') + '</span> · <b>' + esc(r.format) + '</b><br>' +
        'Nume: <b>' + esc(r.fullName) + '</b> · Act: <b>' + esc(r.docType + ' ' + r.docSeries + r.docNumber) + '</b> · Cetățenie: <b>' + esc(r.nationality) + '</b> · Născut: <b>' + esc(r.birthDate) + '</b>' +
        ' · Expiră: <b class="' + (r.expired ? 'bad' : '') + '">' + esc(r.expiryDate) + (r.expired ? ' (EXPIRAT!)' : '') + '</b>' +
        (r.cnp ? (' · CNP: <b>' + esc(r.cnp) + '</b>') : '');
    };
    var vfile = $('v-mrz-file');
    if (vfile) vfile.onchange = function () {
      if (vfile.files && vfile.files[0]) {
        scanMrzPhotoFile(vfile.files[0], 'verify');
        vfile.value = '';
      }
    };
    var vsend = $('v-mrz-send-pv');
    if (vsend) vsend.onclick = function () {
      if (applyMrzToPv(($('v-mrz-in') || {}).value || '')) { opState.subtab = 'pv'; opState.pvView = 'wizard'; opState.pvStep = 2; renderOperative(); }
    };

    // Dezactivare acces
    var rev = $('op-revoke-local');
    if (rev) rev.onclick = function () {
      saveAccess(null);
      wipePersonData();
      uiToast('🔒 Modulul Operativ a fost dezactivat pe acest dispozitiv.', 'ok');
    };
  }

  function init() {
    restorePvAutosaveOnInit();
    syncNavVisibility();
    var setBtn = $('set-op-btn');
    if (setBtn) setBtn.onclick = function () { if (typeof closeSettings === 'function') closeSettings(); openAccessModal(); };
    window.addEventListener('beforeunload', function () { flushPvAutosave(); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') flushPvAutosave();
    });
    setTimeout(function () {
      syncSupabaseApproval(true);
      if (window.OperativeAdmin && OperativeAdmin.refreshStatus) OperativeAdmin.refreshStatus(true);
    }, 1200);
    renderOperative();
  }

  function pushOperativeHistory() {
    if (typeof window.pushAppHistory === 'function') window.pushAppHistory({ ptView: 'operativ', opSubtab: opState.subtab, opState: getHistoryState() });
  }
  function getHistoryState() {
    return { opSubtab: opState.subtab, opPvView: opState.pvView, opProcMode: opState.procMode, opGuideBranch: opState.guideBranch, opGuideCat: opState.guideCat, opGuideQuery: opState.guideQuery, opGuideId: opState.openGuideId, opBranch: opState.branch, opVerCat: opState.verCat, opPvStep: opState.pvStep };
  }
  function restoreHistoryState(st) {
    if (!st) return;
    var source = st.opState || st;
    var n = normalizeSubtab(source.opSubtab || st.opSubtab || 'leg', source.opPvView || 'wizard');
    opState.subtab = n.subtab; opState.pvView = n.pvView;
    if (source.opProcMode) opState.procMode = source.opProcMode;
    if (source.opGuideBranch !== undefined) opState.guideBranch = source.opGuideBranch;
    if (source.opGuideCat) opState.guideCat = source.opGuideCat;
    if (source.opGuideQuery !== undefined) opState.guideQuery = source.opGuideQuery;
    if (source.opGuideId !== undefined) opState.openGuideId = source.opGuideId;
    if (source.opPvStep) opState.pvStep = source.opPvStep;
    if (source.opBranch) opState.branch = source.opBranch;
    if (source.opVerCat) opState.verCat = source.opVerCat;
    saveUiSess(); renderOperative();
  }

  function setSubtab(st, fromPop) {
    if (!st) return;
    stopCamera();
    var n = normalizeSubtab(st, opState.pvView);
    opState.subtab = n.subtab;
    opState.pvView = n.pvView;
    saveUiSess();
    if (!fromPop && typeof window.pushAppHistory === 'function') {
      window.pushAppHistory({ ptView: 'operativ', opSubtab: n.subtab, opState: getHistoryState() });
    }
    renderOperative();
  }
  function resetToFirstTab() {
    stopCamera();
    opState.subtab = 'leg';
    saveUiSess();
    renderOperative();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  window.OperativeModule = {
    isVerified: isVerified,
    grantVerified: saveAccess,
    openAccessModal: openAccessModal,
    syncSupabaseApproval: syncSupabaseApproval,
    render: renderOperative,
    wipePersonData: wipePersonData,
    addOffenseToPv: addOffenseToPv,
    removeOffenseFromPv: removeOffenseFromPv,
    openGuideChapter: openGuideChapter,
    setSubtab: setSubtab,
    getSubtab: function () { return opState.subtab; },
    getHistoryState: getHistoryState,
    restoreHistoryState: restoreHistoryState,
    resetToFirstTab: resetToFirstTab,
    buildSilvicNoticeHtml: buildSilvicNoticeHtml,
    buildSilvicRetentionHtml: buildSilvicRetentionHtml,
    validateSilvicRetention: validateSilvicRetention,
    validatePvNullities: validatePvNullities,
    validatePvStructured: validatePvStructured,
    getPaymentDeadlineInfo: getPaymentDeadlineInfo,
    getSilvicDocumentSummary: getSilvicDocumentSummary,
    flushPvAutosave: flushPvAutosave,
    clearPvAutosaveLocal: clearPvAutosaveLocal,
    getState: function () { return opState; }
  };

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
