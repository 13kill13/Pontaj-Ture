/* Pontaj Ture — Modul Operativ: Catalog legislativ structurat pe categorii & acte normative,
   fișe operative originale (cu link oficial legislatie.just.ro), bibliotecă Tipizate & Modele
   (completate & albe) și Ghid rapid operativ. 100% offline. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OperativeLaws = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CATEGORIES = [
    { id: 'all', icon: '📚', name: 'Toate categoriile' },
    { id: 'rutier', icon: '🚗', name: 'Rutier & Trafic' },
    { id: 'op', icon: '🛡️', name: 'Ordine Publică' },
    { id: 'frontiera', icon: '🛂', name: 'Frontieră & Străini' },
    { id: 'silvic', icon: '🌲', name: 'Silvic, Mediu & Construcții' },
    { id: 'isu', icon: '🔥', name: 'ISU / PSI' },
    { id: 'procedura', icon: '⚖️', name: 'OG 2/2001 & Procedură' },
    { id: 'altele', icon: '📌', name: 'Arme / Explozivi / Evidență' },
    { id: 'penal', icon: '🚨', name: 'Alerte Penale (Infracțiuni)' }
  ];

  var PFR = "l126 l8 l349 l295 l248 oug155 oug55 oug194 oug97 oug102 hg1175 hg1061 l61 oug105 l176 l407".split(" ");
  var ACTS = [
    {"id": "l8", "cat": "altele", "code": "Legea 8/1996", "icon": "📖", "title": "Dreptul de autor și drepturile conexe", "url": "https://legislatie.just.ro/Public/DetaliiDocument/259087", "summary": "Referință din tabelul PFR. Verifică forma aplicabilă la data faptei, limitele de competență și sancțiunea înainte de încadrare."},
    {"id": "oug155", "cat": "altele", "code": "OUG 155/2001", "icon": "📖", "title": "Gestionarea câinilor fără stăpân", "url": "https://legislatie.just.ro/Public/DetaliiDocument/269451", "summary": "Referință din tabelul PFR. Verifică forma aplicabilă la data faptei, limitele de competență și sancțiunea înainte de încadrare."},
    {"id": "oug102", "cat": "frontiera", "code": "OUG 102/2005", "icon": "📖", "title": "Libera circulație a cetățenilor UE și SEE", "url": "https://legislatie.just.ro/Public/DetaliiDocumentAfis/63411", "summary": "Referință din tabelul PFR. Verifică forma aplicabilă la data faptei, limitele de competență și sancțiunea înainte de încadrare."},
    {"id": "hg1175", "cat": "rutier", "code": "HG 1175/2007", "icon": "📖", "title": "Norme de transport rutier al mărfurilor periculoase", "url": "https://legislatie.just.ro/Public/DetaliiDocumentAfis/312690", "summary": "Referință din tabelul PFR. Verifică forma aplicabilă la data faptei, limitele de competență și sancțiunea înainte de încadrare."},
    {"id": "hg1061", "cat": "silvic", "code": "HG 1061/2008", "icon": "📖", "title": "Transportul deșeurilor periculoase și nepericuloase", "url": "https://legislatie.just.ro/Public/DetaliiDocument/97706", "summary": "Referință din tabelul PFR. Verifică forma aplicabilă la data faptei, limitele de competență și sancțiunea înainte de încadrare."},
    {"id": "l176", "cat": "silvic", "code": "Legea 176/2024", "icon": "📖", "title": "Pescuitul și protecția resursei acvatice vii", "url": "https://legislatie.just.ro/Public/DetaliiDocumentAfis/283479", "summary": "Art. 51 lit. a)–e) · permis, condiții, refuz, cotă și unelte. Art. 58 stabilește competența, art. 59 regimul bunurilor. Pentru art. 52–57 consultă actul integral."},
    {"id": "l407", "cat": "silvic", "code": "Legea 407/2006", "icon": "📖", "title": "Vânătoarea și protecția fondului cinegetic", "url": "https://legislatie.just.ro/Public/DetaliiDocument/317391", "summary": "Referință din tabelul PFR. Verifică forma aplicabilă la data faptei, limitele de competență și sancțiunea înainte de încadrare."},
    { id:'l143', cat:'penal', icon:'⚖️', code:'Legea 143/2000', title:'Trafic și consum ilicit de droguri', url:'https://legislatie.just.ro/Public/DetaliiDocument/295513', summary:'Distinge operațiunea și destinația pentru consum propriu.' },
    { id:'l254', cat:'penal', icon:'⚖️', code:'Legea 254/2013', title:'Executarea pedepselor și măsurilor privative de libertate', url:'https://legislatie.just.ro/Public/DetaliiDocumentAfis/150699', summary:'Verifică forma în vigoare și condițiile speciale.' },
    { id:'aer', cat:'altele', icon:'✈️', code:'Codul aerian (Legea 21/2020)', title:'Aeronave fără pilot', url:'https://legislatie.just.ro/Public/DetaliiDocumentAfis/223897', summary:'Text inițial. Verifică forma consolidată și reglementările europene aplicabile.' },
    {id:'oug34',cat:'op',icon:'☎',code:'OUG 34/2008',title:'Sistemul național unic pentru apeluri de urgență',url:'https://legislatie.just.ro/Public/DetaliiDocument/90817',summary:'Verifică separat apelarea abuzivă și alertarea falsă.'},
    { id: 'og2', cat: 'procedura', icon: '⚖️', code: 'OG 2/2001', title: 'Regimul juridic al contravențiilor', url: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/307794', summary: 'Actul-cadru pentru întocmirea PV, nulitate absolută (art. 17), martor asistent (art. 19), minori (art. 11), ½ în 15 zile (art. 28) și plângere (art. 31).' },
    { id: 'l61', cat: 'op', icon: '🛡️', code: 'Legea 61/1991 (r)', title: 'Norme de conviețuire socială, ordine și liniște publică', url: 'https://legislatie.just.ro/Public/DetaliiDocument/125693', summary: 'Tulburarea liniștii publice, refuz de legitimare, injurii, consum alcool în spații publice, apelare abuzivă, petreceri zgomotoase.' },
    { id: 'oug195', cat: 'rutier', icon: '🚗', code: 'OUG 195/2002', title: 'Circulația pe drumurile publice (Codul Rutier)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/316857', summary: 'Clasele de sancțiuni I–V, viteză, oprire/staționare, anvelope iarnă, folii, pietoni, puncte penalizare, reținere permis/certificat, alcoolemie contravențională.' },
    { id: 'l132', cat: 'rutier', icon: '📄', code: 'Legea 132/2017', title: 'Asigurarea obligatorie RCA', url: 'https://legislatie.just.ro/Public/DetaliiDocument/304493', summary: 'Circulația fără poliță RCA valabilă — amendă fixă + reținere certificat de înmatriculare și plăcuțe.' },
    { id: 'og15', cat: 'rutier', icon: '🛣️', code: 'OG 15/2002', title: 'Tariful de utilizare a rețelei de drumuri (Rovinietă)', url: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/301686', summary: 'Circulația fără rovinietă / TollRo valabilă pe drumurile naționale și autostrăzi.' },
    { id: 'oug105', cat: 'frontiera', icon: '🛂', code: 'OUG 105/2001', title: 'Frontiera de stat a României', url: 'https://legislatie.just.ro/Public/DetaliiDocument/292545', summary: 'Regimul zonei de frontieră, fâșiei de protecție, PTF, avize de activitate, documente și control la trecerea frontierei.' },
    { id: 'oug194', cat: 'frontiera', icon: '🌍', code: 'OUG 194/2002', title: 'Regimul străinilor în România', url: 'https://legislatie.just.ro/Public/DetaliiDocument/309238', summary: 'Șederea legală, vize, declarații de găzduire, documente de identitate ale cetățenilor terți.' },
    { id: 'l248', cat: 'frontiera', icon: '✈️', code: 'Legea 248/2005', title: 'Libera circulație a cetățenilor români în străinătate', url: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/63704', summary: 'Condiții de ieșire din țară pentru cetățeni români și minori însoțiți / neînsoțiți.' },
    { id:'l331',cat:'silvic',icon:'🌳',code:'Legea 331/2024',title:'Codul silvic',url:'https://legislatie.just.ro/public/DetaliiDocument/293218',summary:'Tăierea și distrugerea vegetației din fondul forestier național. Delimitarea de contravențiile din Legea 171/2010.' },
    { id: 'l171', cat: 'silvic', icon: '🌲', code: 'Legea 171/2010', title: 'Stabilirea și sancționarea contravențiilor silvice (Materiale lemnoase & SUMAL 2.0)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/293248', summary: 'Transportul și deținerea materialelor lemnoase fără proveniență legală / aviz SUMAL 2.0, diferențe de volum, confiscare lemn și reținere mijloc de transport (PV Silvic dedicat!).' },
    { id: 'l126', cat: 'altele', icon: '🧨', code: 'Legea 126/1995', title: 'Regimul materiilor explozive și articolelor pirotehnice', url: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/307799', summary: 'Regimul materiilor explozive, petardelor și articolelor pirotehnice (categorii F1–F4, P1, T1): distincție între contravenții (art. 38) și infracțiuni (art. 37).' },
    { id: 'l295', cat: 'altele', icon: '🎯', code: 'Legea 295/2004', title: 'Regimul armelor și al munițiilor', url: 'https://legislatie.just.ro/Public/DetaliiDocument/307798', summary: 'Deținerea, portul, păstrarea, viza permisului de armă letală/neletală și distincția față de infracțiunea de nerespectare a regimului armelor (art. 342 CP).' },
    { id: 'l217', cat: 'op', icon: '🏠', code: 'Legea 217/2003 (r)', title: 'Prevenirea și combaterea violenței domestice (Ordin protecție provizoriu)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/44014', summary: 'Formularul de evaluare a riscului, emiterea Ordinului de Protecție Provizoriu (5 zile) de către polițist și sancționarea încălcării acestuia (infracțiune art. 47).' },
    { id: 'l4', cat: 'op', icon: '🏟️', code: 'Legea 4/2008', title: 'Prevenirea violenței cu ocazia competițiilor sportive', url: 'https://legislatie.just.ro/Public/DetaliiDocument/311788', summary: 'Interdicții pe stadioane, acces cu pirotehnice/alcool, pătrundere pe suprafața de joc, sancțiune complementară interdicție acces.' },
    {id:'hg537',cat:'isu',icon:'🔥',code:'HG 537/2007',title:'Contravenții la normele de prevenire și stingere a incendiilor',url:'https://legislatie.just.ro/Public/DetaliiDocument/82739',summary:'Verifică încadrarea concretă și limitele prevăzute de hotărâre.'},
    { id: 'l307', cat: 'isu', icon: '🔥', code: 'Legea 307/2006', title: 'Apărarea împotriva incendiilor (PSI / ISU)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/309352', summary: 'Ardere vegetație/miriști, blocare căi de evacuare, lipsă autorizație PSI, fumat în zone cu risc.' },
    { id: 'oug92', cat: 'silvic', icon: '♻️', code: 'OUG 92/2021', title: 'Regimul deșeurilor (abandonare, incendiere, îngropare)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/311747', summary: 'Abandonarea, aruncarea sau eliminarea deșeurilor în afara spațiilor autorizate, precum și infracțiunea de incendiere/îngropare deșeuri (art. 66).' },
    { id: 'l50', cat: 'silvic', icon: '🏗️', code: 'Legea 50/1991', title: 'Autorizarea executării lucrărilor de construcții', url: 'https://legislatie.just.ro/Public/DetaliiDocument/1515', summary: 'Executarea ori desființarea lucrărilor de construcții fără autorizație sau cu nerespectarea acesteia.' },
    { id: 'oug55', cat: 'altele', icon: '🐕', code: 'OUG 55/2002', title: 'Regimul de deținere al câinilor periculoși sau agresivi', url: 'https://legislatie.just.ro/Public/DetaliiDocument/222907', summary: 'Acces fără lesă și botniță în spații publice, lipsă înregistrare la poliție.' },
    { id: 'l349', cat: 'altele', icon: '🚭', code: 'Legea 349/2002', title: 'Prevenirea efectelor consumului produselor din tutun', url: 'https://legislatie.just.ro/Public/DetaliiDocument/289674', summary: 'Fumatul în spații publice închise, mijloace de transport, locuri de joacă.' },
    { id: 'oug97', cat: 'altele', icon: '🪪', code: 'OUG 97/2005', title: 'Evidența, domiciliul, reședința și actele de identitate', url: 'https://legislatie.just.ro/Public/DetaliiDocument/316927', summary: 'Solicitarea unui nou act înainte de expirare, nedeclararea schimbării domiciliului/reședinței.' },
    { id: 'cp', cat: 'penal', icon: '🚨', code: 'Codul Penal (L. 286/2009)', title: 'Alerte frecvente de infracțiuni în teren', url: 'https://legislatie.just.ro/Public/DetaliiDocument/317405', summary: 'Situații în care NU se aplică PV contravențional, ci se întocmește PV de constatare a infracțiunii și se sesizează organele de urmărire penală.' }
  ];

  /* ---------- Fapte suplimentare + Procedură OG 2/2001 + Alerte Penale ---------- */
  var EXTRA_OFFENSES = [
    // OG 2/2001 — Articole cheie de procedură (ghid operativ rapid)
    {
      id: 'og2-art17', cat: 'procedura', actId: 'og2', branch: ['igpf', 'rutiera', 'op', 'igjr', 'igsu', 'general'], defaultModel: 'general',
      law: 'OG 2/2001', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/307794',
      prevArt: 'art. 17', sancArt: 'Nulitate absolută',
      title: 'Cazurile de nulitate absolută ale Procesului-Verbal',
      classification: 'Regulă imperativă de procedură (constatată și din oficiu de instanță)',
      legalSummary: 'Art. 17. Verifică numele și prenumele agentului, identitatea persoanei fizice (nume, prenume și CNP dacă i-a fost atribuit) ori denumirea și sediul persoanei juridice, fapta, data comiterii și semnătura agentului. Lipsa uneia dintre aceste mențiuni atrage nulitatea, constatabilă și din oficiu.',
      fieldGuide: 'Compară fiecare exemplar cu datele din actele prezentate. Calitatea și instituția agentului sunt cerute de art. 16 alin. (1).',
      competenceConst: 'Toți agenții constatatori', competenceApply: 'Instanța de judecată verifică din oficiu',
      minLei: 0, maxLei: 0, halfIn15Days: false, isGuideNote: true,
      minorRule: 'Verificați vârsta (CNP) la momentul faptei — sub 14 ani nu există răspundere contravențională (art. 11).',
      complementary: 'Nulitatea relativă (art. 16) necesită dovedirea unei vătămări; cea din art. 17 operează direct.',
      retainsDoc: 'Nu este cazul', pvDescTemplate: '',
      source: 'legislatie.just.ro — OG 2/2001 art. 17',
      keywords: 'nulitate absoluta art 17 semnatura data faptei nume agent contravenient anulare pv instanta'
    },
    {
      id: 'og2-art19', cat: 'procedura', actId: 'og2', branch: ['igpf', 'rutiera', 'op', 'igjr', 'igsu', 'general'], defaultModel: 'general',
      law: 'OG 2/2001', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/307794',
      prevArt: 'art. 19 alin. (1)–(4)', sancArt: 'Procedură semnare & martor',
      title: 'Refuzul semnării, lipsa contravenientului și martorul asistent',
      classification: 'Regulă procedurală obligatorie la încheierea PV',
      legalSummary: 'Dacă contravenientul nu este de față, refuză sau nu poate să semneze, agentul constatator consemnează împrejurarea și o confirmă cu cel puțin un martor (care nu poate fi un alt agent constatator). În lipsa martorului, consemnează motivele. Pentru refuzul sau imposibilitatea semnării înregistrate cu mijloace audio-video ale instituției, alin. (4) permite consemnarea fără confirmarea martorului.',
      fieldGuide: 'Nu scrie formule vagi precum „nu a fost nimeni”. Precizează concret: „ora 02:30, zonă extravilană fără circulație pietonală” sau „persoanele aflate în zonă au refuzat să se legitimeze ca martori”.',
      competenceConst: 'Toți agenții constatatori', competenceApply: 'Obligație la redactare PV',
      minLei: 0, maxLei: 0, halfIn15Days: false, isGuideNote: true,
      minorRule: 'La minori, PV se comunică și părinților / reprezentantului legal dacă nu sunt prezenți.',
      complementary: 'Art. 19 alin. (2) exclude un alt agent constatator.',
      retainsDoc: 'Verifică separat primirea copiei. Refuzul primirii înregistrat în condițiile art. 25 alin. (1¹) valorează comunicare pe loc. Vezi și art. 25–27.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — OG 2/2001 art. 19',
      keywords: 'martor asistent refuz semnare lipsa contravenient motiv obiectiv comunicare posta afisare art 19'
    },
    {
      id: 'og2-art11-28', cat: 'procedura', actId: 'og2', branch: ['igpf', 'rutiera', 'op', 'igjr', 'igsu', 'general'], defaultModel: 'general',
      law: 'OG 2/2001', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/307794',
      prevArt: 'art. 11 & art. 28 & art. 31', sancArt: 'Minori, ½ în 15 zile, Plângere',
      title: 'Regimul minorilor, plata ½ în 15 zile și termenul de plângere',
      classification: 'Reguli generale aplicabile tuturor contravențiilor',
      legalSummary: 'Minorii sub 14 ani nu răspund contravențional; pentru cei între 14 și 18 ani, minimul și maximul amenzii prevăzute de lege se reduc la jumătate. În lipsa unei derogări, contravenientul poate achita în 15 zile de la înmânare/comunicare jumătate din minimul legal al amenzii. Plângerea se depune în 15 zile la judecătoria locului săvârșirii faptei (sau a domiciliului, conform modificărilor în vigoare).',
      fieldGuide: 'Wizard-ul Pontaj Ture reduce automat limitele la ½ când introduci un CNP de minor 14–18 ani și calculează suma de plată în 15 zile.',
      competenceConst: 'Toți agenții constatatori', competenceApply: 'Aplicare generală',
      minLei: 0, maxLei: 0, halfIn15Days: true, isGuideNote: true,
      minorRule: 'Sub 14 ani = fără răspundere; 14–18 ani = limite amendă la ½ (art. 11 alin. (2) și (3)).',
      complementary: 'Prescripția aplicării sancțiunii: 6 luni de la data săvârșirii faptei (art. 13).',
      retainsDoc: 'Menționează clar termenul de 15 zile pentru plata ½ și instanța competentă.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — OG 2/2001 art. 11, 28, 31',
      keywords: 'minor 14 18 jumatate 15 zile ghiseul trezorerie plangere judecatorie prescriptie 6 luni'
    },

    // Legea 61/1991 — Fapte frecvente lipsă anterior
    {
      id: 'op-injurii', cat: 'op', actId: 'l61', branch: ['op', 'igjr', 'igpf'], defaultModel: 'op',
      law: 'Legea 61/1991 (r)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125693',
      prevArt: 'art. 2 pct. 1', sancArt: 'art. 3 alin. (1) lit. b)',
      title: 'Săvârșirea în public de fapte, acte sau gesturi obscene, proferarea de injurii și expresii jignitoare',
      classification: 'Contravenție contra conviețuirii sociale și ordinii publice',
      legalSummary: 'Proferarea în public de injurii, expresii jignitoare sau vulgare, amenințări cu acte de violență împotriva persoanelor ori bunurilor, de natură să tulbure ordinea și liniștea publică sau să provoace indignarea cetățenilor.',
      fieldGuide: 'Descrie exact locul public, cuvintele/gesturile concrete și efectul produs (indignarea persoanelor prezente, tulburarea ordinii). Dacă există amenințare gravă ce produce o stare de temere → verifică art. 206 CP (infracțiune la plângere prealabilă).',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția de Frontieră (în zona de competență), Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 200, maxLei: 1000, halfIn15Days: true,
      minorRule: '14–18 ani: limite reduse la ½ (100–500 lei). Sub 14 ani: nu răspunde.',
      complementary: 'Posibilă conducere la sediu pentru stabilirea identității / încetarea stării de pericol.',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'Aflat în spațiul public (str./zona ___), a proferat injurii și expresii jignitoare la adresa ___, provocând indignarea persoanelor aflate în zonă și tulburând ordinea publică.',
      source: 'legislatie.just.ro — Legea 61/1991 art. 2 pct. 1',
      keywords: 'injurii cuvinte vulgare jigniri scandal gesturi obscene ordine publica 61/1991 pct 1'
    },
    {
      id: "op-112-abuziv",
      cat: "op",
      actId: "oug34",
      branch: ["op", "igjr", "igsu"],
      defaultModel: "op",
      law: "OUG 34/2008",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/90817",
      prevArt: "art. 3 alin. (1) lit. b) și art. 32 alin. (1) lit. b)",
      sancArt: "art. 32 alin. (1) lit. b)",
      title: "Alertarea falsă a agențiilor specializate de intervenție",
      classification: "Contravenție privind sistemul național unic pentru apeluri de urgență",
      legalSummary: "Alertarea falsă a agențiilor specializate de intervenție. Verifică elementele faptei în OUG 34/2008 și diferențiază apelarea abuzivă de alertarea falsă.",
      fieldGuide: "Notează ora exactă a apelului 112, numărul de telefon de pe care s-a apelat, conținutul sesizării și constatările de la fața locului care dovedesc caracterul fals/abuziv.",
      competenceConst: "Verifică instituția și competența potrivit art. 32 din OUG 34/2008.",
      competenceApply: "Agentul constatator",
      minLei: 2000,
      maxLei: 4000,
      halfIn15Days: true,
      minorRule: "Pentru 14–18 ani verifică limitele reduse conform art. 11 OG 2/2001.",
      complementary: "Verifică separat repetarea, sancțiunea alternativă și competența agentului conform art. 32.",
      retainsDoc: "Nu se rețin documente.",
      pvDescTemplate: "La data de ___ ora ___ a fost folosit numărul ___ pentru ___. Descrierea concretă, conținutul comunicării, verificările efectuate și probele ___.",
      source: "legislatie.just.ro — OUG 34/2008 art. 32",
      keywords: "112 apel abuziv alertare falsa gluma urgenta deplasare echipaj",
      paymentRule: "Art. 32 alin. (5) și art. 28 alin. (1) OG 2/2001. Derogarea de la alin. (6) privește numai lit. c) și d)."
    },
    {
      id: 'op-alcool-public', cat: 'op', actId: 'l61', branch: ['op', 'igjr', 'igpf'], defaultModel: 'op',
      law: 'Legea 61/1991 (r)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125693',
      prevArt: 'art. 2 pct. 23', sancArt: 'art. 3 alin. (1) lit. e)',
      title: 'Consumul de băuturi alcoolice în locuri publice neamenajate (drumuri, parcuri, scări bloc)',
      classification: 'Contravenție contra ordinii și liniștii publice',
      legalSummary: 'Consumul de băuturi alcoolice pe drumuri publice, în parcuri, stadioane, instituții de învățământ, mijloace de transport în comun, gări sau alte locuri publice neamenajate și neautorizate pentru desfacerea alcoolului.',
      fieldGuide: 'Specifică exact tipul băuturii alcoolice, recipientul deschis observat și amplasamentul exact (ex. „pe banca din parcul X”, „pe trotuarul din fața blocului Y”).',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția de Frontieră (în zona de competență), Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 100, maxLei: 500, halfIn15Days: true,
      minorRule: '14–18 ani: 50–250 lei. Verifică și cine a vândut/servit alcoolul minorului (art. 2 pct. 21/24)!',
      complementary: 'Încetarea consumului; verifică starea de tulburare a ordinii publice.',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'A fost depistat consumând băuturi alcoolice (___) în spațiul public neamenajat din ___, loc neautorizat pentru consumul de alcool.',
      source: 'legislatie.just.ro — Legea 61/1991 art. 2 pct. 23',
      keywords: 'consum alcool bere bauturi alcoolice parc strada loc public 61/1991 pct 23'
    },
    {
      id: 'op-liniste-zi', cat: 'op', actId: 'l61', branch: ['op', 'igjr'], defaultModel: 'op',
      law: 'Legea 61/1991 (r)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125693',
      prevArt: 'art. 2 pct. 25', sancArt: 'art. 3 alin. (1) lit. b)',
      title: 'Tulburarea fără drept a liniștii locuitorilor prin zgomote, strigăte sau larmă',
      classification: 'Contravenție contra liniștii publice',
      legalSummary: 'Tulburarea fără drept a liniștii locuitorilor prin producerea de zgomote cu orice aparat, obiect sau prin strigăte/larmă în afara intervalelor 22:00–08:00 și 13:00–14:00.',
      fieldGuide: 'Consemnează sursa exactă a zgomotului (boxă, lucrări, petrecere), cum s-a perceput din exterior/casa scării și dacă au fost sesizări ale vecinilor.',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția Locală', competenceApply: 'Agentul constatator',
      minLei: 200, maxLei: 1000, halfIn15Days: true,
      minorRule: '14–18 ani: 100–500 lei.',
      complementary: 'Pentru repetare în 72 de ore de la constatarea primei fapte verifică art. 5 lit. a).',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'A tulburat fără drept liniștea locatarilor din imobilul situat în ___, prin redarea de muzică la intensitate ridicată / producerea de zgomote puternice ce se auzeau din exterior.',
      source: 'legislatie.just.ro — Legea 61/1991 art. 2 pct. 25',
      keywords: 'tulburare liniste zgomot muzica ziua vecini bormasina pct 25 61/1991'
    },

    // OUG 195/2002 — Completări esențiale Cod Rutier




    {
      id: "rut-trotineta-bici",
      title: "Nerespectarea normelor de circulație de către conducătorii de biciclete sau trotinete electrice",
      cat: "rutier",
      actId: "oug195",
      branch: ["rutiera", "op"],
      defaultModel: "rutiera",
      law: "OUG 195/2002",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/316857",
      keywords: "bicicleta trotineta electrica casca trotuar trecere pietoni pasager minor",
      isGuideNote: true,
      reviewNote: "Încadrare de verificat. Fără sancțiune automată.",
      classification: "Orientare",
      prevArt: "Art. 100 alin. (1) pct. 14 și art. 101 alin. (1) pct. 8",
      sancArt: "Verifică ipoteza concretă",
      source: "OUG 195/2002",
      legalSummary: "Identifică regula concretă și verifică distinct art. 100 și 101. Nu există o singură clasă pentru toate abaterile.",
      fieldGuide: "Identifică vehiculul, vârsta, locul și regula încălcată. Verifică dacă ipoteza este enumerată la art. 101 înainte de alegerea clasei.",
      halfIn15Days: false
    },

    // Frontieră & Străini (OUG 105/2001, OUG 194/2002, Legea 248/2005)
    {
      id: 'igpf-sedere-ilegala', cat: 'frontiera', actId: 'oug194', branch: ['igpf', 'op'], defaultModel: 'igpf',
      law: 'OUG 194/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/309238',
      prevArt: 'art. 134 pct. 2', sancArt: 'art. 135 alin. (1) lit. e) pct. (i)',
      title: 'Ședere după încetarea dreptului de ședere în România · 1–30 zile',
      classification: 'Contravenție privind regimul străinilor',
      legalSummary: 'Nerespectarea obligației cetățeanului dintr-un stat terț de a părăsi teritoriul României la expirarea vizei sau a termenului de ședere de 90 de zile într-o perioadă de 180 de zile.',
      fieldGuide: 'Verifică ștampilele de intrare / sistemul EES / pașaportul, calculează exact numărul de zile de depășire și asigură traducător autorizat dacă contravenientul nu cunoaște limba română (menționează-l în PV — Pasul 4!).',
      competenceConst: 'Personal desemnat potrivit art. 136. Verifică desemnarea și competența.',
      competenceApply: 'Personal desemnat potrivit art. 136. Verifică desemnarea și competența.',
      minLei: 400, maxLei: 700, halfIn15Days: true,
      minorRule: '14–18 ani: limite la ½.',
      complementary: 'Posibilă emitere decizie de returnare / interdicție intrare de către structura competentă.',
      retainsDoc: 'Se verifică valabilitatea pașaportului și a vizei/permisului de ședere.',
      pvDescTemplate: 'Dreptul de ședere în România a încetat la ___. La data de ___ s-au constatat ___ zile de depășire. Documente verificate și împrejurări concrete ___.',
      source: 'legislatie.just.ro — OUG 194/2002 art. 134–135',
      keywords: 'strain sedere ilegala depasire 90 zile viza pasaport ptf frontiera igpf igi traducator'
    },
    {
      id: "igpf-minor-iesire",
      title: "Condițiile de ieșire din România pentru minorii cetățeni români (procură / însoțitor)",
      cat: "frontiera",
      actId: "l248",
      branch: ["igpf"],
      defaultModel: "igpf",
      law: "Legea 248/2005",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocumentAfis/63704",
      keywords: "minor iesire din tara procura declaratie notariala parinte cazier frontiera ptf 248/2005",
      isGuideNote: true,
      reviewNote: "Încadrare de verificat. Fără sancțiune automată.",
      classification: "Orientare",
      prevArt: "Art. 2 alin. (3) lit. a)–b) și art. 30 alin. (1¹), (7)",
      sancArt: "Procedură de călătorie",
      source: "Legea 248/2005",
      legalSummary: "Minor român neînsoțit de la 16 ani. Verifică documentul, declarația persoanelor îndreptățite și autentificarea potrivit art. 30 alin. (1¹) și (7) din Legea 248/2005. Verifică separat excepția privind domiciliul sau reședința în statul de destinație și dovada acesteia.",
      fieldGuide: "Notează vârsta, destinația, documentul valabil și titularul autorității părintești. La 16 ani împliniți, verifică dovada domiciliului sau reședinței în țara de destinație înainte de a cere acordul.",
      halfIn15Days: false
    },

    // Altele frecvente: Câini periculoși, Fumat, CI expirat, Violență domestică
    {
      id: "alt-caini-botnita",
      title:'Câini periculoși sau agresivi · acces, staționare, botniță și lesă',
      cat:'altele', actId:'oug55', branch:['op','igjr'], defaultModel:'op', person:'pf',
      law:'OUG 55/2002', source:'OUG 55/2002, republicată · Decizia CCR 678/2019',
      lawUrl:'https://legislatie.just.ro/Public/DetaliiDocument/222907',
      evidenceUrl:'https://cv.politiaromana.ro/ro/comunicate/informare-privind-regimul-de-detinere-al-cainilor-periculosi-si-agresivi',
      keywords:'caine periculos agresiv botnita lesa pitbull rottweiler amstaff cane corso ham',
      classification:'Contravenție', minLei:1500, maxLei:3000, halfIn15Days:true,
      prevArt:'art. 18 alin. (1) lit. e) raportat la art. 6 alin. (1)–(4), după caz',
      sancArt:'art. 18 alin. (2) lit. c)',
      legalSummary:'Stabilește categoria și locul. La categoria I accesul în anumite spații este interzis chiar cu botniță. Verifică excepția de la art. 6 alin. (5) și eventualul atac înainte de întocmirea PV.',
      fieldGuide:'Identifică deținătorul, câinele și dovada încadrării. Notează separat accesul, staționarea și mijloacele de control observate. Verifică art. 12 alin. (1) pentru atac asupra unei persoane și art. 18 alin. (1) lit. a) pentru animal domestic rănit ori ucis.',
      competenceConst:'Art. 20 alin. (1) · inspectori ai poliției sanitare veterinare și personal MAI anume desemnat.',
      competenceApply:'Art. 20 alin. (1) · confirmă desemnarea. Alegerea structurii în aplicație nu conferă competență.',
      minorRule:'Verifică persoana obligată și art. 3 alin. (1). Nu atribui automat răspunderea celui care însoțește câinele.',
      complementary:'Art. 20 alin. (2) trimite la OG 2/2001 inclusiv pentru plata redusă.',
      edition:'OUG 55/2002, republicată · interpretarea CCR 678/2019, publicată la 18.02.2020.',
      facts:['Categoria și dovada identificării câinelui','Deținătorul și calitatea sa','Locul și conduita observată','Botniță, lesă, zgardă sau ham și probe'],
      variants:[
        ['Categoria I · acces interzis','art. 6 alin. (1) și art. 1 lit. a)','Local, transport în comun sau alt loc public, exceptând drumurile publice și căile de acces către acestea.'],
        ['Categoria I · trecere fără măsurile obligatorii','art. 6 alin. (2) și art. 1 lit. a)','Drum public, acces către acesta sau spațiu comun al imobilului de deținere. Verifică botnița și ținerea în zgardă și lesă sau ham de proprietar ori deținătorul temporar.'],
        ['Categoria I · staționare în spațiu comun','art. 6 alin. (3) și art. 1 lit. a)','Documentează staționarea în partea comună a imobilului unde este deținut câinele. Distinge simpla trecere.'],
        ['Categoria II · acces fără măsurile obligatorii','art. 6 alin. (4) și art. 1 lit. b)','În locuri publice, transport în comun sau spații comune verifică botnița, lesa și art. 3 alin. (1) lit. a)–c). Excepție pentru locurile special amenajate pentru câini.'],
        ['Câine agresiv · atac sau mușcătură fără provocare','art. 6 alin. (4) și art. 2 alin. (1) lit. a)','Verifică atacul sau mușcătura neprovocată asupra unei persoane ori unui animal domestic, excluderile de la art. 2 alin. (2) și regimul special al locului.'],
        ['Câine agresiv · lupte sau antrenament pentru lupte','art. 6 alin. (4) și art. 2 alin. (1) lit. b)','Documentează participarea ori antrenamentul. Simplul aspect al câinelui nu dovedește agresivitatea. Verifică separat art. 14.']
      ],
      guidance:[
        ['Categoria I și categoria II','Art. 1 lit. a) include tipurile Pit Bull, Boerbull, Bandog și metișii. Pentru categoria II verifică lista și metișii de la lit. b). Verifică actele de încadrare.'],
        ['Art. 6 alin. (4) · câine agresiv','CCR 678/2019 limitează această ipoteză la art. 2 alin. (1). Verifică excluderile de la alin. (2) lit. a)–b). Însoțitorul trebuie să aibă cel puțin 18 ani, capacitate deplină de exercițiu și să nu fi fost condamnat pentru infracțiuni contra persoanei. În locuri special amenajate pentru câini alin. (4) permite accesul fără botniță și lesă.'],
        ['Art. 6 alin. (5) · conducerea animalelor','Pe drumurile permise, cel însoțit de câine când conduce animale izolate, în turmă sau cireadă, este exceptat de la alin. (1)–(4). Rămân supravegherea și prevenirea atacului asupra persoanelor.']
      ],
    },
    {
      id: "alt-fumat-inchis",
      cat: "altele",
      actId: "l349",
      branch: ["op", "igjr", "igsu"],
      defaultModel: "op",
      law: "Legea 349/2002",
      keywords: "fumat tigara spatiu inchis local transport loc de joaca 349/2002",
      title: "Fumatul în spații publice închise, locuri de joacă sau mijloace de transport",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/289674",
      prevArt: "art. 3 alin. (1)",
      sancArt: "art. 10 alin. (1) lit. a)",
      legalSummary: "Persoană fizică. Identifică spațiul public închis, locul de muncă închis, transportul în comun sau locul de joacă. Verifică excepția pentru spațiile de cazare din detenție și regimul special al unităților de la alin. (1¹).",
      fieldGuide: "Persoană fizică. Identifică spațiul public închis, locul de muncă închis, transportul în comun sau locul de joacă. Verifică excepția pentru spațiile de cazare din detenție și regimul special al unităților de la alin. (1¹).",
      classification: "Contravenție",
      competenceConst: "Art. 14¹. Persoane împuternicite de MS sau ANPC, reprezentanți ai poliției locale ori MAI.",
      competenceApply: "Art. 14¹. Persoane împuternicite de MS sau ANPC, reprezentanți ai poliției locale ori MAI.",
      minLei: 100,
      maxLei: 500,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Fumatul în spații publice închise, locuri de joacă sau mijloace de transport — ___",
      source: "Legea 349/2002 · art. 3 alin. (1)",
      person: "pf"
    },
    {
      id: "alt-ci-expirat",
      title:'Act de identitate · nesolicitarea în termen a unui nou act la expirare',
      cat:'altele', actId:'oug97', branch:['op','igpf','rutiera'], defaultModel:'op',person:'pf',
      law:'OUG 97/2005',source:'OUG 97/2005, republicată',lawUrl:'https://legislatie.just.ro/Public/DetaliiDocument/316927',
      evidenceUrl:'https://comunaorlat.ro/wp-content/files/Contraventii-evidenta-persoanelor-actualizat-potrivit-O.U.G.-nr.-97-din-2005-la-05-08-2024.pdf#page=2',
      additionalSources:[['https://www.senat.ro/legis/PDF/2024/24L333FP.pdf?nocache=true#page=32','Senat · art. V pct. 2'],['https://dgepmb.ro/wp-content/uploads/2025/09/OG_nr_97_din_2005_privind_evidenta_domiciliul_resedinta_si_actele_de_identitate_ale_cetatenilor_romani.pdf#page=32','DGEP București · art. 44–45, ediție istorică']],
      keywords:'ci expirat buletin expirat carte identitate preschimbare spclep',
      classification:'Contravenție', minLei:500,maxLei:1000,halfIn15Days:true,
      prevArt:'art. 19 alin. (2) lit. a) raportat la alin. (1) lit. a)',sancArt:'art. 43 lit. b)',
      legalSummary:'Verifică solicitarea noului act între 180 și 15 zile înainte de expirare, inclusiv. Contează cererea titularului ori a reprezentantului legal. Simpla prezentare a documentului expirat nu dovedește abaterea.',
      fieldGuide:'Verifică înregistrarea cererii și dovezile, inclusiv la reprezentantul legal. Distinge programarea, solicitarea și ridicarea documentului. Pentru alte motive de înlocuire verifică separat art. 19 alin. (2) lit. b)–c).',
      competenceConst:'Art. 44 · polițiști și persoane împuternicite din serviciile publice comunitare de evidență a persoanelor.',
      competenceApply:'Art. 44 · verifică atribuțiile concrete și competența teritorială.',
      minorRule:'Stabilește cui revenea obligația de solicitare înainte de a selecta persoana sancționată.',
      complementary:'Art. 45 trimite la OG 2/2001. Verifică data faptei și prescripția.',
      edition:'Limitele de 500–1.000 lei sunt cele din art. 43 lit. b), inclusiv după modificarea din martie 2025. Verifică legea aplicabilă faptelor anterioare.',
      facts:['Persoana obligată și calitatea sa','Expirarea actului (ZZ.LL.AAAA)','Verificarea cererii și dovada din evidențe','Împrejurări și explicații'],
      guidance:[['Cum verifici termenul','În pasul 3 introdu data expirării și situația cererii. Verifică eventualele derogări înainte de a aprecia răspunderea. Termenul nu curge de la expirare.']],
    },

    // Alerte Penale frecvente în teren (NU se face PV contravențional!)
    {
      id: "cp-ultraj",
      cat: "penal",
      actId: "cp",
      branch: ["op", "rutiera", "igpf", "igjr", "igsu"],
      defaultModel: "op",
      law: "Codul penal",
      keywords: "ultraj amenintare lovire politist jandarm bodycam parchet infractiune art 257 cp",
      title: "Ultrajul (amenințare, lovire sau violență asupra unui funcționar / polițist / jandarm în exercițiul funcțiunii)",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/317405",
      prevArt: "art. 257 alin. (1)–(4)",
      sancArt: "Art. 257 alin. (1)–(4) · majorarea limitelor cu o treime sau cu jumătate, după caz",
      legalSummary: "Verifică legătura cu atribuțiile și calitatea persoanei. Alin. (1) majorează limitele cu o treime. Pentru polițist, militar sau personal silvic învestit cu autoritate publică, alin. (4) majorează limitele pedepsei privative de libertate cu jumătate.",
      fieldGuide: "Verifică legătura cu atribuțiile și calitatea persoanei. Alin. (1) majorează limitele cu o treime. Pentru polițist, militar sau personal silvic învestit cu autoritate publică, alin. (4) majorează limitele pedepsei privative de libertate cu jumătate.",
      classification: "Verificare penală",
      competenceConst: "Verifică sesizarea organelor de urmărire penală.",
      competenceApply: "Instanța penală",
      minLei: 0,
      maxLei: 0,
      halfIn15Days: false,
      minorRule: "Verifică regimul penal al minorilor.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "",
      source: "Codul Penal (L. 286/2009) · art. 257 alin. (1)–(4)",
      isCrimeAlert: true,
      reviewNote: "Verifică forma Codului penal de la data faptei."
    },
    {
      id: "cp-port-arma-alba",
      cat: "penal",
      actId: "cp",
      branch: ["op", "igjr", "igpf"],
      defaultModel: "op",
      law: "Codul penal",
      keywords: "cutit briceag pumnal spray lacrimogen box arma alba port obiecte periculoase art 372 cp infractiune",
      title: "Portul sau folosirea fără drept de obiecte periculoase (cuțit, pumnal, spray iritant, box) în locuri publice",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/317405",
      prevArt: "art. 372 alin. (1) lit. a)–c), alin. (2)–(3)",
      sancArt: "Art. 372 alin. (1)–(3) · port, folosire și locuri speciale",
      legalSummary: "Stabilește obiectul, locul și lipsa dreptului. Portul în locurile de la alin. (1) atrage 3 luni–1 an, folosirea conform alin. (2) 6 luni–2 ani, portul în sediile sau spațiile electorale de la alin. (3) 1–3 ani. Fiecare are alternativa amenzii.",
      fieldGuide: "Stabilește obiectul, locul și lipsa dreptului. Portul în locurile de la alin. (1) atrage 3 luni–1 an, folosirea conform alin. (2) 6 luni–2 ani, portul în sediile sau spațiile electorale de la alin. (3) 1–3 ani. Fiecare are alternativa amenzii.",
      classification: "Verificare penală",
      competenceConst: "Verifică sesizarea organelor de urmărire penală.",
      competenceApply: "Instanța penală",
      minLei: 0,
      maxLei: 0,
      halfIn15Days: false,
      minorRule: "Verifică regimul penal al minorilor.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "",
      source: "Codul Penal (L. 286/2009) · art. 372 alin. (1) lit. a)–c), alin. (2)–(3)",
      isCrimeAlert: true,
      reviewNote: "Verifică forma Codului penal de la data faptei."
    },
    {
      id: "cp-refuz-recoltare",
      cat: "penal",
      actId: "cp",
      branch: ["rutiera", "op", "igpf"],
      defaultModel: "rutiera",
      law: "Codul penal",
      keywords: "refuz recoltare mostre biologice sange etilotest drugtest alcool droguri 337 cp infractiune",
      title: "Refuzul sau sustragerea de la prelevarea de mostre biologice",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/317405",
      prevArt: "art. 337",
      sancArt: "Art. 337 · închisoare de la 1 la 5 ani",
      legalSummary: "Refuzul ori sustragerea de la prelevarea mostrelor biologice în condițiile art. 337 se sancționează cu 1–5 ani. Verifică persoana vizată, solicitarea și scopul prelevării. Refuzul etilotestului singur nu stabilește această faptă.",
      fieldGuide: "Refuzul ori sustragerea de la prelevarea mostrelor biologice în condițiile art. 337 se sancționează cu 1–5 ani. Verifică persoana vizată, solicitarea și scopul prelevării. Refuzul etilotestului singur nu stabilește această faptă.",
      classification: "Verificare penală",
      competenceConst: "Verifică sesizarea organelor de urmărire penală.",
      competenceApply: "Instanța penală",
      minLei: 0,
      maxLei: 0,
      halfIn15Days: false,
      minorRule: "Verifică regimul penal al minorilor.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "",
      source: "Codul Penal (L. 286/2009) · art. 337",
      isCrimeAlert: true,
      reviewNote: "Verifică forma Codului penal de la data faptei."
    },

    // === LEGEA 126/1995 — MATERII EXPLOZIVE & ARTICOLE PIROTEHNICE ===
    {
      id: "l126-pirotehnice-contr",
      cat: "altele",
      actId: "l126",
      branch: ["op", "igjr", "igpf", "igsu"],
      defaultModel: "op",
      law: "Legea 126/1995",
      keywords: "exploziv explozive explozivi materii explozive pirotehnice petarde artificii pocnitori f1 f2 f3 f4 p1 126/1995 revelion",
      title: "Pirotehnice · Intervalul 00–06",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/307799",
      prevArt: "art. 34 alin. (2) lit. a)",
      sancArt: "art. 38 alin. (1) lit. c)",
      legalSummary: "Verifică perioadele autorizate și aprobările locale pentru evenimente. Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      fieldGuide: "Verifică perioadele autorizate și aprobările locale pentru evenimente. Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      classification: "Contravenție",
      competenceConst: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      competenceApply: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      minLei: 3000,
      maxLei: 6000,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Pirotehnice · Intervalul 00–06 — ___",
      source: "Legea 126/1995 · art. 34 alin. (2) lit. a)",
      pjMin: 6000,
      pjMax: 12000,
      halfBasis: "art. 39 alin. (1¹)"
    },
    {
      id: "l126-art34-b",
      cat: "altele",
      actId: "l126",
      branch: ["op", "igjr", "igpf", "igsu"],
      defaultModel: "op",
      law: "Legea 126/1995",
      keywords: "exploziv explozive explozivi materii explozive pirotehnice petarde artificii pocnitori f1 f2 f3 f4 p1 126/1995 revelion",
      title: "Pirotehnice · Apropierea de locuințe",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/307799",
      prevArt: "art. 34 alin. (2) lit. b)",
      sancArt: "art. 38 alin. (1) lit. c)",
      legalSummary: "Sub 50 m pentru locuințe cu cel mult 4 niveluri sau sub 100 m pentru cele mai înalte. Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      fieldGuide: "Sub 50 m pentru locuințe cu cel mult 4 niveluri sau sub 100 m pentru cele mai înalte. Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      classification: "Contravenție",
      competenceConst: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      competenceApply: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      minLei: 3000,
      maxLei: 6000,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Pirotehnice · Apropierea de locuințe — ___",
      source: "Legea 126/1995 · art. 34 alin. (2) lit. b)",
      pjMin: 6000,
      pjMax: 12000,
      halfBasis: "art. 39 alin. (1¹)"
    },
    {
      id: "l126-art34-c",
      cat: "altele",
      actId: "l126",
      branch: ["op", "igjr", "igpf", "igsu"],
      defaultModel: "op",
      law: "Legea 126/1995",
      keywords: "exploziv explozive explozivi materii explozive pirotehnice petarde artificii pocnitori f1 f2 f3 f4 p1 126/1995 revelion",
      title: "Pirotehnice · Instalații electrice, combustibili sau gaze",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/307799",
      prevArt: "art. 34 alin. (2) lit. c)",
      sancArt: "art. 38 alin. (1) lit. c)",
      legalSummary: "Sub 500 m față de instalațiile de înaltă tensiune, de gaze ori locurile de depozitare și livrare de combustibili. La jocurile F2 și T1 distanța se înjumătățește (alin. 4). Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      fieldGuide: "Sub 500 m față de instalațiile de înaltă tensiune, de gaze ori locurile de depozitare și livrare de combustibili. La jocurile F2 și T1 distanța se înjumătățește (alin. 4). Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      classification: "Contravenție",
      competenceConst: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      competenceApply: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      minLei: 3000,
      maxLei: 6000,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Pirotehnice · Instalații electrice, combustibili sau gaze — ___",
      source: "Legea 126/1995 · art. 34 alin. (2) lit. c)",
      pjMin: 6000,
      pjMax: 12000,
      halfBasis: "art. 39 alin. (1¹)"
    },
    {
      id: "l126-art34-d",
      cat: "altele",
      actId: "l126",
      branch: ["op", "igjr", "igpf", "igsu"],
      defaultModel: "op",
      law: "Legea 126/1995",
      keywords: "exploziv explozive explozivi materii explozive pirotehnice petarde artificii pocnitori f1 f2 f3 f4 p1 126/1995 revelion",
      title: "Pirotehnice · Obiective cu pericol de incendiu ori explozie",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/307799",
      prevArt: "art. 34 alin. (2) lit. d)",
      sancArt: "art. 38 alin. (1) lit. c)",
      legalSummary: "Indică norma tehnică și distanța impusă pentru obiectiv. Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      fieldGuide: "Indică norma tehnică și distanța impusă pentru obiectiv. Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      classification: "Contravenție",
      competenceConst: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      competenceApply: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      minLei: 3000,
      maxLei: 6000,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Pirotehnice · Obiective cu pericol de incendiu ori explozie — ___",
      source: "Legea 126/1995 · art. 34 alin. (2) lit. d)",
      pjMin: 6000,
      pjMax: 12000,
      halfBasis: "art. 39 alin. (1¹)"
    },
    {
      id: "l126-art34-e",
      cat: "altele",
      actId: "l126",
      branch: ["op", "igjr", "igpf", "igsu"],
      defaultModel: "op",
      law: "Legea 126/1995",
      keywords: "exploziv explozive explozivi materii explozive pirotehnice petarde artificii pocnitori f1 f2 f3 f4 p1 126/1995 revelion",
      title: "Pirotehnice · Zone cu risc de alunecări, avalanșe sau căderi de pietre",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/307799",
      prevArt: "art. 34 alin. (2) lit. e)",
      sancArt: "art. 38 alin. (1) lit. c)",
      legalSummary: "Descrie riscul concret din locul folosirii. Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      fieldGuide: "Descrie riscul concret din locul folosirii. Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      classification: "Contravenție",
      competenceConst: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      competenceApply: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      minLei: 3000,
      maxLei: 6000,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Pirotehnice · Zone cu risc de alunecări, avalanșe sau căderi de pietre — ___",
      source: "Legea 126/1995 · art. 34 alin. (2) lit. e)",
      pjMin: 6000,
      pjMax: 12000,
      halfBasis: "art. 39 alin. (1¹)"
    },
    {
      id: "l126-art34-f",
      cat: "altele",
      actId: "l126",
      branch: ["op", "igjr", "igpf", "igsu"],
      defaultModel: "op",
      law: "Legea 126/1995",
      keywords: "exploziv explozive explozivi materii explozive pirotehnice petarde artificii pocnitori f1 f2 f3 f4 p1 126/1995 revelion",
      title: "Pirotehnice · Drumuri deschise, alei pietonale sau aglomerări în aer liber",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/307799",
      prevArt: "art. 34 alin. (2) lit. f)",
      sancArt: "art. 38 alin. (1) lit. c)",
      legalSummary: "Precizează tipul drumului sau al spațiului și împrejurările observate. Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      fieldGuide: "Precizează tipul drumului sau al spațiului și împrejurările observate. Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      classification: "Contravenție",
      competenceConst: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      competenceApply: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      minLei: 3000,
      maxLei: 6000,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Pirotehnice · Drumuri deschise, alei pietonale sau aglomerări în aer liber — ___",
      source: "Legea 126/1995 · art. 34 alin. (2) lit. f)",
      pjMin: 6000,
      pjMax: 12000,
      halfBasis: "art. 39 alin. (1¹)"
    },
    {
      id: "l126-art34-g",
      cat: "altele",
      actId: "l126",
      branch: ["op", "igjr", "igpf", "igsu"],
      defaultModel: "op",
      law: "Legea 126/1995",
      keywords: "exploziv explozive explozivi materii explozive pirotehnice petarde artificii pocnitori f1 f2 f3 f4 p1 126/1995 revelion",
      title: "Pirotehnice · Apropierea de pădure",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/307799",
      prevArt: "art. 34 alin. (2) lit. g)",
      sancArt: "art. 38 alin. (1) lit. c)",
      legalSummary: "Sub 500 m. La jocurile F2 și T1 pragul se înjumătățește (alin. 4). Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      fieldGuide: "Sub 500 m. La jocurile F2 și T1 pragul se înjumătățește (alin. 4). Exclude F1 conform alin. (5). Verifică mai întâi dreptul de folosire și art. 37 alin. (2). Pentru PJ limitele se dublează conform art. 38 alin. (2).",
      classification: "Contravenție",
      competenceConst: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      competenceApply: "Inspectori de muncă și polițiști, art. 39 alin. (1).",
      minLei: 3000,
      maxLei: 6000,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Pirotehnice · Apropierea de pădure — ___",
      source: "Legea 126/1995 · art. 34 alin. (2) lit. g)",
      pjMin: 6000,
      pjMax: 12000,
      halfBasis: "art. 39 alin. (1¹)"
    },
    {
      id: "l126-explozivi-infractiune",
      cat: "penal",
      actId: "l126",
      branch: ["op", "igjr", "igpf", "igsu"],
      defaultModel: "op",
      law: "Legea 126/1995",
      keywords: "exploziv explozive explozivi materii explozive detonator dinamita pirotehnice petarde f2 f3 f4 p1 t1 saesp 126/1995 art 37 infractiune",
      title: "Articole pirotehnice · indicii penale",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/307799",
      prevArt: "art. 37 alin. (1) lit. a)–d) și alin. (2)",
      sancArt: "Art. 37 alin. (1) lit. a)–d) și alin. (2) · pedepse distincte în funcție de faptă",
      legalSummary: "Alin. (1) privește vânzarea F1 către persoane sub 16 ani, comercializarea neautorizată F1, prepararea ori depozitarea neautorizată F1 și depășirea capacității autorizate cu peste 25%. Pedeapsa este de 3 luni–1 an sau amendă. Alin. (2) privește operațiunile fără drept enumerate pentru F2–F4, T1–T2 și P1–P2, cu pedeapsa de 1–5 ani. Verifică excepțiile legale.",
      fieldGuide: "Alin. (1) privește vânzarea F1 către persoane sub 16 ani, comercializarea neautorizată F1, prepararea ori depozitarea neautorizată F1 și depășirea capacității autorizate cu peste 25%. Pedeapsa este de 3 luni–1 an sau amendă. Alin. (2) privește operațiunile fără drept enumerate pentru F2–F4, T1–T2 și P1–P2, cu pedeapsa de 1–5 ani. Verifică excepțiile legale.",
      classification: "Verificare penală",
      competenceConst: "Verifică sesizarea organelor de urmărire penală.",
      competenceApply: "Instanța penală",
      minLei: 0,
      maxLei: 0,
      halfIn15Days: false,
      minorRule: "Verifică regimul penal al minorilor.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "",
      source: "Legea 126/1995 · art. 37 alin. (1) lit. a)–d) și alin. (2)",
      isCrimeAlert: true
    },

    // === LEGEA 171/2010 — MATERIALE LEMNOASE / CONTRAVENȚII SILVICE (MODEL PV SILVIC!) ===
    {
      id: "silv-transport-fara-aviz",
      cat: "silvic",
      actId: "l171",
      branch: ["op", "rutiera", "igjr", "igpf", "general"],
      defaultModel: "silvic",
      law: "Legea 171/2010",
      keywords: "materiale lemnoase lemn lemne busteni cherestea transport silvic sumal 2.0 aviz insotire confiscare ocol silvic garda forestiera 171/2010",
      title: "Transport de materiale lemnoase fără documente · 0,10–1,00 m³",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/293248",
      prevArt: "art. 19 alin. (2) lit. a)",
      sancArt: "art. 19 alin. (2) lit. a) pct. 1",
      legalSummary: "Verifică întâi dacă există infracțiune. Consemnează volumul măsurat și lipsa documentelor specifice. Distinge transportatorul profesionist de conducătorul neprofesionist conform alin. (10) lit. b)–c). Identifică proprietarul sau motivează imposibilitatea conform alin. (10¹).",
      fieldGuide: "Verifică întâi dacă există infracțiune. Consemnează volumul măsurat și lipsa documentelor specifice. Distinge transportatorul profesionist de conducătorul neprofesionist conform alin. (10) lit. b)–c). Identifică proprietarul sau motivează imposibilitatea conform alin. (10¹).",
      classification: "Contravenție",
      competenceConst: "Verifică art. 24 și 30 din Legea 171/2010.",
      competenceApply: "Verifică art. 24 și 30 din Legea 171/2010.",
      minLei: 1000,
      maxLei: 2000,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Confiscarea materialelor lemnoase. Verifică art. 19 alin. (2), (2¹) și (10)–(10¹).",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Transport de materiale lemnoase fără documente · 0,10–1,00 m³ — ___",
      source: "Legea 171/2010 · art. 19 alin. (2) lit. a)",
      confiscation: true,
      volume: [0.1, 1]
    },
    {
      id: "silv-transport-fara-aviz-2",
      cat: "silvic",
      actId: "l171",
      branch: ["op", "rutiera", "igjr", "igpf", "general"],
      defaultModel: "silvic",
      law: "Legea 171/2010",
      keywords: "materiale lemnoase lemn lemne busteni cherestea transport silvic sumal 2.0 aviz insotire confiscare ocol silvic garda forestiera 171/2010",
      title: "Transport de materiale lemnoase fără documente · 1,01–3,00 m³",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/293248",
      prevArt: "art. 19 alin. (2) lit. a)",
      sancArt: "art. 19 alin. (2) lit. a) pct. 2",
      legalSummary: "Verifică întâi dacă există infracțiune. Consemnează volumul măsurat și lipsa documentelor specifice. Distinge transportatorul profesionist de conducătorul neprofesionist conform alin. (10) lit. b)–c). Identifică proprietarul sau motivează imposibilitatea conform alin. (10¹).",
      fieldGuide: "Verifică întâi dacă există infracțiune. Consemnează volumul măsurat și lipsa documentelor specifice. Distinge transportatorul profesionist de conducătorul neprofesionist conform alin. (10) lit. b)–c). Identifică proprietarul sau motivează imposibilitatea conform alin. (10¹).",
      classification: "Contravenție",
      competenceConst: "Verifică art. 24 și 30 din Legea 171/2010.",
      competenceApply: "Verifică art. 24 și 30 din Legea 171/2010.",
      minLei: 2000,
      maxLei: 4000,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Confiscarea materialelor lemnoase. Verifică art. 19 alin. (2), (2¹) și (10)–(10¹).",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Transport de materiale lemnoase fără documente · 1,01–3,00 m³ — ___",
      source: "Legea 171/2010 · art. 19 alin. (2) lit. a)",
      confiscation: true,
      volume: [1.01, 3]
    },
    {
      id: "silv-transport-fara-aviz-3",
      cat: "silvic",
      actId: "l171",
      branch: ["op", "rutiera", "igjr", "igpf", "general"],
      defaultModel: "silvic",
      law: "Legea 171/2010",
      keywords: "materiale lemnoase lemn lemne busteni cherestea transport silvic sumal 2.0 aviz insotire confiscare ocol silvic garda forestiera 171/2010",
      title: "Transport de materiale lemnoase fără documente · 3,01–5,00 m³",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/293248",
      prevArt: "art. 19 alin. (2) lit. a)",
      sancArt: "art. 19 alin. (2) lit. a) pct. 3",
      legalSummary: "Verifică întâi dacă există infracțiune. Consemnează volumul măsurat și lipsa documentelor specifice. Distinge transportatorul profesionist de conducătorul neprofesionist conform alin. (10) lit. b)–c). Identifică proprietarul sau motivează imposibilitatea conform alin. (10¹).",
      fieldGuide: "Verifică întâi dacă există infracțiune. Consemnează volumul măsurat și lipsa documentelor specifice. Distinge transportatorul profesionist de conducătorul neprofesionist conform alin. (10) lit. b)–c). Identifică proprietarul sau motivează imposibilitatea conform alin. (10¹).",
      classification: "Contravenție",
      competenceConst: "Verifică art. 24 și 30 din Legea 171/2010.",
      competenceApply: "Verifică art. 24 și 30 din Legea 171/2010.",
      minLei: 4000,
      maxLei: 6000,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Confiscarea materialelor lemnoase. Verifică art. 19 alin. (2), (2¹) și (10)–(10¹).",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Transport de materiale lemnoase fără documente · 3,01–5,00 m³ — ___",
      source: "Legea 171/2010 · art. 19 alin. (2) lit. a)",
      confiscation: true,
      volume: [3.01, 5]
    },
    {
      id: "silv-taiere-fara-drept",
      title:'Tăiere sau distrugere fără drept · în fondul forestier și în afara lui',
      cat:'silvic',actId:'l331',relatedActs:['l171'],branch:['op','igpf','igjr','general'],defaultModel:'silvic',
      edition:'Codul silvic · forma afișată la 10.12.2026. Alege regimul terenului și conduita înainte de încadrare.',
      law:'Codul silvic și Legea 171/2010',source:'Legea 331/2024 și Legea 171/2010',
      lawUrl:'https://legislatie.just.ro/public/DetaliiDocument/293218',
      evidenceUrl:'https://bz.prefectura.mai.gov.ro/wp-content/uploads/sites/31/2025/06/Garda-Forestiera-2025.pdf',
      additionalSources:[['https://legislatie.just.ro/Public/DetaliiDocument/293248','Legea 171/2010 · art. 8 și 24–27']],
      keywords:'taiere ilegala arbori cioate vegetatie padure silvic rupere prejudiciu FFN jnepenis',
      isGuideNote:true,classification:'Delimitare penală și contravențională',halfIn15Days:false,
      prevArt:'Codul silvic art. 142–143 sau Legea 171/2010 art. 8 alin. (1) lit. a) ori b)',
      sancArt:'Codul silvic art. 142–143 și 145 sau Legea 171/2010 art. 8 alin. (2)–(4)',
      legalSummary:'Stabilește prin documente dacă terenul aparține fondului forestier național (FFN). Tăierea fără drept de arbori în FFN intră sub art. 143 inclusiv la prejudicii mici. Verifică excepțiile. Pentru rupere sau distrugere analiza este diferită.',
      fieldGuide:'Localizează parcela, solicită verificarea regimului silvic și a autorizării. Inventariază cioatele, speciile și dimensiunile, păstrează probele și cere evaluarea silvică. Separă prejudiciul de volum și eventuala sustragere de tăiere.',
      competenceConst:'Legea 171/2010 art. 24 alin. (1) lit. a)–c) în limitele atribuțiilor silvice. Lit. d) include Poliția Română pentru art. 8.',
      competenceApply:'Art. 24 alin. (1) lit. d¹) și e) indică pentru PFR și Jandarmerie numai art. 8 alin. (1) și (2). Verifică distinct competența pentru alin. (3) și (4).',
      guidance:[
        ['Tăiere în FFN · art. 143 alin. (1)','Indiferent de proprietar, compară prejudiciul cu prețul mediu al unui m³ de lemn la data faptei. Lit. a) până la 5 ori, 6 luni–3 ani sau amendă penală. Lit. b) peste 5 până la 20 inclusiv, 1–5 ani. Lit. c) peste 20, 2–7 ani. Lit. b) și c) includ interdicția din art. 66 alin. (1) lit. g) Cod penal.'],
        ['Jnepenișuri, tentativă și excepții · art. 143 alin. (2)–(5)','Alin. (2) privește jnepenișuri pe mai mult de 100 m², inclusiv în afara FFN, cu închisoare 1–5 ani sau amendă. Alin. (3) sancționează tentativa. Verifică siguranța ori deblocarea circulației rutiere sau feroviare la alin. (4). Alin. (5) cere prejudiciu inevitabil la exploatare autorizată, constatarea personalului silvic abilitat și solicitarea scrisă a operatorului către ocol cu volumul prejudiciat.'],
        ['Rupere, distrugere, degradare sau scoatere din rădăcini în FFN','Art. 142 alin. (1) lit. a) de la 5 ori prețul mediu, lit. b) cel puțin două fapte într-un an cu depășirea cumulată a pragului în condițiile textului. Pedeapsă 6 luni–3 ani sau amendă. Lit. c) de la 20 de ori, 2–7 ani și interdicția de la art. 66 alin. (1) lit. g) Cod penal. Alin. (2) sancționează tentativa.'],
        ['Agravante · art. 145 alin. (1) lit. a)–e)','Pentru art. 142 și 143 limitele speciale cresc cu jumătate în cazurile enumerate. Verifică arma ori substanțele prevăzute, personalul silvic, noaptea, mascarea și ecosistemele ori elementele de la art. 86 alin. (1) lit. a)–e) și alin. (2).'],
        ['Măsuri penale · art. 152 alin. (1) și (4)','Pentru faptele de la art. 143, 150 și 151 măsurile asigurătorii sunt obligatorii. Sesizează organul competent. Verifică confiscarea în natură sau prin echivalent și predarea în custodie a lemnului la ocolul cu sediul social cel mai apropiat de locul constatării. Pentru amendă penală aplicată persoanei juridice vezi art. 153.'],
        ['În FFN · numai după excluderea infracțiunii','Legea 171/2010 art. 8 alin. (1) lit. a) pentru rupere, distrugere, degradare sau scoatere din rădăcini. Verifică pragul, repetarea și excepția lucrărilor de exploatare. Alin. (2) prevede 1.000–5.000 lei, iar alin. (4) pentru operatori atestați pentru exploatare 8.000–12.000 lei. La exact 5 ori verifică prioritar art. 142.'],
        ['Vegetație forestieră în afara FFN · art. 8 alin. (1) lit. b)','Exclude mai întâi infracțiunea. Alin. (3) prevede confiscarea materialelor lemnoase și amendă după volum. Lit. a) până la 10 m³ inclusiv, 1.000–5.000 lei. Lit. b) 10,01–30 m³, 5.000–10.000 lei. Lit. c) 30,01–100 m³, 10.000–15.000 lei. Lit. d) 100,01–500 m³, 15.000–30.000 lei. Lit. e) peste 500 m³, 30.000–50.000 lei.'],
        ['Dacă se întocmește PV silvic · art. 25–27','Individualizează măsurile și bunurile. Informează despre dreptul la obiecțiuni și consemnează-le distinct. Semnați fiecare pagină. Pentru absență, refuz sau imposibilitate consemnează motivul, martorul și semnătura lui ori motivul lipsei martorului. Verifică destinatarii copiei și termenul special de comunicare de cel mult 30 de zile calendaristice de la constatare.']
      ],
    },
    {
      id: "silv-depozitare-fara-provenienta",
      title: "Primirea, depozitarea sau prelucrarea materialelor lemnoase fără proveniență legală",
      cat: "silvic",
      actId: "l171",
      branch: ["op", "igjr", "general"],
      defaultModel: "silvic",
      law: "Legea 171/2010",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/293248",
      keywords: "depozit lemn gater cherestea materiale lemnoase stoc sumal 2.0 silvic confiscare 171/2010",
      isGuideNote: true,
      reviewNote: "Încadrare de verificat. Fără sancțiune automată.",
      classification: "Orientare",
      prevArt: "Art. 19 alin. (1)",
      sancArt: "Art. 19 alin. (1) lit. a)–e) și confiscare · verifică și art. 19¹",
      source: "Legea 171/2010",
      legalSummary: "Verifică art. 19 alin. (1), calitatea persoanei și proveniența. Pentru excedentul față de aviz verifică toleranțele și notificarea în termenul din art. 19¹. Analizează distinct diferențele de stoc de la art. 19 alin. (2) lit. e)–f). Exclude încadrarea penală.",
      fieldGuide: "Separă primirea fără proveniență de diferența de inventar. Identifică deținătorul, lotul, avizele, volumul și momentul notificării gărzii forestiere. Verifică regimul confiscării.",
      halfIn15Days: false
    },

    // === LEGEA 295/2004 — ARME ȘI MUNIȚII ===
    {
      id: "l295-pastrare-viza-arma",
      cat: "altele",
      actId: "l295",
      branch: ["op", "igpf", "igjr"],
      defaultModel: "op",
      law: "Legea 295/2004 (r)",
      keywords: "arma arme munitie permis arma viza pastrare dulap metalic saesp pistol vanatoare 295/2004",
      title: "Armă letală · titular cu drept de deținere",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/307798",
      prevArt: "art. 26 alin. (1) și art. 129 pct. 11",
      sancArt: "art. 130 alin. (1) lit. d)",
      legalSummary: "Verifică dreptul de deținere, locul, condițiile de păstrare a armei, componentelor și muniției și accesul persoanelor neautorizate.",
      fieldGuide: "Verifică dreptul de deținere, locul, condițiile de păstrare a armei, componentelor și muniției și accesul persoanelor neautorizate.",
      classification: "Contravenție",
      competenceConst: "Lucrători MAI desemnați conform art. 131.",
      competenceApply: "Lucrători MAI desemnați conform art. 131.",
      minLei: 2001,
      maxLei: 5000,
      halfIn15Days: true, halfBasis: "art. 132",
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Anularea dreptului potrivit art. 130 alin. (2) lit. b).",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Armă letală · titular cu drept de deținere — ___",
      source: "Legea 295/2004 (r) · art. 26 alin. (1) și art. 129 pct. 11",
      person: "pf",
      requiresMeasure: true,
    },
    {
      id: "l295-port-pastrare",
      cat: "altele",
      actId: "l295",
      branch: ["op", "igpf", "igjr"],
      defaultModel: "op",
      law: "Legea 295/2004 (r)",
      keywords: "arma arme munitie permis arma viza pastrare dulap metalic saesp pistol vanatoare 295/2004",
      title: "Armă letală · titular cu drept de port și folosire",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/307798",
      prevArt: "art. 31 alin. (1) și art. 129 pct. 14",
      sancArt: "art. 130 alin. (1) lit. e)",
      legalSummary: "Verifică păstrarea în siguranță a armei și muniției înscrise în permis și măsurile împotriva accesului neautorizat.",
      fieldGuide: "Verifică păstrarea în siguranță a armei și muniției înscrise în permis și măsurile împotriva accesului neautorizat.",
      classification: "Contravenție",
      competenceConst: "Lucrători MAI desemnați conform art. 131.",
      competenceApply: "Lucrători MAI desemnați conform art. 131.",
      minLei: 5001,
      maxLei: 10000,
      halfIn15Days: true, halfBasis: "art. 132",
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Anularea dreptului potrivit art. 130 alin. (2) lit. b).",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Armă letală · titular cu drept de port și folosire — ___",
      source: "Legea 295/2004 (r) · art. 31 alin. (1) și art. 129 pct. 14",
      person: "pf",
      requiresMeasure: true,
    },
    {
      id: "l295-neletale",
      cat: "altele",
      actId: "l295",
      branch: ["op", "igpf", "igjr"],
      defaultModel: "op",
      law: "Legea 295/2004 (r)",
      keywords: "arma arme munitie permis arma viza pastrare dulap metalic saesp pistol vanatoare 295/2004",
      title: "Arme neletale D și E · păstrare",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/307798",
      prevArt: "art. 61 și art. 129 pct. 28",
      sancArt: "art. 130 alin. (1) lit. b)",
      legalSummary: "Precizează categoria D sau E, locul păstrării și condițiile privind accesul neautorizat și prevenirea vătămărilor accidentale.",
      fieldGuide: "Precizează categoria D sau E, locul păstrării și condițiile privind accesul neautorizat și prevenirea vătămărilor accidentale.",
      classification: "Contravenție",
      competenceConst: "Lucrători MAI desemnați conform art. 131.",
      competenceApply: "Lucrători MAI desemnați conform art. 131.",
      minLei: 501,
      maxLei: 1000,
      halfIn15Days: true, halfBasis: "art. 132",
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Verifică separat celelalte măsuri.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Arme neletale D și E · păstrare — ___",
      source: "Legea 295/2004 (r) · art. 61 și art. 129 pct. 28",
      person: "pf",
      requiresMeasure: false,
    },
    {
      id: "cp-art342-arme",
      cat: "penal",
      actId: "cp",
      branch: ["op", "igpf", "igjr"],
      defaultModel: "op",
      law: "Codul penal",
      keywords: "arma arme munitie pistol pusca glont detinere fara drept 342 cp saesp 295/2004 infractiune",
      title: "Nerespectarea regimului armelor și al munițiilor (deținere/port fără drept, nedepunere după expirare)",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/317405",
      prevArt: "art. 342 alin. (1)–(7)",
      sancArt: "Art. 342 alin. (1)–(7) · verifică operațiunea și categoria armei",
      legalSummary: "Arme letale și operațiuni de la alin. (1) fără drept, 1–5 ani. Pentru deținerea sau portul fără drept de arme neletale supuse autorizării, alin. (2) prevede 3 luni–1 an sau amendă. Art. 342 alin. (6) privește nedepunerea armei și muniției la armurierul autorizat în 10 zile de la expirarea permisului, cu limite de 6 luni–3 ani. Furtul, alin. (3), se pedepsește cu 2–7 ani și interzicerea unor drepturi. Pentru portul din alin. (4), 1–5 ani și interzicerea unor drepturi. Alin. (5) majorează cu o treime limitele de la alin. (1) și (3) pentru arme interzise ori muniții, mecanisme sau dispozitive ale acestora. Alin. (7) lit. a)–c) prevede 2–7 ani pentru formele de fabricare sau asamblare ilicită prevăzute acolo.",
      fieldGuide: "Arme letale și operațiuni de la alin. (1) fără drept, 1–5 ani. Pentru deținerea sau portul fără drept de arme neletale supuse autorizării, alin. (2) prevede 3 luni–1 an sau amendă. Art. 342 alin. (6) privește nedepunerea armei și muniției la armurierul autorizat în 10 zile de la expirarea permisului, cu limite de 6 luni–3 ani. Furtul, alin. (3), se pedepsește cu 2–7 ani și interzicerea unor drepturi. Pentru portul din alin. (4), 1–5 ani și interzicerea unor drepturi. Alin. (5) majorează cu o treime limitele de la alin. (1) și (3) pentru arme interzise ori muniții, mecanisme sau dispozitive ale acestora. Alin. (7) lit. a)–c) prevede 2–7 ani pentru formele de fabricare sau asamblare ilicită prevăzute acolo.",
      classification: "Verificare penală",
      competenceConst: "Verifică sesizarea organelor de urmărire penală.",
      competenceApply: "Instanța penală",
      minLei: 0,
      maxLei: 0,
      halfIn15Days: false,
      minorRule: "Verifică regimul penal al minorilor.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "",
      source: "Codul Penal & Legea 295/2004 · art. 342 alin. (1)–(7)",
      isCrimeAlert: true,
      reviewNote: "Verifică forma Codului penal de la data faptei."
    },

    // === LEGEA 217/2003 — VIOLENȚĂ DOMESTICĂ & ORDIN DE PROTECȚIE PROVIZORIU (OPP) ===
    {
      id: "l217-opp-ghid",
      title: "Emiterea Ordinului de Protecție Provizoriu (OPP — 5 zile) și Formularul de Evaluare a Riscului",
      cat: "op",
      actId: "l217",
      branch: ["op", "igjr"],
      defaultModel: "op",
      law: "Legea 217/2003 (r)",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/44014",
      keywords: "violenta domestica ordin protectie provizoriu opp formular risc evacuare agresor victima familie 217/2003",
      isGuideNote: true,
      reviewNote: "Încadrare de verificat. Fără sancțiune automată.",
      classification: "Orientare",
      prevArt: "Art. 31 alin. (1), art. 32 alin. (2)",
      sancArt: "Procedură · art. 34 alin. (1)–(3), (6)–(7)",
      source: "Legea 217/2003 (r)",
      legalSummary: "Art. 32 alin. (2) și art. 34 din Legea 217/2003. Durata inițială este de 120 ore de la emitere. Înaintează ordinul cu formularul și probele în 24 ore de la emitere. Procurorul decide în 48 ore de la emitere. Verifică prelungirea de drept conform alin. (7).",
      fieldGuide: "Notează ora emiterii și a comunicării separat. Verifică înaintarea la parchet cu probele, confirmarea și sesizarea instanței. În situația art. 34 alin. (7), prelungirea operează până la soluția în primă instanță.",
      halfIn15Days: false
    },
    {
      id: "l217-incalcare-opp",
      title: "Încălcarea măsurilor dispuse prin Ordinul de Protecție sau Ordinul de Protecție Provizoriu",
      cat: "penal",
      actId: "l217",
      branch: ["op", "igjr"],
      defaultModel: "op",
      law: "Legea 217/2003 (r)",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/44014",
      keywords: "incalcare ordin protectie opp violenta domestica apropiere victima contactare 217/2003 art 47 infractiune",
      isCrimeAlert: true,
      reviewNote: "Încadrare de verificat. Fără sancțiune automată.",
      classification: "Verificare penală",
      prevArt: "Art. 38 alin. (1), (4), (5) lit. a)–b) sau art. 31 alin. (1)",
      sancArt: "Art. 47 alin. (1)–(3) · penal",
      source: "Legea 217/2003 (r)",
      legalSummary: "Art. 47 din Legea 217/2003. Verifică măsura concretă dispusă, comunicarea și perioada de aplicare. Distinge ordinul instanței (alin. 1) de ordinul provizoriu (alin. 2). Verifică forma în vigoare și eventualele agravante.",
      fieldGuide: "Compară conduita cu măsura dispusă și intervalul efectiv, inclusiv prelungirea. Art. 47 alin. (1) și (2) prevăd 6 luni–5 ani de închisoare. Pentru o încălcare penală anterioară verifică majorarea limitelor cu jumătate potrivit alin. (3).",
      halfIn15Days: false
    },

    // === LEGEA 4/2008 — STADIOANE & COMPETIȚII SPORTIVE ===
    {
      id: "l4-stadion-alcool-pirotehnice",
      cat: "op",
      actId: "l4",
      branch: ["igjr", "op"],
      defaultModel: "igjr",
      law: "Legea 4/2008",
      keywords: "stadion meci competitie sportiva jandarmerie suporteri galerie alcool torte fumigene interdictie acces teren 4/2008",
      title: "Pătrundere în arenă în stare vădită de ebrietate",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/311788",
      prevArt: "art. 20 lit. c)",
      sancArt: "art. 22 lit. c)",
      legalSummary: "Verifică statutul de spectator sau oficial, locul și absența vătămărilor și a pagubelor materiale. Alternativa amenzii este activitatea în folosul comunității (100–150 ore), în competența instanței. Verifică forma aplicabilă de la 23.07.2026.",
      fieldGuide: "Verifică statutul de spectator sau oficial, locul și absența vătămărilor și a pagubelor materiale. Alternativa amenzii este activitatea în folosul comunității (100–150 ore), în competența instanței. Verifică forma aplicabilă de la 23.07.2026.",
      classification: "Contravenție",
      competenceConst: "Poliție, Jandarmerie și poliție locală potrivit art. 28.",
      competenceApply: "Poliție, Jandarmerie și poliție locală potrivit art. 28.",
      minLei: 250,
      maxLei: 750,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Interdicție de acces timp de 6 luni la competiții și jocuri de același gen.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Pătrundere în arenă în stare vădită de ebrietate — ___",
      source: "Legea 4/2008 · art. 20 lit. c)",
      person: "pf",
      stadium: true
    },
    {
      id: "l4-stadion-bauturi",
      cat: "op",
      actId: "l4",
      branch: ["igjr", "op"],
      defaultModel: "igjr",
      law: "Legea 4/2008",
      keywords: "stadion meci competitie sportiva jandarmerie suporteri galerie alcool torte fumigene interdictie acces teren 4/2008",
      title: "Introducere sau tentativă de introducere a băuturilor în arenă",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/311788",
      prevArt: "art. 20 lit. d)",
      sancArt: "art. 22 lit. c)",
      legalSummary: "Verifică statutul de spectator sau oficial, locul și absența vătămărilor și a pagubelor materiale. Alternativa amenzii este activitatea în folosul comunității (100–150 ore), în competența instanței. Verifică forma aplicabilă de la 23.07.2026.",
      fieldGuide: "Verifică statutul de spectator sau oficial, locul și absența vătămărilor și a pagubelor materiale. Alternativa amenzii este activitatea în folosul comunității (100–150 ore), în competența instanței. Verifică forma aplicabilă de la 23.07.2026.",
      classification: "Contravenție",
      competenceConst: "Poliție, Jandarmerie și poliție locală potrivit art. 28.",
      competenceApply: "Poliție, Jandarmerie și poliție locală potrivit art. 28.",
      minLei: 250,
      maxLei: 750,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Interdicție de acces timp de 6 luni la competiții și jocuri de același gen.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Introducere sau tentativă de introducere a băuturilor în arenă — ___",
      source: "Legea 4/2008 · art. 20 lit. d)",
      person: "pf",
      stadium: true
    },

    // === OUG 92/2021 — DEȘEURI & LEGEA 50/1991 — CONSTRUCȚII ===
    {
      id: "oug92-abandonare-deseuri",
      cat: "silvic",
      actId: "oug92",
      branch: ["op", "igjr", "general"],
      defaultModel: "general",
      law: "OUG 92/2021",
      keywords: "deseuri gunoi moloz abandonare aruncare mediu incendiere ardere ingropare confiscare vehicul 92/2021",
      title: "Abandonarea deșeurilor",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/311747",
      prevArt: "art. 20 alin. (3)",
      sancArt: "art. 62 alin. (1) lit. b)",
      legalSummary: "Descrie deșeurile, cantitatea, locul, mijloacele și impactul. Dacă volumul ori impactul nu poate fi neglijat verifică art. 66 alin. (1) lit. h) și criteriile următoare înainte de orice PV. PJ 50.000–70.000 lei.",
      fieldGuide: "Descrie deșeurile, cantitatea, locul, mijloacele și impactul. Dacă volumul ori impactul nu poate fi neglijat verifică art. 66 alin. (1) lit. h) și criteriile următoare înainte de orice PV. PJ 50.000–70.000 lei.",
      classification: "Contravenție",
      competenceConst: "Art. 62 alin. (2) și (4), potrivit atribuțiilor și zonei.",
      competenceApply: "Art. 62 alin. (2) și (4), potrivit atribuțiilor și zonei.",
      minLei: 30000,
      maxLei: 45000,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Art. 63 impune ridicarea, curățarea și eliminarea pe cheltuiala contravenientului. Pentru situațiile art. 64 alin. (1) se aplică și confiscarea vehiculelor, bunurilor și mijloacelor folosite. Identifică bunul, utilizarea și proprietarul și documentează predarea în custodie.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Abandonarea deșeurilor — ___",
      source: "OUG 92/2021 · art. 20 alin. (3)",
      pjMin: 50000,
      pjMax: 70000,
      cleanup: true
    },
    {
      id: 'l50-constructii-fara-autorizatie', cat: 'silvic', actId: 'l50', branch: ['general', 'op'], defaultModel: 'general',
      law: 'Legea 50/1991 (r)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/1515',
      prevArt: 'art. 26 alin. (1) lit. a)', sancArt: 'art. 26 alin. (2)',
      title: 'Executarea sau desființarea lucrărilor de construcții fără autorizație de construire / desființare',
      classification: 'Contravenție privind disciplina în construcții',
      legalSummary: 'Identifică investitorul și executantul, lucrările supuse autorizării și excluderile de la art. 26 alin. (1) lit. a). Verifică mai întâi art. 24. Avertismentul este exclus prin art. 26 alin. (6), iar pentru lucrări fără autorizație nu se acordă plata redusă (art. 35 alin. (3) și art. 28 alin. (1¹) OG 2/2001).',
      fieldGuide: 'Consemnează stadiul exact al lucrărilor, dimensiunile estimative, adresa/nr. cadastral și dispune oprirea imediată a lucrărilor neautorizate.',
      competenceConst: 'Art. 27 alin. (3) · compartimentul local de specialitate, în limita competenței de autorizare. Poliția locală constată și înaintează PV potrivit art. 8 lit. e) din Legea 155/2010. Pentru controlul de stat, vezi art. 29 alin. (1).',
      competenceApply: 'Art. 27 alin. (5) · organul de control al administrației locale înaintează PV șefului compartimentului de urbanism, președintelui consiliului județean sau primarului, după caz.',
      minLei: 1000, maxLei: 100000, halfIn15Days: false, noWarning: true,
      minorRule: 'Stabilește cine are calitatea de investitor ori executant. Pentru o persoană fizică minoră verifică art. 11 alin. (2)–(4) OG 2/2001.',
      complementary: 'Art. 28 alin. (1) · odată cu amenda se dispune oprirea executării lucrărilor și, după caz, încadrarea în autorizație sau desființarea în termenul stabilit în PV.',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'A executat lucrări de construire/extindere constând în ___ la imobilul situat în ___, fără a deține autorizație de construire emisă de autoritatea competentă.',
      source: 'legislatie.just.ro — Legea 50/1991 art. 26',
      keywords: 'constructii constructie autorizatie construire demolare santier disciplina urbanism isc 50/1991'
    },

    // === OUG 195/2002 — COMPLETĂRI RUTIERE ESENȚIALE (VITEZĂ, STAȚIONARE, ANVELOPE, FOLII, PIETONI) ===
    {
      id: "rut-viteza-10-30",
      title: "Depășirea limitei maxime de viteză cu 10–20 km/h (Cl. I) sau 21–30 km/h (Cl. II)",
      cat: "rutier",
      actId: "oug195",
      branch: ["rutiera", "op"],
      defaultModel: "rutiera",
      law: "OUG 195/2002",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/316857",
      keywords: "viteza radar depasire limita 10 20 30 km/h clasa I II pistol radar metrologie 195/2002",
      isGuideNote: true,
      reviewNote: "Încadrare de verificat. Fără sancțiune automată.",
      classification: "Orientare",
      prevArt: "Art. 121 alin. (1) din Regulamentul de aplicare",
      sancArt: "Art. 99 alin. (2) sau art. 100 alin. (2)",
      source: "OUG 195/2002",
      legalSummary: "Alege intervalul 10–20 sau 21–30 km/h. Cele două au clase diferite.",
      fieldGuide: "Scade limita aplicabilă din viteză. Pentru 10–20 km/h verifică art. 108 alin. (1) lit. a) pct. 4, pentru 21–30 km/h lit. b) pct. 2. Folosește fișa de calcul corespunzătoare.",
      halfIn15Days: false
    },





  ];

  /* ---------- Bibliotecă Tipizate & Modele (Completate fictiv + Necompletate/Albe) ---------- */
  var TIPIZATE = [
    {
      id: 'tpl-pv-silvic', kind: 'pv', branch: 'op', icon: '🌲',
      title: 'PV Contravenții Silvice / Materiale Lemnoase (Legea 171/2010 · SUMAL 2.0)',
      subtitle: 'Formular distinct pentru transport material lemnos fără aviz SUMAL, cu specie, volum m³, prejudiciu, confiscare & custode Ocol Silvic',
      pvModel: 'silvic',
      samplePv: {
        model: 'silvic', series: 'CS', number: '0048219', locality: 'Vatra Dornei', county: 'Suceava',
        agentName: 'Ag. șef Matei Cristian', agentUnit: 'Poliția Municipiului Vatra Dornei', court: 'Judecătoria Vatra Dornei',
        fullName: 'Rusu Gheorghe (exemplu fictiv)', idType: 'C.I.', idSeries: 'SV', idNumber: '778899', idIssuedBy: 'SPCLEP Vatra Dornei',
        cnp: '1820714330121', domCity: 'Vatra Dornei', domStr: 'Str. Forestierului', domNr: '9', domCounty: 'Suceava',
        citizenship: 'Română', nationality: 'Română', vehPlate: 'SV-44-LMN', vehMake: 'MAN TGA 26.440',
        silvicAviz: 'Lipsă aviz SUMAL 2.0 (verificat Inspectorul Pădurii)', silvicSpecies: 'Molid (Picea abies)', silvicSort: 'Lemn rotund buștean gater',
        silvicVolume: '0,85 m³', silvicDamage: '', silvicCustodian: 'Ocolul Silvic Vatra Dornei — Depozit Central',
        hasConfiscation: true, confArt: 'art. 19 alin. (2) L. 171/2010', confLaw: 'Legea 171/2010', confItems: '0,85 m³ lemn rotund molid fără documente de transport', confDeposit: 'Ocolul Silvic Vatra Dornei',
        actPlace: 'DN17, km 156+400, comuna Iacobeni, jud. Suceava',
        offenseIds: ['silv-transport-fara-aviz'], objections: 'Nu am obiecțiuni, am încărcat fără a genera avizul.'
      }
    },
    {
      id: 'tpl-pv-igpf', kind: 'pv', branch: 'igpf', icon: '🛂',
      title: 'PV Contravenție — Poliția de Frontieră (IGPF · 3 exemplare)',
      subtitle: 'Model fidel PDF oficial cu Înștiințare de plată (Ex. 1), Dovadă + Poștă (Ex. 2) și Cotor (Ex. 3)',
      pvModel: 'igpf',
      samplePv: {
        model: 'igpf', series: 'K', number: '0325451', locality: 'Nădlac', county: 'Arad',
        agentName: 'Ag. șef pr. Ionescu Mihai', agentUnit: 'S.P.F. Nădlac', court: 'Judecătoria Arad',
        fullName: 'Popescu Andrei (exemplu fictiv)', idType: 'C.I.', idSeries: 'TM', idNumber: '123456', idIssuedBy: 'SPCLEP Timișoara',
        cnp: '1950412350129', domCity: 'Timișoara', domStr: 'Bd. Eroilor', domNr: '14', domBl: 'B2', domAp: '8', domCounty: 'Timiș',
        citizenship: 'Română', nationality: 'Română', actPlace: 'Zona fâșiei de protecție frontieră, sector Nădlac, bornele B-14/B-15',
        offenseIds: ['igpf-zona-frontiera'], objections: 'Recunosc fapta, nu am știut că este necesar aviz.', treasuryAccount: 'RO51TREZ02120A350102XXXX'
      }
    },
    {
      id: 'tpl-pv-rutiera', kind: 'pv', branch: 'rutiera', icon: '🚗',
      title: 'PV Contravenție — Poliția Rutieră (OUG 195/2002 · Concurs + Dovadă)',
      subtitle: 'Exemplu fictiv cu 2 fapte în concurs (centură + telefon mobil) + rubrică autovehicul & puncte penalizare',
      pvModel: 'rutiera',
      samplePv: {
        model: 'rutiera', series: 'PR', number: '1048291', locality: 'Cluj-Napoca', county: 'Cluj',
        agentName: 'Ag. pr. Marin Vlad', agentUnit: 'Biroul Rutier Cluj-Napoca', court: 'Judecătoria Cluj-Napoca',
        fullName: 'Vasile Radu (exemplu fictiv)', idType: 'C.I.', idSeries: 'CJ', idNumber: '654321', idIssuedBy: 'SPCLEP Cluj-Napoca',
        cnp: '1900515120014', domCity: 'Cluj-Napoca', domStr: 'Str. Memorandumului', domNr: '22', domCounty: 'Cluj',
        citizenship: 'Română', nationality: 'Română', vehPlate: 'CJ-99-XYZ', vehMake: 'Dacia Logan',
        actPlace: 'DN1C, km 14+200, sensul de mers spre Gherla',
        retPermis: true, suspendDays:'30', hasComplementary:true, compMeasures:'Suspendare 30 de zile', compArt:'100 alin. (3) lit. h)', compLaw:'OUG 195/2002', dovadaMode:'cu15',
        offenseIds: ['rut-centura', 'rut-telefon-simultan'], objections: 'Nu am obiecțiuni.'
      }
    },
    {
      id: 'tpl-pv-op-martor', kind: 'pv', branch: 'op', icon: '🛡️',
      title: 'PV Contravenție — Ordine Publică (Legea 61/1991 · Refuz semnare + Martor asistent)',
      subtitle: 'Exemplu didactic complet de aplicare a art. 19 OG 2/2001 când contravenientul refuză semnarea',
      pvModel: 'op',
      samplePv: {
        model: 'op', series: 'OP', number: '448120', locality: 'Brașov', county: 'Brașov',
        agentName: 'Ag. Dumitrescu Elena', agentUnit: 'Secția 2 Poliție Brașov', court: 'Judecătoria Brașov',
        fullName: 'Georgescu Dan (exemplu fictiv)', idType: 'C.I.', idSeries: 'BV', idNumber: '778899', idIssuedBy: 'SPCLEP Brașov',
        cnp: '1880210080018', domCity: 'Brașov', domStr: 'Str. Republicii', domNr: '40', domBl: '12', domAp: '4', domCounty: 'Brașov',
        citizenship: 'Română', nationality: 'Română', actPlace: 'Imobilul din Brașov, Str. Republicii nr. 40, sc. A',
        offenseIds: ['op-liniste-noapte'], absentOrRefuses: true, absentReason: 'refuză să semneze',
        hasWitness: true, witName: 'Stan Maria (exemplu fictiv)', witCity: 'Brașov', witStr: 'Str. Republicii', witNr: '40', witCounty: 'Brașov',
        witIdType: 'C.I.', witIdSeries: 'BV', witIdNr: '112233', objections: 'Contravenientul a refuzat să formuleze obiecțiuni și să semneze.'
      }
    },
    {
      id: 'tpl-pv-minor', kind: 'pv', branch: 'op', icon: '⚠️',
      title: 'PV Contravenție — Contravenient Minor 14–18 ani (Limite reduse automat la ½)',
      subtitle: 'Exemplu didactic cu CNP de minor 16 ani: verifică reducerea automată la jumătate (OG 2/2001 art. 11)',
      pvModel: 'op',
      samplePv: {
        model: 'op', series: 'OP', number: '519002', locality: 'Iași', county: 'Iași',
        agentName: 'Ag. șef Stoica Bogdan', agentUnit: 'Secția 3 Poliție Iași', court: 'Judecătoria Iași',
        fullName: 'Ilie Rareș (exemplu fictiv minor)', idType: 'C.I.', idSeries: 'IS', idNumber: '334455', idIssuedBy: 'SPCLEP Iași',
        cnp: '5100320120023', actDate: '01.08.2026', date: '01.08.2026', guardian: 'Exemplu fictiv · Ilie Maria, Iași, str. Copou nr. 5', domCity: 'Iași', domStr: 'Str. Copou', domNr: '5', domCounty: 'Iași',
        citizenship: 'Română', nationality: 'Română', actPlace: 'Parcul Copou, aleea centrală',
        offenseIds: ['op-alcool-public'], objections: 'Regret fapta. Se comunică copie și reprezentantului legal.'
      }
    },
    {
      id: 'tpl-pv-igjr', kind: 'pv', branch: 'igjr', icon: '🔰',
      title: 'PV Contravenție — Jandarmeria Română (IGJR)',
      subtitle: 'Model completat/alb pentru misiuni de ordine publică, competiții sportive (L. 4/2008) și legitimare',
      pvModel: 'igjr',
      samplePv: {
        model: 'igjr', series: 'JR', number: '209114', locality: 'București', county: 'București',
        agentName: 'Plt. maj. Petrescu Andrei', agentUnit: 'D.G.J.M.B. — Detașamentul 3', court: 'Judecătoria Sector 2 București',
        fullName: 'Munteanu Alex (exemplu fictiv)', idType: 'C.I.', idSeries: 'RX', idNumber: '908070', idIssuedBy: 'SPCEP S2',
        cnp: '1930714420017', domCity: 'București', domStr: 'Șos. Pantelimon', domNr: '112', domCounty: 'București Sector 2',
        citizenship: 'Română', nationality: 'Română', actPlace: 'Zona de acces poarta B — Arena Națională',
        offenseIds: ['op-refuz-legitimare'], objections: 'Nu am obiecțiuni.'
      }
    },
    {
      id: 'tpl-pv-igsu', kind: 'pv', branch: 'igsu', icon: '🚒',
      title: 'PV Contravenție — Inspectoratul pentru Situații de Urgență (ISU)',
      subtitle: 'Model completat/alb pentru Legea 307/2006 / HG 537/2007 (ardere vegetație / blocare căi evacuare)',
      pvModel: 'igsu',
      samplePv: {
        model: 'igsu', series: 'ISU', number: '008412', locality: 'Sibiu', county: 'Sibiu',
        agentName: 'Plt. adj. Sava Cristian', agentUnit: 'I.S.U. „Cpt. Dumitru Croitoru” Sibiu', court: 'Judecătoria Sibiu',
        fullName: 'Tudor Gheorghe (exemplu fictiv)', idType: 'C.I.', idSeries: 'SB', idNumber: '445566', idIssuedBy: 'SPCLEP Sibiu',
        cnp: '1750918320014', domCity: 'Sibiu', domStr: 'Str. Lungă', domNr: '78', domCounty: 'Sibiu',
        citizenship: 'Română', nationality: 'Română', actPlace: 'Curte, com. Șelimbăr',
        offenseIds: ['isu-ardere-miristi'], objections: 'Am stins focul.'
      }
    },

    // Tipizate operative anexe (documente complete printabile — completate fictiv & albe!)
    {
      id: 'tpl-anexa-flagrant', kind: 'anexa', branch: 'all', icon: '🚨',
      title: 'Proces-Verbal de Constatare a Infracțiunii Flagrante (art. 293 CPP)',
      subtitle: 'Tipizat operativ complet (varianta completată fictiv + varianta necompletată/albă printabilă A4)',
      blankText:
        'ROMÂNIA — MINISTERUL AFACERILOR INTERNE\nUNITATEA: ..........................................................\n\n' +
        '          PROCES-VERBAL DE CONSTATARE A INFRACȚIUNII FLAGRANTE\n' +
        '                     Încheiat astăzi, ..../..../20...., ora ....:....\n' +
        '                         în localitatea ..........................\n\n' +
        'Subsemnatul(a) ................................................, având gradul și funcția de ...................................... în cadrul ........................................, în temeiul art. 61 și art. 293 din Codul de procedură penală, am constatat următoarele:\n\n' +
        '1. Împrejurările depistării în flagrant:\n   La data de ..../..../20...., ora ....:...., aflându-mă în exercitarea atribuțiilor de serviciu în zona ................................................, am surprins numitul(a) ........................................, C.N.P. ............................, domiciliat(ă) în ................................................, CI seria .... nr. .........., în timp ce .................................................................................................\n\n' +
        '2. Mijloace materiale de probă / bunuri identificate și ridicate:\n   .................................................................................................................\n\n' +
        '3. Declarația sumară a făptuitorului (cu aducerea la cunoștință a dreptului la tăcere și la avocat — art. 83/108 CPP):\n   .................................................................................................................\n\n' +
        '4. Martori asistenți / oculari (nume, CI, adresă, telefon):\n   1) ..............................................................................................................\n   2) ..............................................................................................................\n\n' +
        '5. Măsuri dispuse (sesizare organe de cercetare penală / parchet, predare bunuri, înregistrare bodycam nr. .........):\n   .................................................................................................................\n\n' +
        'Prezentul proces-verbal a fost încheiat în 2 exemplare, citit și semnat.\n\n' +
        'Organ constatator,               Făptuitor (am luat cunoștință),               Martori asistenți,\n___________________              _______________________________               ___________________',
      filledText:
        'ROMÂNIA — MINISTERUL AFACERILOR INTERNE\nUNITATEA: Secția 1 Poliție — Compartiment Siguranță Publică (exemplu fictiv)\n\n' +
        '          PROCES-VERBAL DE CONSTATARE A INFRACȚIUNII FLAGRANTE\n' +
        '                     Încheiat astăzi, 10.12.2026, ora 21:40\n' +
        '                         în localitatea Timișoara, jud. Timiș\n\n' +
        'Subsemnatul Ag. șef pr. Ionescu Mihai, funcția agent de siguranță publică în cadrul Secției 1 Poliție, în temeiul art. 61 și art. 293 din Codul de procedură penală, am constatat următoarele:\n\n' +
        '1. Împrejurările depistării în flagrant:\n   La data de 10.12.2026, ora 21:25, aflându-mă în patrulare pedestră în zona Piața Victoriei (manifestare publică autorizată), la controlul corporal preventiv efectuat conform Legii 218/2002 asupra numitului Popescu Andrei (exemplu fictiv), C.N.P. 1950412350129, CI seria TM nr. 123456, domiciliat în Timișoara, str. Eroilor nr. 14, a fost identificat asupra acestuia, în buzunarul interior al gecii, un cuțit tip briceag cu lama de 11 cm — faptă ce prezintă indiciile infracțiunii prevăzute de art. 372 alin. (1) lit. a) Cod Penal.\n\n' +
        '2. Mijloace materiale de probă / bunuri identificate și ridicate:\n   Un (1) cuțit tip briceag cu mâner negru și lamă metalică de 11 cm, introdus în plic sigilat nr. 00412 conform PV de ridicare anexat.\n\n' +
        '3. Declarația sumară a făptuitorului (i s-a adus la cunoștință dreptul la tăcere și la apărător):\n   „Îl aveam la mine din greșeală, nu am intenționat să îl folosesc.”\n\n' +
        '4. Martori asistenți / oculari:\n   1) Marin Elena (exemplu fictiv), CI seria TM nr. 556677, Timișoara, str. Alba Iulia nr. 3.\n\n' +
        '5. Măsuri dispuse:\n   Activitatea a fost înregistrată cu camera bodycam nr. BC-041. Făptuitorul, mijlocul de probă și prezentul PV se înaintează organului de cercetare penală din cadrul Poliției Municipiului Timișoara.\n\n' +
        'Prezentul proces-verbal a fost încheiat în 2 exemplare, citit și semnat.\n\n' +
        'Organ constatator,               Făptuitor (am luat cunoștință),               Martor asistent,\nAg. șef pr. Ionescu Mihai        Popescu Andrei                                Marin Elena'
    },
    {
      id: 'tpl-anexa-ridicare', kind: 'anexa', branch: 'all', icon: '📦',
      title: 'Proces-Verbal de Ridicare / Confiscare Bunuri (Anexă PV)',
      subtitle: 'Inventar detaliat bunuri ridicate în vederea confiscării (OG 2/2001 art. 24 / art. 112 CP)',
      blankText:
        'UNITATEA: ..........................................................\n' +
        'Anexă la Procesul-Verbal seria ...... nr. ................ din ..../..../20....\n\n' +
        '            PROCES-VERBAL DE RIDICARE / CONFISCARE BUNURI\n\n' +
        'Astăzi, ..../..../20...., ora ....:...., în localitatea .........................., subsemnatul(a) ........................................, în baza art. ...... din ...................., am procedat la ridicarea / confiscarea următoarelor bunuri de la numitul(a) ........................................, C.N.P. ............................, domiciliat(ă) în ........................................:\n\n' +
        'Nr. crt. | Denumire bun, marcă, serie, caracteristici, stare   | Cantitate | Valoare estimată\n' +
        '---------|-----------------------------------------------------|-----------|-----------------\n' +
        '   1.    | ................................................... | ......... | ................\n' +
        '   2.    | ................................................... | ......... | ................\n' +
        '   3.    | ................................................... | ......... | ................\n\n' +
        'Bunurile au fost ambalate / sigilate cu sigiliul nr. ............ și urmează a fi depuse la camera de corpuri delicte / depozitul unității ........................................\n' +
        'Obiecțiuni ale deținătorului: ...........................................................................\n\n' +
        'Agent constatator,                 Deținător / Contravenient,                 Martor asistent,\n__________________                 __________________________                 ________________',
      filledText:
        'UNITATEA: S.P.F. Nădlac (exemplu fictiv)\n' +
        'Anexă la Procesul-Verbal seria K nr. 0325451 din 10.12.2026\n\n' +
        '            PROCES-VERBAL DE RIDICARE / CONFISCARE BUNURI\n\n' +
        'Astăzi, 10.12.2026, ora 14:20, în localitatea Nădlac, jud. Arad, subsemnatul Ag. șef pr. Ionescu Mihai, în baza art. 24 OG 2/2001 și Legii 126/1995, am procedat la ridicarea în vederea confiscării a următoarelor bunuri de la numitul Popescu Andrei (exemplu fictiv), C.N.P. 1950412350129:\n\n' +
        'Nr. crt. | Denumire bun, marcă, serie, caracteristici, stare             | Cantitate | Valoare est.\n' +
        '---------|---------------------------------------------------------------|-----------|-------------\n' +
        '   1.    | Cutii articole pirotehnice cat. F3 (sigilate, neetichetate RO)| 4 cutii   | ~600 lei\n\n' +
        'Bunurile au fost introduse în sac sigilat cu sigiliul MAI nr. 88214 și se depun la camera de corpuri delicte a unității.\n' +
        'Obiecțiuni ale deținătorului: Nu am obiecțiuni.\n\n' +
        'Agent constatator,                 Deținător / Contravenient,                 Martor asistent,\nAg. șef pr. Ionescu Mihai          Popescu Andrei                             Stan Maria'
    },
    {
      id: 'tpl-anexa-martor', kind: 'anexa', branch: 'all', icon: '🗣️',
      title: 'Declarație Martor / Persoană (Olograf / Tipizat)',
      subtitle: 'Model structurat completat & alb pentru consemnarea relatării martorilor oculari / asistenți',
      blankText:
        '                              D E C L A R A Ț I E\n\n' +
        'Subsemnatul(a) ................................................, fiul/fiica lui .................... și al ...................., născut(ă) la data de ..../..../........ în .........................., domiciliat(ă) în .........................................................., posesor al CI/BI seria .... nr. .........., C.N.P. ............................, tel. ...................., declar următoarele:\n\n' +
        'La data de ..../..../20...., în jurul orei ....:...., aflându-mă în zona ........................................, am observat / am asistat la următoarele fapte:\n' +
        '...................................................................................................................\n' +
        '...................................................................................................................\n' +
        '...................................................................................................................\n\n' +
        'Aceasta este declarația pe care o dau, o susțin și o semnez, fiind citită personal.\n\n' +
        'Data: ..../..../20....                                              Semnătura declarantului,\n                                                                    ________________________\n\n' +
        'Dată în fața mea (grad, nume, semnătură): ........................................................',
      filledText:
        '                              D E C L A R A Ț I E\n\n' +
        'Subsemnata Stan Maria (exemplu fictiv), născută la data de 04.06.1984 în Brașov, domiciliată în Brașov, Str. Republicii nr. 40, bl. 12, ap. 6, posesoare a CI seria BV nr. 112233, C.N.P. 2840604080019, tel. 07xx xxx xxx, declar următoarele:\n\n' +
        'La data de 10.12.2026, în jurul orei 23:15, aflându-mă la domiciliu, am auzit muzică la volum foarte ridicat provenind din apartamentul nr. 4. La sosirea echipajului de poliție am asistat în calitate de martor asistent la momentul în care vecinul din ap. 4 a refuzat să semneze procesul-verbal de contravenție.\n\n' +
        'Aceasta este declarația pe care o dau, o susțin și o semnez, fiind citită personal.\n\n' +
        'Data: 10.12.2026                                                    Semnătura declarantului,\n                                                                    Stan Maria\n\n' +
        'Dată în fața mea: Ag. Dumitrescu Elena — Secția 2 Poliție Brașov'
    },
    {
      id: 'tpl-anexa-comunicare', kind: 'anexa', branch: 'all', icon: '📬',
      title: 'Proces-Verbal de Îndeplinire a Procedurii de Comunicare / Afișare (art. 27 OG 2/2001)',
      subtitle: 'Model pentru comunicarea prin afișare la domiciliu/sediu când destinatarul nu este găsit',
      blankText:
        'UNITATEA: ..........................................................\n\n' +
        '     PROCES-VERBAL DE ÎNDEPLINIRE A PROCEDURII DE COMUNICARE PRIN AFIȘARE\n' +
        '                        (art. 27 din O.G. nr. 2/2001)\n\n' +
        'Astăzi, ..../..../20...., ora ....:...., subsemnatul(a) ........................................, din cadrul ........................................, m-am deplasat la adresa din .........................................................., pentru a comunica Procesul-Verbal de contravenție seria ...... nr. ............ din ..../..../20.... și Înștiințarea de plată, privind pe numitul(a) ........................................\n\n' +
        'Întrucât destinatarul nu a fost găsit la domiciliu / a refuzat primirea (motiv: ..........................), am procedat la afișarea actelor în plic închis la ușa principală / cutia poștală a imobilului.\n\n' +
        'Procedura de afișare este confirmată de martorul asistent ........................................, CI seria .... nr. .........., domiciliat în ........................................ (sau: nu a fost prezent niciun martor deoarece ........................................).\n\n' +
        'Agent procedură,                                                     Martor asistent,\n________________                                                     ________________',
      filledText:
        'UNITATEA: Secția 2 Poliție Brașov (exemplu fictiv)\n\n' +
        '     PROCES-VERBAL DE ÎNDEPLINIRE A PROCEDURII DE COMUNICARE PRIN AFIȘARE\n' +
        '                        (art. 27 din O.G. nr. 2/2001)\n\n' +
        'Astăzi, 18.12.2026, ora 11:10, subsemnata Ag. Dumitrescu Elena, din cadrul Secției 2 Poliție Brașov, m-am deplasat la adresa din Brașov, Str. Republicii nr. 40, bl. 12, ap. 4, pentru a comunica Procesul-Verbal seria OP nr. 448120 din 10.12.2026 și Înștiințarea de plată privind pe numitul Georgescu Dan (exemplu fictiv).\n\n' +
        'Întrucât destinatarul nu a fost găsit la domiciliu (după returul poștal „avizat, neprezentat”), am procedat la afișarea actelor în plic închis pe ușa principală a apartamentului nr. 4.\n\n' +
        'Procedura de afișare este confirmată de martorul asistent Stan Maria, CI seria BV nr. 112233, domiciliată în Brașov, Str. Republicii nr. 40, ap. 6.\n\n' +
        'Agent procedură,                                                     Martor asistent,\nAg. Dumitrescu Elena                                                 Stan Maria'
    },
    {
      id: 'tpl-anexa-dovada-ret', kind: 'anexa', branch: 'rutiera', icon: '🪪',
      title: 'Dovadă Înlocuitoare de Reținere Documente (Permis / Certificat)',
      subtitle: 'Model completat & alb (cu/fără drept de circulație 15 zile — OUG 195/2002 art. 111)',
      blankText:
        'ROMÂNIA — MINISTERUL AFACERILOR INTERNE — POLIȚIA RUTIERĂ\n' +
        'UNITATEA: ..........................................................\n\n' +
        '                      D O V A D Ă  Î N L O C U I T O A R E\n' +
        '                       Seria ...... Nr. ..................\n\n' +
        'Eliberată astăzi, ..../..../20...., ora ....:...., numitului(ei) ........................................, C.N.P. ............................, cu domiciliul în .........................................................., căruia/căreia i s-a reținut:\n' +
        '[ ] Permisul de conducere nr. .................. cat. ..........\n' +
        '[ ] Certificatul de înmatriculare nr. .................. al vehiculului cu nr. ..................\n' +
        '[ ] Plăcuțele cu numărul de înmatriculare ..................\n\n' +
        'Motivul reținerii (temei legal): ......................................................................\n' +
        'Drept de circulație:\n' +
        '[ ] CU drept de circulație pe o perioadă de 15 zile, valabilă de la ..../..../20.... până la ..../..../20....\n' +
        '[ ] FĂRĂ drept de circulație (valabilă doar pentru dovedirea reținerii documentului).\n\n' +
        'Agent constatator,                                       Am primit originalul dovezii,\n__________________                                       ____________________________',
      filledText:
        'ROMÂNIA — MINISTERUL AFACERILOR INTERNE — POLIȚIA RUTIERĂ\n' +
        'UNITATEA: Biroul Rutier Cluj-Napoca (exemplu fictiv)\n\n' +
        '                      D O V A D Ă  Î N L O C U I T O A R E\n' +
        '                       Seria DR Nr. 0091422\n\n' +
        'Eliberată astăzi, 10.12.2026, ora 10:15, numitului Vasile Radu (exemplu fictiv), C.N.P. 1900515120014, cu domiciliul în Cluj-Napoca, Str. Memorandumului nr. 22, căruia i s-a reținut:\n' +
        '[X] Permisul de conducere nr. C00918273 cat. B\n\n' +
        'Motivul reținerii: Neacordare prioritate pietoni — art. 101 alin. (3) lit. e) OUG 195/2002 (PV seria PR nr. 1048291).\n' +
        'Drept de circulație:\n' +
        '[X] CU drept de circulație pe o perioadă de 15 zile, valabilă de la 10.12.2026 până la 25.12.2026.\n\n' +
        'Agent constatator,                                       Am primit originalul dovezii,\nAg. pr. Marin Vlad                                       Vasile Radu'
    }
  ];

  /* ---------- Ghid Rapid „Cum folosești Modulul Operativ” (stil JAC) ---------- */
  var QUICK_GUIDE = [
    {
      step: '1', icon: '⚖️', title: 'Caută inteligent în Legislație',
      desc: 'Filtrează după categorie, armă sau act normativ. Căutarea găsește cuvinte chiar și din textul articolului (ex. „botniță”, „art 17”, „15 zile”, „zgomot”). Apasă pe orice articol pentru fișa completă + ghidul de teren.'
    },
    {
      step: '2', icon: '🪪', title: 'Scanează CI/Pașaport sau încarcă un Tipizat',
      desc: 'În Wizard PV (Pas 2) poți scana live cu camera sau dintr-o poză — motorul OCR-B local completează automat numele, seria, CNP-ul și detectează dacă persoana e minoră (14–18 ani = ½ amendă automat!).'
    },
    {
      step: '3', icon: '🎚️', title: 'Stabilește concursul, suma & verifică nulitatea',
      desc: 'Adaugă 1 sau mai multe fapte (concurs), ajustează amenda din slider, bifează situațiile „Înainte de semnare” (martor / refuz / traducător) și lasă validatorul OG 2/2001 art. 17 să verifice lipsurile.'
    },
    {
      step: '4', icon: '🖨️', title: 'Printează cu sau fără markere + Salvează în Activitatea mea',
      desc: 'Pe PV-ul final vezi cu ROȘU ce lipsește și ce exemplar predai contravenientului vs. ce păstrezi. Poți printa CURAT (fără markere) sau CU markere de ghidaj, și poți salva ciorne în „📊 Activitatea mea”.'
    }
  ];

  /* ---------- Ghiduri de Reinstruire Cadre (pentru fila „📋 Proceduri → 🎓 Ghid”) ---------- */
  var RETRAINING_GUIDES = [
    {
      id: 'guide-legitimare', icon: '🪪', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr'],
      title: 'Legitimarea, controlul corporal, controlul bagajelor și conducerea la sediu',
      legalRef: 'Legea 218/2002 (art. 31–36) · OUG 104/2001 · Legea 550/2004',
      summary: 'Când ai dreptul să legitimezi o persoană, limitele controlului corporal preventiv și procedura conducerii la sediul unității (max. 8–12 ore).',
      keyPoints: [
        'Prezentarea calității: înainte de a solicita actul de identitate, polițistul/jandarmul se prezintă cu grad, nume, unitate și (dacă este în civil) prezintă legitimația de serviciu.',
        'Pentru Poliția Română, identifică situația exactă de la art. 34 alin. (1) lit. a)–h) din Legea 218/2002. Comunică verbal motivul conform alin. (2). Verifică identitatea potrivit alin. (3)–(7). Pentru alte structuri verifică legea proprie.',
        'Art. 35 alin. (1)–(4) și (10) din Legea 218/2002. Verifică scopul și condițiile. Controlul corporal îl efectuează o persoană de același sex. Consemnează rezultatul în PV, semnăturile, predarea copiei și eventualul refuz de semnare ori primire.',
        'Art. 36 alin. (1), (4), (4¹) și (5) din Legea 218/2002. Verifică temeiul conducerii la sediul poliției. Acționează de îndată, în maximum 8 ore de la inițierea deplasării. Numai dacă identitatea nu a putut fi stabilită se poate ajunge la maximum 12 ore de la același moment.',
        'BodyCam: informează persoana că intervenția este înregistrată audio-video și nu opri camera pe parcursul procedurii.'
      ],
      pitfalls: 'Greșeală frecventă: reținerea unei persoane peste termenul strict necesar stabilirii identității fără consemnarea orei exacte în registrul de conduceri la sediu.'
    },
    {
      id: 'guide-pv-fara-nulitati', icon: '📝', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr', 'igsu', 'general'],
      title: 'Redactarea Procesului-Verbal fără vicii de nulitate (OG 2/2001 art. 16–28)',
      legalRef: 'O.G. nr. 2/2001 art. 11, 13, 16, 17, 19, 25–28, 31',
      summary: 'Cum eviți anularea PV în instanță: cele 5 mențiuni sub sancțiunea nulității absolute, regula martorului asistent, minorii și termenul de comunicare.',
      keyPoints: [
        'Art. 17. Verifică numele și prenumele agentului, identitatea persoanei fizice (nume, prenume și CNP dacă i-a fost atribuit) ori denumirea și sediul persoanei juridice, fapta, data comiterii și semnătura agentului. Lipsa uneia dintre aceste mențiuni atrage nulitatea, constatabilă și din oficiu.',
        'Descrierea faptei: scrie concret CE a făcut, UNDE, CÂND și CUM — nu copia doar textul abstract al articolului (instanțele anulează PV-urile generice).',
        'Art. 19 alin. (1)–(4). Consemnează absența, refuzul sau imposibilitatea de a semna. Include datele din act și semnătura martorului, care nu poate fi alt agent constatator. Dacă lipsește martorul, motivează concret. Doar pentru refuz sau imposibilitate, înregistrarea audio-video a instituției permite consemnarea fără martor.',
        'Minori (art. 11): sub 14 ani = NU răspunde contravențional; 14–18 ani = limitele minime și maxime ale amenzii se reduc automat la ½.',
        'Art. 25 alin. (1¹)–(1²). Refuzul primirii înregistrat audio-video de instituție în prezența persoanei înseamnă comunicare pe loc. În lipsă sau la refuz neînregistrat, comunică în cel mult două luni de la încheiere. Verifică separat prescripția executării de la aplicarea sancțiunii (art. 14) și procedura art. 27.'
      ],
      pitfalls: 'Greșeală frecventă: omiterea obiecțiunilor („Nu are obiecțiuni” sau exact ce declară persoana) sau indicarea unui coleg din echipaj drept martor.'
    },
    {
      id: 'guide-opp-217', icon: '🏠', branch: ['all', 'op', 'igjr'],
      title: 'Intervenția la violență domestică & Ordinul de Protecție Provizoriu (5 zile)',
      legalRef: 'Legea 217/2003 art. 28–34 & art. 47 · Ordin MAI 146/2018',
      summary: 'Pașii obligatorii la sesizările de violență în familie: separarea părților, evaluarea riscului iminent, emiterea OPP și sesizarea procurorului.',
      keyPoints: [
        'Siguranța la intrare: separă imediat agresorul de victimă, verifică prezența copiilor, a armelor albe sau de foc și necesitatea echipajului medical.',
        'Folosește formularul oficial aplicabil violenței domestice. În modelul ANES, pragul este de minimum două răspunsuri DA la întrebările 1–7 sau, dacă acesta nu e atins, minimum șase la 8–21. Verifică și constatările polițistului.',
        'Emiterea OPP (valabil 5 zile): poți dispune evacuarea temporară a agresorului (chiar dacă este proprietarul locuinței!), păstrarea unei distanțe minime, interzicerea contactului și predarea armelor.',
        'Opoziția victimei: dacă victima refuză emiterea OPP deși există risc iminent, se consemnează expres sub semnătură în procesul-verbal.',
        'Art. 32 alin. (2) și art. 34 din Legea 217/2003. Durata inițială este de 120 ore de la emitere. Înaintează ordinul cu formularul și probele în 24 ore de la emitere. Procurorul decide în 48 ore de la emitere. Verifică prelungirea de drept conform alin. (7).'
      ],
      pitfalls: 'Greșeală frecventă: părăsirea locului fără completarea Formularului de evaluare a riscului pe motiv că „s-au împăcat”.'
    },
    {
      id: 'guide-flagrant', icon: '🚨', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr'],
      title: 'Constatarea infracțiunii flagrante & conservarea probelor (art. 293 CPP)',
      legalRef: 'Codul de Procedură Penală art. 61 & art. 293',
      summary: 'Delimitarea contravenție vs. infracțiune, protejarea câmpului infracțional, ridicarea obiectelor și întocmirea PV de constatare a infracțiunii.',
      keyPoints: [
        'Art. 38 alin. (3)–(4). Recoltarea este obligatorie inclusiv peste 0,40 mg/l în aer, la refuzul sau imposibilitatea testării, la indicarea substanțelor psihoactive și la rezultat pozitiv chiar până la 0,40 mg/l în accidente cu victime. Art. 336 alin. (1) CP privește peste 0,80 g/l în sânge. Nu deduce valoarea din sânge din testul de aer.',
        'Conservarea urmelor: izolează perimetrul, nu atinge cu mâna goală arme/cuțite/pachete suspecte, fotografiază poziția inițială a obiectelor înainte de ridicare.',
        'Conținutul PV de constatare (art. 61 CPP): data/ora/locul exact, descrierea detaliată a celor constatate nemijlocit, declarațiile sumare ale făptuitorului și martorilor oculari, obiectele ridicate și sigilate.',
        'Împrejurările flagrante: menționează clar că persoana a fost surprinsă în timpul săvârșirii faptei sau imediat după (cu obiecte/urme asupra sa).',
        'Predarea de îndată: actele încheiate și mijloacele materiale de probă se predau imediat organelor de urmărire penală competente.'
      ],
      pitfalls: 'Greșeală frecventă: întocmirea unui PV contravențional pentru o faptă ce constituie infracțiune (risc de ne bis in idem / viciere dosar penal).'
    },
    {
      id: 'guide-rutier-alcool', icon: '🚔', branch: ['all', 'rutiera', 'op', 'igpf'],
      title: 'Controlul rutier, testarea Etilotest / DrugTest și recoltarea mostrelor biologice',
      legalRef: 'OUG 195/2002 art. 88, 102, 111 · Codul Penal art. 336–337',
      summary: 'Pragurile contravenție vs. infracțiune la alcool, procedura de testare cu mijloace omologate și eliberarea dovezii înlocuitoare.',
      keyPoints: [
        'Art. 88 alin. (5) și (5¹). La cel mult 0,10 mg/l se poate cere retestare după 15–20 de minute, cu reținerea rezultatului mai mic. La 0,11–0,40 mg/l inclusiv se poate cere recoltarea mostrelor biologice.',
        'Art. 38 alin. (3)–(4). Recoltarea este obligatorie inclusiv peste 0,40 mg/l în aer, la refuzul sau imposibilitatea testării, la indicarea substanțelor psihoactive și la rezultat pozitiv chiar până la 0,40 mg/l în accidente cu victime. Art. 336 alin. (1) CP privește peste 0,80 g/l în sânge. Nu deduce valoarea din sânge din testul de aer.',
        'Refuzul testării vs. refuzul recoltării: refuzul de a sufla în etilotest atrage conducerea la unitatea medicală pentru mostre biologice; refuzul/sustragerea de la mostre biologice este INFRACȚIUNE (art. 337 CP — 1–5 ani închisoare)!',
        'Date obligatorii în PV: seria aparatului etilotest/radar, seria buletinului de verificare metrologică valabil, ora testării și valoarea afișată (păstrează bonul imprimat!).',
        'Dovada înlocuitoare: la alcool / droguri / refuz recoltare se eliberează ÎNTOTDEAUNA dovadă FĂRĂ drept de circulație.'
      ],
      pitfalls: 'Greșeală frecventă: eliberarea dovezii CU drept de circulație 15 zile la alcool (art. 111 prevede expres FĂRĂ drept de circulație!).'
    },
    {
      id: 'guide-frontiera-minori', icon: '🛂', branch: ['all', 'igpf'],
      title: 'Controlul documentelor la frontieră, verificarea minorilor și cetățenilor terți',
      legalRef: 'Legea 248/2005 · OUG 105/2001 · OUG 194/2002 · Codul Frontierelor Schengen',
      summary: 'Reguli esențiale de control în PTF și zona de frontieră: ieșirea minorilor români, verificarea elementelor de securitate și șederea străinilor.',
      keyPoints: [
        'Minor român neînsoțit de la 16 ani. Verifică documentul, declarația persoanelor îndreptățite și autentificarea potrivit art. 30 alin. (1¹) și (7) din Legea 248/2005. Verifică separat excepția privind domiciliul sau reședința în statul de destinație și dovada acesteia.',
        'Control documente (PRADO / MRZ): verifică valabilitatea, integritatea fizică, fotografia (morfologie față), cifrele de control MRZ și elementele UV/microtext.',
        'Cetățeni terți (OUG 194/2002): verifică regula 90 zile în orice interval de 180 zile (spațiul Schengen), viza/permisul de ședere și scopul călătoriei.',
        'Zona de frontieră: accesul în fâșia de protecție și pescuitul în apele de frontieră necesită avizul șefului S.P.F. competent (OUG 105/2001).'
      ],
      pitfalls: 'Greșeală frecventă: neverificarea traducerii/apostilei declarațiilor emise în străinătate sau a expirării pașaportului cetățeanului terț (<3 luni după ieșire).'
    },
    {
      id: 'guide-silvic-sumal', icon: '🌲', branch: ['all', 'op', 'rutiera', 'igjr', 'igpf', 'general'],
      title: 'Controlul transporturilor de materiale lemnoase — SUMAL 2.0 & Legea 171/2010',
      legalRef: 'Legea 171/2010 art. 19 · Codul Silvic (Legea 331/2024) · HG 497/2020 (SUMAL 2.0)',
      summary: 'Cum verifici un transport de lemn în teren, când intervine Ocolul Silvic, cum completezi PV-ul Silvic și unde începe infracțiunea.',
      keyPoints: [
        'Verificare rapidă: caută numărul de înmatriculare în „Inspectorul Pădurii” / SUMAL 2.0 pentru a verifica existența avizului activ, fotografiile încărcăturii, traseul GPS, specia și volumul.',
        'Indiciu de neregulă: lipsa avizului, aviz expirat, traseu deviat nejustificat, fotografii neconforme sau diferențe vizibile de volum/specie → imobilizează transportul și solicită personal silvic / Garda Forestieră pentru inventariere și cubaj.',
        'Verifică întâi Codul silvic și eventualul cumul. Legea 171/2010 art. 19 alin. (2) lit. a) vizează transportul fără documente între 0,1 și 5 m³, dacă fapta nu constituie infracțiune. Verifică tranșa, autorul și confiscarea.',
        'PV Silvic dedicat: folosește modelul „🌲 PV Silvic (L. 171/2010)” din Wizard PV — consemnează obligatoriu codul SUMAL, specia, sortimentul, volumul (m³), prejudiciul, confiscarea fizică/valorică și Ocolul Silvic custode.'
      ],
      pitfalls: 'Greșeală frecventă: completarea unui PV generic fără cubajul exact pe specii/sortimente și fără procesul-verbal de predare în custodie către Ocolul Silvic.'
    }
  ];

  var RETRAINING_QUIZ = [
    {
      id: 'q1',
      q: 'Care dintre următoarele omisiuni atrage NULITATEA ABSOLUTĂ a Procesului-Verbal conform OG 2/2001 art. 17?',
      options: [
        'Lipsa ocupației contravenientului',
        'Lipsa datei săvârșirii faptei sau a semnăturii agentului constatator',
        'Lipsa numărului de telefon al contravenientului'
      ],
      correct: 1,
      explain: 'Art. 17 OG 2/2001 sancționează cu nulitate absolută lipsa: numelui/prenumelui agentului, numelui/prenumelui și CNP-ului atribuit (pentru PJ, denumirea și sediul), faptei săvârșite, datei comiterii faptei și semnăturii agentului.'
    },
    {
      id: 'q2',
      q: 'Contravenientul refuză să semneze PV-ul. Poate semna colegul tău din patrulă ca martor asistent?',
      options: [
        'Da, dacă poartă uniformă și bodycam',
        'Nu — art. 19 OG 2/2001 interzice ca martorul să fie un alt agent constatator',
        'Da, doar dacă amenda depășește 1.000 lei'
      ],
      correct: 1,
      explain: 'Art. 19 alin. (2) OG 2/2001 prevede expres că nu poate avea calitatea de martor un alt agent constatator. În lipsa unui martor civil, se consemnează concret motivele obiective.'
    },
    {
      id: 'q3',
      q: 'Un minor în vârstă de 15 ani săvârșește o contravenție cu amendă prevăzută între 1.000 și 2.000 lei. Ce limite se aplică?',
      options: [
        'Nu răspunde contravențional (doar de la 16 ani)',
        'Limitele se reduc la jumătate: 500–1.000 lei (iar ½ din minim în 15 zile = 250 lei)',
        'Se aplică limitele întregi, plătite de părinți'
      ],
      correct: 1,
      explain: 'Conform OG 2/2001 art. 11 alin. (2) și (3), minorul sub 14 ani nu răspunde, iar pentru minorul între 14 și 18 ani minimul și maximul amenzii se reduc la jumătate.'
    },
    {
      id: 'q4',
      q: 'O persoană deține și aprinde fără autorizație petarde/baterii categoria F3 sau P1 în spațiul public (Legea 126/1995). Ce măsură iei?',
      options: [
        'Întocmești PV contravențional după Legea 61/1991',
        'Verifici încadrarea ca INFRACȚIUNE (art. 37 Legea 126/1995) — PV constatare infracțiune & ridicare materiale',
        'Aplici doar avertisment verbal'
      ],
      correct: 1,
      explain: 'Operațiunile fără drept cu articole pirotehnice din categoriile F2–F4, P1, T1/T2 destinate pirotehnicienilor intră sub incidența art. 37 din Legea 126/1995 (infracțiune!).'
    },
    {
      id: 'q5',
      q: 'Ce tip de dovadă înlocuitoare eliberezi la reținerea permisului pentru alcoolemie contravențională (0,25 mg/l aer expirat)?',
      options: [
        'Dovadă CU drept de circulație 15 zile',
        'Dovadă FĂRĂ drept de circulație',
        'Nu se reține permisul sub 0,40 mg/l'
      ],
      correct: 1,
      explain: 'Conform OUG 195/2002 art. 111 alin. (3), pentru conducerea sub influența alcoolului se eliberează întotdeauna dovadă înlocuitoare FĂRĂ drept de circulație.'
    },
    {
      id: 'q6',
      q: 'La oprirea unui camion încărcat cu bușteni fără aviz SUMAL 2.0 activ, ce procedură și ce model PV folosești?',
      options: [
        'Model PV Rutieră OUG 195/2002',
        'Solicitarea personalului silvic pentru cubaj + verificare prag penal Cod Silvic / model dedicat PV Silvic (Legea 171/2010) cu confiscare & custode Ocol Silvic',
        'Model PV Ordine Publică Legea 61/1991'
      ],
      correct: 1,
      explain: 'Verifică întâi Codul silvic și eventualul cumul. Legea 171/2010 art. 19 alin. (2) lit. a) vizează transportul fără documente între 0,1 și 5 m³, dacă fapta nu constituie infracțiune. Verifică tranșa, autorul și confiscarea.'
    }
  ];

  /* ---------- Motor de căutare inteligent (diacritice + rădăcini românești / stem) ---------- */
  function normRo(s) {
    return String(s || '').toLowerCase()
      .replace(/[ăâ]/g, 'a').replace(/î/g, 'i').replace(/[șş]/g, 's').replace(/[țţ]/g, 't')
      .replace(/[^\w\s./-]/g, ' ');
  }
  function roStem(word) {
    var w = normRo(word).trim();
    if (w.length < 5) return w;
    // Eliminăm terminații frecvente de plural / articulare și alternanța oa/o în română:
    // „exploziv” ↔ „explozive”, „lemnoase” ↔ „lemnos”, „periculoase” ↔ „periculos”, „centurii” ↔ „centură”
    var stripped = w
      .replace(/(oasele|oase|oasa|osi|os)$/, 'os')
      .replace(/(urile|ilor|elor|ului|ele|ile|uri|ii|ei|ul|ea|e|i|a)$/, '');
    if (stripped.length >= 6 && /os$/.test(stripped)) stripped = stripped.slice(0, -2);
    return stripped.length >= 4 ? stripped : w;
  }
  const vocabulary = {
    pescuit: 'undita undite unditele lanseta lansete pescuitul pescar pescari pescuiesc pescui pescuia pescuieste pesti pescarii pescuitului pescarul pescuind unditze mulineta lansetele',
    permis: 'permisul permise permisului',
    frontiera: 'frontierei granita granitei',
    viteza: 'radar depasirea-vitezei vitezoman',
    rca: 'asigurare asigurarea neasigurat',
    alcool: 'alcoolice bautura bauturi beat baut ebrietate',
    liniste: 'linistii galagie zgomot zgomote muzica',
    deseuri: 'gunoi gunoaie deseuri deseurilor',
    telefon: 'mobil celular telefonul',
    lemn: 'lemne lemnos lemnoase cherestea',
    artificii: 'pirotehnic pirotehnice petarde petarda'
  };
  const concepts=new Map();
  for(const [key,words] of Object.entries(vocabulary)){
    for(const word of [key,...words.split(' ')]) concepts.set(word,key);
  }
  function tokens(text){
    return (normRo(text).replace(/\b(?:bete|bat|betele)\s+(?:de\s+)?pescuit\b/g,'pescuit')
      .match(/[a-z]+|\d+/g)||[]).filter(t=>!/^(de|la|in|din|cu|si|sau|pe|prin|un|o|se|este|pentru|ce|cum|daca|care|mai|aici|vreau|caut|sa|am|pot|are|unui|unei|apoi|cineva|fost|careva|prins|gasit|face|fac|cand|este|lui|niste)$/.test(t));
  }
  function nearWord(a,b){
    if(a.length<5 || b.length<5 || Math.abs(a.length-b.length)>1 || /\d/.test(a+b))return false;
    if(a.length>b.length)return nearWord(b,a);
    let i=0;
    while(i<a.length && a[i]===b[i])i++;
    return a.slice(i+(a.length===b.length?1:0))===b.slice(i+1) ||
      (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
  }
  function searchScore(text,query,focus=''){
    const legal=normRo(query).match(/\b(?:art(?:icolul)?|alin(?:eatul)?|lit(?:era)?|pct)\.?\s*(?:\d+|[a-z]\b)/g)||[];
    const canonical=s=>normRo(s).replace(/articolul/g,'art').replace(/alineatul/g,'alin').replace(/litera/g,'lit').replace(/[.]/g,'').replace(/\s+/g,' ');
    if(legal.length){
      const citation=' '+canonical(text)+' ';
      if(legal.some(ref=>!citation.includes(' '+canonical(ref)+' ')))return 0;
    }
    const terms=[...new Set(tokens(canonical(query)))];
    if(!terms.length)return String(query).trim()?0:1;
    const main=new Set(tokens(focus)), words=new Set([...main,...tokens(text)]);
    const stems=new Set([...words].map(w=>concepts.get(w)||roStem(w)));
    let hits=0,score=0;
    for(const t of terms){
      const key=concepts.get(t)||roStem(t);
      const points=main.has(t)?12:words.has(t)?8:stems.has(key)?6:
        t.length>=3 && !/\d/.test(t) && [...words].some(w=>w.startsWith(t))?4:
        t.length>=5 && [...stems].some(w=>nearWord(key,w))?2:0;
      if(points){hits++;score+=points;}
      else if(/^\d+$/.test(t)||concepts.has(t))return 0;
    }
    return hits===terms.length || (terms.length>=3 && hits/terms.length>=0.66) ? hits*100+score : 0;
  }
  function offenseScore(o,query){
    const act=ACTS.find(a=>a.id===o.actId);
    const focus=[o.title,o.prevArt,o.sancArt].join(' ');
    const text=[focus,o.law,o.classification,o.reviewFlow,o.legalSummary,o.fieldGuide,
      o.competenceConst,o.competenceApply,o.minorRule,o.complementary,o.retainsDoc,o.pvDescTemplate,
      o.source,o.keywords,o.guidance?.flat().join(' '),o.variants?.flat().join(' '),
      act?.code,act?.title,act?.summary].join(' ');
    const parts=String(query).split(/\s*(?:[;,\n+]|\b(?:apoi|ori)\b)\s*/i).filter(Boolean);
    const scores=(parts.length?parts:[query]).map(q=>searchScore(text,q,focus));
    const score=Math.max(...scores);
    if(!score)return 0;
    const rods=/\b(?:undit\w*|lanset\w*|bete(?: de)? pescuit|bat de pescuit)\b/.test(normRo(query));
    return score+(rods && o.id==='pescuit-51-e'?70:0)+(!rods && o.id==='igpf-pescuit-frontiera' && /^pesc/.test(normRo(query))?12:0);
  }
  function matchesQuery(hayRaw,queryRaw){return searchScore(hayRaw,queryRaw)>0;}
  function searchActs(queryRaw) {
    var q = String(queryRaw || '').trim();
    if (!q) return [];
    return ACTS.filter(function (a) {
      return matchesQuery([a.code, a.title, a.summary, a.id].join(' '), q);
    });
  }

  /* ---------- Îmbogățire automată a faptelor din OperativeData.OFFENSES ---------- */
  function enrichExistingOffense(o) {
    if (o.cat && o.legalSummary) return o;
    var lawL = String(o.law || '').toLowerCase();
    var cat = 'altele';
    var actId = null;
    if (o.isCrimeAlert) { cat = 'penal'; actId = 'cp'; }
    else if (/61\/1991/.test(lawL)) { cat = 'op'; actId = 'l61'; }
    else if (/195\/2002/.test(lawL)) { cat = 'rutier'; actId = 'oug195'; }
    else if (/132\/2017/.test(lawL)) { cat = 'rutier'; actId = 'l132'; }
    else if (/15\/2002/.test(lawL)) { cat = 'rutier'; actId = 'og15'; }
    else if (/105\/2001/.test(lawL)) { cat = 'frontiera'; actId = 'oug105'; }
    else if (/194\/2002/.test(lawL)) { cat = 'frontiera'; actId = 'oug194'; }
    else if (/248\/2005/.test(lawL)) { cat = 'frontiera'; actId = 'l248'; }
    else if (/171\/2010/.test(lawL)) { cat = 'silvic'; actId = 'l171'; }
    else if (/92\/2021/.test(lawL)) { cat = 'silvic'; actId = 'oug92'; }
    else if (/50\/1991/.test(lawL)) { cat = 'silvic'; actId = 'l50'; }
    else if (/295\/2004/.test(lawL)) { cat = 'altele'; actId = 'l295'; }
    else if (/217\/2003/.test(lawL)) { cat = 'op'; actId = 'l217'; }
    else if (/537\/2007/.test(lawL)) { cat = 'isu'; actId = 'hg537'; }
    else if (/307\/2006/.test(lawL)) { cat = 'isu'; actId = 'l307'; }
    else if (/34\/2008/.test(lawL)) { cat = 'op'; actId = 'oug34'; }
    else if (/4\/2008/.test(lawL)) { cat = 'op'; actId = 'l4'; }
    else if (/126\/1995/.test(lawL)) { cat = 'altele'; actId = 'l126'; }
    else if (/2\/2001/.test(lawL)) { cat = 'procedura'; actId = 'og2'; }
    return Object.assign({}, o, {
      cat: o.cat || cat,
      actId: o.actId || actId,
      legalSummary: o.legalSummary || (o.title + '. Faptă prevăzută de ' + o.prevArt + ' din ' + o.law + '. Sancționată de ' + o.sancArt + ' din ' + o.law + '.'),
      fieldGuide: o.fieldGuide || ('Verifică competența (' + o.competenceConst + '), consemnează exact locul, data/ora și descrierea concretă a faptei în PV, respectând OG 2/2001 art. 16–19.')
    });
  }

  // Referințe secundare publicate de instituții. PDF-urile sunt ediții datate.
  var evidence = {
    oug34:'https://ot.politiaromana.ro/ro/stiri/sanctionati-pentru-apelare-abuziva-la-112',
    l217:'https://old.anes.gov.ro/wp-content/uploads/2021/09/LEGEA-217-2003-republicata.pdf',
    l248:'https://www.politiadefrontiera.ro/ro/main/pg-conditii-de-calatorie-pentru-minori-59.html'
  };

  // Fișele adaugă rubrici de lucru. Datele observate sunt completate exclusiv de utilizator.
  const regulation = 'https://bpr.politiaromana.ro/files/pages_files/REGULAMENT_din_4_octombrie_2006.pdf';
  const profiles = {};
  function profile(id, facts, decision, options) {
    profiles[id]=Object.assign({facts:facts.split('|'),decision},options);
  }
  profile('rut-centura','Vehicul și locul conducătorului|Dotarea cu centură și modul de observare în mers|Excepții verificate',
    'Verifică art. 97 alin. (4)–(5) din regulament, inclusiv manevra de mers înapoi și certificatul medical. Punctele de penalizare privesc conducătorul.');
  profile('rut-centura-pasager','Pasager identificat și loc ocupat|Centură disponibilă și conduita observată în mers|Vârsta și excepțiile verificate',
    'Nu transfera puncte de penalizare șoferului pentru pasagerul adult. Pentru un minor verifică separat obligațiile conducătorului din art. 36 alin. (1²) și regulamentul, art. 97.');
  profile('rut-telefon','Vehicul și deplasare|Modul concret de folosire a telefonului|Verificarea dispozitivului mâini libere|Cum a fost observată fapta',
    'Dacă s-a încălcat simultan o altă regulă, verifică varianta specială de la art. 100 alin. (3) lit. h). Nu dubla aceeași folosire.');
  profile('rut-telefon-simultan','Folosirea telefonului în mers fără dispozitiv mâini libere|A doua regulă și temeiul ei|Elemente care dovedesc simultaneitatea',
    'Simpla succesiune a două conduite nu dovedește simultaneitatea. Individualizează cealaltă abatere și verifică separat concursul.');
  for(const [suffix,lo,hi] of [['10-20',10,20],['21-30',21,30],['31-40',31,40],['41-50',41,50],['peste-50',51,70],['peste-70',71,null]]){
    profile('rut-viteza-'+suffix,'Sector, sens și categorie de vehicul|Sursa limitei aplicabile|Referința înregistrării și identificarea conducătorului',
      'Diferența trebuie să fie '+(hi?lo+'–'+hi+' km/h inclusiv':'strict peste 70 km/h')+'. Verifică semnalizarea și limita categoriei conform art. 49–50. Consemnează mijlocul folosit conform art. 109 alin. (2).',{speedBand:[lo,hi]});
  }
  profile('rut-rosu','Semafor, bandă și direcție|Momentul trecerii față de culoare și linia de oprire|Constatarea și urmările',
    'Verifică reperul de oprire din art. 52 alin. (2) și eventualul semnal verde intermitent pentru direcția urmată. La pagube cauzate prin trecere schimbă fișa.');
  profile('rut-rosu-pagube','Semafor și poziția față de linia de oprire|Dinamica impactului și legătura cu trecerea pe roșu|Vehicule și bunuri avariate',
    'Verifică existența exclusivă a pagubelor materiale. Identifică asigurătorul conform art. 180 alin. (1) din regulament. La victime oprește această încadrare.',{damageOnly:true});
  profile('rut-prioritate','Intersecția și lipsa dirijării|Drumuri și direcțiile ambelor vehicule|Situația concretă în care cel din dreapta a fost împiedicat',
    'Verifică ierarhia drumurilor și excepțiile art. 135 din regulament. La accident numai cu pagube verifică art. 102 alin. (3) lit. g).');
  profile('rut-prioritate-pietoni','Trecere, marcaje și semnal|Poziția pietonului pe sensul vehiculului|Traiectoria și conduita observată',
    'Coroborează cu art. 72 alin. (2). Precizează dacă pietonul traversa regulamentar pe sensul vehiculului. La pagube cauzate verifică art. 102 alin. (3) lit. g).');
  profile('rut-depasire','Vehicul depășit|Indicator, marcaj și poziția manevrei|Traiectorii și probe',
    'Verifică elementele depășirii din art. 45. Distinge circulația mai rapidă pe altă bandă. Dacă manevra a produs pagube schimbă fișa.');
  profile('rut-depasire-pagube','Marcaj și indicator de trecere|Vehicul depășit și dinamica impactului|Pagube materiale și legătura de cauzalitate',
    'Confirmă că depășirea a cauzat numai pagube materiale. Dacă există victime, oprește această încadrare. Identifică asigurătorul și descrie avariile. Pentru această faptă se eliberează dovadă cu drept de circulație 15 zile, art. 190 alin. (1¹) din regulament.',{damageOnly:true});
  profile('rut-alcool-contraventie','Vehicul și împrejurările conducerii|Orele și rezultatele testelor în mg/l|Solicitări, mostre și rezultate relevante|Elementele care exclud infracțiunea',
    'Până la 0,10 mg/l inclusiv se poate solicita retestarea în 15–20 minute. Contează valoarea mai mică. La 0,11–0,40 mg/l inclusiv se pot solicita mostre (art. 88 alin. (5) și (5¹)). Peste 0,40 mg/l sau în cazurile de la art. 38 alin. (3)–(4) verifică recoltarea obligatorie. Nu deduce alcoolemia din sânge din aerul expirat.');
  profile('rut-lipsa-itp','Categorie și număr de înregistrare|Data expirării ITP și sursa verificării|Conducerea pe drumul public',
    'La vehicul înmatriculat verifică suspendarea înmatriculării. Nu aplica simultan cele două fișe ITP aceleiași situații.',{talon:'a'});
  profile('rut-itp-expirat','Număr de înmatriculare|Expirarea ITP și confirmarea suspendării în evidență|Locul și momentul conducerii',
    'Verifică dacă suspendarea mai exista la control, inclusiv o eventuală ITP ulterioară. Distinge înregistrarea de înmatriculare.',{talon:'y'});
  profile('rut-oprire-stationare','Indicator și zonă de acțiune|Poziția și durata imobilizării voluntare|Împrejurări și excepții',
    'Art. 63 alin. (1)–(2) delimitează oprirea de staționare. Peste cinci minute la Oprirea interzisă verifică art. 143 lit. a), distinct de lit. b).');
  profile('rut-stationare','Semnalizarea de interzicere a staționării|Poziția vehiculului și zona de acțiune|Intervalul observării și caracterul voluntar',
    'Documentează depășirea a cinci minute. Exact cinci minute nu constituie staționare. Verifică excepțiile art. 63 alin. (2).');
  profile('rut-pietoni-traversare','Locul și traseul traversării|Amenajarea, semnalizarea și distanța până la trecere|Condițiile de vizibilitate și asigurare',
    'În lipsa locurilor amenajate verifică excepția de la colțul străzii în localitate. Nu cere permis sau date auto pietonului.');
  profile('rut-anvelope-iarna','Categoria autoturismului|Sectorul acoperit cu zăpadă, gheață sau polei|Anvelope, marcaje și roți verificate',
    'Consemnează starea efectivă a drumului, indiferent de lună. Pentru transport greu sau de persoane verifică separat echiparea prevăzută la pct. 28.',{talon:'h¹'});
  profile('rut-folii-geamuri','Persoana care a aplicat tratamentul sau folia|Suprafața vitrată și tipul intervenției|Marcaje, omologare și documentele examinate',
    'Nu atribui automat aplicarea șoferului. Distinge pct. 35 de afișele de la pct. 36. Verifică separat art. 148 pct. 10 din regulament și condițiile reținerii certificatului.',{talon:'l',conditionalTalon:true});
  profile('op-apel-112','Ore și număr de apeluri|Conținut relevant și elementele caracterului abuziv|Datele operatorului și verificarea identității apelantului',
    'Documentează repetarea cu rea intenție fără urgență justificată ori apelul pentru injurii adresate operatorilor. Separă apelarea abuzivă de alertarea falsă și de comunicațiile de la lit. a¹). Mai multe apeluri nu echivalează cu o sancțiune anterioară.');
  profile('op-112-abuziv','Evenimentul semnalat și agenția alertată|Ce a stabilit verificarea|Probe privind caracterul fals și intenția',
    'Documentează intenția de a provoca nejustificat alarmarea sau intervenția agențiilor. Faptul că o urgență nu s-a confirmat nu dovedește singur caracterul fals.');
  profile('isu-fara-autorizatie','Obiectiv, destinație și suprafață|Temeiul încadrării în categoria supusă autorizării|Beneficiarul și dovada funcționării|Verificarea autorizației și a măsurilor de securitate',
    'Distinge lipsa autorizației de lipsa avizului. Pentru excepția de avertisment documentează realizarea integrală și funcționarea măsurilor. Nu presupune că oprirea activității este automată.');
  profile('isu-ardere-miristi','Materiale și suprafață afectată|Persoana care a inițiat arderea|Cum s-a constatat lipsa permisului de lucru cu foc|Măsurile lipsă și riscul de propagare la vecinătăți',
    'Documentează atât lipsa permisului de lucru cu foc, cât și lipsa măsurilor împotriva propagării la vecinătăți. Lit. r) privește arderea, iar lit. s) privește amenajarea locului pentru foc deschis. Identifică separat regimul de mediu aplicabil miriștii ori deșeurilor. Nu cumula automat sancțiuni.');
  profile('l295-pastrare-viza-arma','Permis și drept de deținere|Arme, componente sau muniții înscrise|Loc și condiții de păstrare|Cum era posibil accesul neautorizat',
    'Art. 129 pct. 11 trimite și la art. 26 alin. (2). Fișa privește păstrarea de la alin. (1), distinctă de scoaterea din incintă. Individualizează anularea dreptului.');
  profile('l295-port-pastrare','Permis și drept de port și folosire|Armă sau muniție înscrisă|Împrejurările păstrării și accesul persoanelor neautorizate',
    'Art. 129 pct. 14 include și art. 31 alin. (2)–(3). Pentru locul de păstrare sau portul efectiv selectează alineatul incident. Această fișă privește alin. (1).');
  profile('l295-neletale','Încadrarea armei în categoria D ori E|Domiciliul, reședința sau locul de rezidență|Măsuri lipsă, acces neautorizat sau risc de vătămare accidentală',
    'Verifică anexa legii. Pct. 28 nu figurează în enumerările art. 130 alin. (2) din ediția consultată. Nu prelua automat anularea sau confiscarea de la alte fapte.');

  // Rubrici pentru descriere. Nu modifică limitele sau statutul verificării juridice.
  const prompts = {
    'igpf-zona-frontiera':['Sector și delimitarea fâșiei','Modul de acces','Documente prezentate și verificarea aprobării'],
    'igpf-pescuit-frontiera':['Apă, sector și poziție','Activitatea observată','Regimul sectorului și verificarea avizului'],
    'igpf-refuz-legitimare':['Locul și temeiul controlului de frontieră','Solicitarea adresată','Răspuns și verificări ulterioare'],
    'rut-lipsa-rca':['Vehicul și titularul obligației','Circulația constatată','Data, ora și rezultatul verificării poliței'],
    'op-injurii-scandal':['Caracterul public al locului','Cuvinte sau gesturi concrete','Urmări și persoane prezente'],
    'op-injurii':['Expresii ori acte observate','Publicul prezent și persoana vizată','Efectul produs și probe'],
    'op-liniste-zi':['Sursa zgomotului','Interval și durată','Locuitori afectați și constatarea directă'],
    'op-liniste-noapte':['Imobil și locuințe afectate','Ora și durata zgomotului','Sursă, intensitate și probe'],
    'op-liniste-repetare':['Prima constatare, data, ora și referința','Noua tulburare, locul și ora','Identitatea autorului și intervalul scurs','Locatari afectați și probe'],
    'op-refuz-legitimare':['Motivul solicitării și calitatea agentului','Date cerute și explicații date','Comportamentul concret și identificarea ulterioară'],
    'op-alcool-public':['Locul și regimul autorizării','Băutura și actul de consum observat','Verificarea excepțiilor și probe'],
    'alt-fumat-inchis':['Tipul spațiului și delimitări','Produs și conduita observată','Martori sau alte probe'],
    'l4-stadion-alcool-pirotehnice':['Eveniment, acces și calitate','Semne concrete de ebrietate','Momentul pătrunderii și probe'],
    'l4-stadion-bauturi':['Eveniment și punct de acces','Conținut, recipiente și cantitate','Acțiunea ori tentativa și probele'],
    'oug92-abandonare-deseuri':['Locul și operațiunea efectivă','Tip, volum și proveniență','Impact, caracter repetat și evaluarea penală','Mijloace utilizate și măsuri'],
    'l50-constructii-fara-autorizatie':['Imobil și calitatea persoanei','Lucrări, dimensiuni și stadiu','Perioada executării și verificarea autorizației','Excepții verificate și măsuri']
  };
  ['Ora, perioada și aprobările','Distanța măsurată și numărul nivelurilor','Instalația și distanța măsurată','Obiectiv, distanță și normă tehnică','Zona și riscul documentat','Regim de circulație ori aglomerare observată','Limita pădurii și distanța măsurată'].forEach((detail,i)=>{
    prompts[i?'l126-art34-'+'abcdefg'[i]:'l126-pirotehnice-contr']=['Articol, categorie și marcaje','Utilizator, drept de folosire și loc',detail,'Metoda de constatare și probe'];
  });
  const stayRanges={'igpf-sedere-ilegala':[1,30],'igpf-sedere-31':[31,60],'igpf-sedere-61':[61,null]};
  function withCase(record) {
    const profile=profiles[record.id];
    if(!profile){
      if(record.isGuideNote || record.isCrimeAlert)return record;
      const stay=stayRanges[record.id];
      const facts=record.facts || (stay?['Temei și ultima zi de ședere legală','Data verificării și calculul perioadei','Cereri, prelungiri și excepții verificate']:
        record.volume?['Vehicul, traseu și proveniență','Specie, sortiment și metodă de cubaj','Volum pentru tranșa '+record.volume.join('–')+' m³','Interogare SUMAL, documente și măsuri']:prompts[record.id]);
      if(!facts)return record;
      return {...record,facts,stay,decision:record.legalSummary || record.fieldGuide,
        edition:record.edition || record.reviewNote || 'Verifică forma în vigoare la data faptei și competența agentului.',
        pvDescTemplate:facts.map(f=>f+' — ___').join('. ')+'.'};
    }
    const o={...record,...profile,checked:true};
    o.pvDescTemplate=o.facts.map(key=>key+' — ___').join('. ')+'.';
    o.fieldGuide=o.decision;
    if(o.actId==='oug195'){
      o.edition='OUG 195/2002 · 20.12.2026. Regulamentul HG 1391/2006 · 19.07.2024. Verifică forma aplicabilă la data faptei.';
      o.competenceApply=o.competenceConst='Art. 109 alin. (1) din OUG 195/2002. Verifică atribuțiile polițistului rutier, ale polițistului de frontieră în punctul de trecere ori limitele Legii 155/2010 pentru poliția locală.';
      o.additionalSources=[[regulation,'Regulament · art. 180–181'],['https://ms.politiaromana.ro/ro/stiri-si-media/comunicate/de-la-1-iulie-2026-se-modifica-valoarea-punctului-amenda','Punct-amendă · 01.07.2026']];
      if(o.id==='rut-depasire-pagube'){
        o.additionalSources.unshift([regulation+'#page=55','Regulament · art. 190 alin. (1¹)']);
        o.complementary='Suspendare de bază 90 de zile. Reține permisul conform art. 111 alin. (1) lit. c) din OUG 195/2002. Dovadă cu drept de circulație 15 zile conform art. 190 alin. (1¹) din Regulamentul aprobat prin HG 1391/2006, introdus prin HG 130/2023, art. I pct. 9.';
      }else if(o.suspensionDays && !o.withoutDriving){
        o.complementary='Suspendare de bază '+o.suspensionDays+' de zile. Reține permisul. Art. 111 alin. (1) lit. c) și alin. (5) prevăd dovadă cu drept de circulație pentru 15 zile.';
      }
      if(o.damageOnly || o.id==='rut-alcool-contraventie'){
        o.testNotice='Art. 106¹ alin. (1) lit. '+(o.damageOnly?'b':'a')+') și alin. (3). Test obligatoriu până la expirarea suspendării. Neprezentarea sau nepromovarea în termen prelungește perioada cu 30 de zile.';
        o.fieldGuide+=' '+o.testNotice;
        o.additionalSources.push(['https://vs.politiaromana.ro/ro/stiri/important-01-07-2026-test-verificare-a-cunoasterii-regulilor-de-circulatie','IPJ Vaslui · test obligatoriu']);
      }
      if(o.talon){
        o.certificate=!o.conditionalTalon;
        o.retainsDoc='Certificat de înmatriculare sau de înregistrare, după caz.';
        o.complementary=(o.conditionalTalon?'Verifică îndeplinirea condițiilor de reținere a certificatului':'Reținerea certificatului')+' conform art. 112 alin. (1) lit. '+o.talon+') și alin. (2). Dovadă '+(o.talon==='h¹'?'fără drept de circulație.':'cu drept de circulație 15 zile.')+' Verifică separat orice interdicție de circulație. Litera nu apare în lista de la alin. (3) privind retragerea plăcuțelor.';
      }
    }else if(o.actId==='l295'){
      o.edition='Legea 295/2004 · forma din 27.03.2026. Art. 129–132.';
      o.competenceApply=o.competenceConst='Art. 131 · lucrători MAI anume desemnați.';
      o.decision+=' Art. 132 din 27.03.2026. În 15 zile de la înmânare sau comunicare se poate achita jumătate din amenda aplicată. Pentru date anterioare verifică forma aplicabilă.';
      o.fieldGuide=o.decision;
    }else if(o.actId==='oug34'){
      o.edition='OUG 34/2008 · forma din 26.05.2023. Art. 3 alin. (1) și art. 32 alin. (1), (2), (5) și (6).';
      o.competenceApply=o.competenceConst='Art. 32 alin. (2) · persoane MAI împuternicite expres, pe baza datelor primite de la administratorul SNUAU.';
      o.facts=[...o.facts,'Referința datelor primite de la administratorul SNUAU'];
      o.pvDescTemplate=o.facts.map(key=>key+' — ___').join('. ')+'.';
      o.decision+=' '+o.competenceConst+' '+o.paymentRule;
      o.fieldGuide=o.decision;
      o.legalSummary=o.title+'. Verifică dacă există o sancțiune anterioară pentru aceeași contravenție în intervalul legal de un an.';
      o.complementary='Alternativa activității în folosul comunității se verifică separat. Agentul nu o aplică în locul instanței.';
    }else if(o.id==='isu-fara-autorizatie'){
      o.edition='Legea 307/2006 · 08.05.2026 și informarea ISU Vrancea. Verifică data intrării în vigoare și modificările ulterioare.';
      o.evidenceUrl='https://isuvn.igsu.ro/comunicate-de-presa/noi-obligatii-privind-securitatea-la-incendiu.-isu-vrancea-informeaza-populatia-autoritatile-locale-si-operatorii-economici-asupra-modificarilor-legislative-recente-762';
      o.fieldGuide+=' Art. 47 alin. (6)–(8). Pentru această fișă nu calcula plata la jumătate.';
    }else{
      o.edition='HG 537/2007 · art. 1 pct. 3 lit. r), art. 2 și 3. ISU Suceava și extrasul publicat de Primăria Sinaia.';
      o.fieldGuide=o.decision+=' Art. 2 alin. (2) se citește cu art. 25 alin. (1) din Legea 203/2018 și art. 28 alin. (1) OG 2/2001. Termenul vechi de 48 de ore a fost abrogat. Plata redusă este jumătate din minim în 15 zile de la înmânare sau comunicare.';
      o.additionalSources=[
        ['https://www.primaria-sinaia.ro/wp-content/uploads/2019/04/HCL.-nr.-37_2019.pdf#page=12','HG 537 · art. 2 și 3, extras istoric'],
        ['https://legislatie.just.ro/Public/DetaliiDocumentAfis/248127','Legea 203/2018 · art. 25'],
        ['https://legislatie.just.ro/Public/DetaliiDocumentAfis/307794','OG 2/2001 · art. 28']
      ];
    }
    return o;
  }

  function repeated112(o){
    const abuse=o.id==='op-apel-112';
    const facts=[...o.facts,'Actul anterior, data aplicării sancțiunii și verificarea intervalului de un an'];
    return {...o,id:o.id+'-repetare',base112:o.id,title:o.title+' · repetare în interval de un an',
      facts,pvDescTemplate:facts.map(f=>f+' — ___').join('. ')+'.',
      minLei:abuse?2000:4000,maxLei:abuse?4000:8000,sancArt:o.sancArt+' teza a II-a',
      decision:'Verifică identitatea persoanei și data aplicării sancțiunii anterioare. '+o.decision,
      fieldGuide:'Verifică data aplicării sancțiunii anterioare pentru aceeași contravenție. '+o.fieldGuide};
  }

  const fishingText='https://www.senat.ro/legis/PDF/2022/22L276FP.pdf';
  const fishingAuthority='Art. 58 alin. (1) · ofițeri și agenți din Poliția Română și PFR, ofițeri și subofițeri din Jandarmerie, personal de inspecție și control ANPA, comisari GNM, inspectori și agenți ARBDD în zonele administrate și personalul beneficiarilor în condițiile art. 29 alin. (6)–(7).';
  const catchRule='Art. 59 alin. (2)–(3) · confiscă peștele, icrele, celelalte viețuitoare și produsele acvatice rezultate din faptă. Individualizează bunurile, consemnează cantitatea, destinația și valorificarea legală. Alin. (1) privește bunurile folosite la infracțiuni.';
  for(const [letter,title,check,details] of [
    ['a','Pescuit recreativ fără permis sau fără dovada legalității','Verifică atât existența permisului cât și posibilitatea prezentării dovezii pe hârtie sau electronic. Distinge lipsa dovezii de refuz.','Permis, elemente de identificare și verificarea în evidențe'],
    ['b','Încălcarea condițiilor din permisul de pescuit recreativ','Identifică permisul și reproduce condiția efectiv încălcată. Compară cu activitatea observată și verifică încadrarea specială.','Condiție din permis și abatere concretă'],
    ['c','Refuz de prezentare a permisului, licenței sau autorizației de pescuit','Precizează calitatea persoanei împuternicite, solicitarea și răspunsul. Nu deduce refuzul exclusiv din absența documentului.','Solicitant, document, oră și conduita observată'],
    ['d','Pescuit recreativ peste cota zilnică de pește sau păstrăv','Peste 10 păstrăvi de persoană pe zi în ape de munte cu salmonide. Peste 5 kg de persoană pe zi în zona colinară și de șes, Dunăre, brațe, Deltă și ape maritime, exceptând captura unui singur exemplar de peste 5 kg.','Specii, număr, greutăți pe persoană și zi, excepție verificată'],
    ['e','Pescuit recreativ cu prea multe undițe sau lansete','Verifică art. 30 alin. (1) lit. b) și art. 51 lit. e). Pentru zona colinară, șes, Dunăre și brațe verifică pragurile de 3 undițe și/sau 4 lansete și configurația cârligelor. Nu extinde automat lit. e) la alte ape.','Undițe și lansete folosite, număr de cârlige pe fiecare']
  ]){
    const art='art. 51 lit. '+letter+')';
    EXTRA_OFFENSES.push({id:'pescuit-51-'+letter,cat:'silvic',actId:'l176',branch:['igpf','op','igjr','rutiera'],defaultModel:'op',
      law:'Legea 176/2024',lawUrl:ACTS.find(a=>a.id==='l176').url,prevArt:art,sancArt:'art. 51 partea introductivă și lit. '+letter+')',
      title,classification:'Contravenție',competenceConst:fishingAuthority,competenceApply:fishingAuthority,
      minLei:1000,maxLei:1500,halfIn15Days:true,minorRule:'14–18 ani · limite reduse la jumătate, 500–750 lei.',
      legalSummary:check,fieldGuide:check,complementary:catchRule,retainsDoc:'Art. 51 nu prevede reținerea permisului sau suspendarea acestuia.',
      facts:['Apă, sector, localizare și regim',details,'Captură rezultată, probe, măsuri și documente de predare'],
      source:'Legea 176/2024 · art. 51, 58 și 59',edition:'Text parlamentar · M.Of. 517/2024. Verifică forma aplicabilă la data faptei.',
      additionalSources:[['lege-176-2024.pdf#page=25','PDF offline · forma adoptată, art. 51'],['lege-176-2024.pdf#page=33','PDF offline · competențe și confiscare'],[fishingText+'#page=25','Senat · art. 51'],[fishingText+'#page=33','Senat · art. 58–59']],
      keywords:letter==='e'?'undite bete de pescuit lansete carlige':letter==='a'?'permis pescuit pescar fara acte':'pescuit recreativ'});
  }

  function getAllOffenses() {
    var base = (typeof window !== 'undefined' && window.OperativeData && window.OperativeData.OFFENSES)
      ? window.OperativeData.OFFENSES
      : [];
    var seen = {};
    var out = [];
    base.forEach(function (o) {
      if (!seen[o.id]) { seen[o.id] = 1; out.push(enrichExistingOffense(o)); }
    });
    EXTRA_OFFENSES.forEach(function (o) {
      if (!seen[o.id]) { seen[o.id] = 1; out.push(o); }
    });
    return out.flatMap(function (o) {
      var url = o.id === 'isu-ardere-miristi' ? 'https://sv.prefectura.mai.gov.ro/wp-content/uploads/sites/26/2026/05/II.1-a-ISU-Incendii-de-vegetatie_redacted.pdf#page=10' : o.evidenceUrl || evidence[o.actId];
      const item=withCase(url ? Object.assign({},o,{evidenceUrl:url}) : o);
      return ['op-112-abuziv','op-apel-112'].includes(o.id)?[item,repeated112(item)]:[item];
    }).map(reviewedCase);
  }

  const caseChecks = {
    "igpf-zona-frontiera": "Identifică fâșia și verifică distinct documentul de identitate și aprobarea șefului structurii locale PFR. Art. 77 cere verificarea competenței.",
    "igpf-pescuit-frontiera": "Localizează sectorul de pescuit și precizează dacă locul era interzis sau lipsea avizul serviciului teritorial ori al Gărzii de Coastă.",
    "igpf-refuz-legitimare": "Descrie cererea polițistului de frontieră sau a polițistului, locul controlului și răspunsul persoanei. Delimitează refuzul de lipsa documentului.",
    "igpf-sedere-ilegala": "Reconstituie ultima zi legală potrivit art. 11, inclusiv prelungirile. Atașează calculul pentru 1–30 de zile și verifică împuternicirea din art. 136.",
    "igpf-sedere-31": "Notează data expirării și sursa evidenței intrărilor. Justifică cele 31–60 de zile după verificarea eventualelor prelungiri.",
    "igpf-sedere-61": "Documentează depășirea a 60 de zile, titlul de ședere și verificarea prelungirilor sau a altui drept valabil.",
    "igpf-trecere-frauduloasa-alert": "Distinge intrarea de ieșire și tentativa de consumare. Verifică art. 262 alin. (2)–(4), inclusiv excepția victimei traficului.",
    "rut-centura": "Identifică șoferul, locul echipat cu centură și deplasarea. Verifică excepțiile din art. 97 alin. (4) din regulament.",
    "rut-centura-pasager": "Identifică pasagerul și locul ocupat. Verifică vârsta și regimul copiilor. Nu înscrie puncte de penalizare pentru pasager.",
    "rut-telefon": "Descrie utilizarea telefonului în mers și lipsa sistemului mâini libere. Verifică dacă a existat simultan altă abatere.",
    "rut-telefon-simultan": "Identifică separat a doua regulă încălcată și proba simultaneității. Evită dublarea folosirii telefonului cu varianta simplă.",
    "rut-viteza-10-20": "Consemnează limita pe sector pentru categoria vehiculului, măsurarea și diferența de 10–20 km/h. Verifică cele două puncte de penalizare.",
    "rut-viteza-21-30": "Atașează referința măsurării și limita semnalizată. Pentru 21–30 km/h verifică trei puncte de penalizare.",
    "rut-viteza-31-40": "Documentează sectorul și identificarea aparatului. La 31–40 km/h verifică patru puncte de penalizare.",
    "rut-viteza-41-50": "Verifică limita aplicabilă și dovada metrologică. Diferența exactă de 50 km/h rămâne la șase puncte de penalizare.",
    "rut-viteza-peste-50": "La 51–70 km/h verifică suspendarea de 90 de zile și dovada cu drept de circulație 15 zile.",
    "rut-viteza-peste-70": "Peste 70 km/h consemnează suspendarea de 120 de zile și dovada fără drept de circulație, art. 111 alin. (3).",
    "rut-rosu": "Precizează raportul dintre momentul trecerii de marcaj și semnalul roșu. Dacă s-au produs pagube, verifică varianta agravată.",
    "rut-rosu-pagube": "Leagă trecerea pe roșu de avarii, identifică bunurile și asigurătorul. În caz de victime oprește încadrarea simplificată.",
    "rut-prioritate": "Schițează intersecția nedirijată, direcțiile și manevra impusă vehiculului venit din dreapta. Verifică excepțiile de prioritate.",
    "rut-prioritate-pietoni": "Notează sensul șoferului, poziția pietonului angajat regulamentar și marcajul sau semnalul aplicabil.",
    "rut-depasire": "Localizează depășirea pe trecerea semnalizată și identifică vehiculul depășit. Verifică existența unui accident.",
    "rut-depasire-pagube": "Descrie cum depășirea pe trecere a produs exclusiv pagube materiale. Verifică suspendarea de 90 de zile și dovada de 15 zile.",
    "rut-alcool-contraventie": "Notează valoarea în mg/l, ora, aparatul și eventualele probe biologice. Exclude penalul și verifică majorarea din art. 103 alin. (9) la pagube.",
    "rut-lipsa-itp": "Confirmă că vehiculul este înregistrat și documentează ITP. Identifică certificatul reținut și termenul dovezii.",
    "rut-itp-expirat": "Pentru vehiculul înmatriculat consemnează suspendarea înmatriculării și verificarea în registru la momentul conducerii.",
    "rut-oprire-stationare": "Precizează indicatorul, zona sa de acțiune și durata imobilizării voluntare de cel mult cinci minute. Verifică excepțiile art. 63.",
    "rut-stationare": "Probează intervalul de peste cinci minute și semnalizarea interzicerii staționării. Evită cumulul pentru aceeași imobilizare.",
    "rut-pietoni-traversare": "Descrie traseul pietonului, trecerea disponibilă, semaforul și, după caz, posibilitatea traversării pe la colțul străzii.",
    "rut-anvelope-iarna": "Documentează acoperirea carosabilului cu zăpadă, gheață sau polei. Identifică axele, categoria și echiparea necesară.",
    "rut-folii-geamuri": "Identifică persoana care a aplicat foliile, geamul, marcajul și omologarea. Simpla conducere nu dovedește aplicarea.",
    "rut-lipsa-rca": "Probează circulația pe drum public, persoana obligată și verificarea RCA. Poliția rutieră verifică separat art. 76 și 112 din OUG 195.",
    "op-injurii-scandal": "Redă gesturile ori cuvintele, publicul și aptitudinea de a afecta ordinea sau demnitatea. Verifică instituția și eventuala repetare.",
    "op-liniste-noapte": "Notează ora în intervalul 22–08 sau 13–14, locuințele afectate și sursa zgomotului. Pentru repetare în 72 de ore folosește fișa distinctă.",
    "op-liniste-repetare": "Compară ora primei constatări cu momentul repetării. Pentru local public verifică art. 3 alin. (4) și (6) privind propunerea suspendării.",
    "op-alcool-public": "Identifică locul enumerat la pct. 23 și consumul observat. Verifică delimitarea spațiului autorizat și excepțiile pentru alimentație publică și turism.",
    "op-refuz-legitimare": "Precizează solicitarea justificată în serviciu, datele refuzate sau invitația la sediul poliției și răspunsul. Lipsa actului singură nu dovedește refuzul.",
    "op-apel-112": "Solicită informațiile administratorului 112. Descrie apelurile repetate cu rea-credință sau injuriile și verifică împuternicirea MAI.",
    "op-apel-112-repetare": "Identifică sancțiunea anterioară și calculează anul de la aplicarea ei. Atașează evidența noilor apeluri abuzive.",
    "igjr-stadion-pirotehnice": "Identifică produsul, participantul și eventualul spectacol autorizat. Verifică separat art. 20 lit. i) și regimul penal al produsului.",
    "isu-fara-autorizatie": "Stabilește obligația de autorizare, punerea în funcțiune și responsabilul. Verifică art. 47 alin. (6)–(8) înaintea avertismentului. Fără plată redusă.",
    "isu-cai-evacuare": "Fotografiază calea de evacuare, obstacolul și efectul asupra folosirii ei. Identifică responsabilul pentru menținerea liberă.",
    "isu-ardere-miristi": "Documentează cumulativ lipsa permisului de lucru cu foc și lipsa măsurilor de limitare a propagării. Verifică și regimul de mediu.",
    "spec-drone": "Identifică operatorul, solicitantul competent, zona indicată, posibilitatea conformării și refuzul. Consemnează solicitarea de verificare a documentelor de certificare ale operatorului și aeronavei.",
    "spec-droguri-alert": "Conservă probele și solicită identificarea substanței. Distinge operațiunile din art. 2 de consumul propriu din art. 4.",
    "spec-arme-alert": "Verifică natura obiectului, dreptul de deținere și locul portului înainte de delimitarea art. 342 de art. 372.",
    "anp-obiecte-interzise": "Identifică obiectul, autorul și modalitatea introducerii. Exclude mai întâi art. 185 și verifică cine poate aplica art. 186.",
    "og2-art17": "Controlează datele agentului și contravenientului, CNP când există, fapta, data comiterii și semnătura agentului. Verifică distinct cerințele art. 16.",
    "og2-art19": "Distinge absența, refuzul și imposibilitatea semnării. Verifică martorul, motivul lipsei ori înregistrarea instituției în cazurile admise.",
    "og2-art11-28": "Stabilește vârsta la data faptei și excepțiile la plata redusă. Sub 16 ani este exclusă activitatea în folosul comunității. Verifică instanța conform art. 32 alin. (1).",
    "op-injurii": "Descrie expresiile și împrejurările publice. Identifică instituția, persoana vizată și orice primă constatare în ultimele 72 de ore.",
    "op-112-abuziv": "Descrie scopul de a provoca nejustificat alarmarea sau intervenția agențiilor. Consemnează ce s-a transmis și dacă a avut loc o intervenție. Neconfirmarea urgenței nu dovedește singură intenția.",
    "op-112-abuziv-repetare": "Corelează noua alertare falsă cu actul anterior și data aplicării sancțiunii. Verifică intervalul de un an.",
    "op-liniste-zi": "Probează tulburarea fără drept prin zgomote, strigăte ori larmă. Pct. 25 nu fixează ore. Verifică separat pct. 26 și repetarea.",
    "rut-trotineta-bici": "Identifică vehiculul și regula concretă din regulament. Exclude ipotezele speciale ale art. 101 alin. (1) pct. 8.",
    "igpf-minor-iesire": "Verifică vârsta, destinația, însoțitorul și documentele. Controlează separat cazul minorului de cel puțin 16 ani neînsoțit și excepțiile.",
    "alt-caini-botnita": "Consemnează categoria câinelui, locul, persoana care îl conduce și măsurile lipsă potrivit alineatului ales din art. 6.",
    "alt-fumat-inchis": "Pentru spațiul public închis, descrie accesul public ori folosirea colectivă, acoperișul, plafonul sau tavanul și cel puțin doi pereți, inclusiv temporari (art. 2 lit. m). Identifică persoana fizică și fumatul observat. Pentru locul de joacă interdicția nu depinde de închidere.",
    "alt-ci-expirat": "Înscrie data expirării, termenul de solicitare și dovada depunerii cererii. Verifică valabilitatea legală la data controlului.",
    "cp-ultraj": "Probează legătura cu atribuțiile de serviciu și calitatea victimei. Pentru polițist local verifică art. 257 alin. (4) și HP 19/2020.",
    "cp-port-arma-alba": "Identifică obiectul, locul enumerat și conduita de port sau folosire. Separă alineatele (1), (2) și (3).",
    "cp-refuz-recoltare": "Documentează persoana, solicitarea de prelevare și refuzul ori sustragerea. Refuzul etilotestului singur nu stabilește art. 337.",
    "l126-pirotehnice-contr": "Notează ora folosirii între 00 și 06, categoria și derogarea aplicabilă. Exclude F1 conform art. 34 alin. (5).",
    "l126-art34-b": "Măsoară distanța față de locuințe și documentează regimul de înălțime pentru pragul aplicabil. Verifică excepția F1.",
    "l126-art34-c": "Identifică instalația și măsoară distanța. Verifică înjumătățirea distanței pentru jocuri F2 sau T1 și excepția F1.",
    "l126-art34-d": "Documentează obiectivul cu pericol de incendiu ori explozie și limita stabilită tehnic. Identifică produsul și exclude F1.",
    "l126-art34-e": "Atașează identificarea zonei de risc și dovada folosirii. Verifică tipul riscului și excepția F1.",
    "l126-art34-f": "Localizează folosirea pe drumul deschis, aleea pietonală sau în aglomerarea în aer liber. Verifică excepția F1.",
    "l126-art34-g": "Măsoară distanța până la pădure. Verifică regimul jocurilor F2 sau T1 și excepția F1.",
    "l126-explozivi-infractiune": "Identifică produsul, operațiunea și dreptul titularului. Verifică art. 37 și excepțiile sale înaintea oricărui PV.",
    "silv-transport-fara-aviz": "Măsoară 0,1–1 m³ și verifică avizul în SUMAL. Distinge transportatorul profesionist de conducător conform alin. (10) și verifică istoricul penal relevant.",
    "silv-transport-fara-aviz-2": "Documentează 1,01–3 m³, verificarea avizului și confiscarea. Verifică transporturile în decurs de un an conform art. 151 Cod silvic.",
    "silv-transport-fara-aviz-3": "Documentează 3,01–5 m³, titularul obligației și confiscarea. Verifică volumele cumulate potrivit art. 151 alin. (4) raportat la alin. (2) lit. a) din Codul silvic.",
    "silv-taiere-fara-drept": "Identifică terenul, specia, cioatele și prejudiciul. Verifică regimul penal al tăierii înainte de folosirea procedurii contravenționale.",
    "silv-depozitare-fara-provenienta": "Compară stocul fizic și cel scriptic și documentele de proveniență. Pentru primirea sau depozitarea excedentului peste toleranțe, verifică înregistrarea notificării scrise la garda forestieră în 24 de ore de la primire, depozitarea separată și predarea lunară conform art. 19¹ alin. (1)–(3).",
    "l295-pastrare-viza-arma": "Verifică dreptul de deținere, locul autorizat și modul de păstrare. Documentează anularea potrivit art. 130 alin. (2) lit. b).",
    "l295-port-pastrare": "Confruntă permisul cu dreptul de port și folosire și locul păstrării. Verifică anularea conform art. 130 alin. (2) lit. b).",
    "l295-neletale": "Confirmă încadrarea în D sau E și descrie accesul altor persoane ori riscul creat prin păstrare.",
    "cp-art342-arme": "Identifică arma, operațiunea, titularul și dreptul la data faptei. La permis expirat verifică termenul de depunere.",
    "l217-opp-ghid": "Documentează riscul iminent și măsurile individualizate. Urmărește comunicarea, ora emiterii și transmiterea către parchet.",
    "l217-incalcare-opp": "Atașează ordinul, dovada luării la cunoștință și intervalul de valabilitate. Identifică precis obligația încălcată.",
    "l4-stadion-alcool-pirotehnice": "Descrie semnele vizibile de ebrietate și pătrunderea în arenă. Consemnează interdicția de șase luni și competența din art. 28.",
    "l4-stadion-bauturi": "Identifică băutura, inclusiv nealcoolică, și stadiul introducerii în arenă. Verifică interdicția de șase luni.",
    "oug92-abandonare-deseuri": "Identifică deșeurile, cantitatea, locul, mijlocul folosit și titularul. Verifică confiscarea din art. 64 și pragul penal din art. 66.",
    "l50-constructii-fara-autorizatie": "Identifică lucrările, necesitatea autorizației și responsabilul. Consemnează oprirea, circuitul din art. 27 alin. (5) și excluderea plății reduse.",
    "rut-viteza-10-30": "Scade limita aplicabilă din viteza măsurată. Selectează fișa de 10–20 sau 21–30 km/h înainte de calcul."
  };

  const crossChecks = {
    'igpf-trecere-frauduloasa-alert': [["https://anes.gov.ro/wp-content/uploads/2023/10/L-286-2009.pdf#page=101","ANES · Codul penal, ediție istorică · art. 262"]],
    'cp-ultraj': [["https://anes.gov.ro/wp-content/uploads/2023/10/L-286-2009.pdf#page=99","ANES · Codul penal, ediție istorică · art. 257 alin. (1)–(3)"],["https://www.senat.ro/legis/PDF/2023/23L139LP.PDF?nocache=true#page=3","Senat · text trimis la promulgare, pct. 8 · art. 257 alin. (4)"]],
    'cp-port-arma-alba': [["https://anes.gov.ro/wp-content/uploads/2023/10/L-286-2009.pdf#page=136","ANES · Codul penal, ediție istorică · art. 372"]],
    'cp-refuz-recoltare': [["https://anes.gov.ro/wp-content/uploads/2023/10/L-286-2009.pdf#page=125","ANES · Codul penal, ediție istorică · art. 337"]],
    'cp-art342-arme': [["https://anes.gov.ro/wp-content/uploads/2023/10/L-286-2009.pdf#page=128","ANES · Codul penal, ediție istorică · art. 342"]],
    'rut-lipsa-rca': [["https://www.senat.ro/legis/PDF/2024/24L001FP.PDF?nocache=true#page=1","Senat · Legea 181/2025 · art. 3 și modificarea art. 37 alin. (9), pct. 18"],["https://bpr.politiaromana.ro/files/pages_files/1796201178-68643165bf569124.pdf#page=50","Brigada Rutieră · OUG 195/2002 · art. 76 și 112"]],
    'op-liniste-noapte': [["https://www.senat.ro/legis/PDF/2024/24L085FP.pdf?nocache=true#page=2","Senat · Legea 92/2026 · art. 3 alin. (1) lit. c¹) și art. 5 lit. a)–b)"]],
    'op-liniste-repetare': [["https://www.senat.ro/legis/PDF/2024/24L085FP.pdf?nocache=true#page=2","Senat · Legea 92/2026 · art. 3 alin. (1) lit. c¹) și art. 5 lit. a)–b)"]],
    'op-liniste-zi': [["https://www.senat.ro/legis/PDF/2024/24L085FP.pdf?nocache=true#page=2","Senat · Legea 92/2026 · art. 3 alin. (1) lit. c¹) și art. 5 lit. a)–b)"]],
    'op-alcool-public': [["https://politialocalabrasov.ro/presa/Comunicat-de-presa-20201027.pdf","Poliția Locală Brașov · exemplu de aplicare, 2020"]],
    'igjr-stadion-pirotehnice': [["https://www.senat.ro/legis/PDF/2025/25L294FP.PDF?nocache=true#page=5","Senat · Legea 154/2026 · spectacole și acces"],["https://www.senat.ro/legis/PDF/2025/25L294FP.PDF?nocache=true#page=7","Senat · Legea 154/2026 · interdicție și plângere, art. 47"],["https://www.senat.ro/legis/PDF/2007/07L340FP.PDF?nocache=true#page=19","Senat · text inițial · art. 22 lit. c)–d)"]],
    'l4-stadion-alcool-pirotehnice': [["https://www.senat.ro/legis/PDF/2025/25L294FP.PDF?nocache=true#page=5","Senat · Legea 154/2026 · spectacole și acces"],["https://www.senat.ro/legis/PDF/2025/25L294FP.PDF?nocache=true#page=7","Senat · Legea 154/2026 · interdicție și plângere, art. 47"],["https://www.senat.ro/legis/PDF/2007/07L340FP.PDF?nocache=true#page=19","Senat · text inițial · art. 22 lit. c)–d)"]],
    'l4-stadion-bauturi': [["https://www.senat.ro/legis/PDF/2025/25L294FP.PDF?nocache=true#page=5","Senat · Legea 154/2026 · spectacole și acces"],["https://www.senat.ro/legis/PDF/2025/25L294FP.PDF?nocache=true#page=7","Senat · Legea 154/2026 · interdicție și plângere, art. 47"],["https://www.senat.ro/legis/PDF/2007/07L340FP.PDF?nocache=true#page=19","Senat · text inițial · art. 22 lit. c)–d)"]],
    'spec-droguri-alert': [["https://www.just.ro/wp-content/uploads/2023/10/15.-Traficul-si-consumul-ilicit-de-droguri.pdf#page=3","Ministerul Justiției · trafic și consum propriu, art. 2 și 4"],["https://www.senat.ro/legis/PDF/2019/19L372PX.PDF?nocache=true#page=2","Senat · reexaminare, art. 2"]],
    'anp-obiecte-interzise': [["https://sb.politiaromana.ro/files/pages_files/Declaratie_pe_proprie_raspundere.pdf","IPJ Sibiu · extras art. 185–186"]],
    'og2-art17': [["https://www.senat.ro/legis/PDF/2015/15L279FP.PDF?nocache=true#page=9","Senat · Legea 203/2018, art. 20 pct. 5 · nulitate"]],
    'og2-art19': [["https://www.senat.ro/legis/PDF/2001/01L289OG.PDF?nocache=true#page=7","Senat · OG 2/2001 inițială, art. 19 alin. (1)–(3)"],["https://www.senat.ro/legis/PDF/2024/24L384OG.pdf?nocache=true#page=32","Senat · OUG 84/2024, art. II pct. 1–2 · semnare și comunicare"]],
    'og2-art11-28': [["https://www.senat.ro/legis/PDF/2001/01L289OG.PDF?nocache=true#page=4","Senat · OG 2/2001 inițială, art. 11 · termenul istoric de plată nu se aplică"],["https://www.senat.ro/legis/PDF/2015/15L279FP.PDF?nocache=true#page=10","Senat · Legea 203/2018, art. 20 pct. 10 și art. 25 · plată"]],
    'rut-trotineta-bici': [["https://bpr.politiaromana.ro/files/pages_files/1796201178-68643165bf569124.pdf#page=41","Brigada Rutieră · OUG 195/2002 · art. 100 și 101"]],
    'rut-viteza-10-30': [["https://bpr.politiaromana.ro/files/pages_files/1796201178-68643165bf569124.pdf#page=50","Brigada Rutieră · OUG 195/2002 · art. 99, 100 și 108"],["https://bpr.politiaromana.ro/files/pages_files/REGULAMENTUL_de_aplicare_a_OUG_195.pdf","Brigada Rutieră · regulament, art. 121 alin. (1), ediție istorică"]],
    'alt-fumat-inchis': [["https://www.primariadeva.ro/fisiere/module_fisiere/141/3.%20Legea%20349%202002.pdf#page=9","Primăria Deva · ediție istorică, art. 3 alin. (1) și art. 10 alin. (1) lit. a)"]],
    'l126-explozivi-infractiune': [["https://politiaromana.ro/ro/prevenire/sarbatori-in-siguranta/elemente-legislative-privind-regimul-articolelor-pirotehnice","Poliția Română · art. 37 alin. (1)–(2)"]],
    'silv-transport-fara-aviz': [["https://www.senat.ro/legis/PDF/2024/24L164FP.pdf?nocache=true#page=107","Senat · modificarea art. 19 alin. (2) lit. a) pct. 1–3"],["https://www.senat.ro/legis/PDF/2024/24L164FP.pdf?nocache=true#page=93","Senat · Codul silvic, art. 151"]],
    'silv-transport-fara-aviz-2': [["https://www.senat.ro/legis/PDF/2024/24L164FP.pdf?nocache=true#page=107","Senat · modificarea art. 19 alin. (2) lit. a) pct. 1–3"],["https://www.senat.ro/legis/PDF/2024/24L164FP.pdf?nocache=true#page=93","Senat · Codul silvic, art. 151"]],
    'silv-transport-fara-aviz-3': [["https://www.senat.ro/legis/PDF/2024/24L164FP.pdf?nocache=true#page=107","Senat · modificarea art. 19 alin. (2) lit. a) pct. 1–3"],["https://www.senat.ro/legis/PDF/2024/24L164FP.pdf?nocache=true#page=93","Senat · Codul silvic, art. 151"]],
    'silv-depozitare-fara-provenienta': [["https://www.senat.ro/legis/PDF/2024/24L164FP.pdf?nocache=true#page=93","Senat · Codul silvic, art. 151"],["https://www.senat.ro/legis/PDF/2021/21L424OG.PDF?nocache=true#page=15","Senat · art. 19 alin. (1) · doar depozitarea"]],
    'oug92-abandonare-deseuri': [["https://www.senat.ro/legis/PDF/2021/21L313LP.PDF?nocache=true#page=10","Senat · text trimis la promulgare, pct. 27 · art. 62"],["https://doc.pmb.ro/monitorul_oficial/2025/05/CLS_6/HCLS6_83.pdf#page=60","PMB · extras privind gestionarea deșeurilor"]],
    'l50-constructii-fara-autorizatie': [["https://www.primariadeva.ro/fisiere/module_fisiere/141/8.%20Legea%2050%201991.pdf#page=43","Primăria Deva · art. 26, ediția 2018"]]
  };
  function reviewedCase(item) {
    const o={...item,reviewFlow:caseChecks[item.id]||item.fieldGuide};
    const sources={
      oug105:['https://www.politiadefrontiera.ro/files/docu/1475062662353-oug105.pdf#page=14','Poliția de Frontieră · art. 75–77, ediție istorică'],
      oug194:['https://igi.mai.gov.ro/wp-content/uploads/2026/04/ORDONANTA-DE-URGENTA-nr.-194-din-12-decembrie-2002.pdf#page=111','IGI · art. 135–137, aprilie 2026'],
      l295:['https://politiaromana.ro/files/pages_files/LEGEA_295_din_2004_actualizata.pdf#page=55','Poliția Română · art. 129–130, ediție istorică, fără actualizarea plății din 2026'],
      l126:['https://ag.politiaromana.ro/ro/stiri-si-media/comunicate/comunicat-conferinta-de-presa-privind-noutati-legislative-referitoare-la-utilizarea-articolelor-pirotehnice-09-decembrie-2025','IPJ Argeș · utilizarea articolelor pirotehnice, 2025']
    };
    if(['op-injurii','op-injurii-scandal','op-refuz-legitimare'].includes(o.id))
      sources.l61=['https://politiaromana.ro/files/pages_files/legea_192__2019.pdf#page=1','Legea 192/2019 · numai textul pct. 1 și 31, sancțiuni istorice'];
    if(sources[o.actId] && !o.isCrimeAlert)o.additionalSources=[...(o.additionalSources||[]),sources[o.actId]];
    if(o.actId==='oug34'){
      const abuse=(o.base112||o.id)==='op-apel-112';
      const hours=abuse?(o.base112?'200–400':'100–200'):(o.base112?'400–800':'200–400');
      o.reviewFlow+=' Art. 32 alin. (2) · verifică împuternicirea MAI și datele administratorului SNUAU. Alternativa de '+hours+' ore în folosul comunității ține de instanță. Verifică vârsta și regimul special al minorilor.';
    }
    if(o.actId==='l126' && !o.isCrimeAlert){
      o.pyro=true;
      o.reviewFlow+=' Art. 34 alin. (5) exclude F1 din alin. (2). Pentru folosirea fără drept a celorlalte categorii verifică mai întâi art. 37 alin. (2).';
    }
    if(o.defaultModel==='rutiera') o.additionalSources=[...(o.additionalSources||[]),['https://legislatie.just.ro/Public/DetaliiDocument/285008','Regulamentul de aplicare HG 1391/2006']];
    if(o.actId==='oug105'){
      o.competenceConst=o.competenceApply='Art. 77 alin. (1) · după caz, personalul PFR, al Poliției Române sau împuterniciții autorităților administrației publice locale.';
      o.fieldGuide=o.competenceConst;
    }
    if(o.id==='igpf-pescuit-frontiera'){
      o.additionalSources=[...(o.additionalSources||[]),['lege-176-2024.pdf#page=33','PDF offline · Legea 176/2024, art. 58–59'],[fishingText+'#page=33','Legea 176/2024 · art. 58–59']];
      o.reviewFlow+=' Verifică separat regimul piscicol al apei și permisul. Art. 59 din Legea 176/2024 nu se aplică automat unei abateri de frontieră.';
    }
    if(o.id==='spec-drone'){
      o.competenceConst='Art. 128 alin. (1) lit. e) pentru art. 126 lit. g). Verifică desemnarea AACR sau calitatea de polițist, jandarm, polițist de frontieră în zona specifică ori polițist local.';
      o.competenceApply='Verifică aceeași competență și aplicarea OG 2/2001 potrivit art. 128 alin. (2).';
      o.additionalSources=[['https://www.mai.gov.ro/wp-content/uploads/2025/11/Ghid-de-utilizare-a-dronelor-inmatriculate-civil.pdf','MAI · utilizarea dronelor, ghid general']];
      o.reviewFlow+=' '+o.competenceConst;
    }
    if(o.id==='silv-depozitare-fara-provenienta'){
      o.additionalSources=[['https://legislatie.just.ro/public/DetaliiDocument/293218','Codul silvic · art. 151 alin. (1)']];
      o.reviewFlow+=' La operator economic sau comerciant, o diferență în plus ori minus de peste 20% față de stocul scriptic și de cel puțin 10 m³ impune verificarea art. 151 alin. (1) din Codul silvic.';
      o.guidance=[['Art. 19 alin. (1) · volum și limite în lei','a) până la 10 m³ inclusiv · 1.000–5.000. b) 10,01–30 m³ · 5.000–10.000. c) 30,01–100 m³ · 10.000–15.000. d) 100,01–500 m³ · 15.000–30.000. e) peste 500 m³ · 30.000–50.000. Verifică și confiscarea materialului lemnos.']];
    }
    if(o.actId==='l171' && !o.isGuideNote){
      o.reviewFlow+=' În PV indică și contul de venituri al bugetului de stat și codul fiscal al instituției agentului (art. 28 alin. (2)).';
      o.reviewFlow+=' Lipsa avizului și lipsa provenienței legale se verifică separat. Pentru lipsa provenienței, verifică lit. c) și art. 151 alin. (2) și (4) din Codul silvic înainte de a continua.';
      o.fieldGuide+=' Art. 151 alin. (4) privește cel puțin două transporturi fără proveniență legală într-un an, fiecare sub 5,01 m³, cu total peste 5,01 m³. Pentru aviz legal cu diferență de cel puțin 20% și minimum 5,01 m³ verifică alin. (3).';
      o.competenceConst='Art. 24 alin. (1) lit. d), d¹) și e) · pentru art. 19 alin. (2), verifică atribuțiile Poliției Române, PFR și Jandarmeriei. Pentru personalul silvic verifică lit. a)–c).';
      o.competenceApply='Art. 30 alin. (1) și (3) · agentul aplică sancțiunea. Prejudiciul se calculează de agentul silvic sau, pentru ceilalți agenți, de ocolul competent.';
      o.additionalSources=[...(o.additionalSources||[]),['https://legislatie.just.ro/public/DetaliiDocument/293218','Codul silvic · art. 151']];
    }
    if(o.id==='rut-lipsa-rca'){
      o.talon='s';
      o.branch=['rutiera'];
      o.complementary='Art. 76 alin. (2) și art. 112 alin. (1) lit. s), alin. (2) și (3) OUG 195/2002 · poliția rutieră reține certificatul, retrage plăcuțele și eliberează dovadă fără drept de circulație.';
      o.retainsDoc='Certificat și plăcuțe.';
      o.reviewFlow+=' '+o.complementary;
      o.additionalSources.push(['https://legislatie.just.ro/Public/DetaliiDocument/316857','OUG 195/2002 · art. 76 și 112']);
    }
    if(o.id==='igpf-trecere-frauduloasa-alert') o.reviewFlow+=' Art. 262 alin. (2) lit. a) privește sustragerea de la răspundere, executarea pedepsei ori a unei măsuri privative de libertate, iar lit. b) privește străinul declarat indezirabil sau cu interdicție de intrare ori ședere. Verifică tentativa la alin. (3) și excepția pentru victimele traficului doar pentru alin. (1).';
    if(o.id==='cp-refuz-recoltare') o.reviewFlow+=' Verifică inclusiv instructorul în timpul instruirii și examinatorul în timpul probei practice.';
    if(o.id==='rut-lipsa-rca') o.reviewFlow+=' Verifică proprietarul sau utilizatorul potrivit art. 3. Nu atribui automat obligația șoferului. Delimitează situația art. 6 alin. (8).';
    if(o.id==='rut-trotineta-bici')o.sancArt='Art. 100 alin. (1) pct. 14 · clasa II, 4–5 puncte-amendă. Pentru cazurile art. 101 alin. (1) pct. 8 · clasa III, 6–8 puncte-amendă';
    if(o.id==='rut-viteza-10-30')o.sancArt='10–20 km/h · art. 99 alin. (2) și art. 108 alin. (1) lit. a) pct. 4, 2–3 puncte-amendă și 2 de penalizare. 21–30 km/h · art. 100 alin. (2) și art. 108 alin. (1) lit. b) pct. 2, 4–5 puncte-amendă și 3 de penalizare';
    if(o.id==='igjr-stadion-pirotehnice'){
      o.prevArt='Art. 10¹ alin. (1)–(7) · spectacol organizat';
      o.reviewFlow+=' Verifică firma autorizată, zona rezervată, excluderea minorilor și documentele pentru ITM și poliție. Aruncarea de obiecte ori substanțe se verifică separat la art. 20 lit. i) și art. 22 lit. d), în lipsa vătămărilor și pagubelor · 500–1.500 lei sau 120–200 ore prin instanță și interdicție un an la competiții și jocuri de același gen.';
    }
    if(o.stadium) o.reviewFlow+=' Consemnează în același PV interdicția de 6 luni pentru același gen de competiții și jocuri. Art. 47 · plângerea în 15 zile suspendă inclusiv interdicția. Verifică data de început după expirarea termenului sau după hotărârea definitivă de respingere. Distinge introducerea băuturilor de comercializarea autorizată în incintă.';
    if(['op-alcool-public','op-liniste-zi','op-liniste-noapte','op-liniste-repetare'].includes(o.id)){
      const alcohol=o.id==='op-alcool-public';
      o.additionalSources=[...(o.additionalSources||[]),['https://politialocalasuceava.ro/wp-content/uploads/2022/02/L-61-1991-R-Ordinea-Publica.pdf#page=3',
        'Poliția Locală Suceava · ediție istorică, '+(alcohol?'pct. 23 și art. 3 alin. (1) lit. e), nu măsurile complementare':'doar descrierea faptelor de la pct. 25–26')]];
      if(alcohol)o.reviewFlow+=' Pentru persoanele sub 18 ani verifică interdicția din ultima teză a pct. 23. Nu extinde lista la orice loc public.';
    }
    if(crossChecks[o.id]) o.additionalSources=[...crossChecks[o.id],...(o.additionalSources||[])];
    if(o.actId!=='l61')return o;
    o.branch=[...new Set([...o.branch,'igpf'])];
    o.competenceConst='Art. 6 alin. (1) · primar sau împuterniciți, ofițeri și agenți de poliție, ofițeri, maiștri militari și subofițeri din jandarmerie, polițiști de frontieră în zona specifică de competență.';
    o.competenceApply='Art. 6 alin. (2) · agentul constatator aplică amenda.';
    o.fieldGuide=o.competenceConst+' '+o.competenceApply;
    const insult=['op-injurii','op-injurii-scandal'].includes(o.id);
    if(insult || o.id==='op-liniste-zi'){
      o.contexts={base:['Situație de bază',o.sancArt,o.minLei,o.maxLei]};
      if(insult)o.contexts.institution=['În incinta unei instituții de învățământ, sănătate sau ocrotire specială a persoanelor defavorizate','art. 3 alin. (2)',1000,3000];
      o.contexts.repeat=['Repetare în 72 de ore de la prima constatare','art. 5 lit. a)',1000,3000];
      o.reviewFlow+=' '+Object.values(o.contexts).slice(1).map(([label,art])=>label+' · '+art+' · 1.000–3.000 lei.').join(' ')+' La repetare, alternativa de 50–100 ore de activitate în folosul comunității ține de instanță.';
    }
    if(['op-alcool-public','op-liniste-repetare'].includes(o.id)){
      o.complementary='Art. 3 alin. '+(o.id==='op-alcool-public'?'(3)':'(4)')+' și (6) · pentru local public, propune suspendarea activității 10–30 de zile. Emitentul autorizației dispune măsura și o comunică în scris organului constatator în 5 zile de la sesizare.';
      o.reviewFlow+=' '+o.complementary;
    }
    if(o.id==='op-liniste-repetare')o.reviewFlow+=' Alternativa de 70–120 de ore de activitate în folosul comunității ține de instanță.';
    return o;
  }

  return {
    CATEGORIES: CATEGORIES,
    ACTS: ACTS, PFR:PFR,
    EXTRA_OFFENSES: EXTRA_OFFENSES,
    TIPIZATE: TIPIZATE,
    QUICK_GUIDE: QUICK_GUIDE,
    RETRAINING_GUIDES: RETRAINING_GUIDES,
    RETRAINING_QUIZ: RETRAINING_QUIZ,
    normRo: normRo,
    roStem: roStem,
    matchesQuery: matchesQuery, searchScore, offenseScore,
    searchActs: searchActs,
    getAllOffenses: getAllOffenses
  };
});
