const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const data = require('../modules/operative-data');
const laws = require('../modules/operative-laws');
const src = fs.readFileSync(require.resolve('../modules/operative-pv'), 'utf8');
const sandbox = vm.createContext({opState:{pv:{items:[],minorStatus:'adult'}}});
for (const name of ['offenseBounds','halfApplied','reducedAmount','computePvTotals','caseState','caseAdvice']) {
  const pos = src.indexOf('  function '+name+'(');
  assert.notEqual(pos,-1,name);
  vm.runInContext(src.slice(pos, src.indexOf('\n  }',pos)+4),sandbox);
}
function get(id) {
  const record = data.OFFENSES.find(o=>o.id===id) || laws.EXTRA_OFFENSES.find(o=>o.id===id);
  assert.ok(record,id);
  return {...record,offenseId:id,mode:'amenda'};
}
for (const [id,prev,sanc,lo,hi] of [
  ['igpf-zona-frontiera','f','e',100,1000],
  ['igpf-pescuit-frontiera','f','e',100,1000],
  ['igpf-refuz-legitimare','d','d',300,1500]
]) {
  const rec = get(id);
  assert.equal(rec.lawUrl,'https://legislatie.just.ro/Public/DetaliiDocument/292545');
  assert.equal(rec.prevArt,'art. 75 lit. '+prev+')');
  assert.equal(rec.sancArt,'art. 76 alin. (1) lit. '+sanc+')');
  assert.deepEqual([rec.minLei,rec.maxLei],[lo,hi]);
}
for(const [id,index,lo,hi] of [['ilegala','i',400,700],['31','ii',600,1000],['61','iii',800,1200]]) {
  const rec = get('igpf-sedere-'+id);
  assert.equal(rec.prevArt,'art. 134 pct. 2');
  assert.ok(rec.sancArt.endsWith('('+index+')'));
  assert.deepEqual([rec.minLei,rec.maxLei],[lo,hi]);
}
const p = sandbox.opState.pv;
const total = sandbox.computePvTotals;
p.items = [{...get('op-liniste-noapte'),amountLei:1600}];
assert.equal(total().totalHalf15,800);
p.items[0].mode = 'avertisment';
assert.equal(total().totalHalf15,0);
assert.ok(sandbox.caseState(p).warning);
p.absentOrRefuses = true;
p.absentReason = 'nu este de față';
p.recorded = true;
p.receiptMode = 'received';
assert.ok(sandbox.caseState(p).reason);
assert.equal(sandbox.caseState(p).received,false);
p.absentReason = 'refuză să semneze';
assert.equal(sandbox.caseState(p).reason,false);
assert.ok(sandbox.caseState(p).recorded);
p.recorded = false;
p.hasWitness = true;
assert.ok(sandbox.caseState(p).witness);
p.items = [get('l50-constructii-fara-autorizatie')];
assert.ok(p.items[0].noWarning);
assert.equal(total().totalHalf15,0);
p.items = [get('igpf-refuz-legitimare'),get('igpf-zona-frontiera'),get('igpf-pescuit-frontiera')];
p.items.forEach(it=>it.amountLei=it.maxLei);
assert.equal(total().totalFine,3000);
assert.equal(total().totalHalf15,250);
assert.equal(total().capped,true);
console.log('PV OK · temeiuri, limite, concurs, plată redusă, avertisment, martor, comunicare');

let saved = null, messages = [];
const localStorage = {
  getItem(){return saved;},
  setItem(key,value){saved = value;}
};
const ctx = {localStorage,window:{},uiToast:msg=>messages.push(msg)};
vm.runInNewContext(fs.readFileSync(require.resolve('../modules/operative-activity'),'utf8'),ctx);
const drafts = ctx.window.OperativeActivity;
const documentTest = {model:'igpf',items:[{mode:'avertisment'}],_step:5,_copy:2};
const entry = drafts.savePvDraft(documentTest,null);
assert.equal(entry.hasWarning,true);
assert.equal(drafts.loadDrafts()[0].pv._copy,2);
documentTest._step = 3;
drafts.savePvDraft(documentTest,null);
assert.equal(drafts.loadDrafts().length,1);
assert.equal(drafts.loadDrafts()[0].pv._step,3);
localStorage.setItem = ()=>{throw Error('quota');};
const unsaved = {items:[]};
assert.equal(drafts.savePvDraft(unsaved,null),null);
assert.equal(unsaved._draftId,undefined);
assert.equal(messages.length,1);
assert.equal(drafts.loadDrafts()[0].id,entry.id);
console.log('Ciorne OK · actualizare, exemplar, eroare de stocare');

// Verificăm exact catalogul și funcțiile folosite de asistent, inclusiv fluxul din tipizate.
global.window = { OperativeData:data };
const catalog = laws.getAllOffenses();
const byId = new Map(catalog.map(o=>[o.id,o]));
const scanners = require('../modules/operative-scanners');
Object.assign(sandbox,{D:()=>data,S:()=>scanners,loadAgent:()=>({}),allOffenses:()=>catalog,allowed:()=>true});
sandbox.opState.branch='igpf';
for(const name of ['allowsModel','offensePlan','speedCheck','caseSummary','todayRo','nowTimeRo','makeFreshPv','parsePvDate','ageAtOffense','addOffenseToPv','composeFacts','selectedArticle','identityDeadline','pyroCheck','reviewPv']){
  const start = src.indexOf('  function '+name+'(');
  assert.notEqual(start,-1,name);
  vm.runInContext(src.slice(start,src.indexOf('\n  }',start)+4),sandbox);
}
function fresh(id){
  const form = sandbox.opState.pv = sandbox.makeFreshPv();
  if(id) assert.equal(sandbox.addOffenseToPv(id,true),true,id);
  return form;
}
const warningsFor=key=>sandbox.reviewPv().some(x=>x.target.includes(key));
assert.equal(byId.size,catalog.length);
for(const o of catalog){
  fresh();
  const canAdd = !o.isGuideNote && !o.isCrimeAlert;
  assert.equal(sandbox.addOffenseToPv(o.id,true),canAdd,o.id);
  if(!canAdd) continue;
  assert.ok(o.prevArt && o.sancArt && o.lawUrl,o.id);
  assert.ok((o.minLei>0 && o.maxLei>=o.minLei) || (o.pointsMin>0 && o.pointsMax>=o.pointsMin),o.id);
  assert.equal(sandbox.opState.pv.hasComplementary,false);
  assert.ok(total().totalFine>0,o.id);
  assert.ok(!sandbox.reviewPv().some(x=>x.message.includes('Date vechi')),o.id);
}
for (const tpl of laws.TIPIZATE.filter(t=>t.samplePv)){
  const form=fresh();
  Object.assign(form,tpl.samplePv);
  assert.ok(scanners.parseCNP(form.cnp).valid,tpl.id);
  sandbox.ageAtOffense(form);
  if(tpl.id==='tpl-pv-minor') assert.equal(form.age,16);
  for(const id of tpl.samplePv.offenseIds) assert.ok(sandbox.addOffenseToPv(id,true),tpl.id);
}
let form=fresh('rut-viteza-41-50');
assert.equal(form.model,'rutiera');
assert.equal(total().totalFine,1946.25);
assert.equal(total().totalPenalPts,6);
assert.ok(warningsFor('pointValue'));
form.pointValue=202.50;
form.items[0].amountLei=1822.50;
assert.equal(total().totalHalf15,911.25);
for(const [id,days,without] of [['rut-viteza-peste-50',90,false],['rut-viteza-peste-70',120,true],['rut-telefon-simultan',30,false],['rut-rosu-pagube',60,false]]){
  form=fresh(id);
  assert.equal(byId.get(id).withoutDriving,without);
  assert.equal(byId.get(id).suspensionDays,days);
  assert.ok(warningsFor('suspendDays'));
  form.items[0].mode='avertisment';
  assert.ok(warningsFor('mode'));
}
for(const [k,l] of [...'abcdefg'].entries()){
  form=fresh(k?'l126-art34-'+l:'l126-pirotehnice-contr');
  assert.equal(form.items[0].prevArt,'art. 34 alin. (2) lit. '+l+')');
  assert.equal(form.items[0].sancArt,'art. 38 alin. (1) lit. c)');
  form.items[0].amountLei=4800;
  assert.equal(total().totalHalf15,2400);
  form.personType='pj';
  assert.equal(total().totalFine,6000);
  assert.equal(total().totalHalf15,3000);
}
form=fresh('oug92-abandonare-deseuri');
form.personType='pj';
assert.equal(total().totalFine,50000);
form=fresh('isu-fara-autorizatie');
assert.equal(total().totalHalf15,0);
form.items[0].mode='avertisment';
assert.ok(warningsFor('fireException'));
form.fireException=true;
assert.ok(!warningsFor('fireException'));
form=fresh('silv-transport-fara-aviz-2');
form.silvicVolume='3,01 m³';
assert.ok(warningsFor('silvicVolume'));
form.silvicVolume='1,01 m³';
assert.ok(!warningsFor('silvicVolume'));
form=fresh('op-injurii');
assert.ok(!sandbox.addOffenseToPv('op-injurii-scandal',true));
form.items[0].sancArt='art. greșit';
assert.ok(warningsFor('prevArt'));
form.noCnp=true;
form.birthDate='03.04.2008';
for(const [actDate,status] of [['02.04.2022','under14'],['03.04.2022','14to18'],['02.04.2026','14to18'],['03.04.2026','adult']]){
  form.actDate=actDate;
  sandbox.ageAtOffense(form);
  assert.equal(form.minorStatus,status);
  assert.equal(warningsFor('guardian'),status==='14to18');
  if(status==='under14') assert.equal(total().totalFine,0);
}
assert.equal(sandbox.parsePvDate('31.02.2026'),null);
// Un formular IGPF nu admite construcții. Testăm concursul distinct pe modelul OP comun.
assert.equal(sandbox.addOffenseToPv('l50-constructii-fara-autorizatie',true),false);
sandbox.opState.branch='op';
form=fresh('op-injurii');
assert.ok(sandbox.addOffenseToPv('l50-constructii-fara-autorizatie',true));
assert.ok(total().partial);
assert.equal(total().totalHalf15,0);
console.log('Operativ · '+catalog.length+' fișe, tipizate, praguri rutiere, PF/PJ, vârsta la data faptei și avertismente OK');

assert.equal(new Set(laws.PFR).size,16);
for(const id of laws.PFR)assert.ok(laws.ACTS.some(a=>a.id===id && a.url.startsWith('https://legislatie.just.ro/')),id);
const locked=sandbox.makeFreshPv();
Object.assign(locked,{model:'silvic',modelLocked:true});
sandbox.opState.pv=locked;
assert.equal(sandbox.addOffenseToPv('rut-viteza-peste-70',true),true);
assert.equal(locked.model,'rutiera');
const store=new Map();
ctx.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
ctx.currentUser={id:'a'};
drafts.savePvDraft({items:[],_step:2},null);
ctx.currentUser={id:'b'};
assert.equal(drafts.loadDrafts().length,0);
ctx.currentUser={id:'a'};
assert.equal(drafts.loadDrafts()[0].pv._step,2);
console.log('PFR, alegere automată model și ciorne separate pe cont OK');

const automatic=catalog.filter(o=>!o.isCrimeAlert&&!o.isGuideNote);
assert.equal(automatic.length,69);
for(const o of automatic){
  assert.ok(o.facts?.length>=2 && o.decision && o.edition,o.id);
  for(const label of o.facts)assert.ok(o.pvDescTemplate.includes(label),o.id);
}
const revised=catalog.filter(o=>o.checked && !o.base112);
assert.equal(revised.length,31);
for(const o of revised){
  assert.ok(o.facts.length>=2 && o.decision && o.edition && o.lawUrl,o.id);
  if(o.speedBand){
    const [lo,hi]=o.speedBand;
    for(const delta of [lo-1,lo,hi??100,(hi??100)+1]){
      assert.equal(sandbox.speedCheck({limitKmh:50,measuredKmh:50+delta},o).error,delta<lo || (hi!==null && delta>hi),o.id);
    }
  }
}
let opDoc=fresh('op-liniste-noapte');
assert.equal(sandbox.offensePlan(opDoc,byId.get('rut-centura'),'op').compatible,false);
let roadDoc=fresh('rut-centura');
assert.equal(sandbox.offensePlan(roadDoc,byId.get('rut-telefon'),'op').compatible,true);
assert.equal(sandbox.offensePlan(roadDoc,byId.get('rut-centura-pasager'),'op').compatible,false);
assert.equal(sandbox.offensePlan(roadDoc,byId.get('rut-pietoni-traversare'),'op').compatible,false);
assert.equal(sandbox.offensePlan(roadDoc,byId.get('rut-centura'),'op').duplicate,true);
assert.equal(sandbox.offensePlan(roadDoc,byId.get('op-liniste-noapte'),'op').compatible,false);
for(const [id,amount,half] of [['l295-pastrare-viza-arma',4000,2000],['l295-port-pastrare',6000,3000],['l295-neletale',800,400],['op-apel-112',1600,500],['op-112-abuziv-repetare',6500,2000]]){
  const doc=fresh(id);
  doc.items[0].amountLei=amount;
  assert.equal(total().totalHalf15,half,id);
}
console.log('31 fișe · instrucțiuni, separare, praguri, art. 132 și apeluri 112 OK');

form=fresh('rut-depasire-pagube');
assert.match(byId.get('rut-depasire-pagube').complementary,/190 alin. .1¹/);
Object.assign(form,{hasComplementary:true,retPermis:true,dovadaMode:'fara'});
assert.ok(warningsFor('dovadaMode'));
form.dovadaMode='cu15';
assert.ok(!warningsFor('dovadaMode'));
form=fresh('isu-ardere-miristi');
assert.equal(form.items[0].prevArt,'art. 1 pct. 3 lit. r)');
assert.equal(form.items[0].sancArt,form.items[0].prevArt);
form.items[0].amountLei=2500;
assert.equal(total().totalHalf15,500);
form.items[0].prevArt='art. 1 pct. 3 lit. s)';
assert.ok(sandbox.reviewPv().some(x=>x.message.includes('Fișă veche')));
console.log('Regulament art. 190 și HG 537 art. 1 pct. 3 lit. r) OK');

const dog=byId.get('alt-caini-botnita');
assert.deepEqual([dog.minLei,dog.maxLei,dog.sancArt],[1500,3000,'art. 18 alin. (2) lit. c)']);
assert.equal(dog.variants.length,6);
const dogPV=fresh(dog.id), dogItem=dogPV.items[0];
assert.ok(warningsFor('variant'));
assert.equal(total().totalHalf15,750);
for (const [,art] of dog.variants){
  dogItem.variant=art;
  dogItem.prevArt=sandbox.selectedArticle(dog,dogItem);
  assert.equal(dogItem.prevArt,'art. 18 alin. (1) lit. e) raportat la '+art);
  dogItem.eligibility='yes';
  assert.ok(!warningsFor('variant')&&!warningsFor('prevArt'));
}
dogItem.sancArt='art. 18 alin. (2) lit. a)';
assert.ok(sandbox.reviewPv().some(i=>i.blocking&&i.target.includes('prevArt')));
const ci=fresh('alt-ci-expirat'), item=ci.items[0];
assert.equal(total().totalHalf15,250);
assert.equal(item.sancArt,'art. 43 lit. b)');
assert.equal(item.maxLei,1000);
ci.date=ci.actDate='31.12.2026';
item.fact1='31.12.2026';
item.requestStatus='filed';
item.eligibility='yes';
for(const [date,blocked] of [['03.07.2026',true],['04.07.2026',true],['16.12.2026',true],['17.12.2026',false],['31.11.2026',true],['01.01.2027',true]]){
  item.requestDate=date;
  assert.equal(sandbox.reviewPv().some(i=>i.blocking&&i.target.includes('requestDate')),blocked,date);
}
item.requestStatus='absent';
assert.equal(sandbox.identityDeadline(item,'16.12.2026').key,'fact1');
assert.equal(sandbox.identityDeadline(item,'17.12.2026').key,undefined);
assert.equal(sandbox.identityDeadline({...item,fact1:'29.02.2025'},ci.actDate).key,'fact1');
const wood=byId.get('silv-taiere-fara-drept');
assert.ok(wood.isGuideNote && wood.guidance.length>=7);
assert.ok(wood.guidance.some(([,s])=>s.includes('100,01–500') && s.includes('30.000–50.000')));
console.log('CI, câini și regim silvic · termene, variante, sancțiuni și blocaje OK');

assert.equal(new Set(catalog.map(o=>o.reviewFlow)).size,91);
assert.match(byId.get('spec-drone').prevArt,/126 lit\. g/);
assert.match(byId.get('spec-drone').sancArt,/127 alin\. \(1\) lit\. b/);
form=fresh('op-injurii');
assert.ok(warningsFor('opContext'));
Object.assign(form,{actDate:'15.09.2026',actTime:'13:10'});
Object.assign(form.items[0],{opContext:'repeat',firstDate:'12.09.2026',firstTime:'13:11',firstRef:'AB',minLei:1000,maxLei:3000,sancArt:'art. 5 lit. a)',amountLei:1600});
assert.ok(!warningsFor('firstDate')&&!warningsFor('opContext'));
assert.equal(total().totalHalf15,800);
form.items[0].firstTime='13:09';
assert.ok(warningsFor('firstDate'));
form=fresh('op-liniste-noapte');
for(const [time,invalid] of [['07:59',false],['08:00',true],['13:00',false],['14:00',true],['22:00',false]]){
  form.actTime=time;
  assert.equal(warningsFor('actTime'),invalid,time);
}
assert.equal(sandbox.offensePlan(form,byId.get('op-liniste-repetare'),'op').duplicate,true);
form=fresh('rut-lipsa-rca');
assert.ok(warningsFor('retPlacute')&&warningsFor('retTalon'));
Object.assign(form,{retTalon:true,retPlacute:true,hasComplementary:true,dovadaMode:'cu15'});
assert.ok(warningsFor('dovadaMode'));
form.dovadaMode='fara';
assert.ok(!warningsFor('dovadaMode')&&!warningsFor('retPlacute'));
form=fresh('silv-transport-fara-aviz');
Object.assign(form,{absentOrRefuses:true,absentReason:'refuză să semneze',recorded:true});
assert.equal(sandbox.caseState(form).recorded,false);
assert.match(sandbox.caseAdvice(form,2),/30 de zile calendaristice/);
assert.ok(warningsFor('treasuryAccount')&&warningsFor('silvicInstitutionCif'));

form=fresh('silv-transport-fara-aviz-2');
form.silvicVolume='2,50';
assert.ok(warningsFor('woodOrigin'));
Object.assign(form.items[0],{woodOrigin:'illegal',woodPrevious:'2,51'});
const cumulative=()=>sandbox.reviewPv().some(i=>i.blocking&&i.message.includes('Total peste 5,01'));
assert.equal(cumulative(),false);
form.items[0].woodPrevious='2,52';
assert.equal(cumulative(),true);
form.items[0].woodOrigin='documents';
assert.equal(warningsFor('woodOrigin'),false);
assert.ok(sandbox.offensePlan(form,byId.get('silv-transport-fara-aviz-3'),'silvic').duplicate);
assert.ok(sandbox.offensePlan(fresh('rut-lipsa-itp'),byId.get('rut-itp-expirat'),'rutiera').duplicate);

for(const [id,category,show,height,limit] of [
  ['l126-art34-b','F3','','low',50],['l126-art34-b','F2','','high',100],
  ['l126-art34-c','F2','yes','',250],['l126-art34-g','T1','yes','',250],
  ['l126-art34-c','F2','no','',500],['l126-art34-g','F4','','',500]
]){
  const o=byId.get(id);
  const it={pyroCategory:category,pyroRight:'yes',pyroShow:show,pyroHeight:height,pyroDistance:String(limit)};
  assert.equal(sandbox.pyroCheck(o,it)[0],'pyroDistance');
  it.pyroDistance=String(limit-0.01).replace('.',',');
  assert.equal(sandbox.pyroCheck(o,it),null);
  assert.equal(sandbox.pyroCheck(o,{...it,pyroCategory:'F1'})[0],'pyroCategory');
}
const nightCase=byId.get('l126-pirotehnice-contr');
const nightItem={pyroCategory:'F2',pyroRight:'yes',pyroExemption:'no'};
assert.equal(sandbox.pyroCheck(nightCase,nightItem,'05:59'),null);
assert.equal(sandbox.pyroCheck(nightCase,nightItem,'06:00')[0],'actTime');
