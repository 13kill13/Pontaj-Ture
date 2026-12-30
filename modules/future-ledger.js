/* Adapter between the day calendar and the configurable calculation engine. */
(() => {
  'use strict';
  const F=window.Future,E=window.CalcEngine;
  const {$,$$,cal,db,ui,type,types,esc,btn,ib,icon,row,select,input,form,modal,close,dismiss,actions,views,toast,commit,save,render,segment,wrap,bar,group,entry,stats,holiday,weekend,range,add,date,clock,time,num,title,fmt,pad,uid,printView,download,period}=F;
  const clean=x=>String(x||'').replace(/^[^\p{L}\d]+/u,'');
  const profession=c=>FCatalog.profiles.find(p=>p.id===c.profile)||FCatalog.profiles[0];
  const options=Object.entries(E.templates()).map(([k,v])=>[k,clean(v.name)]);
  function profile(c){
    const p=c.calc?.profiles?.find(v=>v.id===c.calc.activeId);
    if(p)return p;
    const def=E.newProfile(profession(c).template,'auto');
    const constant=def.constants.find(v=>v.id==='ORE_ZI_NORMA');
    if(constant)constant.value=c.hours;
    return def;
  }
  const role=t=>t.role||({X:'free',R:'recup',CO:'co',COS:'cos',CS:'cs',CM:'cm',CFP:'rest'})[t.id]||
    ({day:'work',night:'work',leave:'leave',rec:'recup',off:'rest'})[t.kind]||'rest';
  const shiftDuration=t=>Number(t.hours||0)+Number(t.moreHours||0);
  const marker=t=>['leave','rec'].includes(t.kind);
  function segments(t){
    if(!t.hours)return [];
    const start=clock(t.start);
    const list=[[start,start+Math.round(t.hours*60)]];
    if(t.moreHours){
      const a=clock(t.moreStart)+(clock(t.moreStart)<start?1440:0);
      list.push([a,a+Math.round(t.moreHours*60)]);
    }
    return list;
  }
  function mark(c,prev,x){
    const original=prev&&(type(c,prev.t).hours?prev:prev.under);
    return {...x,...(original&&marker(type(c,x.t))?{under:{...original,note:''}}:{})};
  }
  function dayControls(c,t){
    const under=t.under&&{...type(c,t.under.t),...t.under};
    return '<div id="underInfo">'+(under?row('restoreDay','Restabilește tura de '+under.label.toLowerCase(),num(shiftDuration(under))+' ore păstrate în plan','undo'):'')+'</div>'+
      '<details class="fold" id="dayPlus" '+(t.extra||t.moreHours||t.credit!=null||t.override!=null?'open':'')+'><summary>Interval suplimentar și ore de calcul</summary><div class="fields">'+
      '<div id="secondTime">'+group(input('moreStart','A doua intrare',t.moreStart||'','time'),input('moreHours','Durată · ore',t.moreHours||'','number','min="0.25" max="24" step="0.25"'))+
      '<small>De exemplu, pentru 08–12 și 16–20 introdu două intervale de câte 4 ore.</small></div>'+
      input('credit','Ore pentru marcajul de deasupra',t.credit??'','number','min="0" max="24" step=".25" placeholder="Automat"')+
      input('override','Ore pontate manual pentru zi',t.override??'','number','min="0" max="24" step=".25" placeholder="După program"')+
      input('extra','Corecție la orele pontate',t.extra||'','number','min="-24" max="24" step=".25" placeholder="0"')+
      '<small>Corecția schimbă pontajul. Orele de noapte și SDSL se calculează numai din intervalele orare.</small></div></details>';
  }
  function validSegments(t){
    const a=segments(t);
    return !a.length||(a.every(([x,y])=>x>=0&&y>x&&y<=2880)&&(!a[1]||a[0][1]<=a[1][0])&&shiftDuration(t)<=24);
  }
  function calculate(c,month,s,prev,p=profile(c)){
    const [y,m]=month.split('-').map(Number);
    let work=0,legalN=0,week=0,lw=0,extra=0,credited=0;
    const days=s.points.map(({h,d})=>{
      const wk=weekend(d),le=!!holiday(d),t=entry(c,d);
      if(wk)week++;if(le)legalN++;if(le&&!wk)lw++;if(!wk&&!le)work++;
      const stack=[...(t.under?[{...type(c,t.under.t),...t.under}]:[]),t].filter(v=>v.id);
      const list=stack.map(v=>{
        const isLeave=v.kind==='leave';
        const hours=v.credit??(v.hours?shiftDuration(v):isLeave?(v.id==='CFP'?0:v.allowance??c.hours):v.allowance??c.dayH??profession(c).dayH??12);
        return {...v,role:role(v),code:v.code||v.id,calc:v.calc||(c.allLeave?'all':'work'),hours};
      });
      const top=list.at(-1),bonus=Number(t.extra)||0;
      const leave=top&&E.roleEffect(p,top.role)==='leave'&&(!wk&&!le||top.calc==='all')?top.hours:0;
      const manual=t.override!=null;
      const previous=entry(c,add(d,-1));
      const uncredited=previous.override==null?0:segments(previous).reduce((n,[x,y])=>n+Math.max(0,y-Math.max(x,1440))/60,0);
      const effectiveHours=E.round2(manual?t.override:(top&&E.roleEffect(p,top.role)==='leave'?leave:Math.max(0,h-uncredited))+bonus);
      credited+=effectiveHours;extra+=bonus;
      return {d:+d.slice(-2),weekend:wk,legal:le,types:list,shiftHours:t.credit==null?null:{[t.id]:t.credit},effectiveHours};
    });
    const builtins={Norma:c.norms[month]??work*c.hours,NORMA_AUTO:work*c.hours,NORMA_MANUALA:c.norms[month]??0,
      ZILE_LUNA:days.length,ZILE_LUCRATOARE:work,ZILE_NELUCRATOARE:days.length-work,ZILE_WEEKEND:week,ZILE_LEGALE_LV:lw,ZILE_LEGALE:legalN,
      RP:prev,ORE_PONTATE:E.round2(credited),ORE_EXTRA_ZILE:E.round2(extra),SDSL:E.round2(s.sdsl),SDSL_WEEKEND:E.round2(s.weekend),
      SDSL_LEGAL:E.round2(s.legal),ORE_NOAPTE:E.round2(s.night),DAY_H:c.dayH||profession(c).dayH||12,NIGHT_H:c.nightH||profession(c).nightH||12,AN:y,LUNA:m};
    const effective=c.norms[month]===0?{...p,formulas:p.formulas.map(f=>f.id==='Norma'?{...f,expr:'0'}:f)}:p;
    const result=E.compute({days,builtins,roleOf:role,typeHours:t=>t.hours},effective);
    return {...result,days,profile:p,month,carry:c.carry?.[month]?.v??result.bind.carryOut};
  }
  function ledger(c,month,s,p=profile(c)){
    const prevMonth=m=>add(m+'-01',-1).slice(0,7);
    const available=new Set(Object.keys(c.days).map(d=>d.slice(0,7)));
    const chain=[];let cursor=month,prev=0;
    while(true){
      if(c.opening?.[cursor]!=null){prev=c.opening[cursor];break;}
      cursor=prevMonth(cursor);
      if(c.carry?.[cursor]?.v!=null){prev=c.carry[cursor].v;break;}
      if(!available.has(cursor)||chain.length>=120)break;
      chain.unshift(cursor);
    }
    for(const prior of chain)prev=calculate(c,prior,stats(c,prior,false),prev,p).carry??0;
    return calculate(c,month,s,prev,p);
  }
  const table=()=>stats().ledger;
  const signed=x=>(x>0?'+':'')+num(x);
  const h=x=>Number.isFinite(x)?num(x)+' h':'—';
  const pair=(title,value)=>'<div class="amount"><span>'+esc(title)+'</span><b>'+esc(value)+'</b></div>';
  const checkbox=(key,label,value)=>'<label class="inline switch"><input type="checkbox" name="'+key+'" '+(value?'checked':'')+'>'+label+'</label>';
  function carry(){
    const c=cal(),m=ui.month,r=table();
    form('Reportul lunii',pair('Primit din luna trecută',h(r.vars.RP))+pair('Rezultat calculat',h(r.bind.carryOut))+
      input('opening','Intrare manuală · ore',c.opening?.[m]??'','number','step=".01" placeholder="Din luna precedentă"')+
      input('closing','Transmite lunii următoare · ore',c.carry?.[m]?.v??'','number','step=".01" placeholder="Calcul automat"')+
      group(input('day','Tură de zi · ore',r.vars.DAY_H,'number','min="1" max="24" step=".25" required'),input('night','Tură de noapte · ore',r.vars.NIGHT_H,'number','min="1" max="24" step=".25" required'))+
      '<p>Lasă reporturile goale pentru recalculare. Un report manual rămâne fix când schimbi alte luni.</p>','Aplică',v=>commit(()=>{
        c.opening??={};c.carry??={};c.dayH=+v.day;c.nightH=+v.night;
        if(v.opening==='')delete c.opening[m];else c.opening[m]=+v.opening;
        if(v.closing==='')delete c.carry[m];else c.carry[m]={manual:true,v:+v.closing};
      }));
  }
  function variants(){
    const r=table(),z=r.vars.DAY_H,n=r.vars.NIGHT_H;
    const base=r.bind.freeBase??0,prev=r.bind.freePrev??0,total=E.round2(base+prev);
    const d=modal('Ture libere și recuperări',pair('Orele lunii',h(base))+pair('Din report',h(prev))+
      select('first','Alocă întâi recuperările pe',[['Z','Ture de zi · '+z+' h'],['N','Ture de noapte · '+n+' h']],'Z')+
      '<p>Simulare din soldul disponibil. Alegerea fixează doar reportul, fără să modifice zilele din calendar.</p><div id="variants"></div>'+row('carry','Editează duratele sau reportul','','plan'));
    const control=$('select',d);
    (control.onchange=()=>{
      const rows=PTVariants.enumerateVariants(Math.min(744,Math.max(0,total)),z,n);
      $('#variants',d).innerHTML=total>744?lines('Verifică soldul de peste 744 ore.'):rows.map((x,i)=>{
        const v=PTVariants.splitVariant(x,base,prev,z,n,control.value);
        return row('settle:'+v.reportNext,x.z+' zi · '+x.n+' noapte',v.freeCount+' libere · '+v.recCount+' recuperări · rămân '+h(v.reportNext),i?'clock':'star');
      }).join('');
    })();
  }
  const lines=s=>'<p>'+esc(s)+'</p>';
  const reports={required:'Obligație',planned:'Planificate',worked:'Pontate',delta:'Sold curent',carryOut:'Report',freePrev:'Report disponibil',freeBase:'Bază pentru libere',overtime:'Suplimentare'};
  const formats=[['ore','Ore'],['ore+','Ore cu semn'],['zile','Zile'],['lei','Lei'],['proc','Procent'],['num','Număr']];
  function studio(){
    const c=cal(),m=ui.month,s=stats(c,m,false);
    const cfg=structuredClone(c.calc||{profiles:[profile(c)],activeId:'auto'});
    let tab='formulas',editing=-1;
    const p=()=>cfg.profiles.find(v=>v.id===cfg.activeId)||cfg.profiles[0];
    const d=modal('Studio de calcul','','wide studio'),host=$('.content',d);
    const run=()=>ledger(c,m,s,p());
    const tabs={formulas:'Formule',constants:'Constante',categories:'Categorii',roles:'Roluri',cards:'Afișare',bindings:'Rezultate'};
    const list=()=>tab==='bindings'?Object.entries(reports).map(([id,label])=>({id,label,expr:p().bindings[id]||''})):p()[tab];
    function paint(){
      const chosen=p(),r=run(),issues=E.validate(chosen),data=list();
      host.innerHTML='<div class="studioPick">'+select('profile','Metodă',cfg.profiles.map(x=>[x.id,clean(x.name)]),chosen.id)+ib('fork','plus','Adaugă metodă')+ib('saveRules','download','Exportă metoda')+ib('loadRules','open','Importă metoda')+'</div>'+
        '<div class="studioTotals">'+pair('Normă',h(r.vars.Norma))+pair('Sold',h(r.bind.delta))+pair('Report',h(r.bind.carryOut))+'</div>'+
        segment(Object.entries(tabs).map(([k,v])=>['modeLedger:'+k,v]),tab)+
        (issues.length?'<p class="danger">'+esc(issues[0].msg)+'</p>':'')+
        data.map((item,i)=>{
          const val=tab==='bindings'?r.bind[item.id]:tab==='cards'?r.cards[i]?.value:r.vars[item.id];
          return '<div class="ruleLine">'+row('rule:'+i,item.title||item.label,item.expr||item.desc||item.id,'edit')+
            '<output>'+esc(val!=null?E.fmt(val,item.format||'num'):'')+'</output></div>';
        }).join('')+
        '<div class="actions">'+(tab!=='bindings'?btn('rule:-1','Adaugă','plus'):'')+btn('sandbox','Testează expresie','pulse')+btn('applyStudio','Aplică în calendar','check','btn primary')+'</div>';
      const caption=document.createElement('b');
      caption.className='methodTitle';caption.textContent=clean(chosen.name);caption.setAttribute('aria-hidden','true');
      $('select',host).before(caption);
      $('select',host).onchange=e=>{cfg.activeId=e.target.value;paint();};
      const pressed=$('[aria-pressed=true]',host);if(pressed)pressed.parentElement.scrollLeft=Math.max(0,pressed.offsetLeft-155);
    }
    function rule(i){
      editing=i;
      const o=list()[i]||{},newItem=i<0;
      const titleKey=tab==='cards'?'title':'label';
      const editable=!o.builtin&&tab!=='bindings';
      let body=editable?input(titleKey,'Denumire',o[titleKey]||'','text','required maxlength="94"'):'';
      if(tab!=='cards'&&editable)body+=input('id','Identificator',o.id||'','text','required pattern="[A-Za-z_][A-Za-z0-9_]*" maxlength="60"');
      if(['cards','formulas','bindings'].includes(tab)){
        body+=input('expr','Expresie',o.expr||'','text','required maxlength="500"')+'<output class="number"></output><div class="tokens"></div>';
        if(tab!=='bindings')body+=select('format','Format',formats,o.format);
        if(tab==='cards')body+=checkbox('visible','Vizibil',o.visible!==false)+checkbox('mobile','Pe telefon',o.mobile!==false)+checkbox('desktop','Pe calculator',o.desktop!==false);
      }else if(tab==='constants')body+=input('value','Valoare',o.value??0,'number','step="any" required');
      else if(tab==='roles'&&editable)body+=select('effect','Efect',Object.entries(E.EFFECTS),o.effect);
      else if(tab==='roles')body+=lines(E.EFFECTS[o.effect]);
      else if(tab==='categories'){
        body+=select('hours','Ce adună',[['own','Durata proprie'],['under','Durata turei de dedesubt'],['count','Număr de zile'],['effective','Ore efective']],o.hours)+
          select('combine','În aceeași zi',[['last','Ultimul marcaj'],['all','Toate marcajele']],o.combine)+
          select('dayFilter','În ce zile',[['all','Toate'],['workdays','Lucrătoare'],['weekend','Weekend'],['legal','Sărbători legale'],['nonworking','Nelucrătoare']],o.dayFilter)+
          input('codes','Coduri separate prin virgulă',(o.codes||[]).join(', '))+input('buckets','Etichete de concediu',(o.buckets||[]).join(', '))+
          '<h3>Roluri incluse</h3>'+p().roles.map((t,j)=>checkbox('r'+j,esc(t.label),o.roles?.includes(t.id))).join('')+
          '<h3>Tipuri de tură</h3>'+types(c).map((t,j)=>checkbox('t'+j,esc(t.label),o.typeIds?.includes(t.id))).join('');
      }
      const usedRole=tab==='roles'&&!newItem&&(c.types.some(t=>t.role===o.id)||p().categories.some(t=>t.roles?.includes(o.id)));
      if(usedRole)body+='<p>Acest rol este folosit. Identificatorul și efectul se păstrează.</p>';
      if(!newItem&&tab!=='bindings')body+='<div class="actions">'+btn('upRule','Mai sus','back')+btn('downRule','Mai jos','next')+(editable&&!usedRole?btn('delRule','Elimină','','plain danger'):'')+'</div>';
      const panel=form(o.label||o.title||'Regulă nouă',body,'Păstrează în studio',v=>{
        const x={...o,...v};
        if(usedRole){x.id=o.id;x.effect=o.effect;}
        if(tab==='categories'){
          x.roles=p().roles.filter((_,j)=>v['r'+j]).map(t=>t.id);
          x.typeIds=types(c).filter((_,j)=>v['t'+j]).map(t=>t.id);
          for(const k of ['codes','buckets'])x[k]=v[k].split(',').map(s=>s.trim()).filter(Boolean);
          for(const k of Object.keys(x))if(/^[rt]\d+$/.test(k))delete x[k];
        }
        if(tab==='constants')x.value=+v.value;
        if(tab==='roles'&&p().roles.some((t,j)=>j!==i&&t.id===x.id))return toast('Acest rol există deja.');
        if(tab==='cards'){x.id=o.id||uid();for(const k of ['visible','mobile','desktop'])x[k]=!!v[k];}
        if(tab==='bindings')p().bindings[o.id]=v.expr;
        else if(newItem)p()[tab].push(x);else p()[tab][i]=x;
        close();paint();
      });
      if(usedRole)for(const el of $$('[name=id],[name=effect]',panel))el.disabled=true;
      const field=$('[name=expr]',panel);
      if(field){
        const vars=run().vars;
        $('.tokens',panel).innerHTML=Object.keys(vars).map(k=>'<button type="button" class="btn tiny" data-var="'+esc(k)+'">'+esc(k)+'</button>').join('');
        (field.oninput=()=>{try{$('output',panel).textContent=h(E.evaluate(field.value,vars));}catch{$('output',panel).textContent='Expresie incompletă';}})();
        $('.tokens',panel).onclick=e=>{if(e.target.dataset.var){field.setRangeText(e.target.dataset.var,field.selectionStart,field.selectionEnd,'end');field.focus();field.oninput();}};
      }
    }
    function shift(dir){
      const a=p()[tab],j=editing+dir;
      if(j>=0&&j<a.length)[a[editing],a[j]]=[a[j],a[editing]];
      close();paint();
    }
    Object.assign(actions,{
      modeLedger:k=>{tab=k;paint();},rule:i=>rule(+i),upRule:()=>shift(-1),downRule:()=>shift(1),
      delRule:()=>{p()[tab].splice(editing,1);close();paint();},
      fork:()=>form('Adaugă metodă',select('id','Pornire',[['clone','Copia metodei curente'],...options],'clone')+input('label','Numele metodei','','text','maxlength="60"'),'Adaugă',v=>{
        const next=v.id==='clone'?structuredClone(p()):E.newProfile(v.id);
        next.id=uid();next.name=v.label.trim()||(v.id==='clone'?'Copie · ':'')+clean(next.name);
        cfg.profiles.push(next);cfg.activeId=next.id;close();paint();
      },'center'),
      saveRules:()=>download('metoda-pontaj.json',JSON.stringify(p()),'application/json'),
      loadRules:()=>{
        const dlg=modal('Importă metoda','<input type="file" accept=".json">','center');
        $('input',dlg).onchange=async e=>{
          try{const file=e.target.files[0];if(!file||file.size>400000)throw Error();
            const p=JSON.parse(await file.text());checkProfile(p);p.id=uid();cfg.profiles.push(p);cfg.activeId=p.id;close();paint();
          }catch{toast('Fișierul nu conține o metodă validă.');}
        };
      },
      applyStudio:()=>{
        try{for(const t of cfg.profiles)checkProfile(t);const r=run();if(Object.keys(r.errors).length||r.cards.some(x=>x.error))throw Error();}
        catch{return toast('Corectează regulile marcate înainte de aplicare.');}
        commit(()=>{c.calc=cfg;const day=p().constants.find(x=>x.id==='ORE_ZI_NORMA');if(day?.value>0&&day.value<=24)c.hours=+day.value;},'Metodă aplicată');
      }
    });
    paint();
  }
  function checkProfile(p){
    for(const k of ['constants','formulas','roles','cards','categories'])if(!Array.isArray(p[k])||p[k].length>300||p[k].some(x=>!x||typeof x.id!=='string'))throw Error();
    if(typeof p.id!=='string'||!p.id||typeof p.name!=='string'||!p.name||!p.bindings||typeof p.bindings!=='object'||E.validate(p).length)throw Error();
    for(const cat of p.categories)for(const k of ['roles','typeIds','codes','buckets'])if(cat[k]!=null&&!Array.isArray(cat[k]))throw Error();
    for(const v of p.roles)if(!Object.hasOwn(E.EFFECTS,v.effect))throw Error();
  }


  function importConfig(c,old){
    const safeMonth=k=>/^\d{4}-(0[1-9]|1[012])$/.test(k);
    if(old.calc?.profiles?.length){
      if(old.calc.profiles.length>60)throw Error();
      old.calc.profiles.forEach(checkProfile);
      const active=old.calc.profiles.find(p=>p.id===old.calc.activeId)||old.calc.profiles[0];
      c.calc={profiles:old.calc.profiles,activeId:active.id};
    }
    for(const [k,v] of Object.entries(old.opening||{}))if(safeMonth(k)&&Number.isFinite(v))(c.opening??={})[k]=v;
    for(const [k,v] of Object.entries(old.carry||{}))if(safeMonth(k)&&Number.isFinite(v?.v)&&(v.manual||v.pinned))(c.carry??={})[k]={manual:true,v:v.v};
    for(const [k,v] of Object.entries(old.monthNormOverrides||{}))if(safeMonth(k)&&Number.isFinite(+v)&&+v>0)c.norms[k]=+v;
    if(['both','hours','next','none'].includes(old.panels))c.panels=old.panels;
    c.noSky=old.noSky===true;
    for(const k of ['day','night','off','leave','rec'])if(/^#[a-f0-9]{6}$/i.test(old.palette?.[k]))(c.palette??={})[k]=old.palette[k];
    for(const k of ['legal','religios','punte','vacanta'])if(typeof old.filters?.[k]==='boolean')(c.filters??={})[k]=old.filters[k];
    if(typeof old.alarm?.enabled==='boolean'&&Number.isFinite(old.alarm.lead))c.alarm={enabled:false,lead:old.alarm.lead};
    for(const k of ['payPerShift','doubleMultiplier','doubleAfter']){
      if(Number.isFinite(old[k])&&old[k]>=0)c[k]=old[k];
    }
    for(const k of ['dayH','nightH']){
      const n=+(old[k]??old[k+'ours']);if(n>=1&&n<=24)c[k]=n;
    }
  }
  function cleanDay(c,v,base=false){
    const t=type(c,v.t);
    if(!t.id||typeof v.t!=='string')throw Error();
    const day={t:v.t};
    const valid=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
    if(t.hours){
      if(v.hours!=null){
        if(!Number.isFinite(v.hours)||v.hours<=0||v.hours>24||!valid(v.start))throw Error();
        Object.assign(day,{hours:v.hours,start:v.start});
      }
      if(v.moreHours!=null){
        if(!valid(v.moreStart)||!Number.isFinite(v.moreHours)||v.moreHours<=0)throw Error();
        Object.assign(day,{moreStart:v.moreStart,moreHours:v.moreHours});
      }
      if(!validSegments({...t,...day}))throw Error();
    }else if(v.hours)throw Error();
    if(!base&&v.under&&marker(t)&&type(c,v.under.t).hours)day.under=cleanDay(c,v.under,true);
    if(Number.isFinite(v.override)&&v.override>=0&&v.override<=24)day.override=v.override;
    if(Number.isFinite(v.extra)&&Math.abs(v.extra)<=24)day.extra=v.extra;
    if(Number.isFinite(v.credit)&&v.credit>=0&&v.credit<=24)day.credit=v.credit;
    if(!base)day.note=String(v.note||'').slice(0,400);
    return day;
  }
  function legacyDay(c,old,key,val,seqCode){
    const det=old.dayDetails?.[key]||{},list=(Array.isArray(val)?val:[val]).filter(Boolean);
    let next,planned,cancel,leave;
    for(const id of list){
      const src=old.types?.find(x=>x.id===id);
      let t=seqCode(id,'');
      if(!type(c,t).id){
        if(!src||typeof id!=='string')throw Error();
        const kind=src.group==='leave'?'leave':src.role==='recup'?'rec':src.hours?(src.cls==='noapte'?'night':'day'):'off';
        t=/^[a-zA-Z0-9_-]+$/.test(t)?t:'import'+c.types.length;
        c.types.push({id:t,label:String(src.name||src.code||id).slice(0,18),kind,hours:['day','night'].includes(kind)?Number(src.hours):0,start:src.clock?.start||src.start||'07:00',role:src.role,code:src.code,calc:src.calc,allowance:+src.hours||0,balanceBucket:src.balanceBucket});
      }
      const kind=type(c,t),change=det.shiftHours?.[id];
      const [y,m,n]=key.split('-').map(Number),day=y+'-'+pad(m)+'-'+pad(n);
      if(kind.hours&&(src?.skipNonWorking??['B8','M7'].includes(t))&&(weekend(day)||holiday(day))){
        next={t:'L'};continue;
      }
      const data={t};
      if(kind.hours){
        data.start=src?.clock?.start||kind.start;data.hours=Number(change??src?.hours??kind.hours);
        if(data.hours===0){next={t:'L'};continue;}
        const ck=src?.clock,span=(a,b)=>((clock(b)-clock(a)+1440)%1440)/60;
        if(change==null&&ck?.split&&ck.start&&ck.end&&ck.start2&&ck.end2){
          data.hours=span(ck.start,ck.end);data.moreHours=span(ck.start2,ck.end2);data.moreStart=ck.start2;
        }
      }else if(change!=null)data.credit=+change;
      else if(kind.kind==='leave'&&src?.hours!=null)data.credit=+src.hours;
      else if(kind.kind==='rec'&&src?.balanceHours!=null)data.credit=+src.balanceHours;
      if(kind.kind==='leave')leave=data;
      else if(kind.kind==='rec')cancel=data;
      else if(kind.hours)planned=data;
      else next=data;
    }
    const over=leave||cancel;
    next=over?mark(c,planned,over):planned||next;
    const manual=det.hoursOverride!=null&&det.hoursOverride!=='';
    if(!next&&(old.blankDays?.[key]||det.note||det.extra||manual))next={t:'L'};
    if(!next)return;
    if(manual)next.override=+det.hoursOverride;
    next.note=det.note||'';next.extra=Number(det.extra)||0;
    const [y,m,d]=key.split('-').map(Number);
    c.days[y+'-'+pad(m)+'-'+pad(d)]=next;
  }
  function distribution(s){
    const m=ui.month,c=cal();
    const details=s.points.filter(x=>x.h&&(holiday(x.d)||weekend(x.d))).map(x=>
      row('day:'+x.d,title(fmt(x.d))+' · '+h(x.h),[holiday(x.d),F.intervals(c,x.d).map(([a,b])=>time(a)+'–'+(b===1440?'24:00':time(b))).join(', ')].filter(Boolean).join(' · '),'calendar')).join('');
    const cap=['pol','pol-8h','jand','isu','pfr','anp'].includes(c.profile)&&/^(2026|2027)/.test(m)&&s.norm>0;
    const share=cap?wrap(bar('SDSL · '+num(E.round2(s.sdsl/s.norm*100))+'% din normă',btn('shelf:work','Temei','books','btn tiny'))+
      '<div class="gauge"><i style="width:'+Math.min(100,s.sdsl/s.norm*100)+'%"></i><b></b></div>'+
      lines('Reper de planificare de 40% în profilul ales · '+h(s.norm*.4)+'. Verifică aplicabilitatea pentru funcția ta.')):'';
    return share+wrap(bar('Ore la sfârșit de săptămână și de sărbători',btn('sdslCsv','CSV','download','btn tiny'))+
      pair('Weekend',h(s.weekend))+pair('Sărbători legale',h(s.legal))+pair('Suprapunere',h(s.weekend+s.legal-s.sdsl))+pair('Total fără dubluri',h(s.sdsl))+(details||lines('Nicio tură în aceste zile.')));
  }
  function year(){
    const y=ui.month.slice(0,4);let planned=0,night=0,obligation=0;
    const months=F.months.map((label,i)=>{
      const m=y+'-'+pad(i+1),s=stats(cal(),m),r=s.ledger;
      planned+=s.hours;night+=s.night;obligation+=s.norm;
      return '<button class="yearRow" data-do="auditMonth:'+m+'"><span>'+label+'</span><span>'+h(s.hours)+'</span><span>'+h(s.norm)+'</span><span>'+h(r.carry)+'</span></button>';
    }).join('');
    return wrap(bar('Anul '+y)+pair('Normă anuală',h(obligation))+pair('În intervale',h(planned))+pair('Noapte',h(night))+
      '<div class="yearRow"><small>Lună</small><small>Ture</small><small>Normă</small><small>Report</small></div>'+months);
  }
  function statement(r){
    const visible=r.cards.filter(x=>x.visible!==false&&(innerWidth>680?x.desktop!==false:x.mobile!==false));
    return '<div class="duo">'+wrap(bar('Soldul lunii',btn('studio','Studio de calcul','plan','btn tiny'))+
      pair('Report primit',h(r.vars.RP))+
      Object.entries(reports).filter(([k])=>!['freePrev','freeBase','carryOut'].includes(k)).map(([k,label])=>pair(label,h(r.bind[k]))).join('')+
      '<div class="resultBand">'+pair('Transmis lunii viitoare',h(r.carry))+'</div>'+row('carry','Report și duratele turelor',cal().carry?.[ui.month]?'Report fixat manual':'Report automat','edit')+
      row('variants','Variante de libere și recuperări','','compare'))+
      wrap(bar('Cum s-a calculat',btn('ledgerPrint','Tipărește','print','btn tiny'))+(Object.keys(r.errors).length?lines('Formule de verificat · '+Object.keys(r.errors).join(', ')):'')+
      visible.map(x=>'<div class="metricRule"><span>'+esc(x.title)+'<small>'+esc(x.expr)+'</small></span><b>'+esc(x.error||E.fmt(x.value,x.format))+'</b></div>').join('')+
      row('formula','Testează o expresie','Calcul rapid, fără schimbarea metodei','pulse'))+'</div>';
  }
  const earlier=views.stats;
  let section='rhythm';
  views.stats=()=>{
    const tabs=nav();
    if(section==='rhythm')return earlier();
    return F.page('Analiză','Program și calcule pentru '+clean(profile(cal()).name),period())+tabs+
      (section==='ledger'?statement(table()):section==='year'?year():distribution(stats()));
  };
  Object.assign(actions,{studio,carry,variants,sandbox:actions.formula,
    report:k=>{section=k;goStats();},auditMonth:m=>{ui.month=m;section='ledger';render();scrollTo(0,0);},
    settle:v=>commit(()=>{(cal().carry??={})[ui.month]={manual:true,v:+v};},'Report fixat pentru această lună'),
    ledgerPrint:()=>{const r=table();printView('Sold · '+ui.month,'<h2>'+esc(clean(r.profile.name))+'</h2>'+r.formulas.map(x=>pair(x.label,h(x.value))+lines(x.expr)).join('')+pair('Report aplicat',h(r.carry)));},
    sdslCsv:()=>download('SDSL-'+ui.month+'.csv','\uFEFFData;Weekend;Sărbătoare;Ore\r\n'+stats().points.filter(x=>x.h&&(holiday(x.d)||weekend(x.d))).map(x=>[x.d,weekend(x.d)?'Da':'Nu',holiday(x.d)||'Nu',num(x.h)].join(';')).join('\r\n'),'text/csv')
  });
  function goStats(){if(ui.route==='stats'){render();scrollTo(0,0);}else F.go('stats');}
  const nav=()=>segment([['report:rhythm','Ritm'],['report:ledger','Sold'],['report:sdsl','SDSL'],['report:year','An']],section);
  F.ledger={nav,ledger,profile,mark,marker,segments,validSegments,dayControls,shiftDuration,legacyDay,cleanDay,importConfig,role};
})();
