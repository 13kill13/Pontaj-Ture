# Reguli permanente pentru proiectul „Pontaj Ture”

1. **Identitate, branding și iconiță:**
   - Numele oficial al aplicației este **„Pontaj Ture”** (în titluri HTML, interfață, `manifest.json`, metadate, arhiva `.zip` pentru PC (lansatorul „Pontaj Ture.html”)).
   - Iconița oficială este iconița verde cu calendar alb (`icon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`) — folosește-o peste tot: favicon, PWA, instalarea PWA (Android, iPhone, Windows, Mac, Linux — vezi `instalare.html`)
   - Păstrează intactă nota discretă din subsolul paginii (footer): `Inspirație structură ghiduri: app.calculatorture.ro`.

2. **Arhitectură, căi și mod offline (PWA):**
   - Toate căile către scripturi, stiluri, module (`modules/`), fișiere JSON/JS de date, iconițe și pachete descărcabile trebuie să fie **căi relative** curate (fără adrese locale hardcodate), compatibile atât cu rularea locală, cât și cu găzduirea pe GitHub + Cloudflare Pages (`*.pages.dev`).
   - Aplicația trebuie să funcționeze 100% **offline-first** (inclusiv fără cont logat sau fără conexiune la internet): datele locale și coada de sincronizare nu se șterg și nu se blochează la deconectare sau la reîncărcarea paginii.
   - Ori de câte ori modifici orice fișier din aplicație, **incrementează obligatoriu versiunea cache-ului în `sw.js`** și asigură-te că toate fișierele noi sau modificate sunt incluse în lista de pre-caching a Service Worker-ului.

3. **Autentificare și securitate (Supabase):**
   - Păstrează în codul frontend **exclusiv** URL-ul proiectului Supabase și cheia publică `anon` — niciodată chei private (`service_role`), parole sau tokenuri secrete.
   - Orice flux de autentificare trebuie să suporte: conectare (Email + Parolă), creare cont nou, resetare parolă uitată (`resetPasswordForEmail` cu `redirectTo: window.location.origin`), schimbare parolă pentru utilizatorul logat (`updateUser({ password })`) și deconectare curată (`signOut`).
   - Toate mesajele de eroare și confirmare afișate utilizatorului trebuie să fie clare, scurte și în limba română.

4. **Convenții de interfață (UI/UX):**
   - Design mobile-first, compact și lizibil atât pe telefon, cât și pe desktop.
   - Toate secțiunile și meniurile retractabile folosesc obligatoriu săgeata `▶` când sunt retractate și `▾` când sunt desfășurate.
   - Zona de calendar rămâne mereu deschisă și vizibilă (nu este retractabilă).
   - Secțiunea „Ce legi se aplică pentru orele suplimentare?” este imediat **DUPĂ** butoarele „📤 Trimite unui coleg / 🖨️ Print / 📄 Export PDF” (înaintea secțiunii „Articole utile” și a secțiunii „Despre calculator”), retractabilă, cu ghidul intern „Ture de Lucrum” (overtime-detail-modal) înainte de „Articole utile”.
   - Secțiunea „Articole utile” conține lista completă (toate subcategoriile de ghiduri de la https://app.calculatorture.ro/): „Ture de Lucrum” deschide ghidul intern overtime-detail-modal; „Calculator salariu net din brut 2026 — cu sporurse și ture” (calculator-salariu.html); „Cum se calculează pontajul în ture — ghid complet 2026”; „Sporul de noapte 2026 — cât e și cum se calculează”; „Program lucru la port, spital și jandarmerie”; „Concediu de odihnă în ture — câte zile ai dreptul (civili + instituții de stat)”; „Calculator ore suplimentare România”.

5. **Structura arhivei `.zip` pentru PC:**
   - Arhiva `.zip` din `dist` trebuie organizată intuitiv pentru utilizatorii fără cunoștințe tehnice: în rădăcina arhivei să existe un singur punct de intrare evident (ex. `Pontaj Ture.html` / `Deschive Pontaj Ture.html` cu iconița verde de calendar), iar toate fișierele tehnice (`app.js`, `styles.css`, `modules/`, fișierele `.json` etc.) să fie grupate într-un subfolder ordonat (`app/`), astfel încât în rădăcină să nu apară o listă confuză de zeci de fișiere.

6. **Acuratețe legislativă și modele de documente:** Nu eticheta un model drept oficial/actual/identic fără sursa oficială și verificarea versiunii. Separă formularele oficiale reproduse fidel de instrumentele orientative și modelele neverificate. Pentru fiecare faptă păstrează separat norma de descriere, norma de sancționare, alineatul/litera, competența și data verificării. Nu modifica schema Supabase de producție fără aprobare explicită; partajarea între conturi necesită RLS și acord explicit.

7. **Filtrarea ghidurilor și verificări:** Ghidurile se afișează pentru o singură armă/structură selectată; un ghid comun apare în fiecare structură aplicabilă. Hub-ul Verificări grupează resursele, explică scopul categoriilor și permite căutare.

8. **Previzualizare documente:** Previzualizările PV respectă proporțiile A4, se încadrează inițial pe telefon și oferă zoom manual. Zoom-ul nu modifică documentul tipărit/exportat.

9. **Navigare și orientare în Modulul Operativ:**
   - Afișează permanent poziția curentă prin breadcrumb (Operativ → submodul → subsecțiune) și marchează vizibil elementul activ; folosește `aria-current` unde este potrivit.
   - Nu afișa selectoare globale duplicate. Filtrul de armă/structură apare numai în secțiunea unde are sens; în Ghiduri există un singur selector de structură, iar categoriile se aleg compact din dropdown.
   - Folosește dezvăluire progresivă: ecran inițial simplu, secțiuni retractabile închise implicit, câmpuri condiționale numai când sunt relevante, căutare în listele lungi și fără bannere repetate.
   - Butonul Back al browserului/telefonului trebuie să revină la subpagina, filtrul, ghidul deschis și poziția de scroll anterioare, nu doar la începutul secțiunii.
   - JAC este reper de claritate, structurare și densitate vizuală; nu copia identitatea grafică, textele sau activele sale.
   - Fiecare ghid declară `reviewStatus`, `lastVerifiedAt` și `sourceUrls`; starea `draft`/`in-review`/`partial` este vizibilă utilizatorului. Niciun ghid nu devine `verified` fără verificarea fiecărui articol, alineat, literă, competență și sancțiune în sursa oficială curentă.
   - Nu cita articole vechi din memorie sau dintr-o versiune istorică: verifică numerotarea și forma consolidată în sursa oficială. Dacă forma actuală nu poate fi confirmată, marchează ghidul `in-review`, păstrează afirmațiile la nivel de orientare și nu afișa durate, praguri ori obligații neverificate. Pentru Legea nr. 218/2002, nu confunda art. 32^2–32^13 (măsuri polițienești introduse prin Legea nr. 192/2019) cu vechile articole 32–38.
   - Pentru violență domestică/OPP: verifică Legea nr. 217/2003 în forma actuală și Ordinul nr. 146/2.578/2018. Nu reutiliza pragul vechi de 4 răspunsuri DA (metodologia formularului: minimum 2 DA la întrebările 1–7 sau, dacă nu, minimum 6 DA la 8–21); accesul fără acord în spațiu se verifică prin art. 29 alin. (2), nu printr-o trimitere veche la art. 28^1. Separă măsurile OPP din art. 31 de măsurile ordinului judiciar din art. 38. Aplică modificarea art. 34 alin. (7) și art. 47 alin. (3) introdusă prin Legea nr. 232/2025; nu considera automat că OPP expiră la 120 de ore dacă a fost înaintat judecătoriei după confirmare.
   - Pentru controlul materialelor lemnoase: folosește Legea nr. 331/2024 (art. 108, 151–152) împreună cu Legea nr. 171/2010 (art. 19) și actele subsecvente actuale. Pragul art. 151 alin. (2) începe la 5,01 mc, nu la 10 mc; verifică separat art. 151 alin. (3) (diferență de minimum 20% și minimum 5,01 mc) și alin. (4) privind repetarea, modificat prin OUG nr. 63/2025. Confiscarea vehiculului de la art. 151 alin. (5) nu se extinde automat la contravenții. La 11.12.2026 SUMAL 3.0 este proiect în consultare, nu sistem în vigoare; nu prezenta proiectul ca normă aplicabilă.
   - Pentru tăieri și vătămări silvice, separă strict locul și natura faptei: tăierea fără drept de arbori din FFN este infracțiune conform art. 143 L. 331/2024, iar valoarea prejudiciului determină varianta de pedeapsă; art. 8 L. 171/2010 lit. a) privește ruperea/distrugerea/degradarea/scoaterea din rădăcini în condițiile sale, iar lit. b) faptele asupra vegetației forestiere din afara FFN. Nu genera PV contravențional pentru fapta art. 143.

10. **Build obligatoriu și complet în `dist` la FIECARE modificare:**
   - Nicio modificare nu este considerată finalizată până când folderul `dist` nu este complet regenerat.
   - La fiecare sarcină, rulează obligatoriu scripturile de build astfel încât în `dist` să fie actualizate la ultima versiune:
     1. Toate fișierele web/PWA (`index.html`, `sw.js`, `manifest.json`, `supabase.js`, `app.js`, `guides.js`, `modules/`, datele și iconițele);
     2. (Nu se mai generează `.apk`; aplicația se instalează ca PWA — ghidul `instalare.html`.)
     3. Arhiva PC **`.zip`** (cu structura intuitivă de la punctul 5).
   - Verifică ca butoanele de descărcare din interfață să indice exact către fișierul `.zip` regenerat și către `instalare.html` din `dist` (fără linkuri moarte / 404).

11. **Comparație PV „Slide to reveal”:**
   - Previzualizarea poate oferi un glisor accesibil pentru dezvăluirea progresivă a versiunii completate peste versiunea necompletată, pe același facsimil.
   - Funcția se activează numai pentru un formular oficial curent verificat și reprodus 1:1; nu se folosește o machetă pentru a simula formularul oficial.
   - Glisarea este strict vizuală: nu semnează, validează juridic, salvează, transmite, exportă sau tipărește și nu modifică datele PV.
   - Pentru mai multe pagini/exemplare, poziția glisorului este sincronizată; se oferă control tactil, mouse, tastatură și alternativă statică.
   - Datele personale rămân în fluxul local existent; funcția nu introduce sincronizare cloud.

12. **Generator PV — markere, ghid procedural și precompletare contextuală:**
   - Păstrează permanent funcția „scris cu roșu unde e necompletat”; nu o elimina și nu o confunda cu „Slide to reveal”. Markerele sunt independente de modul completat/necompletat și nu marchează câmpuri opționale ca obligatorii.
   - Ghidul procedural trebuie să explice condițional ce completează agentul, ce rămâne la agent/unitate, ce se înmânează, cui, în ce situație, ce anexă/dovadă se păstrează și ce pași urmează.
   - Ghidarea se adaptează la structură, faptă/act special, PF/PJ, domiciliu/sediu, locul faptei, prezență/refuz/semnare, martor/audio-video, sancțiune, canal de plată, reținere și confiscare.
   - Precompletările au sursă identificabilă și rămân editabile. Schimbarea unei surse actualizează doar câmpurile care nu au fost modificate manual; nu suprascrie în tăcere alegerile utilizatorului.
   - Unitatea pentru transmiterea copiei chitanței poate fi sugerată din unitatea agentului, cu suprascriere manuală. Plata electronică prin sistemele prevăzute de lege trebuie să reflecte excepția OG 2/2001 art. 28 alin. (3), fără a cere copia chitanței.
   - Nu deduce instanța exactă doar din județ/localitate; pentru rutier oferă opțiunile teritoriale din OUG 195/2002 art. 118 alin. (1), iar numele instanței se confirmă după verificarea competenței.
   - Nu inventa IBAN, cont, buget beneficiar sau dată-limită. Termenele se raportează la înmânare/comunicare, nu la data creării ciornei. Instanța, IBAN-ul și datele contravenientului nu se memorează ca profil de agent.
   - Listele de exemplare/predare/arhivare se generează din reguli condiționale cu temei și sursă, nu din presupuneri universale despre trei exemplare, culori sau taloane. Nu se afișează ca instrucțiuni oficiale până la verificarea facsimilului și procedurii.
   - Specificația detaliată: `docs/PV-PROCEDURAL-GUIDANCE.md`.


13. **Câmpuri aplicabile, opționale și neaplicabile în PV:**
   - Separă vizibil câmpurile obligatorii legal/de formular, câmpurile opționale utile și câmpurile neaplicabile speței. Un câmp opțional poate fi sugerat prin „poate fi completat dacă există/relevant”, dar nu primește marker roșu de obligatoriu și nu blochează fluxul.
   - Dacă o rubrică nu se aplică situației concrete (de exemplu date PJ într-un PV pentru PF sau date PF într-un PV pentru PJ), nu o lăsa ca spațiu aparent uitat: marcheaz-o „—”/linie trasă în document, numai dacă facsimilul și regulile formularului permit. Nu modifica structura unui formular oficial verificat; dacă formularul impune o convenție proprie, respect-o întocmai.
   - Nu trage linie peste o rubrică doar fiindcă utilizatorul nu a completat-o. „Necompletat” și „neaplicabil” sunt stări diferite; a doua cere o decizie contextuală explicită și justificată.
   - Ghidarea procedurală trebuie să fie disponibilă în toate punctele relevante ale fluxului (alegerea speței/faptei, completarea persoanei și a măsurilor, înainte de semnare, predare/comunicare și arhivare), nu doar într-un singur ecran final. Fiecare ghid este contextual, etapizat și indică acțiunea, responsabilul, momentul, destinatarul, documentul/dovada, temeiul și ce urmează.
   - Termenul de 15 zile pentru plata redusă se calculează numai după stabilirea datei înmânării sau comunicării și verificarea regimului aplicabil. Data întocmirii PV nu este automat data de început. Excepțiile din OG 2/2001 și legile speciale trebuie evaluate înainte de afișarea unei date-limită.
   - Distinge termenul pentru plata redusă de orice termen pentru transmiterea copiei chitanței. Nu reutiliza câmpul „data depunerii chitanței” ca dată-limită pentru plata redusă.


14. **Proceduri operaționale cap-coadă pe spețe (nu doar proceduri PV):**
   - Biblioteca Operativ trebuie să conțină proceduri distincte, cap-coadă, pentru spețe și tipuri de intervenție. Domeniul este mai larg decât întocmirea PV: începe cu observarea/sesizarea și evaluarea inițială și se încheie cu stabilizarea situației, măsurile legale, conservarea probelor, informările, documentarea, predarea și urmărirea ulterioară.
   - Fiecare procedură trebuie să aibă: scop și domeniu de aplicare; temei și competență; condiții/limite; pregătire și evaluare de risc; roluri și coordonare; succesiunea etapelor; puncte de decizie și ramificații; măsuri de protecție a persoanelor; măsuri legale posibile și condițiile lor; probe/obiecte și trasabilitate; notificări/raportări; documente; încheiere și follow-up.
   - Procedurile trebuie să acopere, unde este relevant și permis de lege: observarea și sesizarea; solicitarea sprijinului; delimitarea și protejarea zonei; comunicarea și legitimarea; verificările permise; constatarea faptelor; identificarea persoanelor/victimelor/martorilor; măsurile de siguranță; folosirea mijloacelor de constrângere numai în condițiile legii și ale instruirii; controlul corporal/bagajelor/vehiculelor/spațiilor numai în temeiul și limitele legale aplicabile; ridicarea, confiscarea sau indisponibilizarea bunurilor numai cu temei și documentare; conservarea locului și probelor; anunțarea superiorului și a structurilor competente; întocmirea documentelor; predarea persoanelor/bunurilor/cazului și verificările finale.
   - Nu prezenta ca obligatorie o măsură care depinde de condiții legale, de risc sau de decizia responsabilului. Fiecare ramură trebuie să spună când se aplică, cine poate dispune/executa, ce temei există, ce trebuie consemnat și ce alternativă se urmează dacă acele condiții lipsesc.
   - Nu inventa tactici de intervenție, formații, poziționări, unghiuri, secvențe de pătrundere/degajare/control al clădirilor, tehnici de încătușare ori metode de căutare tactică. Pentru aceste componente, indică necesitatea instruirii, ordinelor, procedurilor instituționale și evaluării situației de către personal competent; păstrează în aplicație doar principii generale de siguranță, coordonare, proporționalitate, comunicare și responsabilitate.
   - Exemple precum „verificarea malului pentru alte urme”, „controlul clădirilor”, „conducerea la sediu”, „controlul corporal”, „încătușarea”, „confiscarea” nu devin pași universali. Sunt ramuri condiționale, afișate doar când speța și legea permit, cu avertismente privind competența, necesitatea, proporționalitatea, documentarea și alternativele.
   - Fiecare procedură trebuie să indice clar sursa și data ultimei verificări, statutul (verificată integral/parțial/în lucru/schiță), instituția competentă și nivelul de autoritate al sursei. O procedură neverificată nu se afișează ca instrucțiune oficială.
   - Procedura cap-coadă este separată de ghidul de completare PV, dar este conectată la acesta: din fiecare etapă se poate deschide documentul, checklist-ul, temeiul legal sau formularul relevant.
   - Specificația de produs și structura datelor/UI: `docs/PROCEDURI-OPERATIVE.md`; ghidul generatorului PV rămâne separat în `docs/PV-PROCEDURAL-GUIDANCE.md`.
