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
  assert.equal(rec.lawUrl,'https://legislatie.just.ro/Public/DetaliiDocument/29296');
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
