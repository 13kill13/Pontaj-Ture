/* Pontaj Ture — Modul Operativ: Catalog legislativ structurat pe categorii & acte normative,
   fișe operative originale (cu link oficial legislatie.just.ro), catalog de spețe demonstrative și ciorne de documente
   (fără a le prezenta ca tipizate oficiale neverificate) și Ghid rapid operativ. 100% offline. */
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

  var ACTS = [
    { id: 'og2', cat: 'procedura', icon: '⚖️', code: 'OG 2/2001', title: 'Regimul juridic al contravențiilor', url: 'https://legislatie.just.ro/Public/DetaliiDocument/29779', summary: 'Actul-cadru pentru întocmirea PV: art. 17 (nulități), art. 19 (martor și excepția audio-video introdusă prin OUG 84/2024), art. 25–27 (comunicare, inclusiv modificările OUG 7/2026), art. 28 (plata redusă în 15 zile, cu excepțiile legale), art. 31 (plângere).' },
    { id: 'l61', cat: 'op', icon: '🛡️', code: 'Legea 61/1991 (r)', title: 'Norme de conviețuire socială, ordine și liniște publică', url: 'https://legislatie.just.ro/Public/DetaliiDocument/131838', summary: 'Tulburarea liniștii publice, refuz de legitimare, injurii, consum alcool în spații publice, apelare abuzivă, petreceri zgomotoase.' },
    { id: 'oug195', cat: 'rutier', icon: '🚗', code: 'OUG 195/2002', title: 'Circulația pe drumurile publice (Codul Rutier)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/41076', summary: 'Clasele de sancțiuni I–V, viteză, oprire/staționare, anvelope iarnă, folii, pietoni, puncte penalizare, reținere permis/certificat, alcoolemie contravențională.' },
    { id: 'l132', cat: 'rutier', icon: '📄', code: 'Legea 132/2017', title: 'Asigurarea obligatorie RCA', url: 'https://legislatie.just.ro/Public/DetaliiDocument/190032', summary: 'Circulația fără poliță RCA valabilă — amendă fixă + reținere certificat de înmatriculare și plăcuțe.' },
    { id: 'og15', cat: 'rutier', icon: '🛣️', code: 'OG 15/2002', title: 'Tariful de utilizare a rețelei de drumuri (Rovinietă)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/33757', summary: 'Circulația fără rovinietă / TollRo valabilă pe drumurile naționale și autostrăzi.' },
    { id: 'oug105', cat: 'frontiera', icon: '🛂', code: 'OUG 105/2001', title: 'Frontiera de stat a României', url: 'https://legislatie.just.ro/Public/DetaliiDocument/29674', summary: 'Regimul zonei de frontieră, fâșiei de protecție, PTF, avize de activitate, documente și control la trecerea frontierei.' },
    { id: 'oug194', cat: 'frontiera', icon: '🌍', code: 'OUG 194/2002', title: 'Regimul străinilor în România', url: 'https://legislatie.just.ro/Public/DetaliiDocument/40812', summary: 'Șederea legală, vize, declarații de găzduire, documente de identitate ale cetățenilor terți.' },
    { id: 'l248', cat: 'frontiera', icon: '✈️', code: 'Legea 248/2005', title: 'Libera circulație a cetățenilor români în străinătate', url: 'https://legislatie.just.ro/Public/DetaliiDocument/63705', summary: 'Condiții de ieșire din țară pentru cetățeni români și minori însoțiți / neînsoțiți.' },
    { id: 'l171', cat: 'silvic', icon: '🌲', code: 'Legea 171/2010', title: 'Stabilirea și sancționarea contravențiilor silvice (Materiale lemnoase & SUMAL 2.0)', url: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248', summary: 'Contravenții silvice: transport/depozitare, anumite fapte asupra vegetației forestiere și confiscarea materialelor în condițiile legii; tăierea fără drept din FFN este reglementată ca infracțiune distinctă de Codul silvic.' },
    { id: 'l331', cat: 'silvic', icon: '🌲', code: 'Legea 331/2024', title: 'Codul silvic — proveniență, circulația lemnului, infracțiuni și răspunderi', url: 'https://legislatie.just.ro/Public/DetaliiDocument/312599', summary: 'Codul silvic actual: art. 143 privind tăierea fără drept de arbori din FFN; art. 151 privind transportul/depozitarea și confiscarea mijloacelor de transport; art. 152 privind confiscarea și custodia materialelor lemnoase.' },
    { id: 'l126', cat: 'altele', icon: '🧨', code: 'Legea 126/1995', title: 'Regimul materiilor explozive și articolelor pirotehnice', url: 'https://legislatie.just.ro/Public/DetaliiDocument/7164', summary: 'Verifică forma după Legea 92/2025 (în vigoare 09.08.2025) și OUG 90/2025 (31.12.2025): art. 7 alin. (3) lit. a), c), d), art. 34 alin. (5), art. 37 și art. 38; nu aplica excepțiile sau interdicțiile în mod generic.' },
    { id: 'l143', cat: 'penal', icon: '💊', code: 'Legea 143/2000', title: 'Prevenirea și combaterea traficului și consumului ilicit de droguri', url: 'https://legislatie.just.ro/Public/DetaliiDocument/295513', summary: 'Definițiile și tabelele substanțelor controlate, operațiunile ilicite, deținerea pentru consum propriu, traficul și măsurile privind probele; identificarea juridică nu se face după aspectul materialului.' },
    { id: 'l194', cat: 'penal', icon: '🧪', code: 'Legea 194/2011', title: 'Produse susceptibile de a avea efecte psihoactive', url: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/132824', summary: 'Regimul produselor susceptibile de efecte psihoactive, autorizarea, controlul, sesizarea organelor penale și infracțiunile; verifică forma consolidată și jurisprudența privind suprapunerea cu Legea 143/2000.' },
    { id: 'l205', cat: 'altele', icon: '🐾', code: 'Legea 205/2004', title: 'Protecția animalelor', url: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/157840', summary: 'Obligațiile deținătorilor, protecția animalelor, intervenția în situații de pericol și sancțiuni; se corelează cu OUG 55/2002 pentru câinii periculoși sau agresivi.' },
    { id: 'l295', cat: 'altele', icon: '🎯', code: 'Legea 295/2004', title: 'Regimul armelor și al munițiilor', url: 'https://legislatie.just.ro/Public/DetaliiDocument/53517', summary: 'Deținerea, portul, păstrarea, viza permisului de armă letală/neletală și distincția față de infracțiunea de nerespectare a regimului armelor (art. 342 CP).' },
    { id: 'l217', cat: 'op', icon: '🏠', code: 'Legea 217/2003 (r)', title: 'Prevenirea și combaterea violenței domestice (Ordin protecție provizoriu)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/44014', summary: 'Formularul de evaluare a riscului, emiterea Ordinului de Protecție Provizoriu (5 zile) de către polițist și sancționarea încălcării acestuia (infracțiune art. 47).' },
    { id: 'l4', cat: 'op', icon: '🏟️', code: 'Legea 4/2008', title: 'Prevenirea violenței cu ocazia competițiilor sportive', url: 'https://legislatie.just.ro/Public/DetaliiDocument/311788', summary: 'Interdicții pe stadioane, acces cu pirotehnice/alcool, pătrundere pe suprafața de joc, sancțiune complementară interdicție acces și termen special de plată a ½ din minim în 48 de ore.' },
    { id: 'l307', cat: 'isu', icon: '🔥', code: 'Legea 307/2006 & HG 537/2007', title: 'Apărarea împotriva incendiilor (PSI / ISU)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/73657', summary: 'Ardere vegetație/miriști, blocare căi de evacuare, lipsă autorizație PSI, fumat în zone cu risc.' },
    { id: 'oug92', cat: 'silvic', icon: '♻️', code: 'OUG 92/2021', title: 'Regimul deșeurilor (abandonare, incendiere, îngropare)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/245846', summary: 'Abandonarea, aruncarea sau eliminarea deșeurilor în afara spațiilor autorizate, precum și infracțiunea de incendiere/îngropare deșeuri (art. 66).' },
    { id: 'l50', cat: 'silvic', icon: '🏗️', code: 'Legea 50/1991', title: 'Autorizarea executării lucrărilor de construcții', url: 'https://legislatie.just.ro/Public/DetaliiDocument/1573', summary: 'Executarea ori desființarea lucrărilor de construcții fără autorizație sau cu nerespectarea acesteia.' },
    { id: 'oug55', cat: 'altele', icon: '🐕', code: 'OUG 55/2002', title: 'Regimul de deținere al câinilor periculoși sau agresivi', url: 'https://legislatie.just.ro/Public/DetaliiDocument/35790', summary: 'Acces fără lesă și botniță în spații publice, lipsă înregistrare la poliție.' },
    { id: 'l349', cat: 'altele', icon: '🚭', code: 'Legea 349/2002', title: 'Prevenirea efectelor consumului produselor din tutun', url: 'https://legislatie.just.ro/Public/DetaliiDocument/36571', summary: 'Fumatul în spații publice închise, mijloace de transport, locuri de joacă.' },
    { id: 'oug97', cat: 'altele', icon: '🪪', code: 'OUG 97/2005', title: 'Evidența, domiciliul, reședința și actele de identitate', url: 'https://legislatie.just.ro/Public/DetaliiDocument/63508', summary: 'Neprezentarea pentru preschimbarea CI expirate, nedeclararea schimbării domiciliului/reședinței.' },
    { id: 'cp', cat: 'penal', icon: '🚨', code: 'Codul Penal (L. 286/2009)', title: 'Alerte frecvente de infracțiuni în teren', url: 'https://legislatie.just.ro/Public/DetaliiDocument/109855', summary: 'Situații în care NU se aplică PV contravențional, ci se întocmește PV de constatare a infracțiunii și se sesizează organele de urmărire penală.' }
  ];

  /* ---------- Fapte suplimentare + Procedură OG 2/2001 + Alerte Penale ---------- */
  var EXTRA_OFFENSES = [
    // OG 2/2001 — Articole cheie de procedură (ghid operativ rapid)
    {
      id: 'og2-art17', cat: 'procedura', actId: 'og2', branch: ['igpf', 'rutiera', 'op', 'igjr', 'igsu', 'general'], defaultModel: 'general',
      law: 'OG 2/2001', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/29779',
      prevArt: 'art. 17', sancArt: 'Nulitate absolută',
      title: 'Cazurile de nulitate absolută ale Procesului-Verbal',
      classification: 'Regulă imperativă de procedură (constatată și din oficiu de instanță)',
      legalSummary: 'Lipsa numelui și prenumelui agentului constatator, a numelui și prenumelui contravenientului (sau denumirii/sediului la PJ), a faptei săvârșite, a datei comiterii acesteia ori a semnăturii agentului constatator atrage nulitatea absolută a procesului-verbal.',
      fieldGuide: 'Verifică ÎNTOTDEAUNA aceste 5 elemente înainte de a înmâna PV-ul. O singură omisiune face procesul-verbal imposibil de salvat în instanță.',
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
      law: 'OG 2/2001', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/29779',
      prevArt: 'art. 19 alin. (1)–(3)', sancArt: 'Procedură semnare & martor',
      title: 'Refuzul semnării, lipsa contravenientului și martorul asistent',
      classification: 'Regulă procedurală obligatorie la încheierea PV',
      legalSummary: 'Dacă contravenientul nu este de față, refuză sau nu poate să semneze, agentul constatator consemnează împrejurarea și o confirmă cu cel puțin un martor (care nu poate fi un alt agent constatator). În lipsa unui martor, se precizează concret motivele obiective.',
      fieldGuide: 'Nu scrie formule vagi precum „nu a fost nimeni”. Precizează concret: „ora 02:30, zonă extravilană fără circulație pietonală” sau „persoanele aflate în zonă au refuzat să se legitimeze ca martori”.',
      competenceConst: 'Toți agenții constatatori', competenceApply: 'Obligație la redactare PV',
      minLei: 0, maxLei: 0, halfIn15Days: false, isGuideNote: true,
      minorRule: 'La minori, PV se comunică și părinților / reprezentantului legal dacă nu sunt prezenți.',
      complementary: 'Alt polițist / jandarm / coleg din echipaj NU are calitatea legală de martor asistent!',
      retainsDoc: 'Exemplarul 2 se comunică prin poștă cu aviz de primire / afișare în max. 2 luni (art. 25–27).',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — OG 2/2001 art. 19',
      keywords: 'martor asistent refuz semnare lipsa contravenient motiv obiectiv comunicare posta afisare art 19'
    },
    {
      id: 'og2-art11-28', cat: 'procedura', actId: 'og2', branch: ['igpf', 'rutiera', 'op', 'igjr', 'igsu', 'general'], defaultModel: 'general',
      law: 'OG 2/2001', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/29779',
      prevArt: 'art. 11 & art. 28 & art. 31', sancArt: 'Minori, ½ în 15 zile, Plângere',
      title: 'Regimul minorilor, plata ½ în 15 zile și termenul de plângere',
      classification: 'Reguli generale aplicabile tuturor contravențiilor',
      legalSummary: 'Minorii sub 14 ani nu răspund contravențional; pentru cei între 14 și 18 ani, minimul și maximul amenzii prevăzute de lege se reduc la jumătate. Contravenientul poate achita în 15 zile de la înmânare/comunicare jumătate din minimul legal al amenzii. Plângerea se depune în 15 zile la judecătoria locului săvârșirii faptei (sau a domiciliului, conform modificărilor în vigoare).',
      fieldGuide: 'Wizard-ul Pontaj Ture reduce automat limitele la ½ când introduci un CNP de minor 14–18 ani și calculează suma de plată în 15 zile.',
      competenceConst: 'Toți agenții constatatori', competenceApply: 'Aplicare generală',
      minLei: 0, maxLei: 0, halfIn15Days: true, isGuideNote: true,
      minorRule: 'Sub 14 ani = fără răspundere; 14–18 ani = limite amendă la ½ (art. 11 alin. 2).',
      complementary: 'Prescripția aplicării sancțiunii: 6 luni de la data săvârșirii faptei (art. 13).',
      retainsDoc: 'Menționează clar termenul de 15 zile pentru plata ½ și instanța competentă.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — OG 2/2001 art. 11, 28, 31',
      keywords: 'minor 14 18 jumatate 15 zile ghiseul trezorerie plangere judecatorie prescriptie 6 luni'
    },

    // Legea 61/1991 — Fapte frecvente lipsă anterior
    {
      id: 'op-injurii', cat: 'op', actId: 'l61', branch: ['op', 'igjr', 'igpf'], defaultModel: 'op',
      law: 'Legea 61/1991 (r)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/131838',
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
      id: 'op-112-abuziv', cat: 'op', actId: 'l61', branch: ['op', 'igjr', 'igsu'], defaultModel: 'op',
      law: 'OUG 34/2008 & Legea 61/1991', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/93115',
      prevArt: 'art. 32 alin. (1) lit. a)–b) OUG 34/2008', sancArt: 'art. 32 alin. (1) OUG 34/2008',
      title: 'Apelarea abuzivă a numărului unic de urgență 112 sau alertarea falsă a agențiilor de intervenție',
      classification: 'Contravenție privind sistemul național unic pentru apeluri de urgență',
      legalSummary: 'Apelarea repetată, cu rea-intenție, a numărului 112 fără existența unei urgențe reale ori alertarea falsă care determină deplasarea nejustificată a echipajelor de poliție, jandarmerie, pompieri sau ambulanță.',
      fieldGuide: 'Notează ora exactă a apelului 112, numărul de telefon de pe care s-a apelat, conținutul sesizării și constatările de la fața locului care dovedesc caracterul fals/abuziv.',
      competenceConst: 'Poliția Română, Jandarmeria, ISU (după caz)', competenceApply: 'Agentul constatator',
      minLei: 2000, maxLei: 4000, halfIn15Days: true,
      minorRule: '14–18 ani: limite la ½ (1000–2000 lei). La sub 14 ani: verifică răspunderea părinților dacă se aplică.',
      complementary: 'În caz de repetare în termen de 1 an, amenda crește (4.000–8.000 lei) sau muncă în folosul comunității.',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'A apelat în mod abuziv / a alertat fals serviciul de urgență 112 la ora ___ de pe nr. ___, determinând deplasarea nejustificată a echipajului la adresa ___, unde s-a constatat că cele sesizate nu se confirmă.',
      source: 'legislatie.just.ro — OUG 34/2008 art. 32',
      keywords: '112 apel abuziv alertare falsa gluma urgenta deplasare echipaj'
    },
    {
      id: 'op-alcool-public', cat: 'op', actId: 'l61', branch: ['op', 'igjr', 'igpf'], defaultModel: 'op',
      law: 'Legea 61/1991 (r)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/131838',
      prevArt: 'art. 2 pct. 23', sancArt: 'art. 3 alin. (1) lit. a)',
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
      law: 'Legea 61/1991 (r)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/131838',
      prevArt: 'art. 2 pct. 25', sancArt: 'art. 3 alin. (1) lit. b)',
      title: 'Tulburarea fără drept a liniștii locuitorilor în afara orelor de odihnă (zgomote/muzică puternică)',
      classification: 'Contravenție contra liniștii publice',
      legalSummary: 'Tulburarea fără drept a liniștii locuitorilor prin producerea de zgomote cu orice aparat, obiect sau prin strigăte/larmă în afara intervalelor 22:00–08:00 și 13:00–14:00.',
      fieldGuide: 'Consemnează sursa exactă a zgomotului (boxă, lucrări, petrecere), cum s-a perceput din exterior/casa scării și dacă au fost sesizări ale vecinilor.',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția Locală', competenceApply: 'Agentul constatator',
      minLei: 200, maxLei: 1000, halfIn15Days: true,
      minorRule: '14–18 ani: 100–500 lei.',
      complementary: 'La repetare în 24h, sancțiunea se majorează conform art. 3 alin. (1) lit. e) / f).',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'A tulburat fără drept liniștea locatarilor din imobilul situat în ___, prin redarea de muzică la intensitate ridicată / producerea de zgomote puternice ce se auzeau din exterior.',
      source: 'legislatie.just.ro — Legea 61/1991 art. 2 pct. 25',
      keywords: 'tulburare liniste zgomot muzica ziua vecini bormasina pct 25 61/1991'
    },

    // OUG 195/2002 — Completări esențiale Cod Rutier
    {
      id: 'rut-telefon', cat: 'rutier', actId: 'oug195', branch: ['rutiera', 'op'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/41076',
      prevArt: 'art. 36 alin. (3)', sancArt: 'art. 101 alin. (1) pct. 18 (Clasa III)',
      title: 'Folosirea telefonului mobil ținut în mână în timpul conducerii',
      classification: 'Contravenție rutieră — Clasa III (6–8 pct. amendă) + 4 pct. penalizare',
      legalSummary: 'Ținerea în mână sau folosirea cu mâinile în orice mod a telefonului mobil ori a oricărui dispozitiv mobil prevăzut cu funcție de înregistrare/redare text, foto sau video în timpul conducerii pe drumurile publice.',
      fieldGuide: 'Dacă simultan a comis o altă regulă de circulație (ex. nu a acordat prioritate, a trecut pe roșu), se poate aplica suspendarea dreptului de a conduce pentru 30 de zile (art. 100 alin. 3 lit. h)!',
      competenceConst: 'Poliția Rutieră', competenceApply: 'Agentul constatator',
      pointsMin: 6, pointsMax: 8, penalPoints: 4, minLei: 0, maxLei: 0, halfIn15Days: true,
      minorRule: '16–18 ani (cat. AM/A1/B1): limite la ½.',
      complementary: '4 puncte penalizare; + 30 zile suspendare dacă încalcă simultan altă regulă de circulație.',
      retainsDoc: 'Doar dacă se reține permisul (dovadă 15 zile cu drept de circulație).',
      pvDescTemplate: 'A condus autoturismul marca ___ cu nr. ___ pe str./DN ___, ținând în mână și utilizând telefonul mobil în timpul deplasării.',
      source: 'legislatie.just.ro — OUG 195/2002 art. 36 alin. (3)',
      keywords: 'telefon mobil mana handsfree conducere rutiera clasa 3 puncte penalizare'
    },
    {
      id: 'rut-prioritate-pietoni', cat: 'rutier', actId: 'oug195', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/41076',
      prevArt: 'art. 135 lit. h) RA-OUG 195/2002', sancArt: 'art. 101 alin. (3) lit. e) (Clasa III)',
      title: 'Neacordarea priorității de trecere pietonilor angajați regulamentar pe trecere',
      classification: 'Contravenție rutieră — Clasa III (6–8 pct. amendă) + suspendare 60 zile',
      legalSummary: 'Neacordarea priorității de trecere pietonilor angajați în traversarea drumului public prin locuri special amenajate și semnalizate, aflați pe sensul de deplasare al autovehiculului.',
      fieldGuide: 'Precizează clar: marcajul și indicatorul trecerii de pietoni, sensul de mers al vehiculului și faptul că pietonul se afla angajat pe sensul de deplasare al conducătorului.',
      competenceConst: 'Poliția Rutieră', competenceApply: 'Agentul constatator',
      pointsMin: 6, pointsMax: 8, penalPoints: 0, minLei: 0, maxLei: 0, halfIn15Days: true,
      minorRule: '16–18 ani: limite amendă la ½.',
      complementary: 'Suspendarea exercitării dreptului de a conduce pentru 60 de zile.',
      retainsDoc: 'Reținere permis de conducere + eliberare DOVADĂ cu drept de circulație 15 zile.',
      dovada: 'Dovadă CU drept de circulație — 15 zile',
      pvDescTemplate: 'A condus autovehiculul marca ___ cu nr. ___ pe str. ___, iar la trecerea pentru pietoni semnalizată prin indicator și marcaj situată la ___, nu a acordat prioritate de trecere pietonului angajat regulamentar în traversare pe sensul său de mers.',
      source: 'legislatie.just.ro — OUG 195/2002 art. 101 alin. (3)',
      keywords: 'neacordare prioritate pietoni trecere zebra suspendare 60 zile permis dovada 15 zile'
    },
    {
      id: 'rut-depasire', cat: 'rutier', actId: 'oug195', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/41076',
      prevArt: 'art. 120 RA-OUG 195/2002', sancArt: 'art. 101 alin. (3) lit. a) (Clasa III)',
      title: 'Depășirea neregulamentară (linie continuă / trecere pietoni / vizibilitate redusă)',
      classification: 'Contravenție rutieră — Clasa III (6–8 pct. amendă) + suspendare 60 zile',
      legalSummary: 'Nerespectarea regulilor privind depășirea (încălcarea marcajului longitudinal continuu, în zona indicatorului „Depășirea interzisă”, pe treceri de pietoni, în intersecții nedirijate sau curbe fără vizibilitate).',
      fieldGuide: 'Consemnează exact locul (km/stradă), vehiculul depășit și regula încălcată (ex. „a încălcat marcajul longitudinal continuu simplu ce desparte sensurile de mers”).',
      competenceConst: 'Poliția Rutieră', competenceApply: 'Agentul constatator',
      pointsMin: 6, pointsMax: 8, penalPoints: 0, minLei: 0, maxLei: 0, halfIn15Days: true,
      minorRule: '16–18 ani: limite amendă la ½.',
      complementary: 'Suspendarea dreptului de a conduce pentru 60 de zile.',
      retainsDoc: 'Reținere permis de conducere + eliberare DOVADĂ cu drept de circulație 15 zile.',
      dovada: 'Dovadă CU drept de circulație — 15 zile',
      pvDescTemplate: 'A condus autovehiculul marca ___ cu nr. ___ pe DN/str. ___, efectuând manevra de depășire neregulamentară prin încălcarea marcajului longitudinal continuu / în zona indicatorului „Depășirea interzisă”.',
      source: 'legislatie.just.ro — OUG 195/2002 art. 101 alin. (3) lit. a)',
      keywords: 'depasire neregulamentara linie continua suspendare 60 zile permis rutiera'
    },
    {
      id: 'rut-itp-expirat', cat: 'rutier', actId: 'oug195', branch: ['rutiera', 'igpf'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/41076',
      prevArt: 'art. 10 alin. (1)', sancArt: 'art. 102 alin. (1) pct. 1 (Clasa IV)',
      title: 'Conducerea unui vehicul cu ITP expirat (inclusiv verificare suspendare înmatriculare)',
      classification: 'Contravenție rutieră — Clasa IV (9–20 pct. amendă) + reținere certificat',
      legalSummary: 'Conducerea pe drumurile publice a unui vehicul care nu are inspecția tehnică periodică valabilă. Atenție: expirarea ITP atrage de drept și suspendarea înmatriculării (art. 11 alin. 4^3) — caz în care se verifică și sancțiunea de la art. 102 alin. 4 (conducere cu înmatriculare suspendată)!',
      fieldGuide: 'Verifică data expirării ITP în Hub Verificări → RAR ITP. Reține certificatul de înmatriculare și plăcuțele dacă înmatricularea este suspendată de drept!',
      competenceConst: 'Poliția Rutieră, Poliția de Frontieră (în PTF)', competenceApply: 'Agentul constatator',
      pointsMin: 9, pointsMax: 20, penalPoints: 0, minLei: 0, maxLei: 0, halfIn15Days: true,
      minorRule: '16–18 ani: limite amendă la ½.',
      complementary: 'Reținere certificat de înmatriculare + plăcuțe (când înmatricularea e suspendată) · Dovadă FĂRĂ drept de circulație.',
      retainsDoc: 'Certificat de înmatriculare + plăcuțe de înmatriculare.',
      dovada: 'Dovadă FĂRĂ drept de circulație (înmatriculare suspendată)',
      pvDescTemplate: 'A condus autovehiculul marca ___ cu nr. ___ pe str./DN ___, având inspecția tehnică periodică (ITP) expirată din data de ___, rezultând și suspendarea de drept a înmatriculării.',
      source: 'legislatie.just.ro — OUG 195/2002 art. 102',
      keywords: 'itp expirat inspectie tehnica rar inmatriculare suspendata certificat placute'
    },
    {
      id: 'rut-trotineta-bici', cat: 'rutier', actId: 'oug195', branch: ['rutiera', 'op'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/41076',
      prevArt: 'art. 70 & art. 161 RA-OUG 195/2002', sancArt: 'art. 101 alin. (1) pct. 8 (Clasa III)',
      title: 'Nerespectarea normelor de circulație de către conducătorii de biciclete sau trotinete electrice',
      classification: 'Contravenție rutieră — Clasa III (6–8 pct. amendă)',
      legalSummary: 'Circulația pe trotuar (fără pistă), lipsa căștii la minori sub 16 ani pe trotinetă, transportul unui pasager pe trotineta electrică, traversarea pe bicicletă pe trecerea de pietoni sau lipsa luminilor/elementelor reflectorizante pe timp de noapte.',
      fieldGuide: 'Atenție la vârstă: pe trotineta electrică vârsta minimă este 14 ani! Dacă are între 14 și 18 ani, aplică reducerea la ½ a limitelor amenzii (OG 2/2001 art. 11).',
      competenceConst: 'Poliția Rutieră, Poliția de Ordine Publică (când are aviz/atribuții), Poliția Locală',
      competenceApply: 'Agentul constatator',
      pointsMin: 6, pointsMax: 8, penalPoints: 0, minLei: 0, maxLei: 0, halfIn15Days: true,
      minorRule: '14–18 ani: limite reduse automat la ½.',
      complementary: 'Nu se aplică puncte de penalizare la permis.',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'S-a deplasat cu bicicleta / trotineta electrică pe str. ___, încălcând normele rutiere prin aceea că ___.',
      source: 'legislatie.just.ro — OUG 195/2002 art. 101 alin. (1) pct. 8',
      keywords: 'bicicleta trotineta electrica casca trotuar trecere pietoni pasager minor'
    },

    // Frontieră & Străini (OUG 105/2001, OUG 194/2002, Legea 248/2005)
    {
      id: 'igpf-sedere-ilegala', cat: 'frontiera', actId: 'oug194', branch: ['igpf', 'op'], defaultModel: 'igpf',
      law: 'OUG 194/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/40812',
      prevArt: 'art. 134 pct. 1 / art. 11', sancArt: 'art. 135 lit. a)',
      title: 'Depășirea termenului legal de ședere în România de către cetățean străin (stat terț)',
      classification: 'Contravenție privind regimul străinilor',
      legalSummary: 'Nerespectarea obligației cetățeanului dintr-un stat terț de a părăsi teritoriul României la expirarea vizei sau a termenului de ședere de 90 de zile într-o perioadă de 180 de zile.',
      fieldGuide: 'Verifică ștampilele de intrare / sistemul EES / pașaportul, calculează exact numărul de zile de depășire și asigură traducător autorizat dacă contravenientul nu cunoaște limba română (menționează-l în PV — Pasul 4!).',
      competenceConst: 'Inspectoratul General pentru Imigrări (IGI), Poliția de Frontieră Română (IGPF)',
      competenceApply: 'Agentul constatator',
      minLei: 400, maxLei: 700, halfIn15Days: true,
      minorRule: '14–18 ani: limite la ½.',
      complementary: 'Posibilă emitere decizie de returnare / interdicție intrare de către structura competentă.',
      retainsDoc: 'Se verifică valabilitatea pașaportului și a vizei/permisului de ședere.',
      pvDescTemplate: 'Fiind cetățean al statului ___, s-a prezentat în PTF ___ pe sensul de ieșire din România, constatându-se că a depășit dreptul legal de ședere pe teritoriul României cu ___ zile (intrat la data de ___).',
      source: 'legislatie.just.ro — OUG 194/2002 art. 134–135',
      keywords: 'strain sedere ilegala depasire 90 zile viza pasaport ptf frontiera igpf igi traducator'
    },
    {
      id: 'igpf-minor-iesire', cat: 'frontiera', actId: 'l248', branch: ['igpf'], defaultModel: 'igpf',
      law: 'Legea 248/2005', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/63705',
      prevArt: 'art. 30–31', sancArt: 'Măsură nepermitere ieșire din țară',
      title: 'Condițiile de ieșire din România pentru minorii cetățeni români (procură / însoțitor)',
      classification: 'Ghid operativ control frontieră (măsură administrativă)',
      legalSummary: 'Minorul cetățean român poate ieși din țară: cu ambii părinți; cu un părinte + declarație notarială a celuilalt (sau hotărâre judecătorească / certificat deces); cu altă persoană majoră + declarație ambilor părinți + cazier judiciar (cu excepția excepțiilor prevăzute la art. 30 alin. 2–3). Minorul peste 16 ani poate călători neînsoțit cu acordul ambilor părinți pentru studii/concursuri/tratament/vizită conform art. 30.',
      fieldGuide: 'Verifică autenticitatea declarației notariale (termen max. 3 ani), concordanța datelor de pașaport/CI și eventuale mențiuni în bazele de date.',
      competenceConst: 'Poliția de Frontieră Română (IGPF)', competenceApply: 'Dispoziție nepermitere ieșire (nu PV amendă)',
      minLei: 0, maxLei: 0, halfIn15Days: false, isGuideNote: true,
      minorRule: 'Se aplică tuturor minorilor cetățeni români (0–18 ani).',
      complementary: 'Se întocmește documentul de nepermitere a ieșirii din țară cu motivarea legală.',
      retainsDoc: 'Nu se rețin documente (dacă nu prezintă indicii de fals).',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Legea 248/2005 art. 30',
      keywords: 'minor iesire din tara procura declaratie notariala parinte cazier frontiera ptf 248/2005'
    },

    // Altele frecvente: Câini periculoși, Fumat, CI expirat, Violență domestică
    {
      id: 'alt-caini-botnita', cat: 'altele', actId: 'oug55', branch: ['op', 'igjr'], defaultModel: 'op',
      law: 'OUG 55/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/35790',
      prevArt: 'art. 6 alin. (4)–(5)', sancArt: 'art. 18 alin. (1) lit. b)',
      title: 'Plimbarea câinilor periculoși/agresivi fără botniță și lesă în spații publice',
      classification: 'Contravenție privind regimul câinilor periculoși/agresivi',
      legalSummary: 'Accesul câinilor din categoria I (Pit Bull, Boerbull, Bandog și metișii) și categoria II (Amstaff, Rottweiler, Tosa, Dogo Argentino, Cane Corso etc.) în locuri publice sau mijloace de transport fără lesă și botniță.',
      fieldGuide: 'Identifică rasa / categoria câinelui, verifică microcipul și carnetul de sănătate/înregistrarea la secția de poliție. Dacă a avut loc un atac asupra unei persoane → verifică art. 12 OUG 55/2002 (infracțiune!).',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția Locală', competenceApply: 'Agentul constatator',
      minLei: 1500, maxLei: 3000, halfIn15Days: true,
      minorRule: 'Deținătorii câinilor din cat. I–II trebuie să aibă minim 18 ani!',
      complementary: 'Sesizare birou protecția animalelor dacă lipsesc sterilizarea / înregistrarea.',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'A condus pe drumul public / în parcul ___ un exemplar canin din rasa ___ (cat. I/II OUG 55/2002) fără ca acesta să poarte botniță și să fie ținut în lesă.',
      source: 'legislatie.just.ro — OUG 55/2002 art. 6 & 18',
      keywords: 'caine periculos agresiv botnita lesa pitbull rottweiler amstaff cane corso 55/2002'
    },
    {
      id: 'alt-fumat-inchis', cat: 'altele', actId: 'l349', branch: ['op', 'igjr', 'igsu'], defaultModel: 'op',
      law: 'Legea 349/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/36571',
      prevArt: 'art. 3 alin. (1)', sancArt: 'art. 10 lit. a)',
      title: 'Fumatul în spații publice închise, locuri de joacă sau mijloace de transport',
      classification: 'Contravenție privind prevenirea consumului de tutun',
      legalSummary: 'Fumatul (inclusiv țigări electronice în mijloace de transport / unități de învățământ / spații publice interzise) în orice spațiu public închis cu acoperiș și cel puțin doi pereți.',
      fieldGuide: 'Pentru persoane juridice (administratorul localului care tolerează fumatul), amenda este 5.000 lei la prima abatere, 10.000 lei + suspendare activitate la a doua!',
      competenceConst: 'Poliția Română, Jandarmeria, ISU, Poliția de Frontieră (în PTF), Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 100, maxLei: 500, halfIn15Days: true,
      minorRule: '14–18 ani: 50–250 lei.',
      complementary: 'Pentru PJ: 5.000 lei (art. 10 lit. b).',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'A fost depistat fumând într-un spațiu public închis (___), încălcând interdicția prevăzută de Legea 349/2002.',
      source: 'legislatie.just.ro — Legea 349/2002 art. 3 & 10',
      keywords: 'fumat tigara spatiu inchis local transport loc de joaca 349/2002'
    },
    {
      id: 'alt-ci-expirat', cat: 'altele', actId: 'oug97', branch: ['op', 'igpf', 'rutiera'], defaultModel: 'op',
      law: 'OUG 97/2005', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/63508',
      prevArt: 'art. 19 alin. (1) / art. 39', sancArt: 'art. 43 lit. a)',
      title: 'Neprezentarea la termen pentru eliberarea / preschimbarea cărții de identitate expirate',
      classification: 'Contravenție privind evidența persoanelor',
      legalSummary: 'Nerespectarea obligației cetățeanului de a solicita eliberarea unui nou act de identitate în termenul legal (până la expirare sau în 15 zile de la modificarea datelor/domiciliului).',
      fieldGuide: 'Verifică data expirării de pe CI (sau prin scanerul MRZ din Pasul 2!). Avertismentul scris este frecvent prima opțiune dacă expirarea e recentă și persoana cooperează.',
      competenceConst: 'Poliția Română, SPCLEP, Poliția Locală', competenceApply: 'Agentul constatator',
      minLei: 40, maxLei: 80, halfIn15Days: true,
      minorRule: 'La împlinirea vârstei de 14 ani (termen 15 zile): verificare obligație părinte/reprezentant.',
      complementary: 'Îndrumare către SPCLEP pentru preschimbare.',
      retainsDoc: 'Nu se reține CI expirată (cu excepția indiciilor de fals).',
      pvDescTemplate: 'Cu ocazia legitimării din data de ___, s-a constatat că deține cartea de identitate seria ___ nr. ___ expirată din data de ___, fără a solicita preschimbarea acesteia în termenul legal.',
      source: 'legislatie.just.ro — OUG 97/2005 art. 43',
      keywords: 'ci expirat buletin expirat carte identitate domiciliu resedinta spclep 97/2005'
    },

    // Alerte Penale frecvente în teren (NU se face PV contravențional!)
    {
      id: 'cp-ultraj', cat: 'penal', actId: 'cp', branch: ['op', 'rutiera', 'igpf', 'igjr', 'igsu'], defaultModel: 'op',
      law: 'Codul Penal (L. 286/2009)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/109855',
      prevArt: 'art. 257 CP', sancArt: 'INFRACȚIUNE (limitele faptei + ⅓; + ½ la polițist/jandarm)',
      title: 'Ultrajul (amenințare, lovire sau violență asupra unui funcționar / polițist / jandarm în exercițiul funcțiunii)',
      classification: '⛔ INFRACȚIUNE — competență parchet (NU PV contravențional!)',
      legalSummary: 'Amenințarea săvârșită nemijlocit sau prin mijloace de comunicare directă, lovirea, vătămarea corporală ori lipsirea de libertate împotriva unui funcționar public / polițist / jandarm / militar aflat în exercitarea atribuțiilor de serviciu sau în legătură cu acestea.',
      fieldGuide: '1) Activează/salvează înregistrarea bodycam! 2) Raportează imediat dispeceratului și ofițerului de serviciu. 3) Identifică martori oculari. 4) Sesizează de îndată procurorul competent — urmărirea penală aparține obligatoriu parchetului!',
      competenceConst: 'Sesizare imediată Parchet (art. 56 CPP)', competenceApply: 'Instanța penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală: 14–16 ani cu discernământ, >16 ani deplină (art. 113 CP).',
      complementary: 'Certificat medico-legal imediat dacă există loviri/leziuni; păstrare probe video/audio.',
      retainsDoc: 'Imobilizare / conducere la sediu conform procedurii legale.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Codul Penal art. 257',
      keywords: 'ultraj amenintare lovire politist jandarm bodycam parchet infractiune art 257 cp'
    },
    {
      id: 'cp-port-arma-alba', cat: 'penal', actId: 'cp', branch: ['op', 'igjr', 'igpf'], defaultModel: 'op',
      law: 'Codul Penal (L. 286/2009)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/109855',
      prevArt: 'art. 372 CP', sancArt: 'INFRACȚIUNE (închisoare 3 luni–2 ani sau amendă penală)',
      title: 'Portul sau folosirea fără drept de obiecte periculoase (cuțit, pumnal, spray iritant, box) în locuri publice',
      classification: '⛔ INFRACȚIUNE — art. 372 Cod Penal',
      legalSummary: 'Portul fără drept, la adunări publice, manifestări cultural-sportive, în locuri de distracție/agrement sau în mijloace de transport în comun, al cuțitului, pumnalului, boxului, spray-ului iritant-lacrimogen ori al altor obiecte fabricate pentru tăiere/înțepare/lovire (sau folosirea lor în orice loc public).',
      fieldGuide: '1) Securizează obiectul (mănuși, fără alterarea urmelor). 2) Întocmește PV de constatare a infracțiunii flagrante + PV de ridicare obiecte (vezi tab-ul 📑 Tipizate!). 3) Fotografie la fața locului și audiere martori asistenți.',
      competenceConst: 'Organe de constatare (art. 61 CPP) → organe cercetare penală', competenceApply: 'Instanța penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală de la 14 ani (cu expertiză discernământ 14–16 ani).',
      complementary: 'Ridicare în vederea confiscării speciale (art. 112 CP).',
      retainsDoc: 'Obiectul periculos se ridică pe bază de PV de ridicare.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Codul Penal art. 372',
      keywords: 'cutit briceag pumnal spray lacrimogen box arma alba port obiecte periculoase art 372 cp infractiune'
    },
    {
      id: 'cp-refuz-recoltare', cat: 'penal', actId: 'cp', branch: ['rutiera', 'op', 'igpf'], defaultModel: 'rutiera',
      law: 'Codul Penal (L. 286/2009)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/109855',
      prevArt: 'art. 337 CP', sancArt: 'INFRACȚIUNE (închisoare 1–5 ani)',
      title: 'Refuzul sau sustragerea de la prelevarea de mostre biologice',
      classification: '⛔ INFRACȚIUNE RUTIERĂ — art. 337 Cod Penal',
      legalSummary: 'Refuzul ori sustragerea conducătorului unui vehicul pentru care legea prevede obligativitatea deținerii permisului (sau instructorului/examinatorului) de a se supune prelevării de mostre biologice necesare stabilirii alcoolemiei ori prezenței substanțelor psihoactive.',
      fieldGuide: '1) Consemnează refuzul clar în PV de constatare a infracțiunii (ideal confirmat video bodycam + martor). 2) Reține permisul cu DOVADĂ FĂRĂ DREPT DE CIRCULAȚIE (art. 111 alin. 1 lit. b OUG 195/2002). 3) Întocmește dosar penal.',
      competenceConst: 'Poliția Rutieră / organe de cercetare penală', competenceApply: 'Instanța penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală de la 14/16 ani.',
      complementary: 'Reținere permis cu dovadă FĂRĂ drept de circulație.',
      retainsDoc: 'Permis de conducere (dovadă fără drept de circulație).',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Codul Penal art. 337',
      keywords: 'refuz recoltare mostre biologice sange etilotest drugtest alcool droguri 337 cp infractiune'
    },

    // === LEGEA 126/1995 — MATERII EXPLOZIVE & ARTICOLE PIROTEHNICE ===
    {
      id: 'l126-pirotehnice-contr', cat: 'altele', actId: 'l126', branch: ['op', 'igjr', 'igpf', 'igsu'], defaultModel: 'op',
      law: 'Legea 126/1995', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/7164',
      prevArt: 'art. 34 alin. (2) / art. 38 lit. a)–d)', sancArt: 'art. 38 alin. (1) lit. c)–d)',
      title: 'Folosirea articolelor pirotehnice în locuri sau intervale interzise (lângă locuințe, instalații, noaptea)',
      classification: 'Contravenție privind regimul materiilor explozive și articolelor pirotehnice',
      legalSummary: 'Utilizarea articolelor pirotehnice permise (ex. cat. F1) între orele 24:00–06:00 (în afara evenimentelor autorizate), la distanțe mai mici decât cele legale față de locuințe, instalații electrice/gaze, păduri, drumuri publice sau locuri aglomerate.',
      fieldGuide: 'Verifică ÎNTÂI categoria tipărită pe ambalaj (F1, F2, F3, F4, P1, T1, T2)! Dacă persoana deține/folosește fără autorizație categorii interzise publicului larg (F2–F4, P1, T1/T2) → devine INFRACȚIUNE (art. 37 Legea 126/1995), NU contravenție!',
      competenceConst: 'Poliția Română (inclusiv SAESP), Jandarmeria, Poliția de Frontieră (în zona de competență), ISU',
      competenceApply: 'Agentul constatator',
      minLei: 3000, maxLei: 6000, halfIn15Days: true,
      minorRule: '14–18 ani: limite reduse la ½ (1.500–3.000 lei). Verificați proveniența și cine a vândut minorului.',
      complementary: 'Confiscarea articolelor pirotehnice pe bază de PV de ridicare/confiscare; atenție la depozitarea în siguranță.',
      retainsDoc: 'Nu se rețin documente personale; se ridică articolele pirotehnice.',
      pvDescTemplate: 'A folosit articole pirotehnice categoria ___ în zona ___, nerespectând distanțele/intervalul orar legal față de construcțiile de locuințe și căile publice.',
      source: 'legislatie.just.ro — Legea 126/1995 (regimul materiilor explozive)',
      keywords: 'exploziv explozive explozivi materii explozive pirotehnice petarde artificii pocnitori f1 f2 f3 f4 p1 126/1995 revelion'
    },
    {
      id: 'l126-explozivi-infractiune', cat: 'penal', actId: 'l126', branch: ['op', 'igjr', 'igpf', 'igsu'], defaultModel: 'op',
      law: 'Legea 126/1995', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/7164',
      prevArt: 'art. 37 lit. a)–c)', sancArt: 'INFRACȚIUNE (închisoare 3 luni–1 an sau 1–5 ani, după caz)',
      title: 'Operațiuni fără drept cu materii explozive sau articole pirotehnice interzise (F2–F4, P1, T1/T2)',
      classification: '⛔ INFRACȚIUNE — art. 37 Legea 126/1995 (NU PV contravențional!)',
      legalSummary: 'Orice operațiune fără drept cu materii explozive ori articole pirotehnice din categoriile destinate exclusiv pirotehnicienilor (preparare, deținere, comercializare, transport, transmitere sau folosire), precum și vânzarea către minori sub limita legală.',
      fieldGuide: '1) Nu manevra brusc materiale suspecte — asigură perimetrul și solicită pirotehniști / SAESP dacă există risc de detonare. 2) Fotografiază etichetele/marcajul CE și categoria. 3) Întocmește PV de constatare a infracțiunii flagrante + PV de ridicare în vederea confiscării.',
      competenceConst: 'Organe de cercetare penală (SAESP / Poliție / IGPF) + sesizare Parchet', competenceApply: 'Instanța penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală de la 14 ani (cu discernământ) / 16 ani.',
      complementary: 'Ridicare și predare către SAESP / cameră de corpuri delicte specializată.',
      retainsDoc: 'Se ridică materiile explozive / articolele pirotehnice pe bază de PV.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Legea 126/1995 art. 37',
      keywords: 'exploziv explozive explozivi materii explozive detonator dinamita pirotehnice petarde f2 f3 f4 p1 t1 saesp 126/1995 art 37 infractiune'
    },

    // === LEGEA 171/2010 — MATERIALE LEMNOASE / CONTRAVENȚII SILVICE (MODEL PV SILVIC!) ===
    {
      id: 'silv-transport-fara-aviz', cat: 'silvic', actId: 'l171', branch: ['op', 'rutiera', 'igjr', 'igpf', 'general'], defaultModel: 'silvic',
      law: 'Legea 171/2010', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248',
      prevArt: 'art. 19 alin. (2) lit. a)–c), alin. (10) și (10^1)', sancArt: 'art. 19 alin. (2), cu delimitarea art. 151 alin. (2)–(4) din Legea nr. 331/2024',
      title: 'Control transport materiale lemnoase — lipsă document/proveniență, diferențe de volum și prag penal',
      classification: 'Contravenție pentru ipotezele și volumele prevăzute de art. 19 L. 171/2010; verifică separat infracțiunea de la 5,01 mc și celelalte ipoteze din art. 151 L. 331/2024',
      legalSummary: 'Separă lipsa documentului de transport, lipsa provenienței legale și diferența dintre volumul/specia constatată și aviz. Pentru transport fără document ori fără proveniență legală, regimul contravențional al art. 19 alin. (2) L. 171/2010 acoperă, în ipotezele prevăzute de lege, volumele de 0,1–5,00 mc; pragul penal al art. 151 alin. (2) L. 331/2024 începe la 5,01 mc (5,01–10,00; 10,01–20,00; minimum 20,01). Verifică separat art. 151 alin. (3)–(4), inclusiv repetarea în interval de un an, astfel cum a fost modificat prin OUG 63/2025. Nu confunda lipsa documentului cu lipsa provenienței legale.',
      fieldGuide: 'Verifică avizul și datele disponibile în SUMAL 2.0, confruntă documentele cu încărcătura și separă lipsa documentului, lipsa provenienței și diferența de volum/specie. Pentru cubaj, solicită personal silvic/specialist competent și consemnează metoda, speciile, sortimentele, toleranțele și rezultatul. Folosește PV Silvic numai pentru contravenția concretă și după verificarea modelului oficial curent.',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția de Frontieră (în zona de competență), Garda Forestieră, personal silvic împuternicit',
      competenceApply: 'Agentul constatator (cu inventariere tehnică silvică)',
      minLei: 1000, maxLei: 10000, halfIn15Days: true,
      minorRule: '14–18 ani: limite reduse la ½. Pentru operatori economici (PJ) amenzile sunt mai mari conform pragului de volum.',
      complementary: 'Confiscarea materialelor lemnoase potrivit ipotezei contravenționale/penale. Pentru infracțiunile art. 151 alin. (2)–(4), mijlocul de transport se confiscă obligatoriu potrivit alin. (5); nu extinde această măsură automat la contravenții.',
      retainsDoc: 'Predarea materialelor lemnoase în custodie potrivit art. 152 L. 331/2024. Nu reține/confisca vehiculul pentru o contravenție decât dacă există temei distinct; la infracțiunile art. 151 alin. (2)–(4), verifică confiscarea obligatorie potrivit alin. (5).',
      pvDescTemplate: 'A transportat cu autovehiculul/ansamblul nr. ___ cantitatea de ___ m³ material lemnos (specia ___, sortiment ___), în condițiile: [lipsă document specific / lipsă proveniență legală / diferență constatată față de aviz], conform verificărilor și determinărilor consemnate în anexă.',
      source: 'Portal Legislativ — Legea 171/2010 art. 19; Legea 331/2024 art. 151–152',
      keywords: 'materiale lemnoase lemn lemne busteni cherestea transport silvic sumal 2.0 aviz insotire provenienta legala 5.01 mc art 151 331/2024 confiscare custodie ocol silvic 171/2010'
    },
    {
      id: 'silv-rupere-distrugere-ffn', cat: 'silvic', actId: 'l171', branch: ['op', 'igjr', 'general'], defaultModel: 'silvic',
      law: 'Legea nr. 171/2010', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248',
      prevArt: 'art. 8 alin. (1) lit. a)', sancArt: 'art. 8 alin. (2)',
      title: 'Ruperea, distrugerea, degradarea sau scoaterea din rădăcini fără drept din FFN',
      classification: 'Contravenție numai în condițiile art. 8 alin. (1) lit. a) — prejudiciu de până la 5 ori prețul mediu și fără condiții de infracțiune',
      legalSummary: 'Art. 8 alin. (1) lit. a) L. 171/2010 privește ruperea, distrugerea, degradarea ori scoaterea din rădăcini fără drept a arborilor, puieților sau lăstarilor din FFN, dacă prejudiciul este de până la 5 ori prețul mediu al unui mc de lemn pe picior și fapta nu a fost săvârșită în condiții de infracțiune. Nu include automat tăierea fără drept, care are regim distinct la art. 143 din Codul silvic.',
      fieldGuide: 'Stabilește cu personalul silvic natura exactă a acțiunii (rupere/distrugere/degradare/scoatere din rădăcini versus tăiere), statutul terenului, specia, diametrul și valoarea prejudiciului. Dacă fapta este tăiere fără drept din FFN, nu utiliza această încadrare contravențională: verifică art. 143 L. 331/2024.',
      competenceConst: 'Poliția Română, Jandarmeria, Garda Forestieră și personal silvic împuternicit, în limitele competenței',
      competenceApply: 'Agentul constatator competent, cu determinarea tehnică a personalului silvic când este necesară',
      minLei: 1000, maxLei: 5000, halfIn15Days: true,
      minorRule: 'Răspunderea contravențională a minorului se stabilește potrivit OG 2/2001; verifică vârsta și regulile aplicabile.',
      complementary: 'Măsurile complementare și despăgubirile se dispun numai potrivit textului aplicabil și după determinarea prejudiciului.',
      retainsDoc: 'Consemnează determinarea tehnică și actele de constatare; nu utiliza acest model pentru tăierea fără drept din FFN.',
      pvDescTemplate: 'A rupt/distrus/degradat/scos din rădăcini fără drept ___ [arbori/puieți/lăstari] din fondul forestier național, specia ___, diametrul ___, prejudiciul stabilit potrivit documentației silvice ___, în condițiile art. 8 alin. (1) lit. a) din Legea nr. 171/2010.',
      source: 'Portal Legislativ — Legea nr. 171/2010 art. 8 alin. (1) lit. a)',
      keywords: 'rupere distrugere degradare scoatere radacini arbori puieti lastari FFN contraventie silvica art 8 171/2010'
    },
    {
      id: 'silv-taiere-afara-ffn', cat: 'silvic', actId: 'l171', branch: ['op', 'igjr', 'general'], defaultModel: 'silvic',
      law: 'Legea nr. 171/2010', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248',
      prevArt: 'art. 8 alin. (1) lit. b)', sancArt: 'art. 8 alin. (3)',
      title: 'Tăierea sau vătămarea arborilor din vegetația forestieră din afara FFN',
      classification: 'Contravenție silvică — art. 8 alin. (1) lit. b), cu amendă pe tranșe de volum și confiscarea materialului lemnos',
      legalSummary: 'Tăierea, ruperea ori scoaterea din rădăcini fără drept, precum și distrugerea sau vătămarea arborilor din vegetația forestieră din afara fondului forestier național, în condițiile art. 8 alin. (1) lit. b) L. 171/2010. Amenda și confiscarea materialelor se stabilesc pe tranșele de volum prevăzute la alin. (3): până la 10 mc; 10,01–30 mc; 30,01–100 mc; 100,01–500 mc; peste 500 mc. Verifică dacă situația intră într-o altă normă penală/specială.',
      fieldGuide: 'Confirmă că terenul este în afara FFN și identifică regimul juridic al vegetației. Solicită determinarea volumului și a prejudiciului de către personal silvic competent; aplică tranșa de amendă și confiscarea materialului numai după verificarea condițiilor și competenței.',
      competenceConst: 'Poliția Română, Jandarmeria, Garda Forestieră și personal silvic împuternicit, în limitele competenței',
      competenceApply: 'Agentul constatator competent, cu documentație silvică',
      minLei: 1000, maxLei: 50000, halfIn15Days: true,
      minorRule: 'Răspunderea contravențională a minorului se stabilește potrivit OG 2/2001; verifică vârsta și regulile aplicabile.',
      complementary: 'Confiscarea materialelor lemnoase în condițiile art. 8 alin. (3) L. 171/2010.',
      retainsDoc: 'Predarea materialelor confiscate se documentează separat; nu presupune confiscarea vehiculului.',
      pvDescTemplate: 'A tăiat, rupt, distrus sau vătămat fără drept arbori din vegetația forestieră situată în afara FFN, în volum de ___ mc, specia ___, conform determinării tehnice anexate, în condițiile art. 8 alin. (1) lit. b) și alin. (3) din Legea nr. 171/2010.',
      source: 'Portal Legislativ — Legea nr. 171/2010 art. 8 alin. (1) lit. b) și alin. (3)',
      keywords: 'taiere ilegala arbori vegetatie forestiera afara FFN volum amenda confiscare art 8 171/2010'
    },
    {
      id: 'silv-taiere-fara-drept', cat: 'silvic', actId: 'l331', branch: ['op', 'igjr', 'general'],
      law: 'Legea nr. 331/2024 — Codul silvic', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/312599',
      prevArt: 'art. 143 alin. (1)', sancArt: 'art. 143 alin. (1) lit. a)–c) și alin. (3)',
      title: 'Tăierea fără drept de arbori din fondul forestier național — infracțiune',
      classification: 'INFRACȚIUNE SILVICĂ — art. 143 Codul silvic; nu PV contravențional',
      legalSummary: 'Tăierea fără drept de arbori din FFN, indiferent de forma de proprietate, constituie infracțiune potrivit art. 143 alin. (1) L. 331/2024. Încadrarea sancționatorie depinde de valoarea prejudiciului raportată la prețul mediu al unui mc de lemn: până la 5 ori — închisoare 6 luni–3 ani sau amendă; peste 5 ori și până la 20 ori — închisoare 1–5 ani și interzicerea dreptului prevăzut de art. 66 alin. (1) lit. g) CP; peste 20 ori — închisoare 2–7 ani și aceeași interzicere. Tentativa se pedepsește. Verifică excepțiile art. 143 alin. (4)–(5).',
      fieldGuide: 'Confirmă statutul FFN, lipsa dreptului de tăiere și identitatea/specia arborilor. Solicită personal silvic competent pentru măsurători și calculul prejudiciului potrivit normelor dendrometrice. Nu emite PV contravențional pentru fapta descrisă la art. 143; sesizează organul de urmărire penală și documentează probele potrivit CPP.',
      competenceConst: 'Poliția Română și organele silvice competente, fiecare în limitele atribuțiilor legale',
      competenceApply: 'Organul de urmărire penală / procurorul și instanța penală, potrivit competenței',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspunderea penală se stabilește potrivit Codului penal, inclusiv regulile privind minorii și discernământul.',
      complementary: 'Calculul prejudiciului forestier și măsurile asigurătorii/confiscarea numai în condițiile Codului silvic și ale CPP.',
      retainsDoc: 'Nu folosi modelul PV contravențional Silvic; întocmește actele de constatare și sesizare penală potrivit CPP.',
      pvDescTemplate: '',
      source: 'Portal Legislativ — Legea nr. 331/2024 art. 143',
      keywords: 'taiere fara drept arbori FFN infractiune art 143 cod silvic prejudiciu forestier'
    },
    {
      id: 'silv-depozitare-fara-provenienta', cat: 'silvic', actId: 'l171', branch: ['op', 'igjr', 'general'], defaultModel: 'silvic',
      law: 'Legea 171/2010', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/120660',
      prevArt: 'art. 19 alin. (1) lit. c)–e)', sancArt: 'art. 19 alin. (2)',
      title: 'Primirea, depozitarea, prelucrarea sau comercializarea materialelor lemnoase fără proveniență legală',
      classification: 'Contravenție silvică (depozite / gatere / persoane fizice & firme)',
      legalSummary: 'Deținerea în depozite, puncte de lucru ori gospodării sau prelucrarea/comercializarea de materiale lemnoase fără documente de proveniență legală ori neîntroducerea lor în evidența SUMAL 2.0.',
      fieldGuide: 'Inventariază stocul faptic față de stocul scriptic din SUMAL 2.0 împreună cu Garda Forestieră/Ocolul Silvic și consemnează diferența exactă pe specii și sortimente în modelul „🌲 PV Silvic”.',
      competenceConst: 'Poliția Română, Garda Forestieră, personal silvic împuternicit',
      competenceApply: 'Agentul constatator',
      minLei: 5000, maxLei: 10000, halfIn15Days: true,
      minorRule: 'Aplicabil de regulă persoanelor majore și operatorilor economici (PJ).',
      complementary: 'Confiscarea materialului lemnos fără proveniență legală și predarea în custodie la Ocolul Silvic.',
      retainsDoc: 'Anexă de cubaj / inventariere semnată + PV predare în custodie.',
      pvDescTemplate: 'A deținut / depozitat la punctul de lucru din ___ cantitatea de ___ m³ material lemnos (specia ___, sortiment ___) fără documente de proveniență legală în SUMAL 2.0.',
      source: 'legislatie.just.ro — Legea 171/2010 art. 19',
      keywords: 'depozit lemn gater cherestea materiale lemnoase stoc sumal 2.0 silvic confiscare 171/2010'
    },

    // === LEGEA 295/2004 — ARME ȘI MUNIȚII ===
    {
      id: 'l295-pastrare-viza-arma', cat: 'altele', actId: 'l295', branch: ['op', 'igpf', 'igjr'], defaultModel: 'op',
      law: 'Legea 295/2004 (r)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/53517',
      prevArt: 'art. 129 pct. 1–14 (obligații păstrare / viză / anunțare)', sancArt: 'art. 130 alin. (1) lit. c)–d)',
      title: 'Nepăstrarea armelor în condiții de securitate (dulap metalic) sau neprezentarea la viza permisului',
      classification: 'Contravenție privind regimul armelor și al munițiilor',
      legalSummary: 'Nerespectarea obligației de păstrare a armelor și munițiilor în dulap/casetă metalică asigurată cu cheie/cifru, separat de muniție, ori neprezentarea la prelungirea valabilității permisului de armă în termenul legal.',
      fieldGuide: 'Atenție: deținerea sau portul unei arme letale ori neletale supuse autorizării FĂRĂ drept (sau după expirarea termenului de depunere la armurier) este INFRACȚIUNE (art. 342 CP)! Anunță imediat structura Arme, Explozivi și Substanțe Periculoase (SAESP).',
      competenceConst: 'Poliția Română (SAESP / ordine publică), Poliția de Frontieră (în zona de competență)',
      competenceApply: 'Agentul constatator',
      minLei: 2000, maxLei: 5000, halfIn15Days: true,
      minorRule: 'Titularii de permise de armă sunt exclusiv persoane majore.',
      complementary: 'Suspendarea sau anularea dreptului de deținere/port și folosire a armelor (după caz, prin SAESP).',
      retainsDoc: 'Ridicarea armei/permisului în cazurile expres prevăzute de Legea 295/2004.',
      pvDescTemplate: 'Cu ocazia verificării efectuate la domiciliul din ___, s-a constatat că titularul permisului de armă seria ___ nr. ___ nu a respectat condițiile legale de păstrare în siguranță a armei / nu s-a prezentat la viza periodică.',
      source: 'legislatie.just.ro — Legea 295/2004 art. 129–130',
      keywords: 'arma arme munitie permis arma viza pastrare dulap metalic saesp pistol vanatoare 295/2004'
    },
    {
      id: 'cp-art342-arme', cat: 'penal', actId: 'l295', branch: ['op', 'igpf', 'igjr'], defaultModel: 'op',
      law: 'Codul Penal & Legea 295/2004', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/109855',
      prevArt: 'art. 342 CP', sancArt: 'INFRACȚIUNE (închisoare 1–5 ani / 3 luni–2 ani)',
      title: 'Nerespectarea regimului armelor și al munițiilor (deținere/port fără drept, nedepunere după expirare)',
      classification: '⛔ INFRACȚIUNE — art. 342 Cod Penal (NU PV contravențional!)',
      legalSummary: 'Deținerea, portul, confecționarea sau orice operațiune privind arme letale/neletale supuse autorizării fără drept, sustragerea armelor ori nedepunerea armei la un armurier autorizat în 10 zile de la expirarea permisului.',
      fieldGuide: '1) Asigură arma în siguranță (fără a șterge urmele papilare, verify camera cartușului doar de personal instruit!). 2) Solicită SAESP / criminalistică. 3) Întocmește PV de constatare a infracțiunii flagrante și PV de ridicare.',
      competenceConst: 'Organe de cercetare penală (SAESP / Poliție / IGPF) + Parchet', competenceApply: 'Instanța penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală conform art. 113 CP.',
      complementary: 'Confiscare specială (art. 112 CP).',
      retainsDoc: 'Ridicare armă și muniție pe bază de PV.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Codul Penal art. 342',
      keywords: 'arma arme munitie pistol pusca glont detinere fara drept 342 cp saesp 295/2004 infractiune'
    },

    // === LEGEA 217/2003 — VIOLENȚĂ DOMESTICĂ & ORDIN DE PROTECȚIE PROVIZORIU (OPP) ===
    {
      id: 'l217-opp-ghid', cat: 'op', actId: 'l217', branch: ['op', 'igjr'], defaultModel: 'op',
      law: 'Legea 217/2003 (r)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/44014',
      prevArt: 'art. 28–34 (Ordin de protecție provizoriu — 5 zile)', sancArt: 'Procedură obligatorie poliție',
      title: 'Emiterea Ordinului de Protecție Provizoriu (OPP — 5 zile) și Formularul de Evaluare a Riscului',
      classification: '📖 GHID OPERATIV OBLIGATORIU — intervenție violență domestică',
      legalSummary: 'La orice sesizare de violență domestică, polițiștii au obligația de a completa Formularul de evaluare a riscului. Dacă rezultă risc iminent, se emite pe loc Ordin de Protecție Provizoriu valabil 5 zile (evacuare temporară agresor, distanță minimă, predare arme, monitorizare electronică unde e aplicabil), care se înaintează procurorului în 24 de ore.',
      fieldGuide: '1) Separă imediat victima de agresor și verifică dacă sunt copii/arme în locuință. 2) Completează Formularul de evaluare a riscului chiar dacă victima ezită; dacă victima se opune emiterii OPP, consemnează refuzul sub semnătură. 3) Informează agresorul că încălcarea OPP este INFRACȚIUNE (art. 47 L. 217/2003).',
      competenceConst: 'Poliția Română (polițiștii care intervin la fața locului)', competenceApply: 'Confirmare procuror în 48 h → judecătorie',
      minLei: 0, maxLei: 0, halfIn15Days: false, isGuideNote: true,
      minorRule: 'Dacă sunt implicați minori, se anunță obligatoriu și DGASPC.',
      complementary: 'Evacuare temporară agresor din locuința comună, păstrare distanță minimă, interzicere contact telefonic/online.',
      retainsDoc: 'Predare chei / arme deținute legal pe bază de PV.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Legea 217/2003 art. 28–34',
      keywords: 'violenta domestica ordin protectie provizoriu opp formular risc evacuare agresor victima familie 217/2003'
    },
    {
      id: 'l217-incalcare-opp', cat: 'penal', actId: 'l217', branch: ['op', 'igjr'], defaultModel: 'op',
      law: 'Legea 217/2003 (r)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/44014',
      prevArt: 'art. 47 alin. (1)–(2)', sancArt: 'INFRACȚIUNE (închisoare 6 luni–5 ani)',
      title: 'Încălcarea măsurilor dispuse prin Ordinul de Protecție sau Ordinul de Protecție Provizoriu',
      classification: '⛔ INFRACȚIUNE — art. 47 Legea 217/2003 (NU PV contravențional!)',
      legalSummary: 'Nerespectarea de către agresor a oricărei măsuri impuse prin ordinul de protecție (sau ordinul de protecție provizoriu) — inclusiv apropierea sub distanța stabilită, revenirea în locuință ori contactarea victimei prin telefon/mesaje — constituie infracțiune.',
      fieldGuide: '1) Verifică existența și valabilitatea ordinului în evidență. 2) Documentează încălcarea (bodycam, capturi mesaje/apeluri, declarații martori). 3) Conduce agresorul la sediu și sesizează organele de cercetare penală (posibilă reținere 24h!).',
      competenceConst: 'Poliția Română / organe de cercetare penală + Parchet', competenceApply: 'Instanța penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală conform art. 113 CP.',
      complementary: 'Verificare măsuri preventive (reținere 24h).',
      retainsDoc: 'Conducere la sediu + PV constatare infracțiune flagrantă.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Legea 217/2003 art. 47',
      keywords: 'incalcare ordin protectie opp violenta domestica apropiere victima contactare 217/2003 art 47 infractiune'
    },

    // === LEGEA 4/2008 — STADIOANE & COMPETIȚII SPORTIVE ===
    {
      id: 'l4-stadion-alcool-pirotehnice', cat: 'op', actId: 'l4', branch: ['igjr', 'op'], defaultModel: 'igjr',
      law: 'Legea 4/2008', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/311788',
      prevArt: 'art. 20 lit. c), g), h)', sancArt: 'art. 22 lit. b)–c)',
      title: 'Acces pe stadion în stare de ebrietate, introducere băuturi alcoolice sau obiecte interzise / pătrundere pe teren',
      classification: 'Contravenție la competiții și jocuri sportive (interdicție acces + plată ½ din minim în 48 de ore)',
      legalSummary: 'Încercarea sau pătrunderea în arena sportivă sub influența alcoolului, introducerea de băuturi alcoolice ori obiecte interzise, aruncarea cu obiecte spre teren/spectatori sau pătrunderea pe suprafața de joc. Termenul special pentru plata a jumătate din minimul amenzii este de 48 de ore conform formei consolidate a Legii nr. 4/2008.',
      fieldGuide: 'Consemnează în modelul „⚔️ PV Jandarmerie” competiția, arena, sectorul/tribuna, termenul special de 48 de ore pentru plata a ½ din minim și sancțiunea complementară de interzicere a accesului la competiții sportive (6 luni–1 an sau 1–3 ani, după gravitate). Dacă folosește/deține materiale pirotehnice interzise (torțe, fumigene, petarde F2–F4/P1) → verifică infracțiunea art. 37 L. 126/1995!',
      competenceConst: 'Jandarmeria Română, Poliția Română',
      competenceApply: 'Agentul constatator',
      minLei: 500, maxLei: 1500, halfIn15Days: true, paymentDeadlineHours: 48,
      minorRule: '14–18 ani: limite reduse la ½.',
      complementary: 'Interzicerea accesului la competițiile sportive de genul celei la care a săvârșit fapta (6 luni–1 an / 1–3 ani). Plată ½ din minim în 48 de ore (derogare Legea 4/2008).',
      retainsDoc: 'Evacuare din arena sportivă; confiscare obiecte interzise.',
      pvDescTemplate: 'Cu ocazia desfășurării competiției sportive ___ pe stadionul ___, a pătruns/încercat să pătrundă în arena sportivă având asupra sa ___ / în stare vădită de ebrietate / a pătruns pe suprafața de joc.',
      source: 'legislatie.just.ro — Legea 4/2008 (formă consolidată ID 311788) art. 20–22',
      keywords: 'stadion meci competitie sportiva jandarmerie suporteri galerie alcool torte fumigene interdictie acces teren 4/2008 48 ore'
    },

    // === OUG 92/2021 — DEȘEURI & LEGEA 50/1991 — CONSTRUCȚII ===
    {
      id: 'oug92-abandonare-deseuri', cat: 'silvic', actId: 'oug92', branch: ['op', 'igjr', 'general'], defaultModel: 'general',
      law: 'OUG 92/2021', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/245846',
      prevArt: 'art. 20 alin. (3)–(4)', sancArt: 'art. 62 alin. (1) lit. b)',
      title: 'Abandonarea, aruncarea sau eliminarea deșeurilor în afara spațiilor autorizate',
      classification: 'Contravenție privind protecția mediului și regimul deșeurilor',
      legalSummary: 'Abandonarea, aruncarea sau ascunderea deșeurilor de orice fel în afara spațiilor autorizate (câmp, marginea drumurilor, cursuri de apă). Atenție: incendierea sau îngroparea deșeurilor constituie INFRACȚIUNE (art. 66 OUG 92/2021)!',
      fieldGuide: 'Fotografiază deșeurile, autovehiculul utilizat la descărcare și coordonatele/locul exact. Dacă deșeurile au fost incendiate sau îngropate → sesizare penală art. 66 OUG 92/2021!',
      competenceConst: 'Garda Națională de Mediu, Poliția Română, Jandarmeria, Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 30000, maxLei: 45000, halfIn15Days: true,
      minorRule: '14–18 ani: limite reduse la ½. Pentru persoane juridice (PJ): 50.000–70.000 lei.',
      complementary: 'Confiscarea autovehiculului/mijlocului folosit la săvârșirea contravenției (art. 62 alin. 2) și obligația ridicării/curățării terenului.',
      retainsDoc: 'Verificare măsură confiscare vehicul + informare Garda de Mediu.',
      pvDescTemplate: 'A abandonat / aruncat cantitatea de aprox. ___ kg/mc deșeuri (tip: ___) din autovehiculul nr. ___ pe terenul situat în ___, în afara spațiilor autorizate.',
      source: 'legislatie.just.ro — OUG 92/2021 art. 20 & art. 62',
      keywords: 'deseuri gunoi moloz abandonare aruncare mediu incendiere ardere ingropare confiscare vehicul 92/2021'
    },
    {
      id: 'l50-constructii-fara-autorizatie', cat: 'silvic', actId: 'l50', branch: ['general', 'op'], defaultModel: 'general',
      law: 'Legea 50/1991 (r)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/1573',
      prevArt: 'art. 26 alin. (1) lit. a)', sancArt: 'art. 26 alin. (2)',
      title: 'Executarea sau desființarea lucrărilor de construcții fără autorizație de construire / desființare',
      classification: 'Contravenție privind disciplina în construcții',
      legalSummary: 'Executarea ori desființarea, totală sau parțială, fără autorizație a lucrărilor prevăzute de art. 3 din Legea 50/1991 sau cu nerespectarea autorizației și proiectului tehnic. (În zone protejate / monumente istorice → verifică infracțiunea art. 24!).',
      fieldGuide: 'Consemnează stadiul exact al lucrărilor, dimensiunile estimative, adresa/nr. cadastral și dispune oprirea imediată a lucrărilor neautorizate.',
      competenceConst: 'Poliția Locală (disciplina în construcții), Inspectoratul de Stat în Construcții (ISC), primar/împuterniciți',
      competenceApply: 'Agentul constatator',
      minLei: 1000, maxLei: 100000, halfIn15Days: true,
      minorRule: 'Aplicabil beneficiarilor / executanților majori și persoanelor juridice.',
      complementary: 'Oprirea executării lucrărilor și stabilirea termenului de intrare în legalitate sau desființare (art. 28).',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'A executat lucrări de construire/extindere constând în ___ la imobilul situat în ___, fără a deține autorizație de construire emisă de autoritatea competentă.',
      source: 'legislatie.just.ro — Legea 50/1991 art. 26',
      keywords: 'constructii constructie autorizatie construire demolare santier disciplina urbanism isc 50/1991'
    },

    // === OUG 195/2002 — COMPLETĂRI RUTIERE ESENȚIALE (VITEZĂ, STAȚIONARE, ANVELOPE, FOLII, PIETONI) ===
    {
      id: 'rut-viteza-10-30', cat: 'rutier', actId: 'oug195', branch: ['rutiera', 'op'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/41076',
      prevArt: 'art. 108 alin. (1) lit. a) pct. 4 / lit. b) pct. 2', sancArt: 'art. 99 alin. (2) / art. 100 alin. (2)',
      title: 'Depășirea limitei maxime de viteză cu 10–20 km/h (Cl. I) sau 21–30 km/h (Cl. II)',
      classification: 'Contravenție rutieră (2–3 pct. Cl. I · 4–5 pct. Cl. II)',
      legalSummary: 'Depășirea cu 10–20 km/h a vitezei maxime admise pe sectorul de drum se sancționează cu 2–3 puncte-amendă (Clasa I); depășirea cu 21–30 km/h se sancționează cu 4–5 puncte-amendă (Clasa II).',
      fieldGuide: 'Notează obligatoriu în rubricile „Mijloc tehnic omologat” din Wizard PV (model Rutieră): tipul/seria aparatului radar, seria buletinului de verificare metrologică, viteza măsurată și limita sectorului de drum!',
      competenceConst: 'Poliția Rutieră', competenceApply: 'Polițistul rutier',
      pointsMin: 2, pointsMax: 5, penalPoints: 2, halfIn15Days: true,
      minorRule: '16–18 ani (cat. AM/A1/B1): limite reduse la ½.',
      complementary: 'Fără reținere permis (doar puncte-amendă; verifică pragul de +50 km/h pentru suspendare!).',
      retainsDoc: 'Nu se reține permisul.',
      pvDescTemplate: 'A condus autovehiculul cu nr. ___ pe drumul ___, fiind înregistrat de aparatul radar seria ___ cu viteza de ___ km/h pe un sector cu limita de ___ km/h (+___ km/h).',
      source: 'legislatie.just.ro — OUG 195/2002 art. 99–100, 108',
      keywords: 'viteza radar depasire limita 10 20 30 km/h clasa I II pistol radar metrologie 195/2002'
    },
    {
      id: 'rut-viteza-peste-50', cat: 'rutier', actId: 'oug195', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/41076',
      prevArt: 'art. 102 alin. (3) lit. e) / alin. (4)', sancArt: 'art. 102 alin. (3) / (4)',
      title: 'Depășirea vitezei maxime admise cu peste 50 km/h (90 zile) sau peste 70 km/h (120 zile suspendare)',
      classification: 'Contravenție rutieră Clasa IV (9–20 pct. amendă + suspendare permis 90/120 zile)',
      legalSummary: 'Depășirea cu mai mult de 50 km/h a vitezei maxime admise atrage amenda din Clasa IV (9–20 puncte) și suspendarea exercitării dreptului de a conduce pe 90 de zile; la depășirea cu peste 70 km/h, suspendarea este de 120 de zile.',
      fieldGuide: 'Eliberează DOVADĂ ÎNLOCUITOARE CU DREPT DE CIRCULAȚIE 15 ZILE (art. 111 alin. 3 OUG 195/2002) și completează exact seria radarului + buletinul de verificare metrologică în Wizard PV!',
      competenceConst: 'Poliția Rutieră', competenceApply: 'Polițistul rutier',
      pointsMin: 9, pointsMax: 20, penalPoints: 0, halfIn15Days: true,
      minorRule: '16–18 ani: limite amendă la ½; suspendarea permisului rămâne aplicabilă.',
      complementary: 'Reținere permis de conducere — suspendare 90 zile (>50 km/h) sau 120 zile (>70 km/h).',
      dovada: 'CU drept de circulație 15 zile',
      retainsDoc: 'Permis de conducere (cu dovadă 15 zile).',
      pvDescTemplate: 'A condus autovehiculul cu nr. ___ pe drumul ___, fiind înregistrat de aparatul radar seria ___ cu viteza de ___ km/h pe un sector cu limita de ___ km/h (depășire cu ___ km/h peste limita legală).',
      source: 'legislatie.just.ro — OUG 195/2002 art. 102 alin. (3) lit. e) & alin. (4)',
      keywords: 'viteza radar peste 50 70 km/h suspendare permis 90 120 zile clasa IV dovada 15 zile 195/2002'
    },
    {
      id: 'rut-oprire-stationare', cat: 'rutier', actId: 'oug195', branch: ['rutiera', 'op', 'general'], defaultModel: 'rutiera',
      law: 'OUG 195/2002 & HG 1391/2006', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/41076',
      prevArt: 'art. 142–143 RA-OUG 195/2002', sancArt: 'art. 99 alin. (2) / art. 100 alin. (2)',
      title: 'Oprirea sau staționarea neregulamentară (trotuar, trecere pietoni, intersecție, zonă indicator)',
      classification: 'Contravenție rutieră (Oprire: 2–3 pct. · Staționare: 4–5 pct.)',
      legalSummary: 'Oprirea voluntară în locuri interzise (pe trecerea de pietoni sau la mai puțin de 25 m, în intersecții, în zona indicatorului „Oprirea interzisă”, pe trotuar fără spațiu de 1 m) ori staționarea neregulamentară peste 5 minute.',
      fieldGuide: 'Precizează exact reperul (indicator, distanța față de trecerea de pietoni / intersecție, dacă este blocat trotuarul sau accesul). În lipsa conducătorului auto se aplică procedura comunicării / invitării proprietarului (art. 39 OUG 195/2002).',
      competenceConst: 'Poliția Rutieră, Poliția Locală (în competența stabilită de Legea 155/2010)',
      competenceApply: 'Agentul constatator',
      pointsMin: 2, pointsMax: 5, penalPoints: 2, halfIn15Days: true,
      minorRule: 'Aplicabil conducătorilor auto.',
      complementary: 'Ridicarea vehiculului în cazurile prevăzute de regulamentul local / art. 64 OUG 195/2002.',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'A oprit / staționat neregulamentar autovehiculul cu nr. ___ pe str. ___ (în zona indicatorului „Oprirea/Staționarea interzisă” / pe trotuar / la mai puțin de 25 m de trecerea de pietoni).',
      source: 'legislatie.just.ro — OUG 195/2002 & HG 1391/2006 art. 142–143',
      keywords: 'oprire stationare parcare neregulamentara trotuar trecere pietoni intersectie ridicare auto 195/2002'
    },
    {
      id: 'rut-anvelope-iarna', cat: 'rutier', actId: 'oug195', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/41076',
      prevArt: 'art. 102 alin. (1) pct. 28', sancArt: 'art. 102 alin. (1)',
      title: 'Circulația fără anvelope de iarnă pe drumuri acoperite cu zăpadă, gheață sau polei',
      classification: 'Contravenție rutieră Clasa IV (9–20 pct. amendă + reținere certificat înmatriculare)',
      legalSummary: 'Conducerea autovehiculului pe drumurile publice acoperite cu zăpadă, gheață sau polei fără ca acesta să fie dotat cu anvelope de iarnă (marcate M+S / M.S. / M&S), iar pentru vehiculele >3,5 t fără anvelope de iarnă pe axa de tracțiune ori lanțuri antiderapante.',
      fieldGuide: 'Atenție: obligația depinde de STAREA DRUMULUI (zăpadă, gheață, polei), NU de o dată calendaristică fixă! Menționează expres în PV starea carosabilului și marcajul anvelopelor constatate.',
      competenceConst: 'Poliția Rutieră', competenceApply: 'Polițistul rutier',
      pointsMin: 9, pointsMax: 20, penalPoints: 0, halfIn15Days: true,
      minorRule: '16–18 ani: limite amendă la ½.',
      complementary: 'Reținerea certificatului de înmatriculare (art. 112 alin. 1 lit. h^1) cu dovadă înlocuitoare fără drept de circulație.',
      dovada: 'FĂRĂ drept de circulație',
      retainsDoc: 'Certificat de înmatriculare.',
      pvDescTemplate: 'A condus autovehiculul cu nr. ___ pe drumul ___ acoperit cu zăpadă/gheață/polei, fără a fi echipat cu anvelope de iarnă (fără marcaj M+S / M&S pe roțile ___).',
      source: 'legislatie.just.ro — OUG 195/2002 art. 102 alin. (1) pct. 28',
      keywords: 'anvelope cauciucuri iarna zapada gheata polei m+s lanturi certificat inmatriculare 195/2002'
    },
    {
      id: 'rut-folii-geamuri', cat: 'rutier', actId: 'oug195', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/41076',
      prevArt: 'art. 102 alin. (1) pct. 35', sancArt: 'art. 102 alin. (1)',
      title: 'Aplicarea de folii neomologate / tratamente chimice pe parbriz, lunetă ori geamuri laterale',
      classification: 'Contravenție rutieră Clasa IV (9–20 pct. amendă + reținere certificat înmatriculare)',
      legalSummary: 'Aplicarea pe parbriz, geamuri laterale față sau lunetă a unor folii neomologate RAR care restrâng sau estompează vizibilitatea conducătorului auto din interior sau din exterior.',
      fieldGuide: 'Verifică existența marcajului de omologare RAR și a certificatului de conformitate. Reține certificatul de înmatriculare cu dovadă 15 zile (art. 112 alin. 1 lit. l).',
      competenceConst: 'Poliția Rutieră', competenceApply: 'Polițistul rutier',
      pointsMin: 9, pointsMax: 20, penalPoints: 0, halfIn15Days: true,
      minorRule: '16–18 ani: limite amendă la ½.',
      complementary: 'Reținerea certificatului de înmatriculare cu dovadă cu drept de circulație 15 zile.',
      dovada: 'CU drept de circulație 15 zile',
      retainsDoc: 'Certificat de înmatriculare.',
      pvDescTemplate: 'A condus autovehiculul cu nr. ___ având aplicate pe geamurile laterale față / parbriz folii neomologate RAR care reduc vizibilitatea, fără certificat de conformitate.',
      source: 'legislatie.just.ro — OUG 195/2002 art. 102 alin. (1) pct. 35',
      keywords: 'folii geamuri fumurii neomologate rar parbriz vizibilitate certificat inmatriculare 195/2002'
    },
    {
      id: 'rut-pietoni-traversare', cat: 'rutier', actId: 'oug195', branch: ['rutiera', 'op', 'general'], defaultModel: 'rutiera',
      law: 'OUG 195/2002 & HG 1391/2006', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/41076',
      prevArt: 'art. 72 alin. (3)–(4) OUG 195/2002', sancArt: 'art. 99 alin. (1) pct. 3',
      title: 'Traversarea drumului public de către pietoni prin loc nepermis sau pe culoarea roșie a semaforului',
      classification: 'Contravenție rutieră Clasa I (2–3 puncte-amendă)',
      legalSummary: 'Traversarea părții carosabile de către pietoni prin alte locuri decât cele permise, fără asigurare, pe culoarea roșie a semaforului ori prin fața/spatele vehiculelor de transport public oprite în stație.',
      fieldGuide: 'Pentru pietoni nu se completează rubricile vehicul/permis (sau se lasă goale). Se poate aplica avertisment sau amendă Clasa I (2–3 pct.).',
      competenceConst: 'Poliția Rutieră, Poliția de Ordine Publică, Poliția Locală',
      competenceApply: 'Agentul constatator',
      pointsMin: 2, pointsMax: 3, penalPoints: 0, halfIn15Days: true,
      minorRule: 'Sub 14 ani: nu răspunde; 14–18 ani: limite reduse la ½.',
      complementary: 'Fără măsuri complementare.',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'În calitate de pieton, a traversat partea carosabilă a str. ___ prin loc nepermis / pe culoarea roșie a semaforului destinat pietonilor, fără a respecta regulile de circulație.',
      source: 'legislatie.just.ro — OUG 195/2002 art. 72 & art. 99',
      keywords: 'pieton pietoni traversare loc nepermis semafor rosu zebra trecere 195/2002'
    }
  ];

  /* ---------- Bibliotecă Tipizate & Modele (Completate fictiv + Necompletate/Albe) ---------- */
  var TIPIZATE = [
    {
      id: 'tpl-pv-silvic', kind: 'pv', branch: 'op', icon: '🌲',
      title: 'Exemplu fictiv de speță silvică — Anexele 1, 2 și 3 (Legea 171/2010)',
      subtitle: 'Speță demonstrativă contravențională (3,85 m³ < pragul penal de 5,01 m³); macheta nu este formular oficial verificat.',
      pvModel: 'silvic',
      samplePv: {
        model: 'silvic', series: 'CCS', number: '0048219', locality: 'Vatra Dornei', county: 'Suceava',
        agentName: 'Ag. șef Matei Cristian', agentUnit: 'Poliția Municipiului Vatra Dornei', court: 'Judecătoria Vatra Dornei',
        fullName: 'Rusu Gheorghe (exemplu fictiv)', idType: 'C.I.', idSeries: 'SV', idNumber: '778899', idIssuedBy: 'SPCLEP Vatra Dornei',
        cnp: '1820714330121', domCity: 'Vatra Dornei', domStr: 'Str. Forestierului', domNr: '9', domCounty: 'Suceava',
        citizenship: 'Română', nationality: 'Română', plateNo: 'SV-44-LMN', carMake: 'Iveco Daily 35C15',
        silvicAviz: 'Lipsă aviz SUMAL 2.0 (verificat Inspectorul Pădurii)', silvicSpecies: 'Molid (Picea abies)', silvicSort: 'Lemn rotund buștean gater',
        silvicVolume: '3,85 m³', silvicDamage: '2.695 lei (calcul Ocol Silvic)', silvicDamageBeneficiary: 'Ocolul Silvic Vatra Dornei',
        silvicOwner: 'Rusu Gheorghe (exemplu fictiv)', silvicRetainedFrom: 'Rusu Gheorghe (conducător auto)',
        silvicCustodian: 'Ocolul Silvic Vatra Dornei', silvicStoragePlace: 'Depozit Central Ocol Silvic Vatra Dornei',
        silvicHasRetention: true,
        silvicItems: [{ id: 'si_tpl_1', desc: '3,85 m³ lemn rotund molid fără proveniență legală', qty: '3,85', unit: 'm³', valueLei: '2695', category: '6.1' }],
        actPlace: 'DN17, km 156+400, comuna Iacobeni, jud. Suceava',
        offenseIds: ['silv-transport-fara-aviz'], objections: 'Nu am obiecțiuni, am încărcat fără a genera avizul.'
      }
    },
    {
      id: 'tpl-pv-igpf', kind: 'pv', branch: 'igpf', icon: '🛂',
      title: 'Exemplu fictiv PV — Poliția de Frontieră (IGPF)',
      subtitle: 'Speță demonstrativă. PDF-ul arhivat în proiect nu este confirmat ca formular oficial curent.',
      pvModel: 'igpf',
      samplePv: {
        model: 'igpf', series: 'K', number: '0325451', locality: 'Nădlac', county: 'Arad',
        agentName: 'Ag. șef pr. Ionescu Mihai', agentUnit: 'S.P.F. Nădlac', court: 'Judecătoria Arad',
        fullName: 'Popescu Andrei (exemplu fictiv)', idType: 'C.I.', idSeries: 'TM', idNumber: '123456', idIssuedBy: 'SPCLEP Timișoara',
        cnp: '1950412350129', domCity: 'Timișoara', domStr: 'Bd. Eroilor', domNr: '14', domBl: 'B2', domApt: '8', domCounty: 'Timiș',
        citizenship: 'Română', nationality: 'Română', actPlace: 'Zona fâșiei de protecție frontieră, sector Nădlac, bornele B-14/B-15',
        offenseIds: ['igpf-zona-frontiera'], objections: 'Recunosc fapta, nu am știut că este necesar aviz.'
      }
    },
    {
      id: 'tpl-pv-rutiera', kind: 'pv', branch: 'rutiera', icon: '🚗',
      title: 'Exemplu fictiv PV rutier — Ordin MAI 125/2018 Anexa nr. 1 (constatare directă)',
      subtitle: 'Speță demonstrativă Anexa 1; macheta nu reproduce facsimilul oficial.',
      pvModel: 'rutiera',
      samplePv: {
        model: 'rutiera', rutieraAnnex: 'anexa1', series: 'PR', number: '1048291', locality: 'Cluj-Napoca', county: 'Cluj',
        agentName: 'Ag. pr. Marin Vlad', agentUnit: 'Biroul Rutier Cluj-Napoca', court: 'Judecătoria Cluj-Napoca',
        fullName: 'Vasile Radu (exemplu fictiv)', idType: 'C.I.', idSeries: 'CJ', idNumber: '654321', idIssuedBy: 'SPCLEP Cluj-Napoca',
        cnp: '1900515120013', domCity: 'Cluj-Napoca', domStr: 'Str. Memorandumului', domNr: '22', domCounty: 'Cluj',
        citizenship: 'Română', nationality: 'Română', plateNo: 'CJ-99-XYZ', carMake: 'Dacia Logan',
        actPlace: 'DN1C, km 14+200, sensul de mers spre Gherla',
        offenseIds: ['rut-centura', 'rut-telefon'], objections: 'Nu am obiecțiuni.'
      }
    },
    {
      id: 'tpl-pv-rutiera-anexa2', kind: 'pv', branch: 'rutiera', icon: '📸',
      title: 'Exemplu fictiv PV rutier — Ordin MAI 125/2018 Anexa nr. 2 (exclusiv mijloace tehnice)',
      subtitle: 'Speță demonstrativă Anexa 2 (radar / cameră fără oprire, confirmare conducător art. 39 OUG 195/2002).',
      pvModel: 'rutiera',
      samplePv: {
        model: 'rutiera', rutieraAnnex: 'anexa2', series: 'PR', number: '2089140', locality: 'București', county: 'Sector 1',
        agentName: 'Ag. șef Stanciu Bogdan', agentUnit: 'Brigada Rutieră București', court: 'Judecătoria Sector 1 București',
        fullName: 'Dobre Mihai (exemplu fictiv)', idType: 'C.I.', idSeries: 'RX', idNumber: '456789', idIssuedBy: 'SPCEP S1',
        cnp: '1870610410018', domCity: 'București', domStr: 'Bd. Aviatorilor', domNr: '18', domCounty: 'Sector 1',
        citizenship: 'Română', nationality: 'Română', plateNo: 'B-123-EXM', carMake: 'Skoda Octavia',
        radarDevice: 'TruCAM II #1042', radarCert: 'BVM BRML nr. 04215/2026', radarValue: '84 km/h (limită 50 km/h)',
        techRecordRef: 'CLIP-2026-00412', techLocationKm: 'A1 km 42+300, sens Pitești → București',
        driverConfirmedBy: 'Comunicare proprietar înregistrată nr. 14201 / 05.12.2026 (art. 39 OUG 195/2002)',
        actPlace: 'Autostrada A1, km 42+300',
        offenseIds: ['rut-viteza-31-40']
      }
    },
    {
      id: 'tpl-pv-op-martor', kind: 'pv', branch: 'op', icon: '🛡️',
      title: 'Exemplu fictiv de speță — Ordine Publică (Legea 61/1991 modif. L. 92/2026)',
      subtitle: 'Exemplu didactic pentru analiza art. 19 OG 2/2001 și cuantumurile 2026; nu este formular oficial.',
      pvModel: 'op',
      samplePv: {
        model: 'op', series: 'OP', number: '448120', locality: 'Brașov', county: 'Brașov',
        agentName: 'Ag. Dumitrescu Elena', agentUnit: 'Secția 2 Poliție Brașov', court: 'Judecătoria Brașov',
        fullName: 'Georgescu Dan (exemplu fictiv)', idType: 'C.I.', idSeries: 'BV', idNumber: '778899', idIssuedBy: 'SPCLEP Brașov',
        cnp: '1880210080015', domCity: 'Brașov', domStr: 'Str. Republicii', domNr: '40', domBl: '12', domApt: '4', domCounty: 'Brașov',
        citizenship: 'Română', nationality: 'Română', actPlace: 'Imobilul din Brașov, Str. Republicii nr. 40, sc. A',
        offenseIds: ['op-liniste-noapte'], absentOrRefuses: true, absentReason: 'refuză să semneze',
        hasWitness: true, witName: 'Stan Maria (exemplu fictiv)', witCity: 'Brașov', witStr: 'Str. Republicii', witNr: '40', witCounty: 'Brașov',
        witIdType: 'C.I.', witIdSeries: 'BV', witIdNr: '112233', objections: 'Contravenientul a refuzat să formuleze obiecțiuni și să semneze.'
      }
    },
    {
      id: 'tpl-pv-minor', kind: 'pv', branch: 'op', icon: '⚠️',
      title: 'Exemplu fictiv — contravenient minor 14–18 ani',
      subtitle: 'Speță didactică pentru verificarea regulilor privind minorii; nu este formular oficial.',
      pvModel: 'op',
      samplePv: {
        model: 'op', series: 'OP', number: '519002', locality: 'Iași', county: 'Iași',
        agentName: 'Ag. șef Stoica Bogdan', agentUnit: 'Secția 3 Poliție Iași', court: 'Judecătoria Iași',
        fullName: 'Ilie Rareș (exemplu fictiv minor)', idType: 'C.I.', idSeries: 'IS', idNumber: '334455', idIssuedBy: 'SPCLEP Iași',
        cnp: '5100320120023', domCity: 'Iași', domStr: 'Str. Copou', domNr: '5', domCounty: 'Iași',
        citizenship: 'Română', nationality: 'Română', actPlace: 'Parcul Copou, aleea centrală',
        offenseIds: ['op-alcool-public'], objections: 'Regret fapta. Se comunică copie și reprezentantului legal.'
      }
    },
    {
      id: 'tpl-pv-igjr', kind: 'pv', branch: 'igjr', icon: '🔰',
      title: 'Exemplu fictiv PV — Jandarmeria Română (Legea 4/2008 · termen 48h)',
      subtitle: 'Speță demonstrativă competiție sportivă (interdicție acces + termen special plată 48 de ore).',
      pvModel: 'igjr',
      samplePv: {
        model: 'igjr', series: 'JR', number: '209114', locality: 'București', county: 'București',
        agentName: 'Plt. maj. Petrescu Andrei', agentUnit: 'D.G.J.M.B. — Detașamentul 3', court: 'Judecătoria Sector 2 București',
        fullName: 'Munteanu Alex (exemplu fictiv)', idType: 'C.I.', idSeries: 'RX', idNumber: '908070', idIssuedBy: 'SPCEP S2',
        cnp: '1930714420016', domCity: 'București', domStr: 'Șos. Pantelimon', domNr: '112', domCounty: 'București Sector 2',
        citizenship: 'Română', nationality: 'Română', actPlace: 'Zona de acces poarta B — Arena Națională',
        igjrMission: 'Meci fotbal Liga 1 — Arena Națională, Peluza Nord', igjrStadiumBan: '1 an (art. 22 Legea nr. 4/2008)',
        offenseIds: ['igjr-stadion-pirotehnice'], objections: 'Nu am obiecțiuni.'
      }
    },
    {
      id: 'tpl-pv-igsu', kind: 'pv', branch: 'igsu', icon: '🚒',
      title: 'Exemplu fictiv PV — Inspectoratul pentru Situații de Urgență (ISU)',
      subtitle: 'Speță demonstrativă; structura formularului oficial curent nu a fost verificată.',
      pvModel: 'igsu',
      samplePv: {
        model: 'igsu', series: 'ISU', number: '008412', locality: 'Sibiu', county: 'Sibiu',
        agentName: 'Plt. adj. Sava Cristian', agentUnit: 'I.S.U. „Cpt. Dumitru Croitoru” Sibiu', court: 'Judecătoria Sibiu',
        fullName: 'Tudor Gheorghe (exemplu fictiv)', idType: 'C.I.', idSeries: 'SB', idNumber: '445566', idIssuedBy: 'SPCLEP Sibiu',
        cnp: '1750918320017', domCity: 'Sibiu', domStr: 'Str. Lungă', domNr: '78', domCounty: 'Sibiu',
        citizenship: 'Română', nationality: 'Română', actPlace: 'Teren extravilan limitrof DJ106, com. Șelimbăr',
        offenseIds: ['isu-ardere-vegetatie'], objections: 'Am stins focul imediat după avertizare.'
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
        'Eliberată astăzi, 10.12.2026, ora 10:15, numitului Vasile Radu (exemplu fictiv), C.N.P. 1900515120013, cu domiciliul în Cluj-Napoca, Str. Memorandumului nr. 22, căruia i s-a reținut:\n' +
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
        'Cazuri de legitimare: încălcarea legii, suspiciuni rezonabile privind pregătirea/săvârșirea unei fapte ilegale, zone cu risc sau perimetre restricționate, martori ai unei fapte.',
        'Controlul corporal și al bagajelor: se efectuează de regulă de o persoană de același sex, strict pentru prevenirea riscului (arme/obiecte periculoase) sau descoperirea bunurilor provenite din fapte ilicite; dacă se ridică bunuri, se întocmește PV de ridicare.',
        'Conducerea la sediu: justificată când nu se poate stabili identitatea pe loc, persoana are comportament violent/pune în pericol ordinea publică sau există indicii de infracțiune. Se consemnează obligatoriu ora sosirii și ora plecării în registrul unității!',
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
        'Nulitate absolută (art. 17 — instanța anulează chiar și din oficiu): 1) nume/prenume agent; 2) nume/prenume contravenient (sau denumire/sediu PJ); 3) fapta săvârșită (descriere concretă, nu doar numărul articolului!); 4) data comiterii faptei; 5) semnătura agentului constatator.',
        'Descrierea faptei: scrie concret CE a făcut, UNDE, CÂND și CUM — nu copia doar textul abstract al articolului (instanțele anulează PV-urile generice).',
        'Martor asistent (art. 19): obligatoriu când contravenientul lipsește/refuză să semneze. Alt polițist/jandarm din echipaj NU poate fi martor! Dacă nu există martor, scrie motivul concret (ora, lipsa trecătorilor, refuzul persoanelor prezente).',
        'Minori (art. 11): sub 14 ani = NU răspunde contravențional; 14–18 ani = limitele minime și maxime ale amenzii se reduc automat la ½.',
        'Comunicarea (art. 25–27): dacă nu se înmânează pe loc, se comunică în max. 2 luni (altfel se prescrie executarea) — prin poștă cu aviz de primire, apoi prin afișare la domiciliu cu PV de afișare.'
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
        'Formularul de evaluare a riscului: se completează OBLIGATORIU la fiecare intervenție de violență domestică. La ≥2 răspunsuri „DA” la întrebările 1–7 sau ≥4 răspunsuri „DA” în total → risc iminent!',
        'Emiterea OPP (valabil 5 zile): poți dispune evacuarea temporară a agresorului (chiar dacă este proprietarul locuinței!), păstrarea unei distanțe minime, interzicerea contactului și predarea armelor.',
        'Opoziția victimei: dacă victima refuză emiterea OPP deși există risc iminent, se consemnează expres sub semnătură în procesul-verbal.',
        'Înaintarea către parchet: OPP + dovezile se transmit procurorului în max. 24 de ore (confirmare în 48 h). Încălcarea OPP de către agresor este INFRACȚIUNE (art. 47)!'
      ],
      pitfalls: 'Greșeală frecventă: părăsirea locului fără completarea Formularului de evaluare a riscului pe motiv că „s-au împăcat”.'
    },
    {
      id: 'guide-flagrant', icon: '🚨', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr'],
      title: 'Constatarea infracțiunii flagrante & conservarea probelor (art. 293 CPP)',
      legalRef: 'Codul de Procedură Penală art. 61 & art. 293',
      summary: 'Delimitarea contravenție vs. infracțiune, protejarea câmpului infracțional, ridicarea obiectelor și întocmirea PV de constatare a infracțiunii.',
      keyPoints: [
        'Nu aplica PV contravențional când fapta este infracțiune! (ex.: alcoolemie >0,80 g/l sânge / >0,40 mg/l aer, conducere fără permis, ultraj art. 257 CP, armă albă art. 372 CP, pirotehnice F2–F4 art. 37 L. 126/1995).',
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
        'Praguri alcoolemie (aer expirat): 0,01–0,40 mg/l alcool pur în aerul expirat → CONTRAVENȚIE (Cl. IV, 9–20 pct. + suspendare permis 90 zile, dovadă FĂRĂ drept de circulație). Peste 0,40 mg/l → recoltare obligatorie probe biologice pentru infracțiunea art. 336 CP (>0,80 g/l în sânge).',
        'Dreptul la recoltare sânge: chiar între 0,01–0,40 mg/l, conducătorul auto poate solicita recoltarea de mostre biologice pentru stabilirea alcoolemiei în sânge.',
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
        'Ieșirea minorilor români (L. 248/2005 art. 30): cu ambii părinți; sau cu un părinte + declarația notarială a celuilalt (sau hotărâre definitivă / certificat deces); sau cu însoțitor major + declarația ambilor părinți + cazier judiciar însoțitor (excepție: minorul ≥16 ani care călătorește neînsoțit cu acordul părinților pentru studii/concurs/tratament sau domiciliu în străinătate, conform modificărilor în vigoare).',
        'Control documente (PRADO / MRZ): verifică valabilitatea, integritatea fizică, fotografia (morfologie față), cifrele de control MRZ și elementele UV/microtext.',
        'Cetățeni terți (OUG 194/2002): verifică regula 90 zile în orice interval de 180 zile (spațiul Schengen), viza/permisul de ședere și scopul călătoriei.',
        'Zona de frontieră: accesul în fâșia de protecție și pescuitul în apele de frontieră necesită avizul șefului S.P.F. competent (OUG 105/2001).'
      ],
      pitfalls: 'Greșeală frecventă: neverificarea traducerii/apostilei declarațiilor emise în străinătate sau a expirării pașaportului cetățeanului terț (<3 luni după ieșire).'
    },
    {
      id: 'guide-silvic-sumal', icon: '🌲', branch: ['all', 'op', 'rutiera', 'igjr', 'igpf', 'general'],
      title: 'Controlul transporturilor de materiale lemnoase — SUMAL 2.0, praguri și custodie',
      legalRef: 'Legea 171/2010 art. 19 · Legea 331/2024 art. 108, 151–152 · OUG 63/2025 · HG 497/2020',
      summary: 'Verificarea documentelor și provenienței, delimitarea contravenției de infracțiune, cubajul tehnic și circuitul confiscării/custodiei.',
      sourceUrls: ['https://legislatie.just.ro/Public/DetaliiDocument/312599', 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248', 'https://mmediu.ro/transparenta/proiecte-acte-normative/ministerul-mediului-apelor-si-padurilor-supune-consultarii-publice-proiectul-de-hotarare-a-guvernului-privind-privind-aprobarea-normelor-metodologice-referitoare-la-provenienta-lemnului-trasabilita/'],
      keyPoints: [
        'La data de 11.12.2026 sistemul aplicabil este SUMAL 2.0. Verifică avizul și datele disponibile pentru vehicul/ansamblu, emitent, stare, moment, origine, destinație, specie, sortiment și volum. Nu presupune un număr fix de fotografii sau existența permanentă a tuturor datelor GPS.',
        'Separă lipsa documentului specific de transport, lipsa provenienței legale și diferența dintre aviz și volumul/specia constatată. Verifică toleranțele, contragerile și excepțiile din normele aplicabile.',
        'Pentru transport fără document ori fără proveniență legală, ipotezele contravenționale din art. 19 alin. (2) L. 171/2010 acoperă, în condițiile textului, volume de 0,1–5,00 mc. Nu confunda lipsa documentului cu lipsa provenienței legale.',
        'Pragul penal al art. 151 alin. (2) L. 331/2024 începe la 5,01 mc: 5,01–10,00 mc (lit. a), 10,01–20,00 mc (lit. b), minimum 20,01 mc (lit. c).',
        'Art. 151 alin. (3): aviz legal, dar diferență de minimum 20% și nu mai puțin de 5,01 mc — ipoteză penală distinctă. Art. 151 alin. (4), modificat prin OUG 63/2025, tratează transportul repetat fără proveniență legală, minimum două fapte într-un an și volum cumulat peste 5,01 mc.',
        'Art. 151 alin. (5) impune confiscarea mijloacelor de transport folosite la infracțiunile de la alin. (2)–(4); nu extinde această confiscare automat la contravenții. Materialele confiscate în natură se predau în custodie ocolului silvic cel mai apropiat potrivit art. 152 alin. (1).',
        'Pentru contravenții, art. 19 alin. (10) stabilește persoana răspunzătoare în funcție de faptă; alin. (10^1) obligă identificarea proprietarului materialelor confiscate sau menționarea motivului imposibilității identificării.',
        'Cubajul/inventarierea tehnică se face cu personal silvic/specialist competent, cu consemnarea metodei, speciilor, sortimentelor, dimensiunilor, volumului și toleranțelor. Oprirea sau imobilizarea temporară are nevoie de temei concret.',
        'SUMAL 3.0 este proiect ministerial aflat în consultare publică la 08.05.2026, nu sistem operațional în vigoare la data verificării. Reconfirmă stadiul înainte de actualizări viitoare.',
        'Tăierea fără drept de arbori din FFN este infracțiune potrivit art. 143 L. 331/2024; valoarea prejudiciului stabilește varianta de pedeapsă, nu transformă automat fapta în contravenție. Art. 8 L. 171/2010 reglementează distinct ruperea/distrugerea/degradarea/scoaterea din rădăcini în condițiile lit. a) și faptele asupra vegetației forestiere din afara FFN la lit. b).'
      ],
      pitfalls: 'Pragul penal începe la 5,01 mc, nu la 10 mc. Nu confunda lipsa documentului cu lipsa provenienței legale. Nu aplica automat confiscarea vehiculului la contravenție. Nu folosi proiectul SUMAL 3.0 ca lege în vigoare și nu deduce legalitatea doar din forma unui marcaj de ciocan.'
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
      explain: 'Art. 17 OG 2/2001 sancționează cu nulitate absolută lipsa: numelui/prenumelui agentului, numelui/prenumelui contravenientului (sau PJ), faptei săvârșite, datei comiterii faptei și semnăturii agentului.'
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
      explain: 'Conform OG 2/2001 art. 11 alin. (2), minorul sub 14 ani nu răspunde, iar pentru minorul între 14 și 18 ani minimul și maximul amenzii se reduc la jumătate.'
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
      explain: 'Materialele lemnoase au regim special: separă lipsa documentului de lipsa provenienței, solicită cubaj competent când este necesar și verifică pragul penal de la 5,01 mc (art. 151 L. 331/2024), precum și confiscarea/custodia potrivit articolelor aplicabile. Modelul PV Silvic rămâne ciornă până la verificarea facsimilului oficial.'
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
  function matchesQuery(hayRaw, queryRaw) {
    var terms = normRo(queryRaw).trim().split(/\s+/).filter(Boolean);
    if (!terms.length) return true;
    var hay = normRo(hayRaw);
    return terms.every(function (t) {
      if (hay.indexOf(t) >= 0) return true;
      var st = roStem(t);
      if (st.length >= 4 && hay.indexOf(st) >= 0) return true;
      // Potrivire pentru perechi de alternanțe românești frecvente (lemnos ↔ lemnoase, exploziv ↔ explozive)
      if (st.length >= 5 && hay.indexOf(st.slice(0, st.length - 1)) >= 0) return true;
      return false;
    });
  }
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
    var cat = 'op';
    var actId = 'l61';
    if (o.isCrimeAlert) { cat = 'penal'; actId = 'cp'; }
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
    else if (/307\/2006|537\/2007/.test(lawL)) { cat = 'isu'; actId = 'l307'; }
    else if (/4\/2008/.test(lawL)) { cat = 'op'; actId = 'l4'; }
    else if (/126\/1995/.test(lawL)) { cat = 'altele'; actId = 'l126'; }
    else if (/2\/2001/.test(lawL)) { cat = 'procedura'; actId = 'og2'; }
    return Object.assign({}, o, {
      cat: o.cat || cat,
      actId: o.actId || actId,
      legalSummary: o.legalSummary || (o.classification + ' — ' + o.title + '. Temei: ' + o.prevArt + ' / ' + o.sancArt + ' din ' + o.law + '.'),
      fieldGuide: o.fieldGuide || ('Verifică competența (' + o.competenceConst + '), consemnează exact locul, data/ora și descrierea concretă a faptei în PV, respectând OG 2/2001 art. 16–19.')
    });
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
    return out;
  }

  return {
    CATEGORIES: CATEGORIES,
    ACTS: ACTS,
    EXTRA_OFFENSES: EXTRA_OFFENSES,
    TIPIZATE: TIPIZATE,
    QUICK_GUIDE: QUICK_GUIDE,
    RETRAINING_GUIDES: RETRAINING_GUIDES,
    RETRAINING_QUIZ: RETRAINING_QUIZ,
    normRo: normRo,
    roStem: roStem,
    matchesQuery: matchesQuery,
    searchActs: searchActs,
    getAllOffenses: getAllOffenses
  };
});
