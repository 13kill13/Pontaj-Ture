# Proceduri operaționale cap-coadă pe spețe

Data actualizării: 11.12.2026  
Stare: structură și prim set de proceduri introdus în interfață; conținutul juridic și instituțional este în verificare. Niciuna dintre procedurile inițiale nu este declarată procedură oficială verificată integral.

## 1. Scop și delimitare

Acest modul este distinct de:
- capitolele de reinstruire, care explică teme și reguli;
- checklist-uri, care verifică punctual pași sau documente;
- ghidul generatorului PV, care explică întocmirea, înmânarea și circuitul procesului-verbal.

Procedura cap-coadă urmărește întreaga speță: de la sesizare/observare, evaluare și coordonare până la măsuri legale, conservarea probelor, raportare, predare și închiderea intervenției.

## 2. Structura obligatorie a fiecărei proceduri

Fiecare procedură din `OperativeGuides.FIELD_PROCEDURES` trebuie să conțină:
- identificator stabil, titlu, rezumat, domeniu și structuri aplicabile;
- scop, condiții de intrare, competență și limite;
- temeiuri și surse oficiale, cu statut și data verificării;
- roluri funcționale și responsabilități (de exemplu coordonare, contact/comunicare, protejarea persoanelor/zonei, legătura cu dispeceratul, documentare), fără a impune formații tactice;
- etape ordonate; fiecare etapă are scop, acțiuni, ce se consemnează și ce urmează;
- puncte de decizie și ramificații condiționale, inclusiv alternative când o măsură nu este permisă sau necesară;
- verificări de închidere și responsabilități rămase;
- atenționări și limite explicite.

## 3. Principii de conținut

1. **Nicio măsură nu este universală.** Controlul persoanei/bagajului/vehiculului/spațiului, conducerea la sediu, folosirea mijloacelor de constrângere, confiscarea/ridicarea și alte măsuri apar doar ca opțiuni condiționate de temei, competență, necesitate și proporționalitate.
2. **Separă observația de relatare și ipoteză.** Procedura nu transformă suspiciunea în fapt dovedit și nu atribuie automat vinovăție.
3. **Drepturile și protecția persoanelor sunt transversale.** Se includ nevoile medicale, copiii și persoanele vulnerabile, informările și garanțiile aplicabile.
4. **Probe și bunuri cu trasabilitate.** Ridicarea, ambalarea, sigilarea, transportul și predarea urmează procedurile legale și sunt atribuite personalului competent.
5. **Coordonare și predare explicită.** Fiecare transfer de responsabilitate are destinatar, moment și confirmare/documentare.
6. **Surse și statut vizibile.** O procedură în schiță sau în verificare nu se prezintă drept procedură aprobată și nu afișează termene/praguri ca reguli definitive.
7. **Fără tactici inventate.** Nu se publică formații, poziționări, unghiuri, secvențe de pătrundere/control al clădirilor, tehnici de încătușare, metode tactice de căutare sau detalii specializate de neutralizare. Acestea aparțin instruirii și procedurilor instituționale aprobate. Aplicația păstrează principiile generale de siguranță, coordonare, legalitate și responsabilitate.

## 4. Primul set introdus

| Procedură | Structuri | Stare |
|---|---|---|
| Accident rutier cu persoane rănite | Rutieră, OP, ISU | În verificare legislativă și instituțională |
| Sesizare de violență domestică | OP, Jandarmerie | În verificare legislativă și instituțională |
| Posibilă infracțiune flagrantă | OP, Rutieră, Frontieră, Jandarmerie | Schiță documentară — nevalidată |
| Descoperirea unui obiect/material suspect sau periculos | OP, Frontieră, Jandarmerie, ISU, general | Schiță documentară — nevalidată |

Acesta este un prim set de structură și conținut-cadru, nu un catalog complet. Procedurile vor fi dezvoltate pe spețe și subdiviziuni concrete după verificarea legislației, metodologiilor, competențelor și surselor instituționale.

## 5. Interfață

- Submodul separat „Proceduri cap-coadă”, distinct de „Ghid Reinstruire” și „Checklist-uri”.
- Selector unic de structură în această vedere și căutare full-text.
- Carduri expandabile, închise implicit; o singură procedură deschisă.
- Etapele sunt afișate cronologic, cu „Scop”, „Acțiuni”, „Consemnezi” și „Urmează”.
- Sunt afișate statutul verificării și legăturile către sursele oficiale.
- Deschiderea, căutarea, filtrul și procedura selectată se păstrează în istoricul intern pentru revenire.

## 6. Legături cu celelalte module

Etapele procedurilor vor putea trimite către:
- articolul/actul legal relevant;
- capitolul de reinstruire;
- checklist-ul punctual;
- ghidul de completare PV;
- modelul sau documentul de predare relevant;
- verificări oficiale și nomenclatoare.

Regulile comune trebuie să aibă o sursă unică de adevăr, pentru a evita contradicții între procedură, checklist, ghid și PV.

## 7. Validare înainte de statutul „verificată integral”

Pentru fiecare procedură se verifică separat:
- competența materială și teritorială;
- temeiul fiecărei măsuri și condițiile sale;
- obligațiile de informare și drepturile persoanelor;
- autoritatea care dispune/execută fiecare măsură;
- formularele, termenele, destinatarii și traseul documentelor;
- metodologia și procedura instituțională actuală;
- toate ramificațiile și situațiile în care o măsură nu se aplică.

Până la finalizarea verificărilor, starea rămâne `draft`, `in-review` sau `partial`. Nicio procedură nu este promovată automat la `verified`.


## 8. Legături funcționale între proceduri, ghiduri și checklist-uri

Procedura nu este o insulă. Fiecare legătură trebuie să fie explicită în date și să ducă direct la resursa relevantă, fără căutare manuală:

| Procedură | Ghiduri asociate | Checklist asociat |
|---|---|---|
| Accident rutier cu persoane rănite | Accidente rutiere; Codul Rutier | Intervenție accident rutier cu victime |
| Violență domestică | Violența domestică și OPP | Intervenție violență domestică și OPP |
| Posibilă infracțiune flagrantă | Infracțiunea flagrantă și conservarea probelor | Constatare infracțiune flagrantă și ridicare probe |
| Obiect/material suspect | Nu se atașează un ghid generic până la identificarea categoriei; ghidul de arme/explozivi sau cel de droguri se recomandă numai după clasificarea legală preliminară de către personal competent | Nu se atașează checklist generic fără speță confirmată |

În interfață, butonul de ghid deschide capitolul și păstrează navigarea internă; butonul de checklist deschide direct checklist-ul relevant și îl aduce în zona vizibilă. Legăturile sunt validate automat în testele de regresie, astfel încât un ID șters sau redenumit să nu lase un buton mort.

## 9. Clarificare pentru procedura de violență domestică

Procedura de violență domestică este afișată pentru structura Poliției Române (OP), deoarece OPP este emis de polițiști în condițiile Legii nr. 217/2003. Alte structuri pot acorda sprijin în limitele competenței, dar nu trebuie prezentate ca autoritate emitentă a OPP.

Checklist-ul asociat este separat de generatorul PV contravențional: OPP este un act de protecție cu propriul model și circuit, nu un PV contravențional. Legăturile dintre procedură, capitolul juridic și checklist sunt validate automat.

Pentru această speță, aplicația folosește metodologia formularului de risc (2 răspunsuri DA la întrebările 1–7 sau, dacă pragul nu este atins, 6 răspunsuri DA la întrebările 8–21), art. 29 alin. (2) pentru accesul în spațiu și art. 34 alin. (7)/art. 47 alin. (3), astfel cum au fost modificate prin Legea nr. 232/2025. Statutul rămâne în verificare până la confirmarea formei consolidate și a normelor instituționale actuale.


## 10. Procedura de control silvic — praguri și măsuri

Procedura de control silvic trebuie să distingă lipsa documentului specific de transport, lipsa provenienței legale și diferențele față de aviz. Pentru transport fără document ori fără proveniență legală, pragul penal din art. 151 alin. (2) L. 331/2024 începe la 5,01 mc; se verifică separat diferențele de minimum 20% și minimum 5,01 mc (alin. 3) și repetarea în interval de un an (alin. 4, modificat prin OUG 63/2025).

Confiscarea mijlocului de transport este obligatorie în ipotezele infracționale prevăzute de art. 151 alin. (2)–(4), nu pentru orice contravenție. Pentru contravențiile de transport se stabilește persoana răspunzătoare potrivit art. 19 alin. (10) L. 171/2010 și se identifică proprietarul materialelor confiscate conform alin. (10^1). Materialele lemnoase confiscate în natură se predau în custodie potrivit art. 152 L. 331/2024.

La data auditului, SUMAL 3.0 este proiect în consultare publică, nu sistem în vigoare. Nu se introduc ca obligații curente prevederi care există doar în proiect.


## 11. Procedura pentru fapte asupra arborilor

Nu trata toate faptele asupra arborilor ca aceeași contravenție. Tăierea fără drept de arbori din FFN este infracțiune potrivit art. 143 L. 331/2024; valoarea prejudiciului stabilește varianta de pedeapsă. Art. 8 alin. (1) lit. a) L. 171/2010 privește ruperea/distrugerea/degradarea/scoaterea din rădăcini din FFN în condițiile sale, iar lit. b) privește faptele asupra vegetației forestiere din afara FFN, sancționate pe tranșe de volum. Confirmă statutul terenului și natura exactă a acțiunii înainte de alegerea actului și a documentului.

## 12. Catalogul curent (11 proceduri / 71 etape) și legăturile directe

Catalogul `FIELD_PROCEDURES` (`modules/operative-guides.js`) conține **11 proceduri cap-coadă (71 etape totale)**, fiecare legată direct la acte normative (`relatedActIds[]` → salt direct în Legislație), ghiduri de reinstruire (`relatedGuideIds[]`), checklist-uri (`relatedChecklistIds[]`) și (unde există competență contravențională) generatorul PV (`relatedPvModel`), plus progres interactiv local pe etape (`pt-op-proc-prog-v1`), documente implicate (`documents[]`) și ramificații alternative (`alternatives`):
- `proc-public-order-intervention` (7 etape) · `proc-domestic-violence` (7 etape, strict `op`, L. 217/2003 + L. 232/2025) · `proc-road-accident-victim` (7 etape) · `proc-suspicious-object` (6 etape, `draft`)
- `proc-transport-lemnos` (7 etape — verificare competență, aviz SUMAL 2.0, cubaj/prag 5,01 mc, Anexele 1–3 L. 171/2010, custodie, închidere)
- `proc-control-rutier-alcool` (7 etape — OUG 195/2002 & Ordin MAI 125/2018 Anexa 1/2)
- `proc-competitie-sportiva` (6 etape — Legea nr. 4/2008 `DetaliiDocument/311788`, termen plată 48h, interdicție acces)
- `proc-conducere-sediu` (6 etape, strict `op` — Legea nr. 218/2002 rep. art. 32^1–32^13, fără praguri depășite de 8h/12h)
- `proc-taiere-arbori-ffn` (6 etape — delimitare infracțiune art. 143 L. 331/2024 vs contravenție art. 8 L. 171/2010 în/în afara FFN)
- `proc-control-frontiera-doc` (6 etape, `igpf` — Schengen terestru din 01.01.2025, Decizia (UE) 2024/3212, art. 30 alin. (8) L. 248/2005, FEEL-LOOK-TILT)
- `proc-control-isu-psi` (6 etape, `igsu` — Legea 307/2006, HG 571/2016, Legea prevenirii 270/2017 plan ≤90 zile, HG 915/2015 oprire + notificare ONRC/Prefect 48h, OMAI 180/2022)
