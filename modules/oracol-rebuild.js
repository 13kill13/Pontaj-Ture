/* Oracol: a living time instrument, not a row of application sections. */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const FEATURE_IDS = [
    'sec-calendar','sec-generator','sec-concedii','sec-catalog','calc-section',
    'sec-calc','sdsl-section','sec-salariu','sec-anual','sec-export','sec-ics',
    'sec-info','sec-zile','sec-legi','sec-articole','sec-operativ','sec-install','sec-despre'
  ];
  const TOOLS = [
    {label:'Marchează sau editează o zi', hint:'Tura, ore, notiță și detalii', section:'sec-calendar', words:'zi tura pontaj note calendar'},
    {label:'Construiește un program', hint:'Tipare, intervale și ture generate', section:'sec-generator', words:'program ture generator tipar rotație'},
    {label:'Planifică o absență', hint:'Concediu, punte sau recuperare', section:'sec-concedii', words:'concediu liber absență recuperare'},
    {label:'Tipuri de tură', hint:'Catalog, ore și denumiri', section:'sec-catalog', words:'catalog cod schimb tură denumire'},
    {label:'Sold și repaus', hint:'Ore, normă și repaus legal', section:'calc-section', words:'sold ore normă repaus calcule'},
    {label:'Weekend și sărbători', hint:'SDSL și limite', section:'sdsl-section', words:'sdsl weekend sărbători plafon'},
    {label:'Venit și sporuri', hint:'Estimări legate de calendar', section:'sec-salariu', words:'salariu bani spor noapte venit'},
    {label:'Anul în ansamblu', hint:'Privire pe toate cele 12 luni', section:'sec-anual', words:'an anual luni istoric'},
    {label:'Fișă și documente', hint:'Cereri, pontaj și export', section:'sec-export', words:'fișă documente pdf raport tipărire'},
    {label:'Calendar personal', hint:'Trimite turele în calendarul dispozitivului', section:'sec-ics', words:'ics google apple calendar export'},
    {label:'Legi și domenii', hint:'Caută în sursele locale', section:'sec-info', words:'lege legislație drepturi bibliotecă'},
    {label:'Zile speciale', hint:'Sărbători, vacanțe și punți', section:'sec-zile', words:'sărbători vacanță punte zile libere'},
    {label:'Ore suplimentare', hint:'Reguli și explicații', section:'sec-legi', words:'suplimentare ore overtime reguli'},
    {label:'Ghiduri practice', hint:'Răspunsuri și articole utile', section:'sec-articole', words:'ghid ajutor articole informații'},
    {label:'Spațiu Operativ', hint:'Proceduri și documente specializate', section:'sec-operativ', words:'operativ proceduri acte'},
    {label:'Instalare pe dispozitiv', hint:'Păstrează Oracol la îndemână', section:'sec-install', words:'instalare pwa offline telefon'},
    {label:'Despre Oracol', hint:'Cum funcționează și cum sunt păstrate datele', section:'sec-despre', words:'despre date confidențialitate'}
  ];

  let selectedDay = new Date().getDate();
  let resizeObserver;
  let calendarObserver;
  let activeFeature = [];
  let commandRecent = [];
  let refreshQueued = false;

  function shellMarkup(){
    return `
      <header class="oc-topbar">
        <a class="oc-wordmark" href="#oracol" aria-label="Oracol, harta timpului"><span class="oc-emblem" aria-hidden="true"><i></i><b></b><em></em></span><strong>ORACOL</strong><span class="oc-wordmark-slash">/</span><span class="oc-wordmark-caption">HARTA TIMPULUI</span></a>
        <div class="oc-topline"><span class="oc-live-dot"></span><span id="oc-live-date">SINCRONIZAT CU AZI</span><span class="oc-topline-sep"></span><span id="oc-calendar-name">CALENDARUL MEU</span></div>
        <div class="oc-top-actions"><div id="oc-calendar-picker"></div><button type="button" class="oc-tool-button" id="oc-command-open" aria-label="Caută o funcție" title="Caută orice funcție"><span aria-hidden="true">⌕</span><kbd>⌘ K</kbd></button><div id="oc-ai-slot"></div><div id="oc-account-slot"></div><div id="oc-settings-slot"></div></div>
      </header>
      <main class="oc-main" id="or-page">
        <section class="oc-opening"><div class="oc-opening-copy"><div class="oc-eyebrow"><span>ORACOL / 01</span><i></i> CONTROLUL TIMPULUI</div><h1>Vezi firul.<br><em>Alege direcția.</em></h1><p>O lună întreagă, strânsă într-o hartă vie. Atinge un reper ca să vezi ce înseamnă și ce poți face cu el.</p></div><div class="oc-opening-index"><span id="oc-opening-label">REPER</span><b id="oc-opening-day">—</b><i></i><small>REPERUL TĂU</small></div></section>
        <section class="oc-observatory" id="oc-observatory" aria-label="Hartă vie a lunii și a turelor">
          <div class="oc-observatory-grid" aria-hidden="true"></div><div class="oc-scanline" aria-hidden="true"></div>
          <div class="oc-map-note oc-map-note-a"><i></i><span>ISTORIC</span><b>CE A FOST</b></div><div class="oc-map-note oc-map-note-b"><i></i><span>ORIZONT</span><b>CE URMEAZĂ</b></div>
          <div class="oc-orbit-caption"><span>HARTA LUNII</span><span id="oc-month-caption">—</span></div>
          <div class="oc-orbit-scene" id="oc-orbit-scene">
            <svg class="oc-orbit-lines" viewBox="0 0 600 600" aria-hidden="true"><defs><linearGradient id="oc-ring-gradient"><stop stop-color="#d9ff73" stop-opacity=".03"/><stop offset=".48" stop-color="#d9ff73" stop-opacity=".6"/><stop offset="1" stop-color="#7ab8ff" stop-opacity=".04"/></linearGradient><radialGradient id="oc-core-gradient"><stop stop-color="#293621"/><stop offset=".55" stop-color="#111a18"/><stop offset="1" stop-color="#090d12"/></radialGradient></defs><circle class="oc-orbit-line oc-orbit-line-a" cx="300" cy="300" r="250"/><circle class="oc-orbit-line oc-orbit-line-b" cx="300" cy="300" r="211"/><circle class="oc-orbit-line oc-orbit-line-c" cx="300" cy="300" r="150"/><circle class="oc-orbit-line oc-orbit-line-d" cx="300" cy="300" r="111"/><path class="oc-orbit-arc" d="M300 50 A250 250 0 0 1 526 193"/><path class="oc-orbit-arc oc-orbit-arc-dim" d="M526 407 A250 250 0 0 1 300 550"/><path class="oc-orbit-thread" d="M82 372 C180 470 265 160 374 218 S500 380 520 254"/></svg>
            <div class="oc-starfield" aria-hidden="true"></div><div id="oc-orbit-days" class="oc-orbit-days"></div>
            <button type="button" class="oc-orbit-core" id="oc-orbit-core" aria-label="Deschide detaliile zilei selectate"><span class="oc-core-kicker" id="oc-core-kicker">ZIUA ALEASĂ</span><strong id="oc-core-day">—</strong><span id="oc-core-weekday">—</span><span class="oc-core-divider"></span><span class="oc-core-state" id="oc-core-state">—</span><span class="oc-core-orbit-dot" aria-hidden="true"></span></button>
            <button type="button" class="oc-month-step oc-month-prev" id="oc-month-prev" aria-label="Luna anterioară">←</button><button type="button" class="oc-month-step oc-month-next" id="oc-month-next" aria-label="Luna următoare">→</button>
            <button type="button" class="oc-today-jump" id="oc-today-jump"><i></i><span>REVINO LA AZI</span></button><div class="oc-orbit-scale" aria-hidden="true"><span>01</span><i></i><span id="oc-month-days">31</span></div>
          </div>
          <div class="oc-orbit-legend"><span><i class="oc-legend-work"></i> tură</span><span><i class="oc-legend-free"></i> liber</span><span><i class="oc-legend-selected"></i> selectat</span></div>
          <aside class="oc-reading" aria-live="polite"><div class="oc-reading-top"><span class="oc-reading-label"><i></i> REPER SELECTAT</span><span class="oc-reading-index" id="oc-reading-index">— / —</span></div><div class="oc-reading-date"><span id="oc-selected-month">—</span><strong id="oc-selected-date">—</strong></div><div class="oc-reading-shift"><span class="oc-reading-kicker" id="oc-selected-kicker">STARE</span><h2 id="oc-selected-title">Se pregătește harta…</h2><p id="oc-selected-detail">Motorul calendarului pornește.</p></div><div class="oc-reading-metrics"><div><span>ORE ÎN ACEASTĂ ZI</span><strong id="oc-selected-hours">0 <small>h</small></strong></div><div><span>LOC ÎN CICLU</span><strong id="oc-selected-progress">01 <small>/ 31</small></strong></div></div><button type="button" class="oc-detail-link" id="oc-open-day">Deschide ziua <span>↗</span></button></aside>
          <div class="oc-map-coordinate"><span>COORDONATE</span><b id="oc-coordinate">-- / --</b></div>
          <div class="oc-action-hub" id="oc-action-hub"><button type="button" class="oc-action-trigger" id="oc-action-trigger" aria-expanded="false" aria-controls="oc-action-tray" aria-label="Acțiuni pentru ziua selectată"><span class="oc-action-plus">＋</span><span>LUCREAZĂ CU ZIUA</span></button><div class="oc-action-tray" id="oc-action-tray" aria-hidden="true" inert><button type="button" data-oc-quick="shift"><i>01</i><span>Marchează tura</span></button><button type="button" data-oc-quick="leave"><i>02</i><span>Planifică absență</span></button><button type="button" data-oc-quick="program"><i>03</i><span>Construiește rotația</span></button><button type="button" data-oc-quick="ai"><i>04</i><span>Întreabă Oracol</span></button><button type="button" data-oc-quick="compare"><i>05</i><span>Compară calendare</span></button></div></div>
        </section>
        <section class="oc-horizon" aria-label="Bilanțul lunii și următoarea tură"><div class="oc-horizon-intro"><span>02 / CITIREA CICLULUI</span><strong id="oc-horizon-period">LUNA ACTIVĂ</strong></div><div class="oc-horizon-grid"><article class="oc-horizon-cell oc-horizon-total"><span class="oc-horizon-kicker">ORE ÎNREGISTRATE</span><strong><span id="oc-hours-total">0</span><small> h</small></strong><div class="oc-progress-track"><i id="oc-hours-progress"></i></div><span class="oc-horizon-foot">din <span id="oc-hours-required">0</span> h normă</span></article><article class="oc-horizon-cell"><span class="oc-horizon-kicker">ZILE CU TURĂ</span><strong id="oc-shift-days">0</strong><span class="oc-horizon-foot">din <span class="oc-month-day-count">—</span> zile</span></article><article class="oc-horizon-cell oc-horizon-next"><span class="oc-horizon-kicker">URMĂTOAREA TURĂ</span><button type="button" class="oc-next-jump" id="oc-next-shift" aria-label="Salt la următoarea tură">Nicio tură apropiată</button><span class="oc-horizon-foot" id="oc-next-shift-time">Adaugă o tură sau construiește o rotație.</span></article><button type="button" class="oc-horizon-more" id="oc-command-open-secondary"><span>↗</span><b>Deschide<br>harta funcțiilor</b></button></div></section>
        <footer class="oc-footer"><span>ORACOL · TRECUTUL SE CITEȘTE. VIITORUL SE CALCULEAZĂ.</span><span>Inspirație ghiduri: app.calculatorture.ro</span></footer>
      </main>
      <dialog class="oc-command" id="oc-command" aria-labelledby="oc-command-title">
        <div class="oc-command-head"><div><span class="oc-eyebrow">ORACOL / CĂUTARE CONTEXTUALĂ</span><h2 id="oc-command-title">Unde vrei să ajungi?</h2></div><button type="button" class="oc-close" data-oc-close aria-label="Închide">×</button></div>
        <label class="oc-search-field"><span aria-hidden="true">⌕</span><input id="oc-command-query" type="search" placeholder="Scrie: salariu, concediu, raport…" autocomplete="off"/><kbd>ESC</kbd></label>
        <p class="oc-command-hint" id="oc-command-hint">Instrumentele apar după ce cauți sau alegi o acțiune.</p>
        <div class="oc-command-results" id="oc-command-results"></div>
        <div class="oc-command-foot"><span>Se caută după acțiune, rezultat sau subiect.</span><span id="oc-command-count"></span></div>
      </dialog>
      <dialog class="oc-feature-dialog" id="oc-feature-dialog" aria-labelledby="oc-feature-title">
        <header class="oc-feature-head"><div><span class="oc-eyebrow" id="oc-feature-kicker">INSTRUMENT ORACOL</span><h2 id="oc-feature-title">Instrument</h2><p id="oc-feature-hint"></p></div><button type="button" class="oc-close" data-feature-close aria-label="Înapoi la orbită">×</button></header>
        <div class="oc-feature-content" id="oc-feature-content"></div>
      </dialog>
      <div class="oc-vault" id="oc-vault" aria-hidden="true"></div>`;
  }

  function readDate(y,m,d){return new Date(y,m,d);}
  function getCalendar(){return typeof window.cal==='function'?window.cal():null;}
  function dateKey(c,d){return typeof window.key==='function'?window.key(c.year,c.month,d):`${c.year}-${String(c.month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;}
  function listAssignments(c,d){
    const raw=(c.assignments||{})[dateKey(c,d)];
    return Array.isArray(raw)?raw:(raw==null||raw===''?[]:[raw]);
  }
  function resolveType(c,item){
    const id=typeof item==='string'?item:(item?.typeId||item?.type||item?.id);
    return id&&typeof window.typeById==='function'?window.typeById(c,id):null;
  }
  function escapeAttr(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
  function typeHours(c,item){
    const t=resolveType(c,item);
    if(!t)return Number(item?.hours)||0;
    if(window.MECHANICS?.shiftHours)return Number(window.MECHANICS.shiftHours(t))||0;
    return Number(t.hours)||0;
  }
  function monthDays(c){return typeof window.daysInMonth==='function'?window.daysInMonth(c.year,c.month):new Date(c.year,c.month+1,0).getDate();}
  function monthName(c){return new Intl.DateTimeFormat('ro-RO',{month:'long',year:'numeric'}).format(new Date(c.year,c.month,1));}
  function setSelectedDay(d){const c=getCalendar();if(!c)return;selectedDay=Math.max(1,Math.min(monthDays(c),Number(d)||1));renderOrbit();}

  function renderNodes(){
    const c=getCalendar(), host=$('oc-orbit-days');
    if(!c||!host)return;
    const count=monthDays(c), scene=$('oc-orbit-scene');
    if(!count)return;
    const size=scene?.clientWidth||420, radius=size*.411;
    const today=new Date();
    host.innerHTML=Array.from({length:count},(_,index)=>{
      const d=index+1,angle=(index/count)*Math.PI*2-Math.PI/2;
      const x=50+(Math.cos(angle)*radius/size*100), y=50+(Math.sin(angle)*radius/size*100);
      const entries=listAssignments(c,d), isToday=c.year===today.getFullYear()&&c.month===today.getMonth()&&d===today.getDate();
      const isLeave=entries.some(item=>String(resolveType(c,item)?.code||'').toUpperCase().match(/CO|CONCED|LIBER|ABS/));
      const cls=['oc-day-node',entries.length?'has-shift':'is-free',isLeave?'is-leave':'',isToday?'is-today':'',d===selectedDay?'is-selected':''].filter(Boolean).join(' ');
      const names=entries.map(item=>resolveType(c,item)?.name||resolveType(c,item)?.code||'Tură').join(', ');
      const label=new Intl.DateTimeFormat('ro-RO',{weekday:'long',day:'numeric',month:'long'}).format(readDate(c.year,c.month,d));
      return `<button type="button" class="${cls}" data-or-day="${d}" style="left:${x}%;top:${y}%" aria-label="${escapeAttr(label+(entries.length?' · '+names:' · liber'))}" aria-pressed="${d===selectedDay}"><span>${String(d).padStart(2,'0')}</span><i></i></button>`;
    }).join('');
    $('oc-month-caption').textContent=monthName(c).toLocaleUpperCase('ro-RO');
    $('oc-horizon-period').textContent=monthName(c).toLocaleUpperCase('ro-RO');
    $('oc-month-days').textContent=String(count);
    document.querySelectorAll('.oc-month-day-count').forEach(el=>el.textContent=String(count));
    const period=$('month-label');if(period)period.textContent=monthName(c);
    updateReadout();
  }

  function updateReadout(){
    const c=getCalendar();if(!c)return;
    const count=monthDays(c), d=Math.max(1,Math.min(count,selectedDay)), date=readDate(c.year,c.month,d);
    const today=new Date();
    const entries=listAssignments(c,d), types=entries.map(item=>resolveType(c,item)).filter(Boolean);
    const hours=entries.reduce((sum,item)=>sum+typeHours(c,item),0);
    const weekday=new Intl.DateTimeFormat('ro-RO',{weekday:'long'}).format(date);
    const dateLabel=new Intl.DateTimeFormat('ro-RO',{day:'numeric',month:'long'}).format(date);
    const isToday=c.year===today.getFullYear()&&c.month===today.getMonth()&&d===today.getDate();
    $('oc-core-day').textContent=String(d).padStart(2,'0');
    $('oc-opening-day').textContent=String(d).padStart(2,'0');
    $('oc-opening-label').textContent=isToday?'ACUM':'REPER';
    $('oc-coordinate').textContent=`${String(d).padStart(2,'0')} / ${String(count).padStart(2,'0')}`;
    $('oc-core-weekday').textContent=weekday;
    $('oc-core-state').textContent=types.length?types.map(t=>t.code||t.name).slice(0,2).join(' · '):'LIBER';
    $('oc-selected-date').textContent=dateLabel;
    $('oc-selected-month').textContent=monthName(c).toLocaleUpperCase('ro-RO');
    $('oc-selected-hours').innerHTML=`${hours.toLocaleString('ro-RO',{maximumFractionDigits:1})} <small>h</small>`;
    $('oc-selected-progress').innerHTML=`${String(d).padStart(2,'0')} <small>/ ${count}</small>`;
    $('oc-reading-index').textContent=`${String(d).padStart(2,'0')} / ${String(count).padStart(2,'0')}`;
    $('oc-selected-kicker').textContent=isToday?'ACUM · ZIUA CURENTĂ':types.length?'TURĂ ÎNREGISTRATĂ':'ZI FĂRĂ TURĂ';
    $('oc-selected-title').textContent=types.length?types.map(t=>t.name||t.code).join(' + '):isToday?'Astăzi e liber':'Nicio tură marcată';
    const clocks=types.map(t=>{const clock=t.clock||{};const start=clock.start||clock.start1,end=clock.end||clock.end1;return start&&end?`${start} – ${end}`:''}).filter(Boolean);
    const holiday=document.querySelector(`#cal .day[data-d="${d}"]`);
    const note=[...((holiday?.querySelectorAll('[title]'))||[])].map(el=>el.title).find(Boolean);
    $('oc-selected-detail').textContent=clocks.join(' · ')||(note|| (types.length?'Detaliile turei sunt disponibile în fișa zilei':'Adaugă o tură, un concediu sau o notiță.'));
    $('oc-core-kicker').textContent=isToday?'ASTĂZI':'ZIUA ALEASĂ';
    const cta=$('oc-open-day');cta.textContent=types.length?'Deschide pontajul zilei':'Adaugă detalii zilei';
    cta.dataset.day=String(d);
    $('oc-live-date').textContent=new Intl.DateTimeFormat('ro-RO',{weekday:'long',day:'numeric',month:'long'}).format(today).toLocaleUpperCase('ro-RO');
    const label=$('current-cal');$('oc-calendar-name').textContent=(label?.textContent||c.name||'CALENDARUL MEU').trim().toLocaleUpperCase('ro-RO');
    updateMonthSummary(c,count,today);
    const tray=$('oc-action-tray');
    if(tray){
      tray.querySelector('[data-oc-quick="shift"] span').textContent=types.length?'Editează tura':'Marchează tura';
      tray.querySelector('[data-oc-quick="leave"] span').textContent=types.length?'Adaugă o absență':'Planifică absență';
    }
  }

  function updateMonthSummary(c,count,today){
    let marked=0;
    for(let d=1;d<=count;d++)if(listAssignments(c,d).length)marked++;
    let totals={worked:0,required:Number(c.norma)||0};
    try{if(typeof window.computeMonth==='function')totals=window.computeMonth()||totals;}catch(e){}
    const worked=Number(totals.worked??totals.total??0)||0;
    const required=Number(totals.required??totals.norma??c.norma??0)||0;
    const pct=required?Math.max(0,Math.min(100,worked/required*100)):0;
    $('oc-hours-total').textContent=worked.toLocaleString('ro-RO',{maximumFractionDigits:1});
    $('oc-hours-required').textContent=required.toLocaleString('ro-RO',{maximumFractionDigits:1});
    $('oc-hours-progress').style.width=pct+'%';
    $('oc-shift-days').textContent=String(marked);
    let next=null;
    if(c.year>today.getFullYear()||c.year===today.getFullYear()&&c.month>=today.getMonth()){
      const start=c.year===today.getFullYear()&&c.month===today.getMonth()?today.getDate():1;
      for(let d=start;d<=count;d++){const entries=listAssignments(c,d);if(entries.length){next={d,entries};break;}}
    }
    if(next){
      const t=resolveType(c,next.entries[0]);
      $('oc-next-shift').dataset.day=String(next.d);$('oc-next-shift').disabled=false;
      $('oc-next-shift').textContent=`${new Intl.DateTimeFormat('ro-RO',{weekday:'short',day:'numeric',month:'short'}).format(readDate(c.year,c.month,next.d))}${t?' · '+(t.code||t.name):''}`;
      const clock=t?.clock||{};$('oc-next-shift-time').textContent=clock.start&&clock.end?`${clock.start} – ${clock.end}`:'Deschide ziua pentru detalii';
    }else{$('oc-next-shift').textContent='Nicio tură apropiată';$('oc-next-shift').dataset.day='';$('oc-next-shift').disabled=true;$('oc-next-shift-time').textContent='Alege o zi sau construiește un program.';}
  }

  function renderOrbit(){
    const c=getCalendar();if(!c)return;
    selectedDay=Math.min(Math.max(1,selectedDay),monthDays(c));
    renderNodes();
    $('oc-orbit-days')?.querySelectorAll('[data-or-day]').forEach(node=>{
      const active=Number(node.dataset.orDay)===selectedDay;
      node.classList.toggle('is-selected',active);node.setAttribute('aria-pressed',String(active));
    });
  }

  function changeMonth(delta){
    const c=getCalendar();if(!c)return;
    const currentDay=selectedDay;
    c.month+=delta;
    while(c.month<0){c.month+=12;c.year--;}
    while(c.month>11){c.month-=12;c.year++;}
    c.view='month';selectedDay=Math.min(currentDay,monthDays(c));
    window.saveState?.();window.renderAll?.();
    renderOrbit();
  }

  function moveFeatureBack(){
    const vault=$('oc-vault');
    activeFeature.forEach(node=>{node.classList.remove('oc-feature-active','view-active','topic-away');vault?.appendChild(node);});
    activeFeature=[];
  }
  function openFeature(sectionId,override){
    const meta=override||TOOLS.find(item=>item.section===sectionId)||{label:'Instrument Oracol',hint:'Unelte legate de timpul tău.'};
    const section=$(sectionId),dialog=$('oc-feature-dialog'),content=$('oc-feature-content');
    if(!section){openCommand(meta.label||'');return;}
    moveFeatureBack();
    section.classList.remove('view-active','topic-away');section.classList.add('oc-feature-active');
    content.replaceChildren(section);activeFeature=[section];
    $('oc-feature-title').textContent=meta.label;
    $('oc-feature-hint').textContent=meta.hint||'Se aplică direct la calendarul activ.';
    $('oc-feature-kicker').textContent=sectionId==='sec-operativ'?'SPAȚIU SPECIALIZAT':'INSTRUMENT ORACOL';
    if(!dialog.open)dialog.showModal();
    dialog.classList.remove('is-opening');requestAnimationFrame(()=>dialog.classList.add('is-opening'));
    commandRecent=[meta,...commandRecent.filter(x=>x.section!==sectionId)].slice(0,4);
    $('oc-action-tray')?.classList.remove('is-open');$('oc-action-tray')?.setAttribute('aria-hidden','true');if($('oc-action-tray'))$('oc-action-tray').inert=true;$('oc-action-trigger')?.setAttribute('aria-expanded','false');
  }

  function openCommand(query=''){
    const dialog=$('oc-command');if(!dialog)return;
    if(!dialog.open)dialog.showModal();
    const input=$('oc-command-query');input.value=query;renderCommand(query);requestAnimationFrame(()=>input.focus());
  }
  function renderCommand(query=''){
    const needle=query.trim().toLocaleLowerCase('ro-RO'),host=$('oc-command-results');
    const builtin=[
      {label:'Întreabă Oracol AI',hint:'Scrie liber; modelul rulează pe acest dispozitiv.',action:'ai',words:'asistent ai chat întreabă'},
      {label:'Schimbă calendarul sau meseria',hint:'Alege calendarul activ și profilul de lucru.',action:'manage',words:'calendar meserie profil'},
      {label:'Compară un program',hint:'Suprapune calendarul unui coleg.',action:'compare',words:'compară coleg ture'},
      {label:'Notificări pentru ture',hint:'Memento-uri și alerte.',action:'notify',words:'notificare alarmă'},
      {label:'Setări și date',hint:'Aspect, date și preferințe.',action:'settings',words:'setări preferințe backup'},
      {label:'Instalare pe dispozitiv',hint:'Deschide instrucțiunile pentru aplicație.',action:'install',words:'instalare ajutor offline'}
    ];
    const all=[...builtin,...TOOLS];
    const starter=commandRecent.length?commandRecent:TOOLS.filter(x=>['sec-calendar','sec-generator','sec-concedii','sec-salariu'].includes(x.section));
    const matches=needle?all.filter(x=>(x.label+' '+x.hint+' '+(x.words||'')).toLocaleLowerCase('ro-RO').includes(needle)):starter;
    $('oc-command-hint').textContent=needle?'Alege o destinație; revii imediat la orbită.':matches.length?'Ultimele instrumente folosite':'Scrie ce vrei să faci; funcțiile se găsesc după scop.';
    $('oc-command-count').textContent=needle?`${matches.length} rezultate`:'';
    host.innerHTML=matches.map((item,index)=>`<button type="button" class="oc-command-result" data-oc-command="${item.action||'feature'}" data-section="${item.section||''}" data-label="${item.label.replaceAll('"','&quot;')}"><span class="oc-result-index">${String(index+1).padStart(2,'0')}</span><span class="oc-result-copy"><b>${item.label}</b><small>${item.hint}</small></span><span class="oc-result-arrow">↗</span></button>`).join('');
  }

  function runQuick(action){
    if(action==='shift'){
      if(typeof window.openDayEditor==='function')window.openDayEditor(selectedDay);
      else if(typeof window.onDayClick==='function')window.onDayClick(selectedDay);
    }else if(action==='leave'){
      if(typeof window.CalendarExtras?.openRequestsModal==='function')window.CalendarExtras.openRequestsModal();
      else openFeature('sec-concedii');
    }else if(action==='program')openFeature('sec-generator');
    else if(action==='ai')window.OracolAI?.open?.();
    else if(action==='compare')$('quick-compare')?.click();
    $('oc-action-tray')?.classList.remove('is-open');$('oc-action-tray')?.setAttribute('aria-hidden','true');if($('oc-action-tray'))$('oc-action-tray').inert=true;$('oc-action-trigger')?.setAttribute('aria-expanded','false');
  }

  function moveControls(){
    const move=(id,target)=>{const node=$(id),host=$(target);if(node&&host)host.appendChild(node);};
    move('manage-cal','oc-calendar-picker');
    move('account-btn','oc-account-slot');move('preferences-open','oc-settings-slot');
    move('quick-compare','oc-vault');move('top-notify','oc-vault');move('quick-theme','oc-vault');
    move('oracol-ai-launcher','oc-ai-slot');
    $('manage-cal')?.setAttribute('aria-label','Alege calendarul sau profilul de lucru');
    $('account-btn')?.setAttribute('aria-label','Cont și sincronizare');
    $('preferences-open')?.setAttribute('aria-label','Setări');
    $('topbar')?.classList.add('oc-legacy-hidden');
    $('section-nav')?.remove();
    $('paint-fab')?.classList.add('oc-legacy-hidden');
    $('hub-open')?.classList.add('oc-legacy-hidden');
  }

  function setupFeatures(wrap){
    const vault=$('oc-vault');
    const nodes=FEATURE_IDS.map(id=>$(id)).filter(Boolean);
    nodes.forEach(node=>{node.classList.remove('view-active','topic-away');node.removeAttribute('data-view');vault.appendChild(node);});
    wrap.replaceChildren(vault);
    $('oc-feature-dialog')?.addEventListener('close',moveFeatureBack);
    $('oc-feature-dialog')?.querySelector('[data-feature-close]')?.addEventListener('click',()=>$('oc-feature-dialog').close());
    $('oc-feature-dialog')?.addEventListener('click',event=>{if(event.target===$('oc-feature-dialog'))$('oc-feature-dialog').close();});
  }

  function bind(){
    $('oc-orbit-days')?.addEventListener('click',event=>{
      const node=event.target.closest('[data-or-day]');if(!node)return;setSelectedDay(node.dataset.orDay);
    });
    $('oc-orbit-core')?.addEventListener('click',()=>{
      if(typeof window.openDayDetails==='function')window.openDayDetails(selectedDay);
      else if(typeof window.openDayEditor==='function')window.openDayEditor(selectedDay);
    });
    $('oc-month-prev')?.addEventListener('click',()=>changeMonth(-1));
    $('oc-month-next')?.addEventListener('click',()=>changeMonth(1));
    $('oc-today-jump')?.addEventListener('click',()=>{
      const c=getCalendar();if(!c)return;c.year=new Date().getFullYear();c.month=new Date().getMonth();c.view='month';selectedDay=new Date().getDate();window.saveState?.();window.renderAll?.();renderOrbit();
    });
    $('oc-open-day')?.addEventListener('click',()=>{
      if(typeof window.openDayDetails==='function')window.openDayDetails(selectedDay);
      else if(typeof window.onDayClick==='function')window.onDayClick(selectedDay);
      else if(typeof window.openDayEditor==='function')window.openDayEditor(selectedDay);
    });
    $('oc-next-shift')?.addEventListener('click',event=>{
      const day=Number(event.currentTarget.dataset.day);if(!day)return;setSelectedDay(day);
      $('oc-observatory')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
    });
    $('oc-action-trigger')?.addEventListener('click',event=>{
      const tray=$('oc-action-tray'),open=!tray.classList.contains('is-open');tray.classList.toggle('is-open',open);
      tray.setAttribute('aria-hidden',String(!open));tray.inert=!open;event.currentTarget.setAttribute('aria-expanded',String(open));
    });
    $('oc-action-tray')?.addEventListener('click',event=>{const item=event.target.closest('[data-oc-quick]');if(item)runQuick(item.dataset.ocQuick);});
    $('oc-command-open')?.addEventListener('click',()=>openCommand());
    $('oc-command-open-secondary')?.addEventListener('click',()=>openCommand());
    $('oc-command-query')?.addEventListener('input',event=>renderCommand(event.target.value));
    $('oc-command-results')?.addEventListener('click',event=>{
      const item=event.target.closest('[data-oc-command]');if(!item)return;
      const action=item.dataset.ocCommand,section=item.dataset.section;const label=item.dataset.label;
      $('oc-command').close();
      if(action==='ai')window.OracolAI?.open?.();
      else if(action==='manage')$('manage-cal')?.click();
      else if(action==='compare')$('quick-compare')?.click();
      else if(action==='notify')$('top-notify')?.click();
      else if(action==='settings')$('preferences-open')?.click();
      else if(action==='install')openFeature('sec-install');
      else if(section)openFeature(section,{label,hint:item.querySelector('small')?.textContent});
    });
    document.addEventListener('keydown',event=>{
      if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){
        event.preventDefault();openCommand();
      }
      if(document.activeElement===$('oc-orbit-core')&&['ArrowLeft','ArrowRight'].includes(event.key)){
        event.preventDefault();setSelectedDay(selectedDay+(event.key==='ArrowRight'?1:-1));
      }
    });
    document.querySelectorAll('[data-oc-close]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog')?.close()));
    $('oc-command')?.addEventListener('click',event=>{if(event.target===$('oc-command'))$('oc-command').close();});
    $('oc-command')?.addEventListener('close',()=>{$('oc-command-query').value='';});
  }

  function init(){
    const wrap=document.querySelector('.wrap'),topbar=$('topbar');if(!wrap||!topbar||$('oc-vault'))return;
    const mount=document.createElement('div');mount.id='oc-universe-root';mount.className='oc-universe';mount.innerHTML=shellMarkup();
    document.body.insertBefore(mount,topbar);
    setupFeatures(wrap);wrap.classList.add('oc-legacy-wrap');moveControls();bind();renderOrbit();
    const calendar=$('cal');
    if(calendar){calendarObserver=new MutationObserver(()=>{if(refreshQueued)return;refreshQueued=true;requestAnimationFrame(()=>{refreshQueued=false;renderOrbit();});});calendarObserver.observe(calendar,{childList:true,subtree:true,attributes:true,characterData:true});}
    if('ResizeObserver' in window){resizeObserver=new ResizeObserver(()=>renderOrbit());resizeObserver.observe($('oc-orbit-scene'));}
    const month=$('month-label');if(month)new MutationObserver(()=>renderOrbit()).observe(month,{childList:true,characterData:true,subtree:true});
    window.addEventListener('storage',renderOrbit);
    document.documentElement.classList.add('oc-mode');
    document.body.classList.add('oc-mode');
    window.OracolRebuild={refresh(){moveControls();renderOrbit();},openMore:openCommand,openFeature};
    window.addEventListener('oracol:local-calendar-change',renderOrbit);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
