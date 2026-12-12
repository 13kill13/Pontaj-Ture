/* Pontaj Ture — Bibliotecă Operativă & Reinstruire Cadre (offline-first):
   - 16 capitole tematice cu reguli, surse, atenționări și legături spre PV / Legislație / Verificări.
   - 13 proceduri operaționale cap-coadă pe spețe, distincte de ghidurile PV și checklist-uri.
   - 13 checklist-uri operative și 24 întrebări Quiz pentru reinstruire. */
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
    { id: 'special', icon: '🧭', name: 'Domenii speciale & control' },
    { id: 'arme',    icon: '🛂', name: 'Frontieră & structuri specializate' }
  ];

  var CHAPTERS = [
    {
      id: 'ch-legitimare-forta', reviewStatus: 'in-review', lastVerifiedAt: null,
      sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocumentAfis/218282'],
      cat: 'tactica', icon: '🪪', branch: ['op', 'rutiera'],
      title: '1. Legitimarea, controlul persoanei/bagajului/vehiculului, conducerea la sediu și mijloacele de constrângere',
      legalRef: 'Legea nr. 218/2002: art. 31, art. 32^1–32^13 și art. 34–35 (forma consolidată trebuie reverificată la sursa oficială)',
      summary: 'Ghid de orientare juridică pentru măsurile polițienești. Fiecare măsură are condiții proprii; legitimarea, controlul, conducerea la sediu, percheziția și folosirea constrângerii nu sunt interschimbabile.',
      rules: [
        'Legitimarea și stabilirea identității se fac numai în situațiile prevăzute de art. 32^2 din Legea nr. 218/2002. Persoanei i se comunică verbal motivul legitimării. Identificarea și verificările se realizează prin modalitățile și bazele de date permise de lege; măsurile suplimentare de identificare au condiții proprii.',
        'Controlul corporal, al bagajului sau al vehiculului este reglementat distinct de art. 32^3 și poate fi efectuat numai în scopurile expres prevăzute acolo. Nu este o verificare generală fără motiv și nu trebuie confundat cu percheziția corporală ori a vehiculului, supusă normelor de procedură penală.',
        'Art. 32^3 stabilește limite concrete: controlul corporal respectă demnitatea umană și este efectuat de o persoană de același sex; controlul bagajului și al vehiculului are întinderea definită de lege. Nu se deschide/citește corespondența și nu se accesează telefonul, sistemele informatice sau mediile de comunicare/stocare în cadrul acestui control. Rezultatul controlului se consemnează în proces-verbal, iar copia se predă persoanei/reprezentantului legal.',
        'Conducerea la sediul poliției se analizează separat, numai în situațiile limitativ prevăzute de art. 32^4. Nu se aplică automat pentru orice refuz, suspiciune sau imposibilitate de identificare. Se raportează șefului ierarhic în cel mai scurt timp de la sosire, se fac verificările de îndată și persoana este lăsată să plece imediat după finalizarea lor, dacă nu se dispune o altă măsură legală.',
        'Persoana condusă la sediu beneficiază de drepturile art. 32^6, inclusiv informare, contestație, avocat, comunicarea măsurii unei persoane desemnate, asistență medicală și interpret, în condițiile legii. Pentru minori și persoane lipsite de capacitate există obligații suplimentare privind reprezentantul legal și interdicția luării declarațiilor/semnării înscrisurilor în lipsa acestuia, cu excepția datelor de identificare.',
        'Art. 32^8 impune un proces-verbal cu motivele conducerii, măsurile efectuate, informarea și exercitarea drepturilor, rezultatele controalelor, urmele vizibile de violență, folosirea mijloacelor de constrângere și momentele temporale relevante. Documentul se înregistrează, se semnează potrivit legii și o copie se predă persoanei/reprezentantului legal.',
        'Mijloacele de constrângere sunt reglementate distinct de art. 32^9–32^13. Intensitatea și durata nu pot depăși nevoile reale, folosirea încetează când scopul a fost realizat, iar gradualitatea și avertizarea verbală se aplică în condițiile legii, cu excepția situației de acțiune violentă iminentă prevăzute de text. Cătușele și celelalte mijloace au condiții proprii; nu se aplică automat doar pentru că o persoană este condusă la sediu.',
        'Dacă o persoană prezintă simptome vizibile care impun asistență medicală de urgență, se solicită serviciile specializate potrivit art. 32^5. După folosirea mijloacelor prevăzute de art. 32^13 sau rănirea unei persoane, se aplică obligațiile de asistență medicală și raportare prevăzute de lege.',
        'Nu se deduce din aceste articole o durată generică de 8 ore cu prelungire la 12 ore pentru conducerea administrativă la sediu. Nu se transferă automat asupra Poliției Române reguli din legile speciale aplicabile Jandarmeriei, Poliției de Frontieră ori altor structuri.'
      ],
      table: {
        headers: ['Măsură', 'Referință principală', 'Control obligatoriu al legalității/documentării'],
        rows: [
          ['Legitimare și stabilirea identității', 'Art. 32^2', 'Temeiul concret din situațiile legale; motivul comunicat verbal; modalitatea de identificare permisă.'],
          ['Control corporal / bagaj / vehicul', 'Art. 32^3', 'Scop legal expres; limitele examinării; demnitate; proces-verbal și copie; fără accesarea corespondenței/telefonului.'],
          ['Conducerea la sediu', 'Art. 32^4–32^8', 'Condiție legală concretă; informarea persoanei; drepturi și contestație; raportarea superiorului; verificare de îndată; proces-verbal și copie.'],
          ['Mijloace de constrângere', 'Art. 32^9–32^13', 'Necesitate, proporționalitate, gradualitate, avertizare când este cerută, încetare la atingerea scopului, asistență medicală și raportare.']
        ]
      },
      script: '„Vă comunic motivul legitimării: [motiv concret, verificabil], în legătură cu situația prevăzută de art. 32^2 din Legea nr. 218/2002. Vă rog să prezentați un act de identitate sau documentul prevăzut de lege pentru stabilirea identității.”',
      pitfalls: 'Nu folosi vechile trimiteri art. 31–38 pentru legitimare/control/conducere la sediu. Nu utiliza pragul generic de 8/12 ore. Nu confunda controlul prevăzut de Legea nr. 218/2002 cu percheziția procesual penală. Nu prezenta BodyCam ca obligație universală fără identificarea temeiului aplicabil. Verifică forma consolidată oficială și normele instituționale înainte de aplicare.',
      actions: [
        { label: '⚖️ Legislație — Legea nr. 218/2002', type: 'url', url: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/218282' },
        { label: '📝 Întocmește PV Ordine Publică', type: 'pv', model: 'op' }
      ]
    },
    {
      id: 'ch-pv-og2-complet', reviewStatus: 'partial', lastVerifiedAt: '2026-12-11', sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/29779'], cat: 'pv', icon: '📝', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr', 'igsu', 'general'],
      title: '2. Procesul-Verbal Blindat în Instanță — OG 2/2001 Complet (Nulități, Martor, Minori, Comunicare)',
      legalRef: 'O.G. nr. 2/2001 (art. 10, 11, 13, 16, 17, 19, 25–28, 31)',
      summary: 'Ghid complet de redactare fără greșeli de fond sau formă: diferența dintre nulitatea absolută (art. 17) și relativă (art. 16), concursul de contravenții, minori și comunicarea poștală/afișare.',
      rules: [
        'Art. 17 (Nulitate ABSOLUTĂ — instanța anulează chiar din oficiu): 1) nume/prenume agent; 2) nume/prenume contravenient (sau denumire/sediu PJ); 3) CNP pentru persoanele cărora li s-a atribuit un asemenea cod; 4) fapta săvârșită; 5) data comiterii faptei; 6) semnătura agentului constatator.',
        'Descrierea concretă a faptei (art. 16): NU copia doar textul legii! Descrie concret: CE a făcut persoana, UNDE (stradă, km, reper), CÂND (data + ora), CUM și ce probă/mijloc ai folosit (constatare directă / radar / bodycam / martori).',
        'Concursul de contravenții (art. 10): NU trece aceeași faptă de două ori! Pentru fapte DISTINCTE comise simultan, se stabilește sancțiunea pentru fiecare faptă în parte, apoi se aplică totalul amenzilor cumulate.',
        'Regimul minorilor (art. 11): sub 14 ani = NU răspunde contravențional (nu întocmești PV!). Între 14–18 ani = minimul și maximul amenzii se reduc automat la JUMĂTATE; în situația generală, ½ din minimul astfel redus în 15 zile devine ¼ din minimul de adult. Verifică dacă legea specială prevede excepții de la plata redusă.',
        'Martor asistent (art. 19): când contravenientul nu este de față, refuză sau nu poate semna, se aplică regulile alineatelor (1)–(3), inclusiv consemnarea motivelor când nu există martor. Excepția audio-video de la alin. (4) privește numai refuzul/imposibilitatea de semnare înregistrată de organul constatator; nu înlătură cerințele pentru simpla absență a persoanei.',
        'Comunicarea (art. 25–27): nu confunda termenul de prescripție a aplicării sancțiunii (art. 13) cu termenul comunicării. În forma modificată prin OUG 7/2026, art. 25 alin. (1^1) prevede că PV-ul se consideră comunicat pe loc dacă persoana prezentă refuză primirea, iar refuzul este înregistrat audio-video; alin. (1^2) reglementează comunicarea în cel mult două luni de la încheiere când persoana lipsește sau refuzul nu este înregistrat audio-video. Verifică și art. 25 alin. (2), art. 26 și art. 27 pentru situația concretă.'
      ],
      table: {
        headers: ['Aspect OG 2/2001', 'Regulă legală', 'Termen / Efect'],
        rows: [
          ['Nulitate absolută (art. 17)', 'Lipsă nume agent / contravenient / CNP când a fost atribuit / faptă / dată / semnătură agent', 'Anulare directă (fără dovada vătămării)'],
          ['Nulitate relativă (art. 16)', 'Lipsă loc, obiecțiuni, ocupație etc.; nu include CNP-ul obligatoriu potrivit art. 17', 'Anulare doar dacă petentul dovedește vătămare'],
          ['Plată redusă (art. 28)', 'Regula generală: ½ din minimul prevăzut de lege; verifică excepțiile din art. 28 alin. (1^1) și legea specială', '15 zile de la înmânare / comunicare'],
          ['Plângere (art. 31)', 'Suspendă executarea (inclusiv a suspendării permisului!)', '15 zile de la înmânare / comunicare'],
          ['Comunicare PV (art. 25–27)', 'Comunicare pe loc în condițiile art. 25 alin. (1^1); altfel, procedura art. 25–27', 'Max. 2 luni de la încheiere în cazurile art. 25 alin. (1^2)']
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
      id: 'ch-rutier-praguri', reviewStatus: 'partial', lastVerifiedAt: '2026-12-12', sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/74028', 'https://legislatie.just.ro/Public/DetaliiDocument/272230'], cat: 'rutier', icon: '🚔', branch: ['all', 'rutiera', 'op'],
      title: '3. Codul Rutier în Teren — Clase I–V (2026), OUG 7/2026, Alcool, Rovinietă (L. 226/2023) & Dovadă',
      legalRef: 'OUG 195/2002 (modif. OUG 7/2026 & HG 530/2026) · HG 146/2026 · Ordin MAI 125/2018 · Legea 132/2017 · Legea 226/2023 · CP art. 334–338',
      summary: 'Pragurile actualizate la decembrie 2026: punct-amendă 216,25 lei (HG 146/2026), interdicția avertismentului la suspendare permis (art. 95 alin. 1^1), suspendarea automată la neplata în 90 zile, alcool/drugtest și Legea 226/2023.',
      rules: [
        'Valoarea punctului-amendă (art. 98 OUG 195/2002 & HG 146/2026, de la 01.07.2026): 5% × 4.325 lei = 216,25 lei → Cl. I (2–3 pct: 432,50–648,75 lei), Cl. II (4–5 pct: 865–1.081,25 lei), Cl. III (6–8 pct: 1.297,50–1.730 lei), Cl. IV (9–20 pct: 1.946,25–4.325 lei), Cl. V PJ (21–100 pct: 4.541,25–21.625 lei).',
        'ACTUALIZAT OUG 7/2026 & HG 530/2026 (în vigoare 25.08.2026): (1) art. 95 alin. (1^1) INTERZICE aplicarea avertismentului la contravențiile sancționate cu suspendarea dreptului de a conduce; (2) neplata amenzii rutiere în 90 de zile de la înmânare/comunicare atrage suspendarea automată a dreptului de a conduce (1 zi / 50 lei neachitați; plângerea suspendă termenul); (3) art. 109 alin. (3^2)–(3^4) reglementează comunicarea electronică a PV în 5 zile.',
        'Praguri Alcool (aer expirat): 0,01–0,40 mg/l = CONTRAVENȚIE (Cl. IV, 9–20 pct. + suspendare 90 zile + dovadă FĂRĂ drept de circulație, ⛔ FĂRĂ avertisment!). Peste 0,40 mg/l = recoltare obligatorie 2 probe sânge (infracțiune art. 336 CP dacă >0,80 g/l sânge).',
        'Dreptul la probe biologice (art. 88 alin. 3) & Refuzul (art. 337 CP): și la 0,01–0,40 mg/l șoferul poate cere recoltare sânge (nu finalizezi PV până la buletinul IML). Refuzul/sustragerea de la mostre biologice este INFRACȚIUNE (art. 337 CP: 1–5 ani închisoare, fără alternativă amendă!) + dovadă FĂRĂ drept de circulație.',
        'Rovinietă / TollRo (Legea 226/2023 — abrogă OG 15/2002 din 01.10.2026): amenzi 2×–4× tariful de 12 luni (autoturisme cat. A: 456–1.320 lei; camioane până la 24.996 lei); plângerea contravențională se depune EXCLUSIV la judecătoria domiciliului/sediului (art. 20 alin. 2).',
        'Mijloc tehnic omologat & Dovadă (art. 111): în PV-ul de Rutieră treci ÎNTOTDEAUNA tipul & seria aparatului (radar/etilotest), seria buletinului metrologic valabil, ora și valoarea măsurată. NU elibera niciodată dovadă cu 15 zile la alcool, droguri, ITP expirat/defecțiuni grave frâne-direcție, RCA expirat, refuz recoltare sau conducere fără permis!'
      ],
      table: {
        headers: ['Abatere rutieră', 'Clasă / Cuantum (216,25 lei/pct)', 'Suspendare / Regim OUG 7/2026', 'Tip Dovadă (art. 111)'],
        rows: [
          ['Viteză +10..20 / +21..30 km/h', 'Cl. I (2–3 pct) / Cl. II (4–5 pct)', 'Fără suspendare (2–3 pct pen.)', '—'],
          ['Viteză +31..40 / +41..50 km/h', 'Cl. III (6–8 pct) / Cl. IV (9–20 pct)', 'Fără suspendare (4–6 pct pen.)', '—'],
          ['Viteză >50 km/h / >70 km/h', 'Cl. IV (9–20 pct: 1.946,25–4.325 lei)', '90 / 120 zile · ⛔ Fără avertisment', 'CU drept de circulație 15 zile'],
          ['Alcool 0,01–0,40 mg/l aer', 'Cl. IV (9–20 pct: 1.946,25–4.325 lei)', '90 zile · ⛔ Fără avertisment', 'FĂRĂ drept de circulație!'],
          ['Semafor roșu / Neacordare prioritate', 'Cl. II–III (4–8 pct)', '30 / 60 zile · ⛔ Fără avertisment', 'CU drept de circulație 15 zile'],
          ['Depășire neregulamentară', 'Cl. III (6–8 pct: 1.297,50–1.730 lei)', '60 zile (90 accident) · ⛔ Fără avertisment', 'CU drept de circulație 15 zile'],
          ['Lipsă RCA (Legea 132/2017)', '1.000–2.000 lei fix', 'Reținere talon + plăcuțe', 'FĂRĂ drept de circulație!'],
          ['Lipsă Rovinietă (Legea 226/2023)', '456–1.320 lei (auto) / până la 24.996 lei', 'Plângere: judecătoria domiciliului', '—']
        ]
      },
      script: 'Formulă PV Rutieră (viteză): „A condus autovehiculul marca [X], nr. [Y], pe [drum + km + sens], fiind înregistrat video de aparatul radar omologat [tip/serie], verificat metrologic conform BVM nr. [X], cu viteza de [V] km/h pe un sector limitat la [L] km/h (+[D] km/h).”',
      pitfalls: 'Nu aplica avertisment la nicio faptă care atrage suspendarea dreptului de a conduce (interzis expres prin art. 95 alin. 1^1 OUG 195/2002 / OUG 7/2026)! Verifică valabilitatea buletinului metrologic înainte de a intra în schimb.',
      actions: [
        { label: '🚔 Deschide PV Brigada Rutieră', type: 'pv', model: 'rutiera' },
        { label: '⚖️ Legislație OUG 195/2002', type: 'leg', actId: 'oug195' },
        { label: '🛣️ Rovinietă Legea 226/2023', type: 'leg', actId: 'l226' },
        { label: '🌐 Verifică ITP / RCA / Rovinietă', type: 'verify' }
      ]
    },
    {
      id: 'ch-accidente-rutiere', reviewStatus: 'partial', lastVerifiedAt: '2026-12-11', sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/109855'], cat: 'rutier', icon: '🚑', branch: ['all', 'rutiera', 'op', 'igsu'],
      title: '4. Accidente Rutiere — Tamponare (24h) vs Accident cu Victime & Părăsirea Locului (art. 338 CP)',
      legalRef: 'OUG 195/2002 (art. 75–80) · Cod Penal art. 196 & art. 338',
      summary: 'Diferențierea imediată între tamponare cu pagube materiale și accident cu vătămare corporală, securizarea locului faptei, testarea obligatorie și eliberarea autorizației de reparație.',
      rules: [
        'Prioritatea 0 — Siguranță & Prim Ajutor: oprește traficul/semnalizează cu girofar și triunghiuri, verifică victimele, apelează 112 (SMURD/ISU) dacă există persoane rănite sau scurgeri de combustibil.',
        'Tamponare (DOAR pagube materiale): dacă sunt max. 2 vehicule și conducătorii se înțeleg → Constatare Amiabilă (fără poliție!). Dacă nu se înțeleg, sunt ≥3 vehicule sau au lovit bunuri/stâlpi → obligație prezentare la Poliție în 24 ore (altfel suspendare permis 30 zile!).',
        'Accident cu persoane rănite: securizează locul, acordă/solicită ajutor medical și documentează obiectiv leziunile declarate. Nu califica automat orice durere sau zgârietură drept infracțiune; verifică elementele art. 196 CP, condițiile de urmărire și actele medico-legale, împreună cu organul competent. Conservă urmele potrivit procedurii aplicabile.',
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
      id: 'ch-violenta-opp', reviewStatus: 'in-review', lastVerifiedAt: null,
      sourceUrls: [
        'https://anes.gov.ro/wp-content/uploads/2025/07/LEGE-Nr-217-2003.pdf',
        'https://politiaromana.ro/ro/prevenire/violenta-domestica/ordinul-de-protectie-provizoriu',
        'https://legislatie.just.ro/Public/DetaliiDocument/305267'
      ],
      cat: 'penal', icon: '🏠', branch: ['op'],
      title: '5. Violența domestică — intervenție, evaluarea riscului și Ordinul de Protecție Provizoriu',
      legalRef: 'Legea nr. 217/2003 (art. 28–35, 47) · Legea nr. 232/2025 · Ordinul MAI nr. 146/2.578/2018 · Legea nr. 146/2021',
      summary: 'Ghid de orientare pentru intervenția Poliției Române: verificarea sesizării, protecția persoanelor, evaluarea riscului, condițiile OPP, comunicarea, transmiterea la parchet și urmărirea măsurilor.',
      rules: [
        'Verificarea sesizării și accesul în spațiu (art. 29 din Legea nr. 217/2003): polițiștii pot obține probe prin constatări proprii, baze de date, declarații, înregistrări și înscrisuri. Pot pătrunde fără acord în domiciliul/reședința persoanei fizice sau în sediul persoanei juridice dacă sesizarea indică în mod expres că actele de violență domestică au loc sau au avut loc în acel spațiu. Temeiul nu se reduce la vechea trimitere „art. 28^1” și nu se extinde la orice sesizare fără condiția legală.',
        'Evaluarea riscului (art. 28 alin. (3) și Ordinul nr. 146/2.578/2018): polițistul completează formularul și metodologia aplicabilă. Potrivit metodologiei formularului, există risc iminent dacă sunt minimum 2 răspunsuri DA la întrebările 1–7 sau, dacă acest prag nu este atins, minimum 6 răspunsuri DA la întrebările 8–21. Nu utiliza pragul de 4 răspunsuri. Dacă victima nu poate furniza informațiile, evaluarea se face pe baza probelor disponibile, în condițiile metodologiei.',
        'Evaluarea nu se reduce la numărarea răspunsurilor: art. 28 cere evaluarea situației de fapt și a probelor. Documentează constatările polițistului, vulnerabilitățile, copiii/martorii, leziunile, amenințările, caracterul repetitiv și contextul. Nu transforma formularul într-un substitut pentru analiza probelor și nu condiționa protecția de existența unei plângeri penale.',
        'Condițiile OPP (art. 28 și 31): polițistul emite ordinul dacă, în urma evaluării situației de fapt, constată riscul iminent prevăzut de lege. Dacă nu sunt întrunite condițiile, informează persoana despre posibilitatea solicitării ordinului de protecție de la instanță și îi pune la dispoziție formularul legal. Nu prezenta acordul victimei ca o condiție generală distinctă fără verificarea textului aplicabil; acordul persoanei protejate este expres relevant pentru monitorizarea electronică.',
        'Măsurile OPP sunt limitate la cele prevăzute de art. 31: evacuarea temporară a agresorului și reintegrarea victimei/copii se dispun împreună; poate fi impusă o distanță minimă determinată; monitorizarea electronică poate fi dispusă numai dacă există măsura distanței și persoanele protejate își exprimă acordul pentru purtarea dispozitivului; se poate dispune predarea armelor. Nu inventa distanțe standard și nu introduce în OPP interdicția generală de contact telefonic/online, care aparține regimului ordinului de protecție judiciar în condițiile art. 38.',
        'Durata inițială este de 5 zile, adică 120 de ore de la emitere (art. 31–32). Măsurile devin obligatorii imediat după emitere. Comunicarea se face potrivit art. 33; refuzul de primire/semnare și plecarea din locul emiterii în condițiile legii se consemnează în proces-verbal. Verifică și regula specială pentru situația în care agresorul nu a fost prezent, inclusiv probele prin care i s-a comunicat emiterea și conținutul măsurilor.',
        'Transmiterea și confirmarea (art. 34): unitatea de poliție înaintează OPP la parchetul competent în 24 de ore, împreună cu formularul de evaluare și probele. Procurorul decide asupra necesității menținerii măsurilor în 48 de ore de la emitere; nu formula acest lucru ca o confirmare automată. Dacă procurorul confirmă și înaintează OPP la judecătorie, art. 34 alin. (7), modificat prin Legea nr. 232/2025, prelungește de drept măsurile până la soluționarea în primă instanță a cererii pentru ordinul de protecție. Nu presupune că măsurile expiră automat la 120 de ore în acest scenariu.',
        'Încălcarea măsurilor OPP constituie infracțiune potrivit art. 47 alin. (2), pedeapsa de bază fiind închisoarea de la 6 luni la 5 ani. Legea nr. 232/2025 a introdus art. 47 alin. (3): dacă fapta este săvârșită de o persoană care a comis anterior o infracțiune de încălcare a unui ordin de protecție sau OPP, limitele speciale se majorează cu jumătate. Verifică antecedentul și forma legală aplicabilă.',
        'Protecția minorilor și a persoanelor vulnerabile se coordonează cu autoritățile competente potrivit atribuțiilor și situației concrete. Art. 31 alin. (7) prevede măsuri urgente și specifice pentru minori, persoane cu dizabilități sau nevoi speciale; sesizarea DGASPC și a organelor judiciare se face în condițiile legii și ale procedurilor aplicabile, nu ca formulă automată nediferențiată pentru orice apel.',
        'Violență / hărțuire în AFARA familiei (Legea nr. 26/2024): când agresorul nu este membru de familie (vecin, coleg, fost partener neînrudit, hărțuitor), polițistul aplică Legea nr. 26/2024 — de asemenea cu Ordin de Protecție Provizoriu (5 zile) emis pe baza formularului propriu de evaluare a riscului, iar încălcarea (art. 18) este infracțiune pedepsită cu închisoare de la 6 luni la 5 ani.'
      ],
      table: {
        headers: ['Punct de decizie', 'Regulă / măsură', 'Documentare și continuare'],
        rows: [
          ['Sesizare verificată', 'Probe obținute prin mijloacele prevăzute de art. 29; acces fără acord numai în condițiile art. 29 alin. (2).', 'Consemnează sesizarea, constatările, declarațiile, înregistrările și înscrisurile.'],
          ['Evaluarea riscului', 'Formular completat de polițist; 2 DA la 1–7 sau, dacă nu, 6 DA la 8–21; evaluare de ansamblu a probelor.', 'Completează metodologia și explică rezultatul persoanelor potrivit procedurii.'],
          ['Condiții OPP îndeplinite', 'Măsurile art. 31, alese în funcție de risc; evacuare + reintegrare împreună; monitorizare electronică numai cu condițiile legale.', 'OPP cu motive, probe, măsuri, început/sfârșit și dreptul la contestație; comunicare art. 33.'],
          ['Condiții OPP neîndeplinite', 'Informare despre ordinul de protecție judiciar și punerea la dispoziție a formularului cererii.', 'Documentează evaluarea, informarea și pașii de protecție/urmărire care rămân aplicabili.'],
          ['OPP emis', 'Transmitere la parchet în 24h; decizia procurorului în 48h de la emitere.', 'Dosar cu formularul de risc și probele; urmărește soluția și comunicarea.'],
          ['OPP trimis la judecătorie după confirmare', 'Legea 232/2025: prelungire de drept până la soluționarea în primă instanță.', 'Urmărește informarea persoanelor și executarea măsurilor până la soluția instanței.']
        ]
      },
      script: '„Vă informez că, în urma verificării sesizării și a evaluării situației de fapt, au fost/nu au fost întrunite condițiile legale pentru emiterea unui ordin de protecție provizoriu. Vă comunic măsurile dispuse, durata și drepturile/posibilitățile prevăzute de lege.”',
      pitfalls: 'Nu folosi pragul de 4 răspunsuri DA; nu cita art. 28^1 pentru accesul în spațiu; nu confunda OPP cu ordinul de protecție judiciar; nu inventa distanțe; nu include interdicția de contact în OPP ca măsură standard; nu presupune expirarea la 120h dacă procurorul a trimis ordinul la judecătorie potrivit art. 34 alin. (6)–(7).',
      actions: [
        { label: '⚖️ Legea nr. 217/2003', type: 'leg', actId: 'l217' },
        { label: '🛡️ Legea nr. 26/2024 (OPP extins)', type: 'leg', actId: 'l26' },
        { label: '⚖️ Legea nr. 232/2025 — modificarea art. 34 și 47', type: 'url', url: 'https://legislatie.just.ro/Public/DetaliiDocument/305267' },
        { label: '📋 Checklist OPP 217/2003', type: 'checklist' }
      ]
    },
    {
      id: 'ch-flagrant-probe', reviewStatus: 'in-review', lastVerifiedAt: '2026-12-11', sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/310737'], cat: 'penal', icon: '🚨', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr'],
      title: '6. Infracțiunea Flagrantă, Art. 61 & 293 CPP & Conservarea Probelor',
      legalRef: 'Codul de Procedură Penală (art. 61, art. 293, art. 310) · Codul Penal (art. 112, 257, 372)',
      summary: 'Cum delimitezi infracțiunea de contravenție, cum protejezi urmele în primele 5 minute și cum redactezi PV de constatare a infracțiunii flagrante astfel încât probele să nu fie excluse.',
      rules: [
        'Regula „Ne bis in idem”: când fapta întrunește elementele unei INFRACȚIUNI, NU întocmești PV contravențional pentru aceeași faptă! (Ex.: alcool >0,40 mg/l aer, permis suspendat/lipsă permis, cuțit/spray în loc public art. 372 CP, ultraj art. 257 CP, droguri L. 143/2000, pirotehnice F2–F4 art. 37 L. 126/1995).',
        'Noțiunea de flagrant (art. 293 CPP): făptuitorul este surprins în timpul săvârșirii faptei, imediat după (urmărit de victimă/martori/organe) ori este găsit aproape de loc cu arme, instrumente, urme sau bunuri provenite din infracțiune.',
        'Protejarea câmpului infracțional: nu muta obiectele, nu atinge arme/cuțite/plicuri cu mâna goală (folosește mănuși!), fotografiază de ansamblu și de detaliu ÎNAINTE de ridicare.',
        'Lanțul de custodie: orice obiect ridicat (cuțit, substanțe, bunuri furate) se descrie exact (dimensiuni, serie, culoare, greutate estimată), se introduce în plic/ambalaj sigilat și semnat de agent + făptuitor/martori asistenți, pe bază de PV de ridicare.',
        'Conținutul PV de constatare (art. 61 CPP): data/ora/locul, modalitatea sesizării, constatările nemijlocite ale organului, declarațiile sumare ale făptuitorului și martorilor oculari, mijloacele materiale ridicate. Se înaintează de îndată organului de urmărire penală!',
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
      id: 'ch-silvic-sumal', reviewStatus: 'partial', lastVerifiedAt: '2026-12-11',
      sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/312599', 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248', 'https://mmediu.ro/transparenta/proiecte-acte-normative/ministerul-mediului-apelor-si-padurilor-supune-consultarii-publice-proiectul-de-hotarare-a-guvernului-privind-privind-aprobarea-normelor-metodologice-referitoare-la-provenienta-lemnului-trasabilita/'],
      cat: 'special', icon: '🌲', branch: ['all', 'op', 'rutiera', 'igjr', 'igpf', 'general'],
      title: '7. Control silvic și materiale lemnoase — SUMAL 2.0, praguri contravenționale/penale și custodie',
      legalRef: 'Legea nr. 171/2010 art. 19 · Codul silvic — Legea nr. 331/2024 art. 108, 151–152 · OUG nr. 63/2025 · HG nr. 497/2020 · Ordinul nr. 118/2021',
      summary: 'Ghid de orientare pentru controlul transporturilor: verificarea avizului și provenienței, delimitarea contravenției de infracțiune, inventarierea tehnică, confiscarea materialelor și a mijlocului de transport numai în condițiile prevăzute de lege.',
      rules: [
        'Sistemul aplicabil la data verificării: SUMAL 2.0. Verifică avizul și datele disponibile în sistem pentru autovehicul/ansamblu, emitent, momentul emiterii, origine, destinație, specie, sortiment și volum. Nu presupune că orice transport are exact trei fotografii ori că toate informațiile GPS sunt disponibile; consemnează numai datele efectiv afișate și verificate.',
        'Separă trei situații care nu sunt echivalente: lipsa documentului specific de transport; existența documentului, dar lipsa provenienței legale; existența unui aviz legal, dar diferențe între volumul/specia constatată și cele înscrise. Verifică separat toleranțele, contragerile și excepțiile din normele aplicabile.',
        'Transportul fără documente specifice în intervalul 0,1–5,00 mc poate constitui contravenție potrivit art. 19 alin. (2) lit. a) din Legea nr. 171/2010, dacă nu sunt întrunite condițiile unei infracțiuni. Transportul fără proveniență legală în intervalul 0,1–5,00 mc intră în regimul contravențional prevăzut de art. 19 alin. (2) lit. c). Nu trata simpla lipsă a unui document ca dovadă automată că proveniența este ilegală.',
        'Pragul penal pentru transportul materialelor lemnoase neînsoțite de aviz sau fără proveniență legală începe de la 5,01 mc, nu de la 10 mc: art. 151 alin. (2) din Legea nr. 331/2024: 5,01–10,00 mc (lit. a), 10,01–20,00 mc (lit. b), minimum 20,01 mc (lit. c).',
        'Art. 151 alin. (3): transportul însoțit de aviz emis legal poate constitui infracțiune dacă diferența dintre volumul înscris și cel constatat este de minimum 20%, dar nu mai puțin de 5,01 mc. Nu confunda această ipoteză cu orice diferență minoră sau cu toleranțele legale.',
        'Art. 151 alin. (4), astfel cum a fost modificat prin OUG nr. 63/2025: transportul repetat fără proveniență legală, sub limita individuală de 5,01 mc, poate intra în sfera infracțiunii dacă fapta a fost săvârșită de cel puțin două ori în interval de un an, iar volumul cumulat depășește 5,01 mc. Verifică istoricul și condițiile exacte; nu însuma arbitrar transporturi.',
        'Confiscarea mijlocului de transport nu este o consecință generică a oricărei contravenții silvice. Art. 151 alin. (5) prevede confiscarea obligatorie în natură a bunurilor folosite/destinate săvârșirii infracțiunilor prevăzute la alin. (2)–(4), inclusiv a mijloacelor de transport. Pentru contravenții aplică numai măsurile expres prevăzute de Legea nr. 171/2010.',
        'Materialele lemnoase rezultate din fapte ce pot constitui infracțiuni se confiscă în natură sau prin echivalent, potrivit art. 152 alin. (1). În cazul confiscării în natură, se ridică și se predau în custodie ocolului silvic cu sediul social cel mai apropiat de locul constatării; transportatorul are obligația transportării la locul indicat. Art. 152 alin. (4) prevede luarea obligatorie a măsurilor asigurătorii pentru faptele art. 143, 150 și 151.',
        'În materia contravențiilor de transport, art. 19 alin. (10) din Legea nr. 171/2010 stabilește cine suportă sancțiunea principală în funcție de fapta concretă (emitent, transportator profesionist ori conducătorul vehiculului/atelajului). Nu sancționa automat șoferul pentru orice abatere. Art. 19 alin. (10^1) obligă agentul să identifice proprietarul materialelor lemnoase confiscate și să înscrie datele în PV sau motivele pentru care identificarea nu a fost posibilă.',
        'Când situația impune cubaj/inventariere tehnică, solicită personalul silvic sau specialistul competent potrivit atribuțiilor legale. Consemnează metoda, instrumentele, specia/grupa de specii, sortimentul, dimensiunile, volumul, toleranțele și persoanele care au efectuat determinarea. Oprirea, reținerea sau imobilizarea temporară a transportului trebuie să aibă un temei concret; nu o aplica automat doar pentru o neconcordanță vizuală.',
        'La 11.12.2026, SUMAL 3.0 este încă prezentat de Ministerul Mediului ca proiect de act normativ aflat în consultare publică (publicat la 08.05.2026), nu ca sistem operațional în vigoare. Până la adoptarea și intrarea în vigoare a unui nou act, nu înlocui în ghidurile curente SUMAL 2.0 cu prevederi din proiect.',
        'Marcajele/urmele de ciocan silvic nu trebuie interpretate exclusiv după forma geometrică dintr-un tabel neoficial. Verifică marcajul, identificatorul și evidența în registrele/sistemele oficiale și solicită confirmarea personalului silvic competent; forma vizuală singură nu stabilește legalitatea tăierii sau proveniența.',
        'Separă tăierea fără drept de celelalte forme de afectare a arborilor: tăierea fără drept din FFN este infracțiune potrivit art. 143 L. 331/2024, iar valoarea prejudiciului determină varianta sancționatorie; art. 8 L. 171/2010 tratează distinct ruperea/distrugerea/degradarea/scoaterea din rădăcini în condițiile alin. (1) lit. a) și faptele asupra vegetației din afara FFN la lit. b). Nu folosi un singur PV sau o singură încadrare pentru toate situațiile.'
      ],
      table: {
        headers: ['Situație verificată', 'Regim principal', 'Consecințe / verificări'],
        rows: [
          ['Fără document specific de transport, 0,1–5,00 mc', 'Contravenție — art. 19 alin. (2) lit. a) L. 171/2010, dacă nu există condiții de infracțiune', 'Verifică sancțiunea pe tranșa de volum și persoana răspunzătoare potrivit art. 19 alin. (10); confiscarea materialelor.'],
          ['Fără proveniență legală, 0,1–5,00 mc', 'Contravenție — art. 19 alin. (2) lit. c) L. 171/2010, dacă nu operează art. 151', 'Verifică proveniența și sancțiunea specifică; identifică proprietarul materialelor confiscate conform art. 19 alin. (10^1).'],
          ['Fără aviz / fără proveniență legală, 5,01–10,00 mc', 'Infracțiune — art. 151 alin. (2) lit. a) L. 331/2024', 'Sesizare penală; confiscarea materialelor și a mijlocului de transport potrivit art. 151 alin. (5).'],
          ['Fără aviz / fără proveniență legală, 10,01–20,00 mc', 'Infracțiune — art. 151 alin. (2) lit. b)', 'Încadrare penală potrivit tranșei; măsuri asigurătorii și confiscare conform art. 151–152.'],
          ['Fără aviz / fără proveniență legală, minimum 20,01 mc', 'Infracțiune — art. 151 alin. (2) lit. c)', 'Încadrare penală potrivit tranșei; măsuri asigurătorii și confiscare conform art. 151–152.'],
          ['Aviz legal, diferență de minimum 20% și minimum 5,01 mc', 'Infracțiune — art. 151 alin. (3)', 'Verifică volumul și toleranțele prin determinare competentă; confiscare conform art. 151 alin. (5).'],
          ['Transport repetat sub 5,01 mc, minimum două fapte într-un an, cumulat peste 5,01 mc', 'Poate constitui infracțiune — art. 151 alin. (4), modificat prin OUG 63/2025', 'Verifică istoricul, fiecare faptă și volumul cumulat; nu aplica mecanic.']
        ]
      },
      script: '„În cadrul controlului transportului de materiale lemnoase, am verificat documentele specifice și datele disponibile în SUMAL 2.0, confruntându-le cu materialele transportate. Neconcordanțele constatate, determinările tehnice și măsurile dispuse sunt descrise distinct mai jos, cu indicarea temeiului legal și a persoanelor care au efectuat verificările.”',
      pitfalls: 'Pragul penal începe la 5,01 mc, nu la 10 mc. Nu confunda lipsa documentului cu lipsa provenienței legale. Nu aplica automat confiscarea vehiculului la contravenție. Nu presupune că SUMAL 3.0 este deja în vigoare. Nu transforma forma unui marcaj de ciocan într-o concluzie juridică. Nu imobiliza transportul fără temei legal.',
      actions: [
        { label: '⚖️ Codul silvic — Legea nr. 331/2024', type: 'url', url: 'https://legislatie.just.ro/Public/DetaliiDocument/312599' },
        { label: '⚖️ Legea nr. 171/2010 — contravenții silvice', type: 'url', url: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248' },
        { label: '🌲 Proiect SUMAL 3.0 — Ministerul Mediului', type: 'url', url: 'https://mmediu.ro/transparenta/proiecte-acte-normative/ministerul-mediului-apelor-si-padurilor-supune-consultarii-publice-proiectul-de-hotarare-a-guvernului-privind-privind-aprobarea-normelor-metodologice-referitoare-la-provenienta-lemnului-trasabilita/' }
      ]
    },
    {
      id: 'ch-arme-explozivi', reviewStatus: 'partial', lastVerifiedAt: '2026-12-11', sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/7164', 'https://politiaromana.ro/ro/stiri/modificari-legislative-privind-regimul-materiilor-explozive'], cat: 'special', icon: '🧨', branch: ['all', 'op', 'igjr', 'igpf', 'igsu'],
      title: '8. Materii Explozive, Pirotehnice (L. 126/1995) & Regimul Armelor (L. 295/2004)',
      legalRef: 'Legea 126/1995 (art. 34, 37, 38) · Legea 295/2004 (art. 129–130) · Cod Penal art. 342 & 372',
      summary: 'Cum încadrezi corect petardele, bateriile de artificii, armele neletale/letale și armele albe: tabel clar F1–F4 / P1 / T1 și linia roșie dintre contravenție și infracțiune.',
      rules: [
        'Citește eticheta CE a articolului pirotehnic! Categoria tipărită pe ambalaj (F1, F2, F3, F4, P1, T1, T2) decide imediat dacă fapta este permisă, contravenție sau INFRACȚIUNE.',
        'Categoria F1: persoanele care au împlinit 16 ani pot deține și utiliza numai articole din categoria F1 (art. 7 alin. (3) lit. a), în condițiile de securitate ale producătorului. Nu transfera automat asupra F1 restricțiile de distanță și timp din art. 34 alin. (2): alin. (5) prevede regimul distinct pentru F1. Verifică textul consolidat la data faptei.',
        'Categoriile F2, F3, F4, T1, T2, P1 și P2: operațiunile fără drept sunt infracțiuni conform art. 37 alin. (2), cu verificarea excepțiilor legale de la art. 7 alin. (3). P1 destinat vehiculelor poate fi pus la dispoziția persoanelor fizice numai integrat în vehicul/piesă detașabilă; P1 din mijloace tehnice de apărare împotriva incendiilor are excepția introdusă prin OUG 90/2025.',
        'Siguranță la materii explozive: NU înghesui articolele pirotehnice lângă surse de căldură/scântei în portbagajul autospecialei; la materii explozive industriale/detonatori/muniție rămasă neexplodată → evacuezi zona și chemi pirotehniștii (SIAS / ISU)!',
        'Arme letale & neletale supuse autorizării (L. 295/2004): lipsa dulapului metalic / întârziere viză = contravenție (SAESP); deținere/port fără drept sau nedepunere la armurier după expirare = INFRACȚIUNE (art. 342 CP)!',
        'Arme albe / spray iritant (art. 372 CP): portul fără drept la adunări publice, stadioane, cluburi, transport în comun sau folosirea lor în orice loc public = INFRACȚIUNE (3 luni–2 ani închisoare)!'
      ],
      table: {
        headers: ['Categorie / Obiect', 'Regim public larg', 'Încadrare legală la abatere'],
        rows: [
          ['Pirotehnice F1', 'Deținere/utilizare de persoane ≥16 ani, în condițiile producătorului', 'Nu aplica automat restricțiile art. 34 alin. (2); verifică art. 34 alin. (5)'],
          ['Pirotehnice F2/F3/F4/T1/T2/P1/P2', 'Operațiuni numai în condițiile autorizate; verifică excepțiile P1 din art. 7 alin. (3)', '⛔ Art. 37 alin. (2), dacă operațiunea este fără drept'],
          ['Cuțit / box / spray iritant în loc public', 'Interzis la adunări/localuri/transport', '⛔ INFRACȚIUNE art. 372 Cod Penal'],
          ['Armă letală/neletală fără permis', 'Strict interzis', '⛔ INFRACȚIUNE art. 342 Cod Penal (SAESP)']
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
      id: 'ch-frontiera-schengen', reviewStatus: 'partial', lastVerifiedAt: '2026-12-11', sourceUrls: ['https://www.politiadefrontiera.ro/ro/main/n-spatiul-schengen-240/', 'https://legislatie.just.ro/Public/DetaliiDocument/29291'], cat: 'arme', icon: '🛂', branch: ['all', 'igpf'],
      title: '9. Poliția de Frontieră — Schengen Terestru (2025), Control Documente (FEEL-LOOK-TILT), Minori & Străini',
      legalRef: 'OUG 105/2001 · Legea 248/2005 (art. 30, alin. 8) · OUG 194/2002 · Decizia (UE) 2024/3212 (Schengen terestru 01.01.2025)',
      summary: 'Ghid operativ PTF extern & controale nesistematice interne Schengen: diferența frontiere interne vs externe, verificarea falsurilor, ieșirea minorilor români și regula 90/180 zile.',
      rules: [
        'Schengen terestru de la 1 ianuarie 2025 (Decizia UE 2024/3212): la frontiera internă cu Ungaria și Bulgaria s-au eliminat controalele sistematice la cabine; activitatea se desfășoară prin controale nesistematice în adâncime / patrule mixte (cu eDAC) pe bază de analiză de risc (cu excepția cazului reintroducerii temporare a controalelor). La frontiera externă (Serbia, R. Moldova, Ucraina + zboruri/porturi non-Schengen) controlul sistematic rămâne integral obligatoriu.',
        'Metoda FEEL – LOOK – TILT: 1) FEEL: policarbonat, relief intaglio, lipsă delaminări; 2) LOOK: font OCR-B uniform în MRZ, cifre de control valide, concordanță fizionomie; 3) TILT: holograme, OVI, MLI/CLI, microtext UV. Pentru suspiciuni de fals → linia a II-a + PRADO UE / EdisonTD.',
        'Ieșirea minorilor români (L. 248/2005 art. 30 — inclusiv alin. 8 pentru state Schengen): condițiile legale de ieșire rămân obligatorii chiar și la frontiera internă Schengen, iar Poliția de Frontieră poate efectua verificări nesistematice! Cazierul judiciar al însoțitorului major se verifică electronic de polițistul de frontieră.',
        'Cetățeni terți (OUG 194/2002 & Codul Frontierelor Schengen): verifică valabilitatea pașaportului (minim 3 luni după data estimată a ieșirii și emis în ultimii 10 ani), viza/permisul de ședere și regula 90 de zile în orice fereastră mobilă de 180 de zile.',
        'Zona de frontieră & fâșia de protecție (OUG 105/2001): accesul, pescuitul sau vânătoarea în fâșia de protecție / apele de frontieră fără avizul șefului S.P.F. constituie contravenție (art. 75–76).',
        'Trecerea frauduloasă a frontierei (art. 262 CP) & Traficul de migranți (art. 263 CP): sunt INFRACȚIUNI — izolează persoanele, asigură traducător, verifică vulnerabilități (minori neînsoțiți/azil) și sesizează organele de cercetare!'
      ],
      table: {
        headers: ['Situație minor român la ieșire', 'Documente obligatorii'],
        rows: [
          ['Cu ambii părinți', 'Document călătorie valabil (CI ≥14 ani sau Pașaport)'],
          ['Cu 1 părinte', 'Document minor + Declarație notarială celălalt părinte (sau hotărâre definitivă / deces)'],
          ['Cu însoțitor major (altul decât părinții)', 'Document minor + Declarație ambii părinți (cazier însoțitor verificat electronic în sistem!)'],
          ['Minor ≥16 ani neînsoțit (studii/concurs/tratament/domiciliu)', 'Document minor + Declarație acord ambii părinți + dovadă scop/domiciliu']
        ]
      },
      script: 'Verificare rapidă document suspect: folosește decodorul MRZ din fila 🌐 Verificări + compară elementele de securitate pe PRADO UE / EdisonTD înainte de trecerea în linia a II-a!',
      pitfalls: 'Nu trece cu vederea declarațiile notariale emise în străinătate fără traducere legalizată/apostilă (unde e necesară), nici pașapoartele cetățenilor terți cu mai puțin de 3 luni valabilitate rămasă; amintește că obligațiile pentru minori din art. 30 L. 248/2005 se aplică și pe relația Schengen terestru!',
      actions: [
        { label: '🛂 Deschide ciornă PV IGPF (orientativă)', type: 'pv', model: 'igpf' },
        { label: '🚦 Trafic Online PTF Live', type: 'url', url: 'https://www.politiadefrontiera.ro/ro/traficonline/' },
        { label: '🇪🇺 Reguli Schengen IGPF', type: 'url', url: 'https://www.politiadefrontiera.ro/ro/main/n-spatiul-schengen-240/' },
        { label: '🪪 Decodor MRZ & PRADO UE', type: 'verify' }
      ]
    },
    {
      id: 'ch-jandarmerie-stadioane', reviewStatus: 'partial', lastVerifiedAt: '2026-12-11', sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/311788'], cat: 'arme', icon: '⚔️', branch: ['all', 'igjr', 'op'],
      title: '10. Jandarmeria Română — Adunări Publice, Stadioane (L. 4/2008) & Somații Legale',
      legalRef: 'Legea 550/2004 · Legea 60/1991 (adunări publice) · Legea 4/2008 (formă consolidată — termen 48h)',
      summary: 'Procedura somațiilor legale 1-2-3 înaintea intervenției în forță, sancțiunile pe stadioane cu interdicție de acces, termenul special de plată de 48 de ore din Legea 4/2008 și protejarea ordinii la manifestări publice.',
      rules: [
        'Somațiile legale obligatorii (L. 60/1991 art. 20–22): înainte de folosirea forței pentru dispersarea unei adunări ilegale/violente se dau 3 somații clare prin portavoce/amplificator (Prima somație: „Atențiune, vă rugăm să părăsiți...”; A doua: „Vă somăm să părăsiți..., se va folosi forța!”; Ultima somație + semnal luminos/acustic).',
        'Competiții sportive (Legea 4/2008): interzise accesul în stare vădită de ebrietate, introducerea băuturilor alcoolice, obiectelor contondente, bannerelor rasiste/xenofobe, aruncarea cu obiecte și pătrunderea pe suprafața de joc.',
        'Termen special de plată (Legea 4/2008): pentru contravențiile prevăzute de Legea nr. 4/2008, termenul de plată a jumătate din minimul amenzii este de 48 de ore (nu termenul general de 15 zile din OG 2/2001). Consemnează exact termenul în PV și înștiințarea de plată!',
        'Sancțiune complementară specifică IGJR: pe lângă amendă (art. 22 L. 4/2008), se dispune obligatoriu INTERZICEREA ACCESULUI la competițiile sportive (6 luni–1 an sau 1–3 ani) — menționeaz-o expres în PV-ul de Jandarmerie!',
        'Torțe, fumigene și petarde pe stadion: NU sunt simple contravenții — folosirea/deținerea fără drept a articolelor pirotehnice F2–F4 / P1 / T1 constituie INFRACȚIUNE (art. 37 L. 126/1995)!',
        'Documentare video: orice identificare din tribune și orice sancțiune cu interdicție se corelează cu imaginile camerelor stadionului / camerei operative.'
      ],
      script: 'Somație standard (Legea 60/1991): „Atențiune! Aici Jandarmeria Română! Adunarea este neautorizată / degenerează în violențe. Vă somăm să încetați acțiunile și să părăsiți imediat zona. În caz contrar vom folosi forța conform legii!”',
      pitfalls: 'Nu trece termenul general de 15 zile la contravențiile din Legea 4/2008 (termenul special este 48 de ore)! De asemenea, omisiunea duratei exacte a interdicției de acces și a tipului de competiție duce la imposibilitatea implementării.',
      actions: [
        { label: '⚔️ Deschide PV Jandarmerie (IGJR)', type: 'pv', model: 'igjr' },
        { label: '⚖️ Articole Legea 4/2008', type: 'leg', actId: 'l4' },
        { label: '📖 Legea 4/2008 consolidată (just.ro)', type: 'url', url: 'https://legislatie.just.ro/Public/DetaliiDocument/311788' }
      ]
    },
    {
      id: 'ch-isu-psi', reviewStatus: 'partial', lastVerifiedAt: '2026-12-12', sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/212916', 'https://isucv.igsu.ro/formularetipizate', 'https://isudj.igsu.ro/avizare-autorizare/legea-prevenirii-32'], cat: 'arme', icon: '🚒', branch: ['all', 'igsu'],
      title: '11. ISU / Inspecția de Prevenire — Control P.S.I. (actualizat OUG 17/2026), Protecție Civilă & Oprire Funcționare',
      legalRef: 'Legea 307/2006 (rep., modif. OUG 17/2026) · HG 537/2007 · HG 571/2016 · HG 915/2015 · Legea 481/2004 · Legea prevenirii 270/2017 · CP art. 260',
      summary: 'Criteriile actualizate de control P.S.I. (OUG 17/2026 — M.Of. 199/13.03.2026): interdicția avertismentului la amenzi >2.500 lei, excluderea plății ½ din minim la art. 45 pct. V–VI, oprire 60 zile la a 2-a abatere (uși/foc deschis), raportare defectare 24h/72h, Legea prevenirii 270/2017 și protecție civilă (L. 481/2004).',
      rules: [
        'NOUTĂȚI OUG nr. 17/2026 (M.Of. 199/13.03.2026): (1) NU se poate aplica AVERTISMENT pentru contravențiile sancționate cu amenzi >2.500 lei (art. 45 pct. III–XII); (2) FĂRĂ plata ½ din minim în 15 zile pentru art. 45 pct. V (20.000–50.000 lei — lipsă aviz/autorizație ISU) și pct. VI (30.000–100.000 lei — încălcări grave + oprire funcționare)!',
        'Uși de evacuare încuiate & foc deschis / pirotehnice în spații cu public (OUG 17/2026): blocarea/încuierea cu cheie/lacăt a ușilor de evacuare sau utilizarea focului deschis (lumânări, torțe) ori articolelor pirotehnice în spații cu public (cultură, turism, comerț, corturi evenimente) → 10.000–20.000 lei fără avertisment; la a 2-a abatere în 12 luni (uși) / 24 luni (foc/pirotehnice) → OPRIRE FUNCȚIONARE 60 DE ZILE! Sancționarea se poate face inclusiv pe bază de înregistrări audio-video.',
        'Defectarea instalațiilor P.S.I. & valabilitatea autorizației (OUG 17/2026): defectarea instalațiilor de detecție/stingere/desfumare trebuie anunțată ISU în 24 de ore și remediată în 72 de ore (sau instituite măsuri compensatorii / suspendare activitate), sub sancțiunea suspendării/pierderii valabilității autorizației ISU.',
        'Legea prevenirii nr. 270/2017 (strict unde nu e exclusă de legea specială): la prima constatare într-un interval de 3 ani pentru contravențiile eligibile din anexa HG-ului de aplicare, agentul aplică avertisment + Plan de remediere (termen max. 90 zile), cu reluarea controlului în max. 10 zile lucrătoare.',
        'Oprirea funcționării / Sigilarea (HG nr. 915/2015 & Legea 307/2006): comunicare obligatorie ONRC și Prefect în cel mult 48 de ore! Ruperea sigiliului / continuarea activității după oprirea funcționării = INFRACȚIUNE art. 260 Cod Penal (3 luni–1 an; de custode: 6 luni–2 ani)!',
        'Protecție Civilă (Legea 481/2004 art. 76: 500–5.000 lei) & Ardere miriști (HG 537/2007 / OUG 195/2005: 7.500–15.000 lei PF / 50.000–100.000 lei PJ): verifică adăposturile, alarmarea, evacuarea și identificarea reală a PJ (CUI/ONRC).'
      ],
      script: 'Nota de control & PV ISU: descrie exact obiectivul (adresă, destinație, arie desfășurată), deficiența cu articolul din Legea 307/2006 (modif. OUG 17/2026) / HG 537/2007 / Legea 481/2004, verifică interdicția avertismentului (>2.500 lei) și excluderea plății ½ (pct. V–VI) și menționează eventuala oprire a funcționării (HG 915/2015).',
      pitfalls: 'Nu aplica avertisment la amenzi ISU >2.500 lei și nu trece posibilitatea plății ½ din minim pentru art. 45 pct. V–VI (interzise expres prin OUG 17/2026)! Nu aplica sancțiunea pe numele angajatului când obligația revine operatorului economic (PJ)!',
      actions: [
        { label: '🚒 Deschide ciornă PV ISU / P.S.I.', type: 'pv', model: 'igsu' },
        { label: '⚖️ Articole ISU / P.S.I. (L. 307/2006)', type: 'leg', actId: 'l307' },
        { label: '🚨 Protecție Civilă (L. 481/2004)', type: 'leg', actId: 'l481' },
        { label: '📘 Legea prevenirii — IGSU', type: 'url', url: 'https://isudj.igsu.ro/avizare-autorizare/legea-prevenirii-32' },
        { label: '🏢 Verifică CUI Firmă (ANAF)', type: 'verify' }
      ]
    },
    {
      id: 'ch-bodycam-gdpr', reviewStatus: 'in-review', lastVerifiedAt: '2026-12-11', sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/209446', 'https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=ro'], cat: 'tactica', icon: '🎥', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr', 'igsu', 'anp', 'general'],
      title: '12. BodyCam, Drepturile Persoanei, Comunicare De-escaladare & Protecția Datelor (GDPR)',
      legalRef: 'Legea 363/2018 (date personale autorități) · Regulamentul UE 2016/679 · Dispoziții MAI BodyCam',
      summary: 'Reguli esențiale de protecție juridică a agentului în era filmărilor pe telefon: utilizarea corectă a BodyCam, gestionarea conflictelor verbale și protecția datelor din PV.',
      rules: [
        'Activarea BodyCam (acolo unde structura dispune de camere în dotare): pornește înregistrarea ÎNAINTE de a intra în contact cu persoana conform dispozițiilor unității și anunță verbal clar: „Intervenția este înregistrată audio-video”. Reține și rolul probator al înregistrării audio-video conform OG 2/2001 art. 19 alin. (4) și art. 25 alin. (1^1).',
        'Filmarea de către cetățean: în spațiul public, cetățeanul poate filma în principiu desfășurarea intervenției atât timp cât NU obstrucționează activitatea, NU intră în perimetrul de siguranță și NU încalcă dreptul la intimitate al victimelor/minorilor.',
        'De-escaladare (Regula 3C — Calm, Clar, Consecvent): ton ferm dar neagresiv, comenzi scurte și concrete, fără ironii sau replici personale (amintește-ți: orice replică poate ajunge în instanță sau online!).',
        'Protecția datelor personale (Legea 363/2018): NU fotografia acte de identitate (CI/pașapoarte) sau PV-uri pe telefonul personal pentru a le trimite pe grupuri de WhatsApp! În Pontaj Ture, scanerul MRZ și datele contravenientului rămân STRICT local pe dispozitiv, zero cloud.',
        'Dreptul la interpret / traducător: pentru cetățenii străini care nu înțeleg limba română, asigură interpret și consemnează datele acestuia în PV (altfel PV-ul riscă anularea pentru încălcarea dreptului la apărare!).'
      ],
      script: 'Răspuns calm când ești filmat: „Aveți dreptul să filmați de la o distanță sigură, fără a împiedica desfășurarea controlului. Vă rog să rămâneți în afara perimetrului de siguranță până finalizăm verificările.”',
      pitfalls: 'Trimițând poze cu CI-uri sau PV-uri pe rețele sociale/WhatsApp riști răspundere disciplinară și penală (divulgare date nepublice / încălcare Legea 363/2018)!',
      actions: [
        { label: '🪪 Decodor MRZ & Verificări Offline', type: 'verify' }
      ]
    }
    ,
    {
      id: 'ch-droguri-substante', reviewStatus: 'draft', lastVerifiedAt: null,
      sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/295513', 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/132824'],
      cat: 'penal', icon: '💊', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr', 'igsu', 'anp', 'general'],
      title: '13. Droguri și produse psihoactive — verificare, probe și încadrare',
      legalRef: 'Legea 143/2000 · Legea 194/2011 · tabelele substanțelor controlate · jurisprudență ICCJ',
      summary: 'Ghid de orientare pentru diferențierea substanțelor controlate de produsele susceptibile de efecte psihoactive. Încadrarea nu se stabilește după aspectul materialului sau după denumirea comercială.',
      rules: [
        'Nu identifica juridic o substanță după culoare, miros, formă, ambalaj, denumire stradală sau un test orientativ. Identitatea și regimul juridic se stabilesc prin verificările și analizele competente, raportate la tabelele legale în vigoare.',
        'Separă domeniul Legii 143/2000 (substanțe aflate sub control național) de cel al Legii 194/2011 (produse susceptibile de efecte psihoactive care nu au regimul stabilit prin alte acte). Verifică definițiile și tabelele actualizate.',
        'Nu echivala automat deținerea pentru consum propriu cu traficul. Analizează operațiunea concretă, scopul, probele, contextul și condițiile fiecărui text legal; diferența dintre art. 2 și art. 4 din Legea 143/2000 este esențială.',
        'Consemnează fapte observabile, nu concluzii chimice: locul, momentul, persoanele, ambalajele, cantitatea constatată prin metoda legală, declarațiile și împrejurările relevante.',
        'Respectă procedura de ridicare, ambalare, sigilare, etichetare, predare și trasabilitate a probelor. Nu gusta, nu mirosi și nu manipula inutil materialul; folosește echipamentul și procedura unității.',
        'Verifică jurisprudența obligatorie înainte de a reține încadrări concurente. În situații în care același produs intră sub incidența ambelor legi, nu dubla automat încadrarea; analizează dezlegările ICCJ aplicabile.'
      ],
      pitfalls: 'Aspectul sau testul rapid nu înlocuiește analiza de laborator; denumirea comercială nu dovedește compoziția; nu confunda posesia pentru consum propriu cu traficul și nu cita tabele vechi.',
      actions: [
        { label: '📘 Legea 143/2000 — Portal Legislativ', type: 'leg', actId: 'l143' },
        { label: '🧪 Legea 194/2011 — Portal Legislativ', type: 'leg', actId: 'l194' }
      ]
    },
    {
      id: 'ch-drone-uas', reviewStatus: 'draft', lastVerifiedAt: null,
      sourceUrls: ['https://eur-lex.europa.eu/eli/reg_impl/2019/947/oj?locale=ro', 'https://eur-lex.europa.eu/eli/reg_del/2019/945/oj?locale=ro'],
      cat: 'special', icon: '🛸', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr', 'igsu', 'general'],
      title: '14. Drone / UAS — identificare, zone geografice și documentarea zborului',
      legalRef: 'Regulamentul de punere în aplicare (UE) 2019/947 · Regulamentul delegat (UE) 2019/945 · AACR',
      summary: 'Fișă de orientare pentru sesizări privind aeronave fără pilot la bord. Încadrarea depinde de categoria operațiunii, zona geografică și condițiile concrete, nu doar de dimensiunea dronei.',
      rules: [
        'Identifică în siguranță aparatul, marcajul clasei, seria, operatorul și pilotul la distanță, dacă datele sunt accesibile. Nu presupune că lipsa unei etichete vizibile dovedește singură o încălcare.',
        'Distinge categoria „deschisă”, „specifică” și „certificată” potrivit operațiunii efective și evaluării de risc. Nu presupune că toate zborurile au aceleași cerințe de autorizare.',
        'Verifică zona geografică UAS și restricțiile temporare în sursa oficială AACR, la data și ora incidentului. O captură sau o hartă salvată anterior nu dovedește regimul actual al spațiului aerian.',
        'Documentează separat locul, ora, direcția, durata, înălțimea numai dacă poate fi determinată fiabil, persoanele afectate, imaginile disponibile și eventualele date de identificare ale operatorului.',
        'Nu confisca și nu reține aparatul doar pentru că este o dronă sau zboară într-o zonă sensibilă; verifică temeiul legal, competența și coordonarea cu AACR și autoritățile aeronautice.',
        'Evaluează separat riscurile pentru persoane, trafic aerian, infrastructură, viață privată și date personale. Protejează victimele și evită distribuirea neautorizată a imaginilor.'
      ],
      pitfalls: 'Nu confunda înregistrarea operatorului cu certificatul pilotului; nu aplica o interdicție generală tuturor dronelor; zonele UAS și restricțiile temporare trebuie verificate în timp real.',
      actions: [
        { label: '🇪🇺 Regulamentul UE 2019/947', type: 'url', url: 'https://eur-lex.europa.eu/eli/reg_impl/2019/947/oj?locale=ro' },
        { label: '🇪🇺 Regulamentul UE 2019/945', type: 'url', url: 'https://eur-lex.europa.eu/eli/reg_del/2019/945/oj?locale=ro' }
      ]
    },
    {
      id: 'ch-caini-periculosi', reviewStatus: 'draft', lastVerifiedAt: null,
      sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/35790', 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/157840'],
      cat: 'special', icon: '🐕', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr', 'igsu', 'general'],
      title: '15. Câini periculoși sau agresivi și protecția animalelor',
      legalRef: 'OUG 55/2002 · Legea 205/2004 · norme sanitar-veterinare aplicabile',
      summary: 'Ghid de intervenție și documentare pentru incidente cu câini periculoși/agresivi sau animale aflate în pericol. Obligațiile depind de categoria legală, loc și împrejurări.',
      rules: [
        'Stabilește mai întâi dacă există un pericol imediat pentru persoane sau animale. Păstrează distanța de siguranță, evită provocarea și solicită sprijinul specializat când situația o cere.',
        'Nu încadra un câine într-o categorie legală numai după aspect sau după afirmațiile martorilor. Verifică definițiile, criteriile legale, documentele și împrejurările prevăzute de OUG 55/2002.',
        'Verifică obligațiile concrete ale deținătorului în funcție de categoria legală și locul în care se află animalul. Nu generaliza obligația de botniță/lesă pentru orice câine și orice spațiu.',
        'Consemnează obiectiv identitatea deținătorului, datele de identificare disponibile ale animalului, locul, momentul, comportamentul observat, eventualele victime, leziunile și martorii.',
        'În caz de mușcătură sau vătămare, asigură îngrijirea medicală și notificările necesare; documentează animalul și deținătorul și coordonează cu autoritatea sanitar-veterinară/structura competentă.',
        'Aplică separat dispozițiile Legii 205/2004 privind protecția animalelor și măsurile de protecție temporară. Nu confunda regimul câinilor periculoși cu regimul animalelor fără stăpân.'
      ],
      pitfalls: 'Nu stabili rasa sau categoria legală prin simplă apreciere vizuală; nu aplica automat aceleași obligații tuturor câinilor; separă măsurile de siguranță de sancțiunea contravențională.',
      actions: [
        { label: '🐕 OUG 55/2002 — câini periculoși/agresivi', type: 'leg', actId: 'oug55' },
        { label: '🐾 Legea 205/2004 — protecția animalelor', type: 'leg', actId: 'l205' }
      ]
    },
    {
      id: 'ch-anp-penitenciare', reviewStatus: 'partial', lastVerifiedAt: '2026-12-12',
      sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/150699', 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/181314'],
      cat: 'arme', icon: '🔒', branch: ['all', 'anp'],
      title: '16. ANP / Poliția Penitenciară — Art. 185 vs Art. 186 (48h), Evadare (CP 285–286) & Statut (L. 145/2019)',
      legalRef: 'Legea 254/2013 (art. 185–186) · HG 157/2016 · Legea 145/2019 (Statutul polițiștilor de penitenciare) · Cod Penal art. 257, 285–286',
      summary: 'Delimitarea strictă în sectorul penitenciar între INFRACȚIUNEA art. 185 (telefoane, SIM, GPS, medii stocare date, alcool) și CONTRAVENȚIA art. 186 (alte bunuri interzise — 100–500 lei + confiscare + 48 ore, aplicată direct de personalul ANP!), plus regimul evadării și înlesnirii evadării.',
      rules: [
        'INFRACȚIUNE art. 185 Legea 254/2013 (închisoare 6 luni–3 ani sau amendă; tentativa se pedepsește!): introducerea în mod ilicit în penitenciar / centru educativ / centru de detenție de telefoane mobile și alte mijloace de comunicare la distanță, cartele SIM, dispozitive de tip GPS, modem de internet, medii de stocare a datelor și alcool. NU se întocmește PV contravențional — izolare probe + raport incident + sesizare organe de cercetare penală!',
        'CONTRAVENȚIE art. 186 Legea 254/2013 (100–500 lei + confiscare obligatorie + termen special plată ½ în 48 ORE!): introducerea în mod ilicit a altor bunuri și obiecte interzise prin Regulamentul de aplicare (HG 157/2016), care nu intră sub art. 185 (sau sub L. 143/2000 droguri / art. 342 CP arme). Constatarea și sancționarea se fac DIRECT de personalul locului de deținere (art. 186 alin. 2)!',
        'Evadarea (art. 285 Cod Penal): evadarea din starea legală de reținere/deținere (6 luni–3 ani; cu violențe/arme: 1–5 ani; include neprezentarea din permisiune, părăsirea punctului de lucru și alin. 3^1 neprezentarea în 7 zile la executarea pedepsei). Pedeapsa se adaugă la restul rămas neexecutat!',
        'Înlesnirea evadării (art. 286 Cod Penal): intenție 1–5 ani (agravat 2–7 ani; săvârșită de personalul cu atribuții de pază → limitele +⅓!); din culpă de personalul de pază → închisoare 3 luni–2 ani.',
        'Statutul aplicabil în vigoare este Legea nr. 145/2019 privind statutul polițiștilor de penitenciare (care a abrogat Legea nr. 293/2004). Ultrajul asupra polițistului de penitenciare în exercițiul funcțiunii atrage agravanta art. 257 alin. (4) Cod Penal (limitele pedepsei +½, competență obligatorie Parchet)!'
      ],
      table: {
        headers: ['Situație / Obiect descoperit', 'Încadrare legală', 'Sancțiune / Termen & Competență'],
        rows: [
          ['Telefon mobil, SIM, GPS, modem, USB/SD, alcool', '⛔ INFRACȚIUNE — art. 185 L. 254/2013', '6 luni–3 ani sau amendă · Sesizare Poliție / Parchet (tentativa se pedepsește)'],
          ['Droguri / psihoactive / arme / cuțite', '⛔ INFRACȚIUNE — L. 143/2000 / L. 194/2011 / CP 342, 372', 'Izolare probe, mănuși, raport incident → DIICOT / BCCO / Parchet'],
          ['Alte bunuri interzise de regulament (HG 157/2016)', 'Contravenție — art. 186 L. 254/2013', '100–500 lei + confiscare + ½ în 48 ORE (personal ANP direct!)'],
          ['Evadare / neprezentare 7 zile la mandat', '⛔ INFRACȚIUNE — art. 285 CP', '6 luni–3 ani (1–5 ani violențe) · Alarmare, IPJ, IGPF, Parchet'],
          ['Înlesnire evadare (intenție / culpă pază)', '⛔ INFRACȚIUNE — art. 286 CP', '1–5 / 2–7 ani (+⅓ personal pază) / 3 luni–2 ani din culpă']
        ]
      },
      script: 'Raport incident ANP: „Astăzi, [data/ora], în sectorul [control acces/vizite/secție], asupra numitului [X] au fost identificate [descriere exactă obiecte]. Bunurile au fost izolate/fotografiate fără alterarea urmelor, s-a raportat imediat șefului de tură și s-a dispus [sesizare penală art. 185 L. 254/2013 / sancționare contravențională + confiscare art. 186 L. 254/2013].”',
      pitfalls: 'Nu întocmi PV contravențional art. 186 pentru un telefon mobil, o cartelă SIM, un stick USB sau alcool — acestea intră obligatoriu sub INFRACȚIUNEA art. 185 L. 254/2013! Nu uita termenul special de 48 de ore (art. 186 alin. 4) pentru contravenția ANP.',
      actions: [
        { label: '🔒 Deschide ciornă PV ANP (art. 186 · 48h)', type: 'pv', model: 'anp' },
        { label: '⚖️ Legislație ANP (L. 254/2013 & L. 145/2019)', type: 'leg', actId: 'l254' },
        { label: '📋 Checklist Incident ANP', type: 'checklist' }
      ]
    }

  ];

  /* ---------- Proceduri operaționale cap-coadă pe spețe (distincte de ghidurile PV) ---------- */
  var FIELD_PROCEDURES = [
    {
      id: 'proc-accident-victims',
      relatedActIds: ['oug195', 'cp'],
      relatedGuideIds: ['ch-accidente-rutiere', 'ch-rutier-praguri'],
      relatedChecklistIds: ['chk-accident-victime'],
      icon: '🚑',
      category: 'rutier',
      branch: ['rutiera', 'op', 'igsu'],
      title: 'Accident rutier cu persoane rănite — de la sesizare la predarea cazului',
      summary: 'Parcursul coordonat al intervenției: alertare, protejarea vieții, gestionarea locului, documentarea constatărilor și predarea către structurile competente.',
      legalRef: 'OUG 195/2002 · Codul de procedură penală · procedurile instituționale de intervenție și cercetare',
      reviewStatus: 'in-review',
      lastVerifiedAt: null,
      sourceUrls: [
        'https://legislatie.just.ro/Public/DetaliiDocument/41076',
        'https://legislatie.just.ro/Public/DetaliiDocument/310737'
      ],
      scope: 'Se folosește când sesizarea sau constatările inițiale indică persoane rănite ori posibilitatea unei vătămări. Încadrarea juridică nu se stabilește doar din relatarea inițială sau din aspectul leziunilor.',
      roles: 'Conducătorul intervenției stabilește responsabilitățile în funcție de efective și procedura unității. Pot exista roluri distincte: conducătorul intervenției, polițist de contact/comunicare, polițist responsabil de protecție/siguranță, legătura cu dispeceratul și documentarea. Rolurile nu impun o formație sau poziționare tactică fixă.',
      stages: [
        { title: '1. Sesizarea și alertarea', objective: 'Obține informațiile esențiale fără a întârzia răspunsul de urgență.', actions: ['Notează sursa sesizării, ora, localizarea cât mai exactă și datele deja cunoscute despre vehicule și persoane.', 'Clarifică dacă sunt persoane rănite/blocate, incendiu, scurgeri, pericol pentru trafic sau alte riscuri raportate.', 'Solicită prin dispecerat resursele medicale, de descarcerare, pompieri ori alte structuri atunci când informațiile o justifică.'], record: 'Ora sesizării, informațiile primite, apelurile și resursele solicitate.', next: 'Deplasarea și evaluarea la fața locului.' },
        { title: '2. Sosirea și evaluarea riscurilor', objective: 'Stabilește dacă zona poate fi abordată în siguranță și ce pericole necesită intervenție specializată.', actions: ['Evaluează riscurile vizibile pentru persoane, trafic și personal: trafic în mișcare, incendiu, combustibili, instalații electrice, vehicule instabile sau substanțe necunoscute.', 'Nu expune personalul ori publicul unui pericol necontrolat; solicită resurse specializate și urmează coordonarea competentă.', 'Actualizează dispeceratul și conducătorul intervenției cu situația constatată, nu cu presupuneri.'], record: 'Ora sosirii, riscurile observate, măsurile de protecție inițiale și solicitările suplimentare.', next: 'Protejarea persoanelor și coordonarea intervenției.' },
        { title: '3. Protejarea vieții și acordarea sprijinului', objective: 'Prioritizează viața, integritatea și asistența medicală.', actions: ['Identifică persoanele care au nevoie de ajutor și facilitează accesul echipajelor medicale și de salvare.', 'Acordă primul ajutor numai în limita instruirii și competenței; urmează indicațiile personalului medical.', 'Nu muta persoane sau obiecte decât când este necesar pentru salvarea vieții, prevenirea unui pericol imediat ori la indicația personalului competent.', 'Identifică minorii și persoanele vulnerabile și transmite informațiile necesare structurilor competente.'], record: 'Persoanele identificate, starea declarată/observată fără diagnostic propriu, solicitările și intervențiile medicale cunoscute.', next: 'Coordonarea rolurilor și protejarea zonei.' },
        { title: '4. Coordonarea echipei și protejarea zonei', objective: 'Evită acțiunile contradictorii și păstrează accesul structurilor de urgență.', actions: ['Conducătorul intervenției desemnează responsabilități clare: contact/comunicare, protejarea persoanelor și a zonei, legătura cu dispeceratul și consemnarea cronologiei.', 'Asigură delimitarea și gestionarea accesului în măsura necesară și legală, fără a împiedica salvarea sau intervenția specializată.', 'Stabilește un canal de actualizare a situației și consemnează schimbările relevante.'], record: 'Responsabilitățile atribuite, persoana care coordonează, actualizările și schimbările de situație.', next: 'Constatarea faptelor și conservarea informațiilor.' },
        { title: '5. Constatarea și identificarea persoanelor', objective: 'Separă observațiile directe de relatări și ipoteze.', actions: ['Identifică, în limitele competenței, conducătorii, ocupanții, victimele și martorii; consemnează datele și modalitatea identificării.', 'Notează separat ce a observat direct echipajul și ce a fost relatat de alte persoane.', 'Păstrează declarațiile spontane în forma și condițiile permise de lege; nu sugera răspunsuri și nu transforma discuția preliminară într-o audiere neautorizată.', 'Documentează obiectiv condițiile relevante, fără a modifica locul sau urmele.'], record: 'Identități, date de contact, martori, sursa fiecărei informații și cronologia constatărilor.', next: 'Conservarea locului și predarea către structura competentă.' },
        { title: '6. Conservarea locului și a probelor', objective: 'Previne alterarea urmelor până la preluarea de către personalul competent.', actions: ['Protejează urmele și obiectele relevante de acces neautorizat, intemperii sau contaminare, în măsura posibilă și legală.', 'Fotografierea, măsurătorile, ridicarea și ambalarea se fac numai de personalul competent, potrivit procedurii aplicabile și cu documentarea trasabilității.', 'Verificările suplimentare ale zonei pentru alte urme se fac numai dacă sunt necesare, autorizate și repartizate personalului competent; nu se improvizează căutări și nu se manipulează urme.', 'Predă informațiile despre orice modificare inevitabilă a locului, inclusiv cele produse pentru salvarea persoanelor.'], record: 'Ce a fost observat, protejat sau modificat, de cine, când și de ce; bunurile/urmele predate și documentele de trasabilitate.', next: 'Informarea organelor judiciare și documentarea intervenției.' },
        { title: '7. Informarea și documentarea', objective: 'Asigură informarea la timp și o cronologie verificabilă.', actions: ['Informează superiorul și structurile competente potrivit gravității și procedurilor instituționale.', 'Sesizarea organului de urmărire penală și solicitarea echipei de cercetare se fac potrivit competenței și cadrului legal.', 'Întocmește documentele care revin echipajului și atașează evidențele permise: ore, apeluri, imagini, persoane, măsuri și predări.', 'Nu formula concluzii medico-legale sau concluzii definitive de vinovăție.'], record: 'Rapoarte, procese-verbale, înregistrări și anexe, cu sursa, data și autorul.', next: 'Predarea cazului și închiderea intervenției.' },
        { title: '8. Predarea și închiderea', objective: 'Încheie intervenția numai după transferul clar al responsabilităților.', actions: ['Predă cazul, locul, persoanele și bunurile către structura competentă, cu inventar și confirmarea primirii, după caz.', 'Eliberarea locului se face de persoana/structura competentă, după finalizarea activităților necesare.', 'Verifică dacă au rămas solicitări, documente, persoane vulnerabile sau măsuri de protecție nefinalizate.', 'Consemnează ora încheierii și destinatarul predării.'], record: 'Procesul de predare-primire, bunurile/documentele transferate, responsabilul care preia și măsurile rămase.', next: 'Urmărirea solicitărilor ulterioare și completarea evidențelor.' }
      ],
      closingChecks: ['Persoanele rănite au primit sau li s-a solicitat ajutor medical.', 'Riscurile rămase și resursele solicitate au fost comunicate.', 'Cronologia, persoanele, martorii și constatările sunt consemnate distinct.', 'Locul/probele au fost predate structurii competente.', 'Documentele și responsabilitățile rămase au un destinatar clar.'],
      guardrails: 'Nu substituie procedurile de cercetare la fața locului, protocoalele medicale sau dispozițiile conducătorului intervenției. Nu stabilește automat încadrarea penală.'
    },
    {
      id: 'proc-domestic-violence',
      relatedActIds: ['l217', 'cp'],
      relatedGuideIds: ['ch-violenta-opp'],
      relatedChecklistIds: ['chk-opp-217'],
      icon: '🏠',
      category: 'penal',
      branch: ['op'],
      title: 'Sesizare de violență domestică — evaluare, protecție și urmărire',
      summary: 'De la apelul inițial și evaluarea siguranței până la protejarea victimei, evaluarea riscului, măsurile legale aplicabile, sesizări și monitorizarea pașilor rămași.',
      legalRef: 'Legea nr. 217/2003 (art. 28–35, 47) · Legea nr. 232/2025 · Ordinul MAI nr. 146/2.578/2018',
      reviewStatus: 'in-review',
      lastVerifiedAt: null,
      sourceUrls: ['https://anes.gov.ro/wp-content/uploads/2025/07/LEGE-Nr-217-2003.pdf', 'https://legislatie.just.ro/Public/DetaliiDocument/305267', 'https://politiaromana.ro/ro/prevenire/violenta-domestica/ordinul-de-protectie-provizoriu'],
      scope: 'Se aplică sesizărilor privind posibile acte de violență domestică. Procedura concretă depinde de situația de fapt, competență, evaluarea riscului și forma actuală a legii.',
      roles: 'Conducătorul echipajului stabilește rolurile în funcție de personal și situație: polițist de contact/comunicare, polițist responsabil de protecția persoanelor și copiilor, legătura cu dispeceratul și consemnarea. Nu se impune o poziționare sau o formație standard.',
      stages: [
        { title: '1. Preluarea sesizării', objective: 'Obține informații esențiale și transmite corect nivelul de urgență.', actions: ['Notează cine sesizează, locul, momentul, natura faptelor relatate și existența unor pericole imediate.', 'Clarifică dacă sunt persoane rănite, copii, persoane vulnerabile, arme ori amenințări actuale.', 'Solicită sprijin medical sau alte resurse prin dispecerat când informațiile indică necesitatea.'], record: 'Sesizarea, ora, informațiile inițiale și resursele solicitate.', next: 'Evaluarea situației la fața locului.' },
        { title: '2. Evaluarea inițială și siguranța', objective: 'Identifică riscurile urgente și nevoile de protecție.', actions: ['Evaluează situația fără a presupune că lipsa leziunilor vizibile înseamnă lipsa pericolului.', 'Identifică persoanele prezente, copiii și persoanele dependente sau vulnerabile.', 'Solicită asistență medicală și sprijin specializat dacă există leziuni, stare de șoc ori alte nevoi.', 'Orice acces într-un spațiu privat trebuie să aibă un temei legal concret; verifică situația și condițiile prevăzute de lege înainte de măsură.'], record: 'Riscurile observate, persoanele prezente, nevoile medicale și temeiul oricărei măsuri intruzive.', next: 'Organizarea comunicării și protejarea persoanelor.' },
        { title: '3. Contact, comunicare și protecție', objective: 'Permite comunicarea în condiții de siguranță și fără intimidare.', actions: ['Desemnează responsabilul de comunicare cu persoanele implicate și responsabilul pentru protecția persoanelor vulnerabile, în funcție de echipaj.', 'Evită expunerea victimei la presiuni sau la divulgarea inutilă a relatării în fața persoanei indicate ca agresor.', 'Explică pe înțelesul persoanei măsurile care pot fi luate, drepturile și opțiunile de sprijin, în limitele atribuțiilor.', 'Nu promite emiterea unui ordin sau un rezultat pe care echipajul nu îl poate garanta.'], record: 'Persoanele cu care s-a discutat, informările făcute și nevoile de protecție identificate.', next: 'Evaluarea formală și verificarea condițiilor legale.' },
        { title: '4. Evaluarea riscului și verificarea condițiilor', objective: 'Aplică instrumentul și criteriile legale în forma lor actuală.', actions: ['Completează instrumentul oficial de evaluare a riscului potrivit instrucțiunilor în vigoare și consemnează răspunsurile fără a le interpreta selectiv.', 'Verifică istoricul relevant, amenințările, repetitivitatea, accesul la arme și prezența minorilor, în limitele legii și ale bazelor disponibile.', 'Separă faptele constatate de declarații și informații neverificate.', 'Dacă există indicii de infracțiune, informează structura competentă și urmează dispozițiile organului judiciar.'], record: 'Formularul de evaluare, sursele informațiilor și justificarea concluziilor.', next: 'Alegerea măsurilor legale și a serviciilor de sprijin.' },
        { title: '5. Măsuri legale și sprijin', objective: 'Alege doar măsurile pentru care sunt îndeplinite condițiile legale.', actions: ['Verifică separat condițiile pentru ordinul de protecție provizoriu și competența de emitere; nu îl trata ca automat la orice sesizare.', 'Dacă măsura este legal justificată, aplică formularul, informările, comunicările și transmiterea către autoritățile competente potrivit formei actuale a legii.', 'Analizează nevoia de sprijin medical, social, DGASPC sau servicii specializate, inclusiv pentru copii.', 'Dacă nu sunt îndeplinite condițiile unei măsuri, consemnează evaluarea și explică opțiunile/pașii legali alternativi.'], record: 'Măsurile dispuse sau refuzate, temeiul, persoana competentă, comunicările și instituțiile sesizate.', next: 'Documentarea și transferul responsabilităților.' },
        { title: '6. Documentare și sesizări', objective: 'Asigură o evidență completă și transmiterea către destinatarii competenți.', actions: ['Consemnează cronologic intervenția, declarațiile în forma permisă, constatările directe, leziunile observate și măsurile luate.', 'Păstrează înregistrările și documentele potrivit regulilor de acces, integritate și retenție ale instituției.', 'Informează superiorul și sesizează structurile competente potrivit procedurii și gravității.', 'Transmite documentele privind ordinul și evaluarea riscului în termenele și către destinatarii prevăzuți de forma legală aplicabilă.'], record: 'Raport, formular de risc, documente privind măsurile, confirmări de transmitere și evidența probelor.', next: 'Predare și verificarea măsurilor de protecție.' },
        { title: '7. Predare și urmărire', objective: 'Nu lăsa victima sau măsurile dispuse fără responsabil clar.', actions: ['Predă cazul către structura/autoritatea competentă și obține confirmarea transmiterii documentelor.', 'Verifică dacă persoanele au primit informațiile și contactele de sprijin care trebuie comunicate.', 'Consemnează măsurile care necesită urmărire și structura responsabilă de continuare.', 'Orice încălcare ulterioară a măsurilor se tratează ca o nouă sesizare, cu verificarea temeiului și a condițiilor legale actuale.'], record: 'Destinatarul predării, confirmări, măsuri în curs și responsabilul de follow-up.', next: 'Închiderea intervenției și urmărirea instituțională.' }
      ],
      closingChecks: ['Evaluarea riscului este completată conform instrumentului actual.', 'Copiii și persoanele vulnerabile au fost evaluate pentru nevoi de protecție.', 'Măsurile au temei, autoritate competentă și comunicări documentate.', 'Superiorul și instituțiile competente au fost informate, după caz.', 'Există confirmare de predare și responsabil pentru măsurile ulterioare.'],
      guardrails: 'Pragurile, formularele, termenele și destinatarii trebuie reverificați în legislația și metodologia în vigoare înainte de marcarea procedurii ca verificată integral.'
    },
    {
      id: 'proc-flagrant',
      relatedActIds: ['cp'],
      relatedGuideIds: ['ch-flagrant-probe'],
      relatedChecklistIds: ['chk-flagrant'],
      icon: '🚨',
      category: 'penal',
      branch: ['op', 'rutiera', 'igpf', 'igjr'],
      title: 'Posibilă infracțiune flagrantă — constatare, conservare și sesizare',
      summary: 'Gestionarea inițială a unei situații observate direct sau imediat după faptă, cu protejarea persoanelor, conservarea informațiilor și predarea către organul competent.',
      legalRef: 'Codul de procedură penală · Codul penal · legile speciale aplicabile faptei',
      reviewStatus: 'draft',
      lastVerifiedAt: null,
      sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/310737'],
      scope: 'Nu orice suspiciune este flagrant și nu orice persoană prezentă este autor. Încadrarea și măsurile procesuale depind de condițiile legale și de competență.',
      roles: 'Conducătorul intervenției desemnează polițistul de contact/comunicare, polițistul responsabil de protecția persoanelor/zonei și legătura cu dispeceratul/superiorul. Rolurile sunt funcționale, nu instrucțiuni de poziționare tactică.',
      stages: [
        { title: '1. Observarea și clarificarea situației', objective: 'Stabilește ce a fost perceput direct și ce informații provin din alte surse.', actions: ['Notează momentul, locul și împrejurările observate nemijlocit.', 'Distinge între fapt observat, relatare, indiciu și presupunere.', 'Solicită sprijin și comunică situația prin canalele instituționale.'], record: 'Cronologia observațiilor și sursa fiecărei informații.', next: 'Evaluarea riscurilor și protejarea persoanelor.' },
        { title: '2. Siguranța și asistența', objective: 'Prioritizează viața și evită agravarea situației.', actions: ['Evaluează riscurile imediate și solicită sprijin medical/specializat când este necesar.', 'Aplică numai măsurile de siguranță permise de lege și de instruirea profesională.', 'Informează superiorul și dispeceratul despre evoluție și resursele necesare.'], record: 'Riscuri, măsuri, solicitări și comunicări.', next: 'Conservarea situației și identificarea persoanelor.' },
        { title: '3. Protejarea locului și a informațiilor', objective: 'Previne pierderea sau alterarea urmelor până la sosirea personalului competent.', actions: ['Limitează accesul neautorizat în măsura legală și necesară.', 'Nu manipula, deschide, gusta, mirosi sau transporta obiecte/substanțe necunoscute.', 'Nu muta obiecte decât dacă este necesar pentru salvarea unei persoane ori înlăturarea unui pericol imediat; documentează motivul.', 'Solicită personal specializat pentru examinare, ridicare, ambalare și sigilare.'], record: 'Starea inițială, accesul, modificările inevitabile și persoanele care au intervenit.', next: 'Identificarea și documentarea persoanelor.' },
        { title: '4. Identificare și drepturi', objective: 'Asigură identificarea și respectarea garanțiilor legale.', actions: ['Identifică persoanele și martorii în limitele competenței.', 'Orice măsură asupra libertății, persoanei, bagajelor, vehiculului sau spațiilor necesită temei legal distinct și respectarea condițiilor sale.', 'Informează persoana despre drepturile care devin aplicabile în situația concretă; nu efectua acte de urmărire penală în afara competenței.', 'Nu utiliza forța sau mijloacele de constrângere decât în condițiile legii, necesității și proporționalității.'], record: 'Identitatea, temeiul fiecărei măsuri, informările și documentele întocmite.', next: 'Sesizarea organului judiciar și conservarea probelor.' },
        { title: '5. Obiecte, urme și probe', objective: 'Asigură integritatea și trasabilitatea probelor.', actions: ['Descrie obiectele numai în măsura în care pot fi observate în siguranță, fără manipulare inutilă.', 'Ridicarea, ambalarea, sigilarea, etichetarea și transportul se realizează potrivit procedurii legale de către personalul competent.', 'Nu improviza ambalaje sau metode de conservare pentru substanțe, arme ori obiecte periculoase.', 'Consemnează cine a preluat fiecare bun și la ce oră.'], record: 'Descriere, fotografii permise, numere de sigiliu, documente și lanțul de predare.', next: 'Informarea organului de urmărire penală.' },
        { title: '6. Sesizare și coordonare judiciară', objective: 'Transferă rapid informațiile către autoritatea competentă.', actions: ['Informează organul de urmărire penală/procurorul potrivit competenței și procedurii instituționale.', 'Păstrează separat relatarea spontană și constatările proprii; actele procesuale se efectuează numai de organele abilitate.', 'Respectă dispozițiile legale privind drepturile persoanelor și conservarea înregistrărilor.'], record: 'Ora sesizării, destinatarul, dispozițiile primite și documentele transmise.', next: 'Predarea persoanelor, bunurilor și documentelor.' },
        { title: '7. Predare și închidere', objective: 'Încheie intervenția cu trasabilitate completă.', actions: ['Predă persoanele, bunurile, probele și documentele către autoritatea competentă, după caz, cu confirmare.', 'Consemnează orice bun care nu a putut fi predat și măsurile de protejare temporară permise.', 'Completează raportul cronologic și verifică dacă toate solicitările superiorului/organului judiciar au primit răspuns.'], record: 'Destinatar, oră, document de predare și responsabilități rămase.', next: 'Urmărirea dispozițiilor și completarea dosarului.' }
      ],
      closingChecks: ['Faptele observate sunt separate de presupuneri.', 'Măsurile intruzive au temei și documentare distinctă.', 'Urmele/obiectele nu au fost manipulate nejustificat.', 'Organul competent a fost informat.', 'Predarea persoanelor, bunurilor și documentelor este trasabilă.'],
      guardrails: 'Procedură-cadru în schiță. Nu oferă tehnici de imobilizare, încătușare, pătrundere, poziționare sau control tactic al spațiilor.'
    },
    {
      id: 'proc-suspicious-object',
      icon: '⚠️',
      category: 'special',
      branch: ['op', 'igpf', 'igjr', 'igsu', 'general'],
      title: 'Descoperirea unui obiect sau material suspect/periculos',
      summary: 'De la raportarea descoperirii până la izolarea prudentă, solicitarea specialiștilor, evidența persoanelor și predarea în siguranță.',
      legalRef: 'Legislația specială aplicabilă obiectului · procedurile instituționale pentru materiale periculoase',
      reviewStatus: 'draft',
      lastVerifiedAt: null,
      sourceUrls: [],
      scope: 'Se aplică atunci când natura obiectului/materialului nu este cunoscută sau există indicii de pericol. Nu încerca identificarea prin atingere, deschidere, mirosire ori testare.',
      roles: 'Conducătorul intervenției stabilește responsabilul de contact cu dispeceratul, responsabilul de protecția persoanelor și legătura cu echipele specializate. Nu se descriu distanțe, formații sau metode tactice de apropiere.',
      stages: [
        { title: '1. Raportarea descoperirii', objective: 'Transmite informații utile fără manipularea obiectului.', actions: ['Notează cine a semnalat, ora, locul și descrierea vizuală de la distanță.', 'Întreabă dacă obiectul a fost atins, mutat, deschis sau dacă există persoane expuse.', 'Anunță dispeceratul și solicită structura specializată corespunzătoare tipului de risc.'], record: 'Sursa sesizării, descrierea vizuală, istoricul manipulării și apelurile.', next: 'Protejarea persoanelor și a zonei.' },
        { title: '2. Protejarea persoanelor', objective: 'Împiedică expunerea suplimentară și solicită ajutor specializat.', actions: ['Nu atinge, nu muta, nu deschide, nu gusta și nu mirosi obiectul/materialul.', 'Împiedică accesul neautorizat numai în limitele legale și potrivit indicațiilor autorității competente.', 'Solicită sprijin medical dacă există persoane expuse sau simptomatice.', 'Urmează instrucțiunile dispeceratului și ale echipei specializate.'], record: 'Persoane expuse, măsuri de protecție, resurse solicitate și indicații primite.', next: 'Preluarea de către specialiști.' },
        { title: '3. Coordonarea cu structurile specializate', objective: 'Transferă evaluarea tehnică către personalul calificat.', actions: ['Comunică descrierea, locul, accesul cunoscut și orice manipulare anterioară.', 'Nu formula o identificare certă a obiectului doar după aspect.', 'Nu efectua teste, neutralizare, transport sau ambalare.', 'Păstrează o evidență a instrucțiunilor primite și a persoanei/structurii care preia.'], record: 'Structura solicitată, persoana de contact, ora și indicațiile primite.', next: 'Documentarea și predarea.' },
        { title: '4. Documentare și martori', objective: 'Păstrează informațiile despre descoperire și expunere.', actions: ['Identifică persoana care a descoperit obiectul și martorii, în limitele competenței.', 'Consemnează cine a atins sau mutat obiectul și în ce împrejurări.', 'Păstrează înregistrările și imaginile existente potrivit regulilor instituției; nu te apropia pentru a obține imagini suplimentare.', 'Nu publica imagini sau date despre incident pe canale neautorizate.'], record: 'Declarații/informații, cronologie, imagini existente și traseul comunicărilor.', next: 'Predare către structura competentă și închidere.' },
        { title: '5. Predare și urmărire', objective: 'Încheie intervenția numai după confirmarea preluării și clarificarea măsurilor rămase.', actions: ['Predă locul și informațiile echipei specializate, fără a manipula obiectul.', 'Consemnează cine a preluat responsabilitatea și ce instrucțiuni au fost comunicate.', 'Verifică dacă sunt necesare informări suplimentare către superior, autorități sau persoane afectate.', 'Închide raportarea după confirmarea preluării și completarea documentelor.'], record: 'Confirmarea preluării, destinatarul, ora și măsurile ulterioare.', next: 'Închiderea evidențelor.' }
      ],
      closingChecks: ['Obiectul/materialul nu a fost manipulat de personal neautorizat.', 'Dispeceratul și structura specializată au fost informate.', 'Persoanele expuse au fost identificate și sprijinite.', 'Predarea și instrucțiunile primite sunt consemnate.'],
      guardrails: 'Nu include identificare tehnică, neutralizare, distanțe de siguranță sau metode de intervenție specializată. Acestea aparțin exclusiv echipelor competente.'
    },
    {
      id: 'proc-transport-lemnos',
      relatedActIds: ['l171', 'l331'],
      relatedGuideIds: ['ch-silvic-sumal', 'ch-pv-og2-complet'],
      relatedChecklistIds: ['chk-silvic-sumal'],
      relatedPvModel: 'silvic',
      icon: '🌲',
      category: 'silvic',
      branch: ['op', 'rutiera', 'igjr', 'igpf', 'general'],
      title: 'Controlul transportului de materiale lemnoase — de la oprire și SUMAL 2.0 la custodie și anexe',
      summary: 'Flux complet pentru verificarea unui transport de materiale lemnoase: competență, documente și SUMAL 2.0, cubaj, pragul contravențional vs penal (5,01 mc), stabilirea răspunderii/proprietarului, custodie și întocmirea separată a Anexelor 1, 2 și 3 (Legea 171/2010).',
      legalRef: 'Legea nr. 171/2010 (formă consolidată 293248, art. 19, 27, 42, Anexele 1–3) · Legea nr. 331/2024 (art. 108, 151–152) · OUG nr. 63/2025 · HG nr. 497/2020',
      reviewStatus: 'partial',
      lastVerifiedAt: '2026-12-11',
      sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248', 'https://legislatie.just.ro/Public/DetaliiDocument/312599'],
      scope: 'Se aplică la verificarea transportului rutier de materiale lemnoase de către structurile cu atribuții de control. Separă strict regimul contravențional (0,1–5,00 mc fără document/proveniență) de cel penal (de la 5,01 mc, diferență ≥20% și ≥5,01 mc, ori transport repetat).',
      roles: 'Agentul constatator coordonează verificarea legală și documentarea, solicită sprijinul personalului silvic competent pentru inventariere/cubaj tehnic și ține legătura cu dispeceratul/ocolul silvic pentru preluarea în custodie.',
      stages: [
        { title: '1. Verificarea competenței și oprirea în siguranță', objective: 'Confirmă temeiul legal al controlului și asigură oprirea vehiculului fără riscuri.', actions: ['Verifică competența materială și teritorială de control conform Legii nr. 171/2010 art. 24 și procedurii structurii.', 'Oprește ansamblul rutier într-un loc sigur, comunică calitatea și motivul controlului.', 'Identifică conducătorul auto, operatorul de transport și datele vehiculului (cap tractor + remorcă/semiremorcă).'], documents: ['CI/permis conducător', 'Certificat înmatriculare ansamblu', 'Documente transport'], record: 'Ora, locul exact (drum, km/localitate), identitatea conducătorului și numerele de înmatriculare.', next: 'Solicitarea documentelor și verificarea în SUMAL 2.0.' },
        { title: '2. Verificarea documentelor și a datelor SUMAL 2.0', objective: 'Confirmă existența, valabilitatea și corespondența avizului de însoțire.', actions: ['Solicită avizul de însoțire (cod SUMAL 2.0) și documentele de transport/identitate.', 'Verifică în SUMAL 2.0 / Inspectorul Pădurii: starea avizului, emitentul, vehiculul, originea, destinația, data/ora, speciile, sortimentele și volumul.', 'Consemnează fidel ce afișează sistemul; nu aplica norme neadoptate (SUMAL 3.0 rămâne proiect în consultare până la intrarea în vigoare).'], documents: ['Aviz însoțire SUMAL 2.0', 'Captură/log verificare SUMAL'], alternatives: 'Dacă avizul corespunde integral cu încărcătura și nu există abateri → consemnezi verificarea și permiți continuarea deplasării.', record: 'Codul avizului SUMAL 2.0, ora interogării și neconcordanțele exacte identificate.', next: 'Confruntarea faptică a încărcăturii și cubajul tehnic.' },
        { title: '3. Constatări faptice, cubaj și toleranțe', objective: 'Stabilește volumul, speciile și sortimentele reale prin determinare verificabilă.', actions: ['Compară încărcătura cu datele din aviz (specie, sortiment, volum, dimensiuni).', 'Dacă există suspiciuni de surplus sau lipsă de proveniență, solicită personal silvic / specialist competent pentru inventariere și cubaj tehnic.', 'Separă clar lipsa totală a avizului, lipsa provenienței legale și diferența cantitativă peste toleranțele legale.'], documents: ['Fișă inventariere / cubaj tehnic', 'Planșă foto/documentare'], record: 'Proces-verbal/fișă de inventariere/cubaj, metoda aplicată, speciile, volumul exact (m³) și persoanele participante.', next: 'Încadrarea juridică: contravenție vs infracțiune.' },
        { title: '4. Încadrare juridică (contravenție vs infracțiune)', objective: 'Aplică pragurile legale actuale fără a confunda regimul contravențional cu cel penal.', actions: ['Pentru transport fără aviz ori fără proveniență legală: 0,1–5,00 mc se analizează în regim contravențional (art. 19 alin. 2 Legea nr. 171/2010); de la 5,01 mc intră pragul de infracțiune (art. 151 alin. 2 Legea nr. 331/2024).', 'Pentru diferențe între aviz și încărcătură: verifică cumulativ pragul de minimum 20% și minimum 5,01 mc (art. 151 alin. 3), precum și transportul repetat de cel puțin două ori în termenul legal (art. 151 alin. 4, OUG 63/2025).', 'Dacă sunt întrunite elementele infracțiunii, NU întocmești PV contravențional: treci imediat la procedura penală și sesizarea organelor competente!'], alternatives: '≥ 5,01 mc fără proveniență sau diferență ≥20% și ≥5,01 mc sau repetat → DOSAR PENAL (art. 151 L. 331/2024 + confiscare obligatorie vehicul alin. 5). Sub prag → regim contravențional L. 171/2010.', record: 'Temeiul exact reținut (contravențional sau penal), calculul pragului și justificarea încadrării.', next: 'Stabilirea răspunderii, bunurilor și proprietarului.' },
        { title: '5. Persoana răspunzătoare, proprietarul și clasificarea bunurilor (6.1 vs 6.2)', objective: 'Identifică distinct contravenientul, persoana de la care se rețin bunurile și proprietarul.', actions: ['În regim contravențional, stabilește persoana răspunzătoare conform art. 19 alin. (10) (nu sancționa automat conducătorul auto fără verificarea calității).', 'Identifică obligatoriu proprietarul materialelor lemnoase (art. 19 alin. 10¹) și separă-l de persoana de la care sunt reținute bunurile.', 'Pentru reținere/confiscare, clasifică manual fiecare bun în Anexa nr. 3: pct. 6.1 (bunuri dobândite prin săvârșirea faptei) sau pct. 6.2 (bunuri folosite la săvârșirea faptei) — măsura asupra mijlocului de transport se verifică strict pe temeiul aplicabil.'], documents: ['Date identificare PF/PJ (ANAF/ONRC)', 'Inventar separat 6.1 / 6.2'], record: 'Datele contravenientului, persoanei de la care se rețin bunurile, proprietarului și lista bunurilor clasificate 6.1 / 6.2.', next: 'Predarea în custodie și stabilirea termenului de probare.' },
        { title: '6. Predarea în custodie și termenul de probare (max. 3 zile)', objective: 'Asigură trasabilitatea bunurilor reținute/confiscate până la soluționare.', actions: ['Predă materialele lemnoase reținute/confiscate în natură în custodia ocolului silvic cel mai apropiat (art. 152 alin. 1 Legea nr. 331/2024) și consemnează locul exact al depozitării.', 'Dacă bunurile se rețin în vederea stabilirii provenienței, fixează data-limită de probare: aceasta nu poate fi anterioară datei reținerii și nu poate depăși 3 zile calendaristice.', 'Consemnează distinct condițiile de restituire sau de confiscare finală la expirarea termenului.'], documents: ['Anexa nr. 3 (4 exemplare)', 'Dovadă predare custodie Ocol Silvic'], alternatives: 'Dacă persoana probează proveniența legală în termenul de max. 3 zile → restituire; la expirarea termenului fără probare → confiscare definitivă.', record: 'Custodele (Ocolul Silvic), locul depozitării, data reținerii, data-limită de probare și confirmarea de primire în custodie.', next: 'Întocmirea separată a documentelor (Anexele 1, 2 și 3) și închiderea speței.' },
        { title: '7. Documente rezultate (Anexele 1, 2 și 3) și închiderea speței', objective: 'Emite separat fiecare document legal fără a amesteca formularele sau conturile.', actions: ['Întocmește Anexa nr. 1 — PV principal (3 exemplare, art. 42 alin. 1), fără tabel de inventar inline; consemnează obiecțiunile, despăgubirile, martorul și semnăturile.', 'Întocmește separat Anexa nr. 2 — Înștiințarea de plată, cu conturi distincte pentru amendă și pentru despăgubiri (nu precompleta contul de despăgubiri cu un cont generic!).', 'Întocmește separat Anexa nr. 3 — PV de reținere/custodie/confiscare (4 exemplare), verifică predarea exemplarelor și transmite evidențele către structura competentă / ocolul silvic.'], documents: ['Anexa nr. 1 (PV principal — 3 ex.)', 'Anexa nr. 2 (Înștiințare plată)', 'Anexa nr. 3 (Reținere/custodie — 4 ex.)', 'Anexa nr. 4/5 după caz'], record: 'Seria/nr. Anexa 1, Anexa 2, Anexa 3, confirmările de înmânare/comunicare și urmărirea termenului de probare.', next: 'Urmărirea expirării termenului de probare (restituire/confiscare finală) și arhivarea.' }
      ],
      closingChecks: ['Verificarea SUMAL 2.0 și cubajul tehnic sunt consemnate complet.', 'Pragul de 5,01 mc și criteriile penale (art. 151 L. 331/2024) au fost verificate înainte de încadrarea contravențională.', 'Proprietarul bunurilor (art. 19 alin. 10¹) și persoana de la care s-au reținut bunurile sunt consemnați distinct.', 'În Anexa nr. 2 contul pentru despăgubiri este confirmat separat de contul amenzii.', 'În Anexa nr. 3 fiecare bun este clasificat explicit (6.1 sau 6.2), custodele și locul depozitării sunt trecute, iar termenul de probare nu depășește 3 zile calendaristice.'],
      guardrails: 'Nu presupune automat confiscarea mijlocului de transport la orice contravenție; verifică expres condițiile art. 19 L. 171/2010 și art. 151 alin. (5) L. 331/2024. Facsimilele grafice ale Anexelor 1–3 nu sunt încă verificate 1:1 pentru tipărire oficială.'
    },
    {
      id: 'proc-control-rutier-alcool',
      relatedActIds: ['oug195', 'l132', 'cp'],
      relatedGuideIds: ['ch-rutier-praguri', 'ch-pv-og2-complet'],
      relatedChecklistIds: ['chk-rutier-oprire', 'chk-rutier-alcool'],
      relatedPvModel: 'rutiera',
      icon: '🚔',
      category: 'rutier',
      branch: ['rutiera', 'op'],
      title: 'Control rutier cu testare alcool / substanțe psihoactive — de la oprire la PV sau sesizare penală',
      summary: 'Gestionarea integrală a opririi în trafic cu testare etilotest/drugtest: verificare documente și baze, metrologie, diferențierea pragului 0,40 mg/l, dreptul la probe biologice (art. 88 alin. 3), interdicția avertismentului la suspendare (OUG 7/2026), măsuri tehnico-administrative și documente finale (Ordin MAI 125/2018 Anexa 1 sau dosar penal).',
      legalRef: 'OUG nr. 195/2002 (modif. OUG nr. 7/2026 & HG nr. 530/2026 — art. 88, 95 alin. 1^1, 102, 111, 118) · HG nr. 146/2026 (1 pct = 216,25 lei) · Ordinul MAI nr. 125/2018 · Codul Penal art. 336–337',
      reviewStatus: 'partial',
      lastVerifiedAt: '2026-12-12',
      sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/74028', 'https://legislatie.just.ro/Public/DetaliiDocument/207918'],
      scope: 'Se aplică în controlul rutier direct (Anexa 1). Pentru fapte constatate exclusiv prin mijloace tehnice fără oprire se folosește structura distinctă din Anexa 2 a Ordinului MAI nr. 125/2018.',
      roles: 'Polițistul rutier/de ordine publică cu competență rutieră conduce verificarea, asigură integritatea testării metrologice, documentează rezultatul și coordonează conducerea la unitatea medicală când legea o impune.',
      stages: [
        { title: '1. Oprirea în siguranță și declinarea calității', objective: 'Stabilizează perimetrul rutier și inițiază interacțiunea legală.', actions: ['Selectează un loc sigur pentru oprire și semnalizează regulamentar autospeciala.', 'Declină calitatea, unitatea și motivul opririi conform procedurii.', 'Observă starea conducătorului auto și eventualii factori de risc imediat din trafic.'], record: 'Locul (drum/stradă/km), sensul de deplasare, ora și identitatea preliminară.', next: 'Verificarea documentelor și a bazelor de date.' },
        { title: '2. Verificarea documentelor, RCA/ITP și stării permisului', objective: 'Confirmă dreptul de a conduce și situația legală a vehiculului.', actions: ['Verifică actul de identitate, permisul de conducere (categorii, valabilitate), certificatul de înmatriculare (ITP) și asigurarea RCA (AIDA/BAAR).', 'Verifică în bazele operative dacă permisul este suspendat/anulat (posibilă infracțiune art. 335 CP, inclusiv suspendarea automată pentru neplata amenzilor rutiere în 90 zile introdusă prin OUG 7/2026) ori dacă vehiculul este radiat/furat.', 'Verifică situația conducătorilor nerezidenți (CIF/identificare fiscală și documente de ședere, după caz).'], documents: ['CI/Pașaport', 'Permis conducere', 'Certificat înmatriculare + RCA'], alternatives: 'Permis suspendat/anulat sau lipsă permis → sesizare penală art. 335 CP (nu PV contravențional pentru conducere fără permis).', record: 'Datele conducătorului, vehiculului, proprietarului, asigurătorului RCA și rezultatul verificărilor.', next: 'Pregătirea și efectuarea testării cu mijloc tehnic.' },
        { title: '3. Testarea cu etilotest / drugtest verificat metrologic', objective: 'Obține o determinare validă și verificabilă probator.', actions: ['Verifică valabilitatea verificării metrologice (BVM) a aparatului și desigilează muștiucul de unică folosință în fața conducătorului auto.', 'Dacă conducătorul invocă ingestie recentă (apă de gură, alimente, fumat), respectă intervalul de așteptare prevăzut de instrucțiunile aparatului.', 'Păstrează bonul imprimat și consemnează seria aparatului, BVM, ora și valoarea exactă.'], documents: ['Bon aparat etilotest/drugtest', 'Serie BVM'], record: 'Tipul și seria aparatului, seria BVM, ora testării, numărul bonului și valoarea înregistrată.', next: 'Decizia pe pragul legal: contravenție vs probe biologice / infracțiune.' },
        { title: '4. Evaluarea pragului legal și dreptul la mostre biologice', objective: 'Separă riguros contravenția de infracțiune și respectă art. 88 OUG 195/2002.', actions: ['0,01–0,40 mg/l alcool pur în aerul expirat: regim contravențional (art. 102 alin. 3 lit. a — 9–20 pct = 1.946,25–4.325 lei; AVERTISMENT INTERZIS cf. art. 95 alin. 1^1 OUG 7/2026!), DAR informează șoferul despre dreptul de a solicita recoltarea de mostre biologice (art. 88 alin. 3); dacă solicită, îl conduci la unitatea medicală.', 'Peste 0,40 mg/l alcool pur în aerul expirat sau rezultat pozitiv la substanțe psihoactive: NU întocmești PV contravențional — conduci obligatoriu la unitatea medicală pentru recoltare mostre biologice (posibilă infracțiune art. 336 CP).', 'Refuzul testării impune conducerea la unitatea medicală; refuzul prelevării mostrelor biologice constituie infracțiunea art. 337 CP.'], alternatives: '0,00 mg/l → continuare drum · 0,01–0,40 mg/l → PV Anexa 1 (doar amendă, fără avertisment! sau recoltare la cerere art. 88 alin. 3) · >0,40 mg/l / DrugTest+ / Refuz → unitate medicală & dosar penal art. 336/337 CP.', record: 'Opțiunea conducătorului privind probele biologice, ora deplasării la unitatea medicală și trusa/sigiliul folosit.', next: 'Stabilirea încadrării și a măsurilor tehnico-administrative.' },
        { title: '5. Măsuri tehnico-administrative și dovada înlocuitoare', objective: 'Aplică corect reținerea documentelor și regimul dreptului de circulație.', actions: ['Reține permisul de conducere (și certificatul/plăcuțele dacă se constată lipsă ITP/RCA sau alte motive art. 112).', 'Pentru conducere sub influența alcoolului sau refuz/suspiciune art. 336–337 CP, eliberează ÎNTOTDEAUNA dovadă înlocuitoare FĂRĂ drept de circulație (art. 111 alin. 3)!', 'Atenție OUG 7/2026 (art. 95 alin. 1^1 OUG 195/2002): pentru orice contravenție sancționată și cu suspendarea exercitării dreptului de a conduce, sancțiunea AVERTISMENTULUI este INTERZISĂ (se aplică obligatoriu amendă)!'], documents: ['Dovadă înlocuitoare (FĂRĂ drept de circulație)'], record: 'Documentele reținute, seria/nr. dovezii înlocuitoare și mențiunea FĂRĂ drept de circulație.', next: 'Întocmirea actului final (Anexa 1 Ord. MAI 125/2018 sau dosar penal).' },
        { title: '6. Întocmirea documentelor și informarea privind calea de atac / neplata în 90 zile', objective: 'Finalizează documentația fără vicii de nulitate absolută.', actions: ['În regim contravențional (când nu se recoltează probe biologice): completează datele pentru Anexa nr. 1 Ordin MAI 125/2018, inclusiv tabelul sancțiunilor (1 pct = 216,25 lei cf. HG 146/2026), obiecțiunile și semnăturile/martorul/înregistrarea audio-video (art. 19 alin. 4 OG 2/2001).', 'Informează conducătorul despre: plata ½ din minim în 15 zile, efectele neplății în 90 de zile de la scadență (suspendare automată a permisului, 1 zi / 50 lei, OUG 7/2026) și plângerea contravențională în 15 zile la judecătoria locului faptei SAU a domiciliului/sediului (art. 118 alin. 1 OUG 195/2002).', 'În regim penal: întocmește actele de constatare, atașează bonul și procesul-verbal de recoltare și informează unitatea de parchet competentă.'], documents: ['PV Ordin MAI 125/2018 Anexa 1 (sau acte constatare penală)', 'PV recoltare mostre biologice'], record: 'Seria/nr. PV sau numărul lucrării penale, obiecțiunile și confirmarea înmânării/comunicării.', next: 'Predarea documentelor reținute și închiderea turei.' },
        { title: '7. Predarea documentelor, implementare și închidere', objective: 'Asigură implementarea corectă a măsurilor și trasabilitatea probelor.', actions: ['Predă permisul/documentele reținute, bonul aparatului și originalul actelor la serviciul rutier conform procedurii.', 'Verifică dacă vehiculul rămâne în siguranță / preluat de o persoană autorizată cu permis valabil.', 'Înregistrează evenimentul în evidențele unității (și, opțional, anonimizat în jurnalul local de activitate).'], record: 'Confirmarea predării documentelor reținute, a probelor și ora închiderii intervenției.', next: 'Urmărirea rezultatului IML (dacă s-au prelevat probe) sau implementarea sancțiunii.' }
      ],
      closingChecks: ['Verificarea metrologică (BVM) și bonul aparatului sunt consemnate.', 'Pragul de 0,40 mg/l și dreptul la probe biologice (art. 88 alin. 3) au fost respectate.', 'Pentru contravenția cu suspendare permis NU s-a aplicat avertisment (interzis cf. art. 95 alin. 1^1 OUG 7/2026).', 'Dovada înlocuitoare pentru alcool este emisă FĂRĂ drept de circulație (art. 111 alin. 3).', 'Nu s-a întocmit PV contravențional pentru fapta cu încadrare penală.', 'Documentele reținute au fost predate trasabil către serviciul rutier.'],
      guardrails: 'Nu înlocui verificarea în bazele operative oficiale cu estimări. Facsimilul grafic 1:1 al Anexelor 1 și 2 din Ordinul MAI nr. 125/2018 rămâne neintegrat pentru tipărire oficială.'
    },
    {
      id: 'proc-competitie-sportiva',
      relatedActIds: ['l4', 'l126', 'l61'],
      relatedGuideIds: ['ch-jandarmerie-stadioane', 'ch-arme-explozivi'],
      relatedChecklistIds: ['chk-stadion-igjr'],
      relatedPvModel: 'igjr',
      icon: '⚔️',
      category: 'op',
      branch: ['igjr', 'op'],
      title: 'Intervenție la competiție sportivă (Legea 4/2008) — de la constatare la interdicție și termen 48h',
      summary: 'Flux cap-coadă pentru abaterile în arenele sportive: verificare competență și imaginile video, delimitarea contravenției (Legea 4/2008) de infracțiune (Legea 126/1995 / CP), interdicția de acces și termenul special de 48 de ore.',
      legalRef: 'Legea nr. 4/2008 (formă consolidată 311788) · Legea nr. 550/2004 · Legea nr. 126/1995 art. 37 · Legea nr. 60/1991',
      reviewStatus: 'partial',
      lastVerifiedAt: '2026-12-11',
      sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/311788'],
      scope: 'Se aplică la prevenirea și combaterea violenței cu ocazia competițiilor și jocurilor sportive. Nu include tactici de dispersare; acestea aparțin instruirii și dispozițiilor de misiune.',
      roles: 'Șeful de dispozitiv coordonează identificarea, documentarea video, evacuarea din arenă și legătura cu punctul de comandă și organele de cercetare penală când apar fapte penale.',
      stages: [
        { title: '1. Constatarea faptei și conservarea imaginilor', objective: 'Documentează clar conduita în arenă fără confuzii de identitate.', actions: ['Notează competiția, stadionul/sala, sectorul/tribuna, ora exactă și acțiunea concretă observată.', 'Solicită păstrarea înregistrărilor de pe camerele arenei / camerei operative pentru corelarea persoanei.', 'Anunță punctul de comandă despre evoluție și sprijinul necesar.'], record: 'Evenimentul, sectorul, ora, descrierea faptei și referința înregistrării video.', next: 'Extracția în siguranță și stabilirea identității.' },
        { title: '2. Identificarea persoanei și verificarea obiectelor', objective: 'Stabilește identitatea și delimitează obiectele interzise.', actions: ['Legitimează persoana conform competenței și consemnează eventualii martori și agenți implicați.', 'Dacă există suspiciuni privind obiecte interzise sau pirotehnice, efectuează verificările strict în limitele legii și documentează obiectele identificate.', 'Asigură asistență medicală dacă există persoane rănite.'], record: 'Datele persoanei, martorilor și inventarul obiectelor identificate.', next: 'Delimitarea contravenției (Legea 4/2008) de infracțiune.' },
        { title: '3. Delimitare contravenție vs infracțiune', objective: 'Evită sancționarea contravențională a faptelor penale.', actions: ['Verifică dacă fapta constituie contravenție conform Legii nr. 4/2008 (acces în ebrietate, introducere alcool/obiecte interzise, aruncare obiecte, pătrundere pe suprafața de joc).', 'Dacă sunt implicate articole pirotehnice fără drept (cat. F2–F4/P1/T1 — art. 37 Legea nr. 126/1995), violențe/loviri, ultraj ori port obiecte periculoase (art. 372 CP), NU întocmești PV contravențional pentru acea faptă, ci sesizezi organele penale.', 'Distinge între contravenient major și minor (14–18 ani: limite amendă reduse la ½).'], alternatives: 'Articole pirotehnice F2–F4/P1/T1 sau arme albe/loviri → sesizare penală (art. 37 L. 126/1995 / art. 372 CP). Contravenție stadion → PV Legea 4/2008 (termen 48h).', record: 'Încadrarea exactă și temeiul legal (contravențional sau penal).', next: 'Stabilirea sancțiunii principale și a interdicției de acces.' },
        { title: '4. Sancțiunea principală, interdicția de acces și termenul de 48 de ore', objective: 'Aplică corect sancțiunea complementară și termenul special de plată.', actions: ['Consemnează exact sancțiunea complementară de interzicere a accesului la competițiile sportive (durata: 6 luni–1 an sau 1–3 ani, și tipul competiției, potrivit art. 22 L. 4/2008).', 'Aplică termenul special de plată de 48 de ore pentru ½ din minimul amenzii (derogare Legea nr. 4/2008 — NU termenul general de 15 zile!).', 'Dacă se ridică/confiscă bunuri, întocmește dovada/procesul-verbal corespunzător.'], documents: ['PV Jandarmerie (cu interdicție acces și mențiune 48h)', 'Dovadă confiscare bunuri (după caz)'], record: 'Cuantumul amenzii, ½ în 48 de ore, durata și tipul interdicției de acces, bunurile confiscate.', next: 'Înmânarea/comunicarea și obiecțiunile.' },
        { title: '5. Consemnarea obiecțiunilor și comunicarea', objective: 'Respectă garanțiile OG 2/2001 și ale legii speciale.', actions: ['Consemnează obiecțiunile contravenientului; în caz de refuz de semnare aplică art. 19 OG 2/2001 (martor civil sau înregistrare audio-video alin. 4 / motiv obiectiv).', 'Informează persoana despre termenul special de 48 de ore pentru plata redusă și calea de atac în 15 zile.', 'Înmânează copia PV și înștiințarea de plată (sau pregătește comunicarea legală).'], record: 'Obiecțiunile, semnăturile / martorul / dovada audio-video și modul comunicării.', next: 'Implementarea interdicției și raportarea de misiune.' },
        { title: '6. Implementare în evidențe și închiderea misiunii', objective: 'Asigură implementarea interdicției de acces și predarea probelor.', actions: ['Transmite PV-ul, înregistrările video și datele interdicției către structura responsabilă cu implementarea în evidența națională.', 'Predă eventualele bunuri confiscate sau dosare penale pe bază de dovadă.', 'Completează raportul de misiune și verifică închiderea tuturor sesizărilor.'], record: 'Confirmarea transmiterii către evidențe, predarea probelor și raportul final.', next: 'Arhivarea și urmărirea implementării interdicției.' }
      ],
      closingChecks: ['Înregistrările video ale arenei au fost solicitate și corelate cu fapta.', 'Faptele pirotehnice/violente de natură penală au fost separate de contravenții.', 'Durata și tipul interdicției de acces la competiții sportive sunt consemnate explicit.', 'Termenul special de plată de 48 de ore (Legea 4/2008) este menționat corect (nu 15 zile).', 'Actele au fost transmise pentru implementarea interdicției.'],
      guardrails: 'Nu conține proceduri tactice de dispersare sau folosire a forței; respectă strict somațiile legale și instruirea instituțională.'
    },
    {
      id: 'proc-conducere-sediu',
      relatedActIds: ['l61', 'og2'],
      relatedGuideIds: ['ch-legitimare-forta', 'ch-bodycam-gdpr'],
      relatedChecklistIds: ['chk-legitimare-sediu'],
      relatedPvModel: 'op',
      icon: '🛡️',
      category: 'op',
      branch: ['op'],
      title: 'Legitimare, control corporal/bagaj/vehicul și conducere la sediul poliției (Legea 218/2002)',
      summary: 'Parcursul legal cap-coadă pentru polițiștii Poliției Române: temeiul legitimării (art. 32^2), limitele controlului (art. 32^3), condițiile conducerii la sediu (art. 32^4), drepturile persoanei (art. 32^6) și procesul-verbal cu copie (art. 32^8).',
      legalRef: 'Legea nr. 218/2002 republicată (art. 32^1–32^13) · Legea nr. 61/1991 art. 2 pct. 31 · Legea nr. 363/2018',
      reviewStatus: 'in-review',
      lastVerifiedAt: '2026-12-11',
      sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocumentAfis/218282'],
      scope: 'Se aplică exclusiv personalului Poliției Române în temeiul Legii nr. 218/2002 republicate. Alte structuri aplică propriile legi organice. Nu include tactici de imobilizare/încătușare.',
      roles: 'Polițistul care dispune măsura comunică motivul și drepturile, asigură respectarea limitelor legale și întocmește procesul-verbal; colegul asigură supravegherea de siguranță și documentarea cronologiei.',
      stages: [
        { title: '1. Verificarea temeiului legitimării și declinarea calității (art. 32^2)', objective: 'Asigură legalitatea opririi/legitimării din primul moment.', actions: ['Verifică încadrarea într-una din situațiile expres prevăzute de art. 32^2 din Legea nr. 218/2002.', 'Declină-ți calitatea, unitatea și comunică verbal motivul concret al legitimării.', 'Solicită actul de identitate sau datele de stare civilă pentru verificarea identității.'], record: 'Ora, locul, motivul legitimării și modalitatea de stabilire a identității.', next: 'Verificarea identității sau măsuri suplimentare condiționale.' },
        { title: '2. Controlul corporal, al bagajelor și al vehiculului (condițional — art. 32^3)', objective: 'Aplică controlul numai când există scopul și temeiul legal, fără exces.', actions: ['Efectuează controlul corporal/bagaj/vehicul NUMAI în scopurile prevăzute de art. 32^3 (descoperire arme, bunuri interzise/provenite din fapte ilicite, stabilirea identității etc.).', 'Controlul corporal se efectuează de o persoană de același sex, cu respectarea demnității.', 'INTERZIS în cadrul controlului art. 32^3: citirea corespondenței, accesarea telefonului mobil sau a mediilor electronice de comunicare/stocare!'], alternatives: 'Dacă nu există temei art. 32^3, omite această etapă. Dacă se descoperă obiecte interzise/arme/droguri → treci la procedura de flagrant/ridicare probe.', record: 'Temeiul controlului art. 32^3, persoana care l-a efectuat și rezultatul (obiecte identificate sau rezultat negativ).', next: 'Evaluarea necesității conducerii la sediu.' },
        { title: '3. Decizia de conducere la sediul poliției (condițional — art. 32^4)', objective: 'Aplică măsura doar când identitatea nu poate fi stabilită la fața locului sau există alt caz art. 32^4.', actions: ['Verifică existența unuia din cazurile exprese ale art. 32^4 (imposibilitatea stabilirii identității la fața locului, pericol pentru ordine publică/persoane, solicitare de sprijin etc.).', 'Conducerea la sediu se execută strict pe durata necesară verificării imediate a identității/situației — eliberează persoana IMEDIAT după încetarea motivului (nu există o durată generică de 8/12 ore!).', 'Dacă sunt necesare mijloace de constrângere, verifică distinct art. 32^9–32^13 (necesitate, proporționalitate, gradualitate, încetare imediată, asistență medicală).'], alternatives: 'Dacă identitatea se stabilește la fața locului și nu există pericol → NU conduci persoana la sediu (aplici doar măsura contravențională/informarea aplicabilă).', record: 'Ora începerii conducerii la sediu, motivul art. 32^4 și starea persoanei.', next: 'Informarea asupra drepturilor la sosirea la sediu.' },
        { title: '4. Respectarea drepturilor persoanei conduse la sediu (art. 32^6)', objective: 'Garantează drepturile legale și previne nulitatea măsurii.', actions: ['Informează persoana asupra motivului conducerii, a dreptului de a fi asistată de un avocat și a dreptului de a anunța un membru de familie sau o altă persoană desemnată.', 'Asigură dreptul la asistență medicală de urgență dacă persoana prezintă leziuni sau acuză o stare medicală.', 'Informează persoana despre dreptul de a contesta măsura conform art. 32^7.'], documents: ['Fișă informare drepturi / mențiuni în PV conducere'], record: 'Ora informării drepturilor, solicitările persoanei (avocat, contact familie, medic) și modul de soluționare.', next: 'Efectuarea verificărilor imediate și încadrarea.' },
        { title: '5. Verificările operative și stabilirea măsurii finale', objective: 'Finalizează verificările fără întârzieri nejustificate.', actions: ['Efectuează imediat verificările de identitate/semnalări în bazele operative autorizate.', 'Dacă a existat refuz de legitimare, analizează distinct sancționarea contravențională conform Legii nr. 61/1991 art. 2 pct. 31 (500–1.500 lei).', 'Dacă rezultă indicii de infracțiune sau mandat/semnalare, anunță imediat organele judiciare competente.'], alternatives: 'Lipsă semnalări / identitate clarificată → eliberare imediată. Refuz legitimare → PV L. 61/1991. Semnalare/infracțiune → predare organ judiciar.', record: 'Rezultatul verificărilor operative, ora finalizării și măsura dispusă.', next: 'Întocmirea procesului-verbal art. 32^8 și predarea copiei.' },
        { title: '6. Procesul-verbal de conducere la sediu (art. 32^8) și închiderea', objective: 'Documentează integral măsura și predă obligatoriu copia persoanei.', actions: ['Întocmește procesul-verbal de conducere la sediu conform art. 32^8 (data, ora începerii, ora încetării, motivul concret, verificările efectuate, eventualele bunuri ridicate, starea persoanei și obiecțiunile).', 'Înmânează obligatoriu o copie a procesului-verbal persoanei (sau consemnează refuzul de primire).', 'Raportează superiorului ierarhic, inclusiv orice folosire a mijloacelor de constrângere.'], documents: ['Proces-verbal conducere la sediu (art. 32^8)', 'PV contravențional L. 61/1991 (dacă e cazul)'], record: 'Numărul PV art. 32^8, ora exactă a părăsirii sediului și confirmarea înmânării copiei.', next: 'Arhivarea și închiderea raportării de tură.' }
      ],
      closingChecks: ['Motivul legitimării (art. 32^2) și al conducerii la sediu (art. 32^4) sunt consemnate concret.', 'În controlul art. 32^3 nu a fost accesat telefonul sau corespondența.', 'Drepturile din art. 32^6 (avocat, contact, asistență medicală) au fost comunicate și consemnate.', 'Persoana a fost eliberată imediat la încetarea motivului (fără prag arbitrar de 8/12 ore).', 'Procesul-verbal art. 32^8 a fost întocmit și o copie a fost înmânată persoanei.'],
      guardrails: 'Procedură limitată la competența Poliției Române (Legea 218/2002 rep.). Nu conține tehnici tactice de imobilizare, încătușare sau control tactic.'
    },
    {
      id: 'proc-taiere-arbori-ffn',
      relatedActIds: ['l331', 'l171'],
      relatedGuideIds: ['ch-silvic-sumal'],
      relatedChecklistIds: ['chk-silvic-sumal'],
      relatedPvModel: 'silvic',
      icon: '🪓',
      category: 'silvic',
      branch: ['op', 'igjr', 'igpf', 'general'],
      title: 'Sesizare tăiere / distrugere arbori — delimitare FFN (infracțiune art. 143 L. 331/2024) vs afara FFN',
      summary: 'Flux cap-coadă pentru faptele asupra arborilor: stabilirea statutului terenului (Fond Forestier Național vs vegetație din afara FFN), separarea strictă a infracțiunii de tăiere fără drept din FFN (art. 143 L. 331/2024) de contravențiile art. 8 L. 171/2010, inventariere cioate și măsuri.',
      legalRef: 'Legea nr. 331/2024 (Codul silvic — art. 143, 152) · Legea nr. 171/2010 (formă consolidată 293248 — art. 8 alin. 1 lit. a și b, art. 42)',
      reviewStatus: 'partial',
      lastVerifiedAt: '2026-12-11',
      sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/312599', 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248'],
      scope: 'Se aplică la sesizările de tăiere, rupere, distrugere, degradare sau scoatere din rădăcini de arbori. NU trata tăierea fără drept din FFN drept contravenție „sub prag” — art. 143 L. 331/2024 o califică drept INFRACȚIUNE!',
      roles: 'Echipajul conservă locul și identifică persoanele/utilajele, iar personalul silvic (Ocol Silvic / Garda Forestieră) confirmă statutul terenului (UP/ua/FFN), inventariază cioatele și calculează volumul/prejudiciul.',
      stages: [
        { title: '1. Sosirea la fața locului și oprirea faptei în derulare', objective: 'Protejează persoanele și oprește continuarea tăierii fără alterarea urmelor.', actions: ['Asigură zona împotriva riscului de cădere a arborilor și oprește activitatea de tăiere/încărcare.', 'Identifică persoanele prezente, vehiculele, utilajele (drujbe, TAF, atelaje) și martorii.', 'Solicită prezența reprezentantului Ocolului Silvic / Gărzii Forestiere competente teritorial.'], record: 'Ora sosirii, coordonatele/zona, persoanele identificate și utilajele găsite.', next: 'Clarificarea statutului terenului (FFN vs afara FFN).' },
        { title: '2. Verificarea statutului terenului și a autorizării (APV)', objective: 'Confirmă oficial dacă terenul face parte din Fondul Forestier Național (FFN) sau vegetație forestieră din afara FFN.', actions: ['Solicită personalului silvic verificarea apartenenței terenului (UP, ua, amenajament silvic, proprietar) și existența unui Act de Punere în Valoare (APV) / autorizație de exploatare.', 'Verifică marcajele de pe arbori/cioate (ciocan silvic) și eventualele avize SUMAL 2.0 dacă materialul a fost deja încărcat.', 'Nu presupune statutul terenului doar din declarațiile părților.'], documents: ['Confirmare statut teren (UP/ua) Ocol Silvic', 'Verificare APV / SUMAL 2.0'], record: 'Statutul terenului (FFN sau afara FFN), proprietarul terenului și existența/lipsa APV.', next: 'Inventarierea cioatelor și calculul volumului/prejudiciului.' },
        { title: '3. Inventarierea cioatelor, cubaj și conservarea probelor', objective: 'Determină obiectiv numărul arborilor, speciile, volumul și valoarea prejudiciului.', actions: ['Participă la inventarierea și marcarea cioatelor de către personalul silvic competent (diametru cioată, specie, volum calculat conform normelor tehnice).', 'Fotografiază cioatele, arborii doborâți, lemnul rezultat și instrumentele găsite la fața locului.', 'Asigură păstrarea urmelor și a instrumentelor folosite (drujbe, vehicule) fără alterare.'], documents: ['Fișă inventariere cioate & calcul prejudiciu (Ocol Silvic)', 'Planșă foto'], record: 'Numărul de cioate, speciile, diametrele, volumul (m³) și prejudiciul calculat de ocolul silvic.', next: 'Încadrarea juridică strictă (infracțiune vs contravenție).' },
        { title: '4. Încadrarea juridică: FFN (art. 143 L. 331/2024) vs Contravenție (art. 8 L. 171/2010)', objective: 'Evită confuzia fatală dintre infracțiunea din Codul silvic și contravențiile silvice.', actions: ['Ipoteza A — Tăiere fără drept de arbori din FFN: constituie INFRACȚIUNE (art. 143 Legea nr. 331/2024), indiferent de valoarea prejudiciului (prejudiciul stabilește varianta de pedeapsă, nu transformă fapta în contravenție!). NU întocmești PV contravențional!', 'Ipoteza B — Ruperea, distrugerea, degradarea ori scoaterea din rădăcini (NU tăiere fără drept) din FFN, dacă nu întrunește condițiile infracțiunii: verifică art. 8 alin. (1) lit. a) Legea nr. 171/2010.', 'Ipoteza C — Tăiere/distrugere vegetație forestieră din AFARA FFN fără drept: verifică art. 8 alin. (1) lit. b) și alin. (3) Legea nr. 171/2010 (tranșe pe volum, până la 50.000 lei) sau pragul penal aplicabil.'], alternatives: 'Tăiere fără drept în FFN → DOSAR PENAL (art. 143 L. 331/2024). Vegetație afara FFN sub prag penal → PV Silvic Anexa 1 + Anexa 2 + Anexa 3 (art. 8 alin. 1 lit. b L. 171/2010).', record: 'Încadrarea juridică aleasă și motivarea raportată la statutul terenului și natura acțiunii.', next: 'Măsuri asupra materialului lemnos și instrumentelor.' },
        { title: '5. Reținere / Custodie / Confiscare și despăgubiri', objective: 'Asigură valorificarea/conservarea lemnului și trasabilitatea instrumentelor.', actions: ['Predă materialul lemnos rezultat în custodia ocolului silvic cel mai apropiat (art. 152 L. 331/2024).', 'În regim penal: ridică instrumentele/vehiculele conform CPP pe PV de ridicare probe pentru parchet.', 'În regim contravențional: întocmește separat Anexa nr. 2 (înștiințare cu cont distinct pentru despăgubiri silvice) și Anexa nr. 3 (4 exemplare, bunuri clasificate manual 6.1 vs 6.2).'], documents: ['PV ridicare probe (penal) SAU Anexa nr. 2 + Anexa nr. 3 (contravențional)', 'Dovadă custodie Ocol Silvic'], record: 'Lista bunurilor predate în custodie, custodele, locul depozitării și valoarea despăgubirilor.', next: 'Sesizarea parchetului sau finalizarea PV și închiderea.' },
        { title: '6. Transmiterea dosarului / actelor și închiderea intervenției', objective: 'Încheie intervenția cu responsabil clar pentru cercetare sau urmărire.', actions: ['Pentru infracțiunea art. 143 L. 331/2024: înaintează actele de constatare, fișa de inventariere, planșa foto și probele organului de cercetare penală / parchetului.', 'Pentru contravenție: înmânează/comunică exemplarele legale ale Anexelor 1–3 și transmite evidența ocolului silvic.', 'Completează raportul de eveniment cu toate numerele de înregistrare.'], record: 'Destinatarul predării (parchet/poliție/ocol silvic), ora și confirmarea primirii.', next: 'Urmărirea cercetărilor penale sau a termenelor legale.' }
      ],
      closingChecks: ['Statutul terenului (FFN vs afara FFN) a fost confirmat oficial de personalul silvic.', 'Tăierea fără drept din FFN a fost tratată ca infracțiune (art. 143 L. 331/2024), fără PV contravențional.', 'Inventarierea cioatelor și calculul prejudiciului sunt anexate.', 'Materialul lemnos a fost predat în custodie trasabilă ocolului silvic.'],
      guardrails: 'Nu încadra contravențional o tăiere fără drept din FFN. Verifică excepțiile și variantele agravante din art. 143 Legea nr. 331/2024 împreună cu organul de cercetare penală.'
    },
    {
      id: 'proc-control-frontiera-doc',
      relatedActIds: ['oug105', 'l248', 'oug194', 'cp'],
      relatedGuideIds: ['ch-frontiera-schengen', 'ch-bodycam-gdpr'],
      relatedChecklistIds: ['chk-frontiera-ptf'],
      relatedPvModel: 'igpf',
      icon: '🛂',
      category: 'frontiera',
      branch: ['igpf'],
      title: 'Control documente și trecere frontieră (Schengen terestru 2025, PTF extern, minori & falsuri)',
      summary: 'Flux operativ cap-coadă pentru Poliția de Frontieră: delimitarea frontierei interne Schengen (controale nesistematice în adâncime) de frontiera externă (PTF), verificare FEEL–LOOK–TILT & MRZ, condițiile minorilor (L. 248/2005), terți (90/180) și suspiciuni de fals.',
      legalRef: 'OUG nr. 105/2001 · Legea nr. 248/2005 (art. 30, alin. 8) · OUG nr. 194/2002 · Decizia (UE) 2024/3212 · Cod Penal art. 262–263, 320–323',
      reviewStatus: 'partial',
      lastVerifiedAt: '2026-12-11',
      sourceUrls: ['https://www.politiadefrontiera.ro/ro/main/n-spatiul-schengen-240/', 'https://legislatie.just.ro/Public/DetaliiDocument/29291'],
      scope: 'Se aplică în punctele de trecere a frontierei externe (Serbia, R. Moldova, Ucraina, aeroporturi/porturi non-Schengen) și în acțiunile nesistematice în adâncime / patrulele mixte la frontiera internă Schengen (Ungaria, Bulgaria) de la 01.01.2025.',
      roles: 'Polițistul de frontieră din linia I efectuează verificarea inițială și eDAC/SIS; la neconcordanțe sau suspiciuni de fals dirijează către linia a II-a / șeful de tură și asigură traducător pentru cetățenii străini.',
      stages: [
        { title: '1. Încadrarea tipului de control (PTF extern vs control nesistematic Schengen intern)', objective: 'Aplică regimul juridic exact al frontierei unde se desfășoară misiunea.', actions: ['La frontiera externă: efectuează controlul sistematic al tuturor persoanelor, documentelor și vehiculelor conform Codului Frontierelor Schengen.', 'La frontiera internă (Ungaria / Bulgaria, de la 01.01.2025): efectuează verificări nesistematice în adâncime pe bază de analiză de risc / patrule mixte cu eDAC (sau control la punctele notificate dacă s-au reintrodus temporar controalele interne).', 'Declină calitatea și informează clar scopul verificării.'], record: 'Punctul/zona de control, regimul frontierei (internă/externă), ora și tipul misiunii.', next: 'Verificarea fizică și tehnică a documentului (FEEL–LOOK–TILT & MRZ).' },
        { title: '2. Verificarea documentului de identitate/călătorie (FEEL–LOOK–TILT & MRZ)', objective: 'Detectează rapid documentele expirate, deteriorate, modificate sau falsificate.', actions: ['Aplică FEEL–LOOK–TILT: policarbonat, intaglio, lipsă delaminări; font OCR-B uniform în MRZ și cifre de control ICAO; holograme OVI/MLI/CLI și fizionomie.', 'Verifică datele în bazele operative (eDAC/SIS/Interpol) și, la dubii privind elementele de securitate, compară specimenul în PRADO UE / EdisonTD.', 'Verifică valabilitatea documentului (pentru cetățeni terți: emis în ultimii 10 ani și valabil min. 3 luni după data estimată a ieșirii).'], documents: ['CI / CEI / Pașaport / Permis ședere', 'PRADO UE / EdisonTD'], alternatives: 'Document autentic, valabil și fără alerte → verificare condiții specifice (minori / 90/180) și permitere continuare călătorie.', record: 'Tipul, seria, numărul, statul emitent, valabilitatea și rezultatul verificărilor tehnice.', next: 'Verificarea condițiilor speciale: minori români & cetățeni terți.' },
        { title: '3. Verificarea condițiilor pentru minori români și cetățeni terți', objective: 'Confirmă îndeplinirea condițiilor legale de ieșire sau ședere.', actions: ['Pentru minori români la ieșire (L. 248/2005 art. 30 — aplicabil și spre state Schengen, alin. 8): verifică prezența părinților, declarația notarială de acord (sau hotărâre definitivă/deces); cazierul însoțitorului major se verifică electronic!', 'Pentru cetățeni terți (OUG 194/2002): verifică viza / permisul de ședere, scopul călătoriei și respectarea regulii de 90 de zile în orice interval mobil de 180 de zile.', 'Asigură interpret/traducător dacă persoana nu înțelege limba română.'], documents: ['Declarație notarială acord minor', 'Viză / Permis ședere', 'Calcul 90/180 zile'], alternatives: 'Lipsă acord legal pentru minor → nu se permite ieșirea minorului și se informează părinții/autoritățile. Depășire ședere → aplicare măsuri OUG 194/2002.', record: 'Situația minorului/cetățeanului terț, actele verificate și eventualul interpret.', next: 'Gestionarea suspiciunilor de fals, infracțiuni sau contravenții.' },
        { title: '4. Linia a II-a: suspiciune fals document, trecere frauduloasă sau contravenție', objective: 'Separă strict infracțiunile de frontieră de contravențiile OUG 105/2001.', actions: ['La suspiciune de document fals/falsificat sau uz de fals (art. 320–323 CP), trecere frauduloasă (art. 262 CP) ori trafic de migranți (art. 263 CP): direcționează în linia a II-a, conservă documentul ca probă, verifică vulnerabilități (minori neînsoțiți/solicitanți azil) și sesizează organele de cercetare penală.', 'Pentru contravenții în zona de frontieră/fâșia de protecție (OUG 105/2001 art. 75–76) sau abateri OUG 194/2002: stabilește temeiul contravențional și competența exactă.', 'Nu întocmi PV contravențional pentru faptele de natură penală!'], alternatives: 'Suspiciune fals / trecere frauduloasă / trafic migranți → dosar penal + reținere probă. Contravenție OUG 105/2001 → formular PV IGPF.', record: 'Constatările din linia a II-a, încadrarea juridică și persoanele/traducătorul implicați.', next: 'Întocmirea documentelor și informarea drepturilor.' },
        { title: '5. Întocmirea documentelor, traducere și comunicare', objective: 'Asigură legalitatea actului și dreptul la apărare pentru cetățenii străini.', actions: ['Pentru contravenție: completează formularul oficial al unității IGPF, consemnează obiecțiunile, traducătorul (dacă e străin), modalitatea oficială de plată și transmitere a dovezii achitării (politiadefrontiera.ro).', 'Pentru refuz intrare/ieșire: întocmește formularul standard de refuz cu motivarea legală și comunică persoanei.', 'Pentru cauză penală: întocmește actele de constatare și PV de ridicare a documentului suspect.'], documents: ['Formular PV oficial IGPF / Formular refuz intrare / Acte sesizare penală', 'Date traducător'], record: 'Seria/nr. documentelor emise, semnăturile, traducătorul și dovada comunicării.', next: 'Predarea documentelor/probelor și raportarea.' },
        { title: '6. Predarea cazului, implementare și închidere tură', objective: 'Încheie intervenția cu evidențe complete la S.P.F. / P.T.F.', actions: ['Predă documentele reținute, probele sigilate și actele întocmite șefului de tură / structurii de cercetare competente.', 'Verifică introducerea mențiunilor în sistemele operative oficiale.', 'Închide raportarea de misiune.'], record: 'Confirmarea predării actelor/probelor și ora închiderii intervenției.', next: 'Arhivare și urmărire conform procedurilor IGPF.' }
      ],
      closingChecks: ['Regimul frontierei (externă sistematică vs internă Schengen nesistematică) a fost aplicat corect.', 'Documentele au fost verificate FEEL–LOOK–TILT și MRZ/PRADO la dubii.', 'Condițiile legale ale minorilor (art. 30 L. 248/2005) și ale cetățenilor terți (90/180) au fost verificate.', 'Pentru cetățenii străini care nu înțeleg româna a fost asigurat și consemnat traducător.', 'Faptele penale (fals, trecere frauduloasă, trafic) au fost separate de contravenții.'],
      guardrails: 'Modelul PV IGPF din aplicație rămâne orientativ (formVerifiedCurrent: false); pentru tipărire se folosesc exclusiv tipizatele oficiale ale unității IGPF.'
    },
    {
      id: 'proc-control-isu-psi',
      relatedActIds: ['l307', 'l481', 'og2'],
      relatedGuideIds: ['ch-isu-psi', 'ch-pv-og2-complet'],
      relatedChecklistIds: ['chk-isu-psi'],
      relatedPvModel: 'igsu',
      icon: '🚒',
      category: 'isu',
      branch: ['igsu'],
      title: 'Control P.S.I. & Protecție Civilă în obiectiv economic — OUG 17/2026, Legea prevenirii și oprire funcționare',
      summary: 'Flux complet pentru inspectorii de prevenire ISU (actualizat OUG 17/2026): identificare operator economic (PJ), verificare autorizație ISU (HG 571/2016, OMAI 180/2022), inspecție căi evacuare/instalații (uși descuiate, termen defectare 24h/72h), interdicția avertismentului >2.500 lei și a plății ½ la pct. V–VI, Legea prevenirii nr. 270/2017 sau oprire funcționare (HG 915/2015 / 60 zile la repetare, comunicare 48h ONRC/Prefect) + sesizare CP art. 260 la ruperea sigiliului.',
      legalRef: 'Legea nr. 307/2006 (rep., modif. OUG nr. 17/2026) · Legea nr. 481/2004 (protecție civilă) · HG nr. 537/2007 · HG nr. 571/2016 · HG nr. 915/2015 · OMAI nr. 180/2022 · Legea prevenirii nr. 270/2017 · CP art. 260',
      reviewStatus: 'partial',
      lastVerifiedAt: '2026-12-12',
      sourceUrls: ['https://isucv.igsu.ro/formularetipizate', 'https://isudj.igsu.ro/avizare-autorizare/legea-prevenirii-32', 'https://legislatie.just.ro/Public/DetaliiDocument/212916'],
      scope: 'Se aplică controalelor de prevenire P.S.I. și protecție civilă la operatori economici, instituții și obiective supuse avizării/autorizării de securitate la incendiu.',
      roles: 'Inspectorul de prevenire efectuează controlul documentar și fizic, consemnează deficiențele în nota de control, verifică restricțiile OUG 17/2026 (interdicție avertisment >2.500 lei / fără ½ pct. V–VI), aplicabilitatea Legii prevenirii sau a HG 915/2015 și asigură notificările legale către ONRC/Prefect în caz de oprire a funcționării.',
      stages: [
        { title: '1. Legitimarea, identificarea PJ și deschiderea controlului', objective: 'Identifică corect operatorul economic responsabil, nu angajatul de la tejghea.', actions: ['Declină calitatea, prezintă ordinul de serviciu/delegația și înscrie controlul în Registrul Unic de Control (dacă operatorul îl deține).', 'Verifică datele exacte ale persoanei juridice (denumire, CUI, Nr. Reg. Com., sediu, punct de lucru) prin documente oficiale / ANAF / ONRC și calitatea reprezentantului legal.', 'Solicită documentația P.S.I. și de protecție civilă (adăpost ALA dacă e aplicabil, Legea 481/2004) a obiectivului.'], documents: ['Ordin serviciu / Delegație control', 'Registrul Unic de Control', 'Certificat înregistrare ONRC / CUI'], record: 'Datele complete ale PJ, punctului de lucru, reprezentantului și ora începerii controlului.', next: 'Verificarea autorizației ISU și a documentației tehnice.' },
        { title: '2. Verificarea avizului/autorizației ISU și a documentației P.S.I.', objective: 'Stabilește dacă obiectivul se încadrează în HG 571/2016 și dacă autorizația este valabilă.', actions: ['Verifică încadrarea clădirii/spațiului în categoriile HG nr. 571/2016 (destinație, arie desfășurată, capacitate utilizatori).', 'Dacă deține autorizație de securitate la incendiu, verifică păstrarea condițiilor care au stat la baza emiterii (OMAI nr. 180/2022 — pierderea valabilității la modificări grave).', 'Verifică scenariul de securitate, contractele de mentenanță a instalațiilor P.S.I., planurile de evacuare și instruirea personalului.'], documents: ['Aviz / Autorizație securitate la incendiu', 'Scenariu securitate la incendiu', 'Contracte mentenanță & fișe instruire'], record: 'Situația autorizării ISU, numărul/data actelor și eventualele neconformități documentare.', next: 'Inspecția fizică în teren a obiectivului.' },
        { title: '3. Inspecția fizică a căilor de evacuare, instalațiilor (regula 24h/72h) și capacității', objective: 'Verifică realitatea din teren față de valorile de referință și noile reguli OUG 17/2026.', actions: ['Verifică numărul, gabaritul și deblocarea căilor de evacuare și a ușilor anti-panică (OUG 17/2026: încuierea/blocarea ușilor de evacuare sau foc deschis în spații cu public = 10.000–20.000 lei + oprire 60 zile la a 2-a abatere!).', 'Testează/verifică instalațiile obligatorii (detectare/semnalizare/alarmare, stingere, desfumare, iluminat evacuare, hidranți, stingătoare): conform OUG 17/2026, defectarea instalațiilor se notifică ISU în max. 24h și impune măsuri compensatorii / remediere în max. 72h!', 'La obiective cu public (comerț, turism, cultură, alimentație publică), verifică respectarea numărului maxim de utilizatori raportat la valoarea de referință și verifică integritatea sigiliilor anterioare (ruperea sigiliului = INFRACȚIUNE art. 260 CP!).'], record: 'Fiecare deficiență fizică constatată, măsurătorile/observațiile exacte, starea instalațiilor/notificării 24h și planșa foto (după caz).', next: 'Evaluarea juridică: OUG 17/2026 (interdicție avertisment & fără ½) vs Legea prevenirii vs oprire funcționare.' },
        { title: '4. Sancționarea: restricții OUG 17/2026 vs Legea prevenirii nr. 270/2017', objective: 'Aplică corect interdicția avertismentului (>2.500 lei) și excluderea plății ½ la pct. V–VI.', actions: ['ATENȚIE OUG 17/2026: pentru contravențiile din Legea nr. 307/2006 cu minimul amenzii >2.500 lei, sancțiunea AVERTISMENTULUI este INTERZISĂ (se aplică obligatoriu amendă)!', 'ATENȚIE OUG 17/2026: pentru art. 45 pct. V (20.000–50.000 lei — lipsă autorizație) și pct. VI (30.000–100.000 lei — încălcări grave/oprire), NU se aplică plata a ½ din minim în 15 zile!', 'Doar pentru contravențiile eligibile (minim ≤2.500 lei / anexa Legii prevenirii nr. 270/2017, prima dată în ultimii 3 ani): aplică avertisment + Plan de remediere (≤90 zile, reluare control în max. 10 zile lucrătoare). Pentru abateri de protecție civilă (adăposturi/alarmare/muniție): aplică art. 76 Legea nr. 481/2004.'], documents: ['Plan de remediere (Legea 270/2017 — doar unde legea permite)', 'Nota de control', 'PV contravențional ISU'], alternatives: 'Eligibilă Legea prevenirii → Avertisment + Plan remediere (≤90 zile). Minim >2.500 lei → Amendă obligatorie (fără avertisment!). Art. 45 pct. V–VI → Fără ½ în 15 zile! Rupere sigiliu → Dosar penal CP art. 260.', record: 'Încadrarea exactă per deficiență, verificarea interdicției avertismentului / plății ½ și istoricul de 3 ani.', next: 'Verificarea criteriilor de oprire a funcționării (HG 915/2015 / OUG 17/2026).' },
        { title: '5. Măsura complementară de oprire a funcționării / sigilare (HG 915/2015 & OUG 17/2026)', objective: 'Aplică oprirea funcționării strict la încălcările grave sau repetarea în 24 luni.', actions: ['Verifică îndeplinirea unui criteriu expres din HG nr. 915/2015 (depășire >10% utilizatori; reducere >25% gabarit evacuare; neechipare instalații obligatorii stingere/detectare/desfumare/iluminat; depășire niveluri supraterane grad V) SAU repetarea blocării/încuierii căilor de evacuare / foc deschis (oprire 60 zile — OUG 17/2026).', 'Atenție: depășirea numărului de utilizatori NU atrage automat pierderea valabilității autorizației ISU, ci evacuarea și măsura aplicabilă conform precizărilor IGSU.', 'Consemnează expres sigilarea/oprirea funcționării, seria sigiliului, condițiile legale de ridicare (Legea 307/2006) și avertizarea scrisă privind infracțiunea de rupere de sigilii (art. 260 CP).'], documents: ['PV oprire funcționare / aplicare sigiliu', 'Notificare ONRC & Prefect (max. 48h)'], alternatives: 'Nu sunt întrunite criteriile HG 915/2015 sau repetarea OUG 17/2026 → NU se dispune oprirea funcționării.', record: 'Criteriul exact din HG 915/2015 / OUG 17/2026, ora aplicării sigiliului și seria sigiliului.', next: 'Comunicări obligatorii (48h) și urmărirea remedierii.' },
        { title: '6. Comunicări obligatorii (48h), reluarea controlului și închiderea', objective: 'Respectă termenele legale de comunicare și verificare ulterioară.', actions: ['Înmânează/comunică nota de control, PV-ul și eventualul plan de remediere reprezentantului legal al PJ.', 'Dacă s-a dispus oprirea funcționării sau pierderea valabilității autorizației ISU: comunică măsura la Registrul Comerțului (ONRC), Prefectului și instituțiilor interesate în cel mult 48 de ore!', 'Programează reluarea controlului în max. 10 zile lucrătoare de la expirarea termenului din planul de remediere (Legea 270/2017) sau verifică respectarea sigiliului (sesizare organe penale la rupere, art. 260 CP).'], record: 'Confirmările de comunicare (PJ, ONRC, Prefect în 48h) și data reluării controlului.', next: 'Verificarea remedierii / ridicarea sigiliului la îndeplinirea condițiilor legale.' }
      ],
      closingChecks: ['Operatorul economic (PJ — CUI, J, sediu, reprezentant) este identificat corect, nu angajatul.', 'Restricțiile OUG 17/2026 au fost respectate: fără avertisment la minim >2.500 lei; fără ½ în 15 zile la art. 45 pct. V–VI.', 'Verificarea ușilor de evacuare, notificării defectărilor (24h/72h) și a autorizației ISU (HG 571/2016) sunt consemnate.', 'Dacă s-a dispus oprirea funcționării (HG 915/2015 / 60 zile repetare), comunicarea către ONRC și Prefect este pregătită în max. 48 de ore.'],
      guardrails: 'Nu conține facsimile oficiale IGSU (formVerifiedCurrent: false). Pentru emiterea actelor se utilizează exclusiv formularele tipizate oficiale ale inspectoratului.'
    },
    {
      id: 'proc-anp-obiecte-interzise',
      relatedActIds: ['l254', 'l145', 'cp'],
      relatedGuideIds: ['ch-anp-penitenciare', 'ch-pv-og2-complet'],
      relatedChecklistIds: ['chk-anp-incident'],
      relatedPvModel: 'anp',
      icon: '🔒',
      category: 'arme',
      branch: ['anp'],
      title: 'Descoperire bunuri/obiecte interzise în penitenciar — delimitare penal (art. 185) vs contravenție 48h (art. 186 L. 254/2013)',
      summary: 'Flux operativ cap-coadă pentru polițiștii de penitenciare (ANP): control acces/percheziție conform HG 157/2016 și Legii 145/2019, separarea infracțiunilor (art. 185 L. 254/2013 / L. 143/2000 / art. 285–286 CP) de contravenția art. 186 (100–500 lei + confiscare + ½ în 48h), conservarea probelor și raportarea către directorul unității / parchet.',
      legalRef: 'Legea nr. 254/2013 (art. 185, 186 alin. 1–4, 187) · Legea nr. 145/2019 (Statut polițiști penitenciare) · HG nr. 157/2016 · Cod Penal art. 285–286 · OG nr. 2/2001',
      reviewStatus: 'partial',
      lastVerifiedAt: '2026-12-12',
      sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/150699', 'https://legislatie.just.ro/Public/RezultateCautare?tip=Lege&numar=145&an=2019'],
      scope: 'Se aplică polițiștilor de penitenciare desemnați de directorul locului de deținere la punctul de control acces (vizitatori/pachete) sau la percheziții/controale în secții. Nu include tactici de intervenție fizică; respectă strict regulamentul de siguranță ANP.',
      roles: 'Polițistul de penitenciare care descoperă obiectul conservă proba și oprește introducerea; șeful de tură / ofițerul de serviciu verifică încadrarea (art. 185 penal vs art. 186 contravenție) și informează directorul penitenciarului și organele de urmărire penală când legea impune.',
      stages: [
        { title: '1. Descoperirea obiectului/substanței și oprirea introducerii', objective: 'Securizează bunul descoperit și păstrează lanțul de custodie fără contaminare.', actions: ['Oprește imediat introducerea în locul de deținere la controlul antiterorist/pachete/vizite sau izolează obiectul găsit la percheziție conform HG nr. 157/2016.', 'Identifică persoana care a încercat introducerea (vizitator, terț, persoană privată de libertate) și martorii prezenți.', 'Anunță de îndată șeful de tură / ofițerul de serviciu și asigură conservarea imaginilor video din sectorul de control.'], documents: ['CI vizitator / Fișă deținut', 'Raport de incident'], record: 'Ora, punctul/secția, identitatea persoanei, descrierea exactă a obiectelor/substanțelor și referința înregistrării video.', next: 'Delimitarea strictă a încadrării juridice: infracțiune vs contravenție.' },
        { title: '2. Delimitare juridică: art. 185 (PENAL) vs art. 186 (CONTRAVENȚIE) vs Droguri/Arme', objective: 'Evită sancționarea contravențională a faptelor penale.', actions: ['Verifică art. 185 Legea nr. 254/2013 (INFRACȚIUNE — 6 luni–3 ani sau amendă): telefoane mobile, cartele SIM, modemuri, dispozitive GPS/comunicare la distanță, medii de stocare date, băuturi alcoolice, obiecte/substanțe ce pun în pericol siguranța locului de deținere — NU întocmești PV contravențional!', 'Dacă substanțele sunt suspecte a fi droguri/psihoactive sau arme/muniții: regim PENAL strict (Legea nr. 143/2000 / art. 342 CP) — sigilare imediată și anunțare organe judiciare!', 'Verifică art. 186 Legea nr. 254/2013 (CONTRAVENȚIE — 100–500 lei + confiscare): introducerea în mod ilicit a ALTOR bunuri și obiecte interzise de regulamentul de aplicare (HG 157/2016) decât cele prevăzute la art. 185.'], alternatives: 'Telefon/SIM/stocare date/alcool/droguri/arme → SESIZARE PENALĂ (art. 185 L. 254/2013 / L. 143/2000). Alte obiecte interzise de HG 157/2016 → PV contravențional art. 186 L. 254/2013.', record: 'Încadrarea exactă reținută (art. 185 penal sau art. 186 contravenție) și temeiul din HG 157/2016.', next: 'Verificarea competenței de constatare și documentarea probelor.' },
        { title: '3. Verificarea competenței (desemnare de director) și inventarierea probelor', objective: 'Confirmă calitatea de agent constatator desemnat și asigură trasabilitatea bunurilor.', actions: ['Pentru contravenția art. 186: verifică desemnarea ca agent constatator de către directorul penitenciarului conform art. 186 alin. (2) Legea nr. 254/2013.', 'Fotografiază și inventariază detaliat fiecare obiect (tip, marcă, serie/IMEI dacă e telefon, cantitate, ambalaj) în prezența persoanei și a martorilor.', 'În caz penal (art. 185): ambalează și sigilează probele în plic/colet sigilat pentru predare organelor de urmărire penală.'], documents: ['Inventar obiecte / PV ridicare probe', 'Planșă foto / captură video'], record: 'Lista detaliată a obiectelor, seriile/IMEI, sigiliul aplicat și datele martorilor.', next: 'Întocmirea actelor (PV art. 186 cu termen 48h SAU sesizare penală).' },
        { title: '4. Întocmirea actului final — PV ANP (termen 48h!) sau dosar sesizare penală', objective: 'Aplică corect termenul special de plată de 48h și confiscarea obligatorie.', actions: ['Regim contravențional (art. 186 L. 254/2013): completează formularul oficial al unității ANP — amendă 100–500 lei + confiscarea obligatorie a bunurilor (art. 186 alin. 1) + MENȚIUNE EXPRESĂ termen special de plată ½ din minim în 48 DE ORE (art. 186 alin. 4, derogare de la 15 zile OG 2/2001!).', 'Consemnează obiecțiunile contravenientului, martorul civil/motivul obiectiv (art. 19 OG 2/2001) și semnează toate exemplarele.', 'Regim penal (art. 185 L. 254/2013 / art. 285–286 CP evadare): întocmește raportul de constatare/incident și actele pentru sesizarea imediată a parchetului / poliției judiciare.'], documents: ['PV contravențional oficial ANP (art. 186 — 48h) + dovadă confiscare', 'Sesizare penală (art. 185 L. 254/2013)'], record: 'Seria/nr. PV sau numărul sesizării penale, cuantumul amenzii (½ în 48h), bunurile confiscate și confirmarea înmânării.', next: 'Măsuri disciplinare interne și raportarea către conducerea unității.' },
        { title: '5. Măsuri privind vizita/persoana privată de libertate și raportare ierarhică', objective: 'Corelează sancțiunea cu regimul de siguranță și răspunderea disciplinară.', actions: ['Aplică măsurile prevăzute de HG nr. 157/2016 privind întreruperea vizitei / ridicarea pachetului și inițiază raportul de incident disciplinar pentru persoana privată de libertate implicată.', 'Dacă există suspiciuni de implicare a personalului (art. 185 alin. 2 — formă agravată 1–5 ani!), raportează imediat directorului unității și parchetului.', 'Informează dispeceratul ANP conform fluxului de evenimente deosebite.'], record: 'Numărul raportului de incident, măsura asupra vizitei/deținutului și ora raportării către conducere.', next: 'Predarea bunurilor confiscate / probelor și închiderea.' },
        { title: '6. Predarea bunurilor confiscate/probelor și închiderea evidențelor', objective: 'Asigură trasabilitatea finală a bunurilor și arhivarea.', actions: ['Predă bunurile confiscate (art. 186) la magazia/gestiunea unității pe bază de proces-verbal de predare-primire sau predă probele sigilate (art. 185) organelor de cercetare penală.', 'Verifică înregistrarea PV-ului și urmărirea dovezii de plată în 48 de ore / executării.', 'Închide registrul de evenimente al turei.'], record: 'Confirmarea predării bunurilor/probelor, numărul de înregistrare și ora închiderii.', next: 'Arhivare și urmărire soluție parchet / executare amendă.' }
      ],
      closingChecks: ['Delimitarea art. 185 (penal: telefoane/SIM/GPS/stocare/alcool) vs art. 186 (contravenție: alte bunuri HG 157/2016) a fost aplicată strict.', 'Agentul constatator are calitatea desemnată de directorul penitenciarului (art. 186 alin. 2).', 'În PV contravențional art. 186 sunt consemnate confiscarea și termenul special de plată de 48 de ore (art. 186 alin. 4).', 'Probele penale au fost sigilate cu lanț de custodie și transmise organelor judiciare.'],
      guardrails: 'Modelul PV ANP din aplicație este ciornă orientativă (formVerifiedCurrent: false); tipărirea oficială se face exclusiv pe tipizatele unității ANP. Nu include tehnici de intervenție fizică.'
    },
    {
      id: 'proc-adunare-publica-l60',
      relatedActIds: ['l60', 'l550', 'l61', 'cp'],
      relatedGuideIds: ['ch-jandarmerie-stadioane', 'ch-pv-og2-complet'],
      relatedChecklistIds: ['chk-stadion-igjr'],
      relatedPvModel: 'igjr',
      icon: '📢',
      category: 'op',
      branch: ['igjr', 'op'],
      title: 'Asigurare și gestionare adunare publică (Legea 60/1991) — declarare, dialog, somații legale și sancționare',
      summary: 'Flux cap-coadă pentru misiunile de asigurare/restabilire a ordinii publice la adunări publice: verificare declarare prealabilă (3 zile, primărie), rolul organizatorului, delimitarea contravențiilor art. 26 L. 60/1991 (organizatori 1.000–10.000 lei / participanți 500–5.000 lei) de infracțiuni (art. 371/372/257 CP), cele 3 somații legale și documentarea finală.',
      legalRef: 'Legea nr. 60/1991 republicată (art. 6–14, 19–22, 26–29) · Legea nr. 550/2004 (Jandarmeria Română) · Legea nr. 61/1991 · Cod Penal art. 257, 371, 372',
      reviewStatus: 'partial',
      lastVerifiedAt: '2026-12-12',
      sourceUrls: ['https://legislatie.just.ro/Public/RezultateCautare?tip=Lege&numar=60&an=1991', 'https://legislatie.just.ro/Public/RezultateCautare?tip=Lege&numar=550&an=2004'],
      scope: 'Se aplică la adunările publice (mitinguri, demonstrații, manifestații, procesiuni) organizate în piețe, pe căile publice ori în alte locuri deschise. Nu include proceduri tactice clasificate de dispersare; acestea aparțin dispozițiilor de misiune.',
      roles: 'Comandantul acțiunii / șeful dispozitivului de jandarmi menține dialogul cu organizatorul și reprezentantul primăriei, asigură documentarea audio-video și coordonează aplicarea legii; echipele de dialog și constatare documentează individual faptele.',
      stages: [
        { title: '1. Verificarea statutului adunării publice și contactul cu organizatorul', objective: 'Confirmă dacă adunarea este declarată/avizată (art. 7 L. 60/1991) și stabilește canalul de dialog.', actions: ['Verifică declarația prealabilă înregistrată la primărie (cu cel puțin 3 zile înainte), traseul, intervalul orar, locul și datele organizatorului.', 'Ia contact cu organizatorul și responsabilii de ordine desemnați de acesta (care trebuie să poarte semne distinctive).', 'Verifică dacă adunarea se încadrează în excepțiile art. 3 (manifestări cultural-artistice/religioase/comemorative fără obligativitate de declarare) sau este adunare nedeclarată/interzisă.'], documents: ['Copie declarație adunare publică / protocol primărie', 'Plan de măsuri misiune'], record: 'Datele organizatorului, statutul declarării, locul/traseul aprobat, intervalul orar și efectivele estimate.', next: 'Monitorizarea desfășurării și prevenirea incidentelor.' },
        { title: '2. Asigurarea ordinii, dialog și prevenirea introducerii obiectelor interzise', objective: 'Menține caracterul pașnic al adunării și previne escaladarea.', actions: ['Monitorizează respectarea perimetrului/traseului și protejează participanții pașnici și terții.', 'Verifică interdicțiile legale privind accesul persoanelor cu arme, obiecte contondente/periculoase, materiale explozive/pirotehnice sau substanțe iritant-lacrimogene (art. 9 și art. 26 L. 60/1991; art. 372 CP).', 'Documentează audio-video (echipele autorizate) eventualele abateri individuale fără a afecta participanții pașnici.'], alternatives: 'Adunare pașnică în limitele legii → asigurare protecție fără intervenție represivă până la încheiere.', record: 'Cronologia evenimentelor, dialogul cu organizatorul și eventualele abateri observate cu marcaj temporal video.', next: 'Constatarea abaterilor sau, în caz de violență/încălcare gravă, procedura somațiilor.' },
        { title: '3. Delimitare contravenții (art. 26 L. 60/1991) vs infracțiuni (CP / L. 126/1995)', objective: 'Încadrează individual fiecare faptă și separă riguros penalul de contravențional.', actions: ['Contravenții organizatori (art. 26 alin. 1 lit. a–c — 1.000–10.000 lei): organizare/desfășurare adunare nedeclarată/neînregistrată/interzisă, nerespectarea orelor, locului sau traseului ori neîndeplinirea obligațiilor organizatorului.', 'Contravenții participanți (art. 26 alin. 1 lit. d–g — 500–5.000 lei): refuzul de a părăsi locul la solicitarea organizatorului/forțelor de ordine, instigare/tulburare, port obiecte interzise care nu întrunesc elementele unei infracțiuni.', 'Infracțiuni (NU PV contravențional!): port fără drept de cuțite/arme albe/spray-uri la adunări publice (art. 372 CP), tulburarea ordinii și liniștii publice prin violențe/amenințări (art. 371 CP), ultraj (art. 257 CP), pirotehnice F2–F4/P1 (art. 37 L. 126/1995).'], alternatives: 'Faptă penală (art. 371/372/257 CP / art. 37 L. 126/1995) → extragere individuală, conservare probe/video și sesizare organe judiciare. Contravenție L. 60/1991 → PV (termen general 15 zile OG 2/2001!).', record: 'Identitatea făptuitorului, proba video/martori și încadrarea exactă (contravenție vs infracțiune).', next: 'Procedura somațiilor legale (doar dacă adunarea degenerează grav).' },
        { title: '4. Somațiile legale (condițional — art. 19–22 Legea 60/1991)', objective: 'Respectă riguros legalitatea procedurii de avertizare înaintea oricărei măsuri de restabilire.', actions: ['Dacă adunarea își pierde caracterul pașnic sau încalcă grav legea: solicită mai întâi organizatorului să dispună încetarea/dispersarea (art. 19).', 'Efectuează cele 3 somații legale clare prin mijloace de amplificare (prima somație: „Atențiune, vă rugăm să părăsiți...”; a doua somație; ultima somație cu avertismentul folosirii forței și semnal luminos/acustic — art. 20–22), lăsând interval rezonabil și căi de defluire.', 'Excepție expresă (art. 22): nu sunt necesare somațiile dacă asupra forțelor de ordine se exercită violențe ce pun în pericol iminent viața, integritatea corporală sau sănătatea acestora ori a altor persoane.'], alternatives: 'Dacă participanții se conformează după somație → oprești escaladarea și asiguri defluirea în siguranță.', record: 'Ora exactă a fiecăreia dintre cele 3 somații, persoana care le-a rostit, mijlocul de amplificare și înregistrarea audio-video.', next: 'Întocmirea proceselor-verbale / actelor de sesizare.' },
        { title: '5. Întocmirea proceselor-verbale (termen 15 zile!) și a actelor penale', objective: 'Atenție critică la termenul de plată: Legea 60/1991 aplică termenul general de 15 zile (NU 48h)!', actions: ['Pentru contravențiile art. 26 Legea nr. 60/1991: întocmește PV pe tipizatul oficial IGJR/MAI cu termenul general OG 2/2001 de 15 zile pentru plata a ½ din minim (termenul de 48h se aplică EXCLUSIV la Legea 4/2008 stadioane, NU la Legea 60/1991!).', 'Asigură respectarea art. 16–19 OG 2/2001 (descriere individualizată a conduitei, obiecțiuni, martor civil sau înregistrare audio-video alin. 4 la refuz).', 'Pentru faptele penale (art. 371/372/257 CP): întocmește procesul-verbal de constatare, ridică obiectele periculoase pe PV de ridicare și sesizează imediat organele de urmărire penală (obligatoriu procuror la ultraj!).'], documents: ['PV contravențional oficial (L. 60/1991 — termen 15 zile)', 'PV constatare infracțiune / ridicare obiecte', 'Suport video cu marcaj temporal'], record: 'Seria/nr. PV-urilor, numărul actelor penale, obiectele ridicate și confirmările de comunicare.', next: 'Încheierea misiunii și raportarea finală.' },
        { title: '6. Defluirea participanților, predarea probelor și raportul de misiune', objective: 'Confirmă restabilirea normalității și trasabilitatea integrală a actelor.', actions: ['Asigură defluirea în siguranță a participanților și redeschiderea circulației publice.', 'Predă actele penale, probele ridicate și suporturile video pe bază de dovadă către organele judiciare.', 'Întocmește raportul final al misiunii (inclusiv consemnarea somațiilor și a oricăror persoane care au necesitat îngrijiri medicale).'], record: 'Ora încheierii adunării, bilanțul actelor întocmite, probele predate și raportul final.', next: 'Arhivare și analiză post-misiune.' }
      ],
      closingChecks: ['Statutul declarării adunării (art. 7 L. 60/1991) și legătura cu organizatorul au fost consemnate.', 'Faptele penale (art. 371, 372, 257 CP; L. 126/1995) au fost separate strict de contravențiile art. 26 L. 60/1991.', 'Pentru PV-urile pe Legea 60/1991 s-a aplicat termenul general de 15 zile (NU 48h de la Legea 4/2008).', 'Dacă s-a impus intervenția, cele 3 somații legale (art. 20–22) și orele lor sunt documentate audio-video.'],
      guardrails: 'Procedură de conformitate juridică; nu conține tactici de dispersare sau uz de mijloace din dotare. Modelul PV IGJR din aplicație rămâne ciornă (formVerifiedCurrent: false).'
    }
  ];

  /* ---------- Checklist-uri operative (verificări punctuale, distincte de procedurile cap-coadă) ---------- */
  var CHECKLISTS = [
    {
      id: 'chk-pv-nulitate', icon: '📝', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr', 'igsu', 'general'],
      title: '1. Audit anti-nulitate înainte de înmânarea PV (OG 2/2001)', ref: 'OG 2/2001 art. 11, 16, 17, 19, 28', pvModel: 'general',
      steps: [
        { critical: true, text: 'Numele, prenumele, gradul și unitatea agentului constatator sunt completate lizibil (art. 17).' },
        { critical: true, text: 'Numele și prenumele contravenientului (sau denumirea + sediul PJ) și CNP-ul atribuit sunt verificate după CI (art. 17).' },
        { critical: true, text: 'Vârsta verificată din CNP: NU e sub 14 ani; dacă e 14–18 ani → limitele amenzii sunt reduse la ½!' },
        { critical: true, text: 'Descrierea concretă a faptei (ce, unde, când, cum) + data exactă a săvârșirii sunt trecute (art. 17).' },
        { critical: false, text: 'Articolele de prevedere și sancționare corespund actului normativ actualizat (fără fapte duplicate pe același PV!).' },
        { critical: true, text: 'Obiecțiunile contravenientului sunt consemnate exact („Nu are obiecțiuni” sau textul lui, art. 16 alin. 7).' },
        { critical: true, text: 'Dacă lipsește sau refuză să semneze: martor asistent civil (NU colegul!), înregistrare audio-video pentru refuz/imposibilitate (art. 19 alin. 4) sau motiv obiectiv concret (art. 19).' },
        { critical: true, text: 'Semnătura agentului constatator pe toate exemplarele formularului oficial aplicabil + înmânare/comunicare conform OG 2/2001 art. 25 și termenului de plată al legii speciale (15 zile sau 48h L. 4/2008).' }
      ]
    },
    {
      id: 'chk-rutier-oprire', icon: '🚔', branch: ['all', 'rutiera', 'op'],
      title: '2. Oprire în trafic, Control Documente & Sancționare Rutieră', ref: 'OUG 195/2002 · Ordin MAI 125/2018 (Anexa 1 & Anexa 2)', pvModel: 'rutiera',
      steps: [
        { critical: true, text: 'Alege un loc sigur de oprire (fără curbe fără vizibilitate / poduri), activează luminile și pornește BodyCam.' },
        { critical: false, text: 'Apropie-te defensiv, salută regulamentar, declină-ți calitatea și comunică motivul opririi.' },
        { critical: true, text: 'Solicită și verifică: CI, Permis conducere (categorii + valabilitate), Certificat înmatriculare (ITP!), Poliță RCA (AIDA).' },
        { critical: false, text: 'Verifică în baze: stare permis (suspendat/anulat = infracțiune art. 335 CP!), auto furat, rovinietă (TollRo).' },
        { critical: true, text: 'Pentru abatere cu mijloc tehnic: notează tipul/seria radarului/etilotestului și seria buletinului metrologic!' },
        { critical: true, text: 'Completează datele pentru Ordinul MAI 125/2018 (Anexa 1 pentru constatare directă / cu mijloace tehnice; Anexa 2 exclusiv cu mijloace tehnice), inclusiv puncte-amendă, puncte penalizare și măsuri tehnico-administrative.' },
        { critical: true, text: 'Dacă reții permis/talon: eliberează Dovada înlocuitoare (verifică exact dacă e CU 15 zile sau FĂRĂ drept de circulație!).' }
      ]
    },
    {
      id: 'chk-rutier-alcool', icon: '🍺', branch: ['all', 'rutiera', 'op'],
      title: '3. Testare Alcool (Etilotest) / DrugTest & Recoltare Probe Biologice', ref: 'OUG 195/2002 art. 88, 102, 111 · CP art. 336–337', pvModel: 'rutiera',
      steps: [
        { critical: true, text: 'Desigilează muștiucul de unică folosință în fața conducătorului auto (pe BodyCam) și verifică metrologia aparatului.' },
        { critical: false, text: 'Așteaptă 15 minute dacă șoferul declară că tocmai a folosit apă de gură / a mâncat / a fumat.' },
        { critical: true, text: '0,01–0,40 mg/l aer: CONTRAVENȚIE (9–20 pct + 90 zile suspendare + dovadă FĂRĂ drept de circulație). Întreabă dacă solicită sânge (art. 88 alin. 3)!' },
        { critical: true, text: '>0,40 mg/l aer sau DrugTest POZITIV: NU faci PV contravențional! Conduci la unitatea medicală pentru recoltare 2 probe biologice + dovadă FĂRĂ drept de circulație.' },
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
      title: '5. Control transport materiale lemnoase — SUMAL 2.0, praguri și custodie', ref: 'Legea 171/2010 art. 19 · Legea 331/2024 art. 108, 151–152 · OUG 63/2025 · HG 497/2020', pvModel: 'silvic',
      steps: [
        { critical: true, text: 'Stabilește temeiul controlului și competența pentru oprirea/verificarea transportului. Nu porni de la presupunerea că orice neconcordanță permite imobilizarea vehiculului.' },
        { critical: true, text: 'Verifică avizul și datele disponibile în SUMAL 2.0: emitent, vehicul/ansamblu, stare, moment, origine, destinație, specie, sortiment și volum. Consemnează exact ce afișează sistemul.' },
        { critical: true, text: 'Confruntă documentele cu încărcătura. Separă lipsa documentului, lipsa provenienței legale și diferența dintre aviz și volumul/specia constatată; verifică toleranțele și excepțiile.' },
        { critical: true, text: 'Dacă este necesar cubaj/inventariere tehnică, solicită personal silvic/specialist competent. Consemnează metoda, speciile, sortimentele, dimensiunile, volumul, toleranțele și persoanele care au făcut determinarea.' },
        { critical: true, text: 'Pentru transport fără document ori fără proveniență legală: 0,1–5,00 mc poate intra în regimul contravențional al art. 19 alin. (2) L. 171/2010; de la 5,01 mc începe pragul infracțiunii art. 151 alin. (2) L. 331/2024. Verifică distinct diferența de minimum 20% și minimum 5,01 mc (art. 151 alin. (3)) și transportul repetat (alin. (4), OUG 63/2025).' },
        { critical: true, text: 'La contravenție, stabilește persoana răspunzătoare potrivit art. 19 alin. (10) și identifică proprietarul materialelor confiscate potrivit alin. (10^1). Nu sancționa automat conducătorul vehiculului.' },
        { critical: true, text: 'Pentru infracțiunile art. 151 alin. (2)–(4), verifică confiscarea obligatorie a bunurilor folosite, inclusiv mijlocul de transport (alin. (5)). Această măsură nu se extinde automat la orice contravenție.' },
        { critical: true, text: 'Materialele lemnoase confiscate în natură se predau în custodie ocolului silvic cel mai apropiat, potrivit art. 152 alin. (1), iar transportatorul le duce la locul indicat. Documentează predarea și custodia.' },
        { critical: false, text: 'Nu folosi SUMAL 3.0 ca sistem în vigoare: la 11.12.2026 proiectul ministerial este în consultare; verifică din nou adoptarea înainte de a actualiza procedura. Modelul PV Silvic rămâne ciornă până la verificarea facsimilului oficial curent.' }
      ]
    },
    {
      id: 'chk-opp-217', icon: '🏠', branch: ['all', 'op'],
      title: '6. Intervenție violență domestică & OPP (120h inițial; posibilă prelungire)', ref: 'Legea 217/2003 art. 28–35, 47 · Legea 232/2025 · Ordin MAI 146/2018',
      steps: [
        { critical: true, text: 'Verifică sesizarea și pericolul imediat; solicită sprijin medical/alte resurse când situația o cere. Accesul fără acord într-un spațiu privat se face numai în condițiile exprese ale art. 29 alin. (2) din Legea 217/2003.' },
        { critical: true, text: 'Obține și consemnează probele permise de art. 29: constatări proprii, declarații, înregistrări și înscrisuri. Identifică nevoile de protecție ale copiilor și persoanelor vulnerabile.' },
        { critical: true, text: 'Completează formularul oficial de evaluare a riscului conform Ordinului 146/2.578/2018: minimum 2 răspunsuri DA la întrebările 1–7 sau, dacă nu sunt atinse, minimum 6 răspunsuri DA la întrebările 8–21. Dacă victima nu poate răspunde, folosește probele disponibile potrivit metodologiei.' },
        { critical: true, text: 'Verifică separat condițiile legale pentru emiterea OPP. Dacă nu sunt îndeplinite, informează victima despre posibilitatea cererii de ordin de protecție la instanță și pune-i la dispoziție formularul legal.' },
        { critical: true, text: 'Dacă emiți OPP, dispune numai măsurile art. 31: evacuare + reintegrare împreună; distanță determinată; monitorizare electronică numai cu distanță și acordul persoanei protejate pentru dispozitiv; predarea armelor. Nu introduce interdicția generală de contact ca măsură OPP.' },
        { critical: true, text: 'Comunică ordinul victimei și agresorului potrivit art. 33; consemnează refuzul de primire/semnare și situațiile speciale. OPP are inițial 5 zile/120 de ore de la emitere.' },
        { critical: true, text: 'Înaintează OPP, formularul de risc și probele la parchet în 24 de ore. Procurorul decide asupra menținerii măsurilor în 48 de ore de la emitere; urmărește soluția și comunicările.' },
        { critical: true, text: 'Dacă procurorul confirmă și înaintează ordinul la judecătorie, aplică art. 34 alin. (7), modificat prin Legea 232/2025: măsurile se prelungesc de drept până la soluționarea în primă instanță. Nu considera că expiră automat la 120 de ore.' },
        { critical: false, text: 'La încălcarea măsurilor, verifică art. 47 alin. (2); dacă există o condamnare/infracțiune anterioară de același tip, verifică și agravarea de la alin. (3). Informează superiorul și sesizează structura competentă potrivit legii.' }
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
      id: 'chk-legitimare-sediu', icon: '🛡️', branch: ['all', 'op'],
      title: '8. Legitimare, control corporal/bagaj/vehicul & conducere la sediu', ref: 'Legea 218/2002 art. 32^1–32^13',
      steps: [
        { critical: true, text: 'Stabilește și consemnează motivul concret de legitimare din situațiile prevăzute de art. 32^2; comunică verbal persoanei motivul legitimării.' },
        { critical: true, text: 'Stabilește identitatea prin documentele și verificările permise de art. 32^2. Dacă nu se poate, aplică numai măsurile suplimentare prevăzute de lege și consemnează rezultatul.' },
        { critical: true, text: 'Efectuează control corporal/bagaj/vehicul numai pentru scopurile expres prevăzute de art. 32^3. Controlul corporal se face de o persoană de același sex; respectă limitele examinării și demnitatea persoanei.' },
        { critical: true, text: 'În cadrul controlului art. 32^3 nu deschide/citi corespondența și nu accesa telefonul, sistemele informatice sau mediile de comunicare/stocare. Nu confunda controlul cu percheziția procesual penală.' },
        { critical: true, text: 'Consemnează rezultatul controlului în proces-verbal potrivit art. 32^3 alin. (10), semnează potrivit legii și predă copia persoanei/reprezentantului legal.' },
        { critical: true, text: 'Conducerea la sediu este permisă numai în situațiile art. 32^4. Raportează șefului ierarhic cât mai repede după sosire; verificarea situației se face de îndată, iar persoana este lăsată să plece imediat după finalizare dacă nu se dispune altă măsură legală. Nu există un prag generic 8/12 ore pentru această măsură.' },
        { critical: true, text: 'Informează persoana despre motive și drepturile art. 32^6; asigură avocatul, comunicarea către persoana desemnată, medicul și interpretul în condițiile legii. Aplică garanțiile speciale pentru minori și persoane lipsite de capacitate; solicită asistență medicală de urgență când art. 32^5 o impune.' },
        { critical: true, text: 'Întocmește și înregistrează procesul-verbal art. 32^8 cu motivele, măsurile, drepturile, rezultatele controalelor, urmele vizibile de violență, mijloacele de constrângere și momentele temporale; predă copia.' },
        { critical: false, text: 'Dacă folosești mijloace de constrângere, verifică distinct art. 32^9–32^13: necesitate, proporționalitate, gradualitate, avertizare când este cerută, încetare la atingerea scopului, asistență medicală și raportare.' }
      ]
    },
    {
      id: 'chk-pirotehnice-arme', icon: '🧨', branch: ['all', 'op', 'igjr', 'igpf', 'igsu'],
      title: '9. Control Materii Explozive / Pirotehnice & Arme', ref: 'Legea 126/1995 art. 37–38 · Legea 295/2004 · CP art. 342/372', pvModel: 'op',
      steps: [
        { critical: true, text: 'Asigură distanța de siguranță față de surse de foc/scântei; la explozivi industriali/muniție neexplodată → evacuează și cheamă pirotehniști!' },
        { critical: true, text: 'Verifică pe eticheta CE categoria pirotehnică: F1 (contravenție dacă loc/oră interzisă) vs F2, F3, F4, P1, T1/T2 (⛔ INFRACȚIUNE art. 37!).' },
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
        { critical: true, text: 'Minori români la ieșire (L. 248/2005 art. 30, inclusiv alin. 8 spre Schengen): verifică acordul părinților / hotărârea definitivă (cazierul însoțitorului se verifică electronic!).' },
        { critical: true, text: 'Cetățeni terți: verifică valabilitatea pașaportului (≥3 luni după ieșire), viza/permisul și calculul 90 zile / 180 zile.' },
        { critical: false, text: 'Pentru abateri în zona de frontieră (OUG 105/2001): folosește formularul oficial al unității IGPF (ciorna orientativă IGPF din aplicație nu înlocuiește tipizatul oficial) și asigură traducător dacă persoana e cetățean străin.' }
      ]
    },
    {
      id: 'chk-stadion-igjr', icon: '⚔️', branch: ['all', 'igjr', 'op'],
      title: '11. Misiune Competiție Sportivă / Adunare Publică', ref: 'Legea 4/2008 (48h) · Legea 60/1991 · Legea 550/2004', pvModel: 'igjr',
      steps: [
        { critical: true, text: 'Verifică perimetrul de acces: interzis alcool, sticle, obiecte contondente, materiale pirotehnice, bannere interzise.' },
        { critical: true, text: 'Pentru pirotehnice F2–F4 / P1 / torțe: sesizare penală art. 37 L. 126/1995 + predare probe video.' },
        { critical: true, text: 'La contravenții pe stadion (L. 4/2008): consemnează în „⚔️ PV Jandarmerie” sancțiunea complementară de interdicție acces (6 luni–3 ani) și termenul special de plată de 48 de ore (nu 15 zile)!' },
        { critical: true, text: 'În caz de violențe colective la adunări publice: efectuează cele 3 somații legale clare înainte de intervenția în forță!' }
      ]
    },
    {
      id: 'chk-isu-psi', icon: '🚒', branch: ['all', 'igsu'],
      title: '12. Control Prevenire P.S.I. & Protecție Civilă (ISU — OUG 17/2026)', ref: 'Legea 307/2006 (OUG 17/2026) · Legea 481/2004 · HG 537/2007 · HG 915/2015', pvModel: 'igsu',
      steps: [
        { critical: true, text: 'Verifică datele operatorului economic (CUI, J, sediu, reprezentant legal — verificabil rapid în ANAF/ONRC).' },
        { critical: true, text: 'Verifică autorizația de securitate la incendiu (încadrare HG 571/2016) și scenariul de securitate.' },
        { critical: true, text: 'Inspectează căile de evacuare (uși descuiate/neblocate — OUG 17/2026: 10.000–20.000 lei + oprire 60 zile la repetare), iluminatul, hidranții și notificarea defectărilor în 24h / remediere 72h.' },
        { critical: true, text: 'Respectă interdicțiile OUG 17/2026: FĂRĂ avertisment dacă minimul >2.500 lei; FĂRĂ plata ½ în 15 zile la art. 45 pct. V (20k–50k) și pct. VI (30k–100k)!' },
        { critical: true, text: 'La încălcări grave (HG 915/2015): dispune oprirea funcționării, aplică sigiliul ISU (ruperea = art. 260 CP!) și comunică în 48h la ONRC și Prefect.' },
        { critical: false, text: 'Consemnează deficiențele și termenele de remediere în „🚒 PV ISU / P.S.I.” + nota de control.' }
      ]
    },
    {
      id: 'chk-anp-incident', icon: '🔒', branch: ['all', 'anp'],
      title: '13. Control Acces & Obiecte Interzise în Penitenciar (ANP)', ref: 'Legea 254/2013 art. 185–186 (48h) · Legea 145/2019 · HG 157/2016 · CP art. 285–286', pvModel: 'anp',
      steps: [
        { critical: true, text: 'Oprește imediat introducerea obiectului, identifică persoana (vizitator/terț/deținut), anunță șeful de tură și conservă imaginile video.' },
        { critical: true, text: 'Delimitare PENAL vs CONTRAVENȚIE: telefon/SIM/GPS/stocare date/alcool/obiecte periculoase → INFRACȚIUNE art. 185 L. 254/2013 (6 luni–3 ani; personal implicat 1–5 ani) — NU întocmi PV contravențional!' },
        { critical: true, text: 'Droguri/substanțe psihoactive sau arme → sigilare imediată cu lanț de custodie și sesizare organe penale (L. 143/2000 / art. 342 CP).' },
        { critical: true, text: 'Alte bunuri interzise de HG 157/2016 (în afara art. 185) → CONTRAVENȚIE art. 186 L. 254/2013: 100–500 lei + confiscare + plată ½ din minim în 48 DE ORE (art. 186 alin. 4), constatată de personalul ANP desemnat de director!' },
        { critical: false, text: 'Inventariază și predă pe bază de dovadă bunurile confiscate / probele sigilate și înregistrează raportul de incident.' }
      ]
    }
  ];

  /* ---------- 24 Întrebări Quiz Reinstruire pe 6 categorii ---------- */
  var QUIZ_CATS = [
    { id: 'all', name: 'Toate (24)' },
    { id: 'pv', name: 'OG 2/2001 & PV' },
    { id: 'rutier', name: 'Rutieră' },
    { id: 'penal', name: 'Penal & Flagrant' },
    { id: 'op', name: 'OP & Violență' },
    { id: 'special', name: 'Silvic / Arme / Explozivi' },
    { id: 'arme', name: 'Frontieră / IGJR / ISU / ANP' }
  ];

  var QUIZ = [
    { id: 'q1', cat: 'pv', q: 'Care dintre următoarele omisiuni atrage NULITATEA ABSOLUTĂ a PV conform OG 2/2001 art. 17?',
      options: ['Lipsa ocupației contravenientului', 'Lipsa datei săvârșirii faptei sau a semnăturii agentului constatator', 'Lipsa numărului de telefon'], correct: 1,
      explain: 'Art. 17 OG 2/2001 prevede expres nulitatea absolută pentru lipsa: numelui agentului, numelui/denumirii contravenientului, faptei săvârșite, datei comiterii și semnăturii agentului.' },
    { id: 'q2', cat: 'pv', q: 'Contravenientul refuză să semneze PV-ul. Poate semna colegul tău din patrulă ca martor asistent?',
      options: ['Da, dacă are bodycam pornit', 'Nu — art. 19 alin. (2) OG 2/2001 interzice ca martorul să fie un alt agent constatator', 'Da, dacă amenda e sub 1.000 lei'], correct: 1,
      explain: 'Art. 19 alin. (2) OG 2/2001 interzice expres ca un alt agent constatator să aibă calitatea de martor. Dacă nu există martor civil, se consemnează concret motivele obiective.' },
    { id: 'q3', cat: 'pv', q: 'Un minor de 15 ani comite o contravenție cu amendă legală 1.000–2.000 lei. Cât este minimul legal și cât poate plăti în 15 zile?',
      options: ['Nu răspunde contravențional sub 16 ani', 'Minim 500 lei (limitele la ½), iar ½ din minim în 15 zile = 250 lei', 'Minim 1.000 lei, plătit de părinți'], correct: 1,
      explain: 'Conform OG 2/2001 art. 11 alin. (2), între 14 și 18 ani limitele se reduc la jumătate (500–1.000 lei), deci ½ din minim în 15 zile este 250 lei.' },
    { id: 'q4', cat: 'pv', q: 'Când contravenientul nu este prezent sau refuză primirea fără înregistrare audio-video, în ce termen se comunică PV-ul potrivit art. 25 alin. (1^2)?',
      options: ['15 zile de la faptă', 'Cel mult 2 luni de la data încheierii PV-ului', '6 luni de la data aplicării sancțiunii'], correct: 1,
      explain: 'Art. 25 alin. (1^2), introdus prin OUG 7/2026, stabilește termenul de cel mult 2 luni de la încheiere pentru aceste situații. Refuzul de primire înregistrat audio-video, când persoana este prezentă, se consideră comunicare pe loc conform alin. (1^1).' },
    { id: 'q5', cat: 'pv', q: 'Poți sancționa de două ori exact aceeași faptă contravențională în cadrul aceluiași PV?',
      options: ['Da, pentru a dubla amenda', 'Nu — pe același PV (concurs, art. 10) se pot reține doar fapte DISTINCTE', 'Da, dacă contravenientul e recidivist'], correct: 1,
      explain: 'Principiul „non bis in idem” și art. 10 OG 2/2001 permit cumulul sancțiunilor doar pentru contravenții distincte săvârșite de aceeași persoană.' },

    { id: 'q6', cat: 'rutier', q: 'Ce tip de dovadă înlocuitoare eliberezi la reținerea permisului pentru alcoolemie contravențională (0,24 mg/l aer expirat)?',
      options: ['Dovadă CU drept de circulație 15 zile', 'Dovadă FĂRĂ drept de circulație', 'Nu se reține permisul sub 0,40 mg/l'], correct: 1,
      explain: 'Conform art. 111 alin. (3) OUG 195/2002, pentru conducerea sub influența alcoolului se eliberează ÎNTOTDEAUNA dovadă FĂRĂ drept de circulație.' },
    { id: 'q7', cat: 'rutier', q: 'Un șofer depășește viteza legală cu +55 km/h (ex. 105 km/h în localitate). Ce sancțiune și ce dovadă primește?',
      options: ['Clasa III (6–8 pct), suspendare 60 zile, dovadă fără drept', 'Clasa IV (9–20 pct), suspendare 90 zile, dovadă CU drept de circulație 15 zile', 'Dosar penal art. 334 CP'], correct: 1,
      explain: 'Depășirea cu >50 km/h atrage Clasa IV (9–20 pct) + suspendare 90 zile (120 zile la >70 km/h) + dovadă CU drept de circulație 15 zile.' },
    { id: 'q8', cat: 'rutier', q: 'Șoferul are 0,28 mg/l în aerul expirat și solicită recoltarea de probe biologice de sânge (art. 88 alin. 3 OUG 195/2002). Cum procedezi?',
      options: ['Refuzi, deoarece sub 0,40 mg/l nu are dreptul', 'Îl conduci la unitatea medicală pentru recoltare și nu finalizezi PV-ul până la rezultatul IML', 'Întocmești PV-ul pe loc și îi spui să meargă singur la spital'], correct: 1,
      explain: 'Art. 88 alin. (3) OUG 195/2002 conferă conducătorului auto dreptul expres de a solicita recoltarea de mostre biologice și între 0,01–0,40 mg/l!' },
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

    { id: 'q13', cat: 'op', q: 'La o intervenție de violență domestică, formularul indică 3 răspunsuri DA la întrebările 1–7, iar probele susțin riscul iminent. Ce urmează?',
      options: ['Nu se ia nicio măsură fără plângere penală', 'Se verifică toate condițiile art. 28 și se emite OPP dacă sunt întrunite; se transmite la parchet în 24h', 'Se aplică automat și interdicția generală de contact în OPP'], correct: 1,
      explain: 'Pragul de 2 răspunsuri DA la întrebările 1–7 este îndeplinit, dar emiterea depinde de evaluarea situației de fapt și de condițiile art. 28. OPP se transmite la parchet în 24h; dacă procurorul îl înaintează judecătoriei, art. 34 alin. (7), modificat prin Legea 232/2025, prelungește măsurile până la soluția în primă instanță.' },
    { id: 'q14', cat: 'op', q: 'Agresorul evacuat prin Ordin de Protecție Provizoriu revine la ușa victimei a doua zi. Ce faptă săvârșește?',
      options: ['Contravenție Legea 61/1991', 'INFRACȚIUNE — art. 47 Legea 217/2003 (încălcarea ordinului de protecție, 6 luni–5 ani)', 'Nu e faptă dacă e proprietarul apartamentului'], correct: 1,
      explain: 'Nerespectarea oricărei măsuri din OPP/OP constituie infracțiune (art. 47 Legea 217/2003), indiferent de dreptul de proprietate asupra locuinței.' },
    { id: 'q15', cat: 'op', q: 'Cum se aplică durata conducerii administrative la sediul poliției potrivit art. 32^4 din Legea 218/2002?',
      options: ['Există un plafon general de 8 ore, extensibil la 12 ore', 'Verificările se fac de îndată, iar persoana pleacă imediat după finalizare dacă nu se dispune altă măsură legală', 'Persoana poate fi ținută automat 24 de ore'], correct: 1,
      explain: 'Art. 32^4 alin. (4)–(5) impune verificarea de îndată și permiterea plecării imediat după finalizare, dacă nu se dispune o altă măsură legală; nu instituie pragul generic 8/12 ore.' },

    { id: 'q16', cat: 'special', q: 'O persoană deține și aprinde fără autorizație petarde/baterii categoria F3 sau P1 (Legea 126/1995, modif. L. 92/2025). Ce încadrare are?',
      options: ['Contravenție Legea 61/1991', 'INFRACȚIUNE — art. 37 alin. (2) Legea 126/1995 (închisoare 1–5 ani, fără drept)', 'Contravenție 200 lei'], correct: 1,
      explain: 'După Legea nr. 92/2025 (09.08.2025), art. 37 alin. (2) L. 126/1995 pedepsește cu închisoare 1–5 ani operațiunile fără drept cu articole pirotehnice categoriile F2–F4, T1–T2, P1–P2.' },
    { id: 'q17', cat: 'special', q: 'Care este pragul de volum de la care transportul fără aviz sau fără proveniență legală intră în sfera art. 151 alin. (2) din Codul silvic?',
      options: ['Peste 10,00 mc', 'De la 5,01 mc', 'Orice volum, fără excepție'], correct: 1,
      explain: 'Art. 151 alin. (2) din Legea nr. 331/2024 stabilește prima tranșă penală la 5,01–10,00 mc; pragurile următoare sunt 10,01–20,00 mc și minimum 20,01 mc. Se verifică distinct diferențele de volum și transportul repetat.' },
    { id: 'q18', cat: 'special', q: 'Ce sistem de trasabilitate este în vigoare la 12 decembrie 2026, în lipsa adoptării proiectului SUMAL 3.0?',
      options: ['SUMAL 3.0, deja operațional', 'SUMAL 2.0; proiectul SUMAL 3.0 nu se aplică până la adoptare și intrare în vigoare', 'Niciun sistem informatic'], correct: 1,
      explain: 'Ministerul Mediului a publicat la 8 mai 2026 proiectul de norme pentru SUMAL 3.0 în consultare publică. Proiectul nu înlocuiește normele și sistemul aplicabil până la adoptare și intrare în vigoare.' },

    { id: 'q19', cat: 'arme', q: 'La ieșirea din România a unui minor român însoțit de un bunic (însoțitor major), mai trebuie prezentat cazierul judiciar pe hârtie?',
      options: ['Da, obligatoriu în original și legalizat', 'Nu — polițistul de frontieră verifică electronic în bazele de date, rămânând obligatorie declarația notarială a ambilor părinți', 'Nu este necesară nicio declarație'], correct: 1,
      explain: 'Conform modificărilor Legii 248/2005, cazierul judiciar al însoțitorului se consultă electronic de către polițistul de frontieră, nefiind necesară prezentarea în format fizic.' },
    { id: 'q20', cat: 'arme', q: 'Înainte de intervenția în forță pentru dispersarea unei adunări publice violente (Legea 60/1991), câte somații legale trebuie efectuate?',
      options: ['Una singură', 'Trei somații legale clare (ultima însoțită de semnal luminos/acustic)', 'Nicio somație'], correct: 1,
      explain: 'Art. 20–22 din Legea 60/1991 impun efectuarea a 3 somații legale clare prin mijloace de amplificare (cu excepția atacului nemijlocit asupra forțelor de ordine).' },
    { id: 'q21', cat: 'rutier', q: 'Conform OUG nr. 7/2026 (art. 95 alin. 1^1 OUG 195/2002), poate polițistul rutier să aplice AVERTISMENT la trecerea pe roșu sau la depășirea vitezei cu >50 km/h?',
      options: ['Da, la prima abatere', 'NU — avertismentul este INTERZIS prin lege pentru orice contravenție sancționată și cu suspendarea dreptului de a conduce', 'Da, doar dacă șoferul recunoaște fapta'], correct: 1,
      explain: 'OUG nr. 7/2026 (art. 95 alin. 1^1 OUG 195/2002) interzice expres aplicarea sancțiunii avertismentului pentru contravențiile care atrag și măsura complementară a suspendării exercitării dreptului de a conduce.' },
    { id: 'q22', cat: 'arme', q: 'Conform OUG nr. 17/2026 (modificare Legea 307/2006), poate operatorul economic sancționat pentru funcționare fără autorizație ISU (art. 45 pct. V: 20.000–50.000 lei) să plătească ½ din minim în 15 zile?',
      options: ['Da, regula OG 2/2001 se aplică mereu', 'NU — OUG nr. 17/2026 exclude plata ½ din minim pentru art. 45 pct. V și VI și interzice avertismentul pentru amenzi cu minim >2.500 lei', 'Da, dar în 48 de ore'], correct: 1,
      explain: 'OUG nr. 17/2026 (Legea 307/2006) elimină posibilitatea achitării a ½ din minim în 15 zile pentru contravențiile grave de la art. 45 pct. V (20.000–50.000 lei) și pct. VI (30.000–100.000 lei) și interzice avertismentul la contravenții cu minim >2.500 lei.' },
    { id: 'q23', cat: 'arme', q: 'La controlul accesului într-un penitenciar (ANP), un vizitator încearcă să introducă un telefon mobil. Cum se încadrează și care este diferența față de art. 186 L. 254/2013?',
      options: ['Contravenție art. 186 (100–500 lei)', 'INFRACȚIUNE art. 185 L. 254/2013 (6 luni–3 ani sau amendă); art. 186 (100–500 lei + ½ în 48h) vizează doar ALTE bunuri interzise de HG 157/2016', 'Doar interdicție vizită fără răspundere'], correct: 1,
      explain: 'Art. 185 Legea 254/2013 incriminează ca infracțiune introducerea ilicită de telefoane, SIM, GPS, medii stocare sau alcool; art. 186 sancționează contravențional (100–500 lei + confiscare + termen 48h) doar celelalte bunuri interzise de regulament.' },
    { id: 'q24', cat: 'op', q: 'O victimă este amenințată și hărțuită de un vecin sau fost partener care NU este membru de familie. Se poate emite Ordin de Protecție Provizoriu (OPP)?',
      options: ['Nu, OPP există doar pentru membrii de familie', 'DA — în temeiul Legii nr. 26/2024 privind ordinul de protecție extins (5 zile OPP; încălcarea = infracțiune art. 18, 6 luni–5 ani)', 'Doar cu avizul primăriei'], correct: 1,
      explain: 'Legea nr. 26/2024 extinde ordinul de protecție provizoriu (5 zile) și ordinul de protecție judecătoresc la orice agresor din afara familiei; încălcarea măsurilor constituie infracțiune (art. 18, 6 luni–5 ani).' }
  ];

  return {
    GUIDE_CATS: GUIDE_CATS,
    CHAPTERS: CHAPTERS,
    FIELD_PROCEDURES: FIELD_PROCEDURES,
    CHECKLISTS: CHECKLISTS,
    QUIZ_CATS: QUIZ_CATS,
    QUIZ: QUIZ
  };
});
