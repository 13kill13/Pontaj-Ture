# Changelog — Pontaj Ture (versiunea gratuită)

Format: cea mai nouă versiune sus. Site: https://pontajture.pages.dev/ · Supabase: `hhrrurdxryblpsifksuk` · Repository: `13kill13/Pontaj-Ture`.
Acest proiect este separat de Pontaj Ture Business (alt repository, alt proiect Supabase, alt proiect Cloudflare).

## În lucru — Extindere Modul Operativ și UX (11.12.2026)

- Separarea ghidurilor pe o singură armă/structură selectată.
- Filtrare pe categorii și descrieri pentru Hub-ul Verificări.
- Previzualizare A4 cu încadrare inițială pe telefon și controale de zoom.
- Corecții punctuale OG 2/2001 pentru martorul asistent și comunicarea PV după OUG 84/2024 și OUG 7/2026.
- Eliminarea referinței depășite la Anexa 1A din HG 1391/2006 pentru modelul rutier; referință la Ordinul MAI 125/2018.
- Formularele neverificate nu mai sunt prezentate ca reproduceri oficiale.
- Interfața Operativ a fost reorganizată contextual: breadcrumb cu poziția curentă, filtru de structură afișat doar unde este relevant, un singur selector în Ghiduri și categorii în dropdown.
- Ghidurile sunt închise implicit, se deschide un singur capitol, iar ajutorul rapid nu mai aglomerează toate submodulele.
- Navigarea Back reface submodulul, modulul secundar, filtrul/ghidul și poziția de scroll.
- Generatorul PV nu mai selectează automat IGPF; structura trebuie aleasă explicit. Pentru toate cele 7 machete, tipărirea și etapa de document final sunt blocate până la verificarea facsimilului oficial curent.
- Biblioteca de ghiduri a fost extinsă la 15 capitole (droguri/produse psihoactive, drone/UAS, câini periculoși/agresivi și protecția animalelor). Fiecare capitol afișează starea verificării legislative.
- Corectări juridice suplimentare: CNP în art. 17 OG 2/2001, excepția martorului art. 19 alin. (4), comunicarea art. 25 alin. (1^2), excepțiile art. 28 alin. (1^1), actualizarea regimului pirotehnic după Legea 92/2025 și OUG 90/2025, plus clarificarea accidentelor cu victime.
- Modelul silvic este legat de Legea 171/2010 (`DetaliiDocumentAfis/293248`), art. 42 și anexele 1–5: **Anexa 1** (PV principal fără tabel de inventar inline și fără chitanță detașabilă generică), **Anexa 2** (`buildSilvicNoticeHtml` — înștiințare de plată separată cu cont distinct și ne-generic pentru despăgubiri), **Anexa 3** (`buildSilvicRetentionHtml` — PV separat în 4 exemplare pentru reținere/custodie/confiscare, cu categorii 6.1/6.2 selectate explicit și validare termen probare ≤ +3 zile calendaristice).
- **Rutieră (Ordinul MAI nr. 125/2018)**: separare completă între **Anexa 1** (constatare directă / mijloace tehnice) și **Anexa 2** (exclusiv mijloace tehnice — ascunde rubricile neaplicabile de prezență/martor/plată pe loc și adaugă referință mijloc tehnic, confirmare identitate conducător art. 39 OUG 195/2002, RCA, NIF nerezident, zile suspendare).
- **Jandarmerie (Legea nr. 4/2008 — `DetaliiDocument/311788`)**: termen special de plată corectat la **48 de ore** în catalog, Wizard, ghid procedural și previzualizare. Actualizate sursele instituționale oficiale IGPF (`politiadefrontiera.ro`) și IGSU (`isucv.igsu.ro`, `isudj.igsu.ro`).
- **Proceduri cap-coadă extinse la 11 proceduri / 71 etape** (`modules/operative-guides.js`): adăugate `proc-transport-lemnos` (7 etape), `proc-control-rutier-alcool` (7 etape), `proc-competitie-sportiva` (6 etape), `proc-conducere-sediu` (6 etape, `op`, L. 218/2002 art. 32^1–32^13), `proc-taiere-arbori-ffn` (6 etape, FFN art. 143 L. 331/2024 vs art. 8 L. 171/2010), `proc-control-frontiera-doc` (6 etape, `igpf`, Schengen terestru 2025) și `proc-control-isu-psi` (6 etape, `igsu`, L. 270/2017 & HG 915/2015); `proc-suspicious-object` rămâne `draft`. Fiecare procedură suportă bifare locală pe etape cu bară de progres, documente implicate, ramificații alternative și salt direct la acte normative (`relatedActIds[]`), ghiduri, checklist-uri și generator PV.
- **Audit juridic 2025–2026 & curățenie modele (`modules/operative-data.js`, `modules/operative-guides.js`, `modules/operative-laws.js`, `modules/operative-activity.js`)**:
  - **Legea nr. 92/2026** (M.Of. nr. 482/10.06.2026, în vigoare 13.06.2026): actualizat `op-liniste-noapte` (art. 2 pct. 26 L. 61/1991: **1.000–2.000 lei**, repetare extinsă la **72h**: 4.000–6.000 lei) și adăugat `op-petrecere-privata` (art. 2 pct. 27: **4.000–6.000 lei**, repetare 72h: 6.000–12.000 lei, urban și rural).
  - **Schengen terestru 01.01.2025 (`Decizia (UE) 2024/3212`)**: actualizat `ch-frontiera-schengen` (`reviewStatus: 'partial'`) cu regimul controalelor nesistematice/eDAC la frontiera internă vs sistematice la frontiera externă și art. 30 alin. (8) L. 248/2005.
  - **ISU / P.S.I.**: actualizat `ch-isu-psi` (`reviewStatus: 'partial'`) cu Legea prevenirii nr. 270/2017 (plan de remediere ≤90 zile), HG nr. 915/2015 (criterii oprire + notificare ONRC/Prefect 48h) și OMAI nr. 180/2022.
  - Eliminate toate referințele depășite (`Legea 218/2002 art. 31–36 / 8h`, `PDF oficial`, `TOATE cele 3 exemplare`, `3 fotografii`, IBAN-ul fictiv `RO51TREZ...`), corectat volumul contravențional în `tpl-pv-silvic` (`3,85 m³` < `5,01 m³`), adăugat exemplul `tpl-pv-rutiera-anexa2`, corectate `hasWarning` (`x.mode === 'avertisment'`) și termenul 48h în modalul articolului din `operative-activity.js`.
- **Validare PV stratificată & Hub Verificări redesenat (`modules/operative-pv.js`, `styles.css`)**:
  - `validatePvStructured()` separă vizual 🔴 **Risc de nulitate expresă (OG 2/2001 art. 17 & art. 11)**, 🟠 **Cerințe de formă / competență / anexe speciale** (Rutieră Anexa 2, Silvic Anexele 2 & 3, martor art. 19) și 🔵 **Atenționări contextuale** (minor 14–18, 48h L. 4/2008, canal plată electronică, Silvic Anexele 4 & 5).
  - Hub Verificări (34 portaluri oficiale publice): descriere **„Despre categorie”** (`VERIFIER_CAT_INFO`), sistem **⭐ Favorite** salvat local, etichete explicite `🌐 Sursă publică` vs `ℹ️ Date publice sumare · nu înlocuiește eDAC/SIS` + instituție și banner de delimitare clară față de bazele restricționate MAI.
  - De-aglomerare antet Operativ: eliminat badge-ul offline duplicat și mutate filele principale deasupra filtrului contextual de structură.
- **Reparații UX Modul Operativ**: remediate resetarea destructivă a `#op-g-reset`, ecranul gol la deschiderea Ghidurilor, breadcrumb-ul pentru modul `procedures`, saltul din proceduri în checklist/ghid/PV/legislație și blocarea completă a Pasului 5 (redată previzualizarea ciornei de lucru + salvare/copiere/zoom/markere roșii, menținând tipărirea oficială strict blocată cât timp `formVerifiedCurrent: false`).
- **Arhitectură locală rezilientă (`modules/local-storage.js`)**: wrapper sigur `QuotaExceededError`/`SecurityError` cu fallback în memorie, partiționare `guest` vs `user:<id>`, import non-destructiv Guest → Cont (`merge`), backup snapshot IndexedDB (`pt-local-backup-db`) cu recuperare automată și autosalvare locală PV (`pt-op-pv-autosave-v1`, zero cloud PII).
- **8 suite automate de teste (`npm test`)**: `formula-regression`, `operative-regression`, `operative-autosave`, `offline-precache`, `local-partition`, `guest-import`, `indexeddb-snapshot`, `storage-failure`.


## 2.1 — Studio de calcul, Normă configurabilă și audit complet (09.12.2026)

### Funcționalități
- **Studio de calcul lateral (non-blocant)**: înlocuiește vechiul meniu monolitic din Setări cu un panou lateral (`🧮` în bara de sus și din Setări/Bilanț) deschis direct lângă calendar pe desktop, iar pe mobil include modul `👁 Calendar` (bară compactă jos) ca să poți vedea și edita zilele din calendar fără să închizi editorul de formule.
- **5 file clare + paletă lipicioasă cu valori live**: `Profil & Normă`, `Ture & Roluri`, `Variabile`, `Formule` (cu paletă lipicioasă de variabile/funcții care arată valorile live și inserează la cursor) și `Carduri & Legături`, plus bară inferioară permanentă cu validare și totaluri live.
- **Normă lunară de lucru configurabilă și calcul automat 28/29/30/31 zile**: variabile calendaristice automate (`ZILE_LUNA`, `ZILE_LUCRATOARE`, `ZILE_NELUCRATOARE`, `ZILE_WEEKEND`, `ZILE_LEGALE_LV`, `ZILE_LEGALE`, `NORMA_AUTO`, `NORMA_MANUALA`), formulă editabilă pentru `Norma`, preseturi rapide (8h/zi, 7h/zi, `(ZILE_LUNA - ZILE_NELUCRATOARE) * 8`) și suprascriere manuală per lună.
- **Construire complet de la zero**: șablonul `+ De la zero (gol)` pornește complet gol (fără categorii, constante, formule sau carduri preumplute), iar parserul acceptă acum atât `,` cât și `;` ca separator în funcții (`IF(...)`, `MIN(...)`, `MAX(...)`).
- **Buton „Azi” funcțional** în antetul calendarului (înlocuiește vechiul buton `🔄` care nu făcea nimic).

### Corecții și curățenie
- **Date și calcule**: eliminate tabelele hardcodate greșite `NORMA` din 2025/2026 (`app.js`, `calculator-salariu.html`, `guides.js`), corectat calculul scutirii la salariul minim (`modules/salary.js`), corectat venitul pe oră (`incomePerHour` fără împărțirea eronată la 2) și moneda implicită `lei`.
- **Sincronizare Supabase**: reparate pierderile de date la revenirea online (`pendingSync` restaurat la pornire, verificare conflict înainte de suprascriere, fără rescrieri silențioase cu ceas desincronizat), eliminate funcțiile vechi nefolosite (`jsonstorage.net`).
- **Import / migrare / SW / build**: reparat importul JSON pe un singur calendar, normalizarea turelor vechi fără `code`, cache-uirea per-URL în `sw.js`, cache-busting pe toate cele 4 pagini HTML și generarea pictogramelor PNG oficiale (calendar verde identic cu `icon.svg`) în `build.js`.
- **UI, texte și duplicate**: unificată terminologia („Normă lunară de lucru” vs „Concedii (zile anuale)”), eliminate controalele duplicate și cele nefuncționale (`#game-invites-toggle`, dublul meniu `.ics`, fila duplicată Zile libere, resturile de decompilare APK), și curățat repository-ul de fișiere temporare (`investigation.cany/`, `build-apk.js`, `capture/`, `inbox/`, `usage.json`, `craft.json`, `feed.json`).
- **Securitate SQL (`schema.sql`)**: eliminate politicile RLS duplicate și adăugat `revoke execute on function public.rls_auto_enable() from public, anon, authenticated;`.

## 2.0 — Calcul personalizat (pregătit 06.12.2026, **nepublicat încă**)

### Funcționalități
- **Calcul personalizat** (Setări → Calcul personalizat): profiluri de calcul pe fiecare calendar, cu roluri semantice, abrevieri (ture), categorii de ore, constante, formule, carduri și legături. Șabloane: MAI 24/48, program normal 8h, gol. Export / import JSON.
- **Roluri cu efect**: tură lucrată, zero, anulează (X, R), concediu. Roluri proprii posibile.
- **R preia orele turei de dedesubt** (14 h peste Z, 13 h peste N, cu modificările din zi); X și R anulează ziua; CO înlocuiește tura cu orele concediului.
- **CS (concediu de studii)** separat de **COS (concediu de odihnă suplimentar)**; ambele scad din obligația lunară în profilul MAI.
- Turele de bază (și concediile) se pot edita și șterge; tură nouă cu rol, metodă de calcul și ore scrise de utilizator păstrate.
- Reportul lunilor anterioare se recalculează în lanț; „Reține orele” rezervă orele pentru luna viitoare.
- Sincronizare Supabase îmbunătățită (instantaneu al stării, Realtime opțional, verificare la 20 s, alegere la conflict între dispozitive).
- Plasă de siguranță la pornire: dacă aplicația nu pornește, oferă copia datelor și resetarea.

### Corecții
- Aplicația nu pornea pentru utilizatorii cu date deja salvate („Cannot access 'state' before initialization”).
- `instalare.html`: eroare de sintaxă în script (filele pe dispozitive și scurtăturile nu funcționau).
- Orele scrise de utilizator într-o tură cu ceas erau ignorate în calcul și în SDSL.
- Conectarea întreba de două ori ce date se păstrează.
- Ghidul „Concedii CO, COS, CM și specific MAI” și textele cu 32/38 zile CO din `main` au fost păstrate (nu se suprascriu).

### Migrații Supabase
- **Nu sunt necesare.** Datele noi intră în `user_data.config_json` (jsonb). Verificat read-only pe `hhrrurdxryblpsifksuk`: tabel `public.user_data` (user_id uuid PK → auth.users, config_json jsonb, updated_at timestamptz), RLS activ, toate politicile cer `auth.uid() = user_id`.
- Datele existente se migrează automat la deschidere (profil de calcul creat din formulele vechi). Nu se șterge nimic.

### Teste
- `npm test` — motor de calcul: Popa Raul, Alexa Robert, R peste Z / N / modificat, X (ThP / TL), concedii (weekend / sărbătoare), CS vs COS, roluri proprii, parser (IF, funcții, erori), validare.
- Build: `npm run build`; `node --check` pe toate fișierele JS; scripturi inline HTML valide.
- Browser (Chromium, desktop 1360 px și telefon 390 px): X / R / CO în calendar, editor de zi, editor de calcul, profil nou din șablon, export, roluri proprii, ștergerea turelor de bază, încărcare cu date salvate de versiuni vechi (fără erori), fără scroll orizontal.
- **Netestat**: sincronizare Supabase în timp real între două dispozitive, autentificare cu cont real, conflicte reale între dispozitive.

### Probleme cunoscute / recomandări
- Realtime nu este activat pe `public.user_data`: aplicația folosește verificarea la 20 s. Pentru sincronizare instantanee: `alter publication supabase_realtime add table public.user_data;` (reversibil cu `drop table`).
- Supabase Security Advisor: `public.rls_auto_enable()` (funcție pentru event trigger) poate fi apelată prin RPC de `anon` și `authenticated`. Recomandat: `revoke execute on function public.rls_auto_enable() from public, anon, authenticated;`.
- Supabase Auth: „Leaked password protection” dezactivat (se activează din Dashboard, dacă planul o permite).
- Politici RLS duplicate pentru rolul `public` (nu sunt riscante); pot fi curățate ulterior.
- Traducerea în engleză / spaniolă acoperă etichetele principale; textele lungi și legislația rămân în română.

### Recuperare în caz de eșec
1. **Cloudflare Pages** → proiectul asociat cu `pontajture.pages.dev` → Deployments → ultimul deployment stabil → *Rollback to this deployment*.
2. **Git**: `git revert -m 1 <commit-ul-de-merge>` pe `main` (declanșează un nou deploy cu versiunea anterioară).
3. **Date utilizator**: nimic nu se șterge; export JSON din Setări → Date. Dacă aplicația nu pornește, mesajul de siguranță oferă „Descarcă o copie a datelor”.

## 1.x — Versiuni anterioare
- Vezi `MODIFICARI_30-11-2026.md` și istoricul Git (`git log`).

## 11.12.2026 — Specificație UX PV
- Documentată funcția „Slide to reveal” pentru compararea progresivă a formularului necompletat cu cel completat, pe același facsimil oficial.
- Stabilite condițiile de activare, accesibilitatea tactilă/desktop, sincronizarea pe pagini și exemplare și separarea strictă de semnare, validare, salvare, export și tipărire.
- Funcția rămâne indisponibilă până la verificarea facsimilului oficial curent; nu modifică starea PV-urilor sau datele personale.

### Ghid procedural PV și precompletare contextuală
- Păstrate markerele roșii pentru rubricile necompletate, independente de modul alb/completat.
- Pasul 4 include ghid procedural contextual: prezență/semnare/comunicare, plata amenzii și dovada plății, plângerea, reținerea documentelor și confiscarea.
- Adăugată alegerea canalului de plată; pentru plata electronică prevăzută de lege sunt ascunse câmpurile de depunere a copiei chitanței, conform OG 2/2001 art. 28 alin. (3).
- Unitatea agentului precompletează destinatarul copiei chitanței, cu suprascriere manuală; schimbarea unității actualizează doar sugestia nealterată.
- Pentru rutier se poate alege baza teritorială a plângerii conform OUG 195/2002 art. 118 alin. (1); instanța exactă se confirmă, nu se ghicește.
- Eliminată memorarea instanței și a IBAN-ului în profilul agentului; eliminate IBAN-ul fictiv și data-limită implicită calculată de la data curentă.
- Creat `docs/PV-PROCEDURAL-GUIDANCE.md` cu schema de reguli condiționale, sursele și lucrurile rămase pentru audit.


- 2026-12-11 — Specificație extinsă pentru generatorul PV: câmpuri obligatorii/opționale/neaplicabile separate; sugestii pentru câmpuri opționale fără markere obligatorii; rubrici neaplicabile barate numai după confirmare și în limitele facsimilului; ghiduri procedurale distribuite în fiecare etapă relevantă; termene de plată calculate doar din data înmânării/comunicării și numai după verificarea derogărilor. Detalii în `docs/PV-PROCEDURAL-GUIDANCE.md`.


- 2026-12-11 — Extinsă cerința de la ghiduri PV la proceduri operaționale cap-coadă pe spețe: observare/sesizare, competență, evaluare, coordonare, contact/verificări, măsuri condiționate, probe, raportare, documentare, predare și închidere. Măsurile sunt ramificate după temei și necesitate; conținutul tactic detaliat rămâne trimis către instruirea/procedurile instituționale aprobate. Specificație: `docs/PROCEDURI-OPERATIVE.md`.


- 2026-12-11 — Audit juridic inițial al ghidului despre legitimare/control/conducere la sediu: eliminate trimiterile învechite la art. 31–38 pentru aceste măsuri și afirmația eronată despre 8/12 ore; restructurat pe art. 32^1–32^13 din Legea nr. 218/2002, cu delimitarea legitimării, controlului, conducerii la sediu, drepturilor persoanei și documentării. Ghidul rămâne `in-review` până la verificarea formei consolidate curente și a normelor instituționale. Adăugate teste care împiedică reintroducerea trimiterilor vechi. Sursă de bază: Portal Legislativ, Legea nr. 218/2002 republicată: https://legislatie.just.ro/Public/DetaliiDocumentAfis/218282.

- 2026-12-11 — Procedurile cap-coadă au primit legături funcționale către ghidurile de reinstruire și checklist-urile relevante. Linkurile deschid direct resursa asociată și păstrează istoricul de navigare; relațiile sunt validate prin teste pentru a preveni linkurile moarte. Obiectele/materialele suspecte nu primesc ghid/checklist generic înainte de clasificarea speței.

- 2026-12-11 — Audit juridic inițial al ghidului violență domestică/OPP și al checklist-ului: corectat pragul formularului de risc (2 DA la întrebările 1–7 sau, dacă nu, 6 DA la 8–21); corectată baza accesului fără acord în spațiu la art. 29 alin. (2); separate măsurile OPP de cele ale ordinului judiciar; eliminată interdicția generală de contact din lista OPP, distanța inventată și presupunerea BodyCam universală. Integrată Legea nr. 232/2025: prelungirea de drept până la soluționarea în primă instanță după înaintarea la judecătorie și agravarea pentru repetarea infracțiunii. Checklist-ul nu mai deschide un PV contravențional ca și cum acesta ar fi OPP; quiz-ul și checklist-ul vechi 8/12h au fost corectate separat. Surse: Legea 217/2003, Portal Legislativ și ANES; Legea 232/2025, Portal Legislativ; ghidul Poliției Române.

- 2026-12-11 — Audit juridic inițial al transportului de materiale lemnoase: corectat pragul penal al art. 151 alin. (2) din Legea 331/2024 de la vechea valoare >10 mc la 5,01 mc; adăugate tranșele 5,01–10,00 / 10,01–20,00 / minimum 20,01 mc, diferența de minimum 20% și 5,01 mc (alin. 3) și repetarea în interval de un an, potrivit OUG 63/2025 (alin. 4). Separată confiscarea obligatorie a vehiculului pentru infracțiunile art. 151 alin. (2)–(4) de regimul contravențional. Corectate rolurile persoanei sancționate și identificarea proprietarului potrivit art. 19 alin. (10) și (10^1) L. 171/2010; custodia potrivit art. 152 L. 331/2024. Eliminată afirmația despre art. 30 alin. 8 ca temei generic de cubaj, numărul fix de fotografii și imobilizarea automată. SUMAL 3.0 este menționat ca proiect în consultare, nu ca sistem în vigoare. Actualizate capitolul, checklist-ul, fișa de faptă, ghidul secundar și quiz-ul.

- 2026-12-11 — Corectată clasificarea tăierilor fără drept: tăierea arborilor din FFN este infracțiune conform art. 143 L. 331/2024, indiferent de pragul valoric folosit pentru varianta de pedeapsă; eliminată încadrarea sa ca PV contravențional. Separată de contravenția art. 8 alin. (1) lit. a) L. 171/2010 (rupere/distrugere/degradare/scoatere din rădăcini în condițiile textului) și de faptele asupra vegetației forestiere din afara FFN de la art. 8 alin. (1) lit. b), cu amenzi pe tranșe de volum. Adăugat actul Legea 331/2024 în catalog și teste de regresie pentru a preveni reintroducerea încadrării greșite.
