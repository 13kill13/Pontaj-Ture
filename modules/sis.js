/* Index de navigare în sursele publice. Fără interogări SIS sau date despre persoane. */
(() => {
  'use strict';
  const laws={
    ue1862:'SIS cooperare · 2018/1862',ue1861:'SIS frontiere · 2018/1861',ue1860:'SIS returnare · 2018/1860',
    ue794:'Europol · 2016/794',ue115:'Directiva returnare · 2008/115/CE',ue38:'Libera circulație · 2004/38/CE',
    ue399:'Codul frontierelor Schengen',ue201:'Decizia 2023/201',l76:'Legea 76/2023',
    omai58:'Ordinul MAI 58/2024',l302:'Legea 302/2004',l51:'Legea 51/2025',anexe58:'Anexele 1–20'
  };
  const forms=['G · Măsuri executate','L · Identitate','C · Dispăruți și persoane vulnerabile','H · Măsuri neexecutate',
    'Declarație','M · Informații diverse','B · Controale','Categorii de obiecte','P · Recuperarea bunului',
    'Procedură de consultare','O · Permis sau viză','J · Erori','R · Returnare','K · Drepturi',
    'E · Semnalări multiple','Compatibilitate','Ordine de prioritate','Identitate uzurpată','Q · Identitate uzurpată','T · Predare sau extrădare'];
  // Fiecare variantă indică propriul articol procedural. Formularele sunt trimiteri, nu instrucțiuni universale.
  const cases=[
    ['Refuzul intrării sau al șederii','interdictie de intrare frontiera strain permis viza','ue1861:24,25,26,27,28,29,30 ue399:6,14 l76:24,45 ue38:5',[
      ['Națională','La intrare verifică art. 47 alin. (1). Pentru depistarea pe teritoriu se aplică alin. (2).','47','1,4'],
      ['Străină','Verifică identitatea și temeiurile de intrare sau ședere. La intrare, art. 48 alin. (1) separă refuzul (G) de imposibilitatea executării măsurii (H motivat). Vezi și alin. (2) pentru derogare și alin. (3) pentru teritoriu.','48','1,4'],
      ['Permis sau viză','Verifică emitentul, valabilitatea și etapa consultării. Pentru un rezultat pozitiv citește în special art. 53 și art. 30 din regulament.','49,50,51,52,53,54','10,11,12']
    ]],
    ['Returnare','intrare iesire igi strain indepartare escorta decizie','ue1860:3,6,7,8,9,10,11,12 l76:25,46 ue115:3,6',[
      ['Intrare','Pentru semnalarea străină vezi art. 66 alin. (1)–(3), inclusiv dacă obligația a fost respectată. Pentru cea națională contactează imediat IGI prin formularul R, conform alin. (4). Verifică separat existența interdicției de intrare.','66','13'],
      ['Ieșire','Pentru semnalarea națională, confirmarea se comunică IGI prin R. Verifică și cazul refuzului de către statul vecin la art. 64 alin. (4). Pentru ieșirea la frontiera externă sub semnalare străină consultă art. 6 din regulament.','64,65','13,4'],
      ['Pe teritoriu','La semnalarea străină, art. 67 alin. (1) prevede informarea imediată prin Biroul național SIRENE, subformularul R-C. Verifică și condițiile de la alin. (2) și următoarele.','67','13,6'],
      ['Situații speciale','Verifică libera circulație la art. 62, permisul de ședere la art. 63 și consultările privind emiterea sau menținerea titlului.','58,59,60,61,62,63','10,12,13']
    ]],
    ['Arestare, predare sau extrădare','mandat european mea urmarit condamnat indicator de validitate','ue1862:24,25,26,27,28,29,30,31 l76:9,31,35 l302:82,102',[
      ['Națională','Pentru condamnare, art. 10 distinge Poliția Română la alin. (1) de celelalte autorități MAI, inclusiv PFR, la alin. (2). Pentru mandatul de arestare preventivă citește alin. (3). Verifică destinatarul predării și informarea SIRENE.','10','1'],
      ['Străină','Verifică întâi indicatorul de validitate și identitatea. Art. 11 alin. (6) tratează localizarea în cazul indicatorului, iar alin. (4)–(5) confirmarea identității. Pentru procedura obișnuită și excepția din cursul anchetei vezi alin. (1)–(3) și art. 12.','9,11,12','1,2']
    ]],
    ['Persoană dispărută sau vulnerabilă','minor disparut copil preventie protectie rapire risc calatorie','ue1862:32,33 l76:10,11,12,13,14,15,16,37',[
      ['Națională','Identifică litera de la art. 32 alin. (1). Legea 76/2023 detaliază lit. a) la art. 11, b) la 12, c) la 13, d) la 14–15 și e) la 16. Verifică structura de contact la art. 18 și acțiunea după identificare la art. 20.','18,20','1,3,5'],
      ['Străină','Verifică măsura de protecție cerută, posibilitatea de executare și limitele comunicării datelor despre persoana localizată. Selectează cazul corespunzător din art. 20.','19,20','1,4,3,5']
    ]],
    ['Persoană căutată pentru proceduri judiciare','martor citatie domiciliu resedinta comunicare','ue1862:34,35 l76:17',[
      ['Națională','Consultă declarația din anexa 5 și circuitul informării prevăzut la art. 25.','25','5,1'],
      ['Străină','Verifică partea din declarație care privește persoana și transmiterea către Biroul național SIRENE. Pentru rezultate obținute în străinătate vezi art. 27.','26,27','5,1,6']
    ]],
    ['Control discret, interviu sau control specific','verificari discrete controale specifice supraveghere art 36','ue1862:36,37 l76:18,19,20',[
      ['Națională','Identifică tipul controlului. Verifică limitele atribuțiilor în art. 20 din lege și destinatarul informațiilor în art. 31 din ordin.','29,30,31','1,7'],
      ['Străină','Verifică informațiile de la art. 37 alin. (1) și regulile fiecărui tip de control. Art. 32 alin. (2) prevede informări suplimentare pentru art. 36 alin. (4) și (5).','32,86','1']
    ]],
    ['Obiect căutat pentru ridicare sau probă','vehicul furat document pasaport bun indisponibilizare clonat','ue1862:38,39 l76:21,22,47',[
      ['Națională','Verifică categoria din anexa 8 și scopul semnalării. Art. 38 din ordin stabilește măsura și comunicarea. Pentru vehicul clonat consultă și art. 41.','36,37,38,41','8,1,4'],
      ['Străină','Consultă art. 39 pentru ridicare, documentarea rezultatului și comunicările privind obiectul. Separă cazul vehiculului clonat.','39,41','8,1,4,9']
    ]],
    ['Identificare prin amprente','afis dactiloscopice biometrie persoana necunoscuta','ue1862:40,41 l76:23,44',[
      ['Persoană necunoscută','Verifică scopul identificării din art. 40 și acțiunea din art. 41. Ordinul detaliază introducerea semnalării și rezultatul.','43,44','1,4,2'],
      ['Verificare AFIS','Distinge căutarea rapidă cu dispozitiv mobil de concordanța în AFIS central. Consultă procedura corespunzătoare pentru confirmare.','71,72,73','1,2']
    ]],
    ['Semnalare privind existența unor informații','europol resortisant tara terta art 37a 37b','ue1862:37a,37b ue794:4',[
      ['Propunere Europol','Verifică art. 37a pentru scop și condiții, apoi art. 37b pentru executare și limitele comunicării. Urmează instrucțiunile autorizate ale structurii.','','']
    ]],
    ['Semnalări multiple','compatibilitate prioritate simultan incompatibile','l76:54',[
      ['Compatibilitate','Pentru introducerea unei alte semnalări, consultă art. 75–76 și matricea din anexa 16. Deschide tabelul în formatul original pentru a păstra rândurile și coloanele.','75,76','16,15'],
      ['Prioritate','Pentru mai multe semnalări, consultă anexa 17. Art. 78 tratează interogarea simultană a mai multor baze de date.','77,78','17']
    ]],
    ['Identitate uzurpată sau date eronate','uzurpare identitate greseli rectificare stergere drepturi','l76:55,61,62,63',[
      ['Identitate uzurpată','Separă introducerea datelor victimei de un rezultat pozitiv la o semnalare străină cu mențiunea „identitate uzurpată”. Pentru aceasta din urmă, art. 85 prevede informarea imediată a Biroului național SIRENE prin H.','83,84,85','18,19,4'],
      ['Erori și drepturi','Pentru o cerere a persoanei vizate verifică art. 70. Pentru date incorecte în semnalări consultă art. 74.','70,74','12,14']
    ]],
    ['Coordonare și schimb de informații','imposibilitate executare competenta sirene ccpi drepturi acces hit rezultat pozitiv','l76:5,8,26,28,29,73 l51:5,7 ue201:1',[
      ['SIRENE','Verifică drepturile de furnizare și consultare în anexa Legii 76/2023. Dacă măsura unei semnalări străine nu poate fi executată, verifică art. 86 alin. (1) și regulile speciale ale categoriei.','4,86,95','4,6,20']
    ]]
  ];
  const fold=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  const matches=q=>/\b(?:sis|sins|sirene|186[012]|semnalar\w*|semnalat\w*|afis|europol|disparut\w*|uzurpat\w*|extradar\w*|returnar\w*|discret\w*|refuzul intrarii|mandat european|58\/2024|76\/2023)\b/.test(fold(q));
  function shortcut(branch,q){
    if(q.trim()?!matches(q):!['all','igpf','op','igjr'].includes(branch))return '';
    return '<button class="sis-shortcut" type="button" data-open-sis><b>SIS / SINS</b><span>Semnalări, proceduri și formulare SIRENE</span></button>';
  }
  function open(){
    const dlg=document.createElement('dialog');
    dlg.className='sector-reader sis-dialog';
    dlg.setAttribute('aria-label','Ghid SIS și SINS');
    dlg.innerHTML='<header><button type="button" class="mini-btn" data-list hidden>‹ Situații</button><h2>SIS / SINS</h2><button type="button" class="mini-btn" data-close>Închide</button></header><div class="reader-tools"><input type="search" aria-label="Caută în ghidul SIS" placeholder="Situație, articol UE sau formular…"></div><div class="reader-body" tabindex="0"></div>';
    const el=s=>dlg.querySelector(s), body=el('.reader-body'), back=el('[data-list]'), input=el('input');
    const add=(tag,label,host=body,cls='')=>{
      const item=document.createElement(tag);item.className=cls;item.textContent=label;
      if(tag==='button')item.type='button';
      host.appendChild(item);return item;
    };
    function link(host,key,target,label){
      const b=add('button',label,host,'mini-btn');
      b.onclick=()=>window.SectorReader.open(key,target);
    }
    function refs(ref){
      if(!ref)return;
      for(const token of ref.split(' ')){
        const [key,arts]=token.split(':');
        add('h3',laws[key]);
        const group=add('div','',body,'sis-links');
        for(const n of arts.split(','))link(group,key,n,'Art. '+n);
      }
    }
    function annex(host,n){link(host,'anexe58','Anexa '+n,n+' · '+forms[n-1]);}
    function detail(index,which=0){
      const [title,,,options]=cases[index];
      const [,note,ord,ids]=options[which];
      el('.reader-tools').hidden=true;back.hidden=false;body.replaceChildren();
      add('strong',title);
      if(options.length>1){
        const nav=add('div','',body,'sis-links');
        options.forEach(([label],i)=>{
          const b=add('button',label,nav,'mini-btn'+(which===i?' primary':''));
          b.setAttribute('aria-pressed',String(which===i));
          b.onclick=()=>detail(index,i);
        });
      }
      add('p',note);
      if(ord)refs('omai58:'+ord);
      if(ids){
        add('h3','Anexe de consultat în funcție de caz');
        const group=add('div','',body,'sis-links');
        for(const n of ids.split(','))annex(group,n);
      }
      if(cases[index][2].includes('l76:8,')){
        const a=add('a','Anexa Legii 76/2023 · tabelul competențelor ↗');
        a.href='legislatie/l76.html#anexa-1';a.target='_blank';a.rel='noopener';
      }
      refs(cases[index][2]);
      add('p','Verifică tipul și emitentul semnalării, indicatorii, competența și dispozițiile aplicabile. Ghidul folosește exclusiv surse publice.',body,'hint');
      body.scrollTop=0;body.focus();
    }
    function list(){
      el('.reader-tools').hidden=false;back.hidden=true;body.replaceChildren();
      const tokens=fold(input.value).split(/[^a-z0-9]+/).filter(t=>t&&!['sis','sins','art','de','la','formular','anexa','nr'].includes(t));
      const hit=s=>tokens.every(t=>fold(s).split(/[^a-z0-9]+/).some(w=>w.startsWith(t)));
      const grid=add('div','',body,'sis-grid');
      cases.forEach(([title,keywords,ref,options],i)=>{
        const source=ref.split(' ')[0], [key,arts]=source.split(':');
        if(!hit([title,keywords,ref,options.flat().join(' '),laws[key]].join(' ')))return;
        const b=add('button','',grid);
        add('strong',title,b);add('small',laws[key]+' · art. '+arts.split(',')[0],b);
        b.onclick=()=>detail(i);
      });
      const books=Object.entries(laws).filter(([,label])=>hit(label));
      if(books.length){
        add('h3','Texte integrale · offline');
        const bar=add('div','',body,'sis-links');
        for(const [key,label] of books)link(bar,key,'',label);
      }
      const found=forms.map((label,i)=>hit((i+1)+' '+label)?i+1:0).filter(Boolean);
      if(found.length){
        add('h3','Ordinul MAI 58/2024 · anexe');
        const bar=add('div','',body,'sis-links');
        for(const n of found)annex(bar,n);
      }
      if(!found.length&&!books.length&&!grid.children.length)add('p','Nicio potrivire. Caută, de exemplu, „returnare” sau „36”.');
      add('p','Ghid offline de consultare. Nu interoghează SIS și nu solicită date personale.',body,'hint');
      body.scrollTop=0;
    }
    el('[data-close]').onclick=()=>dlg.close();
    dlg.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dlg.close();}});
    dlg.onclose=()=>dlg.remove();input.oninput=list;back.onclick=()=>{list();input.focus();};
    document.body.appendChild(dlg);list();dlg.showModal();
  }
  document.addEventListener('click',e=>{if(e.target.closest('[data-open-sis]'))open();});
  window.PTSis={open,shortcut,matches,cases,forms};
})();
