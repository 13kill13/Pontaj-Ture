# Matrice legislativă de lucru — Pontaj Ture

**Data auditului:** 25 decembrie 2026  
**Ramură / commit auditat:** `main` @ `b92e86e` (`13kill13/Pontaj-Ture`)  
**Proiect Supabase auditat:** `Pontaj Ture` (`hhrrurdxryblpsifksuk`, Postgres 17, `eu-west-1`)  
## Starea bibliotecii la 28 decembrie 2026

**[Catalogul publicat și sursele fiecărui document](CATALOG_OFFLINE.md)** cuprind 162 de acte naționale, 29 de documente de aplicare sau anexe separate și 4 regulamente europene, în total 195 de documente. În aplicație, deschide **Resurse → Legislație → Biblioteca offline** sau **Operativ → Legislație → Bibliotecă**. Cele 12 categorii de mai jos se regăsesc în ghid. Industria în schimburi are o opțiune proprie în cadrul sectorului privat.

**Cum se citește matricea.** Inventarul de mai jos, inclusiv statusurile și tabelul de la final, descrie versiunea istorică `b92e86e`. Pentru disponibilitatea actuală consultă catalogul de mai sus. O dată de consolidare absentă indică lipsa unei date în istoricul portalului. Nu este suficientă pentru a declara actul depășit. Verificarea automată confirmă identitatea documentului și integritatea textelor. Aplicabilitatea fiecărui alineat sau a unei sancțiuni la un caz concret necesită analiză juridică distinctă.

| Temă | Corecție și sursă oficială |
|---|---|
| Ore suplimentare, repaus și sărbători | Pentru personalul bugetar, verifică derogările anuale și categoriile exceptate. [Legea 141/2025, art. XVIII](https://legislatie.just.ro/Public/DetaliiDocument/300022) privește 2026. [OUG 54/2026, art. 36](https://legislatie.just.ro/Public/DetaliiDocument/317336) privește 2027. Alin. (6) stabilește un maxim de 40% în planificarea vizată. |
| Poliția penitenciară | [Legea 145/2019, art. 116](https://legislatie.just.ro/Public/DetaliiDocument/216681) și [Ordinul MJ 778/C/2026, art. 1, 2, 7 și 10](https://legislatie.just.ro/Public/DetaliiDocument/309552). [Ordinul MJ 2.772/C/2017](https://legislatie.just.ro/Public/DetaliiDocument/194114) reglementează cazarea persoanelor private de libertate și a fost exclus din temeiurile de pontaj. |
| Concedii MAI | [HG 1578/2002, art. 1](https://legislatie.just.ro/Public/DetaliiDocument/41285). [Bibliografia MAI, p. 13](https://hub.mai.gov.ro/recrutare/anunt/descarca-fisier-anunt?id=19488#page=13) menționează OMAI 438/2003. Textul integral nu a fost identificat în sursele publice consultate. Ordinul cu același număr despre frecvențele radio a fost exclus. |
| Sănătate | [Regulamentul aprobat prin OMS 870/2004](https://legislatie.just.ro/Public/DetaliiDocument/314319), art. 2–4, 9, 10, 13 și 42. Pentru continuitate și gărzi, verifică separat [Legea-cadru 153/2017, anexa II, cap. II, art. 2–3](https://legislatie.just.ro/Public/DetaliiDocument/190446). |
| Poliție locală | [Legea 155/2010, art. 14](https://legislatie.just.ro/Public/DetaliiDocument/120615) distinge personalul contractual și funcționarii publici. |
| Transport | [HG 38/2008, art. 2–5 și 7](https://legislatie.just.ro/Public/DetaliiDocument/88957). Domeniul lucrătorilor mobili trebuie verificat separat de programul salariaților din logistică. |

**P2 și Operativ.** [Registrul celor 91 de fișe](../../AUDIT_OPERATIV.md) leagă încadrarea, sancțiunea și verificările pe speță de 137 de articole din 29 de acte. Cele 326 de subdiviziuni selectate se pot citi și offline. [Reverificarea din 29 decembrie](REVERIFICARE_OPERATIV.md) acoperă toate cele 29 de acte. În P2, emitentul ordinului 1.124/2015 este [Ministerul Afacerilor Externe](https://legislatie.just.ro/Public/DetaliiDocument/170152). Pentru deșeuri medicale se aplică [Ordinul MS 1.226/2012](https://legislatie.just.ro/Public/DetaliiDocument/143905). [Ordinul comun MSP 1.092/MAI 1.500 din 2006](https://legislatie.just.ro/Public/DetaliiDocument/77533) este indexat o singură dată. Codul vamal este publicat [separat de pagina legii](https://legislatie.just.ro/Public/DetaliiDocument/304529).

Ordinele de aplicare specifice anului 2027 necesită verificare distinctă. Sincronizarea națională produce copii de lucru. Site-ul afișează ediția inclusă în ultima versiune publicată.
**Stadiu generare:** **COMPLET (Etapa 3/3 — Secțiunea 0 + toate cele 12 categorii de personal/structuri generate integral, fără rezumări, plus tabelul sumar consolidat și catalogul unic deduplicat de sincronizare `mcp-legislatie` / Supabase).**

---

## Legendă statusuri și reguli de acuratețe

### Status audit comparativ (`mcp-legislatie` / aplicație / Supabase)
- **`[INDEXAT]`** — Text prezent în catalogul inițial. Marcajul nu certifică aplicabilitatea tuturor articolelor.
- **`[INCOMPLET]`** — Actul există în `mcp-legislatie`, dar are versiune neconsolidată (`consolidare: null`), ediție mai veche sau acoperire parțială în fișele operative (`modules/operative-*.js`), **ori** actul este doar citat sumar în modulele de calcul/ghiduri (`modules/sectors.js`, `modules/operative-*.js`), dar **nu** este indexat în `mcp-legislatie/acte.json`.
- **`[LIPSĂ]`** — Actul nu este deloc indexat în `mcp-legislatie/acte.json`, nici în `initial.json.gz`, nici în Supabase și lipsește din catalogul de sincronizare.

### Regulă de integritate juridică
- O trimitere confirmată textual atestă existența subdiviziunii în ediția consultată. Verifică și data faptei, actele derogatorii și competența.
- Orice subdiviziune (alineat, punct, literă sau articol modificat recent) care nu a putut fi verificată direct în textul integral consolidat de pe `legislatie.just.ro` este marcată explicit **`[DE VERIFICAT PE JUST.RO]`**.

---

## Secțiunea 0 — Inventarul complet al repository-ului și al bazei Supabase

### 0.1. Structura repository-ului (toate locurile unde există legislație sau trimiteri)

> **Constatare preliminară directoare:** Repository-ul este un proiect static web/PWA fără directoarele `data/` sau `public/`. Fișierele statice se află la rădăcină și sunt copiate în `dist/` prin `build.js`.

| Locație în repository | Rol | Ce acte / articole conține acum |
|---|---|---|
| `mcp-legislatie/acte.json` | Catalogul oficial de sincronizare cu `legislatie.just.ro` | **38 de acte normative** (cu `id`, `tip`, `numar`, `an`, `document` = ID `legislatie.just.ro`). |
| `mcp-legislatie/initial.json.gz` | Snapshot inițial verbatim al celor 38 de acte | Textul integral UTF-8 + hash SHA-256 pe fiecare articol pentru toate cele **38 de acte** din `acte.json` (total >3.000 articole). |
| `mcp-legislatie/resync.py` & `.github/workflows/resync-legislatie.yml` | Motor de sincronizare SOAP + HTTP + hash pe articole | Rulează săptămânal (luni 04:00 UTC) sau manual din Admin (`functions/api/resync-legislatie.js`) / runner self-hosted (`scripts/runner/`). Nu scrie în Supabase, produce artefact GitHub `arhiva-legislatie`. |
| `modules/operative-laws.js` | Catalog acte operative + 45 fișe extra + 12 tipizate | `ACTS` (**33 de acte**), `EXTRA_OFFENSES` (45 fișe), `TIPIZATE` (12 modele), `RETRAINING_GUIDES`, `RETRAINING_QUIZ`. |
| `modules/operative-data.js` | Date operative de bază | `BRANCHES`, `PV_MODELS`, `OFFENSES` (46 fișe — împreună cu `EXTRA_OFFENSES` rezultă **91 de fișe**), `PROCEDURES` (7 proceduri), `VERIFIERS`. |
| `modules/operative-guides.js` | Ghiduri operative structurate | `CHAPTERS` (12 capitole), `CHECKLISTS`, `QUIZ` (20 întrebări) cu trimiteri la `Legea 218/2002`, `OUG 104/2001`, `Legea 550/2004`, `Legea 60/1991`, `Legea 17/1996`, `Legea 363/2018`, `Legea 146/2021`, `HG 571/2016`, `HG 915/2015`, `HG 497/2020`, `OG 2/2001`, `OUG 195/2002`, etc. |
| `modules/operative-pv.js` | Generator PV & reguli procedurale | Validări pe `OG 2/2001`, `OUG 195/2002`, `HG 1391/2006`, `Legea 171/2010`, `Legea 4/2008`, `Legea 307/2006`, `HG 537/2007`, `Legea 50/1991`, `Legea 176/2024`, `HG 915/2015`. |
| `modules/sectors.js` | Reguli timp de muncă / sporuri / concedii pe domenii | Referințe rezumative (neindexate în `mcp-legislatie`) la: `Legea 53/2003` (Codul muncii), `Legea-cadru 153/2017`, `OUG 57/2019`, `Legea 360/2002`, `Legea 80/1995`, `Legea 550/2004`, `Legea 307/2006`, **`Legea 293/2004` (ABROGATĂ — înlocuită de Legea 145/2019!)**, `Legea 95/2006`, `OMS 870/2004` (cu `OMS 1.077/2026`), `HG 146/2026`, `OUG 89/2025`, Codul fiscal. |
| `modules/professions.js`, `modules/calc-engine.js`, `modules/salary.js`, `calculator-salariu.html` | Preseturi ture (11 profiluri), formule norme & calcul salarial | Referințe la `Legea 53/2003`, `Legea 153/2017`, `OMS 870/2004`, `OUG 156/2024`, `OUG 89/2025`, `HG 146/2026`, Codul fiscal (`Legea 227/2015`). |
| `holidays-data.json`, `guides.js`, `guides-data.json`, `index.html`, `app.js` | Sărbători legale, ghiduri pontaj, medical | Referințe la `Legea 53/2003` (art. 112–114, 120–123, 139, 145), `OUG 158/2005` (concedii medicale), `Legea 141/2025`. |
| `scripts/check-legal-sources.mjs` & `scripts/institutional-baseline.json` | Verificator hash URL-uri portal și PDF-uri instituționale | Monitorizează **38 de URL-uri** (37 `legislatie.just.ro` + 1 `reges.inspectiamuncii.ro/informatii-utile/codul-muncii/`) și PDF-uri instituționale (IGPR, BPR, IGI, IGSU, Garda Forestieră etc.). |
| `AUDIT_OPERATIV.md` & `SURSE_LEGISLATIVE.md` | Registru audit fișe operative & note verificare | Documentează cele 91 de fișe operative și limitele verificării. |
| PDF-uri locale la rădăcină | Surse locale statice | `lege-141-2025.pdf`, `lege-176-2024.pdf`, `PV Contraventie.pdf` (scan istoric IGPF). |

### 0.2. Auditul configurației și bazei de date Supabase (`Pontaj Ture` / `hhrrurdxryblpsifksuk`)

Verificarea `schema.sql`, `migrations/*.sql` (`operative_community.sql`, `scoped_operative_permissions.sql`, `verification.sql`) și interogarea live `information_schema.tables` din Supabase arată:

- **Tabele existente în `public`:** `user_data` (date calendar/pontaj), `operative_access`, `operative_messages`, `pt_verification`, `pt_posts`, `pt_roles`, `pt_history`.
- **Tabele existente în `private`:** `operative_admins`, `operative_codes`, `pt_permissions`.
- **Tabele legislative în Supabase:** **ZERO (`0`)**. Nu există nicio tabelă `legal_acts`, `legal_articles`, `legal_categories` sau similară. Întreaga bază legislativă lipsește din Supabase și trebuie proiectată/sincronizată plecând din `mcp-legislatie`.

### 0.3. Lista exactă a celor 38 de acte indexate în `mcp-legislatie/acte.json` + `initial.json.gz`

| # | ID `mcp-legislatie` | Act normativ (titlu snapshot) | Articole | Consolidare | ID `just.ro` |
|---|---|---|---|---|---|
| 1 | `aer` | Legea nr. 21/2020 — Codul aerian | 136 | 2022-03-02 | 223897 |
| 2 | `cp` | Legea nr. 286/2009 — Codul penal | 459 | 2026-10-18 | 304554 |
| 3 | `hg1061` | HG nr. 1.061/2008 — transportul deșeurilor | 29 | 2026-01-23 | 97706 |
| 4 | `hg1175` | HG nr. 1.175/2007 — aprobare Norme ADR | 2 | 2026-09-17 | 86120 |
| 5 | `hg1391` | HG nr. 1.391/2006 — aprobare Regulament rutier | 4 | 2024-07-19 | 76226 |
| 6 | `hg537` | HG nr. 537/2007 — contravenții PSI | 6 | `null` | 82739 |
| 7 | `l126` | Legea nr. 126/1995 (r) — regimul materiilor explozive | 45 | 2026-03-27 | 307799 |
| 8 | `l132` | Legea nr. 132/2017 — asigurarea obligatorie RCA | 47 | 2025-12-13 | 304493 |
| 9 | `l141` | Legea nr. 141/2025 — măsuri fiscal-bugetare (inclusiv 2026!) | 90 | 2026-12-19 | 300022 |
| 10 | `l143` | Legea nr. 143/2000 (r) — combaterea traficului/consumului de droguri | 28 | 2025-03-29 | 295513 |
| 11 | `l155` | Legea nr. 155/2010 (r) — Poliția Locală | 53 | 2026-01-18 | 120615 |
| 12 | `l171` | Legea nr. 171/2010 — contravențiile silvice | 49 | 2025-01-12 | 293248 |
| 13 | `l176` | Legea nr. 176/2024 — pescuitul și resursa acvatică vie | 61 | `null` | 283479 |
| 14 | `l217` | Legea nr. 217/2003 (r) — prevenirea și combaterea violenței domestice | 62 | 2026-03-28 | 44014 |
| 15 | `l248` | Legea nr. 248/2005 — libera circulație a cetățenilor români în străinătate | 61 | 2025-03-15 | 63704 |
| 16 | `l254` | Legea nr. 254/2013 — executarea pedepselor | 195 | 2024-05-10 | 150699 |
| 17 | `l295` | Legea nr. 295/2004 (r) — regimul armelor și al munițiilor | 141 | 2026-03-27 | 307798 |
| 18 | `l307` | Legea nr. 307/2006 (r) — apărarea împotriva incendiilor | 69 | 2026-05-08 | 309352 |
| 19 | `l331` | Legea nr. 331/2024 — Codul silvic | 175 | 2026-12-10 | 293218 |
| 20 | `l349` | Legea nr. 349/2002 — consumul produselor din tutun | 25 | 2024-11-11 | 289674 |
| 21 | `l4` | Legea nr. 4/2008 — violența la competițiile sportive | 65 | 2026-07-23 | 311788 |
| 22 | `l407` | Legea nr. 407/2006 — vânătoarea și fondul cinegetic | 67 | 2026-12-22 | 317391 |
| 23 | `l50` | Legea nr. 50/1991 (r) — autorizarea lucrărilor de construcții | 64 | 2026-08-19 | 1515 |
| 24 | `l61` | Legea nr. 61/1991 (r) — ordinea și liniștea publică | 13 | 2026-06-13 | 125693 |
| 25 | `l8` | Legea nr. 8/1996 (r) — dreptul de autor | 242 | 2022-05-01 | 259087 |
| 26 | `norme1175` | Norme din 26.09.2007 (anexă HG 1.175/2007 — ADR) | 51 | 2026-09-17 | 312690 |
| 27 | `og15` | OG nr. 15/2002 — tariful de utilizare (rovinieta) | 23 | 2025-09-08 | 301686 |
| 28 | `og2` | OG nr. 2/2001 — regimul juridic al contravențiilor | 53 | 2026-03-27 | 307794 |
| 29 | `oug102` | OUG nr. 102/2005 (r) — libera circulație a cetățenilor UE/SEE | 53 | 2024-03-08 | 63411 |
| 30 | `oug105` | OUG nr. 105/2001 — frontiera de stat a României | 83 | 2024-12-26 | 292545 |
| 31 | `oug155` | OUG nr. 155/2001 — gestionarea câinilor fără stăpân | 25 | 2023-12-11 | 269451 |
| 32 | `oug194` | OUG nr. 194/2002 (r) — regimul străinilor în România | 188 | 2026-04-27 | 309238 |
| 33 | `oug195` | OUG nr. 195/2002 (r) — circulația pe drumurile publice | 165 | 2026-12-20 | 316857 |
| 34 | `oug34` | OUG nr. 34/2008 — Sistemul Național Unic pentru Apeluri de Urgență 112 | 34 | 2023-05-26 | 90817 |
| 35 | `oug55` | OUG nr. 55/2002 (r) — câinii periculoși sau agresivi | 24 | `null` | 222907 |
| 36 | `oug92` | OUG nr. 92/2021 — regimul deșeurilor | 72 | 2026-07-11 | 311747 |
| 37 | `oug97` | OUG nr. 97/2005 (r) — evidența, domiciliul și actele de identitate | 63 | 2026-12-19 | 316927 |
| 38 | `reg1391` | Regulament din 04.10.2006 (anexă HG 1.391/2006 — Regulament rutier) | 237 | 2024-07-19 | 285008 |

### 0.4. Concluzie critică a pre-auditului
Din cei 38 de piloni indexați în `mcp-legislatie/acte.json`, **37 sunt acte contravenționale/penale operative** și doar **1 act (`l141` — Legea nr. 141/2025)** privește regimul fiscal-bugetar/muncă suplimentară. **Lipsesc complet din `mcp-legislatie/acte.json`** aproape toate actele de bază pentru:
- timp de muncă, ture, repaus, concedii, salarizare, sporuri, SSM și protecția datelor (`Legea 53/2003`, `Legea-cadru 153/2017`, `Legea 227/2015`, `OUG 158/2005`, `Legea 319/2006`, `HG 1425/2006`, `HG 355/2007`, `OUG 99/2000`, `OMAI 577/2008`, `OMAI 4/2015`, `OMAI 125/2025`, `OMAI 23/2026`, `HG 1578/2002`, `OMAI 438/2003`, `HG 442/1992`, `Legea 190/2018`, `Legea 363/2018`, `OMS 870/2004`, `HG 146/2026`, `OUG 89/2025`, `OUG 115/2023`, `OUG 156/2024`, `OUG 4/2025`);
- legile organice și statutele armelor/profesiilor (`OUG 30/2007`, `OUG 104/2001`, `Legea 218/2002`, `Legea 360/2002`, `Legea 550/2004`, `Legea 80/1995`, `Legea 145/2019`, `OUG 21/2004`, `OUG 1/2014`, `HG 1490/2004`, `HG 1492/2004`, `Legea 481/2004`, `Legea 95/2006`, `OUG 57/2019`, `Legea 333/2003`);
- acte operative esențiale (`Legea 135/2010 — Codul de procedură penală`, `Legea 60/1991`, `Legea 17/1996`, `Legea 17/1990`, `Legea 191/2003`, `Legea 122/2006`, `HG 445/2002`, `Legea 76/2023`, `OMAI 58/2024`, `OMAI 125/2018`, `OMAI 163/2007`, `HG 571/2016`, `HG 915/2015`, `Legea 205/2004`, `Legea 26/2024`, `HG 301/2012`, `HG 497/2020`, `OMAI 60/2010`).
- **Remediat în PR #7.** Referința ANP folosește Legea 145/2019 în locul Legii 293/2004 abrogate.

---

## Arhitectura celor 12 categorii de personal / structuri

| Nr. | Categorie de personal / structură | Status în acest document |
|---|---|---|
| **1** | **Poliția de Frontieră Română (IGPF / MAI)** | **COMPLET (Pașii 1–3) — mai jos** |
| **2** | **Poliția Română (IGPR / MAI — OP, Rutieră, IC, AESP, Silvic/Mediu)** | **COMPLET (Pașii 1–3) — mai jos** |
| **3** | **Jandarmeria Română (IGJR / MAI)** | **COMPLET (Pașii 1–3) — mai jos** |
| **4** | **Pompieri / Inspectoratul General pentru Situații de Urgență (IGSU / ISU / MAI)** | **COMPLET (Pașii 1–3) — mai jos** |
| **5** | **Administrația Națională a Penitenciarelor (ANP — Poliția Penitenciară)** | **COMPLET (Pașii 1–3) — mai jos** |
| **6** | **Poliția Locală (UAT — Legea 155/2010)** | **COMPLET (Pașii 1–3) — mai jos** |
| **7** | **Medici (Sănătate — unități publice și private, normă 7h + gărzi)** | **COMPLET (Pașii 1–3) — mai jos** |
| **8** | **Asistenți medicali și personal auxiliar sanitar (ture 12/24, 3×8h, gărzi)** | **COMPLET (Pașii 1–3) — mai jos** |
| **9** | **Personal de pază, protecție și dispecerat privat (Legea 333/2003)** | **COMPLET (Pașii 1–3) — mai jos** |
| **10** | **Transporturi rutiere / Șoferi profesioniști / Logistică** | **COMPLET (Pașii 1–3) — mai jos** |
| **11** | **Sector privat general & Industrie în ture (3×8h, 4/2, 8h L–V)** | **COMPLET (Pașii 1–3) — mai jos** |
| **12** | **Sector bugetar general — Administrație publică (FP & contractuali)** | **COMPLET (Pașii 1–3) — mai jos** |

---

# CATEGORIA 1 — POLIȚIA DE FRONTIERĂ ROMÂNĂ (IGPF / MAI)

## Pasul 1 — Universul complet al actelor normative (Categoria 1)

### 1.A. Acte generale / comune aplicabile IGPF
1. **Legea nr. 53/2003** — Codul muncii (republicată) *(aplicare supletivă potrivit art. 278 alin. (2) și trimiterilor din statut, norme privind sărbătorile legale, munca de noapte, repausul)*
2. **Legea-cadru nr. 153/2017** privind salarizarea personalului plătit din fonduri publice (în special Cap. I–III și **Anexa nr. VI** — Apărare, ordine publică și securitate națională)
3. **Legea nr. 141/2025** privind unele măsuri fiscal-bugetare *(regimul salarizării, sporurilor, SDSL, plafonului de 40%, muncii suplimentare și necompensării CO în bani în anul 2026)*
4. **OUG nr. 115/2023** *(art. III alin. (5)–(10) și (7¹), aplicabile și în 2026 prin trimiterea expresă din Legea 141/2025 art. XVIII alin. (4)–(5))*
5. **OUG nr. 156/2024** modificată prin **OUG nr. 4/2025** *(măsuri fiscal-bugetare 2025 — baza procedurală a OMAI 125/2025)*
6. **OUG nr. 89/2025** și **HG nr. 146/2026** *(facilitatea fiscală de 200 lei netaxabili și salariul minim brut 4.325 lei din 01.07.2026 — impact direct inclusiv asupra valorii punctului-amendă rutier de 216,25 lei)*
7. **Legea nr. 227/2015** — Codul fiscal *(CAS 25%, CASS 10%, impozit 10%, deduceri personale, regim fiscal indemnizații/normă de hrană)*
8. **OUG nr. 30/2007** privind organizarea și funcționarea Ministerului Afacerilor Interne
9. **Legea nr. 360/2002** privind Statutul polițistului *(aplicabilă polițiștilor de frontieră — funcționari publici cu statut special)*
10. **OMAI nr. 577/2008** privind programul de lucru al polițiștilor, formele de organizare a acestuia și acordarea repausului săptămânal
11. **OMAI nr. 4/2015** privind condițiile de acordare a majorării salariale pentru personalul MAI care desfășoară activități în zilele de repaus săptămânal, de sărbători legale și în celelalte zile nelucrătoare (SDSL)
12. **OMAI nr. 125/2025** prelungit pentru anul 2026 prin **OMAI nr. 23/2026** *(proceduri specifice pentru plata muncii suplimentare care nu poate fi compensată cu timp liber în 90 de zile)*
13. **HG nr. 1.578/2002** privind condițiile în baza cărora polițistul are dreptul la concedii de odihnă, concedii de studii și învoiri plătite, concedii fără plată, bilete de odihnă, tratament și recuperare
14. **OMAI nr. 438/2003** privind normele metodologice de acordare a concediului de odihnă polițiștilor
15. **OUG nr. 158/2005** privind concediile și indemnizațiile de asigurări sociale de sănătate *(corelată cu regimul concediilor medicale ale polițiștilor)*
16. **OMAI nr. 140/2016** privind activitatea de management resurse umane în unitățile de poliție ale MAI *(inclusiv fișa postului, evaluare, carieră)*
17. **HG nr. 725/2015** pentru stabilirea normelor de aplicare a cap. IV din Legea nr. 360/2002 referitoare la acordarea recompenselor și răspunderea disciplinară a polițiștilor
18. **Legea nr. 319/2006** a securității și sănătății în muncă + **HG nr. 1.425/2006** (Norme metodologice) + **HG nr. 355/2007** (supravegherea sănătății lucrătorilor) + **OUG nr. 99/2000** (temperaturi extreme)
19. **Regulamentul (UE) 2016/679 (GDPR)** + **Legea nr. 190/2018** *(prelucrări administrative/RU)* și **Legea nr. 363/2018** privind protecția persoanelor fizice referitor la prelucrarea datelor cu caracter personal de către autoritățile competente în scopul prevenirii, descoperirii, cercetării, urmăririi penale și combaterii infracțiunilor *(BodyCam, eDAC, verificări)*
20. **OG nr. 2/2001** privind regimul juridic al contravențiilor
21. **Legea nr. 286/2009** — Codul penal
22. **Legea nr. 135/2010** — Codul de procedură penală *(organe de cercetare ale poliției judiciare, art. 61 acte de constatare, art. 293 infracțiunea flagrantă)*
23. **Legea nr. 17/1996** privind regimul armelor de foc și al munițiilor *(Cap. III — Uzul de armă, în măsura în care nu se aplică norme speciale din OUG 104/2001)*
24. **Legea nr. 76/2023** privind organizarea și funcționarea Sistemului Informatic Național de Semnalări (SINS/SIS) + **OMAI nr. 58/2024** *(consultare SIS/eDAC și proceduri în caz de hit)*

### 1.B. Acte specifice Poliției de Frontieră Române
25. **OUG nr. 104/2001** privind organizarea și funcționarea Poliției de Frontieră Române *(legea organică a armei)*
26. **OUG nr. 105/2001** privind frontiera de stat a României
27. **HG nr. 445/2002** pentru aprobarea Normelor metodologice de aplicare a OUG nr. 105/2001
28. **Regulamentul (UE) 2016/399** (Codul Frontierelor Schengen), modificat prin **Regulamentul (UE) 2024/1717**, și **Decizia (UE) 2024/210** *(aplicarea integrală Schengen în România)*
29. **OUG nr. 194/2002** (republicată) privind regimul străinilor în România
30. **OUG nr. 102/2005** (republicată) privind libera circulație pe teritoriul României a cetățenilor statelor membre UE, SEE și Confederației Elvețiene
31. **Legea nr. 248/2005** privind regimul liberei circulații a cetățenilor români în străinătate *(inclusiv ieșirea minorilor și documentele de călătorie)*
32. **Legea nr. 122/2006** privind azilul în România *(cereri de protecție internațională formulate la frontieră / PTF)*
33. **Legea nr. 17/1990** privind regimul juridic al apelor maritime interioare, al mării teritoriale, al zonei contigue și al zonei economice exclusive ale României *(atribuții Garda de Coastă)*
34. **Legea nr. 191/2003** privind infracțiunile la regimul transportului naval *(atribuții navale / Dunărea interioară / Marea Neagră)*
35. **Legea nr. 86/2006** — Codul vamal al României *(contrabandă — art. 270–275, cooperare PFR–AVR în PTF și zona de competență)*
36. **OUG nr. 195/2002** (r) + **HG nr. 1.391/2006** *(competență PFR în PTF — art. 100 alin. (1) pct. 1, art. 109 alin. (1))*
37. **Legea nr. 132/2017** (RCA) + **OG nr. 15/2002** (rovinietă) *(verificări rutiere în PTF)*
38. **Legea nr. 61/1991** (r) *(ordine publică în zona de competență)*
39. **Legea nr. 176/2024** privind pescuitul și protecția resursei acvatice vii *(competență PFR în apele de frontieră / Marea Neagră / Dunăre)*
40. **Legea nr. 143/2000** (droguri) + **Legea nr. 295/2004** (arme/muniții) + **Legea nr. 126/1995** (materii explozive) *(constatare infracțiuni transfrontaliere)*
41. **Legea nr. 8/1996** (r) (dreptul de autor) + **Legea nr. 84/1998** (r) (mărci și indicații geografice — bunuri contrafăcute la frontieră)
42. **OUG nr. 97/2005** (r) *(evidența și actele de identitate)* + **Ordinul MAE nr. 1.124/2015** *(lista documentelor de trecere a frontierei acceptate de statul român)*

---

## Pasul 2 & Pasul 3 — Prevederi ierarhice și audit comparativ (Categoria 1 — IGPF)

### A. Acte generale / comune (IGPF)

#### 1. Legea nr. 53/2003 — Codul muncii (r) · Status: `[INCOMPLET]` *(citat în `modules/sectors.js`, `holidays-data.json`, `guides.js`; URL REGES în `check-legal-sources.mjs`; **LIPSĂ** din `mcp-legislatie/acte.json` și Supabase)*
- **Art. 111–112** *(alin. (1))*: definirea timpului de muncă și durata normală (8 ore/zi, 40 ore/săptămână) — *comun tuturor categoriilor; la MAI aplicare supletivă față de OMAI 577/2008*.
- **Art. 114** *(alin. (1)–(4))*: durata maximă legală a timpului de muncă (48 ore/săptămână, inclusiv orele suplimentare, ca medie pe perioada de referință de 4 luni / extinsă până la 6 sau 12 luni în condițiile legii) `[DE VERIFICAT PE JUST.RO]` — *comun tuturor categoriilor*.
- **Art. 115** *(alin. (2))*: durata zilnică de 12 ore urmată de o perioadă de repaus de 24 de ore — *comun tuturor categoriilor în ture 12/24–12/48*.
- **Art. 125–126**: munca de noapte (intervalul 22:00–06:00; spor minim 25% sau reducere program) `[DE VERIFICAT PE JUST.RO]` — *comun tuturor categoriilor*.
- **Art. 135** *(alin. (1)–(2))*: repausul zilnic între două zile de muncă (minim 12 ore; în munca în schimburi, minim 8 ore) `[DE VERIFICAT PE JUST.RO]` — *comun tuturor categoriilor*.
- **Art. 137** *(alin. (1)–(5))*: repausul săptămânal de 48 ore consecutive — *comun tuturor categoriilor*.
- **Art. 139** *(alin. (1)–(3))*: lista zilelor de sărbătoare legală nelucrătoare (inclusiv 6 și 7 ianuarie, Vinerea Mare, Paște, Rusalii, 15 august, 30 noiembrie, 1 decembrie, 25–26 decembrie; 24 și 31 dec. nu sunt libere legale) `[DE VERIFICAT PE JUST.RO]` — *comun tuturor categoriilor*.
- **Art. 278** *(alin. (2))*: caracterul de drept comun al Codului muncii față de raporturile de serviciu reglementate prin legi speciale — *comun cu IGPR, IGJR, IGSU, ANP, Poliția Locală, Bugetar*.

#### 2. Legea-cadru nr. 153/2017 privind salarizarea personalului plătit din fonduri publice · Status: `[INCOMPLET]` *(citat în `modules/sectors.js`, `modules/calc-engine.js`; **LIPSĂ** din `mcp-legislatie/acte.json` și Supabase)*
- **Art. 10** *(alin. (1)–(7))*: structura salariilor de bază și cele 5 gradații de vechime (7,5% / 5% / 5% / 2,5% / 2,5%), cu excepția regulii speciale de la Anexa VI pentru polițiști/militari — *comun cu IGPR, IGJR, IGSU, ANP, Sănătate, Bugetar*.
- **Art. 20** *(alin. (1))*: sporul de 25% pentru munca prestată în timpul nopții (22:00–06:00) `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR, IGJR, IGSU, ANP, Sănătate, Bugetar*.
- **Art. 21 alin. (1)–(4)** reglementează compensarea și plata în regimul general. Alin. (4) prevede dispoziția scrisă, limita de 360 ore anual și acordul reprezentanților prevăzuți acolo peste 180 ore. Pentru 2026 și 2027 verifică derogările de la începutul matricei.
- **Art. 25** *(alin. (1)–(6))*: plafonul de 30% al sporurilor la nivelul ordonatorului de credite `[DE VERIFICAT PE JUST.RO]` — *comun sectorului bugetar*.
- **Anexa nr. VI** *(Cap. I–II, Art. 1–20 și Secțiunile aferente)*: structura salariului lunar al polițistului (salariu de funcție, salariu de grad profesional, gradații, salariu de comandă, sporuri pentru condiții grele/vătămătoare/periculoase, misiune permanentă, normă de hrană, echipament) `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR, IGJR, IGSU, ANP*.

#### 3. Legea nr. 141/2025 (consolidată 19.12.2026) · Status: `[INDEXAT]` *(prezentă în `mcp-legislatie/acte.json` id `l141`, 90 art., `initial.json.gz`; **LIPSĂ** din Supabase)*
- **Art. XVI** *(alin. (1))*: menținerea cuantumului brut al salariilor/soldelor de funcție în anul 2026 — *comun cu IGPR, IGJR, IGSU, ANP, Sănătate, Bugetar*.
- **Art. XVII**: plafonarea sporurilor, indemnizațiilor și compensațiilor în 2026 cel mult la nivelul decembrie 2025 — *comun sectorului bugetar*.
- **Art. XVIII**:
  - **alin. (1)**: regula generală bugetară în 2026 (derogare de la art. 21 alin. (2)–(6) Legea 153/2017: compensare numai cu timp liber în 90 de zile).
  - **alin. (2)**: **excepția expresă pentru polițiști, personal militar și polițiști de penitenciare** — în 2026 se acordă drepturile din decembrie 2025 pentru munca în zilele de repaus săptămânal și sărbători legale (SDSL) și pentru munca suplimentară necompensată în **90 de zile** prestată în activități operative/neprevăzute (inclusiv *„în respectarea regimului frontierei de stat a României”*) — *comun cu IGPR, IGJR, IGSU, ANP*.
  - **alin. (4)–(5)**: aplicarea în 2026 a `art. III alin. (5)–(10)` și `(7¹)` din OUG nr. 115/2023, în limita plafonului din `art. 21 alin. (4)` al Legii 153/2017 — *comun cu IGPR, IGJR, IGSU, ANP*.
  - **alin. (6)**: obligația planificării lunare echilibrate a turelor în SDSL astfel încât o persoană să efectueze **maximum 40% din durata normală a timpului de lucru lunar** în SDSL — *comun cu IGPR, IGJR, IGSU, ANP*.
  - **alin. (7)–(8)**: compensare prioritară cu timp liber; plata numai cu aprobarea ordonatorului ierarhic superior și raport justificativ; proceduri aprobate prin ordin al ordonatorului principal (OMAI 125/2025 prelungit prin OMAI 23/2026) — *comun cu IGPR, IGJR, IGSU, ANP*.
  - **alin. (9)**: neacordarea în 2026 a compensării în bani la încetarea raporturilor de serviciu pentru concediul neefectuat aferent anului 2026 — *comun sectorului bugetar*.
- **Art. XX** *(alin. (1)–(2))*: menținerea în 2026 la nivelul decembrie 2025 a indemnizațiilor, compensației de chirie, normelor și altor drepturi ale polițiștilor/militarilor — *comun cu IGPR, IGJR, IGSU, ANP*.

#### 4. OUG nr. 115/2023 · Status: `[LIPSĂ]` *(neindexat în `mcp-legislatie`, neprezent în Supabase)*
- **Art. III** *(alin. (5)–(10), alin. (7¹))*: condițiile de plată a majorării pentru orele suplimentare prestate în activități operative/neprevăzute, plafonul anual (180h / 360h) și documentarea dispoziției scrise `[DE VERIFICAT PE JUST.RO]` — *aplicabil în 2026 prin trimiterea din Legea 141/2025 art. XVIII alin. (4)–(5); comun cu IGPR, IGJR, IGSU, ANP*.

#### 5. OUG nr. 156/2024 (modificată prin OUG nr. 4/2025) · Status: `[INCOMPLET]` *(citat în `modules/salary.js`; **LIPSĂ** din `mcp-legislatie` și Supabase)*
- **Art. III** *(alin. (2), alin. (4¹)–(4⁶))*: reactivarea plății SDSL și a muncii suplimentare pentru polițiști/militari/ANP și temeiul normativ al procedurii din OMAI nr. 125/2025 `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR, IGJR, IGSU, ANP*.

#### 6. OUG nr. 89/2025 & HG nr. 146/2026 · Status: `[INCOMPLET]` *(citate în `modules/sectors.js`, `modules/salary.js`, `modules/operative-data.js`; **LIPSĂ** din `mcp-legislatie` și Supabase)*
- **HG nr. 146/2026, Art. 1**: stabilirea salariului de bază minim brut garantat în plată la **4.325 lei/lună** de la 1 iulie 2026 *(impact direct asupra punctului-amendă OUG 195/2002 art. 98 alin. (2): 5% × 4.325 = 216,25 lei)* `[DE VERIFICAT PE JUST.RO]` — *comun tuturor categoriilor*.
- **OUG nr. 89/2025**: regimul fiscal al sumei neimpozabile de 200 lei (iulie–decembrie 2026) și măsuri bugetare aferente anului 2026 `[DE VERIFICAT PE JUST.RO]` — *comun tuturor categoriilor*.

#### 7. Legea nr. 227/2015 — Codul fiscal · Status: `[INCOMPLET]` *(citat în `modules/sectors.js`, `calculator-salariu.html`; **LIPSĂ** din `mcp-legislatie` și Supabase)*
- **Art. 76–78** *(alin. (1)–(4))*: venituri din salarii, venituri neimpozabile (norma de hrană, echipament, compensație chirie), determinarea impozitului de 10% și deducerile personale `[DE VERIFICAT PE JUST.RO]` — *comun tuturor categoriilor*.
- **Art. 138 lit. a)** (CAS 25%) și **Art. 156** (CASS 10%) `[DE VERIFICAT PE JUST.RO]` — *comun tuturor categoriilor*.

#### 8. OUG nr. 30/2007 privind organizarea și funcționarea MAI · Status: `[LIPSĂ]`
- **Art. 1–3, Art. 7, Art. 12–16**: subordonarea și atribuțiile structurilor MAI (inclusiv IGPF, IGPR, IGJR, IGSU) `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR, IGJR, IGSU*.

#### 9. Legea nr. 360/2002 privind Statutul polițistului · Status: `[INCOMPLET]` *(citat în `modules/sectors.js`; **LIPSĂ** din `mcp-legislatie` și Supabase)*
- **Art. 1–2**: statutul de funcționar public cu statut special, înarmat — *comun cu IGPR*.
- **Art. 28** *(alin. (1) lit. a)–p))*: drepturile polițistului — salariu, echipament, hrană, **lit. e)** concedii de odihnă, concedii de studii și învoiri plătite, asistență medicală și psihologică `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.
- **Art. 39** *(alin. (1)–(2))*: durata programului de lucru al polițistului (8 ore/zi, 5 zile/săptămână; compensare/plată pentru munca peste program) `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.
- **Art. 41–45**: îndatoriri și interdicții ale polițistului `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.
- **Art. 55–62⁶**: recompense, răspunderea disciplinară, cercetarea prealabilă și sancțiunile disciplinare `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.

#### 10. OMAI nr. 577/2008 privind programul de lucru al polițiștilor · Status: `[LIPSĂ]`
- **Art. 1–3**: definiția timpului de lucru, durata normală de 8 ore/zi / 40 ore/săptămână, program redus în condiții speciale `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.
- **Art. 4–7**. Art. 4 privește situații speciale, iar art. 5 are în vedere și programul redus. Durata unei ture nu se deduce doar din profilul ales în aplicație.
- **Art. 8–12**: evidența orelor lucrate, dispoziția de prestare a muncii suplimentare, compensarea cu timp liber, intervențiile din timpul liber `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.

#### 11. OMAI nr. 4/2015 privind majorarea SDSL în MAI · Status: `[LIPSĂ]`
- **Art. 1** stabilește perioada de referință din 2015. Pentru drepturile din anii ulteriori este necesar să se verifice lanțul actelor de aplicare.

#### 12. OMAI nr. 125/2025 (prelungit în 2026 prin OMAI nr. 23/2026) · Status: `[LIPSĂ]` *(notă: OMAI 23/2026 apare doar într-o notă din textul `l141`)*
- **OMAI 125/2025, Art. 1–6** & **OMAI 23/2026, Art. 1**: procedurile specifice de dispoziție scrisă, evidențiere, raport justificativ, aprobare ierarhică și plată a majorării aferente muncii suplimentare necompensate în 90 de zile — *comun cu IGPR, IGJR, IGSU*.

#### 13. HG nr. 1.578/2002 & OMAI nr. 438/2003 (Concedii polițiști) · Status: `[LIPSĂ]`
- **HG 1578/2002, Art. 1–2**: durata concediului de odihnă anual al polițiștilor în funcție de vechimea în serviciu (**32 de zile calendaristice** până la 10 ani vechime; **38 de zile calendaristice** peste 10 ani vechime) `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.
- **HG 1578/2002, Art. 3–14**: programare, fracționare, rechemare din CO, concediu de odihnă suplimentar (pentru condiții grele/vătămătoare/periculoase), raportare în anul următor `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.
- **HG 1578/2002, Art. 15–26**: concedii de studii, învoiri plătite (căsătorie, naștere, deces etc.), concedii fără plată, bilete de odihnă/recuperare `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.
- **OMAI 438/2003** este menționat în bibliografia MAI de mai sus. Textul nu a fost inclus în arhivă.

#### 14. OUG nr. 158/2005 privind concediile și indemnizațiile medicale · Status: `[INCOMPLET]` *(citat în `index.html`; **LIPSĂ** din `mcp-legislatie` și Supabase)*
- **Art. 1–18, Art. 23–31**: tipuri de concedii medicale (boală obișnuită, accident de muncă, maternitate, îngrijire copil bolnav), stagiu de cotizare și procente de indemnizație `[DE VERIFICAT PE JUST.RO]` — *comun tuturor categoriilor (pentru MAI corelat cu normele speciale de salarizare pe durata incapacității temporare)*.

#### 15. OMAI nr. 140/2016 (Management RU poliție MAI) & HG nr. 725/2015 (Disciplină polițiști) · Status: `[LIPSĂ]`
- **OMAI 140/2016** *(Anexele 1–26)*: recrutare, fișa postului, evaluarea anuală, mutare, delegare, detașare `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.
- **HG 725/2015** *(Art. 1–60)*: procedura cercetării prealabile, consiliul de disciplină, aplicarea și contestarea sancțiunilor disciplinare `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.

#### 16. Legislație SSM — Legea nr. 319/2006 + HG nr. 1.425/2006 + HG nr. 355/2007 + OUG nr. 99/2000 · Status: `[LIPSĂ]`
- **Legea 319/2006**: **Art. 3** *(aplicabilitate și excepții pentru activități specifice de ordine publică/apărare)*, **Art. 6–13** *(obligațiile angajatorului/unității, echipament individual de protecție, instruire)*, **Art. 22–23** *(obligațiile lucrătorilor)*, **Art. 26–32** *(comunicarea și cercetarea accidentelor de muncă)* `[DE VERIFICAT PE JUST.RO]` — *comun tuturor categoriilor*.
- **HG 1425/2006** *(Cap. V instruire SSM, Cap. VII cercetarea evenimentelor)*, **HG 355/2007** *(control medical periodic și la munca de noapte)*, **OUG 99/2000** *(măsuri la temperaturi extreme >37°C / <-20°C pentru patrule/posturi exterioare)* `[DE VERIFICAT PE JUST.RO]` — *comun tuturor categoriilor*.

#### 17. Protecția datelor — Regulamentul (UE) 2016/679 (GDPR) + Legea nr. 190/2018 + Legea nr. 363/2018 · Status: `[INCOMPLET]` *(Legea 363/2018 citată în `operative-guides.js`; toate **LIPSĂ** din `mcp-legislatie` și Supabase)*
- **GDPR (Reg. UE 2016/679)** *(Art. 5 principii, Art. 6 temei legal, Art. 9 date speciale, Art. 32 securitate)* & **Legea 190/2018** *(Art. 4 CNP, Art. 5 monitorizare la locul de muncă)* `[DE VERIFICAT PE JUST.RO]` — *comun tuturor categoriilor*.
- **Legea nr. 363/2018** *(Art. 1–2 domeniu de aplicare autorități competente, Art. 5 principii, Art. 10–19 drepturile persoanei vizate, Art. 25–35 securitate, jurnalizare interogări eDAC/SIS/BodyCam)* `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR, IGJR, ANP*.

#### 18. OG nr. 2/2001 privind regimul juridic al contravențiilor · Status: `[INDEXAT]` *(prezentă în `mcp-legislatie/acte.json` id `og2`, 53 art., consolidată 2026-03-27; **LIPSĂ** din Supabase)*
- **Art. 8** *(alin. (1)–(2) lit. a)–d))*: caracterul administrativ și plafoanele generale ale amenzii (25 lei minim; 100.000 lei prin lege/ordonanță).
- **Art. 10** *(alin. (1)–(2))*: concursul de contravenții și cumulul sancțiunilor.
- **Art. 11** *(alin. (1)–(5))*: cauzele care înlătură caracterul contravențional și regimul minorilor (sub 14 ani nu răspunde; 14–18 ani limitele amenzii se reduc la jumătate).
- **Art. 15** *(alin. (1)–(2))*: calitatea de agent constatator și constatarea prin proces-verbal.
- **Art. 16** *(alin. (1)–(7))*: conținutul obligatoriu al procesului-verbal (inclusiv consemnarea obiecțiunilor contravenientului).
- **Art. 17**: cazurile de **nulitate absolută** (lipsa numelui/prenumelui agentului constatator, numelui/prenumelui/CNP contravenientului PF sau denumirii/sediului PJ, faptei săvârșite, datei comiterii sau semnăturii agentului constatator).
- **Art. 19** *(alin. (1)–(4))*: semnarea pe fiecare pagină, refuzul/lipsa contravenientului și atestarea prin martor asistent (ne-agent constatator).
- **Art. 25** *(alin. (1), (1¹), (1²))*: înmânarea/comunicarea copiei PV (inclusiv termenul de comunicare).
- **Art. 27** *(alin. (1))*: comunicarea prin poștă cu aviz de primire sau prin afișare cu PV de afișare și martor.
- **Art. 28** *(alin. (1))*: plata a **jumătate din minimul amenzii** în termen de cel mult **15 zile** de la înmânare/comunicare.
- **Art. 31–32**: plângerea contravențională în termen de 15 zile și competența alternativă a judecătoriei — *comun cu IGPR, IGJR, IGSU, ANP, Poliția Locală*.

#### 19. Legea nr. 286/2009 — Codul penal · Status: `[INDEXAT]` *(prezentă în `mcp-legislatie/acte.json` id `cp`, 459 art., consolidată 2026-10-18; **LIPSĂ** din Supabase)*
- **Art. 257** *(alin. (1)–(4))*: ultrajul (variantă agravată alin. (4) pentru polițist/jandarm — limite majorate cu jumătate) — *comun cu IGPR, IGJR, IGSU, ANP*.
- **Art. 262** *(alin. (1)–(4))*: trecerea frauduloasă a frontierei de stat (6 luni–3 ani sau amendă; variante agravate; nepedepsirea victimei traficului de persoane) — *specific PFR / comun IGPR*.
- **Art. 263–264**: traficul de migranți și facilitarea șederii ilegale în România `[DE VERIFICAT PE JUST.RO]` — *specific PFR / comun IGPR*.
- **Art. 320–323, 326–327**: falsul material, uzul de fals, falsul în declarații, falsul privind identitatea (documente de călătorie falsificate) — *comun cu IGPR, IGJR*.
- **Art. 334–338**: infracțiuni contra siguranței circulației pe drumurile publice (vehicul neînmatriculat, fără permis, alcool/substanțe psihoactive, refuz mostre biologice, părăsirea locului accidentului) — *comun cu IGPR*.
- **Art. 342, 371–372**: nerespectarea regimului armelor și munițiilor, tulburarea ordinii publice, portul/folosirea fără drept de obiecte periculoase — *comun cu IGPR, IGJR*.

#### 20. Legea nr. 135/2010 — Codul de procedură penală · Status: `[LIPSĂ]` *(citat doar în `operative-guides.js` și tipizatul `tpl-anexa-flagrant`; **LIPSĂ** din `mcp-legislatie` și Supabase)*
- **Art. 55–57**: organele de cercetare penală ale poliției judiciare (inclusiv polițiștii de frontieră cu aviz de poliție judiciară) `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.
- **Art. 61** *(alin. (1)–(5))*: actele încheiate de unele organe de constatare (proces-verbal de constatare a săvârșirii unei infracțiuni, ridicarea corpurilor delicte, înaintarea către organul de urmărire penală) `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR, IGJR, IGSU, ANP*.
- **Art. 293** *(alin. (1)–(4))*: infracțiunea flagrantă (definiție, constatare, prinderea făptuitorului, predarea către organul de urmărire penală) `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR, IGJR*.
- **Art. 165–168**: percheziția corporală și a vehiculului `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.

#### 21. Legea nr. 17/1996 (Cap. III — Uzul de armă) & Legea nr. 76/2023 + OMAI nr. 58/2024 (SINS/SIS/eDAC) · Status: `[LIPSĂ]` *(Legea 17/1996 citată sumar în `operative-guides.js`; toate **LIPSĂ** din `mcp-legislatie` și Supabase)*
- **Legea 17/1996, Art. 46–52**: definiția uzului de armă, cazurile de uz de armă, somația legală, interdicții (copii, femei vizibil gravide, bătrâni), obligația de acordare a primului ajutor și raportare `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR, IGJR, ANP*.
- **Legea 76/2023** & **OMAI 58/2024**: consultarea SINS/SIS prin eDAC, proceduri pe tipuri de semnalări (art. 26 arestare, art. 32 persoane dispărute, art. 36 controale discrete, art. 38 bunuri/vehicule/documente căutate), formularele G/H și interdicția divulgării controlului discret `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR, IGJR*.

---

### B. Acte specifice Poliției de Frontieră Române (IGPF)

#### 22. OUG nr. 104/2001 privind organizarea și funcționarea Poliției de Frontieră Române · Status: `[INCOMPLET]` *(citată în `operative-data.js`, `operative-guides.js`, `operative-laws.js`; **LIPSĂ** din `mcp-legislatie/acte.json` și Supabase)*
- **Art. 1–2**: definiția IGPF ca instituție specializată din MAI; atribuții generale (supraveghere/control trecere frontieră, combaterea migrației ilegale și criminalității transfrontaliere, regimul pașapoartelor și străinilor, Dunărea interioară, zona contiguă și zona economică exclusivă).
- **Art. 21** *(lit. a)–z))*: atribuțiile concrete ale Poliției de Frontieră Române `[DE VERIFICAT PE JUST.RO]`.
- **Art. 27–32⁷**: drepturile și obligațiile polițistului de frontieră în exercitarea atribuțiilor — legitimare, control corporal/bagaje/mijloace de transport, oprire vehicule și nave, conducere la sediu, folosirea mijloacelor din dotare și uzul de armă `[DE VERIFICAT PE JUST.RO]`.
- **Art. 37–40**: personalul PFR (polițiști de frontieră supuși Legii 360/2002 și personal contractual) `[DE VERIFICAT PE JUST.RO]`.

#### 23. OUG nr. 105/2001 privind frontiera de stat a României · Status: `[INDEXAT]` *(prezentă în `mcp-legislatie/acte.json` id `oug105`, 83 art., consolidată 2024-12-26; **LIPSĂ** din Supabase; în `operative-data.js` sunt acoperite doar 3 fișe din art. 75–76)*
- **Art. 1** *(lit. a)–o))*: definiții (frontiera de stat, zona de frontieră, fâșia de protecție, PTF).
- **Art. 4** *(alin. (1)–(3))*: constituirea zonei de frontieră (adâncime 30 km față de frontieră și țărmul Mării Negre; aeroporturi/porturi internaționale).
- **Art. 43–45**: reguli privind activitățile în zona de frontieră și în fâșia de protecție (pășunat, pescuit, vânătoare, exploatări, acces cu aprobarea șefului formațiunii locale).
- **Art. 46** *(alin. (1) lit. a)–f))*: interdicții în apropierea frontierei de stat (tragere cu arma peste frontieră, deteriorarea semnelor/instalațiilor de frontieră etc.).
- **Art. 75** *(lit. a)–m))*: enumerarea contravențiilor la regimul frontierei de stat (ex. **lit. a)** tragere cu arma peste frontieră; **lit. d)** refuz legitimare; **lit. f)** acces în fâșia de protecție fără documente și fără aprobare / pescuit fără aviz).
- **Art. 76** *(alin. (1) lit. a)–e))*: sancțiunile contravenționale corespunzătoare (ex. **lit. a)** 500–5.000 lei; **lit. d)** 300–1.500 lei; **lit. e)** 100–1.000 lei).
- **Art. 77** *(alin. (1)–(2))*: competența de constatare (personalul PFR, al Poliției Române sau împuterniciții APL).

#### 24. HG nr. 445/2002 — Norme metodologice de aplicare a OUG nr. 105/2001 · Status: `[LIPSĂ]`
- **Cap. I–VI**: marcarea/întreținerea frontierei, procedurile de control în PTF, avizele de activitate în zona de frontieră și fâșia de protecție `[DE VERIFICAT PE JUST.RO]`.

#### 25. Regulamentul (UE) 2016/399 (Codul Frontierelor Schengen, modif. prin Reg. UE 2024/1717) & Decizia (UE) 2024/210 · Status: `[LIPSĂ]`
- **Art. 6–8**: condiții de intrare pentru resortisanți țări terțe, verificări minime vs verificări amănunțite în bazele de date SIS/eDAC `[DE VERIFICAT PE EUR-LEX]`.
- **Art. 14 & Anexa V**: refuzul intrării (formular standardizat) `[DE VERIFICAT PE EUR-LEX]`.
- **Art. 22–25**: absența controlului la frontierele interne și reintroducerea temporară a controalelor (corelat cu aplicarea integrală Schengen din 2024–2025) `[DE VERIFICAT PE EUR-LEX]`.

#### 26. OUG nr. 194/2002 (r) privind regimul străinilor în România · Status: `[INDEXAT]` *(prezentă în `mcp-legislatie/acte.json` id `oug194`, 188 art., consolidată 2026-04-27; **LIPSĂ** din Supabase)*
- **Art. 6** *(alin. (1) lit. a)–h))*: condițiile de intrare a străinilor pe teritoriul României.
- **Art. 8–9**: nepermiterea intrării în România și obligațiile transportatorilor.
- **Art. 11** *(alin. (1)–(4))*: reguli generale privind dreptul de ședere (90 zile în orice perioadă de 180 zile etc.).
- **Art. 134** *(pct. 1–14)*: lista contravențiilor (ex. **pct. 1** obligații transportatori; **pct. 2** ședere peste termenul legal).
- **Art. 135** *(alin. (1) lit. a)–f))*: sancțiunile contravenționale (ex. **lit. e) pct. (i)–(iii)** ședere ilegală 1–30 zile: 400–700 lei; 31–60 zile: 600–1.000 lei; >60 zile: 800–1.200 lei).
- **Art. 136**: competența de constatare (lucrători anume desemnați din MAI / IGI / PFR).

#### 27. OUG nr. 102/2005 (r) privind libera circulație a cetățenilor UE/SEE/Elveția · Status: `[INDEXAT]` *(prezentă în `mcp-legislatie/acte.json` id `oug102`, 53 art., consolidată 2024-03-08; **LIPSĂ** din Supabase; lipsesc fișe operative în `operative-data.js`)*
- **Art. 1, Art. 3**: obiectul și egalitatea de tratament.
- **Art. 5–6**: intrarea prin PTF pe baza CI/pașaport și situațiile limitative de nepermitere a intrării de către organele PFR.
- **Art. 12–16**: dreptul de rezidență >3 luni și înregistrarea.
- **Art. 27, Art. 37**: restrângerea liberei circulații și îndepărtarea pentru motive de ordine publică/securitate/sănătate publică *(notă: art. 35–36 sunt abrogate din 01.02.2014)*.
- **Art. 38** *(alin. (1))*: contravenții privind obligațiile de evidență și rezidență.

#### 28. Legea nr. 248/2005 privind libera circulație a cetățenilor români în străinătate · Status: `[INDEXAT]` *(prezentă în `mcp-legislatie/acte.json` id `l248`, 61 art., consolidată 2025-03-15; **LIPSĂ** din Supabase)*
- **Art. 2** *(alin. (1)–(3))*: garantarea dreptului la liberă circulație și documentele de călătorie valabile.
- **Art. 30** *(alin. (1) lit. a)–d), alin. (1¹), alin. (7))*: condițiile de ieșire din România ale cetățenilor români minori (însoțitor, acord notarial părinți, verificarea electronică a cazierului judiciar al însoțitorului de către PFR).
- **Art. 46** *(lit. a)–g))*: contravențiile la regimul pașapoartelor și documentelor de călătorie.

#### 29. Legea nr. 122/2006 privind azilul în România · Status: `[LIPSĂ]`
- **Art. 35–38, Art. 82–87**: primirea cererii de azil de către structurile PFR la frontieră, principiul nereturnării (`non-refoulement`), procedura la frontieră și predarea către IGI `[DE VERIFICAT PE JUST.RO]`.

#### 30. Legea nr. 17/1990 (ape maritime) & Legea nr. 191/2003 (infracțiuni transport naval) · Status: `[LIPSĂ]`
- **Legea 17/1990**: regimul apelor maritime interioare, mării teritoriale, zonei contigue, zonei economice exclusive, oprirea/controlul/urmărirea navelor de către Garda de Coastă, contravenții și infracțiuni maritime `[DE VERIFICAT PE JUST.RO]`.
- **Legea 191/2003**: infracțiunile la regimul transportului naval (conducere navă fără brevet, sub influența alcoolului, părăsirea postului/navei, periclitarea navigației) `[DE VERIFICAT PE JUST.RO]`.

#### 31. Legea nr. 86/2006 — Codul vamal al României · Status: `[LIPSĂ]`
- **Art. 270–275**: infracțiunea de contrabandă și contrabandă calificată (țigarete, bunuri accizabile, arme, bunuri interzise), folosirea de acte nereale/falsificate la autoritatea vamală `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR*.

#### 32. Acte operative secundare cu competență partajată PFR · Status: mixt
- **OUG nr. 195/2002 (r)** (`[INDEXAT]`, `oug195`, 165 art., 2026-12-20) + **HG nr. 1.391/2006 & Regulament** (`[INDEXAT]`, `hg1391`/`reg1391`): **Art. 100 alin. (1) pct. 1** (nerespectarea semnalelor polițiștilor de frontieră în PTF) și **Art. 109 alin. (1)** (competența PFR în PTF).
- **Legea nr. 132/2017** (`[INDEXAT]`, `l132`, 47 art., 2025-12-13) — **Art. 3, Art. 37 alin. (9)** (verificare RCA în PTF).
- **OG nr. 15/2002** (`[INDEXAT]`, `og15`, 23 art., 2025-09-08) — **Art. 8–9** (verificare rovinietă în PTF de către PFR).
- **Legea nr. 61/1991 (r)** (`[INDEXAT]`, `l61`, 13 art., 2026-06-13) — **Art. 2, Art. 3, Art. 5, Art. 6¹** (ordine publică în zona de competență).
- **Legea nr. 176/2024** (`[INCOMPLET]`, `l176`, 61 art., `consolidare: null`) — **Art. 51–60** (contravenții și infracțiuni piscicole în apele de frontieră/Dunăre/Marea Neagră).
- **Legea nr. 143/2000 (r)** (`[INDEXAT]`, `l143`, 28 art., 2025-03-29) — **Art. 2–4** (trafic/introducere în țară droguri).
- **Legea nr. 295/2004 (r)** (`[INDEXAT]`, `l295`, 141 art., 2026-03-27) & **Legea nr. 126/1995 (r)** (`[INDEXAT]`, `l126`, 45 art., 2026-03-27) — constatare arme/muniții/explozivi la frontieră.
- **Legea nr. 8/1996 (r)** (`[INCOMPLET]`, `l8`, 242 art., consolidare veche 2022-05-01) & **Legea nr. 84/1998 (r)** (`[LIPSĂ]`) — mărfuri contrafăcute / proprietate intelectuală.
- **OUG nr. 97/2005 (r)** (`[INDEXAT]`, `oug97`, 63 art., 2026-12-19) — verificarea actelor de identitate.
- **Ordinul MAE nr. 1.124/2015** (`[LIPSĂ]`) — lista documentelor de trecere a frontierei acceptate de statul român `[DE VERIFICAT PE JUST.RO]`.

---

# CATEGORIA 2 — POLIȚIA ROMÂNĂ (IGPR / MAI)

*(Include structurile operative de Ordine Publică, Poliție Rutieră, Investigații Criminale / Poliție Judiciară, Arme-Explozivi-Substanțe Periculoase, Silvic/Mediu, Protecția Animalelor, Poliție Transporturi)*

## Pasul 1 — Universul complet al actelor normative (Categoria 2)

### 2.A. Acte generale / comune aplicabile IGPR
Toate cele **24 de acte generale/comune** ale personalului de poliție MAI din Categoria 1 (pct. 1–24):
- Muncă, ture, salarizare, concedii, statut, disciplină, SSM, protecția datelor: `Legea 53/2003`, `Legea-cadru 153/2017` (Anexa VI), `Legea 141/2025`, `OUG 115/2023`, `OUG 156/2024` + `OUG 4/2025`, `OUG 89/2025` + `HG 146/2026`, `Legea 227/2015`, `OUG 30/2007`, `Legea 360/2002`, `OMAI 577/2008`, `OMAI 4/2015`, `OMAI 125/2025` + `OMAI 23/2026`, `HG 1578/2002`, `OMAI 438/2003`, `OUG 158/2005`, `OMAI 140/2016`, `HG 725/2015`, `Legea 319/2006` + `HG 1425/2006` + `HG 355/2007` + `OUG 99/2000`, `GDPR` + `Legea 190/2018` + `Legea 363/2018`.
- Cadru contravențional, penal, procedural și uz de armă: `OG 2/2001`, `Legea 286/2009` (Codul penal), `Legea 135/2010` (Codul de procedură penală), `Legea 17/1996` (Cap. III), `Legea 76/2023` + `OMAI 58/2024` (SINS/SIS).

### 2.B. Acte specifice Poliției Române (organizare, ordine publică, rutieră, arme, silvic, special)
25. **Legea nr. 218/2002** (republicată) privind organizarea și funcționarea Poliției Române *(legea organică)*
26. **Legea nr. 364/2004** (republicată) privind organizarea și funcționarea poliției judiciare
27. **OMAI nr. 60/2010** privind organizarea și executarea activităților de menținere a ordinii și siguranței publice
28. **Legea nr. 61/1991** (republicată) pentru sancționarea faptelor de încălcare a unor norme de conviețuire socială, a ordinii și liniștii publice
29. **Legea nr. 60/1991** (republicată) privind organizarea și desfășurarea adunărilor publice
30. **Legea nr. 4/2008** privind prevenirea și combaterea violenței cu ocazia competițiilor și a jocurilor sportive
31. **Legea nr. 217/2003** (republicată) pentru prevenirea și combaterea violenței domestice + **Legea nr. 26/2024** privind ordinul de protecție *(extins în afara familiei)* + **OMAI/OMMJS nr. 146/2578/2018** *(gestionarea cazurilor de violență domestică și Formularul de evaluare a riscului)* + **Legea nr. 146/2021** *(monitorizare electronică SIME)*
32. **OUG nr. 195/2002** (republicată) privind circulația pe drumurile publice *(Codul rutier)*
33. **HG nr. 1.391/2006** + **Regulamentul de aplicare a OUG nr. 195/2002**
34. **OMAI nr. 125/2018** pentru stabilirea modelului de proces-verbal de constatare a contravenției rutiere *(Anexa 1 — constatare directă/mijloace tehnice; Anexa 2 — exclusiv mijloace tehnice)*
35. **Legea nr. 132/2017** (RCA) + **OG nr. 15/2002** (rovinietă) + **HG nr. 1.175/2007** & **Normele ADR** *(transport mărfuri periculoase)* + **OG nr. 27/2011** *(transporturi rutiere)* + **Legea nr. 38/2003** *(transport în regim de taxi/închiriere)*
36. **Legea nr. 295/2004** (republicată) privind regimul armelor și al munițiilor + **HG nr. 11/2018** *(Norme metodologice)*
37. **Legea nr. 126/1995** (republicată) privind regimul materiilor explozive *(articole pirotehnice)*
38. **Legea nr. 143/2000** (republicată) privind prevenirea și combaterea traficului și consumului ilicit de droguri + **Legea nr. 194/2011** *(operațiuni cu produse susceptibile de a avea efecte psihoactive)*
39. **Legea nr. 333/2003** (republicată) privind paza obiectivelor, bunurilor, valorilor și protecția persoanelor + **HG nr. 301/2012** *(Norme metodologice)*
40. **Legea nr. 331/2024** — Codul silvic + **Legea nr. 171/2010** privind stabilirea și sancționarea contravențiilor silvice + **HG nr. 497/2020** *(Norme SUMAL 2.0)*
41. **Legea nr. 176/2024** (pescuit) + **Legea nr. 407/2006** (vânătoare)
42. **OUG nr. 92/2021** (regimul deșeurilor) + **HG nr. 1.061/2008** (transport deșeuri) + **OUG nr. 195/2005** (protecția mediului)
43. **Legea nr. 205/2004** (republicată) privind protecția animalelor *(atribuții Poliția Animalelor — ordin de plasare în adăpost)* + **OUG nr. 55/2002** (câini periculoși/agresivi) + **OUG nr. 155/2001** (câini fără stăpân)
44. **OUG nr. 34/2008** *(SNUAU 112 — apelare abuzivă și alertare falsă)*
45. **OUG nr. 97/2005** (r) *(evidența persoanelor și actele de identitate)* + **Legea nr. 349/2002** *(fumatul în spații publice)* + **Legea nr. 50/1991** (r) *(construcții — infracțiuni art. 24 și contravenții)*
46. **Legea nr. 21/2020** — Codul aerian *(drone)* + **Legea nr. 8/1996** (r) *(drepturi de autor)* + **Legea nr. 487/2002** *(sănătatea mintală — sprijin internare nevoluntară)* + **Legea nr. 54/2012** *(activități de picnic)*

---

## Pasul 2 & Pasul 3 — Prevederi ierarhice și audit comparativ (Categoria 2 — IGPR)

### A. Acte generale / comune (IGPR)
*(Aceleași prevederi ierarhice ca la Categoria 1 — Secțiunea A, pct. 1–21 — aplicabile identic funcționarilor publici cu statut special din IGPR; se evidențiază mai jos specificitățile pentru IGPR):*
- **Legea nr. 53/2003** (`[INCOMPLET]`): Art. 111–112, 114, 115, 125–126, 135, 137, 139, 278 alin. (2) — *comun cu IGPF*.
- **Legea-cadru nr. 153/2017** (`[INCOMPLET]`): Art. 10, 20, 21, 25, Anexa VI — *comun cu IGPF, IGJR, IGSU, ANP*.
- **Legea nr. 141/2025** (`[INDEXAT]`, `l141`): Art. XVI, XVII, **Art. XVIII alin. (2), (4)–(9)** (excepția 2026 plată SDSL + ore suplimentare necompensate în 90 zile în ordinea și siguranța publică; plafon SDSL max. 40% din norma lunară), Art. XX — *comun cu IGPF, IGJR, IGSU, ANP*.
- **OUG 115/2023** (`[LIPSĂ]`), **OUG 156/2024 + OUG 4/2025** (`[INCOMPLET]`), **OUG 89/2025 + HG 146/2026** (`[INCOMPLET]`), **Legea 227/2015** (`[INCOMPLET]`), **OUG 30/2007** (`[LIPSĂ]`), **Legea 360/2002** (`[INCOMPLET]`), **OMAI 577/2008** (`[LIPSĂ]` — inclus program 3×8h, 12/24–12/48, 24/48), **OMAI 4/2015** (`[LIPSĂ]`), **OMAI 125/2025 + OMAI 23/2026** (`[LIPSĂ]`), **HG 1578/2002 + OMAI 438/2003** (`[LIPSĂ]`), **OUG 158/2005** (`[INCOMPLET]`), **OMAI 140/2016** (`[LIPSĂ]`), **HG 725/2015** (`[LIPSĂ]`), **Legea 319/2006 + HG 1425/2006 + HG 355/2007 + OUG 99/2000** (`[LIPSĂ]`), **GDPR + Legea 190/2018 + Legea 363/2018** (`[INCOMPLET]`), **OG 2/2001** (`[INDEXAT]`, `og2`), **Codul penal** (`[INDEXAT]`, `cp`), **Codul de procedură penală** (`[LIPSĂ]`), **Legea 17/1996** (`[LIPSĂ]`), **Legea 76/2023 + OMAI 58/2024** (`[LIPSĂ]`).

### B. Acte specifice Poliției Române (IGPR)

#### 25. Legea nr. 218/2002 (r) privind organizarea și funcționarea Poliției Române · Status: `[INCOMPLET]` *(citată în `operative-data.js`, `operative-guides.js`, `operative-laws.js`; **LIPSĂ** din `mcp-legislatie/acte.json` și Supabase)*
- **Art. 1–3**: misiunea Poliției Române (apărarea drepturilor/libertăților, proprietății, prevenirea/descoperirea infracțiunilor, ordinea și liniștea publică).
- **Art. 26** *(alin. (1) pct. 1–30)*: atribuțiile principale ale Poliției Române `[DE VERIFICAT PE JUST.RO]`.
- **Art. 31** *(alin. (1) lit. a)–m))*: drepturile și obligațiile polițistului (legitimare și stabilirea identității, conducere la sediul poliției, oprirea vehiculelor, control corporal/bagaje/vehicul, intrarea în locuință în cazuri de pericol iminent) `[DE VERIFICAT PE JUST.RO]`.
- **Art. 32–36**: condițiile detaliate pentru legitimare, control corporal/al bagajelor/vehiculului, conducerea la sediul poliției (durată maximă 8h / 12h în cazuri temeinic justificate) și informarea persoanei `[DE VERIFICAT PE JUST.RO]`.
- **Art. 37–39**: utilizarea forței fizice și a mijloacelor din dotare (baston, spray iritant-lacrimogen, cătușe, dispozitive cu electroșocuri, câini de serviciu, arme de foc), proporționalitate, somație și acordarea primului ajutor `[DE VERIFICAT PE JUST.RO]`.
- **Art. 41–44**: protecția polițistului și regimul înregistrărilor audio-video (BodyCam) `[DE VERIFICAT PE JUST.RO]`.

#### 26. Legea nr. 364/2004 (r) privind poliția judiciară & OMAI nr. 60/2010 (ordine publică) · Status: `[LIPSĂ]`
- **Legea 364/2004, Art. 1–10**: organizarea poliției judiciare, dobândirea/retragerea avizului procurorului general, subordonarea funcțională față de procuror `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPF (pentru structurile cu aviz PJ)*.
- **OMAI 60/2010**: organizarea dispozitivelor de patrulare, intervenție la 112, cooperarea IGPR–IGJR–Poliția Locală `[DE VERIFICAT PE JUST.RO]` — *comun cu IGJR și Poliția Locală*.

#### 27. Legea nr. 61/1991 (r) privind ordinea și liniștea publică · Status: `[INDEXAT]` *(prezentă în `mcp-legislatie/acte.json` id `l61`, 13 art., consolidată 2026-06-13; **LIPSĂ** din Supabase; în `operative-data.js`/`operative-laws.js` sunt acoperite doar 6 fișe din cele ~35 de puncte ale art. 2)*
- **Art. 2** *(pct. 1–36)*: catalogul contravențiilor de ordine publică (ex. **pct. 1** fapte/gesturi obscene, injurii, amenințări; **pct. 23** consum alcool în locuri publice neautorizate; **pct. 25** tulburarea liniștii prin zgomote; **pct. 26** tulburarea liniștii locatarilor 22:00–08:00 și 13:00–14:00; **pct. 27** organizarea de petreceri private cu caracter zgomotos; **pct. 31** refuzul furnizării datelor de identificare / prezentării la sediu).
- **Art. 3** *(alin. (1) lit. a)–f))*: sancțiunile contravenționale pe grupe de puncte (100–500 lei; 200–1.000 lei; 500–1.500 lei; 1.000–2.000 lei la `lit. c¹` pentru pct. 26 — actualizat 2026).
- **Art. 5** *(lit. a)–b))*: agravanta de **repetare în 72 de ore** pentru art. 2 pct. 1 și 25–27 (1.000–3.000 lei sau 50–100h muncă în folosul comunității la lit. a; 4.000–6.000 lei la lit. b).
- **Art. 6**: competența de constatare (polițiști, jandarmi, primar/împuterniciți, poliție de frontieră în zona de competență).
- **Art. 6¹**: derogare plată ½ în 15 zile (cu excepția expresă pentru pct. 6) — *comun cu IGJR, IGPF, Poliția Locală*.

#### 28. Legea nr. 60/1991 (r) privind adunările publice · Status: `[INCOMPLET]` *(citată în `operative-guides.js`; **LIPSĂ** din `mcp-legislatie/acte.json` și Supabase)*
- **Art. 1–10**: declararea prealabilă (cu cel puțin 3 zile înainte la primărie), adunările scutite (art. 3), locurile interzise (art. 5) `[DE VERIFICAT PE JUST.RO]` — *comun cu IGJR*.
- **Art. 12–13**: obligațiile organizatorilor și ale participanților `[DE VERIFICAT PE JUST.RO]` — *comun cu IGJR*.
- **Art. 19–22**: intervenția în forță, aprobarea prefectului, avertizarea și cele două somații legale `[DE VERIFICAT PE JUST.RO]` — *comun cu IGJR*.
- **Art. 26** *(alin. (1) lit. a)–i))*, **Art. 27–29**: contravenții (1.000–10.000 lei / 500–5.000 lei), competență constatare (polițiști, jandarmi, primari) și infracțiunea de opunere cu violență (art. 28) `[DE VERIFICAT PE JUST.RO]` — *comun cu IGJR*.

#### 29. Legea nr. 4/2008 privind violența la competițiile sportive · Status: `[INDEXAT]` *(prezentă în `mcp-legislatie/acte.json` id `l4`, 65 art., consolidată 2026-07-23; **LIPSĂ** din Supabase)*
- **Art. 1, Art. 10, Art. 10¹**: definiții, obligațiile organizatorului de jocuri sportive și regimul spectacolelor pirotehnice organizate.
- **Art. 20** *(lit. a)–z))*: interdicțiile spectatorilor (acces fără bilet, stare vădită de ebrietate `lit. c`, băuturi alcoolice `lit. d`, obiecte/pirotehnice, tulburare ordine).
- **Art. 22** *(lit. a)–f))*: sancțiunile contravenționale aplicabile spectatorilor și oficialilor (inclusiv interzicerea accesului la competiții sportive).
- **Art. 26–27**: contravenții aplicabile organizatorului și firmelor de pază/personalului de ordine — *comun cu IGJR*.

#### 30. Legea nr. 217/2003 (r) + Legea nr. 26/2024 + Legea nr. 146/2021 + Ordin comun 146/2578/2018 (Violență domestică & Ordin de protecție) · Status: `[INCOMPLET]` *(`l217` este `[INDEXAT]` în `mcp-legislatie`, 62 art., 2026-03-28; **Legea 26/2024**, **Legea 146/2021** și **Ordinul 146/2578/2018** sunt `[LIPSĂ]`)*
- **Legea 217/2003, Art. 31–34**: emiterea Ordinului de Protecție Provizoriu (OPP — 5 zile) de către polițist pe baza Formularului de evaluare a riscului, executarea imediată fără somație și înaintarea spre confirmare parchetului.
- **Legea 217/2003, Art. 38 & Art. 47** *(alin. (1)–(3))*: ordinul de protecție judecătoresc și infracțiunea de încălcare a ordinului / OPP.
- **Legea nr. 26/2024** *(Art. 1–18)*: ordinul de protecție provizoriu și ordinul de protecție extinse la orice acte de violență între persoane care nu sunt membri de familie; infracțiunea de încălcare (art. 18) `[DE VERIFICAT PE JUST.RO]`.
- **Legea nr. 146/2021**: Sistemul Informatic de Monitorizare Electronică (brățara electronică SIME) `[DE VERIFICAT PE JUST.RO]`.

#### 31. OUG nr. 195/2002 (r) + HG nr. 1.391/2006 (Regulament) + OMAI nr. 125/2018 (Codul rutier) · Status: `[INCOMPLET]` *(`oug195`, `hg1391`, `reg1391` sunt `[INDEXAT]` în `mcp-legislatie`, 2026-12-20 / 2024-07-19; **OMAI 125/2018** este `[LIPSĂ]`; în `operative-data.js` sunt 27 fișe din sute de fapte ale art. 99–105)*
- **OUG 195/2002**:
  - **Art. 10** *(alin. (1))* & **Art. 11** *(alin. (4⁵))*: circulația vehiculelor cu ITP expirat / înmatriculare suspendată.
  - **Art. 36** *(alin. (1), (3))*: purtarea centurii de siguranță și interdicția folosirii telefonului mobil în mers.
  - **Art. 57, Art. 72**: reguli de prioritate și obligațiile pietonilor.
  - **Art. 95** *(alin. (1)–(2))* & **Art. 98** *(alin. (1)–(4))*: clasele I–V de sancțiuni și punctul-amendă (5% din salariul minim brut = 216,25 lei din 01.07.2026).
  - **Art. 99** (Clasa I: 2–3 pct.), **Art. 100** (Clasa II: 4–5 pct. + suspendare 30 zile `alin. (3)`), **Art. 101** (Clasa III: 6–8 pct. + suspendare 60 zile `alin. (3)`), **Art. 102** (Clasa IV: 9–20 pct. + suspendare 90 zile `alin. (3)` / 120 zile `alin. (4)`), **Art. 105** (Clasa V: 21–100 pct. — exclusiv PJ).
  - **Art. 104** *(alin. (1) lit. a)–c))*: reducerea cu 1/3 a perioadei de suspendare a permisului (inclusiv condițiile privind plata amenzilor rutiere restante).
  - **Art. 108** *(alin. (1) lit. a)–d))*: punctele de penalizare (2, 3, 4, 6 puncte).
  - **Art. 109** *(alin. (1)–(9))*: competența de constatare (polițist rutier, polițist local limitat, polițist de frontieră în PTF) și constatarea prin mijloace tehnice certificate.
  - **Art. 111–113**: reținerea permisului de conducere / dovezii înlocuitoare, eliberarea dovezii (cu sau fără drept de circulație 15 zile), restituirea permisului.
- **Regulamentul aprobat prin HG 1.391/2006** (`reg1391`, 237 art.): Art. 52 (semafor), Art. 120 (depășire interzisă), Art. 121 (regim viteză), Art. 135 (acordare prioritate), Art. 142–143 (oprire/staționare interzisă), Art. 180–220 (sancțiuni și rețineri documente).
- **OMAI nr. 125/2018** (`[LIPSĂ]`): **Anexa 1** (PV constatare directă / cu mijloace tehnice) și **Anexa 2** (PV constatare exclusiv cu mijloace tehnice) `[DE VERIFICAT PE JUST.RO]`.

#### 32. Acte conexe transport / rutier (IGPR) · Status: mixt
- **Legea nr. 132/2017** (`[INDEXAT]`, `l132`, 47 art.) — **Art. 3, Art. 37 alin. (9)** (lipsă RCA: 1.000–2.000 lei + reținere certificat/plăcuțe).
- **OG nr. 15/2002** (`[INDEXAT]`, `og15`, 23 art.) — **Art. 8–9** (rovinietă).
- **HG nr. 1.175/2007 & Norme ADR** (`[INDEXAT]`, `hg1175`/`norme1175`, 51 art., 2026-09-17) — transport rutier mărfuri periculoase.
- **OG nr. 27/2011** (`[LIPSĂ]`) — transporturi rutiere & **Legea nr. 38/2003** (`[LIPSĂ]`) — transport taxi/închiriere `[DE VERIFICAT PE JUST.RO]`.

#### 33. Arme, explozivi, droguri, psihoactive (IGPR — AESP / BCCO / OP)
- **Legea nr. 295/2004 (r)** (`[INDEXAT]`, `l295`, 141 art., 2026-03-27): **Art. 26, Art. 31, Art. 61** (păstrare/port arme letale și neletale), **Art. 129** (contravenții), **Art. 130** (sancțiuni), **Art. 132** (regim contravenții, ½ în 15 zile). **HG nr. 11/2018** (Norme metodologice): `[LIPSĂ]`.
- **Legea nr. 126/1995 (r)** (`[INDEXAT]`, `l126`, 45 art., 2026-03-27): **Art. 34 alin. (2) lit. a)–g)** (interdicții folosire articole pirotehnice), **Art. 37 alin. (1)–(2)** (infracțiuni pirotehnice — F1 către minori <16 ani; F2–F4/T1–T2/P1–P2), **Art. 38 alin. (1)** (contravenții 3.000–6.000 PF / 6.000–12.000 PJ), **Art. 39 alin. (1)–(1¹)** (competență polițiști & ITM; ½ în 15 zile).
- **Legea nr. 143/2000 (r)** (`[INDEXAT]`, `l143`, 28 art., 2025-03-29): **Art. 2 alin. (1)–(2)** (trafic droguri risc / mare risc), **Art. 4 alin. (1)–(2)** (deținere consum propriu).
- **Legea nr. 194/2011** (`[LIPSĂ]`): operațiuni fără drept cu produse susceptibile de a avea efecte psihoactive (`Art. 16`) `[DE VERIFICAT PE JUST.RO]`.

#### 34. Pază, silvic, pescuit, vânătoare, mediu, animale, SNUAU 112, alte legi speciale (IGPR)
- **Legea nr. 333/2003 (r)** (`[LIPSĂ]`) + **HG nr. 301/2012** (`[LIPSĂ]`): paza obiectivelor/bunurilor/valorilor, contravenții art. 58–60, ½ în 15 zile (art. 63¹), competență poliție și jandarmerie `[DE VERIFICAT PE JUST.RO]` — *comun cu IGJR și Categoria 9*.
- **Legea nr. 331/2024 — Codul silvic** (`[INDEXAT]`, `l331`, 175 art., 2026-12-10): **Art. 142–143** (distrugere/tăiere fără drept arbori — praguri penale), **Art. 151** (circulație/depozitare materiale lemnoase fără proveniență legală peste prag penal).
- **Legea nr. 171/2010** (`[INDEXAT]`, `l171`, 49 art., 2025-01-12): **Art. 8** (tăieri contravenționale), **Art. 19 alin. (1)–(2)** (transport/depozitare fără documente/SUMAL 0,10–5,00 m³ + confiscare), **Art. 24 alin. (1)** (agenți constatatori: personal silvic, poliție, jandarmerie), Anexele 1–5 (PV, înștiințare, PV reținere/custodie/confiscare) — *comun cu IGJR*.
- **HG nr. 497/2020** (`[INCOMPLET]` — citată în `operative-guides.js`, `[LIPSĂ]` din `mcp-legislatie`): norme SUMAL 2.0 `[DE VERIFICAT PE JUST.RO]` — *comun cu IGJR*.
- **Legea nr. 176/2024** (`[INCOMPLET]`, `l176`, `consolidare: null`) & **Legea nr. 407/2006** (`[INDEXAT]`, `l407`, 67 art., 2026-12-22): contravenții și infracțiuni pescuit/braconaj cinegetic — *comun cu IGJR și IGPF*.
- **OUG nr. 92/2021** (`[INDEXAT]`, `oug92`, 72 art., 2026-07-11), **HG nr. 1.061/2008** (`[INDEXAT]`, `hg1061`, 29 art.), **OUG nr. 195/2005** (`[LIPSĂ]`): regimul deșeurilor (abandonare art. 20 alin. (3) / art. 62 alin. (1) lit. b)) și protecția mediului — *comun cu IGJR și Poliția Locală*.
- **Legea nr. 205/2004 (r)** (`[LIPSĂ]` — protecția animalelor: art. 24¹ ordin de plasare în adăpost emis de polițist, art. 25 infracțiuni, art. 26 contravenții 3.000–12.000 lei `[DE VERIFICAT PE JUST.RO]`), **OUG nr. 55/2002 (r)** (`[INCOMPLET]`, `oug55`, `consolidare: null`: art. 6, art. 18), **OUG nr. 155/2001** (`[INDEXAT]`, `oug155`, 25 art.).
- **OUG nr. 34/2008** (`[INDEXAT]`, `oug34`, 34 art., 2023-05-26): **Art. 3 alin. (1) lit. b), e)** și **Art. 32 alin. (1) lit. a)–b)** (apelare abuzivă 112: 1.000–2.000 / 2.000–4.000 lei la repetare în 1 an; alertare falsă: 2.000–4.000 / 4.000–8.000 lei) — *comun cu IGJR și IGSU*.
- **OUG nr. 97/2005 (r)** (`[INDEXAT]`, `oug97`, 63 art., 2026-12-19): **Art. 19, Art. 43** — evidența persoanelor — *comun cu IGJR și Poliția Locală*.
- **Legea nr. 349/2002** (`[INDEXAT]`, `l349`, 25 art., 2024-11-11): **Art. 3 alin. (1), Art. 10** — fumat în spații publice — *comun cu IGJR, IGSU, Poliția Locală*.
- **Legea nr. 50/1991 (r)** (`[INDEXAT]`, `l50`, 64 art., 2026-08-19): **Art. 24** (infracțiuni construcții), **Art. 26** (contravenții) — *comun cu Poliția Locală*.
- **Legea nr. 21/2020 — Codul aerian** (`[INCOMPLET]`, `aer`, 136 art., consolidare veche 2022-03-02): **Art. 15 alin. (5), Art. 126–127** (drone) — *comun cu IGJR*.
- **Legea nr. 8/1996 (r)** (`[INCOMPLET]`, `l8`, consolidare veche 2022-05-01), **Legea nr. 487/2002** (`[LIPSĂ]` — sănătate mintală, sprijin internare nevoluntară `[DE VERIFICAT PE JUST.RO]`), **Legea nr. 54/2012** (`[LIPSĂ]` — picnic `[DE VERIFICAT PE JUST.RO]`).

---

# CATEGORIA 3 — JANDARMERIA ROMÂNĂ (IGJR / MAI)

## Pasul 1 — Universul complet al actelor normative (Categoria 3)

### 3.A. Acte generale / comune aplicabile IGJR (statut militar MAI)
1. **Legea nr. 53/2003** — Codul muncii *(aplicare supletivă / personal civil și sărbători legale)*
2. **Legea-cadru nr. 153/2017** (Cap. I–III și **Anexa nr. VI** — soldă lunară: soldă de funcție, soldă de grad, gradații, soldă de comandă, sporuri, noapte 25%)
3. **Legea nr. 141/2025** *(Art. XVI, XVII, Art. XVIII alin. (2)–(9) — excepție 2026 SDSL + ore suplimentare necompensate în 90 zile + plafon 40% SDSL, Art. XX)*
4. **OUG nr. 115/2023** *(art. III alin. (5)–(10), (7¹), aplicabile în 2026)*
5. **OUG nr. 156/2024** modificată prin **OUG nr. 4/2025**
6. **OUG nr. 89/2025** și **HG nr. 146/2026**
7. **Legea nr. 227/2015** — Codul fiscal
8. **OUG nr. 30/2007** privind organizarea și funcționarea MAI
9. **Legea nr. 80/1995** privind statutul cadrelor militare *(statutul propriu al ofițerilor, maiștrilor militari și subofițerilor din IGJR)*
10. **Legea nr. 384/2006** privind statutul soldaților și gradaților profesioniști *(pentru personalul SGP încadrat în structuri militare MAI)*
11. **OMAI nr. 4/2015** *(majorarea salarială SDSL în MAI)*
12. **OMAI nr. 125/2025** prelungit prin **OMAI nr. 23/2026** *(proceduri plată muncă suplimentară MAI în 2026)*
13. **HG nr. 442/1992** privind concediul de odihnă al ofițerilor, maiștrilor militari și subofițerilor în activitate *(+ reglementările interne MAI pentru programul de lucru și concediile cadrelor militare)*
14. **OMAI nr. 177/2016** privind activitatea de management resurse umane în unitățile militare ale MAI
15. **Regulamentul disciplinei militare (OMAI / RG-3)** *(răspunderea disciplinară a cadrelor militare MAI)*
16. **OUG nr. 158/2005** *(corelată cu regimul concediilor medicale ale cadrelor militare)*
17. **Legea nr. 319/2006** + **HG nr. 1.425/2006** + **HG nr. 355/2007** + **OUG nr. 99/2000** *(SSM)*
18. **GDPR (Reg. UE 2016/679)** + **Legea nr. 190/2018** + **Legea nr. 363/2018** *(protecția datelor în activitatea operativă și administrativă)*
19. **OG nr. 2/2001** *(regimul juridic al contravențiilor)*
20. **Legea nr. 286/2009** — Codul penal *(Art. 257 ultraj, Art. 371–372 ordine publică / obiecte periculoase etc.)*
21. **Legea nr. 135/2010** — Codul de procedură penală *(Art. 61 acte de constatare, Art. 265–266 executarea mandatelor de aducere, Art. 293 infracțiunea flagrantă)*
22. **Legea nr. 17/1996** *(Cap. III — Uzul de armă)*
23. **Legea nr. 76/2023** + **OMAI nr. 58/2024** *(consultare SINS/SIS/eDAC)*

### 3.B. Acte specifice Jandarmeriei Române (IGJR)
24. **Legea nr. 550/2004** privind organizarea și funcționarea Jandarmeriei Române *(legea organică)*
25. **Legea nr. 60/1991** (republicată) privind organizarea și desfășurarea adunărilor publice *(competență primară asigurare și restabilire ordine publică)*
26. **Legea nr. 4/2008** privind prevenirea și combaterea violenței cu ocazia competițiilor și a jocurilor sportive *(competență primară arene/stadioane)*
27. **Legea nr. 61/1991** (republicată) *(ordine și liniște publică)*
28. **Legea nr. 333/2003** (republicată) + **HG nr. 301/2012** + **HG nr. 1.486/2005** *(asigurarea pazei și protecției obiectivelor, bunurilor și valorilor cu efective de jandarmi — obiective de importanță deosebită, instanțe, transporturi speciale)*
29. **OMAI nr. 60/2010** *(patrulare și menținere a ordinii publice în sistem integrat)*
30. **Legea nr. 171/2010** + **Legea nr. 331/2024** (Codul silvic) + **HG nr. 497/2020** (SUMAL 2.0) *(atribuții control silvic jandarmi — art. 24 alin. (1) Legea 171/2010)*
31. **Legea nr. 176/2024** (pescuit) + **Legea nr. 407/2006** (vânătoare) *(atribuții jandarmi montani/Delta Dunării)*
32. **Legea nr. 126/1995** (materii explozive/pirotehnice) + **Legea nr. 295/2004** (arme/muniții) + **Legea nr. 143/2000** (droguri)
33. **OUG nr. 34/2008** (SNUAU 112) + **OUG nr. 55/2002** (câini periculoși) + **Legea nr. 205/2004** (protecția animalelor) + **Legea nr. 349/2002** (fumat) + **OUG nr. 97/2005** (evidență) + **OUG nr. 92/2021** (deșeuri) + **Legea nr. 54/2012** (picnic) + **Legea nr. 21/2020** (Codul aerian — drone)

---

## Pasul 2 & Pasul 3 — Prevederi ierarhice și audit comparativ (Categoria 3 — IGJR)

### A. Acte generale / comune (IGJR — statut militar MAI)

#### 1. Legea nr. 80/1995 privind statutul cadrelor militare · Status: `[INCOMPLET]` *(citată în `modules/sectors.js`; **LIPSĂ** din `mcp-legislatie/acte.json` și Supabase)*
- **Art. 1–7**: calitatea de cadru militar în activitate, îndatoriri, jurământul militar — *comun cu IGSU*.
- **Art. 9–13**: drepturile salariale, echipament, hrană, asistență medicală și despăgubiri `[DE VERIFICAT PE JUST.RO]` — *comun cu IGSU*.
- **Art. 14** *(alin. (1)–(4))*: dreptul în timp de pace la **concediu de odihnă anual**, concediu de odihnă suplimentar pentru condiții deosebite (vătămătoare, grele, periculoase), concediu de studii și permisii/învoiri `[DE VERIFICAT PE JUST.RO]` — *comun cu IGSU*.
- **Art. 15–20**: concedii medicale, concedii de maternitate/creștere copil, asistență juridică `[DE VERIFICAT PE JUST.RO]` — *comun cu IGSU*.
- **Art. 28–35**: interdicții, restrângerea exercitării unor drepturi, recompense și sancțiuni disciplinare militare `[DE VERIFICAT PE JUST.RO]` — *comun cu IGSU*.

#### 2. HG nr. 442/1992 (Concediul de odihnă cadre militare) & OMAI nr. 177/2016 (Management RU unități militare MAI) & Legea nr. 384/2006 (SGP) · Status: `[LIPSĂ]`
- **HG 442/1992, Art. 1–12**: durata concediului de odihnă al ofițerilor, maiștrilor militari și subofițerilor (32 zile calendaristice sub 10 ani vechime; 38 zile calendaristice peste 10 ani vechime), fracționare, rechemare, concediu suplimentar `[DE VERIFICAT PE JUST.RO]` — *comun cu IGSU*.
- **OMAI 177/2016**: managementul resurselor umane în unitățile militare ale MAI (fișa postului, evaluări, promovare, mutare, programare) `[DE VERIFICAT PE JUST.RO]` — *comun cu IGSU*.
- **Legea 384/2006**: statutul soldaților și gradaților profesioniști (durata muncii, concedii, soldă) `[DE VERIFICAT PE JUST.RO]` — *comun cu IGSU*.

#### 3. Salarizare, ture, SDSL, ore suplimentare, SSM, GDPR, procedură (comune cu IGPF/IGPR/IGSU)
- **Legea nr. 53/2003** (`[INCOMPLET]`): Art. 111–115, 125–126, 135, 137, 139 (personal civil & sărbători legale) — *comun tuturor categoriilor*.
- **Legea-cadru nr. 153/2017** (`[INCOMPLET]`): Art. 10, 20, 21, 25, **Anexa VI Art. 1–3** (soldă lunară personal militar) — *comun cu IGSU, IGPR, IGPF, ANP*.
- **Legea nr. 141/2025** (`[INDEXAT]`, `l141`): Art. XVI, XVII, **Art. XVIII alin. (2), (3), (4)–(9)** (excepție 2026 SDSL + ore suplimentare necompensate în 90 zile + plafon max. 40% SDSL + serviciul de luptă permanent), Art. XX — *comun cu IGSU, IGPR, IGPF, ANP*.
- **OUG 115/2023** (`[LIPSĂ]`), **OUG 156/2024 + OUG 4/2025** (`[INCOMPLET]`), **OUG 89/2025 + HG 146/2026** (`[INCOMPLET]`), **Legea 227/2015** (`[INCOMPLET]`), **OUG 30/2007** (`[LIPSĂ]`), **OMAI 4/2015** (`[LIPSĂ]`), **OMAI 125/2025 + OMAI 23/2026** (`[LIPSĂ]`), **OUG 158/2005** (`[INCOMPLET]`), **Legea 319/2006 + HG 1425/2006 + HG 355/2007 + OUG 99/2000** (`[LIPSĂ]`), **GDPR + Legea 190/2018 + Legea 363/2018** (`[INCOMPLET]`), **OG 2/2001** (`[INDEXAT]`, `og2`), **Codul penal** (`[INDEXAT]`, `cp`), **Codul de procedură penală** (`[LIPSĂ]` — în special **Art. 61**, **Art. 265–266** mandate de aducere, **Art. 293**), **Legea 17/1996** (`[LIPSĂ]`), **Legea 76/2023 + OMAI 58/2024** (`[LIPSĂ]`).

### B. Acte specifice Jandarmeriei Române (IGJR)

#### 24. Legea nr. 550/2004 privind organizarea și funcționarea Jandarmeriei Române · Status: `[INCOMPLET]` *(citată în `operative-data.js`, `operative-guides.js`, `operative-laws.js`, `modules/sectors.js`; **LIPSĂ** din `mcp-legislatie/acte.json` și Supabase)*
- **Art. 1** *(alin. (1)–(2))*: Jandarmeria Română — instituție specializată a statului, cu statut militar, componentă a MAI.
- **Art. 19** *(alin. (1) lit. a)–v))*: atribuțiile Jandarmeriei Române (apărarea/restabilirea ordinii publice, adunări publice, competiții sportive, paza obiectivelor de importanță deosebită, a instanțelor și a transporturilor speciale, misiuni montane/stațiuni, executarea mandatelor de aducere, constatare contravenții și infracțiuni flagrante) `[DE VERIFICAT PE JUST.RO]`.
- **Art. 27–32**: drepturile și obligațiile personalului militar al Jandarmeriei — legitimare, conducere la sediul poliției/jandarmeriei, control preventiv, oprire, folosirea forței și a mijloacelor din dotare (bastoane, scuturi, substanțe iritant-lacrimogene, jeturi de apă, cai/câini de serviciu, arme de foc), uzul de armă și somațiile legale `[DE VERIFICAT PE JUST.RO]`.

#### 25. HG nr. 1.486/2005 privind asigurarea pazei și protecției obiectivelor, bunurilor și valorilor cu efective de jandarmi · Status: `[LIPSĂ]`
- **Art. 1–7 & Anexe**: categoriile de obiective asigurate cu pază de jandarmi (cu/fără plată), instanțe/parchete, obiective strategice, regimul schimburilor de pază `[DE VERIFICAT PE JUST.RO]`.

#### 26. Acte operative aplicabile Jandarmeriei Române (comune cu IGPR)
- **Legea nr. 60/1991 (r)** (`[INCOMPLET]` — citată în `operative-guides.js`, `[LIPSĂ]` din `mcp-legislatie`): **Art. 1–13, Art. 19–22** (procedura de intervenție și dispersare cu avertizare + prima somație + ultima somație + aprobare prefect), **Art. 26–29** — *comun cu IGPR*.
- **Legea nr. 4/2008** (`[INDEXAT]`, `l4`, 65 art., 2026-07-23): **Art. 10, Art. 10¹, Art. 20, Art. 22, Art. 26, Art. 27** *(notă juridică critică: în `operative-pv.js` / teste s-a folosit anterior termenul de 48h, dar `art. 25 din Legea nr. 203/2018` a abrogat toate termenele de plată <15 zile; de verificat aplicarea OG 2/2001 art. 28 alin. (1) = 15 zile în `l4` consolidat!)* — *comun cu IGPR*.
- **Legea nr. 61/1991 (r)** (`[INDEXAT]`, `l61`, 13 art., 2026-06-13): **Art. 2, Art. 3, Art. 5, Art. 6, Art. 6¹** — *comun cu IGPR, IGPF, Poliția Locală*.
- **Legea nr. 333/2003 (r)** & **HG nr. 301/2012** (`[LIPSĂ]`): controlul obiectivelor și paza — *comun cu IGPR și Categoria 9*.
- **OMAI nr. 60/2010** (`[LIPSĂ]`): menținerea ordinii publice în sistem integrat — *comun cu IGPR*.
- **Legea nr. 171/2010** (`[INDEXAT]`, `l171`) & **Legea nr. 331/2024** (`[INDEXAT]`, `l331`) & **HG nr. 497/2020** (`[INCOMPLET]`): control silvic (art. 24 alin. (1) Legea 171/2010) — *comun cu IGPR*.
- **Legea nr. 176/2024** (`[INCOMPLET]`, `l176`) & **Legea nr. 407/2006** (`[INDEXAT]`, `l407`): pescuit și vânătoare — *comun cu IGPR, IGPF*.
- **Legea nr. 126/1995 (r)** (`[INDEXAT]`, `l126`), **Legea nr. 295/2004 (r)** (`[INDEXAT]`, `l295`), **Legea nr. 143/2000 (r)** (`[INDEXAT]`, `l143`), **OUG nr. 34/2008** (`[INDEXAT]`, `oug34`), **OUG nr. 55/2002** (`[INCOMPLET]`, `oug55`), **Legea nr. 205/2004** (`[LIPSĂ]`), **Legea nr. 349/2002** (`[INDEXAT]`, `l349`), **OUG nr. 97/2005** (`[INDEXAT]`, `oug97`), **OUG nr. 92/2021** (`[INDEXAT]`, `oug92`), **Legea nr. 54/2012** (`[LIPSĂ]`), **Legea nr. 21/2020** (`[INCOMPLET]`, `aer`).

---

# CATEGORIA 4 — POMPIERI / INSPECTORATUL GENERAL PENTRU SITUAȚII DE URGENȚĂ (IGSU / ISU / MAI)

*(Include personalul militar din serviciile profesioniste de intervenție — ture 24/48, 12/24–12/48, echipaje SMURD, dispecerat — și personalul Inspecției de Prevenire PSI / Protecție Civilă)*

## Pasul 1 — Universul complet al actelor normative (Categoria 4)

### 4.A. Acte generale / comune aplicabile IGSU / ISU (statut militar MAI)
1. **Legea nr. 53/2003** — Codul muncii *(personal civil contractual ISU & sărbători legale)*
2. **Legea-cadru nr. 153/2017** (Cap. I–III și **Anexa nr. VI** — soldă lunară personal militar, spor noapte 25%, sporuri condiții periculoase/vătămătoare)
3. **Legea nr. 141/2025** *(Art. XVI, XVII, **Art. XVIII alin. (2), (3), (4)–(9)** — excepție expresă 2026 pentru situații de urgență: plată SDSL + ore suplimentare necompensate în 90 zile + plafon 40% SDSL, Art. XX)*
4. **OUG nr. 115/2023** *(art. III alin. (5)–(10), (7¹))*
5. **OUG nr. 156/2024** modificată prin **OUG nr. 4/2025**
6. **OUG nr. 89/2025** și **HG nr. 146/2026**
7. **Legea nr. 227/2015** — Codul fiscal
8. **OUG nr. 30/2007** privind organizarea și funcționarea MAI
9. **Legea nr. 80/1995** privind statutul cadrelor militare
10. **Legea nr. 384/2006** privind statutul soldaților și gradaților profesioniști *(SGP — servant pompier, conducător autospeciale)*
11. **OMAI nr. 4/2015** *(majorarea salarială SDSL în MAI)*
12. **OMAI nr. 125/2025** prelungit prin **OMAI nr. 23/2026** *(proceduri plată muncă suplimentară MAI în 2026)*
13. **HG nr. 442/1992** *(concediul de odihnă cadre militare)*
14. **OMAI nr. 177/2016** *(management RU unități militare MAI)*
15. **OUG nr. 158/2005** *(concedii medicale — corelat cu statutul militar)*
16. **Legea nr. 319/2006** + **HG nr. 1.425/2006** + **HG nr. 355/2007** + **OUG nr. 99/2000** *(SSM — inclusiv munca în medii toxice, temperaturi extreme, echipament de protecție)*
17. **GDPR (Reg. UE 2016/679)** + **Legea nr. 190/2018** *(protecția datelor — fișe intervenție, SMURD, controale PSI)*
18. **OG nr. 2/2001** *(regimul juridic al contravențiilor — procese-verbale Inspecția de Prevenire)*
19. **Legea nr. 286/2009** — Codul penal *(Art. 255 distrugere din culpă, Art. 257 ultraj, Art. 346/352 infracțiuni de pericol public)*
20. **Legea nr. 135/2010** — Codul de procedură penală *(Art. 61 acte de constatare)*

### 4.B. Acte specifice Pompierilor / IGSU / ISU / SMURD
21. **OUG nr. 21/2004** privind Sistemul Național de Management al Situațiilor de Urgență (SNMSU)
22. **OUG nr. 1/2014** privind unele măsuri în domeniul managementului situațiilor de urgență *(înființarea și atribuțiile Departamentului pentru Situații de Urgență — DSU)*
23. **HG nr. 1.490/2004** pentru aprobarea Regulamentului de organizare și funcționare și a organigramei IGSU
24. **HG nr. 1.492/2004** privind principiile de organizare, funcționarea și atribuțiile serviciilor de urgență profesioniste (ISU județene / B-IF — **inclusiv organizarea turelor de serviciu 24/48**)
25. **Legea nr. 307/2006** (republicată) privind apărarea împotriva incendiilor *(inclusiv modificările din 2026: OUG nr. 17/2026)*
26. **HG nr. 537/2007** privind stabilirea și sancționarea contravențiilor la normele de prevenire și stingere a incendiilor
27. **OMAI nr. 163/2007** pentru aprobarea Normelor generale de apărare împotriva incendiilor
28. **HG nr. 571/2016** pentru aprobarea categoriilor de construcții și amenajări care se supun avizării și/sau autorizării privind securitatea la incendiu
29. **HG nr. 915/2015** privind stabilirea criteriilor pentru oprirea funcționării ori utilizării construcțiilor sau amenajărilor determinate de încălcarea gravă a cerinței de securitate la incendiu
30. **OMAI nr. 180/2022** pentru aprobarea Normelor metodologice privind avizarea și autorizarea de securitate la incendiu și protecție civilă *(înlocuiește OMAI 129/2016)*
31. **Legea nr. 481/2004** (republicată) privind protecția civilă *(adăpostire, alarmare, evacuare, contravenții art. 76)*
32. **HG nr. 557/2016** privind managementul tipurilor de risc
33. **OG nr. 88/2001** privind înființarea, organizarea și funcționarea serviciilor publice comunitare pentru situații de urgență
34. **Legea nr. 95/2006** *(Titlul IV — Sistemul național de asistență medicală de urgență și de prim ajutor calificat — SMURD)* + **OMS/MAI nr. 1.092/1.500/2006** *(competențele echipajelor publice de intervenție SMURD)*
35. **OMAI nr. 89/2013** *(Regulamentul de planificare, organizare, pregătire și desfășurare a activității de prevenire a situațiilor de urgență)* + **Legea nr. 270/2017** (Legea prevenirii — planul de remediere pentru anumite contravenții)
36. **Legea nr. 59/2016** privind controlul asupra pericolelor de accident major în care sunt implicate substanțe periculoase *(Directiva SEVESO III)*
37. **OUG nr. 34/2008** *(SNUAU 112 — dispecerizare, alertare falsă)* + **Legea nr. 349/2002** *(competență ISU la verificarea interdicției fumatului în spații publice închise)*

---

## Pasul 2 & Pasul 3 — Prevederi ierarhice și audit comparativ (Categoria 4 — IGSU / ISU)

### A. Acte generale / comune (IGSU / ISU — statut militar MAI)
*(Prevederile ierarhice sunt identice cu Categoria 3 — Secțiunea A pentru cadrele militare și SGP din MAI; specificități esențiale ISU):*
- **Legea nr. 80/1995** (`[INCOMPLET]` — citată în `modules/sectors.js`, `[LIPSĂ]` din `mcp-legislatie`): Art. 1–7, 9–13, **Art. 14** (CO + CO suplimentar pentru condiții periculoase/vătămătoare), Art. 15–20, 28–35 — *comun cu IGJR*.
- **Legea nr. 384/2006** (`[LIPSĂ]`): statutul SGP (servanți pompieri/șoferi autospeciale) — *comun cu IGJR*.
- **Legea nr. 141/2025** (`[INDEXAT]`, `l141`): Art. XVI, XVII, **Art. XVIII alin. (2)–(3)** (excepție expresă 2026 *„ori în situații de urgență”* + serviciul de luptă permanent), **alin. (4)–(9)** (plafon 40% SDSL, 90 zile compensare, raport justificativ), Art. XX — *comun cu IGJR, IGPR, IGPF, ANP*.
- **Legea-cadru nr. 153/2017** (`[INCOMPLET]`): Art. 10, 20, 21, 25, **Anexa VI** (soldă lunară personal militar) — *comun cu IGJR, IGPR, IGPF, ANP*.
- **HG nr. 442/1992** (`[LIPSĂ]`), **OMAI nr. 177/2016** (`[LIPSĂ]`), **OMAI nr. 4/2015** (`[LIPSĂ]`), **OMAI nr. 125/2025 + OMAI nr. 23/2026** (`[LIPSĂ]`), **OUG 115/2023** (`[LIPSĂ]`), **OUG 156/2024 + OUG 4/2025** (`[INCOMPLET]`), **OUG 89/2025 + HG 146/2026** (`[INCOMPLET]`), **Legea 53/2003** (`[INCOMPLET]`), **Legea 227/2015** (`[INCOMPLET]`), **OUG 30/2007** (`[LIPSĂ]`), **OUG 158/2005** (`[INCOMPLET]`), **Legea 319/2006 + HG 1425/2006 + HG 355/2007 + OUG 99/2000** (`[LIPSĂ]`), **GDPR + Legea 190/2018** (`[LIPSĂ]`), **OG 2/2001** (`[INDEXAT]`, `og2`), **Codul penal** (`[INDEXAT]`, `cp`), **Codul de procedură penală** (`[LIPSĂ]`).

### B. Acte specifice IGSU / ISU / SMURD

#### 21. OUG nr. 21/2004 (SNMSU) & OUG nr. 1/2014 (DSU) · Status: `[LIPSĂ]`
- **OUG 21/2004, Art. 1–10, Art. 20–26**: definirea situațiilor de urgență, comitetele pentru situații de urgență (CNSU/CJSU/CLSU), rolul IGSU/ISU ca structuri operative de coordonare și intervenție `[DE VERIFICAT PE JUST.RO]`.
- **OUG 1/2014, Art. 1–7**: rolul Departamentului pentru Situații de Urgență (DSU) în coordonarea integrată IGSU–SMURD–UPU–Salvamont `[DE VERIFICAT PE JUST.RO]`.

#### 22. HG nr. 1.490/2004 (ROF IGSU) & HG nr. 1.492/2004 (Serviciile de urgență profesioniste) & OG nr. 88/2001 · Status: `[LIPSĂ]`
- **HG 1490/2004**: structura organizatorică și atribuțiile IGSU `[DE VERIFICAT PE JUST.RO]`.
- **HG 1492/2004, Art. 1–18**: organizarea inspectoratelor județene / B-IF, subunitățile de intervenție (detașamente, secții, stații, picheturi), **organizarea serviciului de permanență / ture de intervenție 24/48** și atribuțiile echipajelor `[DE VERIFICAT PE JUST.RO]`.
- **OG 88/2001**: înființarea și funcționarea serviciilor publice comunitare pentru situații de urgență `[DE VERIFICAT PE JUST.RO]`.

#### 23. Legea nr. 307/2006 (r) privind apărarea împotriva incendiilor · Status: `[INDEXAT]` *(prezentă în `mcp-legislatie/acte.json` id `l307`, 69 art., consolidată 2026-05-08 — include modificările 2026; **LIPSĂ** din Supabase; în `operative-data.js` este acoperită doar 1 fișă din art. 45!)*
- **Art. 1** *(alin. (1)–(3))*: definirea apărării împotriva incendiilor și obligația generală de prevenire.
- **Art. 19–22**: obligațiile administratorului/conducătorului instituției și ale salariaților.
- **Art. 28–30¹**: avizul și autorizația de securitate la incendiu (**Art. 30¹ alin. (1)** — interdicția punerii în funcțiune fără autorizație de securitate la incendiu).
- **Art. 44** *(alin. (1)–(3))*: constatarea contravențiilor și oprirea funcționării ori utilizării construcțiilor/amenajărilor (sigilare) în cazurile prevăzute de HG 915/2015.
- **Art. 45** *(pct. I–XII)*: catalogul complet al contravențiilor PSI și amenzilor graduale (ex. **pct. I**: 500–1.000 lei; **pct. V lit. b)**: funcționare fără autorizație de securitate la incendiu — 20.000–50.000 lei; verifică derogările de la avertisment / ne-suspendarea prin plângere introduse în 2026 pentru `pct. III–XII` `[DE VERIFICAT PE JUST.RO]` direct în textul consolidat `l307`).
- **Art. 46**: aplicarea sancțiunilor PF/PJ și regimul contravențiilor.

#### 24. HG nr. 537/2007 privind contravențiile la normele PSI · Status: `[INCOMPLET]` *(prezentă în `mcp-legislatie/acte.json` id `hg537`, 6 art., dar `consolidare: null` — textul din `initial.json.gz` încă afișează „48 de ore” la art. 2 alin. (2), deși art. 25 din Legea 203/2018 a abrogat termenele <15 zile!; **LIPSĂ** din Supabase)*
- **Art. 1** *(pct. 1–6, lit. a)–z))*: contravențiile la normele PSI (ex. **pct. 1**: 100–500 lei; **pct. 3 lit. r)**: arderea resturilor vegetale fără permis/măsuri — 1.000–2.500 lei; **pct. 3 lit. t)**: blocarea/încuierea căilor de evacuare — 1.000–2.500 lei).
- **Art. 2** *(alin. (1)–(2))*: aplicarea PF/PJ și plata jumătății din minim *(atenție: termenul de 48h din textul original a fost abrogat de art. 25 din Legea nr. 203/2018 → se aplică 15 zile conform OG 2/2001 art. 28 alin. (1))*.
- **Art. 3** *(alin. (1)–(2))*: competența de constatare (personalul inspecțiilor de prevenire a incendiilor; primarii pentru anumite fapte).

#### 25. OMAI nr. 163/2007 + HG nr. 571/2016 + HG nr. 915/2015 + OMAI nr. 180/2022 + OMAI nr. 89/2013 + Legea nr. 270/2017 · Status: `[INCOMPLET]` / `[LIPSĂ]`
- **OMAI nr. 163/2007** (`[LIPSĂ]`): Normele generale de apărare împotriva incendiilor (organizare PSI, căi de evacuare, instalații de stingere, lucrări cu foc deschis) `[DE VERIFICAT PE JUST.RO]`.
- **HG nr. 571/2016** (`[INCOMPLET]` — citată în `operative-data.js`/`operative-guides.js`, `[LIPSĂ]` din `mcp-legislatie`): categoriile de construcții supuse avizării/autorizării ISU `[DE VERIFICAT PE JUST.RO]`.
- **HG nr. 915/2015** (`[INCOMPLET]` — citată în `operative-data.js`/`operative-guides.js`/`operative-pv.js`, `[LIPSĂ]` din `mcp-legislatie`): criteriile pentru măsura complementară de oprire a funcționării / sigilare `[DE VERIFICAT PE JUST.RO]`.
- **OMAI nr. 180/2022** (`[LIPSĂ]`): norme metodologice avizare/autorizare PSI și protecție civilă `[DE VERIFICAT PE JUST.RO]`.
- **OMAI nr. 89/2013** (`[LIPSĂ]`): regulamentul activității de prevenire ISU `[DE VERIFICAT PE JUST.RO]`.
- **Legea nr. 270/2017** (`[LIPSĂ]`): Legea prevenirii — planul de remediere pentru contravențiile incluse în anexă `[DE VERIFICAT PE JUST.RO]`.

#### 26. Protecție civilă, SEVESO, SMURD și acte conexe ISU
- **Legea nr. 481/2004 (r)** (`[LIPSĂ]`): protecția civilă — adăpostire, înștiințare/alarmare, evacuare, asanare muniții neexplodate (echipaje pirotehnice ISU), contravenții **Art. 76** (100–500 / 500–1.000 / 2.000–5.000 lei) `[DE VERIFICAT PE JUST.RO]`.
- **HG nr. 557/2016** (`[LIPSĂ]`): managementul tipurilor de risc `[DE VERIFICAT PE JUST.RO]`.
- **Legea nr. 59/2016** (`[LIPSĂ]`): obiective SEVESO III (pericole de accident major cu substanțe periculoase) `[DE VERIFICAT PE JUST.RO]`.
- **Legea nr. 95/2006 (Titlul IV)** (`[INCOMPLET]` — citată în `modules/sectors.js`, `[LIPSĂ]` din `mcp-legislatie`) + **OMS/MAI nr. 1.092/1.500/2006** (`[LIPSĂ]`): competențele echipajelor SMURD (paramedici pompieri / EPA / TIM) `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoriile 7 și 8*.
- **OUG nr. 34/2008** (`[INDEXAT]`, `oug34`, 34 art.): **Art. 3, Art. 32** (dispecerat 112, alertare falsă) — *comun cu IGPR, IGJR*.
- **Legea nr. 349/2002** (`[INDEXAT]`, `l349`, 25 art.): **Art. 3, Art. 10, Art. 14¹** (verificare fumat de către personalul ISU) — *comun cu IGPR, IGJR, Poliția Locală*.

---

# CATEGORIA 5 — ADMINISTRAȚIA NAȚIONALĂ A PENITENCIARELOR (ANP — POLIȚIA PENITENCIARĂ / MJ)

*(Funcționari publici cu statut special din sistemul administrației penitenciare — polițiști de penitenciare în sectoarele operativ pază/supraveghere/escortare 12/24–12/48, 24/48, intervenție, și personal administrativ/contractual)*

## Pasul 1 — Universul complet al actelor normative (Categoria 5)

### 5.A. Acte generale / comune aplicabile ANP
1. **Legea nr. 53/2003** — Codul muncii (r) *(aplicare supletivă pentru polițiștii de penitenciare potrivit statutului, personal contractual și sărbători legale)*
2. **Legea-cadru nr. 153/2017** (Cap. I–III și **Anexa nr. VI** — Familia ocupațională „Apărare, ordine publică și securitate națională”, salariul lunar al polițiștilor de penitenciare, spor noapte 25%, sporuri condiții grele/vătămătoare/periculoase/pază și supraveghere)
3. **Legea nr. 141/2025** *(Art. XVI, XVII, **Art. XVIII alin. (2), (4)–(9)** — excepție expresă 2026 pentru polițiștii de penitenciare: plată SDSL + ore suplimentare necompensate în 90 zile + plafon 40% SDSL, Art. XX)*
4. **OUG nr. 115/2023** *(art. III alin. (5)–(10), (7¹), aplicabile și în 2026)*
5. **OUG nr. 156/2024** modificată prin **OUG nr. 4/2025** *(reactivare SDSL și muncă suplimentară 2025)*
6. **OUG nr. 89/2025** și **HG nr. 146/2026** *(facilitate 200 lei și salariu minim brut 4.325 lei din 01.07.2026)*
7. **Legea nr. 227/2015** — Codul fiscal *(CAS 25%, CASS 10%, impozit 10%, deduceri, regim fiscal normă hrană/echipament/chirie)*
8. **OUG nr. 158/2005** *(concedii și indemnizații medicale — corelată cu regimul special ANP)*
9. **Legea nr. 223/2015** privind pensiile militare de stat *(încadrarea locurilor de muncă ANP în condiții speciale/deosebite/alte condiții)*
10. **Legea nr. 319/2006** + **HG nr. 1.425/2006** + **HG nr. 355/2007** + **OUG nr. 99/2000** *(SSM, supravegherea sănătății, temperaturi extreme pentru posturi exterioare/perimetru/escorte)*
11. **Regulamentul (UE) 2016/679 (GDPR)** + **Legea nr. 190/2018** + **Legea nr. 363/2018** *(protecția datelor — prelucrări RU și activități de executare penală / prevenire)*
12. **OG nr. 2/2001** *(regimul juridic al contravențiilor — procese-verbale art. 186 Legea 254/2013)*
13. **Legea nr. 286/2009** — Codul penal *(Art. 257 ultraj, Art. 285 evadare, Art. 286 înlesnirea evadării, Art. 287 nerespectarea hotărârilor judecătorești)*
14. **Legea nr. 135/2010** — Codul de procedură penală *(Art. 61 acte de constatare infracțiuni săvârșite în penitenciar, executarea pedepselor și a măsurilor preventive)*
15. **Legea nr. 17/1996** *(Cap. III — Uzul de armă, în completarea normelor speciale ale sistemului penitenciar)*

### 5.B. Acte specifice Administrației Naționale a Penitenciarelor (ANP)
16. **Legea nr. 145/2019** privind statutul polițiștilor de penitenciare, utilizată în ghid din PR #7.
17. **HG nr. 756/2016** pentru organizarea, funcționarea și atribuțiile Administrației Naționale a Penitenciarelor
18. **Legea nr. 351/2018** privind finanțarea activității Administrației Naționale a Penitenciarelor
19. **HG nr. 604/2021** privind condițiile în baza cărora polițiștii de penitenciare beneficiază de concedii de odihnă, concedii de odihnă suplimentare, concedii de studii, învoiri plătite, concedii fără plată și bilete de odihnă
20. **OMJ nr. 778/C/2026** privind condițiile și procedurile specifice pentru stabilirea și plata majorării pentru munca suplimentară efectuată de polițiștii de penitenciare în anul 2026 *(în aplicarea art. XVIII din Legea nr. 141/2025)*
21. **Organizarea programului** potrivit art. 116 din Legea nr. 145/2019 și actelor interne aplicabile unității.
22. **OMJ nr. 1.551/C/2020** privind metodologia de carieră/mutare/evaluare a polițiștilor de penitenciare
23. **Legea nr. 254/2013** privind executarea pedepselor și a măsurilor privative de libertate dispuse de organele judiciare în cursul procesului penal
24. **HG nr. 157/2016** pentru aprobarea Regulamentului de aplicare a Legii nr. 254/2013 *(inclusiv Anexa 1 — bunuri permise/interzise deținuților)*
25. **OMJ nr. 4.800/C/2018** pentru aprobarea Regulamentului privind siguranța locurilor de deținere din subordinea ANP *(pază, supraveghere, escortare, percheziții, control acces, intervenție)*
26. **OMJ nr. 2.724/C/2018** pentru aprobarea Regulamentului de organizare și funcționare a penitenciarelor
27. **Legea nr. 143/2000** (r) *(sesizare penală la depistarea drogurilor în pachete/vizite/sectoare de deținere)*

---

## Pasul 2 & Pasul 3 — Prevederi ierarhice și audit comparativ (Categoria 5 — ANP)

### A. Acte generale / comune (ANP)
- **Legea nr. 141/2025** (`[INDEXAT]`, `l141`, 90 art., 2026-12-19; **LIPSĂ** din Supabase):
  - **Art. XVI–XVII**: plafonare salarii de funcție și sporuri în 2026.
  - **Art. XVIII alin. (2), (4)–(9)**: **excepție expresă 2026 pentru polițiștii de penitenciare** — plata SDSL la nivelul decembrie 2025, plata muncii suplimentare operative/neprevăzute necompensate în **90 de zile** (plafon 180h / 360h cu acord sindical și aprobare), **plafon max. 40% SDSL** din norma lunară (`alin. (6)`), necompensarea CO 2026 în bani (`alin. (9)`) — *comun cu IGPF, IGPR, IGJR, IGSU*.
  - **Art. XX alin. (1)–(2)**: menținere indemnizații/compensații/chirie la nivelul dec. 2025.
- **OG nr. 2/2001** (`[INDEXAT]`, `og2`, 53 art., 2026-03-27): Art. 15–19, 25–28 (inclusiv **15 zile** pentru ½ din minim conform art. 28 alin. (1) coroborat cu art. 25 din Legea 203/2018, care a abrogat termenul de 48h din art. 186 alin. (4) Legea 254/2013!), Art. 31–32 — *comun cu IGPF, IGPR, IGJR, IGSU, Poliția Locală*.
- **Legea nr. 286/2009 — Codul penal** (`[INDEXAT]`, `cp`, 459 art., 2026-10-18): **Art. 257** (ultraj), **Art. 285–286** (evadare și înlesnirea evadării) — *comun cu IGPF, IGPR, IGJR, IGSU*.
- **Legea nr. 143/2000 (r)** (`[INDEXAT]`, `l143`, 28 art., 2025-03-29): **Art. 2, Art. 4** (sesizare DIICOT/parchet la introducere droguri în penitenciar) — *comun cu IGPF, IGPR, IGJR*.
- **Acte `[INCOMPLET]` (citate sumar în aplicație, lipsesc din `mcp-legislatie` și Supabase):** **Legea nr. 53/2003** (Art. 111–115, 125–126, 135, 137, 139, 278 alin. (2)), **Legea-cadru nr. 153/2017** (Art. 10, 20, 21, 25, **Anexa VI** — polițiști de penitenciare), **OUG nr. 156/2024**, **OUG nr. 89/2025**, **HG nr. 146/2026**, **Legea nr. 227/2015**, **OUG nr. 158/2005**, **Legea nr. 363/2018**.
- **Acte `[LIPSĂ]`:** **OUG nr. 115/2023**, **OUG nr. 4/2025**, **Legea nr. 223/2015** (încadrare condiții speciale/deosebite ANP `[DE VERIFICAT PE JUST.RO]`), **Legea nr. 319/2006 + HG nr. 1.425/2006 + HG nr. 355/2007 + OUG nr. 99/2000**, **GDPR + Legea nr. 190/2018**, **Legea nr. 135/2010 (CPP — Art. 61)**, **Legea nr. 17/1996 (Cap. III)**.

### B. Acte specifice ANP

#### 16. Legea nr. 145/2019 privind statutul polițiștilor de penitenciare · Status istoric `[LIPSĂ]`
- **Art. 1–6**: statutul de funcționar public cu statut special, înarmat, din cadrul poliției penitenciare `[DE VERIFICAT PE JUST.RO]`.
- **Art. 100–115** *(Cap. Drepturi și îndatoriri)*: drepturi salariale, normă de hrană, echipament, **concedii de odihnă și concediu suplimentar**, asistență medicală și psihologică, protecție juridică `[DE VERIFICAT PE JUST.RO]`.
- **Art. 116 alin. (1)–(3)**. Regula este de 8 ore zilnic și 40 de ore săptămânal. Pentru compartimentele care cer prezență mai lungă, directorul stabilește programul cu respectarea timpului legal și a regulilor specifice.
- **Art. 140–160**: recompense, abateri disciplinare, comisia de disciplină, sancțiuni disciplinare și contestare `[DE VERIFICAT PE JUST.RO]`.

#### 17. HG nr. 604/2021 (Concedii ANP) & OMJ nr. 778/C/2026 (Plată ore suplimentare ANP 2026) · Status: `[LIPSĂ]`
- **HG 604/2021** *(Cap. I–VI)*: durata concediului de odihnă al polițiștilor de penitenciare (**32 de zile calendaristice** până la 10 ani vechime; **38 de zile calendaristice** peste 10 ani vechime), concediul de odihnă suplimentar, concedii de studii, învoiri plătite, concedii fără plată, bilete de odihnă `[DE VERIFICAT PE JUST.RO]`.
- **OMJ nr. 778/C/2026**, art. 1–2, 7 și 10. Se verifică fondul individual, dispoziția scrisă, aprobarea, intervalul de compensare și condițiile speciale peste pragul de 180 de ore.
- Pentru condițiile de cazare, vezi separat Ordinul MJ 2.772/C/2017, fără a-l aplica la evidența muncii.

#### 18. HG nr. 756/2016 + Legea nr. 351/2018 + OMJ nr. 1.551/C/2020 + OMJ nr. 2.724/C/2018 + OMJ nr. 4.800/C/2018 · Status: `[LIPSĂ]`
- **HG 756/2016**: organizarea, funcționarea și atribuțiile ANP `[DE VERIFICAT PE JUST.RO]`.
- **Legea 351/2018**: finanțarea activității ANP `[DE VERIFICAT PE JUST.RO]`.
- **OMJ 1.551/C/2020**: metodologia privind cariera/mutarea polițiștilor de penitenciare `[DE VERIFICAT PE JUST.RO]`.
- **OMJ 2.724/C/2018**: ROF penitenciare `[DE VERIFICAT PE JUST.RO]`.
- **OMJ 4.800/C/2018**: Regulamentul privind siguranța locurilor de deținere (organizarea serviciului de pază/supraveghere/escortare, percheziții deținuți și vizitatori, intervenție la incidente, uzul mijloacelor de imobilizare) `[DE VERIFICAT PE JUST.RO]`.

#### 19. Legea nr. 254/2013 (Executarea pedepselor) & HG nr. 157/2016 (Regulament aplicare) · Status: `l254` `[INCOMPLET]` *(indexată în `mcp-legislatie`, 195 art., consolidare 2024-05-10, 1 singură fișă ghid în `operative-data.js`; **LIPSĂ** din Supabase)* / `HG 157/2016` `[LIPSĂ]`
- **Legea 254/2013**:
  - **Art. 1, Art. 14–16**: legalitatea executării, siguranța deținerii și condițiile limitative de utilizare a mijloacelor de imobilizare (cătușe etc.).
  - **Art. 24–26**: deținuții cu grad sporit de risc, cazarea preventivă pe durata cercetării disciplinare, informarea judecătorului de supraveghere.
  - **Art. 185** *(alin. (1)–(3))*: **infracțiunea** de introducere ilicită în penitenciar de telefoane mobile, cartele SIM, dispozitive GPS, modem internet, medii de stocare a datelor și alcool (sesizare organe de cercetare penală).
  - **Art. 186** *(alin. (1)–(4))*: **contravenția** de introducere ilicită a altor bunuri și obiecte interzise prevăzute în regulament *(atenție: termenul de plată din alin. (4) de 48h a fost abrogat de art. 25 Legea 203/2018 → se aplică 15 zile conform OG 2/2001 art. 28 alin. (1))*.
- **HG nr. 157/2016** (`[LIPSĂ]`): proceduri detaliate de control acces, percheziție, regimuri de executare și **Anexa 1** (lista bunurilor permise/interzise) `[DE VERIFICAT PE JUST.RO]`.

---

# CATEGORIA 6 — POLIȚIA LOCALĂ (UAT — LEGEA NR. 155/2010)

*(Funcționari publici cu funcții publice specifice de polițist local, funcționari publici generali și personal contractual din cadrul UAT — Ordine publică, Circulație rutieră limitată, Disciplină în construcții, Protecția mediului, Activitate comercială, Evidența persoanelor)*

## Pasul 1 — Universul complet al actelor normative (Categoria 6)

### 6.A. Acte generale / comune aplicabile Poliției Locale
1. **OUG nr. 57/2019** — Codul administrativ *(statutul de bază al polițistului local ca funcționar public: drepturi, îndatoriri, program, ore suplimentare, disciplină)*
2. **Legea nr. 53/2003** — Codul muncii *(aplicare directă pentru personalul contractual și supletivă pentru funcționarii publici, sărbători legale, repaus)*
3. **Legea-cadru nr. 153/2017** *(Art. 11 salarii stabilite prin HCL pentru administrația publică locală + **Anexa nr. VIII** — Administrație; spor noapte 25% art. 20; muncă suplimentară art. 21; spor condiții vătămătoare)*
4. **Legea nr. 141/2025** *(Art. XVI–XVII plafonare 2026; **Art. XVIII alin. (1)** — ATENȚIE: Poliția Locală NU intră în excepția alin. (2) MAI/ANP, deci în 2026 orele suplimentare și munca în SDSL se compensează **exclusiv cu timp liber în 90 de zile**!; **Art. XVIII alin. (9)** necompensarea CO 2026 în bani)*
5. **OUG nr. 156/2024**, **OUG nr. 89/2025** și **HG nr. 146/2026**
6. **Legea nr. 227/2015** — Codul fiscal
7. **HG nr. 250/1992** (republicată) privind concediul de odihnă și alte concedii ale salariaților din administrația publică *(21 zile lucrătoare <10 ani vechime; 25 zile lucrătoare ≥10 ani vechime)*
8. **OUG nr. 158/2005** *(concedii și indemnizații medicale)*
9. **Legea nr. 367/2022** privind dialogul social *(acorduri colective / CCM la nivel de UAT)*
10. **Legea nr. 319/2006** + **HG nr. 1.425/2006** + **HG nr. 355/2007** + **OUG nr. 99/2000** *(SSM & temperaturi extreme)*
11. **Regulamentul (UE) 2016/679 (GDPR)** + **Legea nr. 190/2018** *(protecția datelor — inclusiv sistemele de supraveghere video stradale UAT și BodyCam)*
12. **OG nr. 2/2001** *(regimul juridic al contravențiilor)*
13. **Legea nr. 286/2009** — Codul penal *(Art. 257 ultraj)*
14. **Legea nr. 135/2010** — Codul de procedură penală *(Art. 61, Art. 293 predarea făptuitorului prins în flagrant către Poliția Română)*
15. **Legea nr. 17/1996** *(Cap. III — Uzul de armă, corelat cu art. 23–26 din Legea nr. 155/2010)*

### 6.B. Acte specifice Poliției Locale
16. **Legea nr. 155/2010** (republicată) — Legea poliției locale *(legea organică și catalogul limitativ de competențe)*
17. **HG nr. 1.332/2010** privind aprobarea Regulamentului-cadru de organizare și funcționare a poliției locale
18. **OMAI nr. 60/2010** *(cooperarea între Poliția Română și Poliția Locală în planul de ordine și siguranță publică)*
19. **Legea nr. 61/1991** (r) *(ordine și liniște publică — competență art. 6)*
20. **Legea nr. 60/1991** (r) *(adunări publice — sprijin ordine publică locală)*
21. **OUG nr. 195/2002** (r) + **HG nr. 1.391/2006 (Regulament)** *(competență rutieră **strict limitată** de art. 7 din Legea nr. 155/2010 și art. 109 alin. (1) OUG 195/2002: oprire/staționare/parcare, acces interzis, masă maximă admisă, pietoni, biciclete, trotinete electrice, mopede, vehicule cu tracțiune animală)*
22. **Legea nr. 50/1991** (r) *(disciplina în construcții — art. 8 Legea 155/2010)*
23. **Legea nr. 185/2013** privind amplasarea și autorizarea mijloacelor de publicitate *(afișaj stradal — art. 8)*
24. **OUG nr. 92/2021** (regimul deșeurilor) + **OUG nr. 195/2005** (protecția mediului) *(competență art. 9)*
25. **OG nr. 99/2000** privind comercializarea produselor și serviciilor de piață *(activitate comercială — art. 10)*
26. **OUG nr. 97/2005** (r) *(evidența persoanelor — art. 11)*
27. **Legea nr. 421/2002** privind regimul juridic al vehiculelor fără stăpân sau abandonate pe terenuri aparținând domeniului public/privat al statului ori al UAT
28. **Legea nr. 349/2002** *(fumatul în spații publice)* + **OUG nr. 155/2001** *(câini fără stăpân)* + **OUG nr. 55/2002** *(câini periculoși)* + **Legea nr. 54/2012** *(picnic)*

---

## Pasul 2 & Pasul 3 — Prevederi ierarhice și audit comparativ (Categoria 6 — Poliția Locală)

### A. Acte generale / comune (Poliția Locală)
- **Legea nr. 141/2025** (`[INDEXAT]`, `l141`, 90 art., 2026-12-19; **LIPSĂ** din Supabase):
  - **Art. XVI–XVII**: menținerea salariilor de bază și sporurilor cel mult la nivelul dec. 2025.
  - **Art. XVIII alin. (1)**: **regula generală bugetară 2026** — munca suplimentară și munca prestată în zilele de repaus săptămânal/sărbători legale în cadrul schimbului normal se compensează **numai cu timp liber corespunzător în următoarele 90 de zile** *(Poliția Locală nu intră în excepția alin. (2) rezervată personalului militar, polițiștilor MAI și polițiștilor de penitenciare!)* — *comun cu Categoria 12*.
  - **Art. XVIII alin. (9)**: necompensarea în bani a CO neefectuat aferent anului 2026 la încetarea raportului de serviciu.
- **OUG nr. 57/2019 — Codul administrativ** (`[INCOMPLET]` — citată în `modules/sectors.js`, `[LIPSĂ]` din `mcp-legislatie` și Supabase):
  - **Art. 412–419**: drepturile funcționarilor publici (salariu, **Art. 419** durata normală a timpului de lucru 8h/zi și 40h/săptămână, compensarea orelor suplimentare) `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoria 12*.
  - **Art. 421–422**: dreptul la concediu de odihnă, concedii medicale și alte concedii `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoria 12*.
  - **Art. 490–499**: răspunderea disciplinară, comisia de disciplină și sancțiunile disciplinare `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoria 12*.
- **HG nr. 250/1992 (r)** (`[LIPSĂ]`): **Art. 1–7** — concediu de odihnă 21 zile lucrătoare (vechime până la 10 ani) / 25 zile lucrătoare (vechime peste 10 ani) `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoria 12*.
- **Acte `[INDEXAT]` comune (`mcp-legislatie`, lipsă Supabase):** **OG nr. 2/2001** (`og2`), **Codul penal** (`cp` — Art. 257 ultraj).
- **Acte `[INCOMPLET]` comune:** **Legea nr. 53/2003**, **Legea-cadru nr. 153/2017** (Art. 11, 20, 21, Anexa VIII), **OUG nr. 156/2024**, **OUG nr. 89/2025**, **HG nr. 146/2026**, **Legea nr. 227/2015**, **OUG nr. 158/2005**.
- **Acte `[LIPSĂ]` comune:** **Legea nr. 367/2022**, **Legea nr. 319/2006 + HG nr. 1.425/2006 + HG nr. 355/2007 + OUG nr. 99/2000**, **GDPR + Legea nr. 190/2018**, **Legea nr. 135/2010 (CPP — Art. 61, 293)**, **Legea nr. 17/1996 (Cap. III)**.

### B. Acte specifice Poliției Locale

#### 16. Legea nr. 155/2010 (r) — Legea poliției locale · Status: `[INDEXAT]` *(prezentă în `mcp-legislatie/acte.json` id `l155`, 53 art., consolidată 2026-01-18; **LIPSĂ** din Supabase și neexpusă ca ramură dedicată în `modules/operative-data.js` / `operative-laws.js`!)*
- **Art. 1** *(alin. (1) lit. a)–f))* & **Art. 4**: înființare prin HCL și cele 6 domenii de competență (ordine publică/pază bunuri, circulație, disciplină în construcții, protecția mediului, activitate comercială, evidența persoanelor).
- **Art. 6** *(lit. a)–n))*: atribuții în domeniul ordinii și liniștii publice și pazei bunurilor.
- **Art. 7** *(lit. a)–o))*: atribuții **limitate** în domeniul circulației pe drumurile publice (dirijare/oprire exclusiv pentru atribuțiile proprii; constatare contravenții privind oprire/staționare/parcare, acces interzis, masă maximă, pietoni, biciclete, trotinete, vehicule cu tracțiune animală; legitimare și solicitare date proprietar).
- **Art. 8–11**: atribuții în disciplina în construcții/afișaj stradal (**Art. 8**), protecția mediului/deșeuri (**Art. 9**), activitate comercială (**Art. 10**), evidența persoanelor (**Art. 11**).
- **Art. 14** *(alin. (1) lit. a)–c))*: structura personalului (funcționari publici specifici de polițist local, funcționari publici generali, personal contractual).
- **Art. 20–21**: drepturile principale (control preventiv corporal/bagaje în cazuri limitative, legitimare, conducere la sediul poliției) și obligațiile polițistului local.
- **Art. 26–27**: raportarea de urgență a uzului de armă și interdicțiile de folosire a mijloacelor din dotare.
- **Art. 34–35**: salarizare, decontare transport, încadrare condiții de muncă.

#### 17. HG nr. 1.332/2010 (Regulament-cadru Poliția Locală) & acte operative conexe
- **HG nr. 1.332/2010** (`[LIPSĂ]`): **Art. 1–35** — structura organizatorică, uniformă, mijloace de dotare, planificarea serviciului în ture, proceduri de intervenție și cooperare `[DE VERIFICAT PE JUST.RO]`.
- **OMAI nr. 60/2010** (`[LIPSĂ]`): cooperarea în planul integrat de ordine publică — *comun cu IGPR, IGJR*.
- **Acte operative `[INDEXAT]` (`mcp-legislatie`, lipsă Supabase):** **Legea nr. 61/1991** (`l61`), **OUG nr. 195/2002** (`oug195` — art. 109 alin. (1)), **HG nr. 1.391/2006 + Regulament** (`hg1391`/`reg1391`), **Legea nr. 50/1991** (`l50`), **OUG nr. 92/2021** (`oug92`), **Legea nr. 349/2002** (`l349`), **OUG nr. 97/2005** (`oug97`), **OUG nr. 155/2001** (`oug155`).
- **Acte operative `[INCOMPLET]`:** **Legea nr. 60/1991** (citată în `operative-guides.js`), **OUG nr. 55/2002** (`oug55`, `consolidare: null`).
- **Acte operative `[LIPSĂ]`:** **OG nr. 99/2000** (comerț stradal/piețe), **Legea nr. 185/2013** (publicitate/afișaj), **Legea nr. 421/2002** (vehicule abandonate/fără stăpân), **OUG nr. 195/2005** (mediu), **Legea nr. 54/2012** (picnic) `[DE VERIFICAT PE JUST.RO]`.

---

# CATEGORIA 7 — MEDICI (SĂNĂTATE — UNITĂȚI PUBLICE ȘI PRIVATE, NORMĂ 7H + GĂRZI)

*(Medici primari, specialiști și rezidenți din spitale publice — contract individual de muncă + contract separat cu timp parțial pentru gărzi peste norma de bază — precum și medici din unități sanitare private)*

## Pasul 1 — Universul complet al actelor normative (Categoria 7)

### 7.A. Acte generale / comune aplicabile Medicilor
1. **Legea nr. 53/2003** — Codul muncii (r) *(contractul individual de muncă de bază și contractul cu timp parțial pentru gărzi, durata maximă 48h/săpt. medie, repaus zilnic/săptămânal, sărbători legale, CO minim 20 zile, răspundere disciplinară)*
2. **Legea-cadru nr. 153/2017** *(Cap. I–III și **Anexa nr. II — Familia ocupațională „Sănătate și asistență socială”**: grile medici, plata gărzilor, spor de noapte 25%, sporuri condiții)*
3. **Legea nr. 141/2025** *(Art. XVI–XVII plafonare salarii/sporuri 2026 în unități publice; **Art. XVIII alin. (1) și (9)** regim ore suplimentare bugetare și necompensare CO 2026 în bani)*
4. **OUG nr. 156/2024**, **OUG nr. 89/2025** și **HG nr. 146/2026**
5. **Legea nr. 227/2015** — Codul fiscal *(impozit 10%, CAS 25%, CASS 10%, regim cumul CIM de bază + CIM gărzi)*
6. **OUG nr. 158/2005** *(concedii și indemnizații de asigurări sociale de sănătate)*
7. **Legea nr. 367/2022** privind dialogul social *(temeiul negocierii CCM la nivel de sector Sănătate și la nivel de unitate)*
8. **Contractul Colectiv de Muncă la nivel de Sector de Negociere Colectivă Sănătate** *(2023–2025 / 2026–2028 — CO de bază pe tranșe de vechime, CO suplimentar pe secții, repaus post-gardă, zile libere plătite pentru evenimente familiale)*
9. **Legea nr. 319/2006** + **HG nr. 1.425/2006** + **HG nr. 355/2007** *(SSM general + supravegherea sănătății lucrătorilor de noapte/gărzi)*
10. **Regulamentul (UE) 2016/679 (GDPR)** + **Legea nr. 190/2018** *(protecția datelor personale și a datelor medicale sensibile — Art. 9 alin. (2) lit. h) GDPR)*

### 7.B. Acte specifice Medicilor și sectorului sanitar
11. **Legea nr. 95/2006** (republicată) privind reforma în domeniul sănătății *(Titlul IV urgențe/UPU/SMURD, Titlul VII spitale, Titlul XII exercitarea profesiei de medic / CMR, Titlul XVI răspunderea civilă / malpraxis)*
12. **OMS nr. 870/2004** pentru aprobarea Regulamentului privind timpul de muncă, organizarea și efectuarea gărzilor în unitățile publice din sectorul sanitar *(actul central al normei de 7h/zi, 6h/zi în specialități cu risc, gărzilor obligatorii în norma de bază și gărzilor în afara normei)*
13. **OMS nr. 1.077/2026** *(21 aprilie 2026)* pentru modificarea și completarea OMS nr. 870/2004 *(reguli actualizate 2026 privind programul de lucru, program redus și efectuarea gărzilor)*
14. **OMS nr. 1.775/2026** *(octombrie 2026)* pentru modificarea OMS nr. 870/2004 *(obligația gărzii la domiciliu a medicului specialist când linia de gardă este acoperită de o specialitate înrudită)*
15. **HG nr. 153/2018** pentru aprobarea Regulamentului-cadru privind stabilirea locurilor de muncă, a categoriilor de personal, a mărimii concrete a sporului pentru condiții de muncă prevăzut în Anexa nr. II la Legea-cadru nr. 153/2017 *(ATI, UPU, psihiatrie, boli infecțioase, anatomie patologică, radiologie etc.)*
16. **OG nr. 18/2009** privind organizarea și finanțarea rezidențiatului *(programul de lucru și gărzile medicilor rezidenți — gardă obligatorie și gărzi plătite din anul III)*
17. **Legea nr. 46/2003** privind drepturile pacientului + **OMS nr. 1.410/2016** *(Norme de aplicare)*
18. **OMS/MAI nr. 1.092/1.500/2006** *(competențele echipajelor publice de intervenție de urgență / SMURD)* + **OMS nr. 1.706/2007** *(conducerea și organizarea UPU/CPU)*
19. **SSM specific sanitar:** **HG nr. 1.092/2006** *(protecția lucrătorilor împotriva agenților biologici)* + **OMS nr. 1.101/2016** *(prevenirea IAAM)* + **OMS nr. 1.761/2021** *(curățare, dezinfecție, sterilizare)* + **OMS nr. 1.226/2012** *(deșeuri medicale)* + **Legea nr. 111/1996** *(radiații ionizante — radiologie/medicină nucleară, program redus 6h/zi)*

---

## Pasul 2 & Pasul 3 — Prevederi ierarhice și audit comparativ (Categoria 7 — Medici)

### A. Acte generale / comune (Medici)
- **Legea nr. 141/2025** (`[INDEXAT]`, `l141`, 90 art., 2026-12-19; **LIPSĂ** din Supabase):
  - **Art. XVI–XVII**: plafonare salarii de bază și sporuri în sectorul public sanitar în 2026.
  - **Art. XVIII alin. (1) & alin. (9)**: compensare exclusiv cu timp liber în 90 zile pentru munca suplimentară bugetară și necompensarea în bani a CO 2026 *(atenție: gărzile efectuate peste norma de bază de către medici se derulează în baza unui **CIM separat cu timp parțial** conform OMS 870/2004 și Anexa II Legea 153/2017, deci nu sunt blocate de interdicția orelor suplimentare)* — *comun cu Categoria 8 și Categoria 12*.
- **Legea nr. 53/2003 — Codul muncii** (`[INCOMPLET]` — citată în `modules/sectors.js`, `[LIPSĂ]` din `mcp-legislatie` și Supabase):
  - **Art. 103–107**: contractul individual de muncă cu timp parțial *(temeiul CIM separat pentru gărzile peste norma de bază)* `[DE VERIFICAT PE JUST.RO]`.
  - **Art. 111–115, Art. 120–126, Art. 135, Art. 137, Art. 139, Art. 144–151**: timp de muncă, limită 48h/săpt., muncă suplimentară (aplicabilă direct în unități sanitare private), noapte, repaus, sărbători legale, CO — *comun tuturor categoriilor*.
- **Legea-cadru nr. 153/2017** (`[INCOMPLET]` — citată în `modules/sectors.js`, `calc-engine.js`, `[LIPSĂ]` din `mcp-legislatie` și Supabase):
  - **Art. 10, Art. 18** *(indemnizație de hrană)*, **Art. 20** *(spor noapte 25%)*, **Art. 25** *(plafon 30% sporuri la nivel de ordonator principal de credite — Ministerul Sănătății / spitale)* `[DE VERIFICAT PE JUST.RO]`.
  - **Anexa nr. II — Cap. II**:
    - **Art. 3** *(alin. (1)–(6))*: salarizarea gărzilor efectuate peste norma legală cu CIM separat cu timp parțial — tarif orar + spor **25%–75%** în zilele lucrătoare (L–V) și **50%–100%** în zilele de repaus săptămânal, sărbători legale și alte zile nelucrătoare (S–D, ZL) `[DE VERIFICAT PE JUST.RO]`.
    - **Art. 7**: categoriile și plafoanele sporurilor pentru condiții periculoase/vătămătoare/deosebit de periculoase (detaliate prin HG 153/2018) `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoria 8*.
- **Acte `[INCOMPLET]` comune:** **OUG nr. 156/2024**, **OUG nr. 89/2025**, **HG nr. 146/2026**, **Legea nr. 227/2015**, **OUG nr. 158/2005**.
- **Acte `[LIPSĂ]` comune:** **Legea nr. 367/2022**, **CCM sector Sănătate**, **Legea nr. 319/2006 + HG nr. 1.425/2006 + HG nr. 355/2007**, **GDPR (Art. 9 alin. (2) lit. h) — date privind sănătatea) + Legea nr. 190/2018**.

### B. Acte specifice Medicilor

#### 11. OMS nr. 870/2004 + OMS nr. 1.077/2026 + OMS nr. 1.775/2026 (Timpul de muncă și gărzile în sănătate) · Status: `OMS 870/2004` & `OMS 1.077/2026` `[INCOMPLET]` *(citate în `modules/sectors.js`, `calc-engine.js`, `professions.js`; `[LIPSĂ]` din `mcp-legislatie` și Supabase)* / `OMS 1.775/2026` `[LIPSĂ]`
- **OMS 870/2004 (Anexă — Regulament)**:
  - **Art. 1–2**: durata normală a timpului de muncă pentru medici — **7 ore/zi în medie (35 ore/săptămână)**; **6 ore/zi** pentru medici din anatomie patologică, medicină legală, radiologie/imagistică/radiații ionizante (conform condițiilor speciale) `[DE VERIFICAT PE JUST.RO]`.
  - **Art. 3–6**: organizarea programului de lucru al medicilor în spitale — varianta **6 ore activitate curentă + 18/20 ore gardă obligatorie lunară** pentru completarea normei de 7h/zi, sau **7 ore/zi** fără gardă obligatorie `[DE VERIFICAT PE JUST.RO]`.
  - **Art. 22–35**: organizarea liniilor de gardă (gardă de **18 ore** în zile lucrătoare după programul de 6h, gardă de **24 ore** în zilele de sâmbătă, duminică și sărbători legale; posibilitatea organizării gărzilor de **12 ore**), condițiile de includere/scutire de la gardă (medici cu probleme medicale certificate, gravide, vârstă) `[DE VERIFICAT PE JUST.RO]`.
  - **Art. 36–42**: **garda obligatorie** (în norma de bază) vs **gărzile în afara normei legale de muncă** (cu CIM separat cu timp parțial), **repausul obligatoriu de 24 ore după garda de 24h** (neafectarea salariului pentru ziua de repaus), garda la domiciliu `[DE VERIFICAT PE JUST.RO]`.
- **OMS nr. 1.077/2026** (21.04.2026): actualizări ale Regulamentului aprobat prin OMS 870/2004 privind organizarea timpului de muncă, programul redus și scutirile medicale de la gardă `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoria 8*.
- **OMS nr. 1.775/2026** (oct. 2026): regula nouă privind prezența unui medic specialist în gardă la domiciliu când linia de gardă este acoperită de o specialitate înrudită `[DE VERIFICAT PE JUST.RO]`.

#### 12. Legea nr. 95/2006 (r) + HG nr. 153/2018 + OG nr. 18/2009 + Legea nr. 46/2003 + SSM medical · Status: `Legea 95/2006` `[INCOMPLET]` *(citată în `modules/sectors.js`, `[LIPSĂ]` din `mcp-legislatie`)* / restul `[LIPSĂ]`
- **Legea nr. 95/2006 (r)**: **Titlul IV** (asistență medicală de urgență, UPU/SMURD), **Titlul VII** (organizarea și funcționarea spitalelor, contracte de administrare, linii de gardă), **Titlul XII** (exercitarea profesiei de medic, CMR, aviz anual, educație medicală continuă), **Titlul XVI** (răspunderea civilă a personalului medical / malpraxis și asigurarea obligatorie) `[DE VERIFICAT PE JUST.RO]` — *Titlurile IV, VII, XVI comune cu Categoria 8*.
- **HG nr. 153/2018** *(Anexele 1–10)*: încadrarea concretă pe secții și procente a sporurilor pentru condiții de muncă (ex. 55%–85% ATI/UPU/boli infecțioase/psihiatrie/TBC, 15%–25% secții medicale/chirurgicale etc.) `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoria 8*.
- **OG nr. 18/2009**: organizarea rezidențiatului, programul de 7h/zi și efectuarea gărzilor (gardă obligatorie inclusă în program și gărzi suplimentare plătite din anul III) `[DE VERIFICAT PE JUST.RO]`.
- **Legea nr. 46/2003** & **OMS nr. 1.410/2016**: drepturile pacientului, consimțământul informat, confidențialitatea datelor medicale `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoria 8*.
- **OMS/MAI nr. 1.092/1.500/2006** & **OMS nr. 1.706/2007**: structura și funcționarea UPU/CPU și a echipajelor de urgență `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoriile 4 și 8*.
- **HG nr. 1.092/2006** (agenți biologici), **OMS nr. 1.101/2016** (IAAM), **OMS nr. 1.761/2021** (dezinfecție/sterilizare), **OMS nr. 1.226/2012** (deșeuri medicale), **Legea nr. 111/1996** (radiații ionizante — program 6h/zi) `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoria 8*.

---

# CATEGORIA 8 — ASISTENȚI MEDICALI ȘI PERSONAL AUXILIAR SANITAR (SĂNĂTATE — TURE 12/24, 3×8H, GĂRZI/CONTINUITATE)

*(Asistenți medicali generaliști, moașe, asistenți medicali de specialitate, infirmieri, brancardieri, îngrijitori din spitale publice/private, UPU, servicii de ambulanță, centre de permanență)*

## Pasul 1 — Universul complet al actelor normative (Categoria 8)

### 8.A. Acte generale / comune aplicabile Asistenților medicali și personalului auxiliar
1. **Legea nr. 53/2003** — Codul muncii (r) *(durata normală 8h/zi și 40h/săpt., durata de 12h urmată de repaus 24h art. 115 alin. (2), limită 48h/săpt. medie, spor noapte 25%, ore suplimentare art. 122–123 în privat, sărbători legale art. 139, CO)*
2. **Legea-cadru nr. 153/2017** *(Cap. I–III și **Anexa nr. II — Sănătate și asistență socială**: grile asistenți/auxiliari, **spor de tură 15% vs spor noapte 25%**, spor weekend/sărbători legale, sporuri condiții)*
3. **Legea nr. 141/2025** *(Art. XVI–XVII plafonare 2026 în unități publice; **Art. XVIII alin. (1) și (9)** — în 2026, munca suplimentară în sectorul public sanitar se compensează cu timp liber în 90 zile; necompensarea CO 2026 în bani)*
4. **OUG nr. 156/2024**, **OUG nr. 89/2025** și **HG nr. 146/2026**
5. **Legea nr. 227/2015** — Codul fiscal
6. **OUG nr. 158/2005** *(concedii medicale)*
7. **Legea nr. 367/2022** privind dialogul social
8. **Contractul Colectiv de Muncă la nivel de Sector Sănătate** *(2023–2025 / 2026–2028 — CO pe vechime, CO suplimentar, reguli ture și repaus)*
9. **Legea nr. 319/2006** + **HG nr. 1.425/2006** + **HG nr. 355/2007** *(SSM general + supravegherea sănătății lucrătorilor în ture de noapte)*
10. **Regulamentul (UE) 2016/679 (GDPR)** + **Legea nr. 190/2018** *(protecția datelor medicale — Art. 9 alin. (2) lit. h))*

### 8.B. Acte specifice Asistenților medicali și personalului auxiliar sanitar
11. **OUG nr. 144/2008** *(aprobată cu modificări prin Legea nr. 278/2015)* privind exercitarea profesiei de asistent medical generalist, a profesiei de moașă și a profesiei de asistent medical, precum și organizarea și funcționarea OAMGMAMR
12. **OMS nr. 870/2004** *(Regulamentul privind timpul de muncă în unitățile publice din sectorul sanitar — **Art. 2** program redus 6–7h/zi în secții cu risc; **Art. 13** organizarea activității în 3 ture de 8h sau 2 ture de 12h cu 24h repaus)*
13. **OMS nr. 1.077/2026** *(21 aprilie 2026 — modificări ale OMS nr. 870/2004 privind programul de lucru și programul redus al asistenților medicali)*
14. **Legea nr. 95/2006** (r) *(Titlul IV urgențe/ambulanță/UPU, Titlul VII spitale, Titlul XVI malpraxis)*
15. **HG nr. 153/2018** *(Regulamentul-cadru privind sporurile pentru condiții de muncă — Anexa II Legea 153/2017)*
16. **OMS nr. 1.224/2010** privind aprobarea normativelor de personal pentru asistența medicală în spitale *(raportul asistenți/infirmieri per paturi pe secții și asigurarea continuității pe ture)*
17. **Legea nr. 46/2003** (drepturile pacientului) + **OMS nr. 1.410/2016**
18. **OMS/MAI nr. 1.092/1.500/2006** *(competențele echipajelor de ambulanță / SMURD)* + **OMS nr. 1.706/2007** *(UPU/CPU)*
19. **SSM specific sanitar:** **HG nr. 1.092/2006** *(agenți biologici)* + **OMS nr. 1.101/2016** *(IAAM)* + **OMS nr. 1.761/2021** *(dezinfecție/sterilizare)* + **OMS nr. 1.226/2012** *(deșeuri medicale)* + **Legea nr. 111/1996** *(radiații ionizante — asistenți radiologie 6h/zi)*

---

## Pasul 2 & Pasul 3 — Prevederi ierarhice și audit comparativ (Categoria 8 — Asistenți medicali și personal auxiliar)

### A. Acte generale / comune (Asistenți medicali & auxiliari)
- **Legea nr. 141/2025** (`[INDEXAT]`, `l141`, 90 art., 2026-12-19; **LIPSĂ** din Supabase): Art. XVI–XVII, **Art. XVIII alin. (1)** (munca suplimentară bugetară compensată cu timp liber în 90 zile în 2026), **Art. XVIII alin. (9)** (necompensarea CO 2026 în bani) — *comun cu Categoriile 6, 7 și 12*.
- **Legea nr. 53/2003 — Codul muncii** (`[INCOMPLET]`): **Art. 112–114** (8h/zi, 40h/săpt., max. 48h/săpt.), **Art. 115 alin. (2)** (durata de 12h urmată de 24h repaus — baza legală a turelor 12/24), **Art. 122–123** (ore suplimentare în unități sanitare private), **Art. 125–126** (muncă de noapte 22:00–06:00), **Art. 135, 137, 139, 145** — *comun tuturor categoriilor*.
- **Legea-cadru nr. 153/2017** (`[INCOMPLET]`):
  - **Art. 10, Art. 18, Art. 20** (spor noapte 25%), **Art. 21** (munca suplimentară — derogat în 2026 prin Legea 141/2025 art. XVIII alin. (1)), **Art. 25** (plafon 30% sporuri).
  - **Anexa nr. II — Cap. II**:
    - **Art. 4** *(alin. (1)–(3))*: **spor de până la 15% din salariul de bază pentru activitatea desfășurată în 3 ture** (sau în regim de ture continue 12/24–12/48, alternativ față de sporul de noapte de 25% — interdicția cumulului sporului de tură cu sporul de noapte pentru aceleași ore!) `[DE VERIFICAT PE JUST.RO]`.
    - **Art. 5**: spor de până la **100%** pentru munca prestată în zilele de repaus săptămânal, sărbători legale și alte zile nelucrătoare (în condițiile legii și plafoanelor bugetare anuale) `[DE VERIFICAT PE JUST.RO]`.
    - **Art. 7**: sporuri pentru condiții periculoase/vătămătoare/deosebite (detaliate prin HG 153/2018) `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoria 7*.
- **Acte `[INCOMPLET]` comune:** **OUG nr. 156/2024**, **OUG nr. 89/2025**, **HG nr. 146/2026**, **Legea nr. 227/2015**, **OUG nr. 158/2005**.
- **Acte `[LIPSĂ]` comune:** **Legea nr. 367/2022**, **CCM sector Sănătate**, **Legea nr. 319/2006 + HG nr. 1.425/2006 + HG nr. 355/2007**, **GDPR + Legea nr. 190/2018**.

### B. Acte specifice Asistenților medicali și personalului auxiliar

#### 11. OUG nr. 144/2008 (Exercitarea profesiei de asistent medical / moașă — OAMGMAMR) · Status: `[LIPSĂ]`
- **Art. 1–10**: competențele și activitățile asistentului medical generalist, ale moașei și ale asistentului medical de specialitate `[DE VERIFICAT PE JUST.RO]`.
- **Art. 11–22**: certificatul de membru OAMGMAMR, avizul anual de liberă practică, asigurarea de răspundere civilă profesională, obligația educației medicale continue (EMC) `[DE VERIFICAT PE JUST.RO]`.
- **Art. 58–62**: răspunderea disciplinară profesională în cadrul OAMGMAMR `[DE VERIFICAT PE JUST.RO]`.

#### 12. OMS nr. 870/2004 + OMS nr. 1.077/2026 (Programul în ture și programul redus al asistenților) · Status: `[INCOMPLET]` *(citate în `modules/sectors.js`, `calc-engine.js`, `professions.js`; `[LIPSĂ]` din `mcp-legislatie` și Supabase)*
- **OMS 870/2004 (Anexă — Regulament)**:
  - **Art. 2**: durata zilnică redusă a timpului de muncă (**6 ore/zi** pentru personalul mediu sanitar și auxiliar din anatomie patologică, medicină legală, radiologie/imagistică/radiații ionizante; **7 ore/zi** în alte secții expres prevăzute) `[DE VERIFICAT PE JUST.RO]`.
  - **Art. 13** *(alin. (1)–(4))*: organizarea activității asistenților medicali și personalului auxiliar în unitățile cu paturi în **3 ture de câte 8 ore** (07–15 / 15–23 / 23–07 sau 06–14 / 14–22 / 22–06) **sau în 2 ture de 12 ore urmate de 24 ore liber (12/24–12/48)**, cu aprobarea conducerii unității și consultarea sindicatelor, respectând norma lunară și repausul legal `[DE VERIFICAT PE JUST.RO]`.
- **OMS nr. 1.077/2026** (21.04.2026): actualizări ale principiilor programului redus (6h/zi) și organizării turelor asistenților medicali `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoria 7*.

#### 13. OMS nr. 1.224/2010 + Legea nr. 95/2006 + HG nr. 153/2018 + Legea nr. 46/2003 + SSM medical · Status: `Legea 95/2006` `[INCOMPLET]` / restul `[LIPSĂ]`
- **OMS nr. 1.224/2010**: normativele de personal (numărul minim/maxim de paturi per asistent medical și infirmier pe tură, pe tipuri de secții — ATI, UPU, chirurgie, interne, pediatrie) `[DE VERIFICAT PE JUST.RO]`.
- **Legea nr. 95/2006 (r)** (`[INCOMPLET]`), **HG nr. 153/2018** (`[LIPSĂ]`), **Legea nr. 46/2003 + OMS nr. 1.410/2016** (`[LIPSĂ]`), **OMS/MAI nr. 1.092/1.500/2006 + OMS nr. 1.706/2007** (`[LIPSĂ]`), **HG nr. 1.092/2006 + OMS nr. 1.101/2016 + OMS nr. 1.761/2021 + OMS nr. 1.226/2012 + Legea nr. 111/1996** (`[LIPSĂ]`) — *prevederi detaliate la Categoria 7, comune cu personalul mediu și auxiliar sanitar*.

---

# CATEGORIA 9 — PERSONAL DE PAZĂ, PROTECȚIE ȘI DISPECERAT PRIVAT (LEGEA NR. 333/2003)

*(Agenți de securitate, agenți intervenție, agenți transport valori, operatori dispecerat monitorizare alarmă și șefi de obiectiv/tură din societăți specializate de pază și pază proprie — regim tipic ture 12/24–12/48 sau 24/48)*

## Pasul 1 — Universul complet al actelor normative (Categoria 9)

### 9.A. Acte generale / comune aplicabile Personalului de pază privat
1. **Legea nr. 53/2003** — Codul muncii (r) *(durata normală 8h/zi și 40h/săpt., ture 12/24 art. 115 alin. (2), evidența orelor art. 119, ore suplimentare art. 120–123, spor noapte 25% art. 125–126, repaus săptămânal art. 137, sărbători legale art. 139–142, CO minim 20 zile art. 145, disciplină art. 247–252)*
2. **HG nr. 146/2026** & **OUG nr. 89/2025** *(salariul minim brut 4.325 lei din 01.07.2026 și suma neimpozabilă de 200 lei iulie–decembrie 2026 — cu impact direct în paza privată unde salariul de bază este frecvent ancorat la minimul pe economie)*
3. **Legea nr. 227/2015** — Codul fiscal *(CAS 25%, CASS 10%, impozit 10%, deduceri personale)*
4. **OUG nr. 158/2005** *(concedii și indemnizații de asigurări sociale de sănătate)*
5. **HG nr. 295/2025** *(REGES-ONLINE — registrul general de evidență a salariaților, obligatoriu de la 01.01.2026; a abrogat HG nr. 905/2017)*
6. **Legea nr. 367/2022** privind dialogul social *(CCM la nivel de unitate/sector)*
7. **Legea nr. 165/2018** privind acordarea biletelor de valoare *(tichete de masă)*
8. **OUG nr. 111/2010** *(concediu creștere copil)* + **Legea nr. 210/1999** *(concediu paternal)* + **Legea nr. 202/2002** *(egalitate de șanse și prevenirea hărțuirii)*
9. **Legea nr. 319/2006** + **HG nr. 1.425/2006** + **HG nr. 355/2007** *(obligatoriu examen medical periodic pentru lucrătorii de noapte!)* + **OUG nr. 99/2000** *(temperaturi extreme pentru posturi de pază exterioare)*
10. **Regulamentul (UE) 2016/679 (GDPR)** + **Legea nr. 190/2018** *(protecția datelor — registre acces vizitatori, monitorizare CCTV, dispecerate alarmă, monitorizare salariați art. 5 Legea 190/2018)*
11. **OG nr. 2/2001** *(regimul juridic al contravențiilor aplicabil sancțiunilor din Legea 333/2003)*

### 9.B. Acte specifice Personalului de pază, protecție și dispecerat privat
12. **Legea nr. 333/2003** (republicată, **modificată în 2026 prin OUG nr. 7/2026 și OUG nr. 37/2026**) privind paza obiectivelor, bunurilor, valorilor și protecția persoanelor
13. **HG nr. 301/2012** pentru aprobarea Normelor metodologice de aplicare a Legii nr. 333/2003 *(planul de pază, atestarea agenților, organizarea posturilor, dispecerate, transport valori, registre obligatorii)*
14. **OMAI nr. 52/2002** *(și normele subsecvente de atestare/pregătire profesională a agenților de securitate și personalului de pază)*
15. **Legea nr. 295/2004** (republicată) *(pentru agenții de pază și transport valori înarmați — condiții de dotare, păstrare, port și folosire a armelor de serviciu)*
16. **Legea nr. 17/1996** *(Cap. III — Uzul de armă, în cazul agenților de pază înarmați)*
17. **Legea nr. 4/2008** *(Art. 27 alin. (1)–(1¹): obligațiile și răspunderea contravențională a societăților de pază și personalului de ordine și siguranță la competiții sportive)*

---

## Pasul 2 & Pasul 3 — Prevederi ierarhice și audit comparativ (Categoria 9 — Pază privată)

### A. Acte generale / comune (Pază privată)
- **Legea nr. 53/2003 — Codul muncii** (`[INCOMPLET]` — citată în `modules/sectors.js`, `[LIPSĂ]` din `mcp-legislatie` și Supabase):
  - **Art. 112–115** *(în special **Art. 115 alin. (2)** — durata zilnică de 12 ore urmată de repaus de 24 ore)*, **Art. 119** *(obligația angajatorului de a ține evidența orelor cu ora de începere și sfârșit a programului — esențial pentru turele de pază)*, **Art. 120–123** *(ore suplimentare: compensare în 90 zile calendaristice sau spor minim 75%)*, **Art. 125–126** *(muncă de noapte 22:00–06:00: spor minim 25% sau reducere cu 1h)*, **Art. 137** *(repaus săptămânal 48h consecutive + spor negociat pentru weekend)*, **Art. 139–142** *(sărbători legale: timp liber în 30 zile sau spor minim 100%)*, **Art. 145** *(CO minim 20 zile lucrătoare)* `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoriile 10 și 11*.
- **Acte `[INDEXAT]` comune (`mcp-legislatie`, lipsă Supabase):** **OG nr. 2/2001** (`og2`, 53 art., 2026-03-27).
- **Acte `[INCOMPLET]` comune:** **HG nr. 146/2026**, **OUG nr. 89/2025**, **Legea nr. 227/2015**, **OUG nr. 158/2005**.
- **Acte `[LIPSĂ]` comune:** **HG nr. 295/2025** (REGES-ONLINE), **Legea nr. 367/2022**, **Legea nr. 165/2018**, **OUG nr. 111/2010**, **Legea nr. 210/1999**, **Legea nr. 202/2002**, **Legea nr. 319/2006 + HG nr. 1.425/2006 + HG nr. 355/2007 + OUG nr. 99/2000**, **GDPR + Legea nr. 190/2018**.

### B. Acte specifice Personalului de pază privat

#### 12. Legea nr. 333/2003 (r, actualizată 2026 prin OUG nr. 7/2026 și OUG nr. 37/2026) · Status: `[LIPSĂ]` *(lipsește complet din `mcp-legislatie/acte.json` și din Supabase)*
- **Art. 1–5**: obligația asigurării pazei obiectivelor/bunurilor/valorilor, planul de pază și avizarea de către poliție `[DE VERIFICAT PE JUST.RO]`.
- **Art. 19–22**: societățile specializate de pază și protecție, licențierea, dispeceratele de monitorizare a sistemelor de alarmare `[DE VERIFICAT PE JUST.RO]`.
- **Art. 36–41**: condițiile de angajare, atestare profesională, aviz poliție, dotarea cu uniformă, ecuson, baston, spray iritant-lacrimogen și arme de foc `[DE VERIFICAT PE JUST.RO]`.
- **Art. 46–48**: **obligațiile personalului de pază în timpul serviciului** (cunoașterea postului, verificarea accesului, legitimare la intrare, predare-primire post/armament, interdicția părăsirii postului, a consumului de alcool, a somnului în post, sesizarea poliției/112) `[DE VERIFICAT PE JUST.RO]`.
- **Art. 49¹–49⁹** *(capitol nou introdus prin **OUG nr. 37/2026**, în vigoare din 6 mai 2026)*: evaluarea de risc la securitate fizică și **Fișa de securitate (`art. 49⁹`)** *(obligația fișei de securitate se aplică de la intrarea în vigoare a modificărilor la HG nr. 301/2012, conform art. VI OUG 37/2026)* `[DE VERIFICAT PE JUST.RO]`.
- **Art. 58–60 & Art. 63¹**: contravenții (inclusiv noul prag **10.000–20.000 lei** introdus în 2026) și posibilitatea plății a **½ din minim în 15 zile** (`art. 63¹`, introdus prin **OUG nr. 7/2026**) `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR și IGJR*.

#### 13. HG nr. 301/2012 + OMAI nr. 52/2002 + Legea nr. 295/2004 + Legea nr. 17/1996 + Legea nr. 4/2008
- **HG nr. 301/2012** (`[LIPSĂ]`): Norme metodologice — structura planului de pază, registre de serviciu (proces-verbal predare-primire post, registru acces persoane/auto, registru control, registru evenimente), reguli dispecerate și echipaje de intervenție (timpi de reacție), transport valori `[DE VERIFICAT PE JUST.RO]` — *comun cu IGPR și IGJR*.
- **OMAI nr. 52/2002** (`[LIPSĂ]`): normele de pregătire și atestare profesională a personalului de pază `[DE VERIFICAT PE JUST.RO]`.
- **Legea nr. 295/2004 (r)** (`[INDEXAT]`, `l295`, 141 art., 2026-03-27): regimul armelor letale/neletale de serviciu ale agenților de pază — *comun cu IGPF, IGPR, IGJR*.
- **Legea nr. 17/1996** (`[LIPSĂ]`): Cap. III — uzul de armă de către agenții de pază înarmați `[DE VERIFICAT PE JUST.RO]`.
- **Legea nr. 4/2008** (`[INDEXAT]`, `l4`, 65 art., 2026-07-23): **Art. 27 alin. (1)** (obligațiile personalului de ordine și siguranță în arene: amendă 100–500 lei) și **Art. 27 alin. (1¹)** (contravențiile societăților de pază) — *comun cu IGPR și IGJR*.

---

# CATEGORIA 10 — TRANSPORTURI RUTIERE / ȘOFERI PROFESIONIȘTI / LOGISTICĂ

*(Conducători auto transport marfă >3,5t / transport persoane >9 locuri — național și internațional — curierat/distribuție, transport mărfuri periculoase ADR, transport taxi/alternativ, personal logistică în ture)*

## Pasul 1 — Universul complet al actelor normative (Categoria 10)

### 10.A. Acte generale / comune aplicabile Șoferilor profesioniști / Logistică
1. **Legea nr. 53/2003** — Codul muncii (r) *(CIM, delegare/detașare art. 43–46, timp de muncă art. 111–115, evidență ore art. 119, ore suplimentare art. 120–123, spor noapte art. 125–126, repaus art. 135/137, sărbători legale art. 139–142, CO art. 145)*
2. **HG nr. 146/2026** & **OUG nr. 89/2025** *(salariu minim brut 4.325 lei din 01.07.2026, 200 lei netaxabili)*
3. **Legea nr. 227/2015** — Codul fiscal *(CAS 25%, CASS 10%, impozit 10% + **Art. 76 alin. (2) lit. k) și alin. (4) lit. h)**: plafonul neimpozabil al indemnizației de delegare/detașare — diurna șoferilor în limita a 3 salarii de bază / 2,5× nivelul legal)*
4. **OUG nr. 158/2005** *(concedii medicale)*
5. **HG nr. 295/2025** *(REGES-ONLINE)*
6. **Legea nr. 367/2022** *(dialog social)* + **Legea nr. 165/2018** *(bilete de valoare)* + **OUG nr. 111/2010** *(creștere copil)* + **Legea nr. 210/1999** *(concediu paternal)*
7. **Legea nr. 319/2006** + **HG nr. 1.425/2006** + **HG nr. 355/2007** *(SSM + control medical și aviz psihologic de siguranța circulației)*
8. **Regulamentul (UE) 2016/679 (GDPR)** + **Legea nr. 190/2018** *(**Art. 5**: condițiile legale ale monitorizării electronice prin GPS / telemetrie / tahograf a salariaților)*

### 10.B. Acte specifice Transporturilor rutiere și timpilor de conducere/odihnă
9. **Regulamentul (CE) nr. 561/2006** *(consolidat cu **Regulamentul (UE) 2020/1054** — Pachetul Mobilitate 1 — și **Regulamentul (UE) 2024/1258** — transport ocazional de călători)* privind perioadele de conducere, pauzele și perioadele de repaus
10. **Regulamentul (UE) nr. 165/2014** privind tahografele în transportul rutier *(card tahograf, descărcare date, tahograf inteligent G2V2)*
11. **HG nr. 38/2008** privind organizarea timpului de muncă al persoanelor care efectuează activități mobile de transport rutier *(transpunerea Directivei 2002/15/CE — max. 48h/săpt. medie, max. 60h/săpt. absolut, max. 10h/24h când se prestează muncă de noapte)*
12. **OG nr. 37/2007** *(actualizată cu OUG nr. 221/2020 și modificările ulterioare)* privind stabilirea cadrului de aplicare a regulilor privind perioadele de conducere, pauzele și perioadele de odihnă și controlul ISCTR/Poliție Rutieră
13. **OG nr. 27/2011** privind transporturile rutiere *(licență comunitară, copie conformă, atestate profesionale CPI/CPC, manager transport)*
14. **OMT nr. 980/2011** pentru aprobarea Normelor metodologice privind aplicarea prevederilor referitoare la organizarea și efectuarea transporturilor rutiere
15. **HG nr. 69/2012** privind stabilirea încălcărilor cu caracter contravențional ale prevederilor OG nr. 27/2011 și sancțiunile aplicabile
16. **Legea nr. 16/2017** privind detașarea salariaților în cadrul prestării de servicii transnaționale *(regimul detașării șoferilor internaționali în UE — declarații IMI, salariu minim stat gazdă)*
17. **Legea nr. 38/2003** privind transportul în regim de taxi și în regim de închiriere *(+ OUG 49/2019 pentru transport alternativ, dacă e cazul)*
18. **OUG nr. 195/2002 (r)** + **HG nr. 1.391/2006 (Regulament)** *(Codul rutier)*
19. **HG nr. 1.175/2007** + **Normele ADR** *(transportul rutier al mărfurilor periculoase)*
20. **Legea nr. 132/2017** (RCA) + **OG nr. 15/2002** (rovinietă) + **HG nr. 1.061/2008** (transport deșeuri)

---

## Pasul 2 & Pasul 3 — Prevederi ierarhice și audit comparativ (Categoria 10 — Transporturi / Șoferi)

### A. Acte generale / comune (Transporturi / Șoferi)
- **Legea nr. 53/2003 — Codul muncii** (`[INCOMPLET]`): Art. 43–46 (delegare/detașare), Art. 111–115, 119, 120–126, 135, 137, 139–142, 145 `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoriile 9 și 11*.
- **Legea nr. 227/2015 — Codul fiscal** (`[INCOMPLET]`): **Art. 76 alin. (2) lit. k) și alin. (4) lit. h)** — plafonarea neimpozabilă a diurnei șoferilor (3 salarii de bază corespunzătoare locului de muncă ocupat, corelat cu 2,5× nivelul instituțiilor publice) `[DE VERIFICAT PE JUST.RO]`.
- **Acte `[INCOMPLET]` comune:** **HG nr. 146/2026**, **OUG nr. 89/2025**, **OUG nr. 158/2005**.
- **Acte `[LIPSĂ]` comune:** **HG nr. 295/2025**, **Legea nr. 367/2022**, **Legea nr. 165/2018**, **OUG nr. 111/2010**, **Legea nr. 210/1999**, **Legea nr. 319/2006 + HG nr. 1.425/2006 + HG nr. 355/2007**, **GDPR + Legea nr. 190/2018 (Art. 5 — monitorizare GPS/tahograf)**.

### B. Acte specifice Transporturilor rutiere

#### 9. Regulamentul (CE) nr. 561/2006 (consolidat 2020/1054 & 2024/1258) & Regulamentul (UE) nr. 165/2014 · Status: `[LIPSĂ]` *(acte UE direct aplicabile în România, lipsesc din catalogul Pontaj Ture)*
- **Reg. (CE) 561/2006**:
  - **Art. 6** *(alin. (1)–(3))*: durata de conducere zilnică max. **9 ore** (extinsă la **10 ore** de cel mult 2 ori/săptămână); săptămânală max. **56 ore**; bi-săptămânală max. **90 ore** `[DE VERIFICAT PE EUR-LEX]`.
  - **Art. 7**: pauză neîntreruptă de minimum **45 de minute** după 4,5 ore de conducere (sau fracționată 15 min + 30 min; reguli flexibile din 2024 pentru transport ocazional de persoane prin Reg. 2024/1258) `[DE VERIFICAT PE EUR-LEX]`.
  - **Art. 8** *(alin. (1)–(8a))*: repaus zilnic normal **11 ore** (sau fracționat 3h+9h) / redus **9 ore** (max. 3 ori între două repausuri săptămânale); repaus săptămânal normal **45 ore** / redus **24 ore** (cu compensare în bloc în 3 săptămâni); interdicția efectuării repausului săptămânal normal de 45h în cabină; întoarcerea șoferului acasă la 4 săptămâni `[DE VERIFICAT PE EUR-LEX]`.
- **Reg. (UE) 165/2014**: **Art. 34–36** — utilizarea cardului de conducător auto, înregistrarea manuală a trecerii frontierelor, prezentarea datelor pe ultimele 56 de zile (termen aplicabil din 31.12.2024!), descărcare card (28 zile) / memorie tahograf (90 zile) `[DE VERIFICAT PE EUR-LEX]`.

#### 10. HG nr. 38/2008 (Timpul de muncă al lucrătorilor mobili) & OG nr. 37/2007 (Control & sancțiuni ISCTR) · Status: `[LIPSĂ]`
- **HG 38/2008**:
  - **Art. 3**: definirea timpului de muncă (conducere + încărcare/descărcare + întreținere + formalități) distinct de perioada de disponibilitate și pauze `[DE VERIFICAT PE JUST.RO]`.
  - **Art. 4** *(alin. (1)–(2))*: durata medie săptămânală max. **48 ore** (pe perioadă de referință de 4 luni), cu plafon absolut de **60 ore/săptămână** `[DE VERIFICAT PE JUST.RO]`.
  - **Art. 5**: pauze obligatorii pentru lucrătorii mobili (30 min la 6–9h de muncă; 45 min la >9h) `[DE VERIFICAT PE JUST.RO]`.
  - **Art. 7**: **munca de noapte** — dacă lucrătorul mobil prestează muncă în intervalul de noapte (00:00–04:00), durata zilnică a timpului de muncă **nu poate depăși 10 ore în fiecare perioadă de 24 ore**! `[DE VERIFICAT PE JUST.RO]`.
- **OG 37/2007**: **Art. 1, Art. 4, Art. 8–9** — coordonarea națională de către ISCTR, categoriile de contravenții foarte grave/grave/minore și sancțiunile pe depășirea timpilor de conducere/tahograf `[DE VERIFICAT PE JUST.RO]`.

#### 11. OG nr. 27/2011 + OMT nr. 980/2011 + HG nr. 69/2012 + Legea nr. 16/2017 + Legea nr. 38/2003 · Status: `[LIPSĂ]`
- **OG 27/2011**, **OMT 980/2011**, **HG 69/2012**: licențiere, atestate profesionale șoferi, sancțiuni transport rutier `[DE VERIFICAT PE JUST.RO]`.
- **Legea 16/2017**: detașarea transnațională a șoferilor internaționali în UE `[DE VERIFICAT PE JUST.RO]`.
- **Legea 38/2003**: transport taxi / închiriere `[DE VERIFICAT PE JUST.RO]`.

#### 12. Acte rutiere `[INDEXAT]` în `mcp-legislatie` (dar `[LIPSĂ]` din Supabase)
- **OUG nr. 195/2002 (r)** (`oug195`, 165 art., 2026-12-20) + **HG nr. 1.391/2006 + Regulament** (`hg1391`/`reg1391`, 237 art.) — *comun cu IGPF, IGPR, Poliția Locală*.
- **HG nr. 1.175/2007 + Norme ADR** (`hg1175`/`norme1175`, 51 art., 2026-09-17) — transport rutier mărfuri periculoase — *comun cu IGPR*.
- **Legea nr. 132/2017** (`l132`, RCA), **OG nr. 15/2002** (`og15`, rovinietă), **HG nr. 1.061/2008** (`hg1061`, transport deșeuri) — *comun cu IGPR*.

---

# CATEGORIA 11 — SECTOR PRIVAT GENERAL & INDUSTRIE ÎN TURE (3×8H, 4/2, 8H L–V)

*(Salariați cu contract individual de muncă din sectorul privat: birou 8h L–V, producție/industrie 3 schimburi × 8h, port/energie/retail în ture 12/24, 4/2 sau program inegal)*

## Pasul 1 — Universul complet al actelor normative (Categoria 11)

### 11.A. Acte generale / fundamentale de muncă, salarizare, concedii, SSM și protecția datelor
1. **Legea nr. 53/2003** — Codul muncii (republicată, actualizată 2026) *(actul organic integral al relațiilor de muncă în sectorul privat)*
2. **HG nr. 146/2026** *(salariul de bază minim brut pe țară garantat în plată = **4.325 lei/lună** de la 1 iulie 2026, pentru 165,333 ore/lună în medie)*
3. **OUG nr. 89/2025** *(facilitatea fiscală de **200 lei neimpozabili** din salariul minim brut pentru perioada iulie–decembrie 2026)*
4. **Legea nr. 227/2015** — Codul fiscal *(CAS 25%, CASS 10%, impozit pe venit 10%, deduceri personale de bază și suplimentare, CAM 2,25%, regim beneficii extrasalariale)*
5. **Legea nr. 141/2025** *(**Art. II** — modificări fiscale 2025–2026 aduse Codului fiscal aplicabile și sectorului privat)*
6. **OUG nr. 158/2005** privind concediile și indemnizațiile de asigurări sociale de sănătate *(stagiu minim 6 luni din ultimele 12, procente 75% / 85% / 100%, suportare angajator zilele 1–5 vs FNUASS din ziua 6)*
7. **HG nr. 295/2025** privind Registrul general de evidență a salariaților — **REGES-ONLINE** *(obligatoriu de la 01.01.2026; a abrogat HG nr. 905/2017; notă judiciară 2026: hotărâre nedefinitivă de anulare în primă instanță la CA Constanța din 02.04.2026, fără efecte până la recurs)*
8. **Legea nr. 367/2022** privind dialogul social *(negocierea colectivă obligatorie la angajatorii cu ≥10 salariați, CCM la nivel de unitate/sector, reprezentanții salariaților)*
9. **Legea nr. 81/2018** privind reglementarea activității de telemuncă *(clauze obligatorii program/evidență ore/SSM)*
10. **Legea nr. 165/2018** privind acordarea biletelor de valoare *(tichete de masă — maxim 1/zi lucrată, tichete culturale, de creșă, de vacanță)*
11. **OUG nr. 111/2010** privind concediul și indemnizația lunară pentru creșterea copiilor
12. **OUG nr. 96/2003** privind protecția maternității la locurile de muncă *(interdicția muncii de noapte pentru gravide/lăuze/mame care alăptează, reducere program cu ¼, concediu risc maternal)*
13. **Legea nr. 210/1999** privind concediul paternal *(10 zile lucrătoare + 5 zile curs puericultură)*
14. **Legea nr. 202/2002** (r) privind egalitatea de șanse și tratament + **HG nr. 970/2023** *(Metodologia privind prevenirea și combaterea hărțuirii pe criteriul de sex și a hărțuirii morale la locul de muncă)*
15. **Legea nr. 108/1999** (r) pentru înființarea și organizarea Inspecției Muncii *(controlul pontajului, al orelor suplimentare și al muncii nedeclarate)*
16. **Legea nr. 319/2006** (SSM) + **HG nr. 1.425/2006** (Norme SSM) + **HG nr. 355/2007** (supravegherea sănătății — obligatorie pentru munca de noapte!) + **OUG nr. 99/2000** (temperaturi extreme) + **HG nr. 1.091/2006** (cerințe minime SSM pentru locul de muncă)
17. **Regulamentul (UE) 2016/679 (GDPR)** + **Legea nr. 190/2018** *(Art. 4 prelucrare CNP, Art. 5 monitorizare electronică/pontaj biometric/video salariați)*

---

## Pasul 2 & Pasul 3 — Prevederi ierarhice și audit comparativ (Categoria 11 — Privat & Industrie)

### Prevederi ierarhice detaliate — Legea nr. 53/2003 (Codul muncii) · Status: `[INCOMPLET]` *(citată în `modules/sectors.js`, `holidays-data.json`, `guides.js`, `calculator-salariu.html`; monitorizat doar URL secundar REGES; **LIPSĂ** din `mcp-legislatie/acte.json` și Supabase!)*
- **Art. 17** *(alin. (3) lit. l))*: informarea prealabilă obligatorie privind durata normală a muncii, condițiile de efectuare și compensare/plată a orelor suplimentare și organizarea muncii în schimburi `[DE VERIFICAT PE JUST.RO]`.
- **Art. 111–112** *(alin. (1))*: definirea timpului de muncă; durata normală **8 ore/zi și 40 ore/săptămână**.
- **Art. 113–115**: repartizarea uniformă/inegală a timpului de muncă; **Art. 114** durata maximă legală **48 ore/săptămână**, inclusiv orele suplimentare, ca medie pe perioada de referință (4 luni, extinsă până la 6 sau 12 luni prin CCM); **Art. 115 alin. (2)** durata zilnică de **12 ore** urmată obligatoriu de **24 de ore repaus** `[DE VERIFICAT PE JUST.RO]`.
- **Art. 119** *(alin. (1)–(2))*: obligația angajatorului de a ține la locul de muncă **evidența orelor de muncă prestate zilnic de fiecare salariat, cu evidențierea orelor de începere și de sfârșit ale programului de lucru** *(baza legală directă a aplicației Pontaj Ture!)* `[DE VERIFICAT PE JUST.RO]`.
- **Art. 120–123**: munca suplimentară — necesită acordul salariatului (cu excepția forței majore); **Art. 122 alin. (1)** compensare cu ore libere plătite în următoarele **90 de zile calendaristice**; **Art. 123 alin. (1)–(2)** dacă nu e posibilă compensarea, **spor negociat de minimum 75% din salariul de bază** `[DE VERIFICAT PE JUST.RO]`.
- **Art. 125–128**: **munca de noapte (22:00–06:00)** — salariat de noapte (≥3 ore/noapte sau ≥30% din timpul lunar de lucru); **Art. 126** alegere între program redus cu 1h/zi sau **spor de minimum 25% din salariul de bază**; **Art. 127** examen medical gratuit înainte și periodic; **Art. 128** interdicție pentru tineri <18 ani și protecție gravide/lăuze `[DE VERIFICAT PE JUST.RO]`.
- **Art. 134–138**: pauza de masă (la >6h/zi), **Art. 135** repaus zilnic minim **12 ore** (minim **8 ore** în munca în schimburi la schimbarea turei), **Art. 136** munca în schimburi, **Art. 137** repaus săptămânal **48 ore consecutive** (de regulă S–D; dacă se acordă în alte zile → **spor la salariu stabilit prin CCM/CIM**!) `[DE VERIFICAT PE JUST.RO]`.
- **Art. 139–143**: **sărbătorile legale nelucrătoare** (1–2 ian., 6–7 ian., 24 ian., Vinerea Mare, Paște 2 zile, 1 mai, 1 iun., Rusalii 2 zile, 15 aug., 30 nov., 1 dec., 25–26 dec.); **Art. 142** pentru munca în sărbători legale (unități cu foc continuu/servicii esențiale): compensare cu timp liber în **30 de zile** sau **spor de minimum 100% din salariul de bază** `[DE VERIFICAT PE JUST.RO]`.
- **Art. 144–153¹**: **concediul de odihnă anual** — minim **20 de zile lucrătoare** (`Art. 145 alin. (1)`), sărbătorile legale și CM/maternitate NU se scad din CO (`Art. 145 alin. (3)–(4)`), efectuare în 18 luni din anul următor (`Art. 146`), concediu suplimentar min. 3 zile condiții grele/periculoase (`Art. 147`), **concediu de îngrijitor** 5 zile lucrătoare/an (`Art. 152¹`) și absențe pentru urgențe familiale 10 zile/an (`Art. 152²`) `[DE VERIFICAT PE JUST.RO]`.
- **Art. 159–171**: salariul, salariul minim brut garantat (`Art. 164`), interdicția reținerilor ilegale; **Art. 247–252**: răspunderea disciplinară și cercetarea disciplinară prealabilă `[DE VERIFICAT PE JUST.RO]`.

### Auditul celorlalte acte (Categoria 11)
- **`[INDEXAT]` (1 act în `mcp-legislatie`, lipsă Supabase):** **Legea nr. 141/2025** (`l141`, **Art. II** — modificări Cod fiscal).
- **`[INCOMPLET]` (5 acte — citate în aplicație, lipsă `mcp-legislatie` și Supabase):** **Legea nr. 53/2003**, **HG nr. 146/2026**, **OUG nr. 89/2025**, **Legea nr. 227/2015**, **OUG nr. 158/2005**.
- **`[LIPSĂ]` (17 acte):** **HG nr. 295/2025** (REGES-ONLINE), **Legea nr. 367/2022**, **Legea nr. 81/2018**, **Legea nr. 165/2018**, **OUG nr. 111/2010**, **OUG nr. 96/2003**, **Legea nr. 210/1999**, **Legea nr. 202/2002**, **HG nr. 970/2023**, **Legea nr. 108/1999**, **Legea nr. 319/2006**, **HG nr. 1.425/2006**, **HG nr. 355/2007**, **OUG nr. 99/2000**, **HG nr. 1.091/2006**, **GDPR**, **Legea nr. 190/2018**.

---

# CATEGORIA 12 — SECTOR BUGETAR GENERAL — ADMINISTRAȚIE PUBLICĂ (FP & PERSONAL CONTRACTUAL)

*(Funcționari publici din ministere, agenții, prefecturi, primării, consilii județene și personal contractual din instituții și autorități publice — program standard 8h/zi L–V sau ture/permanență în servicii publice)*

## Pasul 1 — Universul complet al actelor normative (Categoria 12)

### 12.A. Acte generale / comune aplicabile Sectorului bugetar — Administrație
1. **OUG nr. 57/2019** — Codul administrativ *(Partea a VI-a — Statutul funcționarilor publici, precum și dispoziții aplicabile personalului contractual din autorități și instituții publice)*
2. **Legea-cadru nr. 153/2017** privind salarizarea personalului plătit din fonduri publice *(Cap. I–III, Art. 10 gradații, Art. 11 UAT, Art. 18 indemnizație hrană, Art. 20 noapte 25%, Art. 21 ore suplimentare 60 zile / 75%, Art. 25 plafon 30% sporuri, **Anexa nr. VIII — Familia ocupațională „Administrație”**)*
3. **Legea nr. 141/2025** *(**Art. XVI–XXIV**: plafonare salarii de bază și sporuri în 2026; **Art. XVIII alin. (1)** compensare ore suplimentare și SDSL **exclusiv cu timp liber în 90 zile**; **Art. XVIII alin. (9)** necompensarea în bani a CO 2026; Art. XXII suspendarea concursurilor pe posturi vacante în 2026)*
4. **Legea nr. 53/2003** — Codul muncii *(aplicare directă pentru personalul contractual; aplicare supletivă pentru funcționarii publici potrivit art. 367 OUG 57/2019)*
5. **OUG nr. 156/2024**, **OUG nr. 89/2025** și **HG nr. 146/2026**
6. **Legea nr. 227/2015** — Codul fiscal
7. **OUG nr. 158/2005** *(concedii și indemnizații medicale)*
8. **HG nr. 250/1992** (republicată) privind concediul de odihnă și alte concedii ale salariaților din administrația publică, regiile autonome cu specific deosebit și unitățile bugetare *(21 zile lucrătoare <10 ani vechime; 25 zile lucrătoare ≥10 ani vechime; CO suplimentar; zile libere evenimente familiale)*
9. **HG nr. 917/2017** pentru aprobarea Regulamentului-cadru privind stabilirea locurilor de muncă și procentelor sporului pentru condiții de muncă vătămătoare/periculoase *(Familia ocupațională „Administrație”)*
10. **HG nr. 295/2025** *(REGES-ONLINE — aplicabil personalului contractual din instituții publice)*
11. **Legea nr. 367/2022** *(dialogul social — acorduri colective pentru funcționari publici și CCM pentru personal contractual)*
12. **Legea nr. 81/2018** *(telemuncă — pentru personal contractual; pentru FP se aplică regimul muncii la domiciliu/telemuncii din **art. 374¹ OUG 57/2019**)*
13. **OUG nr. 111/2010** *(creștere copil)* + **OUG nr. 96/2003** *(protecția maternității)* + **Legea nr. 210/1999** *(concediu paternal)* + **Legea nr. 202/2002** & **HG nr. 970/2023** *(egalitate de șanse & prevenirea hărțuirii)*
14. **Legea nr. 161/2003** *(incompatibilități și conflicte de interese)* + **Legea nr. 176/2010** *(declarații de avere și interese)*
15. **Legea nr. 319/2006** + **HG nr. 1.425/2006** + **HG nr. 355/2007** *(SSM)*
16. **Regulamentul (UE) 2016/679 (GDPR)** + **Legea nr. 190/2018** *(protecția datelor în administrația publică)*

---

## Pasul 2 & Pasul 3 — Prevederi ierarhice și audit comparativ (Categoria 12 — Bugetar general)

- **Legea nr. 141/2025** (`[INDEXAT]`, `l141`, 90 art., 2026-12-19; **LIPSĂ** din Supabase):
  - **Art. XVI–XVII**: înghețarea în 2026 a salariilor de bază și sporurilor cel mult la nivelul lunii decembrie 2025.
  - **Art. XVIII alin. (1)**: **derogare 2026 de la art. 21 alin. (2)–(6) Legea 153/2017** — orele suplimentare și munca în SDSL în sectorul bugetar general se compensează **numai cu timp liber corespunzător în următoarele 90 de zile** (fără plată).
  - **Art. XVIII alin. (9)**: nu se acordă compensare în bani la încetarea raporturilor de muncă/serviciu pentru concediile neefectuate aferente anului 2026.
  - **Art. XXII**: suspendarea ocupării posturilor vacante prin concurs în 2026 (cu excepțiile legale).
  - **Art. XXIV**: neacordarea de ajutoare/indemnizații la pensionare în 2026.
- **OUG nr. 57/2019 — Codul administrativ** (`[INCOMPLET]` — citată în `modules/sectors.js`, `[LIPSĂ]` din `mcp-legislatie` și Supabase):
  - **Art. 367**: completarea Codului administrativ cu legislația muncii (Codul muncii) în măsura în care nu contravine statutului FP.
  - **Art. 374¹**: posibilitatea desfășurării activității funcționarilor publici în regim de telemuncă (până la 5 zile/lună, în condițiile legii) `[DE VERIFICAT PE JUST.RO]`.
  - **Art. 412–422**: drepturile FP — salariu, **Art. 419** durata normală a timpului de lucru (8h/zi, 40h/săpt.), compensarea orelor suplimentare, **Art. 421** concediul de odihnă și alte concedii `[DE VERIFICAT PE JUST.RO]`.
  - **Art. 490–499**: răspunderea disciplinară a FP `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoria 6*.
  - **Art. 538–562** *(Partea a VI-a, Titlul III)*: regimul juridic al personalului contractual din autoritățile și instituțiile publice `[DE VERIFICAT PE JUST.RO]`.
- **Legea-cadru nr. 153/2017** (`[INCOMPLET]`): Art. 10, 11, 18, 20 (noapte 25%), 21 (ore suplimentare — derogat în 2026 prin Legea 141/2025), 25 (plafon 30% sporuri), **Anexa nr. VIII** `[DE VERIFICAT PE JUST.RO]`.
- **HG nr. 250/1992 (r)** (`[LIPSĂ]`): **Art. 1–7** (CO 21 zile lucrătoare <10 ani / 25 zile lucrătoare ≥10 ani), **Art. 24–25** (zile libere plătite pentru evenimente familiale) `[DE VERIFICAT PE JUST.RO]` — *comun cu Categoria 6*.
- **HG nr. 917/2017** (`[LIPSĂ]`): condițiile de acordare a sporului pentru condiții vătămătoare (cu plafonarea specifică 2025–2026 din OUG 156/2024 / Legea 141/2025) `[DE VERIFICAT PE JUST.RO]`.
- **Acte `[INCOMPLET]` comune:** **Legea nr. 53/2003**, **OUG nr. 156/2024**, **OUG nr. 89/2025**, **HG nr. 146/2026**, **Legea nr. 227/2015**, **OUG nr. 158/2005**.
- **Acte `[LIPSĂ]` comune:** **HG nr. 295/2025**, **Legea nr. 367/2022**, **Legea nr. 81/2018**, **OUG nr. 111/2010**, **OUG nr. 96/2003**, **Legea nr. 210/1999**, **Legea nr. 202/2002**, **HG nr. 970/2023**, **Legea nr. 161/2003**, **Legea nr. 176/2010**, **Legea nr. 319/2006 + HG nr. 1.425/2006 + HG nr. 355/2007**, **GDPR + Legea nr. 190/2018**.

---
# Tabel istoric pe categorii la `b92e86e`
# TABEL SUMAR FINAL PE CATEGORII (TOATE CELE 12 CATEGORII)

> **Notă de calcul:** Numărarea este efectuată pe **acte normative distincte** la nivelul fiecărei categorii (un act general precum `Legea 53/2003` sau `Legea 141/2025` apare în totalul fiecărei categorii căreia i se aplică; `HG 1.391/2006 + Regulamentul` și `HG 1.175/2007 + Normele ADR` sunt numărate câte 1 act normativ). În **Supabase** (`hhrrurdxryblpsifksuk`), numărul de acte indexate este în prezent **`0`** pentru toate cele 12 categorii.

| Categorie | Total acte necesare | Indexate (`mcp-legislatie`) | Incomplete | Lipsă |
|---|---:|---:|---:|---:|
| **1. Poliția de Frontieră Română (IGPF / MAI)** | 57 | 16 | 12 | 29 |
| **2. Poliția Română (IGPR / MAI)** | 77 | 24 | 16 | 37 |
| **3. Jandarmeria Română (IGJR / MAI)** | 56 | 15 | 15 | 26 |
| **4. Pompieri / ISU (IGSU / MAI)** | 47 | 6 | 12 | 29 |
| **5. Administrația Națională a Penitenciarelor (ANP)** | 34 | 4 | 9 | 21 |
| **6. Poliția Locală (UAT — Legea 155/2010)** | 39 | 12 | 10 | 17 |
| **7. Medici (Sănătate — 7h + gărzi)** | 30 | 1 | 10 | 19 |
| **8. Asistenți medicali și personal auxiliar sanitar** | 30 | 1 | 10 | 19 |
| **9. Personal de pază, protecție și dispecerat privat** | 24 | 3 | 5 | 16 |
| **10. Transporturi rutiere / Șoferi profesioniști** | 30 | 6 | 5 | 19 |
| **11. Sector privat general & Industrie în ture** | 23 | 1 | 5 | 17 |
| **12. Sector bugetar general — Administrație publică** | 26 | 1 | 8 | 17 |

---

# PLAN INIȚIAL DE SINCRONIZARE (`mcp-legislatie/acte.json` & SUPABASE)

Pentru a aduce **Pontaj Ture** la acoperire legislativă completă și verificabilă pe `legislatie.just.ro`, lista deduplicată de acte de adăugat / reconsolidat este grupată în **4 valuri de prioritate**:

### Valul P0 — Critice pentru calculul pontajului, turelor, normelor, sporurilor și concediilor
1. `Legea nr. 53/2003` (Codul muncii)
2. `Legea-cadru nr. 153/2017` (inclusiv Anexele II, VI, VIII)
3. `Legea nr. 227/2015` (Codul fiscal — Titlul IV, V)
4. `HG nr. 146/2026` (salariu minim brut 4.325 lei)
5. `OUG nr. 89/2025` (facilitate 200 lei & măsuri 2026)
6. `OUG nr. 156/2024` & `OUG nr. 4/2025` & `OUG nr. 115/2023` (art. III munca suplimentară/SDSL)
7. `OUG nr. 158/2005` (concedii medicale)
8. `OUG nr. 57/2019` (Codul administrativ)
9. `HG nr. 250/1992` (concedii administrație publică)
10. `OMAI nr. 577/2008` (program lucru polițiști MAI)
11. `OMAI nr. 4/2015` (majorare SDSL MAI)
12. `OMAI nr. 125/2025` & `OMAI nr. 23/2026` (procedură plată ore suplimentare MAI 2025–2026)
13. `HG nr. 1.578/2002` & `OMAI nr. 438/2003` (concedii polițiști MAI)
14. `HG nr. 442/1992` (concedii cadre militare MAI)
15. `HG nr. 604/2021` (concedii ANP) & `OMJ nr. 778/C/2026` (plată ore suplimentare ANP 2026)
16. `OMS nr. 870/2004` + `OMS nr. 1.077/2026` + `OMS nr. 1.775/2026` (timp de muncă și gărzi Sănătate)
17. `HG nr. 153/2018` (sporuri Sănătate) & `HG nr. 917/2017` (sporuri Administrație)
18. `HG nr. 38/2008` (timp de muncă lucrători mobili transport rutier) & `HG nr. 295/2025` (REGES-ONLINE)

### Valul P1 — Legi organice, statute ale profesiilor și procedură
1. `OUG nr. 30/2007` (MAI)
2. `Legea nr. 360/2002` (Statutul polițistului) & `HG nr. 725/2015` & `OMAI nr. 140/2016`
3. `Legea nr. 80/1995` (Statutul cadrelor militare) & `Legea nr. 384/2006` (SGP) & `OMAI nr. 177/2016`
4. `OUG nr. 104/2001` (Poliția de Frontieră) & `HG nr. 445/2002`
5. `Legea nr. 218/2002` (Poliția Română) & `Legea nr. 364/2004` (Poliția Judiciară) & `OMAI nr. 60/2010`
6. `Legea nr. 550/2004` (Jandarmeria Română) & `HG nr. 1.486/2005`
7. `OUG nr. 21/2004` (SNMSU), `OUG nr. 1/2014` (DSU), `HG nr. 1.490/2004` (IGSU), `HG nr. 1.492/2004` (ISU profesioniste), `OG nr. 88/2001`
8. `Legea nr. 145/2019` (Statutul polițiștilor de penitenciare), `HG nr. 756/2016`, `HG nr. 157/2016`
9. `HG nr. 1.332/2010` (Regulament-cadru Poliția Locală)
10. `Legea nr. 95/2006` (Reforma în sănătate), `OUG nr. 144/2008` (Asistenți medicali/OAMGMAMR), `OG nr. 18/2009` (Rezidențiat)
11. `Legea nr. 135/2010` (**Codul de procedură penală**)

### Valul P2 — Legi operative, SSM, protecția datelor și acte speciale lipsă
- **Operative MAI/ANP/Poliție Locală/Pază:** `Legea 60/1991`, `Legea 17/1996`, `Legea 76/2023` + `OMAI 58/2024`, `OMAI 125/2018` (formulare PV rutier Anexa 1–2), `Legea 333/2003` (modif. OUG 7/2026 & OUG 37/2026) + `HG 301/2012`, `Legea 26/2024` (ordin de protecție extins), `Legea 146/2021` (SIME), `Legea 205/2004` (protecția animalelor), `HG 497/2020` (SUMAL 2.0), `HG 11/2018` (arme), `Legea 194/2011` (psihoactive), `Legea 122/2006` (azil), `Legea 17/1990`, `Legea 191/2003`, `Legea 86/2006` (Cod vamal), `Legea 84/1998`, `Ordinul MAE 1.124/2015`, `OMAI 163/2007`, `HG 571/2016`, `HG 915/2015`, `OMAI 180/2022`, `OMAI 89/2013`, `Legea 270/2017`, `Legea 481/2004`, `HG 557/2016`, `Legea 59/2016`, `OMJ 4.800/C/2018`, `OMJ 2.724/C/2018`, `OG 99/2000`, `Legea 185/2013`, `Legea 421/2002`, `OUG 195/2005`, `Legea 54/2012`, `Legea 487/2002`.
- **Transporturi & Sănătate & Muncă:** `OG 37/2007`, `OG 27/2011`, `OMT 980/2011`, `HG 69/2012`, `Legea 38/2003`, `Legea 16/2017`, `Legea 46/2003` + `OMS 1.410/2016`, `OMS 1.224/2010`, `OMS/MAI 1.092/1.500/2006`, `OMS 1.706/2007`, `Legea 367/2022`, `Legea 81/2018`, `Legea 165/2018`, `OUG 111/2010`, `OUG 96/2003`, `Legea 210/1999`, `Legea 202/2002` + `HG 970/2023`, `Legea 108/1999`, `Legea 161/2003`, `Legea 176/2010`, `Legea 223/2015`.
- **SSM & Protecția datelor:** `Legea 319/2006`, `HG 1.425/2006`, `HG 355/2007`, `OUG 99/2000`, `HG 1.091/2006`, `HG 1.092/2006`, `OMS 1.101/2016`, `OMS 1.761/2021`, `OMS 1.226/2012`, `Legea 111/1996`, `Legea 190/2018`, `Legea 363/2018`.
- **Regulamente UE direct aplicabile (sursă EUR-Lex):** `Regulamentul (UE) 2016/679 (GDPR)`, `Regulamentul (UE) 2016/399` (Codul Frontierelor Schengen modif. 2024/1717), `Regulamentul (CE) nr. 561/2006` (modif. 2020/1054 & 2024/1258), `Regulamentul (UE) nr. 165/2014` (tahografe).

### Valul P3 — Acte deja în `mcp-legislatie/acte.json` care necesită reconsolidare / completare fișe
1. `hg537` (`consolidare: null`, art. 2 alin. (2) afișează încă „48 de ore” abrogat de art. 25 Legea 203/2018).
2. `l176` (`consolidare: null` — verificare consolidare 2025–2026).
3. `oug55` (`consolidare: null` — verificare consolidare).
4. `l254` (consolidată `2024-05-10`, doar 1 fișă ghid în `operative-data.js`; de verificat actualizări 2025–2026).
5. `aer` (consolidată `2022-03-02` — verificare modificări 2023–2026) și `l8` (consolidată `2022-05-01`).
6. `l155` (indexată la `2026-01-18`, dar neexpusă încă în catalogul `modules/operative-laws.js` / ramură Poliția Locală).

### Recomandare arhitecturală pentru sincronizarea în Supabase (`Pontaj Ture`)
Pentru a elimina discrepanța dintre `mcp-legislatie` (38 acte) și Supabase (`0` tabele legislative), schema recomandată în `public` (cu RLS read-only pentru `anon`/`authenticated` și write exclusiv `service_role` din pipeline-ul `mcp-legislatie/resync.py`) este:
- `public.legal_categories` (`slug`, `label`, `group_type`, `sort_order`) — cele 12 categorii.
- `public.legal_acts` (`id`, `tip`, `numar`, `an`, `just_ro_document_id`, `title`, `url`, `consolidated_at`, `sha256`, `last_verified_at`, `status`).
- `public.legal_articles` (`id`, `act_id`, `article_key`, `article_order`, `heading`, `body_text`, `sha256`, `updated_at`) + index FTS `to_tsvector('romanian', body_text)`.
- `public.legal_category_provisions` (`category_slug`, `act_id`, `article_key`, `subdivision`, `scope_type`, `summary`, `verified_on_just_ro`).
