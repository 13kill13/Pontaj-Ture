/* Ghid de pontaj. Consultarea altui domeniu nu modifică meseria din calendar. */
(function () {
  'use strict';
  const KEY='pontaj-ture-sector-v1';
  const $=id=>document.getElementById(id);
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const STATUT={
    cim:'Contract de muncă', fp:'Funcționar public', fpss:'Polițist cu statut special',
    mil:'Cadru militar', public:'Contract în unitate sanitară publică', privat:'Contract în sistemul privat',
    mobil:'Salariat mobil · HG 38/2008', logistic:'Logistică · regim general'
  };
  const PROG={
    p8:['8 ore · 5 zile din 7','8/5-birou'],
    p3:['3 schimburi de 8 ore','8/3-rotativ'],
    p12:['12/24 – 12/48 · Z și N editabile','12/24-12/48'],
    p12real:['12 ore · zi, noapte și două libere','12h-zi-noapte-2L'],
    p224:['12 ore · două zile, două nopți și patru libere','12h-2zi-2noapte-4L'],
    p24:['Serviciu 24/48 · ore editabile','24/48'],
    pg:['7 ore · gărzile se adaugă separat','7/5-medic']
  };
  const domain=(label,status,prog,books)=>({label,status,stat:status[0],prog,books:books.split(' ')});
  const polBooks=' l360 omai577 hg1578 hg725 omai140 oug30';
  const milBooks=' l80 l384 hg442 omai177 oug30';
  const DOMAINS={
    pfr:domain('Poliția de Frontieră',['fpss'],'p12','oug104 oug105 hg445 norme445 l248 oug194 l122 l17 l176 ue399 ue1862 ue1861 ue1860 ue201 ue2226 ue1240 ce767 ce810 ue816 ue817 ue818 ue1726 ue1896 ue947 ue1806 ce1931 ue1240ilo ue1351 ue1356 ue1358 ue38 ue115 omae1124 l86 l84 l191 l76 omai58 omai125pv'+polBooks),
    pol:domain('Poliția Română',['fpss'],'p3','l218 l364 omai60 oug195 hg1391 reg1391 l26 l146 l205 l76 omai58 omai125pv l194 l487 l333 hg301 norme301 hg497 norme497'+polBooks),
    jand:domain('Jandarmeria Română',['mil'],'p12','l550 hg1486 l61 l4 l60 l194 l26'+milBooks),
    isu:domain('Pompieri și ISU',['mil'],'p24','oug21 oug1 hg1490 reg1490 hg1492 og88 l307 hg537 l481 omai163 norme163 hg571 hg915 omai180 norme180 omai89 reg89 hg557 l59 oms1092 oms1706'+milBooks),
    anp:domain('Poliția penitenciară',['fpss'],'p12','l145 hg604 omj778 hg756 l254 hg157 reg157 omj4800 reg4800 omj2724 reg2724'),
    local:domain('Poliția Locală',['fp','cim'],'p8','l155 hg1332 reg1332 l61 l50 og99 l185 l421 oug195mediu l54 l60 l487'),
    med:domain('Medici',['public','privat'],'pg','l95 l46 og18'),
    asis:domain('Asistenți medicali și personal auxiliar',['public','privat'],'p12real','oug144 l95 l46'),
    paza:domain('Pază și dispecerat privat',['cim'],'p12real','l333 hg301 norme301 l17arme hg11 norme11'),
    trans:domain('Transport rutier și logistică',['mobil','logistic'],'p8','hg38 og37 og27 oug195 reg1391 ce561 ue165 omt980 norme980 hg69 l38 l16'),
    priv:domain('Sector privat',['cim'],'p8','cm hg295 l367 l81 l165'),
    alt:domain('Industrie în schimburi',['cim'],'p3','cm l319 l367 hg295'),
    bug:domain('Administrație publică',['fp','cim'],'p8','ca hg250 hg917 reg917 l153')
  };
  const names={
    cm:'Codul muncii',l153:'Legea-cadru 153/2017',l141:'Legea 141/2025',oug54:'OUG 54/2026',ca:'Codul administrativ',
    hg250:'HG 250/1992',l155:'Legea 155/2010',hg38:'HG 38/2008',omai577:'OMAI 577/2008',
    hg1578:'HG 1578/2002',hg442:'HG 442/1992',hg604:'HG 604/2021',l145:'Legea 145/2019',
    omai23:'OMAI 23/2026',omai125:'OMAI 125/2025',omj778:'OMJ 778/C/2026',
    reg870:'Regulamentul OMS 870/2004',oug115:'OUG 115/2023',hg146:'HG 146/2026',oug89:'OUG 89/2025',
    l80:'Legea 80/1995',l550:'Legea 550/2004',hg1492:'HG 1492/2004',l360:'Legea 360/2002'
  };
  function sources(d,s){
    const uniform=['fpss','mil'].includes(s);
    const extra=uniform?'l153 l141 oug54 oug115 oug156 oug4 l223 '+(d==='anp'?'':'omai23 omai125')
      :s==='public'?'reg870 oms870 oms1077 oms1775 hg153 reg153 l153 l141 oug54 cm'
      :['local','bug'].includes(d)?'ca hg250 l153 l141 oug54 cm':'cm l367';
    return [...new Set([...DOMAINS[d].books,
      ...(['pol','pfr','jand','anp'].includes(d)?['l17arme','hg11','norme11','l295','l161','l176ani']:[]),
      ...(['pol','pfr'].includes(d)?['ue794','ue977','ue680','l51','l302','ue1862','ue1861','ue1860','ue201','l76','omai58','anexe58','l60','l194','l331','l171','hg497','norme497']:[]),
      ...(['med','asis'].includes(d)?['oms1410','norme1410','oms1224','oms1092','oms1706','oms1101','norme1101',
        'oms1761','norme1761','anexa1761','proc1761','met1761','oms1226','norme1226','met1226','l487','l111']:[]),
      ...(['local','bug','isu'].includes(d)?['l161','l176ani']:[]),
      ...(d==='alt'?['l111','l59','oug195mediu']:[]),
      ...extra.trim().split(' '),
      ...(['pfr','pol','jand','isu','anp','local'].includes(d)?['og2','l203','cp','cpp','l270','l363']:[]),
      'cf','hg146','oug89','oug158','l319','oug96','oug111','l210','l202','l190','ue679','hg970','met970','l108','hg1425','norme1425','hg355','oug99','hg1091','hg1092'])];
  }
  function rules(d,s,year=2026){
    const rows=[];
    function add(label,text,...refs){rows.push({label,text,refs});}
    const police=d==='pol'||d==='pfr', anp=d==='anp', uniform=police||anp||s==='mil';
    const admin=d==='local'||d==='bug', health=s==='public';
    const annual=year===2027?'oug54:36':'l141:XVIII';
    if(police)add('Program normal','De regulă 8 ore pe zi și 40 pe săptămână, cu două zile de repaus săptămânal. Verifică graficul aprobat pentru schimburi.','l360:39','omai577:2');
    else if(anp)add('Program normal','8 ore pe zi și 40 pe săptămână. În serviciile care cer prezență continuă, folosește programul stabilit pentru compartimentul tău.','l145:116');
    else if(s==='mil')add('Serviciul planificat','Folosește durata serviciului și orele recunoscute de unitate. Un ciclu 24/48 este un model de rotație și nu stabilește automat câte ore se pontează.',d==='isu'?'hg1492':'l550','l80');
    else if(health&&d==='med'){
      add('Norma de bază','În unitățile sanitare publice, de regulă 7 ore pe zi și 35 pe săptămână în medie. Pentru conducere se prevăd 8 ore zilnic. Verifică și excepțiile pe specialități.','reg870:2','reg870:3');
      add('Gărzi','Separă orele incluse în normă potrivit art. 4. Gărzile din afara normei de bază se fac în temeiul unui contract cu timp parțial, conform art. 42 alin. (1).','reg870:4','reg870:42');
    }else if(health){
      add('Programul în spital','Pentru asistenți, personalul sanitar mediu și cel auxiliar, regula este 8 ore zilnic, cu excepții după locul de muncă. Verifică separat art. 9 și 10.','reg870:9','reg870:10');
      add('Continuitate','La locurile cu activitate neîntreruptă și program de 8 ore, art. 13 alin. (1) permite ture de 8/16 sau 12/24, în funcție de necesități.','reg870:13');
    }else if(s==='fp')add('Program normal','De regulă 8 ore pe zi și 40 pe săptămână, cu excepțiile legale aplicabile funcției.','ca:419');
    else add('Program normal','La normă întreagă, pentru adulți, regula este 8 ore pe zi și 40 pe săptămână. Verifică repartizarea inegală în contract.','cm:112','cm:116');
    if(d==='local')add('Statutul din unitate','Art. 14 alin. (1) distinge funcțiile publice specifice, funcțiile publice generale și personalul contractual. Regulile speciale pentru polițiștii MAI nu se transferă automat.','l155:14');
    if(s==='mobil'){
      add('Timp de lucru, inclusiv alte activități','Pentru activitățile din art. 2, limita este de 48 ore pe săptămână. Se poate ajunge la 60 dacă media rămâne cel mult 48 în orice 4 luni consecutive. Verifică separat timpul de conducere.','hg38:2','hg38:3','hg38:4');
      add('Pauze și noapte','Maximum 6 ore consecutive fără pauză. La 6–9 ore de lucru, pauze de minimum 30 minute în total, peste 9 ore, minimum 45. La muncă de noapte, maximum 10 ore de muncă în 24 de ore.','hg38:5','hg38:7');
    }else if(!uniform&&!health&&s!=='fp')add('Durată și repaus','În regimul general, cel mult 48 de ore pe săptămână cu suplimentare, ca medie de regulă pe 4 luni. După o zi de 12 ore urmează 24 de ore de repaus.','cm:114','cm:115');
    const main=rows.length;
    if(uniform){
      add('Repaus și sărbători · '+year,'Pentru categoriile din alin. (2) se mențin drepturile din decembrie '+(year-1)+'. În ture sau schimburi, maximum 40% din durata normală lunară se planifică în aceste zile, potrivit alin. (6). Este un plafon, nu o cotă obligatorie.',annual);
      add('Ore suplimentare · '+year,'Prioritar se acordă timp liber. Pentru activitățile operative sau neprevăzute eligibile, plata după 90 de zile fără compensare cere raport justificativ și aprobarea ordonatorului ierarhic superior. Vezi alin. (2), (4), (5) și (7).',annual,'oug115:III','l153:21');
      add('Praguri anuale','Este necesară dispoziția scrisă. Peste 180 de ore, verifică limitarea sau înlăturarea consecințelor situațiilor de urgență ori menținerea ordinii și siguranței publice și condițiile art. III alin. (5), (7) și (7¹). Limita superioară este de 360 de ore.','oug115:III',annual,'l153:21');
      if(year===2027)add('Procedura instituției','Pentru 2027, verifică ordinul emis de ordonatorul principal de credite conform alin. (8). Nu aplica automat procedura anului anterior.',annual);
      else if(anp)add('Procedura ANP','Scade fondul de timp individual din orele lucrate conform pontajului. Verifică dispoziția scrisă și aprobările. Pentru orele care îndeplinesc art. 1 alin. (1), majorarea este de 70% din salariul de funcție, proporțional cu orele respective.','omj778:1','omj778:2','omj778:7','omj778:10');
      else add('Procedura MAI','Art. 1 din Ordinul 23/2026 menține aplicarea corespunzătoare a procedurii din Ordinul 125/2025. Verifică circuitul raportului la art. 3.','omai23:1','omai125:3');
      add('Concediu de odihnă','32 de zile calendaristice până la 10 ani inclusiv și 38 peste 10 ani. '+(anp?'Se cumulează vechimea în muncă și perioadele asimilate pentru pensie.':'Contează vechimea în serviciu.'),(anp?'hg604':police?'hg1578':'hg442')+':1');
    }else if(admin||health){
      add('Ore suplimentare și zile libere · '+year,'Regula bugetară din alin. (1) este compensarea exclusiv cu timp liber în următoarele 90 de zile. Verifică derogările aplicabile funcției.',annual,'l153:21');
      if(health)add('Continuitate în unitățile sanitare','Anexa II, cap. II, art. 2 distinge continuitatea în programul normal în zilele de repaus și sărbători. Dacă se aplică plata potrivit acestui articol, nu se cumulează cu timp liber pentru aceleași ore. Art. 3 tratează gărzile personalului cu pregătire superioară în afara normei.','l153:2@4','l153:3@4');
      if(admin)add('Concediu în administrația publică','Pentru salariații din art. 1 alin. (1), 21 de zile lucrătoare până la 10 ani vechime în muncă inclusiv, 25 peste acest prag.','hg250:1');
      else add('Concediu de odihnă','Minimum 20 de zile lucrătoare potrivit Codului muncii. Verifică durata mai favorabilă și drepturile suplimentare aplicabile postului.','cm:145','cm:147');
    }else{
      add('Ore suplimentare','Ore libere plătite în 90 de zile calendaristice. Dacă nu se pot acorda, plata în luna următoare include un spor negociat de cel puțin 75% din salariul de bază.','cm:122','cm:123');
      add('Repaus și sărbători','Repausul săptămânal are, de regulă, 48 de ore consecutive. Pentru munca de sărbători în cazurile din art. 140–141 se acordă timp liber în 30 de zile sau, când nu este posibil din motive justificate, un spor de minimum 100%.','cm:137','cm:142');
      add('Concediu de odihnă','Minimum 20 de zile lucrătoare pe an. Sărbătorile legale nelucrătoare nu se includ în concediul anual.','cm:145');
    }
    if(uniform||health||admin)add('Noapte · 22–06','Spor de 25% pentru orele din acest interval dacă sunt cel puțin 3 ore de noapte din programul normal. Verifică regimul special al postului.','l153:20');
    else add('Noapte · 22–06','Salariatul de noapte beneficiază de reducerea programului cu o oră sau de sporul de 25%, în condițiile de durată de la art. 125–126.','cm:125','cm:126');
    if(year===2026&&!uniform&&s!=='fp')add('Salariul minim · 2026','Din iulie, minimul brut general este 4.325 lei. Facilitatea de 200 lei pe lună din iulie–decembrie se aplică numai în condițiile cumulative din art. III, inclusiv cele privind norma, funcția de bază și venitul.','hg146:1','oug89:III');
    return {rows,main};
  }
  function programs(d,s){
    if(d==='med'&&s==='public')return ['pg','p8','p3','p12real'];
    if(['fpss','mil'].includes(s))return ['p8','p3','p12','p24','p12real'];
    return ['p8','p3','p12real','p224'];
  }
  let ans={d:'priv',s:'cim',p:'p8'},year=new Date().getFullYear()===2027?2027:2026;
  function normalize(d,s,p){
    if(!Object.hasOwn(DOMAINS,d))return;
    const def=DOMAINS[d];
    if(!def.status.includes(s))s=def.stat;
    const options=programs(d,s);
    if(!options.includes(p))p=options.includes(def.prog)?def.prog:options[0];
    ans={d,s,p};
  }
  try{
    const old=JSON.parse(localStorage.getItem(KEY)||'{}');
    normalize(old.d,old.s,old.p);
  }catch{}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(ans));}catch{}}
  function field(key,title,items){
    return '<label>'+title+'<select name="q-'+key+'">'+items.map(([id,text])=>'<option value="'+esc(id)+'"'+((key==='y'?year:ans[key])===id?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
  }
  function ref(code){
    const [key,target]=code.split(':'),[article,occurrence]=(target||'').split('@');
    return '<button class="sector-ref" type="button" data-sector-ref="'+esc(code)+'">'+esc(names[key])+(occurrence?' · anexa II':'')+(article?' · art. '+article:'')+'</button>';
  }
  const topics=['Program','Drepturi și sporuri'];
  function render(focus){
    const root=$('sector-poll');if(!root)return;
    const def=DOMAINS[ans.d];
    const topic=focus==='y'?Number(root.querySelector('[data-topic][aria-pressed=true]')?.dataset.topic)||0:0;
    root.innerHTML='<div class="sector-fields">'+
      field('d','Domeniu',Object.keys(DOMAINS).map(id=>[id,DOMAINS[id].label]))+
      (def.status.length>1?field('s','Statut',def.status.map(id=>[id,STATUT[id]])):'')+
      field('p','Model în Generator',programs(ans.d,ans.s).map(id=>[id,PROG[id][0]]))+
      field('y','An de referință',[[2026,'2026'],[2027,'2027']])+
      '</div><div class="sector-nav">'+topics.map((name,i)=>'<button type="button" data-topic="'+i+'">'+name+'</button>').join('')+
      '<button type="button" data-sector-books="">Biblioteca offline</button></div><div id="sector-result" aria-live="polite"></div>';
    root.querySelectorAll('select').forEach(el=>el.onchange=()=>{
      const k=el.name.slice(2);
      if(k==='d')normalize(el.value);
      else if(k==='s')normalize(ans.d,el.value);
      else if(k==='y')year=Number(el.value);
      else normalize(ans.d,ans.s,el.value);
      save();render(k);
    });
    const data=rules(ans.d,ans.s,year);
    function show(i){
      root.querySelectorAll('[data-topic]').forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset.topic)===i)));
      const rows=i?data.rows.slice(data.main):data.rows.slice(0,data.main);
      $('sector-result').innerHTML='<div class="sec-result"><h3>'+esc(def.label)+'</h3><div class="sec-stat">'+esc(STATUT[ans.s])+' · Ghid '+year+'</div>'+
        (['pfr','pol','jand'].includes(ans.d)?window.PTSis?.shortcut('all','')||'':'')+
        rows.map(item=>'<div class="sec-row"><b>'+esc(item.label)+'</b><p>'+esc(item.text)+'</p><div class="sector-refs">'+item.refs.map(ref).join('')+'</div></div>').join('')+
        '<p class="hint">'+(i?'Confirmă încadrarea, contractul și dispozițiile aplicabile la data muncii.':'Modelul ales este un exemplu de rotație. Verifică orele și repausul înainte de generare. Alegerea din ghid nu schimbă meseria.')+'</p>'+
        '<div class="sec-actions"><button type="button" class="mini-btn primary" id="sec-apply">Folosește programul în Generator</button><button type="button" class="mini-btn" id="sec-salary">Deschide Salariul</button></div></div>';
      $('sec-apply').onclick=()=>{
        const sel=$('tura-type'),[label,pattern]=PROG[ans.p];
        if(!sel||![...sel.options].some(o=>o.value===pattern)){uiAlert('Alege manual tiparul de lucru în Program.');return;}
        sel.value=pattern;sel.dispatchEvent(new Event('change'));
        window.goToSection?.('sec-generator',['gen','tip','per']);
        ['gen','tip'].forEach(m=>{if(typeof menuOpen==='function'&&!menuOpen(m))applyMenuOpen(m,true);});
        window.uiToast?.('Ai ales „'+label+'” în Generator.','ok');
      };
      $('sec-salary').onclick=()=>{
        if(typeof applyMenuOpen==='function')applyMenuOpen('salariu',true);
        window.goToSection?.('sec-salariu');
      };
    }
    root.querySelectorAll('[data-topic]').forEach(btn=>btn.onclick=()=>show(Number(btn.dataset.topic)));
    show(topic);
    if(typeof focus==='string')root.querySelector('[name=q-'+focus+']')?.focus({preventScroll:true});
  }
  function setDomain(d,pattern){
    if(!Object.hasOwn(DOMAINS,d))return;
    normalize(d,null,Object.keys(PROG).find(key=>PROG[key][1]===pattern));
    save();render();
  }
  function setYear(y){if([2026,2027].includes(Number(y))&&year!==Number(y)){year=Number(y);render();}}
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-sector-ref],[data-sector-books],[data-sector-case]');
    if(!button)return;
    const branch=button.dataset.sectorBooks;
    const linked={igpf:'pfr',op:'pol',rutiera:'pol',igjr:'jand',igsu:'isu',general:'local',anp:'anp'}[branch];
    const books=linked?sources(linked,DOMAINS[linked].stat):sources(ans.d,ans.s);
    const [id,article]=(button.dataset.sectorRef||'').split(':');
    window.SectorReader.open(id,article,books,button.dataset.sectorCase);
  });
  window.SectorInfo={render,domains:DOMAINS,setDomain,setYear,get:()=>ans.d,rules,sources,programs};
  if(document.readyState!=='loading')render();else document.addEventListener('DOMContentLoaded',render);
})();
