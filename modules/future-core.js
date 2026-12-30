/* Future-ish / Local workspace. No cloud clients, no shared production keys. */
(() => {
  'use strict';
  const paths={
    calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M7 14h1m4 0h1m4 0h.1M7 17h1m4 0h1',
    plan:'M3 6h12m4 0h2M3 12h2m4 0h12M3 18h9m4 0h5M15 4v4M8 10v4m6 2v4',
    stats:'M4 20v-6m5 6V7m6 13V4m5 16v-9',
    doc:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h4',
    wallet:'M4 6l13-3v4M4 7h15q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V7q0-1 1-1m17 6h-5a2 2 0 1 0 0 4h5',
    field:'M12 2l8.5 3.5v5c0 6-4 9-8.5 11.5C7.5 19.5 3.5 16.5 3.5 10.5v-5zM8.5 12l2.5 2.5 4.5-5',
    books:'M4 4v16m5-16v16m4-15l4-1 4 15-4 1zM4 7h5m-5 10h5',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
    moon:'M20.5 14.5A9 9 0 0 1 9.5 3.4a9 9 0 1 0 11 11.1Z',
    leave:'M12 21V10m-9 2c1-10 17-10 18 0l-4-1-2 1-3-1-3 1-2-1zM12 3v2m0 15q0 3-3 1',
    coffee:'M3 8h14v5a7 7 0 0 1-14 0zM17 9h2q5 1 1 5h-3M7 3l1 2m4-2 1 2',
    clock:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0M12 6v6l4 2',
    time:'M6 17A8 8 0 1 1 18 17M3 20h18M12 12l4-4M7 12h1m8 0h1',
    settings:'M9.6 3l.7-1h3.4l.7 2.2 2.2 1.2 2.1-.5 2 3-1.6 2v3.8l1.6 2-2 3-2.1-.5-2.2 1.3-.7 2.4h-3.4l-.7-2.4-2.2-1.3-2.1.5-2-3 1.6-2V10L3.3 8l2-3 2.1.5 2.2-1.2zM15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0',
    search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
    plus:'M5 12h14M12 5v14',close:'M6 6l12 12M6 18L18 6',back:'M14 6l-6 6 6 6',next:'M10 6l6 6-6 6',down:'M6 9l6 6 6-6',
    arrow:'M4 12h16m-6-6 6 6-6 6',open:'M6 18L18 6M7 6h11v11',
    layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
    check:'M4 12l5 5L20 6',menu:'M4 6h16M4 12h16M4 18h16',compare:'M3 7h18l-4-4M21 17H3l4 4',
    bell:'M9 20q3 4 6 0M5 13V9a7 7 0 0 1 14 0v4l2 4H3z',
    undo:'M9 5L3 11l6 6M3 11h11q7 0 7 8',
    download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
    edit:'M4 16L16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
    user:'M16 8a4 4 0 1 0-8 0 4 4 0 0 0 8 0M4 21q0-7 8-7t8 7',
    scan:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M6 12h12',
    star:'M12 2l3 6.5 7 1-5 5 1 7-6-3.5L6 21.5l1-7-5-5 7-1z',
    pulse:'M2 12h5l3-8 4 16 3-8h5',print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    help:'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0M9 9a3 3 0 1 1 4 3l-1 1v1m0 3h.01',
    flag:'M5 21V4q4-3 8 0t7 0v10q-3 3-7 0t-8 0',
    pin:'M12 22c3-4 8-9 8-13a8 8 0 1 0-16 0c0 4 5 9 8 13zM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
  };
  const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
  const esc=s=>String(s??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[k]));
  const fold=s=>String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
  const icon=(k,n=19)=>'<svg width="'+n+'" height="'+n+'" class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
  const btn=(act,label,img='',cls='btn')=>'<button type="button" class="'+cls+'" title="'+esc(label)+'" aria-label="'+esc(label)+'" data-do="'+esc(act)+'">'+(img?icon(img):'')+esc(label)+'</button>';
  const ib=(act,img,title)=>'<button type="button" class="icon" data-do="'+esc(act)+'" title="'+esc(title)+'" aria-label="'+esc(title)+'">'+icon(img)+'</button>';
  const row=(act,title,detail='',img='next')=>'<button type="button" class="entry" data-do="'+esc(act)+'"><i>'+icon(img)+'</i><span><b>'+esc(title)+'</b>'+(detail?'<small>'+esc(detail)+'</small>':'')+'</span>'+icon('next',16)+'</button>';
  const input=(key,label,value='',type='text',extra='')=>'<label class="input"><span>'+esc(label)+'</span><input name="'+key+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
  const select=(key,label,options,value)=>'<label class="input"><span>'+esc(label)+'</span><select name="'+key+'">'+options.map(([k,t])=>'<option value="'+esc(k)+'" '+(k==value?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';
  const pad=x=>String(x).padStart(2,'0'), iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  const date=s=>new Date(s+'T12:00:00'), add=(s,n)=>{const d=date(s);d.setDate(d.getDate()+n);return iso(d);};
  const today=()=>iso(new Date()), fmt=(s,style={weekday:'long',day:'numeric',month:'long'})=>date(s).toLocaleDateString('ro',style);
  const title=s=>s[0].toUpperCase()+s.slice(1);
  const months='Ianuarie Februarie Martie Aprilie Mai Iunie Iulie August Septembrie Octombrie Noiembrie Decembrie'.split(' ');
  const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  const create=(name,demo=false)=>({id:uid(),name,demo,days:{},hours:8,profile:'pol',norms:{},types:[],patterns:[],salary:{},quota:21});
  const initial=()=>{
    const c=create('Ture 12/24 • 12/48',true),mine=create('Calendarul meu');
    c.opening={[today().slice(0,7)]:0};
    for(let i=-100;i<=157;i++){
      const s=add(today(),i);
      c.days[s]={t:['Z','N','L','L'][(i+400)%4]};
    }
    for(const n of [10,11,12])c.days[today().slice(0,8)+n]={t:'CO'};
    c.days[add(today(),1)]={t:'N'};
    c.days[today()]={t:'L'};
    return {calendars:[c,mine],active:c.id,user:'',saved:[],branch:'all',theme:'night'};
  };
  const STORE='pt:future-ish:1';
  let db,broken=false;
  try{db=JSON.parse(localStorage.getItem(STORE))||initial();if(!db.calendars?.length)throw Error();}
  catch{db=initial();broken=true;}
  const cal=()=>db.calendars.find(c=>c.id===db.active)||db.calendars[0];
  const profile=()=>FCatalog.profiles.find(p=>p.id===cal().profile)||FCatalog.profiles[0];
  const ui={route:'calendar',month:today().slice(0,7),view:'month',compare:'',selected:'',filter:'',range:null};
  const views={},actions={},stack=[];
  const nav=[
    ['calendar','Calendar','calendar'],['plan','Planificare','plan'],['stats','Analiză','stats'],['docs','Documente','doc'],
    ['salary','Salariu','wallet'],['field','Operativ','field'],['books','Bibliotecă','books']
  ];
  let timer;
  function toast(message,undo=false){
    const t=$('#feedback');clearTimeout(timer);($$('dialog.f-dialog[open]').at(-1)||document.body).append(t);
    t.innerHTML=esc(message)+(undo?btn('undo','Anulează','undo','plain'):'');t.classList.add('visible');
    timer=setTimeout(()=>t.classList.remove('visible'),undo?5500:3000);
  }
  function save(){
    try{
      if(broken)throw Error();
      localStorage.setItem(STORE,JSON.stringify(db));
    }catch{toast('Salvarea locală nu este disponibilă. Exportă o copie.');return false;}
    return true;
  }
  function commit(change,message='Modificări salvate'){
    const old=JSON.stringify(db);change();
    stack.push(old);if(stack.length>15)stack.shift();
    dismiss();render();if(save())toast(message,true);
  }
  function close(){const dlg=$$('dialog.f-dialog[open]').at(-1);if(dlg)dlg.close();}
  function dismiss(){for(const d of $$('dialog[open]'))d.close();}
  function modal(name,body,kind='drawer'){
    const dlg=document.createElement('dialog');
    dlg.className='f-dialog '+kind;dlg.setAttribute('aria-label',name);
    dlg.innerHTML='<header><h2>'+esc(name)+'</h2>'+ib('close','close','Închide')+'</header><div class="content">'+body+'</div>';
    document.body.append(dlg);
    dlg.addEventListener('click',e=>{if(e.target===dlg){const p=dlg.getBoundingClientRect();if(e.clientX<p.left||e.clientY<p.top||e.clientX>p.right||e.clientY>p.bottom)dlg.close();}});
    dlg.onclose=()=>{const t=$('#feedback',dlg);if(t)document.body.append(t);dlg.remove();};dlg.showModal();
    return dlg;
  }
  function form(name,body,submit,onSave,kind='drawer'){
    const dlg=modal(name,'<form><div class="fields">'+body+'</div><footer><button class="btn primary">'+icon('check')+esc(submit)+'</button></footer></form>',kind);
    $('form',dlg).onsubmit=e=>{e.preventDefault();onSave(Object.fromEntries(new FormData(e.target)),dlg);};
    return dlg;
  }
  function download(name,content,type='text/plain'){
    const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');
    a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function navLink([route,label,img]){
    return '<a href="#'+route+'" title="'+label+'" aria-label="'+label+'" '+(ui.route===route?'aria-current="page"':'')+'>'+icon(img,20)+'<span>'+label+'</span></a>';
  }
  function render(){
    const c=cal(),p=profile();
    F.applyLook?.(c);
    document.documentElement.style.setProperty('--tone',c.accent|| (p.id==='pol'?'#9c8bff':p.accent));
    const active=nav.find(x=>x[0]===ui.route)||nav[0];
    document.body.dataset.view=active[0];
    document.title=active[1]+' · Pontaj Ture';
    $('#rail').innerHTML='<a href="#calendar" class="logo"><svg width="35" height="35" viewBox="0 0 40 40"><path fill="currentColor" d="M1 23 14 4h12L13 23zM13 36 34 4h5L27 23H17l-9 13zM20 36l8-12h11L31 36z"/></svg>Pontaj Ture</a>'+
      '<nav><small>SPAȚIUL MEU</small>'+nav.slice(0,4).map(navLink).join('')+'<small>INSTRUMENTE</small>'+nav.slice(4).map(navLink).join('')+'</nav>'+
      '<div class="bottom">'+btn('help','Ajutor','help','side')+btn('settings','Setări','settings','side')+
      '<button class="profile" data-do="profile" title="Profil și meserie" aria-label="Profil și meserie"><i>'+icon('user')+'</i><span><b>'+esc(db.user||'Profil local')+'</b><small>'+esc(p.short)+'</small></span>'+icon('plan',15)+'</button></div>';
    $('#bar').innerHTML='<button data-do="calendars" class="switcher">'+icon('layers')+'<strong>'+esc(c.name)+'</strong>'+icon('down',15)+'</button>'+
      (c.demo?'<span class="demo">Exemplu</span>':'')+
      '<div class="top-tools"><button class="search" data-do="find" aria-label="Caută în aplicație">'+icon('search')+'<span>Caută oriunde</span><kbd>Ctrl K</kbd></button>'+
      ib('alerts','bell','Agenda și alertele mele')+btn('add','Adaugă','plus','btn primary add')+'</div>';
    $('#phone').innerHTML=[nav[0],nav[1],nav[2],nav[5]].map(navLink).join('')+btn('menu','Meniu','grid','mobileMenu');
    const v=views[ui.route]||views.calendar;
    $('#canvas').innerHTML=v();F.enhance?.();F.decorate?.();
    const scene=$('[data-scene]');if(scene)drawHorizon(scene,scene.dataset.scene==='night');
  }
  function go(route){
    dismiss();if(location.hash==='#'+route)routeChange();else location.hash=route;
  }
  function routeChange(){
    const route=location.hash.slice(1);
    ui.route=Object.hasOwn(views,route)?route:'calendar';
    dismiss();render();$('#canvas').scrollTop=0;window.scrollTo(0,0);
    $('#canvas').animate?.([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:240});
  }
  function page(label,subtitle='',right=''){
    return '<div class="pagehead"><div><h1>'+esc(label)+'</h1>'+(subtitle?'<p>'+esc(subtitle)+'</p>':'')+'</div>'+right+'</div>';
  }
  function run(action,target){
    const [key,...args]=action.split(':');if(Object.hasOwn(actions,key))actions[key](...args,target);
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('[data-do]');if(a){e.preventDefault();run(a.dataset.do,a);}
    else if(e.target.closest('#phone a,#rail a'))dismiss();
  });
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!$('dialog[open]'))actions.find();}
    if(e.defaultPrevented||$('dialog[open]')||e.target.matches('input,select,textarea,[contenteditable]'))return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();actions.undo();}
    if(ui.route==='calendar'&&!e.altKey&&!e.target.closest('.dial')){
      if(['ArrowLeft','ArrowRight'].includes(e.key))actions.shift(e.key==='ArrowRight'?'1':'-1');
      if(e.key.toLowerCase()==='a')actions.today();
    }
  });
  Object.assign(actions,{
    close,go,undo:()=>{
      if(!stack.length)return toast('Nu mai sunt modificări de anulat.');
      Object.assign(db,JSON.parse(stack.pop()));ui.compare='';dismiss();save();render();toast('Am anulat modificarea.');
    },
    menu:()=>modal('Meniu',nav.map(([r,l,i])=>row('go:'+r,l,'',i)).join('')+row('profile','Profil și meserie',profile().short,'user')+row('settings','Setări','','settings')+row('help','Ajutor','','help')),
    add:()=>modal('Adaugă',row('day:'+F.focusDay(),'Tură sau notă','Alege data și intervalul orar','calendar')+row('leave','Concediu sau recuperare','Una sau mai multe zile','leave')+row('go:plan','Program de ture','Completează un interval după un model','plan')+row('newcal','Calendar separat','','layers')+row('request','Cerere de concediu','','doc'),'center'),
    profile:()=>{
      const dlg=form('Profil și meserie',input('user','Nume afișat',db.user,'text','maxlength="42"')+
        select('profile','Meserie',FCatalog.profiles.map(p=>[p.id,p.label]),profile().id)+
        '<p id="proInfo"></p><div class="tones">'+['','#9784ff','#57ccb1','#ffaf79','#5aafff','#ed81ae'].map((v,i)=>'<label style="--pick:'+(v||profile().accent)+'"><input type="radio" name="color" value="'+v+'" '+((cal().accent||'')===v?'checked':'')+'><i></i>'+(i?'':'Auto')+'</label>').join('')+'</div><p>Auto folosește culoarea meseriei. Profilul selectează metoda de calcul și rotația implicită. Turele existente se păstrează.</p>',
        'Aplică profilul',f=>commit(()=>{db.user=f.user.trim();if(cal().profile!==f.profile){
          const pro=FCatalog.profiles.find(p=>p.id===f.profile);
          const fresh=CalcEngine.newProfile(pro.template,uid());
          if(cal().calc){cal().calc.profiles.push(fresh);cal().calc.activeId=fresh.id;}
          cal().hours=fresh.constants.find(x=>x.id==='ORE_ZI_NORMA')?.value||8;
          cal().dayH=pro.dayH;cal().nightH=pro.nightH;
          cal().pattern=pro.pattern;
        }
        cal().profile=f.profile;cal().accent=f.color||'';F.resetDomain?.();}));
      const pick=$('select',dlg);(pick.onchange=()=>{const p=FCatalog.profiles.find(p=>p.id===pick.value);
        $('#proInfo',dlg).textContent=p.desc;$('.tones label',dlg).style.setProperty('--pick',p.id==='pol'?'#9c8bff':p.accent);})();
    },
    settings:()=>modal('Setări',row('profile','Profil și culoare',profile().short,'user')+row('calendars','Calendarele mele',cal().name,'layers')+
      row('studio','Studio de calcul','Metode și indicatori','stats')+row('reminders','Mementouri','Alerte locale','bell')+row('options','Normă și concediu',cal().hours+' h / zi','plan')+row('types','Tipuri de tură','Ore, durate și etichete','clock')+
      row('appearance','Aspectul calendarului','Temă, grupe de culori și panouri','sun')+
      row('backup','Descarcă o copie','Toate calendarele · JSON','download')+row('import','Importă un calendar','Dintr-o copie Pontaj Ture','open')+
      row('undo','Anulează ultima modificare','','undo')+'<p>Future-ish · previzualizare locală. Contul online, sincronizarea, conversațiile și administrarea de pe server sunt deconectate.</p>'),

    help:()=>{const d=modal('Ajutor',row('tour','Arată-mi cum funcționează',nav.find(x=>x[0]===ui.route)?.[1]||'Calendar','next')+'<h3>Începe cu o zi</h3><p>Apasă o zi pentru a-i schimba tura. Pe calculator trage între două date, sau folosește Shift + clic pentru a extinde selecția. Pe telefon alege „Până la”. Săgețile schimbă luna, A revine la azi, iar Ctrl + Z anulează o modificare.</p>'+
      '<h3>Lucrezi pe dispozitivul tău</h3><p>Calendarul Exemplu se poate modifica. Alege Calendarul meu pentru a începe de la zero. Copiile JSON se importă separat. Poți continua offline după prima încărcare completă.</p><p id="offlineInfo"></p>'+
      row('practice','Cât de bine îți știi programul?','Test scurt cu turele tale','pulse')+row('go:books','Ghiduri și legislație','Caută după subiect sau articol','books')+
      '<div class="actions"><a class="btn" href="instalare.html" target="_blank">Ghid de instalare</a>'+
      (location.protocol==='file:'?'':'<a class="btn" href="'+(document.documentElement.dataset.download||'Pontaj Ture.zip')+'" download="Pontaj Ture.zip">Descarcă pentru PC</a>')+'</div>');
      const info=$('#offlineInfo',d);
      if(location.protocol==='file:'){info.textContent='Pachet local · funcționează fără internet.';return;}
      if(!navigator.serviceWorker){info.textContent='Acest browser nu permite instalarea offline aici.';return;}
      info.textContent='Se verifică pachetul offline…';
      const timeout=setTimeout(()=>info.textContent='Instalarea nu este încă confirmată. Reîncarcă pagina online și verifică din nou.',15000);
      navigator.serviceWorker.ready.then(reg=>{
        const channel=new MessageChannel();
        channel.port1.onmessage=({data})=>{clearTimeout(timeout);info.textContent=data.ready?'Disponibil offline · '+data.count+' resurse pe dispozitiv.':'Descărcare incompletă. Reîncarcă pagina online.';channel.port1.close();};
        reg.active.postMessage({type:'offline-status'},[channel.port2]);
      });
    },
    find:()=>{
      const dlg=modal('Căutare','<input autofocus type="search" placeholder="O funcție, o dată, un act, o faptă…" aria-label="Caută"><div id="results"></div>','center finder');
      const q=$('input',dlg);
      const opts=[...nav.map(([r,l,i])=>['go:'+r,l,i,'']),['calendars','Schimbă calendarul','layers','adaugă nume'],['leave','Adaugă concediu','leave','liber recuperare'],['request','Cerere de concediu','doc','tipar'],['settings','Setări','settings',''],['appearance','Aspectul calendarului','sun','culori grupă fundal temă noapte luminoasă panouri'],['profile','Profil și meserie','user','culoare'],['types','Tipuri de tură','clock','ore tură nouă'],['go:plan','Generator de ture','plan','program rotatie'],['compare','Compară calendare','compare','QR coleg'],['studio','Studio de calcul','stats','formule reguli metode variabile sold'],['report:sdsl','Ore SDSL','clock','weekend sărbători 40%'],['report:ledger','Sold și report','stats','pontaj ore normă lună'],['variants','Libere și recuperări','compare','ture variante'],['orbit','Orbită','moon','calendar circular luna'],['formula','Calcul rapid','pulse','formulă'],['report:year','Analiză anuală','calendar','total an'],['reminders','Mementouri','bell','alarme notificări'],['logbook','Agenda mea','edit','notițe jurnal'],['go:salary','Calculator de salariu net','wallet','sporuri bani'],['sis','SIS / SINS','field','semnalări SIRENE proceduri Schengen 1862'],['op:pv','Proces-verbal','doc','pv wizard ghid amenzi'],['op:scan','Verificări','scan','mrz cnp vin'],['holidays','Zile speciale','calendar','vacanțe sărbători punți zile libere'],['rates','Plată pe tură','wallet','salariu tarif multiplicator'],['calendarPrint','Calendar de perete','print','PDF grilă tipărește'],['import','Importă o copie','open','qr cod coleg json'],['activity','Activitate PV','stats','jurnal operativ raport'],['tour','Tur ghidat','help','ajutor arată cum funcționează'],['practice','Test de calendar','pulse','joc ghicește tura'],['backup','Copie de siguranță','download','export json']];
      function find(){
        const term=fold(q.value.trim());
        let res=opts.filter(([,l,,k])=>term.split(/\s+/).every(w=>fold(l+' '+k).includes(w))).slice(0,8).map(([a,l,i])=>row('jump:'+a,l,'',i)).join('');
        const match=term.match(/^(\d{1,2})(?:[./ -](\d{1,2})(?:[./ -](\d{4}))?)?$/);
        if(match){
          const d=(match[3]||ui.month.slice(0,4))+'-'+pad(match[2]||ui.month.slice(5))+'-'+pad(match[1]);
          if(!isNaN(date(d))&&d===iso(date(d)))res=row('jump:day:'+d,title(fmt(d)),'Editează tura','calendar')+res;
        }
        if(term.length>1)res+=F.searchExtras?.(term)||'';
        if(term.length>1)res+=F.searchField(term);
        $('#results',dlg).innerHTML=res||'<p>Niciun rezultat. Încearcă alt termen.</p>';
      }
      q.oninput=find;q.onkeydown=e=>{if(e.key==='Enter')$('#results button',dlg)?.click();};find();q.focus();SectorReader.load().then(()=>{if(dlg.open&&q.value)find();}).catch(()=>{});
    },
    jump:(...a)=>{close();a.pop();run(a.join(':'));}
  });
  const F=window.Future={$, $$,esc,fold,icon,btn,ib,row,input,select,date,add,pad,iso,today,fmt,title,months,uid,create,db,ui,cal,profile,views,actions,toast,save,commit,close,dismiss,modal,form,download,go,render,page,run};
  addEventListener('hashchange',routeChange);
  addEventListener('DOMContentLoaded',()=>{
    routeChange();
    if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>toast('Instalarea offline nu s-a încheiat.'));
  });
})();
