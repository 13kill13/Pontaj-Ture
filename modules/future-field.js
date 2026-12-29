/* Local reference desk. Practice forms and scanner data never go into the calendar store. */
(() => {
  'use strict';
  const F=window.Future;
  const {$,$$,esc,fold,icon,btn,ib,row,input,select,today,db,ui,profile,views,actions,save,close,dismiss,modal,form,go,render,page,segment,wrap,bar,printView}=F;
  const D=OperativeData,L=OperativeLaws,G=OperativeGuides,S=OperativeScanners;
  const cases=L.getAllOffenses(),byId=id=>cases.find(o=>o.id===id);
  const chapters=[...G.CHAPTERS,...L.RETRAINING_GUIDES],procedures=[...G.CHECKLISTS,...D.PROCEDURES];
  const memory={tab:'cases',query:'',mode:'mrz',guide:'lessons',book:'law',term:'',pvs:[]};
  const cluster=(...parts)=>'<div class="actions">'+parts.join('')+'</div>';
  const stack=(...parts)=>'<div class="stack">'+parts.join('')+'</div>';
  const halves=(a,b)=>'<div class="duo">'+a+b+'</div>';
  const lines=arr=>(Array.isArray(arr)?arr:[arr]).filter(Boolean).map(s=>'<p>'+esc(s)+'</p>').join('');
  const passage=(label,content)=>content?.length?'<section class="passage"><h3>'+esc(label)+'</h3>'+lines(content)+'</section>':'';
  const search=(id,text,hint)=>'<label class="seek">'+icon('search',21)+'<input autocomplete="off" type="search" id="'+id+'" aria-label="'+hint+'" placeholder="'+hint+'" value="'+esc(text)+'"></label>';
  const branch=()=>D.BRANCHES.find(x=>x.id===db.branch);
  const home=o=>db.branch==='all'||o.branch.includes(db.branch)||o.branch.includes('all');
  const rank=(a,b)=>Number(home(b))-Number(home(a));
  const eligible=o=>!o.isGuideNote&&!o.isCrimeAlert&&o.classification.startsWith('Contravenție')&&D.PV_MODELS[o.defaultModel];
  const penalty=o=>o.pointsMin?o.pointsMin+'–'+o.pointsMax+' puncte-amendă':o.minLei!=null&&o.maxLei!=null?o.minLei+'–'+o.maxLei+' lei':o.classification;
  function results(q,max=cases.length){
    const hits=cases.map(o=>({o,n:q?L.offenseScore(o,q):1})).filter(x=>x.n>0)
      .sort((a,b)=>rank(a.o,b.o)||b.n-a.n||Number(db.saved.includes(b.o.id))-Number(db.saved.includes(a.o.id))).slice(0,max);
    const own=hits.filter(x=>home(x.o)).length;
    return hits.map(({o},i)=>(i===own?'<h3 class="other">'+(own?'Alte structuri':'Nicio potrivire pentru structura ta. Rezultate din alte structuri')+'</h3>':'')+
      row('case:'+o.id,o.title,o.law+' · '+penalty(o),db.saved.includes(o.id)?'star':o.isCrimeAlert?'flag':'field')).join('');
  }
  const quick=(q,arr,key)=>arr.map((x,i)=>({x,i})).filter(({x})=>L.matchesQuery(x.title+' '+(x.legalRef||x.ref||''),q)).sort((a,b)=>rank(a.x,b.x)).slice(0,3).map(({x,i})=>row(key+':'+i,x.title,x.legalRef||x.ref,'books')).join('');
  F.searchField=q=>results(q,6)+quick(q,chapters,'chapter')+quick(q,procedures,'checklist')+bookRows(q,4);
  // Survey lines, generated locally. The centre of each contour moves along the same ridge.
  function terrain(){
    let paths='';
    for(let i=0;i<34;i++){
      const radius=7+i*5.7;
      let path='';
      for(let j=0;j<=140;j++){
        const a=j*Math.PI/70,r=radius*(1+.18*Math.cos(3*a+i*.006)+.055*Math.sin(5*a-i*.019)+.027*Math.cos(9*a+i*.01));
        path+=(j?'L':'M')+(285+r*Math.cos(a)*1.24-i*1.1).toFixed(1)+' '+(54+r*Math.sin(a)*.83+i*.5).toFixed(1);
      }
      paths+='<path d="'+path+'Z" stroke-width="'+(i%5===0?1.5:.64)+'" opacity="'+(.6-i*.012)+'"/>';
    }
    return '<svg class="terrain" viewBox="0 0 360 116" preserveAspectRatio="xMaxYMid slice" fill="none" stroke="currentColor" aria-hidden="true">'+paths+
      '<g stroke-dasharray="4 4" opacity=".8"><path d="M288 0v116M140 54h220"/></g><circle cx="288" cy="54" r="13"/><circle cx="288" cy="54" r="3" fill="currentColor"/><circle class="wave" cx="288" cy="54" r="20"/></svg>';
  }
  const linesArt=terrain();
  function portal(){
    return '<button class="portal" data-do="op:pv">'+linesArt+'<span>'+icon('doc',20)+'Procese-verbale</span><small>'+(memory.pvs.length?memory.pvs.length+' în lucru':'Începe cu o faptă')+' '+icon('arrow',15)+'</small></button>';
  }

  function desk(){
    return '<div class="desk">'+wrap(search('caseQuery',memory.query,'Caută o faptă sau un articol')+
      '<div id="hits"></div>')+stack(wrap(portal()+
      row('sis','SIS / SINS','Semnalări și măsuri','pulse')+row('competence','Competențe',branch().name,'field')+
      row('sector','Acte normative','Citește integral, offline','books'))+
      wrap(bar('Salvate')+(db.saved.length?db.saved.map(byId).filter(Boolean).map(o=>row('case:'+o.id,o.title,o.law,'star')).join(''):'<p>Deschide o fișă și apasă steaua pentru a o găsi aici.</p>')))+'</div>';
  }
  function showResults(){
    const q=memory.query.trim();
    const prefix=window.PTSis.matches(q)&&q?row('sis','SIS / SINS','Ghid de semnalări','pulse'):'';
    const rows=results(q);
    $('#hits').innerHTML=prefix+(rows?'<small>'+((rows.match(/class="entry"/g)||[]).length)+' fișe · orientare pentru studiu</small>'+rows:'<p>Nicio fișă găsită.</p>'+row('go:books','Caută în bibliotecă','','books'));
  }
  function details(o){
    const saved=db.saved.includes(o.id);
    modal('Fișa faptei',bar(o.title,ib('star:'+o.id,'star',saved?'Elimină din salvate':'Salvează fișa'))+
      '<p>'+esc(o.classification)+'</p>'+cluster(eligible(o)?btn('file:'+o.id,'Adaugă la PV','plus','btn primary'):'',btn('read:'+o.id,'Vezi textele','books'))+
      passage('Încadrare',[o.law+' · '+o.prevArt,o.legalSummary!==o.title?o.legalSummary:''])+
      passage('Sancțiune și temei',[o.sancArt?o.law+' · '+o.sancArt:'',eligible(o)?penalty(o):'',o.noWarning?'Avertisment exclus în fișă.':'',o.suspensionDays?'Suspendare · '+o.suspensionDays+' zile':'',o.penalPoints?'Puncte de penalizare · '+o.penalPoints:''])+
      passage('Situație și verificări',[o.reviewFlow,o.fieldGuide])+passage('Măsuri și documente',[o.complementary,o.retainsDoc])+passage('Minori',o.minorRule)+
      passage('Constatare',o.competenceConst)+passage('Aplicarea sancțiunii',o.competenceApply)+passage('Sursă',[o.source,o.edition])+
      (o.lawUrl?'<a class="btn" target="_blank" rel="noopener noreferrer" href="'+esc(o.lawUrl)+'">Deschide sursa oficială ↗</a>':''));
  }
  function competence(){
    const filtered=cases.filter(home);
    modal('Competențe',bar(branch().name)+lines('Etichetele grupează fișele după structură. Verifică separat competența de constatare și de aplicare în fișa faptei.')+
      (db.branch==='igpf'?passage('Acte din tabelul PFR',L.PFR.map(id=>L.ACTS.find(a=>a.id===id)).filter(Boolean).map(a=>a.code+' · '+a.title)):'')+
      filtered.map(o=>row('case:'+o.id,o.title,D.BRANCHES.filter(b=>o.branch.includes(b.id)).map(b=>b.name).join(' · '),'field')).join(''));
  }
  views.field=()=>page('Operativ','Spațiu de studiu · folosește date fictive.',select('branch','Structură',D.BRANCHES.map(b=>[b.id,b.name]),db.branch))+
    segment([['op:cases','Fișe'],['op:pv','Procese-verbale'],['op:guides','Proceduri'],['op:scan','Verificări']],memory.tab)+
    ({cases:desk,pv:files,guides:guides,scan:scanner}[memory.tab]());
  Object.assign(actions,{
    op:t=>{memory.tab=t;go('field');},case:id=>details(byId(id)),competence,
    star:id=>{const i=db.saved.indexOf(id);if(i===-1)db.saved.push(id);else db.saved.splice(i,1);save();close();render();details(byId(id));},
    read:id=>SectorReader.open(null,null,[],id),sector:()=>SectorReader.open(),sis:()=>PTSis.open()
  });

  // One model per draft. A choice is offered only for compatible drafts.
  const model=p=>D.PV_MODELS[p.kind];
  const mark=p=>'PV '+p.seq+' · '+model(p).name;
  let serial=0;
  function files(){
    return halves(wrap(bar('În lucru',btn('newFile','PV nou','plus','btn primary'))+
      (memory.pvs.length?memory.pvs.map((p,i)=>row('draft:'+i,mark(p),p.items.map(x=>byId(x.id).title).join(' · '),'doc')).join(''):
      '<div class="empty-art">'+icon('doc',42)+'<h3>Alege prima faptă</h3><p>Formularul se alege după fișă. Faptele care cer alt model deschid automat un PV separat.</p>'+btn('newFile','Alege o faptă','arrow')+'</div>')+
      '<p>Exercițiile sunt temporare. Reîncărcarea paginii le șterge.</p>')+
      wrap(bar('Modele și tipizate')+'<a class="btn" href="PV%20Contraventie.pdf" target="_blank" rel="noopener">Formular PFR original · PDF '+icon('open',16)+'</a>'+
      L.TIPIZATE.map((t,i)=>row('blank:'+i,t.title,t.subtitle,'doc')).join('')));
  }
  function pick(forceNew=false){
    const d=modal('Alege fapta',search('picker','','Caută în fișe')+'<div id="choices"></div>');
    const q=$('input',d);
    (q.oninput=()=>{
      $('#choices',d).innerHTML=cases.filter(o=>eligible(o)&&(!q.value||L.offenseScore(o,q.value)>0)).sort(rank)
        .map(o=>row(forceNew?'attach:'+o.id+':new':'file:'+o.id,o.title,D.PV_MODELS[o.defaultModel].name,'plus')).join('')||'<p>Nicio contravenție potrivită.</p>';
    })();q.focus();
  }
  function choose(id){
    const o=byId(id);if(!eligible(o))return;
    const matches=memory.pvs.map((p,i)=>p.kind===o.defaultModel?row('attach:'+id+':'+i,mark(p),p.items.length+' în lucru','doc'):'').join('');
    if(!matches)return attach(id,'new');
    modal('Unde adaugi fapta?',lines(o.title)+matches+row('attach:'+id+':new','Începe alt PV',D.PV_MODELS[o.defaultModel].name,'plus'),'center');
  }
  function attach(id,i){
    const o=byId(id);
    const firstStep=i==='new'?0:1;
    if(i==='new'){
      i=memory.pvs.length;
      memory.pvs.push({seq:++serial,kind:o.defaultModel,items:[],when:today(),presence:'yes'});
    }
    const p=memory.pvs[i];if(p.kind!==o.defaultModel)return;
    p.items.push({id,facts:[],sanction:'',amount:''});
    dismiss();memory.tab='pv';if(ui.route!=='field'){
      addEventListener('hashchange',()=>draft(i,firstStep),{once:true});go('field');
    }else{render();draft(i,firstStep);}
  }
  const extra={rutiera:['Vehicul și număr','Mijloc tehnic și probă'],igpf:['Sector / punct de trecere','Document de călătorie'],silvic:['Proprietar material lemnos','Specie, volum și proveniență'],op:['Loc public și martori'],igsu:['Obiectiv verificat'],igjr:['Eveniment și perimetru']};
  function itemFields(x,k){
    const o=byId(x.id);
    return '<section class="passage">'+bar((k+1)+'. '+o.title,ib('read:'+o.id,'books','Citește temeiul'))+
      lines(o.reviewFlow||o.fieldGuide)+
      (o.facts||[]).map((s,j)=>input('f'+k+'_'+j,s,x.facts[j])).join('')+
      '<label class="input"><span>Descriere suplimentară</span><textarea rows="3" name="description'+k+'">'+esc(x.description)+'</textarea></label>'+
      passage('Sancțiune din fișă',[o.law+' · '+o.sancArt,penalty(o),o.complementary,o.retainsDoc])+
      select('s'+k,'Opțiune de lucru',[['','De stabilit'],['fine','Amendă'],...(o.noWarning?[]:[['warn','Avertisment']])],x.sanction)+
      '<div id="fine'+k+'" '+(x.sanction==='fine'?'':'hidden')+'>'+input('a'+k,'Cuantum propus (lei)',x.amount,'number','min="0" step="0.01"')+'</div></section>';
  }
  const word={yes:'Semnează',no:'Refuză să semneze',unable:'Nu poate semna',absent:'Nu este de față',fine:'Amendă',warn:'Avertisment'};
  function preview(p){
    const line=(k,v)=>'<p><b>'+esc(k)+'</b> '+esc(v||'________________')+'</p>';
    return '<h3>Exercițiu · fără valoare oficială</h3><h2>'+esc(mark(p))+'</h2>'+
      line('Data',p.when)+line('Locul',p.where)+line('Agent',p.agent)+line('Persoană',p.person)+
      (extra[p.kind]||[]).map((s,j)=>line(s,p['x'+j])).join('')+
      p.items.map((x,k)=>{
        const o=byId(x.id);return '<h3>'+(k+1)+'. '+esc(o.title)+'</h3>'+line(o.law,o.prevArt)+
        (o.facts||[]).map((s,j)=>line(s,x.facts[j])).join('')+line('Descriere',x.description)+line('Sancțiune · '+o.sancArt,(word[x.sanction]||'De stabilit')+(x.sanction==='fine'?' · '+(x.amount||'____')+' lei':''));
      }).join('')+line('Prezență',word[p.presence])+(p.presence==='absent'?'':line('Obiecții',p.objections))+(p.presence==='yes'?'':line('Împrejurări și probe',p.reason));
  }
  function review(i,p){
    const missing=['when','where','person','agent'].filter(k=>!p[k]?.trim()).length;
    const clues=p.items.reduce((total,x)=>total+(byId(x.id).facts||[]).filter((_,j)=>!x.facts[j]?.trim()).length+Number(!x.sanction||x.sanction==='fine'&&!x.amount),0);
    return (missing?row('step:'+i+':0','Date generale',missing+' rubrici necompletate','edit'):'')+
      (clues?row('step:'+i+':1','Detalii și sancțiuni',clues+' rubrici de revăzut','edit'):'')+
      (p.presence!=='yes'&&!p.reason?.trim()?row('step:'+i+':2','Semnare','Lipsesc împrejurările','edit'):'');
  }
  function draft(i,step=0){
    const p=memory.pvs[i],m=model(p),tabs=['Date','Fapte','Semnare','Rezumat'];
    const fields=[
      lines(m.distinctNote)+input('when','Data',p.when,'date')+input('where','Locul',p.where)+input('agent','Agent constatator',p.agent)+input('person','Persoană',p.person)+(extra[p.kind]||[]).map((s,j)=>input('x'+j,s,p['x'+j])).join(''),
      p.items.map(itemFields).join('')+btn('another','Altă faptă','plus'),
      select('presence','Situația persoanei',Object.keys(word).slice(0,4).map(k=>[k,word[k]]),p.presence)+
        '<section id="present">'+input('objections','Obiecții',p.objections)+'</section><section id="noSign">'+lines('Notează împrejurările și verifică cerințele privind martorul sau înregistrarea.')+input('reason','Împrejurări și probe',p.reason)+'</section>'+
        passage('La agent',m.handoverAgent)+passage('Pentru persoană',m.handoverOffender),
      review(i,p)+'<article class="paper">'+preview(p)+'</article>'+btn('printPv:'+i,'Tipărește exercițiul','print')+btn('removePv:'+i,'Elimină exercițiul','','plain danger')
    ];
    const d=modal(mark(p),segment(tabs.map((t,j)=>['step:'+i+':'+j,t]),String(step))+'<form class="fields">'+fields[step]+'</form>'+
      cluster(step?btn('step:'+i+':'+(step-1),'Înapoi','back'):'',step===3?btn('close','Închide','check','btn primary'):btn('step:'+i+':'+(step+1),'Continuă','next','btn primary')),'drawer practice');
    const f=$('form',d);f.onsubmit=e=>e.preventDefault();
    (f.oninput=()=>{
      for(const [key,val] of new FormData(f)){
        const keyInfo=key.match(/^(description|f|s|a)(\d+)(?:_(\d+))?$/);
        if(!keyInfo)p[key]=val;
        else{
          const [,kind,k,j]=keyInfo,x=p.items[k];
          if(kind==='f')x.facts[j]=val;
          else x[{s:'sanction',a:'amount',description:'description'}[kind]]=val;
        }
      }
      if(step===1)p.items.forEach((x,k)=>$('#fine'+k,d).hidden=x.sanction!=='fine');
      if(step===2){$('#present',d).hidden=p.presence==='absent';$('#noSign',d).hidden=p.presence==='yes';}
    })();
  }
  function blank(i){
    const t=L.TIPIZATE[i],m=D.PV_MODELS[t.pvModel];
    if(m){
      const p={kind:t.pvModel,seq:'___',items:[],presence:''};
      modal(t.title,lines(m.distinctNote)+(t.pvModel==='igpf'?'<a class="btn" href="PV%20Contraventie.pdf" target="_blank">Formular PFR · PDF</a>':'')+
        '<article class="paper">'+preview(p)+'<p>Fapta _____________________</p><p>Temei ____________________</p></article>'+btn('newFile','Alege o faptă','plus'));
    }else printView(t.title,'<pre>'+esc(t.blankText)+'</pre>'+(t.filledText?'<details><summary>Exemplu completat</summary><pre>'+esc(t.filledText)+'</pre></details>':''));
  }
  Object.assign(actions,{newFile:()=>pick(true),another:()=>pick(false),file:choose,attach,blank,draft:i=>draft(i),step:(i,j)=>{close();draft(i,+j);},
    printPv:i=>printView('Exercițiu',preview(memory.pvs[i])),
    removePv:i=>modal('Elimini exercițiul?',lines(mark(memory.pvs[i]))+btn('erasePv:'+i,'Elimină','close','btn primary'),'center'),
    erasePv:i=>{memory.pvs.splice(+i,1);dismiss();render();}
  });

  function guides(){
    const checks=memory.guide==='checks';
    return '<div class="desk">'+wrap(segment([['guide:lessons','Capitole'],['guide:checks','Liste de control']],memory.guide)+
      (checks?procedures:chapters).map((item,i)=>({item,i})).sort((a,b)=>rank(a.item,b.item)).map(({item,i})=>row((checks?'checklist:':'chapter:')+i,item.title,item.ref||item.legalRef,checks?'check':'books')).join(''))+
      stack(wrap(bar('Antrenament')+lines(G.QUIZ.length+' întrebări cu explicații. Poți relua separat răspunsurile greșite.')+btn('quiz','Începe testul','arrow','btn primary')),
      wrap(row('sis','SIS / SINS','Semnalări și măsuri','pulse')+row('sector','Deschide legislația','','books')))+'</div>';
  }
  function chapter(i){
    const c=chapters[i];
    modal(c.title,lines([c.legalRef,c.summary])+passage('Repere',c.rules||c.keyPoints)+
      (c.table?'<div class="table-wrap"><table>'+[c.table.headers,...c.table.rows].map(r=>'<tr>'+r.map(s=>'<td>'+esc(s)+'</td>').join('')+'</tr>').join('')+'</table></div>':'')+
      passage('Formulare orientativă',c.script)+passage('De reținut',c.pitfalls)+btn('sector','Consultă sursele','books'),'wide');
  }
  function checklist(i){
    const c=procedures[i];
    const d=modal(c.title,lines(c.ref)+'<progress max="'+c.steps.length+'" value="0"></progress><p id="count"></p>'+
      c.steps.map(s=>'<label class="inline step"><input type="checkbox"><span>'+(s.critical?'<b>Important · </b>':'')+esc(s.text||s)+'</span></label>').join('')+btn('sector','Verifică temeiul','books'));
    (d.onchange=()=>{const n=$$('input:checked',d).length;$('progress',d).value=n;$('#count',d).textContent=n+' din '+c.steps.length+' verificate';})();
  }
  function quiz(pool){
    const d=modal('Antrenament','','center'),host=$('.content',d);
    let i=0,missed=[];
    function next(){
      const item=pool[i];
      if(!item){
        host.innerHTML=bar((i-missed.length)+' din '+i+' răspunsuri corecte')+(missed.length?'<button class="btn primary">Reia întrebările greșite</button>':'');
        if(missed.length)$('button',host).onclick=()=>{close();quiz(missed);};return;
      }
      host.innerHTML='<small>Întrebarea '+(i+1)+' / '+pool.length+'</small><h3>'+esc(item.q)+'</h3>'+
        item.options.map(o=>'<button class="entry">'+esc(o)+'</button>').join('');
      const options=$$('button',host);
      options.forEach((b,j)=>b.onclick=()=>{
        if(j!==item.correct){missed.push(item);b.classList.add('danger');}
        options.forEach(el=>el.disabled=true);options[item.correct].classList.add('correct');
        host.insertAdjacentHTML('beforeend',lines(item.explain)+'<button class="btn primary">Continuă</button>');
        i++;$('.primary',host).onclick=next;
      });
    }
    next();
  }
  Object.assign(actions,{guide:g=>{memory.guide=g;render();},chapter,checklist,quiz:()=>quiz(G.QUIZ)});

  const keys={lastName:'Nume',firstName:'Prenume',issuer:'Emitent',docSeries:'Serie',docNumber:'Număr document',checks:'Cifre de control',expired:'Expirat',resident:'Rezident',raw:'Valoare introdusă',valid:'Format valid',error:'Observații',cnp:'CNP',birthDate:'Naștere',sex:'Sex',age:'Vârsta',county:'Județ',checksumExpected:'Cifra de control',checkDigitOk:'Cifra de control corespunde',checkNote:'Observații',vin:'VIN',region:'Regiune',yearGuess:'An estimat',yearCode:'Cod an',plant:'Fabrică',sequence:'Număr de serie',minorStatus:'Statut',countyCode:'Cod județ',year:'An',day:'Zi',month:'Lună',givenNames:'Prenume',surname:'Nume',documentNumber:'Număr document',nationality:'Cetățenie',expiryDate:'Expiră la',checksPassed:'Verificări trecute',issuingState:'Emitent',docType:'Tip document',format:'Format',cnpInfo:'Date din CNP'};
  function values(obj){
    return Object.entries(obj).filter(([k,v])=>v!=null&&v!==''&&!['fullName','citizenship','year','month','day'].includes(k)).map(([k,v])=>typeof v==='object'?passage(keys[k]||k,' ')+values(v):
      '<div class="kv"><span>'+esc(keys[k]||k.toUpperCase())+'</span><b>'+esc(typeof v==='boolean'?(v?'Da':'Nu'):v)+'</b></div>').join('');
  }
  function scanner(){
    const mrz=memory.mode==='mrz';
    return halves(stack(wrap(segment(['mrz','cnp','vin'].map(k=>['mode:'+k,k.toUpperCase()]),memory.mode)+
      '<form class="fields" id="scanForm"><label class="input"><span>'+({mrz:'Linii MRZ din document',cnp:'Cod numeric personal',vin:'Seria de șasiu'})[memory.mode]+'</span><textarea rows="'+(mrz?4:1)+'" autocomplete="off" spellcheck="false" required maxlength="250"></textarea></label>'+
      (mrz?'<label class="inline">Fotografie<input type="file" accept="image/*"></label>':'')+
      cluster('<button class="btn primary">'+icon('scan')+'Analizează</button>',btn('clearScan','Șterge datele'))+
      '<small>Procesare locală. Nu verifică autenticitatea sau situația în baze oficiale.</small></form><div id="scanResult" aria-live="polite"></div>')),
      wrap(bar('Verificări externe')+lines('Necesită internet. Nu trimitem automat date la deschiderea linkurilor.')+
        D.VERIFIERS.filter(v=>/^https?:/.test(v.url)).map(v=>'<a class="entry" rel="noopener noreferrer" target="_blank" href="'+esc(v.url)+'"><span><b>'+esc(v.name)+'</b><small>'+esc(v.desc)+'</small></span>'+icon('open',16)+'</a>').join('')));
  }
  function wireScanner(){
    const f=$('#scanForm'),txt=$('textarea',f),out=$('#scanResult'),file=$('[type=file]',f);
    const show=()=>{out.innerHTML=values(S['parse'+memory.mode.toUpperCase()](txt.value.trim()));};
    f.onsubmit=e=>{e.preventDefault();show();};
    if(file)file.onchange=async()=>{
      if(!file.files[0])return;
      file.disabled=true;
      try{
        const match=await S.scanMrzFromFile(file.files[0],(s,p)=>{out.textContent=s+' · '+p+'%';});
        if(!match)throw Error();
        txt.value=match.mrzText;show();
      }catch{out.textContent='Nu am citit liniile MRZ. Încearcă altă fotografie sau introdu liniile manual.';}
      finally{file.disabled=false;}
    };
  }
  actions.mode=m=>{memory.mode=m;render();};
  actions.clearScan=()=>render();

  F.resetDomain=()=>{memory.domain='';};
  const domain=()=>memory.domain||(SectorInfo.domains[profile().sector]?profile().sector:'pol');
  function refs(){
    const d=domain(),def=SectorInfo.domains[d];
    return SectorInfo.sources(d,def.stat);
  }
  function bookRows(text,max=Infinity){
    const q=fold(text).split(/\s+/).filter(Boolean);
    const list=window.PTSectorLibrary||{};
    const mine=refs();
    return Object.entries(list).filter(([,v])=>{
      const t=fold([v.code,v.title,v.summary,v.celex].join(' '));
      return q.every(w=>t.includes(w));
    }).sort(([a],[b])=>Number(mine.includes(b))-Number(mine.includes(a))).slice(0,max)
      .map(([id,v])=>row('law:'+id,v.code,v.summary||v.title,mine.includes(id)?'pin':'books')).join('');
  }
  function books(){
    const section=memory.book,def=SectorInfo.domains[domain()];
    const tabs=segment([['shelf:law','Acte'],['shelf:work','Drepturi'],['shelf:help','Ghiduri']],section);
    const right=stack(wrap(bar('Domeniu')+select('sector','Prioritate la afișare',Object.entries(SectorInfo.domains).map(([id,v])=>[id,v.label]),domain())+
      lines('Actele relevante pentru domeniul tău sunt afișate primele. Verifică ediția și data aplicabilă.')),
      wrap(row('sis','SIS / SINS','Semnalări și proceduri','pulse')+row('op:cases','Caută o faptă',cases.length+' fișe','field')+row('op:guides','Instruire și proceduri','','check')));
    const left=section==='law'?search('lawQuery',memory.term,'Titlu, număr sau cuvinte-cheie')+'<div id="lawHits">Se deschide biblioteca…</div>':
      section==='help'?Object.entries(FCatalog.articles).map(([k,a])=>row('guideText:'+k,a.title,'','books')).join(''):
      bar(def.label)+lines('Repere pentru '+ui.month.slice(0,4)+' · '+def.stat)+SectorInfo.rules(domain(),def.stat,+ui.month.slice(0,4)).rows.map(r=>passage(r.label,r.text)+cluster(...r.refs.map(ref=>btn('law:'+ref,ref.replace(':',' · art. '),'open','btn tiny')))).join('');
    return page('Bibliotecă','Texte integrale și ghiduri pe dispozitiv.',btn('sector','Deschide cititorul','books'))+tabs+'<div class="desk">'+wrap(left)+right+'</div>';
  }
  Object.assign(actions,{shelf:s=>{memory.book=s;go('books');},
    law:(id,article)=>SectorReader.open(id,typeof article==='string'?article:undefined,refs()),
    guideText:k=>{const a=FCatalog.articles[k];modal(a.title,'<div class="reading">'+a.html+'</div>','wide');}
  });
  views.books=books;
  F.enhanceField=()=>{
    if(ui.route==='field'){
      $('[name=branch]').onchange=e=>{db.branch=e.target.value;save();render();};
      const q=$('#caseQuery');
      if(q){q.oninput=()=>{memory.query=q.value;showResults();};showResults();}
      if($('#scanForm'))wireScanner();
    }else if(ui.route==='books'){
      $('[name=sector]').onchange=e=>{memory.domain=e.target.value;render();};
      const q=$('#lawQuery'),target=$('#lawHits');if(!q)return;
      SectorReader.load().then(data=>{
        if(!target.isConnected)return;
        (q.oninput=()=>{
          memory.term=q.value;const rows=bookRows(q.value);
          target.innerHTML='<small>'+Object.keys(data).length+' acte în bibliotecă</small>'+(rows||lines('Niciun rezultat. Încearcă un număr sau un alt termen.'));
        })();
      }).catch(()=>target.textContent='Bibliotecă indisponibilă. Reîncarcă pagina online sau extrage din nou arhiva.');
    }
  };
})();
