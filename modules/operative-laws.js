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
    { id: 'op', icon: '🛡️', name: 'Ordine Publică & Jandarmerie' },
    { id: 'frontiera', icon: '🛂', name: 'Frontieră & Străini' },
    { id: 'silvic', icon: '🌲', name: 'Silvic, Mediu & Construcții' },
    { id: 'isu', icon: '🔥', name: 'ISU / PSI & Protecție Civilă' },
    { id: 'anp', icon: '🔒', name: 'ANP / Penitenciare' },
    { id: 'procedura', icon: '⚖️', name: 'OG 2/2001 & Procedură' },
    { id: 'altele', icon: '📌', name: 'Arme / Explozivi / Drone / Evidență' },
    { id: 'penal', icon: '🚨', name: 'Infracțiuni (Cod Penal & Legi Speciale)' }
  ];

  var ACTS = [
    { id: 'og2', cat: 'procedura', icon: '⚖️', code: 'OG 2/2001', title: 'Regimul juridic al contravențiilor', url: 'https://legislatie.just.ro/Public/DetaliiDocument/29779', summary: 'Actul-cadru pentru întocmirea PV: art. 11 (minori), art. 17 (nulitate absolută incl. CNP), art. 19 (martor și dovada audio-video alin. 4 — OUG 84/2024), art. 25–27 (comunicare), art. 28 (½ în 15 zile, cu derogările legale 48h / fără ½), art. 31 (plângere).' },
    { id: 'cpp', cat: 'procedura', icon: '📋', code: 'Codul de Procedură Penală (L. 135/2010)', title: 'Constatarea infracțiunilor, flagrant și competență', url: 'https://legislatie.just.ro/Public/DetaliiDocument/310737', summary: 'Art. 56 (competența procurorului — ultraj), art. 61 (actele organelor de constatare), art. 83/108 (drepturi), art. 293 (infracțiunea flagrantă).' },
    { id: 'l218', cat: 'op', icon: '👮', code: 'Legea 218/2002 (r)', title: 'Organizarea și funcționarea Poliției Române', url: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/218282', summary: 'Art. 32^1–32^13: legitimarea, stabilirea identității, controlul corporal/bagajelor/vehiculului, conducerea la sediu (verificare imediată + eliberare imediată + PV cu copie art. 32^8), forța fizică și mijloacele din dotare.' },
    { id: 'l61', cat: 'op', icon: '🛡️', code: 'Legea 61/1991 (r, modif. L. 92/2026)', title: 'Norme de conviețuire socială, ordine și liniște publică', url: 'https://legislatie.just.ro/Public/DetaliiDocument/125824', summary: 'Tulburarea liniștii publice (ore 22–08, 13–14: 1.000–2.000 lei; petreceri private urban/rural: 4.000–6.000 lei; termen repetare extins la 72h prin L. 92/2026!), refuz de legitimare, injurii, consum alcool în spații publice.' },
    { id: 'l217', cat: 'op', icon: '🏠', code: 'Legea 217/2003 (r, modif. L. 232/2025)', title: 'Prevenirea și combaterea violenței domestice (OPP 5 zile)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/223956', summary: 'Evaluarea riscului (≥2 DA la Q1–Q7 sau ≥6 DA la Q8–Q21), OPP 5 zile (prelungire de drept până la primă instanță — L. 232/2025), infracțiunea art. 47 (6 luni–5 ani + agravantă recidivă alin. 3).' },
    { id: 'l26', cat: 'op', icon: '🛡️', code: 'Legea 26/2024', title: 'Ordinul de protecție EXTINS (în afara familiei)', url: 'https://legislatie.just.ro/Public/RezultateCautare?tip=Lege&numar=26&an=2024', summary: 'Extinde emiterea OPP de către polițist (5 zile) și a Ordinului de Protecție împotriva oricărui agresor din afara familiei (vecini, colegi, hărțuitori, foști parteneri). Încălcarea art. 18 = infracțiune (6 luni–5 ani).' },
    { id: 'l333', cat: 'op', icon: '🏢', code: 'Legea 333/2003 (modif. OUG 37/2026)', title: 'Paza obiectivelor, bunurilor, valorilor și protecția persoanelor', url: 'https://legislatie.just.ro/Public/DetaliiDocument/310689', summary: 'Obligații plan pază, analiză de risc, sisteme de alarmare, atestate agenți pază. Art. 58–59: amenzi 100–300 lei (agenți), 2.000–5.000 lei (lipsă plan pază), 5.000–10.000 lei (încălcări grave).' },
    { id: 'oug34', cat: 'op', icon: '📞', code: 'OUG 34/2008', title: 'Sistemul Național Unic pentru Apeluri de Urgență 112', url: 'https://legislatie.just.ro/Public/DetaliiDocument/90574', summary: 'Art. 32: apelare abuzivă 112 (1.000–2.000 lei) și alertare falsă (2.000–4.000 lei; repetare 1 an: 4.000–8.000 lei).' },
    { id: 'l4', cat: 'op', icon: '🏟️', code: 'Legea 4/2008', title: 'Prevenirea violenței cu ocazia competițiilor sportive (IGJR)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/311788', summary: 'Art. 22 lit. a–e (80–3.000 lei + interdicție acces 6 luni / 1 an / 2 ani), termen special plată ½ din minim în 48 DE ORE, infracțiune art. 31 (1–3 luni sau amendă la încălcarea interdicției).' },
    { id: 'l60', cat: 'op', icon: '📢', code: 'Legea 60/1991 (r)', title: 'Organizarea și desfășurarea adunărilor publice (IGJR)', url: 'https://legislatie.just.ro/Public/RezultateCautare?tip=Lege&numar=60&an=1991', summary: 'Declararea adunărilor publice, atribuții Jandarmerie/Poliție, somații legale; art. 26: 1.000–10.000 lei (organizatori) / 500–5.000 lei (participanți).' },
    { id: 'l550', cat: 'op', icon: '⚔️', code: 'Legea 550/2004', title: 'Organizarea și funcționarea Jandarmeriei Române', url: 'https://legislatie.just.ro/Public/RezultateCautare?tip=Lege&numar=550&an=2004', summary: 'Atribuțiile Jandarmeriei Române în asigurarea și restabilirea ordinii publice, paza obiectivelor, legitimare, conducere la sediu și uz de forță/mijloace.' },
    { id: 'oug195', cat: 'rutier', icon: '🚗', code: 'OUG 195/2002 (modif. OUG 7/2026)', title: 'Circulația pe drumurile publice (Codul Rutier)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/74028', summary: 'Punct-amendă 216,25 lei (HG 146/2026); Clasele I–V; OUG 7/2026 & HG 530/2026: interdicție avertisment la suspendare permis (art. 95 alin. 1^1), suspendare automată la neplata în 90 zile, comunicare electronică PV.' },
    { id: 'l132', cat: 'rutier', icon: '📄', code: 'Legea 132/2017', title: 'Asigurarea obligatorie RCA', url: 'https://legislatie.just.ro/Public/DetaliiDocument/190029', summary: 'Art. 37 alin. (9): circulația fără poliță RCA valabilă — amendă 1.000–2.000 lei + reținere certificat de înmatriculare și plăcuțe (dovadă FĂRĂ drept de circulație).' },
    { id: 'l226', cat: 'rutier', icon: '🛣️', code: 'Legea 226/2023 (abrogă OG 15/2002)', title: 'Tarifele rutiere — Rovinietă & TollRo (în vigoare 01.10.2026)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/272230', summary: 'Art. 18: amenzi 2×–4× tariful de 12 luni (autoturisme 456–1.320 lei; camioane până la 24.996 lei); art. 20 alin. (2): plângerea exclusiv la judecătoria domiciliului/sediului.' },
    { id: 'oug105', cat: 'frontiera', icon: '🛂', code: 'OUG 105/2001', title: 'Frontiera de stat a României (IGPF)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/29713', summary: 'Regimul zonei de frontieră, fâșiei de protecție, PTF, avize de activitate; art. 75–76: amenzi 100–5.000 lei + repetare aviz 1.000–5.000 lei și retragere aviz.' },
    { id: 'oug194', cat: 'frontiera', icon: '🌍', code: 'OUG 194/2002', title: 'Regimul străinilor în România (IGPF / IGI)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/40872', summary: 'Șederea legală (90/180 zile), vize, returnare; art. 134–135: depășire ședere 400–1.200 lei pe tranșe, transportator străini fără documente 5.000–15.000 lei.' },
    { id: 'l248', cat: 'frontiera', icon: '✈️', code: 'Legea 248/2005', title: 'Libera circulație a cetățenilor români în străinătate', url: 'https://legislatie.just.ro/Public/DetaliiDocument/63705', summary: 'Art. 30–31: condiții de ieșire din țară pentru cetățeni români și minori însoțiți / neînsoțiți (≥16 ani).' },
    { id: 'l86', cat: 'frontiera', icon: '📦', code: 'Legea 86/2006 (Codul Vamal)', title: 'Codul Vamal al României — Contrabanda (art. 270, 274)', url: 'https://legislatie.just.ro/Public/RezultateCautare?tip=Lege&numar=86&an=2006', summary: 'Infracțiunea de contrabandă (art. 270: 2–7 ani; prag 20.000 lei accizabile / 40.000 lei alte bunuri sau ≥2 fapte/an) și contrabandă calificată (art. 274: 5–15 ani).' },
    { id: 'l171', cat: 'silvic', icon: '🌲', code: 'Legea 171/2010', title: 'Stabilirea și sancționarea contravențiilor silvice (Materiale lemnoase & SUMAL 2.0)', url: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248', summary: 'Contravenții silvice (art. 8, art. 19: 0,1–5,00 mc), Anexele 1–5 (PV 3 exemplare, Înștiințare distinctă, PV reținere/custodie/confiscare 4 exemplare, termen probare max. 3 zile).' },
    { id: 'l331', cat: 'silvic', icon: '🌲', code: 'Legea 331/2024', title: 'Codul silvic — proveniență, circulația lemnului, infracțiuni și răspunderi', url: 'https://legislatie.just.ro/Public/DetaliiDocument/312599', summary: 'Codul silvic actual: art. 143 (tăiere fără drept FFN), art. 151 (prag penal ≥5,01 mc / diferență ≥20% & ≥5,01 mc / repetat OUG 63/2025 + confiscare mijloc transport), art. 152 (custodie ocol silvic).' },
    { id: 'oug92', cat: 'silvic', icon: '♻️', code: 'OUG 92/2021', title: 'Regimul deșeurilor (abandonare, incendiere, îngropare)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/245846', summary: 'Art. 62: abandonare deșeuri (30.000–45.000 lei PF / 50.000–70.000 lei PJ + confiscare vehicul); art. 66: infracțiune incendiere/îngropare deșeuri (1–5 ani).' },
    { id: 'l50', cat: 'silvic', icon: '🏗️', code: 'Legea 50/1991', title: 'Autorizarea executării lucrărilor de construcții', url: 'https://legislatie.just.ro/Public/DetaliiDocument/1573', summary: 'Art. 26: executarea/desființarea lucrărilor fără autorizație (1.000–100.000 lei); art. 24: infracțiune în zone protejate/monumente.' },
    { id: 'l307', cat: 'isu', icon: '🔥', code: 'Legea 307/2006 (r, modif. OUG 17/2026) & HG 537/2007', title: 'Apărarea împotriva incendiilor (PSI / ISU)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/212916', summary: 'ACTUALIZAT OUG 17/2026: fără avertisment >2.500 lei; fără ½ în 15 zile la art. 45 pct. V (20.000–50.000 lei) și pct. VI (30.000–100.000 lei + oprire); uși încuiate/foc deschis public 10.000–20.000 lei (oprire 60 zile la a 2-a abatere); defectare instalații 24h/72h.' },
    { id: 'l481', cat: 'isu', icon: '🚨', code: 'Legea 481/2004 (r)', title: 'Protecția civilă (ISU / IGSU)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/95836', summary: 'Art. 76: contravenții protecție civilă (adăposturi, evacuare, alarmare, neanunțare muniție neexplodată — 500–5.000 lei).' },
    { id: 'l254', cat: 'anp', icon: '🔒', code: 'Legea 254/2013 & HG 157/2016', title: 'Executarea pedepselor și a măsurilor privative de libertate (ANP)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/150699', summary: 'Art. 185: INFRACȚIUNE introducere ilicită telefoane/SIM/GPS/stocare date/alcool (6 luni–3 ani sau amendă); art. 186: CONTRAVENȚIE alte bunuri interzise (100–500 lei + confiscare + plată ½ în 48 ORE, aplicată direct de personalul ANP!).' },
    { id: 'l145', cat: 'anp', icon: '🛡️', code: 'Legea 145/2019', title: 'Statutul polițiștilor de penitenciare (abrogă L. 293/2004)', url: 'https://legislatie.just.ro/Public/RezultateCautare?tip=Lege&numar=145&an=2019', summary: 'Statutul în vigoare al polițiștilor de penitenciare (drepturi, îndatoriri, program de lucru, regim disciplinar, uz de mijloace/forță).' },
    { id: 'l126', cat: 'altele', icon: '🧨', code: 'Legea 126/1995 (modif. L. 92/2025 & OUG 90/2025)', title: 'Regimul materiilor explozive și articolelor pirotehnice', url: 'https://legislatie.just.ro/Public/DetaliiDocument/7164', summary: 'ACTUALIZAT Legea 92/2025 (09.08.2025) & OUG 90/2025: art. 37 alin. (1) 3 luni–1 an sau amendă (F1 <16 ani / neautorizat); art. 37 alin. (2) 1–5 ani (F2–F4, T1–T2, P1–P2 fără drept); art. 38 contravenții 1.000–7.500 lei PF / 2.000–15.000 lei PJ.' },
    { id: 'l295', cat: 'altele', icon: '🎯', code: 'Legea 295/2004 (r)', title: 'Regimul armelor și al munițiilor', url: 'https://legislatie.just.ro/Public/DetaliiDocument/53564', summary: 'Deținerea, portul, păstrarea, viza permisului de armă letală/neletală și delimitarea față de infracțiunea de la art. 342 CP.' },
    { id: 'l205', cat: 'altele', icon: '🐾', code: 'Legea 205/2004 (modif. L. 138/2022)', title: 'Protecția animalelor', url: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/157840', summary: 'Art. 26: contravenții 3.000–12.000 lei; art. 25: infracțiuni 6 luni–3 ani / 1–5 ani / 2–7 ani (ucidere, schingiuire, lupte, zoofilie); art. 24^1: ordin plasare adăpost 45 zile.' },
    { id: 'oug55', cat: 'altele', icon: '🐕', code: 'OUG 55/2002', title: 'Regimul de deținere al câinilor periculoși sau agresivi', url: 'https://legislatie.just.ro/Public/DetaliiDocument/35790', summary: 'Acces fără lesă și botniță în spații publice (1.500–3.000 lei), lipsă înregistrare poliție; infracțiune atac canin art. 12.' },
    { id: 'l21', cat: 'altele', icon: '🛸', code: 'Legea 21/2020 (Codul Aerian)', title: 'Operarea dronelor (UAS) & spațiul aerian', url: 'https://legislatie.just.ro/Public/RezultateCautare?tip=Lege&numar=21&an=2020', summary: 'Art. 125–127 & Reg. UE 2019/947: înregistrare operator UAS AACR, zone restricționate (frontieră, obiective MAI/MApN, aeroporturi).' },
    { id: 'l349', cat: 'altele', icon: '🚭', code: 'Legea 349/2002', title: 'Prevenirea efectelor consumului produselor din tutun', url: 'https://legislatie.just.ro/Public/DetaliiDocument/36571', summary: 'Fumatul în spații publice închise, mijloace de transport, locuri de joacă (100–500 lei PF / 5.000–15.000 lei PJ).' },
    { id: 'oug97', cat: 'altele', icon: '🪪', code: 'OUG 97/2005', title: 'Evidența, domiciliul, reședința și actele de identitate', url: 'https://legislatie.just.ro/Public/DetaliiDocument/63508', summary: 'Neprezentarea pentru preschimbarea CI expirate, nedeclararea schimbării domiciliului/reședinței (40–80 lei).' },
    { id: 'l143', cat: 'penal', icon: '💊', code: 'Legea 143/2000 (modif. L. 45/2023, L. 58/2024, L. 30/2025)', title: 'Prevenirea și combaterea traficului și consumului ilicit de droguri', url: 'https://legislatie.just.ro/Public/DetaliiDocument/295513', summary: 'Art. 4 consum propriu (3 luni–2 ani risc / 6 luni–3 ani mare risc); art. 2 trafic intern (3–10 / 5–15 ani fără suspendare); art. 3 trafic internațional (5–15 / 10–20 ani fără suspendare).' },
    { id: 'l194', cat: 'penal', icon: '🧪', code: 'Legea 194/2011', title: 'Produse susceptibile de a avea efecte psihoactive', url: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/132824', summary: 'Art. 16: operațiuni fără autorizație cu produse susceptibile efecte psihoactive (închisoare 3–10 ani — sesizare DIICOT/BCCO).' },
    { id: 'cp', cat: 'penal', icon: '🚨', code: 'Codul Penal (L. 286/2009)', title: 'Infracțiuni frecvente pe arme (Rutier, OP, Frontieră, ISU, ANP)', url: 'https://legislatie.just.ro/Public/DetaliiDocument/109855', summary: 'Art. 257 (ultraj), art. 260 (rupere sigilii), art. 262–263 (frontieră/migranți), art. 285–286 (evadare/înlesnire), art. 334–338 (rutiere), art. 342 (arme), art. 372 (obiecte periculoase).' }
  ];

  /* ---------- Fapte suplimentare + Procedură OG 2/2001 + Infracțiuni (fără duplicate față de OperativeData.OFFENSES) ---------- */
  var EXTRA_OFFENSES = [
    // OG 2/2001 — Articole cheie de procedură (ghid operativ rapid)
    {
      id: 'og2-art17', cat: 'procedura', actId: 'og2', branch: ['igpf', 'rutiera', 'op', 'igjr', 'igsu', 'anp', 'general'], defaultModel: 'general',
      law: 'OG 2/2001', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/29779',
      prevArt: 'art. 17', sancArt: 'Nulitate absolută',
      title: 'Cazurile de nulitate absolută ale Procesului-Verbal (inclusiv CNP)',
      classification: 'Regulă imperativă de procedură (constatată și din oficiu de instanță)',
      legalSummary: 'Lipsa oricăreia dintre mențiunile: numele și prenumele agentului constatator, numele și prenumele contravenientului (ori denumirea/sediul PJ), codul numeric personal (CNP) pentru persoanele care au atribuit un asemenea cod, fapta săvârșită, data comiterii acesteia sau semnătura agentului constatator atrage nulitatea absolută a procesului-verbal.',
      fieldGuide: 'Verifică ÎNTOTDEAUNA aceste elemente obligatorii (inclusiv CNP-ul!) înainte de a înmâna PV-ul. O singură omisiune face procesul-verbal imposibil de salvat în instanță.',
      competenceConst: 'Toți agenții constatatori', competenceApply: 'Instanța de judecată verifică din oficiu',
      minLei: 0, maxLei: 0, halfIn15Days: false, isGuideNote: true,
      minorRule: 'Verificați vârsta (CNP) la momentul faptei — sub 14 ani nu există răspundere contravențională (art. 11).',
      complementary: 'Nulitatea relativă (art. 16) necesită dovedirea unei vătămări; cea din art. 17 operează direct, din oficiu.',
      retainsDoc: 'Nu este cazul', pvDescTemplate: '',
      source: 'legislatie.just.ro — OG 2/2001 art. 17 (ID 29779)',
      keywords: 'nulitate absoluta art 17 cnp semnatura data faptei nume agent contravenient anulare pv instanta'
    },
    {
      id: 'og2-art19', cat: 'procedura', actId: 'og2', branch: ['igpf', 'rutiera', 'op', 'igjr', 'igsu', 'anp', 'general'], defaultModel: 'general',
      law: 'OG 2/2001 (modif. OUG 84/2024)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/29779',
      prevArt: 'art. 19 alin. (1)–(4)', sancArt: 'Procedură semnare, martor & dovadă audio-video',
      title: 'Refuzul semnării, lipsa contravenientului, martorul asistent și înregistrarea audio-video (alin. 4)',
      classification: 'Regulă procedurală obligatorie la încheierea PV',
      legalSummary: 'Dacă contravenientul nu este de față, refuză sau nu poate să semneze, agentul constatator consemnează împrejurarea și o confirmă cu cel puțin un martor (care nu poate fi un alt agent constatator). În lipsa unui martor, se precizează concret motivele obiective. Conform art. 19 alin. (4) (introdus prin OUG 84/2024), confirmarea prin martor nu este necesară dacă refuzul/imposibilitatea de a semna sunt înregistrate cu mijloace audio-video ale organului constatator (BodyCam).',
      fieldGuide: 'Nu scrie formule vagi precum „nu a fost nimeni”. Precizează concret motivul obiectiv sau menționează numărul înregistrării audio-video (art. 19 alin. 4). Refuzul primirii înregistrat audio-video cu persoana prezentă echivalează cu comunicare pe loc (art. 25 alin. 1^1).',
      competenceConst: 'Toți agenții constatatori', competenceApply: 'Obligație la redactare PV',
      minLei: 0, maxLei: 0, halfIn15Days: false, isGuideNote: true,
      minorRule: 'La minori, PV se comunică și părinților / reprezentantului legal dacă nu sunt prezenți.',
      complementary: 'Alt polițist / jandarm / coleg din echipaj NU are calitatea legală de martor asistent!',
      retainsDoc: 'Exemplarul 2 se comunică prin poștă cu aviz de primire / afișare în max. 2 luni (art. 25–27).',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — OG 2/2001 art. 19 alin. (1)–(4) (OUG 84/2024)',
      keywords: 'martor asistent refuz semnare lipsa contravenient bodycam audio video oug 84/2024 comunicare posta afisare art 19'
    },
    {
      id: 'og2-art11-28', cat: 'procedura', actId: 'og2', branch: ['igpf', 'rutiera', 'op', 'igjr', 'igsu', 'anp', 'general'], defaultModel: 'general',
      law: 'OG 2/2001 (actualizat 2026)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/29779',
      prevArt: 'art. 11, art. 13, art. 28 & art. 31', sancArt: 'Minori, ½ în 15 zile (cu derogări 48h / fără ½ / fără avertisment), Plângere',
      title: 'Regimul minorilor, plata ½, derogările speciale 2026 (48h / fără ½ / fără avertisment) și plângerea',
      classification: 'Reguli generale și excepții speciale în vigoare în 2026',
      legalSummary: 'Minorii sub 14 ani nu răspund contravențional; între 14–18 ani limitele amenzii se reduc la ½ (art. 11). Regula generală art. 28: plata a ½ din minim în 15 zile de la înmânare/comunicare. DEROGĂRI SPECIALE 2026: (1) Termen 48 DE ORE pentru Legea 4/2008 (stadioane IGJR) și art. 186 Legea 254/2013 (ANP); (2) FĂRĂ plata ½ din minim pentru Legea 307/2006 art. 45 pct. V și pct. VI (OUG 17/2026); (3) FĂRĂ AVERTISMENT la faptele rutiere cu suspendare permis (OUG 7/2026 art. 95 alin. 1^1) și la amenzi ISU >2.500 lei (OUG 17/2026). Plângerea: 15 zile la judecătoria locului faptei sau a domiciliului (excepție Legea 226/2023 rovinietă: exclusiv judecătoria domiciliului/sediului!).',
      fieldGuide: 'Wizard-ul Pontaj Ture reduce automat limitele la ½ la CNP minor 14–18 ani, comută automat pe termenul de 48h pentru Legea 4/2008 / ANP art. 186, blochează mențiunea ½ unde legea o interzice (OUG 17/2026) și semnalează interdicția avertismentului (OUG 7/2026 / OUG 17/2026).',
      competenceConst: 'Toți agenții constatatori', competenceApply: 'Aplicare generală cu verificarea legii speciale',
      minLei: 0, maxLei: 0, halfIn15Days: true, isGuideNote: true,
      minorRule: 'Sub 14 ani = fără răspundere; 14–18 ani = limite amendă la ½ (art. 11 alin. 2).',
      complementary: 'Prescripția aplicării sancțiunii: 6 luni de la data săvârșirii faptei (art. 13).',
      retainsDoc: 'Menționează exact termenul legal aplicabil (15 zile / 48 ore / fără ½) și instanța competentă.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — OG 2/2001 art. 11, 13, 28, 31 & OUG 7/2026 & OUG 17/2026',
      keywords: 'minor 14 18 jumatate 15 zile 48 ore fara jumatate fara avertisment ghiseul trezorerie plangere judecatorie prescriptie 6 luni'
    },

    // Legea 61/1991 — Liniște în afara orelor de odihnă (actualizat L. 92/2026)
    {
      id: 'op-liniste-zi', cat: 'op', actId: 'l61', branch: ['op', 'igjr', 'general'], defaultModel: 'op',
      law: 'Legea 61/1991 (r, modif. L. 92/2026)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125824',
      prevArt: 'art. 2 pct. 25', sancArt: 'art. 3 alin. (1) lit. b) / repetare 72h: 1.000–3.000 lei',
      title: 'Tulburarea fără drept a liniștii locuitorilor în afara orelor de odihnă (zgomote/muzică puternică)',
      classification: 'Contravenție · 200–1.000 lei (repetare în 72h: 1.000–3.000 lei sau 50–100h)',
      legalSummary: 'Tulburarea fără drept a liniștii locuitorilor prin producerea de zgomote cu orice aparat, obiect sau prin strigăte/larmă în afara intervalelor 22:00–08:00 și 13:00–14:00. Modificat prin Legea nr. 92/2026 (în vigoare 13.06.2026): intervalul de repetare s-a extins de la 24h la 72 de ore!',
      fieldGuide: 'Consemnează sursa exactă a zgomotului (boxă, lucrări, petrecere), cum s-a perceput din exterior/casa scării și dacă au fost sesizări ale vecinilor. Verifică istoricul ultimelor 72 de ore pentru sancțiunea majorată!',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția Locală', competenceApply: 'Agentul constatator',
      minLei: 200, maxLei: 1000, halfIn15Days: true,
      minorRule: '14–18 ani: 100–500 lei.',
      complementary: 'ACTUALIZAT Legea 92/2026: repetarea în 72 de ore atrage amendă 1.000–3.000 lei sau 50–100 ore muncă în folosul comunității.',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'A tulburat fără drept liniștea locatarilor din imobilul situat în ___, prin redarea de muzică la intensitate ridicată / producerea de zgomote puternice ce se auzeau din exterior.',
      source: 'legislatie.just.ro — Legea 61/1991 art. 2 pct. 25 (modif. Legea 92/2026)',
      keywords: 'tulburare liniste zgomot muzica ziua vecini bormasina pct 25 61/1991 92/2026 72 ore'
    },

    // OUG 195/2002 — Completări Cod Rutier (fără duplicate față de OperativeData.OFFENSES)
    {
      id: 'rut-trotineta-bici', cat: 'rutier', actId: 'oug195', branch: ['rutiera', 'op'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 70 & art. 161 RA-OUG 195/2002', sancArt: 'art. 101 alin. (1) pct. 8 (Clasa III: 6–8 pct.)',
      title: 'Nerespectarea normelor de circulație de către conducătorii de biciclete sau trotinete electrice',
      classification: 'Contravenție rutieră — Clasa III (6–8 pct. amendă: 1.297,50–1.730 lei)',
      legalSummary: 'Circulația pe trotuar (fără pistă), lipsa căștii la minori sub 16 ani pe trotinetă, transportul unui pasager pe trotineta electrică, traversarea pe bicicletă pe trecerea de pietoni sau lipsa luminilor/elementelor reflectorizante pe timp de noapte.',
      fieldGuide: 'Atenție la vârstă: pe trotineta electrică vârsta minimă este 14 ani! Dacă are între 14 și 18 ani, aplică reducerea la ½ a limitelor amenzii (OG 2/2001 art. 11).',
      competenceConst: 'Poliția Rutieră, Poliția de Ordine Publică (când are aviz/atribuții), Poliția Locală',
      competenceApply: 'Agentul constatator',
      pointsMin: 6, pointsMax: 8, penalPoints: 0, minLei: 0, maxLei: 0, halfIn15Days: true,
      minorRule: '14–18 ani: limite reduse automat la ½.',
      complementary: 'Nu se aplică puncte de penalizare la permis.',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'S-a deplasat cu bicicleta / trotineta electrică pe str. ___, încălcând normele rutiere prin aceea că ___.',
      source: 'legislatie.just.ro — OUG 195/2002 art. 101 alin. (1) pct. 8 (ID 74028)',
      keywords: 'bicicleta trotineta electrica casca trotuar trecere pietoni pasager minor'
    },
    {
      id: 'rut-anvelope-iarna', cat: 'rutier', actId: 'oug195', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 102 alin. (1) pct. 28', sancArt: 'art. 102 alin. (1) (Clasa IV: 9–20 pct.)',
      title: 'Circulația fără anvelope de iarnă pe drumuri acoperite cu zăpadă, gheață sau polei',
      classification: 'Contravenție rutieră Clasa IV (9–20 pct.: 1.946,25–4.325 lei + reținere certificat)',
      legalSummary: 'Conducerea autovehiculului pe drumurile publice acoperite cu zăpadă, gheață sau polei fără ca acesta să fie dotat cu anvelope de iarnă (marcate M+S / M.S. / M&S), iar pentru vehiculele >3,5 t fără anvelope de iarnă pe axa de tracțiune ori lanțuri antiderapante.',
      fieldGuide: 'Atenție: obligația depinde de STAREA DRUMULUI (zăpadă, gheață, polei), NU de o dată calendaristică fixă! Menționează expres în PV starea carosabilului și marcajul anvelopelor constatate.',
      competenceConst: 'Poliția Rutieră', competenceApply: 'Polițistul rutier',
      pointsMin: 9, pointsMax: 20, penalPoints: 0, halfIn15Days: true,
      minorRule: '16–18 ani: limite amendă la ½.',
      complementary: 'Reținerea certificatului de înmatriculare (art. 112 alin. 1 lit. h^1) cu dovadă înlocuitoare fără drept de circulație.',
      dovada: 'FĂRĂ drept de circulație',
      retainsDoc: 'Certificat de înmatriculare.',
      pvDescTemplate: 'A condus autovehiculul cu nr. ___ pe drumul ___ acoperit cu zăpadă/gheață/polei, fără a fi echipat cu anvelope de iarnă (fără marcaj M+S / M&S pe roțile ___).',
      source: 'legislatie.just.ro — OUG 195/2002 art. 102 alin. (1) pct. 28 (ID 74028)',
      keywords: 'anvelope cauciucuri iarna zapada gheata polei m+s lanturi certificat inmatriculare 195/2002'
    },
    {
      id: 'rut-folii-geamuri', cat: 'rutier', actId: 'oug195', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 102 alin. (1) pct. 35', sancArt: 'art. 102 alin. (1) (Clasa IV: 9–20 pct.)',
      title: 'Aplicarea de folii neomologate / tratamente chimice pe parbriz, lunetă ori geamuri laterale',
      classification: 'Contravenție rutieră Clasa IV (9–20 pct.: 1.946,25–4.325 lei + reținere certificat)',
      legalSummary: 'Aplicarea pe parbriz, geamuri laterale față sau lunetă a unor folii neomologate RAR care restrâng sau estompează vizibilitatea conducătorului auto din interior sau din exterior.',
      fieldGuide: 'Verifică existența marcajului de omologare RAR și a certificatului de conformitate. Reține certificatul de înmatriculare cu dovadă 15 zile (art. 112 alin. 1 lit. l).',
      competenceConst: 'Poliția Rutieră', competenceApply: 'Polițistul rutier',
      pointsMin: 9, pointsMax: 20, penalPoints: 0, halfIn15Days: true,
      minorRule: '16–18 ani: limite amendă la ½.',
      complementary: 'Reținerea certificatului de înmatriculare cu dovadă cu drept de circulație 15 zile.',
      dovada: 'CU drept de circulație 15 zile',
      retainsDoc: 'Certificat de înmatriculare.',
      pvDescTemplate: 'A condus autovehiculul cu nr. ___ având aplicate pe geamurile laterale față / parbriz folii neomologate RAR care reduc vizibilitatea, fără certificat de conformitate.',
      source: 'legislatie.just.ro — OUG 195/2002 art. 102 alin. (1) pct. 35 (ID 74028)',
      keywords: 'folii geamuri fumurii neomologate rar parbriz vizibilitate certificat inmatriculare 195/2002'
    },
    {
      id: 'rut-pietoni-traversare', cat: 'rutier', actId: 'oug195', branch: ['rutiera', 'op', 'general'], defaultModel: 'rutiera',
      law: 'OUG 195/2002 & HG 1391/2006', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 72 alin. (3)–(4) OUG 195/2002', sancArt: 'art. 99 alin. (1) pct. 3 (Clasa I: 2–3 pct.)',
      title: 'Traversarea drumului public de către pietoni prin loc nepermis sau pe culoarea roșie a semaforului',
      classification: 'Contravenție rutieră Clasa I (2–3 puncte-amendă: 432,50–648,75 lei)',
      legalSummary: 'Traversarea părții carosabile de către pietoni prin alte locuri decât cele permise, fără asigurare, pe culoarea roșie a semaforului ori prin fața/spatele vehiculelor de transport public oprite în stație.',
      fieldGuide: 'Pentru pietoni nu se completează rubricile vehicul/permis (sau se lasă goale). Se poate aplica avertisment sau amendă Clasa I (2–3 pct.).',
      competenceConst: 'Poliția Rutieră, Poliția de Ordine Publică, Poliția Locală',
      competenceApply: 'Agentul constatator',
      pointsMin: 2, pointsMax: 3, penalPoints: 0, halfIn15Days: true,
      minorRule: 'Sub 14 ani: nu răspunde; 14–18 ani: limite reduse la ½.',
      complementary: 'Fără măsuri complementare.',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'În calitate de pieton, a traversat partea carosabilă a str. ___ prin loc nepermis / pe culoarea roșie a semaforului destinat pietonilor, fără a respecta regulile de circulație.',
      source: 'legislatie.just.ro — OUG 195/2002 art. 72 & art. 99 (ID 74028)',
      keywords: 'pieton pietoni traversare loc nepermis semafor rosu zebra trecere 195/2002'
    },

    // Frontieră — Minori ieșire din țară (Legea 248/2005)
    {
      id: 'igpf-minor-iesire', cat: 'frontiera', actId: 'l248', branch: ['igpf'], defaultModel: 'igpf',
      law: 'Legea 248/2005', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/63705',
      prevArt: 'art. 30–31', sancArt: 'Măsură nepermitere ieșire din țară',
      title: 'Condițiile de ieșire din România pentru minorii cetățeni români (procură / însoțitor / ≥16 ani)',
      classification: 'Ghid operativ control frontieră (măsură administrativă)',
      legalSummary: 'Minorul cetățean român poate ieși din țară: cu ambii părinți; cu un părinte + declarație notarială a celuilalt (sau hotărâre judecătorească / certificat deces); cu altă persoană majoră + declarația ambilor părinți + cazier judiciar (cu excepțiile art. 30 alin. 2–3). Minorul peste 16 ani poate călători neînsoțit cu acordul ambilor părinți pentru studii/concursuri/tratament/vizită conform art. 30.',
      fieldGuide: 'Verifică autenticitatea declarației notariale (termen max. 3 ani), concordanța datelor de pașaport/CI și eventuale mențiuni în bazele de date.',
      competenceConst: 'Poliția de Frontieră Română (IGPF)', competenceApply: 'Dispoziție nepermitere ieșire (nu PV amendă)',
      minLei: 0, maxLei: 0, halfIn15Days: false, isGuideNote: true,
      minorRule: 'Se aplică tuturor minorilor cetățeni români (0–18 ani).',
      complementary: 'Se întocmește documentul de nepermitere a ieșirii din țară cu motivarea legală.',
      retainsDoc: 'Nu se rețin documente (dacă nu prezintă indicii de fals).',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Legea 248/2005 art. 30 (ID 63705)',
      keywords: 'minor iesire din tara procura declaratie notariala parinte cazier frontiera ptf 248/2005'
    },

    // Protecția animalelor (Legea 205/2004 modif. L. 138/2022) & Câini periculoși (OUG 55/2002)
    {
      id: 'l205-animale-contr', cat: 'altele', actId: 'l205', branch: ['op', 'igjr', 'general'], defaultModel: 'op',
      law: 'Legea 205/2004 (modif. L. 138/2022)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/157840',
      prevArt: 'art. 5 & art. 6 & art. 26 alin. (1)', sancArt: 'art. 26 alin. (2) (3.000–12.000 lei)',
      title: 'Neasigurarea adăpostului, hranei, apei, asistenței medicale sau abandonul animalelor (Legea 205/2004)',
      classification: 'Contravenție protecția animalelor · 3.000–12.000 lei + ordin plasare adăpost 45 zile (art. 24^1)',
      legalSummary: 'Nerespectarea obligațiilor deținătorilor de animale (adăpost corespunzător, hrană, apă, posibilitate de mișcare, îngrijire și asistență medicală) sau abandonarea/alungarea unui animal a cărui existență depinde de îngrijirea omului. Cuantum majorat prin Legea nr. 138/2022: 3.000–12.000 lei.',
      fieldGuide: 'Dacă animalul se află într-o situație de pericol iminent (rănit, fără hrană/apă, ținut în condiții extreme), polițistul emite pe loc Ordin de plasare a animalului în adăpost pentru 45 de zile (art. 24^1) și anunță Biroul pentru Protecția Animalelor!',
      competenceConst: 'Poliția Română (Biroul Protecția Animalelor / OP), ANSVSA / DSVSA',
      competenceApply: 'Agentul constatator',
      minLei: 3000, maxLei: 12000, halfIn15Days: true,
      minorRule: '14–18 ani: limite reduse la ½ (1.500–6.000 lei).',
      complementary: 'Emitere Ordin de plasare a animalului în adăpost 45 de zile (art. 24^1) în caz de pericol. Pentru cruzimi/rănire/ucidere intenționată → INFRACȚIUNE art. 25!',
      retainsDoc: 'Nu (documentare foto/video condiții animal + raport BPA).',
      pvDescTemplate: 'În calitate de deținător al animalului (___), nu a asigurat condițiile minime de bunăstare / a abandonat animalul în zona ___, încălcând art. 5–6 din Legea 205/2004.',
      source: 'legislatie.just.ro — Legea 205/2004 art. 24^1, art. 26 (modif. Legea 138/2022)',
      keywords: 'animal animale protectie abandon hrana adapost cruzime 205/2004 138/2022 bpa'
    },
    {
      id: 'l205-animale-penal', cat: 'penal', actId: 'l205', branch: ['op', 'igjr'], defaultModel: 'op',
      law: 'Legea 205/2004 (modif. L. 138/2022)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/157840',
      prevArt: 'art. 25 alin. (1)–(3) Legea 205/2004', sancArt: 'Închisoare: alin. (1) 6 luni–3 ani sau amendă · alin. (2) 1–5 ani sau amendă · alin. (3) 2–7 ani',
      title: 'INFRACȚIUNE: Uciderea cu intenție, schingiuirea, rănirea intenționată, luptele de animale sau zoofilia',
      classification: '⛔ INFRACȚIUNE — art. 25 Legea 205/2004 (NU PV contravențional!)',
      legalSummary: 'Pedepse actualizate prin Legea nr. 138/2022: alin. (1) intervenții chirurgicale estetice neautorizate, despărțire pui <8 săpt., folosire animale vii la dresaj: 6 luni–3 ani sau amendă; alin. (2) rănirea cu intenție a animalelor: 1–5 ani sau amendă; alin. (3) uciderea cu intenție fără drept, schingiuirea, organizarea luptelor între/cu animale, zoofilia: 2–7 ani închisoare!',
      fieldGuide: '1) Asigură îngrijire veterinară de urgență / emite Ordin de plasare în adăpost 45 zile (art. 24^1). 2) Conservă probele (foto/video, instrumente, corp delict) și anunță imediat Biroul pentru Protecția Animalelor + Parchetul.',
      competenceConst: 'Poliția Română (BPA / organe cercetare penală) + Parchet', competenceApply: 'Instanța penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală de la 14 ani (art. 113 CP).',
      complementary: 'Ordin de plasare în adăpost 45 zile (art. 24^1) + interdicția de a deține animale (1–5 ani) dispusă de instanță.',
      retainsDoc: 'Ridicare instrumente + fișă medicală veterinară + PV constatare flagrant.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Legea 205/2004 art. 25 (modif. Legea 138/2022)',
      keywords: 'ucidere animale schingiuire ranire lupte caini zoofilie cruzime infractiune 25 205/2004 138/2022'
    },
    {
      id: 'alt-caini-botnita', cat: 'altele', actId: 'oug55', branch: ['op', 'igjr'], defaultModel: 'op',
      law: 'OUG 55/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/35790',
      prevArt: 'art. 6 alin. (4)–(5)', sancArt: 'art. 18 alin. (1) lit. b)',
      title: 'Plimbarea câinilor periculoși/agresivi fără botniță și lesă în spații publice',
      classification: 'Contravenție privind regimul câinilor periculoși/agresivi · 1.500–3.000 lei',
      legalSummary: 'Accesul câinilor din categoria I (Pit Bull, Boerbull, Bandog și metișii) și categoria II (Amstaff, Rottweiler, Tosa, Dogo Argentino, Cane Corso etc.) în locuri publice sau mijloace de transport fără lesă și botniță.',
      fieldGuide: 'Identifică rasa / categoria câinelui, verifică microcipul și carnetul de sănătate/înregistrarea la secția de poliție. Dacă a avut loc un atac asupra unei persoane → verifică art. 12 OUG 55/2002 (infracțiune!).',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția Locală', competenceApply: 'Agentul constatator',
      minLei: 1500, maxLei: 3000, halfIn15Days: true,
      minorRule: 'Deținătorii câinilor din cat. I–II trebuie să aibă minim 18 ani!',
      complementary: 'Sesizare birou protecția animalelor dacă lipsesc sterilizarea / înregistrarea.',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'A condus pe drumul public / în parcul ___ un exemplar canin din rasa ___ (cat. I/II OUG 55/2002) fără ca acesta să poarte botniță și să fie ținut în lesă.',
      source: 'legislatie.just.ro — OUG 55/2002 art. 6 & 18 (ID 35790)',
      keywords: 'caine periculos agresiv botnita lesa pitbull rottweiler amstaff cane corso 55/2002'
    },
    {
      id: 'alt-fumat-inchis', cat: 'altele', actId: 'l349', branch: ['op', 'igjr', 'igsu'], defaultModel: 'op',
      law: 'Legea 349/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/36571',
      prevArt: 'art. 3 alin. (1)', sancArt: 'art. 10 lit. a)',
      title: 'Fumatul în spații publice închise, locuri de joacă sau mijloace de transport',
      classification: 'Contravenție · 100–500 lei PF (5.000–15.000 lei PJ)',
      legalSummary: 'Fumatul (inclusiv țigări electronice în mijloace de transport / unități de învățământ / spații publice interzise) în orice spațiu public închis cu acoperiș și cel puțin doi pereți.',
      fieldGuide: 'Pentru persoane juridice (administratorul localului care tolerează fumatul), amenda este 5.000 lei la prima abatere, 10.000 lei + suspendare activitate la a doua, 15.000 lei + închidere la a treia!',
      competenceConst: 'Poliția Română, Jandarmeria, ISU, Poliția de Frontieră (în PTF), Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 100, maxLei: 500, halfIn15Days: true,
      minorRule: '14–18 ani: 50–250 lei.',
      complementary: 'Pentru PJ: 5.000 / 10.000 / 15.000 lei (art. 10 lit. b).',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'A fost depistat fumând într-un spațiu public închis (___), încălcând interdicția prevăzută de Legea 349/2002.',
      source: 'legislatie.just.ro — Legea 349/2002 art. 3 & 10 (ID 36571)',
      keywords: 'fumat tigara spatiu inchis local transport loc de joaca 349/2002'
    },
    {
      id: 'alt-ci-expirat', cat: 'altele', actId: 'oug97', branch: ['op', 'igpf', 'rutiera'], defaultModel: 'op',
      law: 'OUG 97/2005', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/63508',
      prevArt: 'art. 19 alin. (1) / art. 39', sancArt: 'art. 43 lit. a)',
      title: 'Neprezentarea la termen pentru eliberarea / preschimbarea cărții de identitate expirate',
      classification: 'Contravenție privind evidența persoanelor · 40–80 lei',
      legalSummary: 'Nerespectarea obligației cetățeanului de a solicita eliberarea unui nou act de identitate în termenul legal (până la expirare sau în 15 zile de la modificarea datelor/domiciliului).',
      fieldGuide: 'Verifică data expirării de pe CI (sau prin scanerul MRZ din Pasul 2!). Avertismentul scris este frecvent prima opțiune dacă expirarea e recentă și persoana cooperează.',
      competenceConst: 'Poliția Română, SPCLEP, Poliția Locală', competenceApply: 'Agentul constatator',
      minLei: 40, maxLei: 80, halfIn15Days: true,
      minorRule: 'La împlinirea vârstei de 14 ani (termen 15 zile): verificare obligație părinte/reprezentant.',
      complementary: 'Îndrumare către SPCLEP pentru preschimbare.',
      retainsDoc: 'Nu se reține CI expirată (cu excepția indiciilor de fals).',
      pvDescTemplate: 'Cu ocazia legitimării din data de ___, s-a constatat că deține cartea de identitate seria ___ nr. ___ expirată din data de ___, fără a solicita preschimbarea acesteia în termenul legal.',
      source: 'legislatie.just.ro — OUG 97/2005 art. 43 (ID 63508)',
      keywords: 'ci expirat buletin expirat carte identitate domiciliu resedinta spclep 97/2005'
    },

    // Infracțiuni transversale (Cod Penal & Legi speciale)
    {
      id: 'cp-ultraj', cat: 'penal', actId: 'cp', branch: ['op', 'rutiera', 'igpf', 'igjr', 'igsu', 'anp'], defaultModel: 'op',
      law: 'Codul Penal (L. 286/2009)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/109855',
      prevArt: 'art. 257 CP', sancArt: 'INFRACȚIUNE (limitele faptei + ⅓; + ½ la polițist / jandarm / polițist de penitenciare)',
      title: 'INFRACȚIUNE: Ultrajul (amenințare, lovire sau violență asupra unui funcționar / polițist / jandarm / militar / ANP)',
      classification: '⛔ INFRACȚIUNE — competență obligatorie Parchet (art. 56 CPP — NU PV contravențional!)',
      legalSummary: 'Amenințarea săvârșită nemijlocit sau prin mijloace de comunicare directă, lovirea, vătămarea corporală ori lipsirea de libertate împotriva unui funcționar public (limitele +⅓) sau a unui polițist, jandarm, militar ori polițist de penitenciare aflat în exercitarea atribuțiilor de serviciu (limitele +½!).',
      fieldGuide: '1) Activează/salvează înregistrarea bodycam! 2) Raportează imediat dispeceratului și ofițerului de serviciu. 3) Identifică martori oculari. 4) Sesizează de îndată procurorul competent — urmărirea penală aparține obligatoriu parchetului!',
      competenceConst: 'Sesizare imediată Parchet (art. 56 CPP)', competenceApply: 'Instanța penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală: 14–16 ani cu discernământ, >16 ani deplină (art. 113 CP).',
      complementary: 'Certificat medico-legal imediat dacă există loviri/leziuni; păstrare probe video/audio.',
      retainsDoc: 'Imobilizare / conducere la sediu conform procedurii legale.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Codul Penal art. 257 (ID 109855)',
      keywords: 'ultraj amenintare lovire politist jandarm anp pompier bodycam parchet infractiune art 257 cp'
    },
    {
      id: 'cp-port-arma-alba', cat: 'penal', actId: 'cp', branch: ['op', 'igjr', 'igpf', 'anp'], defaultModel: 'op',
      law: 'Codul Penal (L. 286/2009)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/109855',
      prevArt: 'art. 372 CP', sancArt: 'Port: 3 luni–1 an sau amendă · Folosire: 6 luni–2 ani sau amendă · Instituții publice: 1–3 ani sau amendă',
      title: 'INFRACȚIUNE: Portul sau folosirea fără drept de obiecte periculoase (cuțit, pumnal, spray iritant, box, electroșoc)',
      classification: '⛔ INFRACȚIUNE — art. 372 Cod Penal (NU PV contravențional!)',
      legalSummary: 'Alin. (1) portul fără drept, la adunări publice, manifestări cultural-sportive, în locuri de distracție/agrement sau în mijloace de transport în comun, al cuțitului, pumnalului, boxului, spray-ului iritant-lacrimogen, electroșocului: 3 luni–1 an sau amendă. Alin. (2) folosirea lor în astfel de locuri: 6 luni–2 ani sau amendă. Alin. (3) portul fără drept în sedii ale autorităților publice, instituțiilor publice, instanțelor: 1–3 ani sau amendă!',
      fieldGuide: '1) Securizează obiectul (mănuși, fără alterarea urmelor). 2) Întocmește PV de constatare a infracțiunii flagrante + PV de ridicare obiecte (vezi tab-ul 📑 Tipizate!). 3) Fotografie la fața locului și audiere martori asistenți.',
      competenceConst: 'Organe de constatare (art. 61 CPP) → organe cercetare penală', competenceApply: 'Instanța penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală de la 14 ani (cu expertiză discernământ 14–16 ani).',
      complementary: 'Ridicare în vederea confiscării speciale (art. 112 CP).',
      retainsDoc: 'Obiectul periculos se ridică pe bază de PV de ridicare.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Codul Penal art. 372 (ID 109855)',
      keywords: 'cutit briceag pumnal spray lacrimogen box electrosoc arma alba port obiecte periculoase art 372 cp infractiune'
    },
    {
      id: 'l194-etnobotanice-penal', cat: 'penal', actId: 'l194', branch: ['op', 'igjr', 'igpf', 'rutiera', 'anp'], defaultModel: 'op',
      law: 'Legea 194/2011', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/132824',
      prevArt: 'art. 16 alin. (1) Legea 194/2011', sancArt: 'Închisoare 3 – 10 ani (operațiuni fără autorizație cu produse susceptibile efecte psihoactive)',
      title: 'INFRACȚIUNE: Operațiuni fără drept cu produse susceptibile de a avea efecte psihoactive (Legea 194/2011)',
      classification: '⛔ INFRACȚIUNE — art. 16 Legea 194/2011 (BCCO / DIICOT — NU PV contravențional!)',
      legalSummary: 'Efectuarea fără autorizație de operațiuni (fabricare, producere, tratare, sinteză, extracție, condiționare, distribuire, punere în vânzare, plasare pe piață, livrare, procurare, ambalare, transport, stocare-depozitare, manipulare) cu produse știind că acestea sunt susceptibile de a avea efecte psihoactive → închisoare 3–10 ani și interzicerea unor drepturi!',
      fieldGuide: 'NU eticheta juridic substanța la fața locului! Purtare mănuși, sigilare în plic cu martor asistent (art. 293 CPP), fotografiere, PV depistare/ridicare și predare imediată către BCCO/DIICOT pentru expertiză fizico-chimică.',
      competenceConst: 'Orice polițist / jandarm / polițist de frontieră / ANP constată flagrantul → BCCO / DIICOT', competenceApply: 'DIICOT / Instanță penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală de la 14 ani (art. 113 CP).',
      complementary: 'Se analizează în corelare cu tabelele din Legea 143/2000 după raportul de constatare tehnico-științifică.',
      retainsDoc: 'Ridicare substanțe suspecte + cântare/ambalaje/telefoane pe PV ridicare.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Legea 194/2011 art. 16 (DetaliiDocumentAfis/132824)',
      keywords: 'psihoactive etnobotanice substante noi snp 194/2011 art 16 diicot bcco infractiune'
    },

    // === LEGEA 126/1995 (modif. Legea 92/2025 & OUG 90/2025) — MATERII EXPLOZIVE & ARTICOLE PIROTEHNICE ===
    {
      id: 'l126-pirotehnice-contr', cat: 'altele', actId: 'l126', branch: ['op', 'igjr', 'igpf', 'igsu'], defaultModel: 'op',
      law: 'Legea 126/1995 (modif. L. 92/2025 & OUG 90/2025)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/7164',
      prevArt: 'art. 34 alin. (2) / art. 38 alin. (1)', sancArt: 'art. 38 (1.000–7.500 lei PF · 2.000–15.000 lei PJ, +100%)',
      title: 'Contravenții privind articolele pirotehnice permise (F1) — intervale, distanțe sau etichetare (L. 92/2025)',
      classification: 'Contravenție · 1.000–7.500 lei PF / 2.000–15.000 lei PJ (majorate cu 100% la PJ!)',
      legalSummary: 'Utilizarea articolelor pirotehnice permise (cat. F1) între 24:00–06:00 (fără autorizare), la distanțe mai mici decât cele legale față de locuințe, instalații electrice/gaze, păduri, drumuri publice sau locuri aglomerate, ori neîndeplinirea obligațiilor administrative art. 38. ACTUALIZAT Legea nr. 92/2025 (în vigoare 09.08.2025) & OUG 90/2025: deținerea/folosirea F2, F3, F4, T1, T2, P1, P2 de către publicul larg fără drept este INFRACȚIUNE (art. 37 alin. 2 — 1–5 ani)!',
      fieldGuide: 'Verifică ÎNTÂI categoria CE de pe ambalaj! DOAR F1 (vârstă ≥16 ani) este permisă publicului larg (cu excepțiile stricte art. 7 alin. 3 pentru P1 auto/PSI). Orice F2, F3, F4, P1/P2 (petarde/baterii), T1/T2 fără autorizare = INFRACȚIUNE art. 37 alin. (2)!',
      competenceConst: 'Poliția Română (inclusiv SAESP), Jandarmeria, Poliția de Frontieră (în zona de competență), ISU',
      competenceApply: 'Agentul constatator',
      minLei: 1000, maxLei: 7500, halfIn15Days: true,
      minorRule: 'F1 se poate deține/folosi doar de la 16 ani; vânzarea F1 către <16 ani = INFRACȚIUNE art. 37 alin. (1)! Pentru contravenții 14–18 ani: limite la ½.',
      complementary: 'Pentru persoane juridice limitele se majorează cu 100% (2.000–15.000 lei)! Confiscarea articolelor pirotehnice pe PV de ridicare.',
      retainsDoc: 'Ridicarea articolelor pirotehnice pe PV.',
      pvDescTemplate: 'A folosit articole pirotehnice categoria F1 în zona ___, nerespectând distanțele/intervalul orar legal față de construcțiile de locuințe și căile publice (Legea 126/1995 art. 34, 38).',
      source: 'legislatie.just.ro — Legea 126/1995 art. 34, 38 (modif. Legea 92/2025 & OUG 90/2025)',
      keywords: 'exploziv explozive explozivi materii explozive pirotehnice petarde artificii pocnitori f1 f2 f3 f4 p1 126/1995 92/2025 revelion'
    },
    {
      id: 'l126-explozivi-infractiune', cat: 'penal', actId: 'l126', branch: ['op', 'igjr', 'igpf', 'igsu'], defaultModel: 'op',
      law: 'Legea 126/1995 (modif. L. 92/2025 & OUG 90/2025)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/7164',
      prevArt: 'art. 37 alin. (1) & alin. (2)', sancArt: 'Alin. (1): 3 luni–1 an sau amendă (F1 <16 ani / neautorizat) · Alin. (2): 1–5 ani (F2, F3, F4, T1, T2, P1, P2 fără drept!)',
      title: 'INFRACȚIUNE: Operațiuni fără drept cu materii explozive sau articole pirotehnice F2–F4, T1–T2, P1–P2 (L. 92/2025)',
      classification: '⛔ INFRACȚIUNE — art. 37 Legea 126/1995 (NU PV contravențional!)',
      legalSummary: 'ACTUALIZAT Legea nr. 92/2025 (în vigoare 09.08.2025) & OUG 90/2025: Art. 37 alin. (1) (3 luni–1 an sau amendă): comercializarea F1 către persoane sub 16 ani, comercializarea/prepararea/depozitarea F1 de persoane neautorizate, depășirea capacității de depozitare cu >25%. Art. 37 alin. (2) (închisoare 1–5 ani!): prepararea, producerea, experimentarea, deținerea, transmiterea, depozitarea, distrugerea, comercializarea sau folosirea fără drept a articolelor pirotehnice din categoriile F2, F3, F4, T1, T2, P1, P2 (cu excepțiile stricte art. 7 alin. 3 pentru P1 auto/PSI)!',
      fieldGuide: '1) Nu manevra brusc materiale suspecte — asigură perimetrul și solicită pirotehniști / SAESP dacă există risc de detonare. 2) Fotografiază etichetele/marcajul CE și categoria (F2/F3/F4/P1/T1). 3) Întocmește PV de constatare a infracțiunii flagrante + PV de ridicare în vederea confiscării.',
      competenceConst: 'Organe de cercetare penală (SAESP / Poliție / IGPF) + sesizare Parchet', competenceApply: 'Instanța penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală de la 14 ani (cu discernământ) / 16 ani.',
      complementary: 'Ridicare și predare către SAESP / cameră de corpuri delicte specializată.',
      retainsDoc: 'Se ridică materiile explozive / articolele pirotehnice pe bază de PV.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Legea 126/1995 art. 37 (modif. Legea 92/2025 & OUG 90/2025)',
      keywords: 'exploziv explozive explozivi materii explozive detonator dinamita pirotehnice petarde f2 f3 f4 p1 p2 t1 t2 saesp 126/1995 92/2025 art 37 infractiune'
    },

    // === LEGEA 171/2010 & LEGEA 331/2024 — MATERIALE LEMNOASE / SILVIC ===
    {
      id: 'silv-transport-fara-aviz', cat: 'silvic', actId: 'l171', branch: ['op', 'rutiera', 'igjr', 'igpf', 'general'], defaultModel: 'silvic',
      law: 'Legea 171/2010', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248',
      prevArt: 'art. 19 alin. (2) lit. a)–c), alin. (10) și (10^1)', sancArt: 'art. 19 alin. (2), cu delimitarea art. 151 alin. (2)–(4) din Legea nr. 331/2024',
      title: 'Control transport materiale lemnoase — lipsă document/proveniență, diferențe de volum și prag penal (5,01 mc)',
      classification: 'Contravenție pentru 0,1–5,00 mc (art. 19 L. 171/2010); INFRACȚIUNE de la 5,01 mc (art. 151 L. 331/2024)',
      legalSummary: 'Separă lipsa documentului de transport, lipsa provenienței legale și diferența dintre volumul/specia constatată și aviz. Pentru transport fără document ori fără proveniență legală, regimul contravențional al art. 19 alin. (2) L. 171/2010 acoperă, în ipotezele prevăzute de lege, volumele de 0,1–5,00 mc; pragul penal al art. 151 alin. (2) L. 331/2024 începe la 5,01 mc (5,01–10,00; 10,01–20,00; minimum 20,01). Verifică separat art. 151 alin. (3)–(4), inclusiv repetarea în interval de un an (OUG 63/2025).',
      fieldGuide: 'Verifică avizul și datele disponibile în SUMAL 2.0, confruntă documentele cu încărcătura și separă lipsa documentului, lipsa provenienței și diferența de volum/specie. Pentru cubaj, solicită personal silvic/specialist competent și consemnează metoda, speciile, sortimentele, toleranțele și rezultatul. Folosește PV Silvic (Anexele 1, 2, 3) numai pentru contravenția concretă.',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția de Frontieră (în zona de competență), Garda Forestieră, personal silvic împuternicit',
      competenceApply: 'Agentul constatator (cu inventariere tehnică silvică)',
      minLei: 1000, maxLei: 10000, halfIn15Days: true,
      minorRule: '14–18 ani: limite reduse la ½. Pentru operatori economici (PJ) amenzile sunt mai mari conform pragului de volum.',
      complementary: 'Confiscarea materialelor lemnoase (Anexa nr. 3 distinctă, 4 exemplare, termen probare max. 3 zile). Pentru infracțiunile art. 151 alin. (2)–(4), mijlocul de transport se confiscă obligatoriu potrivit alin. (5); nu extinde această măsură automat la contravenții.',
      retainsDoc: 'Predarea materialelor lemnoase în custodie potrivit art. 152 L. 331/2024.',
      pvDescTemplate: 'A transportat cu autovehiculul/ansamblul nr. ___ cantitatea de ___ m³ material lemnos (specia ___, sortiment ___), în condițiile: [lipsă document specific / lipsă proveniență legală / diferență constatată față de aviz], conform verificărilor și determinărilor consemnate în anexă.',
      source: 'Portal Legislativ — Legea 171/2010 art. 19 (ID 293248); Legea 331/2024 art. 151–152 (ID 312599)',
      keywords: 'materiale lemnoase lemn lemne busteni cherestea transport silvic sumal 2.0 aviz insotire provenienta legala 5.01 mc art 151 331/2024 confiscare custodie ocol silvic 171/2010'
    },
    {
      id: 'silv-rupere-distrugere-ffn', cat: 'silvic', actId: 'l171', branch: ['op', 'igjr', 'general'], defaultModel: 'silvic',
      law: 'Legea nr. 171/2010', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248',
      prevArt: 'art. 8 alin. (1) lit. a)', sancArt: 'art. 8 alin. (2)',
      title: 'Ruperea, distrugerea, degradarea sau scoaterea din rădăcini fără drept din FFN',
      classification: 'Contravenție numai în condițiile art. 8 alin. (1) lit. a) — prejudiciu ≤5× prețul mediu, fără condiții de infracțiune',
      legalSummary: 'Art. 8 alin. (1) lit. a) L. 171/2010 privește ruperea, distrugerea, degradarea ori scoaterea din rădăcini fără drept a arborilor, puieților sau lăstarilor din FFN, dacă prejudiciul este de până la 5 ori prețul mediu al unui mc de lemn pe picior și fapta nu a fost săvârșită în condiții de infracțiune. Nu include tăierea fără drept, care are regim penal distinct la art. 143 Codul silvic.',
      fieldGuide: 'Stabilește cu personalul silvic natura exactă a acțiunii, statutul terenului, specia, diametrul și valoarea prejudiciului. Dacă fapta este tăiere fără drept din FFN → verifică infracțiunea art. 143 L. 331/2024.',
      competenceConst: 'Poliția Română, Jandarmeria, Garda Forestieră și personal silvic împuternicit, în limitele competenței',
      competenceApply: 'Agentul constatator competent, cu determinarea tehnică a personalului silvic când este necesară',
      minLei: 1000, maxLei: 5000, halfIn15Days: true,
      minorRule: 'Răspunderea contravențională a minorului se stabilește potrivit OG 2/2001.',
      complementary: 'Măsurile complementare și despăgubirile se dispun potrivit textului aplicabil și după determinarea prejudiciului.',
      retainsDoc: 'Consemnează determinarea tehnică și actele de constatare.',
      pvDescTemplate: 'A rupt/distrus/degradat/scos din rădăcini fără drept ___ [arbori/puieți/lăstari] din fondul forestier național, specia ___, diametrul ___, prejudiciul stabilit potrivit documentației silvice ___, în condițiile art. 8 alin. (1) lit. a) din Legea nr. 171/2010.',
      source: 'Portal Legislativ — Legea nr. 171/2010 art. 8 alin. (1) lit. a) (ID 293248)',
      keywords: 'rupere distrugere degradare scoatere radacini arbori puieti lastari FFN contraventie silvica art 8 171/2010'
    },
    {
      id: 'silv-taiere-afara-ffn', cat: 'silvic', actId: 'l171', branch: ['op', 'igjr', 'general'], defaultModel: 'silvic',
      law: 'Legea nr. 171/2010', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248',
      prevArt: 'art. 8 alin. (1) lit. b)', sancArt: 'art. 8 alin. (3)',
      title: 'Tăierea sau vătămarea arborilor din vegetația forestieră din afara FFN',
      classification: 'Contravenție silvică — art. 8 alin. (1) lit. b), cu amendă pe tranșe de volum (1.000–50.000 lei) + confiscare',
      legalSummary: 'Tăierea, ruperea ori scoaterea din rădăcini fără drept, precum și distrugerea sau vătămarea arborilor din vegetația forestieră din afara fondului forestier național, în condițiile art. 8 alin. (1) lit. b) L. 171/2010. Amenda și confiscarea materialelor se stabilesc pe tranșele de volum de la alin. (3): ≤10 mc; 10,01–30 mc; 30,01–100 mc; 100,01–500 mc; >500 mc.',
      fieldGuide: 'Confirmă că terenul este în afara FFN și identifică regimul juridic al vegetației. Solicită determinarea volumului și a prejudiciului de către personal silvic competent.',
      competenceConst: 'Poliția Română, Jandarmeria, Garda Forestieră și personal silvic împuternicit, în limitele competenței',
      competenceApply: 'Agentul constatator competent, cu documentație silvică',
      minLei: 1000, maxLei: 50000, halfIn15Days: true,
      minorRule: 'Răspunderea contravențională a minorului se stabilește potrivit OG 2/2001.',
      complementary: 'Confiscarea materialelor lemnoase în condițiile art. 8 alin. (3) L. 171/2010.',
      retainsDoc: 'Predarea materialelor confiscate se documentează separat (Anexa 3); nu presupune confiscarea vehiculului.',
      pvDescTemplate: 'A tăiat, rupt, distrus sau vătămat fără drept arbori din vegetația forestieră situată în afara FFN, în volum de ___ mc, specia ___, conform determinării tehnice anexate, în condițiile art. 8 alin. (1) lit. b) și alin. (3) din Legea nr. 171/2010.',
      source: 'Portal Legislativ — Legea nr. 171/2010 art. 8 alin. (1) lit. b) și alin. (3) (ID 293248)',
      keywords: 'taiere ilegala arbori vegetatie forestiera afara FFN volum amenda confiscare art 8 171/2010'
    },
    {
      id: 'silv-taiere-fara-drept', cat: 'silvic', actId: 'l331', branch: ['op', 'igjr', 'general'],
      law: 'Legea nr. 331/2024 — Codul silvic', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/312599',
      prevArt: 'art. 143 alin. (1)', sancArt: 'art. 143 alin. (1) lit. a)–c) (6 luni–3 ani / 1–5 ani / 2–7 ani)',
      title: 'INFRACȚIUNE: Tăierea fără drept de arbori din fondul forestier național (art. 143 Codul silvic)',
      classification: '⛔ INFRACȚIUNE SILVICĂ — art. 143 Codul silvic (NU PV contravențional!)',
      legalSummary: 'Tăierea fără drept de arbori din FFN, indiferent de forma de proprietate, constituie infracțiune potrivit art. 143 alin. (1) L. 331/2024: prejudiciu ≤5× preț mediu → 6 luni–3 ani sau amendă; 5×–20× → 1–5 ani + interzicere art. 66 alin. (1) lit. g) CP; >20× → 2–7 ani + interzicere. Tentativa se pedepsește. Verifică excepțiile art. 143 alin. (4)–(5).',
      fieldGuide: 'Confirmă statutul FFN, lipsa dreptului de tăiere și identitatea/specia arborilor. Solicită personal silvic competent pentru măsurători și calculul prejudiciului. Nu emite PV contravențional; sesizează organul de urmărire penală!',
      competenceConst: 'Poliția Română și organele silvice competente, fiecare în limitele atribuțiilor legale',
      competenceApply: 'Organul de urmărire penală / procurorul și instanța penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspunderea penală se stabilește potrivit Codului penal (art. 113 CP).',
      complementary: 'Calculul prejudiciului forestier și măsurile asigurătorii/confiscarea potrivit Codului silvic și CPP.',
      retainsDoc: 'Nu folosi modelul PV contravențional Silvic; întocmește actele de constatare și sesizare penală potrivit CPP.',
      pvDescTemplate: '',
      source: 'Portal Legislativ — Legea nr. 331/2024 art. 143 (ID 312599)',
      keywords: 'taiere fara drept arbori FFN infractiune art 143 cod silvic prejudiciu forestier 331/2024'
    },
    {
      id: 'silv-depozitare-fara-provenienta', cat: 'silvic', actId: 'l171', branch: ['op', 'igjr', 'general'], defaultModel: 'silvic',
      law: 'Legea 171/2010', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248',
      prevArt: 'art. 19 alin. (1) lit. c)–e)', sancArt: 'art. 19 alin. (2)',
      title: 'Primirea, depozitarea, prelucrarea sau comercializarea materialelor lemnoase fără proveniență legală',
      classification: 'Contravenție silvică · 5.000–10.000 lei + confiscare material lemnos (Anexa 3)',
      legalSummary: 'Deținerea în depozite, puncte de lucru ori gospodării sau prelucrarea/comercializarea de materiale lemnoase fără documente de proveniență legală ori neintroducerea lor în evidența SUMAL 2.0.',
      fieldGuide: 'Inventariază stocul faptic față de stocul scriptic din SUMAL 2.0 împreună cu Garda Forestieră/Ocolul Silvic și consemnează diferența exactă pe specii și sortimente în modelul „🌲 PV Silvic” (Anexele 1, 2 și 3).',
      competenceConst: 'Poliția Română, Garda Forestieră, personal silvic împuternicit',
      competenceApply: 'Agentul constatator',
      minLei: 5000, maxLei: 10000, halfIn15Days: true,
      minorRule: 'Aplicabil de regulă persoanelor majore și operatorilor economici (PJ).',
      complementary: 'Confiscarea materialului lemnos fără proveniență legală și predarea în custodie la Ocolul Silvic (Anexa 3).',
      retainsDoc: 'Anexă de cubaj / inventariere semnată + Anexa 3 predare în custodie.',
      pvDescTemplate: 'A deținut / depozitat la punctul de lucru din ___ cantitatea de ___ m³ material lemnos (specia ___, sortiment ___) fără documente de proveniență legală în SUMAL 2.0.',
      source: 'legislatie.just.ro — Legea 171/2010 art. 19 (ID 293248)',
      keywords: 'depozit lemn gater cherestea materiale lemnoase stoc sumal 2.0 silvic confiscare 171/2010'
    },

    // === LEGEA 295/2004 — ARME ȘI MUNIȚII ===
    {
      id: 'l295-pastrare-viza-arma', cat: 'altele', actId: 'l295', branch: ['op', 'igpf', 'igjr'], defaultModel: 'op',
      law: 'Legea 295/2004 (r)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/53564',
      prevArt: 'art. 129 pct. 1–14 (obligații păstrare / viză / anunțare)', sancArt: 'art. 130 alin. (1) lit. c)–d)',
      title: 'Nepăstrarea armelor în condiții de securitate (dulap metalic) sau neprezentarea la viza permisului',
      classification: 'Contravenție privind regimul armelor și al munițiilor · 2.000–5.000 lei',
      legalSummary: 'Nerespectarea obligației de păstrare a armelor și munițiilor în dulap/casetă metalică asigurată cu cheie/cifru, separat de muniție, ori neprezentarea la prelungirea valabilității permisului de armă în termenul legal.',
      fieldGuide: 'Atenție: deținerea sau portul unei arme letale ori neletale supuse autorizării FĂRĂ drept (sau nedepunerea la armurier în 10 zile de la expirarea permisului) este INFRACȚIUNE (art. 342 CP)! Anunță imediat SAESP.',
      competenceConst: 'Poliția Română (SAESP / ordine publică), Poliția de Frontieră (în zona de competență)',
      competenceApply: 'Agentul constatator',
      minLei: 2000, maxLei: 5000, halfIn15Days: true,
      minorRule: 'Titularii de permise de armă sunt exclusiv persoane majore.',
      complementary: 'Suspendarea sau anularea dreptului de deținere/port și folosire a armelor (prin SAESP).',
      retainsDoc: 'Ridicarea armei/permisului în cazurile expres prevăzute de Legea 295/2004.',
      pvDescTemplate: 'Cu ocazia verificării efectuate la domiciliul din ___, s-a constatat că titularul permisului de armă seria ___ nr. ___ nu a respectat condițiile legale de păstrare în siguranță a armei / nu s-a prezentat la viza periodică.',
      source: 'legislatie.just.ro — Legea 295/2004 art. 129–130 (ID 53564)',
      keywords: 'arma arme munitie permis arma viza pastrare dulap metalic saesp pistol vanatoare 295/2004'
    },
    {
      id: 'cp-art342-arme', cat: 'penal', actId: 'l295', branch: ['op', 'igpf', 'igjr', 'anp'], defaultModel: 'op',
      law: 'Codul Penal & Legea 295/2004', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/109855',
      prevArt: 'art. 342 CP', sancArt: 'Letale: 1–5 ani · Neletale: 3 luni–1 an sau amendă · Sustragere: 2–7 ani · Nedepunere 10 zile: 6 luni–3 ani',
      title: 'INFRACȚIUNE: Nerespectarea regimului armelor și al munițiilor (art. 342 Cod Penal)',
      classification: '⛔ INFRACȚIUNE — art. 342 Cod Penal (NU PV contravențional!)',
      legalSummary: 'Alin. (1) deținerea, portul, confecționarea, transportul, orice operațiune fără drept cu arme letale/muniții: închisoare 1–5 ani; alin. (2) arme neletale supuse autorizării fără drept: 3 luni–1 an sau amendă; alin. (3) sustragerea armelor/munițiilor: 2–7 ani; alin. (6) nedepunerea armei/muniției la armurier autorizat în 10 zile de la expirarea perioadei de valabilitate a permisului: 6 luni–3 ani!',
      fieldGuide: '1) Asigură arma în siguranță (fără a șterge urmele papilare, verifică camera cartușului doar de personal instruit!). 2) Solicită SAESP / criminalistică. 3) Întocmește PV de constatare a infracțiunii flagrante și PV de ridicare.',
      competenceConst: 'Organe de cercetare penală (SAESP / Poliție / IGPF) + Parchet', competenceApply: 'Instanța penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală conform art. 113 CP.',
      complementary: 'Confiscare specială (art. 112 CP).',
      retainsDoc: 'Ridicare armă și muniție pe bază de PV.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Codul Penal art. 342 (ID 109855)',
      keywords: 'arma arme munitie pistol pusca glont detinere fara drept nedepunere 10 zile 342 cp saesp 295/2004 infractiune'
    },

    // === LEGEA 217/2003 (modif. L. 232/2025) & LEGEA 26/2024 — ORDIN DE PROTECȚIE PROVIZORIU ===
    {
      id: 'l217-opp-ghid', cat: 'op', actId: 'l217', branch: ['op', 'igjr'], defaultModel: 'op',
      law: 'Legea 217/2003 (r, modif. L. 232/2025) & Legea 26/2024', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/223956',
      prevArt: 'art. 28–35 L. 217/2003 & L. 26/2024 (OPP 5 zile)', sancArt: 'Procedură obligatorie poliție',
      title: 'Emiterea Ordinului de Protecție Provizoriu (OPP — 5 zile) în familie (L. 217/2003) & în afara familiei (L. 26/2024)',
      classification: '📖 GHID OPERATIV OBLIGATORIU — violență domestică & violență extinsă',
      legalSummary: 'La orice sesizare de violență domestică (L. 217/2003), polițiștii completează Formularul de evaluare a riscului (risc iminent: ≥2 DA la Q1–Q7 sau ≥6 DA la Q8–Q21). Pentru fapte de violență/hărțuire/urmărire în afara familiei (vecini, colegi, foști parteneri), se aplică Legea nr. 26/2024 (de asemenea OPP 5 zile emis de polițist!). OPP-ul se transmite parchetului în 24h (confirmare în 48h); prin Legea nr. 232/2025, odată sesizată instanța, OPP se prelungește de drept până la soluționarea în primă instanță.',
      fieldGuide: '1) Separă imediat victima de agresor și verifică dacă sunt copii/arme în locuință. 2) Completează Formularul de evaluare a riscului corespunzător (L. 217/2003 sau L. 26/2024). 3) Informează agresorul că încălcarea OPP este INFRACȚIUNE (6 luni–5 ani — art. 47 L. 217/2003 / art. 18 L. 26/2024).',
      competenceConst: 'Poliția Română (polițiștii care intervin la fața locului)', competenceApply: 'Confirmare procuror în 48 h → judecătorie',
      minLei: 0, maxLei: 0, halfIn15Days: false, isGuideNote: true,
      minorRule: 'Dacă sunt implicați minori, se anunță obligatoriu și DGASPC.',
      complementary: 'Evacuare temporară agresor, reintegrare victimă, distanță minimă determinată, predare arme, monitorizare electronică SIME.',
      retainsDoc: 'Predare chei / arme deținute legal pe bază de PV.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Legea 217/2003 (ID 223956), Legea 232/2025 (ID 305267) & Legea 26/2024',
      keywords: 'violenta domestica ordin protectie provizoriu opp formular risc evacuare agresor victima familie 217/2003 232/2025 26/2024'
    },
    {
      id: 'l217-incalcare-opp', cat: 'penal', actId: 'l217', branch: ['op', 'igjr'], defaultModel: 'op',
      law: 'Legea 217/2003 (r, modif. L. 232/2025)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/223956',
      prevArt: 'art. 47 alin. (1)–(3)', sancArt: 'INFRACȚIUNE (închisoare 6 luni–5 ani; alin. 3 recidivă: limitele +½!)',
      title: 'INFRACȚIUNE: Încălcarea Ordinului de Protecție / OPP în violența domestică (agravantă recidivă L. 232/2025)',
      classification: '⛔ INFRACȚIUNE — art. 47 Legea 217/2003 (NU PV contravențional!)',
      legalSummary: 'Nerespectarea de către agresor a oricărei măsuri impuse prin ordinul de protecție sau ordinul de protecție provizoriu constituie infracțiune și se pedepsește cu închisoare de la 6 luni la 5 ani. ACTUALIZAT Legea nr. 232/2025: conform art. 47 alin. (3), dacă fapta este săvârșită de o persoană care a mai comis anterior o infracțiune de încălcare a OP/OPP, limitele speciale ale pedepsei se majorează cu jumătate (+½)!',
      fieldGuide: '1) Verifică existența și valabilitatea ordinului în evidență/SIME. 2) Documentează încălcarea (bodycam, capturi mesaje/apeluri, declarații martori). 3) Conduce agresorul la sediu și sesizează organele de cercetare penală (posibilă reținere 24h!).',
      competenceConst: 'Poliția Română / organe de cercetare penală + Parchet', competenceApply: 'Instanța penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală conform art. 113 CP.',
      complementary: 'Verificare măsuri preventive (reținere 24h).',
      retainsDoc: 'Conducere la sediu + PV constatare infracțiune flagrantă.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — Legea 217/2003 art. 47 (modif. Legea 232/2025, ID 305267)',
      keywords: 'incalcare ordin protectie opp violenta domestica apropiere victima contactare 217/2003 232/2025 art 47 infractiune'
    },

    // === OUG 92/2021 — DEȘEURI (CONTRAVENȚIE & INFRACȚIUNE) & LEGEA 50/1991 — CONSTRUCȚII ===
    {
      id: 'oug92-abandonare-deseuri', cat: 'silvic', actId: 'oug92', branch: ['op', 'igjr', 'general'], defaultModel: 'general',
      law: 'OUG 92/2021', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/245846',
      prevArt: 'art. 20 alin. (3)–(4)', sancArt: 'art. 62 alin. (1) lit. b) (30.000–45.000 PF / 50.000–70.000 PJ)',
      title: 'Abandonarea, aruncarea sau eliminarea deșeurilor în afara spațiilor autorizate',
      classification: 'Contravenție privind protecția mediului · 30.000–45.000 lei PF / 50.000–70.000 lei PJ + confiscare vehicul',
      legalSummary: 'Abandonarea, aruncarea sau ascunderea deșeurilor de orice fel în afara spațiilor autorizate (câmp, marginea drumurilor, cursuri de apă). Atenție: incendierea sau îngroparea deșeurilor constituie INFRACȚIUNE (art. 66 OUG 92/2021 — 1–5 ani închisoare)!',
      fieldGuide: 'Fotografiază deșeurile, autovehiculul utilizat la descărcare și coordonatele/locul exact. Dacă deșeurile au fost incendiate sau îngropate → sesizare penală art. 66 OUG 92/2021!',
      competenceConst: 'Garda Națională de Mediu, Poliția Română, Jandarmeria, Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 30000, maxLei: 45000, halfIn15Days: true,
      minorRule: '14–18 ani: limite reduse la ½. Pentru persoane juridice (PJ): 50.000–70.000 lei.',
      complementary: 'Confiscarea autovehiculului/mijlocului folosit la săvârșirea contravenției (art. 62 alin. 2) și obligația ridicării/curățării terenului.',
      retainsDoc: 'Verificare măsură confiscare vehicul + informare Garda de Mediu.',
      pvDescTemplate: 'A abandonat / aruncat cantitatea de aprox. ___ kg/mc deșeuri (tip: ___) din autovehiculul nr. ___ pe terenul situat în ___, în afara spațiilor autorizate.',
      source: 'legislatie.just.ro — OUG 92/2021 art. 20 & art. 62 (ID 245846)',
      keywords: 'deseuri gunoi moloz abandonare aruncare mediu confiscare vehicul 92/2021'
    },
    {
      id: 'oug92-incendiere-penal', cat: 'penal', actId: 'oug92', branch: ['op', 'igjr', 'igsu', 'general'], defaultModel: 'general',
      law: 'OUG 92/2021', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/245846',
      prevArt: 'art. 66 alin. (1) lit. e)–g) OUG 92/2021', sancArt: 'Închisoare 1 – 5 ani sau amendă penală',
      title: 'INFRACȚIUNE: Incendierea, îngroparea sau eliminarea ilegală a deșeurilor (OUG 92/2021 art. 66)',
      classification: '⛔ INFRACȚIUNE DE MEDIU — art. 66 OUG 92/2021 (NU PV contravențional!)',
      legalSummary: 'Incendierea oricărui tip de deșeu și/sau substanță ori obiect, îngroparea deșeurilor sau eliminarea acestora în afara spațiilor autorizate cu punerea în pericol a vieții/sănătății/mediului constituie infracțiune (închisoare 1–5 ani sau amendă penală; 3–5 ani conform modificărilor speciale pentru incendiere/îngropare!).',
      fieldGuide: '1) Solicită ISU pentru stingere dacă focul e activ. 2) Fotografiază/filmează focarul, tipul deșeurilor (cabluri, anvelope, plastic, deșeuri periculoase) și identifică făptuitorii. 3) Întocmește PV constatare infracțiune flagrantă + sesizare Garda de Mediu & Parchet.',
      competenceConst: 'Poliția Română, Jandarmeria, Garda Națională de Mediu, ISU (constatare/sesizare)', competenceApply: 'Parchet / Instanță penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală de la 14 ani (art. 113 CP).',
      complementary: 'Sesizare Garda de Mediu pentru evaluare poluare/prejudiciu ecologic.',
      retainsDoc: 'Probe foto/video + PV constatare flagrant.',
      pvDescTemplate: '',
      source: 'legislatie.just.ro — OUG 92/2021 art. 66 (ID 245846)',
      keywords: 'incendiere ardere ingropare deseuri cabluri cauciucuri anvelope poluare infractiune 66 92/2021'
    },
    {
      id: 'l50-constructii-fara-autorizatie', cat: 'silvic', actId: 'l50', branch: ['general', 'op'], defaultModel: 'general',
      law: 'Legea 50/1991 (r)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/1573',
      prevArt: 'art. 26 alin. (1) lit. a)', sancArt: 'art. 26 alin. (2) (1.000–100.000 lei)',
      title: 'Executarea sau desființarea lucrărilor de construcții fără autorizație de construire / desființare',
      classification: 'Contravenție privind disciplina în construcții · 1.000–100.000 lei',
      legalSummary: 'Executarea ori desființarea, totală sau parțială, fără autorizație a lucrărilor prevăzute de art. 3 din Legea 50/1991 sau cu nerespectarea autorizației și proiectului tehnic. (În zone protejate / monumente istorice → verifică infracțiunea art. 24!).',
      fieldGuide: 'Consemnează stadiul exact al lucrărilor, dimensiunile estimative, adresa/nr. cadastral și dispune oprirea imediată a lucrărilor neautorizate.',
      competenceConst: 'Poliția Locală (disciplina în construcții), Inspectoratul de Stat în Construcții (ISC), primar/împuterniciți',
      competenceApply: 'Agentul constatator',
      minLei: 1000, maxLei: 100000, halfIn15Days: true,
      minorRule: 'Aplicabil beneficiarilor / executanților majori și persoanelor juridice.',
      complementary: 'Oprirea executării lucrărilor și stabilirea termenului de intrare în legalitate sau desființare (art. 28).',
      retainsDoc: 'Nu se rețin documente.',
      pvDescTemplate: 'A executat lucrări de construire/extindere constând în ___ la imobilul situat în ___, fără a deține autorizație de construire emisă de autoritatea competentă.',
      source: 'legislatie.just.ro — Legea 50/1991 art. 26 (ID 1573)',
      keywords: 'constructii constructie autorizatie construire demolare santier disciplina urbanism isc 50/1991'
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
      subtitle: 'Speță demonstrativă; structura formularului oficial curent nu a fost verificată (actualizat OUG 17/2026).',
      pvModel: 'igsu',
      samplePv: {
        model: 'igsu', series: 'SU', number: '008412', locality: 'Sibiu', county: 'Sibiu',
        agentName: 'Plt. adj. Sava Cristian', agentUnit: 'I.S.U. „Cpt. Dumitru Croitoru” Sibiu', court: 'Judecătoria Sibiu',
        fullName: 'Tudor Gheorghe (exemplu fictiv)', idType: 'C.I.', idSeries: 'SB', idNumber: '445566', idIssuedBy: 'SPCLEP Sibiu',
        cnp: '1750918320017', domCity: 'Sibiu', domStr: 'Str. Lungă', domNr: '78', domCounty: 'Sibiu',
        citizenship: 'Română', nationality: 'Română', actPlace: 'Teren extravilan limitrof DJ106, com. Șelimbăr',
        offenseIds: ['isu-ardere-miristi'], objections: 'Am stins focul imediat după avertizare.'
      }
    },
    {
      id: 'tpl-pv-anp', kind: 'pv', branch: 'anp', icon: '🔒',
      title: 'Exemplu fictiv PV — ANP / Penitenciare (art. 186 Legea 254/2013 · termen 48h)',
      subtitle: 'Speță demonstrativă contravenție ANP (bunuri interzise de regulament în afara art. 185 + confiscare + 48h).',
      pvModel: 'anp',
      samplePv: {
        model: 'anp', series: 'ANP', number: '001245', locality: 'Timișoara', county: 'Timiș',
        agentName: 'Ag. pr. pol. pen. Luca Florin', agentUnit: 'Penitenciarul Timișoara', court: 'Judecătoria Timișoara',
        fullName: 'Nistor Pavel (exemplu fictiv)', idType: 'C.I.', idSeries: 'TM', idNumber: '667788', idIssuedBy: 'SPCLEP Timișoara',
        cnp: '1860412350012', domCity: 'Timișoara', domStr: 'Str. Popa Șapcă', domNr: '7', domCounty: 'Timiș',
        citizenship: 'Română', nationality: 'Română', actPlace: 'Sector vizite / control acces — Penitenciarul Timișoara',
        offenseIds: ['anp-contraventie-art186'], objections: 'Nu am știut că obiectele sunt interzise de regulament.'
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
      legalRef: 'Legea 218/2002 rep. (art. 32^1–32^13) · OUG 104/2001 · Legea 550/2004',
      summary: 'Când ai dreptul să legitimezi o persoană, limitele controlului corporal preventiv și procedura conducerii la sediul poliției (verificare imediată + eliberare imediată + PV cu copie).',
      keyPoints: [
        'Prezentarea calității: înainte de a solicita actul de identitate, polițistul/jandarmul se prezintă cu grad, nume, unitate și (dacă este în civil) prezintă legitimația de serviciu (art. 32^2).',
        'Cazuri de legitimare: încălcarea legii, suspiciuni rezonabile privind pregătirea/săvârșirea unei fapte ilegale, zone cu risc sau perimetre restricționate, martori ai unei fapte.',
        'Controlul corporal și al bagajelor (art. 32^3): se efectuează de regulă de o persoană de același sex, strict pentru prevenirea riscului (arme/obiecte periculoase) sau descoperirea bunurilor provenite din fapte ilicite; dacă se ridică bunuri, se întocmește PV de ridicare.',
        'Conducerea la sediu (art. 32^4–32^8 L. 218/2002): verificarea identității se face de îndată, iar persoana este eliberată imediat după încetarea motivului (fără prag generic de 8–12 ore); se aduc la cunoștință drepturile (art. 32^6 — avocat, anunțare persoană) și se întocmește PV cu copie înmânată persoanei (art. 32^8).',
        'BodyCam: informează persoana când intervenția este înregistrată audio-video și nu opri camera pe parcursul procedurii.'
      ],
      pitfalls: 'Greșeală frecventă: reținerea unei persoane peste durata strict necesară verificării imediate sau omiterea înmânării copiei PV de conducere la sediu (art. 32^8).'
    },
    {
      id: 'guide-pv-fara-nulitati', icon: '📝', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr', 'igsu', 'anp', 'general'],
      title: 'Redactarea Procesului-Verbal fără vicii de nulitate (OG 2/2001 art. 16–28 & derogări 2026)',
      legalRef: 'O.G. nr. 2/2001 art. 11, 13, 16, 17, 19 (OUG 84/2024), 25–28, 31 · OUG 7/2026 · OUG 17/2026',
      summary: 'Cum eviți anularea PV în instanță: mențiunile sub sancțiunea nulității absolute (incl. CNP), martorul asistent / dovada audio-video (art. 19 alin. 4), minorii și derogările de plată/avertisment din 2026.',
      keyPoints: [
        'Nulitate absolută (art. 17 — instanța anulează chiar și din oficiu): numele/prenumele agentului; numele/prenumele contravenientului (sau denumire/sediu PJ) și CNP-ul atribuit; fapta săvârșită (descriere concretă!); data comiterii faptei; semnătura agentului constatator.',
        'Descrierea faptei: scrie concret CE a făcut, UNDE, CÂND și CUM — nu copia doar textul abstract al articolului (instanțele anulează PV-urile generice).',
        'Martor asistent / dovadă audio-video (art. 19): alt polițist/jandarm din echipaj NU poate fi martor! Pentru refuzul sau imposibilitatea de a semna, înregistrarea audio-video a organului constatator (BodyCam) înlocuiește martorul (art. 19 alin. 4, OUG 84/2024).',
        'Minori (art. 11) & Derogări 2026: sub 14 ani = NU răspunde; 14–18 ani = limite la ½. Atenție la derogările 2026: plată ½ în 48 ORE (Legea 4/2008 IGJR & art. 186 Legea 254/2013 ANP), FĂRĂ ½ (Legea 307/2006 art. 45 pct. V–VI — OUG 17/2026), FĂRĂ avertisment (suspendare permis OUG 7/2026 art. 95 alin. 1^1 & amenzi ISU >2.500 lei OUG 17/2026)!',
        'Comunicarea (art. 25–27): refuzul primirii înregistrat audio-video (cu persoana prezentă) echivalează cu comunicare pe loc (art. 25 alin. 1^1); altfel comunicare în max. 2 luni.'
      ],
      pitfalls: 'Greșeală frecventă: omiterea CNP-ului, omiterea obiecțiunilor („Nu are obiecțiuni” sau textul exact), aplicarea avertismentului unde legea îl interzice (OUG 7/2026 / OUG 17/2026) sau indicarea unui coleg drept martor.'
    },
    {
      id: 'guide-opp-217', icon: '🏠', branch: ['all', 'op', 'igjr'],
      title: 'Intervenția la violență domestică (L. 217/2003 & L. 232/2025) & OPP extins (L. 26/2024)',
      legalRef: 'Legea 217/2003 art. 28–35, 47 · Legea 232/2025 · Legea 26/2024 art. 18 · Ordin 146/2.578/2018',
      summary: 'Pașii obligatorii la violența în familie și violența/hărțuirea în afara familiei: evaluarea riscului iminent (≥2 DA Q1–7 sau ≥6 DA Q8–21), emiterea OPP (5 zile + prelungire de drept L. 232/2025) și sesizarea procurorului.',
      keyPoints: [
        'Siguranța & delimitarea legii: separă agresorul de victimă; membru de familie → Legea 217/2003 (modif. L. 232/2025); persoană din afara familiei (vecin, coleg, hărțuitor) → Legea 26/2024 (OPP 5 zile)!',
        'Formularul de evaluare a riscului (L. 217/2003): se completează OBLIGATORIU la fiecare intervenție. Risc iminent la minimum 2 răspunsuri „DA” la întrebările 1–7 sau minimum 6 răspunsuri „DA” la întrebările 8–21.',
        'Emiterea OPP (durată inițială 5 zile / 120h): evacuare temporară agresor, reintegrare victimă, păstrare distanță minimă determinată, predare arme, monitorizare electronică SIME unde e aplicabil.',
        'Opoziția victimei: dacă victima refuză emiterea OPP deși există risc iminent, se consemnează expres sub semnătură în procesul-verbal.',
        'Înaintarea către parchet & prelungirea de drept: OPP se transmite procurorului în max. 24h (confirmare în 48h); odată sesizată instanța, OPP se prelungește de drept până la soluționarea în primă instanță (L. 232/2025). Încălcarea = INFRACȚIUNE 6 luni–5 ani (art. 47 L. 217/2003 cu agravantă recidivă +½ alin. 3 / art. 18 L. 26/2024)!'
      ],
      pitfalls: 'Greșeală frecventă: folosirea vechiului prag „≥4 DA”, necompletarea formularului pe motiv că „s-au împăcat” sau ignorarea Legii 26/2024 când agresorul nu este membru de familie.'
    },
    {
      id: 'guide-flagrant', icon: '🚨', branch: ['all', 'op', 'rutiera', 'igpf', 'igjr', 'anp'],
      title: 'Constatarea infracțiunii flagrante & conservarea probelor (art. 293 CPP)',
      legalRef: 'Codul de Procedură Penală art. 61 & art. 293',
      summary: 'Delimitarea contravenție vs. infracțiune, protejarea câmpului infracțional, ridicarea obiectelor și întocmirea PV de constatare a infracțiunii.',
      keyPoints: [
        'Nu aplica PV contravențional când fapta este infracțiune! (ex.: alcoolemie >0,80 g/l sânge / >0,40 mg/l aer, conducere fără permis art. 335 CP, ultraj art. 257 CP, armă albă art. 372 CP, pirotehnice F2–F4/P1–P2 art. 37 alin. 2 L. 126/1995, telefon mobil penitenciar art. 185 L. 254/2013).',
        'Conservarea urmelor: izolează perimetrul, nu atinge cu mâna goală arme/cuțite/pachete suspecte, fotografiază poziția inițială a obiectelor înainte de ridicare.',
        'Conținutul PV de constatare (art. 61 CPP): data/ora/locul exact, descrierea detaliată a celor constatate nemijlocit, declarațiile sumare ale făptuitorului și martorilor oculari, obiectele ridicate și sigilate.',
        'Împrejurările flagrante: menționează clar că persoana a fost surprinsă în timpul săvârșirii faptei sau imediat după (cu obiecte/urme asupra sa).',
        'Predarea de îndată: actele încheiate și mijloacele materiale de probă se predau imediat organelor de urmărire penală competente.'
      ],
      pitfalls: 'Greșeală frecventă: întocmirea unui PV contravențional pentru o faptă ce constituie infracțiune (risc de ne bis in idem / viciere dosar penal).'
    },
    {
      id: 'guide-rutier-alcool', icon: '🚔', branch: ['all', 'rutiera', 'op', 'igpf'],
      title: 'Controlul rutier, testarea Etilotest / DrugTest & regulile OUG 7/2026',
      legalRef: 'OUG 195/2002 art. 88, 95 alin. (1^1), 102, 111 · OUG 7/2026 · HG 530/2026 · Codul Penal art. 336–337',
      summary: 'Pragurile contravenție vs. infracțiune la alcool, interdicția avertismentului la suspendare permis (OUG 7/2026), neplata în 90 zile și dovada înlocuitoare.',
      keyPoints: [
        'Praguri alcoolemie (aer expirat): 0,01–0,40 mg/l → CONTRAVENȚIE (Cl. IV, 9–20 pct. = 1.946,25–4.325 lei + suspendare 90 zile + dovadă FĂRĂ drept de circulație). ⛔ INTERZIS AVERTISMENTUL la orice faptă cu suspendare permis (art. 95 alin. 1^1 OUG 195/2002, OUG 7/2026)! Peste 0,40 mg/l → probe biologice obligatorii (art. 336 CP).',
        'Dreptul la recoltare sânge: chiar între 0,01–0,40 mg/l, conducătorul auto poate solicita recoltarea de mostre biologice pentru stabilirea alcoolemiei în sânge (art. 88 alin. 3).',
        'Refuzul recoltării mostrelor biologice = INFRACȚIUNE art. 337 CP (exclusiv închisoare 1–5 ani, fără alternativă amendă) + dovadă FĂRĂ drept de circulație!',
        'Neplata amenzii rutiere (OUG 7/2026 & HG 530/2026): neachitarea în 90 de zile de la înmânare/comunicare atrage suspendarea automată a dreptului de a conduce (1 zi / 50 lei neachitați; plângerea suspendă termenul).',
        'Date obligatorii în PV: seria aparatului etilotest/radar, seria buletinului de verificare metrologică valabil, ora testării și valoarea afișată (păstrează bonul imprimat!).'
      ],
      pitfalls: 'Greșeală frecventă: acordarea avertismentului la o contravenție cu suspendare permis (interzis expres de art. 95 alin. 1^1) sau eliberarea dovezii CU drept de circulație 15 zile la alcool.'
    },
    {
      id: 'guide-frontiera-minori', icon: '🛂', branch: ['all', 'igpf'],
      title: 'Controlul documentelor la frontieră, verificarea minorilor și cetățenilor terți',
      legalRef: 'Legea 248/2005 · OUG 105/2001 · OUG 194/2002 · Codul Frontierelor Schengen',
      summary: 'Reguli esențiale de control în PTF și zona de frontieră: ieșirea minorilor români, verificarea elementelor de securitate și șederea străinilor.',
      keyPoints: [
        'Ieșirea minorilor români (L. 248/2005 art. 30): cu ambii părinți; sau cu un părinte + declarația notarială a celuilalt (sau hotărâre definitivă / certificat deces); sau cu însoțitor major + declarația ambilor părinți + cazier judiciar însoțitor (excepție: minorul ≥16 ani care călătorește neînsoțit cu acordul părinților pentru studii/concurs/tratament sau domiciliu în străinătate).',
        'Control documente (PRADO / MRZ): verifică valabilitatea, integritatea fizică, fotografia (morfologie față), cifrele de control MRZ și elementele UV/microtext.',
        'Cetățeni terți (OUG 194/2002): verifică regula 90 zile în orice interval de 180 zile (spațiul Schengen), viza/permisul de ședere; depășirea șederii art. 135 lit. e): 400–700 / 600–1.000 / 800–1.200 lei.',
        'Zona de frontieră (OUG 105/2001 art. 75–76): acces neautorizat 500–5.000 lei; refuz control frontieră 500–2.500 lei; pescuit fără aviz 300–1.500 lei (repetare 1.000–5.000 lei + retragere aviz).'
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
        'La data de 12.12.2026 sistemul aplicabil este SUMAL 2.0. Verifică avizul și datele disponibile pentru vehicul/ansamblu, emitent, stare, moment, origine, destinație, specie, sortiment și volum. Nu presupune un număr fix de fotografii sau existența permanentă a tuturor datelor GPS.',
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
        'Lipsa CNP-ului atribuit, a datei săvârșirii faptei sau a semnăturii agentului constatator',
        'Lipsa numărului de telefon al contravenientului'
      ],
      correct: 1,
      explain: 'Art. 17 OG 2/2001 sancționează cu nulitate absolută lipsa: numelui/prenumelui agentului, numelui/prenumelui contravenientului (sau PJ), CNP-ului atribuit, faptei săvârșite, datei comiterii faptei și semnăturii agentului.'
    },
    {
      id: 'q2',
      q: 'Contravenientul refuză să semneze PV-ul. Poate semna colegul tău din patrulă ca martor asistent?',
      options: [
        'Da, dacă poartă uniformă și bodycam',
        'Nu — art. 19 OG 2/2001 interzice ca martorul să fie un alt agent constatator (dar BodyCam art. 19 alin. 4 înlocuiește martorul la refuz)',
        'Da, doar dacă amenda depășește 1.000 lei'
      ],
      correct: 1,
      explain: 'Art. 19 alin. (2) OG 2/2001 interzice ca martorul să fie un alt agent constatator; conform art. 19 alin. (4) (OUG 84/2024), înregistrarea audio-video a refuzului de a semna de către organul constatator suplinește martorul asistent.'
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
      q: 'O persoană deține și aprinde fără autorizație petarde/baterii categoria F2, F3 sau P1 în spațiul public (Legea 126/1995 modif. L. 92/2025). Ce măsură iei?',
      options: [
        'Întocmești PV contravențional după Legea 61/1991',
        'Verifici încadrarea ca INFRACȚIUNE (art. 37 alin. 2 Legea 126/1995: 1–5 ani) — PV constatare infracțiune & ridicare materiale',
        'Aplici doar avertisment verbal'
      ],
      correct: 1,
      explain: 'Conform Legii 126/1995 modificate prin Legea 92/2025 (în vigoare 09.08.2025), operațiunile fără drept cu articole pirotehnice din categoriile F2, F3, F4, T1, T2, P1, P2 constituie INFRACȚIUNE (art. 37 alin. 2 — închisoare 1–5 ani)!'
    },
    {
      id: 'q5',
      q: 'Ce tip de dovadă înlocuitoare eliberezi la reținerea permisului pentru alcoolemie contravențională (0,25 mg/l aer expirat)?',
      options: [
        'Dovadă CU drept de circulație 15 zile',
        'Dovadă FĂRĂ drept de circulație (și FĂRĂ posibilitate de avertisment — art. 95 alin. 1^1 OUG 7/2026)',
        'Nu se reține permisul sub 0,40 mg/l'
      ],
      correct: 1,
      explain: 'Conform OUG 195/2002 art. 111 alin. (3), pentru conducerea sub influența alcoolului se eliberează întotdeauna dovadă FĂRĂ drept de circulație, iar art. 95 alin. (1^1) (OUG 7/2026) interzice aplicarea avertismentului la faptele cu suspendare permis.'
    },
    {
      id: 'q6',
      q: 'La oprirea unui camion încărcat cu bușteni fără aviz SUMAL 2.0 activ, ce procedură și ce model PV folosești?',
      options: [
        'Model PV Rutieră OUG 195/2002',
        'Solicitarea personalului silvic pentru cubaj + verificare prag penal Cod Silvic (≥5,01 mc) / model dedicat PV Silvic (Legea 171/2010 Anexele 1–3)',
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
    if (/195\/2002/.test(lawL)) { cat = 'rutier'; actId = 'oug195'; }
    else if (/132\/2017/.test(lawL)) { cat = 'rutier'; actId = 'l132'; }
    else if (/226\/2023/.test(lawL)) { cat = 'rutier'; actId = 'l226'; }
    else if (/105\/2001/.test(lawL)) { cat = 'frontiera'; actId = 'oug105'; }
    else if (/194\/2002/.test(lawL)) { cat = 'frontiera'; actId = 'oug194'; }
    else if (/248\/2005/.test(lawL)) { cat = 'frontiera'; actId = 'l248'; }
    else if (/86\/2006/.test(lawL)) { cat = 'frontiera'; actId = 'l86'; }
    else if (/171\/2010/.test(lawL)) { cat = 'silvic'; actId = 'l171'; }
    else if (/331\/2024/.test(lawL)) { cat = 'silvic'; actId = 'l331'; }
    else if (/92\/2021/.test(lawL)) { cat = 'silvic'; actId = 'oug92'; }
    else if (/50\/1991/.test(lawL)) { cat = 'silvic'; actId = 'l50'; }
    else if (/307\/2006|537\/2007/.test(lawL)) { cat = 'isu'; actId = 'l307'; }
    else if (/481\/2004/.test(lawL)) { cat = 'isu'; actId = 'l481'; }
    else if (/254\/2013/.test(lawL)) { cat = 'anp'; actId = 'l254'; }
    else if (/145\/2019/.test(lawL)) { cat = 'anp'; actId = 'l145'; }
    else if (/4\/2008/.test(lawL)) { cat = 'op'; actId = 'l4'; }
    else if (/60\/1991/.test(lawL)) { cat = 'op'; actId = 'l60'; }
    else if (/333\/2003/.test(lawL)) { cat = 'op'; actId = 'l333'; }
    else if (/26\/2024/.test(lawL)) { cat = 'op'; actId = 'l26'; }
    else if (/217\/2003/.test(lawL)) { cat = 'op'; actId = 'l217'; }
    else if (/34\/2008/.test(lawL)) { cat = 'op'; actId = 'oug34'; }
    else if (/218\/2002/.test(lawL)) { cat = 'op'; actId = 'l218'; }
    else if (/295\/2004/.test(lawL)) { cat = 'altele'; actId = 'l295'; }
    else if (/126\/1995/.test(lawL)) { cat = 'altele'; actId = 'l126'; }
    else if (/205\/2004/.test(lawL)) { cat = 'altele'; actId = 'l205'; }
    else if (/21\/2020/.test(lawL)) { cat = 'altele'; actId = 'l21'; }
    else if (/143\/2000/.test(lawL)) { cat = 'penal'; actId = 'l143'; }
    else if (/194\/2011/.test(lawL)) { cat = 'penal'; actId = 'l194'; }
    else if (/2\/2001/.test(lawL)) { cat = 'procedura'; actId = 'og2'; }
    else if (/286\/2009|codul penal|cod penal/.test(lawL)) {
      actId = 'cp';
      var oid = String(o.id || '');
      if (/^rut-/.test(oid)) cat = 'rutier';
      else if (/^igpf-/.test(oid)) cat = 'frontiera';
      else if (/^anp-/.test(oid)) cat = 'anp';
      else if (/^isu-/.test(oid)) cat = 'isu';
      else if (/^(op|igjr)-/.test(oid)) cat = 'op';
      else if (/^silv-/.test(oid)) cat = 'silvic';
      else if (/^spec-/.test(oid)) cat = 'altele';
      else cat = 'penal';
    }
    if (o.isCrimeAlert && actId === 'l61') actId = 'cp';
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
