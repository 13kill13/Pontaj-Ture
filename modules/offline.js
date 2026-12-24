/* Cont local pe un dispozitiv de încredere. Fără parolă sau token Supabase în profil. */
window.PontajOffline=(()=>{
  'use strict';
  const base='ore-ture-state-v1', last='pt-remembered-v1', lock='pt-signed-out-v1';
  const profile=email=>'pt-offline-profile:'+email.trim().toLowerCase();
  const storageKey=id=>id?base+':'+id:base;
  const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
  const identity=({id,email})=>({id,email});
  const encoder=new TextEncoder();
  const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
  const tag=email=>encoder.encode('pt-offline-v1:'+email.trim().toLowerCase());
  async function localKey(pass,salt){
    const material=await crypto.subtle.importKey('raw',encoder.encode(pass),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,
      {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  async function enable(user,pass){
    if(user._offline||!user.id||!user.email||user._p||pass.length<10)throw Error('Profil indisponibil');
    const salt=bytes(16),iv=bytes(12);
    const sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:tag(user.email)},await localKey(pass,salt),
      encoder.encode(JSON.stringify(identity(user))));
    if(currentUser?.id!==user.id)throw Error('Cont schimbat');
    localStorage.setItem(profile(user.email),JSON.stringify({salt:[...salt],iv:[...iv],data:[...new Uint8Array(sealed)]}));
  }
  async function unlock(email,pass){
    const rec=read(profile(email));
    if(!rec)return null;
    const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(rec.iv),additionalData:tag(email)},
      await localKey(pass,new Uint8Array(rec.salt)),new Uint8Array(rec.data));
    const data=JSON.parse(new TextDecoder().decode(raw));
    if(!data.id||data.email.toLowerCase()!==email.trim().toLowerCase())return null;
    return {...identity(data),_offline:true};
  }
  function remember(user){
    try{
      localStorage.removeItem(lock);
      localStorage.setItem(last,JSON.stringify(identity(user)));
    }catch{}
  }
  function signOut(){
    try{localStorage.setItem(lock,'true');localStorage.removeItem(last)}catch{}
  }
  function resume(){
    if(read(lock))return null;
    const user=read(last);
    return user?.id&&user.email?{...identity(user),_offline:true}:null;
  }
  function status(text){
    for(const node of document.querySelectorAll('[data-offline-status]'))node.textContent=text;
  }
  async function report(){
    if(location.protocol==='file:'){status('Pachet local · funcționează fără internet');return;}
    const worker=navigator.serviceWorker?.controller;
    if(!worker){status('Copia offline nu este încă pregătită.');return;}
    const pair=new MessageChannel();
    const timer=setTimeout(()=>{pair.port1.close();status('Verifică actualizarea copiei offline.');},5000);
    pair.port1.onmessage=e=>{
      clearTimeout(timer);pair.port1.close();
      status(e.data.ready?'Disponibil offline · calendar, legislație, proceduri, PV și scanare':'Copie incompletă. Actualizează când ai internet.');
    };
    worker.postMessage({type:'offline-status'},[pair.port2]);
  }
  async function refresh(){
    try{
      const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
      await reg.update();
      const worker=reg.installing||reg.waiting;
      if(worker){
        status('Se descarcă actualizarea. Păstrează aplicația deschisă.');
        worker.addEventListener('statechange',()=>{
          if(worker.state==='activated')location.reload();
          if(worker.state==='redundant')status('Actualizare incompletă. Copia existentă a fost păstrată.');
        });
      }else if(!navigator.serviceWorker.controller){
        await navigator.serviceWorker.ready;report();
      }else report();
    }catch{status('Actualizarea nu a reușit. Verifică rețeaua și reîncearcă.');}
  }
  function connection(){
    document.documentElement.dataset.connection=navigator.onLine?'online':'offline';
    if(typeof window.updateAccountExtras==='function'&&document.getElementById('acc-sync')){
      const field=document.getElementById('acc-sync');
      if(!navigator.onLine)field.textContent='Offline · salvare locală în profilul curent';
    }
  }
  window.addEventListener('offline',connection);window.addEventListener('online',connection);connection();
  navigator.serviceWorker?.addEventListener('controllerchange',report);
  window.addEventListener('load',report);
  return {storageKey,enable,unlock,remember,signOut,resume,report,refresh,blocked:()=>!!read(lock),
    enabled:email=>!!read(profile(email)),disable:email=>localStorage.removeItem(profile(email))};
})();
