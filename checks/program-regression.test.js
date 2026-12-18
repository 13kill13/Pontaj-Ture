const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../app'),'utf8');
const sandbox=vm.createContext({
  patternById:c=>({zile:c.pattern}),
  typeById:(c,id)=>({id,group:id==='CO'?'leave':'work'}),
  isBlankShift:t=>t.id==='L',
  key:(y,m,d)=>[y,m+1,d].join('-'),
  daysInMonth:(y,m)=>new Date(y,m+1,0).getDate(),
  cal:()=>calendar,uiChoice:async()=>answer,uiToast:()=>{},
  saveState:()=>{},renderAll:()=>{},activateWizard:()=>{},window:{}
});
vm.runInContext(source.slice(source.indexOf('function patternPlan('),source.indexOf('// ---------- Compute ----------')),sandbox);
let calendar,answer;
const fixture=()=>({pattern:['Z','L'],year:2028,month:1,genStart:27,genScope:'month',
  assignments:{'2028-2-27':['N','CO'],'2028-2-28':['L'],'2028-1-2':['N']},
  blankDays:{'2028-2-28':true,'2028-1-2':true}});
(async()=>{
  for(answer of [null,3,0,1,2]){
    calendar=fixture();
    const plan=sandbox.patternPlan(calendar);
    assert.equal(plan.shifts.length,2);
    assert.equal(plan.conflicts,1);
    await sandbox.generatePattern();
    if(answer===null||answer===3){assert.deepEqual(calendar,fixture());continue;}
    assert.deepEqual([...calendar.assignments['2028-2-27']],[['N','CO'],['N','CO','Z'],['CO','Z']][answer]);
    assert.deepEqual(calendar.blankDays,fixture().blankDays);
    assert.deepEqual(calendar.assignments['2028-2-28'],['L']);
    assert.deepEqual([...calendar.assignments['2028-2-29']],['Z']);
  }
  calendar=fixture();
  calendar.genStart=30;
  assert.ok(sandbox.patternPlan(calendar).error);
  Object.assign(calendar,{genScope:'range',rangeFrom:{y:2028,m:11,d:31},rangeTo:{y:2029,m:0,d:2}});
  assert.equal(sandbox.patternPlan(calendar).shifts[1].k,'2029-1-2');
  calendar.rangeTo={y:2028,m:1,d:30};
  assert.ok(sandbox.patternPlan(calendar).error);
  calendar.rangeTo.d=29;
  assert.ok(sandbox.patternPlan(calendar).error);
  console.log('Program · repaus, concedii, conflicte, an bisect și intervale OK');
})().catch(err=>{console.error(err);process.exitCode=1;});
