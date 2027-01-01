/* Oracol AI — free-form assistant. Groq key stays server-side; this UI never receives it. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const history=[];
  let busy=false;
  const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8 14.5 9.5 21.2 12l-6.7 2.5L12 21.2l-2.5-6.7L2.8 12l6.7-2.5L12 2.8Z"/><path d="m19 2 .7 2.3L22 5l-2.3.7L19 8l-.7-2.3L16 5l2.3-.7L19 2Z"/></svg>';
  function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function buildContext(){
    try{
      if(typeof cal!=='function')return null;
      const c=cal();if(!c)return null;
      const y=Number(c.year),m=Number(c.month),days=new Date(y,m+1,0).getDate();
      const prefix=y+'-'+String(m+1).padStart(2,'0')+'-';
      const shifts=[];
      for(let d=1;d<=days;d++){
        const dayKey=typeof key==='function'?key(y,m,d):(prefix+d);
        const raw=(c.assignments||{})[dayKey];
        const list=Array.isArray(raw)?raw:(raw==null?[]:[raw]);
        if(!list.length)continue;
        const codes=list.map(item=>{
          const id=typeof item==='string'?item:(item?.typeId||item?.type||item?.id||'');
          const t=typeof typeById==='function'?typeById(c,id):null;
          return t?.code||t?.name||String(id||'Tură');
        }).filter(Boolean);
        if(codes.length)shifts.push({day:d,codes});
      }
      let totals=null;
      if(typeof computeMonth==='function'){
        const v=computeMonth();totals={hoursWorked:Number(v.worked||v.total||0),extraHours:Number(v.dayExtra||0)};
      }
      return {
        period:new Intl.DateTimeFormat('ro-RO',{month:'long',year:'numeric'}).format(new Date(y,m,1)),
        profile:String(c.profession||c.domain||'nespecificat').slice(0,80),
        totals,shifts
      };
    }catch(e){return null;}
  }
  function appendMessage(role,text){
    const stream=$('oracol-chat-stream');
    const node=document.createElement('article');
    node.className='oracol-message '+(role==='assistant'?'assistant':'user');
    const label=document.createElement('div');label.className='oracol-message-label';label.textContent=role==='assistant'?'ORACOL':'TU';
    const body=document.createElement('div');body.className='oracol-message-body';body.textContent=text;
    node.append(label,body);stream.appendChild(node);stream.scrollTop=stream.scrollHeight;
    return node;
  }
  function setStatus(s){const el=$('oracol-ai-status');if(el)el.textContent=s;}
  function mount(){
    if($('oracol-ai-dialog'))return;
    const launcher=document.createElement('button');
    launcher.type='button';launcher.id='oracol-ai-launcher';launcher.innerHTML=icon+'<span>Întreabă Oracol</span>';
    launcher.setAttribute('aria-label','Întreabă Oracol AI');
    launcher.setAttribute('aria-haspopup','dialog');launcher.setAttribute('aria-controls','oracol-ai-dialog');
    const top=$('topbar');if(top)top.appendChild(launcher);
    const dialog=document.createElement('dialog');dialog.id='oracol-ai-dialog';dialog.className='oracol-ai-dialog';
    dialog.innerHTML=
      '<section class="oracol-ai-shell">'+
        '<header class="oracol-ai-head"><div class="oracol-ai-brand"><div class="oracol-ai-symbol">'+icon+'</div><div><div class="oracol-ai-kicker">ASISTENT PERSONAL</div><h2>Oracol AI</h2><p>Întreabă orice. Leagă răspunsurile de timpul tău.</p></div></div><button type="button" class="oracol-ai-close" aria-label="Închide">×</button></header>'+
        '<div class="oracol-ai-status" id="oracol-ai-status">Asistent general · contextul calendarului este opțional</div>'+
        '<div class="oracol-ai-stream" id="oracol-chat-stream" aria-live="polite"><article class="oracol-message assistant"><div class="oracol-message-label">ORACOL</div><div class="oracol-message-body">Sunt aici pentru întrebări generale, explicații, calcule și planificare. Pot folosi și rezumatul calendarului activ, fără notițele tale personale.</div></article></div>'+
        '<form class="oracol-ai-compose" id="oracol-ai-form"><div class="oracol-ai-options"><label class="oracol-ai-context"><input type="checkbox" id="oracol-ai-context" checked><span>Include rezumatul lunii active (fără notițe)</span></label><label class="oracol-ai-context"><input type="checkbox" id="oracol-ai-web" checked><span>Permite căutare pe internet pentru informații actuale</span></label></div><div class="oracol-ai-entry"><textarea id="oracol-ai-input" rows="2" maxlength="4000" placeholder="Scrie liber ce ai nevoie..." aria-label="Mesaj pentru Oracol AI"></textarea><button type="submit" id="oracol-ai-send" aria-label="Trimite mesaj">'+
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg></button></div><div class="oracol-ai-foot"><span>Planul gratuit are limite de utilizare. Cheia rămâne pe server, iar răspunsurile pot conține erori.</span><button type="button" id="oracol-ai-clear">Conversație nouă</button></div></form>'+
      '</section>';
    document.body.appendChild(dialog);
    launcher.onclick=open;
    dialog.querySelector('.oracol-ai-close').onclick=()=>dialog.close();
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
    $('oracol-ai-form').addEventListener('submit',send);
    $('oracol-ai-clear').onclick=()=>{
      history.length=0;$('oracol-chat-stream').replaceChildren();
      appendMessage('assistant','Conversație nouă. Cu ce începem?');
    };
    $('oracol-ai-input').addEventListener('keydown',e=>{
      if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('oracol-ai-form').requestSubmit();}
    });
    dialog.addEventListener('close',()=>setStatus('Asistent general · contextul calendarului este opțional'));
  }
  async function getAccessToken(){
    try{
      if(typeof supabaseClient==='undefined'||!supabaseClient?.auth?.getSession)return null;
      const {data,error}=await supabaseClient.auth.getSession();
      if(error)return null;
      return data?.session?.access_token||null;
    }catch(e){return null;}
  }
  async function open(){
    const d=$('oracol-ai-dialog');if(!d)return;
    d.showModal();
    $('oracol-ai-input').focus();
    const token=await getAccessToken();
    if(!token){setStatus('Conectează-te la cont pentru a activa asistentul AI.');return;}
    try{
      const response=await fetch(new URL('api/oracol',document.baseURI).toString());
      const config=await response.json().catch(()=>({}));
      setStatus(config.configured?'Conectat · Groq Free, cu căutare web și calcule':'Adaugă secretul GROQ_API_KEY în Cloudflare Preview pentru a porni AI-ul.');
    }catch(error){setStatus('Conectat · verificarea serviciului AI nu este disponibilă acum.');}
  }
  async function send(e){
    e.preventDefault();if(busy)return;
    const input=$('oracol-ai-input'),text=input.value.trim();if(!text)return;
    const token=await getAccessToken();
    if(!token){
      appendMessage('assistant','Pentru protejarea accesului și a cotei gratuite, conectează-te mai întâi la cont. Deschide Cont din bara de sus și revino aici.');
      setStatus('Autentificare necesară');
      return;
    }
    history.push({role:'user',content:text});
    appendMessage('user',text);input.value='';
    busy=true;$('oracol-ai-send').disabled=true;setStatus('Oracol analizează întrebarea…');
    const pending=appendMessage('assistant','Pregătesc răspunsul…');pending.classList.add('pending');
    try{
      const payload={messages:history.slice(-12),context:$('oracol-ai-context').checked?buildContext():null,webSearch:$('oracol-ai-web').checked};
      const response=await fetch(new URL('api/oracol',document.baseURI).toString(),{
        method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
        body:JSON.stringify(payload)
      });
      const result=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(result.error||('Serviciul AI a răspuns cu '+response.status+'.'));
      const answer=String(result.answer||'').trim();
      if(!answer)throw new Error('Nu am primit un răspuns text. Încearcă din nou.');
      pending.querySelector('.oracol-message-body').textContent=answer;
      pending.classList.remove('pending');
      history.push({role:'assistant',content:answer});
      setStatus('Răspuns gata · poți continua conversația');
    }catch(err){
      pending.remove();
      const message=String(err?.message||err);
      appendMessage('assistant',message);
      setStatus('Nu am putut obține răspunsul');
    }finally{
      busy=false;$('oracol-ai-send').disabled=false;input.focus();
    }
  }
  function init(){mount();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
  window.OracolAI={open,clear(){history.length=0;}};
})();