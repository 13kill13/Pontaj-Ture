/* Oracol shell: new information architecture on top of the existing tested views. */
(() => {
  'use strict';
  if(document.getElementById('oc-universe-root'))return;
  const $ = id => document.getElementById(id);
  const views = {
    calendar:{eyebrow:'PREZENT · ISTORIC',title:'Înțelege timpul tău.',description:'Calendarul rămâne punctul de plecare. Vezi turele, zilele libere și ce s-a întâmplat.'},
    program:{eyebrow:'VIITOR · PLANIFICARE',title:'Construiește ce urmează.',description:'Generează programe, compară tipare și planifică absențele fără să pierzi legătura cu pontajul.'},
    calcule:{eyebrow:'REZULTATE · ANALIZĂ',title:'Transformă orele în răspunsuri.',description:'Bilanț, report, sporuri, estimări salariale și verificări — legate de calendarul activ.'},
    resurse:{eyebrow:'CUNOAȘTERE · REFERINȚE',title:'Găsește explicația potrivită.',description:'Legislație, ghiduri, zile speciale și instrumente de consultare, păstrate separat de operațiunile zilnice.'},
    operativ:{eyebrow:'SPAȚIU SPECIALIZAT',title:'Lucrează cu proceduri și documente.',description:'Resursele operative rămân într-un spațiu dedicat, cu acces și statut de verificare vizibile.'}
  };
  const labels = [
    ['calendar','Acum','◷'],
    ['program','Plan','↗'],
    ['calcule','Rezultate','⌁'],
    ['resurse','Bibliotecă','◇'],
    ['operativ','Operativ','⬡']
  ];
  function ensure() {
    document.title='Oracol · Timpul, calculat';
    document.querySelectorAll('meta[property="og:title"]').forEach(m=>m.content='Oracol · Timpul, calculat');
    const brand=$('brand-home');
    if(brand){
      brand.setAttribute('aria-label','Oracol — pagina principală');
      brand.title='Oracol — revino la calendar';
      const span=brand.querySelector('span');
      if(span)span.textContent='Oracol';
    }
    const nav=$('nav-track');
    labels.forEach(([view,label,glyph])=>{
      const a=nav?.querySelector('[data-view="'+view+'"]');
      if(!a)return;
      a.setAttribute('aria-label',label);
      const text=a.querySelector('span:not(.nav-ico)');
      if(text)text.textContent=label;
      const ico=a.querySelector('.nav-ico');
      if(ico)ico.textContent=glyph;
    });
    const sectionNav=$('section-nav');
    if(sectionNav)sectionNav.setAttribute('aria-label','Navigare Oracol');
    const title=$('oracol-page-title');
    if(!title){
      const intro=document.createElement('section');
      intro.className='oracol-intro';
      intro.id='oracol-intro';
      intro.innerHTML='<div class="oracol-intro-copy"><div class="oracol-eyebrow" id="oracol-eyebrow">PREZENT · ISTORIC</div><h1 id="oracol-page-title">Înțelege timpul tău.</h1><p id="oracol-page-description">Calendarul rămâne punctul de plecare. Vezi turele, zilele libere și ce s-a întâmplat.</p></div><div class="oracol-intro-mark"><i></i><span id="oracol-live-date"></span></div>';
      document.querySelector('.wrap')?.prepend(intro);
    }
    const date=$('oracol-live-date');
    if(date)date.textContent=new Intl.DateTimeFormat('ro-RO',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
    const utilities=$('nav-utilities');
    if(utilities){
      const account=$('account-btn');
      if(account)account.setAttribute('aria-label','Cont și sincronizare');
    }
    updateView();
  }
  function updateView(){
    const view=document.body.dataset.activeView||'calendar';
    const copy=views[view]||views.calendar;
    if($('oracol-eyebrow'))$('oracol-eyebrow').textContent=copy.eyebrow;
    if($('oracol-page-title'))$('oracol-page-title').textContent=copy.title;
    if($('oracol-page-description'))$('oracol-page-description').textContent=copy.description;
  }
  const observer=new MutationObserver(updateView);
  observer.observe(document.body,{attributes:true,attributeFilter:['data-active-view']});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ensure,{once:true});else ensure();
  window.OracolShell={refresh:ensure,updateView};
})();
