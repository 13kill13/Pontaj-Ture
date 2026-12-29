/* Cititor de legislație. Datele sunt generate din copiile validate la build. */
(() => {
  'use strict';
  let pending;
  function load() {
    if (window.PTSectorLibrary) return Promise.resolve(window.PTSectorLibrary);
    if (!pending) pending = new Promise((resolve,reject) => {
      const tag=document.createElement('script');
      tag.src='modules/sector-library.js';
      tag.onload=()=>resolve(window.PTSectorLibrary);
      tag.onerror=()=>{pending=null;tag.remove();reject(new Error('catalog'));};
      document.head.appendChild(tag);
    });
    return pending;
  }
  const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
  const words=s=>fold(s).replace(/(\d)\.(?=\d{3}\b)/g,'$1').split(/[^a-z0-9]+/).filter(Boolean);
  const pretty=s=>s?s.split('-').reverse().join('.'):'fără dată de consolidare indicată';
  function open(id,article,preferred=[],caseId) {
    const dlg=document.createElement('dialog');
    dlg.className='sector-reader';
    dlg.setAttribute('aria-labelledby','reader-title');
    dlg.innerHTML='<header><button class="mini-btn" type="button" data-back hidden>‹ Lista</button><h2 id="reader-title">Biblioteca legislativă</h2><button class="mini-btn" type="button" data-done>Închide</button></header>'+
      '<div class="reader-tools"></div><div class="reader-body" tabindex="0">Se deschide biblioteca…</div>';
    const el=s=>dlg.querySelector(s), body=el('.reader-body'), tools=el('.reader-tools'), title=el('h2'), back=el('[data-back]');
    document.body.appendChild(dlg);
    let version=0, catalogue, lastTop=0,query='';
    el('[data-done]').onclick=()=>dlg.close();
    dlg.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dlg.close();}
    });
    dlg.onclose=()=>{version++;dlg.remove();};
    dlg.showModal();
    const row=(tag,text,host=tools)=>{
      const item=document.createElement(tag);item.textContent=text;host.appendChild(item);return item;
    };
    function search(placeholder,host=tools){
      const input=row('input','',host);
      input.type='search';input.placeholder=placeholder;input.setAttribute('aria-label',placeholder);
      return input;
    }
    function list(){
      version++;
      title.textContent='Biblioteca legislativă';back.hidden=true;
      tools.replaceChildren();
      const input=search('Caută actul după număr, an sau denumire');
      input.value=query;
      const stats=row('small','');
      const sis=row('button','SIS / SINS · Ghid și formulare');
      sis.type='button';sis.className='mini-btn';sis.onclick=()=>window.PTSis.open();
      const keys=Object.keys(catalogue);
      const priority=new Set(preferred);
      const items=keys.map(key=>{
        const act=catalogue[key];
        return {key,act,terms:words([act.code,act.title,act.summary,act.celex,key].join(' '))};
      }).sort((a,b)=>Number(priority.has(b.key))-Number(priority.has(a.key))||a.act.code.localeCompare(b.act.code,'ro',{numeric:true}));
      function filter(){
        query=input.value;
        const terms=words(query).filter(w=>!['nr','din','de','la'].includes(w));
        sis.hidden=query.trim()?!window.PTSis.matches(query):false;
        const found=items.filter(item=>terms.every(t=>item.terms.some(w=>/^\d+$/.test(t)||['sis','sins','sirene'].includes(t)?w===t:w.startsWith(t))));
        stats.textContent=found.length+' din '+keys.length+' documente · Portalul Legislativ și EUR-Lex · offline';
        body.replaceChildren();
        let group='';
        for(const {key,act} of found){
          const next=priority.has(key)?'Pentru domeniul selectat':priority.size?'Alte acte':'Toate actele';
          if(group!==next){row('h3',next,body);group=next;}
          const pick=row('button','',body);
          pick.type='button';pick.className='reader-pick';
          row('strong',act.code,pick);row('span',act.summary||act.title,pick);
          pick.onclick=()=>{lastTop=body.scrollTop;read(key);};
        }
        if(!found.length&&sis.hidden)row('p','Niciun document local găsit. Încearcă numărul actului și anul.',body);
        body.scrollTop=0;
      }
      input.oninput=filter;filter();body.scrollTop=lastTop;input.focus();
    }
    back.onclick=list;
    let references;
    const label=(key)=>({reg1391:'Regulament HG 1391/2006',cp:'Cod penal',aer:'Cod aerian',l331:'Cod silvic'}[key]||catalogue[key].code);
    async function read(key,target,source){
      const act=catalogue[key];
      if(!act){list();return;}
      const ticket=++version;
      title.textContent=label(key);back.hidden=false;
      body.textContent='Se deschide textul…';tools.replaceChildren();
      if(source){
        const nav=row('select','');
        nav.className='case-laws';
        nav.setAttribute('aria-label','Articole pentru această fișă');
        for(const [i,ref] of references.entries()){
          const text=(i+1)+'/'+references.length+' · '+label(ref.law)+' · art. '+ref.number;
          nav.add(new Option(text,i,false,source===ref));
        }
        nav.onchange=()=>{
          const ref=references[Number(nav.value)];
          read(ref.law,ref.number,ref);
        };
      }
      const link=row('a',(act.summary||act.title)+' ↗');
      link.href=act.url;link.target='_blank';link.rel='noopener noreferrer';
      row('small','Copie din '+pretty(act.date)+' · '+(act.edition?'consolidare '+pretty(act.edition):act.celex?'Jurnalul Oficial · text inițial':pretty(act.edition)));
      if(act.pending){
        const note=row('a','Ediție mai nouă în catalog · '+act.pending+' · fără pereche text/PDF în română ↗');
        note.href='https://eur-lex.europa.eu/legal-content/RO/TXT/?uri=CELEX:'+act.pending;
        note.target='_blank';note.rel='noopener noreferrer';
      }
      const related=Object.entries(catalogue).filter(([id,s])=>id!==key&&s.code===act.code);
      if(act.offline||related.length){
        const actions=row('div',''); actions.className='edition-actions';
        if(act.offline){
          const copy=row('a',act.celex?'PDF în română · offline':'Cu tabele și anexe · offline',actions);
          const annex=key==='anexe58'&&String(target).match(/^Anexa (\d+)$/);
          if(annex)copy.textContent='Deschide anexa '+annex[1]+' cu tabele · offline';
          copy.href=act.offline+(annex?'#anexa-'+annex[1]:'');copy.target='_blank';copy.rel='noopener';
        }
        if(key==='l76'){
          const table=row('a','Tabelul competențelor · offline',actions);
          table.href=act.offline+'#anexa-1';table.target='_blank';table.rel='noopener';
        }
        if(related.length){
          const select=row('select','',actions);
          select.setAttribute('aria-label','Documente asociate');
          select.add(new Option('Documente asociate ('+related.length+')',''));
          for(const [id,s] of related)select.add(new Option(s.summary,id));
          select.onchange=()=>{if(select.value)read(select.value);};
        }
      }
      try {
        const bytes=Uint8Array.from(atob(act.gzip),c=>c.charCodeAt(0));
        const [text,spans]=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
        if(ticket!==version)return;
        const nav=row('div','');nav.className='reader-nav';
        const input=search('Articol (ex. 122) sau text',nav);
        const prev=row('button','‹',nav),next=row('button','›',nav);
        prev.className=next.className='mini-btn';
        prev.setAttribute('aria-label','Înapoi');next.setAttribute('aria-label','Înainte');
        const status=row('small','');status.setAttribute('role','status');
        // Nu randăm toate paginile unui cod deodată pe telefon.
        const pages=[0],normal=fold(text);
        for(let i=4500;i<text.length;i+=4500){
          const space=text.indexOf(' ',i);
          if(space<0||space===text.length-1)break;
          i=space+1;pages.push(i);
        }
        let current=0,hits=[],mode='',anchor=0;
        function paint(){
          const count=mode?hits.length:pages.length;
          prev.disabled=current===0;next.disabled=current>=count-1;
          prev.hidden=next.hidden=count<=1;
          body.replaceChildren();
          if(!count){status.textContent='Niciun rezultat';row('p','Șterge căutarea pentru a reveni la textul integral.',body);return;}
          const [a,b]=mode?hits[current]:[pages[current],pages[current+1]||text.length];
          anchor=a;
          const articleMode=mode==='Articol'||mode==='Anexă';
          status.textContent=(articleMode?mode+' · apariția ':mode||'Pagina ') + (current+1)+' din '+count+(mode?' · Șterge căutarea pentru textul integral.':'');
          function fragment(t){
            return t.replace(/(?<!alin\.|lit\.)\s+(?=Articolul (?:\d+|[IVXLCDM]+|unic)\b|Capitolul [IVXLCDM]+|\(\d+(?:\^\d+)?\) |[a-z]\) )/g,'\n');
          }
          if(mode&&!articleMode){
            row('span',fragment(text.slice(Math.max(0,a-1200),a)),body);
            const mark=row('mark',text.slice(a,b),body);
            row('span',fragment(text.slice(b,b+2500)),body);
            body.scrollTop=Math.max(0,mark.offsetTop-70);
          }else if(articleMode&&source?.spans.length&&spans['Articolul '+source.number]?.[0]===a){
            let start=a;
            for(const [left,right] of [...source.spans].sort((x,y)=>x[0]-y[0])){
              if(start>a+left)continue;
              row('span',fragment(text.slice(start,a+left)),body);
              row('mark',fragment(text.slice(a+left,a+right)),body);
              start=a+right;
            }
            row('span',fragment(text.slice(start,b)),body);
            const first=body.querySelector('mark');
            body.scrollTop=Math.max(0,first.offsetTop-65);
            status.textContent='Pasaje evidențiate în articol · '+source.spans.length;
          }else{
            row('span',fragment(text.slice(a,b)),body);body.scrollTop=0;
          }
        }
        function find(){
          const term=fold(input.value.trim());
          if(!term){mode='';current=Math.max(0,pages.findLastIndex(p=>p<=anchor));paint();return;}
          const annex=term.match(/^anexa\s*(?:nr\.?\s*)?(\d+)$/);
          if(annex){
            const range=spans['Anexa nr. '+annex[1]];
            hits=range?[range]:[];current=0;mode='Anexă';paint();return;
          }
          const number=term.match(/^(?:art(?:icolul)?\.?\s*)?(\d+(?:\^\d+|[a-z])?|[ivxlcdm]+|unic)$/i);
          hits=[];current=0;
          if(number){
            const name='articolul '+number[1];
            for(const [label,range] of Object.entries(spans)){
              if(fold(label).replace(/ \(\d+\)$/,'')===name)hits.push(range);
            }
          }
          if(hits.length||number&&term.startsWith('art'))mode='Articol';
          else{
            mode='Rezultat ';
            for(let i=normal.indexOf(term);i>=0;i=normal.indexOf(term,i+term.length))hits.push([i,i+term.length]);
          }
          paint();
        }
        prev.onclick=()=>{current--;paint();};next.onclick=()=>{current++;paint();};
        input.oninput=find;
        input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!next.disabled)next.click();}};
        const [article,occurrence]=String(target||'').split('@');
        if(article)input.value=/^anexa/i.test(article)?article:'Art. '+article;
        find();
        if(occurrence&&hits[Number(occurrence)-1]){current=Number(occurrence)-1;paint();}
        body.focus({preventScroll:true});
      } catch {
        if(ticket===version)body.textContent='Textul nu poate fi deschis în acest browser. Folosește legătura oficială de mai sus sau actualizează browserul.';
      }
    }
    load().then(data=>{
      if(!dlg.open)return;
      catalogue=data;
      references=window.PTOperativeReferences?.[caseId];
      const first=references?.[0];
      if(first)read(first.law,first.number,first);
      else if(id)read(id,article);
      else list();
    }).catch(()=>{
      body.textContent='Biblioteca lipsește din această instalare. Redeschide aplicația online sau descarcă pachetul PC actualizat.';
    });
  }
  window.SectorReader={open,load};
})();
