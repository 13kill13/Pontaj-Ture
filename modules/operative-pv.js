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
  // Doar identificatori publici, pe durata vizitei și pentru contul activ.
  let recentIds=[];
  function renderRecent(){
    const shelf=$('op-recent');
    if(!shelf)return;
    const entries=recentIds.map(id=>allOffenses().find(item=>item.id===id))
      .filter(o=>o && (opState.branch==='all'||!o.branch||o.branch.includes(opState.branch)));
    shelf.parentElement.hidden=!entries.length;
    shelf.replaceChildren();
    for(const entry of entries){
      const button=document.createElement('button');
      button.type='button';
      button.textContent=entry.title;
      button.onclick=()=>{
        if(!isVerified())return;
        Object.assign(opState,{actFilter:'all',catFilter:'all',favOnly:false,query:''});
        renderOperative();
        const target=Array.from(document.querySelectorAll('.op-off-card [data-open-art]')).find(el=>el.dataset.openArt===entry.id);
        target?.closest('.op-off-card')?.scrollIntoView({block:'center'});
        target?.click();
      };
      shelf.append(button);
    }
    const clear=document.createElement('button');
    clear.textContent='Golește lista';
    clear.className='clear-recent';
    clear.onclick=()=>{recentIds=[];renderRecent();};
    shelf.append(clear);
  }
  var FAV_KEY = 'pt-operative-favs-v1';
  var AGENT_KEY = 'pt-operative-agent-v1';

  /* ---------- Stare acces verificat (Supabase + cache offline) ---------- */
  function scopedKey(key){
    return typeof currentUser!=='undefined'&&currentUser?.id&&!currentUser._p?key+':'+currentUser.id:key;
  }
  function loadAccess() {
    try {
      const key=scopedKey(ACCESS_KEY);
      var v=JSON.parse(localStorage.getItem(key)||'null');
      if(!v&&key!==ACCESS_KEY){
        const legacy=JSON.parse(localStorage.getItem(ACCESS_KEY)||'null');
        if(legacy?.userId===currentUser.id){
          localStorage.setItem(key,JSON.stringify(legacy));localStorage.removeItem(ACCESS_KEY);v=legacy;
        }
      }
      if (!v || !v.verified || v.method === 'admin') return null;
      if (v.method === 'code') return typeof currentUser === 'undefined' || !currentUser || currentUser._p ? v : null;
      return v.userId && typeof currentUser !== 'undefined' && currentUser && currentUser.id === v.userId ? v : null;
    } catch (e) { return null; }
  }
  function saveAccess(info) {
    try {
      if (!info) {
        localStorage.removeItem(scopedKey(ACCESS_KEY));
        if(opState?.pv){opState.pv=makeFreshPv();opState.pvStep=1;opState.copy=1;}
        $('op-art-modal')?.remove();
      }
      else {
        if (typeof currentUser !== 'undefined' && currentUser && !currentUser._p) info.userId = currentUser.id;
        localStorage.setItem(scopedKey(ACCESS_KEY), JSON.stringify(info));
      }
    } catch (e) {}
    syncNavVisibility();
  }
  function isVerified() { return !!loadAccess(); }

  function loadFavs() {
    try { return JSON.parse(localStorage.getItem(scopedKey(FAV_KEY)) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveFavs(f) { try { localStorage.setItem(scopedKey(FAV_KEY), JSON.stringify(f)); } catch (e) {} }

  function loadAgent() {
    try { return JSON.parse(localStorage.getItem(scopedKey(AGENT_KEY)) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveAgent(a) { try { localStorage.setItem(scopedKey(AGENT_KEY), JSON.stringify(a)); } catch (e) {} }

  var UI_SESS_KEY = 'pt-op-ui-v1';
  var CHK_KEY = 'pt-op-chk-v1';
  function loadChkDone() {
    try { return JSON.parse(localStorage.getItem(scopedKey(CHK_KEY)) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveChkDone(m) { try { localStorage.setItem(scopedKey(CHK_KEY), JSON.stringify(m || {})); } catch (e) {} }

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
        branch: opState.branch,
        pvStep: opState.pvStep,
        catFilter: opState.catFilter,
        actFilter: opState.actFilter,
        showMarkers: opState.showMarkers
      }));
    } catch (e) {}
  }
  function allowed(group,key){
    const rules=loadAccess()?.rights?.[group];
    return !rules || rules.includes('*') || rules.includes(key);
  }
  const visibleBranches=()=>D().BRANCHES.filter(b=>b.id==='all'||allowed('branches',b.id));
  const namesFor=o=>visibleBranches().filter(b=>o.branch?.includes(b.id)).map(b=>b.name.split(' (')[0]).join(' · ');
  function allowsModel(id){
    if(allowed('branches','*'))return true;
    if(id==='silvic')return allowed('categories','silvic')&&allOffenses().some(o=>o.defaultModel==='silvic');
    return allowed('branches',id)||id==='general'&&allowed('branches','anp');
  }
  function availableDraft(draft){
    if(!draft?.pv||!allowed('menus','pv')||!allowsModel(draft.pv.model))return false;
    if(allowed('categories','*')&&allowed('branches','*'))return true;
    const ids=new Set(allOffenses().map(o=>o.id));
    return (draft.pv.items||[]).every(it=>!it.offenseId||it.offenseId==='custom'||ids.has(it.offenseId));
  }
  function permitted(o){
    return allowed('categories',o.cat) && (!o.branch || o.branch.some(b=>allowed('branches',b)));
  }
  function allOffenses() {
    if (window.OperativeLaws && typeof OperativeLaws.getAllOffenses === 'function') return OperativeLaws.getAllOffenses().filter(permitted);
    return D().OFFENSES || [];
  }
  function G() {
    if (window.OperativeGuides) return window.OperativeGuides;
    return { GUIDE_CATS: [], CHAPTERS: [], CHECKLISTS: [], QUIZ_CATS: [], QUIZ: [] };
  }

  /* ---------- Stare UI modul operativ (datele contravenientului rămân DOAR în RAM — zero cloud!) ---------- */
  var _u0 = loadUiSess();
  var _norm0 = normalizeSubtab('pv', 'wizard');
  var opState = {
    subtab: _norm0.subtab,              // leg | pv | proc | verify | access | admin
    pvView: _norm0.pvView,              // wizard | tipizate | activity
    procMode: _u0.procMode || 'guides', // guides | checklist | quiz
    guideCat: 'all',
    guideQuery: '',
    openGuideId: null,
    chkDone: loadChkDone(),
    quizCat: 'all',
    quizWrongOnly: false,
    quizAnswers: {},
    verQuery: '',
    branch: _u0.branch || 'all',        // implicit toate armele ca să nu pară lacune în legislație
    query: '',
    favOnly: false,
    catFilter: _u0.catFilter || 'all',
    actFilter: _u0.actFilter || 'all',
    pvStep: 1,    // 1..5
    copy: 1,
    pvBlankMode: false,                 // false = completat, true = necompletat (alb)
    showMarkers: _u0.showMarkers !== false, // markere roșii pe câmpurile lipsă + benzi de predare pe PV
    pointValue: D().POINT_VALUE_DEFAULT || 216.25,
    pv: makeFreshPv()
  };
  var cameraStream = null;

  function loadPvTemplate(tpl, isBlank) {
    if (!tpl) return;
    if(!preserveCurrent())return;
    opState.pv = makeFreshPv();
    var p = opState.pv;
    p.modelLocked = true;
    p.model = tpl.pvModel || 'igpf';
    var mdl = D().PV_MODELS[p.model];
    if (mdl) p.series = mdl.defaultSeries || p.series;
    if (!isBlank && tpl.samplePv) {
      p._sample=true;
      var sp = tpl.samplePv;
      Object.keys(sp).forEach(function (k) {
        if (k === 'offenseIds') return;
        if (k === 'vehPlate') p.plateNo = sp[k];
        else if (k === 'vehMake') p.carMake = sp[k];
        else if (k === 'domAp') p.domApt = sp[k];
        else p[k] = sp[k];
      });
      if (p.objections && p.objections !== 'Nu are obiecțiuni.') p.hasObjections = true;
      if (p.cnp) applyCnpToPv(p.cnp);
      (sp.offenseIds || []).forEach(function (oid) { if(!addOffenseToPv(oid, true)) uiToast('Verifică încadrarea exemplului. Completează manual la pasul 3.','err'); });
    }
    opState.copy = 1;
    opState.subtab = 'pv';
    opState.pvView = 'wizard';
    opState.pvStep = isBlank ? 1 : 5;
    opState.pvBlankMode = false;
    saveUiSess();
    renderOperative();
    uiToast(isBlank ? ('⬜ Model alb încărcat: ' + tpl.title) : ('✍️ Exemplu fictiv încărcat în Completare PV: ' + tpl.title), 'ok');
  }

  function resumePvDraft(draft) {
    if (!draft || !draft.pv) return;
    if(draft.id!==opState.pv._draftId && !preserveCurrent())return;
    opState.pv = Object.assign(makeFreshPv(), JSON.parse(JSON.stringify(draft.pv)));
    opState.pv.modelLocked = true;
    opState.pvBlankMode = false;
    opState.subtab = 'pv';
    opState.pvView = 'wizard';
    opState.pvStep = draft.pv._step || firstMissing(opState.pv);
    opState.copy = draft.pv._copy || 1;
    saveUiSess();
    renderOperative();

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
    var d=parsePvDate(opState.pv.date);
    if(!d)return '................';
    d.setDate(d.getDate()+days);
    return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear();
  }

  function makeFreshPv() {
    var ag = loadAgent();
    var branch = (opState && opState.branch !== 'all' && opState.branch) || (_u0 && _u0.branch !== 'all' && _u0.branch) || (loadAccess() || {}).branch;
    var mdlId = D().PV_MODELS[branch] ? branch : (branch === 'anp' ? 'general' : ag.model || 'general');
    var mdl = (D().PV_MODELS && D().PV_MODELS[mdlId]) || { defaultSeries: 'K' };
    return {
      model: mdlId,
      series: (ag.model === mdlId && ag.series) || mdl.defaultSeries || 'K',
      number: '',
      date: todayRo(),
      time: nowTimeRo(),
      locality: ag.locality || '',
      county: ag.county || '',
      agentName: ag.agentName || '',
      agentUnit: ag.agentUnit || '',
      court: ag.court || '',
      rememberAgent: ag.rememberAgent !== false,

      // Contravenient · ciornă locală
      personType: 'pf',
      fullName: '', fatherName: '', motherName: '',
      occupation: '', workplace: '',
      domCity: '', domStr: '', domNr: '', domBl: '', domSc: '', domApt: '', domCounty: '',
      resAddress: '',
      idType: 'C.I.', idSeries: '', idNumber: '', idIssuedBy: '',
      cnp: '', minorStatus: 'adult', age: null,
      citizenship: 'Română', nationality: 'Română',
      // PJ
      companyName: '', regCom: '', cui: '', companyRep: '',
      // Brigada Rutieră / Poliția Rutieră (art. 180–181 din regulament)
      plateNo: '', carMake: '', vehOwner: '', licenseCat: '', licenseNo: '', licenseIssuedBy: '',
      roadDirection: '',
      radarDevice: '', radarCert: '', radarValue: '',
      retPermis: false, retTalon: false, retPlacute: false, suspendDays: '',
      // Silvic / Materiale Lemnoase (Legea 171/2010 — SUMAL 2.0)
      silvicAviz: '', silvicSpecies: '', silvicSort: '', silvicVolume: '', silvicDamage: '',
      silvicInstitutionCif:'', silvicVehicleBasis:'', silvicOwner: '', silvicConfType: 'fizica', silvicCustodian: '', silvicVehicleRetained: false,
      // Ordine Publică (IGPR)
      opCall112: '', opBodycam: '',
      // Jandarmerie (IGJR)
      igjrMission: '', igjrStadiumBan: '',
      // ISU / PSI (IGSU)
      isuObjective: '', isuRemedyTerm: '', isuStopActivity: false,

      // Fapte (concurs de contravenții — fără fapte duplicate!)
      items: [], // [{ uid, offenseId, law, prevArt, sancArt, title, mode:'amenda'|'avertisment', minLei, maxLei, amountLei, pointsMin, pointsMax, pointsChosen, penalPoints, halfIn15Days, desc }]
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
      objections: '', receiptMode: '', recorded: false,
      hasTranslator: false,
      transName: '', transCity: '', transStr: '', transNr: '',
      paidOnSpot: false,
      receiptSeries: '', receiptNumber: '',
      commitHalf15: true,
      treasuryAccount: ag.treasuryAccount || '',
      receiptSubmitUnit: ag.agentUnit || '',
      receiptSubmitDate: '',
      hasDamages: false,
      damagesAmount: '', damagesBeneficiary: '',
      hasConfiscation: false,
      confArt: '', confLaw: '', confItems: '', confOwner: '', confOwnerAddr: '', confOwnerCnp: '', confDeposit: '',
      hasComplementary: false,
      compArt: '', compLaw: '', compMeasures: '', compReason: '',
      dovadaMode: '', // cu15 | fara
      dovadaSeries: '', dovadaNumber: ''
    };
  }

  function hasPvWorkInProgress() {
    var p = opState.pv;
    if (!p) return false;
    return !!(p._edited || p.items.length || (p.fullName || '').trim() || (p.companyName || '').trim() ||
      (p.cnp || '').trim() || (p.number || '').trim() || (p.actPlace || '').trim() ||
      (p.silvicSpecies || '').trim() || (p.radarValue || '').trim());
  }

  function draftProgress(){
    var p=opState.pv, issues=reviewPv();
    var fields=['series','number','date','locality','agentName','agentUnit','court','domCity','actPlace','actDate','actTime'].concat(p.personType==='pf'?['fullName']:['companyName','cui','regCom','companyRep']);
    var done = fields.filter(k=>String(p[k]||'').trim() && !issues.some(e=>e.target==='[data-pv="'+k+'"]')).length + Number(!!p.items.length);
    return issues.length ? Math.min(99,Math.round(100*done/(done+issues.length))) : 100;
  }
  function autoDraft(){
    var p=opState.pv;
    if (!isVerified() || !p || opState.pvBlankMode || !window.OperativeActivity) return;
    if ((!p._edited && p._sample) || (!p._draftId && !p._edited && !hasPvWorkInProgress())) return;
    var old = p._draftId && OperativeActivity.loadDrafts().find(d=>d.id===p._draftId);
    if(p._draftId && (!old || old.status==='finalizat')) return;
    if(old && old.pv._step===opState.pvStep && old.pv._copy===(opState.copy||1) && JSON.stringify(old.pv)===JSON.stringify(p)) return;
    saveCurrentDraft(true);
  }
  function markFields(host){
    var issues=reviewPv();
    var meter=host.querySelector('.pv-storage');
    if(meter){
      const pct=draftProgress();
      meter.textContent=pct+'%';
      host.querySelector('.pv-percent').value=pct;
      for(const button of host.querySelectorAll('.op-step-btn')){
        const isReview=button.dataset.pvStep==='5';
        const count=isReview?issues.length:issues.filter(issue=>issue.step===Number(button.dataset.pvStep)).length;
        button.dataset.clear=String(count===0);
        const status=button.querySelector('small');
        status.textContent=isReview?'Control final':(count?count+(count===1?' verificare':' verificări'):'Fără alerte');
        button.title=button.querySelector('b').textContent+' · '+status.textContent;
      }
      const here=issues.filter(i=>i.step===opState.pvStep);
      const next=host.querySelector('.pv-next-field');
      if(next){
        next.hidden=!here.length;
        next.textContent=here.length?'De verificat · '+here.length+' ↗':'';
        next.title=here[0]?.message||'';
        next.onclick=()=>{
          const field=here.map(e=>host.querySelector(e.target)).find(el=>el&&!el.disabled);
          if(field){
            for(let el=field.parentElement;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
            field.focus({preventScroll:true});
            field.scrollIntoView({block:'center'});
          }
        };
      }
    }
    host.querySelectorAll('[data-pv],[data-it-k],[data-pv-chk]').forEach(function(el){
      var invalid=issues.some(e=>el.matches(e.target));
      var filled=el.type==='checkbox'?el.checked:!!el.value.trim();
      el.dataset.validation=el.disabled?'off':invalid?'missing':filled?'done':'optional';
      el.setAttribute('aria-invalid',String(!el.disabled && invalid));
    });
  }
  function allowStep(step){
    if(step<=opState.pvStep || opState.pvBlankMode) return true;
    var issues=reviewPv().filter(e=>e.step>=opState.pvStep && e.step<step);
    return !issues.length || confirm(issues.map(e=>'• '+e.message).join('\n')+'\nContinui cu verificări restante?');
  }
  function saveCurrentDraft(silent) {
    if (!window.OperativeActivity) return false;
    var doc = opState.pv;
    doc._progress = draftProgress();
    doc._step = opState.pvStep;
    doc._copy = opState.copy || 1;
    var entry = OperativeActivity.savePvDraft(doc,computePvTotals(),'in_lucru');
    if (!entry) return false;
    const prev=window.history?.state;
    if(prev?.ptView==='operativ' && prev.opRoute?.pvView==='wizard' && prev.opRoute.subtab==='pv' && !prev.opRoute.draftKey && !restoring && opState.subtab==='pv' && opState.pvView==='wizard'){
      history.replaceState({...prev,opRoute:{...prev.opRoute,draftKey:doc._draftId}},'',location.href);
    }
    if(silent!==true) uiToast('Ciornă salvată local.', 'ok');
    return true;
  }
  const modelNames={op:'Ordine publică',rutiera:'Rutieră',igpf:'Poliția de Frontieră',igjr:'Jandarmerie',igsu:'Situații de urgență',silvic:'Silvic',general:'General'};
  function documentName(p){
    return (modelNames[p.model]||p.model)+' · '+(p.series||'PV')+' '+(p.number||'fără număr');
  }
  function preserveCurrent(){
    if(!hasPvWorkInProgress() || (opState.pv._sample&&!opState.pv._edited&&!opState.pv._draftId))return true;
    return saveCurrentDraft(true);
  }
  function freshDocument(model){
    stopCamera();
    const p=makeFreshPv();
    if(model && D().PV_MODELS[model]){
      p.model=model;
      p.modelLocked=true;
      p.series=D().PV_MODELS[model].defaultSeries||'PV';
    }
    Object.assign(opState,{pv:p,copy:1,pvStep:1,pvBlankMode:false});
  }
  async function chooseDocument(){
      if(!isVerified())return;
      const docs=OperativeActivity.loadDrafts().filter(availableDraft).filter(d=>d.status!=='finalizat');
      const pick=await uiChoice('Continuă un document sau începe altul', ['＋ PV nou',...docs.map(d=>(d.id===opState.pv._draftId?'✓ ':'')+documentName(d.pv)+' · '+(d.pv._progress||0)+'% · '+(d.pv.items[0]?.title||'Pasul '+(d.pv._step||1))), 'Anulează']);
      if(!isVerified())return;
      if(pick===0)startNewPvFlow();
      else if(docs[pick-1])resumePvDraft(docs[pick-1]);
  }
  async function openProcedurePv(model){
    if(!isVerified())return;
    if(hasPvWorkInProgress() && (!model || model===opState.pv.model)){
      const current=opState.pv;
      const choice=await uiChoice('Document în lucru',['Continuă · '+documentName(current),'Începe alt PV']);
      if(current!==opState.pv||!isVerified()||![0,1].includes(choice))return;
      if(choice===0){setSubtab('pv');return;}
    }
    startNewPvFlow(model);
  }
  function startNewPvFlow(preferredModel){
    if(!preserveCurrent())return false;
    freshDocument(preferredModel);
    opState.subtab='pv';opState.pvView='wizard';
    saveUiSess();renderOperative();
    return true;
  }
  function offensePlan(p,off,branch){
    const fixed=['rutiera','silvic','igsu'];
    const eligible=o=>fixed.includes(o.defaultModel)?[o.defaultModel]:
      [...new Set([o.defaultModel,...(o.branch||[]).filter(x=>!fixed.includes(x)&&D().PV_MODELS[x])])];
    const models=off?eligible(off).filter(allowsModel):[p.model];
    const model=models.includes(branch)?branch:models[0];
    const variants=[['rut-telefon','rut-telefon-simultan'],['rut-rosu','rut-rosu-pagube'],['rut-depasire','rut-depasire-pagube'],['op-injurii','op-injurii-scandal'],['op-liniste-noapte','op-liniste-repetare'],['silv-transport-fara-aviz','silv-transport-fara-aviz-2','silv-transport-fara-aviz-3'],['rut-lipsa-itp','rut-itp-expirat']];
    const duplicate=off && p.items.some(it=>it.offenseId===off.id || (off.base112 && it.offenseId===off.base112) ||
      it.offenseId===off.id+'-repetare' || variants.some(ids=>ids.includes(it.offenseId) && ids.includes(off.id)));
    const role=id=>id==='rut-centura-pasager'?'pasager':id==='rut-pietoni-traversare'?'pieton':id?.startsWith('rut-') && id!=='rut-folii-geamuri'?'conducător':null;
    const differentRole=role(off?.id) && p.items.some(it=>role(it.offenseId) && role(it.offenseId)!==role(off.id));
    const compatible=!differentRole && models.includes(p.model) && !duplicate && (!off?.person || off.person===p.personType) &&
      p.items.every(it=>{
        if(it.offenseId==='custom')return true;
        const old=allOffenses().find(o=>o.id===it.offenseId);
        return old && !old.isGuideNote && !old.isCrimeAlert && eligible(old).includes(p.model);
      });
    return {model,compatible,duplicate};
  }
  var choosingOffense=false;
  async function chooseOffense(id,where,reading){
    if(choosingOffense || !isVerified())return false;
    const off=id==='custom'?null:allOffenses().find(o=>o.id===id);
    if(id!=='custom' && (!off || off.isCrimeAlert || off.isGuideNote))return false;
    const previous=opState.pv;
    const plan=offensePlan(previous,off,opState.branch==='all'?loadAccess()?.branch:opState.branch);
    if(!allowed('menus','pv')||!plan.model){uiToast('Modelul necesar nu este disponibil pentru acest profil.','err');return false;}
    if(off && opState.branch!=='all' && plan.model===opState.branch && previous.model!==plan.model)plan.compatible=false;
    const started=hasPvWorkInProgress() || !!previous._draftId;
    let separate=started && !plan.compatible;
    choosingOffense=true;
    try{
      if(started && plan.compatible){
        const pick=await uiChoice((off?.title || 'Faptă liberă')+'\n\n'+documentName(previous)+'\nArt. 20 alin. (1) OG 2/2001 cere un singur PV pentru contravențiile aceleiași persoane constatate în același timp de același agent. Alege un PV separat pentru alt caz sau dacă se aplică o regulă specială.',[
          'Adaugă în acest PV','Începe alt PV · '+modelNames[plan.model],'Anulează']);
        if(pick!==0 && pick!==1)return false;
        separate=pick===1;
      }else if(started && plan.duplicate){
        const pick=await uiChoice('Această încadrare sau o variantă a ei este deja în document. Pentru o faptă distinctă poți începe un PV separat.', ['Deschide PV-ul existent','PV nou pentru altă faptă','Anulează']);
        if(pick===0){
          Object.assign(opState,{subtab:'pv',pvView:'wizard',pvStep:3,pvBlankMode:false});renderOperative();return true;
        }
        if(pick!==1)return false;
      }
      if(!isVerified() || previous!==opState.pv)return false;
      const back={pv:JSON.parse(JSON.stringify(previous)),copy:opState.copy,pvStep:opState.pvStep,pvBlankMode:opState.pvBlankMode,subtab:opState.subtab,pvView:opState.pvView};
      if(separate){
        if(!preserveCurrent())return false;
        freshDocument(plan.model);
      }else if(!started && off && (!plan.compatible || !previous.modelLocked)){
        previous.model=plan.model;
        previous.series=D().PV_MODELS[plan.model].defaultSeries || 'PV';
      }
      const p=opState.pv;
      if(off?.person && !p.items.length && !hasPvWorkInProgress())p.personType=off.person;
      p.modelLocked=true;p._edited=true;
      if(off){
        if(!addOffenseToPv(id,true,p.model)){Object.assign(opState,back);return false;}
      }else addCustomOffenseToPv(true);
      if(reading && off?.speedBand && !speedCheck(reading,off).error){
        const item=p.items[p.items.length-1];
        item.limitKmh=String(reading.limitKmh);
        item.measuredKmh=String(reading.measuredKmh);
      }
      opState.pvBlankMode=false;
      opState.pvStep=where==='quick'?3:firstMissing(p);
      if(where!=='stay'){opState.subtab='pv';opState.pvView='wizard';}
      if(!saveCurrentDraft(true)){
        Object.assign(opState,back);
        renderOperative();return false;
      }
      renderOperative();
      if(separate || where==='stay')uiToast((separate?'PV separat · ':'Adăugat · ')+documentName(p)+(separate?' · Cel anterior este în „În lucru”.':''),'ok');
      if(where==='quick')document.querySelector('.op-pv-item:last-of-type')?.scrollIntoView({block:'nearest'});
      return true;
    }finally{choosingOffense=false;}
  }

  function wipePersonData() {
    var p = opState.pv;
    ['birthDate','guardian','travelInfo','fullName','fatherName','motherName','occupation','workplace','domCity','domStr','domNr','domBl','domSc','domApt','domCounty','resAddress',
     'idSeries','idNumber','idIssuedBy','cnp','companyName','regCom','cui','companyRep','plateNo','carMake','vehOwner','licenseCat','licenseNo','licenseIssuedBy',
     'witName','witCity','witStr','witNr','witBl','witCounty','witIdSeries','witIdNr','witIdIssuer','witCnp',
     'transName','transCity','transStr','transNr','confOwner','confOwnerAddr','confOwnerCnp','silvicOwner'].forEach(function (k) { p[k] = ''; });
    p.technicalRecord=false;p.technicalRef='';p.items.forEach(it=>{Object.keys(it).filter(k=>/^fact\d+$/.test(k)).forEach(k=>delete it[k]);if(it.transferred && it.desc===it.transferred)it.desc=""; delete it.transferred;delete it.requestDate;delete it.requestStatus;delete it.eligibility;});
    p.objections = ''; p.hasObjections = false; p.receiptMode = ''; p.recorded = false;
    p.absentOrRefuses = false; p.presentAndSigns = true; p.hasWitness = false; p.noWitnessReason = '';
    p.noCnp = false; p.travelDoc = false;
    p.idType = 'C.I.'; p.citizenship = 'Română'; p.nationality = 'Română';
    p.minorStatus = 'adult'; p.age = null;
    if (typeof uiToast === 'function') uiToast('🗑️ Câmpurile de identitate au fost golite. Verifică și textele libere sau ciornele.', 'ok');
    renderOperative();
  }

  /* ---------- Calcul sume contravenționale (inclusiv Minor ½ & Concurs) ---------- */
  function offenseBounds(item, minorStatus) {
    var pv = Number(opState.pv.pointValue) || Number(opState.pointValue) || 216.25;
    if (minorStatus === 'under14' && opState.pv.personType !== 'pj') return {min:0,max:0};
    if (item.offenseId === 'custom' && (!(item.minLei > 0) || Number(item.maxLei) < Number(item.minLei))) return {min:0,max:0};
    var minL = item.pointsMin ? item.pointsMin * pv : (Number(item.minLei) || 0);
    var maxL = item.pointsMax ? item.pointsMax * pv : (Number(item.maxLei) || Math.max(minL, 1000));
    if (opState.pv.personType === 'pj') {
      return {min:item.pjMin || minL,max:item.pjMax || maxL};
    }
    if (minorStatus === '14to18') {
      minL = Math.round(minL * 50) / 100;
      maxL = Math.round(maxL * 50) / 100;
    }
    return { min: minL, max: maxL };
  }
  function removeOffenseFromPv(offId) {
    var p = opState.pv;
    var before = p.items.length;
    p.items = p.items.filter(function (x) { return x.offenseId !== offId; });
    if (p.items.length < before) {
      autoDraft();
      if (typeof uiToast === 'function') uiToast('✕ Fapta a fost scoasă din PV.', 'ok');
      renderOperative();
    }
  }
  function addOffenseToPv(offId, silent, chosenModel) {
    var off = allOffenses().find(function (x) { return x.id === offId; });
    if (!off) return false;
    if (off.isCrimeAlert) {
      if (!silent && typeof uiToast === 'function') uiToast('⚠️ Aceasta este o INFRACȚIUNE — nu se întocmește PV contravențional! Folosește tipizatul de infracțiune flagrantă din Proces-verbal → Tipizate.', 'err');
      return false;
    }
    if (off.isGuideNote) {
      if (!silent && typeof uiToast === 'function') uiToast('📖 Fișă orientativă. Verifică încadrarea înainte de completarea manuală.', 'ok');
      return false;
    }
    var p = opState.pv;
    // Nu permitem adăugarea aceleiași fapte de două ori pe același PV (ne bis in idem / concurs = fapte distincte)!
    if (p.items.some(function (x) { return x.offenseId === off.id || (['op-injurii','op-injurii-scandal'].includes(x.offenseId) && ['op-injurii','op-injurii-scandal'].includes(off.id)); })) {
      if (!silent && typeof uiToast === 'function') uiToast('ℹ️ Această faptă este deja adăugată în PV (pe același PV în concurs se trec doar fapte distincte).', 'err');
      return false;
    }
    var preferred = opState.branch !== 'all' ? opState.branch : (loadAccess() || {}).branch;
    var plan=offensePlan(p,off,preferred);
    var model=chosenModel || plan.model;
    if(p.items.length && !plan.compatible)return false;
    if(!p.items.length && D().PV_MODELS[model] && p.model!==model){
      p.modelLocked=true;
      p.model=model;
      p.series=D().PV_MODELS[model].defaultSeries||'PV';
    }
    var b = offenseBounds(off, p.minorStatus);
    var item = {
      uid: 'it_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      offenseId: off.id,
      law: off.law,
      prevArt: off.variants ? '' : off.prevArt,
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
      noWarning: !!off.noWarning, halfBasis:off.halfBasis,
      pjMin:off.pjMin, pjMax:off.pjMax,
      desc: off.pvDescTemplate || off.title
    };
    p.items.push(item);
    // Măsurile sunt confirmate la pasul 4, niciodată deduse din proză.
    if (!silent) {
      autoDraft();
      if (opState.subtab !== 'pv') uiToast('Faptă adăugată în PV.', 'ok');
      renderOperative();
    }
    return true;
  }
  function addCustomOffenseToPv(silent) {
    var p = opState.pv;
    p.items.push({
      uid: 'it_' + Date.now(),
      offenseId: 'custom',
      law: '', prevArt: '', sancArt: '',
      title: 'Faptă personalizată',
      mode: 'amenda',
      minLei: 0, maxLei: 0,
      pointsMin: 0, pointsMax: 0, pointsChosen: 0, penalPoints: 0,
      amountLei: 0, halfIn15Days: false,
      desc: ''
    });
    if(!silent)renderOperative();
  }
  function halfApplied(it) {
    return !!it.halfBasis || /^Legea (?:nr\. )?61\/1991/.test(it.law) && !/pct\.\s*6\b/.test(it.prevArt);
  }
  function reducedAmount(it,b) {
    if (['l50-constructii-fara-autorizatie','isu-fara-autorizatie'].includes(it.offenseId) || !it.halfIn15Days || it.mode === 'avertisment') return 0;
    var base = halfApplied(it) ? Math.min(b.max,Math.max(b.min,Number(it.amountLei)||b.min)) : b.min;
    return Math.round(base * 50) / 100;
  }
  function computePvTotals() {
    var p = opState.pv;
    var highest = 0, totalFine = 0, totalHalf15 = 0, totalPenalPts = 0, warnings = 0;
    p.items.forEach(function (it) {
      totalPenalPts += Number(it.penalPoints) || 0;
      if (it.mode === 'avertisment') { warnings++; return; }
      var b = offenseBounds(it, p.minorStatus);
      var amt = Math.max(b.min, Math.min(b.max, Number(it.amountLei) || b.min));
      if (b.max) it.amountLei = amt;
      highest = Math.max(highest,b.max);
      totalFine += amt;
      totalHalf15 += reducedAmount(it,b);
    });
    // Art. 29 nu permite prezentarea unei reduceri parțiale ca sumă pentru întregul PV.
    var partial = totalHalf15 > 0 && p.items.some(function(it){return it.mode === 'amenda' && !it.halfIn15Days;});
    if (partial) totalHalf15 = 0;
    var capped = totalFine > 2 * highest || totalHalf15 > highest;
    totalFine = Math.min(totalFine, 2 * highest);
    totalHalf15 = Math.min(totalHalf15, highest);
    return { partial:partial, capped:capped, totalFine: Math.round(totalFine * 100) / 100, totalHalf15: Math.round(totalHalf15 * 100) / 100, totalPenalPts: totalPenalPts, warnings: warnings };
  }

  function getSupabase() {
    if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient;
    if (typeof window !== 'undefined' && window.supabaseClient) return window.supabaseClient;
    return null;
  }

  /* ---------- Verificare Supabase la pornire / conectare ---------- */
  async function syncSupabaseApproval(quiet) {
    if(window.OperativeAdmin)return OperativeAdmin.refreshStatus(quiet);
    try {
      var client = getSupabase();
      if (!client || typeof currentUser === 'undefined' || !currentUser || currentUser._p) return;
      var uid = currentUser.id;
      var res = await client.from('operative_access').select('approved,status,branch,note,updated_at').eq('user_id', currentUser.id).maybeSingle();
      if (!res || res.error || !currentUser || currentUser.id !== uid) return;
      if (!res.data?.approved || res.data.status !== 'approved') {
        saveAccess(null);
        renderOperative();
      } else {
        saveAccess({ verified: true, method: 'supabase', branch: res.data.branch || 'mai', label: res.data.note || 'Cont aprobat', verifiedAt: res.data.updated_at || new Date().toISOString() });
        renderOperative();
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
      else link.innerHTML = '<span class="nav-ico" aria-hidden="true">◈</span><span>Operativ' + (verified ? '' : ' <span class="op-nav-lock" aria-hidden="true">🔒</span>') + '</span>';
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
          '<p class="hint" style="margin:0 0 10px">Modulul Operativ (Legislație offline, Completare PV pe arme, Scanare CI/MRZ, Proceduri și Hub Verificări) este dedicat personalului verificat. După activare, funcționează <b>100% offline</b> pe acest dispozitiv.</p>' +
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
  function cnpBoxesHtml(cnp, blank, showMarkers, required) {
    var s = blank ? '' : String(cnp || '').replace(/\D/g, '');
    var miss = !blank && showMarkers && required && s.length < 13;
    var out = '<span class="pv-cnp-boxes' + (miss ? ' pv-cnp-miss' : '') + '">';
    for (var i = 0; i < 13; i++) out += '<i>' + esc(s[i] || '\u00A0') + '</i>';
    return out + '</span>' + (miss ? ' <span class="pv-missing" data-sheet-key="cnp" data-sheet-label="CNP 13 cifre">[DE COMPLETAT: CNP 13 cifre]</span>' : '');
  }
  function fld(val, dots, blank, missingLabel, showMarkers, field) {
    const edit=field&&!blank?' data-sheet-key="'+field+'" data-sheet-label="'+esc(missingLabel||'Completează')+'"':'';
    var v = blank ? '' : String(val || '').trim();
    if (!v) {
      if (!blank && showMarkers && missingLabel) {
        return '<span class="pv-missing"'+edit+'>[DE COMPLETAT: ' + esc(missingLabel) + ']</span>';
      }
      return '<span class="pv-blank">' + (dots || '............................') + '</span>';
    }
    return '<span class="pv-filled"'+edit+'>' + esc(v) + '</span>';
  }

  function exemplarCustodyBanner(exNum, mdl) {
    const p=opState.pv, c=caseState(p);
    const office={igpf:'unității de frontieră',rutiera:'serviciului rutier',silvic:'unității silvice',op:'unității de poliție',igjr:'unității de jandarmi',igsu:'Inspecției de Prevenire'}[mdl.id]||'instituției';
    const title=['','Agent · dosarul '+office,'Contravenient · copie','Evidență · cotorul carnetului'][exNum];
    const handoff=c.absent?'Păstrează copia pentru comunicare. Nu completa dovada înmânării.':
      p.receiptMode==='video'?'Consemnează refuzul înregistrat. Păstrează copia disponibilă pentru solicitare.':
      p.receiptMode==='refused'?'Consemnează refuzul și pregătește comunicarea copiei.':
      'Înmânează copia persoanei prezente. Păstrează separat dovada semnată de primire.';
    const step=exNum===1?'Predă originalul la unitate.'+
      (mdl.id==='igpf' && c.fine?' Detașează înștiințarea de plată pentru contravenient.':'')+
      (mdl.id==='silvic'?' Atașează inventarul și cubajul, dacă este cazul.':''):
      exNum===2?handoff+(c.fine?' Include înștiințarea de plată prevăzută de formular.':c.warning?' Nu indica o amendă de plată.':''):
      'Lasă exemplarul la cotor dacă folosești carnet cu trei file. Compară seria, numărul, sancțiunile și anexele.';
    return '<div class="pv-custody"><b>Exemplarul '+exNum+' · '+esc(title)+'</b><span>'+esc(step)+' <small>Circuit orientativ pentru formularul în trei exemplare.</small></span></div>';
  }

  function copyGuide(model) {
    var frontier = model === 'igpf';
    var steps = [
      ['Identificare și faptă', 'Verifică seria, numărul, data, locul, agentul și unitatea. Completează datele persoanei potrivit situației sale.', 'Descrie concret fapta, data, ora, locul și împrejurările. Separă norma încălcată de temeiul sancțiunii. Verifică măsurile și consemnează distinct obiecțiunile.', 'Verifică plata redusă și eventualele derogări. Pentru plângere, termenul general este de 15 zile de la înmânare sau comunicare.'],
      ['Semnare și comunicare', 'Compară datele și sancțiunile cu primul exemplar. Verifică semnăturile pe fiecare pagină.', 'Consemnează absența, refuzul sau imposibilitatea semnării. Verifică martorul, motivele lipsei lui ori înregistrarea instituțională în condițiile art. 19 alin. (4).', 'Notează separat primirea copiei. Refuzul primirii înregistrat conform art. 25 alin. (1¹) valorează comunicare pe loc. Verifică art. 25–27 pentru celelalte cazuri.'],
      ['Control și evidență', 'Compară seria, numărul, datele faptei și măsurile cu celelalte exemplare.', 'Verifică mențiunile despre semnături, obiecțiuni, bunuri și documentele anexate, dacă este cazul.', 'Verifică destinatarul fiecărei copii și traseul documentelor conform procedurii unității.']
    ];
    return '<details class="op-options copy-help"><summary>Circuit și verificări pe exemplare</summary>' +
      (frontier ? '<p>Scanul IGPF din proiect menționează 48 de ore. Regula generală din art. 28 alin. (1) este de 15 zile. Verifică derogările și versiunea formularului.</p>' : '<p>Pași generali de verificare. Numărul și destinația exemplarelor depind de formularul aprobat.</p>') +
      (model==='rutiera'?'<p>Ordinul MAI 125/2018, art. 1 · Anexa 1 pentru constatarea directă sau cu ajutorul mijloacelor tehnice prevăzute de ordin. Anexa 2 pentru constatarea exclusiv prin acele mijloace. <a target="_blank" rel="noopener" href="legislatie/omai125pv.html">Vezi ambele formulare offline</a></p>':'')+
      steps.map(function(row,i) {
        return '<details><summary>' + (i+1) + ' · ' + row[0] + '</summary><ol>' + row.slice(1).map(function(t){return '<li>'+t+'</li>';}).join('') + '</ol>' +
          (frontier ? '<a target="_blank" rel="noopener" href="PV%20Contraventie.pdf#page='+(i+1)+'">Scan IGPF · '+['Înștiințare de plată','Dovadă','Exemplar fără talon'][i]+' ↗</a>' : '') + '</details>';
      }).join('') + '<a target="_blank" rel="noopener" href="https://legislatie.just.ro/Public/DetaliiDocumentAfis/307794">OG 2/2001 · art. 16–19, 25–28 și 31 ↗</a></details>';
  }

  function chkBox(checked, blank) {
    if (blank) return '<span class="pv-chkbox">☐</span>';
    return '<span class="pv-chkbox' + (checked ? ' on' : '') + '">' + (checked ? '☒' : '☐') + '</span>';
  }

  function legalList(items, sanction) {
    return items.map(function(it,index) {
      var ref = sanction ? it.sancArt : it.prevArt;
      var law = /Regulamentul aprobat prin HG/.test(ref) ? '' : ' din '+it.law;
      var multi = items.length > 1;
      var individual = multi && sanction ? (it.mode === 'avertisment' ? ' · avertisment' : ' · '+it.amountLei+' lei') : '';
      return (multi ? (index+1)+') ' : '') + ref + law + individual;
    }).join('; ');
  }

  function buildSlipsHtml(exNum, blank, mk, p, mdl, tot) {
    if (exNum === 1 && !blank && (caseState(p).warning || p.paidOnSpot)) return '<div class="pv-slip pv-unused">Înștiințare de plată</div>';
    if (exNum === 1) {
      return '<div class="pv-cut">✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -</div>' +
        '<div class="pv-slip">' +
          (mk ? '<div class="pv-slip-tag">👤 DETAȘABIL — SE ÎNMÂNEAZĂ CONTRAVENIENTULUI (dacă amenda nu se achită pe loc)</div>' : '') +
          '<h4>ÎNȘTIINȚARE DE PLATĂ</h4>' +
          '<p>D-lui / D-nei / S.C. ' + fld(p.personType === 'pj' ? p.companyName : p.fullName, '....................................', blank, 'Nume contravenient', mk) + ', domiciliat (sediu) în ' + fld(p.domCity, '....................', blank, '', false) + ' str. ' + fld(p.domStr, '....................', blank, '', false) + ' nr. ' + fld(p.domNr, '....', blank, '', false) + ' bl. ' + fld(p.domBl, '....', blank, '', false) + ' sc. ' + fld(p.domSc, '....', blank, '', false) + ' apt. ' + fld(p.domApt, '....', blank, '', false) + '.</p>' +
          '<p>C.N.P. ' + cnpBoxesHtml(p.cnp, blank, false, false) + ' cod fiscal ' + fld(p.cui, '................', blank, '', false) + '</p>' +
          '<p>Conform procesului-verbal de constatare a contravenției seria ' + fld(p.series, '....', blank, '', false) + ' nr. ' + fld(p.number, '........', blank, '', false) + ' încheiat la ' + fld(p.date, '............', blank, '', false) + ', s-a stabilit drept amendă suma de ' + fld(tot.totalFine > 0 ? (tot.totalFine + ' lei') : '', '............ lei', blank, '', false) + (blank || (tot.totalHalf15 && p.commitHalf15) ? ' (plată redusă în 15 zile de la înmânare sau comunicare ' + fld(tot.totalHalf15 + ' lei', '............ lei', blank, '', false) + ')' : '') + ', care va fi achitată până la ' + fld(p.receiptSubmitDate, '............', blank, '', false) + ' în contul ' + fld(p.treasuryAccount, '........................', blank, '', false) + ' de la Trezorerie / ghișeul.ro.</p>' +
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
    if (exNum === 3 && mdl.hasDovadaInlocuitoare && (p.retPermis || p.retTalon || p.retPlacute || blank)) {
      return '<div class="pv-cut">✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -</div>' +
        '<div class="pv-slip">' +
          (mk ? '<div class="pv-slip-tag">👤 SE ÎNMÂNEAZĂ CONTRAVENIENTULUI (înlocuiește documentul reținut — art. 111 sau 112 OUG 195/2002)</div>' : '') +
          '<h4>DOVADĂ ÎNLOCUITOARE (POLIȚIA RUTIERĂ · ART. 111 / 112 OUG 195/2002)</h4>' +
          '<p>Seria ' + fld(p.dovadaSeries, '....', blank, '', false) + ' nr. ' + fld(p.dovadaNumber, '........', blank, '', false) + ' · Eliberată la data de ' + fld(p.date, '............', blank, '', false) + ', ora ' + fld(p.time, '......', blank, '', false) + ' pentru ' + fld(p.fullName, '............................', blank, '', false) + ', C.N.P. ' + cnpBoxesHtml(p.cnp, blank, false, false) + ', permis cat. ' + fld(p.licenseCat, '....', blank, '', false) + ' nr. ' + fld(p.licenseNo, '............', blank, '', false) + ' / vehicul nr. ' + fld(p.plateNo, '............', blank, '', false) + '.</p>' +
          '<p>Document(e) reținut(e): ' + chkBox(p.retPermis, blank) + ' Permis conducere &nbsp; ' + chkBox(p.retTalon, blank) + ' Certificat înmatriculare &nbsp; ' + chkBox(p.retPlacute, blank) + ' Plăcuțe nr. înmatriculare.</p>' +
          '<p>Regim circulație: ' + chkBox(p.dovadaMode === 'cu15', blank) + ' <b>CU DREPT DE CIRCULAȚIE 15 ZILE</b> (valabilă până la ' + (blank ? '................' : p.dovadaMode==='cu15'?plusDaysRo(15):'—') + ') &nbsp; | &nbsp; ' + chkBox(p.dovadaMode === 'fara', blank) + ' <b>FĂRĂ DREPT DE CIRCULAȚIE</b>.</p>' +
          '<div class="pv-signs" style="grid-template-columns:1fr 1fr"><div><b>Agent constatator</b><br><br>_____________________</div><div><b>Am primit dovada (Contravenient)</b><br><br>_____________________</div></div>' +
        '</div>';
    }
    return '';
  }

  /* ---------- MODEL STRUCTURAL DISTINCT 1: Brigada Rutieră / Poliția Rutieră (Anexa nr. 1A HG 1391/2006) ---------- */
  function buildRutieraExemplarHtml(exNum, blank, mk, p, mdl, tot) {
    var pedestrian=!blank && p.items.length>0 && p.items.every(it=>it.offenseId==='rut-pietoni-traversare');
    var nonDriver=!blank && p.items.length>0 && p.items.every(it=>['rut-centura-pasager','rut-pietoni-traversare','rut-folii-geamuri'].includes(it.offenseId));
    var speeds=p.items.filter(it=>it.offenseId?.startsWith('rut-viteza-'));
    var pvVal = Number(opState.pv.pointValue) || Number(opState.pointValue) || 216.25;
    var descList = blank ? '' : p.items.map(function (it, idx) {
      return (p.items.length > 1 ? ((idx + 1) + ') ') : '') + caseSummary(it);
    }).join(' ');
    var rowsHtml = '';
    if (blank || !p.items.length) {
      rowsHtml = '<tr><td>1</td><td>' + fld('', '........................', true) + '</td><td>' + fld('', '........', true) + '</td><td>' + pvVal + ' lei</td><td>' + fld('', '..........', true) + '</td><td>' + fld('', '..........', true) + '</td><td>' + fld('', '....', true) + '</td></tr>' +
        '<tr><td>2</td><td>' + fld('', '........................', true) + '</td><td>' + fld('', '........', true) + '</td><td>' + pvVal + ' lei</td><td>' + fld('', '..........', true) + '</td><td>' + fld('', '..........', true) + '</td><td>' + fld('', '....', true) + '</td></tr>';
    } else {
      rowsHtml = p.items.map(function (it, idx) {
        var b = offenseBounds(it, p.minorStatus);
        var half = reducedAmount(it,b);
        var ptsTxt = it.pointsMin ? (Number((it.amountLei / pvVal).toFixed(3)) + ' pct. (' + it.pointsMin + '–' + it.pointsMax + ')') : 'Sumă fixă';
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
    var hasTechMeasures = p.retPermis || p.retTalon || p.retPlacute;
    var body =
      '<div class="pv-page pv-model-rutiera' + (mk ? ' pv-with-markers' : ' pv-clean') + '">' +
        '<div class="pv-tricolor"><i></i><i></i><i></i></div>' +
        (mk ? exemplarCustodyBanner(exNum, mdl) : '') +
        '<div class="pv-official-top">' +
          '<div class="pv-hdr">ROMÂNIA<br>MINISTERUL AFACERILOR INTERNE<br>INSPECTORATUL GENERAL AL POLIȚIEI ROMÂNE<br>DIRECȚIA RUTIERĂ · BRIGADA / SERVICIUL RUTIER<br><small>Simulare rutieră · art. 180–181 din regulament</small></div>' +
          '<div class="pv-series-box">' +
            '<div class="pv-ex-num">Exemplar nr. ' + exNum + ' · RUTIERĂ</div>' +
            '<div class="pv-sn-line">Seria ' + fld(p.series, '....', blank, 'Seria', mk, 'series') + ' Nr. <strong class="pv-red">' + fld(p.number, '000000', blank, 'Număr PV', mk, 'number') + '</strong></div>' +
          '</div>' +
        '</div>' +
        '<div class="pv-title-row"><h4>PROCES-VERBAL DE CONSTATARE A CONTRAVENȚIEI</h4></div>' +
        '<p>Încheiat astăzi ' + fld(p.date, '..................', blank, 'Data', mk, 'date') + ', ora ' + fld(p.time, '........', blank, 'Ora', mk, 'time') + ', în localitatea ' + fld(p.locality, '........................', blank, 'Localitate', mk, 'locality') + ', județul / sectorul ' + fld(p.county, '..................', blank, 'Județ/Sector', mk, 'county') + '.</p>' +
        '<p><b>Agent constatator:</b> ' + fld(p.agentName, '............................................', blank, 'Grad, nume și prenume agent (art. 17!)', mk, 'agentName') + ' din cadrul ' + fld(p.agentUnit, '....................................', blank, 'Brigada / Serviciul Rutier', mk, 'agentUnit') + ', constat că:</p>' +
        '<div class="pv-spec-box">' +
          '<b>1. DATE CONTRAVENIENT (Rutieră):</b> ' +
          (p.personType === 'pj'
            ? ('Persoana juridică ' + fld(p.companyName, '................................', blank, 'Denumire firmă', mk, 'companyName') + ', CUI ' + fld(p.cui, '............', blank, 'CUI', mk, 'cui') + ', sediu ' + fld(p.domCity, '..................', blank, 'Sediu', mk, 'domCity') + ' str. ' + fld(p.domStr, '..................', blank, '', false) + ', reprezentată de ' + fld(p.companyRep, '........................', blank, '', false))
            : ('Dl./Dna. ' + fld(p.fullName, '......................................', blank, 'Nume și prenume (art. 17!)', mk, 'fullName') + ', C.N.P. ' + cnpBoxesHtml(p.cnp, blank, mk, true) + ', act identitate ' + fld(p.idType, '....', blank, 'Tip act', mk, 'idType') + ' seria ' + fld(p.idSeries, '....', blank, 'Serie', mk, 'idSeries') + ' nr. ' + fld(p.idNumber, '........', blank, 'Nr.', mk, 'idNumber') + ' eliberat de ' + fld(p.idIssuedBy, '..............', blank, '', false) + '<br>' +
               'Domiciliul: ' + fld(p.domCity, '....................', blank, 'Localitate', mk, 'domCity') + ', str. ' + fld(p.domStr, '....................', blank, 'Stradă', mk, 'domStr') + ' nr. ' + fld(p.domNr, '....', blank, '', false) + ' bl. ' + fld(p.domBl, '....', blank, '', false) + ' sc./ap. ' + fld(p.domApt, '......', blank, '', false) + ', jud./sect. ' + fld(p.domCounty, '..............', blank, 'Județ', mk, 'domCounty') + '<br>' +
               '<b>Ocupația:</b> ' + fld(p.occupation, '........................', blank, '', false) + ' &nbsp;·&nbsp; <b>Locul de muncă:</b> ' + fld(p.workplace, '............................', blank, '', false) + '<br>' +
               (nonDriver?'<s>Permis de conducere</s>':'<b>Permis de conducere:</b> cat. ' + fld(p.licenseCat, '........', blank, 'Categorii permis', mk, 'licenseCat') + ', nr. ' + fld(p.licenseNo, '................', blank, 'Nr. permis', mk, 'licenseNo') + ', eliberat de ' + fld(p.licenseIssuedBy, '..................', blank, '', false)))) +
        '</div>' +
        '<div class="pv-spec-box">' +
          '<b>2. AUTOVEHICUL / TRAMVAI & MIJLOC TEHNIC OMOLOGAT:</b><br>' +
          (pedestrian?'<s>Vehicul</s><br>':'Marca / tipul: ' + fld(p.carMake, '....................', blank, 'Marca auto', mk, 'carMake') + ' · Nr. înmatriculare: <b>' + fld(p.plateNo, '................', blank, 'Nr. înmatriculare', mk, 'plateNo') + '</b> · Proprietar / Deținător: ' + fld(p.vehOwner, '............................', blank, '', false) + '<br>' ) +
          'Drum / Stradă / Km / Sens deplasare: ' + fld(p.actPlace, '................................', blank, 'Loc/Drum/Km', mk, 'actPlace') + (p.roadDirection || blank ? (' · Sens: ' + fld(p.roadDirection, '........................', blank, '', false)) : '') + '<br>' +
          (pedestrian?'<s>Mijloc tehnic</s>':'Mijloc tehnic certificat & verificat metrologic (Radar / Etilotest): Aparat ' + fld(p.radarDevice, '........................', blank, '', false) + ' · Buletin metrologic (BVM) ' + fld(p.radarCert, '................', blank, '', false) + ' · Valoare măsurată: <b>' + fld(speeds.length && !p.items.some(it=>it.offenseId==='rut-alcool-contraventie')?speeds.map(it=>it.measuredKmh||'___').join(', ')+' km/h':p.radarValue, '........................', blank, '', false) + '</b>.' ) +
        '</div>' +
        '<p><b>3. DESCRIEREA FAPTEI:</b> În ziua de ' + fld(p.actDate, '................', blank, 'Data faptei (art. 17!)', mk, 'actDate') + ', ora ' + fld(p.actTime, '......', blank, 'Ora', mk, 'actTime') + ', a săvârșit următoarele fapte: ' +
          fld(descList, '........................................................................................................................................................................', blank, 'Descrierea faptei (Pas 3 — art. 17!)', mk) + '</p>' +
        '<table class="pv-tbl">' +
          '<thead><tr><th>Nr.</th><th>Act normativ / Art. prev. & sancț.</th><th>Clasă / Puncte-amendă</th><th>Val. pct.</th><th>Amendă (lei)</th><th>½ în 15 zile</th><th>Pct. pen.</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
          '<tfoot><tr><td colspan="4"><b>TOTAL SANCȚIUNE APLICATĂ (OUG 195/2002 · OG 2/2001 art. 28)</b></td><td><b>' + (blank ? '.......... lei' : (tot.totalFine ? (tot.totalFine + ' lei') : (tot.warnings ? 'AVERTISMENT' : '0 lei'))) + '</b></td><td><b>' + (blank ? '.......... lei' : (tot.totalHalf15 ? (tot.totalHalf15 + ' lei') : '—')) + '</b></td><td><b>' + (blank ? '....' : tot.totalPenalPts) + ' pct.</b></td></tr></tfoot>' +
        '</table>' +
        '<div class="pv-spec-box">' +
          '<b>4. MĂSURI TEHNICO-ADMINISTRATIVE & SANCȚIUNI COMPLEMENTARE (art. 96–112 OUG 195/2002):</b>' +
          '<div class="pv-check-grid">' +
            '<span>' + chkBox(p.retPermis, blank) + ' Reținere permis conducere (suspendare ' + fld(p.suspendDays, '....', blank, '', false) + ' zile)</span>' +
            '<span>' + chkBox(p.retTalon, blank) + ' Reținere certificat înmatriculare (talon)</span>' +
            '<span>' + chkBox(p.retPlacute, blank) + ' Reținere plăcuțe nr. înmatriculare</span>' +
            '<span>' + chkBox(p.hasComplementary && !p.retPermis && !p.retTalon && !p.retPlacute, blank) + ' Alte măsuri: ' + fld(p.hasComplementary ? p.compMeasures : '', '........................', blank, '', false) + '</span>' +
          '</div>' +
          '<div style="margin-top:4px">Dovadă înlocuitoare eliberată: Seria ' + fld(hasTechMeasures ? p.dovadaSeries : '', '....', blank, '', false) + ' Nr. ' + fld(hasTechMeasures ? p.dovadaNumber : '', '........', blank, '', false) + ' · ' +
            chkBox(hasTechMeasures && p.dovadaMode === 'cu15', blank) + ' CU drept de circulație 15 zile &nbsp; ' +
            chkBox(hasTechMeasures && p.dovadaMode === 'fara', blank) + ' FĂRĂ drept de circulație.</div>' +
        '</div>' +
        (!blank && (!tot.totalHalf15 || !p.commitHalf15) ? '<p class="pv-unused">Plată redusă</p>' : '<p><b>Plată amendă:</b> Contravenientul poate achita în <b>15 zile</b> suma redusă de la înmânare sau comunicare (<b>' + fld((tot.totalHalf15 > 0 && p.commitHalf15) ? (tot.totalHalf15 + ' lei') : '', '.......... lei', blank, '', false) + '</b>) prin ghișeul.ro / Trezorerie cont ' + fld(p.treasuryAccount, '........................', blank, 'Cont Trezorerie', mk, 'treasuryAccount') + '.</p>') +
        '<p><b>Alte mențiuni / Obiecțiuni contravenient:</b> ' + fld(caseState(p).absent ? '—' : p.hasObjections ? p.objections : '', '......................................................................', blank, 'Obiecțiuni / „Nu are obiecțiuni”', mk) + '</p>' +
        '<p>Contravenientul ' + (blank ? 'nu este de față / refuză / nu poate să semneze' : (p.absentOrRefuses ? ('<b>' + esc(p.absentReason) + '</b>') : '<s>nu este de față / refuză / nu poate să semneze</s>')) +
          ', fapt atestat de martorul ' + fld(caseState(p).witness ? p.witName : '', '........................', blank, caseState(p).witness ? 'Martor asistent' : '', mk) +
          ', dom. ' + fld(caseState(p).witness ? (p.witCity + ' ' + p.witStr) : '', '........................', blank, '', false) +
          ', act ' + fld(caseState(p).witness ? [p.witIdType,p.witIdSeries,p.witIdNr].join(' ') : '', '..........', blank, '', false) +
          ', CNP ' + cnpBoxesHtml(caseState(p).witness ? p.witCnp : '', blank, false, false) + '. ' +
          'Motiv lipsă martor (art. 19): ' + fld((caseState(p).reason || caseState(p).recorded) ? (caseState(p).recorded ? 'Înregistrare audio-video a instituției (art. 19 alin. 4)' : p.noWitnessReason) : '', '..........................................', blank, (caseState(p).reason || caseState(p).recorded) ? 'Motiv obiectiv lipsă martor!' : '', mk) + '.</p>' +
        '<p>Împotriva prezentului proces-verbal se poate face plângere în termen de 15 zile la <b>' + fld(p.court, '................................', blank, 'Judecătoria competentă', mk, 'court') + '</b>.</p>' +
        '<div class="pv-signs">' +
          '<div><b>Agent constatator (Poliția Rutieră)</b>' + (mk ? '<small class="pv-sign-note">(semnătură obligatorie art. 17)</small>' : '') + '<br><br>_____________________</div>' +
          '<div><b>Contravenient (Am primit copia)</b>' + (mk ? '<small class="pv-sign-note"></small>' : '') + '<br><br>_____________________</div>' +
          '<div><b>Martor asistent</b>' + (mk ? '<small class="pv-sign-note">(altul decât colegul)</small>' : '') + '<br><br>_____________________</div>' +
        '</div>' +
        buildSlipsHtml(exNum, blank, mk, p, mdl, tot) +
        ((mk || blank) ? '<div class="pv-watermark">MODEL ORIENTATIV BRIGADA RUTIERĂ (art. 180–181 din regulament) · Pontaj Ture · Nu înlocuiește tipizatul cu regim special</div>' : '') +
      '</div>';
    return body;
  }

  /* ---------- MODEL STRUCTURAL DISTINCT 2: PV Contravenții Silvice (Legea 171/2010 · SUMAL 2.0) ---------- */
  function buildSilvicExemplarHtml(exNum, blank, mk, p, mdl, tot) {
    var prevList = blank ? '' : legalList(p.items,false);
    var sancList = blank ? '' : legalList(p.items,true);
    var descList = blank ? '' : p.items.map(function (it, idx) { return (p.items.length > 1 ? ((idx + 1) + ') ') : '') + caseSummary(it); }).join(' ');
    var sancSummary = blank ? '' : (tot.totalFine > 0 ? ('AMENDĂ ' + tot.totalFine + ' lei' + (tot.warnings ? (' + ' + tot.warnings + ' AVERTISMENT') : '')) : (tot.warnings ? 'AVERTISMENT' : ''));
    return '<div class="pv-page pv-model-silvic' + (mk ? ' pv-with-markers' : ' pv-clean') + '">' +
      '<div class="pv-tricolor"><i></i><i></i><i></i></div>' +
      (mk ? exemplarCustodyBanner(exNum, mdl) : '') +
      '<div class="pv-official-top">' +
        '<div class="pv-hdr">ROMÂNIA<br>MINISTERUL AFACERILOR INTERNE / GARDA FORESTIERĂ / OCOLUL SILVIC<br>CONSTATAREA ȘI SANCȚIONAREA CONTRAVENȚIILOR SILVICE (Legea nr. 171/2010)</div>' +
        '<div class="pv-series-box">' +
          '<div class="pv-ex-num">Exemplar nr. ' + exNum + ' · SILVIC</div>' +
          '<div class="pv-sn-line">Seria ' + fld(p.series, '....', blank, 'Seria', mk, 'series') + ' Nr. <strong class="pv-red">' + fld(p.number, '000000', blank, 'Număr PV', mk, 'number') + '</strong></div>' +
        '</div>' +
      '</div>' +
      '<div class="pv-title-row"><h4>PROCES-VERBAL DE CONSTATARE ȘI SANCȚIONARE A CONTRAVENȚIILOR SILVICE</h4></div>' +
      '<p>Încheiat astăzi ' + fld(p.date, '..................', blank, 'Data', mk, 'date') + ', ora ' + fld(p.time, '........', blank, 'Ora', mk, 'time') + ', în localitatea ' + fld(p.locality, '........................', blank, 'Localitatea', mk, 'locality') + ', județul ' + fld(p.county, '..................', blank, 'Județul', mk, 'county') + '.</p>' +
      '<p><b>Agent constatator (art. 24 L. 171/2010):</b> ' + fld(p.agentName, '............................................', blank, 'Grad, nume, prenume agent (art. 17!)', mk, 'agentName') + ' din cadrul ' + fld(p.agentUnit, '....................................', blank, 'Unitatea / Garda Forestieră', mk, 'agentUnit') + '.</p>' +
      '<p><b>Contravenient (' + (p.personType === 'pj' ? 'Operator economic / PJ' : 'Conducător auto / PF') + '):</b> ' +
        fld(p.personType === 'pj' ? p.companyName : p.fullName, '......................................', blank, p.personType === 'pj' ? 'Denumire operator economic' : 'Nume și prenume contravenient', mk) +
        (p.personType === 'pj'
          ? (', CUI ' + fld(p.cui, '............', blank, 'CUI', mk, 'cui') + ', Reg. Com. ' + fld(p.regCom, '................', blank, '', false) + ', reprezentat de ' + fld(p.companyRep, '........................', blank, '', false))
          : (', C.N.P. ' + cnpBoxesHtml(p.cnp, blank, mk, true) + ', act identitate ' + fld(p.idType, '....', blank, 'Tip act', mk, 'idType') + ' seria ' + fld(p.idSeries, '....', blank, 'Serie', mk, 'idSeries') + ' nr. ' + fld(p.idNumber, '........', blank, 'Nr.', mk, 'idNumber'))) +
        ', domiciliul/sediul în ' + fld(p.domCity, '....................', blank, 'Localitate', mk, 'domCity') + ', str. ' + fld(p.domStr, '....................', blank, '', false) + ' nr. ' + fld(p.domNr, '....', blank, '', false) + ', jud. ' + fld(p.domCounty, '..............', blank, 'Județ', mk, 'domCounty') + '.</p>' +
      '<div class="pv-spec-box pv-spec-silvic">' +
        '<b>1. VERIFICARE SUMAL 2.0 / INSPECTORUL PĂDURII & MIJLOC DE TRANSPORT:</b><br>' +
        'Mijloc de transport: Marca/tip ' + fld(p.carMake, '....................', blank, 'Marca auto/camion', mk, 'carMake') + ' · Nr. înmatriculare (cap + remorcă): <b>' + fld(p.plateNo, '......................', blank, 'Nr. înmatriculare', mk, 'plateNo') + '</b><br>' +
        'Cod aviz de însoțire SUMAL 2.0 / Situație verificare: <b>' + fld(p.silvicAviz, '..........................................', blank, 'Cod SUMAL 2.0 / Lipsă aviz', mk, 'silvicAviz') + '</b>' +
      '</div>' +
      '<table class="pv-tbl pv-tbl-silvic">' +
        '<thead><tr><th>Nr.</th><th>Specie material lemnos</th><th>Sortiment / Formă</th><th>Volum constatat (m³)</th><th>Prejudiciu / Valoare (lei)</th><th>Regim confiscare</th></tr></thead>' +
        '<tbody><tr>' +
          '<td>1</td>' +
          '<td>' + fld(p.silvicSpecies, '....................', blank, 'Specia lemnului', mk, 'silvicSpecies') + '</td>' +
          '<td>' + fld(p.silvicSort, '....................', blank, 'Sortiment', mk, 'silvicSort') + '</td>' +
          '<td><b>' + fld(p.silvicVolume, '............ m³', blank, 'Volum m³', mk, 'silvicVolume') + '</b></td>' +
          '<td>' + fld(p.silvicDamage, '.............. lei', blank, '', false) + '</td>' +
          '<td>' + chkBox(p.silvicConfType !== 'valorica', blank) + ' Fizică &nbsp; ' + chkBox(p.silvicConfType === 'valorica', blank) + ' Valorică</td>' +
        '</tr></tbody>' +
      '</table>' +
      '<div class="pv-spec-box pv-spec-silvic">' +
        '<b>2. CONFISCARE MATERIAL LEMNOS & REȚINERE MIJLOC TRANSPORT:</b><br>' +
        '<b>Proprietar material lemnos confiscat:</b> ' + fld(p.silvicOwner || p.confOwner, '....................................', blank, 'Proprietar material lemnos', mk, 'silvicOwner') + '<br>' +
        '<b>Predat în custodie către Ocolul Silvic / Custode:</b> ' + fld(p.silvicCustodian || p.confDeposit, '....................................', blank, 'Ocol Silvic / Custode', mk, 'silvicCustodian') + '<br>' +
        chkBox(p.silvicVehicleRetained, blank) + ' <b>Dispusă măsura complementară de REȚINERE / CONFISCARE a mijlocului de transport</b> · ' + (p.silvicVehicleRetained || blank ? fld(p.silvicVehicleBasis,'........',blank,'Temei și act',mk) : '—') + '<br>' +
        'Cont venituri buget de stat ' + fld(p.treasuryAccount,'........',blank,'Cont',mk) + ' · Cod fiscal instituție ' + fld(p.silvicInstitutionCif,'........',blank,'Cod fiscal',mk) +
      '</div>' +
      '<p><b>3. FAPTA CONSTATATĂ:</b> În ziua de ' + fld(p.actDate, '................', blank, 'Data faptei (art. 17!)', mk, 'actDate') + ', ora ' + fld(p.actTime, '......', blank, 'Ora', mk, 'actTime') + ', locul ' + fld(p.actPlace, '................................', blank, 'Locul exact (drum/km/UP/ua)', mk, 'actPlace') + ': ' +
        fld(descList, '................................................................................................................................................', blank, 'Descriere concretă (Pas 3 — art. 17!)', mk) + '</p>' +
      '<p>Prevăzută de ' + fld(prevList, '....................................', blank, 'Art. prevedere', mk) + ' și sancționată de ' + fld(sancList, '....................................', blank, 'Art. sancționare', mk) + '.</p>' +
      '<p><b>4. SANCȚIUNE & DESPĂGUBIRI:</b> Stabilesc <b>' + (blank ? 'AMENDĂ .................... lei / AVERTISMENT' : (sancSummary ? esc(sancSummary) : fld('', '.................. lei', false, 'Sancțiune (Pas 3)', mk))) + '</b>' + (blank || (tot.totalHalf15 && p.commitHalf15) ? ' (plată redusă în 15 zile: <b>' + fld((tot.totalHalf15 > 0 && p.commitHalf15) ? (tot.totalHalf15 + ' lei') : '', '.......... lei', blank, '', false) + '</b>, cont ' + fld(p.treasuryAccount, '........................', blank, 'Cont Trezorerie', mk, 'treasuryAccount') + ')' : '') + '' +
        ' și despăgubiri silvice în cuantum de ' + fld(p.hasDamages ? p.damagesAmount : p.silvicDamage, '................ lei', blank, '', false) + '.</p>' +
      '<p><b>Obiecțiuni contravenient:</b> ' + fld(caseState(p).absent ? '—' : p.hasObjections ? p.objections : '', '..................................................................', blank, 'Obiecțiuni / „Nu are obiecțiuni”', mk) + '</p>' +
      '<p>Contravenientul ' + (blank ? 'nu este de față / refuză / nu poate semna' : (p.absentOrRefuses ? ('<b>' + esc(p.absentReason) + '</b>') : '<s>nu este de față / refuză / nu poate semna</s>')) +
        ', atestat de martorul ' + fld(caseState(p).witness ? p.witName : '', '........................', blank, caseState(p).witness ? 'Martor' : '', mk) +
        ' / Motiv lipsă martor: ' + fld((caseState(p).reason || caseState(p).recorded) ? (caseState(p).recorded ? 'Înregistrare audio-video a instituției (art. 19 alin. 4)' : p.noWitnessReason) : '', '....................................', blank, (caseState(p).reason || caseState(p).recorded) ? 'Motiv lipsă martor!' : '', mk) + '.</p>' +
      '<p>Plângere contravențională în termen de 15 zile la <b>' + fld(p.court, '................................', blank, 'Judecătoria competentă', mk, 'court') + '</b>.</p>' +
      '<div class="pv-signs pv-signs-4">' +
        '<div><b>Agent constatator</b>' + (mk ? '<small class="pv-sign-note">(art. 17)</small>' : '') + '<br><br>________________</div>' +
        '<div><b>Contravenient</b>' + (mk ? '<small class="pv-sign-note">(sau Refuză)</small>' : '') + '<br><br>________________</div>' +
        '<div><b>Martor asistent</b>' + (mk ? '<small class="pv-sign-note">(art. 19)</small>' : '') + '<br><br>________________</div>' +
        '<div><b>Personal Silvic / Custode</b>' + (mk ? '<small class="pv-sign-note">(Ocol Silvic — cubaj)</small>' : '') + '<br><br>________________</div>' +
      '</div>' +
      buildSlipsHtml(exNum, blank, mk, p, mdl, tot) +
      ((mk || blank) ? '<div class="pv-watermark">MODEL ORIENTATIV PV CONTRAVENȚII SILVICE (Legea 171/2010 · SUMAL 2.0) · Pontaj Ture</div>' : '') +
    '</div>';
  }

  /* ---------- MODEL STRUCTURAL DISTINCT 3: PV Control P.S.I. (IGSU · Legea 307/2006 & HG 537/2007) ---------- */
  function buildIsuExemplarHtml(exNum, blank, mk, p, mdl, tot) {
    var prevList = blank ? '' : legalList(p.items,false);
    var sancList = blank ? '' : legalList(p.items,true);
    var descList = blank ? '' : p.items.map(function (it, idx) { return (p.items.length > 1 ? ((idx + 1) + ') ') : '') + caseSummary(it); }).join(' ');
    var sancSummary = blank ? '' : (tot.totalFine > 0 ? ('AMENDĂ ' + tot.totalFine + ' lei' + (tot.warnings ? (' + ' + tot.warnings + ' AVERTISMENT') : '')) : (tot.warnings ? 'AVERTISMENT' : ''));
    return '<div class="pv-page pv-model-isu' + (mk ? ' pv-with-markers' : ' pv-clean') + '">' +
      '<div class="pv-tricolor"><i></i><i></i><i></i></div>' +
      (mk ? exemplarCustodyBanner(exNum, mdl) : '') +
      '<div class="pv-official-top">' +
        '<div class="pv-hdr">ROMÂNIA<br>MINISTERUL AFACERILOR INTERNE<br>DEPARTAMENTUL PENTRU SITUAȚII DE URGENȚĂ · I.G.S.U.<br>INSPECTORATUL PENTRU SITUAȚII DE URGENȚĂ (INSPECȚIA DE PREVENIRE)</div>' +
        '<div class="pv-series-box">' +
          '<div class="pv-ex-num">Exemplar nr. ' + exNum + ' · P.S.I.</div>' +
          '<div class="pv-sn-line">Seria ' + fld(p.series, '....', blank, 'Seria', mk, 'series') + ' Nr. <strong class="pv-red">' + fld(p.number, '000000', blank, 'Număr PV', mk, 'number') + '</strong></div>' +
        '</div>' +
      '</div>' +
      '<div class="pv-title-row"><h4>PROCES-VERBAL DE CONSTATARE ȘI SANCȚIONARE A CONTRAVENȚIILOR (P.S.I.)</h4></div>' +
      '<p>Încheiat astăzi ' + fld(p.date, '..................', blank, 'Data', mk, 'date') + ', ora ' + fld(p.time, '........', blank, 'Ora', mk, 'time') + ', în localitatea ' + fld(p.locality, '........................', blank, 'Localitatea', mk, 'locality') + ', județul ' + fld(p.county, '..................', blank, 'Județul', mk, 'county') + '.</p>' +
      '<p><b>Inspector de prevenire / Agent constatator:</b> ' + fld(p.agentName, '............................................', blank, 'Grad, nume, prenume (art. 17!)', mk, 'agentName') + ' din cadrul ' + fld(p.agentUnit, '....................................', blank, 'I.S.U. Județean', mk, 'agentUnit') + '.</p>' +
      '<table class="pv-tbl">' +
        '<tbody>' +
          '<tr><th style="width:32%">Operator economic / Contravenient</th><td>' + fld(p.personType === 'pj' ? p.companyName : p.fullName, '....................................', blank, 'Denumire PJ / Nume PF', mk) + ' · CUI/CNP: ' + fld(p.personType === 'pj' ? p.cui : p.cnp, '................', blank, 'CUI / CNP', mk) + ' · Reg. Com.: ' + fld(p.regCom, '................', blank, '', false) + '</td></tr>' +
          '<tr><th>Sediu / Punct de lucru & Reprezentant</th><td>' + fld(p.domCity, '..................', blank, 'Localitate', mk, 'domCity') + ', str. ' + fld(p.domStr, '..................', blank, '', false) + ' nr. ' + fld(p.domNr, '....', blank, '', false) + ' · Reprezentat de: ' + fld(p.companyRep, '........................', blank, '', false) + '</td></tr>' +
          '<tr><th>Obiectiv controlat & Destinație</th><td><b>' + fld(p.isuObjective, '................................................', blank, 'Obiectiv & destinație P.S.I.', mk, 'isuObjective') + '</b></td></tr>' +
          '<tr><th>Termen remediere & Măsură HG 915/2015</th><td>Termen remediere: ' + fld(p.isuRemedyTerm, '..................', blank, '', false) + ' · ' + chkBox(p.isuStopActivity, blank) + ' <b>OPRIREA FUNCȚIONĂRII / SIGILARE OBIECTIV</b></td></tr>' +
        '</tbody>' +
      '</table>' +
      '<p><b>Deficiențe / Fapte P.S.I. constatate</b> la data de ' + fld(p.actDate, '................', blank, 'Data faptei', mk, 'actDate') + ', ora ' + fld(p.actTime, '......', blank, '', false) + ', locul ' + fld(p.actPlace, '..............................', blank, 'Adresă obiectiv', mk, 'actPlace') + ': ' +
        fld(descList, '................................................................................................................................................', blank, 'Descrierea deficiențelor (Pas 3)', mk) + '</p>' +
      '<p>Prevăzute de ' + fld(prevList, '....................................', blank, 'Art. prevedere', mk) + ' și sancționate de ' + fld(sancList, '....................................', blank, 'Art. sancționare', mk) + '.</p>' +
      '<p><b>Sancțiune aplicată:</b> <b>' + (blank ? 'AMENDĂ .................... lei / AVERTISMENT' : (sancSummary ? esc(sancSummary) : fld('', '.................. lei', false, 'Sancțiune (Pas 3)', mk))) + '</b>' + (blank || (tot.totalHalf15 && p.commitHalf15) ? ' (plată redusă în 15 zile: <b>' + fld((tot.totalHalf15 > 0 && p.commitHalf15) ? (tot.totalHalf15 + ' lei') : '', '.......... lei', blank, '', false) + '</b>, cont ' + fld(p.treasuryAccount, '........................', blank, 'Cont Trezorerie', mk, 'treasuryAccount') + ')' : '') + '.</p>' +
      '<p><b>Obiecțiuni:</b> ' + fld(caseState(p).absent ? '—' : p.hasObjections ? p.objections : '', '..................................................................', blank, 'Obiecțiuni', mk) + ' · Plângere în 15 zile la <b>' + fld(p.court, '..............................', blank, 'Judecătoria', mk, 'court') + '</b>.</p>' +
      '<div class="pv-signs">' +
        '<div><b>Inspector I.S.U. (Agent constatator)</b>' + (mk ? '<small class="pv-sign-note">(art. 17)</small>' : '') + '<br><br>_____________________</div>' +
        '<div><b>Reprezentant operator / Contravenient</b><br><br>_____________________</div>' +
        '<div><b>Martor asistent</b><br><br>_____________________</div>' +
      '</div>' +
      buildSlipsHtml(exNum, blank, mk, p, mdl, tot) +
      ((mk || blank) ? '<div class="pv-watermark">MODEL ORIENTATIV PV CONTROL P.S.I. (I.G.S.U. · Legea 307/2006 · HG 537/2007) · Pontaj Ture</div>' : '') +
    '</div>';
  }

  function buildSingleExemplarHtml(exNum, blank, showMarkers) {
    var p = opState.pv;
    var mdl = D().PV_MODELS[p.model] || D().PV_MODELS.igpf;
    var tot = computePvTotals();
    var mk = !!showMarkers && !blank;

    // Modele structural distincte pe arme & legi speciale!
    if (p.model === 'rutiera') return buildRutieraExemplarHtml(exNum, blank, mk, p, mdl, tot);
    if (p.model === 'silvic') return buildSilvicExemplarHtml(exNum, blank, mk, p, mdl, tot);
    if (p.model === 'igsu') return buildIsuExemplarHtml(exNum, blank, mk, p, mdl, tot);

    var prevList = blank ? '' : legalList(p.items,false);
    var sancList = blank ? '' : legalList(p.items,true);
    var descList = blank ? '' : p.items.map(function (it, idx) {
      return (p.items.length > 1 ? ((idx + 1) + ') ') : '') + caseSummary(it);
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
      ? '<div class="pv-spec-box"><b>Misiune / Competiție (IGJR — Legea 4/2008):</b> Misiune / eveniment ' + fld(p.igjrMission, '............................', blank, '', false) +
        ' · Interdicție acces competiții sportive: ' + fld(p.igjrStadiumBan, '....................', blank, '', false) + '.</div>'
      : '';

    var body =
      '<div class="pv-page' + (mk ? ' pv-with-markers' : ' pv-clean') + '">' +
        '<div class="pv-tricolor"><i></i><i></i><i></i></div>' +
        (mk ? exemplarCustodyBanner(exNum, mdl) : '') +
        '<div class="pv-official-top">' +
          '<div class="pv-hdr">' + esc(mdl.headerTop).replace(/\n/g, '<br>') + '</div>' +
          '<div class="pv-series-box">' +
            '<div class="pv-ex-num">Exemplar nr. ' + exNum + '</div>' +
            '<div class="pv-sn-line">Seria ' + fld(p.series, '....', blank, 'Seria', mk, 'series') + ' Nr. <strong class="pv-red">' + fld(p.number, '000000', blank, 'Număr PV', mk, 'number') + '</strong></div>' +
          '</div>' +
        '</div>' +
        '<div class="pv-title-row"><h4>' + esc(mdl.title) + '</h4></div>' +
        '<p>Încheiat astăzi ' + fld(p.date, '....................', blank, 'Data încheierii', mk, 'date') + ', ora ' + fld(p.time, '........', blank, 'Ora', mk, 'time') + ', în localitatea ' + fld(p.locality, '..........................', blank, 'Localitatea', mk, 'locality') + ', județul ' + fld(p.county, '....................', blank, 'Județul', mk, 'county') + '.</p>' +
        '<p>Agent constatator ' + fld(p.agentName, '..................................................', blank, 'Grad, nume și prenume agent (art. 17!)', mk, 'agentName') + ' <small>(grad, nume, prenume)</small> din cadrul ' + fld(p.agentUnit, '..................................', blank, 'Unitatea / Structura', mk, 'agentUnit') + ' <small>(unitatea)</small>.</p>' +
        '<p>Constat că ' + fld(p.personType === 'pj' ? p.companyName : p.fullName, '..........................................', blank, p.personType === 'pj' ? 'Denumire firmă (art. 17!)' : 'Nume și prenume contravenient (art. 17!)', mk) +
          (p.personType === 'pf' ? (' fiul/fiica lui ' + fld(p.fatherName, '..................', blank, '', false) + ' și al ' + fld(p.motherName, '..................', blank, '', false)) : '') +
          ' cu domiciliul (sediul) în ' + fld(p.domCity, '........................', blank, 'Localitate domiciliu', mk, 'domCity') +
          ' str. ' + fld(p.domStr, '........................', blank, 'Stradă', mk, 'domStr') + ' nr. ' + fld(p.domNr, '......', blank, '', false) + ' bl. ' + fld(p.domBl, '......', blank, '', false) + ' sc. ' + fld(p.domSc, '....', blank, '', false) + ' apt. ' + fld(p.domApt, '....', blank, '', false) + ' județ ' + fld(p.domCounty, '................', blank, 'Județ domiciliu', mk, 'domCounty') +
          ' și reședința (filială, punct de lucru) în ' + fld(p.resAddress, '............................', blank, '', false) +
          ', act de identitate ' + fld(p.idType, '......', blank, 'Tip act', mk, 'idType') + ' seria ' + fld(p.idSeries, '....', blank, 'Serie act', mk, 'idSeries') + ' nr. ' + fld(p.idNumber, '..........', blank, 'Număr act', mk, 'idNumber') + ' eliberat de ' + fld(p.idIssuedBy, '................', blank, '', false) +
          ', C.N.P. ' + cnpBoxesHtml(p.cnp, blank, mk, p.personType === 'pf') +
          (mdl.hasCompanyBlock ? (', nr. de înmatriculare la Registrul Comerțului ' + fld(p.regCom, '..................', blank, p.personType === 'pj' ? 'Nr. Reg. Comerț' : '', mk) + ' cod fiscal ' + fld(p.cui, '..............', blank, p.personType === 'pj' ? 'CUI / CIF' : '', mk) + ' reprezentată de ' + fld(p.companyRep, '........................', blank, p.personType === 'pj' ? 'Reprezentant legal' : '', mk)) : '') +
          ', cetățenie ' + fld(p.citizenship, '............', blank, 'Cetățenie', mk, 'citizenship') + ' naționalitate ' + fld(p.nationality, '............', blank, '', false) + '.</p>' +
        opBlock + igjrBlock +
        '<p>În ziua de ' + fld(p.actDate, '..................', blank, 'Data săvârșirii faptei (art. 17!)', mk, 'actDate') + ', ora ' + fld(p.actTime, '........', blank, 'Ora faptei', mk, 'actTime') + ', locul ' + fld(p.actPlace, '....................................', blank, 'Locul exact al faptei', mk, 'actPlace') + ' a săvârșit următoarele: ' +
          fld(descList, '........................................................................................................................................................................', blank, 'Descrierea faptei (adaugă faptă în Pas 3 — art. 17!)', mk) + '</p>' +
        '<p>Faptele comise sunt prevăzute de ' + fld(prevList, '....................................................', blank, 'Articol prevedere legală', mk) + ' și sancționate de ' + fld(sancList, '....................................................', blank, 'Articol sancționare', mk) + '.</p>' +
        (!blank && (!p.paidOnSpot || !caseState(p).fine) ? '<p class="pv-unused">Achitare pe loc · chitanță</p>' : '<p>Contravenientul achită pe loc, pe baza chitanței de plată a amenzii seria ' + fld(p.paidOnSpot ? p.receiptSeries : '', '......', blank, p.paidOnSpot ? 'Seria chitanță' : '', mk) + ' nr. ' + fld(p.paidOnSpot ? p.receiptNumber : '', '..........', blank, p.paidOnSpot ? 'Număr chitanță' : '', mk) + '.</p>') +
        (!blank && (!tot.totalHalf15 || !p.commitHalf15) ? '<p class="pv-unused">Plata redusă</p>' : '<p>Contravenientul poate achita în termen de 15 zile de la data înmânării sau comunicării suma redusă conform temeiului aplicabil, respectiv ' +
          fld((tot.totalHalf15 > 0 && p.commitHalf15) ? (tot.totalHalf15 + ' lei') : '', '............ lei', blank, '', false) +
          ', la Trezorerie / ghișeul.ro în contul nr. ' + fld(p.treasuryAccount, '............................', blank, 'Cont Trezorerie', mk, 'treasuryAccount') + '.</p>') +
        '<p>Stabilesc ' + (blank ? '<b>AVERTISMENT / AMENDĂ</b> ' + fld('', '........................ lei', true) : (sancSummary ? ('<b>' + esc(sancSummary) + '</b>') : fld('', '........................ lei', false, 'Sancțiunea (Pas 3)', mk))) +
          (caseState(p).warning && !blank ? ' <s>Plata amenzii și chitanța</s>' : ', care va fi achitată la Trezorerie / CEC în contul nr. ' + fld(p.treasuryAccount, '........................', blank, '', false) +
          ', iar copia chitanței poate fi depusă la ' + fld(p.receiptSubmitUnit, '........................', blank, '', false) + ' până la ' + fld(p.receiptSubmitDate, '............', blank, '', false)) +
          (mdl.hasDamagesBlock ? (' și despăgubiri civile în sumă de ' + fld(p.hasDamages ? p.damagesAmount : '', '..........', blank, '', false) + ' în beneficiul ' + fld(p.hasDamages ? p.damagesBeneficiary : '', '........................', blank, '', false)) : '') + '.</p>' +
        (mdl.hasConfiscationBlock
          ? '<p data-optional="hasConfiscation">În baza art. ' + fld(p.hasConfiscation ? p.confArt : '', '........', blank, p.hasConfiscation ? 'Art. confiscare' : '', mk) + ' din ' + fld(p.hasConfiscation ? p.confLaw : '', '................', blank, '', false) + ' dispun confiscarea / ridicarea în vederea confiscării a ' + fld(p.hasConfiscation ? p.confItems : '', '....................................', blank, p.hasConfiscation ? 'Bunuri confiscate' : '', mk) + ' (conform procesului-verbal anexat), aparținând ' + fld(p.hasConfiscation ? p.confOwner : '', '....................', blank, '', false) + ', domiciliat în ' + fld(p.hasConfiscation ? p.confOwnerAddr : '', '....................', blank, '', false) + ', C.N.P. ' + cnpBoxesHtml(p.hasConfiscation ? p.confOwnerCnp : '', blank, false, false) + ', care vor fi depuse la ' + fld(p.hasConfiscation ? p.confDeposit : '', '....................', blank, '', false) + ' până la valorificare.</p>'
          : '') +
        '<p data-optional="hasComplementary">În temeiul art. ' + fld(p.hasComplementary ? p.compArt : '', '........', blank, '', false) + ' din ' + fld(p.hasComplementary ? p.compLaw : '', '................', blank, '', false) + ' dispun următoarele măsuri complementare: ' + fld(p.hasComplementary ? p.compMeasures : '', '............................................', blank, p.hasComplementary ? 'Măsura complementară' : '', mk) + ' întrucât ' + fld(p.hasComplementary ? p.compReason : '', '..............................', blank, '', false) + '.</p>' +
        '<p>Contravenientul ' + (blank ? 'nu este de față / refuză / nu poate lua la cunoștință' : (p.absentOrRefuses ? ('<b>' + esc(p.absentReason) + '</b>') : '<s>nu este de față / refuză / nu poate lua la cunoștință</s>')) +
          (blank || caseState(p).witness ? '' : '<s>') + ' · martor asistent ' + fld(caseState(p).witness ? p.witName : '', '............................', blank, caseState(p).witness ? 'Nume martor asistent' : '', mk) +
          ', domiciliat în ' + fld(caseState(p).witness ? p.witCity : '', '................', blank, '', false) +
          ' str. ' + fld(caseState(p).witness ? p.witStr : '', '................', blank, '', false) + ' nr. ' + fld(caseState(p).witness ? p.witNr : '', '....', blank, '', false) + ' bl. ' + fld(caseState(p).witness ? p.witBl : '', '....', blank, '', false) + ' județul ' + fld(caseState(p).witness ? p.witCounty : '', '............', blank, '', false) +
          ', act de identitate ' + fld(caseState(p).witness ? p.witIdType : '', '....', blank, '', false) + ' seria ' + fld(caseState(p).witness ? p.witIdSeries : '', '....', blank, '', false) + ' nr. ' + fld(caseState(p).witness ? p.witIdNr : '', '........', blank, '', false) + ' emis de ' + fld(caseState(p).witness ? p.witIdIssuer : '', '............', blank, '', false) +
          ', C.N.P. ' + cnpBoxesHtml(caseState(p).witness ? p.witCnp : '', blank, false, false) + (blank || caseState(p).witness ? '' : '</s>') + '.</p>' +
        '<p' + (blank || caseState(p).reason || caseState(p).recorded ? '' : ' class="pv-unused"') + '>Confirmarea împrejurării sau motivul lipsei martorului · ' + fld((caseState(p).reason || caseState(p).recorded) ? (caseState(p).recorded ? 'Înregistrare audio-video a instituției (art. 19 alin. 4)' : p.noWitnessReason) : '', '..................................................................', blank, (caseState(p).reason || caseState(p).recorded) ? 'Motiv obiectiv lipsă martor (art. 19!)' : '', mk) + '.</p>' +
        '<p>Alte mențiuni (obiecțiuni): ' + fld(caseState(p).absent ? '—' : p.hasObjections ? p.objections : '', '..........................................................................', blank, 'Obiecțiuni / „Nu are obiecțiuni”', mk) + '.</p>' +
        '<p>Contravenientul poate face plângere împotriva procesului-verbal de constatare în termen de 15 zile de la data înmânării sau comunicării și va fi depusă la ' + fld(p.court, '....................................', blank, 'Judecătoria competentă', mk, 'court') + '.</p>' +
        (mdl.hasTranslatorBlock
          ? '<p data-optional="hasTranslator">La încheierea procesului-verbal a fost de față și ' + fld(p.hasTranslator ? p.transName : '', '............................', blank, p.hasTranslator ? 'Nume traducător' : '', mk) + ' domiciliat în ' + fld(p.hasTranslator ? p.transCity : '', '................', blank, '', false) + ' str. ' + fld(p.hasTranslator ? p.transStr : '', '................', blank, '', false) + ' nr. ' + fld(p.hasTranslator ? p.transNr : '', '....', blank, '', false) + ' în calitate de traducător (interpret).</p>'
          : '') +
        '<p>Pentru care am încheiat prezentul proces-verbal.</p>' +
        '<div class="pv-signs">' +
          '<div><b>Agent constatator</b>' + (mk ? '<small class="pv-sign-note">(semnătură obligatorie art. 17)</small>' : '') + '<br><br>_____________________</div>' +
          '<div><b>Am luat la cunoștință / Contravenient</b>' + (mk ? '<small class="pv-sign-note"></small>' : '') + '<br><br>_____________________</div>' +
          '<div><b>Martor asistent</b>' + (mk ? '<small class="pv-sign-note">(altul decât colegul)</small>' : '') + '<br><br>_____________________</div>' +
        '</div>' +
        buildSlipsHtml(exNum, blank, mk, p, mdl, tot) +
        ((mk || blank) ? '<div class="pv-watermark">MODEL ORIENTATIV (Pontaj Ture) · Nu înlocuiește tipizatul oficial cu regim special</div>' : '') +
      '</div>';
    return body;
  }

  function caseState(p) {
    var absent = p.absentOrRefuses && p.absentReason === 'nu este de față';
    var recorded = p.model!=='silvic' && p.absentOrRefuses && !absent && !!p.recorded;
    var technical = absent && p.model==='rutiera' && p.technicalRecord && !!p.technicalRef?.trim();
    var witness = p.absentOrRefuses && !recorded && !technical && p.hasWitness;
    var fine = p.items.some(function(it){return it.mode === 'amenda';});
    return {absent:absent,recorded:recorded,witness:witness,technical:technical,
      reason:p.absentOrRefuses && !recorded && !technical && !p.hasWitness,
      warning:!fine && p.items.length > 0, fine:fine,
      received:!absent && p.receiptMode === 'received'};
  }
  function caseAdvice(p, copy) {
    var c = caseState(p);
    var sign = c.absent ? 'Persoana lipsește. Consemnează absența. Nu îi atribui declarații sau semnătură.' :
      !p.absentOrRefuses ? 'Persoana semnează. Verifică semnăturile pe fiecare pagină și consemnează obiecțiunile formulate.' :
      'Consemnează de ce persoana nu semnează (' + p.absentReason + ').';
    if(c.technical)sign+=' Menționează mijlocul tehnic și identificarea conducătorului, art. 109 alin. (2)–(3) și art. 181 din regulament. Nu cere confirmarea faptelor de către martori.';
    if (c.recorded) sign += ' Menționează înregistrarea instituției care confirmă împrejurarea (art. 19 alin. 4).';
    else if (c.witness) sign += ' Verifică identitatea și semnătura martorului. Alt agent constatator nu poate fi martor.';
    else if (c.reason) sign += ' Explică motivul lipsei martorului.';
    var payment = c.warning ? 'Doar avertisment. Nu completa rubricile de plată a amenzii. Verifică dacă legea specială permite avertismentul.' :
      c.fine ? 'Verifică suma pentru fiecare amendă, temeiul sancțiunii și orice derogare de la plata redusă.' : 'Adaugă fapta și alege sancțiunea la pasul 3.';
    var delivery = c.absent ? 'Comunică în cel mult două luni de la încheiere, art. 25 alin. (1²). Lasă liberă dovada înmânării.' :
      c.received ? 'Verifică dovada primirii copiei. Semnarea PV și primirea copiei sunt operațiuni distincte.' :
      p.receiptMode === 'video' ? 'Menționează refuzul primirii înregistrat de instituție. Copia se consideră comunicată pe loc, art. 25 alin. (1¹). Persoana poate cere o copie autorității.' :
      p.receiptMode === 'refused' ? 'Consemnează refuzul primirii și comunică în cel mult două luni de la încheiere, art. 25 alin. (1²).' :
      'Precizează separat ce s-a întâmplat cu înmânarea copiei.';
    if (p.absentOrRefuses && /refuză să semneze/.test(p.absentReason) && p.receiptMode !== 'video') delivery += ' Verifică separat comunicarea la refuzul semnării, art. 26 alin. (3).';
    if(p.model==='silvic'){
      sign='Art. 26 din Legea 171/2010 · consemnează distinct obiecțiunile. Agentul și contravenientul semnează fiecare pagină. Dacă persoana lipsește, refuză sau nu poate semna, consemnează situația cu martor ori motivează lipsa acestuia.';
      delivery='Art. 27 · înmânează copia sau comunică în cel mult 30 de zile calendaristice de la constatare, prin poștă cu aviz de primire sau afișare la sediu cu PV semnat de cel puțin un martor. Include, după caz, partea vătămată și proprietarul bunurilor confiscate. La amendă ori despăgubiri atașează înștiințarea de plată.';
      if(c.fine)payment+=' Art. 28 alin. (2) · verifică datele bugetare și codul fiscal al instituției. Art. 29 · indică Trezoreria sau casieria administrației publice și obligația depunerii chitanței la instituția agentului.';
    }
    if (c.fine && p.items.some(function(it){return it.mode==='amenda' && !it.halfIn15Days;})) payment += ' Verifică individual dacă reducerea este exclusă ori neconfirmată. Nu comunica o reducere calculată parțial drept total.';
    return copy === 1 ? payment : copy === 2 ? delivery : copy === 3 ? sign + ' Compară exemplarele înainte de înregistrare.' : sign + ' ' + delivery + ' ' + payment;
  }
  function renderSheet(n,blank,mk) {
    var p = opState.pv, c = caseState(p);
    var page = document.createElement('template');
    page.innerHTML = buildSingleExemplarHtml(n,blank,mk);
    var sheet = page.content.firstElementChild;
    if (p.model === 'igpf') sheet.classList.add('pv-igpf','sheet-'+n);
    if (!blank) {
      function addInfo(value) {
        var line = document.createElement('p');
        line.textContent = value;
        sheet.querySelector('.pv-signs')?.before(line);
      }
      if (p.personType === 'pf') {
        if(p.noCnp && p.birthDate) addInfo('Data nașterii · '+p.birthDate);
        if(p.minorStatus === '14to18') addInfo('Părinți sau reprezentanți legali · '+(p.guardian || '________'));
        if(p.travelDoc) addInfo('Document de trecere · '+[p.idType,p.idNumber,p.travelInfo].filter(Boolean).join(' '));
      } else {
        addInfo('Persoană juridică · '+[p.companyName,p.domCity,p.domStr,p.domNr,p.regCom,p.cui,p.companyRep].filter(Boolean).join(', '));
      }
      function strike(el){if(el) el.classList.add('pv-unused');}
      if (p.model === 'igpf' && n === 2) {
        var tag = sheet.querySelector('.pv-slip-tag');
        if (tag && !c.received) tag.textContent = 'Dovada primirii pe loc nu este confirmată';
        var line = sheet.querySelector('.pv-slip p:nth-of-type(2)');
        if(line && (c.warning || p.paidOnSpot)) line.textContent = 'Am primit copia procesului-verbal seria ' + p.series + ' nr. ' + p.number + '.';
      }
      if(c.technical)addInfo('Constatare în lipsă, art. 109 alin. (2)–(3) OUG 195/2002 · '+p.technicalRef);
      if (c.received && (p.model !== 'igpf' || n !== 2)) addInfo('Am primit copia procesului-verbal. Data __________ Semnătura __________');
      if(p.receiptMode === 'video' || p.receiptMode === 'refused'){
        var delivery = document.createElement('p');
        delivery.textContent = 'Refuzul primirii copiei' + (p.receiptMode === 'video' ? ' înregistrat audio-video de instituție.' : '.');
        if(!c.absent) sheet.querySelector('.pv-signs')?.before(delivery);
      }
      sheet.querySelectorAll(':scope > .pv-signs > div').forEach(function(box){
        var role = box.querySelector('b')?.textContent || '';
        if ((!c.witness && /Martor/i.test(role)) || (p.absentOrRefuses && /Contravenient|Am luat/i.test(role))) strike(box);
      });
      sheet.querySelectorAll('[data-optional]').forEach(function(el){
        if(!p[el.dataset.optional]) strike(el);
      });
      if (p.model === 'igpf' && n === 2 && !c.received) {
        sheet.querySelectorAll('.pv-slip > p:nth-of-type(-n+2),.pv-slip > .pv-signs:first-of-type').forEach(strike);
        strike(sheet.querySelector('.pv-slip .pv-signs'));
      }
      if(c.witness && (p.model === 'silvic' || p.model === 'igsu')) addInfo('Act martor · '+[p.witIdType,p.witIdSeries,p.witIdNr,p.witCity,p.witStr,p.witCnp].filter(Boolean).join(' '));
      if(p.model === 'igsu' && p.absentOrRefuses) {
        var note = document.createElement('p');
        note.textContent = p.absentReason + ' · ' + (c.witness ? p.witName : c.recorded ? 'Înregistrare audio-video a instituției' : p.noWitnessReason);
        sheet.querySelector('.pv-signs')?.before(note);
      }
    }
    return sheet.outerHTML;
  }
  function inspectForm(host,p,tpl){
    const dialog=document.createElement('dialog');
    dialog.className='pt-paper-dialog';
    dialog.setAttribute('aria-label',tpl?'Formular alb':'Compară formularul');
    dialog.innerHTML='<header><b>'+esc(D().PV_MODELS[p.model]?.name||p.model)+'</b><button class="mini-btn" data-close>Închide</button></header>'+
      '<nav>'+[1,2,3].map(n=>'<button class="mini-btn" data-sheet="'+n+'">Ex. '+n+'</button>').join('')+
      (tpl?'<button class="mini-btn primary" data-start>Completează</button>':'')+'</nav>'+
      (tpl?'':'<label>Alb <input type="range" min="0" max="100" value="50" aria-label="Compară formularul alb cu PV-ul completat"> Completat</label>')+
      '<div class="pt-overlay"></div>';
    host.append(dialog);
    const overlay=dialog.querySelector('.pt-overlay'),slider=dialog.querySelector('input');
    const resize=()=>{
      const w=p.model==='igpf'?590:740;
      overlay.querySelectorAll('.pv-page').forEach(el=>{
        el.style.width=w+'px';el.style.maxWidth='none';el.style.zoom=Math.min(1,overlay.clientWidth/w);
      });
    };
    const display=n=>{
      const active=opState.pv;
      try{
        opState.pv=p;
        overlay.innerHTML=renderSheet(n,true,false)+(tpl?'':renderSheet(n,false,true));
      }finally{opState.pv=active;}
      dialog.querySelectorAll('[data-sheet]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.sheet)===n)));
      resize();
    };
    dialog.querySelectorAll('[data-sheet]').forEach(b=>b.onclick=()=>display(Number(b.dataset.sheet)));
    if(slider)slider.oninput=()=>overlay.style.setProperty('--divide',slider.value+'%');
    dialog.querySelector('[data-close]').onclick=()=>dialog.close();
    if(tpl)dialog.querySelector('[data-start]').onclick=()=>{dialog.close();loadPvTemplate(tpl,true);};
    const observer=new ResizeObserver(resize);observer.observe(overlay);
    dialog.onclose=()=>{observer.disconnect();dialog.remove();};
    dialog.showModal();display(tpl?1:opState.copy||1);
  }
  function buildAllExemplarsHtml(blank, showMarkers) {
    var mk = showMarkers === undefined ? opState.showMarkers : !!showMarkers;
    return [1,2,3].map(function(n){return renderSheet(n, blank, mk);}).join('');
  }

  function composeFacts(rule,it) {
    const lines=rule.facts.map((key,n)=>key+' — '+(it['fact'+n]?.trim()||'___'));
    if(rule.id==='alt-ci-expirat'){
      if(it.requestStatus==='filed')lines.push('Cerere înregistrată la '+(it.requestDate||'___'));
      if(it.requestStatus==='absent')lines.push('Nu a fost identificată o cerere în evidențele verificate');
    }
    const variant=rule.variants?.find(v=>v[1]===it.variant);
    if(variant)lines.push(variant[0]);
    return lines.join('. ')+'.';
  }

  function selectedArticle(rule,it) {
    if(!rule.variants)return rule.prevArt;
    const variant=rule.variants.find(v=>v[1]===it.variant);
    return variant ? 'art. 18 alin. (1) lit. e) raportat la '+variant[1] : '';
  }

  function identityDeadline(it,actDate){
    const expiry=parsePvDate(it.fact1);
    if(!expiry)return {key:'fact1',message:'Introdu data expirării în format ZZ.LL.AAAA.'};
    const day=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
    const date=n=>new Date((day(expiry)-n)*86400000).toISOString().slice(0,10).split('-').reverse().join('.');
    const period='Intervalul de solicitare este '+date(180)+' – '+date(15)+', inclusiv. ';
    const act=parsePvDate(actDate);
    if(!act || day(expiry)-day(act)>=15)return {key:'fact1',message:period+'La data indicată pentru faptă termenul nu era depășit sau data lipsește.'};
    if(it.requestStatus==='absent')return {message:period+'Consemnează sursa verificării lipsei cererii și verifică excepțiile.'};
    if(it.requestStatus!=='filed')return {key:'requestStatus',message:period+'Confirmă situația cererii în evidențe.'};
    const filed=parsePvDate(it.requestDate);
    if(!filed)return {key:'requestDate',message:period+'Verifică data depunerii cererii.'};
    const gap=day(expiry)-day(filed);
    if(gap>=15 && gap<=180)return {key:'requestDate',message:period+'Cererea este în termen. Nu folosi această încadrare.'};
    if(gap>180)return {key:'requestDate',message:period+'Cererea este anterioară intervalului. Verifică motivul și actul eliberat.'};
    return {message:period+'Cererea este ulterioară termenului. Verifică derogările și împrejurările.'};
  }

  function pyroCheck(rule,it,time){
    if(it.pyroCategory==='F1')return ['pyroCategory','F1 este exceptată prin art. 34 alin. (5). Verifică instrucțiunile producătorului.'];
    if(!['F2','F3','F4','T1','T2','P1','P2'].includes(it.pyroCategory))return ['pyroCategory','Verifică marcajul și categoria.'];
    if(it.pyroRight!=='yes')return ['pyroRight','Verifică dreptul de folosire și art. 37 alin. (2) înainte de orice sancțiune contravențională.'];
    if(rule.id==='l126-pirotehnice-contr'){
      if(!/^0[0-5]:[0-5]\d$/.test(time))return ['actTime','Lit. a) privește folosirea între 00:00 și 06:00. Verifică ora.'];
      if(it.pyroExemption!=='no')return ['pyroExemption','Exclude perioadele autorizate și evenimentele aprobate de autoritatea locală.'];
    }
    let limit;
    if(rule.id==='l126-art34-b'){
      if(!['low','high'].includes(it.pyroHeight))return ['pyroHeight','Verifică numărul de niveluri al construcției de locuințe.'];
      limit=it.pyroHeight==='low'?50:100;
    }
    if(['l126-art34-c','l126-art34-g'].includes(rule.id)){
      const eligible=['F2','T1'].includes(it.pyroCategory);
      if(eligible && !['yes','no'].includes(it.pyroShow))return ['pyroShow','Precizează dacă este un joc pirotehnic potrivit art. 34 alin. (4).'];
      limit=eligible && it.pyroShow==='yes'?250:500;
    }
    if(limit && (!/^\d+([.,]\d+)?$/.test(it.pyroDistance||'') || Number(String(it.pyroDistance).replace(',','.'))>=limit))
      return ['pyroDistance','Încadrarea cere o distanță măsurată strict sub '+limit+' m.'];
    return null;
  }

  function reviewPv() {
    var p = opState.pv, c = caseState(p), issues = [];
    function add(step,target,message,blocking=false) { issues.push({step,target,message,blocking}); }
    function missing(step,key,message) {
      if (!String(p[key] || '').trim() || /___/.test(p[key])) add(step,'[data-pv="'+key+'"]',message);
    }
    if(p.model==='silvic'){
      if(p.receiptMode==='video')add(4,'[data-pv="receiptMode"]','Reverifică înmânarea potrivit art. 27 din Legea 171/2010.',true);
      missing(2,'treasuryAccount','Completează contul de venituri al bugetului de stat.');
      missing(2,'silvicInstitutionCif','Completează codul fiscal al instituției.');
      if(p.silvicVehicleRetained)missing(2,'silvicVehicleBasis','Justifică separat măsura asupra vehiculului.');
    }
    missing(1,'series','Completează seria formularului.');
    missing(1,'number','Completează numărul procesului-verbal.');
    missing(1,'date','Completează data încheierii.');
    missing(1,'locality','Precizează localitatea încheierii.');
    missing(1,'agentName','Completează numele și prenumele agentului.');
    missing(1,'court','Indică instanța pentru plângere conform art. 16 și 32 sau normei speciale.');
    missing(1,'agentUnit','Adaugă unitatea agentului.');
    if (p.personType === 'pf') {
      missing(2,'fullName','Completează numele și prenumele persoanei.');
      missing(2,'domCity','Completează domiciliul persoanei.');
      if(!p.noCnp && !S().parseCNP(p.cnp).valid) add(2,'[data-pv="cnp"]','Verifică CNP atribuit sau confirmă că persoana nu are CNP.');
      if(p.minorStatus === 'unknown') missing(2,'birthDate','Verifică data nașterii pentru vârsta la data faptei.');
      if(p.minorStatus === '14to18') missing(2,'guardian','Completează numele, prenumele și domiciliul părinților sau reprezentanților legali.');
      if(p.travelDoc) {
        missing(2,'idNumber','Adaugă numărul documentului de trecere.');
        missing(2,'travelInfo','Completează seria, data eliberării și statul emitent.');
      }
      if(p.minorStatus === 'under14') add(2,p.noCnp || !p.cnp ? '[data-pv="birthDate"]' : '[data-pv="cnp"]','Sub 14 ani nu există răspundere contravențională. Verifică vârsta la data faptei.',true);
    } else {
      missing(2,'regCom','Verifică înmatricularea persoanei juridice.');
      missing(2,'cui','Completează codul fiscal.');
      missing(2,'companyRep','Identifică reprezentantul persoanei juridice.');
      missing(2,'companyName','Completează denumirea persoanei juridice.');
      missing(2,'domCity','Completează sediul persoanei juridice.');
    }
    if(!parsePvDate(p.actDate) || (parsePvDate(p.date) && parsePvDate(p.actDate)>parsePvDate(p.date))) add(3,'[data-pv="actDate"]','Verifică data faptei în format ZZ.LL.AAAA și ordinea datelor.',true);
    if(p.date && !parsePvDate(p.date)) add(1,'[data-pv="date"]','Verifică data încheierii în format ZZ.LL.AAAA.',true);
    missing(3,'actTime','Precizează ora faptei.');
    missing(3,'actPlace','Precizează locul faptei.');
    if(p.items.some(function(it){return it.pointsMin;}) && !(Number(p.pointValue)>0)) add(3,'[data-pv="pointValue"]','Confirmă valoarea punctului-amendă la data faptei. Sumele afișate sunt estimative.');
    if (!p.items.length) add(3,'#pv-quick-add-sel','Adaugă o faptă.');
    var catalog = new Map(allOffenses().map(function(o){return [o.id,o];}));
    p.items.forEach(function(it,i){
      var current = catalog.get(it.offenseId);
      function check(field,msg,blocking=false) {
        add(3,'[data-it-idx="'+i+'"][data-it-k="'+field+'"]','Fapta '+(i+1)+' · '+msg,blocking);
      }
      if(it.offenseId !== 'custom' && (!current || current.isGuideNote || current.isCrimeAlert)) check('prevArt','Fișa veche nu mai are sancțiune automată. Reîncadrează fapta.',true);
      if(current) {
        if(current.pyro){
          const issue=pyroCheck(current,it,p.actTime);
          if(issue?.[0]==='actTime')add(3,'[data-pv="actTime"]',issue[1],true);
          else if(issue)check(issue[0],issue[1],true);
        }
        if(current.contexts){
          const option=current.contexts[it.opContext];
          if(!Array.isArray(option))check('opContext','Alege împrejurarea pentru stabilirea sancțiunii.',true);
          else if(it.sancArt!==option[1] || it.minLei!==option[2] || it.maxLei!==option[3] || it.prevArt!==current.prevArt)
            check('opContext','Reselectează împrejurarea pentru actualizarea temeiului și limitelor.',true);
        }
        const quiet=['op-liniste-noapte','op-liniste-repetare'].includes(current.id);
        if(quiet || (current.contexts && it.opContext==='repeat')){
          const minute=value=>/^([01]\d|2[0-3]):[0-5]\d$/.test(value)?Number(value.slice(0,2))*60+Number(value.slice(3)):NaN;
          const time=minute(p.actTime);
          if(!Number.isFinite(time) || (quiet && !(time<480 || time>=1320 || (time>=780 && time<840))))
            add(3,'[data-pv="actTime"]',quiet?'Verifică intervalul 22–08 sau 13–14 pentru pct. 26.':'Completează ora în format HH:MM.',true);
          if(current.id==='op-liniste-repetare' || it.opContext==='repeat'){
            const first=parsePvDate(it.firstDate),next=parsePvDate(p.actDate);
            const delta=first && next ? (next.setMinutes(time)-first.setMinutes(minute(it.firstTime)))/60000 : NaN;
            if(!(delta>=0 && delta<=4320))check('firstDate','Verifică cele 72 de ore de la prima constatare și ora exactă.',true);
            if(!it.firstRef?.trim())check('firstRef','Identifică actul primei constatări.',true);
          }
        }
        if(current.id==='isu-ardere-miristi' && (it.prevArt!==current.prevArt || it.sancArt!==current.sancArt || !it.halfIn15Days))check('law','Fișă veche. Actualizează încadrarea la lit. r) și plata din pasul 3.');
        if(current.variants && !selectedArticle(current,it))check('variant','Alege situația de la art. 6 și verifică excepțiile.',true);
        if(current.id==='alt-ci-expirat'){
          if(parsePvDate(p.actDate) && parsePvDate(p.actDate)<new Date(2024,7,5))check('law','Verifică forma istorică a art. 43 lit. b). Limitele actuale nu se aplică automat acestei date.',true);
          const result=identityDeadline(it,p.actDate);
          if(result.key)check(result.key,result.message,true);
          if(parsePvDate(it.requestDate)>parsePvDate(p.date) && it.requestStatus==='filed' && parsePvDate(p.date))check('requestDate','Cererea este ulterioară încheierii PV. Verifică datele.',true);
        }
        if(current.variants || current.id==='alt-ci-expirat'){
          if(it.eligibility!=='yes')check('eligibility','Confirmă competența, persoana obligată și verificarea excepțiilor.',true);
          if(it.law!==current.law || it.prevArt!==selectedArticle(current,it) || it.sancArt!==current.sancArt || it.minLei!==current.minLei || it.maxLei!==current.maxLei || it.halfIn15Days!==current.halfIn15Days)
            check('prevArt','Temeiul sau limitele nu mai corespund situației selectate. Reia verificarea.',true);
        }
        if(current.stay){
          const days=Number(it.stayDays);
          const [min,max]=current.stay;
          if(!Number.isSafeInteger(days) || days<min || (max && days>max))
            check('stayDays','Verifică durata șederii. Fișa cere '+(max?min+'–'+max:'cel puțin '+min)+' zile. Alege fișa corespunzătoare.',true);
        }
        if(current.speedBand){
          const speed=speedCheck(it,current);
          if(speed.error)check('measuredKmh',speed.message,true);
          missing(2,'radarDevice','Identifică aparatul folosit pentru măsurarea vitezei.');
          missing(2,'radarCert','Verifică și identifică documentul metrologic.');
        }
        if(current.id==='rut-alcool-contraventie' && !['none','material'].includes(it.damage))check('damage','Precizează urmările. Dacă există victime, verifică procedura aplicabilă.');
        if(current.damageOnly || (current.id==='rut-alcool-contraventie' && it.damage==='material')){
          if(!it.insurer?.trim())check('insurer','Indică societatea de asigurări a vehiculului, art. 180 alin. (1) din regulament.');
          if(it.damage!=='material')check('damage','Numai pentru pagube materiale. Dacă există victime verifică procedura aplicabilă.',true);
        }
        if(current.base112){
          const prior=parsePvDate(it.priorDate),now=parsePvDate(p.actDate);
          if(!prior || !now || prior>now)check('priorDate','Verifică data sancțiunii anterioare și data faptei.',true);
          else {
            const end=new Date(prior);end.setFullYear(end.getFullYear()+1);
            if(now>=end || now.getTime()===prior.getTime())check('priorDate','Confirmă cronologia și termenul de un an. În afara intervalului folosește fișa de bază.');
          }
          if(!it.priorRef?.trim())check('priorRef','Identifică actul prin care s-a aplicat sancțiunea anterioară.',true);
        }
        if(current.facts && it.transferred && it.desc===it.transferred && it.desc!==composeFacts(current,it))check('desc','Ai schimbat rubricile. Actualizează descrierea înainte de tipărire.',true);
        if(current.id==='rut-alcool-contraventie'){
          missing(2,'radarDevice','Precizează aparatul și identificatorul testului.');
          missing(2,'radarCert','Verifică documentele metrologice ale aparatului.');
          const reading=Number(String(p.radarValue||'').trim().replace(',','.').replace(/\s*mg\/l$/i,''));
          if(!(reading>0 && reading<=.40))add(2,'[data-pv="radarValue"]','Verifică rezultatul în mg/l. Peste 0,40 verifică recoltarea, art. 38 alin. (3). Nu presupune automat o contravenție.',true);
        }
        if(current.actId==='l295' && parsePvDate(p.actDate)<new Date(2026,2,27))add(3,'[data-pv="actDate"]','Verifică forma art. 132 aplicabilă anterior datei de 27.03.2026.');
        if(current.reviewNote) check('law',current.reviewNote);
        if(!offensePlan({...p,items:[],personType:current.person||p.personType},current,p.model).compatible) add(1,'[data-pv="model"]','Verifică modelul formularului pentru '+current.title+'.',true);
        if(current.person && current.person !== p.personType) add(2,'[data-ptype="pf"]','Verifică persoana. Fișa este pentru persoană fizică.',true);
        if(current.halfIn15Days !== it.halfIn15Days || current.halfBasis !== it.halfBasis || current.pjMin !== it.pjMin || current.pjMax !== it.pjMax || (current.pointsMin || 0) !== it.pointsMin || (current.pointsMax || 0) !== it.pointsMax || (current.penalPoints || 0) !== it.penalPoints || current.law !== it.law) check('law','Date vechi sau modificate. Verifică punctele, persoana și plata redusă înainte de folosire.');
        if(current.conditionalWarning && it.mode === 'avertisment' && !p.fireException) add(4,'[data-pv-chk="fireException"]','Verifică excepția de la art. 47 alin. (8) Legea 307/2006.');
        if(current.volume) {
          var match = String(p.silvicVolume || '').trim().match(/^(\d+(?:[.,]\d+)?)\s*(?:m³|mc|m3)?$/i);
          var vol = match && Number(match[1].replace(',','.'));
          if (!vol || vol < current.volume[0] || vol > current.volume[1]) add(2,'[data-pv="silvicVolume"]','Volumul nu corespunde tranșei '+current.volume.join('–')+' m³. Reia verificarea inclusiv sub aspect penal.',true);
          if(it.woodOrigin!=='documents'){
            let caution='Verifică proveniența și aplicabilitatea art. 19 alin. (2) lit. a).';
            if(it.woodOrigin==='illegal'){
              caution='Verifică art. 19 alin. (2) lit. c) pentru lipsa provenienței legale. Nu aplica automat lit. a).';
              const prior=String(it.woodPrevious||'').trim();
              if(!/^\d+(?:[.,]\d{1,3})?$/.test(prior))check('woodPrevious','Introdu volumul anterior verificat în m³, inclusiv 0 dacă nu există.',true);
              else if(vol && Math.round(Number(prior.replace(',','.'))*1000)+Math.round(vol*1000)>5010 && Number(prior.replace(',','.'))>0)
                caution='Total peste 5,01 m³. Verifică separat art. 151 alin. (4) raportat la alin. (2) lit. a), inclusiv identitatea autorului și perioada de un an. Oprește întocmirea automată.';
            }
            check('woodOrigin',caution,true);
          }
          missing(2,'silvicOwner','Indică proprietarul lemnului ori motivele neidentificării.');
          missing(2,'silvicAviz','Consemnează verificarea documentelor de transport.');
        }
        if(current.suspensionDays) {
          const duration=current.suspensionDays+(current.id==='rut-alcool-contraventie' && it.damage==='material'?30:0);
          if(Number(p.suspendDays)!==duration) add(2,'[data-pv="suspendDays"]','Verifică durata de '+duration+' zile, majorările și cumulul.');
          if(!p.retPermis) add(2,'[data-pv-chk="retPermis"]','Verifică reținerea permisului conform art. 111 alin. (1) lit. c).');
          if(!p.hasComplementary)add(4,'[data-pv-chk="hasComplementary"]',current.complementary);
          else if(!p.dovadaMode || (current.withoutDriving !== (p.dovadaMode === 'fara')))add(4,'[data-pv="dovadaMode"]',current.complementary,true);
        }
        if(current.talon==='s' && !p.retPlacute)add(2,'[data-pv-chk="retPlacute"]',current.complementary,true);
        if(current.talon && p.retTalon){
          if(!p.hasComplementary)add(4,'[data-pv-chk="hasComplementary"]','Consemnează reținerea certificatului separat de suspendarea permisului.',true);
          else if(!p.dovadaMode || ['h¹','s'].includes(current.talon)!==(p.dovadaMode==='fara'))add(4,'[data-pv="dovadaMode"]',current.complementary,true);
          if(p.retPlacute && !p.items.some(row=>row.offenseId==='rut-lipsa-rca'))add(2,'[data-pv-chk="retPlacute"]','Precizează temeiul distinct pentru plăcuțe. Art. 112 alin. (3) nu enumeră acest caz.');
        }
        if(current.certificate && !p.retTalon) add(2,'[data-pv-chk="retTalon"]',current.complementary,true);
        if((current.stadium || current.cleanup || current.certificate || current.requiresMeasure) && !p.hasComplementary) add(4,'[data-pv-chk="hasComplementary"]',current.complementary);
        if(current.confiscation && !p.hasConfiscation) add(4,'[data-pv-chk="hasConfiscation"]',current.complementary);
      }
      if(current && current.noWarning && it.mode === 'avertisment') check('mode','Avertisment exclus. Verifică art. 95 alin. (1¹) OUG 195/2002 sau, pentru construcții, art. 26 alin. (6) Legea 50/1991.',true);
      if(it.pointsMin && it.mode==='amenda' && p.minorStatus!=='14to18' && p.pointValue && Math.abs(it.amountLei / p.pointValue - Math.round(it.amountLei / p.pointValue)) > 0.00001) check('sancArt','Realege cuantumul pentru un număr întreg de puncte-amendă.');
      if(it.mode === 'amenda' && !offenseBounds(it,p.minorStatus).max) add(3,'[data-item="'+i+'"][data-limit="minLei"]','Completează limitele legale ale amenzii.');
      if(!it.law) check('law','Indică actul normativ.');
      if(!it.prevArt) check('prevArt','Indică articolul care prevede fapta.');
      if(!it.sancArt) check('sancArt','Indică articolul de sancționare.');
      if(!it.desc || /___/.test(it.desc)) check('desc','Completează descrierea concretă.');
      if(current && !current.contexts?.[it.opContext] && !current.variants && current.id!=='alt-ci-expirat' && (it.prevArt !== current.prevArt || it.sancArt !== current.sancArt || it.minLei !== (current.minLei || 0) || it.maxLei !== (current.maxLei || 0))) check('prevArt','Încadrarea sau limitele diferă de catalog. Verifică forma în vigoare la data faptei.');
    });
    if(computePvTotals().partial) add(3,'.op-tot-bar','Regimuri de plată diferite. Verifică fiecare faptă și consemnează separat sumele aplicabile.');
    if(computePvTotals().totalHalf15 && !p.commitHalf15) add(4,'[data-pv-chk="commitHalf15"]','Verifică mențiunea despre plata redusă, art. 16 și 28.');
    if(computePvTotals().capped) add(3,'.op-tot-bar','Total plafonat. Verifică art. 10 și 29 din OG 2/2001 și eventualele derogări.');
    if(p.model==='rutiera'){
      missing(1,'time','Indică ora încheierii, art. 180 alin. (1) din regulament.');
      if(p.personType==='pf' && !p.travelDoc){
        missing(2,'idSeries','Verifică seria actului de identitate.');
        missing(2,'idNumber','Verifică numărul actului de identitate.');
      }
      if(p.retPermis && p.retTalon)add(4,'[data-pv-chk="hasComplementary"]','Verifică și documentează separat regimul celor două dovezi. Simularea are o singură rubrică.');
    }
    if(c.witness) {
      if(p.model==='rutiera')missing(4,'witCnp','Pentru martorul asistent rutier verifică CNP și semnătură, art. 180 alin. (2).');
      missing(4,'witName','Completează numele martorului.');
      missing(4,'witIdSeries','Adaugă seria actului martorului.');
      missing(4,'witIdNr','Adaugă numărul actului martorului.');
      missing(4,'witCity','Verifică domiciliul martorului.');
    }
    if(c.absent && p.model==='rutiera' && p.technicalRecord && !c.technical)missing(4,'technicalRef','Identifică înregistrarea și modul de stabilire a identității conducătorului.');
    else if(c.reason) missing(4,'noWitnessReason','Explică lipsa martorului.');
    if(!c.absent) {
      missing(4,'receiptMode','Precizează înmânarea copiei.');
      if(p.hasObjections) missing(4,'objections','Transcrie obiecțiunile.');
    }
    if(c.fine && p.paidOnSpot) {
      missing(4,'receiptSeries','Completează seria chitanței.');
      missing(4,'receiptNumber','Completează numărul chitanței.');
    }
    if(p.hasTranslator) missing(4,'transName','Adaugă numele interpretului.');
    if(p.hasConfiscation) {
      missing(4,'confItems','Precizează bunurile confiscate.');
      missing(4,'confArt','Adaugă temeiul confiscării.');
      missing(4,'confDeposit','Indică măsurile de conservare sau valorificare și custodia.');
    }
    if(p.hasComplementary) {
      missing(4,'compArt','Indică articolul pentru măsura complementară.');
      missing(4,'compLaw','Indică actul pentru măsura complementară.');
      missing(4,'compMeasures','Descrie măsura complementară.');
    }
    return issues.sort((a,b)=>Number(b.blocking)-Number(a.blocking));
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
          if (applyMrzToPv(best.mrzText)) {
          var status = $('op-scan-status');
          if (status) status.textContent = 'Date preluate. Compară numele, numărul și datele cu actul.';
        }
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
      uiToast('Camera live nu este disponibilă — folosește butonul „Încarcă fotografie” de lângă el!', 'err');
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
      uiToast('Nu am putut accesa camera live (verifică permisiunea) — încearcă butonul „Încarcă fotografie”.', 'err');
    });
  }

  var photoJob = 0;
  async function scanMrzPhotoFile(file, targetMode) {
    if (!file || !S().scanMrzFromFile) return;
    var activePv = opState.pv;
    var job = ++photoJob;
    var statusEl = targetMode === 'verify' ? $('v-mrz-out') : $('op-scan-status');
    var setMsg = function (t, cls) {
      if (!statusEl || job !== photoJob) return;
      statusEl.innerHTML = '<span class="' + (cls || '') + '">' + esc(t) + '</span>';
    };
    setMsg('⚙️ Scanez automat fotografia (100% local pe dispozitiv)…', '');
    try {
      var best = await S().scanMrzFromFile(file, function (st, pct) {
        if (st) setMsg(st.startsWith('Analizez') ? st : 'Citesc fotografia pe dispozitiv… ' + pct + '%', '');
      });
      if (job !== photoJob || !statusEl || !statusEl.isConnected || activePv !== opState.pv) return;
      if (best && best.parsed && best.parsed.valid && !best.parsed.checksPassed) {
        var input = $(targetMode === 'verify' ? 'v-mrz-in' : 'op-mrz-input');
        if (input) {
          input.value = best.mrzText;
          var manual = input.closest('details'); if(manual) manual.open = true;
        }
        setMsg('Citire parțială. Verifică și corectează liniile MRZ înainte de import.', 'bad');
        return;
      }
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
        if (applyMrzToPv(best.mrzText)) {
          var status = $('op-scan-status');
          if (status) status.textContent = 'Date preluate. Compară numele, numărul și datele cu actul.';
        }
      }
    } catch (err) {
      setMsg('⚠ Eroare scanare: ' + (err && err.message ? err.message : 'încearcă din nou.'), 'bad');
    }
  }

  function identityConflict(r){
    const c=r.cnpInfo;
    return !!(c?.valid&&((r.sex&&r.sex!==c.sex)||(r.birthDate&&r.birthDate!==c.birthDate)));
  }
  function mrzIdentity(r){
    const c=r.cnpInfo;
    if(!c?.valid)return '<p class="hint">Nu s-a identificat un CNP cu cifră de control validă. Verifică documentul.</p>';
    return '<section class="pt-identity"><strong>CNP · '+esc(c.cnp)+'</strong><p>'+esc(c.birthDate)+' · '+esc(c.sex)+' · '+esc(c.age)+' ani · '+(c.age<14?'sub 14 ani':c.age<18?'minor':'major')+'</p>'+
      '<small>Cod '+esc(c.countyCode)+' · '+esc(c.county)+' · cifră de control validă. Verifică domiciliul separat.</small>'+
      (identityConflict(r)?'<p class="bad">Datele din CNP diferă de MRZ. Verifică sexul și data nașterii înainte de transfer.</p>':'')+'</section>';
  }
  function applyMrzToPv(raw) {
    var best = S().extractBestMrzFromText ? S().extractBestMrzFromText(raw) : null;
    var r = (best && best.parsed && best.parsed.valid) ? best.parsed : (S().parseMRZ ? S().parseMRZ(raw) : { valid: false, error: 'Scanner indisponibil.' });
    if (!r.valid) { uiToast('⚠ ' + (r.error || 'MRZ invalid.'), 'err'); return false; }
    var p = opState.pv;
    if(identityConflict(r)){uiToast('CNP și MRZ neconcordante. Verifică documentul înainte de import.','err');return false;}
    p.personType = 'pf';
    p.fullName = r.fullName;
    p.idType = r.docType || 'C.I.';
    p.idSeries = r.docSeries || '';
    p.idNumber = r.docNumber || '';
    p.citizenship = r.citizenship || 'Română';
    p.nationality = r.nationality || 'Română';
    p.cnp = r.cnp || '';
    p.noCnp = false;
    p.guardian = ''; p.travelInfo = ''; p.travelDoc = false;
    p.birthDate = r.birthDate || '';
    // Județul codificat nu reprezintă adresa actuală.
    ageAtOffense(p);
    var warn = r.expired ? ' ⚠️ DOCUMENT EXPIRAT (' + r.expiryDate + ')!' : '';
    if (p.minorStatus === 'under14') warn += ' ⛔ MINOR SUB 14 ANI!';
    else if (p.minorStatus === '14to18') warn += ' ⚠️ MINOR 14–18 ANI (limite amendă ½)!';
    uiToast('🪪 Date extrase local din ' + r.format + ': ' + r.fullName + (r.checksPassed ? ' (cifre control OK)' : ' (verifică cifrele MRZ)') + warn, r.expired || p.minorStatus === 'under14' ? 'err' : 'ok');
    renderOperative();
    return true;
  }

  function parsePvDate(raw) {
    var m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(String(raw || '').trim());
    if (!m) return null;
    var d = new Date(+m[3],+m[2]-1,+m[1]);
    return d.getFullYear()===+m[3] && d.getMonth()===+m[2]-1 && d.getDate()===+m[1] ? d : null;
  }

  function ageAtOffense(p) {
    p.age = null;
    p.minorStatus = p.personType === 'pj' ? 'adult' : 'unknown';
    var date = parsePvDate(p.actDate);
    if (!date || p.personType === 'pj') return;
    if (p.cnp && !p.noCnp) {
      var parsed = S().parseCNP(p.cnp,date);
      if (parsed.valid && !parsed.resident) p.age = parsed.age;
    }
    if (p.age == null) {
      var dob = parsePvDate(p.birthDate);
      if (!dob || dob > date) return;
      var before = date.getMonth() < dob.getMonth() || (date.getMonth() === dob.getMonth() && date.getDate() < dob.getDate());
      p.age = date.getFullYear()-dob.getFullYear()-(before?1:0);
    }
    p.minorStatus = p.age < 0 ? 'unknown' : p.age < 14 ? 'under14' : p.age < 18 ? '14to18' : 'adult';
  }

  function applyCnpToPv(raw) {
    var p = opState.pv;
    p.cnp = String(raw || '').replace(/\D/g, '').slice(0, 13);
    var r = S().parseCNP(p.cnp,parsePvDate(p.actDate));
    ageAtOffense(p);

    return r;
  }

  /* ---------- Randare principală #sec-operativ (5 file logice interconectate + Admin) ---------- */
  var ACT_TO_GUIDE = {
    og2: 'ch-pv-og2-complet',
    oug195: 'ch-rutier-praguri',
    l132: 'ch-rutier-praguri',
    l171: 'ch-silvic-sumal', l331: 'ch-silvic-sumal',
    l217: 'ch-violenta-opp',
    l126: 'ch-arme-explozivi',
    l295: 'ch-arme-explozivi',
    oug105: 'ch-frontiera-schengen',
    l248: 'ch-frontiera-schengen',
    l4: 'ch-jandarmerie-stadioane',
    l60: 'ch-jandarmerie-stadioane',
    l307: 'ch-isu-psi',
    hg537: 'ch-isu-psi',
    l61: 'ch-legitimare-forta',
    l218: 'ch-legitimare-forta'
  };

  function openGuideChapter(chapterId) {
    opState.subtab = 'proc';
    opState.procMode = 'guides';
    opState.guideCat = 'all';
    opState.guideQuery = '';
    opState.openGuideId = chapterId;
    saveUiSess();
    renderOperative();
    setTimeout(function () {
      var el = document.getElementById('op-guide-' + chapterId);
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }

  // The navigation trail contains only screen IDs, never document fields.
  function route() {
    return {draftKey:opState.subtab==='pv' && opState.pvView==='wizard'?opState.pv._draftId||null:null,
      subtab:opState.subtab,pvView:opState.pvView,pvStep:opState.pvStep,copy:opState.copy,
      procMode:opState.procMode,catFilter:opState.catFilter,actFilter:opState.actFilter,
      guideCat:opState.guideCat,openGuideId:opState.openGuideId,pvBlankMode:opState.pvBlankMode};
  }
  var restoring = false;
  function restoreRoute(state) {
    stopCamera();
    restoring = true;
    try {
      if (state.opRoute) {
        const key=state.opRoute.draftKey;
        if(key && key!==opState.pv._draftId){
          if(!isVerified() || !preserveCurrent())return;
          const saved=OperativeActivity.loadDrafts().find(d=>d.id===key && d.status!=='finalizat');
          if(!saved){opState.subtab='pv';opState.pvView='activity';renderOperative();return;}
          opState.pv=Object.assign(makeFreshPv(),JSON.parse(JSON.stringify(saved.pv)),{modelLocked:true});
        }
        Object.keys(route()).forEach(k=>{if(k!=='draftKey')opState[k]=state.opRoute[k];});
      }
      else opState.subtab = state.opSubtab || 'pv';
      renderOperative();
      if(state.articleId) Array.from(document.querySelectorAll('[data-open-art]')).find(function(el){return el.dataset.openArt===state.articleId;})?.click();
    } finally { restoring = false; }
  }
  function recordRoute() {
    var old = history.state;
    if (restoring || !old || old.ptView !== 'operativ') return;
    var next = route();
    if (old.opRoute && JSON.stringify(old.opRoute) === JSON.stringify(next)) return;
    var entry = {ptView:'operativ',opSubtab:next.subtab,opRoute:next};
    if (old.opRoute) window.pushAppHistory(entry);
    else history.replaceState(entry,'',location.href);
    window.scrollTo({top:0,behavior:'instant'});
  }
  function firstMissing(p) {
    if (!p.number || !p.agentName || !p.locality) return 1;
    if (!(p.personType === 'pj' ? p.companyName : p.fullName)) return 2;
    if (!p.items.length || !p.actPlace || !p.actDate) return 3;
    return 4;
  }
  var draftOwner;
  function startTour(host){
    const instructions=[
      'Alege modelul potrivit și verifică seria, data și unitatea agentului.',
      'Completează identitatea. Compară CNP-ul cu MRZ și verifică separat domiciliul.',
      'Adaugă fapta și descrie situația concretă. Verifică temeiul, limitele și măsurile.',
      'Verifică prezența, semnarea, obiecțiunile și modul de comunicare.',
      'Apasă pe câmpurile marcate direct pe formular. Confirmă apoi fiecare exemplar.'
    ];
    const paths={
      leg:[['#op-structure','Selectează structura pentru a vedea întâi fișele potrivite.'],['.law-nav','Schimbă între fișe și bibliotecă. După alegerea structurii apar și competențele.'],['#scope-peer','Alege o a doua structură pentru a vedea atribuțiile comune.'],['#scope-act','Restrânge lista la actul care te interesează.'],['#op-search','Scrie în limbaj obișnuit sau indică articolul. De exemplu, „undițe” ori „art. 51 lit. e”.'],['.op-off-card','Deschide fișa pentru temei, sancțiune, măsuri și surse.']],
      pv:[['[data-pv-view].on','Aici treci de la documentul activ la modele sau ciorne.'],['.op-wiz-steps','Poți reveni la orice pas deja parcurs.'],['.pv-main',instructions[opState.pvStep-1]],['.pv-next-field','Mergi direct la următoarea informație lipsă.'],['[data-preview-form]','Vezi formularul gol fără să înlocuiești ciorna.'],['.op-tpl-bar','Comută între exemple și formulare goale.'],['.pv-paper-bar','Compară varianta completată cu modelul gol trăgând de glisor.'],['#pv-switch','Poți relua un alt document salvat local.']],
      proc:[['#op-structure','Alege structura pentru a filtra ghidurile și listele.'],['#op-proc-seg','Alege un ghid, o listă de control sau testul.'],['#op-g-search','Caută în reguli, explicații și pași.'],['.op-proc-list','Bifează pașii pe măsură ce îi parcurgi.']],
      verify:[['.op-body','Alege ce vrei să verifici. CNP, VIN, radar și citirea MRZ funcționează local.'],['#v-mrz-in','Introdu liniile MRZ sau încarcă fotografia. Verifică cifrele de control înainte de transfer.'],['#v-cnp-in','Scrie cele 13 cifre pentru verificarea structurii.']],
      admin:[['#op-adm-sub','Sunt afișate doar operațiunile permise rolurilor tale.'],['.op-req-list','Selectează o solicitare și verifică unitatea.'],['.pt-permissions','Gestionează roluri, structuri, meniuri și categorii.'],['#pt-export-log','Descarcă local jurnalul complet.']],
      access:[['.op-body','Verifică starea contului și accesul. Aprobările și mesajele private necesită internet.']]
    };
    const steps=(paths[opState.subtab]||[]).map(([selector,label])=>[[...host.querySelectorAll(selector)].find(x=>x.getClientRects().length),label]).filter(([el])=>el);
    if(!steps.length)steps.push([host.querySelector('.op-body'),'Folosește meniul Operativ pentru a alege o secțiune.']);
    const tip=document.createElement('dialog');
    tip.className='pt-tour';tip.setAttribute('aria-label','Ghid pas cu pas');
    tip.innerHTML='<small></small><p aria-live="polite"></p><footer><button class="mini-btn">Închide</button><button class="mini-btn">Înapoi</button><button class="mini-btn primary">Înainte</button></footer>';
    host.append(tip);
    const [exit,back,next]=tip.querySelectorAll('button');
    let active,index=0;
    function draw(){
      active?.classList.remove('pt-target');
      const [el,text]=steps[index];active=el;active.classList.add('pt-target');
      active.scrollIntoView({block:'center',behavior:'instant'});
      tip.querySelector('small').textContent='Ghid Operativ · '+(index+1)+' / '+steps.length;
      tip.querySelector('p').textContent=text;
      back.disabled=!index;next.textContent=index===steps.length-1?'Am înțeles':'Înainte';
      tip.classList.toggle('at-top',active.getBoundingClientRect().top>innerHeight*.55);
      next.focus({preventScroll:true});
    }
    exit.onclick=()=>tip.close();back.onclick=()=>{index--;draw();};
    next.onclick=()=>{if(index===steps.length-1)tip.close();else{index++;draw();}};
    tip.onclose=()=>{active?.classList.remove('pt-target');tip.remove();$('op-help')?.focus({preventScroll:true});};
    tip.showModal();draw();
  }
  function renderOperative() {
    var uid=typeof currentUser!=='undefined' && currentUser?.id || '';
    if(draftOwner!==undefined && draftOwner!==uid){
      stopCamera();recentIds=[];$('op-art-modal')?.remove();
      opState.pv=makeFreshPv();opState.pvStep=1;opState.copy=1;
    }
    draftOwner=uid;
    var host = $('operativ-root');
    if (!host) return;
    if (!isVerified()) {
      stopCamera();recentIds=[];
      if (window.OperativeAdmin && OperativeAdmin.renderLockedShowcase) {
        OperativeAdmin.renderLockedShowcase(host);
        if (OperativeAdmin.isOwner?.()) {
          host.insertAdjacentHTML('afterbegin','<details class="op-wiz-card"><summary>Administrare acces · Operativ dezactivat</summary>'+OperativeAdmin.renderAdminTabHtml()+'</details>');
          OperativeAdmin.loadAdminData();
        }
      } else {
        host.innerHTML =
          '<div class="op-lock-box">' +
            '<h3>🛡️ Modul Operativ restricționat</h3>' +
            '<p class="hint">Această secțiune este destinată personalului verificat (MAI / ANP / structuri).</p>' +
          '</div>';
      }
      return;
    }

    if(!visibleBranches().some(b=>b.id===opState.branch))opState.branch='all';
    var approvedBranch = (loadAccess() || {}).branch;
    if (!opState.pv.modelLocked && !hasPvWorkInProgress() && opState.branch === 'all' && D().PV_MODELS[approvedBranch] && opState.pv.model !== approvedBranch) {
      opState.pv.model = approvedBranch;
      opState.pv.series = D().PV_MODELS[approvedBranch].defaultSeries;
    }
    if(!allowsModel(opState.pv.model)||(!allowed('categories','*')||!allowed('branches','*'))&&!availableDraft({pv:opState.pv})){
      const choice=Object.keys(D().PV_MODELS).filter(allowsModel);
      freshDocument(choice.find(m=>m!=='silvic')||choice[0]);
    }
    if (opState.subtab==='pv' && allowed('menus','pv') && opState.pvView==='wizard') autoDraft();
    recordRoute();
    var pvCount = opState.pv.items.length;
    var draftsCount = (window.OperativeActivity && OperativeActivity.loadDrafts) ? OperativeActivity.loadDrafts().filter(availableDraft).filter(function (d) { return d.status !== 'finalizat'; }).length : 0;
    var pvBadgeCnt = draftsCount;
    var acc = loadAccess() || {};
    var isAdm = !!(window.OperativeAdmin && OperativeAdmin.isAdmin && OperativeAdmin.isAdmin());
    var admAlerts = (isAdm && OperativeAdmin.adminAlerts) ? OperativeAdmin.adminAlerts() : 0;
    if (!isAdm && opState.subtab === 'admin') opState.subtab = 'leg';
    if(!['access','admin'].includes(opState.subtab)&&!allowed('menus',opState.subtab)){
      opState.subtab=['leg','pv','proc','verify'].find(k=>allowed('menus',k))||'access';
    }
    saveUiSess();

    var selectedBranch=D().BRANCHES.find(b=>b.id===opState.branch) || D().BRANCHES[0];
    var branchHtml='<button class="op-structure" id="op-structure" type="button" aria-haspopup="dialog"><small>Structură ▾</small><strong>'+esc(selectedBranch.name)+'</strong></button>'+
      '<button class="mini-btn" id="op-help" type="button" aria-label="Ajutor Operativ" title="Ajutor Operativ">?</button>';
    var guideHtml = (window.OperativeActivity && OperativeActivity.renderQuickGuideBanner) ? OperativeActivity.renderQuickGuideBanner() : '';

    var subtabsHtml = '<div class="cs-tabs op-subtabs">' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'leg' ? ' on' : '') + '" data-st="leg">Legislație</button>' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'pv' ? ' on' : '') + '" data-st="pv">Proces-verbal' + (pvBadgeCnt ? (' <b class="op-pill-cnt">' + pvBadgeCnt + '</b>') : '') + '</button>' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'proc' ? ' on' : '') + '" data-st="proc">Proceduri</button>' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'verify' ? ' on' : '') + '" data-st="verify">Verificări</button>' +
      '<button type="button" class="cs-tab' + (opState.subtab === 'access' ? ' on' : '') + '" data-st="access">Acces</button>' +
      (isAdm ? ('<button type="button" class="cs-tab' + (opState.subtab === 'admin' ? ' on' : '') + '" data-st="admin">Admin' + (admAlerts ? (' <b class="op-nav-alert">' + admAlerts + '</b>') : '') + '</button>') : '') +
    '</div>';

    var bodyHtml = '';
    if (opState.subtab === 'leg') bodyHtml = renderLegTab();
    else if (opState.subtab === 'pv') bodyHtml = renderPvSection(pvCount, draftsCount);
    else if (opState.subtab === 'proc') bodyHtml = renderProcTab();
    else if (opState.subtab === 'verify') bodyHtml = renderVerifyTab();
    else if (opState.subtab === 'admin' && isAdm) bodyHtml = OperativeAdmin.renderAdminTabHtml();
    else bodyHtml = renderAccessTab(acc);

    host.innerHTML = '<div class="op-shell" data-area="'+opState.subtab+'"><aside class="op-rail"><strong>Operativ</strong>' + subtabsHtml +
      branchHtml+'</aside><div class="op-body">'+(guideHtml?'<details id="op-help-panel" class="op-options" hidden><summary>Ghid rapid</summary><p>Ciornele se păstrează local. Roșu indică o verificare restantă, galben un câmp opțional, verde un câmp completat și gri un câmp inactiv. Procentul este orientativ.</p>'+guideHtml+'</details>':'')+bodyHtml+'</div></div>';
    const symbols={leg:'resurse',pv:'file',verify:'operativ',proc:'key',access:'settings',admin:'community'};
    host.querySelectorAll('.op-subtabs [data-st]').forEach(b=>{
      if(!['access','admin'].includes(b.dataset.st)&&!allowed('menus',b.dataset.st))b.remove();
    });
    if(window.PontajWorkspace)host.querySelectorAll('.op-subtabs [data-st]').forEach(btn=>{
      btn.setAttribute('aria-pressed',String(btn.dataset.st===opState.subtab));
      btn.insertAdjacentHTML('afterbegin',PontajWorkspace.icon(symbols[btn.dataset.st]));
    });
    const dependents={pv:'[data-add-pv],[data-add-open],[data-chk-pv],[data-open-wiz-only],#op-go-pv,#v-mrz-send-pv',proc:'[data-open-guide]',leg:'[data-pick-act],[data-open-art]'};
    for(const [menu,selector] of Object.entries(dependents))if(!allowed('menus',menu))host.querySelectorAll(selector).forEach(e=>e.remove());
    bindOperativeEvents(host);
    renderRecent();
    const wizardRoot=host.querySelector('.pv-work');
    if(wizardRoot){
      const step=String(opState.pvStep);
      // Schimbă poziția numai la trecerea la alt pas, fără a muta câmpurile în timpul editării.
      if(host.dataset.step && host.dataset.step!==step && !restoring){
        const top=wizardRoot.getBoundingClientRect().top;
        if(top<55) window.scrollBy({top:top-80,behavior:'instant'});
      }
      host.dataset.step=step;
    }else delete host.dataset.step;
    host.querySelectorAll('[data-pv-view],[data-proc-mode],[data-tpl-mode],[data-tpl-filt]').forEach(b=>b.setAttribute('aria-pressed',String(b.matches('.on,.primary'))));
    var wizard=opState.subtab==='pv' && opState.pvView==='wizard';
    if(wizard){
      const subnav=host.querySelector('.pv-work .op-wiz-steps');
      if(subnav)subnav.addEventListener('keydown',e=>{
        if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
        e.preventDefault();
        const step=Number(e.target.closest('[data-pv-step]')?.dataset.pvStep);
        subnav.querySelector('[data-pv-step="'+(step+(e.key==='ArrowRight'?1:-1))+'"]')?.focus();
      });
      const ids=opState.pv.items.map(it=>it.offenseId);
      if(ids.length && opState.pv.model==='rutiera'){
        const speed=ids.some(id=>id?.startsWith('rut-viteza-')),alcohol=ids.includes('rut-alcool-contraventie');
        const noDriver=ids.every(id=>['rut-centura-pasager','rut-pietoni-traversare','rut-folii-geamuri'].includes(id));
        if(noDriver)for(const k of ['licenseIssuedBy','suspendDays','retPermis']){
          const input=host.querySelector('[data-pv="'+k+'"],[data-pv-chk="'+k+'"]');if(input)input.disabled=true;
        }
        const value=host.querySelector('[data-pv="radarValue"]');
        if(value && speed && !alcohol){value.disabled=true;value.value='Viteza se completează la pasul 3';}
        if(value && alcohol){value.placeholder='Ex. 0,24';value.parentElement.firstChild.textContent='Rezultat în aer expirat (mg/l)';}
      }
      markFields(host);

    }
    host.oninput=host.onchange=function(event){
      if(event.type==='input' && event.target.tagName==='SELECT')return;
      if(event.target.dataset.pv==='model')return;
      if(!wizard || !event.target.matches('[data-pv],[data-it-k],[data-pv-chk]')) return;
      opState.pv._edited=true;
      autoDraft();
      markFields(host);
    };
    if (opState.subtab === 'admin' && isAdm && OperativeAdmin.loadAdminData) {
      OperativeAdmin.loadAdminData();
    }
  }

  function renderPvSection(pvCount, draftsCount) {
    var v = opState.pvView || 'wizard';
    var innerNav =
      '<div class="op-inner-seg">' +
        '<div class="seg">' +
          '<button type="button" class="' + (v === 'wizard' ? 'on' : '') + '" data-pv-view="wizard">Asistent PV</button>' +
          '<button type="button" class="' + (v === 'tipizate' ? 'on' : '') + '" data-pv-view="tipizate">Modele</button>' +
          '<button type="button" class="' + (v === 'activity' ? 'on' : '') + '" data-pv-view="activity">În lucru' + (draftsCount ? (' (' + draftsCount + ')') : '') + '</button>' +
        '</div>' +
        (v==='wizard'?'':'<button type="button" id="pv-switch" class="mini-btn">PV nou sau continuă ▾</button>')+
        '<details class="op-options pv-more"><summary>Instrumente</summary>' +
          '<button type="button" class="mini-btn" id="pv-goto-leg" title="Caută și adaugă fapte din Legislație">Adaugă faptă din legislație</button>' +
          '<button type="button" class="mini-btn" id="pv-goto-og2" title="Deschide ghidul anti-nulitate OG 2/2001">Ghid OG 2/2001</button>' +
        '</details>' +
      '</div>';

    innerNav += v === 'wizard' && opState.pvStep === 5 ? copyGuide(opState.pv.model) : '';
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
    var sis = window.PTSis?.shortcut(opState.branch,qRaw)||'';
    var hasQuery = qRaw.length > 0;
    var acts = (window.OperativeLaws && OperativeLaws.ACTS) ? OperativeLaws.ACTS.filter(a=>allowed('categories',a.cat)&& (allowed('branches','*')||all.some(o=>o.actId===a.id||o.relatedActs?.includes(a.id))||(allowed('branches','igpf')&&OperativeLaws.PFR.includes(a.id)))) : [];
    var actMap = {};
    acts.forEach(function (a) { actMap[a.id] = a; });

    const referencesAct=(o,id)=>o.actId===id || o.relatedActs?.includes(id);
    var textMatchedAll = hasQuery
      ? all.map(o=>({o,score:OperativeLaws.offenseScore(o,qRaw)}))
        .filter(row=>row.score>0).sort((a,b)=>b.score-a.score).map(row=>row.o)
      : all;

    const scoped=all.filter(o=>opState.branch==='all'||!o.branch||o.branch.includes(opState.branch));
    const scopedActs=acts.filter(a=>opState.branch==='all'||scoped.some(o=>referencesAct(o,a.id)));
    var list = textMatchedAll.filter(function (o) {
      if (opState.branch !== 'all' && o.branch && o.branch.indexOf(opState.branch) < 0) return false;
      if (opState.catFilter !== 'all' && o.cat !== opState.catFilter) return false;
      if (opState.actFilter !== 'all' && !referencesAct(o,opState.actFilter)) return false;
      if (opState.favOnly && !favs[o.id]) return false;
      return true;
    });

    const others=hasQuery && opState.branch!=='all'?textMatchedAll.filter(o=>!scoped.includes(o)&&
      (!opState.favOnly||favs[o.id])&&(opState.actFilter==='all'||referencesAct(o,opState.actFilter))&&(opState.catFilter==='all'||opState.catFilter===o.cat)):[];
    const otherScope=!list.length && others.length>0;
    var hiddenByFilterCount = hasQuery ? Math.max(0, textMatchedAll.length - list.length - others.length) : 0;
    var matchedActs = (hasQuery && window.OperativeLaws && OperativeLaws.searchActs)
      ? OperativeLaws.searchActs(qRaw).filter(a=>actMap[a.id])
      : [];

    var cats = (window.OperativeLaws && OperativeLaws.CATEGORIES) ? OperativeLaws.CATEGORIES : [];

    const categorySelect='<select id="op-category" aria-label="Categorie">'+cats.map(c=>{
      const cnt=c.id==='all'?scoped.length:scoped.filter(o=>o.cat===c.id).length;
      return cnt?'<option value="'+esc(c.id)+'"'+(opState.catFilter===c.id?' selected':'')+'>'+(c.id==='all'?'Categorie':esc(c.name)+' ('+cnt+')')+'</option>':'';
    }).join('')+'</select>';

    const offlineAct=a=>a.id==='hg1175'?'norme1175':a.id;
    function actDirectory(rows){
      return rows.map(a=>'<div class="act-line"><button class="mini-btn" data-pick-act="'+esc(a.id)+'">'+esc(a.code)+' · '+esc(a.title)+'</button><button type="button" class="mini-btn" data-sector-ref="'+esc(offlineAct(a))+'">Offline</button><a href="'+esc(a.url)+'" target="_blank" rel="noopener">Sursă ↗</a></div>').join('');
    }
    var actSel = acts.length ? (
      '<select id="op-act-filter" class="op-act-sel" aria-label="Filtrează după act normativ">' +
        '<option value="all">Act normativ</option>' +
        scopedActs.map(function (a) {
          return '<option value="' + a.id + '"' + (opState.actFilter === a.id ? ' selected' : '') + '>' + esc(a.code) + ' — ' + esc(a.title) + '</option>';
        }).join('') +
      '</select>'
    ) : '';

    var activeActObj = opState.actFilter !== 'all' ? actMap[opState.actFilter] : null;
    var actGuideId = activeActObj && ACT_TO_GUIDE[activeActObj.id];
    var actInfoBanner = activeActObj
      ? '<div class="op-act-banner"><div><b>' + activeActObj.icon + ' ' + esc(activeActObj.code) + ' — ' + esc(activeActObj.title) + '</b><p>' + esc(activeActObj.summary) + '</p></div><div class="row wrap-row" style="gap:6px"><button type="button" class="mini-btn" data-sector-ref="' + esc(offlineAct(activeActObj)) + '">Citește offline</button>' + (actGuideId ? '<button type="button" class="mini-btn primary" data-open-guide="' + esc(actGuideId) + '">🎓 Vezi Ghidul</button>' : '') + '<a class="mini-btn" href="' + esc(activeActObj.url) + '" target="_blank" rel="noopener" style="text-decoration:none;white-space:nowrap">Text oficial just.ro ↗</a></div></div>'
      : '';

    var matchedActsHtml = matchedActs.length ? (
      '<div class="op-matched-acts">' +
        '<div class="op-matched-acts-h">📘 Acte normative găsite pentru „' + esc(qRaw) + '” (' + matchedActs.length + ')</div>' +
        '<div class="op-matched-acts-grid">' +
          matchedActs.map(function (a) {
            var artCnt = all.filter(function (o) { return referencesAct(o,a.id); }).length;
            var gid = ACT_TO_GUIDE[a.id];
            return '<div class="op-mact-card">' +
              '<div><b>' + a.icon + ' ' + highlightText(a.code + ' — ' + a.title, qRaw) + '</b>' +
              '<p>' + highlightText(a.summary, qRaw) + '</p></div>' +
              '<div class="row wrap-row" style="gap:6px;margin-top:6px">' +
                (artCnt?'<button type="button" class="mini-btn primary" data-pick-act="' + esc(a.id) + '">Vezi articolele (' + artCnt + ')</button>':'') +
                (gid ? '<button type="button" class="mini-btn" data-open-guide="' + esc(gid) + '">Ghid</button>' : '') +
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

    var pvVal = Number(opState.pv.pointValue) || Number(opState.pointValue) || 216.25;
    var fmtLei = function (n) {
      if (!isFinite(n)) return '—';
      return Number(n).toLocaleString('ro-RO', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
    };
    function offenseCard(o){
      var minL = o.pointsMin ? o.pointsMin * pvVal : (o.minLei || 0);
      var maxL = o.pointsMax ? o.pointsMax * pvVal : (o.maxLei || 0);
      var mainSanction = o.isCrimeAlert
        ? 'INFRACȚIUNE · Sesizare penală'
        : (o.isGuideNote
          ? 'Orientare · fără amendă automată'
          : (o.pointsMin
              ? (fmtLei(minL) + ' – ' + fmtLei(maxL) + ' lei (' + o.pointsMin + '–' + o.pointsMax + ' pct.)')
              : (fmtLei(minL) + ' – ' + fmtLei(maxL) + ' lei')));
      var halfNote = (!o.isCrimeAlert && !o.isGuideNote && o.halfIn15Days && minL > 0)
        ? (halfApplied(o)
            ? 'Plată în 15 zile: jumătate din amenda aplicată'
            : 'Plată în 15 zile: ' + fmtLei(minL / 2) + ' lei (½ din minim · art. 28 OG 2/2001)')
        : '';
      var penNote = o.penalPoints ? (' · ' + o.penalPoints + ' pct. penalizare') : '';
      var typePill = o.isCrimeAlert
        ? '<span class="op-type-pill crime">Infracțiune</span>'
        : (o.isGuideNote
          ? '<span class="op-type-pill guide">Orientare</span>'
          : '<span class="op-type-pill contra">Contravenție</span>');
      var inPv = opState.pv.items.some(function (x) { return x.offenseId === o.id; });
      var cardCls = o.isCrimeAlert ? ' crime' : (o.isGuideNote ? ' guide' : (inPv ? ' in-pv' : ''));
      var gid = o.actId ? ACT_TO_GUIDE[o.actId] : null;
      return '<article class="op-off-card' + cardCls + '">' +
        '<div class="op-off-top">' +
          '<div role="button" tabindex="0" class="op-off-click" data-open-art="' + esc(o.id) + '" title="Apasă pentru fișa completă a articolului și ghidul de teren">' +
            '<div class="op-off-meta">' + typePill + '<span class="op-law-tag">' + highlightText(o.law,opState.query) + '</span>' + (inPv ? '<span class="op-st-pill approved">✓ În PV</span>' : '') + '</div>' +
            (o.isGuideNote||o.isCrimeAlert ? '' : '<p class="law-pair"><span>Prevăzută de <b>'+esc(o.prevArt)+'</b></span><span>Sancționată de <b>'+esc(o.sancArt)+'</b></span></p>') +
            '<h4>' + highlightText(o.title, opState.query) + '</h4>' +
            (o.isGuideNote||o.isCrimeAlert ? '<p class="op-off-excerpt">'+highlightText(smartExcerpt(o, opState.query),opState.query)+'</p>' : '') +
            (o.reviewNote ? '<small class="hint">'+esc(o.reviewNote)+'</small>' : '') +
          '</div>' +
          '<button type="button" class="mini-btn op-fav-btn' + (favs[o.id] ? ' on' : '') + '" data-fav="' + o.id + '" title="Salvează la favorite">' + (favs[o.id] ? '★' : '☆') + '</button>' +
        '</div>' +
        '<div class="law-actions">' +
          '<div class="law-quick">' +
            '<div class="op-sanction-band">' +
              '<span class="op-sanction-lbl">' + (o.isCrimeAlert ? 'REGIM' : 'SANCȚIUNE') + '</span>' +
              '<strong class="op-off-fine">' + esc(mainSanction + penNote) + '</strong>' +
            '</div>' +
            (halfNote ? '<div class="op-half-line">' + esc(halfNote) + '</div>' : '') +
            '<div class="op-off-foot">' +
              '<div class="op-off-actions">' +
                '<button type="button" class="mini-btn" data-open-art="' + esc(o.id) + '">Deschide fișa →</button>' +
                (gid ? ('<button type="button" class="mini-btn" data-open-guide="' + esc(gid) + '">Ghid</button>') : '') +
                '<a class="op-ext-link" href="'+esc(o.lawUrl)+'" target="_blank" rel="noopener">Text oficial ↗</a>' +
                (o.additionalSources?.length?'<a class="op-ext-link" href="'+esc(o.additionalSources[0][0])+'" target="_blank" rel="noopener">'+esc(o.additionalSources[0][1])+' ↗</a>':'') +
              '</div>' +
              (!o.isGuideNote && !o.isCrimeAlert && !inPv
                ? '<button type="button" class="mini-btn op-pv-plus" data-add-pv="'+esc(o.id)+'">＋ PV</button>'
                : (o.isCrimeAlert
                  ? '<button type="button" class="mini-btn danger" data-goto-tipizate="1">PV Flagrant</button>'
                  : (inPv
                    ? '<div class="row" style="gap:6px"><button type="button" class="mini-btn primary" data-open-wiz-only="1">În PV →</button><button type="button" class="mini-btn danger" data-rm-pv="' + o.id + '" title="Scoate această faptă din PV">✕</button></div>'
                    : ''))) +
            '</div>' +
          '</div>' +
        '</div></article>';
    }
    const groupByAct=!hasQuery && opState.actFilter==='all' && !opState.favOnly && list.length>8;
    const groups=new Map();
    for(const o of list){
      const label=actMap[o.actId]?.code || o.law;
      if(!groups.has(label))groups.set(label,[]);
      groups.get(label).push(o);
    }
    const otherCards=others.length?'<section class="other-scope"><h3>'+(otherScope?'Nicio fișă pentru structura selectată. ':'')+'Alte competențe · '+others.length+'</h3><p>Verifică atribuțiile prevăzute de act înainte de a întocmi un PV.</p>'+others.map(o=>'<small>'+esc(namesFor(o))+'</small>'+offenseCard(o)).join('')+'</section>':'';
    const cards=otherScope?'':groupByAct?Array.from(groups,([label,rows])=>
      '<section class="law-group"><h3>'+esc(label)+' <small>'+esc(actMap[rows[0].actId]?.title||rows[0].title)+' · '+rows.length+'</small></h3>'+
      rows.map(offenseCard).join('')+'</section>').join(''):list.length?list.map(offenseCard).join('') : '<div class="op-wiz-card"><p class="hint" style="margin:0">Nicio faptă găsită pentru filtrul curent. Încearcă alt cuvânt-cheie sau apasă <b>Resetează filtrele</b>.</p><button type="button" class="mini-btn primary" id="op-reset-filters">↻ Resetează filtrele</button></div>';

    // Hub rapid 2x2 (stil JAC) afișat când nu există filtru sau căutare activă
    const isHubHome = !hasQuery && !opState.favOnly && opState.catFilter === 'all' && opState.actFilter === 'all';
    const draftsOpenCnt = (window.OperativeActivity && OperativeActivity.loadDrafts) ? OperativeActivity.loadDrafts().filter(availableDraft).filter(function (d) { return d.status !== 'finalizat'; }).length : 0;
    const penalCnt = scoped.filter(function (o) { return o.cat === 'penal' || o.isCrimeAlert; }).length;
    const rutierCnt = scoped.filter(function (o) { return o.cat === 'rutier'; }).length;
    const specialCnt = scoped.filter(function (o) { return o.cat !== 'penal' && o.cat !== 'rutier' && !o.isCrimeAlert; }).length;
    const hubHtml = isHubHome ? (
      '<div class="op-home-hub">' +
        (allowed('menus', 'pv')
          ? '<button type="button" class="op-activity-strip" id="op-hub-activity">' +
              '<span class="op-act-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17l5-5 4 4 7-8"/></svg></span>' +
              '<span class="op-act-copy"><b>Activitatea mea</b><small>PV-uri constatare contravenții și ciorne locale</small></span>' +
              '<span class="op-act-count">' + (draftsOpenCnt ? ('<b>' + draftsOpenCnt + '</b> în lucru') : 'Deschide →') + '</span>' +
            '</button>'
          : '') +
        '<div class="op-hub-grid">' +
          '<button type="button" class="op-hub-tile" data-hub-cat="penal"><b>Cod penal & Procedură</b><small>' + penalCnt + ' alerte infracțiuni · flagrant</small></button>' +
          '<button type="button" class="op-hub-tile" data-hub-cat="special"><b>Legi speciale</b><small>' + specialCnt + ' fișe · ordine, frontieră, silvic, arme</small></button>' +
          '<button type="button" class="op-hub-tile" data-hub-cat="rutier"><b>Regim rutier</b><small>' + rutierCnt + ' fișe · punct-amendă ' + fmtLei(pvVal) + ' lei</small></button>' +
          '<button type="button" class="op-hub-tile accent" data-sector-books="' + esc(opState.branch) + '"><b>Text integral offline</b><small>222 acte oficiale · 17.032 articole</small></button>' +
        '</div>' +
      '</div>'
    ) : '';

    // Mini-calculator interactiv Punct-Amendă (216,25 lei, Clase I-V) când e filtrat Regim rutier
    const roadCalcHtml = (opState.catFilter === 'rutier') ? (function () {
      var clsDef = [
        ['I', 2, 3], ['II', 4, 5], ['III', 6, 8], ['IV', 9, 20], ['V', 21, 100]
      ];
      var cIdx = Number(opState._rutCls || 2);
      var cur = clsDef[cIdx] || clsDef[2];
      var mn = cur[1] * pvVal, mx = cur[2] * pvVal, h15 = mn / 2;
      return '<div class="op-road-calc" id="op-road-calc">' +
        '<div class="op-road-head"><b>Punct-amendă: ' + fmtLei(pvVal) + ' lei</b><small>OUG 195/2002 · art. 98 (5% din 4.325 lei)</small></div>' +
        '<div class="op-road-seg">' + clsDef.map(function (c, i) {
          return '<button type="button" data-rut-cls="' + i + '" class="' + (i === cIdx ? 'on' : '') + '">Cl. ' + c[0] + '</button>';
        }).join('') + '</div>' +
        '<div class="op-road-out">' +
          '<div><span>Puncte</span><b id="rc-pts">' + cur[1] + '–' + cur[2] + '</b></div>' +
          '<div><span>Amendă</span><b id="rc-range">' + fmtLei(mn) + ' – ' + fmtLei(mx) + ' lei</b></div>' +
          '<div class="ok"><span>½ în 15 zile</span><b id="rc-half">' + fmtLei(h15) + ' lei</b></div>' +
        '</div>' +
      '</div>';
    })() : '';

    const branchName=visibleBranches().find(b=>b.id===opState.branch)?.name;
    function directory(){
      const rows=scoped.filter(o=>!o.isCrimeAlert&&!o.isGuideNote);
      const choices=visibleBranches().filter(b=>b.id!=='all'&&b.id!==opState.branch&&rows.some(o=>o.branch?.includes(b.id)));
      const refs=acts.filter(a=>opState.branch==='igpf'&&OperativeLaws.PFR.includes(a.id)&&!rows.some(o=>referencesAct(o,a.id)));
      return '<div class="scope-library" data-law-pane="border" hidden><h3>'+esc(branchName)+'</h3>'+
        '<p>Structura filtrează fișele. Verifică separat calitatea agentului, raza teritorială și împuternicirea.</p>'+
        '<label>Competențe comune cu <select id="scope-peer"><option value="">Toate structurile</option>'+choices.map(b=>'<option value="'+esc(b.id)+'">'+esc(b.name)+'</option>').join('')+'</select></label>'+
        '<label>Act <select id="scope-act"><option value="">Toate actele</option>'+acts.filter(a=>rows.some(o=>referencesAct(o,a.id))).map(a=>'<option value="'+a.id+'">'+esc(a.code)+'</option>').join('')+'</select></label>'+
        '<div id="scope-count" role="status"></div>'+rows.map(o=>'<article data-shared="'+esc(o.branch.join(' '))+'" data-acts="'+esc([o.actId,...(o.relatedActs||[])].join(' '))+'"><small>'+esc(o.law+' · '+o.prevArt)+'</small><button type="button" class="scope-open" data-open-art="'+esc(o.id)+'">'+esc(o.title)+' ↗</button>'+
        '<b>'+esc(namesFor(o))+'</b><p><strong>'+(o.competenceConst===o.competenceApply?'Constată și aplică':'Constată')+'</strong> · '+esc(o.competenceConst||'Verifică actul special')+'</p>'+
        (o.competenceApply!==o.competenceConst?'<p><strong>Aplică</strong> · '+esc(o.competenceApply||'Verifică actul special')+'</p>':'')+'<a href="'+esc(o.lawUrl)+'" target="_blank" rel="noopener">Text oficial ↗</a></article>').join('')+
        (refs.length?'<section id="scope-refs"><h4>Referințe PFR fără fișă de sancționare</h4>'+actDirectory(refs)+'</section>':'')+
        (scoped.some(o=>o.isCrimeAlert||o.isGuideNote)?'<h4>Ghiduri și alerte · fără amendă automată</h4>'+scoped.filter(o=>o.isCrimeAlert||o.isGuideNote).map(offenseCard).join(''):'')+'</div>';
    }
    const filters='<div class="op-search-bar law-filters">' +
      '<input type="search" aria-label="Caută în legislație" id="op-search" value="' + esc(opState.query) + '" placeholder="Caută o faptă, un act sau un articol…" />' +
      categorySelect + actSel +
      '<button type="button" class="mini-btn' + (opState.favOnly ? ' primary' : '') + '" id="op-fav-toggle">★ Favorite</button>' +
      (opState.pv.items.length ? '<button type="button" class="mini-btn primary" id="op-go-pv">PV · fapte (' + opState.pv.items.length + ') →</button>' : '') +
    '</div>';
    return '<nav class="law-nav" aria-label="Instrumente legislative">'+
      [['cases','Fișe'],['books','Bibliotecă'],...(opState.branch!=='all'?[['border',opState.branch==='igpf'?'Competențe PFR':'Competențe']]:[])].map(([key,title])=>
        '<button type="button" aria-pressed="'+(key==='cases')+'" data-law-view="'+key+'">'+title+'</button>').join('')+'</nav>'+
    '<div data-law-pane="books" hidden>'+(window.PTSis?.shortcut(opState.branch,'')||'')+'<button type="button" class="mini-btn primary" data-sector-books="'+esc(opState.branch)+'">Biblioteca offline · caută în acte</button><h3>Acte cu fișe operative</h3>'+actDirectory(acts)+'</div>'+
    (opState.branch!=='all'?directory():'')+
    '<div data-law-pane="cases">'+filters+hubHtml+roadCalcHtml+sis+
    (!hasQuery&&!opState.favOnly&&opState.catFilter==='all'&&opState.actFilter==='all'?'<details class="recent-shelf" hidden><summary>Consultate recent</summary><div id="op-recent"></div></details>':'')+
    actInfoBanner +
    (activeActObj?.id==='l176'?'<a class="mini-btn" href="lege-176-2024.pdf#page=25" target="_blank" rel="noopener">Legea 176/2024 · PDF offline · forma adoptată</a>':'')+
    (!textMatchedAll.length?matchedActsHtml:'') +
    hiddenWarnHtml +
    (otherScope||sis&&hasQuery&&!list.length?'':'<div class="op-leg-count">Afișate <b>' + list.length + '</b> din ' + scoped.length + ' fișe · ' + scopedActs.length + ' acte · Fișe orientative. Verifică încadrarea în actul în vigoare.</div>') +
    '<div class="op-off-list">' + (sis&&hasQuery&&!list.length?'':cards) + otherCards+'</div>'+(textMatchedAll.length?matchedActsHtml:'')+'</div>';
  }

  /* ---------- Sub-fila 2: Completare PV (5 pași + Slider + Scanare CI/MRZ + 3 Exemplare) ---------- */
  function caseInputs(rule,it,idx){
    if(!rule?.facts)return '';
    function field(key,label,type){
      return '<label>'+esc(label)+'<input type="'+(type||'text')+'" data-it-idx="'+idx+'" data-it-k="'+key+'" value="'+esc(it[key]||'')+'"></label>';
    }
    var extra='';
    function select(key,label,options){
      return '<label>'+esc(label)+'<select data-it-idx="'+idx+'" data-it-k="'+key+'"><option value="">Alege…</option>'+
        options.map(([name,value])=>'<option value="'+esc(value)+'"'+(it[key]===value?' selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>';
    }
    const identity=rule.id==='alt-ci-expirat';
    if(rule.variants){
      const choice=rule.variants.find(v=>v[1]===it.variant);
      extra=select('variant','Situația concretă · art. 6',rule.variants)+(choice?'<p>'+esc(choice[2])+'</p>':'');
    }
    if(identity){
      extra=field('fact1',rule.facts[1])+select('requestStatus','Cererea de eliberare',[['Înregistrată','filed'],['Lipsa cererii verificată','absent']])+
        (it.requestStatus==='filed'?field('requestDate','Depunerea cererii · ZZ.LL.AAAA'):'')+
        '<output data-deadline="'+idx+'" aria-live="polite"></output>';
    }
    if(identity || rule.variants){
      extra+='<p>'+esc(rule.competenceConst)+'</p>'+select('eligibility','Competența, persoana obligată și excepțiile',[['Verificate · încadrarea se aplică','yes'],['Neclar sau nu se aplică','no']]);
    }
    if(rule.stay)extra=field('stayDays','Zile de ședere după expirare · verifică după documente','number');
    if(rule.speedBand){
      extra=field('limitKmh','Limită aplicabilă (km/h)','number')+
        field('measuredKmh','Viteză măsurată (km/h)','number')+
        '<output data-speed="'+idx+'" aria-live="polite"></output>';
    }
    if(rule.damageOnly || rule.id==='rut-alcool-contraventie'){
      extra=field('insurer','Societatea de asigurări · art. 180 alin. (1)')+
        '<label>Urmări<select data-it-idx="'+idx+'" data-it-k="damage"><option value="">Alege…</option>'+(rule.damageOnly?'':'<option value="none" '+(it.damage==='none'?'selected':'')+'>Fără accident</option>')+'<option value="material" '+(it.damage==='material'?'selected':'')+'>Numai pagube materiale</option><option value="victim" '+(it.damage==='victim'?'selected':'')+'>Victime sau situație neclară</option></select></label>';
    }
    if(rule.pyro){
      extra+=select('pyroCategory','Categoria de pe marcaj',['F1','F2','F3','F4','T1','T2','P1','P2'].map(v=>[v,v]));
      if(it.pyroCategory==='F1')extra+='<p class="full">Oprește încadrarea. Art. 34 alin. (2) nu se aplică produselor F1.</p>';
      else {
        extra+=select('pyroRight','Drept de folosire verificat?',[['Da','yes'],['Nu sau neclar','no']]);
        if(rule.id==='l126-pirotehnice-contr')extra+=select('pyroExemption','Perioadă autorizată sau eveniment aprobat?',[['Da','yes'],['Nu','no']]);
        if(rule.id==='l126-art34-b')extra+=select('pyroHeight','Locuință · niveluri',[['Cel mult 4','low'],['Peste 4','high']]);
        if(['l126-art34-c','l126-art34-g'].includes(rule.id) && ['F2','T1'].includes(it.pyroCategory))
          extra+=select('pyroShow','Joc pirotehnic F2 sau T1?',[['Da · prag 250 m','yes'],['Nu · prag 500 m','no']]);
        if(['l126-art34-b','l126-art34-c','l126-art34-g'].includes(rule.id))extra+=field('pyroDistance','Distanța măsurată (m)');
      }
    }
    if(rule.volume){
      extra+=select('woodOrigin','Ce ai constatat la control?',[
        ['Lipsesc documentele de transport · lit. a) confirmată','documents'],
        ['Material fără proveniență legală · verifică lit. c)','illegal'],
        ['Aviz existent, diferențe sau situație neclară','other']]);
      if(it.woodOrigin==='illegal')extra+=field('woodPrevious','Volum anterior fără proveniență în intervalul de un an (m³)')+
        '<p class="full">Verifică minimum două fapte ale aceleiași persoane, fiecare sub 5,01 m³ și totalul strict peste 5,01 m³. Nu continua cu lit. a).</p>';
      if(it.woodOrigin==='other')extra+='<p class="full">Verifică tipul neconcordanței și art. 151 alin. (3) pentru aviz legal. Oprește calculul pe această fișă.</p>';
    }
    if(rule.base112)extra+=field('priorDate','Aplicarea sancțiunii anterioare · ZZ.LL.AAAA')+field('priorRef','Seria și numărul actului anterior');
    if(rule.contexts)extra+=select('opContext','Împrejurarea faptei',Object.entries(rule.contexts).map(([key,row])=>[row[0],key]));
    if(rule.id==='op-liniste-repetare'||(rule.contexts && it.opContext==='repeat'))
      extra+=field('firstDate','Prima constatare · ZZ.LL.AAAA')+field('firstTime','Ora primei constatări','time')+field('firstRef','Referința primei constatări');
    const showDecision=rule.pyro||rule.conditionalWarning||rule.stadium||rule.id==='alt-ci-expirat';
    return '<aside class="pv-specific"><b>Ce consemnezi</b><p>'+esc(rule.reviewFlow)+'</p>'+
      (showDecision?'<p>'+esc(rule.decision)+'</p>':'')+
      (rule.id==='isu-ardere-miristi' && (it.prevArt!==rule.prevArt || it.sancArt!==rule.sancArt || !it.halfIn15Days)?'<button type="button" class="mini-btn primary" data-refresh-fire="'+idx+'">Actualizează la lit. r) și plata în 15 zile</button>':'')+
      (extra?'<div class="op-form-grid">'+extra+'</div>':'')+
      '<details class="op-options"><summary>Completează descrierea pe rubrici</summary><div class="op-form-grid">'+
      rule.facts.map((key,n)=>identity && n===1?'':field('fact'+n,key)).join('')+
      '</div><button type="button" class="mini-btn" data-write-facts="'+idx+'">Transferă în descriere</button></details>'+
      '<details class="op-options"><summary>Temei, condiții și surse</summary>'+(showDecision?'':'<p>'+esc(rule.decision)+'</p>')+'<p>Prevăzută de <b>'+esc(selectedArticle(rule,it)||rule.prevArt)+'</b><br>Sancționată de <b>'+esc(it.sancArt||rule.sancArt)+'</b></p><p>'+esc(rule.edition)+'</p>'+
      '<button type="button" class="mini-btn law-local" data-sector-case="'+esc(rule.id)+'">Citește articolele aplicabile · offline</button>'+
      [[rule.evidenceUrl,'Sursa instituției'],[rule.lawUrl,'Act normativ'],...(rule.additionalSources||[])].filter(x=>x[0]).map(([url,label])=>'<a class="mini-btn" href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(label)+' ↗</a>').join(' ')+'</details></aside>';
  }

  function caseMeasures(p,copy){
    var catalog=new Map(allOffenses().map(o=>[o.id,o]));
    return p.items.map(it=>{
      var o=catalog.get(it.offenseId);
      if(!o?.facts?.length)return '';
      var lines=[];
      if(copy===1){
        lines.push('Prevăzută de '+(selectedArticle(o,it)||o.prevArt)+'. Sancționată de '+(it.sancArt||o.sancArt)+' · '+o.law+'.');
        lines.push(o.reviewFlow);
        if(!it.desc || /___/.test(it.desc))lines.push('Completează la pasul 3 — '+o.facts.join(' · ')+'.');
        if(o.speedBand)lines.push(speedCheck(it,o).message);
        if(o.variants)lines.push(o.fieldGuide);
        if(o.id==='alt-ci-expirat')lines.push(identityDeadline(it,p.actDate).message);
      }else if(copy===2){
        lines.push(it.mode==='avertisment'?'Verifică mențiunea de avertisment pe copie.':'Compară suma aplicată cu primul exemplar.');
        if(it.mode==='amenda' && it.halfIn15Days){
          const amount=reducedAmount(it,offenseBounds(it,p.minorStatus));
          if(amount>0)lines.push('Pentru această faptă, în 15 zile de la înmânare sau comunicare · '+amount+' lei, jumătate din '+(halfApplied(it)?'amenda aplicată.':'minimul amenzii.'));
        }
        if(o.suspensionDays || o.talon)lines.push('Confruntă documentul reținut și regimul dovezii cu măsura comunicată.');
        if(o.testNotice)lines.push(o.testNotice);
        if(o.requiresMeasure)lines.push(o.complementary);
        if(o.variants)lines.push('Compară alineatul de la art. 6 de pe copie cu situația și categoria reținute.');
        if(o.id==='alt-ci-expirat')lines.push('Verifică reproducerea datei expirării și a situației cererii pe copia comunicată.');
      }else if(copy===3){
        lines.push('Confruntă datele și probele — '+o.facts.join(' · ')+'.');
        if(o.speedBand || o.id==='rut-alcool-contraventie')lines.push('Verifică identificatorul aparatului și referința măsurării.');
        if(o.reviewNote)lines.push(o.reviewNote);
        if(o.variants)lines.push('Verifică dovada categoriei și a desemnării agentului.');
        if(o.id==='alt-ci-expirat')lines.push('Păstrează referința verificării în evidențe și dovada calității reprezentantului, dacă este cazul.');
      }
      if(!copy || copy===3){
      if(o.actId==='l176' || o.suspensionDays || o.talon || o.requiresMeasure || o.penalPoints) lines.push(o.complementary);
      if(o.id==='rut-alcool-contraventie' && it.damage==='material')lines.push('Art. 103 alin. (9). Dacă fapta a provocat accidentul cu pagube exclusiv materiale, adaugă 30 de zile la cele 90 de bază.');
      if(o.suspensionDays)lines.push('Verifică art. 103 alin. (2) pentru o nouă faptă în șase luni de la expirarea suspendării anterioare.');
      if(o.testNotice)lines.push(o.testNotice);
      }
      if(!copy || copy===1){
      if(o.noWarning)lines.push('Avertisment exclus prin art. 95 alin. (1¹).');
      if(o.conditionalWarning)lines.push(o.fieldGuide);
      if(o.actId==='oug34')lines.push(o.complementary);
      if(o.actId==='l295' || o.actId==='hg537')lines.push(o.fieldGuide);
      if(o.reviewNote)lines.push(o.reviewNote);
      if(it.mode==='amenda' && it.halfIn15Days)lines.push('Plată redusă pentru această faptă · '+reducedAmount(it,offenseBounds(it,p.minorStatus))+' lei. Verifică și totalul în caz de concurs.');
      if(it.mode==='avertisment' && !o.noWarning)lines.push('Nu înscrie o sumă pentru avertisment. Verifică măsurile care rămân aplicabile.');
      }
      return lines.length?'<div class="pv-specific"><b>'+esc(o.title)+'</b><ul>'+lines.filter(Boolean).map(line=>'<li>'+esc(line)+'</li>').join('')+'</ul></div>':'';
    }).join('');
  }

  function speedCheck(item,rule){
    if(!rule?.speedBand)return null;
    const a=Number(item.limitKmh), b=Number(item.measuredKmh);
    if(!Number.isInteger(a)||!Number.isInteger(b)||a<=0||b<=0)return {error:true,message:'Introdu limita și viteza măsurată în km/h.'};
    const delta=b-a, [lo,hi]=rule.speedBand;
    const error=delta<lo || (hi!==null && delta>hi);
    return {error,message:'Diferență '+delta+' km/h. '+(error?'Nu corespunde tranșei. Schimbă fișa sau verifică valorile.':'Se încadrează în tranșa aleasă.')};
  }

  function caseSummary(it){
    var facts=[];
    if(it.offenseId?.startsWith('rut-viteza-') && it.limitKmh && it.measuredKmh)facts.push('Viteză măsurată '+it.measuredKmh+' km/h, limită '+it.limitKmh+' km/h, diferență '+(Number(it.measuredKmh)-Number(it.limitKmh))+' km/h');
    if(it.damage==='material')facts.push('Accident cu pagube materiale');
    if(it.damage==='material' && it.insurer)facts.push('Asigurător '+it.insurer);
    if(it.pyroCategory && it.pyroCategory!=='F1'){
      facts.push('Categoria '+it.pyroCategory);
      if(it.pyroDistance)facts.push('Distanță '+it.pyroDistance+' m');
      if(it.pyroHeight)facts.push(it.pyroHeight==='low'?'Locuință cu cel mult 4 niveluri':'Locuință cu peste 4 niveluri');
      if(it.pyroShow==='yes')facts.push('Joc pirotehnic · art. 34 alin. (4)');
    }
    if(it.stayDays)facts.push('Depășire ședere · '+it.stayDays+' zile');
    if(it.opContext==='repeat'||it.offenseId==='op-liniste-repetare')facts.push('Prima constatare · '+(it.firstDate||'___')+' '+(it.firstTime||'___')+', act '+(it.firstRef||'___'));
    if(it.priorDate || it.priorRef)facts.push('Sancțiune anterioară din '+(it.priorDate||'___')+', act '+(it.priorRef||'___'));
    return [it.desc || it.title,...facts].join(' · ');
  }

  function renderPvTab() {
    var p = opState.pv;
    var pedestrian=p.items.length && p.items.every(it=>it.offenseId==='rut-pietoni-traversare');
    var nonDriver=p.items.length && p.items.every(it=>['rut-centura-pasager','rut-pietoni-traversare','rut-folii-geamuri'].includes(it.offenseId));
    ageAtOffense(p);
    var mdl = D().PV_MODELS[p.model] || D().PV_MODELS.igpf;
    var tot = computePvTotals();
    var steps = [
      [1, 'Agent'],
      [2, 'Persoană'],
      [3, 'Fapte'],
      [4, 'Semnare'],
      [5, 'Exemplare']
    ];
    const stepNo=opState.pvStep;
    const nav='<div class="pv-work" data-stage="'+stepNo+'">'+
      '<aside class="pv-index" aria-label="Pașii procesului-verbal">'+
      '<div class="pv-context"><button type="button" id="pv-switch" class="mini-btn" aria-haspopup="dialog" title="PV nou sau continuă alt document"><strong>'+esc(documentName(p))+'</strong> ▾</button>'+
      '<details class="op-options"><summary>Acțiuni</summary>'+
        '<button type="button" class="mini-btn primary" id="pv-new-btn">＋ PV nou</button>'+
        '<button type="button" class="mini-btn" id="pv-quick-blank">Model alb</button>'+
        '<button type="button" class="mini-btn danger" id="pv-wipe-pii">Curăță datele personale</button>'+
      '</details></div>'+
      '<div class="pv-tracker"><span>Completare estimată</span><strong class="pv-storage"></strong>'+
      '<progress class="pv-percent" aria-label="Completare estimată" max="100"></progress></div>'+
      '<nav class="op-wiz-steps" aria-label="Pași">'+steps.map(([n,label])=>
        '<button type="button" class="op-step-btn'+(n===stepNo?' on':'')+'" data-pv-step="'+n+'"'+(n===stepNo?' aria-current="step"':'')+'>'+
        '<span>'+n+'</span><b>'+esc(label)+'</b><small></small></button>').join('')+'</nav>'+
      (p.items.length?'<div class="pv-contents"><b>'+p.items.length+(p.items.length===1?' faptă':' fapte')+'</b>'+
        p.items.map(it=>'<div>'+esc(allOffenses().find(o=>o.id===it.offenseId)?.title || it.title || it.law || 'Faptă')+'</div>').join('')+'</div>':'')+
      '</aside><div class="pv-main"><div class="pv-stage"><span>Pasul '+stepNo+' din 5</span>'+
      '<button class="pv-next-field" type="button" hidden></button></div>';
    var body = '';
    if (opState.pvStep === 1) {
      body = '<div class="op-wiz-card">' +
        '<h3>Agent și locul încheierii</h3>' +
        '<div class="op-form-grid">' +
          '<label class="full">Formular aplicabil' +
            '<select data-pv="model">' +
              Object.keys(D().PV_MODELS).filter(allowsModel).map(function (k) {
                var m = D().PV_MODELS[k];
                return '<option value="' + k + '"' + (p.model === k ? ' selected' : '') + '>' + esc(m.name) + '</option>';
              }).join('') +
            '</select>' +
          '</label>' +
          (mdl.distinctNote ? ('<details class="op-options full"><summary>Specificul formularului</summary>' + esc(mdl.distinctNote) + '</details>') : '') +
          '<label>Seria PV <input type="text" data-pv="series" value="' + esc(p.series) + '" placeholder="ex. K / PR / CS / OP" /></label>' +
          '<label>Număr PV <input type="text" data-pv="number" value="' + esc(p.number) + '" placeholder="ex. 0325451" /></label>' +
          '<label>Data încheierii <input type="text" data-pv="date" value="' + esc(p.date) + '" /></label>' +
          '<label>Ora <input type="text" data-pv="time" value="' + esc(p.time) + '" /></label>' +
          '<label>Localitatea încheierii <input type="text" data-pv="locality" value="' + esc(p.locality) + '" placeholder="ex. București / Timișoara / Nădlac" /></label>' +
          '<label>Județul / Sectorul <input type="text" data-pv="county" value="' + esc(p.county) + '" placeholder="ex. Sector 1 / Timiș / Arad" /></label>' +
          '<label class="full">Agent constatator (grad, nume, prenume) <input type="text" data-pv="agentName" value="' + esc(p.agentName) + '" placeholder="ex. Ag. șef pr. Popescu Ion" /></label>' +
          '<label>Unitatea / Structura <input type="text" data-pv="agentUnit" value="' + esc(p.agentUnit) + '" placeholder="ex. Brigada Rutieră / S.P.F. Nădlac" /></label>' +
          '<label>Judecătoria competentă (plângere 15 zile)' + (p.model==='rutiera'?' · art. 118 alin. (1), locul constatării ori domiciliul/sediul contravenientului':'')+' <input type="text" data-pv="court" value="' + esc(p.court) + '" placeholder="ex. Judecătoria Sector 1 / Arad" /></label>' +
        '</div>' +
        '<label class="chk" style="margin-top:8px"><input type="checkbox" data-pv-chk="rememberAgent"' + (p.rememberAgent ? ' checked' : '') + ' /> Reține datele agentului/unității pe acest dispozitiv (nu și datele contravenienților)</label>' +
      '</div>';
    } else if (opState.pvStep === 2) {
      var minorAlert = p.minorStatus === 'under14'
        ? '<div class="op-alert err">⛔ ATENȚIE: Persoana are <b>' + p.age + ' ani (SUB 14 ANI)</b> — conform OG 2/2001 art. 11 alin. 2, <b>NU răspunde contravențional</b>!</div>'
        : (p.minorStatus === '14to18'
          ? '<div class="op-alert warn">⚠️ MINOR 14–18 ani (' + p.age + ' ani): limitele minime și maxime ale amenzii se reduc automat la <b>JUMĂTATE</b> (OG 2/2001 art. 11 alin. (2) și (3))!</div>'
          : '');
      var specFieldsHtml = '';
      if (mdl.hasRadarBlock && !pedestrian) {
        specFieldsHtml +=
          '<div class="op-spec-form full"><h4>🚔 Rubrici specifice Brigada Rutieră / Poliția Rutieră (art. 180–181 din regulament)</h4><div class="op-form-grid">' +
            '<label>Ocupația contravenientului<input type="text" data-pv="occupation" value="' + esc(p.occupation) + '" placeholder="ex. Șofer / Inginer / Fără ocupație" /></label>' +
            '<label>Locul de muncă<input type="text" data-pv="workplace" value="' + esc(p.workplace) + '" placeholder="ex. S.C. Exemplu S.R.L." /></label>' +
            '<label>Proprietar / Deținător autovehicul<input type="text" data-pv="vehOwner" value="' + esc(p.vehOwner) + '" placeholder="ex. Același / S.C. Leasing S.A." /></label>' +
            '<label>Permis eliberat de<input type="text" data-pv="licenseIssuedBy" value="' + esc(p.licenseIssuedBy) + '" placeholder="ex. S.R.P.C.I.V. București" /></label>' +
            '<label>Sens de deplasare (drum / direcție)<input type="text" data-pv="roadDirection" value="' + esc(p.roadDirection) + '" placeholder="ex. Piața Victoriei → Piața Romană" /></label>' +
            '<label>Aparat omologat (Radar / Etilotest)<input type="text" data-pv="radarDevice" value="' + esc(p.radarDevice) + '" placeholder="ex. Radar TruCAM II #1042 / Dräger 7510" /></label>' +
            '<label>Buletin verificare metrologică (BVM)<input type="text" data-pv="radarCert" value="' + esc(p.radarCert) + '" placeholder="ex. BRML nr. 04215/2026" /></label>' +
            '<label>Valoare măsurată (km/h sau mg/l)<input type="text" data-pv="radarValue" value="' + esc(p.radarValue) + '" placeholder="ex. 108 km/h (limită 50) / 0,24 mg/l aer" /></label>' +
            '<label class="chk"><input type="checkbox" data-pv-chk="retPermis"' + (p.retPermis ? ' checked' : '') + ' /> Reținere permis conducere</label>' +
            '<label>Zile suspendare permis<input type="text" data-pv="suspendDays" value="' + esc(p.suspendDays) + '" placeholder="ex. 30 / 60 / 90 / 120" /></label>' +
            '<label class="chk"><input type="checkbox" data-pv-chk="retTalon"' + (p.retTalon ? ' checked' : '') + ' /> Reținere certificat înmatriculare (talon)</label>' +
            '<label class="chk"><input type="checkbox" data-pv-chk="retPlacute"' + (p.retPlacute ? ' checked' : '') + ' /> Reținere plăcuțe nr. înmatriculare</label>' +
          '</div></div>';
      }
      if (mdl.hasSilvicBlock) {
        specFieldsHtml +=
          '<div class="op-spec-form op-spec-silvic-form full"><h4>🌲 Rubrici specifice PV Silvic / Materiale Lemnoase (Legea 171/2010 · SUMAL 2.0)</h4><div class="op-form-grid">' +
            '<label class="full">Cod aviz SUMAL 2.0 / Situație verificare Inspectorul Pădurii<input type="text" data-pv="silvicAviz" value="' + esc(p.silvicAviz) + '" placeholder="ex. Lipsă aviz SUMAL 2.0 / Aviz nr. AP2026... neconform" /></label>' +
            '<label>Specie lemn<input type="text" data-pv="silvicSpecies" value="' + esc(p.silvicSpecies) + '" placeholder="ex. Molid / Fag / Stejar" /></label>' +
            '<label>Sortiment / Formă<input type="text" data-pv="silvicSort" value="' + esc(p.silvicSort) + '" placeholder="ex. Buștean gater / Lemn foc / Cherestea" /></label>' +
            '<label>Volum constatat (m³)<input type="text" data-pv="silvicVolume" value="' + esc(p.silvicVolume) + '" placeholder="ex. 2,45 m³" /></label>' +
            '<label>Prejudiciu / Valoare estimată (lei)<input type="text" data-pv="silvicDamage" value="' + esc(p.silvicDamage) + '" placeholder="ex. 5.900 lei (calcul Ocol Silvic)" /></label>' +
            '<label>Regim confiscare material lemnos<select data-pv="silvicConfType"><option value="fizica"' + (p.silvicConfType !== 'valorica' ? ' selected' : '') + '>Confiscare fizică (predat custode)</option><option value="valorica"' + (p.silvicConfType === 'valorica' ? ' selected' : '') + '>Confiscare valorică (echivalent bani)</option></select></label>' +
            '<label>Proprietar sau motivele neidentificării (art. 19 alin. 10¹)<input type="text" data-pv="silvicOwner" value="' + esc(p.silvicOwner) + '" placeholder="ex. S.C. Forest S.R.L. / Neidentificat" /></label>' +
            '<label class="full">Custode / Ocol Silvic predare material lemnos<input type="text" data-pv="silvicCustodian" value="' + esc(p.silvicCustodian) + '" placeholder="ex. Ocolul Silvic Vatra Dornei — Depozit Central" /></label>' +
            '<label class="chk full"><input type="checkbox" data-pv-chk="silvicVehicleRetained"' + (p.silvicVehicleRetained ? ' checked' : '') + ' /> Dispusă măsura reținerii / confiscării mijlocului de transport</label>' +
            '<label>Temei și act pentru măsura asupra vehiculului<input data-pv="silvicVehicleBasis" value="'+esc(p.silvicVehicleBasis||'')+'"></label>'+
            '<label>Cont de venituri al bugetului de stat<input data-pv="treasuryAccount" value="'+esc(p.treasuryAccount||'')+'"></label>'+
            '<label>Cod fiscal instituție agent<input data-pv="silvicInstitutionCif" value="'+esc(p.silvicInstitutionCif||'')+'"></label>'+
          '</div></div>';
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
          '<div class="op-spec-form full"><h4>⚔️ Rubrici specifice Jandarmeria Română (IGJR / Legea 4/2008)</h4><div class="op-form-grid">' +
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
        '<h3>Identificarea persoanei</h3>' +
        '<div class="op-scan-box">' +
          '<div class="row wrap-row" style="justify-content:space-between;align-items:center;gap:8px">' +
            '<b>CI, CEI sau pașaport · citire locală</b>' +
            '<div class="row wrap-row" style="gap:6px">' +
              '<button type="button" class="mini-btn primary" id="op-cam-start">Deschide camera</button>' +
              '<label class="mini-btn op-file-btn" title="Fă o poză clară actului sau alege o imagine — extrage automat MRZ">Încarcă fotografie<input type="file" id="op-mrz-file" accept="image/*" style="display:none" /></label>' +
              '<button type="button" class="mini-btn" id="op-mrz-demo" title="Completează un exemplu fictiv MRZ pentru test">🧪 Test MRZ</button>' +
            '</div>' +
          '</div>' +
          '<div id="op-cam-box" class="op-cam-box" style="display:none">' +
            '<div class="op-cam-stage"><video id="op-cam-video" playsinline muted></video><div class="op-cam-guide"><div class="op-cam-scanline"></div><span>Aliniază cele 2–3 linii MRZ de jos aici (citește automat)</span></div></div>' +
            '<div id="op-cam-status" class="op-cam-status"></div>' +
            '<div class="row wrap-row" style="gap:8px">' +
              '<button type="button" class="mini-btn primary" id="op-cam-snap">📸 Captează acum</button>' +
              '<button type="button" class="mini-btn" id="op-cam-stop">✕ Închide camera</button>' +
              '<span class="hint" style="margin:0">Ține actul paralel cu chenarul, fără reflexii.</span>' +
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
          (p.personType === 'pf' ?
            '<label class="chk"><input type="checkbox" data-pv-chk="noCnp"'+(p.noCnp?' checked':'')+'> Nu are CNP atribuit</label>' +
            (p.noCnp ? '' : '<label>CNP <input type="text" id="pv-cnp-in" data-pv="cnp" value="'+esc(p.cnp)+'" maxlength="13" inputmode="numeric"></label>') +
            (p.noCnp || !p.cnp || !S().parseCNP(p.cnp).valid || S().parseCNP(p.cnp).resident ? '<label>Data nașterii <input data-pv="birthDate" value="'+esc(p.birthDate || '')+'" placeholder="ZZ.LL.AAAA"></label>' : '') +
            (p.minorStatus === '14to18' ? '<label class="full">Părinți sau reprezentanți legali · nume, prenume și domiciliu<input data-pv="guardian" value="'+esc(p.guardian || '')+'"></label>' : '') +
            '<label class="chk full"><input type="checkbox" data-pv-chk="travelDoc"'+(p.travelDoc?' checked':'')+'> Cetățean străin, apatrid sau român cu domiciliul în străinătate</label>' +
            (p.travelDoc ? '<label class="full">Document de trecere · serie, data eliberării și stat emitent<input data-pv="travelInfo" value="'+esc(p.travelInfo || '')+'"></label>' : '') : '') +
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
          (mdl.hasAutoBlock && !pedestrian
            ? '<label>Nr. înmatriculare auto <input type="text" data-pv="plateNo" value="' + esc(p.plateNo) + '" placeholder="ex. B 123 ABC" /></label>' +
              '<label>Marcă vehicul <input type="text" data-pv="carMake" value="' + esc(p.carMake) + '" placeholder="ex. Dacia Logan / MAN TGA" /></label>' +
              (mdl.hasSilvicBlock || nonDriver ? '' : (
                '<label>Categorie permis <input type="text" data-pv="licenseCat" value="' + esc(p.licenseCat) + '" placeholder="ex. B, BE" /></label>' +
                '<label>Serie / Nr. permis <input type="text" data-pv="licenseNo" value="' + esc(p.licenseNo) + '" /></label>'
              ))
            : '') +
          specFieldsHtml +
        '</div>' +
      '</div>';
    } else if (opState.pvStep === 3) {
      var catalog = new Map(allOffenses().map(function(o){return [o.id,o];}));
      var itemsHtml = p.items.length ? p.items.map(function (it, idx) {
        var b = offenseBounds(it, p.minorStatus);
        var half15 = reducedAmount(it,b);
        var mid = Math.round((b.min + b.max) * 50) / 100;
        var rule = catalog.get(it.offenseId);
        var notice = rule && [rule.reviewNote,rule.fieldGuide,rule.suspensionDays ? '' : rule.complementary].filter(Boolean).join(' ');
        var stepVal = (b.max - b.min) > 2000 ? 100 : ((b.max - b.min) > 300 ? 50 : 10);
        if (it.pointsMin) {
          stepVal = p.minorStatus === '14to18' ? 0.01 : Number(opState.pv.pointValue) || Number(opState.pointValue) || 216.25;
          mid = b.min + Math.floor((b.max-b.min)/stepVal/2)*stepVal;
        }
        return '<div class="op-pv-item" data-idx="' + idx + '">' +
          '<div class="op-pv-item-head">' +
            '<b>Fapta #' + (idx + 1) + ': ' + esc(it.title) + '</b>' +
            '<button type="button" class="mini-btn danger" data-del-item="' + idx + '" title="Elimină fapta">✕</button>' +
          '</div>' +
          caseInputs(rule,it,idx)+
          (notice && !rule.checked ? '<details class="op-options"><summary>Condiții și măsuri · '+esc(rule.prevArt)+'</summary><p>'+esc(notice)+'</p><a href="'+esc(rule.lawUrl)+'" target="_blank" rel="noopener">Act normativ ↗</a></details>' : '') +
          '<div class="op-form-grid" style="margin:6px 0">' +
            '<label>Act normativ <input type="text" data-it-idx="' + idx + '" data-it-k="law" value="' + esc(it.law) + '" /></label>' +
            '<label>Prevăzut de art. <input type="text" data-it-idx="' + idx + '" data-it-k="prevArt" value="' + esc(it.prevArt) + '" /></label>' +
            '<label>Sancționat de art. <input type="text" data-it-idx="' + idx + '" data-it-k="sancArt" value="' + esc(it.sancArt) + '" /></label>' +
            (it.offenseId === 'custom' ?
              '<label>Minim legal (lei)<input type="number" min="0" step="0.01" data-limit="minLei" data-item="'+idx+'" value="'+esc(it.minLei || '')+'"></label>' +
              '<label>Maxim legal (lei)<input type="number" min="0" step="0.01" data-limit="maxLei" data-item="'+idx+'" value="'+esc(it.maxLei || '')+'"></label>' +
              '<label class="chk"><input type="checkbox" data-limit="halfIn15Days" data-item="'+idx+'"'+(it.halfIn15Days?' checked':'')+'> Plată redusă confirmată în actul aplicabil</label>' : '') +
            '<label>Sancțiune aplicată' +
              '<select data-it-idx="' + idx + '" data-it-k="mode">' +
                '<option value="amenda"' + (it.mode === 'amenda' ? ' selected' : '') + '>Amendă contravențională</option>' +
                (it.noWarning || (rule && rule.noWarning) ? '<option disabled>Avertisment exclus de lege</option>' : '<option value="avertisment"' + (it.mode === 'avertisment' ? ' selected' : '') + '>Avertisment</option>') +
              '</select>' +
            '</label>' +
          '</div>' +
          (it.mode === 'amenda' && !b.max ? '<p class="hint">Introdu limitele legale înainte de calcul.</p>' : it.mode === 'amenda'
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
                  (half15 > 0 ? ('<span class="op-half-pill">' + (halfApplied(it) ? '½ din suma aplicată' : 'Plată redusă') + ' · <b>' + half15 + ' lei</b></span>') : '') +
                '</div>' +
              '</div>'
            : '<div class="op-alert ok">✓ Sancțiune: <b>AVERTISMENT</b> (fără sumă de plată).</div>') +
          '<label class="full" style="display:grid;gap:4px;margin-top:6px;font-size:12px;font-weight:700">Descrierea concretă a faptei (apare exact în PV)' +
            '<textarea rows="3" data-it-idx="' + idx + '" data-it-k="desc">' + esc(it.desc) + '</textarea>' +
          '</label>' +
        '</div>';
      }).join('') : '<p class="hint">Nu ai adăugat încă nicio faptă. Alege o faptă din lista de mai jos (sau din fila „Legislație”) — poți adăuga mai multe <b>fapte distincte</b> pentru concurs de contravenții.</p>';

      var addedIds = {};
      p.items.forEach(function (it) { if (it.offenseId && it.offenseId !== 'custom') addedIds[it.offenseId] = true; });

      body = '<div class="op-wiz-card">' +
        '<h3>Fapte și sancțiuni</h3>' +
        (p.items.some(function(it){return it.pointsMin;}) ? '<label>Valoare punct-amendă la data faptei (lei)<input type="number" step="0.01" min="0.01" data-pv="pointValue" placeholder="'+esc(opState.pointValue)+' estimativ" value="'+esc(p.pointValue || '')+'"></label>' : '') +
        '<div class="op-form-grid" style="margin-bottom:10px">' +
          '<label>Data săvârșirii faptei <input type="text" data-pv="actDate" value="' + esc(p.actDate) + '" /></label>' +
          '<label>Ora săvârșirii <input type="text" data-pv="actTime" value="' + esc(p.actTime) + '" /></label>' +
          '<label class="full">Locul săvârșirii faptei <input type="text" data-pv="actPlace" value="' + esc(p.actPlace) + '" placeholder="ex. P.T.F. Nădlac II / DN 7 km 542 / str. ..." /></label>' +
        '</div>' +
        '<div class="row wrap-row" style="gap:8px;margin-bottom:10px">' +
          '<select id="pv-quick-add-sel" class="grow" style="min-height:38px;border-radius:10px;border:1px solid var(--border);background:var(--bg-input);color:var(--text-main);padding:0 10px">' +
            '<option value="">Adaugă din catalog…</option>' +
            allOffenses().filter(function (o) { return !o.isCrimeAlert && !o.isGuideNote; }).map(function (o) {
              var used = !!addedIds[o.id];
              return '<option value="' + o.id + '"' + '>' + (used ? 'Deja inclusă · ' : '') + esc(o.law + ' · ' + o.title) + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" class="mini-btn" id="pv-add-custom">+ Faptă liberă</button>' +
        '</div>' +
        itemsHtml +
        (caseState(p).warning ? '<div class="pv-advice">Avertisment · fără amendă de plată</div>' : '<div class="op-tot-bar">' +
          '<div><span>Total amendă' + (p.items.length > 1 ? ' (concurs ' + p.items.length + ' fapte)' : '') + '</span><b>' + tot.totalFine + ' lei</b></div>' +
          '<div><span>Plată redusă în 15 zile</span><b>' + (tot.totalHalf15 ? tot.totalHalf15 + ' lei' : 'Verifică regimul') + '</b></div>' +
          (tot.totalPenalPts ? ('<div><span>Puncte penalizare</span><b>' + tot.totalPenalPts + ' pct.</b></div>') : '') +
        '</div>') +
      '</div>';
    } else if (opState.pvStep === 4) {
      var nullErrs = reviewPv(), c = caseState(p);
      body = '<div class="op-wiz-card">' +
        '<h3>Semnare și mențiuni</h3>' + caseMeasures(p) +
        '<label>Semnarea procesului-verbal<select id="pv-sign-mode">' +
          ['Prezent și semnează','refuză să semneze','nu este de față','nu poate lua la cunoștință / semna'].map(function(r,i){
            return '<option value="' + i + '"' + ((i ? p.absentOrRefuses && p.absentReason === r : !p.absentOrRefuses) ? ' selected' : '') + '>' + esc(r) + '</option>';
          }).join('') + '</select></label>' +
        '<div class="pv-advice">' + esc(caseAdvice(p)) + '</div>' +
        '<div class="op-chk-stack">' +
          (p.absentOrRefuses
            ? '<div class="op-cond-box">' +
              (!c.absent && p.model!=='silvic' ? '<label class="chk"><input type="checkbox" data-pv-chk="recorded"' + (c.recorded?' checked':'') + '> Refuzul sau imposibilitatea de a semna apare pe înregistrarea audio-video a instituției</label>' : '') +
              (p.model==='rutiera' && c.absent ? '<label class="chk"><input type="checkbox" data-pv-chk="technicalRecord" '+(p.technicalRecord?'checked':'')+'> Constatare cu mijloc tehnic, conducător identificat · art. 109 alin. (2)–(3)</label>'+
                (p.technicalRecord?'<label>Înregistrarea, mijlocul și cum a fost identificat conducătorul<input data-pv="technicalRef" value="'+esc(p.technicalRef||'')+'"></label>':''):'')+
              (c.recorded || (p.model==='rutiera' && c.absent && p.technicalRecord) ? '' : '<div class="op-form-grid">' +
                  '<label class="chk" style="align-self:end"><input type="checkbox" data-pv-chk="hasWitness"' + (p.hasWitness ? ' checked' : '') + ' /> Există martor asistent (altul decât agentul)</label>' +
                '</div>' +
                (p.hasWitness
                  ? '<div class="op-form-grid" style="margin-top:6px">' +
                      '<label class="full">Nume și prenume martor <input type="text" data-pv="witName" value="' + esc(p.witName) + '" /></label>' +
                      '<label>Domiciliu localitate <input type="text" data-pv="witCity" value="' + esc(p.witCity) + '" /></label>' +
                      '<label>Str. / Nr. / Bl. <input type="text" data-pv="witStr" value="' + esc(p.witStr) + '" /></label>' +
                      '<label>Județ <input type="text" data-pv="witCounty" value="' + esc(p.witCounty) + '" /></label>' +
                      '<label>Tip act martor<input data-pv="witIdType" value="'+esc(p.witIdType || '')+'"></label>' +
                      '<label>Seria actului<input data-pv="witIdSeries" value="'+esc(p.witIdSeries || '')+'"></label>' +
                      '<label>Numărul actului<input data-pv="witIdNr" value="'+esc(p.witIdNr || '')+'"></label>' +
                      '<label>CNP martor <input type="text" data-pv="witCnp" value="' + esc(p.witCnp) + '" maxlength="13" /></label>' +
                    '</div>'
                  : '<label style="display:grid;gap:4px;margin-top:6px;font-size:12px;font-weight:700">Motivul obiectiv pentru care nu a fost de față niciun martor (obligatoriu art. 19!)' +
                      '<input type="text" data-pv="noWitnessReason" value="' + esc(p.noWitnessReason) + '" placeholder="ex. ora înaintată și lipsa altor persoane în zonă / persoanele prezente au refuzat calitatea de martor" />' +
                    '</label>')
              ) + '</div>'
            : '') +
          (c.absent ? '' :
            '<label>Primirea copiei<select data-pv="receiptMode">' +
            [['','Alege situația'],['received','Primește copia'],['refused','Refuză primirea'],['video','Refuză primirea · înregistrare audio-video a instituției']].filter(row=>p.model!=='silvic'||row[0]!=='video').map(function(row){
              return '<option value="'+row[0]+'"'+(p.receiptMode===row[0]?' selected':'')+'>'+row[1]+'</option>';
            }).join('')+'</select></label>' +
            '<label class="chk"><input type="checkbox" data-pv-chk="hasObjections"' + (p.hasObjections ? ' checked' : '') + '> Formulează obiecțiuni</label>' +
            (p.hasObjections ? '<label>Obiecțiuni<textarea rows="2" data-pv="objections">' + esc(p.objections) + '</textarea></label>' : '')) +
          '<label class="chk"><input type="checkbox" data-pv-chk="hasTranslator"' + (p.hasTranslator ? ' checked' : '') + ' /> A fost prezent traducător / interpret (cetățean străin)</label>' +
          (p.hasTranslator
            ? '<div class="op-cond-box op-form-grid">' +
                '<label>Nume și prenume traducător <input type="text" data-pv="transName" value="' + esc(p.transName) + '" /></label>' +
                '<label>Localitate / Stradă / Nr. <input type="text" data-pv="transCity" value="' + esc(p.transCity) + '" /></label>' +
              '</div>'
            : '') +

          (c.fine ? (tot.totalHalf15 ? '<label class="chk"><input type="checkbox" data-pv-chk="commitHalf15"' + (p.commitHalf15 ? ' checked' : '') + ' /> Include plata redusă în 15 zile (cont trezorerie & termen)</label>'  : '') +
          '<div class="op-cond-box op-form-grid">' +
            (p.model==='silvic' ? '<p class="full">Contul de venituri și codul fiscal se completează la pasul 2.</p>' : '<label class="full">Cont Trezorerie / CEC <input type="text" data-pv="treasuryAccount" value="' + esc(p.treasuryAccount) + '" /></label>') +
            '<label>Unitate depunere copie chitanță <input type="text" data-pv="receiptSubmitUnit" value="' + esc(p.receiptSubmitUnit) + '" /></label>' +
            (tot.totalHalf15 && p.commitHalf15 ? '<label>Reper de plată · 15 zile, verifică termenul aplicabil <input data-pv="paymentReminder" value="'+esc(p.paymentReminder||'')+'" placeholder="După comunicare" /></label>':'')+
            '<label>Termen pentru dovadă, dacă se cere <input type="text" data-pv="receiptSubmitDate" value="' + esc(p.receiptSubmitDate) + '" /></label>' +
          '</div>' +

          '<label class="chk"><input type="checkbox" data-pv-chk="paidOnSpot"' + (p.paidOnSpot ? ' checked' : '') + ' /> Contravenientul achită pe loc (chitanță)</label>' +
          (p.paidOnSpot
            ? '<div class="op-cond-box op-form-grid"><label>Seria chitanță <input type="text" data-pv="receiptSeries" value="' + esc(p.receiptSeries) + '" /></label><label>Număr chitanță <input type="text" data-pv="receiptNumber" value="' + esc(p.receiptNumber) + '" /></label></div>'
            : '') +

          '' : '') +
          (p.items.some(function(it){return it.offenseId==='isu-fara-autorizatie' && it.mode==='avertisment';}) ? '<label class="chk"><input type="checkbox" data-pv-chk="fireException"'+(p.fireException?' checked':'')+'> Funcționare fără autorizație cu măsuri integral realizate și funcționale · art. 47 alin. (8)</label>' : '') +
          '<label class="chk"><input type="checkbox" data-pv-chk="hasComplementary"' + (p.hasComplementary ? ' checked' : '') + ' /> Măsuri complementare / Reținere documente (Permis / Certificat / Interzicere)</label>' +
          (p.hasComplementary
            ? '<div class="op-cond-box op-form-grid">' +
                '<label>Temei art. <input type="text" data-pv="compArt" value="' + esc(p.compArt) + '" /></label>' +
                '<label>Act normativ <input type="text" data-pv="compLaw" value="' + esc(p.compLaw) + '" /></label>' +
                '<label class="full">Măsura complementară dispusă <input type="text" data-pv="compMeasures" value="' + esc(p.compMeasures) + '" /></label>' +
                '<label class="full">Motiv (întrucât…) <input type="text" data-pv="compReason" value="' + esc(p.compReason) + '" /></label>' +
                (mdl.hasDovadaInlocuitoare
                  ? '<label>Dovadă înlocuitoare <select data-pv="dovadaMode"><option value="">Verifică regimul…</option><option value="cu15"' + (p.dovadaMode === 'cu15' ? ' selected' : '') + '>CU drept de circulație 15 zile</option><option value="fara"' + (p.dovadaMode === 'fara' ? ' selected' : '') + '>FĂRĂ drept de circulație</option></select></label>' +
                    '<label>Seria dovadă <input type="text" data-pv="dovadaSeries" value="' + esc(p.dovadaSeries) + '" placeholder="ex. DR" /></label>' +
                    '<label>Număr dovadă <input type="text" data-pv="dovadaNumber" value="' + esc(p.dovadaNumber) + '" placeholder="ex. 0123456" /></label>'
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
      var nullErrs5 = reviewPv();
      body = '<div class="op-wiz-card">' +
        '<h3>Exemplare</h3>' +
        (!opState.pvBlankMode && nullErrs5.length
          ? '<details class="op-options"><summary>De verificat · ' + nullErrs5.length + '</summary>' + nullErrs5.map(function(e){
            return '<button class="pv-fix" data-pv-step="'+e.step+'" data-focus="'+esc(e.target)+'">'+steps[e.step-1][1]+' · '+esc(e.message)+' ↗</button>';
          }).join('') + '</details>'
          : '') +
        '<details class="op-options"><summary>Tipărire, salvare și copiere</summary><div class="op-p5-toolbar">' +
          '<button type="button" class="mini-btn primary" id="pv-print-clean" title="Tipărește curat pe 3 pagini A4, fără etichete roșii sau benzi de ghidaj">Tipărește toate exemplarele</button>' +
          '<button type="button" class="mini-btn" id="pv-print-marked" title="Tipărește CU marcajele roșii de completare și instrucțiunile de predare pe fiecare exemplar">Tipărește cu indicații</button>' +
          '<button type="button" class="mini-btn' + (opState.showMarkers && !opState.pvBlankMode ? ' primary' : '') + '" id="pv-toggle-markers" title="Afișează sau ascunde pe PV ce lipsește (cu roșu) și ce exemplar predai/păstrezi">' + (opState.showMarkers ? '🖍️ Markere roșii: ON' : '🖍️ Markere roșii: OFF') + '</button>' +
          '<button type="button" class="mini-btn' + (opState.pvBlankMode ? ' primary' : '') + '" id="pv-toggle-blank">' + (opState.pvBlankMode ? '✓ Mod completat' : '⬜ Mod alb (necompletat)') + '</button>' +
          '<button type="button" class="mini-btn" id="pv-save-draft" title="Salvează în Ciorne și istoric">Salvează ciorna local</button>' +
          '<button type="button" class="mini-btn" id="pv-log-activity" title="Adaugă în statistica Activitatea mea (anonimizat, fără nume/CNP)">📊 Înregistrează activitate</button>' +
          '<button type="button" class="mini-btn" id="pv-copy-txt">Copiază exemplarul</button>' +
        '</div></details>' +
        '<details class="op-options"><summary>Circuit orientativ · confirmă cu unitatea</summary><div class="op-handover-grid">' +
          '<div class="op-ho-box"><h4>👤 Ce înmânezi CONTRAVENIENTULUI</h4><ul>' + mdl.handoverOffender.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
          '<div class="op-ho-box"><h4>🛡️ Ce păstrezi la AGENT / UNITATE</h4><ul>' + mdl.handoverAgent.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
        '</div></details>' +
        (p.model === 'igpf' ? '<a id="official-copy" target="_blank" rel="noopener" href="PV%20Contraventie.pdf">Consultă scanul oficial IGPF ↗</a>' : '') +
        '<div class="quick-links" id="pv-copies">' + [1,2,3].map(function(i){return '<button class="mini-btn" type="button" data-copy="'+i+'">Exemplarul '+i+'</button>';}).join('') + '</div>' +
        '<div id="copy-checks"></div>' +
        '<div class="pv-advice" id="copy-advice"></div><p class="hint">Simulare pentru verificare. Compară cu formularul aprobat înainte de utilizare.</p><div class="pv-preview-wrap" id="pv-preview-wrap">' + buildAllExemplarsHtml(opState.pvBlankMode, opState.showMarkers) + '</div>' +
      '</div>';
    }

    var footerNav = '<div class="pv-controls">' +
      '<button type="button" class="mini-btn" id="pv-prev-step"' + (opState.pvStep <= 1 ? ' disabled' : '') + '>← ' + (steps[opState.pvStep-2] || [0,'Înapoi'])[1] + '</button>' +
      (opState.pvStep < 5 ? '<button type="button" class="mini-btn" id="pv-save-draft" title="Salvează datele pe acest dispozitiv">Salvează</button>' : '') +
      '<button type="button" class="mini-btn" id="pv-top" title="Înapoi sus" aria-label="Înapoi la pașii procesului-verbal">↑</button>'+
      '<button type="button" class="mini-btn primary" id="pv-next-step"' + (opState.pvStep >= 5 ? ' style="display:none"' : '') + '>' + (steps[opState.pvStep] || [0,'Final'])[1] + ' →</button>' +
    '</div>';

    if (opState.pvStep === 4 && nullErrs.length) body += '<p class="hint">La pasul Exemplare poți reveni direct la datele lipsă.</p>';
    return nav + body + footerNav + '</div></div>';
  }

  /* ---------- Sub-fila 3: Ghid & Proceduri (>100% stil JAC: 12 Capitole, 12 Checklist-uri complexe, 20 Quiz) ---------- */
  function renderProcTab() {
    var gd = G();
    var chapters = gd.CHAPTERS && gd.CHAPTERS.length ? gd.CHAPTERS : [];
    var checklists = gd.CHECKLISTS && gd.CHECKLISTS.length ? gd.CHECKLISTS : [];
    var quizAll = gd.QUIZ && gd.QUIZ.length ? gd.QUIZ : [];
    const inBranch=ch=>!ch.branch||ch.branch.includes('all')||ch.branch.some(b=>allowed('branches',b)&&(opState.branch==='all'||opState.branch===b));
    chapters=chapters.filter(inBranch);
    checklists=checklists.filter(inBranch);
    var mode = opState.procMode || 'guides';

    var modeBar =
      '<div class="op-inner-seg">' +
        '<div class="seg" id="op-proc-seg">' +
          '<button type="button" class="' + (mode === 'guides' ? 'on' : '') + '" data-proc-mode="guides">Ghiduri (' + chapters.length + ')</button>' +
          '<button type="button" class="' + (mode === 'checklist' ? 'on' : '') + '" data-proc-mode="checklist">Liste (' + checklists.length + ')</button>' +
          '<button type="button" class="' + (mode === 'quiz' ? 'on' : '') + '" data-proc-mode="quiz">Test (' + quizAll.length + ')</button>' +
        '</div>' +
      '</div>';

    if (mode === 'guides') {
      var gq = (opState.guideQuery || '').trim();
      var sisGuide = window.PTSis?.shortcut(opState.branch,gq)||'';
      var filtered = chapters.filter(function (ch) {
        if (opState.guideCat !== 'all' && ch.cat !== opState.guideCat) return false;
        if (opState.branch !== 'all' && ch.branch && ch.branch.indexOf('all') < 0 && ch.branch.indexOf(opState.branch) < 0) return false;
        if (gq) {
          var hay = [ch.title, ch.legalRef, ch.summary, (ch.rules || []).join(' '), ch.script || '', ch.pitfalls || ''].join(' ');
          if (!matchLawText(hay, gq)) return false;
        }
        return true;
      });
      const catBar='<select id="guide-domain" aria-label="Domeniul procedurii">'+(gd.GUIDE_CATS||[]).map(c=>{
        const count=c.id==='all'?chapters.length:chapters.filter(ch=>ch.cat===c.id).length;
        if(!count)return '';
        return '<option value="'+esc(c.id)+'"'+(opState.guideCat===c.id?' selected':'')+'>'+esc(c.name)+' ('+count+')</option>';
      }).join('')+'</select>';
      var cardsHtml = filtered.length ? filtered.map(function (ch, idx) {
        var isOpen = opState.openGuideId ? (opState.openGuideId === ch.id) : filtered.length===1;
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
        return '<details name="operative-guide" id="op-guide-' + esc(ch.id) + '" class="op-proc-card op-guide-card"' + (isOpen ? ' open' : '') + '>' +
          '<summary><span><b>' + highlightText(ch.title, gq) + '</b></span><small>' + esc(ch.legalRef) + '</small></summary>' +
          '<p class="hint">Material de instruire. Verificarea legislativă este parțială.</p>' +
          '<p class="op-guide-sum">' + highlightText(ch.summary, gq) + '</p>' +
          '<ol class="op-guide-pts">' +
            (ch.rules || []).map(function (pt) { return '<li>' + highlightText(pt, gq) + '</li>'; }).join('') +
          '</ol>' +
          tblHtml +
          (ch.script ? ('<div class="op-g-script"><b>🎙️ Formulă recomandată în teren / redactare PV:</b><br>' + esc(ch.script) + '</div>') : '') +
          (ch.pitfalls ? ('<div class="op-alert warn" style="margin-top:6px">⚠️ <b>Capcane de instanță / greșeli de evitat:</b> ' + esc(ch.pitfalls) + '</div>') : '') +
          (actBtns ? ('<div class="row wrap-row" style="gap:6px;margin-top:8px">' + actBtns + '</div>') : '') +
        '</details>';
      }).join('') : '<div class="op-wiz-card"><p class="hint" style="margin:0">Niciun capitol nu corespunde filtrului curent.</p><button type="button" class="mini-btn primary" id="op-g-reset">↻ Arată toate cele ' + chapters.length + ' capitole</button></div>';

      return modeBar +
        '<div class="guide-filter"><input type="search" aria-label="Caută în ghiduri" id="op-g-search" value="'+esc(gq)+'" placeholder="Caută în ghiduri, de exemplu SUMAL…" />'+catBar+'</div>'+
        sisGuide + '<div class="op-proc-list" style="margin-top:8px">' + (sisGuide&&gq&&!filtered.length?'':cardsHtml) + '</div>';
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
      if(!wrongCnt && opState.quizWrongOnly){opState.quizWrongOnly=false;return renderProcTab();}
      const qi=Math.min(opState.quizIndex||0,Math.max(0,qFiltered.length-1));
      const qCatBar='<div class="quiz-nav"><select id="quiz-domain" aria-label="Domeniul testului">'+qCats.map(c=>{
        const count=c.id==='all'?quizAll.length:quizAll.filter(q=>q.cat===c.id).length;
        if(!count)return '';
        return '<option value="'+esc(c.id)+'"'+(opState.quizCat===c.id?' selected':'')+'>'+esc(c.id==='all'?'Toate':c.name)+' ('+count+')</option>';
      }).join('')+'</select>'+
      (qFiltered.length?'<div class="quiz-pages" data-index="'+qi+'"><button class="mini-btn" id="quiz-prev" aria-label="Întrebarea anterioară" '+(qi===0?'disabled':'')+'>‹</button>'+
      '<span aria-live="polite">'+(qi+1)+' din '+qFiltered.length+'</span><button class="mini-btn" id="quiz-next" aria-label="Întrebarea următoare" '+(qi===qFiltered.length-1?'disabled':'')+'>›</button></div>':'')+'</div>';
      return modeBar +
        '<div class="op-wiz-card">' +
          '<div class="row wrap-row" style="justify-content:space-between;align-items:center;gap:8px">' +
            '<div><h3 style="margin:0">Test de pregătire</h3><p class="hint" style="margin:2px 0 0">Testează pragurile critice din OG 2/2001, Cod Rutier, Penal/OPP, Silvic SUMAL 2.0, Arme/Explozivi și Frontieră/ISU.</p></div>' +
            '<div class="row wrap-row" style="gap:6px;align-items:center">' +
              '<span class="op-offline-pill">Scor: <b>' + correctCnt + ' / ' + quizAll.length + '</b>' + (answered ? (' · ' + pct + '% din ' + answered) : '') + '</span>' +
              (wrongCnt ? ('<button type="button" class="mini-btn' + (opState.quizWrongOnly ? ' primary' : '') + '" id="op-quiz-wrong">Doar greșite (' + wrongCnt + ')</button>') : '') +
              '<button type="button" class="mini-btn" id="op-quiz-reset">↻ Reia</button>' +
            '</div>' +
          '</div>' +
          qCatBar +
          '<div class="op-quiz-list">' +
            (qFiltered.length ? qFiltered.slice(qi,qi+1).map(function (q) {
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
      '<div class="op-guide-intro"><b>Liste de control (' + chkList.length + ' proceduri)</b> — bifează pașii pe măsură ce îi parcurgi (starea se păstrează local); pașii marcați <span class="op-crit-pill">CRITIC</span> sunt esențiali împotriva nulității sau a erorilor procedurale.</div>' +
      '<div class="op-proc-list">' +
        chkList.map(function (pr, idx) {
          var steps = pr.steps || [];
          var doneCnt = 0;
          steps.forEach(function (st, si) { if (opState.chkDone[pr.id + ':' + si]) doneCnt++; });
          var pct = steps.length ? Math.round((doneCnt / steps.length) * 100) : 0;
          return '<details id="cl-'+esc(pr.id)+'" class="op-proc-card op-chk-card"' + (opState.selectedCase===pr.id?' open':'') + '>' +
            '<summary>' +
              '<span><b>' + esc(pr.title) + '</b></span>' +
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
              (pr.pvModel ? ('<button type="button" class="mini-btn primary" data-chk-pv="' + esc(pr.pvModel) + '">Întocmește PV (' + esc(pr.pvModel.toUpperCase()) + ')</button>') : '') +
              '<button type="button" class="mini-btn" data-chk-reset="'+esc(pr.id)+'"'+(doneCnt?'':' hidden')+'>Resetează bifările</button>' +
            '</div>' +
          '</details>';
        }).join('') +
      '</div>';
  }

  /* ---------- Sub-fila 4: Hub Verificări (4 unelte OFFLINE + 26 Portaluri Oficiale inclusiv SUMAL 2.0) ---------- */
  function renderVerifyTab() {
    var vq = (opState.verQuery || '').trim();
    var allV = D().VERIFIERS || [];
    var filteredV = vq
      ? allV.filter(function (v) { return matchLawText([v.name, v.desc, v.cat, v.url].join(' '), vq); })
      : allV;
    var cats = {};
    filteredV.forEach(function (v) { (cats[v.cat] = cats[v.cat] || []).push(v); });
    var portalsHtml = Object.keys(cats).length ? Object.keys(cats).map(function (cat) {
      return '<div class="op-ver-cat"><h4>' + esc(cat) + '</h4><div class="op-ver-grid">' +
        cats[cat].map(function (v) {
          return '<a class="op-ver-card" href="' + esc(v.url) + '" target="_blank" rel="noopener">' +
            '<span class="op-ver-ico">' + v.icon + '</span>' +
            '<div><b>' + highlightText(v.name, vq) + '&nbsp;↗</b><small>' + highlightText(v.desc, vq) + '</small></div>' +
          '</a>';
        }).join('') +
      '</div></div>';
    }).join('') : '<div class="op-wiz-card"><p class="hint" style="margin:0">Niciun portal găsit pentru „' + esc(vq) + '”.</p></div>';

    return '<div class="verify-pick" role="group" aria-label="Instrument">'+['CNP','VIN','Viteză','MRZ','Portaluri'].map((name,i)=>'<button type="button" data-tool="'+i+'">'+name+'</button>').join('')+'</div><div class="op-verify-offline">' +
      '<p class="hint">Verificarea locală funcționează și fără internet.</p>' +
      '<div class="op-ver-tools">' +
        '<div class="op-vtool">' +
          '<label><b>Cod numeric personal</b></label>' +
          '<div class="row" style="gap:6px"><input type="text" id="v-cnp-in" maxlength="13" inputmode="numeric" placeholder="13 cifre CNP…" class="grow" /><button type="button" class="mini-btn primary" id="v-cnp-go">Verifică</button></div>' +
          '<div id="v-cnp-out" class="op-vtool-out"></div>' +
        '</div>' +
        '<div class="op-vtool">' +
          '<label><b>Serie de șasiu · 17 caractere</b></label>' +
          '<div class="row" style="gap:6px"><input type="text" id="v-vin-in" maxlength="17" placeholder="ex. UU15SD..." class="grow" style="text-transform:uppercase" /><button type="button" class="mini-btn primary" id="v-vin-go">Verifică</button></div>' +
          '<div id="v-vin-out" class="op-vtool-out"></div>' +
        '</div>' +
        '<div class="op-vtool">' +
          '<label><b>Viteză și amendă rutieră</b></label>' +
          '<div class="row wrap-row" style="gap:6px">' +
            '<label>Limită (km/h) <input type="number" id="v-spd-lim" value="50" min="10" max="130" style="width:82px" title="Limită sector (km/h)" placeholder="Lim." /></label>' +
            '<label>Măsurată (km/h) <input type="number" id="v-spd-val" value="105" min="10" max="300" style="width:90px" title="Viteză radar (km/h)" placeholder="Radar" /></label>' +
            '<button type="button" class="mini-btn primary" id="v-spd-go">Calculează</button>' +
          '</div>' +
          '<div id="v-spd-out" class="op-vtool-out"></div>' +
        '</div>' +
        '<div class="op-vtool full">' +
          '<label><b>Date din actul de identitate sau pașaport</b></label>' +
          '<textarea id="v-mrz-in" rows="2" placeholder="Lipește 2–3 linii MRZ sau încarcă o poză cu actul pentru extragere automată…"></textarea>' +
          '<div class="row wrap-row" style="gap:6px;margin-top:6px"><button type="button" class="mini-btn primary" id="v-mrz-go">Verifică MRZ</button><label class="mini-btn op-file-btn">🖼️ Scanează poză act<input type="file" id="v-mrz-file" accept="image/*" style="display:none" /></label><button type="button" class="mini-btn" id="v-mrz-send-pv">→ Trimite datele direct în Completare PV</button></div>' +
          '<div id="v-mrz-out" class="op-vtool-out"></div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="op-verify-online">' +
      '<div class="row wrap-row" style="justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">' +
        '<h3 style="margin:0">🌐 Portaluri Oficiale de Verificare (' + allV.length + ' surse oficiale — SUMAL 2.0, RAR, AIDA, Poliție, PRADO, Justiție)</h3>' +
      '</div>' +
      '<div class="op-search-bar" style="margin-bottom:10px">' +
        '<input type="search" id="v-portal-search" value="' + esc(vq) + '" placeholder="🔎 Filtrează portalurile (ex. SUMAL, lemn, RAR, ITP, RCA, rovinietă, furate, Interpol, PRADO, ANAF, Just)…" />' +
      '</div>' +
      '<div class="portal-list">'+portalsHtml+'</div>' +
    '</div>';
  }

  /* ---------- Sub-fila 5: Acces & Statut ---------- */
  function renderAccessTab(acc) {
    return '<div class="op-wiz-card">' +
      '<h3>Acces Operativ</h3>' +
      '<div class="op-alert ok">✓ <b>Acces activ și salvat offline pe acest dispozitiv</b><br>Metodă: ' + esc(acc.method === 'supabase' ? 'Cont aprobat manual' : 'Cod de acces verificat') + ' · ' + esc(acc.label || '') + '<br>Ultima actualizare bază legislativă offline: <b>' + esc(D().UPDATED_AT) + '</b></div>' +
      '<p class="hint">Legislația României (<code>legislatie.just.ro</code>) nu oferă un API public automat pentru browsere; baza offline din aplicație este actualizată periodic și include link direct către textul consolidat oficial la fiecare articol pentru verificare live.</p>' +
      '<p class="hint"><b>Confidențialitate & GDPR:</b> Datele personale ale contravenienților introduse în Completare PV se salvează automat în ciorne locale, inclusiv după închiderea browserului. Șterge documentele când nu mai sunt necesare.</p>' +
      '<div class="row wrap-row" style="gap:8px;margin-top:10px">' +
        '<button type="button" class="mini-btn danger" id="op-revoke-local">🔒 Dezactivează Modul Operativ pe acest dispozitiv</button>' +
      '</div>' +
    '</div>';
  }

  /* ---------- Event Binding ---------- */
  function bindOperativeEvents(host) {
    var instruments = host.querySelector('.pv-more'), menu = host.querySelector('.pv-context details');
    if(menu)menu.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus();}});
    if (instruments && menu) {
      instruments.querySelectorAll('button').forEach(function(button){menu.append(button);});
      instruments.remove();
    }
    var quickAdd = $('pv-quick-add-sel');
    if(quickAdd){
      var find = document.createElement('input');
      find.type = 'search'; find.placeholder = 'Caută faptă, act sau articol';
      find.setAttribute('aria-label',find.placeholder);
      var options = Array.from(quickAdd.options).slice(1);
      var catalog = new Map(allOffenses().map(function(o){return [o.id,o];}));
      const hint=document.createElement('p');
      hint.className='pt-offline-note';hint.setAttribute('role','status');
      find.oninput = function(){
        const query=find.value.trim();
        const matches=options.map(opt=>{
          const o=catalog.get(opt.value);
          return {opt,score:query?OperativeLaws.offenseScore(o,query):1,
            other:opState.branch!=='all'&&!o.branch.includes(opState.branch)};
        }).filter(row=>row.score>0).sort((a,b)=>b.score-a.score);
        const first=matches.filter(r=>!r.other).map(r=>r.opt);
        const other=matches.filter(r=>r.other).map(r=>r.opt);
        const placeholder=quickAdd.options[0];
        placeholder.textContent=matches.length?'Adaugă din catalog · '+matches.length:'Niciun rezultat';
        quickAdd.replaceChildren(placeholder,...first);
        if(other.length){
          const group=document.createElement('optgroup');group.label='Alte competențe · verifică atribuțiile';
          group.append(...other);quickAdd.append(group);
        }
        quickAdd.selectedIndex=0;
        hint.hidden=!query||!other.length;
        hint.textContent=first.length?'Primele '+first.length+' rezultate vizează structura selectată. Urmează alte competențe.':'Nicio fișă pentru structura selectată. Sunt afișate alte competențe.';
      };
      quickAdd.before(find,hint);find.oninput();
    }
    var signMode = $('pv-sign-mode');
    if(signMode) signMode.onchange = function(){
      var p = opState.pv;
      p.absentOrRefuses = signMode.value !== '0';
      p.presentAndSigns = !p.absentOrRefuses;
      p.absentReason = p.absentOrRefuses ? signMode.selectedOptions[0].textContent : '';
      p.recorded = false; p.technicalRecord=false; p.hasWitness=false;
      p.receiptMode = '';
      renderOperative();
    };
    host.querySelectorAll('[data-preview-form]').forEach(b=>b.onclick=()=>{
      const tpl=OperativeLaws.TIPIZATE.find(t=>t.id===b.dataset.previewForm);
      if(!tpl)return;
      const p=makeFreshPv();
      p.model=tpl.pvModel;p.series=D().PV_MODELS[p.model]?.defaultSeries||'';
      inspectForm(host,p,tpl);
    });
    $('op-structure').onclick=async()=>{
      const rows=visibleBranches();
      const pick=await uiChoice('Structura filtrează legislația și procedurile. Documentele începute rămân neschimbate.',rows.map(b=>(opState.branch===b.id?'✓ ':'')+b.name+' · '+allOffenses().filter(o=>b.id==='all'||o.branch?.includes(b.id)).length+' fișe').concat('Anulează'));
      if(!rows[pick] || !isVerified())return;
      Object.assign(opState,{branch:rows[pick].id,catFilter:'all',actFilter:'all',query:'',guideQuery:'',guideCat:'all',favOnly:false});
      if(!hasPvWorkInProgress() && !opState.pv.modelLocked)freshDocument();
      if(!['leg','proc'].includes(opState.subtab))opState.subtab='leg';
      opState.selectedCase=null;opState.openGuideId=null;
      renderOperative();
    };
    $('op-help').onclick=()=>startTour(host);
    if($('pv-switch'))$('pv-switch').onclick=chooseDocument;
    host.querySelectorAll('.op-subtabs [data-st]').forEach(function (b) {
      b.onclick = function () {
        stopCamera();
        var nextSt = b.dataset.st;
        if (nextSt !== opState.subtab || nextSt === 'pv') {
          opState.subtab = nextSt;
          if (nextSt === 'pv') opState.pvView = 'wizard';
        }
        renderOperative();
      };
    });

    var pvFloat = $('op-pv-float-bar');
    if (pvFloat) pvFloat.onclick = function () { opState.subtab = 'pv'; opState.pvView = 'wizard'; saveUiSess(); renderOperative(); };
    var hubAct = $('op-hub-activity');
    if (hubAct) hubAct.onclick = function () { opState.subtab = 'pv'; opState.pvView = 'activity'; saveUiSess(); renderOperative(); };
    host.querySelectorAll('[data-hub-cat]').forEach(function (b) {
      b.onclick = function () {
        var c = b.dataset.hubCat;
        if (c === 'special') {
          var booksBtn = host.querySelector('.law-nav [data-law-view="books"]');
          if (booksBtn) { booksBtn.click(); return; }
        }
        opState.catFilter = c;
        opState.actFilter = 'all';
        saveUiSess();
        renderOperative();
      };
    });
    host.querySelectorAll('[data-rut-cls]').forEach(function (b) {
      b.onclick = function () {
        var idx = Number(b.dataset.rutCls);
        opState._rutCls = idx;
        var clsDef = [['I', 2, 3], ['II', 4, 5], ['III', 6, 8], ['IV', 9, 20], ['V', 21, 100]];
        var cur = clsDef[idx] || clsDef[2];
        var pv = Number(opState.pv.pointValue) || Number(opState.pointValue) || 216.25;
        var fmt = function (n) { return Number(n).toLocaleString('ro-RO', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
        host.querySelectorAll('[data-rut-cls]').forEach(function (x) { x.classList.toggle('on', x === b); });
        var pEl = $('rc-pts'), rEl = $('rc-range'), hEl = $('rc-half');
        if (pEl) pEl.textContent = cur[1] + '–' + cur[2];
        if (rEl) rEl.textContent = fmt(cur[1] * pv) + ' – ' + fmt(cur[2] * pv) + ' lei';
        if (hEl) hEl.textContent = fmt((cur[1] * pv) / 2) + ' lei';
      };
    });

    // Sub-nav intern Proces-Verbal (Wizard / Tipizate / Activitate) + Cross-links
    host.querySelectorAll('[data-pv-view]').forEach(function (b) {
      b.onclick = function () { stopCamera(); opState.pvView = b.dataset.pvView; saveUiSess(); renderOperative(); };
    });
    var gLeg = $('pv-goto-leg');
    if (gLeg) gLeg.onclick = function () { opState.subtab = 'leg'; saveUiSess(); renderOperative(); };
    var gOg2 = $('pv-goto-og2');
    if (gOg2) gOg2.onclick = function () { openGuideChapter('ch-pv-og2-complet'); };

    // Ghid & Proceduri: sub-bar + căutare + categorii + cross-links + checklist + quiz
    host.querySelectorAll('[data-proc-mode]').forEach(function (b) {
      b.onclick = function () { opState.procMode = b.dataset.procMode; saveUiSess(); renderOperative(); };
    });
    var gsrch = $('op-g-search');
    if (gsrch) gsrch.oninput = function () {
      opState.guideQuery = gsrch.value;
      var pos = gsrch.selectionStart;
      renderOperative();
      var g2 = $('op-g-search');
      if (g2) { g2.focus(); try { g2.setSelectionRange(pos, pos); } catch (e) {} }
    };
    const guideDomain=$('guide-domain');
    if(guideDomain)guideDomain.onchange=()=>{
      opState.guideCat=guideDomain.value;opState.openGuideId=null;renderOperative();
    };
    var grst = $('op-g-reset');
    if (grst) grst.onclick = function () { opState.guideCat = 'all'; opState.guideQuery = ''; opState.branch = 'all'; renderOperative(); };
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
          renderOperative();
        } else if (act.type === 'pv') {
          openProcedurePv(act.model);
        } else if (act.type === 'verify') {
          opState.subtab = 'verify';
          saveUiSess();
          renderOperative();
        } else if (act.type === 'checklist') {
          opState.procMode = 'checklist';
          saveUiSess();
          renderOperative();
        }
      };
    });
    host.querySelectorAll('.op-chk-card').forEach(card=>card.ontoggle=()=>{
      if(!card.isConnected)return;
      if(card.open)opState.selectedCase=card.id.slice(3);
      else if(opState.selectedCase===card.id.slice(3))opState.selectedCase=null;
    });
    host.querySelectorAll('[data-chk-key]').forEach(function (el) {
      el.onchange = function () {
        if (el.checked) opState.chkDone[el.dataset.chkKey] = 1;
        else delete opState.chkDone[el.dataset.chkKey];
        saveChkDone(opState.chkDone);
        const card=el.closest('.op-chk-card');
        opState.selectedCase=card.id.slice(3);
        el.closest('li').classList.toggle('is-done',el.checked);
        const total=card.querySelectorAll('[data-chk-key]').length;
        const count=card.querySelectorAll('[data-chk-key]:checked').length;
        const pct=Math.round(count*100/total);
        card.querySelector('.op-chk-cnt').textContent=count+'/'+total+' ('+pct+'%)';
        card.querySelector('.op-chk-prog i').style.width=pct+'%';
        card.querySelector('[data-chk-reset]').hidden=!count;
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
        openProcedurePv(b.dataset.chkPv);
      };
    });

    // Quiz
    if($('quiz-domain'))$('quiz-domain').onchange=e=>{
      opState.quizCat=e.target.value;opState.quizIndex=0;opState.quizWrongOnly=false;renderOperative();
    };
    for(const [id,delta] of [['quiz-prev',-1],['quiz-next',1]]){
      const button=$(id);
      if(button)button.onclick=()=>{
        opState.quizIndex=Number(button.parentElement.dataset.index)+delta;
        renderOperative();
        $(id)?.focus({preventScroll:true});
      };
    }
    var qwo = $('op-quiz-wrong');
    if (qwo) qwo.onclick = function () { opState.quizIndex=0;opState.quizWrongOnly = !opState.quizWrongOnly; renderOperative(); };
    host.querySelectorAll('[data-quiz-id]').forEach(function (b) {
      b.onclick = function () {
        opState.quizAnswers[b.dataset.quizId] = Number(b.dataset.quizOpt);
        renderOperative();
      };
    });
    var qrst = $('op-quiz-reset');
    if (qrst) qrst.onclick = function () { opState.quizIndex=0;opState.quizAnswers = {}; opState.quizWrongOnly = false; renderOperative(); };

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
    host.querySelectorAll('[data-law-view]').forEach(btn=>btn.onclick=()=>{
      host.querySelectorAll('[data-law-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      host.querySelectorAll('[data-law-pane]').forEach(panel=>panel.hidden=panel.dataset.lawPane!==btn.dataset.lawView);
    });
    if($('scope-peer')){
      const updateScope=()=>{
        let count=0;
        const peer=$('scope-peer').value,act=$('scope-act').value;
        host.querySelectorAll('[data-shared]').forEach(row=>{
          row.hidden=!!((peer&&!row.dataset.shared.split(' ').includes(peer))||(act&&!row.dataset.acts.split(' ').includes(act)));
          if(!row.hidden)count++;
        });
        if($('scope-refs'))$('scope-refs').hidden=!!(peer||act);
        $('scope-count').textContent=count?count+' fișe contravenționale':'Nu există fișe contravenționale pentru această selecție. Consultă actele și ghidurile disponibile.';
      };
      $('scope-peer').onchange=$('scope-act').onchange=updateScope;updateScope();
    }
    var srch = $('op-search');
    if (srch) srch.oninput = function () {
      opState.query = srch.value;
      var pos = srch.selectionStart;
      renderOperative();
      var s2 = $('op-search');
      if (s2) { s2.focus(); try { s2.setSelectionRange(pos, pos); } catch (e) {} }
    };
    const category=$('op-category');
    if(category)category.onchange=()=>{opState.catFilter=category.value;opState.actFilter='all';renderOperative()};
    host.querySelectorAll('[data-pick-act]').forEach(function (b) {
      b.onclick = function () { opState.favOnly=false; opState.actFilter = b.dataset.pickAct; opState.catFilter = 'all';
        if(!allOffenses().some(o=>o.branch.includes(opState.branch)&&(o.actId===opState.actFilter||o.relatedActs?.includes(opState.actFilter))))opState.branch='all'; opState.query = ''; renderOperative(); };
    });
    host.querySelectorAll('[data-open-guide]').forEach(function (b) {
      b.onclick = function () { openGuideChapter(b.dataset.openGuide); };
    });
    host.querySelectorAll('[data-goto-tipizate]').forEach(function (b) {
      b.onclick = function () { opState.subtab = 'pv'; opState.pvView = 'tipizate'; saveUiSess(); renderOperative(); };
    });
    host.querySelectorAll('[data-open-wiz-only]').forEach(function (b) {
      b.onclick = function () { opState.subtab = 'pv'; opState.pvView = 'wizard'; opState.pvStep = 3; opState.pvBlankMode = false; saveUiSess(); renderOperative(); };
    });
    host.querySelectorAll('[data-rm-pv]').forEach(function (b) {
      b.onclick = function () { removeOffenseFromPv(b.dataset.rmPv); };
    });
    var showAllM = $('op-show-all-matches');
    if (showAllM) showAllM.onclick = function () { opState.branch = 'all'; opState.catFilter = 'all'; opState.actFilter = 'all'; opState.favOnly = false; renderOperative(); };
    var asel = $('op-act-filter');
    if (asel) asel.onchange = function () { opState.actFilter = asel.value; opState.catFilter = 'all'; opState.favOnly=false; opState.query=''; renderOperative(); };
    var rfilt = $('op-reset-filters');
    if (rfilt) rfilt.onclick = function () { opState.query = ''; opState.catFilter = 'all'; opState.actFilter = 'all'; opState.branch = 'all'; opState.favOnly = false; renderOperative(); };
    host.querySelectorAll('[data-open-art]').forEach(function (el) {
      if(el.tagName==='DIV')el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}};
      el.onclick = function () {
        var off = allOffenses().find(function (x) { return x.id === el.dataset.openArt; });
        if (off && window.OperativeActivity && OperativeActivity.openArticleModal) {
          if (!restoring && history.state?.ptView === 'operativ') window.pushAppHistory({ptView:'operativ',opSubtab:'leg',opRoute:route(),articleId:off.id});
          recentIds=[off.id,...recentIds.filter(id=>id!==off.id)].slice(0,5);
          renderRecent();
          OperativeActivity.openArticleModal(off, Number(opState.pv.pointValue) || Number(opState.pointValue) || 216.25, id=>chooseOffense(id,'stay'),id=>chooseOffense(id,'open'));
        }
      };
    });
    var ft = $('op-fav-toggle');
    if (ft) ft.onclick = function () { opState.favOnly = !opState.favOnly; renderOperative(); };
    var gpv = $('op-go-pv');
    if (gpv) gpv.onclick = function () { opState.subtab = 'pv'; opState.pvView = 'wizard'; opState.pvStep = firstMissing(opState.pv); opState.pvBlankMode = false; renderOperative(); };
    host.querySelectorAll('[data-fav]').forEach(function (b) {
      b.onclick = function () { var f = loadFavs(); if (f[b.dataset.fav]) delete f[b.dataset.fav]; else f[b.dataset.fav] = 1; saveFavs(f); renderOperative(); };
    });
    host.querySelectorAll('[data-add-pv],[data-add-open]').forEach(b=>{
      b.onclick=()=>chooseOffense(b.dataset.addPv || b.dataset.addOpen,'open');
    });

    // Completare PV
    var pnew = $('pv-new-btn');
    if (pnew) pnew.onclick = function () { startNewPvFlow(); };
    host.querySelectorAll('[data-pv-step]').forEach(function (b) {
      b.onclick = function () {
        stopCamera();
        if(!b.dataset.focus && !allowStep(Number(b.dataset.pvStep))) return;
        opState.pvStep = Number(b.dataset.pvStep);
        opState.pvBlankMode = false;
        renderOperative();
        if (b.dataset.focus) {
          var field = host.querySelector(b.dataset.focus);
          if(field) {
            for(let el=field.parentElement;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
            field.focus({preventScroll:true});
            field.scrollIntoView({block:'center',behavior:'instant'});
          }
        }
      };
    });
    if($('pv-top'))$('pv-top').onclick=()=>$('btn-scroll-top')?.click();
    var qb = $('pv-quick-blank');
    if (qb) qb.onclick = function () { stopCamera(); opState.pvBlankMode = true; opState.pvStep = 5; renderOperative(); };
    var wp = $('pv-wipe-pii');
    if (wp) wp.onclick = wipePersonData;
    var ps = $('pv-prev-step');
    if (ps) ps.onclick = function () { stopCamera(); if (opState.pvStep > 1) { opState.pvStep--; opState.pvBlankMode = false; renderOperative(); } };
    var ns = $('pv-next-step');
    if (ns) ns.onclick = function () { stopCamera(); if (opState.pvStep < 5 && allowStep(opState.pvStep+1)) { opState.pvStep++; renderOperative(); } };

    // Câmpuri PV
    host.querySelectorAll('[data-pv]').forEach(function (el) {
      var ev = (el.tagName === 'SELECT' || ['birthDate','actDate','pointValue'].includes(el.dataset.pv)) ? 'onchange' : 'oninput';
      el[ev] = function () {
        var k = el.dataset.pv;
        if(k==='model' && opState.pv.model!==el.value && hasPvWorkInProgress()){
          const next=el.value, previous=opState.pv;
          el.value=previous.model;
          uiChoice('Schimbi modelul documentului. Păstrăm '+documentName(previous)+' în lucru.', ['PV nou · '+modelNames[next],'Rămâi aici']).then(pick=>{
            if(pick===0 && previous===opState.pv && isVerified())startNewPvFlow(next);
          });
          return;
        }
        opState.pv[k] = el.value;
        if(k==='paymentReminder')opState.pv._ownPaymentDate=true;
        if(['receiptMode','absentReason','date'].includes(k) && !opState.pv._ownPaymentDate){
          var start=parsePvDate(opState.pv.date);
          opState.pv.paymentReminder='';
          if(start && ['received','video'].includes(opState.pv.receiptMode) && !caseState(opState.pv).absent){
            start.setDate(start.getDate()+15);
            opState.pv.paymentReminder=start.toLocaleDateString('ro-RO',{day:'2-digit',month:'2-digit',year:'numeric'});
          }
        }
        if(k === 'series' || k === 'number'){
          var current = opState.pv;
          host.querySelector('.pv-context strong').textContent = documentName(current);
        }
        if (k === 'model') {
          opState.pv.modelLocked = true;
          var requiredModel=opState.pv.items.map(it=>allOffenses().find(o=>o.id===it.offenseId)?.defaultModel).find(x=>['rutiera','silvic','igsu'].includes(x));
          if(requiredModel && requiredModel!==el.value){
            opState.pv.model=requiredModel;uiToast('Fapta selectată necesită modelul '+requiredModel+'.','err');renderOperative();return;
          }
          var m = D().PV_MODELS[el.value];
          if (m) opState.pv.series = m.defaultSeries || opState.pv.series;
          renderOperative();
        } else if (k === 'cnp') {
          var r = applyCnpToPv(el.value);
          if (!el.value || el.value.replace(/\D/g, '').length === 13) renderOperative();
        } else if (k === 'pointValue') {
          if (!(Number(el.value)>0)) opState.pv.pointValue = '';
          opState.pv.items.forEach(function(it){if(it.pointsMin) it.amountLei = offenseBounds(it,opState.pv.minorStatus).min;});
          renderOperative();
        } else if (k === 'birthDate' || k === 'actDate' || k === 'absentReason' || k === 'receiptMode') {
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
        if (k === 'noCnp' && el.checked) opState.pv.cnp = '';
        if (k === 'recorded' && el.checked) opState.pv.hasWitness = false;
        if (k === 'hasObjections' && el.checked && opState.pv.objections === 'Nu are obiecțiuni.') opState.pv.objections = '';
        renderOperative();
      };
    });
    host.querySelectorAll('[data-ptype]').forEach(function (b) {
      b.onclick = function () { opState.pv.personType = b.dataset.ptype; opState.pv._edited=true; ageAtOffense(opState.pv); renderOperative(); };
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
    if (minp) {
      var manual = document.createElement('details');
      manual.className = 'op-options';
      manual.innerHTML = '<summary>Introdu sau corectează liniile MRZ</summary>';
      minp.before(manual);
      manual.append(minp,minp.nextElementSibling,$('op-mrz-demo'));
    }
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
    if(qadd)qadd.onchange=()=>{const id=qadd.value;qadd.value='';if(id)chooseOffense(id,'quick');};
    var cadd = $('pv-add-custom'); if(cadd)cadd.onclick=()=>chooseOffense('custom','quick');
    host.querySelectorAll('[data-del-item]').forEach(function (b) {
      b.onclick = function () { opState.pv.items.splice(Number(b.dataset.delItem), 1); renderOperative(); };
    });
    host.querySelectorAll('[data-limit]').forEach(function(el){
      el.onchange = function(){
        var it = opState.pv.items[Number(el.dataset.item)];
        it[el.dataset.limit] = el.type === 'checkbox' ? el.checked : Number(el.value);
        renderOperative();
      };
    });
    host.querySelectorAll('[data-refresh-fire]').forEach(button=>button.onclick=()=>{
      const item=opState.pv.items[Number(button.dataset.refreshFire)];
      if(!isVerified() || item?.offenseId!=='isu-ardere-miristi')return;
      const rule=allOffenses().find(o=>o.id===item.offenseId);
      Object.assign(item,{prevArt:rule.prevArt,sancArt:rule.sancArt,halfIn15Days:rule.halfIn15Days,halfBasis:rule.halfBasis});
      opState.pv._edited=true;
      renderOperative();
    });
    host.querySelectorAll('[data-write-facts]').forEach(btn=>btn.onclick=()=>{
      const index=Number(btn.dataset.writeFacts),it=opState.pv.items[index];
      const rule=allOffenses().find(o=>o.id===it.offenseId);
      if(!rule?.facts)return;
      if(it.desc && it.desc!==rule.pvDescTemplate && !confirm('Înlocuiești descrierea existentă cu datele din rubrici?'))return;
      it.desc=composeFacts(rule,it);
      it.transferred=it.desc;
      renderOperative();
      host.querySelector('[data-it-idx="'+index+'"][data-it-k="desc"]')?.focus();
    });
    function updateSpeeds(){
      host.querySelectorAll('[data-speed]').forEach(out=>{
        const item=opState.pv.items[Number(out.dataset.speed)];
        const result=speedCheck(item,allOffenses().find(o=>o.id===item.offenseId));
        out.textContent=result.message;out.className=result.error?'bad':'ok';
      });
    }
    function updateDeadlines(){
      host.querySelectorAll('[data-deadline]').forEach(out=>{
        const result=identityDeadline(opState.pv.items[Number(out.dataset.deadline)],opState.pv.actDate);
        out.textContent=result.message;
        out.className=result.key?'bad':'ok';
      });
    }
    updateSpeeds();
    updateDeadlines();
    host.querySelectorAll('[data-it-idx]').forEach(function (el) {
      var ev = el.tagName === 'SELECT' ? 'onchange' : 'oninput';
      el[ev] = function () {
        var it = opState.pv.items[Number(el.dataset.itIdx)];
        if (!it) return;
        it[el.dataset.itK] = el.value;
        if(el.dataset.itK==='pyroCategory'){
          it.pyroShow='';it.pyroRight='';
          renderOperative();return;
        }
        if(el.dataset.itK==='woodOrigin'){
          if(it.woodOrigin!=='illegal')delete it.woodPrevious;
          renderOperative();
          return;
        }
        if(el.dataset.itK==='opContext'){
          const rule=allOffenses().find(o=>o.id===it.offenseId);
          const option=rule.contexts[el.value]||rule.contexts.base;
          Object.assign(it,{prevArt:rule.prevArt,sancArt:option[1],minLei:option[2],maxLei:option[3]});
          const bounds=offenseBounds(it,opState.pv.minorStatus);
          it.amountLei=Math.min(bounds.max,Math.max(bounds.min,Number(it.amountLei)||0));
          renderOperative();
          return;
        }
        if(['limitKmh','measuredKmh'].includes(el.dataset.itK))updateSpeeds();
        if((['variant','requestStatus','requestDate'].includes(el.dataset.itK)||/^fact\d+$/.test(el.dataset.itK)) && (it.offenseId==='alt-ci-expirat'||it.offenseId==='alt-caini-botnita')){
          it.eligibility='';
          const confirmField=host.querySelector('[data-it-idx="'+el.dataset.itIdx+'"][data-it-k="eligibility"]');
          if(confirmField)confirmField.value='';
          if(el.dataset.itK==='variant')it.prevArt=selectedArticle(allOffenses().find(o=>o.id===it.offenseId),it);
          if(el.dataset.itK==='requestStatus')it.requestDate='';
          updateDeadlines();
        }
        if (['mode','variant','requestStatus'].includes(el.dataset.itK)) renderOperative();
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
        var half = el.closest('.op-pv-item').querySelector('.op-half-pill b');
        if (half) half.textContent = reducedAmount(it,offenseBounds(it,opState.pv.minorStatus)) + ' lei';
        var reduced = host.querySelectorAll('.op-tot-bar b')[1];
        if (reduced) reduced.textContent = tot.totalHalf15 ? tot.totalHalf15 + ' lei' : 'Verifică regimul';
      };
    });
    host.querySelectorAll('[data-set-amt]').forEach(function (b) {
      b.onclick = function () {
        var parts = b.dataset.setAmt.split(':');
        var it = opState.pv.items[Number(parts[0])];
        if (it) { it.amountLei = Number(parts[1]); renderOperative(); }
      };
    });

    // Pas 5: Print 3 exemplare (CURAT vs CU MARKERE)
    var tbMk = $('pv-toggle-markers');
    if (tbMk) tbMk.onclick = function () { opState.showMarkers = !opState.showMarkers; saveUiSess(); renderOperative(); };
    var tbBlank = $('pv-toggle-blank');
    if (tbBlank) tbBlank.onclick = function () { opState.pvBlankMode = !opState.pvBlankMode; renderOperative(); };

    function openPvPrintWindow(withMarkers) {
      if (!opState.pvBlankMode && !withMarkers) {
        if (opState.pv.minorStatus === 'under14') { uiToast('Sub 14 ani la data faptei. Poți tipări doar modelul sau simularea cu marcaje.','err'); return; }
        var warnings = reviewPv();
        if(warnings[0]?.blocking){uiToast(warnings[0].message,'err');return;}
        var restricted = opState.pv.items.some(function(it) {
          if(it.offenseId==='custom') return false;
          var ref = allOffenses().find(function(x){return x.id===it.offenseId;});
          return !ref || ref.isGuideNote || ref.isCrimeAlert ||
            (ref.id==='isu-ardere-miristi' && (it.prevArt!==ref.prevArt || it.sancArt!==ref.sancArt)) ||
            (ref.speedBand && speedCheck(it,ref).error) ||
            (ref.damageOnly && it.damage!=='material') ||
            (ref.id==='rut-alcool-contraventie' && !['none','material'].includes(it.damage)) ||
            ref.halfBasis!==it.halfBasis || ref.halfIn15Days!==it.halfIn15Days ||
            (ref.actId==='l295' && parsePvDate(opState.pv.actDate)<new Date(2026,2,27)) ||
            (it.mode==='avertisment' && (ref.noWarning || (ref.conditionalWarning && !opState.pv.fireException)));
        });
        if(restricted || warnings.some(w=>w.target==='[data-pv="model"]' || w.target.includes('dovadaMode') || w.target.includes('priorDate')) || (opState.pv.retPermis && opState.pv.retTalon)) {uiToast('Reverifică fișa, urmările, plata și dovezile înainte de tipărire. Simularea cu marcaje rămâne disponibilă.','err');return;}
        if (warnings.length && !confirm('Mai sunt ' + warnings.length + ' verificări. Prima este „' + warnings[0].message + '” Continui cu tipărirea simulării?')) return;
      }
      var html = buildAllExemplarsHtml(opState.pvBlankMode, withMarkers);
      var w = window.open('', '_blank', 'width=900,height=960');
      if (!w) { uiToast('Permite ferestrele pop-up pentru printare PDF.'); return; }
      w.document.write(
        '<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>Proces-Verbal (3 Exemplare' + (withMarkers ? ' — cu markere' : ' — curat') + ')</title>' +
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
        '.pv-unused{text-decoration:line-through;color:#666}.pv-page.pv-igpf{font-size:8pt;line-height:1.15;padding:5mm;overflow-wrap:anywhere}.pv-igpf.sheet-1{width:150.45mm;min-height:283.63mm}.pv-igpf.sheet-2{width:151.38mm;min-height:290.83mm}.pv-igpf.sheet-3{width:150.45mm;min-height:286.60mm}' +
        '@media print{@page{size:A4;margin:0}}</style></head><body>' + html + '<script>window.onload=function(){window.print();};<\/script></body></html>'
      );
      w.document.close();
    }
    var prClean = $('pv-print-clean');
    if (prClean) prClean.onclick = function () { openPvPrintWindow(false); };
    var prMarked = $('pv-print-marked');
    if (prMarked) prMarked.onclick = function () { openPvPrintWindow(true); };

    var svDraft = $('pv-save-draft');
    if (svDraft) svDraft.onclick = saveCurrentDraft;
    var lgAct = $('pv-log-activity');
    if (lgAct) lgAct.onclick = function () {
      var pending=reviewPv();
      if(pending[0]?.blocking){uiToast(pending[0].message,'err');opState.pvStep=pending[0].step;renderOperative();host.querySelector(pending[0].target)?.focus();return;}
      if(pending.length && !confirm(pending.map(e=>'Pasul '+e.step+' · '+e.message).join('\n')+'\nÎnregistrezi cu verificări restante?')) {
        opState.pvStep=pending[0].step;renderOperative();host.querySelector(pending[0].target)?.focus();return;
      }
      if (window.OperativeActivity) {
        OperativeActivity.logActivityAnon(opState.pv, computePvTotals());
        uiToast('📊 PV înregistrat anonimizat (fără nume/CNP) în „PV în lucru & Activitate”!', 'ok');
      }
    };
    var copies = $('pv-copies');
    if (copies) {
      function selectCopy(i) {
        opState.copy = i;
        autoDraft();
        if(!restoring && history.state?.ptView === 'operativ' && history.state.opRoute) {
          history.replaceState(Object.assign({},history.state,{opRoute:route()}),'',location.href);
        }
        host.querySelectorAll('#pv-preview-wrap .pv-page').forEach(function(page,n){page.hidden = n+1 !== i;});
        copies.querySelectorAll('button').forEach(function(btn){
          btn.classList.toggle('primary', Number(btn.dataset.copy) === i);
          btn.setAttribute('aria-pressed', Number(btn.dataset.copy) === i ? 'true' : 'false');
        });
        $('copy-checks').innerHTML=opState.pvBlankMode?'':caseMeasures(opState.pv,i);
        var advice = $('copy-advice');
        if (advice) advice.textContent = opState.pvBlankMode ? 'Formular necompletat' : caseAdvice(opState.pv,i);
        var scan = $('official-copy');
        if (scan) scan.href = 'PV%20Contraventie.pdf#page=' + i;
        var help = host.querySelector('.copy-help');
        if (help) {
          if (help.parentElement !== card) card.append(help);
          help.querySelectorAll('details').forEach(function(d,n){d.open=n+1===i;});
        }
      }
      var card = copies.closest('.op-wiz-card');
      card.classList.add('pv-review');
      var output = $('pv-preview-wrap');
      var scanLink = $('official-copy');
      if (scanLink) copies.after(scanLink);
      var toolbar = card.querySelector('.op-p5-toolbar').parentElement;
      var custody = card.querySelector('.op-handover-grid').parentElement;
      card.append(custody);
      var tools = document.createElement('div');
      tools.className = 'review-actions';
      var missing = card.querySelector('h3 + details');
      if (missing && missing !== toolbar) tools.append(missing);
      toolbar.querySelector('summary').textContent = 'Salvează / tipărește';
      tools.append(toolbar);
      copies.before(tools);
      var zoom = document.createElement('button');
      zoom.type = 'button'; zoom.className = 'mini-btn'; zoom.textContent = 'Mărește';
      function fitSheet(){
        var available = output.clientWidth - 16;
        output.querySelectorAll('.pv-page').forEach(function(page){
          var width = page.classList.contains('pv-igpf') ? 590 : 740;
          page.style.width = width + 'px';
          page.style.maxWidth = 'none';
          page.style.zoom = output.classList.contains('zoomed') ? 1.5 : Math.max(.25, Math.min(1,available/width));
        });
      }
      zoom.onclick = function(){
        zoom.textContent = output.classList.toggle('zoomed') ? 'Încadrează' : 'Mărește';
        fitSheet();
      };
      var paperBar = document.createElement('div');
      paperBar.className = 'pv-paper-bar';
      if(scanLink) paperBar.append(scanLink);
      paperBar.append(zoom);
      if(!opState.pvBlankMode){
        const compare=document.createElement('button');
        compare.type='button'; compare.className='mini-btn';compare.textContent='Compară cu formularul alb';
        compare.onclick=()=>inspectForm(host,opState.pv);
        paperBar.append(compare);
        output.querySelectorAll('[data-sheet-key]').forEach(field=>{
          if(field.closest('.pv-unused'))return;
          field.tabIndex=0;field.setAttribute('role','button');field.title='Editează · '+field.dataset.sheetLabel;
          field.onclick=async()=>{
            const p=opState.pv,key=field.dataset.sheetKey;
            if(!Object.hasOwn(p,key)||typeof p[key]!=='string')return;
            const value=await uiPrompt(field.dataset.sheetLabel,p[key],'Aplică pe toate exemplarele');
            if(value==null||!field.isConnected||opState.pv!==p)return;
            if(key==='cnp'){
              if(!S().parseCNP(value).valid){uiToast('Verifică CNP-ul introdus.','err');return;}
              applyCnpToPv(value);
            }else{
              p[key]=value.trim();
              if(key==='actDate')ageAtOffense(p);
            }
            p._edited=true;
            const y=window.scrollY,x=output.scrollLeft,z=output.classList.contains('zoomed');
            renderOperative();
            if(z)$('pv-preview-wrap').classList.add('zoomed');
            requestAnimationFrame(()=>{$('pv-preview-wrap').scrollLeft=x;window.scrollTo({top:y,behavior:'instant'});});
          };
          field.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();field.click();}};
        });
      }
      output.before(paperBar);
      var disclaimer = card.querySelector('p.hint'); if(disclaimer) card.append(disclaimer);
      requestAnimationFrame(fitSheet);
      if (window.ResizeObserver) {
        var sizing = new ResizeObserver(function(){
          if(!output.isConnected) sizing.disconnect(); else fitSheet();
        });
        sizing.observe(output);
      }
      copies.onclick = function(e){if(e.target.dataset.copy)selectCopy(Number(e.target.dataset.copy));};
      selectCopy(opState.copy || 1);
      var copyHelp = host.querySelector('.copy-help');
      if(copyHelp) copyHelp.open = false;
    }
    var cp = $('pv-copy-txt');
    if (cp) cp.onclick = function () {
      var wrap = $('pv-preview-wrap');
      var txt = wrap ? wrap.innerText : '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { uiToast('📋 Textul PV-ului a fost copiat!', 'ok'); });
      }
    };

    // Hub Verificări offline + Căutare portaluri
    var vpsrch = $('v-portal-search');
    if(vpsrch){
      const local=host.querySelector('.op-verify-offline'),online=host.querySelector('.op-verify-online');
      const buttons=host.querySelectorAll('[data-tool]');
      const selectTool=i=>{
        opState.verTool=i;
        local.hidden=i===4;
        online.hidden=i!==4;
        host.querySelectorAll('.op-vtool').forEach((el,n)=>el.hidden=n!==i);
        buttons.forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===i)));
      };
      buttons.forEach((btn,n)=>btn.onclick=()=>selectTool(n));
      selectTool(opState.verTool||0);
      vpsrch.oninput=()=>{
        opState.verQuery=vpsrch.value;
        const temp=document.createElement('template');
        temp.innerHTML=renderVerifyTab();
        online.querySelector('.portal-list').replaceChildren(...temp.content.querySelector('.portal-list').childNodes);
      };
      for(const id of ['v-spd-val','v-spd-lim','v-cnp-in','v-mrz-in','v-vin-in']){
        $(id).oninput=()=>$(id.slice(0,5)+'-out').replaceChildren();
      }
    }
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
      else out.innerHTML = '<span class="ok">✓ Format VIN valid (17 car.)</span> · Țară/WMI: <b>' + esc(r.region) + '</b> · An model: <b>' + esc(r.yearGuess) + '</b><br><small>' + esc(r.checkNote) + '</small>'+
        '<p>WMI '+esc(r.wmi)+' · VDS '+esc(r.vds)+' · VIS '+esc(r.vis)+'</p><p>Cod an '+esc(r.yearCode)+' · Poziția 11 '+esc(r.plant)+' · Ultimele 6 caractere '+esc(r.sequence)+'</p>'+
        '<small>Interpretarea depinde de producător. La deschidere VIN-ul se transmite către NHTSA (SUA).</small> <a class="mini-btn" target="_blank" rel="noopener noreferrer" href="https://vpic.nhtsa.dot.gov/decoder/Decoder?VIN='+encodeURIComponent(r.vin)+'">Caută model, motor și echipare ↗</a>';
    };
    var vspd = $('v-spd-go');
    if (vspd) vspd.onclick = function () {
      var lim = Number(($('v-spd-lim') || {}).value) || 0;
      var spd = Number(($('v-spd-val') || {}).value) || 0;
      var out = $('v-spd-out');
      if (!out) return;
      if(!Number.isInteger(lim)||!Number.isInteger(spd)||!$('v-spd-lim').validity.valid||!$('v-spd-val').validity.valid||lim<=0||spd<=0){
        out.textContent='Introdu limita între 10 și 130 și viteza între 10 și 300 km/h, în numere întregi.';
        return;
      }
      var diff = spd - lim;
      if (diff < 10) {
        out.innerHTML = '<span class="ok">✓ Depășire +' + Math.max(0, diff) + ' km/h — sub pragul contravențional (+10 km/h).</span>';
        return;
      }
      const reading={limitKmh:lim,measuredKmh:spd};
      const rule=allOffenses().find(o=>o.speedBand && !speedCheck(reading,o).error);
      if(!rule){out.textContent='Verifică tranșa aplicabilă.';return;}
      const point=Number(opState.pointValue);
      const money=value=>value.toLocaleString('ro-RO',{maximumFractionDigits:2});
      out.innerHTML='<b>+'+diff+' km/h · '+rule.pointsMin+'–'+rule.pointsMax+' puncte-amendă</b>'+
        '<p>Estimare la '+money(point)+' lei/punct · '+money(rule.pointsMin*point)+'–'+money(rule.pointsMax*point)+' lei. Verifică valoarea la data faptei.</p>'+
        '<p>Plată redusă în 15 zile · '+money(rule.pointsMin*point/2)+' lei, pentru limitele de bază.</p>'+
        '<p>'+esc(rule.sancArt)+'<br>'+esc(rule.complementary)+'</p>'+
        '<button type="button" class="mini-btn primary">Preia în PV</button>';
      out.querySelector('button').onclick=()=>chooseOffense(rule.id,'quick',reading);
    };
    var vmrz = $('v-mrz-go');
    if (vmrz) vmrz.onclick = function () {
      var r = S().parseMRZ ? S().parseMRZ($('v-mrz-in').value) : { valid: false };
      var out = $('v-mrz-out');
      if (!r.valid) out.innerHTML = '<span class="bad">✕ ' + esc(r.error || 'MRZ invalid') + '</span>';
      else out.innerHTML = '<span class="' + (r.checksPassed ? 'ok' : 'warn') + '">' + (r.checksPassed ? '✓ Cifre control ICAO valide' : '⚠ Atenție: verificare cifre control MRZ') + '</span> · <b>' + esc(r.format) + '</b><br>' +
        'Nume: <b>' + esc(r.fullName) + '</b> · Act: <b>' + esc(r.docType + ' ' + r.docSeries + r.docNumber) + '</b> · Cetățenie: <b>' + esc(r.nationality) + '</b> · Născut: <b>' + esc(r.birthDate) + '</b>' +
        ' · Expiră: <b class="' + (r.expired ? 'bad' : '') + '">' + esc(r.expiryDate) + (r.expired ? ' (EXPIRAT!)' : '') + '</b>' +
        ' · Sex MRZ '+esc(r.sex||'—')+mrzIdentity(r);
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
    syncNavVisibility();
    var setBtn = $('set-op-btn');
    if (setBtn) setBtn.onclick = function () { if (typeof closeSettings === 'function') closeSettings(); openAccessModal(); };
    setTimeout(function () {
      syncSupabaseApproval(true);
      if (window.OperativeAdmin && OperativeAdmin.refreshStatus) OperativeAdmin.refreshStatus(true);
    }, 1200);
    renderOperative();
  }

  function setSubtab(st, fromPop) {
    if (!st) return;
    stopCamera();
    var n = normalizeSubtab(st, opState.pvView);
    opState.subtab = n.subtab;
    opState.pvView = n.pvView;
    saveUiSess();
    if (st === 'pv') opState.pvView = 'wizard';
    renderOperative();
  }
  function resetToFirstTab() {
    stopCamera();
    opState.subtab = 'pv'; opState.pvView = 'wizard';
    saveUiSess();
    renderOperative();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function refreshAccess(){
    if(!document.hidden && navigator.onLine && window.OperativeAdmin) OperativeAdmin.refreshStatus(true);
  }
  window.addEventListener('online', refreshAccess);
  document.addEventListener('visibilitychange', refreshAccess);
  window.OperativeModule = {
    branch:()=>opState.branch, allowed, allOffenses, allowsModel, availableDraft,
    findLaw: function(id,query,articleId,keepBranch){
      if(!isVerified()) return;
      Object.assign(opState,{subtab:'leg',branch:keepBranch?opState.branch:'all',actFilter:id||'all',catFilter:'all',favOnly:false,query:query||''});renderOperative();
      if(articleId) Array.from(document.querySelectorAll('[data-open-art]'))
        .find(el=>el.dataset.openArt===articleId)?.click();
    },
    detachDraft: function(id){
      if(!id || opState.pv._draftId===id){opState.pv=makeFreshPv();opState.pvStep=1;opState.copy=1;}
    },
    checkDraft: function(d){
      var previous=opState.pv;
      try {opState.pv=Object.assign(makeFreshPv(),JSON.parse(JSON.stringify(d.pv)));ageAtOffense(opState.pv);return reviewPv();}
      finally {opState.pv=previous;}
    },
    chooseDocument:chooseDocument,
    openVerifier:function(index){
      if(!isVerified())return;
      opState.verTool=index;setSubtab('verify');
    },
    isVerified: isVerified,
    grantVerified: saveAccess,
    openAccessModal: openAccessModal,
    syncSupabaseApproval: syncSupabaseApproval,
    render: renderOperative,
    wipePersonData: wipePersonData,
    addOffenseToPv: id=>chooseOffense(id,'open'),
    removeOffenseFromPv: removeOffenseFromPv,
    openChecklist:function(id){
      if(!isVerified())return;
      Object.assign(opState,{branch:'all',subtab:'proc',procMode:'checklist',selectedCase:id});
      renderOperative();$('cl-'+id)?.scrollIntoView({block:'center'});
    },
    openGuideChapter: openGuideChapter,
    setSubtab: setSubtab,
    route: route, restoreRoute: restoreRoute,
    getSubtab: function () { return opState.subtab; },
    resetToFirstTab: resetToFirstTab
  };

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
