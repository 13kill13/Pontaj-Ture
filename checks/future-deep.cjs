/* Uses the real file:// preview, with networking disabled. */
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  const errors=[];
  try{
    const c=await browser.newContext({offline:true,locale:'ro-RO',reducedMotion:'reduce'}),p=await c.newPage();
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(3500);
    await p.goto(pathToFileURL(path.resolve('dist/index.html')).href);
    const result=await p.evaluate(()=>{
      const F=Future,E=CalcEngine,m='2026-03',c=F.create('Test');c.norms[m]=168;c.opening={[m]:29};
      const make=(i,t,hours)=>{c.days[m+'-'+F.pad(i)]={t,hours,start:t==='Z'?'06:00':'18:00'};};
      for(let i=1;i<=7;i++)make(i,'Z',14);
      for(let i=8;i<=15;i++)make(i,'N',13);
      c.days[m+'-01']=F.ledger.mark(c,c.days[m+'-01'],{t:'X'});
      c.days[m+'-17']={t:'R',credit:13};c.days[m+'-18']={t:'R',credit:13};
      const run=c=>F.stats(c,m).ledger.vars;
      const a=run(c);
      c.days['2026-04-01']={t:'L'};const april=F.stats(c,'2026-04').ledger.vars.RP;
      c.carry={[m]:{manual:true,v:71}};
      const fixed=F.stats(c,'2026-04').ledger.vars.RP;
      const restored=F.parseImport({calendars:[c]})[0];
      const b=run(restored);
      const templates=Object.keys(E.templates()).map(k=>{
        c.calc={profiles:[E.newProfile(k,'x')],activeId:'x'};
        const r=F.stats(c,m).ledger;
        F.parseImport({calendars:[c]});return Object.keys(r.errors).length;
      });
      const night=F.create('N');
      night.days['2026-03-31']={t:'Z',start:'13:00',hours:4,moreStart:'22:00',moreHours:6};
      const marches=F.stats(night,m),aprils=F.stats(night,'2026-04');
      const earlier=F.parseImport({assignments:{'2026-3-3':['Z','R']},types:[{id:'Z',hours:14,clock:{start:'06:00'}}]})[0];
      return {templates,values:[a.ThP,a.RC,a.TL,a.O,a.HP,a.S,a.Report,april,fixed,b.ThP,b.TL,b.RC,run(earlier).RC],split:[marches.hours,marches.night,aprils.hours,aprils.night]};
    });
    assert.deepEqual(result.values,[202,26,14,142,162,20,23,23,71,202,14,26,14]);
    assert.deepEqual(result.split,[6,2,4,4]);
    assert.deepEqual(result.templates,Array(12).fill(0));
    console.log('12 profiles · cancellation / recovery · carry chain · split across month · backup OK');
    const forms=await p.evaluate(()=>{
      const F=Future,{api,fresh,issues,restore}=F.pv;
      let eligible=0,sheets=0;const bad=[];
      for(const rule of F.field.cases){
        if(!F.field.eligible(rule))continue;
        eligible++;
        try{
          const p=fresh(rule.defaultModel);p.personType=rule.person||'pf';api.use(p,'all');
          if(!api.add(rule.id))throw Error('add');
          api.caseInputs(rule,p.items[0],0);issues(p);
          const again=restore(JSON.parse(JSON.stringify({version:'PT-PV-1',pv:p})));
          if(again.items[0].offenseId!==rule.id)throw Error('restore');
          for(const j of [1,2,3]){
            for(const warning of [false,true]){
              p.absentOrRefuses=warning;p.absentReason='nu este de față';p.personType=rule.person||'pf';
              p.items[0].mode=warning?'avertisment':'amenda';
              api.use(p,'all');api.caseAdvice(p,j);api.caseMeasures(p,j);
              const html=api.renderSheet(j,false,true);
              if(!html.includes('pv-page')||/NaN|undefined|\[object Object\]/.test(html))throw Error('invalid content '+j);
              sheets++;
            }
          }
        }catch(e){bad.push(rule.id+' · '+e.message);}
      }
      for(const model of Object.keys(OperativeData.PV_MODELS)){
        api.use(fresh(model),'all');api.copyGuide(model);
        for(const n of [1,2,3])if(!api.renderSheet(n,true,false).includes('pv-page'))bad.push(model);
      }
      return {bad,eligible,sheets};
    });
    assert.deepEqual(forms.bad,[]);console.log(forms);
    const call=(k,...args)=>p.evaluate(([k,...a])=>{Future.actions[k](...a);},[k,...args]);
    const act=s=>p.locator('[data-do="'+s+'"]:visible').last().click();
    const dismiss=()=>p.evaluate(()=>Future.dismiss());
    const route=async k=>{await call('go',k);await p.waitForSelector('body[data-view="'+k+'"]');};
    const issue=async k=>{
      const bad=await p.evaluate(()=>{
        const el=[...document.querySelectorAll('dialog[open] .content')].at(-1)||document.documentElement;
        return el.scrollWidth-el.clientWidth;
      });
      if(bad>2)errors.push(k+' width exceeds screen by '+bad);
    };
    for(const [width,height] of [[1440,900],[1024,710],[390,844],[320,667]]){
      await p.setViewportSize({width,height});
      await route('calendar');await act('view:orbit');await issue('orbit'+width);
      await p.locator('.dial').focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');
      await issue('day'+width);await dismiss();await act('view:month');
      await route('stats');
      for(const name of ['sdsl','year','ledger','rhythm']){await act('report:'+name);await issue(name+width);}
      await act('studio');
      for(const k of ['roles','formulas','categories','bindings','cards','constants']){
        await act('modeLedger:'+k);await act('rule:0');await issue(k+width);await p.keyboard.press('Escape');
      }
      await act('applyStudio');await dismiss();
      await call('variants');await issue('variants'+width);await dismiss();
      await route('field');await call('op','pv');
      const id=await p.evaluate(()=>Future.field.memory.pvs.length);
      await call('attach','igpf-zona-frontiera','new');await p.waitForSelector('.practice[open]');
      for(let i=0;i<5;i++){
        await act('step:'+id+':'+i);
        if(i===2)await p.locator('.practice [data-it-k=mode]').selectOption('avertisment');
        if(i===3){await p.locator('.practice [name=presence]').selectOption('no');await p.locator('.practice [name=hasWitness]').check();}
        await issue('step '+i+' '+width);
      }
      await act('sheetPv');await issue('sheet'+width);
      const edit=p.locator('.sheets [data-sheet-key][role=button]').first();await edit.click();
      await p.locator('dialog[open] [name=value]').last().fill('TEST');await p.locator('dialog[open] footer .primary').last().click();
      await act('copy:2');await act('copy:3');await dismiss();
      await call('op','scan');await issue('verification'+width);await call('op','guides');await issue('guide'+width);
      await route('books');await act('shelf:work');await issue('work'+width);await act('shelf:law');
      console.log('Flows at '+width+' OK');
    }
    const other=await p.evaluate(()=>{
      const F=Future,code=PTTransfer.b64UrlEncode(JSON.stringify({ptQr:1,n:'Coleg',y:2026,m:2,d:{'2026-03':'2:N,3:Z+R,4:S1'}}));
      const a=F.parseImport(F.decodeTransfer('PTQ1:'+code))[0],b=F.parseImport(F.decodeTransfer('#coleg='+code))[0];
      const text='PTF1:'+PTTransfer.b64UrlEncode(JSON.stringify({ptFuture:1,month:'2026-03',days:[['day','07:00',4,'17:00',4]]}));
      const later=F.parseImport(F.decodeTransfer(text))[0];
      const h=F.events('2026');
      const r=F.pv.forOutput({items:[],hasWitness:true,personType:'pj',fullName:'NEVER',cnp:'NEVER',objections:'NEVER',witName:'NEVER',
        confItems:'NEVER',receiptSeries:'NEVER',hasObjections:false,transCity:'NEVER'});
      F.ui.month='2026-03';F.render();
      return [a.days['2026-03-03'].under.t,b.days['2026-03-02'].t,later.days['2026-03-01'].moreStart,
        h.some(v=>v.cat==='vacanta'&&v.from==='2026-01-01'),JSON.stringify(r).includes('NEVER'),F.payDays(later,7)];
    });
    assert.deepEqual(other,['Z','N','17:00',true,false,{normal:0,double:1,extra:1}]);
    for(const [width,height] of [[1366,768],[320,667]]){
      await p.setViewportSize({width,height});
      await route('plan');await act('holidays');await issue('holidays'+width);
      await p.locator('dialog[open] [data-cat=vacanta]').click();await dismiss();
      await act('types');await act('newtype');
      const field=k=>p.locator('dialog[open] [name='+k+']').last();
      await field('kind').selectOption('rec');
      await field('name').fill('Repaus '+width);await field('role').selectOption('free');
      await issue('types'+width);
      await p.locator('dialog[open] footer .primary').last().click();
      assert.equal(await p.evaluate(()=>Future.cal().types.at(-1)?.role),'free');
      await route('salary');await act('rates');await field('rate').fill('135');
      await issue('rates'+width);await p.locator('dialog[open] footer .primary').last().click();
      assert.equal(await p.evaluate(()=>Future.cal().payPerShift),135);
      await route('docs');await act('calendarPrint');await issue('print'+width);
      assert.equal(await p.locator('.gridPrint>div').count(),31);await dismiss();
      await act('showQR');const raw=await p.locator('dialog[open] textarea').inputValue();
      assert(raw.startsWith('PTF1:'));await dismiss();await act('import');
      await p.locator('dialog[open] textarea').fill(raw);
      await issue('import'+width);await dismiss();
      await call('practice');await p.locator('dialog[open] .answer').first().click();await issue('practice'+width);await dismiss();
      await route('field');await call('op','pv');await act('genericBlank');
      await act('printAll');assert.equal(await p.locator('.printsheet').count(),3);await dismiss();
      const seq=await p.evaluate(()=>Future.field.memory.pvs.length);
      await call('attach','igpf-zona-frontiera','new');await act('step:'+seq+':1');await act('mrzPv');
      const lines=['P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<','L898902C36UTO7408122F1204159ZE184226B<<<<<10'];
      await p.locator('textarea[aria-label="Linii MRZ"]').fill(lines.join('\n'));
      await p.locator('dialog[open] .primary').last().click();
      assert.match(await field('fullName').inputValue(),/ERIKSSON/i);
      await field('birthDate').fill('01.01.1980');
      await act('step:'+seq+':2');await p.locator('.practice [data-it-k=mode]').selectOption('avertisment');
      await act('step:'+seq+':4');
      await act('logPv');await p.locator('dialog[open] footer .primary').last().click();
      await act('logPv');await p.locator('dialog[open] footer .primary').last().click();
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('pt:future-ish:activity:1')).length),width===1366?1:2);
      assert(!await p.evaluate(()=>JSON.stringify(localStorage).toUpperCase().includes('ERIKSSON')));
      await dismiss();await act('activity');await issue('activity'+width);await dismiss();
      console.log('Legacy QR + tools + MRZ + anonymous register at '+width+' OK');
    }
    for(const [width,height] of [[1280,720],[320,620]]){
      await p.setViewportSize({width,height});
      for(const view of ['calendar','plan','stats','docs','salary','field','books']){
        await route(view);await call('tour');await p.locator('.coach[open]').waitFor();
        for(let i=0;i<8;i++){
          if(!await p.locator('.coach[open]').count())break;
          const guide=await p.evaluate(()=>{
            const [mark,box]=['i','section'].map(s=>document.querySelector('.coach[open]>'+s).getBoundingClientRect());
            return box.left>=0&&box.right<=innerWidth+1&&box.bottom<=innerHeight+1&&mark.bottom>0&&mark.top<innerHeight&&
              (mark.top>=box.bottom||box.top>=mark.bottom);
          });
          if(!guide)errors.push(view+' guide '+i+' on '+width);
          await p.locator('.coach[open] #nextTip').click();
        }
      }
      await route('docs');await act('request');
      const f=k=>p.locator('dialog[open] [name='+k+']').last(),submit=()=>p.locator('dialog[open] footer .primary').last().click();
      await f('to').fill('Exemplu');await f('user').fill('Test');
      await submit();await f('text').fill('Cerere fictivă');await submit();
      assert.equal(await p.locator('dialog[open] .paper p').innerText(),'Cerere fictivă');await dismiss();
      await route('calendar');await call('appearance');await f('panels').selectOption('none');await submit();
      assert(!await p.locator('.insights').count());await call('appearance');await p.locator('dialog[open] .restoreLook').click();await submit();
      assert(await p.locator('.insights').count());console.log('Guidance + application + layout at '+width+' OK');
    }
    await p.setViewportSize({width:1280,height:720});await route('field');await call('op','pv');
    const blanks=await p.evaluate(()=>OperativeLaws.TIPIZATE.map((t,i)=>t.pvModel?'blank:'+i:'').filter(Boolean));
    for(const action of [...blanks,'genericBlank']){
      await act(action);await act('printAll');
      const data=await p.pdf({format:'A4',preferCSSPageSize:true});
      const pages=data.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length;
      assert.equal(pages,3,action+' A4 pages');
      await dismiss();
    }
    console.log('One page per copy · all blank PV models OK');
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
