/* Pontaj Ture — Enciclopedie Operativă & Reinstruire Cadre (100% OFFLINE):
   - 12 Capitole structurate pe 6 domenii (stil JAC extins >100%) cu tabele de praguri legale,
     formule recomandate în teren/PV, capcane de instanță și legături directe spre Wizard PV / Legislație / Verificări.
   - 12 Checklist-uri operative complexe cu pași critici și bară de progres.
   - 20 Întrebări Quiz Reinstruire pe categorii cu scor procentual, mod „Doar greșite” și explicații juridice. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OperativeGuides = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var GUIDE_CATS = [
    { id: 'all',     icon: '📚', name: 'Toate capitolele' },
    { id: 'tactica', icon: '🛡️', name: 'Intervenție & Tactici' },
    { id: 'pv',      icon: '📝', name: 'PV & OG 2/2001' },
    { id: 'rutier',  icon: '🚔', name: 'Rutieră & Accidente' },
    { id: 'penal',   icon: '🚨', name: 'Penal & Violență' },
    { id: 'special', icon: '🌲', name: 'Silvic / Arme / Explozivi' },
    { id: 'arme',    icon: '🛂', name: 'Frontieră / IGJR / ISU' }
  ];

  var CHAPTERS = [
    {
      id: 'ch-legitimare-forta', cat: 'tactica', icon: '🪪', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr'],
      title: '1. Legitimarea, Controlul Corporal, Controlul Auto, Conducerea la Sediu & Utilizarea Forței',
      legalRef: 'Legea 218/2002 (art. 34–43) · OUG 104/2001 · Legea 550/2004 · Legea 17/1996',
      summary: 'Măsuri ale Poliției Române în teren. Verifică separat competențele altor structuri și când poți legitima, limitele controlului corporal și al vehiculului, termenul legal la sediu și gradualitatea forței.',
      rules: [
        'Declinarea calității: înainte de a cere actul, te prezinți clar (grad, nume, unitate). În ținută civilă prezinți OBLIGATORIU legitimația de serviciu înaintea oricărei măsuri (excepție: flagrant iminent cu risc de vătămare).',
        'Pentru Poliția Română, identifică situația exactă de la art. 34 alin. (1) lit. a)–h) din Legea 218/2002. Comunică verbal motivul conform alin. (2). Verifică identitatea potrivit alin. (3)–(7). Pentru alte structuri verifică legea proprie.',
        'Art. 35 alin. (1)–(4) și (10) din Legea 218/2002. Verifică scopul și condițiile. Controlul corporal îl efectuează o persoană de același sex. Consemnează rezultatul în PV, semnăturile, predarea copiei și eventualul refuz de semnare ori primire.',
        'Pentru vehicul verifică art. 35 alin. (1)–(2) și (5)–(11). Delimitează controlul de percheziția reglementată separat.',
        'Art. 36 alin. (1), (4), (4¹) și (5) din Legea 218/2002. Verifică temeiul conducerii la sediul poliției. Acționează de îndată, în maximum 8 ore de la inițierea deplasării. Numai dacă identitatea nu a putut fi stabilită se poate ajunge la maximum 12 ore de la același moment.',
        'Art. 41 alin. (2)–(4). Limitează intensitatea și durata constrângerii la necesar și încetează la atingerea scopului. Verifică gradualitatea, avertizarea și timpul de conformare, inclusiv excepția acțiunii violente iminente. Pentru cătușe verifică art. 43.'
      ],
      table: {
        headers: ['Măsură polițienească', 'Temei legal', 'Durată / Limită', 'Document obligatoriu'],
        rows: [
          ['Legitimare', 'Art. 34', 'În cazurile prevăzute la alin. (1)', 'Comunică motivul'],
          ['Control corporal și bagaje', 'Art. 35', 'În condițiile alin. (1)–(4)', 'PV și copie conform alin. (10)'],
          ['Conducere la sediu', 'Art. 36', '8 ore, până la 12 doar dacă identitatea rămâne nestabilită', 'PV conform art. 40'],
          ['Constrângere și cătușe', 'Art. 41 și 43', 'Strict necesar', 'Consemnează utilizarea în PV când se aplică art. 40']
        ]
      },
      script: '„Bună ziua, sunt [grad + nume] din cadrul [unitatea]. Intervenția este înregistrată audio-video. Vă rog să prezentați actul de identitate în baza art. 31 din Legea 218/2002, întrucât [motiv concret].”',
      pitfalls: 'Nu omite raportul scris după orice folosire a forței/cătușelor/spray-ului și nu opri BodyCam în timpul conducerii la sediu. Nu reține actul de identitate mai mult decât durata verificării!',
      actions: [
        { label: '⚖️ Legislație Ordine Publică', type: 'leg', actId: 'l61' },
        { label: '📝 Întocmește PV Ordine Publică', type: 'pv', model: 'op' }
      ]
    },
    {
      id: 'ch-pv-og2-complet', cat: 'pv', icon: '📝', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr', 'igsu', 'general'],
      title: '2. Procesul-Verbal Blindat în Instanță — OG 2/2001 Complet (Nulități, Martor, Minori, Comunicare)',
      legalRef: 'O.G. nr. 2/2001 (art. 10, 11, 13, 16, 17, 19, 25–28, 31)',
      summary: 'Repere pentru verificarea PV, inclusiv diferența dintre nulitatea absolută (art. 17) și relativă (art. 16), concursul de contravenții, minori și comunicarea poștală/afișare.',
      rules: [
        'Art. 17. Verifică numele și prenumele agentului, identitatea persoanei fizice (nume, prenume și CNP dacă i-a fost atribuit) ori denumirea și sediul persoanei juridice, fapta, data comiterii și semnătura agentului. Lipsa uneia dintre aceste mențiuni atrage nulitatea, constatabilă și din oficiu.',
        'Descrierea concretă a faptei (art. 16): NU copia doar textul legii! Descrie concret: CE a făcut persoana, UNDE (stradă, km, reper), CÂND (data + ora), CUM și ce probă/mijloc ai folosit (constatare directă / radar / bodycam / martori).',
        'Individualizează fiecare sancțiune. Pentru același PV, verifică plafonul de două ori maximul amenzii celei mai grave (art. 10 alin. 2), iar separat, pentru plata redusă, art. 29 și derogările speciale.',
        'Art. 11 alin. (2)–(3). La data faptei, sub 14 ani nu există răspundere contravențională. De la 14 până la 18 ani înjumătățești limitele amenzii. Adaugă numele, prenumele și domiciliul părinților sau reprezentanților potrivit art. 16 alin. (5).',
        'Art. 19 alin. (1)–(4). Consemnează absența, refuzul sau imposibilitatea de a semna. Include datele din act și semnătura martorului, care nu poate fi alt agent constatator. Dacă lipsește martorul, motivează concret. Doar pentru refuz sau imposibilitate, înregistrarea audio-video a instituției permite consemnarea fără martor.',
        'Art. 25 alin. (1¹)–(1²). Refuzul primirii înregistrat audio-video de instituție în prezența persoanei înseamnă comunicare pe loc. În lipsă sau la refuz neînregistrat, comunică în cel mult două luni de la încheiere. Verifică separat prescripția executării de la aplicarea sancțiunii (art. 14) și procedura art. 27.'
      ],
      table: {
        headers: ['Aspect OG 2/2001', 'Regulă legală', 'Termen / Efect'],
        rows: [
          ['Nulitate absolută (art. 17)', 'Inclusiv lipsa CNP atribuit sau a sediului PJ', 'Anulare directă (fără dovada vătămării)'],
          ['Nulitate relativă (art. 16)', 'Analizează separat locul și dreptul la obiecțiuni', 'Anulare doar dacă petentul dovedește vătămare'],
          ['Plată ½ din minim (art. 28)', 'Regula generală. Verifică derogările privind suma aplicată și excluderile.', '15 zile de la înmânare / comunicare'],
          ['Plângere (art. 31)', 'Verifică instanța și efectele potrivit art. 32 și normei speciale', '15 zile de la înmânare / comunicare'],
          ['Comunicare PV (art. 25–27)', 'Poștă cu AR → dacă nu ridică, PV afișare la ușă', 'Max. 2 luni de la aplicare']
        ]
      },
      script: 'Formulă lipsă martor (art. 19 alin. 3): „Nu a fost de față niciun martor asistent întrucât ora înaintată (02:15) și traficul pietonal inexistent pe segmentul DN 7 extravilan / refuzul persoanelor aflate în zonă de a se legitima au făcut imposibilă identificarea unui martor.”',
      pitfalls: 'Greșeala #1 în instanțe: descriere generică („a tulburat liniștea publică”) fără detalii concrete (muzică la volum maxim, boxe, ora, apartament) sau coleg trecut la rubrica Martor!',
      actions: [
        { label: '📝 Deschide Wizard PV', type: 'pv', model: 'general' },
        { label: '⚖️ Articole OG 2/2001', type: 'leg', actId: 'og2' }
      ]
    },
    {
      id: 'ch-rutier-praguri', cat: 'rutier', icon: '🚔', branch: ['all', 'rutiera', 'op'],
      title: '3. Codul Rutier în Teren — Clase I–V, Viteză, Alcool, DrugTest & Dovadă Înlocuitoare',
      legalRef: 'OUG 195/2002 (art. 88, 98–112) · Regulament HG 1391/2006, art. 180–181 · Cod Penal art. 334–338',
      summary: 'Toate pragurile critice din trafic într-un singur loc: clasele de amendă (valoare punct 2026), tabelul de viteză, delimitarea alcool contravenție vs infracțiune și regimul dovezii înlocuitoare.',
      rules: [
        'Valoarea punctului-amendă (art. 98 OUG 195/2002): 5% din salariul minim brut pe economie (~216,25 lei în 2026; verifică HG în vigoare). Clasele PF: Cl. I (2–3 pct), Cl. II (4–5 pct), Cl. III (6–8 pct), Cl. IV (9–20 pct); PJ: Cl. V (21–100 pct).',
        'Art. 88 alin. (5) și (5¹). La cel mult 0,10 mg/l se poate cere retestare după 15–20 de minute, cu reținerea rezultatului mai mic. La 0,11–0,40 mg/l inclusiv se poate cere recoltarea mostrelor biologice.',
        'Art. 38 alin. (3)–(4). Recoltarea este obligatorie inclusiv peste 0,40 mg/l în aer, la refuzul sau imposibilitatea testării, la indicarea substanțelor psihoactive și la rezultat pozitiv chiar până la 0,40 mg/l în accidente cu victime. Art. 336 alin. (1) CP privește peste 0,80 g/l în sânge. Nu deduce valoarea din sânge din testul de aer.',
        'Refuzul recoltării (art. 337 CP): refuzul testării cu etilotestul → conducere la spital pentru mostre biologice; refuzul/sustragerea de la mostre biologice este INFRACȚIUNE (1–5 ani închisoare) + dovadă FĂRĂ drept de circulație!',
        'Mijloc tehnic omologat: în PV-ul de Brigada Rutieră / Poliția Rutieră treci ÎNTOTDEAUNA tipul & seria aparatului (radar/etilotest), seria buletinului de verificare metrologică valabil, ora și valoarea măsurată.',
        'Distinge dovada pentru permis de cea pentru certificatul de înmatriculare. Verifică separat art. 111 și 112.'
      ],
      table: {
        headers: ['Abatere rutieră', 'Clasă / Puncte', 'Suspendare permis', 'Tip Dovadă (art. 111)'],
        rows: [
          ['Viteză +10..20 km/h', 'Cl. I (2–3 pct)', 'Fără suspendare', '—'],
          ['Viteză +21..30 km/h', 'Cl. II (4–5 pct)', 'Fără suspendare', '—'],
          ['Viteză +31..40 km/h', 'Cl. III (6–8 pct)', 'Fără suspendare', '—'],
          ['Viteză +41..50 km/h', 'Cl. IV (9–20 pct)', 'Fără suspendare', '—'],
          ['Viteză +51–70 km/h', 'Cl. IV', '90 zile', 'Verifică art. 111 alin. (5)'],
          ['Viteză peste +70 km/h', 'Cl. IV', '120 zile', 'Fără drept, art. 111 alin. (3)'],
          ['Alcool, dacă fapta este contravenție', 'Cl. IV', '90 zile', 'Fără drept'],
          ['Roșu fără accident', 'Cl. II', '30 zile', 'Art. 111 alin. (5)'],
          ['Prioritate sau depășire fără accident', 'Cl. III', '60 zile', 'Art. 111 alin. (5)'],
          ['Lipsă RCA în circulație', '1.000–2.000 lei', 'Reținere certificat', 'Verifică separat art. 112']
        ]
      },
      script: 'Formulă PV Rutieră (viteză): „A condus autovehiculul marca [X], nr. [Y], pe [drum + km + sens], fiind înregistrat video de aparatul radar omologat [tip/serie], verificat metrologic conform BVM nr. [X], cu viteza de [V] km/h pe un sector limitat la [L] km/h (+[D] km/h).”',
      pitfalls: 'Nu uita să bifezi măsura tehnico-administrativă (reținere permis/talon) și seria dovezii înlocuitoare pe PV-ul de Rutieră; verifică valabilitatea buletinului metrologic înainte de a intra în schimb!',
      actions: [
        { label: '🚔 Deschide PV Brigada Rutieră', type: 'pv', model: 'rutiera' },
        { label: '⚖️ Legislație OUG 195/2002', type: 'leg', actId: 'oug195' },
        { label: '🌐 Verifică ITP / RCA / Rovinietă', type: 'verify' }
      ]
    },
    {
      id: 'ch-accidente-rutiere', cat: 'rutier', icon: '🚑', branch: ['all', 'rutiera', 'op', 'igsu'],
      title: '4. Accidente Rutiere — Tamponare (24h) vs Accident cu Victime & Părăsirea Locului (art. 338 CP)',
      legalRef: 'OUG 195/2002 (art. 75–80) · Cod Penal art. 196 & art. 338',
      summary: 'Diferențierea imediată între tamponare cu pagube materiale și accident cu vătămare corporală, securizarea locului faptei, testarea obligatorie și eliberarea autorizației de reparație.',
      rules: [
        'Prioritatea 0 — Siguranță & Prim Ajutor: oprește traficul/semnalizează cu girofar și triunghiuri, verifică victimele, apelează 112 (SMURD/ISU) dacă există persoane rănite sau scurgeri de combustibil.',
        'Tamponare (DOAR pagube materiale): dacă sunt max. 2 vehicule și conducătorii se înțeleg → Constatare Amiabilă (fără poliție!). Dacă nu se înțeleg, sunt ≥3 vehicule sau au lovit bunuri/stâlpi → obligație prezentare la Poliție în 24 ore (altfel suspendare permis 30 zile!).',
        'Dacă există victime, aplică procedura accidentului cu victime. Încadrarea penală depinde de condițiile art. 196 CP.',
        'Testare obligatorie: testează TOȚI conducătorii implicați (alcool + drugtest); în caz de victime, prelevarea probelor biologice la spital este obligatorie dacă apar indicii sau conform procedurii.',
        'Părăsirea locului accidentului cu victime (art. 338 CP): este INFRACȚIUNE gravă (închisoare 2–7 ani) — excepție strictă doar dacă transportă victima la spital și revine imediat la locul faptei.',
        'Autorizația de reparație: se eliberează pentru avariile constatate (valabilă 30 zile); atenție la vehiculele cu avarii la sistemele de siguranță (direcție, frâne, șasiu) → reținere talon!'
      ],
      script: 'Anunțare CFL: „Solicit echipă cercetare la fața locului și criminalist la [loc/km], accident rutier cu [N] victime conștiente/inconștiente, [M] vehicule implicate, perimetru securizat, șoferi identificați și testați etilotest ([valori]).”',
      pitfalls: 'Nu trata ca simplă tamponare un incident în care un pasager sau pieton spune inițial „nu am nimic”, dar acuză dureri sau merge ulterior la UPU — documentează complet și solicită ambulanță/fișă refuz consult!',
      actions: [
        { label: '🚔 PV Poliția Rutieră', type: 'pv', model: 'rutiera' },
        { label: '📋 Deschide Checklist Accident', type: 'checklist' }
      ]
    },
    {
      id: 'ch-violenta-opp', cat: 'penal', icon: '🏠', branch: ['all', 'op', 'igjr'],
      title: '5. Violența Domestică & Ordinul de Protecție Provizoriu (OPP 5 zile — Legea 217/2003)',
      legalRef: 'Legea 217/2003 (art. 28–34, art. 47) · Ordin MAI 146/2018 · Legea 146/2021 (SIME)',
      summary: 'Procedura completă la intervențiile în familie: intrarea în locuință, evaluarea riscului iminent, emiterea OPP, evacuarea agresorului, monitorizarea electronică și sesizarea parchetului.',
      rules: [
        'Accesul în locuință (art. 28^1 L. 217/2003): polițiștii au dreptul să pătrundă în domiciliu/reședință FĂRĂ acordul persoanelor dacă există indicii privind o stare de pericol pentru viața/integritatea victimei.',
        'Separare imediată & verificare minori/arme: separă agresorul de victimă în camere diferite (pentru ca victima să răspundă sincer fără intimidare!), verifică dacă există copii în casă și dacă agresorul deține arme (letale/neletale/albe).',
        'Folosește formularul oficial aplicabil violenței domestice. În modelul ANES, pragul este de minimum două răspunsuri DA la întrebările 1–7 sau, dacă acesta nu e atins, minimum șase la 8–21. Verifică și constatările polițistului.',
        'Emiterea OPP (valabil 5 zile): poți dispune simultan evacuarea temporară a agresorului (chiar dacă e proprietarul casei!), distanță minimă (ex. 100–200 m), interzicerea contactului telefonic/online, predarea armelor și montarea brățării electronice SIME (unde sistemul e operațional).',
        'Refuzul victimei: dacă există risc iminent dar victima se opune emiterii OPP, consemnezi expres opoziția sub semnătura victimei (atenție: dacă sunt implicați minori sau infracțiuni ce se urmăresc din oficiu, informezi imediat DGASPC și parchetul!).',
        'Art. 32 alin. (2) și art. 34 din Legea 217/2003. Durata inițială este de 120 ore de la emitere. Înaintează ordinul cu formularul și probele în 24 ore de la emitere. Procurorul decide în 48 ore de la emitere. Verifică prelungirea de drept conform alin. (7).'
      ],
      table: {
        headers: ['Situație constatată', 'Măsură obligatorie', 'Termen legal'],
        rows: [
          ['Risc iminent = DA + Victima de acord', 'Emitere OPP (evacuare + distanță + predare arme)', 'Valabil 5 zile · trimis Procuror în 24h'],
          ['Risc iminent = DA + Victima se opune', 'Consemnare refuz sub semnătură + informare drepturi', 'Verificare minori (anunțare DGASPC!)'],
          ['Posibilă încălcare', 'Identifică măsura efectiv impusă și valabilitatea', 'Verifică art. 47']
        ]
      },
      script: 'Informare agresor (pe BodyCam): „Prin Ordinul de Protecție Provizoriu nr. [X] aveți obligația să părăsiți imobilul și să păstrați o distanță minimă de [N] metri timp de 5 zile. Nerespectarea oricărei măsuri constituie infracțiune conform art. 47 din Legea 217/2003 și atrage răspunderea penală.”',
      pitfalls: 'Nu pleca niciodată de la o intervenție de violență în familie fără să completezi Formularul de evaluare a riscului, chiar dacă victima spune „ne-am certat puțin, nu mai depun plângere”!',
      actions: [
        { label: '⚖️ Articole Legea 217/2003', type: 'leg', actId: 'l217' },
        { label: '📋 Checklist OPP 217/2003', type: 'checklist' }
      ]
    },
    {
      id: 'ch-flagrant-probe', cat: 'penal', icon: '🚨', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr'],
      title: '6. Infracțiunea Flagrantă, Art. 61 & 293 CPP & Conservarea Probelor',
      legalRef: 'Codul de Procedură Penală (art. 61, art. 293, art. 310) · Codul Penal (art. 112, 257, 372)',
      summary: 'Cum delimitezi infracțiunea de contravenție, cum protejezi urmele în primele 5 minute și cum redactezi PV de constatare a infracțiunii flagrante astfel încât probele să nu fie excluse.',
      rules: [
        'Regula „Ne bis in idem”: când fapta întrunește elementele unei INFRACȚIUNI, NU întocmești PV contravențional pentru aceeași faptă! (Ex.: alcool >0,40 mg/l aer, permis suspendat/lipsă permis, cuțit/spray în loc public art. 372 CP, ultraj art. 257 CP, droguri L. 143/2000, pirotehnice F2–F4 art. 37 L. 126/1995).',
        'Noțiunea de flagrant (art. 293 CPP): făptuitorul este surprins în timpul săvârșirii faptei, imediat după (urmărit de victimă/martori/organe) ori este găsit aproape de loc cu arme, instrumente, urme sau bunuri provenite din infracțiune.',
        'Protejarea câmpului infracțional: nu muta obiectele, nu atinge arme/cuțite/plicuri cu mâna goală (folosește mănuși!), fotografiază de ansamblu și de detaliu ÎNAINTE de ridicare.',
        'Lanțul de custodie: orice obiect ridicat (cuțit, substanțe, bunuri furate) se descrie exact (dimensiuni, serie, culoare, greutate estimată), se introduce în plic/ambalaj sigilat și semnat de agent + făptuitor/martori asistenți, pe bază de PV de ridicare.',
        'Art. 61 alin. (1) lit. c) și alin. (2)–(5) CPP. Consemnează constatările și obiecțiile sau explicațiile persoanelor, conservă locul și probele. Conform art. 293 alin. (3)–(4), descrie activitățile și înaintează de îndată organului de urmărire penală PV-ul și materialele aferente.',
        'Ultrajul (art. 257 CP): în caz de amenințare sau violență asupra ta/colegului, competența aparține OBLIGATORIU procurorului! Salvează imediat filmarea BodyCam și identifică martori neutri.'
      ],
      script: '„Azi, [data/ora], fiind în exercitarea atribuțiilor de serviciu pe [locul], l-am surprins în flagrant pe numitul [X] în timp ce [descriere exactă], având asupra sa [obiect/urmă], procedând la imobilizarea sa și ridicarea obiectului în plic sigilat nr. [Y].”',
      pitfalls: 'Nu gusta, nu mirosi și nu desface pachete suspecte de substanțe psihoactive; nu audia pe fond suspectul fără a-i aduce la cunoștință dreptul la tăcere și la avocat!',
      actions: [
        { label: '🚨 Vezi toate Alertele Penale', type: 'leg', cat: 'penal' },
        { label: '📑 Model PV Flagrant & Ridicare', type: 'tipizate' }
      ]
    },
    {
      id: 'ch-silvic-sumal', cat: 'special', icon: '🌲', branch: ['all', 'op', 'rutiera', 'igjr', 'igpf', 'general'],
      title: '7. Control Silvic & Materiale Lemnoase — SUMAL 2.0, Cubaj, Prag Penal & PV Silvic',
      legalRef: 'Legea 171/2010 (art. 8, art. 19, art. 30) · Codul Silvic (Legea 331/2024) · HG 497/2020',
      summary: 'Ghid complet pentru oprirea și verificarea camioanelor cu lemn: interogarea Inspectorului Pădurii / SUMAL 2.0, ciocanul silvic, identificarea proprietarului, confiscarea și pragul penal.',
      rules: [
        'Verificare instant în Inspectorul Pădurii (SUMAL 2.0): introdu numărul de înmatriculare al camionului (și remorcii!). Verifică: 1) aviz activ în curs; 2) cele 3 fotografii ale încărcăturii (corespund cu ce e în benă?); 3) traseul GPS și ora emiterii; 4) specia și volumul declarat.',
        'Semne clasice de fraudă în teren: „poze clonă” / poze neclare/întunecate, aviz închis prematur sau emis după oprire, diferență vizibilă de specie (ex. fag/stejar declarat ca lemn de foc sau molid) ori supraplin de volum.',
        'Cubajul & Competența tehnică (art. 30 alin. 8 L. 171/2010): dacă apar nereguli, imobilizează transportul și solicită de îndată personal silvic (Ocol Silvic / Garda Forestieră) pentru inventariere și cubaj legal exact.',
        'Verifică întâi Codul silvic și eventualul cumul. Legea 171/2010 art. 19 alin. (2) lit. a) vizează transportul fără documente între 0,1 și 5 m³, dacă fapta nu constituie infracțiune. Verifică tranșa, autorul și confiscarea.',
        'Obligație art. 19 alin. (10^1) L. 171/2010: în PV-ul silvic TREBUIE să stabilești și să menționezi cine este PROPRIETARUL materialelor lemnoase confiscate (dacă e altul decât șoferul/emitentul) sau motivele pentru care nu s-a putut identifica!',
        'Confiscare & Custodie: lemnul fără proveniență se confiscă fizic (și se predă în custodie Ocolului Silvic pe bază de PV predare-primire) sau valoric; verifică și condițiile legale de reținere/confiscare a mijlocului de transport!'
      ],
      table: {
        headers: ['Amprentă ciocan silvic', 'Semnificație operativă'],
        rows: [
          ['⭕ Rotundă', 'Arbore marcat legal pentru tăiere / recoltare (legat de APV în SUMAL)'],
          ['⬜ Pătrată', 'Delimitare parchet de exploatare'],
          ['⬠ Pentagonală', 'Verifică tăierea fără drept și eventualele prejudicii produse la exploatare. Forma singură nu dovedește o infracțiune.'],
          ['🔺 Triunghiulară', 'Ciocan de control al inspectorilor Gărzii Forestiere'],
          ['▭ Dreptunghiulară', 'Material lemnos în tranzit / verificat']
        ]
      },
      script: 'Verificare radio / Ocol Silvic: „Am oprit pe [drum/km] ansamblul auto [nr. cap + remorcă] încărcat cu material lemnos [specia], fără aviz activ în SUMAL 2.0 / cu diferențe evidente de volum. Solicit echipaj Ocol Silvic / Garda Forestieră pentru inventariere și cubaj.”',
      pitfalls: 'Nu folosi un PV generic de Ordine Publică sau Rutieră pentru materiale lemnoase — folosește modelul dedicat „🌲 PV Silvic (Legea 171/2010)” care include tabelul de cubaj, codul SUMAL, proprietarul și custodele Ocol Silvic!',
      actions: [
        { label: '🌲 Deschide Inspectorul Pădurii (SUMAL)', type: 'url', url: 'https://inspectorulpadurii.ro/' },
        { label: '📝 Deschide PV Silvic (L. 171/2010)', type: 'pv', model: 'silvic' },
        { label: '⚖️ Articole Legea 171/2010', type: 'leg', actId: 'l171' }
      ]
    },
    {
      id: 'ch-arme-explozivi', cat: 'special', icon: '🧨', branch: ['all', 'op', 'igjr', 'igpf', 'igsu'],
      title: '8. Materii Explozive, Pirotehnice (L. 126/1995) & Regimul Armelor (L. 295/2004)',
      legalRef: 'Legea 126/1995 (art. 34, 37, 38) · Legea 295/2004 (art. 129–130) · Cod Penal art. 342 & 372',
      summary: 'Cum încadrezi corect petardele, bateriile de artificii, armele neletale/letale și armele albe: tabel clar F1–F4 / P1 / T1 și linia roșie dintre contravenție și infracțiune.',
      rules: [
        'Identifică produsul, categoria, documentele, autorizația și operațiunea efectivă.',
        'Art. 34 alin. (5) din Legea 126/1995 exclude F1 de la interdicțiile alin. (2). Verifică instrucțiunile de securitate ale producătorului și faptele distincte de la art. 37 alin. (1).',
        'Pentru F2–F4, T1, T2, P1 și P2 verifică operațiunea enumerată la art. 37 alin. (2), lipsa dreptului și excepțiile legale. Categoria singură nu stabilește infracțiunea.',
        'Siguranță la materii explozive: NU înghesui articolele pirotehnice lângă surse de căldură/scântei în portbagajul autospecialei; la materii explozive industriale/detonatori/muniție rămasă neexplodată → evacuezi zona și chemi pirotehniștii (SIAS / ISU)!',
        'Verifică tipul armei, autorizația, operațiunea și termenele. Distinge obligațiile administrative de ipotezele art. 342 Cod penal.',
        'Arme albe / spray iritant (art. 372 CP): portul fără drept la adunări publice, stadioane, cluburi, transport în comun sau folosirea lor în orice loc public = INFRACȚIUNE (3 luni–2 ani închisoare)!'
      ],
      table: {
        headers: ['Categorie / Obiect', 'Regim public larg', 'Încadrare legală la abatere'],
        rows: [
          ['Pirotehnice F1', 'Condițiile producătorului', 'Exceptate de la art. 34 alin. (2)'],
          ['F2–F4, P1–P2, T1–T2', 'Verifică dreptul și operațiunea', 'Art. 37 alin. (2)'],
          ['Cuțit / box / spray iritant în loc public', 'Interzis la adunări/localuri/transport', '⛔ INFRACȚIUNE art. 372 Cod Penal'],
          ['Armă neletală', 'Verifică regimul de autorizare', 'Art. 342 alin. (2) pentru deținere sau port fără drept, dacă necesită autorizare']
        ]
      },
      script: 'Verificare rapidă pirotehnice: fotografiază cutia cu marcajul CE și categoria (ex. „CAT. F3 / P1”), numără bucățile pe sortimente, sigilează în cutie de carton și întocmește PV de constatare a infracțiunii + PV de ridicare pentru SAESP.',
      pitfalls: 'Nu sancționa cu Legea 61/1991 o persoană prinsă cu petarde categoria P1 / F3 — acestea intră direct pe art. 37 din Legea 126/1995 (infracțiune)!',
      actions: [
        { label: '⚖️ Legislație Explozivi (L. 126/1995)', type: 'leg', actId: 'l126' },
        { label: '⚖️ Legislație Arme (L. 295/2004)', type: 'leg', actId: 'l295' }
      ]
    },
    {
      id: 'ch-frontiera-schengen', cat: 'arme', icon: '🛂', branch: ['all', 'igpf'],
      title: '9. Poliția de Frontieră — Control Documente (FEEL-LOOK-TILT), Minori & Străini',
      legalRef: 'OUG 105/2001 · Legea 248/2005 (art. 30) · OUG 194/2002 · Codul Frontierelor Schengen',
      summary: 'Ghid operativ PTF & frontieră verde: verificarea falsurilor de documente, condițiile actualizate de ieșire a minorilor români, calculul 90/180 zile și zona de frontieră.',
      rules: [
        'Metoda FEEL – LOOK – TILT: 1) FEEL: policarbonat, relief intaglio, lipsă delaminări; 2) LOOK: font OCR-B uniform în MRZ, cifre de control valide, concordanță fizionomie (urechi, nas, distanță pupilară); 3) TILT: holograme, OVI, MLI/CLI, microtext UV.',
        'Minor român neînsoțit de la 16 ani. Verifică documentul, declarația persoanelor îndreptățite și autentificarea potrivit art. 30 alin. (1¹) și (7) din Legea 248/2005. Verifică separat excepția privind domiciliul sau reședința în statul de destinație și dovada acesteia.',
        'Cetățeni terți (OUG 194/2002): verifică valabilitatea pașaportului (minim 3 luni după data estimată a ieșirii și emis în ultimii 10 ani), viza/permisul de ședere și regula 90 de zile în orice fereastră mobilă de 180 de zile.',
        'Zona de frontieră & fâșia de protecție (OUG 105/2001): accesul, pescuitul sau vânătoarea în fâșia de protecție / apele de frontieră fără avizul șefului S.P.F. constituie contravenție (art. 75–76, 100–1.000 lei).',
        'Trecerea frauduloasă a frontierei (art. 262 CP) & Traficul de migranți (art. 263 CP): sunt INFRACȚIUNI — izolează persoanele, asigură traducător, verifică vulnerabilități (minori neînsoțiți/azil) și sesizează organele de cercetare!'
      ],
      table: {
        headers: ['Situație minor român la ieșire', 'Documente obligatorii'],
        rows: [
          ['Cu ambii părinți', 'Document călătorie valabil (CI ≥14 ani sau Pașaport)'],
          ['Cu 1 părinte', 'Document minor + Declarație notarială celălalt părinte (sau hotărâre definitivă / deces)'],
          ['Cu însoțitor major (altul decât părinții)', 'Document minor + Declarație ambii părinți (cazier însoțitor verificat electronic în sistem!)'],
          ['Minor neînsoțit de la 16 ani', 'Document și declarație, după caz', 'Verifică excepția domiciliului sau reședinței la destinație'],
        ]
      },
      script: 'Verificare rapidă document suspect: folosește decodorul MRZ din fila 🌐 Verificări + compară elementele de securitate pe PRADO UE / EdisonTD înainte de trecerea în linia a II-a!',
      pitfalls: 'Nu trece cu vederea declarațiile notariale emise în străinătate fără traducere legalizată/apostilă (unde e necesară) sau pașapoartele cetățenilor terți cu mai puțin de 3 luni valabilitate rămasă!',
      actions: [
        { label: '🛂 Deschide PV IGPF (PDF oficial)', type: 'pv', model: 'igpf' },
        { label: '🚦 Trafic Online PTF Live', type: 'url', url: 'https://www.politiadefrontiera.ro/ro/traficonline/' },
        { label: '🪪 Decodor MRZ & PRADO UE', type: 'verify' }
      ]
    },
    {
      id: 'ch-jandarmerie-stadioane', cat: 'arme', icon: '⚔️', branch: ['all', 'igjr', 'op'],
      title: '10. Jandarmeria Română — Adunări Publice, Stadioane (L. 4/2008) & Somații Legale',
      legalRef: 'Legea 550/2004 · Legea 60/1991 (adunări publice) · Legea 4/2008 (competiții sportive)',
      summary: 'Dispersarea adunărilor publice și sancțiuni la competiții sportive.',
      rules: [
        'Legea 60/1991, art. 19–22. Verifică aprobarea intervenției și situațiile de excepție. În procedura obișnuită se face avertizarea, urmată distinct de prima și ultima somație. Respectă semnalele, intervalul și timpul pentru dispersare. Verifică art. 20 alin. (2) în caz de violențe împotriva forțelor de ordine sau pericol iminent.',
        'Competiții sportive (Legea 4/2008): interzise accesul în stare vădită de ebrietate, introducerea băuturilor alcoolice, obiectelor contondente, bannerelor rasiste/xenofobe, aruncarea cu obiecte și pătrunderea pe suprafața de joc.',
        'Art. 22 Legea 4/2008. Verifică lipsa vătămărilor și a pagubelor. Lit. c) prevede interdicție de șase luni, lit. d) de un an. Nu extinde interdicția la lit. a) și b).',
        'Pentru F2–F4, T1, T2, P1 și P2 verifică operațiunea enumerată la art. 37 alin. (2), lipsa dreptului și excepțiile legale. Categoria singură nu stabilește infracțiunea.',
        'Documentare video: orice identificare din tribune și orice sancțiune cu interdicție se corelează cu imaginile camerelor stadionului / camerei operative.'
      ],
      script: 'Folosește formulele legale din art. 21–22, în ordinea prevăzută de lege. Consemnează orele, mijloacele de avertizare și împrejurările intervenției.',
      pitfalls: 'Omisiunea consemnării duratei exacte a interdicției de acces și a tipului de competiție (ex. fotbal) în PV-ul IGJR duce la imposibilitatea implementării în baza națională!',
      actions: [
        { label: '⚔️ Deschide PV Jandarmerie (IGJR)', type: 'pv', model: 'igjr' },
        { label: '⚖️ Articole Legea 4/2008', type: 'leg', actId: 'l4' }
      ]
    },
    {
      id: 'ch-isu-psi', cat: 'arme', icon: '🚒', branch: ['all', 'igsu'],
      title: '11. ISU / Inspecția de Prevenire — Control P.S.I., Incendii Vegetație & Oprire Funcționare',
      legalRef: 'Legea 307/2006 · HG 537/2007 · HG 571/2016 · HG 915/2015 (oprire funcționare)',
      summary: 'Criteriile de control P.S.I. la operatori economici, verificarea autorizației de securitate la incendiu, sancționarea arderii miriștilor și aplicarea măsurii de oprire a funcționării.',
      rules: [
        'Verificare documente P.S.I.: încadrarea clădirii în HG 571/2016 (obligativitatea avizului/autorizației de securitate la incendiu), scenariul de securitate, contractul de mentenanță a instalațiilor de detecție/stingere și instruirea personalului.',
        'Control fizic critic: căi de evacuare și uși anti-panică (descuiate, neblocate!), iluminat de siguranță funcțional, hidranți interiori/exteriori accesibili și stingătoare verificate în termen.',
        'Oprirea funcționării / Sigilarea (HG 915/2015): se aplică la încălcări grave (depășire >10% capacitate utilizatori în cluburi/restaurante/comerț, lipsă autorizație + deficiențe majore căi evacuare, instalații de stingere nefuncționale).',
        'Arderea resturilor vegetale fără permis de lucru cu foc și fără măsuri împotriva propagării la vecinătăți · HG 537/2007, art. 1 pct. 3 lit. r), 1.000–2.500 lei. Verifică atribuțiile ISU și, separat, regimul de mediu. Lit. s) privește amenajarea locului pentru foc deschis.',
        'Identificare corectă PJ: în PV-ul IGSU verifică întotdeauna CUI-ul și sediul real al operatorului economic (ANAF / ONRC) și calitatea reprezentantului legal care semnează.'
      ],
      script: 'Nota de control & PV ISU: descrie exact obiectivul (adresă, destinație, arie desfășurată), deficiența constatată cu articolul din HG 537/2007 / Legea 307/2006, termenul concret de remediere și eventuala măsură de oprire a funcționării.',
      pitfalls: 'Aplicarea sancțiunii pe numele angajatului/vânzătorului în locul operatorului economic (PJ) atunci când obligația de autorizare/dotare aparține administratorului/firmei!',
      actions: [
        { label: '🚒 Deschide PV ISU / P.S.I.', type: 'pv', model: 'igsu' },
        { label: '⚖️ Articole ISU / P.S.I.', type: 'leg', actId: 'l307' },
        { label: '🏢 Verifică CUI Firmă (ANAF)', type: 'verify' }
      ]
    },
    {
      id: 'ch-bodycam-gdpr', cat: 'tactica', icon: '🎥', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr', 'igsu', 'anp', 'general'],
      title: '12. BodyCam, Drepturile Persoanei, Comunicare De-escaladare & Protecția Datelor (GDPR)',
      legalRef: 'Legea 363/2018 (date personale autorități) · Regulamentul UE 2016/679 · Dispoziții MAI BodyCam',
      summary: 'Reguli esențiale de protecție juridică a agentului în era filmărilor pe telefon: utilizarea corectă a BodyCam, gestionarea conflictelor verbale și protecția datelor din PV.',
      rules: [
        'Activarea BodyCam: pornește înregistrarea ÎNAINTE de a intra în contact cu persoana (la oprirea în trafic, la sosirea la apelul 112, la legitimări tensionate) și anunță verbal clar: „Intervenția este înregistrată audio-video”.',
        'Filmarea de către cetățean: în spațiul public, cetățeanul poate filma în principiu desfășurarea intervenției atât timp cât NU obstrucționează activitatea, NU intră în perimetrul de siguranță și NU încalcă dreptul la intimitate al victimelor/minorilor.',
        'De-escaladare (Regula 3C — Calm, Clar, Consecvent): ton ferm dar neagresiv, comenzi scurte și concrete, fără ironii sau replici personale (amintește-ți: orice replică poate ajunge în instanță sau online!).',
        'Protecția datelor personale (Legea 363/2018): NU fotografia acte de identitate (CI/pașapoarte) sau PV-uri pe telefonul personal pentru a le trimite pe grupuri de WhatsApp! În Pontaj Ture, scanerul MRZ și datele contravenientului rămân STRICT în memoria temporară a telefonului, zero cloud.',
        'Dreptul la interpret / traducător: pentru cetățenii străini care nu înțeleg limba română, asigură interpret și consemnează datele acestuia în PV (altfel PV-ul riscă anularea pentru încălcarea dreptului la apărare!).'
      ],
      script: 'Răspuns calm când ești filmat: „Aveți dreptul să filmați de la o distanță sigură de [2–3] metri, fără a împiedica desfășurarea controlului. Vă rog să rămâneți pe trotuar până finalizăm verificările.”',
      pitfalls: 'Trimițând poze cu CI-uri sau PV-uri pe rețele sociale/WhatsApp riști răspundere disciplinară și penală (divulgare date nepublice / încălcare Legea 363/2018)!',
      actions: [
        { label: '🪪 Scaner MRZ 100% Local (Offline)', type: 'pv', model: 'igpf' }
      ]
    }
  ];

  /* ---------- 12 Checklist-uri Operative Complexe (cu pași CRITICI & legături directe) ---------- */
  var CHECKLISTS = [
    {
      id: 'chk-pv-nulitate', icon: '📝', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr', 'igsu', 'general'],
      title: '1. Audit anti-nulitate înainte de înmânarea PV (OG 2/2001)', ref: 'OG 2/2001 art. 11, 16, 17, 19, 28', pvModel: 'general',
      steps: [
        { critical: true, text: 'Verifică numele și prenumele agentului (art. 17), calitatea și instituția (art. 16).' },
        { critical: true, text: 'Identitatea PF include CNP dacă este atribuit. Pentru PJ verifică denumirea și sediul (art. 17) și datele art. 16 alin. (6).' },
        { critical: true, text: 'Vârsta verificată din CNP: NU e sub 14 ani; dacă e 14–18 ani → limitele amenzii sunt reduse la ½!' },
        { critical: true, text: 'Descrierea concretă a faptei (ce, unde, când, cum) + data exactă a săvârșirii sunt trecute (art. 17).' },
        { critical: false, text: 'Articolele de prevedere și sancționare corespund actului normativ actualizat (fără fapte duplicate pe același PV!).' },
        { critical: true, text: 'Obiecțiunile contravenientului sunt consemnate exact („Nu are obiecțiuni” sau textul lui, art. 16 alin. 7).' },
        { critical: true, text: 'Art. 19 alin. (1)–(4). Consemnează absența, refuzul sau imposibilitatea de a semna. Include datele din act și semnătura martorului, care nu poate fi alt agent constatator. Dacă lipsește martorul, motivează concret. Doar pentru refuz sau imposibilitate, înregistrarea audio-video a instituției permite consemnarea fără martor.' },
        { critical: true, text: 'Verifică semnăturile pe fiecare pagină. Consemnează separat primirea copiei. Completează plata doar pentru amendă și verifică derogările.' }
      ]
    },
    {
      id: 'chk-rutier-oprire', icon: '🚔', branch: ['all', 'rutiera', 'op'],
      title: '2. Oprire în trafic, Control Documente & Sancționare Rutieră', ref: 'OUG 195/2002 · HG 1391/2006 Anexa 1A', pvModel: 'rutiera',
      steps: [
        { critical: true, text: 'Alege un loc sigur de oprire (fără curbe fără vizibilitate / poduri), activează luminile și pornește BodyCam.' },
        { critical: false, text: 'Apropie-te defensiv, salută regulamentar, declină-ți calitatea și comunică motivul opririi.' },
        { critical: true, text: 'Solicită și verifică: CI, Permis conducere (categorii + valabilitate), Certificat înmatriculare (ITP!), Poliță RCA (AIDA).' },
        { critical: false, text: 'Verifică în baze: stare permis (suspendat/anulat = infracțiune art. 335 CP!), auto furat, rovinietă (TollRo).' },
        { critical: true, text: 'Pentru abatere cu mijloc tehnic: notează tipul/seria radarului/etilotestului și seria buletinului metrologic!' },
        { critical: true, text: 'Completează PV-ul de Brigada Rutieră (inclusiv puncte-amendă, puncte penalizare și tabel măsuri tehnico-administrative).' },
        { critical: true, text: 'Dacă reții permis/talon: eliberează Dovada înlocuitoare (verifică exact dacă e CU 15 zile sau FĂRĂ drept de circulație!).' }
      ]
    },
    {
      id: 'chk-rutier-alcool', icon: '🍺', branch: ['all', 'rutiera', 'op'],
      title: '3. Testare Alcool (Etilotest) / DrugTest & Recoltare Probe Biologice', ref: 'OUG 195/2002 art. 88, 102, 111 · CP art. 336–337', pvModel: 'rutiera',
      steps: [
        { critical: true, text: 'Desigilează muștiucul de unică folosință în fața conducătorului auto (pe BodyCam) și verifică metrologia aparatului.' },
        { critical: false, text: 'Așteaptă 15 minute dacă șoferul declară că tocmai a folosit apă de gură / a mâncat / a fumat.' },
        { critical: true, text: 'Art. 88 alin. (5) și (5¹). La cel mult 0,10 mg/l se poate cere retestare după 15–20 de minute, cu reținerea rezultatului mai mic. La 0,11–0,40 mg/l inclusiv se poate cere recoltarea mostrelor biologice.' },
        { critical: true, text: 'Art. 38 alin. (3)–(4). Recoltarea este obligatorie inclusiv peste 0,40 mg/l în aer, la refuzul sau imposibilitatea testării, la indicarea substanțelor psihoactive și la rezultat pozitiv chiar până la 0,40 mg/l în accidente cu victime. Art. 336 alin. (1) CP privește peste 0,80 g/l în sânge. Nu deduce valoarea din sânge din testul de aer.' },
        { critical: true, text: 'Refuz etilotest → conducere spital pentru sânge. Refuz mostre biologice → INFRACȚIUNE art. 337 CP (consemnează pe BodyCam + martor!).' },
        { critical: false, text: 'Atașează bonul imprimat al etilotestului/drugtestului la PV sau la dosarul penal și sigilează trusa standard de recoltare.' }
      ]
    },
    {
      id: 'chk-accident-victime', icon: '🚑', branch: ['all', 'rutiera', 'op', 'igsu'],
      title: '4. Intervenție Accident Rutier cu Victime (CFL)', ref: 'OUG 195/2002 art. 75–79 · CP art. 196 & 338', pvModel: 'rutiera',
      steps: [
        { critical: true, text: 'Securizează zona (girofar, devieri trafic), acordă prim ajutor și confirmă sosirea Ambulanței / SMURD / Descarcerării.' },
        { critical: true, text: 'Interzice mutarea vehiculelor, ștergerea urmelor de frânare sau modificarea poziției resturilor (conservare câmp CFL!).' },
        { critical: true, text: 'Identifică toți conducătorii auto, victimele și martorii oculari (nume, CNP, telefon) înainte să părăsească zona.' },
        { critical: true, text: 'Testează etilotest/drugtest toți conducătorii implicați (notează ora, seria aparatului și rezultatul).' },
        { critical: false, text: 'Fotografiază de ansamblu, poziția vehiculelor, urmele, indicatoarele/semafoarele și condițiile meteo/carosabil.' },
        { critical: true, text: 'Verifică dacă vreun conducător a părăsit locul faptei (art. 338 CP) și predă perimetrul echipei CFL.' }
      ]
    },
    {
      id: 'chk-silvic-sumal', icon: '🌲', branch: ['all', 'op', 'rutiera', 'igjr', 'igpf', 'general'],
      title: '5. Control Transport Materiale Lemnoase (SUMAL 2.0 & Legea 171/2010)', ref: 'Legea 171/2010 art. 19 & 30 · Cod Silvic · HG 497/2020', pvModel: 'silvic',
      steps: [
        { critical: true, text: 'Oprește ansamblul auto în siguranță, legitimează șoferul și pornește BodyCam.' },
        { critical: true, text: 'Verifică imediat nr. de înmatriculare (cap tractor + remorcă) în Inspectorul Pădurii / SUMAL 2.0!' },
        { critical: true, text: 'Confruntă cele 3 fotografii din SUMAL cu încărcătura reală, ora generării avizului, traseul GPS, specia și volumul.' },
        { critical: true, text: 'La lipsă aviz / diferențe vizibile / fotografii neconforme: imobilizează transportul și cheamă Ocolul Silvic / Garda Forestieră pentru cubaj legal.' },
        { critical: true, text: 'Verifică întâi Codul silvic și eventualul cumul. Legea 171/2010 art. 19 alin. (2) lit. a) vizează transportul fără documente între 0,1 și 5 m³, dacă fapta nu constituie infracțiune. Verifică tranșa, autorul și confiscarea.' },
        { critical: true, text: 'Sub pragul penal: întocmește „🌲 PV Silvic (L. 171/2010)” cu cubaj pe specii, proprietarul lemnului (art. 19 alin. 10^1) și confiscare.' },
        { critical: true, text: 'Predă lemnul confiscat în custodie Ocolului Silvic pe bază de PV predare-primire (și verifică reținerea vehiculului!).' }
      ]
    },
    {
      id: 'chk-opp-217', icon: '🏠', branch: ['all', 'op', 'igjr'],
      title: '6. Intervenție Violență Domestică & Emitere OPP (5 zile)', ref: 'Legea 217/2003 art. 28–34 & 47 · Ordin MAI 146/2018', pvModel: 'op',
      steps: [
        { critical: true, text: 'Intră defensiv cu BodyCam activ, separă imediat victima de agresor și verifică dacă sunt copii sau arme în locuință.' },
        { critical: false, text: 'Solicită echipaj medical dacă victima are leziuni și informeaz-o despre certificatul medico-legal.' },
        { critical: true, text: 'Completează OBLIGATORIU Formularul de Evaluare a Riscului împreună cu victima (separat de agresor!).' },
        { critical: true, text: 'Folosește formularul oficial aplicabil violenței domestice. În modelul ANES, pragul este de minimum două răspunsuri DA la întrebările 1–7 sau, dacă acesta nu e atins, minimum șase la 8–21. Verifică și constatările polițistului.' },
        { critical: true, text: 'Art. 47 din Legea 217/2003. Verifică măsura concretă dispusă, comunicarea și perioada de aplicare. Distinge ordinul instanței (alin. 1) de ordinul provizoriu (alin. 2). Verifică forma în vigoare și eventualele agravante.' },
        { critical: true, text: 'Dacă sunt minori afectați anunță DGASPC; transmite OPP + probele parchetului în max. 24 de ore!' }
      ]
    },
    {
      id: 'chk-flagrant', icon: '🚨', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr'],
      title: '7. Constatare Infracțiune Flagrantă & Ridicare Probe (art. 293 CPP)', ref: 'CPP art. 61 & 293 · CP art. 112', pvModel: 'op',
      steps: [
        { critical: true, text: 'Elimină pericolul imediat, imobilizează/securizează făptuitorul și anunță dispeceratul / ofițerul de serviciu.' },
        { critical: true, text: 'NU întocmi PV contravențional pentru fapta ce constituie infracțiune (evită ne bis in idem!).' },
        { critical: true, text: 'Fotografiază locul și obiectele ÎNAINTE de atingere; folosește mănuși la ridicarea armelor/cuțitelor/plicurilor.' },
        { critical: true, text: 'Identifică martori oculari și martori asistenți pentru ridicarea și sigilarea mijloacelor materiale de probă.' },
        { critical: true, text: 'Întocmește PV de constatare a infracțiunii flagrante (art. 61/293 CPP) + PV de ridicare obiecte (vezi 📑 Tipizate).' },
        { critical: false, text: 'Predă de îndată actele și probele sigilate organului de cercetare penală / procurorului (obligatoriu procuror la Ultraj art. 257 CP!).' }
      ]
    },
    {
      id: 'chk-legitimare-sediu', icon: '🛡️', branch: ['all', 'op', 'igjr', 'igpf'],
      title: '8. Legitimare, Control Corporal & Conducere la Sediu', ref: 'Legea 218/2002 art. 34–43 · Legea 550/2004', pvModel: 'op',
      steps: [
        { critical: true, text: 'Pornește BodyCam, prezintă-te (grad, nume, unitate) și comunică motivul legal al legitimării.' },
        { critical: false, text: 'Verifică identitatea și eventualele alerte (persoane urmărite / mandate / OPP activ).' },
        { critical: true, text: 'Art. 35 alin. (1)–(4) și (10) din Legea 218/2002. Verifică scopul și condițiile. Controlul corporal îl efectuează o persoană de același sex. Consemnează rezultatul în PV, semnăturile, predarea copiei și eventualul refuz de semnare ori primire.' },
        { critical: true, text: 'Art. 40. Înregistrează PV cu motivele, măsurile, exercitarea drepturilor art. 38, controlul, constrângerea, urmele de violență la început și final, ora inițierii deplasării și ora finalizării. Verifică semnăturile, predarea copiei și consemnarea refuzurilor.' },
        { critical: true, text: 'Dacă ai folosit forța / cătușele / spray-ul: întocmește obligatoriu raportul de utilizare a mijloacelor din dotare!' }
      ]
    },
    {
      id: 'chk-pirotehnice-arme', icon: '🧨', branch: ['all', 'op', 'igjr', 'igpf', 'igsu'],
      title: '9. Control Materii Explozive / Pirotehnice & Arme', ref: 'Legea 126/1995 art. 37–38 · Legea 295/2004 · CP art. 342/372', pvModel: 'op',
      steps: [
        { critical: true, text: 'Asigură distanța de siguranță față de surse de foc/scântei; la explozivi industriali/muniție neexplodată → evacuează și cheamă pirotehniști!' },
        { critical: true, text: 'Art. 34 alin. (5) din Legea 126/1995 exclude F1 de la interdicțiile alin. (2). Verifică instrucțiunile de securitate ale producătorului și faptele distincte de la art. 37 alin. (1).' },
        { critical: true, text: 'Fotografiază etichetele, numără articolele pe categorii/sortimente și sigilează în ambalaj sigur (carton, ferit de șocuri).' },
        { critical: true, text: 'La arme: verifică permisul (serie, valabilitate viză, tip armă); fără drept = art. 342 CP + anunțare imediată SAESP!' }
      ]
    },
    {
      id: 'chk-frontiera-ptf', icon: '🛂', branch: ['all', 'igpf'],
      title: '10. Control Documente PTF, Minori & Cetățeni Terți', ref: 'Codul Frontierelor Schengen · L. 248/2005 · OUG 194/2002', pvModel: 'igpf',
      steps: [
        { critical: true, text: 'Aplică FEEL – LOOK – TILT: relief, policarbonat, font OCR-B uniform, holograme OVI/MLI, concordanță fizionomie.' },
        { critical: true, text: 'Verifică cifrele de control MRZ (offline în 🌐 Verificări) și compară specimenul pe PRADO UE / EdisonTD la dubii.' },
        { critical: true, text: 'Minori români la ieșire (L. 248/2005 art. 30): verifică acordul părinților / hotărârea definitivă (cazierul însoțitorului se verifică electronic!).' },
        { critical: true, text: 'Cetățeni terți: verifică valabilitatea pașaportului (≥3 luni după ieșire), viza/permisul și calculul 90 zile / 180 zile.' },
        { critical: false, text: 'Pentru abateri în zona de frontieră (OUG 105/2001): folosește modelul „🛂 PV IGPF (PDF oficial)” cu traducător dacă e străin.' }
      ]
    },
    {
      id: 'chk-stadion-igjr', icon: '⚔️', branch: ['all', 'igjr', 'op'],
      title: '11. Misiune Competiție Sportivă / Adunare Publică', ref: 'Legea 4/2008 · Legea 60/1991 · Legea 550/2004', pvModel: 'igjr',
      steps: [
        { critical: true, text: 'Verifică perimetrul de acces: interzis alcool, sticle, obiecte contondente, materiale pirotehnice, bannere interzise.' },
        { critical: true, text: 'Pentru F2–F4, T1, T2, P1 și P2 verifică operațiunea enumerată la art. 37 alin. (2), lipsa dreptului și excepțiile legale. Categoria singură nu stabilește infracțiunea.' },
        { critical: true, text: 'Verifică litera de la art. 22. Interdicția de acces de la lit. c) este de șase luni, iar cea de la lit. d) de un an, la competiții sau jocuri de același gen.' },
        { critical: true, text: 'Adunare publică. Verifică aprobarea, avertizarea, cele două somații și timpul de dispersare sau temeiul excepției (art. 19–22).' }
      ]
    },
    {
      id: 'chk-isu-psi', icon: '🚒', branch: ['all', 'igsu'],
      title: '12. Control Prevenire P.S.I. Obiectiv Economic (ISU)', ref: 'Legea 307/2006 · HG 537/2007 · HG 915/2015', pvModel: 'igsu',
      steps: [
        { critical: true, text: 'Verifică datele operatorului economic (CUI, J, sediu, reprezentant legal — verificabil rapid în ANAF/ONRC).' },
        { critical: true, text: 'Verifică autorizația de securitate la incendiu (încadrare HG 571/2016) și scenariul de securitate.' },
        { critical: true, text: 'Inspectează căile de evacuare (descuiate/neblocate), iluminatul de siguranță, hidranții și reviziile stingătoarelor.' },
        { critical: true, text: 'La încălcări grave (HG 915/2015): dispune măsura complementară de oprire a funcționării și aplică sigiliul ISU.' },
        { critical: false, text: 'Consemnează deficiențele și termenele de remediere în „🚒 PV ISU / P.S.I.” + nota de control.' }
      ]
    }
  ];

  /* ---------- 20 Întrebări Quiz Reinstruire pe 6 categorii ---------- */
  var QUIZ_CATS = [
    { id: 'all', name: 'Toate (20)' },
    { id: 'pv', name: 'OG 2/2001 & PV' },
    { id: 'rutier', name: 'Rutieră' },
    { id: 'penal', name: 'Penal & Flagrant' },
    { id: 'op', name: 'OP & Violență' },
    { id: 'special', name: 'Silvic / Arme / Explozivi' },
    { id: 'arme', name: 'Frontieră / IGJR / ISU' }
  ];

  var QUIZ = [
    { id: 'q1', cat: 'pv', q: 'Care dintre următoarele omisiuni atrage NULITATEA ABSOLUTĂ a PV conform OG 2/2001 art. 17?',
      options: ['Lipsa ocupației contravenientului', 'Lipsa datei săvârșirii faptei sau a semnăturii agentului constatator', 'Lipsa numărului de telefon'], correct: 1,
      explain: 'Art. 17. Verifică numele și prenumele agentului, identitatea persoanei fizice (nume, prenume și CNP dacă i-a fost atribuit) ori denumirea și sediul persoanei juridice, fapta, data comiterii și semnătura agentului. Lipsa uneia dintre aceste mențiuni atrage nulitatea, constatabilă și din oficiu.' },
    { id: 'q2', cat: 'pv', q: 'Contravenientul refuză să semneze PV-ul. Poate semna colegul tău din patrulă ca martor asistent?',
      options: ['Da, dacă are bodycam pornit', 'Nu — art. 19 alin. (2) OG 2/2001 interzice ca martorul să fie un alt agent constatator', 'Da, dacă amenda e sub 1.000 lei'], correct: 1,
      explain: 'Art. 19 alin. (1)–(4). Consemnează absența, refuzul sau imposibilitatea de a semna. Include datele din act și semnătura martorului, care nu poate fi alt agent constatator. Dacă lipsește martorul, motivează concret. Doar pentru refuz sau imposibilitate, înregistrarea audio-video a instituției permite consemnarea fără martor.' },
    { id: 'q3', cat: 'pv', q: 'Un minor de 15 ani comite o contravenție cu amendă legală 1.000–2.000 lei. Cât este minimul legal și cât poate plăti în 15 zile?',
      options: ['Nu răspunde contravențional sub 16 ani', 'Minim 500 lei (limitele la ½), iar ½ din minim în 15 zile = 250 lei', 'Minim 1.000 lei, plătit de părinți'], correct: 1,
      explain: 'Conform OG 2/2001 art. 11 alin. (2) și (3), între 14 și 18 ani limitele se reduc la jumătate (500–1.000 lei), deci ½ din minim în 15 zile este 250 lei.' },
    { id: 'q4', cat: 'pv', q: 'În ce termen maxim trebuie comunicat un PV neînmânat pe loc pentru a nu se prescrie executarea sancțiunii?',
      options: ['15 zile', '2 luni de la data aplicării sancțiunii (art. 14 / 25 OG 2/2001)', '6 luni'], correct: 1,
      explain: 'Art. 14 privește prescripția executării. Distinge obligația de comunicare și punctul de plecare al termenului din art. 25 și 26 alin. (3). Refuzul primirii înregistrat în condițiile art. 25 alin. (1¹) valorează comunicare pe loc.' },
    { id: 'q5', cat: 'pv', q: 'Poți sancționa de două ori exact aceeași faptă contravențională în cadrul aceluiași PV?',
      options: ['Da, pentru a dubla amenda', 'Nu — pe același PV (concurs, art. 10) se pot reține doar fapte DISTINCTE', 'Da, dacă contravenientul e recidivist'], correct: 1,
      explain: 'Principiul „non bis in idem” și art. 10 OG 2/2001 permit cumulul sancțiunilor doar pentru contravenții distincte săvârșite de aceeași persoană.' },

    { id: 'q6', cat: 'rutier', q: 'Ce tip de dovadă înlocuitoare eliberezi la reținerea permisului pentru alcoolemie contravențională (0,24 mg/l aer expirat)?',
      options: ['Dovadă CU drept de circulație 15 zile', 'Dovadă FĂRĂ drept de circulație', 'Nu se reține permisul sub 0,40 mg/l'], correct: 1,
      explain: 'Conform art. 111 alin. (3) OUG 195/2002, pentru conducerea sub influența alcoolului se eliberează ÎNTOTDEAUNA dovadă FĂRĂ drept de circulație.' },
    { id: 'q7', cat: 'rutier', q: 'Un șofer depășește viteza legală cu +55 km/h (ex. 105 km/h în localitate). Ce sancțiune și ce dovadă primește?',
      options: ['Clasa III (6–8 pct), suspendare 60 zile, dovadă fără drept', 'Clasa IV (9–20 pct), suspendare 90 zile, dovadă CU drept de circulație 15 zile', 'Dosar penal art. 334 CP'], correct: 1,
      explain: 'Pentru +55 km/h se verifică art. 102 alin. (3) lit. e). Peste 70 km/h se aplică alin. (4) lit. a), suspendare de 120 zile și dovadă fără drept potrivit art. 111 alin. (3).' },
    { id: 'q8', cat: 'rutier', q: 'Șoferul are 0,28 mg/l în aerul expirat și solicită recoltarea de probe biologice de sânge (art. 88 alin. 5 OUG 195/2002). Cum procedezi?',
      options: ['Refuzi, deoarece sub 0,40 mg/l nu are dreptul', 'Dai curs cererii de recoltare la unitatea medicală', 'Întocmești PV-ul pe loc și îi spui să meargă singur la spital'], correct: 1,
      explain: 'Art. 88 alin. (5) și (5¹). La cel mult 0,10 mg/l se poate cere retestare după 15–20 de minute, cu reținerea rezultatului mai mic. La 0,11–0,40 mg/l inclusiv se poate cere recoltarea mostrelor biologice.' },
    { id: 'q9', cat: 'rutier', q: 'Când este obligatorie echiparea cu anvelope de iarnă în România conform OUG 195/2002?',
      options: ['Strict între 1 noiembrie și 31 martie, indiferent de vreme', 'Ori de câte ori drumul public este acoperit cu zăpadă, gheață sau polei', 'Doar pe drumurile montane'], correct: 1,
      explain: 'Art. 102 alin. (1) pct. 28 leagă obligația de STAREA CAROSABILULUI (zăpadă, gheață, polei), nu de un interval calendaristic fix.' },

    { id: 'q10', cat: 'penal', q: 'Un conducător auto oprit în trafic refuză categoric recoltarea de mostre biologice la spital. Ce faptă este?',
      options: ['Contravenție Clasa IV + amendă maximă', 'INFRACȚIUNE — art. 337 Cod Penal (închisoare 1–5 ani) + dovadă FĂRĂ drept de circulație', 'Doar suspendare permis 120 zile'], correct: 1,
      explain: 'Refuzul ori sustragerea de la prelevarea de mostre biologice constituie infracțiunea prevăzută de art. 337 Cod Penal.' },
    { id: 'q11', cat: 'penal', q: 'O persoană are asupra sa un cuțit/briceag fără drept într-un mijloc de transport în comun sau la o adunare publică. Cum încadrezi?',
      options: ['Contravenție Legea 61/1991', 'INFRACȚIUNE — art. 372 Cod Penal (port fără drept obiecte periculoase) → PV flagrant & ridicare', 'Avertisment verbal'], correct: 1,
      explain: 'Art. 372 alin. (1) Cod Penal incriminează portul fără drept de cuțit, pumnal, box, spray iritant la adunări publice, localuri de distracție sau transport în comun.' },
    { id: 'q12', cat: 'penal', q: 'În timpul unei intervenții, o persoană lovește sau amenință nemijlocit un polițist în uniformă (Ultraj — art. 257 CP). Cine are competența urmăririi penale?',
      options: ['Secția de poliție prin agentul constatator', 'OBLIGATORIU Procurorul (Parchetul competent — art. 56 CPP)', 'Poliția Locală'], correct: 1,
      explain: 'Pentru infracțiunea de ultraj (art. 257 CP), urmărirea penală se efectuează obligatoriu de către procuror (art. 56 alin. 3 lit. b CPP).' },

    { id: 'q13', cat: 'op', q: 'La o intervenție de violență domestică, victima are leziuni și Formularul de risc indică 3 răspunsuri „DA” la Q1–Q7. Ce faci?',
      options: ['Pleci dacă agresorul promite că se calmează', 'Emiți Ordin de Protecție Provizoriu (5 zile) și îl transmiți parchetului în max. 24h', 'Aplici doar amendă după Legea 61/1991'], correct: 1,
      explain: '≥2 răspunsuri DA la întrebările 1–7 indică risc iminent conform Ordinului MAI 146/2018 & Legii 217/2003 → emitere OPP valabil 5 zile.' },
    { id: 'q14', cat: 'op', q: 'Agresorul evacuat prin Ordin de Protecție Provizoriu revine la ușa victimei a doua zi. Ce faptă săvârșește?',
      options: ['Contravenție Legea 61/1991', 'INFRACȚIUNE — art. 47 Legea 217/2003 (încălcarea ordinului de protecție, 6 luni–5 ani)', 'Nu e faptă dacă e proprietarul apartamentului'], correct: 1,
      explain: 'Art. 47 din Legea 217/2003. Verifică măsura concretă dispusă, comunicarea și perioada de aplicare. Distinge ordinul instanței (alin. 1) de ordinul provizoriu (alin. 2). Verifică forma în vigoare și eventualele agravante.' },
    { id: 'q15', cat: 'op', q: 'Care este durata maximă a conducerii la sediul poliției pentru stabilirea identității conform art. 36 din Legea 218/2002?',
      options: ['24 de ore', '8 ore, cel mult 12 ore dacă identitatea nu a fost stabilită', '2 ore'], correct: 1,
      explain: 'Art. 36 alin. (1), (4), (4¹) și (5) din Legea 218/2002. Verifică temeiul conducerii la sediul poliției. Acționează de îndată, în maximum 8 ore de la inițierea deplasării. Numai dacă identitatea nu a putut fi stabilită se poate ajunge la maximum 12 ore de la același moment.' },

    { id: 'q16', cat: 'special', q: 'O persoană deține și aprinde fără autorizație petarde/baterii categoria F3 sau P1 (Legea 126/1995). Ce încadrare are?',
      options: ['Contravenție Legea 61/1991', 'INFRACȚIUNE — art. 37 Legea 126/1995 (operațiuni fără drept cu articole pirotehnice interzise publicului)', 'Contravenție 200 lei'], correct: 1,
      explain: 'Pentru F2–F4, T1, T2, P1 și P2 verifică operațiunea enumerată la art. 37 alin. (2), lipsa dreptului și excepțiile legale. Categoria singură nu stabilește infracțiunea.' },
    { id: 'q17', cat: 'special', q: 'La oprirea unui camion cu lemn fără aviz SUMAL 2.0, ce obligație expresă ai în PV Silvic conform art. 19 alin. (10^1) Legea 171/2010?',
      options: ['Doar să scrii numărul camionului', 'Să stabilești și să consemnezi cine este proprietarul materialelor lemnoase confiscate (sau motivul dacă nu poate fi identificat)', 'Să îl sancționezi pe PV de Poliție Rutieră'], correct: 1,
      explain: 'Identifică proprietarul sau consemnează motivele imposibilității identificării conform art. 19 alin. (10¹). Verifică întâi Codul silvic și eventualul cumul. Legea 171/2010 art. 19 alin. (2) lit. a) vizează transportul fără documente între 0,1 și 5 m³, dacă fapta nu constituie infracțiune. Verifică tranșa, autorul și confiscarea.' },
    { id: 'q18', cat: 'special', q: 'Ce indică o amprentă PENTAGONALĂ de ciocan silvic găsită pe cioata unui arbore în pădure?',
      options: ['Autorizație de exploatare', 'Necesitatea verificării unei tăieri fără drept sau a prejudiciilor de exploatare', 'Limită de parchet'], correct: 1,
      explain: 'Verifică documentele și împrejurările marcării conform art. 14 din regulamentul aprobat prin Ordinul 1346/2011.' },

    { id: 'q19', cat: 'arme', q: 'La ieșirea din România a unui minor român însoțit de un bunic (însoțitor major), mai trebuie prezentat cazierul judiciar pe hârtie?',
      options: ['Da, obligatoriu în original și legalizat', 'Nu — polițistul de frontieră verifică electronic în bazele de date, iar condițiile privind acordul se verifică în funcție de caz', 'Nu este necesară nicio declarație'], correct: 1,
      explain: 'Conform modificărilor Legii 248/2005, cazierul judiciar al însoțitorului se consultă electronic de către polițistul de frontieră, nefiind necesară prezentarea în format fizic.' },
    { id: 'q20', cat: 'arme', q: 'Ce presupune procedura obișnuită de dispersare, în afara excepțiilor din Legea 60/1991?',
      options: ['O singură somație', 'Avertizare, prima somație și ultima somație', 'Nicio avertizare'], correct: 1,
      explain: 'Avertizarea este distinctă de cele două somații. Vezi art. 19–22 și excepția de la art. 20 alin. (2).' }
  ];

  return {
    GUIDE_CATS: GUIDE_CATS,
    CHAPTERS: CHAPTERS,
    CHECKLISTS: CHECKLISTS,
    QUIZ_CATS: QUIZ_CATS,
    QUIZ: QUIZ
  };
});
