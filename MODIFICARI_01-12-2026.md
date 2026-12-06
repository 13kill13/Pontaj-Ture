# Pontaj Ture — îmbinare și motor de calcul configurabil (01.12.2026)

## Ce s-a corectat (greșeli găsite în versiunea primită)
- `instalare.html`: scriptul avea o eroare de sintaxă (butonul „Înapoi” fusese inserat în interiorul unui șir JavaScript) → filele pe dispozitive și scurtăturile nu funcționau.
- R pus peste o tură nu anula tura: orele turei se pontau ca lucrate, deși bilanțul le scădea. Acum X și R anulează ziua.
- CO pus peste o tură arăta în zi orele turei (ex. 14 h), nu orele concediului. Acum afișarea, totalul și SDSL folosesc aceleași reguli.
- R avea ore fixe (13). Acum preia orele turei peste care e pus (14 h peste Z, 13 h peste N), cu modificările din zi; singur, folosește orele lui.
- Orele scrise de utilizator într-o tură cu ceas (`hoursFixed`) erau ignorate în calcul; reparat (și în SDSL).
- Conectarea cerea de două ori ce date se păstrează (fereastra de conectare + sincronizarea). Acum se întreabă o singură dată.
- Reportul lunilor anterioare rămânea vechi dacă nu deschideai luna respectivă; acum se recalculează în lanț (lunile editate manual, reținute sau cu variantă aleasă nu se ating).
- Categoriile de concediu erau fixe și formulele nu aveau funcții; eliminată „bifa” CM adăugată în formule.

## Calcul personalizat (Setări → Calcul personalizat)
Profil = roluri → abrevieri → categorii de ore → constante → formule → carduri → legături.
- Roluri semantice cu efect: tură lucrată, zero, anulează (X, R), concediu. Poți adăuga roluri proprii.
- Abrevieri: orice tură poate fi creată, editată sau ștearsă (inclusiv cele de bază), cu rol și ore.
- Categorii de ore: condiție (rol, etichetă, cod), ce se adună (orele tipului, orele turei de dedesubt, orele zilei, numărul de zile), în ce zile.
- Formule editabile (IF, MAX, MIN, ABS, ROUND, FLOOR, CEIL, AND, OR, NOT, SUM), calculate de sus în jos, cu validare și previzualizare.
- Carduri proprii (în bilanț sau lângă calendar), vizibile pe desktop / telefon.
- Legături: ce variabilă alimentează cifrele din pagină, recomandarea de ture libere, reportul și estimarea salariului.
- Profiluri multiple, șabloane (MAI 24/48, program normal 8h, gol), export / import JSON (cu turele).

## Abrevierile din profilul MAI 24/48
- Norma: orele de efectuat în lună conform calendarului.
- ThP: total ore planificate (turele lucrate din program, păstrate și dacă sunt anulate ulterior).
- RP: report anterior (ore aduse din luna trecută).
- RC: recuperare curentă (orele recuperate prin R).
- TL: ture libere (orele turelor anulate cu X).
- H_CO / H_CS / H_CM: ore de concediu de odihnă / suplimentar / medical. H_ST, H_DG, H_IV, H_OTHER: concedii cu etichetă proprie.
- O: obligația curentă = Norma − RC − H_CO − H_CS. HP: ore planificate în serviciu = ThP − RC − TL − H_CO − H_CS.
- S: sold = HP − O. Report: report luna viitoare = RP − RC + S.

## Verificări
- `npm test` (motorul: Popa Raul, Alexa Robert, R peste Z/N/modificat, concedii, roluri proprii, parser, validare).
- Test în browser: X, R, CO în calendar, editor, profil nou, export, roluri proprii, ștergerea turelor de bază.
- Nu s-a testat sincronizarea Supabase în timp real și conflictele între două dispozitive (nu există acces la contul tău).
