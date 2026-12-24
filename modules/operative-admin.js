/* Pontaj Ture — Modul Operativ: Ecran prezentare cu lacăt, Formular verificare,
   Chat privat 1-la-1 (cu Realtime) și Panou Administrator (aprobare 1-click + coduri acces). */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function D() { return window.OperativeData || { BRANCHES: [] }; }
  function getSb() {
    if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient;
    if (typeof window !== 'undefined' && window.supabaseClient) return window.supabaseClient;
    return null;
  }
  function getUser() {
    return (typeof currentUser !== 'undefined' && currentUser && !currentUser._offline && !currentUser._p) ? currentUser : null;
  }
  const topics={chat:'Discuții',ideas:'Idei',requests:'Cereri',exchange:'Schimburi'};

  function community(){
    const sb=getSb(), user=getUser();
    if(!sb || !user){uiToast('Conectează-te pentru a folosi comunitatea.', 'err');$('account-btn').click();return;}
    const dlg=document.createElement('dialog');
    dlg.className='pt-community';
    dlg.setAttribute('aria-label','Spațiu de lucru');
    dlg.innerHTML='<div class="hub-title"><strong>Comunitate · spațiu de lucru</strong><button class="mini-btn" aria-label="Închide">✕</button></div>'+
      '<nav class="work-channels" aria-label="Canale">'+Object.entries(topics).map(([v,t])=>'<button type="button" data-channel="'+v+'">'+esc(t)+'</button>').join('')+'</nav>'+
      '<div class="work-tools"><input type="search" aria-label="Caută în canal" placeholder="Caută autor sau mesaj"><button class="mini-btn" data-mine aria-pressed="false">Ale mele</button><button class="mini-btn" data-refresh>Actualizează</button></div>'+
      '<div class="hint" role="status"></div><section tabindex="0" aria-label="Mesaje recente"></section>'+
      '<form><div class="work-tools"><input required maxlength="32" aria-label="Pseudonim" placeholder="Pseudonim"><button type="button" class="mini-btn" data-pattern>Inserează model</button></div>'+
      '<textarea rows="3" required maxlength="650" aria-label="Mesaj"></textarea>'+
      '<div class="work-tools"><small>Vizibil tuturor conturilor. Fără date personale sau operative.</small><output>0/650</output><button type="submit" class="mini-btn primary">Publică</button></div></form>';
    document.body.append(dlg);
    dlg.showModal();
    const find=key=>dlg.querySelector(key);
    const feed=find('section'),form=find('form'),alias=find('form input'),body=find('textarea'),publish=find('[type=submit]');
    const filter=find('[type=search]'),mine=find('[data-mine]'),status=find('[role=status]');
    const patterns={
      chat:'Subiect · \nÎntrebare · ',
      ideas:'Propunere · \nCe ar rezolva · \nExemplu · ',
      requests:'Am nevoie de · \nPână când · \nCe am încercat · ',
      exchange:'Ofer · \nCaut · \nPerioadă · \nCondiții · '
    };
    const drafts={};
    let topic='chat',revision=0,rows=[],scope,own=false;
    const count=()=>{find('output').textContent=body.value.length+'/650';find('[data-pattern]').disabled=!!body.value.trim();};
    body.oninput=count;
    find('[data-pattern]').onclick=()=>{
      if(!body.value.trim()){body.value=patterns[topic];count();}
      body.focus();
    };
    const normalize=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    function show(){
      const words=normalize(filter.value).split(/\s+/).filter(Boolean);
      feed.replaceChildren();
      for(const post of rows){
        if(own && post.user_id!==user.id)continue;
        if(!words.every(w=>normalize(post.alias+' '+post.body).includes(w)))continue;
        const el=document.createElement('article');
        el.innerHTML='<header><b></b> <small></small></header><p></p><footer><button class="mini-btn">Răspunde</button></footer>';
        el.classList.toggle('mine',user.id===post.user_id);
        el.querySelector('b').textContent=post.alias;
        el.querySelector('small').textContent=fmtTime(post.created_at);
        el.querySelector('p').textContent=post.body;
        el.querySelector('button').onclick=()=>{
          const prefix='@'+post.alias+' · '+post.body.slice(0,70).replace(/\s+/g,' ')+(post.body.length>70?'…':'')+'\n';
          if(prefix.length+body.value.length>650)return uiToast('Scurtează mesajul înainte să citezi.', 'err');
          body.value=prefix+body.value;count();body.focus();
        };
        if(post.user_id===user.id || hasRole(post.topic) || scope===post.topic){
          const del=document.createElement('button');
          del.className='mini-btn';del.textContent='Șterge';
          del.onclick=async()=>{
            if(!confirm('Ștergi mesajul?')) return;
            const r=await sb.from('pt_posts').delete().eq('id',post.id).select('id');
            if(!r.data?.length) uiToast('Mesajul nu a fost șters.', 'err');
            read();
          };
          el.querySelector('footer').append(del);
        }
        feed.append(el);
      }
      status.textContent=rows.length?feed.childElementCount+' din '+rows.length+' mesaje recente':'Niciun mesaj în acest canal. Începe conversația.';
    }
    async function read(){
      const current=++revision;
      status.textContent='Se încarcă…';
      try{
        const [posts,role]=await Promise.all([sb.from('pt_posts').select('*').eq('topic',topic).order('created_at',{ascending:false}).limit(60),sb.from('pt_roles').select('scope').eq('user_id',user.id).maybeSingle()]);
        if(current!==revision || !dlg.open || user.id!==getUser()?.id)return;
        if(posts.error)throw posts.error;
        rows=posts.data||[];scope=role.data?.scope;show();feed.scrollTop=0;
      }catch{if(current===revision) status.textContent='Canal indisponibil. Încearcă din nou cu Actualizează.';}
    }
    filter.oninput=show;
    mine.onclick=()=>{own=!own;mine.setAttribute('aria-pressed',String(own));show();};
    const channels=dlg.querySelectorAll('[data-channel]');
    channels.forEach(btn=>btn.onclick=()=>{
      drafts[topic]=body.value;
      topic=btn.dataset.channel;
      channels.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      body.value=drafts[topic]||'';count();
      body.placeholder=patterns[topic].split(' ·')[0]+'…';
      rows=[];filter.value='';feed.replaceChildren();read();
    });
    form.onsubmit=async e=>{
      e.preventDefault();
      if(user.id!==getUser()?.id)return dlg.close();
      if(!alias.value.trim()||!body.value.trim()||publish.disabled)return;
      publish.disabled=body.disabled=find('[data-pattern]').disabled=true;
      channels.forEach(b=>b.disabled=true);
      try{
        const r=await sb.from('pt_posts').insert({topic,alias:alias.value.trim(),body:body.value.trim()});
        if(r.error)throw r.error;
        body.value='';count();filter.value='';read();
      }catch{uiToast('Mesajul nu a fost publicat. Textul este păstrat în editor.', 'err');}
      finally{publish.disabled=body.disabled=false;count();channels.forEach(b=>b.disabled=false);}
    };
    find('[data-refresh]').onclick=read;
    dlg.querySelector('button').onclick=()=>dlg.close();
    dlg.onclose=()=>dlg.remove();
    channels[0].click();
  }
  $('community-open').onclick=community;

  function photoControl(){
    return '<details class="full op-options"><summary>Fotografie opțională · doar la solicitarea administratorului</summary>'+
      '<p>Trimite numai dacă instituția permite. Acoperă datele care nu sunt necesare verificării. Imaginea este accesibilă doar contului tău și administratorului, până la decizie sau cel mult 24 h. Ștergerea înregistrării expirate rulează la fiecare 10 minute.</p>'+
      '<input type="file" id="opr-photo" accept="image/jpeg,image/png,image/webp" capture="environment">'+
      '<label><input type="checkbox" id="opr-confirm"> Am permisiunea să transmit această imagine pentru verificare.</label></details>';
  }
  async function preparePhoto(){
    const file=$('opr-photo')?.files?.[0];
    if(!file)return null;
    if(!$('opr-confirm').checked || !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>12000000)
      throw Error('Verifică permisiunea și formatul imaginii (JPG, PNG, WebP, max. 12 MB).');
    const bitmap=await createImageBitmap(file);
    const scale=Math.min(1,1080/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
    const jpeg=canvas.toDataURL('image/jpeg',.76).split(',')[1];
    if(!jpeg || jpeg.length>600000)throw Error('Imagine prea mare. Decupează zona necesară.');
    return jpeg;
  }
  async function uploadPhoto(jpeg,uid){
    if(!jpeg)return;
    if(!uid || uid!==getUser()?.id)throw Error('Cont schimbat. Verifică cererea.');
    const {error}=await getSb().from('pt_verification').insert({jpeg});
    if(error)throw Error('Cererea există, dar imaginea nu a fost încărcată. Verifică dacă există deja o fotografie.');
    if($('opr-photo')) $('opr-photo').value='';
    if($('opr-confirm'))$('opr-confirm').checked=false;
  }
  function fmtTime(iso) {
    if (!iso) return '';
    try {
      var d = new Date(iso);
      return d.toLocaleDateString('ro-RO', { day: '2-digit', month: '2-digit' }) + ' ' +
        d.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }
  function branchLabel(id) {
    var b = (D().BRANCHES || []).find(function (x) { return x.id === id; });
    return b ? (b.icon + ' ' + b.name) : (id || 'MAI / General');
  }

  var state = {
    isAdmin: false,
    myAccess: null,
    adminAlerts: 0,
    pendingCount: 0,
    unreadUser: 0,
    myMessages: [],
    adminRequests: [],
    adminFilter: 'all',
    selectedReqUserId: null,
    adminMessages: [],
    adminCodes: [],
    adminSubView: 'requests', // 'requests' | 'codes'
    rtChannel: null,
    rtBoundUserId: null
  };

  /* ---------- Notificări & Sincronizare Supabase ---------- */
  function notifyDesktop(title, body) {
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body: body, icon: 'icon-192.png' });
      }
    } catch (e) {}
  }

  function updateNavBadge() {
    var link = $('nav-operativ');
    if (!link) return;
    var verified = window.OperativeModule && OperativeModule.isVerified();
    var badgeCount = state.isAdmin ? state.adminAlerts : (state.unreadUser || 0);
    var html = '<span class="nav-ico" aria-hidden="true">◈</span><span>Operativ';
    if (!verified) html += ' <span class="op-nav-lock" aria-hidden="true">🔒</span>';
    if (badgeCount > 0) html += ' <span class="op-nav-alert" title="Cereri sau mesaje necitite">' + badgeCount + '</span>';
    html += '</span>';
    link.innerHTML = html;
    if(window.PontajWorkspace)link.querySelector('.nav-ico').innerHTML=PontajWorkspace.icon('operativ');
    link.style.display = '';
    var sec = $('sec-operativ');
    if (sec) sec.classList.remove('op-locked');
  }

  var lastStatusSig = '';
  var rtDebounce = null;
  var adminLoading = false;

  async function refreshStatus(quiet) {
    var sb = getSb(), u = getUser();
    if (!sb || !u) {
      state.isAdmin = false; state.roles=[]; state.rightsUid=null;
      state.myAccess = null;
      state.adminAlerts = 0;
      state.pendingCount = 0;
      state.unreadUser = 0;
      lastStatusSig = '';
      stopRealtime();
      updateNavBadge();
      return;
    }
    try {
      if (window.OperativeModule && OperativeModule.isVerified() && $('operativ-root')?.querySelector('.op-showcase')) OperativeModule.render();
      const [r,permissions]=await Promise.all([sb.rpc('get_operative_my_status'),sb.rpc('pt_rights')]);
      if(permissions.error||!permissions.data)throw Error('Drepturi indisponibile');
      if (r.error) throw r.error;
      if (!getUser() || getUser().id !== u.id) return;
      var d = r.data || {};
      var prevAlerts = state.adminAlerts;
      var prevIsAdmin = state.isAdmin;
      const rights=permissions.data;
      if(state.rightsUid!==u.id){state.adminRequests=[];state.adminCodes=[];state.selectedReqUserId=null;}
      const changedRights=state.rightsUid!==u.id||JSON.stringify(rights)!==state.rightsSig;
      state.rightsUid=u.id;state.rightsSig=JSON.stringify(rights);state.roles=rights.roles||[];
      state.isAdmin = !!d.is_admin && !!rights.owner;
      state.myAccess = state.isAdmin?{...d.access,approved:true,status:'approved',branch:d.access?.branch||'all'}:d.access||null;
      state.adminAlerts = Number(d.admin_alerts) || 0;
      state.pendingCount = Number(d.pending_count) || 0;
      state.unreadUser = (d.access && Number(d.access.unread_user)) || 0;

      var grantedNow = false;
      var approved = state.myAccess && state.myAccess.approved === true && (!state.myAccess.status || state.myAccess.status === 'approved');
      var revoked = !approved && window.OperativeModule && OperativeModule.isVerified();
      if (revoked) {
        OperativeModule.grantVerified(null);
      }
      if (approved && window.OperativeModule) {
        if (changedRights || !OperativeModule.isVerified() || state.lastBranch !== state.myAccess.branch) {
          state.lastBranch = state.myAccess.branch;
          grantedNow = true;
          OperativeModule.grantVerified({
            verified: true,
            method: 'supabase',rights,
            branch: (state.myAccess && state.myAccess.branch) || 'all',
            label: state.isAdmin ? 'Administrator Pontaj Ture' : ((state.myAccess && state.myAccess.note) || 'Cont aprobat'),
            verifiedAt: (state.myAccess && state.myAccess.updated_at) || new Date().toISOString()
          });
          if (!quiet && typeof uiToast === 'function') {
            uiToast(state.isAdmin ? '👑 Conectat ca Administrator — Modulul Operativ și Panoul Admin sunt active.' : '🛡️ Accesul Operativ a fost aprobat și salvat offline!', 'ok');
          }
        }
      }

      if (state.isAdmin && state.adminAlerts > prevAlerts && !quiet) {
        var msg = '🔔 Ai ' + state.adminAlerts + (state.adminAlerts === 1 ? ' cerere/mesaj nou' : ' cereri/mesaje noi') + ' în Modulul Operativ → Admin.';
        if (typeof uiToast === 'function') uiToast(msg, 'ok');
        notifyDesktop('Pontaj Ture — Modul Operativ', msg);
      }

      startRealtime(u.id);
      updateNavBadge();

      var sig = JSON.stringify([state.isAdmin, state.adminAlerts, state.unreadUser, state.myAccess && state.myAccess.status, state.myAccess && state.myAccess.approved]);
      var changed = sig !== lastStatusSig;
      lastStatusSig = sig;

      // Nu re-randăm tot #sec-operativ dacă suntem deja în #op-admin-root (evită sacadarea!)
      var adminMounted = !!$('op-admin-root');
      if (window.OperativeModule && (revoked || grantedNow || changedRights || (prevIsAdmin !== state.isAdmin) || (changed && !adminMounted))) {
        OperativeModule.render();
      } else if (adminMounted && changed) {
        var admTabBtn = document.querySelector('.op-subtabs [data-st="admin"]');
        if (admTabBtn) {
          admTabBtn.innerHTML = '👑 Admin' + (state.adminAlerts ? (' <b class="op-nav-alert">' + state.adminAlerts + '</b>') : '');
        }
      }
    } catch (e) {
      updateNavBadge();
    }
  }

  function stopRealtime() {
    if (rtDebounce) { clearTimeout(rtDebounce); rtDebounce = null; }
    var sb = getSb();
    if (state.rtChannel && sb) {
      try { sb.removeChannel(state.rtChannel); } catch (e) {}
    }
    state.rtChannel = null;
    state.rtBoundUserId = null;
  }

  function scheduleRealtimeSync(withAdminList) {
    if (rtDebounce) clearTimeout(rtDebounce);
    rtDebounce = setTimeout(function () {
      rtDebounce = null;
      refreshStatus(false);
      if (withAdminList && state.isAdmin && $('op-admin-root') && !adminLoading) {
        loadAdminData(true);
      }
    }, 900);
  }

  function startRealtime(uid) {
    var sb = getSb();
    if (!sb || typeof sb.channel !== 'function' || state.rtBoundUserId === uid) return;
    stopRealtime();
    state.rtBoundUserId = uid;
    try {
      state.rtChannel = sb.channel('operative-live-' + uid)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'operative_access' }, function () {
          scheduleRealtimeSync(true);
        })
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'operative_messages' }, function (payload) {
          var row = payload && payload.new;
          if (!row) return;
          if (state.isAdmin && row.sender_role === 'user') {
            scheduleRealtimeSync(true);
            if (state.selectedReqUserId === row.request_user_id) loadMessages(row.request_user_id, true);
          } else if (!state.isAdmin && row.request_user_id === uid && row.sender_role === 'admin') {
            if (typeof uiToast === 'function') uiToast('💬 Mesaj nou de la Administrator în Modulul Operativ!', 'ok');
            notifyDesktop('Pontaj Ture — Răspuns Administrator', row.body);
            scheduleRealtimeSync(false);
            loadMessages(uid, false);
          }
        })
        .subscribe();
    } catch (e) {}
  }

  async function loadMessages(requestUserId, isAdminView) {
    var sb = getSb();
    if (!sb || !requestUserId) return;
    try {
      var r = await sb.from('operative_messages')
        .select('id,request_user_id,sender_role,body,created_at')
        .eq('request_user_id', requestUserId)
        .order('created_at', { ascending: true })
        .limit(80);
      if (r.error) throw r.error;
      if (isAdminView) {
        state.adminMessages = r.data || [];
        renderAdminChatBox();
      } else {
        state.myMessages = r.data || [];
        renderUserChatBox();
      }
      // Apelăm mark_operative_read DOAR când chiar există mesaje necitite (previne bucla Realtime!)
      var needMark = false;
      if (isAdminView) {
        var reqObj = state.adminRequests.find(function (x) { return x.user_id === requestUserId; });
        if (reqObj && Number(reqObj.unread_admin) > 0) {
          reqObj.unread_admin = 0;
          needMark = true;
        }
      } else if (state.unreadUser > 0) {
        state.unreadUser = 0;
        needMark = true;
      }
      if (needMark) {
        sb.rpc('mark_operative_read', { p_request_user_id: requestUserId }).then(function () {
          updateNavBadge();
        });
      }
    } catch (e) {}
  }

  /* ---------- 1. Ecran Prezentare cu Lacăt + Formular Verificare + Chat Privat ---------- */
  function renderLockedShowcase(host) {
    var u = getUser();
    var acc = state.myAccess;
    var hasReq = !!(acc && (acc.status === 'pending' || acc.status === 'rejected'));

    var featureCards = [
      ['⚖️', 'Legislație & Fapte Contravenționale (Offline)', '30+ articole filtrate pe arme (Poliția de Frontieră, Rutieră, Ordine Publică, Jandarmerie, ISU, OG 2/2001), competențe, regulă minor, cuantum + ½ în 15 zile și link oficial legislatie.just.ro.'],
      ['📝', 'Wizard Proces-Verbal (5 pași · 3 exemplare A4)', 'Modele completate și albe/necompletate pe arme (inclusiv model IGPF cu Înștiințare de plată + Dovadă), concurs de contravenții, slider amendă și validator anti-nulitate OG 2/2001.'],
      ['🪪', 'Scanare locală CI / Pașaport (MRZ) & CNP', 'Extrage automat nume, serie/număr, cetățenie și CNP 100% local pe dispozitiv, cu detecție automată contravenient minor. Zero date personale salvate în cloud.'],
      ['📋', 'Proceduri Operative pe Arme (Offline)', 'Checklist-uri operative de intervenție și control pe teren, disponibile fără conexiune la internet.'],
      ['🌐', 'Hub Verificări (Offline + Web Verificări)', 'Decodoare offline CNP / VIN / MRZ + acces rapid către RAR ITP, AIDA RCA, TollRo Rovinietă, IGPR Auto Furate, Persoane Urmărite și PRADO UE.']
    ].map(function (f) {
      return '<div class="op-teaser-card">' +
        '<div class="op-teaser-head"><span class="op-teaser-ico">' + f[0] + '</span><b>' + esc(f[1]) + '</b><span class="op-lock-pill">🔒 Verificat</span></div>' +
        '<p>' + esc(f[2]) + '</p>' +
      '</div>';
    }).join('');

    var verifyRightHtml = '';
    if (!u) {
      verifyRightHtml =
        '<p class="hint" style="margin:0 0 10px">Pentru a solicita verificarea și a discuta în <b>chat privat</b> cu administratorul, conectează-te sau creează un cont gratuit (durează 30 de secunde).</p>' +
        '<button type="button" class="mini-btn primary" id="op-lock-login">Conectare sau cont nou</button>' +
        '<p class="hint" style="margin:10px 0 0;font-size:11.5px">După aprobare, accesul se salvează local pe dispozitiv și funcționează și <b>100% offline</b>.</p>';
    } else if (!hasReq) {
      verifyRightHtml =
        '<p class="hint" style="margin:0 0 8px">Conectat ca <b>' + esc(u.email) + '</b>. Completează cererea de mai jos — administratorul primește notificare imediat și poți continua în chat privat pentru confirmare.</p>' +
        '<div class="op-form-grid">' +
          '<label>Armă / Structură' +
            '<select id="opr-branch">' +
              (D().BRANCHES || []).filter(function (b) { return b.id !== 'all'; }).map(function (b) {
                return '<option value="' + b.id + '">' + b.icon + ' ' + esc(b.name) + '</option>';
              }).join('') +
            '</select>' +
          '</label>' +
          '<label>Grad / Nume orientativ<input type="text" id="opr-name" maxlength="100" placeholder="ex. Ag. Popescu A." /></label>' +
          '<label>Structură / Unitate (opțional)<input type="text" id="opr-unit" maxlength="100" placeholder="ex. IPJ / SPF / IJJ / ISU…" /></label>' +
          '<label>Contact pentru verificare (WhatsApp / Tel / Email)<input type="text" id="opr-contact" maxlength="140" placeholder="ex. email instituțional sau nr. WhatsApp" /></label>' +
          '<p class="full hint">Pentru verificarea identității și a calității de personal autorizat, precum și a eligibilității pentru accesul la categoria Operativ, poate fi solicitată o fotografie a legitimației de serviciu. Imaginea va fi utilizată exclusiv în cadrul procesului de verificare a cererii de acces.</p>' +
          photoControl() +
          '<label class="full">Mesaj către administrator (fără date clasificate sau CNP!)' +
            '<textarea id="opr-msg" rows="2" placeholder="Salut! Doresc acces la Modulul Operativ — putem confirma prin…"></textarea>' +
          '</label>' +
        '</div>' +
        '<div class="row wrap-row" style="gap:8px;margin-top:8px">' +
          '<button type="button" class="mini-btn primary" id="opr-submit">📩 Trimite cererea & Deschide chat privat</button>' +
        '</div>' +
        '<div id="opr-status" class="hint" style="margin:6px 0 0"></div>';
    } else {
      var stCls = acc.status === 'rejected' ? 'err' : 'warn';
      var stTxt = acc.status === 'rejected'
        ? '❌ Cererea anterioară nu a fost aprobată momentan. Poți răspunde administratorului mai jos pentru clarificări.'
        : '⏳ Cererea ta de verificare este în așteptare. Administratorul a fost notificat — folosește chatul privat de mai jos pentru detalii de confirmare.';
      verifyRightHtml =
        '<div class="op-alert ' + stCls + '" style="margin-bottom:8px">' + stTxt +
          (acc.admin_note ? ('<br><b>Notă administrator:</b> ' + esc(acc.admin_note)) : '') +
        '</div>' +
        (acc.status==='pending'?photoControl()+'<button class="mini-btn" id="photo-send">Atașează fotografia</button> <button class="mini-btn" id="photo-delete">Retrage fotografia</button>':'')+
        '<div class="op-chat-wrap">' +
          '<div class="op-chat-head"><b>Mesaje cu administratorul</b><button type="button" class="mini-btn" id="opr-recheck">↻ Verifică aprobarea</button></div>' +
          '<div id="op-user-chat-log" class="op-chat-log"><p class="hint">Se încarcă conversația…</p></div>' +
          '<div class="op-chat-send">' +
            '<input type="text" id="op-user-chat-in" maxlength="1500" placeholder="Scrie un mesaj privat către administrator…" />' +
            '<button type="button" class="mini-btn primary" id="op-user-chat-go">Trimite</button>' +
          '</div>' +
        '</div>';
    }

    host.innerHTML =
      '<div class="op-showcase">' +
        '<div class="op-hero-lock"><h2>Acces Operativ</h2><p>' + (u ? 'Accesul se activează după aprobarea contului sau validarea unui cod.' : 'Conectează-te pentru a verifica aprobarea contului sau folosește un cod de acces.') + '</p></div>' +
        '<details><summary>Ce conține modulul</summary><div class="op-teaser-grid">' + featureCards + '</div></details>' +
        '<div class="op-unlock-grid">' +
          '<div class="op-wiz-card">' +
            '<h3>Cod de acces</h3>' +
            '<p class="hint" style="margin:0">Folosește codul primit de la administrator. După validare ai acces și offline pe acest dispozitiv.</p>' +
            '<div class="row wrap-row" style="gap:8px">' +
              '<input type="text" id="op-inline-code" class="grow" placeholder="ex. MAI-XXXX-2026" autocomplete="off" style="min-height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--border);background:var(--bg-input);color:var(--text-main);font-weight:700;text-transform:uppercase" />' +
              '<button type="button" class="mini-btn primary" id="op-inline-redeem">Activează</button>' +
            '</div>' +
            '<div id="op-inline-msg" class="hint" style="margin:0"></div>' +
          '</div>' +
          '<div class="op-wiz-card">' +
            '<h3>Verificare cont și mesaje</h3>' +
            verifyRightHtml +
          '</div>' +
        '</div>' +
        '<p class="hint" style="margin:4px 0 0;font-size:11.5px;text-align:center"><b>Disclaimer:</b> Pontaj Ture este o aplicație independentă și NU reprezintă MAI, Poliția Română, Poliția de Frontieră, Jandarmeria, ISU sau ANP. Nu introduceți date clasificate în formularul de contact.</p>' +
      '</div>';

    // Bind Activare cu cod inline
    var rbtn = $('op-inline-redeem');
    if (rbtn) rbtn.onclick = async function () {
      var code = ($('op-inline-code').value || '').trim();
      var mEl = $('op-inline-msg');
      if (!code) { mEl.textContent = '⚠ Introdu codul de acces.'; mEl.style.color = '#d93838'; return; }
      var sb = getSb();
      if (!sb) { mEl.textContent = '⚠ Necesită conexiune la internet pentru prima activare.'; mEl.style.color = '#d93838'; return; }
      mEl.textContent = 'Se verifică codul…'; mEl.style.color = '';
      try {
        var r = await sb.rpc('redeem_operative_code', { p_code: code });
        if (r.error) throw r.error;
        var d = r.data || {};
        if (!d.ok) { mEl.textContent = '⚠ ' + (d.error || 'Cod invalid.'); mEl.style.color = '#d93838'; return; }
        if (window.OperativeModule) {
          if(getUser()) { await refreshStatus(true); if(!OperativeModule.isVerified()){mEl.textContent='Verifică statutul contului.';return;} }
          else OperativeModule.grantVerified({ verified: true, method: 'code', branch: d.branch || 'mai', label: d.label || 'Verificat', verifiedAt: d.verified_at || new Date().toISOString() });
          if (typeof uiToast === 'function') uiToast('🛡️ Modulul Operativ a fost activat! Funcționează acum și offline.', 'ok');
          OperativeModule.render();
        }
        updateNavBadge();
      } catch (err) {
        mEl.textContent = '⚠ Eroare: ' + (err && err.message ? err.message : 'verifică conexiunea.');
        mEl.style.color = '#d93838';
      }
    };

    var lbtn = $('op-lock-login');
    if (lbtn) lbtn.onclick = function () { if (typeof openAccountModal === 'function') openAccountModal(); };

    if($('photo-send')) $('photo-send').onclick=async()=>{
      try{
        const uid=getUser()?.id,jpeg=await preparePhoto();
        if(!jpeg)throw Error('Alege o fotografie.');
        await uploadPhoto(jpeg,uid);uiToast('Imagine atașată.', 'ok');
      }catch(e){uiToast(e.message,'err');}
    };
    if($('photo-delete')) $('photo-delete').onclick=async()=>{
      const r=await getSb().from('pt_verification').delete().eq('user_id',getUser().id);
      uiToast(r.error?'Retragerea a eșuat.':'Nu mai există imagine atașată.',r.error?'err':'ok');
    };
    var subBtn = $('opr-submit');
    if (subBtn) subBtn.onclick = async function () {
      var sb = getSb();
      var stEl = $('opr-status');
      if (!sb || !getUser()) { stEl.textContent = '⚠ Conectează-te întâi în cont.'; stEl.style.color = '#d93838'; return; }
      var msg = ($('opr-msg').value || '').trim();
      var contact = ($('opr-contact').value || '').trim();
      if (!msg && !contact) { stEl.textContent = '⚠ Completează o metodă de contact sau un scurt mesaj pentru administrator.'; stEl.style.color = '#d93838'; return; }
      subBtn.disabled = true;
      stEl.textContent = 'Se trimite cererea…'; stEl.style.color = '';
      try {
        const uid=getUser().id,jpeg=await preparePhoto();
        if(getUser()?.id!==uid)throw Error('Cont schimbat.');
        var r = await sb.rpc('submit_operative_request', {
          p_branch: $('opr-branch').value || 'mai',
          p_full_name: ($('opr-name').value || '').trim(),
          p_unit: ($('opr-unit').value || '').trim(),
          p_contact_info: contact,
          p_message: msg || ('Solicit acces operativ (' + branchLabel($('opr-branch').value) + '). Contact: ' + contact)
        });
        if (r.error) throw r.error;
        if (r.data && !r.data.ok) throw new Error(r.data.error || 'Eroare trimitere');
        try {await uploadPhoto(jpeg,uid);}catch(e){uiToast(e.message,'err');await refreshStatus(true);return;}
        if (typeof uiToast === 'function') uiToast('📩 Cererea a fost trimisă administratorului! Poți scrie oricând în chatul privat.', 'ok');
        await refreshStatus(true);
        if (window.OperativeModule) OperativeModule.render();
      } catch (err) {
        subBtn.disabled = false;
        stEl.textContent = '⚠ ' + (err && err.message ? err.message : 'Eroare conexiune.');
        stEl.style.color = '#d93838';
      }
    };

    var recheck = $('opr-recheck');
    if (recheck) recheck.onclick = async function () {
      await refreshStatus(false);
      if (u) await loadMessages(u.id, false);
      if (window.OperativeModule && !OperativeModule.isVerified() && typeof uiToast === 'function') {
        uiToast('⏳ Cererea este încă în verificare. Vei fi notificat imediat ce administratorul o aprobă.', 'ok');
      }
    };

    var uSend = $('op-user-chat-go'), uIn = $('op-user-chat-in');
    if (uSend && uIn && u) {
      var doSendUser = async function () {
        var txt = (uIn.value || '').trim();
        if (!txt) return;
        uSend.disabled = true;
        try {
          var r = await getSb().rpc('send_operative_message', { p_request_user_id: u.id, p_body: txt });
          if (r.error) throw r.error;
          uIn.value = '';
          await loadMessages(u.id, false);
        } catch (err) {
          if (typeof uiToast === 'function') uiToast('⚠ Eroare trimitere mesaj: ' + (err.message || ''), 'err');
        }
        uSend.disabled = false;
      };
      uSend.onclick = doSendUser;
      uIn.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); doSendUser(); } };
      loadMessages(u.id, false);
    }
  }

  function renderUserChatBox() {
    var log = $('op-user-chat-log');
    if (!log) return;
    if (!state.myMessages.length) {
      log.innerHTML = '<p class="hint" style="margin:0">Nu există încă mesaje. Scrie-i administratorului mai jos.</p>';
      return;
    }
    log.innerHTML = state.myMessages.map(function (m) {
      var mine = m.sender_role === 'user';
      return '<div class="op-msg ' + (mine ? 'mine' : 'theirs') + '">' +
        '<div class="op-msg-meta">' + (mine ? 'Tu' : '👑 Administrator') + ' · ' + esc(fmtTime(m.created_at)) + '</div>' +
        '<div class="op-msg-body">' + esc(m.body).replace(/\n/g, '<br>') + '</div>' +
      '</div>';
    }).join('');
    log.scrollTop = log.scrollHeight;
  }

  /* ---------- 2. Panou Administrator (Cereri + Chat Privat + Manager Coduri) ---------- */
  var lastAdminSig = '';
  function hasRole(role){
    return !!getUser() && state.rightsUid===getUser().id && (state.isAdmin||state.roles?.includes('coadmin')||state.roles?.includes(role));
  }
  const hasPanel=()=>hasRole('approve')||hasRole('audit')||Object.keys(topics).some(hasRole);
  const adminRules='<p class="pt-policy">Verifică identitatea și unitatea înainte de aprobare. Cere clarificări pentru date incomplete. Nu publica acte sau date personale în comunitate. Elimină doar spamul, abuzurile și datele expuse. Modificările sunt înregistrate.</p>';
  async function roleEditor(node,id){
    const rpc=values=>getSb().rpc('pt_set_permissions',{p_user_id:id,p_values:values});
    const result=await rpc(null);
    if(!node.isConnected)return;
    const rights=result.data;
    if(result.error||!rights){node.textContent='Drepturi indisponibile. Reîncarcă panoul.';return;}
    if(rights.owner){node.textContent='Administrator principal · acces integral protejat';return;}
    const entries=list=>Object.fromEntries(list.filter(x=>x.id!=='all').map(x=>[x.id,x.name]));
    const sets=[
      ['roles','Roluri cumulative',{coadmin:'CoAdmin',approve:'Aprobă cereri',audit:'Citește și exportă jurnalul',...Object.fromEntries(Object.entries(topics).map(([v,t])=>[v,'Moderator · '+t]))}],
      ['branches','Structuri',entries(D().BRANCHES)],
      ['menus','Meniuri Operativ',{leg:'Legislație',pv:'Proces-verbal',proc:'Proceduri',verify:'Verificări'}],
      ['categories','Categorii legislative',entries(OperativeLaws.CATEGORIES)]
    ];
    node.innerHTML='<h3>Roluri și limite</h3><p>CoAdmin poate modera toate canalele, aproba cereri și consulta jurnalul. Numai administratorul principal gestionează roluri, coduri și revocări. Rolurile sunt active după aprobare. Accesul la propriul statut rămâne disponibil.</p>'+
      sets.map(([key,title,values])=>'<fieldset><legend>'+title+'</legend>'+Object.entries(key==='roles'?values:{'*':'Toate, inclusiv cele viitoare',...values}).map(([value,label])=>
        '<label><input type="checkbox" name="'+key+'" value="'+esc(value)+'" '+(rights[key]?.includes(value)?'checked':'')+'> '+esc(label)+'</label>').join('')+'</fieldset>').join('')+
        '<button type="button" class="mini-btn primary">Salvează drepturile</button><output role="status"></output>';
    for(const box of node.querySelectorAll('fieldset')){
      const all=box.querySelector('[value="*"]');
      if(!all)continue;
      all.onchange=()=>box.querySelectorAll('input:not([value="*"])').forEach(el=>{
        el.disabled=all.checked;
        if(all.checked)el.checked=false;
      });
      all.onchange();
    }
    const save=node.querySelector('button');
    save.onclick=async()=>{
      const values=Object.fromEntries(sets.map(([key])=>[key,[...node.querySelectorAll('input[name="'+key+'"]:checked')].map(t=>t.value)]));
      const msg=node.querySelector('output');
      if(!values.branches.length || !values.categories.length || !values.menus.length){
        msg.textContent='Selectează cel puțin o structură, un meniu și o categorie. Pentru retragerea completă folosește Revocă accesul.';return;
      }
      save.disabled=true;
      const res=await rpc(values);
      save.disabled=false;
      msg.textContent=res.error?'Salvarea a eșuat. Verifică drepturile.':'Drepturi salvate.';
    };
  }
  async function showLog(node){
    const rows=[];
    node.innerHTML='<h3>Jurnal modificări</h3><p>Se încarcă…</p>';
    let cursor;
    do{
      let req=getSb().from('pt_history').select('*').order('id',{ascending:false}).limit(250);
      if(cursor)req=req.lt('id',cursor);
      const r=await req;
      if(!node.isConnected||!hasRole('audit'))return;
      if(r.error){node.textContent='Jurnal indisponibil.';return;}
      rows.push(...r.data);
      cursor=r.data.length===250?r.data.at(-1).id:null;
    }while(cursor);
    node.innerHTML='<h3>Jurnal modificări · '+rows.length+'</h3><button class="mini-btn" id="pt-export-log">Export JSON</button><div class="pt-log"></div><button class="mini-btn" id="pt-more-log">Mai multe</button>';
    const list=node.querySelector('.pt-log'), more=node.querySelector('#pt-more-log');
    const who=id=>state.adminRequests.find(x=>x.user_id===id)?.email||id||'Sistem';
    let index=0;
    more.onclick=()=>{
      for(const row of rows.slice(index,index+30)){
        const line=document.createElement('article');
        const info=document.createElement('small');
        info.textContent=new Date(row.created_at).toLocaleString('ro-RO')+' · '+who(row.actor)+' → '+who(row.target);
        line.append(info,document.createElement('br'),row.action);
        list.append(line);
      }
      index+=30;more.hidden=index>=rows.length;
    };
    more.click();
    node.querySelector('#pt-export-log').onclick=()=>{
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}));
      link.download='jurnal-operativ-'+new Date().toISOString().slice(0,10)+'.json';
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    };
  }
  async function delegated(node,id=null,approve=null){
    node.inert=true;
    const r=await getSb().rpc('pt_pending',{p_user_id:id,p_approve:approve});
    node.inert=false;
    if(!node.isConnected||!hasRole('approve'))return;
    if(r.error){node.textContent='Cerere indisponibilă sau drepturi modificate. Reîmprospătează.';return;}
    node.innerHTML='<h3>Cereri în verificare · '+r.data.length+'</h3><p>Aprobarea acordă numai structura cerută, în limitele meniurilor și categoriilor tale. Nu transmite roluri. Dacă nu poți verifica identitatea, lasă cererea administratorului.</p>';
    for(const row of r.data){
      const item=document.createElement('article');
      item.innerHTML='<b>'+esc(row.name||'Solicitant')+'</b><p>'+esc(row.unit||'Unitate nespecificată')+' · '+esc(branchLabel(row.branch))+'</p>';
      for(const ok of [true,false]){
        const b=document.createElement('button');b.className='mini-btn'+(ok?' primary':' danger');b.textContent=ok?'Aprobă':'Respinge';
        b.onclick=async()=>{
          if(await uiChoice('Confirmi decizia pentru '+(row.name||'solicitant')+'?', [b.textContent,'Înapoi'])===0&&node.isConnected)delegated(node,row.id,ok);
        };
        item.append(b);
      }
      node.append(item);
    }
  }
  async function loadAdminData(silent) {
    var sb = getSb();
    if (!sb || !hasPanel() || adminLoading) return;
    if(!state.isAdmin){paintAdminRoot($('op-admin-root'));return;}
    const owner=getUser().id;
    adminLoading = true;
    try {
      var r1 = await sb.rpc('admin_list_operative_requests');
      if(getUser()?.id!==owner||!state.isAdmin)return;
      if (!r1.error && r1.data && r1.data.ok) {
        state.adminRequests = r1.data.requests || [];
        if (!state.selectedReqUserId && state.adminRequests.length) {
          var firstOther = state.adminRequests.find(function (x) { return x.status === 'pending'; }) || state.adminRequests[0];
          if (firstOther) state.selectedReqUserId = firstOther.user_id;
        }
      }
      var r2 = await sb.rpc('admin_list_codes');
      if(getUser()?.id!==owner||!state.isAdmin)return;
      if (!r2.error && r2.data && r2.data.ok) {
        state.adminCodes = r2.data.codes || [];
      }
      var host = $('op-admin-root');
      var sig = JSON.stringify([state.adminRequests, state.adminCodes, state.adminSubView, state.selectedReqUserId]);
      var alreadyPainted = host && host.querySelector('#op-adm-sub');
      if (host && (!silent || !alreadyPainted || sig !== lastAdminSig)) {
        lastAdminSig = sig;
        paintAdminRoot(host);
        if (state.selectedReqUserId && state.adminSubView === 'requests') {
          loadMessages(state.selectedReqUserId, true);
        }
      }
    } catch (e) {} finally {
      adminLoading = false;
    }
  }

  function renderAdminTabHtml() {
    if (!hasPanel()) {
      return '<div class="op-wiz-card"><p class="hint">Acces rezervat administratorilor.</p></div>';
    }
    return '<div id="op-admin-root" class="op-admin-root"><p class="hint">Se încarcă Panoul Administrator…</p></div>';
  }

  function showLegislationSync(host) {
    const workflow = 'https://github.com/13kill13/Pontaj-Ture/actions/workflows/resync-legislatie.yml';
    host.innerHTML='<article><h3>Sincronizare legislație</h3>'+
      '<p>În fiecare luni la 04:00 UTC, GitHub verifică textele oficiale și semnalează articolele modificate. În România, verificarea începe la 06:00 iarna și 07:00 vara.</p>'+
      '<div class="row wrap-row"><button type="button" class="mini-btn primary" id="pt-law-sync">Sync acum</button>'+
      '<a class="mini-btn" href="'+workflow+'" target="_blank" rel="noopener noreferrer">Rulări și rapoarte ↗</a></div>'+
      '<p role="status" id="pt-law-status">Deschide o rulare pentru raport și arhiva actelor. Modificările fișelor PV se verifică separat.</p></article>';
    const button=host.querySelector('#pt-law-sync'), status=host.querySelector('#pt-law-status');
    if(location.protocol!=='https:' && !['localhost','127.0.0.1'].includes(location.hostname)){
      button.disabled=true;
      status.textContent='Deschide aplicația online pentru a porni sincronizarea.';
      return;
    }
    const errors={
      admin:'Doar administratorul principal poate porni sincronizarea.',
      login:'Sesiunea a expirat. Autentifică-te din nou.',
      roles:'Nu am putut verifica rolul de administrator. Reîncearcă.',
      unconfigured:'Conexiunea cu GitHub nu este configurată pe server. Poți porni sincronizarea din Rulări și rapoarte.',
      busy:'GitHub a limitat temporar solicitările. Reîncearcă mai târziu.',
      github:'GitHub nu a confirmat pornirea. Verifică rulările înainte de a reîncerca.'
    };
    button.onclick=async()=>{
      if(button.disabled || !state.isAdmin || !getUser() || state.rightsUid!==getUser().id)return;
      if(!navigator.onLine){status.textContent='Ai nevoie de internet pentru a porni sincronizarea.';return;}
      let queued=false;
      button.disabled=true;
      status.textContent='Verific accesul și trimit solicitarea…';
      try{
        const {data,error}=await getSb().auth.getSession();
        const session=data?.session;
        if(error || !session?.access_token || session.user?.id!==getUser()?.id){
          status.textContent=errors.login;return;
        }
        const response=await fetch('./api/resync-legislatie',{
          method:'POST',redirect:'error',cache:'no-store',
          headers:{Authorization:'Bearer '+session.access_token,apikey:SUPABASE_KEY}
        });
        const result=await response.json();
        if(response.status===202 && result.code==='queued'){
          queued=true;
          status.textContent='GitHub a primit solicitarea. Urmărește progresul în Rulări și rapoarte.';
          button.textContent='Solicitare trimisă';
          return;
        }
        status.textContent=errors[result.code]||errors.github;
      }catch{
        status.textContent='Nu am primit confirmarea. Verifică conexiunea și lista rulărilor.';
      }finally{
        button.disabled=queued;
      }
    };
  }


  function paintAdminRoot(host) {
    if (!host) return;
    var pendingN = state.adminRequests.filter(function (r) { return r.status === 'pending'; }).length;
    const tabs=[];
    if(hasRole('approve'))tabs.push(['requests',state.isAdmin?'Cereri și acces · '+pendingN:'Cereri']);
    if(state.isAdmin)tabs.push(['codes','Coduri · '+state.adminCodes.length]);
    if(Object.keys(topics).some(hasRole))tabs.push(['moderate','Moderare']);
    if(hasRole('audit'))tabs.push(['history','Jurnal']);
    if(state.isAdmin)tabs.push(['legislation','Legislație']);
    if(!tabs.length){host.textContent='Acces restricționat.';return;}
    if(!tabs.some(t=>t[0]===state.adminSubView))state.adminSubView=tabs[0][0];
    const subBar='<header class="pt-staff"><small>'+(state.isAdmin?'Administrator principal · acces protejat':state.roles.includes('coadmin')?'CoAdmin':'Drepturi delegate')+'</small><h2>Administrare</h2>'+
      '<nav id="op-adm-sub">'+tabs.map(([key,title])=>'<button type="button" class="mini-btn" aria-pressed="'+(key===state.adminSubView)+'" data-asub="'+key+'">'+esc(title)+'</button>').join('')+'<button type="button" class="mini-btn" id="op-adm-refresh">Actualizează</button></nav></header>'+adminRules;
    if(!state.isAdmin||['history','moderate','legislation'].includes(state.adminSubView)){
      host.innerHTML=subBar+'<section class="pt-admin-page"></section>';
      const node=host.querySelector('section');
      bindAdminCommon(host);
      if(state.isAdmin&&state.adminSubView==='legislation')return showLegislationSync(node);
      if(state.adminSubView==='history')return showLog(node);
      if(state.adminSubView==='requests')return delegated(node);
      node.innerHTML='<h3>Moderare comunitate</h3><p>Poți elimina mesaje din '+Object.keys(topics).filter(hasRole).map(k=>topics[k]).join(', ')+'. Autorii își pot șterge propriile mesaje. Rolul de moderator nu acordă acces la cererile private.</p><button class="mini-btn primary">Deschide comunitatea</button>';
      node.querySelector('button').onclick=()=>$('community-open').click();
      return;
    }
    if (state.adminSubView === 'codes') {
      var rows = state.adminCodes.length ? state.adminCodes.map(function (c) {
        return '<tr>' +
          '<td data-label="Etichetă"><b>' + esc(c.label || 'Cod') + '</b></td>' +
          '<td data-label="Structură">' + esc(branchLabel(c.branch)) + '</td>' +
          '<td data-label="Utilizări">' + c.uses_count + (c.max_uses ? (' / ' + c.max_uses) : ' / ∞') + '</td>' +
          '<td data-label="Statut"><span class="op-st-pill ' + (c.active ? 'approved' : 'rejected') + '">' + (c.active ? 'Activ' : 'Dezactivat') + '</span></td>' +
          '<td data-label="Acțiune"><button type="button" class="mini-btn" data-toggle-code="' + c.id + '" data-next="' + (c.active ? '0' : '1') + '">' + (c.active ? 'Dezactivează' : 'Reactivează') + '</button></td>' +
        '</tr>';
      }).join('') : '<tr><td colspan="5" class="hint">Nu există coduri create.</td></tr>';

      host.innerHTML = subBar +
        '<div class="op-wiz-card">' +
          '<h3>Cod nou de acces</h3>' +
          '<p class="hint" style="margin:0">Poți genera un cod de unică folosință (max 1 utilizare) pentru un coleg anume sau un cod de echipă (ex. 20 utilizări). Codurile sunt salvate securizat cu hash SHA-256 în Supabase.</p>' +
          '<div class="op-form-grid">' +
            '<label>Cod de acces' +
              '<div class="row" style="gap:6px"><input type="text" id="adm-new-code" placeholder="ex. IGPF-8492" style="text-transform:uppercase;font-weight:800" /><button type="button" class="mini-btn" id="adm-gen-rnd" title="Generează cod aleator">🎲</button></div>' +
            '</label>' +
            '<label>Armă implicită' +
              '<select id="adm-new-branch">' +
                (D().BRANCHES || []).map(function (b) { return '<option value="' + b.id + '">' + b.icon + ' ' + esc(b.name) + '</option>'; }).join('') +
              '</select>' +
            '</label>' +
            '<label>Etichetă (doar pentru tine)<input type="text" id="adm-new-label" placeholder="ex. Coleg SPF Nădlac / Echipă Rutieră" maxlength="80" /></label>' +
            '<label>Limită utilizări (gol = nelimitat)<input type="number" id="adm-new-max" min="1" max="500" placeholder="ex. 1 sau 10" /></label>' +
          '</div>' +
          '<div class="row wrap-row" style="gap:8px">' +
            '<button type="button" class="mini-btn primary" id="adm-create-code">+ Creează codul</button>' +
            '<span id="adm-code-msg" class="hint" style="margin:0"></span>' +
          '</div>' +
          '<div style="overflow-x:auto;margin-top:8px">' +
            '<table class="ys-tbl"><thead><tr><th>Etichetă</th><th>Armă</th><th>Utilizări</th><th>Statut</th><th>Acțiune</th></tr></thead><tbody>' + rows + '</tbody></table>' +
          '</div>' +
        '</div>';

      bindAdminCommon(host);
      var rnd = $('adm-gen-rnd');
      if (rnd) rnd.onclick = function () {
        var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        var part = '';
        for (var n of crypto.getRandomValues(new Uint8Array(10))) part += chars[n % chars.length];
        $('adm-new-code').value = $('adm-new-branch').value.toUpperCase() + '-' + part;
      };
      var cbtn = $('adm-create-code');
      if (cbtn) cbtn.onclick = async function () {
        var code = ($('adm-new-code').value || '').trim().toUpperCase();
        var msgEl = $('adm-code-msg');
        if (code.length < 5) { msgEl.textContent = '⚠ Codul trebuie să aibă minim 5 caractere.'; msgEl.style.color = '#d93838'; return; }
        var maxV = $('adm-new-max').value ? Number($('adm-new-max').value) : null;
        try {
          var r = await getSb().rpc('admin_create_code', {
            p_code: code,
            p_branch: $('adm-new-branch').value || 'mai',
            p_label: ($('adm-new-label').value || '').trim() || ('Cod ' + code),
            p_max_uses: maxV
          });
          if (r.error) throw r.error;
          if (r.data && !r.data.ok) throw new Error(r.data.error);
          try { await navigator.clipboard.writeText(code); } catch (e) {}
          if (typeof uiToast === 'function') uiToast('✓ Cod creat și copiat: ' + code, 'ok');
          await loadAdminData();
        } catch (err) {
          msgEl.textContent = '⚠ ' + (err && err.message ? err.message : 'Eroare creare cod.');
          msgEl.style.color = '#d93838';
        }
      };
      host.querySelectorAll('[data-toggle-code]').forEach(function (b) {
        b.onclick = async function () {
          await getSb().rpc('admin_toggle_code', { p_id: Number(b.dataset.toggleCode), p_active: b.dataset.next === '1' });
          await loadAdminData();
        };
      });
      return;
    }

    // Sub-view: Cereri & Chat Privat
    var filtered = state.adminRequests.filter(function (r) {
      if (state.adminFilter === 'all') return true;
      return r.status === state.adminFilter;
    });
    var sel = filtered.find(function (r) { return r.user_id === state.selectedReqUserId; }) || filtered[0] || null;
    if (sel) state.selectedReqUserId = sel.user_id;

    var filterBar = '<div class="row wrap-row" style="gap:6px;margin-bottom:8px">' +
      [['pending', 'În așteptare'], ['approved', 'Aprobate'], ['rejected', 'Respinse'], ['all', 'Toate']].map(function (f) {
        var cnt = f[0] === 'all' ? state.adminRequests.length : state.adminRequests.filter(function (x) { return x.status === f[0]; }).length;
        return '<button type="button" class="mini-btn' + (state.adminFilter === f[0] ? ' primary' : '') + '" data-afilt="' + f[0] + '">' + f[1] + ' (' + cnt + ')</button>';
      }).join('') +
    '</div>';

    var listHtml = filtered.length ? filtered.map(function (r) {
      var active = sel && sel.user_id === r.user_id;
      return '<button type="button" class="op-req-item' + (active ? ' on' : '') + '" data-sel-req="' + esc(r.user_id) + '">' +
        '<div class="op-req-top"><b>' + esc(r.full_name || r.email || 'Utilizator') + '</b>' +
          '<span class="op-st-pill ' + esc(r.status) + '">' + (r.status === 'approved' ? 'Aprobat' : (r.status === 'rejected' ? 'Respins' : 'În așteptare')) + '</span>' +
          (r.unread_admin > 0 ? ('<span class="op-nav-alert">' + r.unread_admin + '</span>') : '') +
        '</div>' +
        '<div class="op-req-sub">' + esc(r.email || '') + ' · ' + esc(branchLabel(r.branch)) + '</div>' +
        (r.last_message ? ('<div class="op-req-prev">„' + esc(r.last_message.slice(0, 75)) + '”</div>') : '') +
      '</button>';
    }).join('') : '<p class="hint" style="margin:8px">Nicio cerere în această categorie.</p>';

    var detailHtml = sel ? (
      '<div class="op-adm-det-head">' +
        '<div>' +
          '<h3>' + esc(sel.full_name || sel.email || 'Solicitant') + '</h3>' +
          '<div class="hint" style="margin:2px 0 0">Email: <b>' + esc(sel.email || '—') + '</b> · Armă: <b>' + esc(branchLabel(sel.branch)) + '</b>' +
            (sel.unit ? (' · Unitate: <b>' + esc(sel.unit) + '</b>') : '') +
            (sel.contact_info ? ('<br>Contact verificare: <b>' + esc(sel.contact_info) + '</b>') : '') +
          '</div>' +
        '</div>' +
        '<span class="op-st-pill ' + esc(sel.status) + '">' + (sel.status === 'approved' ? '✅ Aprobat' : (sel.status === 'rejected' ? '❌ Respins' : 'În așteptare')) + '</span>' +
      '</div>' +
      '<div class="op-adm-actions">' +
        '<label>Structură<select id="adm-edit-branch">' + D().BRANCHES.map(b=>'<option value="'+esc(b.id)+'" '+(b.id===sel.branch?'selected':'')+'>'+esc(b.name)+'</option>').join('')+'</select></label>' +
        '<button type="button" class="mini-btn" id="adm-edit">Salvează structura și nota</button>' +
        '<input type="text" maxlength="200" id="adm-dec-note" class="grow" placeholder="Notă / mesaj opțional la decizie…" value="' + esc(sel.admin_note || '') + '" />' +
        (sel.status === 'approved'
          ? '<span class="op-st-pill approved" style="align-self:center;padding:6px 10px">✅ Acces deja aprobat</span>' +
            '<button type="button" class="mini-btn danger" id="adm-reject">🔒 Revocă accesul</button>'
          : (sel.status === 'rejected'
            ? '<button type="button" class="mini-btn primary" id="adm-approve">✅ Aprobă accesul</button>'
            : '<button type="button" class="mini-btn primary" id="adm-approve">✅ Aprobă accesul</button>' +
              '<button type="button" class="mini-btn danger" id="adm-reject">❌ Respinge</button>')) +
      '</div>' +
      '<div class="op-chat-wrap">' +
        '<div class="op-chat-head"><b>Mesaje private</b><small class="hint" style="margin:0">Doar tu și solicitantul vedeți această conversație</small></div>' +
        '<div id="op-adm-chat-log" class="op-chat-log"><p class="hint">Se încarcă mesajele…</p></div>' +
        '<div class="op-chat-send">' +
          '<input type="text" id="op-adm-chat-in" maxlength="1500" placeholder="Scrie un mesaj de verificare (ex. solicitare confirmare)…" />' +
          '<button type="button" class="mini-btn primary" id="op-adm-chat-go">Trimite</button>' +
        '</div>' +
      '</div>'
    ) : '<div class="op-wiz-card"><p class="hint">Selectează o cerere pentru a vedea detaliile și mesajele private.</p></div>';

    host.innerHTML = subBar + filterBar +
      '<div class="op-adm-split">' +
        '<div class="op-req-list">' + listHtml + '</div>' +
        '<div class="op-adm-detail">' + detailHtml + '</div>' +
      '</div>';

    bindAdminCommon(host);
    host.querySelectorAll('[data-afilt]').forEach(function (b) {
      b.onclick = function () { state.adminFilter = b.dataset.afilt; paintAdminRoot(host); };
    });
    host.querySelectorAll('[data-sel-req]').forEach(function (b) {
      b.onclick = function () {
        state.selectedReqUserId = b.dataset.selReq;
        paintAdminRoot(host);
        loadMessages(state.selectedReqUserId, true);
      };
    });
    if (sel) {
      if(sel.user_id===getUser()?.id){
        host.querySelector('.op-adm-actions').innerHTML='<strong>Administrator principal · acces integral protejat</strong>';
        return;
      }
      host.querySelector('.op-adm-actions').insertAdjacentHTML('afterend','<section class="pt-permissions"><button type="button" class="mini-btn">Configurează roluri și limite</button></section>');
      const panel=host.querySelector('.pt-permissions');
      panel.querySelector('button').onclick=()=>roleEditor(panel,sel.user_id);
      if(sel.status==='pending'){
        $('adm-edit').insertAdjacentHTML('beforebegin','<details class="op-options" id="adm-photo"><summary>Verifică fotografia</summary><div></div></details>');
        $('adm-photo').ontoggle=async function(){
          const out=this.querySelector('div');
          out.replaceChildren();
          if(!this.open)return;
          const r=await getSb().from('pt_verification').select('jpeg,expires').eq('user_id',sel.user_id).maybeSingle();
          if(!this.open || !this.isConnected)return;
          if(!r.data){out.textContent=r.error?'Imagine indisponibilă.':'Fără fotografie activă.';return;}
          const img=new Image();
          img.alt='Verificarea cererii';img.style.maxWidth='100%';
          img.src='data:image/jpeg;base64,'+r.data.jpeg;
          out.append(img);
          setTimeout(()=>img.remove(),Math.max(0,Math.min(60000,Date.parse(r.data.expires)-Date.now())));
        };
      }
      function decision(id,status) {
        var btn = $(id);
        if (!btn) return;
        btn.onclick = async function(){
          var note = $('adm-dec-note').value.trim(), branch = $('adm-edit-branch').value;
          btn.disabled = true;
          try {
            var edit=id==='adm-edit';
            var r = edit ? await getSb().from('operative_access').update({branch,admin_note:note}).eq('user_id',sel.user_id).select('user_id').single() : await getSb().rpc('admin_set_operative_status',{p_user_id:sel.user_id,p_status:status,p_branch:branch,p_admin_note:note});
            if(r.error || !r.data || (!edit && !r.data.ok)) throw Error();
            uiToast('Modificări salvate.', 'ok');
            await refreshStatus(true);
            await loadAdminData();
          } catch { uiToast('Nu am putut salva modificările.', 'err'); }
          finally { btn.disabled=false; }
        };
      }
      decision('adm-approve','approved');
      decision('adm-reject','rejected');
      decision('adm-edit',sel.status);
      var aSend = $('op-adm-chat-go'), aIn = $('op-adm-chat-in');
      if (aSend && aIn) {
        var doSendAdm = async function () {
          var txt = (aIn.value || '').trim();
          if (!txt) return;
          aSend.disabled = true;
          try {
            var r = await getSb().rpc('send_operative_message', { p_request_user_id: sel.user_id, p_body: txt });
            if (r.error) throw r.error;
            aIn.value = '';
            await loadMessages(sel.user_id, true);
          } catch (err) {
            if (typeof uiToast === 'function') uiToast('⚠ Eroare mesaj: ' + (err.message || ''), 'err');
          }
          aSend.disabled = false;
        };
        aSend.onclick = doSendAdm;
        aIn.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); doSendAdm(); } };
      }
      renderAdminChatBox();
    }
  }

  function renderAdminChatBox() {
    var log = $('op-adm-chat-log');
    if (!log) return;
    if (!state.adminMessages.length) {
      log.innerHTML = '<p class="hint" style="margin:0">Nu există încă mesaje în această conversație.</p>';
      return;
    }
    log.innerHTML = state.adminMessages.map(function (m) {
      var mine = m.sender_role === 'admin';
      return '<div class="op-msg ' + (mine ? 'mine' : 'theirs') + '">' +
        '<div class="op-msg-meta">' + (mine ? '👑 Tu (Admin)' : 'Solicitant') + ' · ' + esc(fmtTime(m.created_at)) + '</div>' +
        '<div class="op-msg-body">' + esc(m.body).replace(/\n/g, '<br>') + '</div>' +
      '</div>';
    }).join('');
    log.scrollTop = log.scrollHeight;
  }

  function bindAdminCommon(host) {
    host.querySelectorAll('[data-asub]').forEach(function (b) {
      b.onclick = function () { state.adminSubView = b.dataset.asub; paintAdminRoot(host);if(state.isAdmin&&b.dataset.asub==='requests'&&state.selectedReqUserId)loadMessages(state.selectedReqUserId,true); };
    });
    var ref = $('op-adm-refresh');
    if (ref) ref.onclick = function () { refreshStatus(true); loadAdminData(); };
  }

  /* ---------- Inițializare & Hook pe Auth ---------- */
  function init() {
    updateNavBadge();
    if (window.OperativeModule && OperativeModule.render) OperativeModule.render();
    setTimeout(function () { refreshStatus(true); }, 1000);
    var sb = getSb();
    if (sb && sb.auth && typeof sb.auth.onAuthStateChange === 'function') {
      sb.auth.onAuthStateChange(function (ev) {
        if (ev === 'INITIAL_SESSION' || ev === 'SIGNED_IN' || ev === 'TOKEN_REFRESHED') setTimeout(function () { refreshStatus(false); }, 400);
        if (ev === 'SIGNED_OUT') {
          document.querySelector('.pt-community')?.close();
          state.adminRequests=[];state.adminCodes=[];state.selectedReqUserId=null;
          if(window.OperativeModule&&!currentUser?._offline) OperativeModule.render();
          state.isAdmin = false; state.roles=[]; state.rightsUid=null; state.myAccess = null; state.adminAlerts = 0; state.unreadUser = 0;
          stopRealtime(); updateNavBadge();
          if (window.OperativeModule) OperativeModule.render();
        }
      });
    }
  }

  window.OperativeAdmin = {
    isAdmin: hasPanel,
    isOwner:()=>!!state.isAdmin&&hasPanel(),
    adminAlerts: function () { return state.adminAlerts || 0; },
    refreshStatus: refreshStatus,
    updateNavBadge: updateNavBadge,
    renderLockedShowcase: renderLockedShowcase,
    renderAdminTabHtml: renderAdminTabHtml,
    loadAdminData: loadAdminData
  };

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
