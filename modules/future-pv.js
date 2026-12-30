/* Document editor. Each open file owns its own data. No personal data in localStorage. */
(() => {
  'use strict';
  const F=window.Future;
  const {$,$$,btn,ib,esc,icon,row,db,ui,modal,close,dismiss,actions,toast,go,render,segment,wrap,bar,printView,input,form,select,download}=F;
  const {D,L,S,memory,byId,eligible,rank,cases,halves,search,cluster,lines,values}=F.field;
  const api=PTForms({esc,allOffenses:()=>cases,uiToast:message=>toast(message)});
  const docs=memory.pvs,models=D.PV_MODELS;
  const name=p=>'PV '+p.seq+' · '+models[p.model].name;
  const labels=['Act','Persoană','Fapte','Semnare','Exemplare'];
  let seq=0,agent={};
  function files(){
    return halves(wrap(bar('În lucru',btn('newFile','PV nou','plus','btn primary'))+
      (docs.length?docs.map((p,i)=>row('draft:'+i,name(p),p.items.map(x=>x.title).join(' · ')||'Formular liber','doc')).join(''):
        '<div class="empty-art">'+icon('doc',42)+'<h3>Începe cu fapta</h3><p>Formularul se alege după structură și situație. Dacă poți folosi un PV deschis, vei putea alege unde adaugi fapta.</p></div>')+
      '<p>Ciornele rămân în această filă până la reîncărcare. Folosește date fictive.</p>'+
      row('pvImport','Deschide o ciornă','Fișier local · JSON','open')+row('agent','Datele agentului','Refolosite în această sesiune','user')+row('activity','Activitate PV','Totaluri locale pe lună și model','stats'))+
      wrap(bar('Formulare și exemple')+'<a class="btn" href="PV%20Contraventie.pdf" target="_blank" rel="noopener">Scanul PFR · PDF '+icon('open',16)+'</a>'+
      L.TIPIZATE.map((t,i)=>row('blank:'+i,t.title,t.subtitle,'doc')).join('')+row('genericBlank','Formular general','OG 2/2001','doc')));
  }
  const fresh=m=>Object.assign(api.fresh(m),agent,{seq:++seq,stage:0,copy:1});
  function pick(forceNew=false){
    const d=modal('Alege fapta',search('picker','','Cuvinte, act sau articol')+'<div id="choices"></div>');
    const q=$('input',d);
    (q.oninput=()=>{
      const list=cases.filter(eligible).map(o=>({o,n:q.value?L.offenseScore(o,q.value):1})).filter(x=>x.n>0)
        .sort((a,b)=>rank(a.o,b.o)||b.n-a.n);
      $('#choices',d).innerHTML=list.map(({o})=>row(forceNew?'attach:'+o.id+':new':'file:'+o.id,o.title,models[plan(null,o).model].name,'plus')).join('')||lines('Nicio contravenție potrivită.');
    })();q.focus();
  }
  const plan=(p,o)=>api.offensePlan(p||{items:[],model:o.defaultModel,personType:o.person||'pf'},o,db.branch);
  function choose(id){
    const o=byId(id);if(!o||!eligible(o))return;
    const matches=docs.map((p,i)=>plan(p,o).compatible?row('attach:'+id+':'+i,name(p),p.items.length+' în lucru','doc'):'').join('');
    if(!matches)return attach(id,'new');
    modal('Unde adaugi fapta?',lines(o.title)+matches+row('attach:'+id+':new','Începe alt PV',models[plan(null,o).model].name,'plus'),'center');
  }
  function launch(i,step){
    dismiss();memory.tab='pv';
    if(ui.route!=='field'){
      addEventListener('hashchange',()=>draft(i,step),{once:true});go('field');
    }else{render();draft(i,step);}
  }
  function attach(id,i){
    const o=byId(id);if(!o||!eligible(o))return;
    const next=i==='new'||!plan(docs[i],o).compatible;
    const p=next?fresh(plan(null,o).model):docs[i];
    if(next)p.personType=o.person||'pf';
    api.use(p,db.branch);
    if(!api.add(id))return toast('Verifică modelul și compatibilitatea faptei.');
    if(next)i=docs.push(p)-1;
    launch(+i,next?0:2);
  }
  const names={
    series:'Seria',number:'Numărul',date:'Data încheierii',time:'Ora încheierii',locality:'Localitatea',county:'Județul',agentName:'Grad, nume și prenume',agentUnit:'Unitatea',court:'Instanța pentru plângere',
    cnp:'CNP',birthDate:'Data nașterii',fullName:'Nume și prenume',fatherName:'Tată',motherName:'Mamă',occupation:'Ocupație',workplace:'Loc de muncă',guardian:'Părinte sau reprezentant și adresă',
    domCity:'Localitate',domCounty:'Județ',domStr:'Stradă',domNr:'Număr',domBl:'Bloc',domSc:'Scară',domApt:'Apartament',resAddress:'Reședința',citizenship:'Cetățenie',nationality:'Naționalitate',
    travelInfo:'Serie, data eliberării și stat emitent',idSeries:'Serie act',idNumber:'Număr act',idIssuedBy:'Autoritate emitentă',companyName:'Denumire',regCom:'Înmatriculare',cui:'Cod fiscal',companyRep:'Reprezentant',
    actPlace:'Locul faptei',actDate:'Data faptei',actTime:'Ora faptei',pointValue:'Valoarea punctului la data faptei (lei)',
    plateNo:'Număr înmatriculare',carMake:'Marcă vehicul',vehOwner:'Proprietar vehicul',licenseCat:'Categorie permis',licenseNo:'Număr permis',licenseIssuedBy:'Permis emis de',roadDirection:'Drum și sens',radarDevice:'Aparat',radarCert:'Verificare metrologică',radarValue:'Valoare înregistrată',suspendDays:'Zile de suspendare',dovadaSeries:'Serie dovadă',dovadaNumber:'Număr dovadă',
    opCall112:'Apel 112',opBodycam:'Înregistrare',igjrMission:'Misiune',igjrStadiumBan:'Interdicție',isuObjective:'Obiectiv',isuRemedyTerm:'Termen de remediere',
    silvicAviz:'Aviz / SUMAL',silvicSpecies:'Specie',silvicSort:'Sortiment',silvicVolume:'Volum',silvicDamage:'Prejudiciu',silvicInstitutionCif:'Cod fiscal al instituției',silvicVehicleBasis:'Temei pentru vehicul',silvicOwner:'Proprietar material lemnos',silvicCustodian:'Custode',
    noWitnessReason:'Motivul lipsei martorului',technicalRef:'Înregistrare și identificarea conducătorului',witName:'Nume martor',witCity:'Localitate',witCounty:'Județ',witStr:'Stradă',witNr:'Număr',witBl:'Bloc',witIdType:'Act martor',witIdSeries:'Serie act',witIdNr:'Număr act',witIdIssuer:'Eliberat de',witCnp:'CNP martor',
    objections:'Obiecții',transName:'Nume interpret',transCity:'Localitate',transStr:'Stradă',transNr:'Număr',receiptSeries:'Serie chitanță',receiptNumber:'Număr chitanță',treasuryAccount:'Cont de trezorerie',receiptSubmitUnit:'Unitate de depunere',receiptSubmitDate:'Termen',
    damagesAmount:'Valoare pagube',damagesBeneficiary:'Beneficiar',confArt:'Articol confiscare',confLaw:'Act normativ',confItems:'Bunuri confiscate',confOwner:'Proprietar',confOwnerAddr:'Adresă',confOwnerCnp:'CNP',confDeposit:'Custodie și conservare',compArt:'Articol',compLaw:'Act normativ',compMeasures:'Măsuri complementare',compReason:'Motivare'
  };
  const pair=html=>'<div class="split">'+html+'</div>';
  function fields(p,keys){
    return keys.split(' ').map(key=>{
      const date=['date','birthDate','actDate'].includes(key);
      const kind=['time','actTime'].includes(key)?'time':key==='pointValue'?'number':'text';
      return input(key,names[key],p[key],kind,'data-pv="'+key+'" autocomplete="off" maxlength="300" '+(date?'placeholder="ZZ.LL.AAAA"':kind==='number'?'min=".01" step=".01"':''));
    }).join('');
  }
  const check=(p,k,label,body='')=>'<label class="inline switch"><input type="checkbox" name="'+k+'" data-pv-chk="'+k+'" '+(p[k]?'checked':'')+'>'+esc(label)+'</label>'+(p[k]&&body?'<div class="fields nested">'+body+'</div>':'');
  const pickOne=(p,key,label,opts)=>select(key,label,opts,p[key]).replace('<select ','<select data-pv="'+key+'" ');
  const disclosure=(title,body)=>'<details class="fold"><summary>'+esc(title)+'</summary><div class="fields">'+body+'</div></details>';
  function details(p){
    return '<div class="formnote">'+icon('doc')+esc(models[p.model].distinctNote)+'</div>'+pair(fields(p,'series number'))+pair(fields(p,'date time'))+
      pair(fields(p,'locality county'))+fields(p,'agentName agentUnit court')+btn('useAgent','Refolosește datele agentului în filă','user','plain');
  }
  function structure(p){
    const f=k=>fields(p,k),tick=(key,label,body)=>check(p,key,label,body);
    switch(p.model){
      case 'rutiera':return pair(f('plateNo carMake'))+f('vehOwner roadDirection')+pair(f('licenseCat licenseNo'))+f('licenseIssuedBy')+
        (p.items.some(x=>byId(x.offenseId)?.speedBand)?f('radarDevice radarCert radarValue'):disclosure('Mijloc tehnic',f('radarDevice radarCert radarValue')))+
        tick('retPermis','Reținere permis',f('suspendDays'))+tick('retTalon','Reținere certificat')+tick('retPlacute','Reținere plăcuțe')+
        (p.retPermis||p.retTalon?pickOne(p,'dovadaMode','Dovadă',[['','De verificat'],['cu15','Cu drept de circulație · 15 zile'],['fara','Fără drept']])+pair(f('dovadaSeries dovadaNumber')):'');
      case 'silvic':return f('silvicOwner silvicAviz')+pair(f('silvicSpecies silvicSort silvicVolume silvicDamage'))+f('silvicInstitutionCif treasuryAccount silvicCustodian')+
        pickOne(p,'silvicConfType','Confiscare',[['fizica','Fizică'],['valorica','Valorică']])+tick('silvicVehicleRetained','Vehicul reținut',f('silvicVehicleBasis'));
      case 'op':return pair(f('opCall112 opBodycam'));
      case 'igjr':return f('igjrMission igjrStadiumBan');
      case 'igsu':return f('isuObjective isuRemedyTerm')+tick('isuStopActivity','Oprirea activității');
      default:return '';
    }
  }
  function identity(p){
    const f=k=>fields(p,k);
    return pickOne(p,'personType','Persoană',[['pf','Fizică'],['pj','Juridică']])+(p.personType==='pj'?f('companyName regCom cui companyRep'):
      btn('mrzPv','Preia din MRZ','scan')+f('fullName')+check(p,'noCnp','Fără CNP atribuit')+(p.noCnp?'':f('cnp'))+
      '<div data-dob>'+f('birthDate')+'</div><div id="ageInfo"></div>'+
      '<div data-guardian>'+f('guardian')+'</div>'+
      pickOne(p,'idType','Act de identitate',['C.I.','C.E.I.','Pașaport','Permis ședere','Alt act'].map(t=>[t,t]))+pair(f('idSeries idNumber'))+f('idIssuedBy')+
      check(p,'travelDoc','Document de trecere',f('travelInfo'))+
      disclosure('Date suplimentare',pair(f('fatherName motherName citizenship nationality'))+f('occupation workplace')))+
      '<h3>'+(p.personType==='pj'?'Sediu':'Domiciliu')+'</h3>'+pair(f('domCity domCounty domStr domNr domBl domSc'))+f('domApt resAddress')+
      (structure(p)?'<h3>'+esc(models[p.model].name)+'</h3>'+structure(p):'');
  }
  function item(p,it,k){
    const o=byId(it.offenseId),b=api.offenseBounds(it,p.minorStatus);
    const attr=key=>' data-it-idx="'+k+'" data-it-k="'+key+'"';
    const custom=(key,label,kind='text')=>input(key,label,it[key],kind,attr(key)+(kind==='number'?' min="0" step=".01"':''));
    const rule=o?api.caseInputs(o,it,k):custom('title','Titlu')+custom('law','Act normativ')+pair(custom('prevArt','Prevăzută de')+custom('sancArt','Sancționată de'))+pair(custom('minLei','Minim','number')+custom('maxLei','Maxim','number'));
    return '<section class="offence" data-case="'+k+'">'+bar((k+1)+'. '+it.title,ib('dropFact:'+k,'close','Elimină fapta'))+rule+
      '<label class="input"><span>Descriere pe formular</span><textarea rows="4" '+attr('desc')+'>'+esc(it.desc)+'</textarea></label>'+
      select('mode','Sancțiune',it.noWarning?[['amenda','Amendă']]:[['amenda','Amendă'],['avertisment','Avertisment']],it.mode).replace('<select ','<select '+attr('mode'))+
      (it.mode==='amenda'?'<div class="fineBounds">'+(b.max?esc(b.min+' – '+b.max+' lei'):'Stabilește limitele')+(it.pointsMin?' · '+esc(it.pointsMin+'–'+it.pointsMax+' puncte-amendă'):'')+'</div>'+
        custom('amountLei','Valoare (lei)','number'):'')+'</section>';
  }
  function facts(p){
    return pair(fields(p,'actDate actTime'))+fields(p,'actPlace')+(p.items.some(it=>it.pointsMin)?fields(p,'pointValue'):'')+
      p.items.map((it,k)=>item(p,it,k)).join('')+'<div class="op-tot-bar" aria-live="polite"></div>'+
      cluster(btn('another','Altă faptă','plus'),btn('customPv','Temei manual','edit','plain'));
  }
  function signature(p){
    const c=api.caseState(p),f=k=>fields(p,k),tick=(key,label,body)=>check(p,key,label,body);
    return select('presence','Situația la semnare',[['yes','Semnează'],['no','Refuză să semneze'],['unable','Nu poate semna'],['absent','Nu este de față']],p.presence||'yes')+
      (p.absentOrRefuses?
        (c.absent&&p.model==='rutiera'?tick('technicalRecord','Constatare cu mijloc tehnic',f('technicalRef')):'')+
        (!c.absent&&p.model!=='silvic'?tick('recorded','Refuz sau imposibilitate înregistrată'):'')+
        (!c.recorded?tick('hasWitness','Martor asistent',f('witName')+pair(f('witCity witCounty witStr witNr witBl witIdType witIdSeries witIdNr'))+f('witIdIssuer witCnp'))+(p.hasWitness?'':f('noWitnessReason')):''):'')+
      (!c.absent?pickOne(p,'receiptMode','Primirea copiei',[['','Alege situația'],['received','Primește copia'],['refused','Refuză primirea'],...(p.model==='silvic'?[]:[['video','Refuz înregistrat audio-video']])])+tick('hasObjections','Obiecții',f('objections')):'')+
      '<div class="formnote">'+esc(api.caseAdvice(p,2))+'</div>'+
      (c.fine?tick('paidOnSpot','Achitată pe loc',pair(f('receiptSeries receiptNumber')))+
        (p.items.some(it=>it.mode==='amenda'&&it.halfIn15Days)?tick('commitHalf15','Mențiune privind plata redusă',p.model==='silvic'?'':f('treasuryAccount receiptSubmitUnit receiptSubmitDate')):''):'')+
      tick('hasTranslator','Interpret',f('transName transCity transStr transNr'))+
      tick('hasDamages','Pagube',f('damagesAmount damagesBeneficiary'))+
      tick('hasConfiscation','Confiscare',f('confArt confLaw confItems confOwner confOwnerAddr confOwnerCnp confDeposit'))+
      tick('hasComplementary','Măsură complementară',f('compArt compLaw compMeasures compReason'));
  }


  function issues(p){
    api.use(p,db.branch);
    // Calculating the legacy totals clamps the amounts. Review on a copy instead.
    const snapshot=forOutput(p);api.use(snapshot,db.branch);
    const out=api.reviewPv();
    p.items.forEach((it,i)=>{
      const b=api.offenseBounds(it,p.minorStatus);
      if(it.pointsMin&&it.mode==='amenda'&&!(Number(p.pointValue)>0))
        out.unshift({step:3,target:'[data-pv="pointValue"]',blocking:true,message:'Introdu valoarea punctului-amendă pentru a calcula suma.'});
      if(it.mode==='amenda'&&(!it.amountLei||+it.amountLei<b.min||+it.amountLei>b.max))
        out.unshift({step:3,target:'[data-it-idx="'+i+'"][data-it-k="amountLei"]',blocking:true,message:'Fapta '+(i+1)+' · Verifică suma față de limitele din fișă.'});
    });
    api.use(p,db.branch);return out;
  }
  function review(p){
    const list=issues(p),errors=list.filter(x=>x.blocking);
    return '<div class="pv-review">'+bar('Controlul formularului',btn('inspectPv',list.length+' de revăzut','flag','btn tiny'))+
      (errors.length?'<p class="danger">'+esc(errors[0].message)+'</p>':lines('Model de lucru. Verifică datele și formularul aprobat înainte de utilizare.'))+'</div>'+
      cluster(btn('sheetPv','Deschide exemplarele','doc','btn primary'),btn('copies','Circuitul copiilor','layers'))+
      '<div class="formnote">'+esc(api.caseAdvice(p,3))+'</div>'+api.caseMeasures(p,1)+
      cluster(btn('exportPv','Descarcă ciorna','download'),btn('logPv','Înregistrează în activitate','stats'),btn('removePv','Elimină PV-ul','close','plain danger'));
  }
  const active=()=>$('.practice[open]'),current=()=>docs[+active().dataset.index];
  function draft(i,step,focus='',scroll=0){
    const p=docs[i];if(!p)return;
    api.use(p,db.branch);
    p.stage=step??p.stage??0;
    const body=[details,identity,facts,signature,review][p.stage](p);
    const nav=segment(labels.map((label,j)=>['step:'+i+':'+j,label]),String(p.stage));
    const d=active()||modal(name(p),'','drawer practice');
    d.dataset.index=i;
    const pane=$('.content',d);
    pane.innerHTML='<div class="steps">'+nav+'</div><form class="fields" autocomplete="off">'+body+'</form>'+
      '<div class="pv-bottom">'+(p.stage?btn('step:'+i+':'+(p.stage-1),'Înapoi','back','plain'):btn('close','Închide','','plain'))+
      (p.stage<4?ib('inspectPv','flag','Verifică rubricile')+btn('step:'+i+':'+(p.stage+1),'Continuă','next','btn primary'):btn('close','Păstrează în filă','check','btn primary'))+'</div>';
    const f=$('form',d);f.onsubmit=e=>e.preventDefault();
    const update=(target='')=>draft(+i,p.stage,target,pane.scrollTop);
    function live(){
      api.ageAtOffense(p);
      const age=$('#ageInfo',d);
      if(age){
        const info=p.noCnp||!p.cnp?null:S.parseCNP(p.cnp,api.parsePvDate(p.actDate));
        $('[data-dob]',d).hidden=!!(info?.valid&&!info.resident);
        $('[data-guardian]',d).hidden=p.minorStatus!=='14to18';
        age.textContent=(info?.valid?[info.birthDate,info.county].filter(Boolean).join(' · ')+' · ':info?'Verifică CNP · ':'')+
          (p.age==null?'Vârsta se calculează la data faptei.':p.age+' ani la data faptei');
      }
      const tech=$('[name=technicalRef]',f);
      if(tech){
        const hidden=!!tech.value.trim();
        for(const node of $$('[name=hasWitness],[name^=wit],[name=noWitnessReason]',f))node.closest('label').hidden=hidden;
      }
      const totals=$('.op-tot-bar',d);
      if(!totals)return;
      const snapshot=forOutput(p);api.use(snapshot,db.branch);
      const t=api.computePvTotals();api.use(p,db.branch);
      for(const [k,it] of p.items.entries()){
        const area=$('[data-case="'+k+'"]',f),tag=area&&$('.fineBounds',area);
        if(!tag)continue;
        const b=api.offenseBounds(it,p.minorStatus);
        tag.textContent=(b.max?b.min+' – '+b.max+' lei':'Stabilește limitele')+(it.pointsMin?' · '+it.pointsMin+'–'+it.pointsMax+' puncte-amendă':'');
        const amount=$('[data-it-k=amountLei]',area);
        if(amount&&document.activeElement!==amount&&it.pointsMin)amount.value=it.amountLei;
      }
      const outside=p.items.some((x,k)=>x.mode==='amenda'&&+x.amountLei!==+snapshot.items[k].amountLei);
      totals.textContent=outside?'Sumă în afara limitelor. Revizuiește cuantumul.':t.totalFine+' lei în total'+(t.totalHalf15?' · '+t.totalHalf15+' lei cu reducere':'')+(t.partial?' · Regimuri diferite de plată':'')+(t.capped?' · plafon aplicat':'')+(t.totalPenalPts?' · '+t.totalPenalPts+' puncte de penalizare':'');
      for(const field of $$('[data-speed]',d)){
        const it=p.items[field.dataset.speed];field.textContent=api.speedCheck(it,byId(it.offenseId)).message;
      }
    }
    function change(e){
      const el=e.target,k=el.dataset.itK||el.name;
      if(!k)return;
      const val=el.type==='checkbox'?el.checked:el.value;
      if(el.dataset.itK){
        const it=p.items[el.dataset.itIdx],o=byId(it.offenseId);
        it[k]=val;
        if(k==='variant')it.prevArt=api.selectedArticle(o,it);
        if(k==='requestStatus')it.requestDate='';
        if(k==='pyroCategory')it.pyroShow=it.pyroRight='';
        if(k==='woodOrigin'&&val!=='illegal')delete it.woodPrevious;
        if(k==='opContext'){
          const opt=o.contexts[val]||o.contexts.base;
          Object.assign(it,{prevArt:o.prevArt,sancArt:opt[1],minLei:opt[2],maxLei:opt[3]});
          it.amountLei=api.offenseBounds(it,p.minorStatus).min;
        }
        if(o?.facts&&(k==='variant'||k.startsWith('fact')||k.startsWith('request'))&&!it.edited){
          it.desc=api.composeFacts(o,it);
          $('[data-it-idx="'+el.dataset.itIdx+'"][data-it-k="desc"]',f).value=it.desc;
        }
        if(k==='desc')it.edited=true;
      }else{
        p[k]=val;
        if(k==='presence'){
          p.presentAndSigns=val==='yes';p.absentOrRefuses=!p.presentAndSigns;
          p.absentReason=({absent:'nu este de față',no:'refuză să semneze',unable:'nu poate semna'})[val]||'';
          if(val==='absent'){p.hasObjections=false;p.receiptMode='';p.recorded=false;}
          else p.technicalRecord=false;
          if(val==='yes'){p.hasWitness=false;p.recorded=false;}
        }
        if(k==='noCnp'&&val)p.cnp='';
        if(k==='pointValue')for(const it of p.items)if(it.pointsMin)it.amountLei=api.offenseBounds(it,p.minorStatus).min;
      }
      live();
    }
    f.oninput=change;
    f.onchange=e=>{
      const el=e.target;
      if(el.isConnected&&(el.type==='checkbox'||el.tagName==='SELECT')){change(e);update();}
    };
    f.onclick=e=>{
      const b=e.target.closest('[data-write-facts]');
      if(b){
        const k=b.dataset.writeFacts,it=p.items[k];it.desc=api.composeFacts(byId(it.offenseId),it);it.edited=false;
        const area=$('[data-it-idx="'+k+'"][data-it-k="desc"]',f);area.value=it.desc;area.focus();
      }
    };
    live();
    pane.scrollTop=scroll;
    if(focus){
      const el=$(focus,d)||$('[data-do="another"]',d);
      if(el){el.closest('details')?.setAttribute('open','');el.focus({preventScroll:true});el.scrollIntoView({block:'center'});}
    }
    d.onclose=()=>{const t=$('#feedback',d);if(t)document.body.append(t);d.remove();if(ui.route==='field')render();};
  }
  function refresh(){const d=active();draft(+d.dataset.index,current().stage,'',$('.content',d).scrollTop);}
  function inspect(){
    const p=current(),list=issues(p),i=+active().dataset.index;
    const d=modal('Verifică înainte de tipărire',list.map((x,j)=>row('resolve:'+j,x.message,labels[x.step-1]+(x.blocking?' · blocaj':''),x.blocking?'flag':'edit')).join('')||lines('Nu au fost detectate omisiuni automate. Verifică actul și formularul oficial.'));
    d.querySelectorAll('[data-do^="resolve:"]').forEach((el,j)=>{
      el.removeAttribute('data-do');el.onclick=()=>{close();draft(i,list[j].step-1,list[j].target);};
    });
  }
  function newBlank(m){
    const p=fresh(m);docs.push(p);launch(docs.length-1,0);
  }
  // Omit values hidden by subsequent choices without erasing the in-tab draft.
  function forOutput(source){
    const p=structuredClone(source),c=api.caseState(p);
    const clear=keys=>keys.split(' ').forEach(k=>{p[k]='';});
    if(p.personType==='pj'){
      clear('fullName fatherName motherName cnp birthDate occupation workplace citizenship nationality guardian idSeries idNumber idType idIssuedBy');
      p.travelDoc=false;
    }else clear('companyName regCom cui companyRep');
    if(p.minorStatus!=='14to18')clear('guardian');
    if(!p.travelDoc)clear('travelInfo');
    if(!c.witness){p.hasWitness=false;clear('witName witCity witCounty witStr witNr witBl witIdType witIdSeries witIdNr witIdIssuer witCnp');}
    if(!c.reason)clear('noWitnessReason');
    if(!c.technical)clear('technicalRef');
    if(c.absent){p.hasObjections=false;clear('receiptMode');}
    if(!c.fine)p.paidOnSpot=false;
    if(!p.items.some(x=>x.mode==='amenda'&&x.halfIn15Days))p.commitHalf15=false;
    for(const [k,keys] of Object.entries({
      hasObjections:'objections',paidOnSpot:'receiptSeries receiptNumber',commitHalf15:'treasuryAccount receiptSubmitUnit receiptSubmitDate',
      hasTranslator:'transName transCity transStr transNr',hasDamages:'damagesAmount damagesBeneficiary',
      hasConfiscation:'confArt confLaw confItems confOwner confOwnerAddr confOwnerCnp confDeposit',hasComplementary:'compArt compLaw compMeasures compReason'
    }))if(!p[k])clear(keys);
    return p;
  }
  function paper(p,blank=false,tpl){
    let copy=p.copy||1,markers=true,zoom=false,overlay=false;
    const d=modal(blank?'Formular alb · '+models[p.model].name:name(p),'','wide pv-desk');
    const host=$('.content',d);
    const blocked=()=>!blank&&issues(p).some(x=>x.blocking);
    const sheet=(n,empty=false,marks=false)=>{
      api.use(forOutput(p),db.branch);const html=api.renderSheet(n,empty,marks);api.use(p,db.branch);return html;
    };
    function paint(stay=false){
      const old=stay?host.scrollTop:0;
      const locking=blocked();
      host.innerHTML='<div class="paperTools">'+segment([['copy:1','1 · Agent'],['copy:2','2 · Persoană'],['copy:3','3 · Cotor']],String(copy))+
        cluster(ib('zoom','search',zoom?'Încadrează':'Mărește'),blank?'':ib('marker','edit','Indică lipsurile'),blank?'':ib('over','compare','Compară cu formularul alb'),
          p.model==='igpf'?'<a class="btn tiny" href="PV%20Contraventie.pdf#page='+copy+'" target="_blank" rel="noopener">Scan PFR ↗</a>':'')+'</div>'+
        (blank?cluster(btn('model:'+p.model,'Începe cu acest model','plus','btn primary'),tpl?.samplePv?btn('example','Exemplu fictiv','doc'):''):
          '<p>'+esc(api.caseAdvice(p,copy))+'</p>')+
        (overlay?'<label class="inline">Alb<input aria-label="Compară" id="divider" type="range" min="0" max="100" value="50">Completat</label>':'')+
        '<div class="sheetScroll"><div class="sheets">'+(overlay?sheet(copy,true):'')+sheet(copy,blank,markers)+'</div></div>'+
        (locking?'<p class="danger">Rezolvă blocajele înainte de tipărire.</p>'+btn('reviewAgain','Verifică rubricile','flag'):
        cluster(btn('printOne','Exemplarul '+copy,'print'),btn('printAll','Toate exemplarele','print')))+
        (blank?'':api.caseMeasures(p,copy));
      const sheets=$('.sheets',d);
      function fit(){sheets.style.zoom=zoom?1:Math.min(1,$('.sheetScroll',d).clientWidth/sheets.offsetWidth);}
      fit();host.scrollTop=old;
      const slider=$('#divider',d);
      if(slider)slider.oninput=()=>sheets.style.setProperty('--divide',slider.value+'%');
      if(!blank&&!overlay)for(const el of $$('[data-sheet-key]',sheets)){
        const k=el.dataset.sheetKey;
        if(!Object.hasOwn(p,k)||typeof p[k]!=='string'||el.closest('.pv-unused'))continue;
        el.tabIndex=0;el.setAttribute('role','button');el.title='Modifică pe toate exemplarele';
        el.onclick=()=>form(el.dataset.sheetLabel||names[k]||'Completează',input('value',names[k]||el.dataset.sheetLabel,p[k]),'Aplică pe toate exemplarele',v=>{
          if(k==='cnp'&&!S.parseCNP(v.value).valid)return toast('Verifică CNP.');
          p[k]=v.value.trim();close();paint(true);
        },'center');
        el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.click();}};
      }
    }
    host.onclick=e=>{
      const b=e.target.closest('[data-do]');if(!b)return;
      const [k,v]=b.dataset.do.split(':');
      if(k==='copy'){copy=+v;p.copy=copy;paint();}
      if(k==='zoom'){zoom=!zoom;paint(true);}
      if(k==='marker'){markers=!markers;paint(true);}
      if(k==='over'){overlay=!overlay;paint(true);}
      if(k==='reviewAgain'){close();inspect();}
      if(k==='example'){
        const s=tpl.samplePv,example=fresh(p.model);
        for(const [key,val] of Object.entries(s))if(key!=='offenseIds')example[({vehPlate:'plateNo',vehMake:'carMake',domAp:'domApt'})[key]||key]=val;
        api.use(example,db.branch);for(const id of s.offenseIds||[])api.add(id);
        docs.push(example);launch(docs.length-1,4);
      }
      if((k==='printOne'||k==='printAll')&&!blocked()){
        const html=(k==='printOne'?[copy]:[1,2,3]).map(n=>'<section class="printsheet"><b>MODEL DE LUCRU · SIMULARE</b>'+sheet(n,blank,false)+'</section>').join('');
        printView('Exemplare',html);
      }
    };
    const observer=new ResizeObserver(()=>{if(d.open)paint(true);});
    observer.observe(d);d.addEventListener('close',()=>observer.disconnect());paint();
  }
  function blank(i){
    const t=L.TIPIZATE[i];
    if(models[t.pvModel])return paper(fresh(t.pvModel),true,t);
    printView(t.title,'<pre>'+esc(t.blankText)+'</pre>'+(t.filledText?'<details><summary>Exemplu completat</summary><pre>'+esc(t.filledText)+'</pre></details>':''));
  }
  const agentKeys=['agentName','agentUnit','court','county','locality','treasuryAccount'];
  const agentFields=p=>Object.fromEntries(agentKeys.map(k=>[k,p[k]||'']));
  function transfer(){
    const p=current();
    const d=modal('Preluare din MRZ','<div class="fields"><textarea rows="4" placeholder="Liniile MRZ" aria-label="Linii MRZ"></textarea><input type="file" accept="image/*"><small role="status"></small><div class="parsed"></div><button class="btn primary" disabled>Preia datele verificate</button></div>');
    const text=$('textarea',d),file=$('input',d),status=$('[role=status]',d),apply=$('.primary',d);
    text.oninput=()=>{
      const mrz=S.parseMRZ(text.value.trim());$('.parsed',d).innerHTML=values(mrz);apply.disabled=!mrz.valid||!mrz.checksPassed;
    };
    file.onchange=async()=>{
      if(!file.files[0])return;
      apply.disabled=file.disabled=true;
      try{const r=await S.scanMrzFromFile(file.files[0],(s,v)=>status.textContent=s+' · '+v+'%');
        if(!r)throw Error();status.textContent='Verifică datele înainte de a le prelua.';text.value=r.mrzText;text.oninput();
      }catch{status.textContent='Fotografie neclară. Introdu liniile manual.';}
      finally{file.disabled=false;}
    };
    apply.onclick=()=>{api.use(p,db.branch);if(api.applyMrzToPv(text.value.trim())){close();refresh();}};
  }


  // Separate, opt-in counter. Never persist a draft, name, reference or free text.
  const logKey='pt:future-ish:activity:1',logIds=new WeakMap();
  function readLog(){
    const log=JSON.parse(localStorage.getItem(logKey)||'[]');
    return log.filter(x=>Object.hasOwn(models,x.model)&&/^\d{4}-\d{2}$/.test(x.month)&&
      [x.warnings,x.fines,x.lei].every(v=>Number.isFinite(v)&&v>=0));
  }
  function logPv(){
    const p=current();
    if(!p.items.length||issues(p).some(x=>x.blocking))return inspect();
    const snapshot=forOutput(p);api.use(snapshot,db.branch);
    const total=api.computePvTotals();api.use(p,db.branch);
    const month=F.today().slice(0,7),warnings=p.items.filter(t=>t.mode==='avertisment').length;
    const record={id:logIds.get(p)||F.uid(),month,model:p.model,warnings,fines:p.items.length-warnings,lei:total.totalFine};
    form('Înregistrează exercițiul',lines(models[p.model].name+' · '+month)+
      lines(record.fines+' amenzi · '+record.lei+' lei · '+warnings+' avertismente')+
      lines('Se rețin doar luna, modelul și totalurile pe dispozitiv. În aceeași filă, o nouă înregistrare a acestui PV o actualizează pe prima.'),
      logIds.has(p)?'Actualizează':'Înregistrează',()=>{
        try{
          const next=[record,...readLog().filter(x=>x.id!==record.id)];
          localStorage.setItem(logKey,JSON.stringify(next));logIds.set(p,record.id);
          close();toast('Activitate actualizată.');
        }catch{toast('Jurnalul local nu poate fi salvat.');}
      },'center');
  }
  function activity(){
    let list;try{list=readLog();}catch{return toast('Jurnalul local nu este disponibil.');}
    const groups=new Map();
    for(const entry of list){
      const k=entry.month+' '+entry.model;
      const r=groups.get(k)||{month:entry.month,model:entry.model,count:0,fines:0,lei:0,warnings:0};
      r.count++;for(const name of ['fines','warnings','lei'])r[name]+=entry[name];
      groups.set(k,r);
    }
    const records=[...groups.values()].sort((a,b)=>b.month.localeCompare(a.month));
    const d=modal('Activitate PV',lines('Exercițiile înregistrate pe acest dispozitiv, grupate după luna înregistrării.')+
      (list.length?records.map(r=>'<section class="formnote"><h3>'+esc(r.month+' · '+models[r.model].name)+'</h3>'+
          lines(r.count+' PV · '+r.fines+' amenzi · '+F.num(r.lei)+' lei · '+r.warnings+' avertismente')+'</section>').join('')+
        '<div class="actions"><button type="button" class="btn primary">Exportă CSV</button><button type="button" class="plain danger">Șterge jurnalul</button></div>':
        lines('În editor, deschide Exemplare și alege „Înregistrează în activitate”.')));
    if(!list.length)return;
    $('.primary',d).onclick=()=>download('Activitate-PV.csv','\uFEFFLună;Model;PV;Amenzi;Lei;Avertismente\r\n'+records.map(r=>[r.month,r.model,r.count,r.fines,F.num(r.lei),r.warnings].join(';')).join('\r\n'),'text/csv');
    $('.danger',d).onclick=()=>form('Ștergi jurnalul?',lines('Se elimină toate totalurile de pe acest dispozitiv. Ciornele deschise rămân intacte.'),'Șterge jurnalul',()=>{
      try{localStorage.removeItem(logKey);close();d.close();toast('Jurnal șters.');}catch{toast('Jurnalul nu poate fi șters.');}
    },'center');
  }
  const custom=()=>({offenseId:'custom',title:'Faptă introdusă manual',law:'',prevArt:'',sancArt:'',desc:'',minLei:0,maxLei:0,amountLei:0,mode:'amenda',halfIn15Days:false});
  function restore(raw){
    const src=raw.pv;
    if(raw.version!=='PT-PV-1'||!Object.hasOwn(models,src.model)||!Array.isArray(src.items)||src.items.length>50)throw Error();
    const p=fresh(src.model);
    function copy(dest,orig,keys){
      for(const key of keys){
        const val=orig[key];if(val==null)continue;
        if(!['number','string','boolean'].includes(typeof val)||String(val).length>12000)throw Error();
        if(typeof dest[key]==='boolean'&&typeof val!=='boolean')throw Error();
        dest[key]=val;
      }
    }
    const keys=new Set([...Object.keys(p),...Object.keys(names),'noCnp','technicalRecord','travelDoc','presence']);
    for(const k of ['seq','copy','stage','items','age','minorStatus','model'])keys.delete(k);
    copy(p,src,keys);
    for(const k of Object.keys(names))p[k]=String(p[k]??'');
    if(!['pf','pj'].includes(p.personType))throw Error();
    api.use(p,db.branch);
    for(const old of src.items){
      const o=byId(old.offenseId);
      if(old.offenseId==='custom')p.items.push(custom());
      else if(!o||!eligible(o)||!plan(p,o).compatible||!api.add(o.id))throw Error();
      const it=p.items.at(-1);
      const extras=['desc','mode','amountLei','edited','opContext','variant','requestStatus','requestDate','eligibility','stayDays','limitKmh','measuredKmh','insurer','pyroCategory','pyroRight','pyroExemption','pyroHeight','pyroShow','pyroDistance','woodOrigin','woodPrevious','firstRef','firstTime','firstDate','priorDate','priorRef'];
      copy(it,old,o?[...extras,...(o.facts||[]).map((_,i)=>'fact'+i)]:Object.keys(custom()).filter(k=>k!=='offenseId'));
      if(o?.variants)it.prevArt=api.selectedArticle(o,it);
      if(o?.contexts&&Object.hasOwn(o.contexts,it.opContext)){
        const opt=o.contexts[it.opContext];Object.assign(it,{sancArt:opt[1],minLei:opt[2],maxLei:opt[3]});
      }
      if(!['amenda','avertisment'].includes(it.mode)||![it.minLei,it.maxLei,it.amountLei].every(n=>Number.isFinite(+n)))throw Error();
    }
    p.presence=p.absentOrRefuses?({'nu este de față':'absent','nu poate semna':'unable'}[p.absentReason]||'no'):'yes';
    p.presentAndSigns=p.presence==='yes';
    if(p.items.some(it=>it.noWarning&&it.mode!=='amenda'))throw Error();
    issues(p);return p;
  }
  function importDoc(){
    const d=modal('Deschide o ciornă',lines('Alege un JSON descărcat din acest editor. Documentele deja deschise rămân intacte.')+'<input type="file" accept=".json"><p role="status"></p>','center');
    $('input',d).onchange=async e=>{
      const file=e.target.files[0];if(!file)return;
      try{if(file.size>1000000)throw Error();const p=restore(JSON.parse(await file.text()));docs.push(p);launch(docs.length-1,0);}
      catch{$('[role=status]',d).textContent='Ciorna are un format sau o combinație de fapte incompatibilă.';}
    };
  }
  Object.assign(actions,{
    activity,logPv,newFile:()=>pick(true),another:()=>pick(false),file:choose,attach,blank,draft:i=>draft(+i),step:(i,j)=>draft(+i,+j),
    genericBlank:()=>paper(fresh('general'),true),model:newBlank,inspectPv:inspect,sheetPv:()=>paper(current()),copies:()=>modal('Circuitul exemplarelor',api.copyGuide(current().model)),mrzPv:transfer,
    customPv:()=>{current().items.push(custom());refresh();$$('.offence',active()).at(-1).scrollIntoView();},
    dropFact:k=>{const p=current();const d=modal('Elimini fapta?',lines(p.items[k].title)+'<button class="btn primary">Elimină</button>','center');
      $('.primary',d).onclick=()=>{p.items.splice(k,1);close();refresh();};},
    exportPv:()=>{
      const p=current(),d=modal('Salvează pe acest dispozitiv',lines('JSON-ul include toate câmpurile, în clar. Păstrează numai exemple fictive.')+'<button class="btn primary">Descarcă JSON</button>','center');
      $('.primary',d).onclick=()=>{download('PV-'+p.seq+'.json',JSON.stringify({version:'PT-PV-1',pv:p}),'application/json');close();};
    },
    pvImport:importDoc,agent:()=>form('Datele agentului',fields(agent,agentKeys.join(' ')),'Aplică la PV-urile noi',v=>{agent=agentFields(v);close();}),
    useAgent:()=>{agent=agentFields(current());toast('Datele se folosesc pentru următoarele PV-uri în această filă.');},
    removePv:()=>{const p=current(),d=modal('Elimini documentul?',lines(name(p))+'<button class="btn primary">Elimină</button>','center');
      $('.primary',d).onclick=()=>{docs.splice(docs.indexOf(p),1);dismiss();render();};}
  });
  F.pv={files,api,restore,issues,fresh,forOutput};
})();
