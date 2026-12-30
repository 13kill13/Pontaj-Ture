/* Orbit, sky, agenda and contextual commands. All graphics are drawn on device. */
(() => {
  'use strict';
  const F=window.Future;
  const {$,$$,cal,db,ui,type,types,esc,btn,ib,icon,row,select,input,form,modal,close,dismiss,actions,views,toast,commit,save,render,segment,wrap,bar,group,entry,stats,holiday,weekend,range,add,date,clock,time,num,title,fmt,pad,uid,printView,download,period,today,span,fold,go}=F;
  const tau=Math.PI*2;
  const rnd=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const polar=(ang,r)=>[320+Math.sin(ang)*r,320-Math.cos(ang)*r].map(x=>x.toFixed(2)).join(',');
  const arc=(from,to,r)=>'M'+polar(from,r)+'A'+r+' '+r+' 0 0 1 '+polar(to,r);
  function texture(){
    // Spherical coordinates and a warped latitude field give the planet its bands.
    const cv=document.createElement('canvas'),n=480;
    cv.width=cv.height=n;
    const c=cv.getContext('2d'),im=c.createImageData(n,n),r=rnd(2432);
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const x=j*2/n-1,y=i*2/n-1,q=1-x*x-y*y;
      if(q<0)continue;
      const z=Math.sqrt(q),light=Math.max(0,-.55*x-.85*y+.18*z);
      const lat=Math.asin(y*.91+x*.3)+.12*Math.sin(4*x-3*y)+.026*Math.cos(14*x+y*8);
      const u=lat*28+Math.sin(8*x+lat*3)+.32*Math.cos(13*x-lat*9);
      const band=.1*Math.sin(u)+.045*Math.sin(u*2.7)+.035*Math.sin(u*5.7)+.02*Math.cos(u*11)+.04*r();
      const f=light*(.77+band),rim=Math.pow(1-z,3)*(.5+light);
      im.data.set([Math.min(255,13+f*128+rim*120),Math.min(255,15+f*135+rim*152),Math.min(255,45+f*241+rim*220),255],(i*n+j)*4);
    }
    c.putImageData(im,0,0);return cv.toDataURL();
  }
  let planet;
  function sky(){
    let seed=rnd(12771),dots='';
    const points=[];
    for(let i=0;i<470;i++){
      const x=seed()*1520,y=seed()*840,r=seed()**4*1.12+.32;
      dots+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(1)+'" opacity="'+(.15+.73*seed()).toFixed(2)+'"/>';
      if(r>1.17)points.push([x,y]);
    }
    for(const [x,y] of points){
      const next=points.find(([a,b])=>a>x&&Math.hypot(a-x,b-y)<144);
      if(next)dots+='<path d="M'+x+' '+y+' L'+next.join(' ')+'" stroke="currentColor" opacity=".23" stroke-width=".8"/>';
    }
    $('#stage').insertAdjacentHTML('afterbegin','<div class="cosmos" aria-hidden="true"><svg viewBox="0 0 1520 840" preserveAspectRatio="xMidYMin slice" fill="currentColor">'+dots+'</svg></div>');
    $('#stage').addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const box=e.target.closest('.cell,.panel,.summary');
      if(!box)return;
      const r=box.getBoundingClientRect();box.style.setProperty('--mx',Math.round(e.clientX-r.left)+'px');box.style.setProperty('--my',Math.round(e.clientY-r.top)+'px');
    });
  }
  function orbit(s,peer){
    const c=cal(),n=s.points.length;
    const parts=s.points.map(({d,kind,h},i)=>{
      const a=i*tau/n,w=tau/n*.4,v=entry(c,d),pt=polar(a,285).split(',');
      const r=191+Math.min(65,h*3.1),node=polar(a,r).split(',');
      const overlay=peer?'<path class="'+entry(peer,d).kind+'" d="'+arc(a-w,a+w,258)+'" stroke="var(--color)" stroke-width="5"/>':'';
      return '<g data-orbit-day="'+d+'" class="satellite '+kind+(ui.filter&&kind!==ui.filter?' dim':'')+'">'+
        '<path d="'+arc(a-w,a+w,239)+'" class="unit"/>'+overlay+
        '<path d="M'+polar(a,179)+' L'+polar(a,r)+'" class="spoke"/>'+
        '<circle cx="'+node[0]+'" cy="'+node[1]+'" r="'+(h?5:3)+'" class="bead"/>'+
        '<text x="'+pt[0]+'" y="'+pt[1]+'" dy="6">'+(i+1)+'</text>'+
        (d===today()?'<path d="'+arc(a-w*.25,a+w*.25,309)+'" stroke="var(--a)" stroke-width="4"/>':'')+
        '<path d="'+arc(a-w*1.25,a+w*1.25,243)+'" class="hit"/></g>';
    }).join('');
    planet??=texture();
    return '<div class="orrery"><div class="dial" tabindex="0" role="slider" aria-label="Ziua din lună" aria-valuemin="1" aria-valuemax="'+n+'">'+
      '<svg viewBox="0 0 640 640" fill="none" aria-hidden="true"><g class="ring"><circle r="311" cx="320" cy="320" stroke-dasharray="2 6"/><circle r="205" cx="320" cy="320"/><circle r="171" cx="320" cy="320" stroke-dasharray="1 9"/></g>'+
      '<g id="orbitFocus"><path d="M320 151V59" stroke="var(--a)" stroke-dasharray="3 5"/><circle cx="320" cy="35" r="20" fill="var(--a)"/></g>'+parts+'</svg>'+
      '<div class="world"><img src="'+planet+'" alt=""><div id="orbDay" aria-live="polite"></div></div></div>'+
      '<div class="orbitCaption">'+ib('turnDay:-1','back','Ziua anterioară')+'<button id="orbEdit" class="btn">'+icon('edit')+' Modifică ziua</button>'+ib('turnDay:1','next','Ziua următoare')+'</div></div>';
  }
  function wireOrbit(){
    const dial=$('.dial'),days=$$('.satellite',dial);
    let at=Math.max(0,days.findIndex(el=>el.dataset.orbitDay===(ui.selected?.startsWith(ui.month)?ui.selected:today())));
    function choose(i){
      at=(i+days.length)%days.length;
      const el=days[at],d=el.dataset.orbitDay,t=entry(cal(),d);
      ui.selected=d;
      for(const day of days)day.classList.toggle('picked',day===el);
      $('#orbitFocus').setAttribute('transform','rotate('+(at/days.length*360)+' 320 320)');
      const label=title(fmt(d,{weekday:'short',day:'numeric',month:'short'}));
      dial.setAttribute('aria-valuenow',at+1);
      dial.setAttribute('aria-valuetext',label+' · '+(t.label||'Necompletat'));
      $('#orbDay').innerHTML='<small>'+esc(label)+'</small><strong>'+esc(t.label||'Fără tură')+'</strong><span>'+esc(span(t)||holiday(d)||t.note||'Disponibil')+'</span>';
      $('#orbEdit').dataset.do='day:'+d;
    }
    let dragging=false;
    const point=e=>{
      const r=dial.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
      if(Math.hypot(x,y)<r.width*.23)return;
      choose(Math.round(Math.atan2(x,-y)*days.length/tau));
    };
    dial.onpointerdown=e=>{
      if(e.target.closest('.world'))return;
      dragging=true;dial.setPointerCapture(e.pointerId);point(e);
    };
    dial.onpointermove=e=>{if(dragging)point(e);};
    dial.onpointerup=dial.onpointercancel=()=>dragging=false;
    $('.world').onclick=()=>actions.day(ui.selected);
    dial.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();return actions.day(ui.selected);}
      if(e.key.startsWith('Arrow')){e.preventDefault();choose(at+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1));}
    };
    actions.turnDay=dir=>choose(at+Number(dir));choose(at);
  }
  function wireChart(){
    const chart=$('.linechart');if(!chart)return;
    const s=stats(),points=s.points,n=points.length;
    const info=document.createElement('div');info.className='chartHint';chart.parentElement.append(info);
    chart.style.cursor='crosshair';
    const index=e=>{const box=chart.getBoundingClientRect();return Math.max(0,Math.min(n-1,Math.floor((e.clientX-box.left)*n/box.width)));};
    chart.onpointermove=e=>{
      const p=points[index(e)];info.textContent=title(fmt(p.d,{day:'numeric',month:'short'}))+' · '+num(p.total)+' h acumulate';
      info.classList.add('on');
    };
    chart.onpointerleave=()=>info.classList.remove('on');
    chart.onclick=e=>actions.day(points[index(e)].d);
  }
  const taskList=()=>Object.entries(cal().days).filter(([,v])=>v.note).sort(([a],[b])=>a.localeCompare(b));
  function logbook(){
    const d=modal('Agenda mea','<input type="search" aria-label="Caută în note" placeholder="O dată, un loc sau o notă…"><div id="tasks"></div>');
    const q=$('input',d);
    (q.oninput=()=>{
      const list=taskList().filter(([day,t])=>fold(day+' '+t.note).includes(fold(q.value)));
      $('#tasks',d).innerHTML=list.map(([day,t])=>row('day:'+day,title(fmt(day,{dateStyle:'long'})),t.note,'edit')).join('')||'<p>Nu am găsit notițe. Adaugă una pe orice zi.</p>';
    })();
  }
  const sent=new Set();
  function checkAlerts(){
    if(!cal().alarm?.enabled)return;
    for(const n of F.nextShifts(cal())){
      const minutes=Math.ceil((n.at-Date.now())/60000),id=cal().id+':'+n.d+n.t.start;
      if(minutes<0||minutes>cal().alarm.lead||sent.has(id))continue;
      sent.add(id);const text=n.t.label+' · '+n.t.start+' · '+title(fmt(n.d));
      toast(text);
      if(window.Notification?.permission==='granted'&&cal().alarm.push){
        if(navigator.serviceWorker?.controller)navigator.serviceWorker.controller.postMessage({type:'notify',title:'Pontaj Ture',options:{body:text,tag:id}});
        else try{new Notification('Pontaj Ture',{body:text,tag:id});}catch{}
      }
    }
  }
  function reminders(){
    const prev=cal().alarm||{};
    form('Mementouri',select('lead','Avertizare înainte de tură',[[0,'Oprită'],[15,'15 minute'],[30,'30 de minute'],[60,'O oră'],[120,'2 ore'],[240,'4 ore']],prev.enabled?prev.lead:0)+
      '<label class="inline"><input name="push" type="checkbox" '+(prev.push?'checked':'')+'> Arată și în sistem</label><p>Verificarea are loc cât timp aplicația este deschisă și activă. Pentru alarme independente de browser, exportă în calendarul telefonului.</p>'+btn('ics','Export cu alarmă','calendar'),'Salvează',async v=>{
      const push=!!(v.push&&+v.lead&&window.Notification&&await Notification.requestPermission()==='granted');
      commit(()=>cal().alarm={enabled:+v.lead>0,lead:+v.lead,push},v.push&&!push&&+v.lead?'Notificările de sistem nu sunt permise. Alerta rămâne în aplicație.':'Mementouri actualizate');checkAlerts();
    });
  }
  function alerts(){
    modal('Urmează',F.nextShifts(cal()).map(n=>row('day:'+n.d,n.t.label+' · '+title(fmt(n.d)),span(n.t)+' · '+F.countdown(n),F.glyph[n.t.kind])).join('')+
      row('reminders','Mementouri',cal().alarm?.enabled?'Cu '+cal().alarm.lead+' minute înainte':'Oprite','bell')+
      row('logbook','Note din calendar',taskList().length+' zile cu notițe','edit'));
  }
  F.searchExtras=q=>taskList().filter(([d,t])=>fold(d+' '+t.note).includes(q)).slice(0,4).map(([d,t])=>row('day:'+d,title(fmt(d)),t.note,'edit')).join('');
  F.orbit=orbit;
  F.decorate=()=>{
    if(!$('.cosmos'))sky();
    if($('.dial'))wireOrbit();
    wireChart();
    for(const x of $$('.metric[data-do]')){
      x.tabIndex=0;x.setAttribute('role','button');x.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();x.click();}};
    }
    const add=$('#bar .add');
    if(ui.route==='field'){add.dataset.do='fieldPlus';add.innerHTML=icon('plus')+'Acțiuni';add.title='Instrumente operative';add.setAttribute('aria-label',add.title);}
  };
  Object.assign(actions,{alerts,reminders,logbook,orbit:()=>{ui.view='orbit';go('calendar');},
    fieldPlus:()=>modal('Instrumente operative',row('newFile','PV nou','Pornește dintr-o fișă','doc')+row('op:pv','Documente în lucru','','layers')+row('op:scan','Scanează un document','MRZ, CNP și VIN','scan')+row('sis','SIS / SINS','','pulse'),'center')});
  setInterval(checkAlerts,30000);
})();
