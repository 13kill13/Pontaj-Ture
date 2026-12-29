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
| Planificare | Previzualizează o rotație, păstrează absențele și aplică. Compară cu o altă lună din același an schimbând luna în calendar. |
| Compară | Alege un al doilea calendar, modifică durata minimă și verifică intervalele comune. Se includ numai datele completate la ambele persoane. |
| Analiză | Deschide o zi din grafic. Verifică orele de noapte și diferența față de normă. În Studio de calcul încearcă `Ore - Norma`. |
| Salariu | Modifică brutul și procentele. Estimarea folosește modelul 2026 moștenit. Revizuiește orele eligibile, mai ales dacă sărbătorile cad în weekend. |
| Documente | Creează o cerere, tipărește pontajul sau exportă CSV, ICS și JSON. QR-ul transferă luna, intervalele și categoriile, fără notițe. |
| Operativ | Selectează structura, caută „undițe”, deschide articolul și pornește un exercițiu. Încearcă „Altă faptă” pentru același model sau altul. |
| Bibliotecă | Filtrează actele după număr sau titlu. În cititor caută un articol, apoi deschide ghidul SIS / SINS. |
| Ctrl + K sau ⌘ + K | Caută o dată, un instrument sau o faptă. |

## Separarea datelor și limitele de test

Preferințele și calendarele au cheia locală `pt:future-ish:1`. Folosește un backup JSON când schimbi browserul, adresa sau locul pe disc. Fișierul include notele și parametrii de salariu salvați. Un import creează calendare noi. Pentru calendarele din ediția veche cu mai multe marcaje într-o zi se preia ultimul. Turele fracționate și regulile avansate de contabilizare nu sunt reproduse integral.

Formularele PV sunt exerciții cu date fictive. Datele de lucru din PV se pierd la reîncărcare. Verificările MRZ, CNP și VIN lucrează local. Linkurile către instituții necesită internet. Biblioteca păstrează edițiile și ghidurile din proiectul de bază. Verificarea tehnică a trimiterilor nu garantează încadrarea unei situații reale.

Interfața nu inițializează clienții de cont, sincronizarea online, chatul sau administrarea din producție. Sursele anterioare rămân în depozit pentru comparație și testele motoarelor. Buildul folosește o listă explicită de module. Pentru Pages, singura rută de funcție inclusă este descărcarea pachetului PC.

## Verificări

- `npm test` verifică datele și motoarele existente.
- Cu Playwright și Chromium disponibile, `npm run build && npm run test:future` testează interfața la cinci rezoluții, fluxurile de lucru și revenirea offline. Variabila opțională `CHROMIUM_PATH` selectează executabilul.
- `PT_SPLIT_ZIP=1 npm run build && node checks/pc-download.mjs && python3 checks/sync-packages.py` verifică pachetul fragmentat și instrumentele administrative separate. Rulează apoi `npm run build` pentru distribuția locală simplă.
