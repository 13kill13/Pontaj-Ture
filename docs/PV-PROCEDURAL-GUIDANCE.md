# Ghid procedural contextual pentru generatorul PV

Data actualizării: 11.12.2026  
Stare: implementare inițială în lucru; regulile specifice fiecărui formular rămân condiționate de auditul juridic și verificarea facsimilului.

## 1. Principiu

Generatorul PV trebuie să funcționeze ca un asistent procedural contextual, nu ca un formular generic. Explicațiile, rubricile, precompletările și lista de predare se adaptează cumulativ la:
- structura/autoritatea și formularul selectat;
- actul normativ și fiecare faptă adăugată;
- persoană fizică/juridică și datele de domiciliu/sediu;
- locul săvârșirii faptei și locul încheierii PV (nu sunt interschimbabile);
- prezența/refuzul/imposibilitatea de semnare și existența martorului/înregistrării audio-video;
- sancțiunea (avertisment/amendă), plata pe loc, canalul de plată;
- măsurile complementare, documentele reținute, bunurile confiscate și anexele întocmite.

Nicio recomandare procedurală nu se aplică universal dacă există norme speciale sau dacă modelul oficial stabilește o procedură diferită.

## 2. Markere roșii — funcție păstrată

- Funcția „Markere roșii” rămâne permanentă în generator.
- Marchează cu roșu câmpurile care trebuie completate, nu transformă câmpurile opționale în obligații și nu inventează cerințe care nu apar în formularul verificat.
- Poate fi activată/dezactivată independent de modul „Completat/Necompletat”.
- „Printează cu markere” rămâne o acțiune distinctă de tipărirea curată și este blocată cât timp facsimilul oficial nu este verificat.
- Markerele nu pot fi folosite pentru a eticheta o machetă drept formular oficial.

## 3. Ghid procedural în Pasul 4

Ghidul contextual apare în etapa de verificare înainte de semnare și se actualizează după modificarea datelor relevante.

### 3.1 Prezență, semnare și comunicare
- Dacă persoana este prezentă și semnează, se explică înmânarea copiei și a înștiințării de plată, atunci când sunt aplicabile (OG 2/2001 art. 26 alin. (1)).
- Dacă persoana lipsește, refuză sau nu poate semna, explicația diferențiază exact situația. Excepția audio-video din art. 19 alin. (4) privește refuzul/imposibilitatea de semnare înregistrată, nu simpla absență.
- Ghidul indică procedura și termenul de comunicare din art. 26–27, fără să confunde data întocmirii cu data înmânării/comunicării.

### 3.2 Plata și dovada plății
- Termenul pentru plata redusă se raportează la data înmânării/comunicării, nu la data la care utilizatorul începe să completeze PV-ul.
- Regula generală din OG 2/2001 art. 28 alin. (1) este prezentată împreună cu atenționarea privind derogările din alin. (1¹) și legile speciale.
- Modalitatea de plată se alege explicit: neelectronică/cu chitanță sau sistem electronic de plată prevăzut de lege.
- Pentru plata neelectronică, copia chitanței se predă agentului constatator sau se transmite poștal/electronic organului din care acesta face parte (art. 28 alin. (2)).
- Pentru plata prin sistemele electronice prevăzute de lege, dovada care indică data și ora plății înlătură obligația predării copiei (art. 28 alin. (3)).
- Câmpul „organul agentului constatator” pornește din datele unității agentului. Utilizatorul îl poate modifica. Dacă schimbă unitatea agentului, sugestia se actualizează numai dacă nu a fost modificată manual.
- IBAN-ul nu se deduce din județ, localitate sau unitatea agentului. Rămâne necompletat până la verificarea contului oficial aplicabil.
- Pentru persoanele fizice cu domiciliul în România, destinația bugetară se verifică în raport cu bugetul local al UAT/subdiviziunii de domiciliu, potrivit Legii nr. 203/2018 art. 8 alin. (4). Pentru persoanele fără domiciliu în România și persoanele juridice fără sediu în România se verifică regula bugetului de stat din art. 8 alin. (5). Nu se extinde automat regula PF la PJ cu sediu în România; se verifică actul aplicabil.
- Niciun cont, beneficiar sau termen calendaristic nu este inventat automat.

### 3.3 Plângerea și instanța competentă
- Termenul este calculat de la înmânarea/comunicarea PV, potrivit regimului aplicabil.
- Pentru contravențiile rutiere, utilizatorul poate selecta baza teritorială prevăzută de OUG 195/2002 art. 118 alin. (1): locul constatării faptei sau domiciliul/sediul contravenientului. Dacă se alege domiciliul/sediul, ghidul folosește datele deja completate în secțiunea persoanei.
- Pentru regimul general, se verifică OG 2/2001 art. 31–32 și orice normă specială aplicabilă.
- Aplicația nu ghicește numele judecătoriei doar din județ. Numele exact se completează după verificarea competenței într-un nomenclator oficial al instanțelor.
- Pentru rutier, ghidul amintește separat transmiterea dovezii înregistrării plângerii către unitatea de poliție din care face parte agentul, potrivit OUG 195/2002 art. 118 alin. (3).

### 3.4 Măsuri și bunuri
- La reținerea permisului/certificatului/plăcuțelor, ghidul solicită verificarea documentelor efectiv reținute, temeiului și dovezii înlocuitoare, inclusiv dreptul de circulație. Nu presupune durata sau regimul.
- La confiscare/ridicare, ghidul verifică dacă este necesar un formular separat de inventariere, ridicare, predare sau custodie și identifică destinatarul/custodele. Nu folosește automat o anexă generică.

## 4. Precompletare contextuală și suprascriere manuală

### Reguli generale
1. O valoare poate fi propusă automat numai dacă sursa ei este clară și verificabilă.
2. Fiecare câmp auto-populat trebuie să poată fi modificat manual.
3. O modificare manuală devine prioritară; actualizările altor câmpuri nu o suprascriu silențios.
4. Dacă sursa se schimbă (de exemplu unitatea agentului), se actualizează sugestia numai dacă utilizatorul nu a suprascris-o.
5. Se afișează discret sursa sugestiei: „preluat din datele agentului”, „dedus din domiciliul introdus” sau „completat manual”.
6. Datele contravenientului nu sunt salvate în profilul agentului și nu sunt trimise în cloud de funcția de ghidare.

### Câmpuri și surse
| Câmp | Sursa sugestiei | Comportament |
|---|---|---|
| Organul către care se transmite copia chitanței | Unitatea agentului constatator | Precompletat din unitatea agentului; editabil; se actualizează doar dacă nu a fost suprascris. |
| Instanța pentru plângere rutieră | Locul faptei sau domiciliul/sediul, la alegerea utilizatorului | Se oferă alegerea bazei teritoriale; numele instanței se completează după verificarea jurisdicției. |
| Instanța pentru regimul general | Locul săvârșirii faptei, cu verificarea legii speciale | Nu se deduce doar din localitate/județ; utilizatorul confirmă denumirea exactă. |
| Bugetul beneficiar al amenzii | Tip persoană + domiciliu/sediu + act normativ | Se afișează regula aplicabilă; nu se inventează IBAN-ul. |
| Cont/IBAN de plată | Sursă oficială a bugetului/trezoreriei | Nu se precompletează dintr-un șablon generic; rămâne editabil după verificare. |
| Data-limită pentru plata redusă/depunerea copiei | Data înmânării/comunicării + regula legală aplicabilă | Nu se calculează de la data creării PV; se completează numai după stabilirea datei relevante și verificarea termenului. |
| Destinatarul bunurilor confiscate/custodele | Actul special și procesul-verbal distinct | Se cere alegere/confirmare; nu se deduce doar din structură. |

### Câmpuri care nu se memorează ca date ale agentului
- instanța competentă;
- IBAN-ul/contul de plată;
- domiciliul/sediul și datele contravenientului;
- data comunicării și termenele calculate din aceasta.

## 5. Distribuția documentelor — cine primește și ce rămâne

Listele „Ce înmânezi” și „Ce păstrezi” trebuie să fie generate din reguli structurate, nu din două liste generice scrise pentru toate modelele.

Fiecare regulă de predare va avea cel puțin:
- condiția de activare (prezent și semnează, absent, refuz, amendă, plată pe loc, reținere, confiscare etc.);
- documentul/anexa și numărul exemplarului;
- destinatarul exact (contravenient, agent, unitate, organ fiscal, instanță, custode);
- momentul și modalitatea predării/comunicării;
- temeiul legal și sursa oficială;
- ce semnătură/confirmare/dovadă trebuie păstrată;
- ce rămâne la agent/unitate și ce se arhivează;
- data ultimei verificări și statutul verificării.

Listele se afișează numai după verificarea modelului și a regulilor de circulație/arhivare pentru acel formular. Până atunci nu se presupun trei exemplare, culori, taloane detașabile sau destinații.

## 6. Stare implementată în această iterație

- Markerele roșii existente sunt păstrate, inclusiv comutatorul lor separat de modul alb/completat.
- Pasul 4 are un ghid procedural contextual pentru prezență/semnare, comunicare, plată, dovada plății, plângere, măsuri și confiscare.
- Canalul de plată poate fi ales. La plata electronică, câmpurile pentru depunerea copiei chitanței sunt ascunse, iar explicația indică excepția art. 28 alin. (3).
- Pentru rutier se poate alege baza teritorială a plângerii: locul faptei sau domiciliul/sediul. Denumirea exactă a judecătoriei rămâne confirmată manual până la integrarea unui nomenclator oficial.
- Organul agentului este propus ca destinatar pentru copia chitanței; sugestia se actualizează la schimbarea unității numai dacă nu a fost suprascrisă.
- Instanța și IBAN-ul nu mai sunt preluate din profilul agentului. IBAN-ul și data-limită nu mai au valori fictive implicite.
- Ghidul folosește datele de domiciliu/sediu introduse pentru explicația destinației bugetare, dar nu deduce automat un cont bancar.

## 7. Lucruri rămase înainte de activarea ca instrument oficial

- Audit juridic pe fiecare tip de PV și act special, inclusiv termene, excepții, competență și destinația sumelor.
- Integrarea nomenclatorului oficial al instanțelor și a delimitărilor de competență teritorială, cu sursă și dată de actualizare.
- Catalog oficial verificat al conturilor de plată/IBAN-urilor, numai dacă există o sursă autoritativă și o metodă robustă de actualizare.
- Transformarea listelor de predare/arhivare în reguli condiționale, distincte pe fiecare formular și situație.
- Verificarea fiecărui facsimil oficial 1:1 înainte de activarea tipăririi, a markerelor pe print și a funcției Slide to reveal.
- Testare manuală pe telefon/desktop, inclusiv orientare, zoom, mai multe pagini și date lungi.

## 8. Surse de verificare juridică

- OG nr. 2/2001 — Portalul Legislativ: https://legislatie.just.ro/Public/DetaliiDocument/29779
- OG nr. 2/2001 — text publicat de Ministerul Finanțelor (include art. 28 alin. (2)–(3)): https://mfinante.gov.ro/documents/35673/314940/OG2_2001.pdf
- OUG nr. 195/2002 — Portalul Legislativ: https://legislatie.just.ro/Public/DetaliiDocument/41076
- Legea nr. 203/2018 — publicată în Monitorul Oficial nr. 647/2018; art. 8 alin. (4)–(5) privind destinația bugetară.
- Legea nr. 254/2023 — publicată în Monitorul Oficial nr. 678/2023; modifică art. 118 alin. (1) OUG 195/2002.
- OG nr. 2/2001 art. 28 alin. (2)–(3): modificări prin OUG nr. 41/2016, Monitorul Oficial nr. 490/2016.
- Ordinul MAI nr. 125/2018 — Monitorul Oficial nr. 1000/2018; Anexele nr. 1 și 2 pentru modelele rutiere.

Orice activare a unui formular rămâne condiționată de confruntarea acestor surse cu forma consolidată în vigoare la data verificării și cu facsimilul efectiv utilizat.


## 8. Câmpuri opționale, neaplicabile și rubrici barate

Generatorul trebuie să distingă trei stări, fără a le amesteca:

1. **Obligatoriu** — rezultă din legea aplicabilă și/sau din formularul oficial curent pentru speța selectată. Poate primi marker roșu „DE COMPLETAT” și poate bloca validarea tehnică atunci când lipsa împiedică documentul.
2. **Opțional / recomandat** — nu este condiție universală de validitate. Poate apărea ca sugestie contextuală („Poate fi completat dacă este disponibil/relevant”), cu explicația utilității și a temeiului, dar fără marker roșu de obligatoriu și fără blocarea fluxului.
3. **Neaplicabil** — rubrica nu privește persoana sau situația concretă. Se marchează distinct și, dacă facsimilul permite, se trasează o linie peste spațiul aferent ori se înscrie convenția prevăzută de formular. Nu se lasă doar un câmp gol care pare omis.

### Reguli pentru marcarea neaplicabilului
- PF: rubricile rezervate exclusiv persoanei juridice (denumire, CUI/CIF, nr. registrul comerțului, reprezentant legal) sunt neaplicabile și pot fi barate.
- PJ: rubricile rezervate exclusiv persoanei fizice (CNP, date act identitate personal, ocupație, loc de muncă și domiciliu personal) sunt neaplicabile, în măsura în care formularul nu cere expres datele reprezentantului. Datele reprezentantului se completează în rubrica dedicată, nu se substituie automat cu datele entității.
- Martor, traducător, reținere, confiscare, despăgubiri, mijloace tehnice și alte rubrici condiționale: se barează numai după ce utilizatorul confirmă că situația nu există și după verificarea formularului aplicabil.
- Nu bara automat câmpuri doar pentru că sunt goale. Lipsa datelor nu dovedește neaplicabilitatea.
- Nu altera facsimilul unui formular oficial verificat. Dacă formularul impune „N/A”, „nu este cazul”, linie simplă sau altă convenție, reproduce exact acea convenție.

### Sugestii pentru câmpuri opționale
- Câmpurile opționale pot avea un indiciu discret „Opțional — poate fi completat dacă este relevant”, cu explicația de ce ar ajuta (identificare suplimentară, probă, contact, descriere etc.).
- Sugestiile sunt contextuale și nu se prezintă ca cerințe legale dacă nu există un temei explicit.
- Markerele roșii rămân rezervate exclusiv câmpurilor obligatorii în speța și formularul selectat.

## 9. Ghid procedural distribuit pe întregul flux

Ghidurile nu trebuie să existe doar în Pasul 4. Ele apar contextual, la momentul în care utilizatorul poate lua decizia sau trebuie să execute acțiunea:

| Punct din flux | Conținut minim al ghidului |
|---|---|
| Alegerea structurii și speței | Domeniul de competență, când se aplică procedura, condiții preliminare și limite |
| Alegerea faptei/temeiului | Elemente ce trebuie constatate, probe necesare, norma de descriere vs norma de sancționare, competență și posibile derogări |
| Datele persoanei | PF/PJ, reprezentant, domiciliu/sediu, identificare, rubrici neaplicabile și sursa fiecărei precompletări |
| Descrierea faptei și probe | Ce trebuie observat/consemnat, ce probe se păstrează, lanț de custodie unde este cazul, ce nu poate fi dedus |
| Sancțiuni și măsuri | Condiții pentru amendă/avertisment, măsuri complementare, reținere/confiscare, formulare/anexe separate |
| Înainte de semnare | Controlul rubricilor obligatorii, obiecțiuni, martor/audio-video, semnare și comunicare |
| Predare/comunicare | Cine primește fiecare document, când, prin ce mijloc, dovada predării și termenele care încep să curgă |
| După întocmire | Transmitere, evidență, arhivare, urmărirea termenelor și pașii ulteriori |

Fiecare ghid de speță trebuie să aibă pași numerotați și să distingă: **ce faci acum**, **ce verifici**, **ce documentezi**, **ce predai/păstrezi**, **cine răspunde**, **când** și **ce urmează**. Ghidul se poate afișa ca rezumat scurt lângă câmpul relevant și ca procedură completă expandabilă. Repetarea unei reguli în mai multe puncte este permisă numai când ajută utilizatorul în acel context; sursa și versiunea rămân unice, astfel încât actualizările să nu creeze contradicții.

## 10. Termene — data de întocmire versus înmânare/comunicare

- Data întocmirii PV și data înmânării/comunicării sunt câmpuri și evenimente distincte.
- Pentru regula generală din OG 2/2001 art. 28 alin. (1), cele 15 zile pentru plata a jumătate din minimul amenzii se raportează la înmânarea sau comunicarea PV, nu la începerea completării și nu automat la data întocmirii.
- Aplicația poate calcula o dată orientativă numai după ce utilizatorul selectează modalitatea (înmânat pe loc / comunicat ulterior), introduce sau confirmă data evenimentului și aplicația verifică faptul că nu se aplică o derogare.
- Dacă evenimentul nu este încă produs ori data nu este cunoscută, afișează „Termenul începe de la înmânare/comunicare; data-limită nu poate fi stabilită încă”.
- Dacă există derogare sau incertitudine privind legea specială, nu calcula automat; afișează avertisment și cere verificare.
- Data depunerii/transmiterii copiei chitanței este o obligație distinctă și nu trebuie confundată cu termenul de plată redusă.


## 11. Proceduri operaționale cap-coadă pentru spețe

### Scop
Biblioteca Operativ nu se limitează la formulare și la pașii de completare a PV. Pentru fiecare speță relevantă trebuie să existe, în timp, o procedură completă care îl ajută pe utilizator să înțeleagă întregul parcurs al intervenției, de la observare/sesizare până la închiderea și predarea cazului.

### Structură standard a unei proceduri
1. **Identificarea speței:** ce situație a fost observată/sesizată, ce informații sunt confirmate și ce este încă presupunere.
2. **Competență și temei:** cine are competență, ce condiții legale trebuie să existe, ce limite și excepții se aplică.
3. **Evaluare inițială:** riscuri pentru persoane, public și personal; necesitatea sprijinului/serviciilor specializate; priorități de protecție și asistență.
4. **Pregătire și coordonare:** roluri/responsabilități, comunicare, solicitarea resurselor și informarea persoanei responsabile, după caz.
5. **Contact și verificări:** comunicare, legitimare, verificări permise, consimțământ sau temei legal unde este necesar; distincția între suspiciune și fapt constatat.
6. **Constatare și măsuri:** opțiuni legale, condiții pentru fiecare măsură, autoritatea care o poate dispune, proporționalitate și alternative.
7. **Persoane și bunuri:** protejarea persoanelor, drepturi și informări, măsuri privind bunurile/obiectele, inventariere și trasabilitate, numai în condițiile legii.
8. **Loc și probe:** protejarea/conservarea locului, identificarea și documentarea urmelor, fotografiere/înregistrare când este permis, lanț de custodie și predarea către structura competentă.
9. **Raportare și documentare:** informarea superiorului și a instituțiilor competente, consemnarea cronologică, documentele și anexele necesare.
10. **Încheiere și predare:** verificarea măsurilor rămase, predarea persoanelor/bunurilor/probelor/documentelor, confirmarea primirii, informarea persoanelor îndreptățite și pașii ulteriori.

### Ramificații specifice speței
Procedura nu este o listă rigidă în care toate măsurile se execută automat. Fiecare etapă trebuie să conțină decizii de tipul:
- Ce s-a constatat efectiv?
- Există temei legal pentru următoarea măsură?
- Cine are competența să o dispună sau să o execute?
- Este necesară și proporțională în circumstanțele concrete?
- Ce drepturi, garanții și informări trebuie respectate?
- Ce se documentează și cui se predă?
- Dacă măsura nu este permisă sau nu mai este necesară, care este alternativa legală și sigură?

### Exemple de componente care pot apărea numai condiționat
În funcție de speță, competență și condițiile legale, procedura poate include verificarea zonei pentru alte urme, solicitarea sprijinului, protejarea unui perimetru, controlul persoanei/bagajului/vehiculului/spațiului, conducerea la sediu, folosirea mijloacelor de constrângere, ridicarea ori confiscarea bunurilor și anunțarea superiorului. Niciuna nu este implicit obligatorie pentru toate cazurile. Fiecare necesită condițiile, autoritatea, limitele și documentarea aferente.

### Limită pentru conținutul tactic
Aplicația nu va genera sau inventa instrucțiuni tactice detaliate privind poziționarea operativă, formații, unghiuri, pătrunderea/degajarea/controlul tactic al clădirilor, tehnici de încătușare ori metode de căutare tactică. Acestea se trimit la materialele instituționale aprobate și la instruirea de specialitate. Aplicația poate reda principii generale de siguranță, coordonare, comunicare, proporționalitate și obligația de a respecta ordinele și procedurile instituționale.

### Prezentare în aplicație
- Procedură completă, împărțită în etape expandabile, cu progres și pași rămași.
- Rezumat contextual scurt lângă funcția relevantă (de exemplu la măsuri, probe, comunicare sau documente).
- Legături directe între etapa procedurală, checklist, temei legal, ghid, formular PV și documentele de predare.
- Roluri explicite: responsabil, sprijin, superior/structură notificată, destinatarul predării.
- Pentru fiecare etapă: „Acțiune”, „Condiție/temei”, „Atenție”, „Ce consemnezi”, „Ce urmează”.
- Versiune, dată de verificare, surse oficiale și statut de validare vizibile. Procedurile aflate în schiță sau audit nu se prezintă drept proceduri oficiale aprobate.

### Separarea de ghidul PV
Ghidul PV rămâne un modul/document subordonat: explică întocmirea și circuitul procesului-verbal. Procedura operațională cap-coadă explică gestionarea întregii spețe. Ele se conectează, dar nu se confundă.

### Separarea anexelor și regulilor speciale implementate în Wizard
- **Rutieră (Ordinul MAI nr. 125/2018)**: Anexa nr. 1 (constatare directă / mijloace tehnice) este separată de Anexa nr. 2 (exclusiv mijloace tehnice — include referință înregistrare, poziție kilometrică, confirmare identitate art. 39 OUG 195/2002, RCA, NIF nerezident, zile suspendare și omite rubricile neaplicabile de prezență/martor/plată pe loc).
- **Silvic (Legea nr. 171/2010, `DetaliiDocumentAfis/293248`)**: Anexa 1 (PV principal în 3 exemplare, fără tabel de inventar inline), Anexa 2 (`buildSilvicNoticeHtml` — înștiințare de plată separată cu cont distinct și confirmat separat pentru despăgubiri) și Anexa 3 (`buildSilvicRetentionHtml` — PV separat în 4 exemplare pentru reținere/custodie/confiscare, cu selecție explicită 6.1 vs 6.2 și validare termen probare `>= data reținerii` și `<= +3 zile calendaristice`).
- **Jandarmerie (Legea nr. 4/2008, `DetaliiDocument/311788`)**: termen special de plată 48 de ore pentru jumătate din minim, distinct de regula generală de 15 zile.
- **Statut verificare facsimil**: toate modelele păstrează `formVerifiedCurrent: false`, cu tipărirea oficială blocată; Pasul 5 permite salvarea locală în „PV în lucru”, copierea textului, markere roșii și previzualizarea ciornei structurate (inclusiv filele Anexa 1 / Anexa 2 / Anexa 3 pentru Silvic).
