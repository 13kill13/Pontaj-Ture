/* Contextual tools for the active calendar. Works from file:// and offline. */
(() => {
  'use strict';
  const F=window.Future;
  const {$,$$,cal,db,ui,type,esc,btn,ib,icon,row,select,input,form,modal,close,dismiss,actions,toast,commit,save,render,segment,wrap,bar,group,entry,stats,holiday,weekend,range,add,date,clock,time,num,title,fmt,pad,uid,printView,download,period,today,span,fold,go,first,last,monthName}=F;
  const heading=()=>monthName()+' '+ui.month.slice(0,4);
  const pretty=d=>fmt(d,{day:'numeric',month:'short'});
  const year=()=>ui.month.slice(0,4);
  const iso=s=>s.split('-').map(x=>pad(+x)).join('-');
  const cats=HOLIDAYS_DATA.categories;
  function events(y){
    const from=y+'-01-01',to=y+'-12-31';
    const list=range(from,to).filter(holiday).map(d=>({from:d,to:d,name:holiday(d),cat:'legal'}));
    for(const [key,obj] of Object.entries(HOLIDAYS_DATA.days)){
      if(obj.cat!=='legal'&&key.startsWith(y+'-'))list.push({...obj,from:iso(key),to:iso(key)});
    }
    for(const r of HOLIDAYS_DATA.ranges){
      const a=iso(r.from),b=iso(r.to);
      if(a<=to&&b>=from)list.push({...r,from:a<from?from:a,to:b>to?to:b});
    }
    return list.sort((a,b)=>a.from.localeCompare(b.from));
  }
  let index;
  function occasion(d){
    if(index?.y!==d.slice(0,4))index={y:d.slice(0,4),list:events(d.slice(0,4))};
    const filters=cal().filters||{};
    return index.list.filter(r=>r.from<=d&&d<=r.to&&(filters[r.cat]??r.cat==='legal')).map(r=>r.name).join(' · ');
  }
  function holidays(){
    const y=year(),list=events(y),c=cal();
    const d=modal('Zile speciale · '+y,'<p>Alege ce marchezi în calendar. Vacanțele și punțile sunt orientative. Filtrele nu modifică norma.</p><div class="season">'+
      cats.map(t=>'<button data-cat="'+t.id+'" aria-pressed="'+(c.filters?.[t.id]??t.id==='legal')+'">'+esc(t.name)+'<b>'+list.filter(x=>x.cat===t.id).length+'</b></button>').join('')+
      '</div><div id="seasonList"></div>');
    function show(){
      const selection=$$('[data-cat][aria-pressed=true]',d).map(t=>t.dataset.cat);
      const filtered=list.filter(r=>selection.includes(r.cat));
      $('#seasonList',d).innerHTML=filtered.map(r=>{
        const dates=range(r.from,r.to),work=dates.filter(x=>entry(c,x).hours).length;
        return row('eventDay:'+r.from,r.name,pretty(r.from)+(r.to===r.from?'':' – '+pretty(r.to))+(work?' · '+work+(work===1?' tură':' ture'):''),work?'clock':'calendar');
      }).join('')||'<p>Niciun eveniment în datele locale pentru selecția ta.</p>';
    }
    for(const button of $$('[data-cat]',d))button.onclick=()=>{
      const k=button.dataset.cat,val=button.getAttribute('aria-pressed')!=='true';
      (c.filters??={})[k]=val;button.setAttribute('aria-pressed',String(val));save();show();
    };
    show();d.addEventListener('close',()=>{if(ui.route==='calendar')render();});
  }
  function calendarPrint(){
    const skip=(date(first()).getDay()+6)%7,s=stats();
    const cells=range(first(),last()).map(d=>{
      const t=entry(cal(),d);
      return '<div><b>'+Number(d.slice(8))+'</b><strong>'+esc(t.label||'')+'</strong>'+
        (t.hours?F.ledger.segments(t).map(([a,b])=>'<small>'+time(a)+'–'+time(b)+'</small>').join(''):'')+
        (holiday(d)?'<small>'+esc(holiday(d))+'</small>':'')+'</div>';
    });
    printView('Calendar lunar','<h2>'+esc(cal().name)+' · '+heading()+'</h2><p>'+s.days+' ture · '+num(s.hours)+' ore · '+num(s.night)+' de noapte</p><div class="gridPrint">'+
      'Lun Mar Mie Joi Vin Sâm Dum'.split(' ').map(x=>'<b>'+x+'</b>').join('')+'<i></i>'.repeat(skip)+cells.join('')+'</div>');
  }
  function payDays(c,threshold){
    return range(first(),last()).reduce((s,d)=>{
      const t=entry(c,d),value=F.ledger.shiftDuration(t)+(t.extra||0);
      if(!t.hours||value<=0)return s;
      if(value>threshold){s.double++;s.extra+=value-threshold;}else s.normal++;
      return s;
    },{normal:0,double:0,extra:0});
  }
  function rates(){
    const c=cal();
    const d=form('Tarif pe tură · '+heading(),input('rate','Tarif de bază · lei',c.payPerShift??'','number','min="0" max="9999999" step=".01" required placeholder="0"')+
      group(input('base','Prag · ore',c.doubleAfter||c.dayH||F.profile().dayH||12,'number','min=".25" max="24" step=".25" required')+
      input('mult','Multiplicator',c.doubleMultiplier??2,'number','min="0" max="100" step=".01" required'))+
      '<output class="payCalc"></output><small>O tură începută în această lună primește tariful majorat dacă depășește pragul. Se includ ambele intervale și corecția zilei. Fără taxe sau sporuri.</small>','Păstrează tariful',v=>{
        commit(()=>{Object.assign(c,{payPerShift:+v.rate,doubleMultiplier:+v.mult,doubleAfter:+v.base});});
      });
    const f=$('form',d),{rate,base,mult}=f.elements;
    (f.oninput=()=>{
      const {normal,double,extra}=payDays(c,+base.value),value=+rate.value*(normal+double*+mult.value);
      $('output',d).innerHTML='<b>'+normal+' la tarif de bază · '+double+' la tarif majorat</b><div class="number">'+num(value)+' lei</div>'+num(extra)+' ore peste prag';
    })();
  }
  function practice(){
    const c=cal(),s=stats(),d=modal('Cât de bine îți știi programul?','','center');
    const target=$('.content',d);
    const pool=s.points.filter(({d})=>entry(c,d).id).map(x=>x.d);
    const random=a=>a[Math.floor(Math.random()*a.length)];
    const questions=[];
    for(const day of [...new Set([random(pool),random(pool)])].filter(Boolean)){
      const answer=entry(c,day).label;
      const options=[...new Set([answer,...F.types(c).map(t=>t.label)])].slice(0,4);
      questions.push([title(fmt(day))+' · Ce ai în program?',answer,options,span(entry(c,day))||'Fără tură planificată']);
    }
    const count=s.days;
    questions.push(['Câte ture încep în '+monthName().toLowerCase()+'?',count,[count,count+1,count>0?count-1:count+2],'Se numără data începerii fiecărei ture.']);
    questions.push(['Ce se transferă ca report?','Soldul de închidere',['Norma','Soldul de închidere','Orele de noapte'],'Verifică reportul în Analiză → Sold.']);
    let score=0,i=0;
    function ask(){
      if(i===questions.length){
        target.innerHTML='<div class="number">'+score+' / '+i+'</div>'+btn('close','Închide','check','btn primary');
        return;
      }
      const [text,correct,answers,hint]=questions[i];
      for(let j=answers.length-1;j>0;j--){
        const r=Math.floor(Math.random()*(j+1));[answers[j],answers[r]]=[answers[r],answers[j]];
      }
      target.innerHTML='<p>'+(i+1)+' / '+questions.length+' · '+heading()+'</p><h3>'+esc(text)+'</h3>'+
        answers.map(a=>'<button type="button" class="btn answer">'+esc(a)+'</button>').join('')+'<div role="status"></div>';
      $$('.answer',target).forEach((b,j)=>b.onclick=()=>{
        const ok=answers[j]===correct;if(ok)score++;
        for(const [n,button] of $$('.answer',target).entries()){button.disabled=true;if(answers[n]===correct)button.classList.add('primary');}
        $('[role=status]',target).innerHTML='<p>'+(ok?'Corect. ':'Răspunsul corect este „'+esc(correct)+'”. ')+esc(hint)+'</p><button class="btn nextAnswer">'+(++i<questions.length?'Continuă':'Vezi scorul')+'</button>';
        $('.nextAnswer',target).onclick=ask;
      });
    }
    ask();
  }
  const palette={day:['Zi','#ffbf81'],night:['Noapte','#bbb4ff'],leave:['Concediu','#73e8ca'],rec:['Recuperare','#77c7ff'],off:['Liber','#8a95b2']};
  const light=matchMedia('(prefers-color-scheme:light)');
  function applyLook(c,theme=db.theme){
    const root=document.documentElement;
    root.dataset.theme=theme==='auto'?(light.matches?'light':'night'):theme;
    root.dataset.panels=c.panels||'both';
    root.dataset.sky=c.noSky?'off':'on';
    for(const k of Object.keys(palette)){
      if(/^#[a-f0-9]{6}$/i.test(c.palette?.[k]))root.style.setProperty('--swatch-'+k,c.palette[k]);
      else root.style.removeProperty('--swatch-'+k);
    }
  }
  light.addEventListener?.('change',()=>applyLook(cal()));
  function appearance(){
    const c=cal();
    const d=form('Aspectul calendarului',select('theme','Temă',[['auto','După dispozitiv'],['night','Întunecată'],['light','Luminoasă']],db.theme)+
      select('panels','Lângă calendar',[['both','Următoarea tură și orele lunii'],['hours','Doar orele lunii'],['next','Doar următoarea tură'],['none','Doar calendarul']],c.panels||'both')+
      '<label class="inline"><input name="sky" type="checkbox" '+(c.noSky?'':'checked')+'> Fundal cu stele</label>'+
      '<h3>Culorile grupelor</h3><div class="swatches">'+Object.entries(palette).map(([k,[name,value]])=>'<label class="'+k+'"><input name="'+k+'" type="color" value="'+esc(c.palette?.[k]||value)+'">'+name+'</label>').join('')+
      '</div><small>Culoarea meniurilor se alege din Profil și meserie. Culorile turelor se adaptează la tema activă.</small>'+
      '<button class="plain restoreLook" type="button">Restabilește aspectul inițial</button>','Aplică',v=>commit(()=>{
        Object.assign(c,preview(v));db.theme=v.theme;
      }));
    const f=$('form',d);
    function preview(v){
      const colors={};
      for(const [k,[,value]] of Object.entries(palette))if(v[k]!==value)colors[k]=v[k];
      return {panels:v.panels,noSky:!v.sky,palette:colors};
    }
    f.oninput=()=>{const v=Object.fromEntries(new FormData(f));applyLook(preview(v),v.theme);};
    $('.restoreLook',d).onclick=()=>{
      const el=f.elements;
      el.theme.value='night';el.panels.value='both';el.sky.checked=true;
      for(const [k,[,value]] of Object.entries(palette))el[k].value=value;
      f.oninput();
    };
    d.addEventListener('close',()=>applyLook(cal()));
  }
  function tour(){
    dismiss();
    const pages={
      calendar:[
        ['.switcher','Alege calendarul','Calendarul „Exemplu” are deja ture. Deschide Calendarul meu pentru propriul program.'],
        ['[data-do="view:orbit"]','Răsfoiește luna','În Orbită, trage pe inel pentru a selecta o zi. Apasă planeta pentru a o modifica.'],
        ['.cell.current:not(.outer),.cell:not(.outer),.orbEdit,#orbEdit,.annual button','Schimbă o perioadă','În grila lunară trage peste mai multe zile sau completează „Până la” în editor. Un liber luat păstrează tura de dedesubt.'],
        ['[data-do="compare"]','Caută timp liber comun','Compară programul cu un al doilea calendar. Poți importa luna unui coleg prin QR.']
      ],
      plan:[
        ['[name=pattern]','Alege rotația','Pornește dintr-un program existent sau compune un ciclu nou.'],
        ['[name=offset]','Stabilește primul schimb','Alege poziția din ciclu care corespunde primei zile.'],
        ['[name=overwrite]','Păstrează excepțiile','Alege ce se întâmplă cu zilele deja completate.'],
        ['.forecast .between','Verifică înainte de aplicare','Previzualizarea arată orele, zilele păstrate și eventualele suprapuneri.']
      ],
      stats:[
        ['[data-do="report:ledger"]','Urmărește soldul','Deschide Sold pentru a vedea cum se calculează reportul și cum îl poți modifica.'],
        ['[data-do="report:sdsl"]','Desparte orele','Verifică zilele și intervalele de weekend sau sărbătoare. Fiecare oră se adună o singură dată.'],
        ['[data-do="studio"]','Testează o metodă','În Studio, schimbările se aplică numai după ce le confirmi. Încearcă mai întâi o copie.'],
        ['[data-do="report:year"]','Vezi întregul an','Alege o lună din centralizator pentru a-i examina rezultatele.']
      ],
      docs:[
        ['[data-do="sheet"]','Verifică pontajul','Deschide tabelul pe zile înainte să îl salvezi ca PDF.'],
        ['[data-do="request"]','Scrie o cerere','Zilele marcate se grupează automat. Poți modifica textul înainte de tipărire.'],
        ['[data-do="backup"]','Ia datele cu tine','Copia include calendarele și notele. Pentru un coleg trimite doar programul prin QR.']
      ],
      salary:[
        ['[name=brut]','Începe cu salariul brut','Introdu baza și verifică norma lunii. Rezultatul se actualizează pe loc.'],
        ['[name=oreWeekend]','Verifică orele eligibile','Ajustează orele și procentele după caz. Verifică separat sărbătorile din weekend.'],
        ['[data-do="rates"]','Calculează după tarif','Dacă ești plătit pe tură, poți stabili tariful și pragul pentru plata majorată.']
      ],
      field:[
        ['[name=branch]','Începe cu structura ta','Fișele relevante apar primele. Rezultatele celorlalte structuri rămân accesibile.'],
        ['#caseQuery','Găsește fapta','Încearcă „undițe”. Deschide fișa pentru a citi temeiurile sau pentru a exersa completarea.'],
        ['[data-do="newFile"]','Alege prima faptă','Editorul selectează modelul după structură și faptă. Pentru documente compatibile poți alege unde adaugi fapta.'],
        ['[data-do="op:pv"]','Reia documentul','Aici găsești ciornele deschise și formularele albe. Descarcă o ciornă înainte să reîncarci pagina.'],
        ['[data-do="op:scan"]','Verifică local','Lucrează doar cu date fictive. Din editor poți prelua direct informațiile MRZ în pasul Persoană.']
      ],
      books:[
        ['[data-do="shelf:law"]','Caută în colecție','Găsești actele după titlu sau număr. Caută articolul în interiorul actului.'],
        ['[data-do="shelf:work"]','Pornește de la un drept','Selectează domeniul pentru a vedea regulile și trimiterile disponibile.'],
        ['[data-do="sis"]','Consultă ghidul SIS','Ghidul are legături spre actele din biblioteca locală.']
      ]
    };
    const steps=pages[ui.route].map(([q,...rest])=>[$(q),...rest]).filter(([el])=>el?.getClientRects().length);
    if(!steps.length)return;
    const d=document.createElement('dialog'),y=scrollY;
    d.className='coach';d.setAttribute('aria-label','Tur ghidat');
    d.innerHTML='<i></i><section role="status"></section>';document.body.append(d);
    let at=0;
    const box=$('section',d);
    function position(){
      if(!d.open)return;
      const r=steps[at][0].getBoundingClientRect();
      Object.assign($('i',d).style,{left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px'});
      const top=r.top>innerHeight/2?r.top-box.offsetHeight-18:r.bottom+18;
      box.style.top=Math.max(8,Math.min(innerHeight-box.offsetHeight-8,top))+'px';
      box.style.left=Math.max(12,Math.min(innerWidth-box.offsetWidth-12,r.left+(r.width-box.offsetWidth)*.5))+'px';
    }
    function show(i){
      if(i===steps.length)return d.close();
      at=i;const [el,heading,detail]=steps[i];
      el.scrollIntoView({block:'center',behavior:'instant',inline:'nearest'});
      box.innerHTML=bar(heading,ib('close','close','Ieși din tur'))+'<p>'+esc(detail)+'</p><div class="between"><small>'+(i+1)+' / '+steps.length+'</small><div class="actions">'+
        (i?'<button class="plain" id="prevTip">Înapoi</button>':'')+'<button class="btn primary" id="nextTip">'+(i===steps.length-1?'Am înțeles':'Continuă')+'</button></div></div>';
      if(i)$('#prevTip',box).onclick=()=>show(i-1);
      $('#nextTip',box).onclick=()=>show(i+1);
      $('#nextTip',box).focus({preventScroll:true});position();
    }
    d.classList.add('f-dialog');d.showModal();show(0);
    addEventListener('resize',position);
    d.onclose=()=>{removeEventListener('resize',position);d.remove();scrollTo({top:y,behavior:'instant'});};
  }
  Object.assign(actions,{tour,appearance,holidays,calendarPrint,rates,practice,eventDay:day=>{dismiss();ui.month=day.slice(0,7);actions.day(day);}});
  Object.assign(F,{occasion,events,payDays,applyLook});
})();
