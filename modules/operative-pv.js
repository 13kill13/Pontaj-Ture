/* Pontaj Ture — Modul Operativ (Acces Verificat Supabase + Cache Offline):
   1) Gate verificare prin cod de acces (RPC redeem_operative_code) sau aprobare manuală (operative_access)
   2) Legislație offline căutabilă + Favorite + detalii complete (competență, minor, cuantum, sursă)
   3) Wizard Proces-Verbal pe arme (IGPF fidel PV Contraventie.pdf, Rutieră, OP, IGJR, IGSU, General)
      cu Concurs contravenții, Slider amendă, Scanare CI/MRZ/CNP 100% locală, Checklist „Înainte de semnare”,
      Generare 3 Exemplare (Înștiințare + Dovadă + Cotor) Completat & Necompletat (Alb) + Instrucțiuni predare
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

  /* ---------- Stare UI modul operativ (datele contravenientului rămân DOAR în RAM — zero storage/cloud!) ---------- */
  var opState = {
    subtab: 'leg',        // leg | pv | proc | verify | access
    branch: 'igpf',       // filtru armă activ
    query: '',
    favOnly: false,
    pvStep: 1,            // 1..5
    pvBlankMode: false,   // false = completat, true = necompletat (alb)
    pointValue: D().POINT_VALUE_DEFAULT || 216.25,
    pv: makeFreshPv()
  };
  var cameraStream = null;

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
    var mdlId = ag.model || 'igpf';
    var mdl = (D().PV_MODELS && D().PV_MODELS[mdlId]) || { defaultSeries: 'K' };
    return {
      model: mdlId,
      series: ag.series || mdl.defaultSeries || 'K',
      number: '',
      date: todayRo(),
      time: nowTimeRo(),
      locality: ag.locality || '',
      county: ag.county || '',
      agentName: ag.agentName || '',
      agentUnit: ag.agentUnit || '',
      court: ag.court || 'Judecătoria ___',
      rememberAgent: ag.rememberAgent !== false,

      // Contravenient (NEVER saved to localStorage or cloud!)
      personType: 'pf',
      fullName: '', fatherName: '', motherName: '',
      domCity: '', domStr: '', domNr: '', domBl: '', domSc: '', domApt: '', domCounty: '',
      resAddress: '',
      idType: 'C.I.', idSeries: '', idNumber: '', idIssuedBy: '',
      cnp: '', minorStatus: 'adult', age: null,
      citizenship: 'Română', nationality: 'Română',
      // PJ
      companyName: '', regCom: '', cui: '', companyRep: '',
      // Rutieră
      plateNo: '', carMake: '', licenseCat: '', licenseNo: '',

      // Fapte (concurs de contravenții)
      items: [], // [{ uid, offenseId, law, prevArt, sancArt, title, mode:'amenda'|'avertisment', minLei, maxLei, amountLei, pointsMin, pointsMax, pointsChosen, penalPoints, halfIn15Days, desc, actDate, actTime, actPlace }]
      actDate: todayRo(),
      actTime: nowTimeRo(),
      actPlace: '',

      // Pas 4: Înainte de semnare (checklist & rubrici condiționale)
      presentAndSigns: true,
      absentOrRefuses: false,
      absentReason: 'refuză să semneze', // nu este de față | refuză | nu poate lua la cunoștință
      hasWitness: false,
      witName: '', witCity: '', witStr: '', witNr: '', witBl: '', witCounty: '', witIdType: 'C.I.', witIdSeries: '', witIdNr: '', witIdIssuer: '', witCnp: '',
      noWitnessReason: '',
      hasObjections: false,
      objections: 'Nu are obiecțiuni.',
      hasTranslator: false,
      transName: '', transCity: '', transStr: '', transNr: '',
      paidOnSpot: false,
      receiptSeries: '', receiptNumber: '',
      commitHalf15: true,
      treasuryAccount: ag.treasuryAccount || 'RO__ TREZ ___ (Cont amenzi buget local / stat)',
      receiptSubmitUnit: ag.agentUnit || '',
      receiptSubmitDate: plusDaysRo(15),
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

  function wipePersonData() {
    var p = opState.pv;
    ['fullName','fatherName','motherName','domCity','domStr','domNr','domBl','domSc','domApt','domCounty','resAddress',
     'idSeries','idNumber','idIssuedBy','cnp','companyName','regCom','cui','companyRep','plateNo','carMake','licenseCat','licenseNo',
     'witName','witCity','witStr','witNr','witBl','witCounty','witIdSeries','witIdNr','witIdIssuer','witCnp',
     'transName','transCity','transStr','transNr','confOwner','confOwnerAddr','confOwnerCnp'].forEach(function (k) { p[k] = ''; });
    p.idType = 'C.I.'; p.citizenship = 'Română'; p.nationality = 'Română';
    p.minorStatus = 'adult'; p.age = null;
    if (typeof uiToast === 'function') uiToast('🗑️ Toate datele personale ale contravenientului/martorului au fost șterse din memorie.', 'ok');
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
  function addOffenseToPv(offId) {
    var off = D().OFFENSES.find(function (x) { return x.id === offId; });
    if (!off) return;
    if (off.isCrimeAlert) {
      uiToast('⚠️ Aceasta este o INFRACȚIUNE — nu se întocmește PV contravențional! Consultă procedurile penale.', 'err');
      return;
    }
    var p = opState.pv;
    if (!p.items.length && off.defaultModel && D().PV_MODELS[off.defaultModel]) {
      p.model = off.defaultModel;
      if (!p.series) p.series = D().PV_MODELS[off.defaultModel].defaultSeries || 'PV';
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
      desc: off.pvDescTemplate || off.title
    };
    p.items.push(item);
    if (off.complementary && /suspend|rețin|interzic/i.test(off.complementary)) {
      p.hasComplementary = true;
      if (!p.compMeasures) p.compMeasures = off.complementary;
      if (!p.compArt) { p.compArt = off.sancArt; p.compLaw = off.law; }
    }
    if (off.dovada && /FĂRĂ/i.test(off.dovada)) p.dovadaMode = 'fara';
    if (typeof uiToast === 'function') uiToast('✓ Adăugat în PV în lucru (' + p.items.length + (p.items.length === 1 ? ' faptă' : ' fapte în concurs') + ').', 'ok');
    renderOperative();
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
      amountLei: 100, halfIn15Days: true,
      desc: ''
    });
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

  /* ---------- Generare HTML oficial A4 (3 Exemplare: IGPF / Rutieră / OP / IGJR / IGSU / General) ---------- */
  function cnpBoxesHtml(cnp, blank) {
    var s = blank ? '' : String(cnp || '').replace(/\D/g, '');
    var out = '<span class="pv-cnp-boxes">';
    for (var i = 0; i < 13; i++) out += '<i>' + esc(s[i] || '\u00A0') + '</i>';
    return out + '</span>';
  }
  function fld(val, dots, blank) {
    var v = blank ? '' : String(val || '').trim();
    if (!v) return '<span class="pv-blank">' + (dots || '............................') + '</span>';
    return '<span class="pv-filled">' + esc(v) + '</span>';
  }

  function buildSingleExemplarHtml(exNum, blank) {
    var p = opState.pv;
    var mdl = D().PV_MODELS[p.model] || D().PV_MODELS.igpf;
    var tot = computePvTotals();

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

    var autoBlock = mdl.hasAutoBlock
      ? '<p>Vehiculul marca ' + fld(p.carMake, '................', blank) + ' cu nr. de înmatriculare ' + fld(p.plateNo, '................', blank) +
        ', permis de conducere cat. ' + fld(p.licenseCat, '........', blank) + ' nr. ' + fld(p.licenseNo, '................', blank) + '.</p>'
      : '';

    var body =
      '<div class="pv-page">' +
        '<div class="pv-ex-num">Exemplar nr. ' + exNum + '</div>' +
        '<div class="pv-hdr">' + esc(mdl.headerTop).replace(/\n/g, '<br>') + '</div>' +
        '<div class="pv-title-row"><b>' + esc(mdl.title) + '</b> <span>Seria ' + fld(p.series, '....', blank) + ' nr. <strong class="pv-red">' + fld(p.number, '000000', blank) + '</strong></span></div>' +
        '<p>Încheiat astăzi ' + fld(p.date, '....................', blank) + ' în localitatea ' + fld(p.locality, '..........................', blank) + ' județul ' + fld(p.county, '....................', blank) + '</p>' +
        '<p>Agent constatator ' + fld(p.agentName, '..................................................', blank) + ' <small>(grad, nume, prenume)</small> din ' + fld(p.agentUnit, '..................................', blank) + ' <small>(unitatea)</small></p>' +
        '<p>Constat că ' + fld(p.personType === 'pj' ? p.companyName : p.fullName, '..........................................', blank) +
          (p.personType === 'pf' ? (' fiul/fiica lui ' + fld(p.fatherName, '..................', blank) + ' și al ' + fld(p.motherName, '..................', blank)) : '') +
          ' cu domiciliul (sediul) în ' + fld(p.domCity, '........................', blank) +
          ' str. ' + fld(p.domStr, '........................', blank) + ' nr. ' + fld(p.domNr, '......', blank) + ' bl. ' + fld(p.domBl, '......', blank) + ' sc. ' + fld(p.domSc, '....', blank) + ' apt. ' + fld(p.domApt, '....', blank) + ' județ ' + fld(p.domCounty, '................', blank) +
          ' și reședința (filială, punct de lucru) în ' + fld(p.resAddress, '............................', blank) +
          ', act de identitate ' + fld(p.idType, '......', blank) + ' seria ' + fld(p.idSeries, '....', blank) + ' nr. ' + fld(p.idNumber, '..........', blank) + ' eliberat de ' + fld(p.idIssuedBy, '................', blank) +
          ', C.N.P. ' + cnpBoxesHtml(p.cnp, blank) +
          (mdl.hasCompanyBlock ? (', nr. de înmatriculare la Registrul Comerțului ' + fld(p.regCom, '..................', blank) + ' cod fiscal ' + fld(p.cui, '..............', blank) + ' reprezentată de ' + fld(p.companyRep, '........................', blank)) : '') +
          ', cetățenie ' + fld(p.citizenship, '............', blank) + ' naționalitate ' + fld(p.nationality, '............', blank) + '.</p>' +
        autoBlock +
        '<p>În ziua de ' + fld(p.actDate, '..................', blank) + ', ora ' + fld(p.actTime, '........', blank) + ', locul ' + fld(p.actPlace, '....................................', blank) + ' a săvârșit următoarele: ' +
          fld(descList, '........................................................................................................................................................................', blank) + '</p>' +
        '<p>Faptele comise sunt prevăzute de ' + fld(prevList, '....................................................', blank) + ' și sancționate de ' + fld(sancList, '....................................................', blank) + '.</p>' +
        '<p>Contravenientul achită pe loc, pe baza chitanței de plată a amenzii seria ' + fld(p.paidOnSpot ? p.receiptSeries : '', '......', blank) + ' nr. ' + fld(p.paidOnSpot ? p.receiptNumber : '', '..........', blank) + '.</p>' +
        '<p>Contravenientul poate achita în termen de 15 zile de la data înmânării sau comunicării (OG 2/2001 art. 28) jumătate din minimul amenzii prevăzute de lege, adică suma de ' +
          fld((tot.totalHalf15 > 0 && p.commitHalf15) ? (tot.totalHalf15 + ' lei') : '', '............ lei', blank) +
          ', la Trezorerie / ghișeul.ro în contul nr. ' + fld(p.treasuryAccount, '............................', blank) + '.</p>' +
        '<p>Stabilesc ' + (blank ? '<b>AVERTISMENT / AMENDĂ</b> ' + fld('', '........................ lei', true) : '<b>' + esc(sancSummary) + '</b>') +
          ', care va fi achitată la Trezorerie / CEC în contul nr. ' + fld(p.treasuryAccount, '........................', blank) +
          ', iar copia chitanței poate fi depusă la ' + fld(p.receiptSubmitUnit, '........................', blank) + ' până la ' + fld(p.receiptSubmitDate, '............', blank) +
          (mdl.hasDamagesBlock ? (' și despăgubiri civile în sumă de ' + fld(p.hasDamages ? p.damagesAmount : '', '..........', blank) + ' în beneficiul ' + fld(p.hasDamages ? p.damagesBeneficiary : '', '........................', blank)) : '') + '.</p>' +
        (mdl.hasConfiscationBlock
          ? '<p>În baza art. ' + fld(p.hasConfiscation ? p.confArt : '', '........', blank) + ' din ' + fld(p.hasConfiscation ? p.confLaw : '', '................', blank) + ' dispun confiscarea / ridicarea în vederea confiscării a ' + fld(p.hasConfiscation ? p.confItems : '', '....................................', blank) + ' (conform procesului-verbal anexat), aparținând ' + fld(p.hasConfiscation ? p.confOwner : '', '....................', blank) + ', domiciliat în ' + fld(p.hasConfiscation ? p.confOwnerAddr : '', '....................', blank) + ', C.N.P. ' + cnpBoxesHtml(p.hasConfiscation ? p.confOwnerCnp : '', blank) + ', care vor fi depuse la ' + fld(p.hasConfiscation ? p.confDeposit : '', '....................', blank) + ' până la valorificare.</p>'
          : '') +
        '<p>În temeiul art. ' + fld(p.hasComplementary ? p.compArt : '', '........', blank) + ' din ' + fld(p.hasComplementary ? p.compLaw : '', '................', blank) + ' dispun următoarele măsuri complementare: ' + fld(p.hasComplementary ? p.compMeasures : '', '............................................', blank) + ' întrucât ' + fld(p.hasComplementary ? p.compReason : '', '..............................', blank) + '.</p>' +
        '<p>Contravenientul ' + (blank ? 'nu este de față / refuză / nu poate lua la cunoștință' : (p.absentOrRefuses ? ('<b>' + esc(p.absentReason) + '</b>') : '<s>nu este de față / refuză / nu poate lua la cunoștință</s>')) +
          ' despre conținutul procesului-verbal, lucru atestat de martorul ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witName : '', '............................', blank) +
          ', domiciliat în ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witCity : '', '................', blank) +
          ' str. ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witStr : '', '................', blank) + ' nr. ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witNr : '', '....', blank) + ' bl. ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witBl : '', '....', blank) + ' județul ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witCounty : '', '............', blank) +
          ', act de identitate ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witIdType : '', '....', blank) + ' seria ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witIdSeries : '', '....', blank) + ' nr. ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witIdNr : '', '........', blank) + ' emis de ' + fld((p.absentOrRefuses && p.hasWitness) ? p.witIdIssuer : '', '............', blank) +
          ', C.N.P. ' + cnpBoxesHtml((p.absentOrRefuses && p.hasWitness) ? p.witCnp : '', blank) + '.</p>' +
        '<p>Nu a fost de față niciun martor deoarece ' + fld((p.absentOrRefuses && !p.hasWitness) ? p.noWitnessReason : '', '..................................................................', blank) + '.</p>' +
        '<p>Alte mențiuni (obiecțiuni): ' + fld(p.objections, '..........................................................................', blank) + '.</p>' +
        '<p>Contravenientul poate face plângere împotriva procesului-verbal de constatare în termen de 15 zile de la data înmânării sau comunicării și va fi depusă la ' + fld(p.court, '....................................', blank) + '.</p>' +
        (mdl.hasTranslatorBlock
          ? '<p>La încheierea procesului-verbal a fost de față și ' + fld(p.hasTranslator ? p.transName : '', '............................', blank) + ' domiciliat în ' + fld(p.hasTranslator ? p.transCity : '', '................', blank) + ' str. ' + fld(p.hasTranslator ? p.transStr : '', '................', blank) + ' nr. ' + fld(p.hasTranslator ? p.transNr : '', '....', blank) + ' în calitate de traducător (interpret).</p>'
          : '') +
        '<p>Pentru care am încheiat prezentul proces-verbal.</p>' +
        '<div class="pv-signs"><div><b>Agent constatator</b><br><br>_____________________</div><div><b>Am luat la cunoștință / Contravenient</b><br><br>_____________________</div><div><b>Martor</b><br><br>_____________________</div></div>';

    // Detașabile exact ca în PV Contraventie.pdf!
    if (exNum === 1) {
      body +=
        '<div class="pv-cut">✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -</div>' +
        '<div class="pv-slip">' +
          '<h4>ÎNȘTIINȚARE DE PLATĂ</h4>' +
          '<p>D-lui / D-nei / S.C. ' + fld(p.personType === 'pj' ? p.companyName : p.fullName, '....................................', blank) + ', domiciliat (sediu) în ' + fld(p.domCity, '....................', blank) + ' str. ' + fld(p.domStr, '....................', blank) + ' nr. ' + fld(p.domNr, '....', blank) + ' bl. ' + fld(p.domBl, '....', blank) + ' sc. ' + fld(p.domSc, '....', blank) + ' apt. ' + fld(p.domApt, '....', blank) + '.</p>' +
          '<p>C.N.P. ' + cnpBoxesHtml(p.cnp, blank) + ' cod fiscal ' + fld(p.cui, '................', blank) + '</p>' +
          '<p>Conform procesului-verbal de constatare a contravenției seria ' + fld(p.series, '....', blank) + ' nr. ' + fld(p.number, '........', blank) + ' încheiat la ' + fld(p.date, '............', blank) + ', s-a stabilit drept amendă suma de ' + fld(tot.totalFine > 0 ? (tot.totalFine + ' lei') : '', '............ lei', blank) + ' (sau ½ din minim în 15 zile: ' + fld(tot.totalHalf15 > 0 ? (tot.totalHalf15 + ' lei') : '', '............ lei', blank) + '), care va fi achitată până la ' + fld(p.receiptSubmitDate, '............', blank) + ' în contul ' + fld(p.treasuryAccount, '........................', blank) + ' de la Trezorerie / ghișeul.ro.</p>' +
          '<p>În caz de neplată a obligațiilor se va trece la executarea silită.</p>' +
          '<div class="pv-signs" style="justify-content:center"><div><b>Agent constatator</b><br><br>_____________________</div></div>' +
        '</div>';
    } else if (exNum === 2) {
      body +=
        '<div class="pv-cut">✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -</div>' +
        '<div class="pv-slip">' +
          '<h4>D O V A D Ă</h4>' +
          '<p>Subsemnatul ' + fld(p.personType === 'pj' ? p.companyName : p.fullName, '........................................', blank) + ' domiciliat în ' + fld(p.domCity, '....................', blank) + ' str. ' + fld(p.domStr, '....................', blank) + ' nr. ' + fld(p.domNr, '....', blank) + ' bl. ' + fld(p.domBl, '....', blank) + ' sc. ' + fld(p.domSc, '....', blank) + ' apt. ' + fld(p.domApt, '....', blank) + '.</p>' +
          '<p>Am primit procesul-verbal seria ' + fld(p.series, '....', blank) + ' nr. ' + fld(p.number, '........', blank) + ' și înștiințarea de plată.</p>' +
          '<div class="pv-signs"><div><b>Agent constatator</b><br><br>_____________________</div><div><b>Am primit</b><br><br>_____________________</div></div>' +
          '<p style="margin-top:8px">Subsemnatul ................................................, factor poștal la oficiul poștal din ............................, m-am deplasat în ziua de .................. str. ........................ nr. .... bl. .... sc. .... apt. ...., unde locuiește ...................................., pentru a-i înmâna procesul-verbal de contravenție și înștiințarea de plată seria ...... nr. .......... . Cel în cauză a refuzat să-l primească / nu a fost găsit la domiciliu, motiv pentru care l-am afișat pe ușa apartamentului.</p>' +
          '<div class="pv-signs"><div><b>Factor poștal</b><br><br>_____________________</div><div><b>Martor</b><br><br>_____________________</div></div>' +
        '</div>';
    } else if (exNum === 3 && mdl.hasDovadaInlocuitoare && (p.hasComplementary || blank)) {
      body +=
        '<div class="pv-cut">✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -</div>' +
        '<div class="pv-slip">' +
          '<h4>DOVADĂ ÎNLOCUITOARE (RUTIERĂ)</h4>' +
          '<p>Seria ' + fld(p.dovadaSeries, '....', blank) + ' nr. ' + fld(p.dovadaNumber, '........', blank) + ' · Eliberată la ' + fld(p.date, '............', blank) + ' pentru ' + fld(p.fullName, '............................', blank) + ', C.N.P. ' + cnpBoxesHtml(p.cnp, blank) + ', permis cat. ' + fld(p.licenseCat, '....', blank) + ' nr. ' + fld(p.licenseNo, '............', blank) + ' / auto ' + fld(p.plateNo, '............', blank) + '.</p>' +
          '<p>Regim circulație: <b>' + (blank ? 'CU drept de circulație 15 zile / FĂRĂ drept de circulație' : (p.dovadaMode === 'fara' ? 'FĂRĂ DREPT DE CIRCULAȚIE' : ('CU DREPT DE CIRCULAȚIE 15 ZILE (până la ' + plusDaysRo(15) + ')'))) + '</b>.</p>' +
          '<div class="pv-signs"><div><b>Agent constatator</b><br><br>_____________________</div><div><b>Am primit dovada</b><br><br>_____________________</div></div>' +
        '</div>';
    }

    body += '<div class="pv-watermark">MODEL ORIENTATIV (Pontaj Ture) · Nu înlocuiește tipizatul oficial cu regim special</div></div>';
    return body;
  }

  function buildAllExemplarsHtml(blank) {
    return buildSingleExemplarHtml(1, blank) + buildSingleExemplarHtml(2, blank) + buildSingleExemplarHtml(3, blank);
  }

  function validatePvNullities() {
    var p = opState.pv, errs = [];
    if (!p.agentName.trim()) errs.push('Lipsește numele/gradul agentului constatator (OG 2/2001 art. 17 — nulitate absolută!).');
    if (p.personType === 'pf' && !p.fullName.trim()) errs.push('Lipsește numele și prenumele contravenientului (art. 17 — nulitate absolută!).');
    if (p.personType === 'pj' && !p.companyName.trim()) errs.push('Lipsește denumirea persoanei juridice (art. 17 — nulitate absolută!).');
    if (p.personType === 'pf' && !p.cnp.trim()) errs.push('Lipsește CNP-ul contravenientului (art. 17 — nulitate absolută dacă e cetățean român!).');
    if (p.minorStatus === 'under14') errs.push('⛔ STOP: Contravenientul are SUB 14 ANI — nu răspunde contravențional (OG 2/2001 art. 11 alin. 2)!');
    if (!p.items.length) errs.push('Nu ai adăugat nicio faptă contravențională în Pasul 3.');
    if (!p.actDate.trim()) errs.push('Lipsește data săvârșirii faptei (art. 17 — nulitate absolută!).');
    if (p.absentOrRefuses && !p.hasWitness && !p.noWitnessReason.trim()) {
      errs.push('Contravenientul refuză / lipsește și nu ai martor: trebuie completat obligatoriu motivul lipsei martorului (art. 19)!');
    }
    return errs;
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

  /* ---------- Randare principală #sec-operativ ---------- */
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
    var acc = loadAccess() || {};
    var isAdm = !!(window.OperativeAdmin && OperativeAdmin.isAdmin && OperativeAdmin.isAdmin());
    var admAlerts = (isAdm && OperativeAdmin.adminAlerts) ? OperativeAdmin.adminAlerts() : 0;
    if (!isAdm && opState.subtab === 'admin') opState.subtab = 'leg';

    var branchHtml = '<div class="op-branch-bar">' +
      '<label for="op-branch-sel">Armă / Structură:</label>' +
      '<select id="op-branch-sel">' +
        D().BRANCHES.map(function (b) { return '<option value="' + b.id + '"' + (b.id === opState.branch ? ' selected' : '') + '>' + b.icon + ' ' + esc(b.name) + '</option>'; }).join('') +
      '</select>' +
      '<span class="op-offline-pill" title="Bază legislativă și Wizard PV 100% offline">✓ Offline · ' + esc(D().UPDATED_AT) + '</span>' +
    '</div>';

    var subtabsHtml = '<div class="cs-tabs op-subtabs">' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'leg' ? ' on' : '') + '" data-st="leg">⚖️ Legislație & Fapte</button>' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'pv' ? ' on' : '') + '" data-st="pv">📝 Wizard PV' + (pvCount ? (' <b class="op-pill-cnt">' + pvCount + '</b>') : '') + '</button>' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'proc' ? ' on' : '') + '" data-st="proc">📋 Proceduri</button>' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'verify' ? ' on' : '') + '" data-st="verify">🌐 Verificări (Web + Offline)</button>' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'access' ? ' on' : '') + '" data-st="access">🔐 Acces</button>' +
      (isAdm ? ('<button type="button" class="cs-tab' + (opState.subtab === 'admin' ? ' on' : '') + '" data-st="admin">👑 Admin' + (admAlerts ? (' <b class="op-nav-alert">' + admAlerts + '</b>') : '') + '</button>') : '') +
    '</div>';

    var bodyHtml = '';
    if (opState.subtab === 'leg') bodyHtml = renderLegTab();
    else if (opState.subtab === 'pv') bodyHtml = renderPvTab();
    else if (opState.subtab === 'proc') bodyHtml = renderProcTab();
    else if (opState.subtab === 'verify') bodyHtml = renderVerifyTab();
    else if (opState.subtab === 'admin' && isAdm) bodyHtml = OperativeAdmin.renderAdminTabHtml();
    else bodyHtml = renderAccessTab(acc);

    host.innerHTML = branchHtml + subtabsHtml + '<div class="op-body">' + bodyHtml + '</div>';
    bindOperativeEvents(host);
    if (opState.subtab === 'admin' && isAdm && OperativeAdmin.loadAdminData) {
      OperativeAdmin.loadAdminData();
    }
  }

  function normRo(s) {
    return String(s || '').toLowerCase()
      .replace(/[ăâ]/g, 'a').replace(/î/g, 'i').replace(/[șş]/g, 's').replace(/[țţ]/g, 't');
  }
  /* ---------- Sub-fila 1: Legislație & Fapte ---------- */
  function renderLegTab() {
    var favs = loadFavs();
    var q = normRo(opState.query.trim());
    var list = D().OFFENSES.filter(function (o) {
      if (opState.branch !== 'all' && o.branch.indexOf(opState.branch) < 0) return false;
      if (opState.favOnly && !favs[o.id]) return false;
      if (!q) return true;
      var hay = normRo(o.title + ' ' + o.law + ' ' + o.prevArt + ' ' + o.sancArt + ' ' + o.keywords + ' ' + o.competenceConst);
      return hay.indexOf(q) >= 0;
    });
    var pvVal = Number(opState.pointValue) || 216.25;
    var cards = list.length ? list.map(function (o) {
      var minL = o.pointsMin ? Math.round(o.pointsMin * pvVal) : o.minLei;
      var maxL = o.pointsMax ? Math.round(o.pointsMax * pvVal) : o.maxLei;
      var fineTxt = o.isCrimeAlert
        ? '⛔ INFRACȚIUNE (cod penal / lege specială)'
        : (o.pointsMin ? (o.pointsMin + '–' + o.pointsMax + ' pct. (' + minL + '–' + maxL + ' lei)') : (minL + '–' + maxL + ' lei')) +
          (o.halfIn15Days && minL > 0 ? (' · ½ în 15 zile: ' + Math.round(minL / 2) + ' lei') : '');
      var inPv = opState.pv.items.some(function (x) { return x.offenseId === o.id; });
      return '<article class="op-off-card' + (o.isCrimeAlert ? ' crime' : '') + '">' +
        '<div class="op-off-top">' +
          '<div>' +
            '<span class="op-law-tag">' + esc(o.law) + ' · ' + esc(o.prevArt) + '</span>' +
            '<h4>' + esc(o.title) + '</h4>' +
          '</div>' +
          '<button type="button" class="mini-btn op-fav-btn' + (favs[o.id] ? ' on' : '') + '" data-fav="' + o.id + '" title="Salvează la favorite">' + (favs[o.id] ? '★' : '☆') + '</button>' +
        '</div>' +
        '<div class="op-off-fine">' + esc(fineTxt) + '</div>' +
        '<details class="op-off-det">' +
          '<summary>Detalii juridice complete (competență, minor, măsuri, sursă)</summary>' +
          '<div class="op-det-grid">' +
            '<div><b>Clasificare:</b> ' + esc(o.classification) + '</div>' +
            '<div><b>Temei legal:</b> Prevăzut de ' + esc(o.prevArt) + ' · Sancționat de ' + esc(o.sancArt) + ' (' + esc(o.law) + ')</div>' +
            '<div><b>Cine poate constata:</b> ' + esc(o.competenceConst) + '</div>' +
            '<div><b>Cine aplică sancțiunea:</b> ' + esc(o.competenceApply) + '</div>' +
            '<div><b>Contravenient minor:</b> ' + esc(o.minorRule) + '</div>' +
            '<div><b>Măsuri complementare:</b> ' + esc(o.complementary) + '</div>' +
            '<div><b>Reținere documente:</b> ' + esc(o.retainsDoc) + (o.dovada ? (' · <b>' + esc(o.dovada) + '</b>') : '') + '</div>' +
            '<div><b>Sursa oficială:</b> <a href="' + esc(o.lawUrl) + '" target="_blank" rel="noopener">' + esc(o.source) + ' ↗</a></div>' +
          '</div>' +
        '</details>' +
        '<div class="op-off-actions">' +
          (o.isCrimeAlert
            ? '<span class="op-crime-note">NU se încheie PV contravențional — sesizare organe penale</span>'
            : '<button type="button" class="mini-btn primary" data-add-pv="' + o.id + '">' + (inPv ? '+ Mai adaugă în PV' : '+ Adaugă în PV') + '</button>' +
              '<button type="button" class="mini-btn" data-add-open="' + o.id + '">📝 Adaugă & Deschide Wizard</button>') +
          '<a class="mini-btn" href="' + esc(o.lawUrl) + '" target="_blank" rel="noopener" style="text-decoration:none">just.ro ↗</a>' +
        '</div>' +
      '</article>';
    }).join('') : '<p class="hint">Nicio faptă găsită pentru filtrul curent. Încearcă alt cuvânt-cheie sau selectează „Toate armele”.</p>';

    return '<div class="op-search-bar">' +
      '<input type="search" id="op-search" value="' + esc(opState.query) + '" placeholder="🔎 Caută faptă, lege, articol (ex. centură, viteză, 61/1991, frontieră, alcool, RCA, dronă)…" />' +
      '<button type="button" class="mini-btn' + (opState.favOnly ? ' primary' : '') + '" id="op-fav-toggle">★ Favorite</button>' +
      (opState.pv.items.length ? '<button type="button" class="mini-btn primary" id="op-go-pv">📝 PV în lucru (' + opState.pv.items.length + ') →</button>' : '') +
    '</div>' +
    '<div class="op-off-list">' + cards + '</div>';
  }

  /* ---------- Sub-fila 2: Wizard PV (5 pași + Slider + Scanare CI/MRZ + 3 Exemplare) ---------- */
  function renderPvTab() {
    var p = opState.pv;
    var mdl = D().PV_MODELS[p.model] || D().PV_MODELS.igpf;
    var tot = computePvTotals();
    var steps = [
      [1, '1. Model & Agent'],
      [2, '2. Contravenient / CI'],
      [3, '3. Fapte & Sumă (' + p.items.length + ')'],
      [4, '4. Înainte de semnare'],
      [5, '5. Generează 3 Exemplare']
    ];
    var nav = '<div class="op-wiz-steps">' +
      steps.map(function (st) {
        return '<button type="button" class="op-step-btn' + (opState.pvStep === st[0] ? ' on' : '') + '" data-pv-step="' + st[0] + '">' + esc(st[1]) + '</button>';
      }).join('') +
      '<button type="button" class="mini-btn" id="pv-quick-blank" title="Vezi/printează formularul gol necompletat">⬜ Model alb</button>' +
      '<button type="button" class="mini-btn danger" id="pv-wipe-pii" title="Șterge toate datele personale ale contravenientului">🗑️ Curăță date</button>' +
    '</div>';

    var body = '';
    if (opState.pvStep === 1) {
      body = '<div class="op-wiz-card">' +
        '<h3>Pas 1 · Model Proces-Verbal pe armă, Agent constatator & Loc</h3>' +
        '<div class="op-form-grid">' +
          '<label class="full">Model PV (după armă / instituție)' +
            '<select data-pv="model">' +
              Object.keys(D().PV_MODELS).map(function (k) {
                var m = D().PV_MODELS[k];
                return '<option value="' + k + '"' + (p.model === k ? ' selected' : '') + '>' + esc(m.name) + '</option>';
              }).join('') +
            '</select>' +
          '</label>' +
          '<label>Seria PV <input type="text" data-pv="series" value="' + esc(p.series) + '" placeholder="ex. K / PR / OP" /></label>' +
          '<label>Număr PV <input type="text" data-pv="number" value="' + esc(p.number) + '" placeholder="ex. 0325451" /></label>' +
          '<label>Data încheierii <input type="text" data-pv="date" value="' + esc(p.date) + '" /></label>' +
          '<label>Ora <input type="text" data-pv="time" value="' + esc(p.time) + '" /></label>' +
          '<label>Localitatea încheierii <input type="text" data-pv="locality" value="' + esc(p.locality) + '" placeholder="ex. Timișoara / Nădlac" /></label>' +
          '<label>Județul <input type="text" data-pv="county" value="' + esc(p.county) + '" placeholder="ex. Timiș / Arad" /></label>' +
          '<label class="full">Agent constatator (grad, nume, prenume) <input type="text" data-pv="agentName" value="' + esc(p.agentName) + '" placeholder="ex. Ag. șef pr. Popescu Ion" /></label>' +
          '<label>Unitatea / Structura <input type="text" data-pv="agentUnit" value="' + esc(p.agentUnit) + '" placeholder="ex. S.P.F. Nădlac / B.R. Timișoara" /></label>' +
          '<label>Judecătoria competentă (plângere 15 zile) <input type="text" data-pv="court" value="' + esc(p.court) + '" placeholder="ex. Judecătoria Arad" /></label>' +
        '</div>' +
        '<label class="chk" style="margin-top:8px"><input type="checkbox" data-pv-chk="rememberAgent"' + (p.rememberAgent ? ' checked' : '') + ' /> Reține datele agentului/unității pe acest dispozitiv (nu și datele contravenienților)</label>' +
      '</div>';
    } else if (opState.pvStep === 2) {
      var minorAlert = p.minorStatus === 'under14'
        ? '<div class="op-alert err">⛔ ATENȚIE: Persoana are <b>' + p.age + ' ani (SUB 14 ANI)</b> — conform OG 2/2001 art. 11 alin. 2, <b>NU răspunde contravențional</b>!</div>'
        : (p.minorStatus === '14to18'
          ? '<div class="op-alert warn">⚠️ MINOR 14–18 ani (' + p.age + ' ani): limitele minime și maxime ale amenzii se reduc automat la <b>JUMĂTATE</b> (OG 2/2001 art. 11 alin. 2)!</div>'
          : '');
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
              '<label>Marcă vehicul <input type="text" data-pv="carMake" value="' + esc(p.carMake) + '" placeholder="ex. Dacia Logan" /></label>' +
              '<label>Categorie permis <input type="text" data-pv="licenseCat" value="' + esc(p.licenseCat) + '" placeholder="ex. B, BE" /></label>' +
              '<label>Serie / Nr. permis <input type="text" data-pv="licenseNo" value="' + esc(p.licenseNo) + '" /></label>'
            : '') +
        '</div>' +
      '</div>';
    } else if (opState.pvStep === 3) {
      var itemsHtml = p.items.length ? p.items.map(function (it, idx) {
        var b = offenseBounds(it, p.minorStatus);
        var half15 = it.halfIn15Days ? Math.round((b.min / 2) * 100) / 100 : 0;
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
                '<option value="avertisment"' + (it.mode === 'avertisment' ? ' selected' : '') + '>Avertisment</option>' +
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
                  (half15 > 0 ? ('<span class="op-half-pill">½ în 15 zile: <b>' + half15 + ' lei</b></span>') : '') +
                '</div>' +
              '</div>'
            : '<div class="op-alert ok">✓ Sancțiune: <b>AVERTISMENT</b> (fără sumă de plată).</div>') +
          '<label class="full" style="display:grid;gap:4px;margin-top:6px;font-size:12px;font-weight:700">Descrierea concretă a faptei (apare exact în PV)' +
            '<textarea rows="3" data-it-idx="' + idx + '" data-it-k="desc">' + esc(it.desc) + '</textarea>' +
          '</label>' +
        '</div>';
      }).join('') : '<p class="hint">Nu ai adăugat încă nicio faptă. Alege o faptă din lista de mai jos (sau din fila „Legislație”) — poți adăuga mai multe pentru <b>concurs de contravenții</b>.</p>';

      body = '<div class="op-wiz-card">' +
        '<h3>Pas 3 · Fapte (Concurs de contravenții) & Bara de setare a sumei</h3>' +
        '<div class="op-form-grid" style="margin-bottom:10px">' +
          '<label>Data săvârșirii faptei <input type="text" data-pv="actDate" value="' + esc(p.actDate) + '" /></label>' +
          '<label>Ora săvârșirii <input type="text" data-pv="actTime" value="' + esc(p.actTime) + '" /></label>' +
          '<label class="full">Locul săvârșirii faptei <input type="text" data-pv="actPlace" value="' + esc(p.actPlace) + '" placeholder="ex. P.T.F. Nădlac II / DN 7 km 542 / str. ..." /></label>' +
        '</div>' +
        '<div class="row wrap-row" style="gap:8px;margin-bottom:10px">' +
          '<select id="pv-quick-add-sel" class="grow" style="min-height:38px;border-radius:10px;border:1px solid var(--border);background:var(--bg-input);padding:0 10px">' +
            '<option value="">+ Adaugă o faptă din catalog (concurs)…</option>' +
            D().OFFENSES.filter(function (o) { return !o.isCrimeAlert; }).map(function (o) {
              return '<option value="' + o.id + '">' + esc(o.law + ' · ' + o.title) + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" class="mini-btn" id="pv-add-custom">+ Faptă liberă</button>' +
        '</div>' +
        itemsHtml +
        '<div class="op-tot-bar">' +
          '<div><span>Total amendă' + (p.items.length > 1 ? ' (concurs ' + p.items.length + ' fapte)' : '') + '</span><b>' + tot.totalFine + ' lei</b></div>' +
          '<div><span>½ din minim (plată 15 zile)</span><b>' + tot.totalHalf15 + ' lei</b></div>' +
          (tot.totalPenalPts ? ('<div><span>Puncte penalizare</span><b>' + tot.totalPenalPts + ' pct.</b></div>') : '') +
        '</div>' +
      '</div>';
    } else if (opState.pvStep === 4) {
      var nullErrs = validatePvNullities();
      body = '<div class="op-wiz-card">' +
        '<h3>Pas 4 · „Înainte de semnare” — Checklist procedural & rubrici condiționale</h3>' +
        (nullErrs.length
          ? '<div class="op-alert err"><b>Verificare anti-nulitate (OG 2/2001 art. 17 / 19):</b><ul>' + nullErrs.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul></div>'
          : '<div class="op-alert ok">✓ Toate elementele obligatorii sub sancțiunea nulității absolute (OG 2/2001 art. 17) sunt completate!</div>') +
        '<div class="op-chk-stack">' +
          '<label class="chk"><input type="checkbox" data-pv-chk="absentOrRefuses"' + (p.absentOrRefuses ? ' checked' : '') + ' /> Contravenientul NU este de față / refuză / nu poate semna</label>' +
          (p.absentOrRefuses
            ? '<div class="op-cond-box">' +
                '<div class="op-form-grid">' +
                  '<label>Situație exactă <select data-pv="absentReason">' +
                    ['refuză să semneze', 'nu este de față', 'nu poate lua la cunoștință / semna'].map(function (r) { return '<option' + (p.absentReason === r ? ' selected' : '') + '>' + r + '</option>'; }).join('') +
                  '</select></label>' +
                  '<label class="chk" style="align-self:end"><input type="checkbox" data-pv-chk="hasWitness"' + (p.hasWitness ? ' checked' : '') + ' /> Există martor asistent (altul decât agentul)</label>' +
                '</div>' +
                (p.hasWitness
                  ? '<div class="op-form-grid" style="margin-top:6px">' +
                      '<label class="full">Nume și prenume martor <input type="text" data-pv="witName" value="' + esc(p.witName) + '" /></label>' +
                      '<label>Domiciliu localitate <input type="text" data-pv="witCity" value="' + esc(p.witCity) + '" /></label>' +
                      '<label>Str. / Nr. / Bl. <input type="text" data-pv="witStr" value="' + esc(p.witStr) + '" /></label>' +
                      '<label>Județ <input type="text" data-pv="witCounty" value="' + esc(p.witCounty) + '" /></label>' +
                      '<label>CI serie / nr <input type="text" data-pv="witIdSeries" value="' + esc(p.witIdSeries) + '" placeholder="ex. TM 123456" /></label>' +
                      '<label>CNP martor <input type="text" data-pv="witCnp" value="' + esc(p.witCnp) + '" maxlength="13" /></label>' +
                    '</div>'
                  : '<label style="display:grid;gap:4px;margin-top:6px;font-size:12px;font-weight:700">Motivul obiectiv pentru care nu a fost de față niciun martor (obligatoriu art. 19!)' +
                      '<input type="text" data-pv="noWitnessReason" value="' + esc(p.noWitnessReason) + '" placeholder="ex. ora înaintată și lipsa altor persoane în zonă / persoanele prezente au refuzat calitatea de martor" />' +
                    '</label>') +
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
            : '') +

          '<label class="chk"><input type="checkbox" data-pv-chk="commitHalf15"' + (p.commitHalf15 ? ' checked' : '') + ' /> Include plata ½ din minim în 15 zile (cont trezorerie & termen)</label>' +
          '<div class="op-cond-box op-form-grid">' +
            '<label class="full">Cont Trezorerie / CEC <input type="text" data-pv="treasuryAccount" value="' + esc(p.treasuryAccount) + '" /></label>' +
            '<label>Unitate depunere copie chitanță <input type="text" data-pv="receiptSubmitUnit" value="' + esc(p.receiptSubmitUnit) + '" /></label>' +
            '<label>Termen plată (15 zile) <input type="text" data-pv="receiptSubmitDate" value="' + esc(p.receiptSubmitDate) + '" /></label>' +
          '</div>' +

          '<label class="chk"><input type="checkbox" data-pv-chk="paidOnSpot"' + (p.paidOnSpot ? ' checked' : '') + ' /> Contravenientul achită pe loc (chitanță)</label>' +
          (p.paidOnSpot
            ? '<div class="op-cond-box op-form-grid"><label>Seria chitanță <input type="text" data-pv="receiptSeries" value="' + esc(p.receiptSeries) + '" /></label><label>Număr chitanță <input type="text" data-pv="receiptNumber" value="' + esc(p.receiptNumber) + '" /></label></div>'
            : '') +

          '<label class="chk"><input type="checkbox" data-pv-chk="hasComplementary"' + (p.hasComplementary ? ' checked' : '') + ' /> Măsuri complementare / Reținere documente (Permis / Certificat / Interzicere)</label>' +
          (p.hasComplementary
            ? '<div class="op-cond-box op-form-grid">' +
                '<label>Temei art. <input type="text" data-pv="compArt" value="' + esc(p.compArt) + '" /></label>' +
                '<label>Act normativ <input type="text" data-pv="compLaw" value="' + esc(p.compLaw) + '" /></label>' +
                '<label class="full">Măsura complementară dispusă <input type="text" data-pv="compMeasures" value="' + esc(p.compMeasures) + '" /></label>' +
                '<label class="full">Motiv (întrucât…) <input type="text" data-pv="compReason" value="' + esc(p.compReason) + '" /></label>' +
                (mdl.hasDovadaInlocuitoare
                  ? '<label>Dovadă înlocuitoare <select data-pv="dovadaMode"><option value="cu15"' + (p.dovadaMode === 'cu15' ? ' selected' : '') + '>CU drept de circulație 15 zile</option><option value="fara"' + (p.dovadaMode === 'fara' ? ' selected' : '') + '>FĂRĂ drept de circulație</option></select></label>' +
                    '<label>Seria / Nr. dovadă <input type="text" data-pv="dovadaNumber" value="' + esc(p.dovadaNumber) + '" /></label>'
                  : '') +
              '</div>'
            : '') +

          (mdl.hasConfiscationBlock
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
      '</div>';
    } else {
      // Pas 5: Previzualizare 3 exemplare + Instrucțiuni predare + Print / Alb
      var nullErrs5 = validatePvNullities();
      body = '<div class="op-wiz-card">' +
        '<h3>Pas 5 · Proces-Verbal generat (Exemplar 1, 2 și 3 + Înștiințare + Dovadă)</h3>' +
        (!opState.pvBlankMode && nullErrs5.length
          ? '<div class="op-alert warn"><b>Atenție înainte de printare:</b> ' + esc(nullErrs5.join(' · ')) + '</div>'
          : '') +
        '<div class="row wrap-row" style="gap:8px;margin-bottom:10px">' +
          '<button type="button" class="mini-btn primary" id="pv-print-3">🖨️ Printează / Salvează PDF (3 exemplare A4)</button>' +
          '<button type="button" class="mini-btn' + (opState.pvBlankMode ? ' primary' : '') + '" id="pv-toggle-blank">' + (opState.pvBlankMode ? '✓ Mod completat' : '⬜ Mod necompletat (Alb)') + '</button>' +
          '<button type="button" class="mini-btn" id="pv-copy-txt">📋 Copiază textul PV</button>' +
        '</div>' +
        '<div class="op-handover-grid">' +
          '<div class="op-ho-box"><h4>👤 Ce rămâne la CONTRAVENIENT</h4><ul>' + mdl.handoverOffender.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
          '<div class="op-ho-box"><h4>🛡️ Ce rămâne la AGENTUL CONSTATATOR / UNITATE</h4><ul>' + mdl.handoverAgent.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
        '</div>' +
        '<div class="pv-preview-wrap" id="pv-preview-wrap">' + buildAllExemplarsHtml(opState.pvBlankMode) + '</div>' +
      '</div>';
    }

    var footerNav = '<div class="row wrap-row" style="justify-content:space-between;margin-top:10px">' +
      '<button type="button" class="mini-btn" id="pv-prev-step"' + (opState.pvStep <= 1 ? ' disabled' : '') + '>← Pasul anterior</button>' +
      '<button type="button" class="mini-btn primary" id="pv-next-step"' + (opState.pvStep >= 5 ? ' style="display:none"' : '') + '>Pasul următor →</button>' +
    '</div>';

    return nav + body + footerNav;
  }

  /* ---------- Sub-fila 3: Proceduri Operative ---------- */
  function renderProcTab() {
    var list = D().PROCEDURES.filter(function (pr) {
      return opState.branch === 'all' || pr.branch.indexOf('all') >= 0 || pr.branch.indexOf(opState.branch) >= 0;
    });
    return '<div class="op-proc-list">' +
      list.map(function (pr) {
        return '<details class="op-proc-card" open>' +
          '<summary><b>' + esc(pr.title) + '</b> <small>' + esc(pr.ref) + '</small></summary>' +
          '<ol class="op-proc-steps">' +
            pr.steps.map(function (s) {
              return '<li><label class="chk" style="margin:0;align-items:flex-start"><input type="checkbox" /><span>' + esc(s) + '</span></label></li>';
            }).join('') +
          '</ol>' +
        '</details>';
      }).join('') +
    '</div>';
  }

  /* ---------- Sub-fila 4: Hub Verificări (Offline CNP / MRZ / VIN + Portaluri Oficiale) ---------- */
  function renderVerifyTab() {
    var cats = {};
    D().VERIFIERS.forEach(function (v) { (cats[v.cat] = cats[v.cat] || []).push(v); });
    var portalsHtml = Object.keys(cats).map(function (cat) {
      return '<div class="op-ver-cat"><h4>' + esc(cat) + '</h4><div class="op-ver-grid">' +
        cats[cat].map(function (v) {
          return '<a class="op-ver-card" href="' + esc(v.url) + '" target="_blank" rel="noopener">' +
            '<span class="op-ver-ico">' + v.icon + '</span>' +
            '<div><b>' + esc(v.name) + '&nbsp;↗</b><small>' + esc(v.desc) + '</small></div>' +
          '</a>';
        }).join('') +
      '</div></div>';
    }).join('');

    return '<div class="op-verify-offline">' +
      '<h3>⚡ Verificatoare & Decodoare 100% OFFLINE (fără internet)</h3>' +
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
        '<div class="op-vtool full">' +
          '<label><b>3. Decodor & Validator Cifre Control MRZ (CI / CEI / Pașaport ICAO 9303)</b></label>' +
          '<textarea id="v-mrz-in" rows="2" placeholder="Lipește 2–3 linii MRZ sau încarcă o poză cu actul pentru extragere automată…"></textarea>' +
          '<div class="row wrap-row" style="gap:6px;margin-top:6px"><button type="button" class="mini-btn primary" id="v-mrz-go">Verifică MRZ</button><label class="mini-btn op-file-btn">🖼️ Scanează poză act<input type="file" id="v-mrz-file" accept="image/*" capture="environment" style="display:none" /></label><button type="button" class="mini-btn" id="v-mrz-send-pv">→ Trimite datele direct în Wizard PV</button></div>' +
          '<div id="v-mrz-out" class="op-vtool-out"></div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="op-verify-online">' +
      '<h3>🌐 Portaluri Oficiale de Verificare (Web Verificări — necesită internet)</h3>' +
      '<p class="hint" style="margin:0 0 8px">Deschide direct portalurile publice oficiale RAR, AIDA, CNAIR TollRo, Poliția Română, PRADO UE și EdisonTD (fără intermediari).</p>' +
      portalsHtml +
    '</div>';
  }

  /* ---------- Sub-fila 5: Acces & Statut ---------- */
  function renderAccessTab(acc) {
    return '<div class="op-wiz-card">' +
      '<h3>🔐 Statut Acces Operativ</h3>' +
      '<div class="op-alert ok">✓ <b>Acces activ și salvat offline pe acest dispozitiv</b><br>Metodă: ' + esc(acc.method === 'supabase' ? 'Cont aprobat manual' : 'Cod de acces verificat') + ' · ' + esc(acc.label || '') + '<br>Ultima actualizare bază legislativă offline: <b>' + esc(D().UPDATED_AT) + '</b></div>' +
      '<p class="hint">Legislația României (<code>legislatie.just.ro</code>) nu oferă un API public automat pentru browsere; baza offline din aplicație este actualizată periodic și include link direct către textul consolidat oficial la fiecare articol pentru verificare live.</p>' +
      '<p class="hint"><b>Confidențialitate & GDPR:</b> Datele personale ale contravenienților introduse în Wizard PV rămân strict în memoria temporară a sesiunii și NU se salvează în cloud sau <code>localStorage</code>.</p>' +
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
      renderOperative();
    };
    host.querySelectorAll('.op-subtabs [data-st]').forEach(function (b) {
      b.onclick = function () { stopCamera(); opState.subtab = b.dataset.st; renderOperative(); };
    });

    // Legislație
    var srch = $('op-search');
    if (srch) srch.oninput = function () {
      opState.query = srch.value;
      var pos = srch.selectionStart;
      renderOperative();
      var s2 = $('op-search');
      if (s2) { s2.focus(); try { s2.setSelectionRange(pos, pos); } catch (e) {} }
    };
    var ft = $('op-fav-toggle');
    if (ft) ft.onclick = function () { opState.favOnly = !opState.favOnly; renderOperative(); };
    var gpv = $('op-go-pv');
    if (gpv) gpv.onclick = function () { opState.subtab = 'pv'; opState.pvStep = 3; renderOperative(); };
    host.querySelectorAll('[data-fav]').forEach(function (b) {
      b.onclick = function () { var f = loadFavs(); if (f[b.dataset.fav]) delete f[b.dataset.fav]; else f[b.dataset.fav] = 1; saveFavs(f); renderOperative(); };
    });
    host.querySelectorAll('[data-add-pv]').forEach(function (b) {
      b.onclick = function () { addOffenseToPv(b.dataset.addPv); };
    });
    host.querySelectorAll('[data-add-open]').forEach(function (b) {
      b.onclick = function () { addOffenseToPv(b.dataset.addOpen); opState.subtab = 'pv'; opState.pvStep = 3; renderOperative(); };
    });

    // Wizard PV
    host.querySelectorAll('[data-pv-step]').forEach(function (b) {
      b.onclick = function () { stopCamera(); opState.pvStep = Number(b.dataset.pvStep); opState.pvBlankMode = false; renderOperative(); };
    });
    var qb = $('pv-quick-blank');
    if (qb) qb.onclick = function () { stopCamera(); opState.pvBlankMode = true; opState.pvStep = 5; renderOperative(); };
    var wp = $('pv-wipe-pii');
    if (wp) wp.onclick = wipePersonData;
    var ps = $('pv-prev-step');
    if (ps) ps.onclick = function () { stopCamera(); if (opState.pvStep > 1) { opState.pvStep--; renderOperative(); } };
    var ns = $('pv-next-step');
    if (ns) ns.onclick = function () { stopCamera(); if (opState.pvStep < 5) { opState.pvStep++; renderOperative(); } };

    // Câmpuri PV
    host.querySelectorAll('[data-pv]').forEach(function (el) {
      var ev = (el.tagName === 'SELECT') ? 'onchange' : 'oninput';
      el[ev] = function () {
        var k = el.dataset.pv;
        opState.pv[k] = el.value;
        if (k === 'model') {
          var m = D().PV_MODELS[el.value];
          if (m) opState.pv.series = m.defaultSeries || opState.pv.series;
          renderOperative();
        } else if (k === 'cnp') {
          var r = applyCnpToPv(el.value);
          if (el.value.replace(/\D/g, '').length === 13 && r.valid) renderOperative();
        } else if (k === 'absentReason') {
          renderOperative();
        }
        if (opState.pv.rememberAgent && /^(model|series|locality|county|agentName|agentUnit|court|treasuryAccount)$/.test(k)) {
          saveAgent({
            model: opState.pv.model, series: opState.pv.series, locality: opState.pv.locality,
            county: opState.pv.county, agentName: opState.pv.agentName, agentUnit: opState.pv.agentUnit,
            court: opState.pv.court, treasuryAccount: opState.pv.treasuryAccount, rememberAgent: true
          });
        }
      };
    });
    host.querySelectorAll('[data-pv-chk]').forEach(function (el) {
      el.onchange = function () {
        var k = el.dataset.pvChk;
        opState.pv[k] = el.checked;
        if (k === 'rememberAgent' && !el.checked) saveAgent({ rememberAgent: false });
        if (k === 'hasObjections' && !el.checked) opState.pv.objections = 'Nu are obiecțiuni.';
        if (k === 'hasObjections' && el.checked && opState.pv.objections === 'Nu are obiecțiuni.') opState.pv.objections = '';
        renderOperative();
      };
    });
    host.querySelectorAll('[data-ptype]').forEach(function (b) {
      b.onclick = function () { opState.pv.personType = b.dataset.ptype; renderOperative(); };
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
      b.onclick = function () { opState.pv.items.splice(Number(b.dataset.delItem), 1); renderOperative(); };
    });
    host.querySelectorAll('[data-it-idx]').forEach(function (el) {
      var ev = el.tagName === 'SELECT' ? 'onchange' : 'oninput';
      el[ev] = function () {
        var it = opState.pv.items[Number(el.dataset.itIdx)];
        if (!it) return;
        it[el.dataset.itK] = el.value;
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
      };
    });
    host.querySelectorAll('[data-set-amt]').forEach(function (b) {
      b.onclick = function () {
        var parts = b.dataset.setAmt.split(':');
        var it = opState.pv.items[Number(parts[0])];
        if (it) { it.amountLei = Number(parts[1]); renderOperative(); }
      };
    });

    // Pas 5: Print 3 exemplare / Alb / Copy
    var tbBlank = $('pv-toggle-blank');
    if (tbBlank) tbBlank.onclick = function () { opState.pvBlankMode = !opState.pvBlankMode; renderOperative(); };
    var pr3 = $('pv-print-3');
    if (pr3) pr3.onclick = function () {
      var html = buildAllExemplarsHtml(opState.pvBlankMode);
      var w = window.open('', '_blank', 'width=900,height=950');
      if (!w) { uiToast('Permite ferestrele pop-up pentru printare PDF.'); return; }
      w.document.write(
        '<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>Proces-Verbal (3 Exemplare)</title>' +
        '<style>*{box-sizing:border-box}body{margin:0;padding:0;font-family:"Times New Roman",Georgia,serif;color:#111;font-size:10.3pt;line-height:1.38}' +
        '.pv-page{width:210mm;min-height:282mm;padding:11mm 14mm;margin:0 auto;page-break-after:always;position:relative;border:0}' +
        '.pv-page:last-child{page-break-after:auto}' +
        '.pv-ex-num{text-align:right;font-size:9.5pt;font-weight:700;margin-bottom:2px}' +
        '.pv-hdr{text-align:center;font-weight:700;font-size:10pt;line-height:1.25;margin-bottom:6px}' +
        '.pv-title-row{display:flex;justify-content:space-between;align-items:baseline;font-size:12.5pt;letter-spacing:.06em;margin:6px 0 8px;border-bottom:1px solid #222;padding-bottom:3px}' +
        '.pv-red{color:#b91c1c;font-size:13pt}.pv-page p{margin:3.5px 0;text-align:justify}' +
        '.pv-filled{font-weight:700;text-decoration:underline dotted #555}.pv-blank{color:#777}' +
        '.pv-cnp-boxes{display:inline-flex;vertical-align:middle;margin:0 2px}.pv-cnp-boxes i{font-style:normal;display:inline-block;width:13px;height:15px;line-height:15px;text-align:center;border:1px solid #333;border-right:0;font-size:9pt;font-weight:700}.pv-cnp-boxes i:last-child{border-right:1px solid #333}' +
        '.pv-signs{display:flex;justify-content:space-between;gap:12px;margin-top:10px;text-align:center;font-size:9.5pt}' +
        '.pv-cut{margin:12px 0 8px;text-align:center;font-size:8.5pt;color:#444;letter-spacing:1px}' +
        '.pv-slip h4{text-align:center;margin:2px 0 6px;letter-spacing:.12em;font-size:11pt}' +
        '.pv-watermark{margin-top:8px;font-size:7.5pt;color:#666;text-align:center;border-top:1px dashed #ccc;padding-top:3px}' +
        '@media print{@page{size:A4;margin:0}}</style></head><body>' + html + '<script>window.onload=function(){window.print();};<\/script></body></html>'
      );
      w.document.close();
    };
    var cp = $('pv-copy-txt');
    if (cp) cp.onclick = function () {
      var wrap = $('pv-preview-wrap');
      var txt = wrap ? wrap.innerText : '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { uiToast('📋 Textul PV-ului a fost copiat!', 'ok'); });
      }
    };

    // Hub Verificări offline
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
      if (applyMrzToPv(($('v-mrz-in') || {}).value || '')) { opState.subtab = 'pv'; opState.pvStep = 2; renderOperative(); }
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
    syncNavVisibility();
    var setBtn = $('set-op-btn');
    if (setBtn) setBtn.onclick = function () { if (typeof closeSettings === 'function') closeSettings(); openAccessModal(); };
    // Sincronizare discretă dacă utilizatorul are cont aprobat în Supabase
    setTimeout(function () {
      syncSupabaseApproval(true);
      if (window.OperativeAdmin && OperativeAdmin.refreshStatus) OperativeAdmin.refreshStatus(true);
    }, 1200);
    renderOperative();
  }

  window.OperativeModule = {
    isVerified: isVerified,
    grantVerified: saveAccess,
    openAccessModal: openAccessModal,
    syncSupabaseApproval: syncSupabaseApproval,
    render: renderOperative,
    wipePersonData: wipePersonData
  };

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
