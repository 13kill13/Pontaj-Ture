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
    { id: 'isu', icon: '🔥', name: 'ISU / PSI' },
    { id: 'procedura', icon: '⚖️', name: 'OG 2/2001 & Procedură' },
    { id: 'altele', icon: '📌', name: 'Câini / Fumat / Evidență' },
    { id: 'penal', icon: '🚨', name: 'Alerte Penale (Infracțiuni)' }
  ];

  var ACTS = [
    { id: 'og2', cat: 'procedura', icon: '⚖️', code: 'OG 2/2001', title: 'Regimul juridic al contravențiilor', url: 'https://legislatie.just.ro/Public/DetaliiDocument/29779', summary: 'Actul-cadru pentru întocmirea PV, nulitate absolută (art. 17), martor asistent (art. 19), minori (art. 11), ½ în 15 zile (art. 28) și plângere (art. 31).' },
    { id: 'l61', cat: 'op', icon: '🛡️', code: 'Legea 61/1991 (r)', title: 'Norme de conviețuire socială, ordine și liniște publică', url: 'https://legislatie.just.ro/Public/DetaliiDocument/131838', summary: 'Tulburarea liniștii publice, refuz de legitimare, injurii, consum alcool în spații publice, apelare abuzivă, petreceri zgomotoase.' },
    { id: 'oug195', cat: 'rutier', icon: '🚗', code: 'OUG 195/2002', title: 'Circulația pe drumurile publice (Codul Rutier)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/41076', summary: 'Clasele de sancțiuni I–V, puncte de penalizare, reținere permis/certificat, viteză, prioritate, semafor, alcoolemie contravențională.' },
    { id: 'l132', cat: 'rutier', icon: '📄', code: 'Legea 132/2017', title: 'Asigurarea obligatorie RCA', url: 'https://legislatie.just.ro/Public/DetaliiDocument/190032', summary: 'Circulația fără poliță RCA valabilă — amendă fixă + reținere certificat de înmatriculare și plăcuțe.' },
    { id: 'og15', cat: 'rutier', icon: '🛣️', code: 'OG 15/2002', title: 'Tariful de utilizare a rețelei de drumuri (Rovinietă)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/33757', summary: 'Circulația fără rovinietă / TollRo valabilă pe drumurile naționale și autostrăzi.' },
    { id: 'oug105', cat: 'frontiera', icon: '🛂', code: 'OUG 105/2001', title: 'Frontiera de stat a României', url: 'https://legislatie.just.ro/Public/DetaliiDocument/29674', summary: 'Regimul zonei de frontieră, fâșiei de protecție, PTF, avize de activitate, documente și control la trecerea frontierei.' },
    { id: 'oug194', cat: 'frontiera', icon: '🌍', code: 'OUG 194/2002', title: 'Regimul străinilor în România', url: 'https://legislatie.just.ro/Public/DetaliiDocument/40812', summary: 'Șederea legală, vize, declarații de găzduire, documente de identitate ale cetățenilor terți.' },
    { id: 'l248', cat: 'frontiera', icon: '✈️', code: 'Legea 248/2005', title: 'Libera circulație a cetățenilor români în străinătate', url: 'https://legislatie.just.ro/Public/DetaliiDocument/63705', summary: 'Condiții de ieșire din țară pentru cetățeni români și minori însoțiți / neînsoțiți.' },
    { id: 'l4', cat: 'op', icon: '🏟️', code: 'Legea 4/2008', title: 'Prevenirea violenței cu ocazia competițiilor sportive', url: 'https://legislatie.just.ro/Public/DetaliiDocument/88766', summary: 'Interdicții pe stadioane, acces cu pirotehnice/alcool, pătrundere pe suprafața de joc, interdicție acces.' },
    { id: 'l126', cat: 'op', icon: '🧨', code: 'Legea 126/1995', title: 'Regimul materiilor explozive și articolelor pirotehnice', url: 'https://legislatie.just.ro/Public/DetaliiDocument/7164', summary: 'Deținerea, comercializarea și folosirea neautorizată a articolelor pirotehnice (distincție contravenție vs. infracțiune).' },
    { id: 'l307', cat: 'isu', icon: '🔥', code: 'Legea 307/2006 & HG 537/2007', title: 'Apărarea împotriva incendiilor (PSI / ISU)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/73657', summary: 'Ardere vegetație/miriști, blocare căi de evacuare, lipsă autorizație PSI, fumat în zone cu risc.' },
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
    }
  ];

  /* ---------- Bibliotecă Tipizate & Modele (Completate fictiv + Necompletate/Albe) ---------- */
  var TIPIZATE = [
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
        cnp: '1900515120013', domCity: 'Cluj-Napoca', domStr: 'Str. Memorandumului', domNr: '22', domCounty: 'Cluj',
        citizenship: 'Română', nationality: 'Română', vehPlate: 'CJ-99-XYZ', vehMake: 'Dacia Logan',
        actPlace: 'DN1C, km 14+200, sensul de mers spre Gherla',
        offenseIds: ['rut-centura', 'rut-telefon'], objections: 'Nu am obiecțiuni.'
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
        cnp: '1880210080015', domCity: 'Brașov', domStr: 'Str. Republicii', domNr: '40', domBl: '12', domAp: '4', domCounty: 'Brașov',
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
        cnp: '5100320120023', domCity: 'Iași', domStr: 'Str. Copou', domNr: '5', domCounty: 'Iași',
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
        cnp: '1930714420016', domCity: 'București', domStr: 'Șos. Pantelimon', domNr: '112', domCounty: 'București Sector 2',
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
    else if (/307\/2006|537\/2007/.test(lawL)) { cat = 'isu'; actId = 'l307'; }
    else if (/4\/2008/.test(lawL)) { cat = 'op'; actId = 'l4'; }
    else if (/126\/1995/.test(lawL)) { cat = 'op'; actId = 'l126'; }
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
    getAllOffenses: getAllOffenses
  };
});
