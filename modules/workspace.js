/* Navigare, instrumentele lunii și rezumatul alimentat de motorul de calcul. */
(() => {
  const $ = id => document.getElementById(id);
  const paths={
    calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',
    program:'M4 10a8 8 0 0 1 14-4l2 3m0-5v5h-5m5 5a8 8 0 0 1-14 4l-2-3m0 5v-5h5',
    calcule:'M6 3h12q2 0 2 2v14q0 2-2 2H6q-2 0-2-2V5q0-2 2-2ZM8 7h8M8 11h.5m3.5 0h.5m3.5 0h.5M8 14.5h.5m3.5 0h.5m3.5 0V18M8 18h.5m3.5 0h.5',
    resurse:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
    operativ:'M12 2q4 3 9 4v5q0 7-9 11Q3 18 3 11V6q5-1 9-4Zm-4 10 3 3 5-6',
    'mai-mult':'M4 6q0-2 2-2h3v6H4zM15 4h3q2 0 2 2v4h-5zM4 14h5v6H6q-2 0-2-2zM15 14h5v4q0 2-2 2h-3z',
    community:'M21 11a9 8 0 0 1-9 8 10 10 0 0 1-4-1l-5 2 1.4-5A9 8 0 1 1 21 11ZM8 11h.1m3.9 0h.1m3.9 0h.1',
    settings:'M9 5l1-3h4l1 3 2 1 3-.3 2 3.5-2 2.3v2l2 2-2 3.5-3-.5-2 1-1 2.5h-4l-1-2.5-2-1-3 .5-2-3.5 2-2v-2L2 9l2-3.5L7 6Zm6.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
    bell:'M5 10a7 7 0 0 1 14 0q0 4 2 7H3q2-3 2-7m5 10q2 2 4 0',
    key:'M3 5h4v4H3zm0 10h4v4H3zm8-8h10M11 17h10',
    sliders:'M3 7h3m5 0h10M6 5h5v4H6zm-3 12h10m5 0h3m-8-2h5v4h-5z',
    leave:'M5 12a7 7 0 1 1 14 0ZM3 16h18M7 20h10M12 2v1M3 6l1 1m16 0 1-1',
    pen:'M17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1 1-5zM14 6l4 4M13 21h8',
    file:'M6 2h8l5 5v15H5V2zm8 0v6h5M9 12h6m-6 4h5',
    back:'m15 6-6 6 6 6',forward:'m9 6 6 6-6 6',
    qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zm11 0h3v3h-3zm7 0v3m-7 4h3m4-1v1',
    arrow:'M4 12h16m-6-6 6 6-6 6'
  };
  function icon(key){
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
  }
  document.querySelectorAll('[data-symbol]').forEach(el=>el.innerHTML=icon(el.dataset.symbol));
  document.querySelectorAll('#nav-track [data-view]').forEach(el=>el.querySelector('.nav-ico').innerHTML=icon(el.dataset.view));
  $('manage-cal').insertAdjacentHTML('beforebegin','<strong id="workspace-title"></strong>');
  function updateTitle(){
    const view=document.body.dataset.activeView;
    $('workspace-title').textContent=({operativ:'Operativ',resurse:'Resurse', 'mai-mult':'Documente și aplicație'})[view]||'';
  }
  new MutationObserver(updateTitle).observe(document.body,{attributes:true,attributeFilter:['data-active-view']});
  updateTitle();
  $('hub-open').insertAdjacentHTML('beforeend','<span>Caută în aplicație</span><kbd>Ctrl K</kbd>');
  $('hub-search').placeholder='Caută funcții, ture, fapte sau articole…';
  $('quick-compare').onclick=()=>$('btn-compare-io').click();
  $('top-notify').onclick=()=>$('notify-btn').click();
  $('quick-request').onclick=()=>CalendarExtras.openRequestsModal();
  $('quick-sheet').onclick=()=>Professions.openTimesheetPrint();
  document.querySelectorAll('[data-target-btn]').forEach(b=>b.onclick=()=>$(b.dataset.targetBtn).click());
  const desktop=matchMedia('(min-width:1000px)');
  document.querySelectorAll('#sec-export .action-btn').forEach((btn,i)=>{
    const label=btn.textContent.replace(/^[^A-Za-zĂÂÎȘȚ]+/u,'');
    btn.innerHTML=icon(['file','pen','calcule','calendar','arrow'][i]);
    const title=document.createElement('b'), hint=document.createElement('small');
    title.textContent=label;
    hint.textContent=['Tabelul lunar pentru tipar','Concediu sau recuperare','Date pentru foaia de calcul','Luna în format tipăribil','Link de acces la aplicație'][i];
    btn.append(title,hint);
  });
  // Un singur set de repere pentru nivelul doi de navigare.
  const topics={
    'calc-section':'leave','sec-calc':'program','sdsl-section':'calendar','sec-salariu':'calcule',
    'sec-zile':'calendar','sec-info':'operativ','sec-legi':'program','sec-articole':'resurse',
    'sec-export':'file','sec-ics':'calendar','sec-install':'arrow','sec-despre':'community'
  };
  document.querySelectorAll('.view-intro [data-jump]').forEach(a=>{
    const symbol=topics[a.dataset.jump];
    if(symbol)a.insertAdjacentHTML('afterbegin',icon(symbol));
  });
  const settings=['sliders','calendar','program','pen','calcule','key','file','settings','resurse'];
  document.querySelectorAll('#settings-modal .set-tab').forEach((el,i)=>{
    if(settings[i])el.insertAdjacentHTML('afterbegin',icon(settings[i]));
  });
  // Desene vectoriale originale, adaptate culorii profesiei.
  function illustration(name){
    const paths={
      folders:'M8 32V16Q8 10 14 10H39L49 20H90Q95 20 95 27V64H12ZM28 48V9H66L79 22V48M65 10V24H78M39 32H65M39 39H59M5 45Q4 40 11 40H96L87 69H14Z',
      book:'M53 22Q29 7 11 14V58Q32 52 53 67Q74 52 95 58V14Q74 7 53 22V66M21 27Q33 25 43 31M21 36Q33 34 43 40M21 45Q33 43 43 49M65 32L72 39L85 24M5 23V65Q26 61 46 71M101 23V65Q80 61 60 71',
      secure:'M53 6Q69 17 86 18V35Q85 57 53 71Q21 57 20 35V18Q37 17 53 6ZM39 36L49 46L68 26',
      tools:'M12 19H95M12 39H95M12 59H95M32 10V28M70 30V48M45 50V68'
    };
    return '<svg class="topic-art" viewBox="0 0 108 78" aria-hidden="true"><circle cx="53" cy="39" r="37" fill="var(--tint)"/><circle cx="94" cy="13" r="5" fill="#efb74b"/><path d="'+paths[name]+'" stroke="currentColor" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  for(const [target,key] of [['sec-export','folders'],['sec-install','tools'],['sec-articole','book']]){
    const heading=$(target).querySelector('.topic-title,.menu-head');
    heading?.insertAdjacentHTML('beforeend',illustration(key));
  }
  const access=$('operativ-root');
  const paintAccess=()=>{
    const banner=access.querySelector('.op-hero-lock');
    if(banner&&!banner.querySelector('svg'))banner.insertAdjacentHTML('afterbegin',illustration('secure'));
  };
  new MutationObserver(paintAccess).observe(access,{childList:true});
  paintAccess();
  function layout(){
    if(desktop.matches){
      $('section-nav').prepend($('brand-home'));
      $('nav-utilities').append($('account-btn'));
    }else{
      document.querySelector('.brand-group').prepend($('brand-home'));
      $('preferences-open').before($('account-btn'));
    }
    $('topbar').append($('paint-fab'));
  }
  desktop.addEventListener('change',layout);
  layout();
  const overlay=$('calendar-panel');
  const sections={'hol-det':'Zile libere și sărbători','legend-section':'Legenda turelor','day-editor':'Detalii zi','bilant-panel':'Raport lunar','free-widget':'Ture libere și concedii'};
  for(const id of Object.keys(sections))$('calendar-content').append($(id));
  let origin;
  const close=()=>{
    overlay.style.display='none';
    origin?.focus({preventScroll:true});
  };
  function panel(id){
    if(overlay.style.display==='none')origin=document.activeElement;
    overlay.dataset.panel=id;
    for(const key of Object.keys(sections))$(key).classList.toggle('panel-hidden',key!==id);
    $('calendar-panel-title').textContent=sections[id];
    if(id==='hol-det')$('hol-det').open=true;
    if(id==='legend-section')applyMenuOpen('legenda',true);
    overlay.style.display='flex';
    $('calendar-content').scrollTop=0;
    overlay.querySelector('.modal-close').focus({preventScroll:true});
  }
  const dismiss=()=>overlay.dataset.panel==='day-editor'?closeDayEditor():close();
  overlay.querySelector('button').onclick=dismiss;
  overlay.onclick=e=>{if(e.target===overlay)dismiss()};
  overlay.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss();}
    if(e.key==='Tab'){
      const items=Array.from(overlay.querySelectorAll('button:not(:disabled),input,select,textarea,a,summary')).filter(b=>b.getClientRects().length);
      if(e.shiftKey && document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus();}
      else if(!e.shiftKey && document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus();}
    }
  };
  document.querySelectorAll('button[data-panel]').forEach(b=>b.onclick=()=>panel(b.dataset.panel));
  function totals(req,done,pct){
    $('hours-ring').toggleAttribute('data-zero',!pct);
    $('hours-ring').style.strokeDasharray=pct+' 100';
    $('hours-share').textContent=req>0?pct+'%':'—';
    $('planned-hours').textContent=fmtHours(done)+' h';
    $('required-hours').textContent=fmtHours(req)+' h';
    $('balance-row').firstElementChild.textContent=done>req?'Peste normă':'De planificat';
    $('balance-hours').textContent=fmtHours(Math.abs(round2(req-done)))+' h';
  }
  function agenda(next){
    const today=new Date();
    const date=next?.date||today;
    const label=next?.active?'În tură':next?'Următoarea tură':'Astăzi';
    const day=date.toLocaleDateString('ro-RO',{day:'numeric',month:'short'});
    $('agenda-kicker').textContent=label+' · '+day;
    const status=$('agenda-status'),link=$('agenda-link');
    status.textContent=next?({Zi:'Tură de zi',Noapte:'Tură de noapte'}[next.type.name]||next.type.name):'Fără tură';
    status.title=status.textContent;
    const clock=d=>new Date(d).toLocaleTimeString('ro-RO',{hour:'2-digit',minute:'2-digit'});
    link.textContent=next?clock(next.startAt)+' – '+clock(next.endAt):'Planifică ture';
    link.insertAdjacentHTML('beforeend',icon('arrow'));
    link.onclick=()=>{
      if(!next){goToSection('sec-generator',['gen','tip','per']);return;}
      const c=cal();c.year=date.getFullYear();c.month=date.getMonth();c.view='month';saveState();renderAll();openDayEditor(date.getDate());
    };
  }
  window.PontajWorkspace={icon,panel,agenda,totals,closeEditor(){if(overlay.dataset.panel==='day-editor'&&overlay.style.display==='flex')close();}};
  renderConfiguredLedger();
  CalendarExtras.renderNextShift();
})();
