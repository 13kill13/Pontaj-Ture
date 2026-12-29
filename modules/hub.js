(() => {
  const $ = id => document.getElementById(id);
  const hub = $('hub'), search = $('hub-search'), fab = $('paint-fab');
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const links = [
    ['Calendar și meserie',()=>show(true)],['Salariu și sporuri','sec-salariu','salariu'],['Weekend și sărbători · SDSL','sdsl-section','sdsl'],
    ['Concediu și recuperare · cereri',()=>CalendarExtras.openRequestsModal()],
    ['Fișă pontaj · PDF și Excel',()=>Professions.openTimesheetPrint()],
    ['Report ore','sec-calc','nextbox'],['Legislație pe domenii','sec-info','sectors'],
    ['Biblioteca offline · acte normative și articole',()=>$('sector-poll').querySelector('[data-sector-books]').click()],
    ['Ore suplimentare','sec-legi','overtime'],['Articole și ghiduri','sec-articole','articole'],
    ['Instalează aplicația · PC și telefon','sec-install'],['Export și documente','sec-export'],['Compară prin QR',()=>$('btn-compare-io').click()],
    ['Setări și culori',()=>$('settings-btn').click()],['Cont și sincronizare',()=>$('account-btn').click()],
    ['Studio de calcul · formule și normă',()=>$('calc-studio-btn').click()],['Notificări',()=>$('notify-btn').click()],
    ['Schimbă tema',()=>$('theme-toggle').click()],['Generator de ture','sec-generator','gen,tip,per'],
    ['Zile libere','sec-zile','holidays'],['Ture libere','calc-section','calc'],
    ...[['leg','Legislație operativă'],['pv','Proces-verbal · PV'],['proc','Proceduri'],['verify','Verificări']].map(([tab,name])=>[name,()=>{
      goToSection('sec-operativ');
      if (OperativeModule.isVerified()) OperativeModule.setSubtab(tab);
    }])
  ];
  const words = s=>fold(s).replace(/\b([a-z])\.(?=[a-z]\.)/g,'$1').replace(/\b(legi|legea|lege|legae|legile)\b/g,'lege').match(/[a-z0-9]+/g)||[];
  function near(a,b){
    if(a===b)return 0;
    if(b.startsWith(a))return 1;
    if(a.length<3 || /^\d+$/.test(a))return 99;
    if(b.includes(a))return 2;
    if(Math.abs(a.length-b.length)>1)return 99;
    let i=0;
    while(i<a.length && a[i]===b[i])i++;
    if(a.length!==b.length)return (a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i))?4:99;
    if(a.slice(i+1)===b.slice(i+1))return 4;
    return a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2)?3:99;
  }
  function ranked(query){
    const terms=words(query);
    if(!terms.length)return [];
    const rows=[...links.slice(0,-4),['Comunitate · discuții, idei, cereri și schimburi',()=>$('community-open').click()],
      ['Ia o bere · donație Revolut',()=>window.open('https://revolut.me/kill13','_blank','noopener')]];
    for(const tab of document.querySelectorAll('#settings-modal .set-tab')){
      rows.push(['Setări · '+tab.textContent,()=>{$('settings-btn').click();tab.click()}]);
    }
    for(const el of document.querySelectorAll('section[id]:not(#sec-operativ) a[href^="https"],#sec-export button,#sec-calendar button[id]')){
      if(el.closest('#sec-operativ,dialog,.modal-overlay') || el.disabled)continue;
      const title=el.title || el.textContent.trim();
      if(title.length>=4)rows.push([title,()=>el.click()]);
    }
    if(window.OperativeModule?.isVerified()){
      const op=fn=>()=>{if(!OperativeModule.isVerified())return;goToSection('sec-operativ');fn()};
      const can=k=>OperativeModule.allowed('menus',k),branch=OperativeModule.branch();
      const catalog=OperativeModule.allOffenses();
      rows.push(...links.slice(-4).filter((_,i)=>can(['leg','pv','proc','verify'][i])));
      if(can('pv'))rows.push(['Ciorne PV · documente în lucru',op(()=>OperativeModule.setSubtab('activity'))]);
      if(can('leg')){
      for(const act of OperativeLaws.ACTS)if(OperativeModule.allowed('categories',act.cat)&&(OperativeModule.allowed('branches','*')||catalog.some(o=>o.actId===act.id)))rows.push([act.code+' · '+act.title,op(()=>OperativeModule.findLaw(act.id)),act.summary]);
      for(const o of catalog){
        const match=OperativeLaws.offenseScore(o,query);
        if(match)rows.push([o.title+' · '+o.law,op(()=>OperativeModule.findLaw(null,query,o.id,true)),null,match,branch!=='all'&&!o.branch.includes(branch)]);
      }
      }
      if(can('proc'))for(const ch of OperativeGuides.CHAPTERS.filter(ch=>!ch.branch||ch.branch.some(b=>b==='all'||OperativeModule.allowed('branches',b))))rows.push(['Ghid · '+ch.title,op(()=>OperativeModule.openGuideChapter(ch.id)),JSON.stringify(ch)]);
      if(can('proc'))for(const pr of OperativeGuides.CHECKLISTS)rows.push(['În teren · '+pr.title,op(()=>OperativeModule.openChecklist(pr.id)),JSON.stringify(pr.steps)]);
      if(can('verify'))['CNP · cod numeric personal','VIN · serie șasiu','Viteză radar','MRZ · pașaport','Portaluri oficiale'].forEach((label,i)=>rows.push([label,op(()=>OperativeModule.openVerifier(i))]));
    }
    if(!window.OperativeModule?.isVerified() && window.OperativeLaws &&
        OperativeLaws.getAllOffenses().some(o=>OperativeLaws.offenseScore(o,query)>0)){
      rows.push(['Rezultate în Operativ · verifică accesul',()=>goToSection('sec-operativ'),null,1]);
    }
    const scored=[];
    for(const row of new Map(rows.map(row=>[row[0],row])).values()){
      if(row[3]){scored.push({row,score:(row[4]?1000:1)+1/row[3]});continue;}
      const title=words(row[0]),more=words(typeof row[1]==='function'?String(row[2]||''):'');
      let score=0;
      for(const term of terms){
        let cost=Math.min(99,...title.map(w=>near(term,w)));
        if(cost>0 && more.includes(term))cost=Math.min(cost,2);
        score+=cost;
      }
      if(score<99)scored.push({row,score});
    }
    return scored.sort((a,b)=>a.score-b.score).map(x=>x.row);
  }
  function shortcuts(view){
    const section=(title,id,menus)=>[title,()=>goToSection(id,menus)];
    switch(view){
      case 'calendar':return [
        ['Raportul lunii',()=>$('direct-edit').click()],
        ['Adaugă sau modifică ture',()=>{if(!ui.paint && !$('wb-tools').classList.contains('editing'))fab.click()}],
        ['Compară prin QR',()=>$('btn-compare-io').click()],
        ['Cerere de concediu sau recuperare',()=>CalendarExtras.openRequestsModal()],
        ['Fișă de pontaj',()=>Professions.openTimesheetPrint()]];
      case 'program':return [
        section('Generator de program','sec-generator',['gen','tip','per']),
        section('Concedii și punți 2026/2027','sec-concedii',[]),
        section('Catalog de ture și concedii','sec-catalog',['cat']),
        section('Documente și exporturi (PDF, PNG, CSV, .ics)','sec-export',['ics']),
        ['Configurare rapidă profil (10 sec.)',()=>window.PontajChronos?.openQuickSetup?.()]];
      case 'calcule':return [
        section('Sold, ture libere, report și odihnă','calc-section',['calc','nextbox']),
        section('Weekend și sărbători (SDSL)','sdsl-section',['sdsl']),
        section('Finanțe și salariu net','sec-salariu',['salariu']),
        section('Tablou anual (12 luni)','sec-anual',[]),
        ['Studio de calcul',()=>$('calc-studio-btn').click()]];
      case 'resurse':return [
        ['Biblioteca offline · 222 acte',()=>window.SectorReader?.open?.()],
        section('Drepturi și sporuri pe domenii','sec-info',['sectors']),
        section('Zile libere și vacanțe','sec-zile',['holidays']),
        section('Ghiduri și ore suplimentare','sec-legi',['overtime','articole'])];
      case 'operativ':
        if(!window.OperativeModule?.isVerified())return [['Acces Operativ',()=>OperativeModule.openAccessModal()]];
        return [...(OperativeModule.allowed('menus','pv')?[['PV nou sau continuă',()=>OperativeModule.chooseDocument()]]:[]),
          ['Structură',()=>$('op-structure')?.click()],
          ...[['pv','Asistent PV'],['leg','Legislație'],['proc','Proceduri'],['verify','Verificări'],['tipizate','Modele PV']].filter(([tab])=>OperativeModule.allowed('menus',tab==='tipizate'?'pv':tab)).map(([tab,name])=>[name,()=>OperativeModule.setSubtab(tab)])];
      default:return [];
    }
  }
  window.openSectionChoices=async view=>{
    const choices=shortcuts(view);
    if(!choices.length)return;
    const index=await uiChoice('Acțiuni rapide · '+document.querySelector('#nav-track a.active span:last-child').textContent.trim(),
      [...choices.map(row=>row[0]),'Începutul paginii','Anulează']);
    if(getAppView()!==view)return;
    if(index===choices.length)window.scrollTo({top:0});
    else if(choices[index])choices[index][1]();
  };
  function results(){
    const q = fold(search.value.trim());
    const list = $('hub-links');
    list.replaceChildren();
    let otherStarted=false,localMatch=false;
    for(const [name,target,menus,legal,other] of (q ? ranked(q) : shortcuts(window.getAppView?.() || 'calendar'))){
      if(other&&!otherStarted){
        otherStarted=true;
        const info=document.createElement('strong');
        info.className='scope-separator';
        info.textContent=localMatch?'Alte competențe':'Nicio fișă pentru structura selectată. Rezultate din alte competențe';
        list.append(info);
      }
      if(legal&&!other)localMatch=true;
      const button = document.createElement('button');
      button.textContent = name;
      if(legal)button.classList.add('result-law');
      button.onclick = () => {
        hub.close();
        if(typeof target === 'function') target();
        else goToSection(target,menus ? menus.split(',') : []);
      };
      list.append(button);
    }
    if(!list.children.length) list.textContent = 'Niciun rezultat. Încearcă alt cuvânt.';
  }
  search.oninput = results;
  function show(profile){
    search.value = ''; results();
    hub.classList.toggle('profile-only',profile);
    hub.querySelector('strong').textContent = profile ? 'Calendar și meserie' : 'Toate funcțiile';
    hub.showModal(); hub.scrollTop = 0;
    (profile ? $('calendar-select') : search).focus();
  }
  $('preferences-open').onclick = ()=>$('preferences').showModal();
  $('preferences').addEventListener('click',e=>{
    if(e.target === $('preferences') || e.target.closest('button')) $('preferences').close();
  },true);
  $('hub-open').onclick = ()=>show(false);
  $('manage-cal').onclick = $('prof-badge').onclick = ()=>show(true);
  hub.addEventListener('click',e=>{
    if(e.target === hub || e.target.closest('.hub-title button,.header-actions button,#hub-profile button')) hub.close();
  },true);
  hub.addEventListener('change',e=>{if(e.target.matches('select')) hub.close()});
  const tools = $('wb-tools');
  const filter = $('find-shift');
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='k' && !document.querySelector('dialog[open],.modal-overlay[style*="display: flex"]')){
      e.preventDefault();show(false);
    }
  });
  filter.oninput = () => {
    tools.querySelectorAll('.pal-btn').forEach(b=>b.hidden=!fold(b.textContent).includes(fold(filter.value.trim())));
  };
  function refresh(){
    $('current-cal').textContent = cal().name;
    fab.textContent = ui.paint ? '✓ Gata · ' + (typeById(cal(),ui.selected)?.code || '') : (innerWidth>=1000?'＋ Adaugă tură':'＋ Tură');
    fab.setAttribute('aria-label',ui.paint?'Încheie marcarea turelor':'Adaugă tură');
    fab.title = fab.getAttribute('aria-label');
    fab.hidden = document.body.classList.contains('view-tabs') && getAppView() !== 'calendar';
    if(fab.hidden) {tools.classList.remove('editing');if(ui.paint){ui.paint=false;renderPaintState()}}
  }
  let drag, moved=false;
  function place(x,y){
    Object.assign(fab.style,{left:Math.max(4,Math.min(innerWidth-fab.offsetWidth-4,x))+'px',top:Math.max(4,Math.min(innerHeight-fab.offsetHeight-4,y))+'px',bottom:'auto',right:'auto'});
  }
  function restore(){
    try{const pos=JSON.parse(localStorage.getItem('pt-fab'));if(pos)place(pos.x,pos.y)}catch{}
  }

  fab.onpointerdown=e=>{
    moved=false;
    if(getComputedStyle(fab).position!=='fixed')return;
    drag={x:e.clientX,y:e.clientY,left:fab.offsetLeft,top:fab.offsetTop};
    fab.setPointerCapture(e.pointerId);
  };
  fab.onpointermove=e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>6)moved=true;
    if(moved)place(drag.left+dx,drag.top+dy);
  };
  fab.onpointerup=fab.onpointercancel=()=>{
    drag=null;
    if(moved)try{localStorage.setItem('pt-fab',JSON.stringify({x:fab.offsetLeft,y:fab.offsetTop}))}catch{}
  };
  window.addEventListener('resize',()=>{refresh();restore()});
  requestAnimationFrame(restore);
  fab.onclick = e=>{
    if(moved && e.detail){moved=false;return}
    if(ui.paint){ui.paint=false; renderPaintState();tools.classList.remove('editing');refresh();return}
    filter.value='';filter.oninput();
    tools.classList.toggle('editing');
    if(tools.classList.contains('editing')) $('tools-controls').classList.remove('collapsed');
  };
  tools.addEventListener('click',e=>{
    if(e.target.closest('.pal-btn') && !e.target.closest('.pal-edit')){
      if ($('range-paint-panel').style.display !== 'none') return;
      ui.paint=true;renderPaintState();tools.classList.remove('editing');
    }
    if(e.target.closest('#btn-apply')) tools.classList.remove('editing');
    refresh();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape') tools.classList.remove('editing')});
  document.addEventListener('pointerdown',e=>{if(!tools.contains(e.target) && !fab.contains(e.target)) tools.classList.remove('editing')});
  new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['data-active-view','class']});
  new MutationObserver(refresh).observe($('calendar-select'),{childList:true});
  $('btn-range-paint').addEventListener('click',()=>filter.oninput());

  refresh();
})();
