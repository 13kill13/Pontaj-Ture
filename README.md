# Pontaj Ture · Future-ish

Prototip funcțional pentru ediția gratuită. Pornește cu un calendar demonstrativ și un calendar gol. Pe desktop poți selecta mai multe zile prin tragere. Pe telefon editezi perioada din aceeași fereastră ca tura.

## Pornire

- `npm run preview` generează aplicația și o servește la [127.0.0.1:4187](http://127.0.0.1:4187/) cu Node.js și Python 3.
- `npm run build` produce site-ul static în `dist/`. Poți deschide și `dist/index.html` din browser, fără server.
- Pentru transfer pe alt PC extrage integral `dist/Pontaj Ture.zip` și deschide `Pontaj Ture.html`. Nu separa lansatorul de folderul `app/`.

PWA își descarcă resursele la prima vizită prin HTTPS sau localhost. Verifică starea în Ajutor înainte de a trece offline. În arhiva extrasă nu este necesară instalarea PWA.

## Trasee de test

| Unde începi | Ce poți încerca |
| --- | --- |
| Calendar | Editează o noapte, urmărește intervalul după miezul nopții, apoi anulează. Creează o copie din selectorul de calendare. |
| Calendar → Orbită | Trage pe inel sau folosește săgețile. Apasă planeta pentru editare. Distanța punctului față de centru reflectă durata din zi. |
| Planificare | Previzualizează o rotație, păstrează absențele și aplică. În Zile speciale alege vacanțele și sărbătorile de afișat. |
| Setări → Aspectul calendarului | Alege tema după dispozitiv, reglează culorile grupelor și păstrează numai panourile dorite. |
| Compară | Alege un al doilea calendar, modifică durata minimă și verifică intervalele comune. Se includ numai datele completate la ambele persoane. |
| Analiză | Deschide o zi din grafic. Verifică orele de noapte și diferența față de normă. În Calcul rapid încearcă o expresie cu Ore și Norma. |
| Analiză → Sold | Compară orele pontate cu planul, verifică reportul și simulează liberele. În Studio de calcul folosește plus pentru a porni de la una dintre cele 12 metode sau de la o copie. |
| Analiză → SDSL | Deschide o zi pentru a verifica intervalele. O sărbătoare din weekend intră o singură dată în total. |
| Salariu | Modifică brutul și procentele. Estimarea folosește modelul 2026 moștenit. Revizuiește orele eligibile, mai ales dacă sărbătorile cad în weekend. Pentru tarif fix și multiplicator folosește Plată pe tură. |
| Documente | Creează o cerere, tipărește pontajul sau exportă CSV, ICS și JSON. QR-ul transferă luna, intervalele și categoriile, fără notițe. |
| Operativ | Selectează structura, caută „undițe”, deschide articolul și pornește un exercițiu. Încearcă „Altă faptă” pentru același model sau altul. |
| Operativ → PV și modele | Deschide un formular alb sau o ciornă din filă. Testează schimbarea sancțiunii și a situației la semnare. În Exemplare apasă o rubrică editabilă pentru a o modifica, apoi suprapune formularul alb. |
| Ajutor | Alege turul ghidat pentru pagina deschisă. |
| Bibliotecă | Filtrează actele după număr sau titlu. În cititor caută un articol, apoi deschide ghidul SIS / SINS. |
| Ctrl + K sau ⌘ + K | Caută o dată, un instrument sau o faptă. |

## Separarea datelor și limitele de test

Preferințele și calendarele au cheia locală `pt:future-ish:1`. Folosește un backup JSON când schimbi browserul, adresa sau locul pe disc. Fișierul include notele și parametrii de salariu salvați. Un import creează calendare noi. Importul din ediția veche preia ultima tură de lucru, cu cel mult două intervale. Dacă există mai multe marcaje, prioritatea este concediu, apoi liber sau recuperare, apoi tura de bază. Verifică pauzele și suprapunerile după import. Copia de calendar nu include preferințele globale, activitatea PV sau ciornele. Codurile PTQ1 și PTF1 pot fi lipite în Import local.

Reportul automat urmărește lunile consecutive cu date, cel mult 120 de luni. Un report de ieșire fixat manual sau o intrare explicită delimitează calculul. Calendarul demonstrativ nou pornește luna curentă cu intrare zero. Mementourile din aplicație necesită o filă activă. Pentru alarme independente folosește exportul ICS.

Formularele PV sunt exerciții cu date fictive. Ciornele rămân în filă până la reîncărcare. Exportul opțional de ciornă produce un fișier JSON în clar. Jurnalul se completează numai la cerere și păstrează local un identificator aleator, luna înregistrării, modelul și totalurile. Numerotarea ciornei este internă. Verifică previzualizarea de tipărire pentru documente lungi. Verificările MRZ, CNP și VIN lucrează local. Linkurile către instituții necesită internet. Biblioteca păstrează edițiile și ghidurile din proiectul de bază. Verificarea tehnică a trimiterilor nu garantează încadrarea unei situații reale.

Interfața nu inițializează clienții de cont, sincronizarea online, chatul sau administrarea din producție. Sursele anterioare rămân în depozit pentru comparație și testele motoarelor. Buildul folosește o listă explicită de module. Pentru Pages, singura rută de funcție inclusă este descărcarea pachetului PC.

## Verificări

- `npm test` verifică datele și motoarele existente.
- Cu Playwright și Chromium disponibile, `npm run build && npm run test:future` testează interfața, gesturi tactile emulate, revenirea offline, formulele, transferurile, tururile ghidate, fluxurile PV și paginarea A4 a formularelor albe. Variabila opțională `CHROMIUM_PATH` selectează executabilul.
- `PT_SPLIT_ZIP=1 npm run build && node checks/pc-download.mjs && python3 checks/sync-packages.py` verifică pachetul fragmentat și instrumentele administrative separate. Rulează apoi `npm run build` pentru distribuția locală simplă.
