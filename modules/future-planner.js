/* Range planning, local transfers, reports and documents. */
(() => {
  const F=window.Future;
  const {$,$$,esc,fold,icon,btn,ib,row,input,select,date,add,pad,iso,today,fmt,title,months,uid,create,db,ui,cal,profile,views,actions,toast,save,commit,close,dismiss,modal,form,download,go,render,page,types,type,entry,clock,time,end,span,num,first,last,monthName,focusDay,range,weekend,holiday,intervals,stats,period,segment,grid,glyph}=F;
  const group=(a,b)=>'<div class="split">'+a+b+'</div>';
  const bar=(label,content='')=>'<div class="between"><h2>'+esc(label)+'</h2>'+content+'</div>';
  const name=()=>monthName()+' '+ui.month.slice(0,4);
  const titleRow=(label,description,img,action)=>row(action,label,description,img);
  const wrap=(inner,cls='')=>'<section class="panel '+cls+'">'+inner+'</section>';
  const items=()=>Object.entries(FCatalog.patterns).map(([k,v])=>[k,v.zile]).concat(cal().patterns.map(p=>[p.label,p.seq]));
  const seqCode=(t,k)=>['24/48','24/72'].includes(k)&&t==='Z'?'T24':t==='Z12'?'Z':t==='N12'?'N':t;
  function planner(){
    const choices=items().map(([k])=>[k,k]);
    const setup=select('pattern','Ciclu de lucru',choices,cal().pattern||profile().pattern)+
      group(input('start','Prima zi',first(),'date','required'),input('end','Ultima zi',last(),'date','required'))+
      select('offset','Pornește ciclul cu',[],0)+
      select('overwrite','Pentru zilele completate',[['keep','Păstrează ce am deja'],['replace','Înlocuiește doar turele, păstrează absențele'],['all','Înlocuiește întreaga perioadă']],cal().demo?'replace':'keep');
    return page('Planificare','Simulează o rotație înainte să o aplici.',btn('compare','Compară','compare'))+
      '<div class="duo">'+wrap('<form id="cycle" class="fields">'+bar('Generator',ib('pattern','plus','Ciclu personalizat'))+setup+
      '<div class="actions"><button class="btn primary">Aplică programul</button>'+btn('pattern','Ciclu nou','plus','plain')+'</div></form>')+
      '<div class="stack">'+wrap(bar('Previzualizare')+'<div id="preview"></div>','forecast')+
      wrap(row('types','Tipuri de tură','Definește propriile intervale','clock')+row('leave','Concediu și recuperare','Marchează o absență','leave')+row('options','Normă și buget de zile','Stabilește valorile de referință','plan'))+'</div></div>';
  }
  function cycle(form){
    const f=form.elements;
    function plan(){
      const k=f.pattern.value,seq=items().find(([id])=>id===k)[1].map(t=>seqCode(t,k));
      if(k!==form.dataset.pattern){
        form.dataset.pattern=k;
        f.offset.innerHTML=seq.map((id,i)=>'<option value="'+i+'">'+(i+1)+' · '+esc(type(cal(),id).label)+'</option>').join('');
        if(seq.length===7||seq.length===21)f.offset.value=String((date(f.start.value).getDay()+6)%7);
      }
      const start=f.start.value,end=f.end.value;
      if(!start||!end||start>end||add(start,365)<end){$('#preview').innerHTML='<p>Alege cel mult 366 de zile consecutive.</p>';return;}
      const c=cal(),out={},days=range(start,end),offset=+f.offset.value;
      let hours=0,work=0,rest=0;
      const cells=days.map((d,i)=>{
        const old=entry(c,d),found=!!c.days[d];
        const keep=found&&(f.overwrite.value==='keep'||(f.overwrite.value==='replace'&&['leave','rec'].includes(old.kind)));
        const t=keep?old:type(c,seq[(i+offset)%seq.length]);
        if(!keep)out[d]={t:t.id,note:old.note||''};
        hours+=t.hours;t.hours?work++:rest++;
        return '<span class="'+t.kind+(keep?' kept':'')+'" title="'+esc(fmt(d)+' · '+t.label+(keep?' · Păstrat':''))+'">'+Number(d.slice(8))+'<b>'+esc(t.label)+'</b></span>';
      });
      const test={...c,days:{...c.days,...out}};
      const collision=[...days,add(end,1)].find(d=>{const pair=intervals(test,d);return pair.length===2&&pair[0][1]>pair[1][0];});
      $('#preview').innerHTML='<div class="totals"><div><strong>'+num(hours)+'</strong>ore din ture</div><div><strong>'+work+'</strong>ture</div><div><strong>'+rest+'</strong>zile fără tură</div></div>'+
        '<div class="sequence">'+cells.join('')+'</div><p>'+(collision?'Suprapunere în '+fmt(collision)+'. Schimbă prima tură sau perioada.':Object.keys(out).length+' zile de actualizat · '+(days.length-Object.keys(out).length)+' păstrate')+'</p>';
      $('button.primary',form).disabled=!!collision||!Object.keys(out).length;
      if(!collision)return {out,start,k};
    }
    form.oninput=plan;form.onsubmit=e=>{
      e.preventDefault();const p=plan();if(!p)return;
      ui.month=p.start.slice(0,7);ui.view='month';ui.filter='';
      commit(()=>{Object.assign(cal().days,p.out);cal().pattern=p.k;},'Program aplicat');go('calendar');
    };plan();
  }
  function newPattern(){
    let list=[];
    const d=form('Ciclu personalizat',input('label','Nume','','text','required maxlength="28"')+
      '<p>Adaugă zilele în ordinea în care se repetă.</p><div class="actions">'+types(cal()).map(t=>btn('seq:'+t.id,t.label,glyph[t.kind],'btn tiny')).join('')+'</div><div id="cycleList"></div>'+btn('pop','Înapoi cu o zi','undo','plain'),'Salvează ciclul',v=>{
        if(!list.length||items().some(([k])=>k===v.label)||!v.label.trim())return toast('Adaugă zile și un nume distinct.');
        commit(()=>{cal().patterns.push({label:v.label,seq:list});cal().pattern=v.label;},'Ciclu salvat');
      });
    const draw=()=>$('#cycleList',d).textContent=list.map(id=>type(cal(),id).label).join(' → ');
    actions.seq=k=>{if(list.length<100)list.push(k);draw();};actions.pop=()=>{list.pop();draw();};
  }
  function windows(c,peer,from,to,min){
    const common=[];
    for(const d of range(first(),last())){
      if(!c.days[d]||!peer.days[d])continue;
      let a=from;
      // Use civil-day bounds, including any previous shift ending today.
      for(const [x,y] of [...intervals(c,d),...intervals(peer,d),[to,to]].sort((u,v)=>u[0]-v[0])){
        const b=Math.min(to,x);
        if(b-a>=min)common.push({d,a,b});
        a=Math.max(a,y);
        if(a>=to)break;
      }
    }
    return common;
  }
  F.windows=windows;
  function compare(){
    const c=cal(),others=db.calendars.filter(x=>x!==c);
    const dlg=modal('Compară calendare',select('id','Compară cu',others.map(x=>[x.id,x.name]),ui.compare)+
      '<div id="comparison"></div><div class="actions">'+btn('showQR','Oferă prin QR','grid')+btn('import','Importă un calendar','open')+'</div>');
    const sel=$('select',dlg);
    (sel.onchange=()=>{
      const peer=others.find(x=>x.id===sel.value);
      if(!peer){$('#comparison',dlg).innerHTML='<p>Adaugă sau importă încă un calendar pentru comparație.</p>';return;}
      const both=windows(c,peer,0,1440,1440).map(x=>x.d);
      const strips=[c,peer].map(x=>'<div class="strip"><b>'+esc(x.name)+'</b><div>'+range(first(),last()).map(d=>{
        const t=entry(x,d);
        return '<button data-do="day:'+d+'" class="'+t.kind+(both.includes(d)?' shared':'')+'" title="'+esc(fmt(d)+' · '+t.label)+'" aria-label="'+esc(fmt(d)+' · '+t.label)+'" '+(x===peer?'disabled':'')+'></button>';
      }).join('')+'</div></div>').join('');
      $('#comparison',dlg).innerHTML='<h3>'+name()+'</h3>'+strips+'<p>'+both.length+' zile întregi libere împreună.</p>'+btn('overlay:'+peer.id,'Suprapune în calendar','layers','btn primary')+
        '<section class="passage"><h3>Când avem timp amândoi?</h3>'+
        '<label class="inline">Cel puțin <output id="minTime"></output><input aria-label="Durată minimă în ore" id="hoursFree" type="range" min="1" max="12" value="3"></label>'+
        '<p>Între 08 și 22, doar în zilele completate în ambele calendare. Includem turele care încep cu o zi înainte.</p><div id="free"></div></section>';
      const slider=$('#hoursFree',dlg);
      (slider.oninput=()=>{
        $('#minTime',dlg).textContent=slider.value+' h';
        const free=windows(c,peer,480,1320,+slider.value*60);
        $('#free',dlg).innerHTML=free.map(({d,a,b})=>'<button class="slot" data-do="day:'+d+'"><b>'+esc(fmt(d,{weekday:'short',day:'numeric'}))+'</b><span><i style="left:'+(a-480)/8.4+'%;width:'+(b-a)/8.4+'%"></i></span>'+time(a)+' – '+time(b)+'</button>').join('')||'<p>Niciun interval comun. Încearcă altă durată sau importă un calendar completat.</p>';
      })();
    })();
  }

  function overview(){
    const s=stats(),balance=s.hours-s.norm,quota=cal().quota;
    const used=Object.entries(cal().days).filter(([d,t])=>d.startsWith(ui.month.slice(0,4))&&t.t==='CO'&&(cal().allLeave||!weekend(d)&&!holiday(d))).length;
    const max=Math.max(8,...s.points.map(p=>p.h));
    return page('Analiză','Orele care trec de miezul nopții sunt împărțite între zile.',period())+
      wrap(bar('Ritmul lunii',btn('options','Ajustează norma','plan','btn tiny'))+
      '<div class="totals"><div><strong>'+num(s.hours)+' h</strong>Planificate</div><div><strong>'+num(s.norm)+' h</strong>Normă</div><div><strong>'+(balance>0?'+':'')+num(balance)+' h</strong>Diferență</div></div>'+
      '<output id="chartHover" aria-live="polite">Alege o zi pentru a-i vedea intervalul.</output><div class="columns">'+s.points.map(({h,d,kind})=>'<button data-do="day:'+d+'" class="'+kind+'" title="'+esc(fmt(d)+' · '+num(h)+' h')+'"><i style="height:'+Math.max(1,h/max*100)+'%"></i><small>'+Number(d.slice(8))+'</small></button>').join('')+'</div>'+
      '<p>Deschide orice zi din grafic pentru a o corecta. Diferența față de normă nu stabilește automat orele de plătit.</p>','chartpanel')+
      '<div class="duo">'+wrap(bar('Distribuția orelor')+
        [['Noapte · 22–06',s.night,'night'],['Weekend',s.weekend,'day'],['Sărbători legale',s.legal,'leave'],['Sâmbete, duminici și sărbători',s.sdsl,'rec']].map(([l,v,k])=>'<div class="breakdown '+k+'"><div class="between"><span>'+l+'</span><b>'+num(v)+' h</b></div><div><i style="width:'+100*v/Math.max(1,s.hours)+'%"></i></div></div>').join('')+'<p>Intervalele se pot suprapune. În SDSL fiecare oră intră o singură dată.</p>')+
      wrap(bar('Concediu de odihnă')+'<div class="number">'+(quota-used)+'<span> din '+quota+' zile rămase</span></div><p>'+used+' zile marcate CO în '+ui.month.slice(0,4)+' · '+(cal().allLeave?'calendaristice':'lucrătoare')+'</p>'+
      row('request','Creează cerere','','doc')+row('formula','Studio de calcul','Testează o formulă cu datele lunii','stats')+row('go:salary','Estimează salariul','','wallet'))+'</div>';
  }
  function formula(){
    const s=stats(),v={Ore:s.hours,Norma:s.norm,Noapte:s.night,SDSL:s.sdsl,Ture:s.days,Weekend:s.weekend};
    const d=form('Studio de calcul',input('expr','Formulă',cal().formula||'Ore - Norma','text','required maxlength="240"')+
      '<div class="actions">'+Object.keys(v).map(k=>btn('insert:'+k,k,'','btn tiny')).join('')+'</div><p>Folosește +, −, *, / și paranteze. Variabilele se actualizează după calendar.</p><output class="number"></output>','Salvează formula',f=>{if(evaluate())commit(()=>cal().formula=f.expr);});
    const field=$('input',d);
    function evaluate(){
      try{
        const result=CalcEngine.evaluate(field.value,v);
        if(!Number.isFinite(result))throw Error();
        $('output',d).textContent=num(result);return true;
      }catch{$('output',d).textContent='Verifică expresia';return false;}
    }
    actions.insert=k=>{field.setRangeText(k,field.selectionStart,field.selectionEnd,'end');field.focus();evaluate();};
    field.oninput=evaluate;evaluate();
  }
  function salary(){
    const s=stats(),v=cal().salary;
    const n=(k,l,val)=>input(k,l,v[k]??val,'number','min="0" step=".01" required');
    const supplement=[['Noapte','noapte',25,s.night],['Extra','suplimentare plătite',75,0],['Weekend','weekend',0,s.weekend],['Legal','sărbători',0,s.legal]];
    return page('Salariu','Simulare orientativă după modelul de calcul existent pentru 2026.',period())+
      '<div class="duo"><form id="salary" class="panel fields">'+bar('Venit și sporuri')+
      group(n('brut','Brut de bază · lei',cal().demo?6500:0),input('norma','Normă · ore',s.norm,'number','min="0.25" step=".01" required'))+
      supplement.map(([id,label,pct,h])=>group(input('ore'+(id==='Legal'?'Legale':id),'Ore '+label,Math.round(h*100)/100,'number','min="0" max="744" step=".01" required'),n('p'+id,'Spor %',pct))).join('')+
      group(n('altele','Alte sporuri · lei',0),input('dep','Persoane în întreținere',v.dep??0,'number','min="0" max="100" step="1" required'))+
      '<label class="inline"><input name="sub26" type="checkbox" '+(v.sub26?'checked':'')+'> Sub 26 de ani</label><button class="btn primary">Salvează parametrii de bază</button></form>'+
      '<div class="stack">'+wrap('<div id="net"></div>','pay')+wrap('<h3>Ce intră în calcul</h3><p>Orele pornesc din calendar. Ajustează manual orele eligibile și procentele aplicabile. Nu include de două ori aceeași oră de weekend și sărbătoare. Se păstrează doar baza, procentele și deducerile.</p>'+row('go:stats','Vezi distribuția orelor','','stats')+row('shelf:work','Ghidul meseriei',profile().short,'books'))+'</div></div>';
  }
  function wireSalary(el){
    const data=()=>({...Object.fromEntries(Array.from(new FormData(el),([k,v])=>[k,Number(v)])),sub26:el.elements.sub26.checked});
    function paint(){
      if(!el.checkValidity()){$('#net').textContent='Verifică valorile introduse.';return;}
      const val=data();
      const p=SalaryCalc.compute({...val,y:Number(ui.month.slice(0,4)),m:Number(ui.month.slice(5))-1});
      const lei=v=>v.toLocaleString('ro',{maximumFractionDigits:2})+' lei';
      $('#net').innerHTML='<div class="eyebrow">NET ESTIMAT</div><div class="number">'+lei(p.net)+'</div>'+
        [['Sporuri și ore suplimentare',p.totalSporuri],['Brut total',p.brutTotal],['CAS',-p.cas],['CASS',-p.cass],['Deducere',p.deducere],['Impozit',-p.impozit]].map(([l,v])=>'<div class="between"><span>'+l+'</span><b>'+lei(v)+'</b></div>').join('')+
        (ui.month.startsWith('2026')?'':'<p>În afara anului 2026 această estimare nu reflectă neapărat regimul fiscal al lunii.</p>');
    }
    el.oninput=paint;paint();
    el.onsubmit=e=>{e.preventDefault();cal().salary=Object.fromEntries(Object.entries(data()).filter(([k])=>!k.startsWith('ore')&&k!=='norma'));if(save())toast('Parametri salvați în acest calendar.');};
  }
  const csvSafe=s=>'"'+String(s).replace(/^[\t\r\n =+@-]/,"'$&").replaceAll('"','""')+'"';
  const table=()=>range(first(),last()).map(d=>{
    const t=entry(cal(),d);return [d,t.label,t.start,t.hours?end(t):'',num(intervals(cal(),d).reduce((a,[x,y])=>a+(y-x)/60,0)),t.note||''];
  });
  const labels=['Data','Tură','Start','Final','Ore în zi','Observații'];
  function printView(title,content){
    modal(title,'<article class="paper">'+content+'</article>'+btn('print','Tipărește / PDF','print','btn primary'),'wide printable');
  }
  function docs(){
    return page('Documente','Generează din calendar sau mută o copie pe alt dispozitiv.',period())+
      '<div class="duo">'+wrap('<div class="sheet-art">'+icon('doc',46)+'<div><h2>Foaie de pontaj</h2><p>'+name()+' · '+num(stats().hours)+' ore</p></div></div>'+
      '<div class="actions">'+btn('sheet','Deschide pontajul','doc','btn primary')+btn('csv','CSV','download')+'</div>'+
      row('shelf:work','Ce legi se aplică orelor suplimentare?',profile().short,'books')+row('request','Cerere de concediu sau recuperare','Completează și tipărește','leave')+
      row('ics','Calendar pentru telefon','ICS cu sau fără memento','bell')+
      row('op:pv','Procese-verbale','Spațiu de exercițiu în Operativ','field'))+
      wrap(bar('Transfer local')+row('showQR','Trimite luna prin QR','Doar programul, fără notițe','grid')+row('compare','Compară cu un coleg','Suprapune calendarele','compare')+row('backup','Descarcă o copie','Toate calendarele, inclusiv notele · JSON','download')+row('import','Importă o copie','JSON sau imagine QR','open')+row('help','Instalare și pachet PC','','help'))+'</div>';
  }
  function request(){
    const d=form('Cerere',input('user','Nume și prenume',db.user,'text','required')+input('to','Către','','text','required')+
      select('kind','Solicitare',[['CO','Concediu de odihnă'],['R','Recuperare'],['CFP','Concediu fără plată']],'CO')+
      group(input('from','Început',focusDay(),'date','required'),input('until','Sfârșit',focusDay(),'date','required'))+
      '<label class="inline"><input type="checkbox" name="apply"> Marchează și în calendar. Înlocuiește zilele din interval.</label>','Pregătește cererea',v=>{
        if(v.from>v.until||add(v.from,365)<v.until)return toast('Verifică perioada.');
        const label=$('select',d).selectedOptions[0].textContent;
        dismiss();
        if(v.apply)commit(()=>range(v.from,v.until).forEach(s=>cal().days[s]={t:v.kind,note:cal().days[s]?.note||''}),'Cerere adăugată în calendar.');
        printView('Cerere','<h2>Către '+esc(v.to)+'</h2><h1>Cerere</h1><p>Subsemnatul/a '+esc(v.user)+', vă rog să îmi aprobați solicitarea de '+esc(label.toLowerCase())+' pentru perioada '+fmt(v.from,{dateStyle:'long'})+' – '+fmt(v.until,{dateStyle:'long'})+'.</p><p>Data '+fmt(today(),{dateStyle:'long'})+'</p><p>Semnătura __________________</p>');
      });
  }
  function ics(){
    form('Export calendar',select('alarm','Memento înainte de tură',[[0,'Fără memento'],[15,'15 minute'],[60,'O oră'],[120,'Două ore']],60),'Descarcă ICS',v=>{
      const list=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Pontaj Ture//RO'];
      const dt=(s,h)=>s.replaceAll('-','')+'T'+h.replace(':','')+'00';
      for(const d of range(first(),last())){
        const t=entry(cal(),d);if(!t.hours)continue;
        list.push('BEGIN:VEVENT','UID:'+cal().id+'-'+d+'@pontaj-ture','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+dt(d,t.start),'DTEND:'+dt(add(d,Math.floor((clock(t.start)+Math.round(t.hours*60))/1440)),end(t)),'SUMMARY:'+t.label.replace(/[\\,;]/g,'\\$&').replace(/[\r\n]/g,' '));
        if(+v.alarm)list.push('BEGIN:VALARM','TRIGGER:-PT'+v.alarm+'M','ACTION:DISPLAY','DESCRIPTION:Începe tura','END:VALARM');
        list.push('END:VEVENT');
      }
      if(list.length===3)return toast('Nu există ture în luna selectată.');
      download('Ture-'+ui.month+'.ics',[...list,'END:VCALENDAR',''].join('\r\n'),'text/calendar');close();
    },'center');
  }
  function qr(){
    const c=cal(),data=range(first(),last()).map(d=>{const t=entry(c,d);return t.t?[t.kind,t.start,t.hours]:null;});
    const code=qrcode(0,'M');code.addData(JSON.stringify({ptFuture:1,month:ui.month,days:data}));code.make();
    const d=modal('Distribuie programul','<p>'+name()+' · fără nume, note sau date operative.</p><div class="qr">'+code.createImgTag(5,20)+'</div><a class="btn" download="program.png">Salvează imaginea QR</a>','center');
    $('a',d).href=$('img',d).src;$('a',d).download='program-'+ui.month+'.gif';
  }
  function parseImport(data){
    const isQR=data?.ptFuture===1;
    const incoming=isQR?[{name:'Program QR',qr:data}]:data?.calendars||[data];
    if(!Array.isArray(incoming)||!incoming.length||incoming.length>50)throw Error();
    return incoming.map(old=>{
      const c=create(String(old.name||'Import').slice(0,45));
      if(isQR){
        if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(data.month)||!Array.isArray(data.days)||data.days.length>31)throw Error();
        data.days.forEach((v,i)=>{if(v)c.days[data.month+'-'+pad(i+1)]={t:({day:'Z',night:'N',leave:'CO',rec:'R',off:'L'})[v[0]],start:v[1],hours:v[2]};});
      }else if(old.assignments){
        for(const [key,val] of Object.entries(old.assignments)){
          const [y,m,d]=key.split('-').map(Number),id=Array.isArray(val)?val.at(-1):val;
          if(!id)continue;
          let t=seqCode(id,'');
          const src=old.types?.find(x=>x.id===id);
          const origin=type(c,t);
          if(!origin.id){
            if(!src||!/^[a-zA-Z0-9_-]+$/.test(t))throw Error();
            const kind=src.group==='leave'?'leave':src.role==='recup'?'rec':src.hours?(src.cls==='noapte'?'night':'day'):'off';
            c.types.push({id:t,label:String(src.name||src.code||id).slice(0,18),kind,hours:['day','night'].includes(kind)?Number(src.hours):0,start:src.clock?.start||src.start||'07:00'});
          }
          const timing=origin.hours&&src?{hours:Number(src.hours??origin.hours),start:src.clock?.start||origin.start}:{};
          c.days[y+'-'+pad(m)+'-'+pad(d)]={t,...timing,note:String(old.dayDetails?.[key]?.note||'')};
        }
      }else if(old.days){
        c.days=old.days;
        for(const t of old.types||[]){
          if(!/^[a-zA-Z0-9_-]+$/.test(t.id)||!Object.hasOwn(glyph,t.kind)||typeof t.label!=='string')throw Error();
          c.types.push({id:t.id,label:t.label.slice(0,18),start:t.start,hours:t.hours,kind:t.kind});
        }
        if(FCatalog.profiles.some(x=>x.id===old.profile))c.profile=old.profile;
        if(Number.isFinite(old.hours)&&old.hours>0&&old.hours<=24)c.hours=old.hours;
        if(Number.isFinite(old.quota))c.quota=old.quota;
        for(const [k,v] of Object.entries(old.norms||{}))if(/^\d{4}-\d\d$/.test(k)&&Number.isFinite(v))c.norms[k]=v;
        c.allLeave=!!old.allLeave;
        if(/^#[a-f0-9]{6}$/i.test(old.accent))c.accent=old.accent;
        if(typeof old.formula==='string')c.formula=old.formula.slice(0,240);
        for(const [k,v] of Object.entries(old.salary||{})){
          if(k==='sub26')c.salary.sub26=v===true;
          if(['brut','dep','pExtra','pLegal','pWeekend','pNoapte','altele'].includes(k)&&Number.isFinite(v))c.salary[k]=v;
        }
        for(const item of old.patterns||[]){
          if(typeof item.label!=='string'||!item.label.trim()||!Array.isArray(item.seq)||!item.seq.length||item.seq.length>100||!item.seq.every(t=>type(c,t).id))throw Error();
          c.patterns.push({label:item.label.slice(0,28),seq:item.seq});
        }
        if(typeof old.pattern==='string')c.pattern=old.pattern.slice(0,28);
      }else throw Error();
      const valid=t=>Number.isFinite(t.hours)&&t.hours>=0&&t.hours<=24&&(!t.hours||/^([01]\d|2[0-3]):[0-5]\d$/.test(t.start));
      if(!c.types.every(valid))throw Error();
      for(const [d,t] of Object.entries(c.days)){
        if(!/^\d{4}-\d\d-\d\d$/.test(d)||iso(date(d))!==d||!type(c,t.t).id||!valid(entry(c,d)))throw Error();
        c.days[d]={t:t.t,note:String(t.note||'').slice(0,400),...(t.hours!=null?{hours:t.hours,start:t.start}:{})};
      }
      return c;
    });
  }
  function importFile(){
    const dlg=modal('Import local','<p>Adaugă calendare noi fără să le suprascrii pe cele existente. Pentru formatul anterior se preia ultima tură din fiecare zi. Verifică separat orele personalizate.</p><input type="file" accept=".json,image/*"><p role="status"></p>','center');
    $('input',dlg).onchange=async e=>{
      const file=e.target.files[0];if(!file)return;
      try{
        if(file.size>15000000)throw Error();
        let data;
        if(file.type.startsWith('image/')){
          const image=await createImageBitmap(file),can=document.createElement('canvas');
          can.width=image.width;can.height=image.height;
          const ctx=can.getContext('2d');ctx.drawImage(image,0,0);
          data=JSON.parse(jsQR(ctx.getImageData(0,0,can.width,can.height).data,can.width,can.height).data);
        }else data=JSON.parse(await file.text());
        const list=parseImport(data);
        dismiss();commit(()=>{db.calendars.push(...list);db.active=list[0].id;ui.compare='';if(data.ptFuture)ui.month=data.month;},'Am adăugat '+list.length+' calendare.');go('calendar');
      }catch{$('[role=status]',dlg).textContent='Format nerecunoscut sau tip de tură incompatibil. Nu s-au importat date.';}
    };
  }
  Object.assign(actions,{
    pattern:newPattern,compare,formula,request,ics,showQR:qr,import:importFile,
    overlay:id=>{ui.compare=id;ui.view='month';go('calendar');},
    print:()=>window.print(),
    sheet:()=>printView('Pontaj lunar','<h2>'+esc(db.user||cal().name)+' · '+name()+'</h2><p>'+num(stats().hours)+' ore planificate</p><table>'+[labels,...table()].map(r=>'<tr>'+r.map(s=>'<td>'+esc(s)+'</td>').join('')+'</tr>').join('')+'</table>'),
    csv:()=>download('Pontaj-'+ui.month+'.csv','\uFEFF'+[labels,...table()].map(d=>d.map(csvSafe).join(';')).join('\r\n'),'text/csv'),
    backup:()=>download('Pontaj-Ture-'+today()+'.json',JSON.stringify({version:1,calendars:db.calendars}),'application/json')
  });
  Object.assign(views,{plan:planner,stats:overview,salary,docs});
  F.enhance=()=>{
    for(const b of $$('.columns button')){
      b.onpointerenter=b.onfocus=()=>{const t=entry(cal(),b.dataset.do.slice(4));$('#chartHover').textContent=title(b.title)+(t.label?' · '+t.label:'')+(t.hours?' · '+span(t):'');};
    }
    if($('#cycle'))cycle($('#cycle'));if($('#salary'))wireSalary($('#salary'));F.enhanceField?.();};
  Object.assign(F,{wrap,group,bar,printView,parseImport});
})();
