# Pontaj Ture — modificări pentru testare (30.11.2026)

## 1. Fișiere sursă modificate

### `app.js`
- Sincronizare Supabase extinsă: citire `updated_at`, Realtime pentru `public.user_data` și verificare de rezervă la 20 de secunde.
- Salvarea în cloud folosește un instantaneu al stării; modificările făcute în timpul cererii rămân marcate pentru sincronizarea următoare.
- Datele descărcate din cloud nu sunt retrimise imediat ca modificări locale.
- La conectare, dacă există date locale nesincronizate diferite de cele din cloud, aplicația cere confirmarea înainte de înlocuire. La conflicte apărute ulterior între dispozitive, utilizatorul poate alege să încarce versiunea cloud sau să păstreze și să trimită versiunea locală.
- Dacă sincronizarea eșuează sau dispozitivul este offline, datele locale sunt păstrate.
- Rolurile semantice ale turelor sunt separate de abreviere: `work`, `free`, `rest`, `recup`, `co`, `cos`, `cm`, `leave`. Calculele noi folosesc rolurile, nu literele/codurile.
- `X` este acum marcaj vizibil de tură liberă. Poate fi suprapus peste Z/N și anulează tura respectivă din orele lucrate.
- `L` rămâne repaus obișnuit, fără marcaj în calendar.
- `R` consumă ore de recuperare. Pentru datele vechi în care R era stocat cu 0 ore se aplică o migrare la rolul `recup`, cu 13 ore implicite; tipul poate fi editat/duplicat pentru recuperări de 14 ore sau alte durate.
- `ThP` păstrează orele programului inițial chiar dacă o tură este ulterior anulată cu X sau acoperită cu concediu. `TL` înregistrează orele turelor X.
- Adăugat bilanțul configurabil: `Norma`, `ThP`, `RP`, `RC`, `TL`, `H_CO`, `H_CS`, `H_CM`, `H_ST`, `H_DG`, `H_IV`, `H_OTHER`, `O`, `HP`, `S`, `Report`.
- Profilul implicit folosește formulele: `O = Norma - RC - H_CO - H_CS`; `HP = ThP - RC - TL - H_CO - H_CS`; `S = HP - O`; `Report = RP - RC + S`.
- Adăugate profiluri de calcul multiple, editabile și salvate per calendar, plus normă lunară manuală per lună.
- Motor de formule fără `eval`/JavaScript arbitrar: operații aritmetice, paranteze, comparații și `IF(condiție, valoare_adevărat, valoare_fals)`. Sunt disponibile variabile agregate pentru zile legale, weekenduri, zile lucrătoare și ore SDSL.
- Orele CM pot fi incluse opțional în formule; tipurile generice de concediu pot fi repartizate în categorii CO/CS/CM/ST/DG/IV/OTHER și au reguli pentru zile lucrătoare sau toate zilele.
- SDSL rămâne indicator separat și nu se mai adaugă a doua oară la soldul lunar.
- Adăugate setări pentru blocuri informative: afișare/ascundere, titlu, ordine și vizibilitate desktop/mobil. Ascunderea unui bloc nu dezactivează calculele.
- Adăugată opțiunea semantică de identificare a turelor de noapte; în lipsa ei se păstrează detectarea automată.

### `index.html`
- Adăugate filele „Formule 24/48” și „Blocuri” în Setări.
- Adăugat cardul de bilanț cu variabilele și formulele folosite.
- Adăugate opțiunile de rol semantic, categorie de ore pentru concedii și identificare a turelor de noapte.
- Cardurile de sumar și secțiunile informative au identificatori pentru configurare individuală.
- Eliminată opțiunea de a adăuga SDSL încă o dată la sold; textul explică faptul că SDSL este un indicator separat.

### `styles.css`
- Stiluri responsive pentru bilanț, editorul de formule și configurarea blocurilor informative.
- Grilă adaptată pentru mobil și desktop.

### `calculator-salariu.html`, `iphone.html`, `instalare.html`
- Adăugat buton „Înapoi”. Folosește istoricul browserului când pagina anterioară este din același site și revine la `index.html` ca variantă de rezervă.

### `package.json`
- Adăugată comanda `npm test`.

### `checks/formula-regression.test.js` (nou)
- Teste de regresie pentru exemplele Popa Raul și Alexa Robert, păstrarea lui ThP când există X, rolurile X/L/R și parserul de formule/IF.

### `schema.sql`
- Copie a exportului furnizat de utilizator. Nu a fost modificată și nu conține datele personale din `user_data`.

## 2. Fișiere generate

- Folderul `dist/` a fost reconstruit integral cu `npm run build`.
- Versiunea cache Service Worker generată pentru acest build: `pontaj-ture-v-e71472153536`.
- Regenerat `dist/Pontaj Ture.zip`, cu launcher în rădăcină și fișierele tehnice în `app/`.

## 3. Verificări executate

- `node --check` pentru `app.js`, `build.js`, `theme.js`, `guides.js`, toate modulele și fișierele JS din `dist/`.
- `npm test` — trecut. Verifică numeric ambele exemple de bilanț:
  - Popa Raul: O=142, HP=162, S=20, Report=23.
  - Alexa Robert: O=154, HP=161, S=7, Report=16.
- Verificat că ThP rămâne 202h în prezența turelor X și că TL este separat.
- Verificate ID-urile HTML duplicate: nu au fost găsite în paginile principale.
- `npm run build` — finalizat cu succes; documentația mecanicii existente a trecut verificările build-ului.

## 4. Ce nu a fost făcut / limite pentru testare

- Nu s-a modificat schema Supabase și nu s-a executat nicio comandă de scriere în baza de date. Tabelul existent `public.user_data` și politicile RLS rămân neschimbate.
- Pentru Realtime, tabelul `public.user_data` trebuie să fie activat în Supabase Realtime/Replication. Dacă nu este activ, aplicația folosește polling la aproximativ 20 de secunde.
- Baza de date stochează întregul obiect al aplicației într-un singur JSONB. Conflictele între dispozitive sunt detectate și se cere alegerea utilizatorului; nu există încă fuziune automată pe câmpuri independente.
- Editorul de formule suportă expresii aritmetice și IF pe variabile agregate lunare. Nu este încă un editor vizual complet de reguli zilnice complexe sau un sistem de audit/versionare a fiecărei formule cu recalcul istoric.
- Nu s-a făcut deploy în Cloudflare Pages și nu s-a modificat repository-ul GitHub. Arhiva este pregătită pentru publicare/testare de către utilizator.
- Testele automatizate nu înlocuiesc testarea efectivă în browser, pe telefon și între două dispozitive conectate la același cont.
