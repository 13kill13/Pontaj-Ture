/* Build first. Requires Playwright + Chromium. No use of network beyond loopback. */
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const http=require('node:http');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const dist=path.resolve('dist');
const app=pathToFileURL(path.join(dist,'index.html')).href;
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.pdf':'application/pdf'};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost'),file=path.join(dist,decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));
  if(!file.startsWith(dist+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
async function check(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  const errors=[];
  try{
    const c=await browser.newContext({offline:true,reducedMotion:'reduce',locale:'ro-RO'}),p=await c.newPage();
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,320));});
    p.on('request',req=>{if(/^https?:/.test(req.url())&&new URL(req.url()).hostname!=='127.0.0.1')errors.push('Network: '+req.url());});
    p.setDefaultTimeout(4000);
    const $=s=>p.locator(s).first(),doIt=act=>$('[data-do="'+act+'"]:visible').click();
    const jump=async (k,...args)=>p.evaluate(([k,...args])=>{Future.actions[k](...args);},[k,...args]);
    const go=async r=>{await jump('go',r);await $('body[data-view='+r+']').waitFor();};
    const close=()=>p.evaluate(()=>Future.dismiss());
    const fit=async label=>{const [w,h,W,H]=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
      assert(W<=w+1,label+' width '+W+' > '+w);
      if(label==='calendar'&&w>980)assert(H<=h+1,label+' height '+H+' > '+h);
    };
    await p.goto(app);
    for(const [width,height] of [[1440,900],[1280,720],[1024,768],[390,844],[320,685]]){
      await p.setViewportSize({width,height});
      for(const r of ['calendar','plan','stats','docs','salary','field','books']){
        await go(r);await fit(r);
        if(r==='books')await $('#lawHits .entry').waitFor();
      }
    }
    console.log('7 views × 5 viewports');
    await doIt('menu');await doIt('profile');
    await $('dialog[open] [name=profile]').selectOption({index:2});
    await $('dialog[open] footer .primary').click();
    assert.equal(await p.evaluate(()=>Future.profile().sector),'pfr');
    await doIt('menu');await doIt('settings');await doIt('appearance');
    await $('dialog[open] [name=theme]').selectOption('light');await $('dialog[open] footer .primary').click();
    await go('field');await doIt('op:pv');await fit('phone PV');await doIt('newFile');await close();
    await doIt('op:guides');await fit('phone guides');await doIt('op:scan');await fit('phone scan');await doIt('op:cases');
    await p.setViewportSize({width:1366,height:768});
    await go('calendar');
    const cells=p.locator('.cell:not(.outer)');
    const a=await cells.nth(1).boundingBox(),b=await cells.nth(5).boundingBox();
    await p.mouse.move(a.x+12,a.y+12);await p.mouse.down();
    await p.mouse.move(b.x+12,b.y+12,{steps:10});await p.mouse.up();
    assert.equal(await p.locator('dialog[open]').count(),1);
    assert.equal((await $('dialog[open] [name=to]').inputValue()).slice(-2),'06');await close();
    await p.evaluate(()=>{Future.ui.month='2026-03';Future.render();});
    await fit('calendar');await doIt('today');
    const checks=await p.evaluate(()=>{
      const F=Future,x=F.create('Test'),y=F.create('Test 2');
      x.days[F.add(F.first(),-1)]={t:'N'};
      x.days[F.first()]={t:'L'};y.days[F.first()]={t:'N'};
      const [pair]=F.windows(x,y,0,1440,60);
      const old={name:'Import',types:[{id:'N',hours:9,clock:{start:'21:00'}}],assignments:{'2026-1-2':['N'],'2026-1-3':[]}};
      const imp=F.parseImport(old)[0];
      return [pair.a,pair.b,F.stats(x).night,F.stats(x).hours,imp.days['2026-01-02'].start,F.parseImport({calendars:F.db.calendars}).length];
    });
    assert.deepEqual(checks,[420,1140,6,7,'21:00',2]);
    await go('calendar');await doIt('view:year');assert.equal(await p.locator('.annual button').count(),12);
    await doIt('view:month');
    const day=await p.evaluate(()=>Future.today());
    await doIt('day:'+day);
    await $('dialog [name=note]').fill('Exemplu <em>test</em>');
    await $('dialog footer button').click();
    assert.equal(await p.evaluate(()=>Future.cal().days[Future.today()].note),'Exemplu <em>test</em>');
    await p.reload();assert.equal(await p.evaluate(()=>Future.cal().days[Future.today()].note),'Exemplu <em>test</em>');
    await doIt('add');await doIt('leave');await $('dialog[open] footer button').click();
    assert.equal(await p.evaluate(()=>Future.entry(Future.cal(),Future.today()).t),'CO');
    await jump('undo');
    await go('plan');
    const patterns=await p.locator('[name=pattern] option').allTextContents();
    for(const k of patterns){
      await $('select[name=pattern]').selectOption({label:k});
      assert(await p.locator('#preview .sequence span').count()>=28);
      assert(!await p.locator('#preview .blank').count(),k);
    }
    await $('select[name=pattern]').selectOption({label:'12/24-12/48'});
    await $('#cycle .primary').click();await $('body[data-view=calendar]').waitFor();
    await jump('undo');
    await doIt('compare');await $('button[data-do^="overlay:"]').click();
    await doIt('endCompare');
    await go('stats');await doIt('formula');
    assert(!/verifică/i.test(await $('output').innerText()));await close();
    await go('salary');const before=await $('#net .number').innerText();await $('[name=brut]').fill('5850');
    assert.notEqual(await $('#net .number').innerText(),before);
    await go('docs');await doIt('sheet');assert(await p.locator('article tr').count()>=29);await close();
    await doIt('showQR');await $('.qr img').waitFor();await close();
    console.log('Calendar, changes, undo, plans, compare, salary, formula, documents');
    await go('field');await $('[name=branch]').selectOption('igpf');await $('#caseQuery').fill('undite');
    assert.match(await $('#hits .entry').innerText(),/pescuit/i);
    await $('#hits .entry').click();await $('dialog [data-do^="read:"]').click();
    await p.waitForFunction(()=>document.querySelector('.reader-body')?.textContent.length>150);
    assert(await $('.reader-body mark').count());await close();
    const info=await p.evaluate(()=>{
      const all=OperativeLaws.getAllOffenses();
      for(const o of all){Future.actions.case(o.id);Future.close();}
      return ['op','rutiera','op'].map((m,i)=>all.filter(o=>o.defaultModel===m&&o.classification.startsWith('Contravenție'))[i===2?1:0].id);
    });
    await jump('file',info[0]);await doIt('step:0:1');await $('[name=fullName]').fill('Persoană fictivă');
    await doIt('step:0:2');await $('.practice[open] form textarea').fill('Exercițiu local fictiv');
    await doIt('step:0:3');await $('[name=presence]').selectOption('absent');assert(!await $('[name=receiptMode]').isVisible());
    await doIt('step:0:4');await doIt('sheetPv');assert.match(await $('.pv-page').innerText(),/Exercițiu local fictiv/);
    await doIt('copy:2');await doIt('over');assert.equal(await p.locator('.pv-page').count(),2);await doIt('over');await doIt('copy:3');
    await close();await jump('file',info[1]);await $('.practice[open]').waitFor();await close();
    await jump('file',info[2]);await doIt('attach:'+info[2]+':0');await $('.practice[open]').waitFor();
    assert.equal(await p.locator('dialog[open] textarea').count(),2);await close();
    assert.equal(await p.locator('#canvas [data-do^="draft:"]').count(),2);
    await doIt('newFile');await doIt('attach:'+info[0]+':new');await $('.practice[open]').waitFor();await close();
    assert.equal(await p.locator('#canvas [data-do^="draft:"]').count(),3);
    assert(!await p.evaluate(()=>JSON.stringify(localStorage).includes('Exercițiu local fictiv')));
    await doIt('op:guides');await doIt('quiz');await $('dialog[open] button.entry').click();
    assert(await $('.correct').count());await close();
    await p.evaluate(()=>{
      for(const [key,n] of [['chapter',OperativeGuides.CHAPTERS.length+OperativeLaws.RETRAINING_GUIDES.length],['checklist',OperativeGuides.CHECKLISTS.length+OperativeData.PROCEDURES.length],['blank',OperativeLaws.TIPIZATE.length]]){
        for(let i=0;i<n;i++){Future.actions[key](i);Future.close();}
      }
    });
    await doIt('op:scan');await doIt('mode:vin');await $('#scanForm textarea').fill('WVWZZZ1JZXW000001');await $('#scanForm .primary').click();
    assert.match(await $('#scanResult').innerText(),/Germania/);
    await go('books');await doIt('shelf:work');await doIt('shelf:help');await $('#canvas [data-do^="guideText:"]').click();await close();
    await doIt('shelf:law');assert.equal(await p.locator('#lawHits .entry').count(),222);
    await doIt('sis');await $('.sis-grid button').click();await close();
    await doIt('find');await $('.finder input').fill('undite');assert.match(await $('#results').innerText(),/pescuit/i);await close();
    console.log('Search, 91 cases, references, PV paths, exercises, VIN, 222 books, SIS');
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    await c.setOffline(false);await p.goto('http://127.0.0.1:'+server.address().port+'/');
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:45000});
    await doIt('help');await p.waitForFunction(()=>document.querySelector('#offlineInfo')?.textContent.includes('Disponibil offline'));
    await close();
    await c.setOffline(true);await p.reload();await go('books');
    await $('#lawHits .entry').click();await p.waitForFunction(()=>document.querySelector('.reader-body')?.textContent.length>200);
    assert.deepEqual(errors,[]);
    console.log('Offline reload and reader OK');
    const mobile=await browser.newContext({offline:true,isMobile:true,hasTouch:true,viewport:{width:375,height:812},deviceScaleFactor:2,locale:'ro-RO'});
    const phone=await mobile.newPage();phone.setDefaultTimeout(4500);
    phone.on('pageerror',err=>errors.push(err.message));
    await phone.goto(app);
    const tap=k=>phone.locator('[data-do="'+k+'"]:visible').last().tap();
    await tap('view:orbit');
    const at=await phone.locator('.dial').boundingBox();
    await phone.touchscreen.tap(at.x+at.width*.9,at.y+at.height*.5);
    const value=Number(await phone.locator('.dial').getAttribute('aria-valuenow'));
    assert(value>=7&&value<=10);
    await phone.locator('.world').tap();
    await phone.locator('dialog[open] [name=note]').fill('Telefon');
    await phone.locator('dialog[open] footer .primary').tap();
    assert.equal(await phone.evaluate(()=>Future.cal().days[Future.ui.selected].note),'Telefon');
    await phone.locator('#phone [href="#field"]').tap();await tap('op:pv');await tap('genericBlank');
    await tap('copy:2');await tap('zoom');await tap('zoom');await tap('copy:3');
    assert(await phone.locator('dialog[open] .pv-page').count());
    assert.deepEqual(errors,[]);
    console.log('Touch emulation · Orbit, day edit, PV zoom and copy navigation OK');
  }finally{await browser.close();server.close();}
}
check().catch(e=>{console.error(e);process.exitCode=1;});
