/* Test automat: Snapshot IndexedDB & recuperare automată când localStorage este șters sau corupt */
'use strict';

const assert = require('assert');
const Store = require('../modules/local-storage.js');

function makeMemStorage() {
  const map = Object.create(null);
  return {
    getItem(k) { return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null; },
    setItem(k, v) { map[k] = String(v); },
    removeItem(k) { delete map[k]; },
    clear() { Object.keys(map).forEach(k => delete map[k]); }
  };
}

function makeMockIndexedDb(failMode) {
  const rows = Object.create(null);
  const storeNames = new Set();
  return {
    _rows: rows,
    open(name, version) {
      const req = { result: null, error: null, onupgradeneeded: null, onsuccess: null, onerror: null };
      setImmediate(() => {
        if (failMode === 'open') {
          req.error = new Error('Simulated IDB open failure');
          if (req.onerror) req.onerror();
          return;
        }
        const db = {
          objectStoreNames: { contains: (s) => storeNames.has(s) },
          createObjectStore: (s) => { storeNames.add(s); },
          close() {},
          transaction(storeName) {
            const tx = { oncomplete: null };
            tx.objectStore = () => ({
              put(rec) {
                const r = { onsuccess: null, onerror: null, error: null };
                setImmediate(() => {
                  rows[rec.scope] = rec;
                  if (r.onsuccess) r.onsuccess();
                  if (tx.oncomplete) tx.oncomplete();
                });
                return r;
              },
              get(key) {
                const r = { result: null, onsuccess: null, onerror: null, error: null };
                setImmediate(() => {
                  r.result = rows[key] || null;
                  if (r.onsuccess) r.onsuccess();
                });
                return r;
              }
            });
            return tx;
          }
        };
        req.result = db;
        if (!storeNames.has(Store.IDB_STORE) && req.onupgradeneeded) {
          req.onupgradeneeded({ target: { result: db } });
        }
        if (req.onsuccess) req.onsuccess();
      });
      return req;
    }
  };
}

(async function run() {
  Store._resetMemoryForTest();
  const st = makeMemStorage();
  const idb = makeMockIndexedDb();

  const stateObj = {
    activeCalendarId: 'c1',
    calendars: [{ id: 'c1', name: 'MAI 12/24–12/48', assignments: { '2026-12-10': 'Z', '2026-12-11': 'N' } }]
  };

  // 1. Scrie snapshot în IndexedDB
  const w = await Store.writeIdbSnapshot('guest', stateObj, idb);
  assert.strictEqual(w.ok, true);
  assert.ok(idb._rows.guest && idb._rows.guest.raw, 'Snapshot must be persisted in mock IDB');

  // 2. Citește direct din IndexedDB
  const snap = await Store.readIdbSnapshot('guest', idb);
  assert.ok(snap && snap.state.calendars[0].name === 'MAI 12/24–12/48');

  // 3. Simulează pierderea localStorage (curățat sau JSON corupt) → recuperare automată din IDB
  st.clear();
  st.setItem(Store.GUEST_STATE_KEY, '{corrupt json');
  Store._resetMemoryForTest();
  const rec = await Store.recoverStateFromIdb('guest', st, idb);
  assert.strictEqual(rec.recovered, true, 'State must recover from IndexedDB snapshot');
  assert.strictEqual(rec.source, 'indexeddb');
  assert.strictEqual(rec.state.calendars[0].assignments['2026-12-10'], 'Z');
  assert.ok(JSON.parse(st.getItem(Store.GUEST_STATE_KEY)).calendars.length === 1, 'Recovered state must repopulate localStorage');

  // 4. Dacă IDB e indisponibil, recuperarea eșuează grațios fără excepție neprinsă
  st.clear();
  Store._resetMemoryForTest();
  const brokenIdb = makeMockIndexedDb('open');
  const recFail = await Store.recoverStateFromIdb('guest', st, brokenIdb);
  assert.strictEqual(recFail.recovered, false);
  assert.strictEqual(recFail.state, null);

  console.log('✓ indexeddb-snapshot.test.js: backup snapshot IndexedDB, recuperare la pierderea/coruperea localStorage și degradare grațioasă trecute.');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
