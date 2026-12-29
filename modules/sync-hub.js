/* Metode de actualizare a copiilor de lucru. Doar Admin montează acest panou. */
(() => {
  const repository='https://github.com/13kill13/Pontaj-Ture';
  const workflow=repository+'/actions/workflows/resync-legislatie.yml';
  const termuxFile='https://pontajture.pages.dev/sync/termux-bootstrap.sh';
  const termuxCommand='pkg install curl && curl -fsSLo "$HOME/termux-bootstrap.sh" '+termuxFile+' && bash "$HOME/termux-bootstrap.sh"';
  const drawings={
    browser:'M4 4h16v16H4z M4 9h16 M7 6.5h.3 M10 6.5h.3 M12 12v5 M9.5 14.5h5',
    termux:'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2z M9 9l2 2-2 2 M12 13h3 M11 19h2',
    pc:'M3 4h18v13H3z M9 21h6 M12 17v4 M9 10l5-3v6z',
    handler:'M9 15l6-6 M8 10l-3 3a4.25 4.25 0 0 0 6 6l3-3 M16 14l3-3a4.25 4.25 0 0 0-6-6l-3 3',
    github:'M6 17a4 4 0 0 1-1-8 7 7 0 0 1 13-1 5 5 0 0 1 0 10 M12 21V10 M8 14l4-4 4 4',
    download:'M4 15v5h16v-5 M12 3v12 M7 10l5 5 5-5',
    sync:'M20 5v5h-5 M4 19v-5h5 M20 10a8 8 0 0 0-14-3 M4 14a8 8 0 0 0 14 3',
    arrow:'M9 6l6 6-6 6'
  };
  const icon=id=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${drawings[id]}"/></svg>`;
  const methods=[
    ['browser','Extensie browser','Chrome și Edge'],
    ['termux','Termux (Android)','Pe telefon'],
    ['pc','Sync PC (Launcher)','Pornire manuală'],
    ['handler','Sync PC + Handler','Pornire din aplicație'],
    ['github','GitHub Actions','Automat sau la cerere']
  ];
  const file=(name,label,primary=false)=>`<a download="${name}" href="./sync/${name}" class="sh-btn${primary?' sh-main':''}">${icon('download')}${label}</a>`;
  const external=(url,label)=>`<a class="sh-link" target="_blank" rel="noopener noreferrer" href="${url}">${label} ↗</a>`;
  const steps=items=>'<ol>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
  const group=(title,html)=>`<div class="sh-group"><h5>${title}</h5><div class="sh-actions">${html}</div></div>`;
  const localNote='<p class="sh-note">La prima rulare apasă Enter pentru dosarul <code>sync</code>. Configurația locală <code>.env</code> păstrează doar numele dosarului. Găsești rezultatele în <code>report.md</code> și <code>report.json</code>.</p>';
  const instructions={
    browser:()=>`<p>Verifică paginile oficiale direct din browser. Păstrează textele local și exportă raportul cu hash-uri SHA-256.</p>
      <div class="sh-actions">${file('extensie.zip','Descarcă extensia · ZIP',true)}</div>
      ${steps(['Extrage arhiva într-un dosar pe care îl vei păstra.',
        'Deschide <code>chrome://extensions</code> sau <code>edge://extensions</code> și activează modul pentru dezvoltatori.',
        'Alege „Încarcă extensia despachetată” și indică dosarul cu <code>manifest.json</code>.',
        'Apasă pe pictograma Pontaj Ture, apoi pe „Verifică actele”. Lasă fila deschisă până la final.'])}
      <p class="sh-note">Dacă browserul nu permite extensii locale, folosește Sync PC (Launcher).</p>`,
    termux:()=>`<p>Rulează sincronizarea în terminalul telefonului. Copiile rămân în spațiul privat Termux.</p>
      <div class="sh-actions"><a class="sh-btn sh-main" href="intent://#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=com.termux;S.browser_fallback_url=${encodeURIComponent(termuxFile)};end">Deschide Termux ↗</a>
      ${file('termux-bootstrap.sh','termux-bootstrap.sh')}</div>
      <p><strong>Dacă nu se deschide</strong>, ${external('https://github.com/termux/termux-app#installation','instalează Termux')} sau pornește-l manual. Copiază comanda și ruleaz-o în terminal.</p>
      <div class="sh-copy"><code id="sh-command"></code><button type="button" class="sh-btn" data-copy>Copiează comanda</button></div>
      <p>Scriptul cere confirmare înainte să instaleze dependențele lipsă.</p>${localNote}`,
    pc:()=>`<p>Pornește manual de pe calculatorul tău. Ai nevoie de Git și Python 3.10 sau mai nou, cu pip și venv.</p>
      <div class="sh-actions">${file('sync-pc.zip','Descarcă launcherul · ZIP',true)}</div>
      ${group('Windows · păstrează ambele fișiere împreună',file('pontaj-sync-windows.cmd','Launcher .cmd')+file('pontaj-sync-windows.ps1','Script .ps1'))}
      <p>Extrage pachetul și pornește <code>pontaj-sync-windows.cmd</code>. Rezultatele sunt în <code>%LOCALAPPDATA%\\PontajSync</code>.</p>
      ${group('Linux',file('pontaj-sync-linux.sh','pontaj-sync-linux.sh'))}
      <p>Din dosarul descărcării rulează <code>bash pontaj-sync-linux.sh</code>. Rezultatele sunt în <code>~/.local/share/pontaj-sync</code>.</p>${localNote}`,
    handler:()=>`<p>După instalare, poți porni launcherul direct de aici. Confirmă cererea în terminal.</p>
      <div class="sh-actions"><a class="sh-btn sh-main" href="pontaj-sync://run">${icon('sync')}Pornește pe PC</a>${file('sync-handler.zip','Launcher + Handler · ZIP')}</div>
      <p class="sh-note"><strong>Nu se deschide nimic?</strong> Extrage pachetul complet, instalează handlerul pentru utilizatorul curent sau folosește <button type="button" class="sh-text" data-switch="pc">launcherul manual</button>.</p>
      ${group('Windows',file('install-handler.cmd','install-handler.cmd')+file('install-handler.ps1','install-handler.ps1'))}
      <p>Pornește <code>install-handler.cmd</code> din dosarul extras, alături de <code>pontaj-sync-windows.ps1</code>.</p>
      ${group('Linux',file('install-handler.sh','install-handler.sh'))}
      <p>Rulează <code>bash install-handler.sh</code> lângă <code>pontaj-sync-linux.sh</code>. Ai nevoie și de <code>xdg-utils</code>.</p>`,
    github:()=>`<p>Automat lunea la 04:00 UTC, adică 06:00 iarna sau 07:00 vara în România. EUR-Lex rulează separat în cloud și publică edițiile validate dacă apar schimbări. Portalul Legislativ folosește runnerul ales mai jos.</p>
      <label>Ce sincronizezi
        <select id="sh-scope" class="case-laws">
          <option value="both">România + Uniunea Europeană</option>
          <option value="eu">Doar EUR-Lex · UE</option>
          <option value="ro">Doar Portalul Legislativ · România</option>
        </select>
      </label>
      <div class="sh-seg" role="group" aria-label="Mediu de rulare">
        <button type="button" data-runner="cloud" aria-pressed="true">Cloud GitHub</button>
        <button type="button" data-runner="self-hosted" aria-pressed="false">Self-hosted</button>
      </div>
      <div id="sh-environment"></div>
      <div class="sh-actions"><button type="button" class="sh-btn sh-main" id="pt-law-sync">${icon('sync')}Sync acum</button>
        <button type="button" class="sh-btn" id="sh-check">Verifică starea</button></div>
      <p id="pt-law-status" class="sh-note" role="status"></p>
      <div class="sh-actions">${external(workflow,'Rulări și rapoarte')}${file('github-actions.zip','Pachet GitHub · ZIP')}</div>`
  };

  const messages={
    login:'Sesiunea a expirat. Autentifică-te din nou.',
    admin:'Doar administratorul principal poate porni sincronizarea.',
    roles:'Rolul nu a putut fi verificat. Reîncearcă.',
    unconfigured:'Lipsește secretul GitHub din Cloudflare Pages. Configurează-l pe server sau pornește manual din Rulări și rapoarte.',
    credentials:'GitHub a refuzat accesul. Verifică expirarea secretului în Cloudflare și dreptul Actions de citire și scriere pentru Pontaj-Ture. După modificare, republică aplicația.',
    busy:'GitHub a limitat temporar solicitările. Reîncearcă mai târziu.',
    retry:'Starea nu este disponibilă momentan. Reîncerc automat pentru aceeași rulare.',
    offline:'Conectează-te la internet pentru a verifica starea.',
    github:'Nu am primit confirmarea. Verifică rulările înainte de a reîncerca.',
    http429:'HTTP 429 · Portalul limitează temporar cererile. Consultă raportul pentru actele rămase neverificate și reîncearcă mai târziu.',
    http520:'HTTP 520 · Portalul Legislativ nu a răspuns runnerului. Verifică data ultimei copii valide și încearcă o metodă locală.',
    failed:'Rularea nu s-a încheiat cu succes. Verifică raportul pentru cauza erorii.',
    skipped:'Rulare omisă. Verifică activarea runnerului self-hosted și ramura main.',
    queued:'GitHub a primit solicitarea. Se așteaptă un runner.',
    running:'Sincronizarea rulează. Starea se actualizează automat.',
    success:'Rularea s-a încheiat cu succes. Consultă rezultatele în GitHub.',
    empty:'Nu există încă o rulare pe ramura principală.'
  };
  function cloud(panel,send){
    const status=panel.querySelector('#pt-law-status'), button=panel.querySelector('#pt-law-sync');
    const check=panel.querySelector('#sh-check'), details=panel.querySelector('#sh-environment');
    const scope=panel.querySelector('#sh-scope');
    const choices=[...panel.querySelectorAll('[data-runner]')];
    const web=location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname);
    let runner='self-hosted', busy=false, waiting=false, timer, runId;
    function select(value){
      runner=value;
      const onlyEU=scope.value==='eu';
      choices[0].parentElement.hidden=onlyEU;
      if(onlyEU){
        details.innerHTML='<p>Se verifică textul și PDF-ul în română pentru fiecare act din catalog. Dacă verificarea eșuează, copia publicată rămâne disponibilă. După publicare, redeschide online aplicația sau descarcă noul pachet PC.</p>';
        button.innerHTML=icon('sync')+'Sync EUR-Lex';
        return;
      }
      choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.runner===value)));
      details.innerHTML=value==='cloud'
        ? '<p>În testele anterioare, portalul a răspuns cu HTTP 520 din cloud. Dacă problema persistă, folosește Sync PC sau Termux.</p>'
        : `<h5>Runner propriu · Linux x64</h5><p>PC-ul configurat trebuie să fie pornit, conectat la internet și cu sesiunea deschisă. Verifică cererile la fiecare minut. Containerul se închide după fiecare rulare.</p>
           <p>Dacă PC-ul e oprit, cererea așteaptă reconectarea. Verifică starea înainte de a porni o nouă sincronizare.</p>
           <p>${external(repository+'/blob/main/mcp-legislatie/README.md#runner-propriu','Configurare și diagnostic · PONTAJ_SELF_HOSTED')}</p>`;
      button.innerHTML=icon('sync')+(runner==='cloud'?'Sync acum':'Sync pe runner propriu');
    }
    function controls(){
      button.disabled=!web||busy||waiting;
      check.disabled=!web||busy;
      scope.disabled=busy||waiting;
      choices.forEach(b=>b.disabled=busy||waiting);
    }
    function show(code){
      status.textContent=messages[code]||messages.github;
      status.dataset.state=code;
      if(runId){
        const a=document.createElement('a');
        a.textContent='Vezi rularea ↗';a.href=repository+'/actions/runs/'+runId;
        a.target='_blank';a.rel='noopener noreferrer';a.className='sh-link';
        status.append(' ',a);
      }
    }
    function poll(delay){
      // A retry can only read status, never submit another workflow.
      timer=setTimeout(()=>request(false,true),delay);
    }
    async function request(dispatch,automatic=false){
      if(busy||!web||!status.isConnected||(dispatch&&waiting))return;
      clearTimeout(timer);
      if(!navigator.onLine){
        show('offline');
        if(waiting)poll(30000);
        return;
      }
      busy=true;controls();
      if(!automatic)status.textContent=dispatch?'Verific accesul și trimit solicitarea…':'Verific starea în GitHub…';
      try{
        const r=await send(dispatch?{action:'dispatch',runner:scope.value==='eu'?'cloud':runner,scope:scope.value}:{action:'status',runId});
        if(!status.isConnected)return;
        const id=Number.isSafeInteger(r.runId)&&r.runId>0?r.runId:undefined;
        if(!dispatch&&waiting){
          if(['login','admin','credentials','unconfigured'].includes(r.code)){
            show(r.code);
            return;
          }
          if(!id||(runId&&id!==runId)||!['queued','running','success','failed','skipped','http429','http520'].includes(r.code)){
            show(r.code==='busy'?'busy':'retry');
            poll(r.code==='busy'?60000:15000);
            return;
          }
        }
        runId=id;
        waiting=r.code==='queued'||r.code==='running';
        show(r.code);
        const eu={published:'Edițiile UE au ajuns pe GitHub. Urmează publicarea pe site.',current:'EUR-Lex verificat, fără modificări.',failed:'Actualizarea UE a eșuat. Consultă raportul.'};
        if(Object.hasOwn(eu,r.eu))status.append(' '+eu[r.eu]);
        if(r.euPending)status.append(' Unele ediții noi nu au ambele fișiere în română. Vezi raportul UE.');
        if(waiting)poll(15000);
        else runId=undefined;
      }catch{
        if(!status.isConnected)return;
        if(waiting){show('retry');poll(15000);}
        else show('github');
      }finally{busy=false;controls();}
    }
    scope.onchange=()=>select(runner);
    select(runner);controls();
    status.textContent=web?'Verifică ultima rulare sau trimite o solicitare nouă.':'Deschide aplicația online pentru a porni sincronizarea GitHub.';
    choices.forEach(b=>b.onclick=()=>select(b.dataset.runner));
    button.onclick=()=>request(true);
    check.onclick=()=>request(false);
  }

  function mount(host,send){
    host.innerHTML=`<div class="sync-hub">
      <div class="sh-heading">${icon('sync')}<div><h3>Sync Hub</h3><p>Alege cum verifici legislația. Copiile locale rămân pe dispozitiv.</p></div></div>
      <div class="sh-layout"><div class="sh-menu" role="group" aria-label="Metodă de sincronizare">
       ${methods.map(([id,label,hint])=>`<button type="button" data-method="${id}" aria-controls="sh-panel">
         <span class="sh-icon">${icon(id)}</span><span>${label}<small>${hint}</small></span>${icon('arrow')}</button>`).join('')}
      </div><div class="sh-panel" id="sh-panel" role="region" aria-labelledby="sh-title"></div></div>
    </div>`;
    const panel=host.querySelector('#sh-panel');
    const choices=[...host.querySelectorAll('[data-method]')];
    function select(key){
      const [,label]=methods.find(([k])=>k===key);
      choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.method===key)));
      panel.innerHTML=`<h4 id="sh-title">${label}</h4>${instructions[key]()}`;
      if(key==='github')cloud(panel,send);
      if(key==='handler')panel.querySelector('[data-switch]').onclick=()=>{
        select('pc');host.querySelector('[data-method="pc"]').focus();
      };
      if(key==='termux'){
        panel.querySelector('#sh-command').textContent=termuxCommand;
        const copy=panel.querySelector('[data-copy]');
        copy.onclick=async()=>{
          try{await navigator.clipboard.writeText(termuxCommand);copy.textContent='Comandă copiată';}
          catch{copy.textContent='Selectează și copiază comanda de mai sus';}
        };
      }
    }
    choices.forEach(b=>b.onclick=()=>{if(b.getAttribute('aria-pressed')!=='true')select(b.dataset.method);});
    select('github');
  }
  window.PontajSyncHub={mount};
})();
