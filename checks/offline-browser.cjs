/* Run after npm run build with Playwright available. No real accounts or external writes. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve(__dirname,'../dist');
const types={svg:'image/svg+xml',png:'image/png',ttf:'font/ttf',js:'text/javascript',html:'text/html',css:'text/css',json:'application/json',pdf:'application/pdf'};
let sisRequests=0,stalePage=false;
const server=http.createServer((req,res)=>{
  let p=decodeURIComponent(req.url.split('?')[0]);
  if(p.endsWith('.html')){res.writeHead(308,{Location:p==='/index.html'?'/':p.slice(0,-5)});return res.end();}
  if(p==='/')p='/index.html';
  if(/^\/legislatie\/[a-z0-9]+$/.test(p))p+='.html';
  if(['/instalare','/iphone','/calculator-salariu'].includes(p))p+='.html';
  const file=path.resolve(root,'.'+p);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);return res.end();}
  res.setHeader('content-type',types[p.split('.').at(-1)]||'application/octet-stream');
  // Simulate a stale CDN response during rollout. Installation must retry.
  if(p==='/index.html'&&req.url.startsWith('/?v=')&&!stalePage){
    stalePage=true;
    return res.end('<html>previous edition</html>');
  }
  if(p==='/legislatie/ue1862.pdf'&&++sisRequests===1)return res.end('%PDF-1.6 obsolete');
  fs.createReadStream(file).pipe(res);
});
server.listen(0,'127.0.0.1',async()=>{
  const base='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
  try{
    const context=await browser.newContext({viewport:{width:390,height:844}});
    const errors=[];
    context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
    await context.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
    let page=await context.newPage();
    page.setDefaultTimeout(7500);
    await page.goto(base);
    await page.waitForFunction(()=>navigator.serviceWorker.controller&&document.querySelector('[data-offline-status]').textContent.includes('Disponibil'));
    assert.ok(stalePage,'testul trebuie să simuleze o versiune veche a paginii');
    assert.ok(sisRequests>=2,'un PDF vechi nu poate intra în copia offline');
    await page.evaluate(async()=>{
      useLocalAccount({id:'one',email:'one@example.invalid'});
      PontajOffline.remember(currentUser);
      await PontajOffline.enable(currentUser,'local-test-code');
      OperativeModule.grantVerified({verified:true,method:'supabase',branch:'igpf',rights:{branches:['igpf'],menus:['leg','pv','verify'],categories:['silvic','frontiera']}});
      cal().assignments['2026-12-29']=['Z'];saveState();
    });
    await page.close();
    await context.setOffline(true);
    page=await context.newPage();
    page.setDefaultTimeout(6500);
    await page.goto(base+'/index.html?start=offline');
    assert.equal(await page.evaluate(()=>currentUser?.id),'one');
    assert.equal(await page.evaluate(()=>cal().assignments['2026-12-29']?.[0]),'Z');
    assert.ok(await page.evaluate(()=>OperativeModule.isVerified()));
    const ocr=await page.evaluate(async()=>{
      const worker=await Promise.race([OperativeScanners.getOcrWorker(),new Promise(resolve=>setTimeout(resolve,12000))]);
      return !!worker?.recognize;
    });
    assert.ok(ocr,'OCR engine offline');
    const info=await page.evaluate(async()=>{
      const files=['/','/instalare','/iphone','/calculator-salariu','/modules/operative-laws.js','/modules/operative-guides.js','/modules/operative-admin.js','/vendor/ocr/ocrb.traineddata.gz','/vendor/qr/jsQR.js'];
      for(const path of files)if(!(await fetch(path)).ok)throw Error(path);
      const slice=await fetch('PV%20Contraventie.pdf',{headers:{Range:'bytes=0-31'}});
      return [slice.status,(await slice.arrayBuffer()).byteLength,OperativeLaws.getAllOffenses().length];
    });
    assert.deepEqual(info,[206,32,91]);
    // Repornire fără internet. Verificăm și articole repetate în anexe.
    await page.evaluate(()=>goToSection('sec-info',['sectors']));
    const sector=page.locator('#sector-poll');
    await sector.waitFor();
    await page.selectOption('[name=q-y]','2026');
    for(const width of [1366,320,390]){
      await page.setViewportSize({width,height:844});
      await page.selectOption('[name=q-d]','anp');
      await page.click('[data-topic="1"]');
      await page.click('[data-sector-ref="omj778:1"]');
      await page.locator('.reader-body').filter({hasText:'70%'}).waitFor();
      assert.equal(await page.locator('.reader-tools > a').getAttribute('href'),'https://legislatie.just.ro/Public/DetaliiDocument/309552');
      assert.ok(await page.locator('.sector-reader').evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.scrollHeight<=d.clientHeight+1),'reader overflow '+width);
      await page.click('.sector-reader [data-done]');
      assert.ok(await sector.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'sector overflow '+width);
    }
    await page.selectOption('[name=q-y]','2027');
    assert.equal(await page.locator('[data-sector-ref="omj778:1"]').count(),0);
    await page.locator('#sector-poll [data-sector-ref="oug54:36"]').first().click();
    await page.locator('.reader-body').filter({hasText:'maximum 40%'}).waitFor();
    await page.click('.sector-reader [data-done]');
    await page.selectOption('[name=q-d]','med');
    await page.click('[data-topic="1"]');
    await page.locator('[data-sector-ref="l153:2@4"]').first().click();
    await page.locator('.reader-body').filter({hasText:'continuității activității'}).waitFor();
    await page.click('.sector-reader [data-back]');
    await page.locator('.reader-tools input').fill('muncii 53');
    await page.locator('.reader-pick').first().click();
    await page.locator('.reader-nav input').fill('122');
    await page.locator('.reader-body').filter({hasText:'90 de zile'}).waitFor();
    await page.locator('.reader-nav input').fill('salariatii');
    await page.locator('.reader-body mark').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.sector-reader').waitFor({state:'detached'});
    await page.selectOption('[name=q-d]','trans');
    assert.match(await sector.textContent(),/maximum 10 ore/i);
    await page.selectOption('[name=q-s]','logistic');
    assert.doesNotMatch(await sector.textContent(),/maximum 10 ore/i);
    await page.selectOption('[name=q-d]','med');
    await page.click('#sec-apply');
    assert.equal(await page.locator('#tura-type').inputValue(),'7/5-medic');
    assert.deepEqual(await page.evaluate(()=>currentSequence(cal())),['M7','M7','M7','M7','M7','L','L']);
    assert.equal(await page.evaluate(()=>cal().assignments['2026-12-29']?.[0]),'Z');

    await page.evaluate(()=>{
      document.querySelector('#nav-operativ').click();
      OperativeModule.findLaw('l176');
    });
    assert.equal(await page.locator('.op-off-list .op-off-card').count(),5);
    assert.equal(await page.locator('.op-subtabs [data-st="proc"]').count(),0);
    await page.locator('#op-help').click();
    await page.locator('.pt-tour .primary').click();
    assert.match(await page.locator('.pt-tour small').textContent(),/2 /);
    await page.keyboard.press('Escape');
    await page.evaluate(async()=>{
      cal().assignments['2026-12-30']=['N'];saveState();
      await doAccountLogout();
      useLocalAccount({id:'two',email:'two@example.invalid',_offline:true});
    });
    assert.equal(await page.evaluate(()=>cal().assignments['2026-12-30']),undefined);
    assert.equal(await page.evaluate(()=>OperativeModule.isVerified()),false);
    await page.evaluate(async()=>{
      cal().assignments['2026-12-31']=['Z'];saveState();await doAccountLogout();
      openAccountModal();
    });
    await page.fill('#auth-email','one@example.invalid');
    await page.fill('#auth-pass','invalid-code');
    await page.click('#offline-login');
    await page.waitForSelector('#auth-msg:not([hidden])');
    assert.equal(await page.evaluate(()=>currentUser),null);
    await page.fill('#auth-pass','local-test-code');
    await page.click('#offline-login');
    await page.waitForFunction(()=>currentUser?.id==='one');
    assert.equal(await page.evaluate(()=>cal().assignments['2026-12-30'][0]),'N');
    assert.equal(await page.evaluate(()=>cal().assignments['2026-12-31']),undefined);
    assert.equal(await page.evaluate(()=>state.pendingSync&&localCloudDirty&&cloudPending),true);
    assert.ok(await page.evaluate(()=>OperativeModule.isVerified()));
    await page.evaluate(()=>{
      OperativeModule.setSubtab('tipizate');
    });
    await page.locator('[data-preview-form]').first().click();
    await page.locator('[data-sheet="3"]').click();
    assert.equal(await page.locator('.pt-paper-dialog .pv-page').count(),1);
    await page.locator('[data-close]').click();
    await page.evaluate(()=>OperativeModule.openVerifier(3));
    await page.evaluate(()=>{
      document.getElementById('v-mrz-in').value='IDROUPOPESCU<<ANDREI<<<<<<<<<<<<<<<<\nRX123456<9ROU9005156M320515014100100';
      document.getElementById('v-mrz-go').click();
    });
    assert.match(await page.locator('#v-mrz-out').textContent(),/CNP · .*15.05.1990/);
    await page.evaluate(()=>{
      OperativeModule.setSubtab('tipizate');
      document.querySelector('[data-load-pv-tpl][data-blank="0"]').click();
    });
    await page.locator('.pv-page:visible [data-sheet-key="agentName"]').first().click();
    await page.locator('#dlg-in').fill('Agent <local>');
    await page.keyboard.press('Enter');
    assert.match(await page.locator('.pv-page:visible').first().textContent(),/Agent <local>/);
    await page.getByText('Compară cu formularul alb',{exact:true}).click();
    assert.equal(await page.locator('.pt-overlay .pv-page').count(),2);
    await page.locator('[data-close]').click();
    const counts=await page.evaluate(async()=>{
      const values=[];
      for(const path of ['lege-176-2024.pdf','lege-141-2025.pdf']){
        const resp=await fetch(path,{headers:{Range:'bytes=0-3'}});
        values.push(await resp.text());
      }
      return values;
    });
    assert.deepEqual(counts,['%PDF','%PDF']);
    assert.deepEqual(await page.evaluate(()=>[planningLimit('pol',2026,160,63).remaining,planningLimit('isu',2026,160,65).remaining,planningLimit('anp',2027,160,65).cap,planningLimit('jand',2027,160,65).remaining,planningLimit('pfr',2026,160,64).remaining,planningLimit('local',2026,160,65),planningLimit('anp',2028,160,65)]),[1,-1,64,-1,0,null,null]);
    await context.setOffline(false);
    const sent=await page.evaluate(async()=>{
      const sent=[];
      supabaseClient.from=table=>{
        const req={eq(){return req},select(){return req},maybeSingle(){return {data:null}},upsert(row){sent.push([table,row.user_id,row.config_json.calendars[0].assignments]);return req}};
        return req;
      };
      supabaseClient.channel=()=>({on(){return this},subscribe(){return this}});
      supabaseClient.rpc=async()=>({error:'fixture'});
      await pushToSupabase();
      if(sent.length)throw Error('Local-only profile contacted cloud');
      await connectAccount({id:'one',email:'one@example.invalid'},true);
      return sent;
    });
    assert.deepEqual(sent,[['user_data','one',{'2026-12-29':['Z'],'2026-12-30':['N']}]]);
    await page.evaluate(async()=>{
      window.fixtureRoles={owner:true,roles:[],menus:['*'],categories:['*'],branches:['*']};
      const requests=[{user_id:'two',full_name:'Cont test',email:'two@example.invalid',status:'approved',branch:'op'},{user_id:'one',full_name:'Titular',status:'approved',branch:'all'}];
      supabaseClient.rpc=async(name,args)=>{
        const data={
          pt_rights:window.fixtureRoles,
          get_operative_my_status:{is_admin:window.fixtureRoles.owner,access:{approved:true,status:'approved',branch:'op'}},
          admin_list_operative_requests:{ok:true,requests},admin_list_codes:{ok:true,codes:[]},pt_pending:[],
          pt_set_permissions:args?.p_values||{roles:['approve','chat'],branches:['igpf'],menus:['leg'],categories:['frontiera']}
        }[name];
        return {data};
      };
      supabaseClient.from=()=>({select(){return this},eq(){return this},order(){return this},async limit(){return {data:[]}}});
      await OperativeAdmin.refreshStatus(true);
      OperativeModule.setSubtab('admin');
    });
    await page.locator('.pt-permissions > button').click();
    assert.equal(await page.locator('.pt-permissions input[name=roles]:checked').count(),2);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'admin overflow');
    await page.locator('[data-sel-req="one"]').click();
    assert.equal(await page.locator('#adm-reject').count(),0);
    await page.locator('[data-asub="history"]').click();
    await page.locator('#pt-export-log').waitFor();
    await page.locator('[data-asub="legislation"]').click();
    assert.equal(await page.locator('.sync-hub [data-method]').count(),5);
    for (const width of [1366,320,390]) {
      await page.setViewportSize({width,height:844});
      for (const method of ['browser','pc','termux','handler','github']) {
        await page.click('[data-method="'+method+'"]');
        const files=await page.locator('#sh-panel a[download]').evaluateAll(links=>links.map(a=>a.download));
        assert.ok(files.length && files.every(file=>fs.statSync(path.join(root,'sync',file)).size>0));
        assert.ok(await page.locator('#sh-panel').evaluate(p=>p.scrollWidth<=p.clientWidth+1),method+' overflow at '+width);
        if(method==='handler'){
          assert.equal(await page.locator('[href="pontaj-sync://run"]').count(),1);
          await page.click('[data-switch="pc"]');
          await page.locator('[download="sync-pc.zip"]').waitFor();
        }
        if(method==='github'){
          assert.equal(await page.locator('[data-runner="self-hosted"]').getAttribute('aria-pressed'),'true');
          await page.locator('#sh-environment').filter({hasText:'PONTAJ_SELF_HOSTED'}).waitFor();
          await page.click('[data-runner="cloud"]');
          await page.click('[data-runner="self-hosted"]');
        }
        if(process.env.SYNC_SHOTS && width!==320 && ['github','termux','pc'].includes(method)){
          await page.locator('.sync-hub').screenshot({path:path.join(process.env.SYNC_SHOTS,method+'-'+width+'.png')});
        }
      }
    }
    await page.evaluate(()=>{
      supabaseClient.auth.getSession=async()=>({data:{session:{user:currentUser,access_token:'test-session'}}});
    });
    let dispatches=0, statusReads=0;
    await page.route('**/api/resync-legislatie',async route=>{
      if(route.request().postDataJSON().action==='status'){
        assert.equal(route.request().postDataJSON().runId,1234);
        statusReads++;
        if(dispatches===2)return route.fulfill({status:200,json:{code:'success',eu:'current',euPending:true,runId:1234}});
        if(statusReads===1)return route.fulfill({status:502,json:{code:'github'}});
        if(statusReads===2)return route.fulfill({status:200,json:{code:'running',runId:1234}});
        return route.fulfill({status:200,json:{code:'http520',runId:1234}});
      }
      assert.equal(route.request().postDataJSON().runner,dispatches?'cloud':'self-hosted');
      assert.equal(route.request().postDataJSON().scope,dispatches?'eu':'both');
      dispatches++;
      assert.equal(route.request().method(),'POST');
      assert.equal(route.request().headers().authorization,'Bearer test-session');
      assert.match(route.request().headers().apikey,/^sb_publishable_/);
      await route.fulfill({status:202,json:{code:'queued',runId:1234}});
    });
    await page.click('#pt-law-sync');
    await page.locator('#pt-law-status').filter({hasText:'GitHub a primit'}).waitFor();
    assert.equal(dispatches,1);
    assert.ok(await page.locator('#pt-law-sync').isDisabled());
    await page.click('#sh-check');
    const tracked=page.locator('#pt-law-status');
    await tracked.filter({hasText:'Reîncerc automat'}).waitFor();
    assert.ok(await page.locator('#pt-law-sync').isDisabled());
    assert.match(await tracked.locator('a').getAttribute('href'),/runs\/1234$/);
    await tracked.filter({hasText:'Sincronizarea rulează'}).waitFor({timeout:22000});
    assert.equal(dispatches,1);
    assert.ok(await page.locator('#pt-law-sync').isDisabled());
    await page.click('#sh-check');
    await tracked.filter({hasText:'HTTP 520'}).waitFor();
    assert.ok(await page.locator('#pt-law-sync').isEnabled());
    await page.selectOption('#sh-scope','eu');
    assert.ok(await page.locator('[data-runner="self-hosted"]').isHidden());
    await page.click('#pt-law-sync');
    await tracked.filter({hasText:'GitHub a primit'}).waitFor();
    await page.click('#sh-check');
    await tracked.filter({hasText:'EUR-Lex verificat'}).waitFor();
    assert.equal(dispatches,2);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'sync overflow');
    await page.evaluate(async()=>{
      window.fixtureRoles={owner:false,roles:['approve'],menus:['leg'],categories:['*'],branches:['*']};
      await OperativeAdmin.refreshStatus(true);
      OperativeModule.setSubtab('admin');
    });
    assert.equal(await page.locator('[data-asub]').count(),1);
    assert.equal(await page.locator('[data-asub="legislation"],#pt-law-sync').count(),0);
    assert.equal(await page.locator('[data-asub="requests"]').count(),1);
    await page.evaluate(()=>OperativeModule.setSubtab('leg'));
    await page.click('#op-structure');
    await page.locator('.dlg-actions button').filter({hasText:'(IGPF)'}).click();
    await page.click('[data-law-view="books"]');
    await page.click('[data-sector-books="igpf"]');
    await page.locator('.reader-pick').first().waitFor();
    await page.click('.sector-reader [data-done]');
    await page.click('[data-law-view="border"]');
    await page.selectOption('#scope-peer','igjr');
    await page.selectOption('#scope-act','l176');
    assert.equal(await page.locator('[data-shared]:visible').count(),5);
    await page.click('[data-law-view="cases"]');
    await page.locator('#op-search').fill('SIS cooperare');
    await page.click('[data-law-pane="cases"] [data-open-sis]');
    await page.click('.sis-dialog [data-close]');
    await page.evaluate(async()=>{
      window.fixtureRoles.menus=['leg','proc'];
      await OperativeAdmin.refreshStatus(true);
      OperativeModule.setSubtab('proc');
    });
    await page.click('[data-proc-mode="guides"]');
    await page.locator('#op-g-search').fill('semnalari');
    await page.click('.sis-shortcut:visible');
    await page.click('.sis-dialog [data-close]');
    await page.evaluate(()=>OperativeModule.setSubtab('leg'));
    await page.locator('#op-search').fill('incendiu');
    await page.waitForTimeout(100);
    assert.match(await page.locator('.other-scope h3').textContent({timeout:2000}),/Alte competențe/);
    assert.equal(await page.locator('[data-add-pv]').count(),0);
    await require('./p2-browser.cjs')(page,{all:true});
    assert.deepEqual(errors,[]);
    console.log('Offline OK · cold start, redirects, PDF, OCR, MRZ, 91 records, profile isolation, wrong password, local reopen, pending sync, guided tour, blank form, inline edit, comparison, role filters and shared powers');
  }catch(e){console.error(e);process.exitCode=1;}
  finally{await browser.close();server.close();}
});
