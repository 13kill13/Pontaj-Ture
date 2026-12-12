# Extinderea Modulului Operativ — Pontaj Ture (gratuit)

Data inițială a auditului: 11.12.2026  
Ramură de lucru: `feature/operative-hub-jac-inspired`  
Principiu: inspirație de organizare din JAC, fără copierea identității vizuale sau presupunerea că datele/formularele JAC sunt automat corecte pentru Pontaj Ture.

## 1. Obiectiv și limite

Modulul Operativ trebuie să fie o bibliotecă documentară și un set de instrumente de lucru pentru utilizatorii autorizați. Nu înlocuiește procedurile interne, sistemele operative cu acces restricționat, consultanța juridică sau formularele tipizate cu regim special.

Se separă clar:
- text normativ oficial;
- explicație/ghid editorial;
- checklist orientativ;
- exemplu fictiv;
- formular oficial reprodus fidel;
- formular de lucru generat de aplicație;
- resursă publică externă versus sistem cu acces restricționat.

Nicio funcție nu trebuie să afirme că o încadrare sau un PV este „garantat valid” ori „gata de semnat” numai pentru că trece validările tehnice.

## 2. Structură și UX

### Bibliotecă legislativă
- Căutare globală după act, articol, alineat, literă, expresie și cuvinte-cheie, fără diferențiere diacritice.
- Fișă de act cu emitent, număr, dată, publicare, stare, versiune consolidată, modificări, dispoziții tranzitorii și link la sursa oficială.
- Fișă de articol cu textul în vigoare, versiuni anterioare, istoric de modificări și legături spre faptele/ghidurile relevante.
- Separarea normei de descriere a faptei de norma de sancționare, competență și măsuri complementare.
- Semnalizare vizibilă când un articol sau cuantum nu a fost verificat recent.

### Ghiduri pe armă/structură
- Un singur filtru de armă/structură activ în lista de ghiduri.
- Ghidurile comune sunt afișate în fiecare structură căreia i se aplică; nu se afișează ca o listă amestecată de arme.
- Metadate recomandate: `id`, `branches[]`, `topics[]`, `legalRefs[]`, `lastVerifiedAt`, `sourceUrls[]`, `status`, `audience`.
- Categoriile, căutarea și filtrele nu trebuie să ascundă ghidurile comune.
- Fiecare ghid are: scop, când se aplică, limite, pași, documente asociate, temeiuri, greșeli frecvente, surse și data verificării.
- Checklist-urile și quiz-urile trebuie filtrate după aceleași metadate, nu după text liber aproximativ.

### Verificări și resurse publice
- Categorii cu descriere „Despre”, număr de resurse și căutare după nume, subiect, instituție și adresă web.
- Favorite și acces rapid; etichete pentru surse publice, informații sumare sau acces restricționat.
- Nu se sugerează că un portal public oferă acces la bazele operative interne.
- Fiecare resursă include scopul, datele care pot fi verificate, limitele, instituția responsabilă și ultima verificare a linkului.

Categorii de extins: rutier/vehicule/transport; frontieră și documente; persoane căutate/dispărute (surse publice); silvic/mediu; firme/registre/justiție; protecția consumatorilor și siguranța produselor; sănătate publică/alerte alimentare; registre și instrumente UE.

## 3. Generatorul PV

### Regula de bază
Selectarea structurii, tipului de document, temeiului și situației determină câmpurile afișate. Câmpurile dependente apar numai când sunt relevante. Generatorul nu amestecă rubrici de la arme diferite.

### Evidența modelelor
Fiecare model trebuie să aibă:
- instituția emitentă și structura pentru care se aplică;
- actul de aprobare, numărul, data și Monitorul Oficial;
- anexa/formularul exact și situația de utilizare;
- sursa oficială (PDF/scan/link) și hash-ul fișierului de referință, dacă este disponibil;
- data ultimei verificări și versiunea;
- statut: oficial verificat, oficial dar versiune neconfirmată, model de lucru, exemplu fictiv sau retras;
- comparație vizuală și de câmpuri față de formularul oficial.

Nu se numește „oficial” un formular reconstruit doar pe baza unui șablon intern. Dacă nu există facsimilul actual, aplicația permite numai salvarea datelor ca proiect/ciornă; nu afișează o pagină care poate fi confundată cu formularul oficial și blochează tipărirea/exportul documentului.

### Validare juridică
Pentru fiecare abatere:
- faptă și descriere factuală;
- norma care stabilește contravenția;
- norma de sancționare și limite;
- alineat/literă/punct exact;
- competența agentului și eventualele condiții de constatare;
- sancțiune principală și complementară;
- prescripție și reguli temporale;
- cerințe de formă și comunicare;
- temeiurile măsurilor conexe (confiscare, despăgubiri, reținere etc.).

Validările trebuie să diferențieze nulitatea expres prevăzută de lege, cerințele obligatorii fără nulitate expresă, recomandările și avertismentele contextuale. Nu trebuie etichetate automat toate lipsurile drept „nulitate absolută”.

### A4 și export
- Raport A4 (210 × 297 mm), pagini proporționale, zoom pentru mobil și desktop.
- Încadrare inițială pe lățimea ecranului mobil, plus zoom +/- și reset.
- Zoom-ul este doar pentru previzualizare și nu modifică PDF/print.
- Paginare, antet/subsol, numerotare exemplare, câmpuri și semnături conforme cu formularul-sursă.
- Datele personale din PV rămân locale și nu intră în sincronizarea cloud decât dacă există o funcție separată, explicită și aprobată.


## 4. Constatări juridice inițiale (nu reprezintă audit complet)

### OG nr. 2/2001
Surse de verificare: Portalul Legislativ (https://legislatie.just.ro/Public/DetaliiDocument/29779), Monitorul Oficial și textul consolidat de lucru.

- Art. 17: după modificarea prin Legea nr. 203/2018, CNP este mențiune a cărei lipsă atrage nulitatea pentru persoanele cărora li s-a atribuit un asemenea cod; nu trebuie tratată ca obligatorie în mod identic pentru persoanele fără CNP atribuit.
- Art. 19 alin. (4): OUG nr. 84/2024 a introdus excepția de la martor pentru refuzul/imposibilitatea de semnare înregistrată audio-video de organul constatator.
- Art. 25 alin. (1^1) și (1^2): OUG nr. 84/2024 și OUG nr. 7/2026 au introdus reguli noi privind comunicarea pe loc în cazul refuzului înregistrat audio-video și comunicarea în lipsa acestei condiții. Nu se rezumă toate cazurile la formula veche „poștă/afișare în 2 luni”.
- Art. 28: termenul general de 15 zile și jumătate din minim are excepții introduse pentru anumite domenii prin OUG nr. 7/2026; generatorul trebuie să verifice legea specială înainte de a insera automat formula standard.
- Art. 16: pentru contravenienții străini, apatrizi sau cetățeni români cu domiciliul în străinătate sunt necesare datele documentului de trecere a frontierei, data eliberării și statul emitent. Pentru minori se cer datele părinților/reprezentanților legali; pentru persoane juridice sunt necesare datele entității și reprezentantului.

### Rutier
- Referința de model pentru PV rutier este Ordinul MAI nr. 125/2018, publicat în M.Of. nr. 1000/27.11.2018.
- Anexa 1: constatare directă sau cu mijloace tehnice.
- Anexa 2: constatare exclusiv cu mijloace tehnice.
- Referința la „Anexa 1A HG 1391/2006” nu trebuie folosită ca model curent al PV rutier.
- Previzualizarea Pontaj Ture nu este facsimilul oficial până când nu este verificată și reprodusă în raport cu anexele publicate.

### Procesul auditului legislativ
Nu se declară corectată întreaga bază doar pentru că au fost actualizate câteva explicații. Auditul trebuie să parcurgă fiecare faptă și să compare separat norma de incriminare/descriere, sancțiunea, litera, cuantumul, competența și măsurile cu forma consolidată și cu modificările în vigoare la data faptei.

## 5. Compară calendare — export inter-utilizatori

Fluxul solicitat este un export punctual, aprobat de proprietarul calendarului, nu acces permanent la contul acestuia.

1. Solicitantul caută după e-mail sau nume de utilizator și trimite o cerere.
2. Aplicația nu dezvăluie dacă un e-mail există în sistem prin răspunsuri diferite; folosește un mesaj neutru.
3. Proprietarul primește cererea în propria aplicație, vede cine solicită și scopul.
4. Proprietarul vede lista propriilor calendare și selectează explicit unul sau mai multe.
5. Proprietarul aprobă sau refuză. Cererea expiră automat după o perioadă limitată și poate fi revocată.
6. Solicitantul primește numai calendarul/calendarele selectate, nu întregul `config_json`, nu setările, notele private sau alte date ale contului.
7. Exportul este read-only, one-shot, înregistrat minimal și revocabil înainte de consumare.

### Cerințe de securitate/backend
Schema curentă folosește `user_data` cu RLS strict pe `auth.uid() = user_id`. Nu se poate implementa în siguranță doar în frontend și nu trebuie relaxată politica existentă.

Soluția necesită:
- tabel separat de cereri, cu requester/owner, status, timestamps, expirare și calendar IDs aprobate;
- profil public minimal cu username unic dacă se dorește căutare după nume; e-mailurile nu se expun într-un director public;
- funcție server-side pentru căutare după e-mail fără enumerarea conturilor;
- RLS pentru solicitant și proprietar, cu politici distincte;
- funcție de export care verifică utilizatorul autentificat, statusul aprobat, expirarea și lista exactă de calendar IDs și returnează numai datele acelor calendare;
- fără acces direct al solicitantului la rândul proprietarului din `user_data`;
- audit minimal, ratelimit, expirare, revocare și protecție la replay;
- testare cu două conturi reale, inclusiv încercări IDOR și acces neautorizat.

Nicio migrare nu se aplică proiectului Supabase de producție fără aprobarea explicită și fără verificarea mediului de test.

## 6. Etape de livrare

1. UX și filtre pe arme/categorii; preview A4 și teste.
2. Audit complet al fiecărui model PV și al câmpurilor sale; reproducere facsimil doar după obținerea sursei oficiale curente.
3. Audit legislativ pe act, apoi pe fiecare faptă; surse, istoricul modificărilor și teste pentru fiecare încadrare.
4. Extinderea resurselor publice și a ghidurilor, cu metadate și linkuri verificate.
5. Calendar export: proiectare schema/RLS, migrare în proiect de test, testare cu două conturi, apoi aprobare pentru producție.
6. Build complet `dist`, teste automate, verificare manuală desktop/mobil și PWA; numai după acestea PR poate fi gata de review.

## 7. Criterii de acceptare

- Niciun ghid nu amestecă armele în aceeași listă; ghidurile comune apar în fiecare structură aplicabilă.
- Căutarea găsește ghiduri, acte și verificări fără diacritice.
- Niciun PV neverificat nu este prezentat drept formular oficial.
- Formularul rutier este raportat la Ordinul MAI nr. 125/2018 și anexa corectă.
- OG 2/2001 include actualizările din OUG 84/2024 și OUG 7/2026.
- Previzualizarea A4 încape pe telefon, are zoom, iar PDF-ul tipărit rămâne la dimensiunea corectă.
- Cererile de export calendar nu oferă acces la datele neaprobate sau la întregul cont.
- Build-ul și toate testele trec; nicio schimbare nu este publicată automat pe aplicația gratuită fără review.
## 8. UX — reguli de interacțiune și navigare (11.12.2026)

### Principii inspirate de JAC
- Intrare simplă, fără panouri concurente și fără filtre redundante.
- Bibliotecă legislativă organizată pe domenii → acte → articole/fișe, cu căutare persistentă și rezultate clare.
- Ghiduri vizuale tematice, spețe și documente asociate fiecărui capitol.
- Catalogul de formulare separat de ghiduri și de generatorul de PV.
- Offline-first, favorite și acces rapid, fără a încărca ecranul inițial cu toate funcțiile simultan.

### Reguli UI
- Breadcrumb permanent: `Operativ → Ghid & proceduri → Ghiduri` (sau ruta reală), plus evidențiere vizibilă a tabului și subtabului activ.
- Selectorul general de armă/structură nu apare peste tot. Legislația și checklist-urile au propriul filtru contextual; Ghidurile au un singur selector propriu. Generatorul PV cere selectarea explicită a structurii/modelului.
- În Ghiduri, categoriile se aleg dintr-un dropdown compact; toate capitolele sunt închise implicit. Se deschide un singur ghid la un moment dat.
- Ajutorul rapid nu ocupă permanent ecranul; apare numai în contextul potrivit și poate fi deschis la cerere.
- Câmpurile dependente apar doar după alegerea contextului care le justifică.
- Căutarea nu resetează accidental categoria, structura sau poziția utilizatorului.
- Interfața trebuie să fie aerisită pe telefon și desktop, cu spațiere consecventă, ierarhie tipografică și fără chips-uri/controale duplicate când un dropdown este suficient.

### Istoric și butonul Back
- Fiecare navigare internă relevantă salvează submodulul, modulul secundar, filtrul, ghidul deschis și poziția de scroll.
- `popstate` reface starea anterioară fără a trimite utilizatorul la începutul secțiunii.
- Trecerea între secțiunile principale salvează și ea poziția curentă înainte de schimbare.
- La revenire, starea de lucru (inclusiv filtrul selectat și ghidul deschis) trebuie să fie identică cu cea dinaintea navigării.

## 9. Starea actuală a modelelor PV — 11.12.2026

**Niciun model din generator nu este marcat ca formular oficial curent verificat.** Acesta este un blocaj intenționat, nu o lipsă de funcționalitate ascunsă:
- IGPF: există un PDF în arhiva proiectului, dar emitentul, versiunea și concordanța cu formularul aflat în vigoare nu au fost confirmate.
- Rutier: Ordinul MAI nr. 125/2018 indică Anexa 1 și Anexa 2; macheta din aplicație nu este facsimilul acestor anexe.
- Silvic: modelul legal este identificat în Legea nr. 171/2010, art. 42 alin. (1)-(2), Anexa nr. 1; forma consolidată din Portalul Legislativ este valabilă din 12.01.2025. Art. 42 alin. (1) prevede 3 exemplare. Anexa nr. 2 este înștiințarea de plată, iar Anexa nr. 3 este formularul separat de reținere/confiscare/dare în custodie (4 exemplare). Sursa: https://legislatie.just.ro/Public/DetaliiDocument/293248. Totuși, facsimilul tipizat folosit efectiv nu a fost încă comparat vizual, deci generatorul rămâne blocat.
- OP, IGJR, IGSU și General: structurile curente sunt machete orientative, nu formulare oficiale verificate.

Consecințe în aplicație:
- Nu se mai selectează automat IGPF pentru un PV nou.
- Utilizatorul trebuie să selecteze explicit structura/modelul înainte de completarea rubricilor.
- În etapa finală, aplicația nu afișează macheta ca document PV și nu permite tipărirea/exportul până la verificarea facsimilului oficial curent.
- Un model poate fi deblocat numai dacă are sursa oficială exactă, URL/fișier, emitent, act/anexă, versiune/data verificării și comparație de fidelitate completată. Flagul tehnic singur nu este suficient pentru review.

## 10. Extinderea ghidurilor și verificarea conținutului (11.12.2026)

Biblioteca ajunge la **15 capitole tematice**, același prag minim de capitole tematice folosit ca reper de comparație cu JAC. Acesta este doar primul prag: obiectivul de produs este o bibliotecă mai largă, cu domenii tematice suplimentare, fișe juridice, ghiduri vizuale, spețe, checklist-uri și documente asociate fiecărui capitol. Nu vom umfla artificial numărul de fișe; fiecare element nou trebuie să aibă sursă verificabilă, domeniu de aplicare și dată de verificare. Au fost adăugate trei ghiduri noi:
- droguri și produse psihoactive — diferențierea Legii 143/2000 de Legea 194/2011, probe și încadrare;
- drone/UAS — categorii de operațiuni, zone geografice, identificare și documentare;
- câini periculoși/agresivi și protecția animalelor — OUG 55/2002 și Legea 205/2004.

Fiecare capitol are metadate `reviewStatus`, `lastVerifiedAt` și `sourceUrls`. În interfață, capitolele sunt marcate ca „schiță nevalidată”, „în verificare legislativă” sau „verificat parțial”. Niciunul nu este declarat integral verificat în această etapă.

### Corecții punctuale deja efectuate
- OG 2/2001: CNP-ul persoanelor cărora li s-a atribuit este mențiune a cărei lipsă atrage nulitatea prevăzută de art. 17; nu mai este trecut la nulitate relativă.
- OG 2/2001 art. 19: excepția audio-video de la alin. (4) privește refuzul/imposibilitatea de semnare, nu simpla absență.
- OG 2/2001 art. 25: pentru absență sau refuz de primire fără înregistrare audio-video, termenul special din alin. (1^2) este de cel mult două luni de la încheierea PV; refuzul de primire înregistrat audio-video, cu persoana prezentă, se consideră comunicare pe loc conform alin. (1^1).
- OG 2/2001 art. 28: regula generală a jumătății din minim nu se mai descrie ca universală; este menționată excepția introdusă pentru anumite contravenții din domeniul construcțiilor/urbanismului și necesitatea verificării legii speciale.
- Rutier: eliminată referința la „Anexa 1A HG 1391/2006” ca model de PV; este indicat Ordinul MAI nr. 125/2018 și anexele 1–2. Sumele fixe pentru punctul-amendă nu mai sunt hardcodate în ghid.
- Accidente: nu se mai afirmă că orice durere sau zgârietură declarată este automat infracțiune; se verifică elementele art. 196 CP și condițiile legale.
- Pirotehnice: actualizate regulile după Legea 92/2025 și OUG 90/2025, inclusiv regimul F1 și excepțiile limitate P1. Transportul/transferul trebuie verificat și în raport cu HP nr. 50/2026.
- Silvic: modelul legal din Legea nr. 171/2010, art. 42 și Anexa 1 este identificat; sunt separate Anexa 2 (înștiințare de plată) și Anexa 3 (reținere/confiscare/custodie). Numărul de 3 exemplare pentru PV și 4 pentru formularul distinct din Anexa 3 este preluat din lege, nu presupus. Facsimilul folosit efectiv nu a fost încă comparat, deci tipărirea rămâne blocată.

Aceste corecții sunt parțiale. Restul capitolelor rămân marcate „în verificare legislativă” până la auditul complet al tuturor trimiterilor și regulilor.

## 11. Criterii UX suplimentare de acceptare

- În Ghid & proceduri există un singur selector de armă/structură.
- Breadcrumb-ul arată exact poziția curentă, iar elementul selectat este evident.
- Back revine la submodulul și poziția de scroll anterioare.
- Ecranul inițial nu deschide automat ghiduri multiple și nu afișează ajutorul complet pe toate submodulele.
- Niciun formular PV neverificat nu poate fi tipărit sau confundat cu un formular oficial.

## 12. Comparare vizuală PV — „Glisează pentru dezvăluire” (11.12.2026)

Se adaugă în specificație interacțiunea de tip **Slide to reveal**, observată în JAC, adaptată pentru Pontaj Ture. Scopul este compararea vizuală, în aceeași previzualizare, a formularului necompletat cu cel completat.

### Comportament
- Un singur control glisant orizontal, cu etichete clare „Necompletat” și „Completat”; utilizatorul trage mânerul pentru a dezvălui progresiv stratul completat peste formularul gol (sau invers, în funcție de poziția mânerului).
- Ambele straturi folosesc același facsimil oficial verificat, aceeași dimensiune A4, aceeași scară, paginare și poziționare. Nu se compară două machete aproximative.
- Controlul este disponibil numai după ce formularul și versiunea sa curentă au fost verificate și facsimilul 1:1 este integrat. Cât timp modelele PV sunt neverificate, funcția rămâne indisponibilă; nu se generează un document fictiv pentru a demonstra efectul.
- Pentru formulare cu mai multe pagini/exemplare, glisorul sincronizează aceeași poziție de dezvăluire pe toate paginile și exemplarele. Nu schimbă ordinea, numărul sau conținutul acestora.
- Pe telefon, controlul trebuie să aibă zonă tactilă generoasă, să nu declanșeze scroll orizontal al paginii și să păstreze proporțiile A4. Pe desktop funcționează cu mouse și tastatură.
- Controlul are alternativă accesibilă: input range cu etichetă, valoare anunțată și taste săgeți; etichetele de stare rămân vizibile. Respectă preferința reduced-motion.
- Dacă JavaScript sau gestul tactil nu funcționează, rămân disponibile două vizualizări statice separate: „Necompletat” și „Completat”.

### Separarea strictă a acțiunilor
- Glisarea este exclusiv o funcție de previzualizare/comparare. Nu semnează, nu certifică, nu validează juridic, nu salvează, nu transmite, nu tipărește și nu modifică datele PV.
- Salvarea ciornei, validarea tehnică, exportul și tipărirea rămân acțiuni separate, explicite și cu propriile confirmări/condiții.
- Datele personale din stratul completat nu sunt trimise în cloud pentru funcția de comparare; se utilizează datele deja prezente în fluxul local de lucru.
- Glisorul nu modifică PDF-ul rezultat și nu afectează pozițiile tipărite; exportul folosește exclusiv documentul oficial verificat și fluxul de export separat.

### Criterii de acceptare
1. Mânerul glisorului poate fi mutat continuu între 0% și 100%, fără salturi și fără re-randarea întregului wizard la fiecare mișcare.
2. Straturile rămân perfect suprapuse la zoom, redimensionare, orientare portret/peisaj și navigarea între pagini.
3. Poziția glisorului nu este confundată cu starea PV-ului și nu este persistată ca modificare a documentului.
4. Testează cu formular verificat multi-pagină, cu câmpuri goale și completate, precum și cu valori lungi; nu ascunde accidental rubrici sau semnături.
5. În starea actuală, în care niciun model nu are facsimilul oficial curent verificat, funcția nu se afișează ca disponibilă.

## 13. Ghid procedural contextual, markere roșii și precompletare (11.12.2026)

A fost creată specificația dedicată `docs/PV-PROCEDURAL-GUIDANCE.md`.

- Se păstrează markerul roșu pentru rubricile necompletate; este separat de modul completat/necompletat și de comparația Slide to reveal.
- Pasul 4 primește ghid procedural contextual pentru prezență/semnare, comunicare, plată, dovada plății, plângere, reținere și confiscare.
- Canalul de plată se selectează explicit. Pentru plata electronică prin sistemele prevăzute de lege se reflectă OG 2/2001 art. 28 alin. (3), iar câmpurile pentru depunerea copiei chitanței se ascund.
- Organul agentului este propus ca destinatar pentru copia chitanței și rămâne editabil; sugestia urmează schimbarea unității numai dacă nu a fost suprascrisă manual.
- Pentru rutier, utilizatorul poate selecta baza teritorială a plângerii (locul faptei sau domiciliul/sediul) potrivit OUG 195/2002 art. 118 alin. (1). Numele exact al judecătoriei rămâne de confirmat; nu se ghicește după județ.
- Instanța și IBAN-ul nu se mai preiau din profilul agentului. IBAN-ul și data-limită nu au valori fictive implicite; termenul se raportează la înmânare/comunicare.
- Pentru PF cu domiciliu în România se explică regula bugetului local de domiciliu (Legea 203/2018 art. 8 alin. (4)); nu se inventează contul bancar. Regula nu este extinsă automat la PJ.
- Distribuția exactă a exemplarelor și anexelor rămâne blocată de verificarea facsimilului și a procedurii specifice fiecărui formular.



## 14. Proceduri operaționale cap-coadă pe spețe (11.12.2026)

Procedurile pe spețe sunt o componentă distinctă de ghidurile de reinstruire, checklist-uri și ghidul de completare PV. Primul set este introdus în interfață ca „Proceduri cap-coadă”, cu selector de structură, căutare, carduri expandabile și etape cronologice.

Sunt incluse patru proceduri-cadru: accident rutier cu persoane rănite; sesizare de violență domestică; posibilă infracțiune flagrantă; descoperirea unui obiect/material suspect sau periculos. Fiecare etapă afișează scopul, acțiunile, ce se consemnează și pasul următor. Procedurile au roluri funcționale, verificări de închidere, surse și statut de validare.

Stările sunt „în verificare” sau „schiță”; nu există procedură declarată verificată integral. Măsurile precum controlul persoanei/spațiului, conducerea la sediu, folosirea constrângerii, ridicarea/confiscarea și verificările suplimentare sunt condiționale, dependente de temei, competență, necesitate și proporționalitate. Nu sunt adăugate tactici detaliate de poziționare, pătrundere, control tactic al clădirilor, încătușare ori căutare. Acestea rămân la procedurile și instruirea instituțională aprobate.

Specificația dedicată și catalogul inițial: `docs/PROCEDURI-OPERATIVE.md`. Testele verifică separat existența procedurilor, structura etapelor, metadatele și filtrarea/căutarea UI.


## 15. Audit juridic — legitimare, control și conducere la sediu (11.12.2026)

Auditul inițial a identificat în capitolul „Legitimarea, Controlul Corporal...” trimiteri juridice depășite: legitimarea/controlul/conducerea la sediu erau atribuite vechilor art. 31–38 din Legea nr. 218/2002, iar conducerea la sediu era prezentată cu o durată generică de 8 ore, prelungibilă la 12 ore. Aceste formulări au fost eliminate.

Capitolul a fost rescris cu distincția între art. 32^2 (legitimare și stabilirea identității), art. 32^3 (control corporal/bagaj/vehicul), art. 32^4–32^8 (conducerea la sediu, drepturile persoanei, contestația și procesul-verbal) și art. 32^9–32^13 (mijloace de constrângere și obligațiile asociate). Au fost adăugate limitele controlului, interdicția accesării corespondenței/telefonului în cadrul acestui control, drepturile persoanei conduse la sediu, documentarea și predarea copiei.

Capitolul este limitat la structurile Poliției Române relevante pentru acest act; nu extinde automat Legea nr. 218/2002 asupra Jandarmeriei sau Poliției de Frontieră. Statutul rămâne `in-review`, deoarece sursa de bază consultată trebuie confruntată cu forma consolidată oficială valabilă la data utilizării și cu normele instituționale aplicabile. Nu au fost introduse instrucțiuni tactice detaliate.

Testele de regresie verifică numerotarea articolelor, existența sursei oficiale, prezența drepturilor și documentării și absența afirmațiilor 8/12 ore ori a vechilor trimiteri.


### Legături între proceduri, ghiduri și checklist-uri

Procedurile pentru accident rutier, violență domestică și flagrant au acum legături directe către capitolele de reinstruire și checklist-urile corespunzătoare. Legătura deschide resursa selectată, păstrează navigarea internă și derulează checklist-ul în zona vizibilă. Pentru obiecte/materiale suspecte nu se afișează ghid generic până la clasificarea speței. Testele verifică integritatea ID-urilor și existența handlerelor UI.

## 16. Audit juridic — violență domestică și OPP (11.12.2026)

Auditul a găsit mai multe erori și omisiuni: pragul secundar al formularului era 4 răspunsuri DA în loc de 6; accesul fără acord în spațiu era trimis la o numerotare depășită, în loc de art. 29 alin. (2); măsurile ordinului de protecție judiciar erau amestecate cu măsurile OPP; era prezentată interdicția de contact ca măsură OPP și apărea o distanță generică fără temei.

Capitolul, checklist-ul și întrebarea de quiz au fost corectate. OPP este prezentat cu durata inițială de 5 zile/120h, cu condițiile art. 31 și transmiterea la parchet în 24h; procurorul decide asupra menținerii în 48h de la emitere. A fost integrată Legea nr. 232/2025 (în vigoare din 19.12.2025): dacă procurorul confirmă și înaintează OPP la judecătorie, măsurile se prelungesc de drept până la soluționarea în primă instanță; repetarea infracțiunii de încălcare atrage majorarea limitelor speciale cu jumătate.

Checklist-ul OPP nu mai propune deschiderea generatorului PV contravențional, iar procedura și checklist-ul sunt limitate la Poliția Română ca autoritate emitentă. Capitolul rămâne `in-review`: PDF-ul Legii 217/2003 consultat este actualizat până la 14.01.2025, iar forma consolidată oficială și metodologia instituțională trebuie reverificate integral la data utilizării.

Surse: Legea nr. 217/2003 (ANES, text actualizat până la 14.01.2025), Legea nr. 232/2025 (Portal Legislativ, https://legislatie.just.ro/Public/DetaliiDocument/305267), ghidul oficial al Poliției Române și Ordinul nr. 146/2.578/2018.


## 17. Audit juridic — transport materiale lemnoase și SUMAL (11.12.2026)

A fost identificată o eroare majoră în pragul penal: ghidul, checklist-ul și fișa de faptă foloseau exemplul „peste 10 mc”, deși art. 151 alin. (2) din Legea nr. 331/2024 începe la 5,01 mc. Conținutul a fost actualizat cu tranșele 5,01–10,00 / 10,01–20,00 / minimum 20,01 mc, ipoteza diferenței de minimum 20% și minimum 5,01 mc de la alin. (3), precum și transportul repetat prevăzut la alin. (4), modificat prin OUG nr. 63/2025.

Au fost separate: lipsa documentului, lipsa provenienței legale și diferența față de aviz; persoana răspunzătoare potrivit art. 19 alin. (10) L. 171/2010; identificarea proprietarului materialelor confiscate conform alin. (10^1); confiscarea vehiculului obligatorie doar pentru infracțiunile art. 151 alin. (2)–(4); custodia materialelor potrivit art. 152 L. 331/2024. Au fost eliminate afirmațiile neconfirmate despre trei fotografii obligatorii, art. 30 alin. 8 ca temei generic de cubaj și imobilizarea automată.

SUMAL 3.0 este proiect ministerial publicat în consultare la 08.05.2026; la data auditului nu este tratat ca sistem în vigoare. SUMAL 2.0 rămâne sistemul operațional descris. Capitolul este marcat verificat parțial, nu integral; trebuie urmărite adoptarea normelor noi și eventualele acte ulterioare.


## 18. Audit juridic — tăierea fără drept și faptele asupra arborilor (11.12.2026)

A fost identificată o conflare importantă în fișa de faptă: tăierea fără drept de arbori din fondul forestier național era prezentată ca o contravenție „sub pragul penal”. Art. 143 din Legea nr. 331/2024 califică tăierea fără drept din FFN drept infracțiune; valoarea prejudiciului determină varianta de pedeapsă, nu transformă fapta într-o contravenție.

Fișa a fost separată în trei ipoteze: (1) tăierea fără drept din FFN — infracțiune art. 143 L. 331/2024, fără generator PV contravențional; (2) ruperea/distrugerea/degradarea/scoaterea din rădăcini din FFN — art. 8 alin. (1) lit. a) L. 171/2010 în condițiile prejudiciului și ale lipsei condițiilor de infracțiune; (3) fapte asupra vegetației forestiere din afara FFN — art. 8 alin. (1) lit. b) și alin. (3), cu tranșe de amendă în funcție de volum. A fost adăugată Legea nr. 331/2024 în catalogul de acte.

Această zonă rămâne în audit: trebuie verificate toate variantele agravante, prejudiciile, excepțiile art. 143 alin. (4)–(5), competențele și formularele oficiale înainte de statutul verificat integral.
