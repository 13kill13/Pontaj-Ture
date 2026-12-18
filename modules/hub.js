(() => {
  const $ = id => document.getElementById(id);
  const hub = $('hub'), search = $('hub-search'), fab = $('paint-fab');
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const links = [
    ['Calendar și meserie',()=>show(true)],['Salariu și sporuri','sec-salariu','salariu'],['Weekend și sărbători · SDSL','sdsl-section','sdsl'],
    ['Concediu și recuperare · cereri',()=>CalendarExtras.openRequestsModal()],
    ['Fișă pontaj · PDF și Excel',()=>Professions.openTimesheetPrint()],
    ['Report ore','sec-calc','nextbox'],['Legislație pe domenii','sec-info','sectors'],
    ['Ore suplimentare','sec-legi','overtime'],['Articole și ghiduri','sec-articole','articole'],
    ['Export și instalare','sec-export'],['Compară prin QR',()=>$('btn-compare-io').click()],
    ['Setări și culori',()=>$('settings-btn').click()],['Cont și sincronizare',()=>$('account-btn').click()],
    ['Studio de calcul · formule și normă',()=>$('calc-studio-btn').click()],['Notificări',()=>$('notify-btn').click()],
    ['Schimbă tema',()=>$('theme-toggle').click()],['Generator de ture','sec-generator','gen,tip,per'],
    ['Zile libere','sec-zile','holidays'],['Ture libere','calc-section','calc'],
    ...[['leg','Legislație operativă'],['pv','Proces-verbal · PV'],['proc','Proceduri'],['verify','Verificări']].map(([tab,name])=>[name,()=>{
      goToSection('sec-operativ');
      if (OperativeModule.isVerified()) OperativeModule.setSubtab(tab);
    }])
  ];
  function results(){
    const q = fold(search.value.trim());
    const list = $('hub-links');
    list.replaceChildren();
    for(const [name,target,menus] of (q ? links.filter(([n])=>fold(n).includes(q)) : links.slice(0,8))){
      const button = document.createElement('button');
      button.textContent = name;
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
    fab.textContent = ui.paint ? '✓ Gata · ' + (typeById(cal(),ui.selected)?.code || '') : '＋ Tură';
    fab.hidden = document.body.classList.contains('view-tabs') && getAppView() !== 'calendar';
    if(fab.hidden) {tools.classList.remove('editing');if(ui.paint){ui.paint=false;renderPaintState()}}
  }
  fab.onclick = ()=>{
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
  $('direct-edit').onclick = ()=>$('bilant-panel').scrollIntoView({block:'start'});
  refresh();
})();
