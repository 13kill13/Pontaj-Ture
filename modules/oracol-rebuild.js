/* Oracol: o structură nouă pentru calendar, planificare, analiză și bibliotecă. */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const screens = [
    ['calendar', 'Acasă', '◷', 'screen-now'],
    ['program', 'Plan', '↗', 'screen-plan'],
    ['calcule', 'Bilanț', '⌁', 'screen-balance'],
    ['resurse', 'Bibliotecă', '⌕', 'screen-library'],
    ['operativ', 'Operativ', '⬡', 'screen-operative']
  ];

  function makeShell() {
    const shell = document.createElement('div');
    shell.id = 'or-app';
    shell.innerHTML = `
      <aside class="or-rail" aria-label="Navigare principală">
        <div class="or-rail-brand"><div class="or-brand-orbit" aria-hidden="true"><i></i><b></b></div><div><strong>ORACOL</strong><small>timpul, calculat</small></div></div>
        <div class="or-rail-kicker">SPAȚII DE LUCRU</div>
        <div id="or-nav-slot"></div>
        <div class="or-rail-foot"><span class="or-status-dot"></span><span>Calendarul tău rămâne privat pe acest dispozitiv</span></div>
      </aside>
      <div class="or-main">
        <header class="or-topline">
          <div class="or-top-ident"><div id="or-brand-slot"></div><div class="or-top-date" id="or-top-date"></div></div>
          <div class="or-top-controls">
            <div id="or-profile-slot"></div>
            <div id="or-tools-slot"></div>
            <button type="button" class="or-icon-control" id="or-more-open" aria-label="Mai multe opțiuni" title="Mai multe opțiuni">···</button>
          </div>
        </header>
        <main class="or-page" id="or-page"></main>
      </div>
      <dialog class="or-more-dialog" id="or-more-dialog" aria-labelledby="or-more-title">
        <div class="or-more-head"><div><span class="or-eyebrow">ORACOL / MENIU</span><h2 id="or-more-title">Mai multe opțiuni</h2></div><button type="button" class="or-icon-control" data-more-close aria-label="Închide">×</button></div>
        <div class="or-more-list">
          <button type="button" data-more-action="operativ"><span>⬡</span><b>Spațiul Operativ</b><small>Proceduri și documente dedicate</small></button>
          <button type="button" data-more-action="manage"><span>◈</span><b>Calendare și profil</b><small>Alege calendarul, meseria sau comparația</small></button>
          <button type="button" data-more-action="compare"><span>⇄</span><b>Compară un calendar</b><small>Importă sau suprapune programul unui coleg</small></button>
          <button type="button" data-more-action="notify"><span>◖</span><b>Notificări pentru ture</b><small>Alerte și memento-uri pentru program</small></button>
          <button type="button" data-more-action="account"><span>○</span><b>Cont și sincronizare</b><small>Acces pe celelalte dispozitive</small></button>
          <button type="button" data-more-action="settings"><span>⚙</span><b>Setări</b><small>Aspect, preferințe și date</small></button>
          <button type="button" data-more-action="install"><span>↥</span><b>Instalare și ajutor</b><small>Instalează aplicația pe dispozitiv</small></button>
        </div>
      </dialog>`;
    return shell;
  }

  function navMarkup() {
    return screens.map(([view, label, glyph, id]) =>
      '<a href="#' + id + '" data-target="' + id + '" data-view="' + view + '"' +
      (view === 'operativ' ? ' class="or-nav-special"' : '') + '>' +
      '<span class="nav-ico" aria-hidden="true">' + glyph + '</span><span>' + label + '</span></a>'
    ).join('');
  }

  function pageMarkup() {
    return `
      <section class="or-screen" id="screen-now" data-view="calendar">
        <header class="or-page-heading">
          <div><p class="or-eyebrow">PREZENT / ISTORIC</p><h1>Acum</h1><p>Calendarul lunii și următoarea decizie, la îndemână.</p></div>
          <div class="or-heading-actions"><button type="button" class="or-primary-action" id="or-add-shift"><span>＋</span> Marchează o tură</button><button type="button" class="or-secondary-action" id="or-ask-ai"><span>✦</span> Întreabă Oracol</button></div>
        </header>
        <div class="or-today-card" id="or-today-card"><div class="or-today-mark"><span class="or-live-dot"></span><span>ASTĂZI</span></div><div class="or-today-copy"><strong id="or-today-shift">Se încarcă programul zilei…</strong><span id="or-today-sub">Calendarul activ</span></div><button type="button" class="or-today-link" id="or-go-today">Mergi la luna curentă <span>↗</span></button></div>
        <div id="or-calendar-slot"></div>
      </section>
      <section class="or-screen" id="screen-plan" data-view="program">
        <header class="or-page-heading"><div><p class="or-eyebrow">VIITOR / PLANIFICARE</p><h1>Planul tău</h1><p>Alege ce vrei să faci. Pașii și instrumentele se deschid în același loc.</p></div><div class="or-heading-actions" id="or-plan-setup-slot"></div></header>
        <div class="or-task-grid" aria-label="Acțiuni de planificare">
          <a class="or-task-card or-task-primary" href="#sec-generator" data-jump="sec-generator" data-open="gen,tip,per"><span class="or-task-index">01</span><span class="or-task-icon">↗</span><strong>Construiește un program</strong><small>Alege un tipar și vezi cum se așază în calendar.</small><span class="or-task-arrow">Deschide generatorul <b>→</b></span></a>
          <a class="or-task-card" href="#sec-concedii" data-jump="sec-concedii"><span class="or-task-index">02</span><span class="or-task-icon">▱</span><strong>Planifică o absență</strong><small>Concediu, punte sau recuperare, corelate cu turele.</small><span class="or-task-arrow">Planifică zilele <b>→</b></span></a>
          <a class="or-task-card" href="#sec-catalog" data-jump="sec-catalog" data-open="cat"><span class="or-task-index">03</span><span class="or-task-icon">▤</span><strong>Organizează tipurile de tură</strong><small>Editează ture, ore și denumiri într-un singur catalog.</small><span class="or-task-arrow">Deschide catalogul <b>→</b></span></a>
          <a class="or-task-card" href="#sec-export" data-jump="sec-export" data-also="sec-ics" data-open="ics"><span class="or-task-index">04</span><span class="or-task-icon">↥</span><strong>Generează documente</strong><small>Fișă de pontaj, cereri și exporturi pentru luna aleasă.</small><span class="or-task-arrow">Vezi documentele <b>→</b></span></a>
        </div>
        <div class="or-section-stack" id="or-plan-content"></div>
      </section>
      <section class="or-screen" id="screen-balance" data-view="calcule">
        <header class="or-page-heading or-balance-heading"><div><p class="or-eyebrow">REZULTATE / LUNA SELECTATĂ</p><h1>Bilanțul tău</h1><p>Orele, soldul, SDSL și estimările se calculează din același calendar.</p></div><div class="or-heading-actions"><div id="or-month-slot"></div><div id="or-studio-slot"></div></div></header>
        <div id="or-kpi-slot"></div><div id="or-composition-slot"></div><div class="or-section-stack" id="or-balance-content"></div>
      </section>
      <section class="or-screen" id="screen-library" data-view="resurse">
        <header class="or-page-heading"><div><p class="or-eyebrow">REFERINȚE / ÎNȚELEGERE</p><h1>Biblioteca ta</h1><p>Găsește regulile, zilele relevante și explicația potrivită pentru situația ta.</p><div id="or-source-slot"></div></div><div class="or-heading-actions"><button type="button" class="or-secondary-action" id="or-search-library">⌕ Caută în bibliotecă</button></div></header>
        <div class="or-task-grid or-library-grid" aria-label="Referințe și ghiduri">
          <a class="or-task-card or-task-primary" href="#sec-info" data-jump="sec-info" data-open="sectors"><span class="or-task-index">01</span><span class="or-task-icon">⌕</span><strong>Caută într-o lege</strong><small>Bibliotecă offline cu acte și articole grupate pe domenii.</small><span class="or-task-arrow">Deschide biblioteca <b>→</b></span></a>
          <a class="or-task-card" href="#sec-zile" data-jump="sec-zile" data-open="holidays"><span class="or-task-index">02</span><span class="or-task-icon">▦</span><strong>Verifică zilele speciale</strong><small>Sărbători legale, vacanțe, punți și intervale.</small><span class="or-task-arrow">Vezi calendarul de zile <b>→</b></span></a>
          <a class="or-task-card" href="#sec-legi" data-jump="sec-legi" data-also="sec-articole" data-open="overtime,articole"><span class="or-task-index">03</span><span class="or-task-icon">≡</span><strong>Înțelege orele și drepturile</strong><small>Ghiduri și articole practice legate de pontaj.</small><span class="or-task-arrow">Deschide ghidurile <b>→</b></span></a>
        </div>
        <div class="or-section-stack" id="or-library-content"></div>
      </section>
      <section class="or-screen" id="screen-operative" data-view="operativ">
        <header class="or-page-heading"><div><p class="or-eyebrow">SPAȚIU SPECIALIZAT</p><h1>Operativ</h1><p>Proceduri și documente într-o zonă separată de pontajul zilnic.</p></div></header>
        <div class="or-section-stack" id="or-operative-content"></div>
      </section>`;
  }

  function moveButton(id, target) {
    const node = $(id), host = $(target);
    if (node && host) host.appendChild(node);
  }

  function setupSections(wrap) {
    const now = $('sec-calendar'), gen = $('sec-generator'), leave = $('sec-concedii'), catalog = $('sec-catalog');
    const calc = $('calc-section'), carry = $('sec-calc'), sdsl = $('sdsl-section'), salary = $('sec-salariu'), annual = $('sec-anual');
    const exports = $('sec-export'), ics = $('sec-ics'), info = $('sec-info'), days = $('sec-zile'), laws = $('sec-legi'), articles = $('sec-articole'), ops = $('sec-operativ');
    const kpis = $('bilant-kpis'), composition = $('bilant-comp-bar'), studio = $('bilant-studio-btn');
    const quickSetup = $('btn-open-quick-setup');
    const monthControl = document.querySelector('.view-intro[data-view="calcule"] .period-step');
    const source = document.querySelector('.view-intro[data-view="resurse"] .source-note');
    const ids = ['sec-calendar','sec-generator','sec-concedii','sec-catalog','calc-section','sec-calc','sdsl-section','sec-salariu','sec-anual','sec-export','sec-ics','sec-info','sec-zile','sec-legi','sec-articole','sec-operativ'];
    ids.forEach(id => { const node = $(id); if (node) { node.removeAttribute('data-view'); node.classList.remove('view-active','topic-away'); } });
    wrap.innerHTML = pageMarkup();
    const pairs = [
      ['or-calendar-slot',[now]],
      ['or-plan-content',[gen,leave,catalog,exports,ics]],
      ['or-balance-content',[calc,carry,sdsl,salary,annual]],
      ['or-library-content',[info,days,laws,articles]],
      ['or-operative-content',[ops]]
    ];
    pairs.forEach(([hostId,nodes]) => { const host=$(hostId); nodes.forEach(node=>{if(node)host.appendChild(node);}); });
    if (kpis) $('or-kpi-slot').appendChild(kpis);
    if (composition) $('or-composition-slot').appendChild(composition);
    if (studio) $('or-studio-slot').appendChild(studio);
    if (monthControl) $('or-month-slot').appendChild(monthControl);
    if (source) $('or-source-slot').appendChild(source);
    if (quickSetup) $('or-plan-setup-slot').appendChild(quickSetup);
    wrap.querySelectorAll(':scope > .view-intro').forEach(node=>node.remove());
  }

  function setupNavigation(shell) {
    const oldNav = $('section-nav'), track = $('nav-track');
    if (!oldNav || !track) return;
    const appCenter = $('open-app-center');
    if (appCenter) { appCenter.classList.add('or-legacy-hidden'); document.body.appendChild(appCenter); }
    oldNav.querySelectorAll('.nav-arrow,#nav-utilities,#sb-context').forEach(node=>node.remove());
    track.innerHTML = navMarkup();
    oldNav.setAttribute('aria-label','Zonele Oracol');
    $('or-nav-slot').appendChild(oldNav);
    track.addEventListener('click', event=>{
      const link=event.target.closest('a[data-view]');
      if (!link) return;
      event.preventDefault();
      window.setAppView?.(link.dataset.view);
    });
  }

  function setupTopline(shell) {
    const brand = $('brand-home');
    if (brand) {
      brand.setAttribute('aria-label','Oracol — acasă');
      brand.title='Revino la calendarul lunii curente';
      const span=brand.querySelector('span'); if(span)span.textContent='Oracol';
      $('or-brand-slot').appendChild(brand);
    }
    moveButton('manage-cal','or-profile-slot');
    ['hub-open','account-btn','preferences-open','quick-compare','top-notify','oracol-ai-launcher','quick-theme'].forEach(id=>moveButton(id,'or-tools-slot'));
    const topbar=$('topbar'); if(topbar)topbar.classList.add('or-legacy-hidden');
    const paint=$('paint-fab'); if(paint)paint.classList.add('or-legacy-hidden');
    const today=$('or-top-date');
    const paintDate=()=>{if(today)today.textContent=new Intl.DateTimeFormat('ro-RO',{weekday:'long',day:'numeric',month:'long'}).format(new Date());};
    paintDate();
    $('or-add-shift')?.addEventListener('click',()=>paint?.click());
    $('or-go-today')?.addEventListener('click',()=>$('btn-today')?.click());
    $('or-ask-ai')?.addEventListener('click',()=>window.OracolAI?.open?.());
    $('or-search-library')?.addEventListener('click',()=>{
      if($('hero-open-library'))$('hero-open-library').click(); else window.SectorReader?.open?.();
    });
  }

  function setupMoreMenu() {
    const dialog=$('or-more-dialog'), open=$('or-more-open');
    open?.addEventListener('click',()=>dialog?.showModal());
    dialog?.querySelector('[data-more-close]')?.addEventListener('click',()=>dialog.close());
    dialog?.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
    dialog?.addEventListener('click',event=>{
      const button=event.target.closest('[data-more-action]'); if(!button)return;
      const action=button.dataset.moreAction; dialog.close();
      if(action==='operativ')window.setAppView?.('operativ');
      else if(action==='manage')$('manage-cal')?.click();
      else if(action==='compare')$('quick-compare')?.click();
      else if(action==='notify')$('top-notify')?.click();
      else if(action==='account')$('account-btn')?.click();
      else if(action==='settings')$('preferences-open')?.click();
      else if(action==='install')$('open-app-center')?.click();
    });
  }

  function updateToday() {
    const line=$('or-today-shift'), sub=$('or-today-sub');
    if(!line||typeof cal!=='function')return;
    try{
      const c=cal(),now=new Date(),date=new Date(c.year,c.month,now.getDate());
      if(c.year!==now.getFullYear()||c.month!==now.getMonth()){
        line.textContent='Luna afișată: '+new Intl.DateTimeFormat('ro-RO',{month:'long',year:'numeric'}).format(new Date(c.year,c.month,1));
        sub.textContent='Apasă „Mergi la luna curentă” pentru programul de astăzi.'; return;
      }
      const raw=(c.assignments||{})[typeof key==='function'?key(c.year,c.month,now.getDate()):''];
      const ids=Array.isArray(raw)?raw:(raw==null?[]:[raw]);
      const types=ids.map(item=>{const id=typeof item==='string'?item:(item?.typeId||item?.type||item?.id);return typeof typeById==='function'?typeById(c,id):null;}).filter(Boolean);
      if(!types.length){line.textContent='Liber · nicio tură marcată';sub.textContent='Poți deschide ziua din calendar pentru detalii.';return;}
      const t=types[types.length-1],clock=t.clock||{},begin=clock.start||clock.start1||'',end=clock.end||clock.end1||'';
      line.textContent=(t.code?t.code+' · ':'')+(t.name||'Tură planificată');
      sub.textContent=(begin&&end?begin+' – '+end+' · ':'')+'Astăzi, '+date.toLocaleDateString('ro-RO',{day:'numeric',month:'long'});
    }catch(error){line.textContent='Deschide calendarul pentru programul zilei';sub.textContent='Calendarul activ';}
  }

  function init() {
    if ($('or-app')) return;
    const wrap=document.querySelector('.wrap'), oldNav=$('section-nav'), topbar=$('topbar');
    if(!wrap||!oldNav||!topbar)return;
    const shell=makeShell();
    document.body.insertBefore(shell,topbar);
    setupNavigation(shell);
    setupSections(wrap);
    $('or-page').appendChild(wrap);
    setupTopline(shell);
    setupMoreMenu();
    const current=document.body.dataset.activeView||'calendar';
    window.setAppView?.(current,{init:true,skipScroll:true,skipHash:true});
    updateToday();
    const cal=$('cal'), month=$('month-label');
    if(cal)new MutationObserver(updateToday).observe(cal,{childList:true,subtree:true});
    if(month)new MutationObserver(updateToday).observe(month,{childList:true,characterData:true,subtree:true});
    window.addEventListener('storage',updateToday);
    document.body.classList.add('or-structured');
    window.OracolRebuild={refresh:updateToday,openMore:()=>$('or-more-dialog')?.showModal()};
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
