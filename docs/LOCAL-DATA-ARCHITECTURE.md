# Arhitectură locală de date, persistență și funcționare offline

Acest document descrie arhitectura rezilientă implementată în `modules/local-storage.js` și integrată în `app.js`, `modules/auth.js`, `modules/operative-pv.js` și `sw.js`.

## 1. Principii
1. **100% offline-first**: toate datele de pontaj și ciornele PV funcționează fără internet.
2. **Zero PII în cloud**: datele personale ale contravenienților (nume, CNP, adresă, autosalvare PV `pt-op-pv-autosave-v1`) nu părăsesc niciodată dispozitivul și nu sunt sincronizate în Supabase.
3. **Nicio pierdere silențioasă de date**: erorile `QuotaExceededError` / `SecurityError` sunt interceptate fără crash, cu fallback în memorie și notificare clară către utilizator.

## 2. Partiționare locală (`guest` vs `user:<id>`)
- Starea neautentificată este păstrată separat în `ore-ture-state-guest-v1`.
- Fiecare cont conectat are partiția proprie `ore-ture-state-u:<userId>`, iar scope-ul activ este salvat în `ore-ture-active-scope-v1`.
- La deconectare (`doAccountLogout`), aplicația salvează partiția utilizatorului și revine curat la partiția `guest`, prevenind scurgerea datelor între conturi diferite pe același dispozitiv.

## 3. Import explicit Guest → Cont (`resolveGuestImport`)
- La conectarea într-un cont care are deja date în cloud, `detectGuestImportCandidate(guestState, cloudState)` detectează dacă există calendare locale distincte cu ture/notițe.
- Utilizatorul alege explicit între:
  - **`merge` (fuzionare non-destructivă)**: păstrează toate calendarele din cloud și adaugă calendarele locale distincte (regenerând ID-urile și etichetând numele în coliziune cu `(importat local)`), cu deduplicare la re-import.
  - **`cloud`**: încarcă strict datele din Supabase.
  - **`replace_cloud`**: urcă datele locale ca stare principală.

## 4. Backup snapshot IndexedDB (`pt-local-backup-db`)
- Fiecare salvare a stării emite un snapshot asincron în IndexedDB (store `snapshots`, cheie `scope`).
- La pornire, dacă `localStorage` a fost golit sau corupt, `recoverStateFromIdb` recuperează automat ultima stare validă și repopulează `localStorage`.

## 5. Autosalvare locală PV (`pt-op-pv-autosave-v1`)
- Wizard-ul PV salvează automat local modificările câmpurilor, ale faptei, ale anexei Rutieră (Anexa 1 / Anexa 2) și ale inventarului Silvic Anexa 3, cu flush sincron la `beforeunload` și `visibilitychange`.
- La reîncărcare, ciorna activă este restaurată automat cu banner vizibil de confirmare; acțiunile **„🗑️ Curăță date”** și **„➕ PV nou”** (cu ștergere) elimină imediat cheia de autosalvare.

## 6. Suite automate de verificare (`npm test`)
- `checks/operative-autosave.test.js`
- `checks/offline-precache.test.js`
- `checks/local-partition.test.js`
- `checks/guest-import.test.js`
- `checks/indexeddb-snapshot.test.js`
- `checks/storage-failure.test.js`
