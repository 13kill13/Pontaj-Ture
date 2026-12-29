'use strict';
const byId=id=>document.getElementById(id);
const portal='https://legislatie.just.ro/Public/DetaliiDocument/';
const statusLine=byId('status'), start=byId('run'), save=byId('export'), bar=byId('progress');
const type={L:'LEGEA?',OUG:'ORDONANTA DE URGENTA',OG:'ORDONANTA',HG:'HOTAR[AI]RE',ORD:'ORDIN'};
const entries=new Map();
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Bucharest'}).format(new Date());
function text(node) {
  const tree=document.createTreeWalker(node,NodeFilter.SHOW_TEXT), chunks=[];
  while(tree.nextNode())chunks.push(tree.currentNode.nodeValue);
  return chunks.join(' ').replace(/\ufeff/g,'').replace(/\s+/g,' ').trim();
}
async function sha(value) {
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('');
}
async function readPage(spec,number) {
  if(!/^\d+$/.test(number))throw Error('Document invalid');
  const response=await fetch(portal+number,{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(35000)});
  if(response.status!==200)throw Error('HTTP '+response.status);
  const html=await response.text();
  if(!/<\/html>/i.test(html))throw Error('Pagină incompletă');
  const doc=new DOMParser().parseFromString(html,'text/html');
  const body=doc.querySelector('#div_Formaconsolidata');
  const title=body?.querySelector(':scope > .S_DEN');
  if(!title)throw Error('Titlu indisponibil');
  const expected=spec.denumire||type[spec.tip]+' NR '+spec.numar;
  const name=text(title).toUpperCase().normalize('NFD').replace(/[\p{M}.]/gu,'');
  if(!new RegExp('^'+expected+' DIN \\d{1,2} [A-Z]+ '+spec.an+'\\b').test(name))throw Error('Alt act');
  if(spec.dataAct&&!name.includes(' DIN '+spec.dataAct))throw Error('Altă dată');
  if(spec.subiect&&!text(body).slice(0,1100).toUpperCase().normalize('NFD').replace(/\p{M}/gu,'').includes(spec.subiect))throw Error('Alt emitent sau obiect');
  const versions=[...doc.querySelectorAll('#istoric_fa a[title^="Consolidarea din"]')].map(a=>({
    date:text(a).split('.').reverse().join('-'), link:a.getAttribute('href')
  }));
  const current=versions.filter(v=>v.date<=today()).sort((a,b)=>b.date.localeCompare(a.date))[0];
  if(versions.length&&!current)throw Error('Ediție neconfirmată');
  return {body,titlu:text(title),date:current?.date||null,link:current?.link};
}
async function download(spec) {
  let number=spec.document, page=await readPage(spec,number);
  if(page.link){
    const date=page.date;
    number=page.link.match(/\/Public\/DetaliiDocument\/(\d+)$/)?.[1];
    page=await readPage(spec,number);
    if(page.link||page.date!==date)throw Error('Ediție neconfirmată');
  }
  page.body.querySelectorAll('.TAG_COLLAPSED,script,style').forEach(n=>n.remove());
  const full=text(page.body), articles=[...page.body.querySelectorAll('.S_ART')];
  if((!articles.length&&!(spec.anexaMin&&full.length>=spec.anexaMin))||full.length<200)throw Error('Text incomplet');
  const counts=new Map(), hashes={};
  if(!articles.length)hashes['Anexă integrală']=await sha(full);
  for(const a of articles){
    const node=a.querySelector(':scope > .S_ART_TTL');
    const label=node?text(node):'Articol fără număr';
    const count=(counts.get(label)||0)+1;
    counts.set(label,count);
    hashes[count===1?label:label+' ('+count+')']=await sha(text(a));
  }
  return {id:spec.id,titlu:page.titlu,url:portal+number,consolidare:page.date,
          verificat:new Date().toISOString(),sha256:await sha(full),articole:hashes,text:full};
}
function draw(row){
  const {act,el}=row;
  const a=document.createElement('a'), small=document.createElement('small'), state=document.createElement('b');
  a.href=act.url; a.target='_blank'; a.rel='noopener noreferrer';
  a.textContent=act.titlu;
  small.textContent=act.verificat.slice(0,10)+' · SHA-256 '+act.sha256.slice(0,12);
  small.title=act.sha256;
  state.textContent=row.state;
  el.toggleAttribute('data-error',!!row.error);
  el.replaceChildren(a,small,state);
}
// Conținutul necomprimat depășește cota storage.local.
async function pack(act){
  const stream=new Blob([JSON.stringify(act)]).stream().pipeThrough(new CompressionStream('gzip'));
  const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
  let binary='';
  for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));
  return {gzip:btoa(binary)};
}
async function unpack(data){
  if(!data?.gzip)return data;
  try{
    const bytes=Uint8Array.from(atob(data.gzip),c=>c.charCodeAt(0));
    return await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  }catch{return null;}
}
async function sync(){
  let errors=0, changed=0, blocked=0;
  start.disabled=save.disabled=true;
  bar.value=0;
  try{
    let limited=false;
    for(const row of entries.values()){
      if(limited){row.error=true;row.state="HTTP 429 · copie păstrată";errors++;bar.value++;draw(row);continue;}
      row.error=false;
      row.changes=[];
      if(blocked>=3){
        row.error=true;row.state='Neverificat · HTTP 520';errors++;draw(row);continue;
      }
      statusLine.textContent='Verific '+(bar.value+1)+' din '+bar.max+' · '+row.act.titlu;
      try{
        const next=await download(row.spec), previous=row.act;
        if(previous.consolidare && (next.consolidare||'')<previous.consolidare)throw Error('Ediție mai veche');
        const keys=new Set([...Object.keys(next.articole),...Object.keys(previous.articole)]);
        const edits=[...keys].filter(k=>next.articole[k]!==previous.articole[k]);
        await chrome.storage.local.set({[row.spec.id]:await pack(next)});
        row.changes=edits;
        row.act=next;
        row.state=next.sha256===previous.sha256?'HTTP 200 · identic':'HTTP 200 · modificat';
        if(next.sha256!==previous.sha256)changed++;
        blocked=0;
      }catch(e){
        errors++;row.error=true;limited=e.message==='HTTP 429';
        blocked=e.message==='HTTP 520'?blocked+1:0;
        row.state=(e.message.startsWith('HTTP ')?e.message:'Verificare eșuată')+' · copie păstrată';
      }
      draw(row);bar.value++;
      await new Promise(resolve=>setTimeout(resolve,1800));
    }
    statusLine.textContent=(entries.size-errors)+' verificate · '+changed+' modificate · '+errors+' neverificate.'+
      (limited?' Portalul limitează cererile (HTTP 429). Reîncearcă mai târziu.':blocked>=3?' Portalul a răspuns HTTP 520. Reîncearcă mai târziu.':'');
  }finally{start.disabled=save.disabled=false;}
}
async function init(){
  const specs=await (await fetch('acte.json')).json();
  const raw=await fetch('initial.json.gz');
  const seed=await new Response(raw.body.pipeThrough(new DecompressionStream('gzip'))).json();
  const stored=await chrome.storage.local.get(specs.map(s=>s.id));
  bar.max=specs.length;
  for(const spec of specs){
    const cached=await unpack(stored[spec.id]);
    const act=cached?.id===spec.id && cached.text && cached.url?.startsWith(portal) && (cached.consolidare||"")>=(seed[spec.id].consolidare||"") && cached.sha256===await sha(cached.text)?cached:seed[spec.id];
    if(!act || act.sha256!==await sha(act.text) || !act.url.startsWith(portal))throw Error('Arhivă invalidă');
    const row={spec,act,el:document.createElement('article'),state:act===cached?'Copie locală':'Referință inițială',changes:[]};
    entries.set(spec.id,row);byId('list').append(row.el);draw(row);
  }
  statusLine.textContent=entries.size+' documente disponibile local. Data fiecărei copii indică ultima citire reușită.';
  start.disabled=save.disabled=false;
  start.onclick=async()=>{
    start.disabled=true;
    try{
      await navigator.locks.request('legislatie-sync',{ifAvailable:true},lock=>{
        if(!lock){statusLine.textContent='Sincronizarea rulează în altă filă.';return;}
        return sync();
      });
    }finally{start.disabled=false;}
  };
  save.onclick=()=>{
    const data=[...entries.values()].map(({act,state,changes})=>({...act,stare:state,articole_modificate:changes}));
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    link.download='pontaj-legislatie-'+today()+'.json';
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
}
init().catch(()=>{statusLine.textContent='Nu am putut deschide copiile. Verifică dacă extensia a fost extrasă integral.';});
