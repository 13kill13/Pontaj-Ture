/* Baza de calcul pe domenii: chestionar scurt → norma, sporuri, compensări și legislația relevantă.
   Informativ (actualizat decembrie 2026). Contractul colectiv, regulamentul intern și ordinele unității pot prevedea mai mult. */
(function () {
  'use strict';
  var KEY = 'pontaj-ture-sector-v1';
  var COMMON_FISCAL = 'Codul fiscal: CAS 25%, CASS 10%, impozit 10% pe baza rămasă după contribuții și deducere personală; HG 146/2026: salariul minim brut 4.325 lei (din 1 iulie 2026; 4.050 lei înainte), din care 200 lei netaxabili iulie–decembrie 2026 (OUG 89/2025).';
  var CM = 'Codul Muncii (Legea 53/2003)';
  var MAI_SUPL = 'Munca suplimentară se dispune în scris de șeful ierarhic, cu plafon anual de 180 de ore (în cazuri deosebite, aprobat, până la 360 — art. 21 alin. (4) Legea-cadru 153/2017). Prioritar se compensează cu timp liber; în 2026, pentru activități deosebite cu caracter operativ sau neprevăzut, ce nu se poate compensa în 90 de zile se plătește conform Legii nr. 141/2025 (art. XVIII alin. (2)–(7)) și OMAI nr. 23/2026 (care extinde OMAI nr. 125/2025).';
  var MAI_SARB = 'În 2026, munca în zilele de repaus săptămânal și în sărbătorile legale (SDSL) beneficiază de drepturile în vigoare în decembrie 2025 (Legea nr. 141/2025, art. XVIII alin. (2)), cu plafon de planificare echilibrată de maximum 40% din norma lunară (alin. (6)); prioritar se acordă timp liber corespunzător.';
  var DOMAINS = {
    priv: { label: 'Privat (angajat cu contract de muncă)', stat: 'cim', prog: 'p8',
      norma: '8 ore/zi și 40 ore/săptămână (art. 112). La ture, norma lunii = zile lucrătoare × 8 ore, fără sărbătorile legale (aplicația o calculează singură).',
      max: 'Cel mult 48 de ore/săptămână, inclusiv orele suplimentare, ca medie pe perioada de referință (de regulă 4 luni) – art. 114.',
      noapte: 'Muncă de noapte = 22:00–06:00. Spor de cel puțin 25% din salariul de bază pentru orele de noapte sau reducerea programului cu o oră pe zi, dacă nu e prevăzut altfel.',
      supl: 'Compensate cu ore libere plătite în 90 de zile calendaristice (art. 122); dacă nu se poate, spor de cel puțin 75% din salariul de bază (art. 123).',
      sarb: 'Zile libere legale (art. 139): dacă lucrezi, primești timp liber în 30 de zile sau un spor de minimum 100% din salariul de bază.',
      co: 'Minimum 20 de zile lucrătoare pe an (art. 145); sărbătorile legale nu se scad din concediu.',
      legi: [CM + ' – art. 112–114, 120–123, 139, 145', 'Contractul colectiv de muncă / regulamentul intern', COMMON_FISCAL] },
    bug: { label: 'Bugetar – administrație și instituții publice', stat: 'fp', prog: 'p8',
      norma: '8 ore/zi și 40 ore/săptămână (funcționari publici: Codul administrativ; personal contractual: Codul Muncii).',
      max: '48 de ore/săptămână inclusiv orele suplimentare (directiva europeană, preluată în legislația muncii).',
      noapte: 'Spor pentru orele lucrate între 22:00 și 06:00, prevăzut de Legea-cadru 153/2017 (25% din salariul de bază – verifică în fluturaș).',
      supl: 'Regula generală (Legea-cadru 153/2017): se dispun în scris de șeful ierarhic și se compensează cu timp liber în 60 de zile (altfel plată 75%). Derogare activă în 2026 (Legea nr. 141/2025, art. XVIII alin. (1)): se compensează numai cu timp liber corespunzător în următoarele 90 de zile.',
      sarb: 'Regula generală (Legea-cadru 153/2017): timp liber sau majorare (100%). Derogare activă în 2026 (Legea nr. 141/2025, art. XVIII alin. (1)): munca în zilele de repaus și sărbători legale se compensează numai cu timp liber în următoarele 90 de zile.',
      co: 'Personal contractual: minimum 20 de zile lucrătoare (Codul Muncii). Funcționari publici: Codul administrativ și ordinele instituției.',
      legi: ['Legea-cadru 153/2017 privind salarizarea personalului plătit din fonduri publice', 'Legea nr. 141/2025 (art. XVIII alin. (1)) – derogarea privind munca suplimentară și SDSL în 2026', 'OUG 57/2019 – Codul administrativ', CM, COMMON_FISCAL] },
    pol: { label: 'MAI – polițist', stat: 'fpss', prog: 'p3',
      norma: 'Program de 8 ore/zi (40/săptămână) — cel mai frecvent în 3 schimburi (06–14 / 14–22 / 22–06) — sau ture operative de 12/24–12/48 ori 24/48, stabilite prin ordin (Legea 360/2002 – Statutul polițistului).',
      max: 'Limitele europene (48 h/săptămână, în medie) cu derogările pentru intervenții operative și situații neprevăzute.',
      noapte: 'Spor pentru orele de noapte conform Legii-cadru 153/2017 (22:00–06:00).',
      supl: MAI_SUPL, sarb: MAI_SARB,
      co: 'Concediu de odihnă și zile libere conform Statutului polițistului și ordinelor MAI.',
      legi: ['Legea 360/2002 – Statutul polițistului', 'Legea-cadru 153/2017', 'Legea nr. 141/2025 (art. XVIII) – regimul muncii suplimentare și SDSL în 2026', 'OMAI nr. 23/2026 (care extinde OMAI nr. 125/2025) și ordinele unității'] },
    isu: { label: 'MAI – pompier / ISU', stat: 'mil', prog: 'p24',
      norma: 'Program normal de 8 ore/zi sau ture 24/48 (aprox. 91–93 de ture pe an) ori 12/24–12/48. Implicit aplicația folosește 12 h zi / 12 h noapte; dacă inspectoratul tău pontează altfel (ex. 14 h / 13 h sau 24 h), poți edita orele turelor din paletă (✎) sau din Studio.',
      max: 'Limitele europene (48 h/săptămână, în medie), cu derogările pentru situații de urgență.',
      noapte: 'Spor pentru orele de noapte conform Legii-cadru 153/2017 (22:00–06:00).',
      supl: MAI_SUPL, sarb: MAI_SARB,
      co: 'Concediu de odihnă conform statutului cadrelor militare / Codului Muncii, după statutul tău.',
      legi: ['Legea 80/1995 – Statutul cadrelor militare', 'Legea 307/2006 – apărarea împotriva incendiilor', 'Legea-cadru 153/2017', 'Legea nr. 141/2025 (art. XVIII) și OMAI nr. 23/2026 (care extinde OMAI nr. 125/2025)', CM + ' (personal civil)'] },
    jand: { label: 'MAI – jandarm / militar', stat: 'mil', prog: 'p12',
      norma: 'Program normal de 8 ore/zi sau ture de 12/24–12/48 / 24/48, după structură și ordinele unității.',
      max: 'Limitele europene (48 h/săptămână, în medie), cu derogările pentru misiuni.',
      noapte: 'Spor pentru orele de noapte conform Legii-cadru 153/2017 (22:00–06:00).',
      supl: MAI_SUPL, sarb: MAI_SARB,
      co: 'Concediu de odihnă conform statutului cadrelor militare.',
      legi: ['Legea 80/1995 – Statutul cadrelor militare', 'Legea 550/2004 – organizarea Jandarmeriei', 'Legea-cadru 153/2017', 'Legea nr. 141/2025 (art. XVIII) și OMAI nr. 23/2026 (care extinde OMAI nr. 125/2025)'] },
    anp: { label: 'ANP – polițist de penitenciare / agent', stat: 'fpss', prog: 'p12',
      norma: 'Program normal de 8 ore/zi sau ture de 12/24–12/48 / 24/48 în penitenciare, stabilite prin ordinele administrației penitenciare.',
      max: 'Limitele europene (48 h/săptămână, în medie), cu derogările specifice serviciului.',
      noapte: 'Spor pentru orele de noapte conform Legii-cadru 153/2017 (22:00–06:00).',
      supl: 'Polițiștii de penitenciare beneficiază în 2026 de excepția prevăzută de Legea nr. 141/2025 (art. XVIII alin. (2)–(7)) și OMJ nr. 778/C/2026: prioritar timp liber compensator, iar orele suplimentare prestate în activități operative/neprevăzute care nu se pot compensa în 90 de zile se plătesc (plafon 180 h/an, respectiv până la 360 h cu aprobare).',
      sarb: 'În 2026, munca în zilele de repaus săptămânal și în sărbători legale (SDSL) beneficiază de drepturile în vigoare în decembrie 2025 (Legea nr. 141/2025, art. XVIII alin. (2)), cu plafon de planificare echilibrată de maximum 40% din norma lunară (alin. (6)); prioritar se acordă timp liber.',
      co: 'Concediu de odihnă conform Legii nr. 145/2019, HG nr. 604/2021 și ordinelor ANP.',
      legi: ['Legea nr. 145/2019 – Statutul polițiștilor de penitenciare', 'HG nr. 604/2021 – concediile polițiștilor de penitenciare', 'Legea-cadru 153/2017', 'Legea nr. 141/2025 (art. XVIII) – regimul muncii suplimentare și SDSL în 2026', 'OMJ nr. 778/C/2026 și ordinele ANP'] },
    med: { label: 'Sănătate – medic', stat: 'cim', prog: 'pg',
      norma: 'Normă de 7 ore/zi (35 h/săptămână) în medie, în 2 variante (OMS 870/2004 actualizat prin OMS 1.077/2026 și OMS 1.775/2026): 6h activitate curentă + gardă pentru completarea normei, sau 7h/zi.',
      max: 'Gărzile de 24 h sunt reglementate separat; după gardă urmează repausul legal. Spitalele pot organiza gărzi de 12, 18 sau 24 de ore.',
      noapte: 'Gărzile se salarizează cu tarif orar; gărzile peste norma obligatorie se fac cu contract cu timp parțial.',
      supl: 'Orice activitate peste programul normal de 7 ore face parte din norma lunară; depășirea este temporară. Gărzile în afara normei se plătesc separat (Legea 153/2017, anexa II).',
      sarb: 'Garda în sărbători legale începe dimineața și durează 24 de ore; plata după anexa II la Legea 153/2017.',
      co: 'Concediu conform Codului Muncii și contractului; norma de gărzi se programează lunar.',
      legi: ['Legea 95/2006 – reforma în domeniul sănătății', 'OMS 870/2004 actualizat prin OMS 1.077/2026 și OMS 1.775/2026 – timpul de muncă și gărzile', 'Legea-cadru 153/2017, anexa II (sănătate)', CM] },
    asis: { label: 'Sănătate – asistent medical / personal în ture', stat: 'cim', prog: 'p12',
      norma: 'Conform OMS 870/2004 (art. 13) și OMS 1.077/2026: 8 ore/zi (3 schimburi 8/16 sau program de zi, cu gărzi/continuitate opționale) ori ture de 12 ore cu 24 libere. Norma este de regulă 8 ore/zi (sau 6–7 h în secții cu condiții speciale).',
      max: 'Limita europeană de 48 h/săptămână, ca medie pe perioada de referință.',
      noapte: 'Spor de noapte de 25%; anexa II la Legea 153/2017 poate prevedea în regimul 12/24 un spor de 15% în locul celui de noapte – verifică în fluturaș ce se aplică la unitatea ta.',
      supl: 'Regula generală (sectorul public): compensate cu timp liber în 60 de zile (altfel spor legal). Derogare în 2026 (Legea nr. 141/2025, art. XVIII alin. (1)): compensare cu timp liber în 90 de zile, dacă nu există o excepție aplicabilă.',
      sarb: 'Timp liber corespunzător sau majorare conform Legii 153/2017 (cu verificarea derogărilor aplicabile în 2026).',
      co: 'Concediu conform Codului Muncii și contractului colectiv din sănătate.',
      legi: ['OMS 870/2004 actualizat prin OMS 1.077/2026 și OMS 1.775/2026', 'Legea-cadru 153/2017, anexa II', 'Legea nr. 141/2025 (art. XVIII alin. (1))', CM, 'Contractul colectiv de muncă din unitate'] },
    alt: { label: 'Alt domeniu în ture (transport, port, industrie, retail)', stat: 'cim', prog: 'p3',
      norma: 'Norma legală de 8 ore/zi și 40 ore/săptămână; programul în ture se stabilește prin contract și regulamentul intern.',
      max: 'Maximum 48 de ore/săptămână, ca medie pe perioada de referință (art. 114).',
      noapte: 'Spor de cel puțin 25% pentru orele 22:00–06:00 sau program redus cu o oră – verifică contractul colectiv.',
      supl: 'Ore libere plătite în 90 de zile (art. 122) sau, dacă nu se poate, spor de cel puțin 75% (art. 123).',
      sarb: 'Timp liber în 30 de zile sau spor de minimum 100% pentru munca în sărbătorile legale (art. 139).',
      co: 'Minimum 20 de zile lucrătoare/an (art. 145).',
      legi: [CM, 'Contractul colectiv de muncă aplicabil', COMMON_FISCAL] }
  };
  var STATUT = { cim: 'Contract individual de muncă (Codul Muncii)', fp: 'Funcționar public (Codul administrativ)', fpss: 'Funcționar public cu statut special (polițist, ANP)', mil: 'Cadru militar (Legea 80/1995)' };
  var STAT_NOTE = {
    cim: 'Ai contract individual de muncă: se aplică Codul Muncii, completat de contractul colectiv și regulamentul intern.',
    fp: 'Ca funcționar public se aplică Codul administrativ și Legea 153/2017; Codul Muncii se aplică doar supletiv.',
    fpss: 'Ca funcționar public cu statut special contează statutul propriu (Legea nr. 360/2002 / Legea nr. 145/2019) și Legea-cadru nr. 153/2017; Codul Muncii se aplică doar acolo unde statutul trimite la el.',
    mil: 'Ca cadru militar contează Legea 80/1995 și ordinele unității; pentru salarizare se aplică Legea 153/2017.'
  };
  var PROG = {
    p8:  { label: 'Program normal, 8 ore/zi, luni–vineri', pattern: '8/5-birou', note: 'Pontezi 8 ore/zi; norma lunii = zile lucrătoare × 8. În aplicație: tipul „8/5 birou”.' },
    p12: { label: 'Ture de 12 ore (12/24 – 12/48)', pattern: '12/24-12/48', note: 'Implicit aplicația folosește 12 ore zi + 12 ore noapte. Dacă unitatea ta pontează altfel (ex. 14 h zi și 13 h noapte), editează orele turelor Z și N cu butonul ✎ din paletă sau din Studio de calcul.' },
    p24: { label: 'Tură de 24 ore (24/48)', pattern: '24/48', note: 'Numărul de ore pontate dintr-o tură de 24 h depinde de ordinul unității (implicit 12 h zi / 12 h noapte, editabile liber din paletă ✎ sau Studio de calcul).' },
    p3:  { label: '3 schimburi de 8 ore (dimineață / după-amiază / noapte)', pattern: '8/3-rotativ', note: 'Dimineață 06–14, după-amiază 14–22, noapte 22–06; sporul de noapte se aplică orelor dintre 22:00 și 06:00.' },
    pg:  { label: 'Normă + gărzi medicale', pattern: '24/48', note: 'Garda se marchează cu tura G24 sau G12. Garda peste norma legală se plătește separat.' }
  };
  var ORDER = ['priv', 'bug', 'pol', 'isu', 'jand', 'anp', 'med', 'asis', 'alt'];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var ans = { d: 'priv', s: 'cim', p: 'p8' };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && DOMAINS[sv.d] && STATUT[sv.s] && PROG[sv.p]) ans = sv; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ans)); } catch (e) {} }

  function field(key,title,items){
    return '<label>'+title+'<select name="q-'+key+'">'+items.map(([id,text])=>'<option value="'+esc(id)+'"'+(ans[key]===id?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
  }
  function row(title, text) { return text ? '<div class="sec-row"><b>' + title + '</b><p>' + esc(text) + '</p></div>' : ''; }

  function render() {
    var root = document.getElementById('sector-poll'); if (!root) return;
    root.innerHTML='<div class="sector-fields">'+
      field('d','Domeniu',ORDER.map(k=>[k,DOMAINS[k].label]))+
      field('s','Statut',Object.entries(STATUT))+
      field('p','Program',Object.keys(PROG).map(k=>[k,PROG[k].label]))+
      '</div><div id="sector-result" aria-live="polite"></div>';
    root.querySelectorAll('select').forEach(el=>el.onchange=()=>{
      const k=el.name.slice(2);
      ans[k]=el.value;
      if(k==='d'){
        ans.s=DOMAINS[ans.d].stat;
        ans.p=DOMAINS[ans.d].prog;
        root.querySelector('[name=q-s]').value=ans.s;
        root.querySelector('[name=q-p]').value=ans.p;
      }
      save();
      showResult(false);
    });
    showResult(false);
  }
  function $(id) { return document.getElementById(id); }
  function showResult(scroll) {
    var d = DOMAINS[ans.d], p = PROG[ans.p], out = $('sector-result'); if (!out) return;
    out.innerHTML = '<div class="sec-result"><h3>Baza de calcul: ' + esc(d.label) + '</h3>' +
      '<p class="sec-stat">' + esc(STAT_NOTE[ans.s]) + '</p>' +
      row('Norma de lucru', d.norma) + row('Durata maximă', d.max) + row('Programul tău', p.note) +
      '<details class="topic-help"><summary>Sporuri, ore suplimentare și concedii</summary>'+row('Muncă de noapte', d.noapte) + row('Ore suplimentare', d.supl) + row('Zile libere legale lucrate', d.sarb) + row('Concediu de odihnă', d.co) + '</details>' +
      '<div class="sec-row"><b>Legislație relevantă</b><ul>' + d.legi.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="sec-actions"><button class="mini-btn primary" id="sec-apply">Folosește programul în Generator</button><button class="mini-btn" id="sec-salary">Deschide Salariul</button></div>' +
      '<p class="hint">Informații orientative. Verifică forma în vigoare a actului, contractul colectiv și ordinele aplicabile unității.</p></div>';
    $('sec-apply').onclick = function () {
      var sel = $('tura-type');
      if(!sel || !Array.from(sel.options).some(o=>o.value===p.pattern)){uiAlert('Alege manual tiparul de lucru în Program.');return;}
      if (sel) { sel.value = p.pattern; sel.dispatchEvent(new Event('change')); }
      if (window.goToSection) window.goToSection('sec-generator',['gen','tip','per']);
      ['gen', 'tip'].forEach(function (m) { if (typeof menuOpen === 'function' && menuOpen(m) === false) applyMenuOpen(m, true); });
      if (window.uiToast) uiToast('Tipul „' + p.label + '” a fost ales în Generator.', 'ok');
    };
    $('sec-salary').onclick = function () { if (typeof applyMenuOpen === 'function') applyMenuOpen('salariu', true); if (window.goToSection) window.goToSection('sec-salariu'); };
    if (scroll) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function setDomain(d) { if (!DOMAINS[d]) return; ans.d = d; ans.s = DOMAINS[d].stat; ans.p = DOMAINS[d].prog; save(); render(); }
  window.SectorInfo = { render: render, domains: DOMAINS, setDomain: setDomain, get: function () { return ans.d; } };
  if (document.readyState !== 'loading') render(); else document.addEventListener('DOMContentLoaded', render);
})();
