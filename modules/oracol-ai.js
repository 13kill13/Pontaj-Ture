/* Oracol AI: local browser inference, with no account or API key. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="4.3" ry="8.5"/><path d="M3.8 8.5h16.4M3.8 15.5h16.4"/><circle cx="17.4" cy="6.4" r="1.3" fill="currentColor"/></svg>';
  const history=[];
  let worker=null,ready=false,busy=false,activeMessage=null,requestId=0;
  let readyResolve=null,readyReject=null,replyResolve=null,replyReject=null;

  function escapeHtml(text){return String(text??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
  function setStatus(text,mode=''){
    const status=$('oc-ai-status');if(!status)return;
    status.textContent=text;status.dataset.state=mode;
  }
  function progress(value,text){
    const shell=$('oc-ai-progress-wrap'),bar=$('oc-ai-progress'),label=$('oc-ai-progress-label');
    if(shell)shell.hidden=false;
    if(bar)bar.value=Math.max(0,Math.min(1,Number(value)||0));
    if(label)label.textContent=text||'Descarc modelul local…';
  }
  function addMessage(role,text,pending=false){
    const stream=$('oc-ai-stream');
    const article=document.createElement('article');article.className='oc-ai-message '+role;
    const who=document.createElement('span');who.className='oc-ai-who';who.textContent=role==='assistant'?'ORACOL':'TU';
    const body=document.createElement('div');body.className='oc-ai-body';body.textContent=text;
    if(pending)article.classList.add('is-pending');article.append(who,body);stream.appendChild(article);stream.scrollTop=stream.scrollHeight;
    return {article,body};
  }
  function ensureWorker(){
    if(worker)return worker;
    worker=new Worker('./modules/oracol-local-worker.js',{type:'module',name:'oracol-local-model'});
    worker.onmessage=event=>{
      const data=event.data||{};
      if(data.type==='progress'){
        progress(data.progress,data.text);
        setStatus(data.progress>=1?'Aproape gata — pregătesc modelul local…':'Prima pornire · descarc modelul pe acest dispozitiv…','loading');
      }else if(data.type==='ready'){
        ready=true;$('oc-ai-progress-wrap').hidden=true;
        setStatus('Model pregătit pe dispozitiv · fără cheie API','ready');
        $('oc-ai-prepare').textContent='Model pregătit';$('oc-ai-prepare').disabled=true;
        readyResolve?.();readyResolve=null;readyReject=null;
      }else if(data.type==='unsupported'){
        const error=new Error(data.message||'Browserul nu poate rula AI local.');
        setStatus('AI local indisponibil în acest browser','error');
        $('oc-ai-capability').textContent=error.message+' Încearcă un browser actual cu WebGPU activat.';
        $('oc-ai-prepare').disabled=false;$('oc-ai-prepare').textContent='Încearcă din nou';
        readyReject?.(error);readyResolve=null;readyReject=null;
      }else if(data.type==='token'&&activeMessage&&data.requestId===requestId){
        activeMessage.body.textContent+=data.token;
        $('oc-ai-stream').scrollTop=$('oc-ai-stream').scrollHeight;
      }else if(data.type==='done'&&data.requestId===requestId){
        activeMessage?.article.classList.remove('is-pending');activeMessage=null;
        replyResolve?.();replyResolve=null;replyReject=null;
        setStatus('Răspuns generat pe acest dispozitiv','ready');
      }else if(data.type==='error'){
        const error=new Error(data.message||'AI-ul local nu a putut răspunde.');
        if(data.requestId===requestId){
          activeMessage?.article.remove();activeMessage=null;
          replyReject?.(error);replyResolve=null;replyReject=null;
        }else{
          setStatus('Modelul nu a putut fi pregătit','error');
          $('oc-ai-capability').textContent=error.message;
          $('oc-ai-prepare').disabled=false;$('oc-ai-prepare').textContent='Încearcă din nou';
          readyReject?.(error);readyResolve=null;readyReject=null;
        }
      }
    };
    worker.onerror=event=>{
      const error=new Error(event.message||'Nu am putut porni motorul local de AI.');
      setStatus('Motorul AI nu a pornit','error');$('oc-ai-capability').textContent=error.message;
      $('oc-ai-prepare').disabled=false;$('oc-ai-prepare').textContent='Încearcă din nou';
      readyReject?.(error);replyReject?.(error);readyResolve=null;readyReject=null;replyResolve=null;replyReject=null;
    };
    return worker;
  }
  function prepare(){
    if(ready)return Promise.resolve();
    if(readyResolve)return new Promise((resolve,reject)=>{
      const previousResolve=readyResolve,previousReject=readyReject;
      readyResolve=()=>{previousResolve?.();resolve();};
      readyReject=error=>{previousReject?.(error);reject(error);};
    });
    return new Promise((resolve,reject)=>{
      readyResolve=resolve;readyReject=reject;
      setStatus('Verific compatibilitatea cu dispozitivul…','loading');
      $('oc-ai-prepare').disabled=true;$('oc-ai-prepare').textContent='Pregătesc…';
      ensureWorker().postMessage({type:'prepare'});
    });
  }
  function monthContext(){
    try{
      const c=window.cal?.();if(!c)return '';
      const dim=typeof window.daysInMonth==='function'?window.daysInMonth(c.year,c.month):new Date(c.year,c.month+1,0).getDate();
      const assignments=[];
      for(let d=1;d<=dim;d++){
        const k=typeof window.key==='function'?window.key(c.year,c.month,d):`${c.year}-${String(c.month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
        const raw=c.assignments?.[k],items=Array.isArray(raw)?raw:(raw==null?[]:[raw]);
        if(!items.length)continue;
        const labels=items.map(item=>{
          const id=typeof item==='string'?item:(item?.typeId||item?.type||item?.id);
          const t=id&&window.typeById?.(c,id);return t?.code||t?.name||'tură';
        });
        assignments.push(`${d}: ${labels.join(', ')}`);
      }
      let total='';try{const summary=window.computeMonth?.();if(summary)total=`Ore calculate: ${Number(summary.worked??summary.total??0)||0}.`;}catch(e){}
      return `Calendarul activ: ${c.name||'Calendarul meu'}. Profil: ${c.profession||c.domain||'nespecificat'}. Perioada: ${new Intl.DateTimeFormat('ro-RO',{month:'long',year:'numeric'}).format(new Date(c.year,c.month,1))}. ${total} Ture: ${assignments.join('; ')||'nicio tură marcată'}.`;
    }catch(error){return '';}
  }
  function systemMessage(){
    const context=$('oc-ai-context')?.checked?monthContext():'';
    return [
      'Ești Oracol, un asistent general de limbă română. Răspunde liber la întrebări, ajută la scriere, idei, explicare și planificare. Fii clar și direct.',
      'Modelul rulează local pe dispozitiv și nu poate căuta live pe internet. Dacă întrebarea cere date actuale, spune că nu le poți verifica în această sesiune.',
      'Nu inventa rezultate de pontaj, surse legale sau date lipsă. Rezumatul calendarului este doar context. Nu pretinde că poți schimba aplicația sau calendarul.',
      context?'Rezumatul lunii active: '+context:''
    ].filter(Boolean).join('\n');
  }
  async function send(event){
    event?.preventDefault();if(busy)return;
    const input=$('oc-ai-input'),text=input.value.trim();if(!text)return;
    busy=true;$('oc-ai-send').disabled=true;
    addMessage('user',text);history.push({role:'user',content:text});input.value='';
    activeMessage=addMessage('assistant','Pregătesc modelul local…',true);
    try{
      await prepare();
      const responseMessage=activeMessage;responseMessage.body.textContent='';
      const messages=[{role:'system',content:systemMessage()},...history.slice(-12)];
      requestId++;
      await new Promise((resolve,reject)=>{
        replyResolve=resolve;replyReject=reject;
        ensureWorker().postMessage({type:'chat',requestId,messages});
      });
      history.push({role:'assistant',content:responseMessage.body.textContent});
    }catch(error){
      activeMessage?.article.remove();activeMessage=null;
      addMessage('assistant',error.message||'AI-ul local nu a putut răspunde.');
      setStatus('Încearcă din nou după ce verifici browserul sau memoria liberă.','error');
    }finally{
      busy=false;$('oc-ai-send').disabled=false;input.focus();
    }
  }
  function clear(){history.length=0;$('oc-ai-stream').replaceChildren();addMessage('assistant','Sunt aici. Poți întreba orice, sau îmi poți da contextul lunii active.');}
  function mount(){
    if($('oc-ai-dialog'))return;
    const launcher=document.createElement('button');launcher.type='button';launcher.id='oracol-ai-launcher';launcher.className='oc-ai-launcher';launcher.innerHTML=icon+'<span>AI local</span>';launcher.setAttribute('aria-label','Deschide asistentul Oracol, care rulează local');launcher.setAttribute('aria-haspopup','dialog');
    ($('oc-ai-slot')||$('topbar'))?.appendChild(launcher);
    const dialog=document.createElement('dialog');dialog.id='oc-ai-dialog';dialog.className='oc-ai-dialog';
    dialog.innerHTML=`
      <section class="oc-ai-window">
        <header class="oc-ai-header"><div class="oc-ai-brandmark">${icon}</div><div class="oc-ai-heading"><span>ASISTENT PE DISPOZITIV</span><h2>Întreabă Oracol.</h2><p>Scrie liber. Calendarul este context, nu limită.</p></div><button type="button" class="oc-close" id="oc-ai-close" aria-label="Închide asistentul">×</button></header>
        <div class="oc-ai-engine"><div class="oc-ai-engine-line"><span class="oc-ai-engine-dot"></span><strong>AI LOCAL · FĂRĂ CHEIE API</strong><span id="oc-ai-status">Modelul încă nu a fost încărcat.</span></div><div class="oc-ai-engine-actions"><p id="oc-ai-capability">La prima pornire se descarcă un model pe acest dispozitiv. Este necesar un browser cu WebGPU. După descărcare, răspunsurile se generează aici.</p><button type="button" id="oc-ai-prepare">Pregătește AI-ul local <span>↗</span></button></div><div class="oc-ai-progress-wrap" id="oc-ai-progress-wrap" hidden><progress id="oc-ai-progress" max="1" value="0"></progress><span id="oc-ai-progress-label">Descarc modelul local…</span></div></div>
        <div class="oc-ai-stream" id="oc-ai-stream" aria-live="polite"></div>
        <form class="oc-ai-form" id="oc-ai-form"><label class="oc-ai-context"><input type="checkbox" id="oc-ai-context" checked><span>Folosește sumarul lunii active</span></label><div class="oc-ai-entry"><textarea id="oc-ai-input" rows="2" maxlength="4000" placeholder="Întreabă orice…" aria-label="Mesaj către Oracol AI"></textarea><button type="submit" id="oc-ai-send" aria-label="Trimite mesaj"><span>↗</span></button></div><div class="oc-ai-form-foot"><span>Conversația rămâne în această sesiune de browser.</span><button type="button" id="oc-ai-clear">Conversație nouă</button></div></form>
      </section>`;
    document.body.appendChild(dialog);
    launcher.addEventListener('click',open);
    $('oc-ai-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
    $('oc-ai-prepare').addEventListener('click',()=>prepare().catch(()=>{}));
    $('oc-ai-form').addEventListener('submit',send);
    $('oc-ai-input').addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();$('oc-ai-form').requestSubmit();}});
    $('oc-ai-clear').addEventListener('click',clear);
    clear();
  }
  function open(){
    const dialog=$('oc-ai-dialog');if(!dialog)return;
    dialog.showModal();requestAnimationFrame(()=>$('oc-ai-input')?.focus());
    if(!navigator.gpu)setStatus('Acest browser nu oferă WebGPU pentru AI local.','error');
  }
  function init(){mount();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
  window.OracolAI={open,prepare,clear};
})();
