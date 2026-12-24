window.addEventListener('load',async()=>{
 const log=[], q=s=>document.querySelector(s), wait=ms=>new Promise(r=>setTimeout(r,ms));
 const ok=(test,msg)=>{if(!test)throw Error(msg)};
 const click=s=>{ok(q(s),s);q(s).click()};
 const fits=(root,name)=>{
   ok(root?.clientWidth>0,name+' ascuns');
   ok(root.scrollWidth<=root.clientWidth+3,name+' depășire '+root.scrollWidth+' / '+root.clientWidth);
 };
 const report=()=>fetch('/result',{method:'POST',body:log.join('\n')});
 window.confirm=()=>true;
 window.addEventListener('error',e=>log.push('FAIL '+e.message+' '+e.lineno));
 try{
 const stage=msg=>fetch('/stage',{method:'POST',body:msg});
 await stage('start '+location.href);
 await wait(400);
 await Promise.race([navigator.serviceWorker.ready, wait(7000)]);
 await wait(300);
 ok(navigator.serviceWorker.controller,'sw controller');
 for(const url of ['index.html','workspace.css','sections.css','modules/workspace.js','vendor/manrope/Manrope.ttf','modules/operative-pv.js','instalare.html','calculator-salariu.html','app.js']){
   const res=await fetch(url+'?outage=1');
   ok(res.ok && (await res.text()).length>1000,'offline '+url);
 }
 log.push('Offline OK');
 const m=OperativeModule,a=OperativeActivity;
 if(sessionStorage.getItem('reload')){
   log.push(...JSON.parse(sessionStorage.getItem('reload')));
   ok(cal().assignments['2026-12-31'][0]==='Z','reload calendar');
   ok(a.loadDrafts().length===2,'reload drafts');
   log.push('Reîncărcare OK');
   a.loadDrafts().forEach(d=>a.deleteDraft(d.id));
   m.grantVerified({verified:true,method:'code'});
   click('#nav-operativ');m.render();
 for(const act of ['l331','l171']){
   m.findLaw(act,'jnepenișuri');
   ok(q('[data-open-art="silv-taiere-fara-drept"]'),'legătură '+act);
 }
 const rods=t=>/^(undite|bețe)/.test(t);
 for(const term of ['undite','bețe de pescuit','pescuitul in','aviz pescuit fără','pescuti']){
   m.findLaw('all',term);
   ok(q('.op-off-card [data-open-art]')?.dataset.openArt===(rods(term)?'pescuit-51-e':'igpf-pescuit-frontiera'),'căutare '+term);
 }
 m.findLaw('all','');
 ok(!q('[data-law-view="border"]')&&!q('[data-law-pane="border"]'),'PFR fără structură');
 for(const term of ['undite','bețe de pescuit','pescuitul in','aviz pescuit fără','pescuti']){
   click('#hub-open');
   const field=q('#hub-search');
   field.value=term;field.dispatchEvent(new Event('input'));
   ok(q('#hub-links button')?.textContent.includes(rods(term)?'undițe':'Pescuit în sector'),term+' căutare globală');
   click('#hub-links button');
   ok(q('.op-off-card [data-open-art]')?.dataset.openArt===(rods(term)?'pescuit-51-e':'igpf-pescuit-frontiera'),'destinație '+term);
   ok(q('.op-art-title')?.textContent.includes(rods(term)?'undițe':'Pescuit în sector'),'fișa aleasă '+term);
   click('#op-art-close');
 }
 m.findLaw('all','');
 ok(q('.recent-shelf:not([hidden])')&&q('#op-recent button')?.textContent.includes('Pescuit'),'fișe recent deschise');
 click('#op-recent button');ok(q('.op-art-title')?.textContent.includes('Pescuit'),'reluare fișă');
 click('#op-art-close');click('.clear-recent');ok(q('.recent-shelf').hidden,'golire recente');
 click('#op-structure');
 const pfr=[...document.querySelectorAll('.dlg-actions button')].find(b=>b.textContent.includes('(IGPF)'));
 ok(pfr,'alegere PFR');pfr.click();await wait(90);
 ok(q('#op-structure').textContent.includes('(IGPF)'),'selectare PFR '+q('#op-structure').textContent+' '+q('.dlg-text')?.textContent);
 for(const view of ['books','border','cases']){
   click('[data-law-view="'+view+'"]');
   ok(!q('[data-law-pane="'+view+'"]').hidden,'panou '+view);
   ok(document.documentElement.scrollWidth<=innerWidth+2,'overflow '+view);
 }
 m.findLaw('all','');
 const rows=OperativeLaws.getAllOffenses();let n=0;
 for(const o of rows){
   if(n%10===0)await stage(o.id);
   const calc=!o.isGuideNote&&!o.isCrimeAlert;
   a.openArticleModal(o,216.25,()=>{},()=>{});
   ok(q('.op-art-title')?.textContent.includes(o.title),o.id+' title');
   ok(!!q('#op-art-open')===calc,o.id+' action');
   ok(q('#op-art-modal').textContent.includes(o.reviewFlow),o.id+' audit');
   const sources=q('#op-art-modal .op-source-list');
   ok(sources && !sources.open && sources.querySelector('a').href===o.lawUrl,o.id+' surse');
   sources.querySelector('summary').click();
   ok(sources.open,o.id+' deschidere surse');
   if(o.guidance)for(const [label] of o.guidance)ok(q('#op-art-modal').textContent.includes(label),label);
   click('#op-art-close');
   if(!calc){ok(!await m.addOffenseToPv(o.id),o.id);continue}
   m.detachDraft();
   ok(await m.addOffenseToPv(o.id),o.id+' add');
   for(let i=1;i<=5;i++){
     click('.op-step-btn[data-pv-step="'+i+'"]');
     ok(q('.op-step-btn.on')?.dataset.pvStep===String(i),o.id+' step '+i);
     if(n<3||i===3){
       fits(q('.pv-main'),o.id+' PV '+i);
       const active=q('.pv-index [aria-current=step]');
       ok(active?.dataset.pvStep===String(i),o.id+' pas activ');
       fits(q('.pv-index'),o.id+' meniu PV');
       if(i===1){
         click('.pv-next-field');
         ok(document.activeElement.matches('[data-pv]'),'câmp de completat');
       }
     }
     if(i===3){
       ok(q('[data-write-facts]'),o.id+' description');
       for(let j=0;j<o.facts.length;j++){
         const input=q('[data-it-k="fact'+j+'"]');
         input.value=o.id==='alt-ci-expirat' && j===1?'01.01.2025':'Exemplu '+j;
         input.dispatchEvent(new Event('input',{bubbles:true}));
       }
       const choose=(k,v)=>{
         const el=q('[data-it-k="'+k+'"]');el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}));
       };
       if(o.pyro){
         choose('pyroCategory','F1');
         ok(!q('[data-it-k="pyroRight"]'),'F1');
         choose('pyroCategory','F2');
         choose('pyroRight','yes');
         if(['l126-art34-c','l126-art34-g'].includes(o.id))choose('pyroShow','yes');
       }
       if(o.volume){
         choose('woodOrigin','illegal');
         ok(q('[data-it-k="woodPrevious"]'),'istoric silvic');
         choose('woodOrigin','documents');
         ok(!q('[data-it-k="woodPrevious"]'),'ascunde istoric');
       }
       if(o.contexts){
         for(const key of [...Object.keys(o.contexts),'base']){
           choose('opContext',key);
           ok(q('[data-it-k="sancArt"]').value===o.contexts[key][1],o.id+' '+key);
           ok(!!q('[data-it-k="firstDate"]')===(key==='repeat'),o.id+' date');
         }
       }
       if(o.variants){
         for(const [,art] of o.variants){
           choose('variant',art);
           ok(q('[data-it-k="prevArt"]').value.endsWith(art),art);
         }
         choose('eligibility','yes');
       }
       if(o.id==='alt-ci-expirat'){
         choose('requestStatus','filed');
         const rd=q('[data-it-k="requestDate"]');
         rd.value='17.12.2024';rd.dispatchEvent(new Event('input',{bubbles:true}));
         ok(q('[data-deadline]').textContent.includes('în termen'),'CI in time');
         rd.value='18.12.2024';rd.dispatchEvent(new Event('input',{bubbles:true}));
         ok(q('[data-deadline]').textContent.includes('ulterioară'),'CI late');
         choose('eligibility','yes');
       }
       if(o.stay){
         const days=q('[data-it-k="stayDays"]');
         days.value=String(o.stay[0]);
         days.dispatchEvent(new Event('input',{bubbles:true}));
       }
       click('[data-write-facts]');
       ok(q('[data-it-k="desc"]').value.includes('Exemplu 0'),'transfer '+o.id);
       ok(!q('[data-it-k="desc"]').value.includes('___'),'incomplete '+o.id);
       ok(q('[data-it-k="sancArt"]')?.value===o.sancArt,o.id+' sanction');
     }
   }
   for(let i=1;i<=3;i++){
     click('[data-copy="'+i+'"]');
     const banner=q('#pv-preview-wrap .pv-page:not([hidden]) .pv-custody');
     ok(banner?.textContent.includes(['','Agent ·','Contravenient ·','Evidență ·'][i]),o.id+' destinație exemplar '+i);
   }
   click('#pv-save-draft');
   const d=a.loadDrafts().find(d=>d.pv.items[0]?.offenseId===o.id);
   ok(d?.pv._copy===3,o.id+' copy');
   if(o.variants||o.id==='alt-ci-expirat'){
     ok(!m.checkDraft(d).some(i=>i.blocking),o.id+' review '+JSON.stringify(m.checkDraft(d).filter(i=>i.blocking)));
   }
   if(o.stay)ok(!m.checkDraft(d).some(i=>i.target.includes('stayDays')),o.id+' saved days');
   d.pv.personType='pf';d.pv.noCnp=true;d.pv.birthDate='01.01.2015';d.pv.actDate='31.12.2026';
   ok(m.checkDraft(d).some(i=>i.blocking&&i.message.includes('14 ani')),o.id+' age');
   if(o.stay){
     for(const days of [0,1,30,31,60,61]){
       d.pv.items[0].stayDays=String(days);
       ok(m.checkDraft(d).some(i=>i.blocking&&i.target.includes('stayDays'))===(days<o.stay[0]||days>(o.stay[1]??Infinity)),o.id+' days '+days);
     }
   }
   a.deleteDraft(d.id); n++;
   if(n%10===0)await wait(10);
 }
 ok(n===69&&rows.length===91,'catalog');
   const salary=document.createElement('iframe');
   salary.style.width='100%';
   const ready=new Promise(resolve=>salary.onload=resolve);
   salary.src='calculator-salariu.html';document.body.append(salary);await ready;
   const sf=id=>salary.contentDocument.getElementById(id);
   const month=sf('sal-luna'),first=month.selectedIndex;
   sf('ore-weekend').value=11;sf('ore-legale').value=7;
   sf('ore-legale').dispatchEvent(new Event('input'));
   month.selectedIndex=(first+1)%12;month.dispatchEvent(new Event('change'));
   sf('ore-legale').value=3;sf('ore-legale').dispatchEvent(new Event('input'));
   month.selectedIndex=first;month.dispatchEvent(new Event('change'));
   ok(sf('ore-legale').value==='7' && sf('ore-weekend').value==='11','SDSL schimbare lună');
   ok(salary.contentDocument.documentElement.scrollWidth<=salary.clientWidth+2,'SDSL overflow');
   salary.remove();
   const oldUser=currentUser,client=supabaseClient||{},oldFrom=client.from;
   if(!supabaseClient)window.supabaseClient=client;
   const posts=[{id:'one',alias:'Test',topic:'chat',body:'Schimb de tură',user_id:'other',created_at:new Date().toISOString()}];
   client.from=()=>({select(){return this},eq(k,v){this.value=v;return this},order(){return this},limit(){return {data:posts.filter(p=>p.topic===this.value)}},maybeSingle(){return {}},insert(row){posts.push({...row,user_id:'local',created_at:new Date().toISOString()});return {}}});
   currentUser={id:'local'};
   click('#community-open');await wait(60);
   ok(q('.pt-community article'),'canal comunitate');
   click('.pt-community article button');
   const editor=q('.pt-community textarea');
   ok(editor.value.includes('@Test'),'citat');
   click('[data-channel="ideas"]');click('[data-pattern]');
   ok(editor.value.includes('Propunere'),'model');
   click('[data-channel="chat"]');
   ok(editor.value.includes('@Test'),'ciornă canal');
   q('.pt-community form input').value='Local';
   click('.pt-community [type=submit]');await wait(60);
   click('.pt-community [data-mine]');
   ok(q('.pt-community article.mine') && posts.length===2,'publicare simulată');
   ok(q('.pt-community').scrollWidth<=q('.pt-community').clientWidth+2,'dialog overflow');
   q('.pt-community').close();client.from=oldFrom;currentUser=oldUser;
   log.push('SDSL și comunitate simulată OK');
   log.push('OK '+rows.length+' fișe, '+n+' PV');
   return report();
 }
 m.grantVerified({verified:true,method:'code'});
 ok(m.isVerified(),'test access');
 let topics=0;
 for(const link of document.querySelectorAll('#nav-track a[data-view]')){
   link.click();await wait(70);
   if(link.dataset.view==='program'){
     ok(q('#plan-strip').children.length===7,'previzualizare program');fits(q('#plan-strip'),'planificare');
   }
   if(['operativ','resurse','mai-mult'].includes(link.dataset.view))ok(!q('#manage-cal').offsetWidth,'titlu '+link.dataset.view);
   for(const topic of document.querySelectorAll('.view-intro[data-view="'+link.dataset.view+'"] [data-jump]')){
     topic.click();await wait(40);
     const panel=document.getElementById(topic.dataset.jump);
     ok(panel?.offsetHeight>0,topic.dataset.jump);
     ok(document.documentElement.scrollWidth<=innerWidth+2,'overflow '+topic.dataset.jump);
     topics++;
   }
 }
 ok(!document.querySelector('.app-footer'),'fără notă de inspirație');
 log.push('Subiecte '+topics+' · '+innerWidth+'px');
 click('#nav-track a[data-view="calendar"]');
 for(const id of ['hol-det','legend-section','free-widget','bilant-panel']){
   click('button[data-panel="'+id+'"]');
   ok(document.getElementById(id).offsetHeight>0,'instrument '+id);
   click('#calendar-panel .modal-close');
 }
 const peer=makeCalendar('Exemplu local pentru comparație');
 peer.assignments[key(cal().year,cal().month,3)]=['N'];
 state.calendars.push(peer);
 click('#calendar-actions [data-target-btn="btn-compare-io"]');
 for(const tab of ['saved','export','import','qr']){
   click('[data-compare="'+tab+'"]');
   await wait(100);
   const pane=q('[data-compare-page="'+tab+'"]');
   ok(pane?.clientHeight>35 && pane.getBoundingClientRect().bottom<=innerHeight+2,'comparație '+tab);
   ok(pane.scrollWidth<=pane.clientWidth+2,'depășire QR '+tab);
 }
 click('[data-compare="saved"]');
 ok(q('#cmp-io-list').textContent.includes(peer.name),'calendar salvat');
 click('[data-cmp-pick="'+peer.id+'"]');
 click('#cmp-io-close');
 click('#cmp-slide-toggle-btn');await wait(140);
 const own=q('#cal [data-d="3"]').getBoundingClientRect(),other=q('.cmp-slide-grid [data-d="3"]').getBoundingClientRect();
 ok(Math.abs(own.y-other.y)<2 && Math.abs(own.x-other.x)<2 && own.height>20 && Math.abs(own.height-other.height)<2,'aliniere calendare '+own.height+' / '+other.height);
 click('#cmp-clear-btn');
 state.calendars=state.calendars.filter(c=>c.id!==peer.id);
 log.push('Calendar, raport, legendă, QR și suprapunere OK');
 cal().year=2026;cal().month=2;renderAll();
 const rect=q('#cal').getBoundingClientRect();
 ok(rect.left>=0 && rect.right<=innerWidth && rect.bottom<innerHeight,'calendar șase rânduri');
 if(innerWidth>=1000)ok(rect.left>=q('#section-nav').getBoundingClientRect().right,'calendar sub meniu');
 cal().year=2026;cal().month=11;cal().assignments['2026-12-31']=['N'];saveState();
 changeMonth(1);ok(cal().month===0&&cal().year===2027,'January');
 changeMonth(-1);ok(cal().assignments['2026-12-31'][0]==='N','night');
 q('#ics-alarm2').checked=true;
 const events=buildIcsEvents();
 ok(events.length===1 && icsDateTime(events[0].end)==='20270101T070000','night duration');
 ok(events[0].alarms[1]==='TRIGGER:-PT120M','secondary alarm');
 cal().assignments['2026-12-30']=['Z','X'];
 cal().assignments['2026-12-29']=['Z','CO'];
 q('#ics-include-leave').checked=true;
 ok(buildIcsEvents().length===2 && buildIcsEvents()[0].allDay,'leave and X');
 const downloads=[],anchor=HTMLAnchorElement.prototype;
 const original=anchor.click;
 anchor.click=function(){downloads.push(this.download)};
 try{Professions.exportCsv();exportIcs();exportBackup()}finally{anchor.click=original}
 ok(downloads.length===3,'exports');
 openSettings();
 for(const btn of document.querySelectorAll('.set-tab')){
   if(btn.dataset.tab==='formule')continue;
   btn.click();
   fits(q('#settings-modal .settings-body'),'setări '+btn.dataset.tab);
   ok(q('[data-pane="'+btn.dataset.tab+'"]')?.offsetHeight>0,'settings '+btn.dataset.tab);
 }
 click('[data-tab="formule"]');
 for(const tab of document.querySelectorAll('#calc-studio [data-ctab]')){
   tab.click();fits(q('#cs-body'),'studio '+tab.dataset.ctab);
 }
 CalcUI.close();closeSettings();
 log.push('Setări, studio, CSV, ICS, JSON, alarmă, concediu și X OK');
 const snapshot=JSON.stringify(state);
 const restore=async(data,pick,merge=true)=>{
   q('#import-text').value=JSON.stringify(data);q('#import-merge').checked=merge;
   const orig=window.uiChoice;window.uiChoice=async()=>pick;
   try{await importData()}finally{window.uiChoice=orig}
 };
 const file=JSON.parse(snapshot);file.calendars[0].assignments['2026-12-31']=['Z'];
 await restore(file,3);ok(snapshot===JSON.stringify(state),'cancel');
 const store=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){
   if(k===STORAGE_KEY)throw new DOMException('Full','QuotaExceededError');
   return store.call(this,k,v);
 };
 try{
   await restore(file,0);
   ok(state.calendars.length===1 && q('#import-status').textContent.includes('insuficient'),'quota rollback');
   saveState();ok(q('#storage-alert'),'quota alert');
 }finally{Storage.prototype.setItem=store}
 saveState();ok(!q('#storage-alert'),'quota recovered');
 await restore(file,0);ok(state.calendars.length===2 && cal().assignments['2026-12-31'][0]==='Z','duplicate '+q('#import-status').textContent);
 await restore({...file,activeId:'invalid'},1,false);
 ok(state.calendars.length===1 && state.activeId===cal().id,'full restore');
 const saved=localStorage.getItem(STORAGE_KEY);
 await restore({...file,calendars:[null]},1,false);
 ok(saved===localStorage.getItem(STORAGE_KEY) && JSON.parse(saved).activeId===cal().id,'invalid file');
 log.push('Decembrie → ianuarie, import și anulare OK');
 click('#nav-operativ');await wait(80);m.render();ok(m.isVerified(),'test approval');
 for(const id of ['verify','proc','access','leg','pv']){
   click('[data-st="'+id+'"]');ok(m.getSubtab()===id,id);
   if(id==='verify'){
     m.openVerifier(1);ok(q('#v-vin-in').offsetWidth>0,'deschidere directă VIN');
   }
   if(id==='verify')for(const btn of document.querySelectorAll('[data-tool]')){
     btn.click();ok(btn.getAttribute('aria-pressed')==='true','tool '+btn.textContent);
   }
   if(id==='proc'){
     click('[data-proc-mode=guides]');
     for(const guide of document.querySelectorAll('.op-guide-card')){
       guide.open=true;fits(guide,guide.id);guide.open=false;
     }
     click('[data-proc-mode=checklist]');
     for(const card of document.querySelectorAll('.op-chk-card')){
       card.open=true;fits(card,card.id);
       const step=card.querySelector('[data-chk-key]');
       if(step){
         step.click();ok(card.isConnected && card.open && step.checked,'bifare '+card.id);
         step.click();
       }
       card.open=false;
     }
     click('[data-proc-mode=quiz]');
     const seen=new Set();
     for(let i=0;i<20;i++){
       const test=q('[data-quiz-id]');
       ok(test && !seen.has(test.dataset.quizId),'întrebarea '+i);
       seen.add(test.dataset.quizId);test.click();
       fits(q('.op-quiz-card'),'test '+i);
       ok(q('.op-quiz-exp')&&!q('.quiz-nav').textContent.includes('undefined'),'explicație test');
       if(i<19)click('#quiz-next');
     }
     click('#op-quiz-reset');
     log.push('Ghiduri, liste de control și '+seen.size+' întrebări OK');
   }
   if(id==='pv')for(const name of ['tipizate','activity','wizard'])click('[data-pv-view="'+name+'"]');
 }
 m.detachDraft();
 ok(await m.addOffenseToPv('op-injurii'),'OP');
 const choose=window.uiChoice;
 try{
   window.uiChoice=async()=>0;
   ok(await m.addOffenseToPv('op-liniste-zi'),'same');
   ok(a.loadDrafts().length===1 && a.loadDrafts()[0].itemsCount===2,'same draft');
   window.uiChoice=async()=>{throw Error('unexpected prompt')};
   ok(await m.addOffenseToPv('rut-lipsa-rca'),'road');
   ok(a.loadDrafts().length===2 && a.loadDrafts()[0].model==='rutiera','separate');
   const roadId=a.loadDrafts()[0].id;
   m.setSubtab('proc');click('[data-proc-mode=checklist]');
   click('[data-chk-pv="op"]');
   ok(q('[data-pv="model"]')?.value==='op','formular din listă');
   ok(a.loadDrafts().find(d=>d.id===roadId)?.model==='rutiera','PV rutier păstrat');
   click('[data-pv-step="3"]');ok(!q('.op-pv-item'),'fapta nu a trecut la alt model');
   log.push('PV separat la pornire din proceduri OK');
 }finally{window.uiChoice=choose}

 if(!sessionStorage.getItem('reload')){
   sessionStorage.setItem('reload',JSON.stringify(log));
   await stage('reopening');
   parent.postMessage('reopen',location.origin);
   return;
 }
 }catch(e){log.push('FAIL '+e+' '+e.stack)}
 await report();
});
