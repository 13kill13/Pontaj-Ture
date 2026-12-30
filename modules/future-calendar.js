/* Calendar and shared interval arithmetic. Dates are local civil days. */
(() => {
  const F=window.Future;
  const {$,$$,esc,icon,btn,ib,row,input,select,date,add,pad,iso,today,fmt,title,months,uid,create,db,ui,cal,profile,views,actions,toast,save,commit,close,dismiss,modal,form,go,render,page}=F;
  const codes={
    Z:['Zi','07:00',12,'day'], N:['Noapte','19:00',12,'night'], L:['Liber','',0,'off'], CO:['Concediu','',0,'leave'], R:['Recuperare','',0,'rec'],
    M7:['Program 7h','08:00',7,'day'],B8:['Birou','08:00',8,'day'],S1:['Schimb 1','06:00',8,'day'],S2:['Schimb 2','14:00',8,'day'],S3:['Schimb 3','22:00',8,'night'],
    T24:['Gardă','08:00',24,'night'],CM:['Medical','',0,'leave'],COS:['CO supl.','',0,'leave'],CFP:['Fără plată','',0,'rec'],X:['Liber luat','',0,'rec'],CS:['Studii','',0,'leave'],P:['Pregătire','08:00',8,'day'],Cont:['Continuitate','07:00',12,'day'],Psih:['Psihologic','08:00',8,'day']
  };
  const glyph={day:'sun',night:'moon',off:'coffee',leave:'leave',rec:'undo',blank:'plus'};
  const types=c=>[...Object.entries(codes).map(([id,[label,start,hours,kind]])=>({id,label,start,hours,kind})),...c.types];
  function type(c,id){return types(c).find(t=>t.id===id)||{id:'',label:'',hours:0,start:'',kind:'blank'};}
  function entry(c,d){
    const value=c.days[d]||{};
    return {...type(c,value.t),...value};
  }
  const clock=t=>{const [h,m]=String(t||'00:00').split(':').map(Number);return h*60+m;};
  const time=n=>{n=Math.round(n+1440)%1440;return pad(Math.floor(n/60))+':'+pad(n%60);};
  const end=t=>time(t.moreHours?clock(t.moreStart)+60*t.moreHours:clock(t.start)+60*t.hours);
  const span=t=>t.hours?t.start+' – '+end(t)+(t.moreHours?' · 2 intervale':''):'';
  const num=n=>String(Math.round(n*100)/100).replace('.',',');
  const first=()=>ui.month+'-01';
  const last=()=>iso(new Date(+ui.month.slice(0,4),+ui.month.slice(5),0));
  const monthName=()=>months[Number(ui.month.slice(5))-1];
  const focusDay=()=>today().startsWith(ui.month)?today():first();
  function range(a,b,max=740){
    const days=[];for(let i=a;i<=b&&days.length<max;i=add(i,1))days.push(i);return days;
  }
  const weekend=s=>[0,6].includes(date(s).getDay());
  const legal=HOLIDAYS_DATA.legalRules;
  function holiday(s){
    const [y,m,d]=s.split('-').map(Number);
    const a=y%4,b=y%7,k=y%19,x=(19*k+15)%30,z=(2*a+4*b-x+34)%7;
    const easter=iso(new Date(y,2,22+x+z+Math.floor(y/100)-Math.floor(y/400)-2));
    return legal.fixed[m+'-'+d]||legal.movable[y]?.[y+'-'+m+'-'+d]||
      ({[add(easter,-2)]:'Vinerea Mare',[easter]:'Paștele',[add(easter,1)]:'A doua zi de Paște',[add(easter,49)]:'Rusaliile',[add(easter,50)]:'A doua zi de Rusalii'})[s]||'';
  }
  function intervals(c,d){
    return [-1,0].flatMap(offset=>F.ledger.segments(entry(c,add(d,offset))).map(([a,b])=>
      [Math.max(a+offset*1440,0),Math.min(1440,b+offset*1440)])).filter(([a,b])=>b>a).sort((a,b)=>a[0]-b[0]);
  }
  function stats(c=cal(),month=ui.month,compute=true){
    const data={hours:0,weekend:0,legal:0,night:0,days:0,off:0,leave:0,work:0,sdsl:0,points:[],norm:0,conflicts:0};
    for(const d of range(month+'-01',iso(new Date(+month.slice(0,4),+month.slice(5),0)))){
      const t=entry(c,d),le=!!holiday(d),wk=weekend(d);
      if(!wk&&!le)data.work++;
      if(t.kind==='off')data.off++;
      if(t.hours)data.days++;
      if(t.kind==='leave'&&(c.allLeave||(!wk&&!le)))data.leave++;
      let hi=0,minutes=0;
      for(let [a,b] of intervals(c,d)){
        if(a<hi)data.conflicts++;
        a=Math.max(hi,a);hi=Math.max(hi,b);
        if(b<=a)continue;
        minutes+=b-a;
        data.night+=(Math.max(0,Math.min(360,b)-a)+Math.max(0,b-Math.max(a,1320)))/60;
      }
      const h=minutes/60;
      data.hours+=h;if(wk)data.weekend+=h;if(le)data.legal+=h;if(wk||le)data.sdsl+=h;
      data.points.push({d,h,total:data.hours,kind:t.kind});
    }
    data.norm=c.norms[month]??data.work*c.hours;
    if(compute){
      data.ledger=F.ledger.ledger(c,month,data);
      data.norm=data.ledger.vars.Norma??data.norm;
    }
    return data;
  }
  function shift(n){
    const d=date(first());d.setMonth(d.getMonth()+Number(n)*(ui.view==='year'&&ui.route==='calendar'?12:1));
    if(d.getFullYear()<1901||d.getFullYear()>2099)return;
    ui.month=iso(d).slice(0,7);ui.selected='';render();
    $('.month-grid')?.animate?.([{opacity:.55,transform:'translateX('+Math.sign(n)*14+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:230});
  }
  function period(full=false){
    return '<div class="period"><button data-do="pickMonth" class="monthtitle">'+(full&&ui.view==='year'?'':monthName()+' ')+'<span>'+ui.month.slice(0,4)+'</span>'+icon('down',16)+'</button><div class="arrows">'+ib('shift:-1','back','Perioada anterioară')+ib('shift:1','next','Perioada următoare')+'</div>'+btn('today','Azi','','btn tiny')+'</div>';
  }
  function segment(options,current){return '<div class="seg">'+options.map(([a,l])=>'<button data-do="'+esc(a)+'" aria-pressed="'+(a.split(':').at(-1)===current)+'">'+esc(l)+'</button>').join('')+'</div>';}
  function nextShifts(c){
    let out=[];
    const now=new Date();
    for(let i=-1;i<368&&out.length<4;i++){
      const d=add(today(),i),original=entry(c,d);if(!original.hours)continue;
      for(const [a,b] of F.ledger.segments(original)){
      const t={...original,moreHours:0,start:time(a),hours:(b-a)/60};
      const at=new Date(add(d,Math.floor(a/1440))+'T'+t.start);
      const done=new Date(add(d,Math.floor(b/1440))+'T'+end(t));
      if(done>now)out.push({d,t,at,live:at<=now,done});
      }
    }
    return out;
  }
  function countdown(n){
    const m=Math.ceil(((n.live?n.done:n.at)-Date.now())/60000);
    return (n.live?'Se încheie în ':'Începe în ')+(m>=1440?Math.floor(m/1440)+' z ':'')+(m>=60?Math.floor(m%1440/60)+' h ':'')+(m%60)+' min';
  }
  function scene(){
    const n=nextShifts(cal())[0],night=!n||n.t.kind==='night';
    const day=n?.d===today()?'Azi':n?.d===add(today(),1)?'Mâine':n?title(fmt(n.d,{day:'numeric',month:'short'})):'';
    const label=n?(['N','Z'].includes(n.t.t)?'Tură de '+n.t.label.toLowerCase():n.t.label):'Program liber';
    return '<button class="scene" data-do="'+(n?'day:'+n.d:'go:plan')+'"><canvas aria-hidden="true" data-scene="'+(night?'night':'day')+'"></canvas><i class="meteor"></i><div class="scene-cap"><span><i></i>'+(n?.live?'În desfășurare':'Următoarea tură')+'</span>'+icon('open',18)+'</div><div class="scene-copy"><strong>'+esc(label)+'</strong><span>'+(n?day+'<em></em>'+span(n.t):'Generează programul')+'</span>'+(n?'<small id="countdown">'+icon('clock',14)+countdown(n)+'</small>':'')+'</div></button>';
  }
  function chart(s){
    const hi=Math.max(1,s.norm,s.hours),w=340,h=85;
    let path='M0 85';
    s.points.forEach((v,i)=>{path+='L'+((i+1)*w/s.points.length).toFixed(1)+' '+(h-v.total*h/hi).toFixed(1);});
    return '<svg class="linechart" viewBox="0 0 340 90" preserveAspectRatio="none" aria-label="Evoluția orelor planificate și norma lunară"><defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="currentColor" stop-opacity=".34"/><stop offset="1" stop-color="currentColor" stop-opacity=".01"/></linearGradient></defs><path d="'+path+'V85H0Z" fill="url(#wash)"/><path d="M0 85L340 '+(85-s.norm*85/hi)+'" stroke="var(--muted)" stroke-dasharray="4 5" opacity=".8"/><path d="'+path+'" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linejoin="round"/><circle cx="337" cy="'+(85-s.hours*85/hi)+'" r="4" fill="currentColor"/></svg>';
  }
  function overview(s){
    return '<section class="summary"><div class="between"><b>Ore planificate</b>'+ib('go:stats','open','Vezi analiza lunii')+'</div><div class="number">'+num(s.hours)+'<span> / '+num(s.norm)+' h</span></div>'+chart(s)+
      '<div class="sumrows">'+[['sun','Ture',s.days,'day'],['moon','Ore de noapte',num(s.night)+' h','night'],['calendar','SDSL',num(s.sdsl)+' h','rec']].map(([iconId,name,v,k])=>'<div class="metric" data-do="report:'+(k==='rec'?'sdsl':'rhythm')+'"><i class="'+k+'">'+icon(iconId,17)+'</i>'+name+'<b>'+v+'</b></div>').join('')+'</div></section>';
  }
  function grid(month=ui.month,small=false){
    const start=month+'-01',a=date(start),skip=(a.getDay()+6)%7,total=new Date(a.getFullYear(),a.getMonth()+1,0).getDate();
    const rows=Math.ceil((skip+total)/7),c=cal(),peer=db.calendars.find(x=>x.id===ui.compare);
    let html='<div class="'+(small?'mini-grid':'month-grid')+'" style="--weeks:'+rows+'">';
    for(const l of (small?'L M M J V S D':'Lun Mar Mie Joi Vin Sâm Dum').split(' '))html+='<span class="weekday">'+l+'</span>';
    for(let i=0;i<rows*7;i++){
      const d=add(start,i-skip),num=Number(d.slice(8)),muted=!d.startsWith(month),t=entry(c,d);
      if(small){html+='<span class="'+(muted?'':t.kind)+(d===today()?' current':'')+'">'+(muted?'':num)+'</span>';continue;}
      const text=F.occasion(d),tag=[t.note,text].filter(Boolean).join(' · '),other=peer&&entry(peer,d);
      const className=muted?'outer':t.kind+(d===today()?' current':'')+(ui.filter&&ui.filter!==t.kind?' dim':'');
      html+='<button type="button" class="cell '+className+'" data-do="day:'+d+'" aria-label="'+esc([fmt(d),t.label,span(t),tag].filter(Boolean).join(', '))+'" '+(tag?'title="'+esc(tag)+'"':'')+'>'+
        '<div class="date"><b>'+num+'</b>'+(tag&&!muted?'<i class="dot '+(t.note?'noted':'')+'"></i>':'')+
        (!muted&&t.hours?icon(glyph[t.kind],17):!muted&&['leave','rec'].includes(t.kind)?icon(glyph[t.kind],16):'')+'</div>'+
        (muted?'':'<div class="assignment"><strong><span>'+esc(t.label||'')+'</span><em>'+esc((t.label||'').length>6?(t.id.length<=4?t.id:t.label.slice(0,4)):t.label)+'</em></strong><small>'+(t.hours?span(t).replaceAll(' – ','–'):esc(t.note||''))+'</small></div>'+
          (other?'<small class="peer '+other.kind+'">'+esc(other.label||'—')+'</small>':''))+'</button>';
    }
    return html+'</div>';
  }
  views.calendar=()=>{
    const s=stats(),peer=db.calendars.find(x=>x.id===ui.compare);
    return '<div class="calendar-layout"><section class="calendar"><div class="cal-controls">'+period(true)+segment([['view:month','Lună'],['view:orbit','Orbită'],['view:year','An']],ui.view)+'</div>'+
      (ui.view==='year'?'<div class="annual">'+months.map((m,i)=>'<button data-do="month:'+pad(i+1)+'"><b>'+m+'</b>'+grid(ui.month.slice(0,5)+pad(i+1),true)+'</button>').join('')+'</div>':
        (ui.view==='orbit'?F.orbit(s,peer):grid())+'<div class="legend">'+[['day','Zi'],['night','Noapte'],['off','Liber'],['leave','Concediu'],['rec','Recuperare']].filter(([k])=>k!=='rec'||s.points.some(p=>p.kind===k)).map(([k,l])=>'<button class="'+k+'" data-do="filter:'+k+'" aria-pressed="'+(ui.filter===k)+'"><i></i>'+l+'</button>').join('')+
        (peer?btn('endCompare',peer.name,'close','plain compare'):btn('compare','Compară','compare','plain compare'))+'</div>')+
      '</section>'+(cal().panels==='none'?'':'<aside class="insights">'+(cal().panels==='hours'?'':scene())+(cal().panels==='next'?'':overview(s))+'</aside>')+'</div>';
  };
  // Drag edits an inclusive range. Touch keeps native scrolling, with date inputs as the equivalent.
  let drag;
  const clearDrag=()=>{drag=null;$$('.cell.marked').forEach(el=>el.classList.remove('marked'));};
  document.addEventListener('pointerdown',e=>{
    const cell=e.target.closest('.cell');
    if(!cell||e.pointerType!=='mouse'||e.button!==0||e.shiftKey)return;
    const start=cell.dataset.do.slice(4);
    drag={start,end:start};
  });
  document.addEventListener('pointerover',e=>{
    const cell=e.target.closest('.cell');
    if(!drag||!cell)return;
    const d=cell.dataset.do.slice(4);
    if(d===drag.end)return;
    drag.end=d;
    const [a,b]=[drag.start,drag.end].sort();
    for(const el of $$('.cell')){
      const day=el.dataset.do.slice(4);el.classList.toggle('marked',day>=a&&day<=b);
    }
  });
  document.addEventListener('pointerup',e=>{
    if(!drag)return;
    const {start,end}=drag;
    clearDrag();
    if(start===end||!e.target.closest('.cell'))return;
    ui.selected=start;
    editDay(...[start,end].sort());
  });
  addEventListener('blur',clearDrag);
  document.addEventListener('pointercancel',clearDrag);

  function editDay(a,b=a){
    const c=cal(),t=entry(c,a),dt=c.days[a],rangeMode=b!==a;
    const choices=types(c);
    const dlg=form(rangeMode?'Editează perioada':title(fmt(a)), '<div class="split">'+input('from','De la',a,'date','required')+input('to','Până la',b,'date','required')+'</div>'+
        '<div id="dayNote"></div><div class="choice">'+choices.map((item,i)=>'<label class="type '+item.kind+(i>=5?' extraType':'')+'"><input type="radio" name="t" value="'+esc(item.id)+'" '+(t.t===item.id||!t.t&&i===0?'checked':'')+'>'+icon(glyph[item.kind])+'<span>'+esc(item.label)+'</span></label>').join('')+'</div>'+
        '<button type="button" class="plain" id="moreTypes">Toate tipurile '+icon('down',15)+'</button>'+
        '<div class="split" id="timing">'+input('start','Începe la',t.start||'07:00','time','required')+input('hours','Durată în ore',t.hours||12,'number','min="0.25" max="24" step="0.25" required')+'</div><div class="readout"></div><div id="dayTrack"></div>'+
        F.ledger.dayControls(c,t)+'<label class="input"><span>Notă</span><textarea rows="3" name="note" maxlength="400" placeholder="Loc, echipă, schimb de tură…">'+esc(rangeMode?'':dt?.note)+'</textarea></label>'+
        '<button type="button" class="plain danger" id="clearDay">Șterge din calendar</button>',rangeMode?'Aplică perioadei':'Salvează',data=>apply(data,false));
    const q=s=>$(s,dlg),f=$('form',dlg).elements;
    function apply(val,remove){
      if(!val.from||!val.to||val.to<val.from||add(val.from,365)<val.to)return toast('Alege între 1 și 366 de zile.');
      const kind=type(c,val.t);
      if(kind.hours&&Boolean(val.moreStart)!==Boolean(val.moreHours))return toast('Completează și ora și durata celui de-al doilea interval.');
      const days=range(val.from,val.to);
      const updated={...c.days};
      for(const d of days){
        if(remove)delete updated[d];
        else {
          const next={t:val.t,note:(val.from!==val.to&&!val.note.trim())?updated[d]?.note||'':val.note.trim(),...(kind.hours?{start:val.start,hours:+val.hours}:{})};
          if(val.extra)next.extra=+val.extra;
          if(val.override)next.override=+val.override;
          if(val.credit)next.credit=+val.credit;
          if(val.moreHours){next.moreHours=+val.moreHours;next.moreStart=val.moreStart;}
          if(!F.ledger.validSegments(next))return toast('Intervalele trebuie să fie distincte, cu cel mult 24 de ore în total.');
          updated[d]=F.ledger.mark(c,updated[d],next);
        }
      }
      const conflicts=days.some(d=>[d,add(d,1)].some(k=>{
        const ints=intervals({...c,days:updated},k);return ints.some(([x],i)=>i&&ints[i-1][1]>x);
      }));
      if(conflicts&&!remove)return toast('Interval suprapus cu o tură vecină. Ajustează ora sau durata.');
      ui.month=val.from.slice(0,7);ui.selected=val.from;
      commit(()=>c.days=updated,remove?'Am eliberat perioada.':days.length===1?'Zi salvată':days.length+' zile actualizate');
    }
    function sync(change){
      const k=type(c,f.t.value);
      if(change){f.moreHours.value=f.moreStart.value=f.credit.value=f.override.value=f.extra.value='';}
      if(k.hours&&change){f.start.value=k.start;f.hours.value=k.hours;}
      q('#secondTime').hidden=f.moreStart.disabled=f.moreHours.disabled=!k.hours;
      f.credit.closest('label').hidden=f.credit.disabled=!F.ledger.marker(k);
      q('#underInfo').hidden=!F.ledger.marker(k);
      if(F.ledger.marker(k)&&t.hours)q('#underInfo').textContent='Se păstrează în plan · '+t.label+' · '+num(F.ledger.shiftDuration(t))+' h';
      q('#timing').hidden=!k.hours;f.start.disabled=f.hours.disabled=!k.hours;
      const chosen={start:f.start.value,hours:k.hours?+f.hours.value:0,moreStart:f.moreStart.value,moreHours:f.moreStart.value?+f.moreHours.value:0};
      const current=F.ledger.segments(chosen),mins=current.at(-1)?.[1];
      q('.readout').textContent=k.hours&&mins?num(F.ledger.shiftDuration(chosen))+' h · final la '+time(mins)+(mins>=1440?' în ziua următoare':''):'';
      const d=f.from.value;if(!d)return;
      const multi=f.to.value>d;
      q('#dayNote').textContent=multi?range(d,f.to.value,367).length+' zile · Lasă nota goală pentru a păstra notele fiecărei zile.':F.occasion(d);
      const blocks=[],info=[];
      const strip=(a,b,cls)=>'<i class="'+cls+'" style="left:'+a/14.4+'%;width:'+(b-a)/14.4+'%"></i>';
      for(const [a,b] of F.ledger.segments(entry(c,add(d,-1)))){
        if(b<=1440)continue;
        const x=Math.max(0,a-1440);
        blocks.push(strip(x,b-1440,'spill'));
        info.push('Din tura anterioară · '+time(x)+' – '+time(b));
      }
      for(const [a,b] of current){
        if(a<1440)blocks.push(strip(a,Math.min(1440,b),k.kind));
        if(b>1440)info.push('Mâine · '+time(Math.max(1440,a))+' – '+time(b));
      }
      q('#dayTrack').innerHTML=blocks.length?'<div class="dayTrack">'+blocks.join('')+'</div><div class="scale"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>'+
        info.map(x=>'<small>'+esc(x)+'</small>').join(''):'';
      q('#clearDay').textContent=multi?'Șterge perioada, inclusiv notele':'Șterge ziua, inclusiv nota';
    }
    actions.restoreDay=()=>{
      if(!dt?.under)return;
      const next={...dt.under,note:dt.note};
      const trial={...c,days:{...c.days,[a]:next}};
      if([a,add(a,1)].some(day=>intervals(trial,day).some(([x],i,arr)=>i&&arr[i-1][1]>x)))return toast('Tura s-ar suprapune peste una vecină.');
      commit(()=>c.days[a]=next,'Tură restabilită');
    };
    q('#moreTypes').onclick=()=>{
      const open=q('.choice').classList.toggle('all');
      q('#moreTypes').innerHTML=(open?'Mai puține tipuri':'Toate tipurile')+icon('down',15);
    };
    if(choices.findIndex(x=>x.id===t.t)>=5)q('.choice').classList.add('all');
    q('#clearDay').onclick=()=>apply(Object.fromEntries(new FormData(q('form'))),true);
    f.from.onchange=()=>{if((!rangeMode&&f.to.value===a)||f.to.value<f.from.value)f.to.value=f.from.value;sync(false);};
    q('form').oninput=e=>{
      if(e.target===f.to&&f.from.value!==f.to.value&&f.note.value===dt?.note)f.note.value='';
      sync(e.target.name==='t');
    };sync(false);
  }
  function calendarList(){
    const dlg=modal('Calendare','<div class="list">'+db.calendars.map(c=>row('use:'+c.id,c.name,c.demo?'Date de exemplu':Object.keys(c.days).length+' zile completate',c===cal()?'check':'calendar')).join('')+'</div>'+
      row('rename','Redenumește calendarul activ','','edit')+row('newcal','Calendar nou','','plus')+row('import','Importă din fișier sau QR','','open')+
      (db.calendars.length>1?btn('deletecal','Elimină calendarul activ','','plain danger'):''));
    return dlg;
  }
  Object.assign(actions,{
    shift,calendars:calendarList,
    day:d=>{if(ui.range&&ui.route==='calendar'){const [a,b]=[ui.range,d].sort();ui.range='';editDay(a,b);}else{ui.selected=d;editDay(d);}},
    leave:()=>{close();editDay(focusDay());$('dialog[open] [value="CO"]').click();},
    today:()=>{ui.month=today().slice(0,7);ui.view='month';ui.filter='';render();},
    pickMonth:()=>form('Alege luna',input('period','Lună',ui.month,'month','required min="1901-01" max="2099-12"'),'Deschide',f=>{ui.month=f.period;ui.view='month';close();render();},'center'),
    view:v=>{ui.view=v;render();},month:m=>{ui.month=ui.month.slice(0,5)+m;ui.view='month';render();},
    filter:k=>{ui.filter=k===ui.filter?'':k;render();},
    use:id=>{if(!db.calendars.some(c=>c.id===id))return;db.active=id;F.resetDomain?.();ui.compare='';ui.filter='';save();dismiss();render();},
    newcal:()=>form('Calendar nou',input('name','Denumire','','text','required maxlength="45"')+select('source','Conținut',[['empty','Pornește de la zero'],['copy','Copiază calendarul activ']],'empty'),'Creează',f=>{
      if(!f.name.trim())return;
      const c=f.source==='copy'?{...structuredClone(cal()),id:uid(),name:f.name.trim(),demo:false}:create(f.name.trim());
      c.profile=cal().profile;db.calendars.push(c);actions.use(c.id);
    },'center'),
    rename:()=>form('Redenumește',input('name','Denumire',cal().name,'text','required maxlength="45"'),'Salvează',f=>{if(f.name.trim()){dismiss();commit(()=>cal().name=f.name.trim());}},'center'),
    deletecal:()=>form('Elimini calendarul?', '<p>Se elimină „'+esc(cal().name)+'” de pe acest dispozitiv.</p>','Elimină',()=>{dismiss();commit(()=>{db.calendars=db.calendars.filter(x=>x.id!==cal().id);db.active=db.calendars[0].id;ui.compare='';},'Calendar eliminat');},'center'),
    options:()=>form('Normă și concediu',input('hours','Ore pe zi lucrătoare',cal().hours,'number','required min="1" max="24" step=".25"')+input('norm','Normă manuală · '+monthName(),cal().norms[ui.month]??'','number','min="0" max="744" step=".25" placeholder="Automat"')+input('quota','Buget anual de concediu',cal().quota,'number','required min="0" max="366"')+
      select('policy','Zile de concediu',[['work','Zile lucrătoare'],['all','Zile calendaristice']],cal().allLeave?'all':'work'),'Salvează',f=>{dismiss();commit(()=>{const c=cal();c.hours=+f.hours;const daily=F.ledger.profile(c).constants.find(v=>v.id==='ORE_ZI_NORMA');if(daily)daily.value=c.hours;c.quota=+f.quota;c.allLeave=f.policy==='all';if(f.norm==='')delete c.norms[ui.month];else c.norms[ui.month]=+f.norm;});}),
    types:()=>modal('Tipuri de tură',btn('newtype','Creează un tip','plus','btn primary')+types(cal()).map(t=>row('type:'+t.id,t.label,span(t)||'Fără ore planificate',glyph[t.kind])).join('')),
    newtype:()=>actions.type(''),
    type:id=>{
      const c=cal(),v=type(c,id),index=c.types.findIndex(x=>x.id===id);
      const used=id&&(Object.values(c.days).some(x=>x.t===id||x.under?.t===id)||c.patterns.some(p=>p.seq.includes(id))||
        c.calc?.profiles?.some(p=>p.categories.some(x=>x.typeIds?.includes(id))));
      const editing=index>=0&&!used;
      const kinds=[['day','Zi','work'],['night','Noapte','work'],['leave','Concediu','leave'],['off','Repaus','zero'],['rec','Liber sau recuperare','cancel']];
      const roles=F.ledger.profile(c).roles,kind0=v.kind==='blank'?'day':v.kind;
      const dlg=form(editing?'Modifică tipul':id?'Variantă nouă':'Tip nou',
        input('name','Nume',v.label,'text','required maxlength="18"')+
        select('kind','Categorie',kinds,kind0)+select('role','Rol în calcul',[],'')+
        '<div id="hoursType" class="split">'+input('start','Început',v.start||'07:00','time','required')+input('hours','Durată · ore',v.hours||8,'number','min=".25" max="24" step=".25" required')+'</div>'+
        '<div id="allowType" class="fields">'+input('allowance','Ore de referință',v.allowance??'','number','min="0" max="24" step=".25" placeholder="Automat"')+
        select('calc','Se pontează în',[['','După calendar'],['work','Zile lucrătoare'],['all','Toate zilele']],v.calc)+input('bucket','Etichetă de concediu',v.balanceBucket||'','text','maxlength="30"')+'</div>'+
        (id&&!editing?'<p>Păstrăm tipul '+(index<0?'standard':'folosit deja în calendar sau în calcule')+'. Noua variantă se salvează separat.</p>':'')+
        (editing?btn('deleteType:'+id,'Elimină tipul','close','plain danger'):''),
        editing?'Salvează':'Adaugă',f=>{
          const name=f.name.trim();
          if(!name||types(c).some(t=>(!editing||t.id!==id)&&F.fold(t.label)===F.fold(name)))return toast('Alege un nume distinct.');
          const work=['day','night'].includes(f.kind),leave=f.kind==='leave';
          const item={id:editing?id:uid(),label:name,role:f.role,kind:f.kind,start:work?f.start:'',hours:work?+f.hours:0};
          if(!work&&f.kind!=='off'&&f.allowance!=='')item.allowance=+f.allowance;
          if(leave){item.balanceBucket=f.bucket.trim();item.calc=f.calc;}
          commit(()=>{if(editing)c.types[index]=item;else c.types.push(item);});
        });
      const el=$('form',dlg).elements;
      (el.kind.onchange=()=>{
        const effect=kinds.find(x=>x[0]===el.kind.value)[2],list=roles.filter(r=>r.effect===effect);
        el.role.innerHTML=list.map(t=>'<option value="'+esc(t.id)+'">'+esc(t.label)+'</option>').join('');
        const value=F.ledger.role(el.kind.value===kind0?v:{kind:el.kind.value});
        if(list.some(x=>x.id===value))el.role.value=value;
        else if(effect==='cancel'&&list.some(x=>x.id==='recup'))el.role.value='recup';
        $('#hoursType',dlg).hidden=effect!=='work';
        $('#allowType',dlg).hidden=!['leave','cancel'].includes(effect);
        for(const k of ['bucket','calc'])el[k].closest('label').hidden=effect!=='leave';
        for(const key of ['start','hours','bucket','calc','allowance'])el[key].disabled=!!el[key].closest('[hidden]');
      })();
    },
    deleteType:id=>{
      const c=cal(),v=c.types.find(t=>t.id===id);
      if(!v||Object.values(c.days).some(x=>x.t===id||x.under?.t===id)||c.patterns.some(p=>p.seq.includes(id)))return;
      commit(()=>{c.types=c.types.filter(t=>t!==v);},'Tip eliminat');
    },
    endCompare:()=>{ui.compare='';render();}
  });
  document.addEventListener('click',e=>{if(e.shiftKey&&e.target.closest('.cell')&&ui.selected)ui.range=ui.selected;},true);
  setInterval(()=>{
    const el=$('#countdown'),n=el&&nextShifts(cal())[0];
    if(!el)return;
    if(!n||$('.scene').dataset.do!=='day:'+n.d||el.textContent.includes('Începe')===n.live){
      const host=$('.scene');host.outerHTML=scene();
      const art=$('[data-scene]');drawHorizon(art,art.dataset.scene==='night');
    }else el.innerHTML=icon('clock',14)+countdown(n);
  },30000);
  Object.assign(F,{types,type,entry,clock,time,end,span,num,first,last,monthName,focusDay,range,weekend,holiday,intervals,stats,period,segment,grid,scene,glyph,nextShifts,countdown});
})();
