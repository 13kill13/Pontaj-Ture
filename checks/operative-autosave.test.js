/* Test automat: Autosalvare locală PV (zero cloud PII, restaurare la reload, curățare completă) */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const Store = require('../modules/local-storage.js');

function makeMemStorage() {
  const map = Object.create(null);
  return {
    getItem(k) { return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null; },
    setItem(k, v) { map[k] = String(v); },
    removeItem(k) { delete map[k]; },
    _dump() { return Object.assign({}, map); }
  };
}

Store._resetMemoryForTest();
const st = makeMemStorage();

// 1. Salvare & restaurare ciornă PV cu date personale, Silvic Anexa 3 & Rutieră Anexa 2
const draft = {
  model: 'silvic',
  rutieraAnnex: 'anexa1',
  series: 'CCS',
  number: '004215',
  fullName: 'POPESCU ION',
  cnp: '1900515410018',
  silvicHasRetention: true,
  silvicCustodian: 'Ocolul Silvic Test',
  silvicItems: [{ id: 'si_1', desc: 'Buștean molid', qty: '3.5', unit: 'm³', valueLei: '2800', category: '6.1' }],
  items: [{ offenseId: 'silv-transport-fara-aviz', title: 'Transport fără aviz', amountLei: 2000, mode: 'amenda' }]
};

const saveRes = Store.savePvAutosave(draft, { pvStep: 3, pvBlankMode: false }, st);
assert.strictEqual(saveRes.ok, true, 'PV autosave must succeed');
assert.ok(st.getItem(Store.PV_AUTOSAVE_KEY), 'Autosave key must exist in localStorage');

// Simulează reload: încarcă doar din storage
Store._resetMemoryForTest();
const loaded = Store.loadPvAutosave(st);
assert.ok(loaded && loaded.pv, 'Autosaved PV must restore after reload');
assert.strictEqual(loaded.pvStep, 3, 'PV step must be restored');
assert.strictEqual(loaded.pv.model, 'silvic');
assert.strictEqual(loaded.pv.fullName, 'POPESCU ION');
assert.strictEqual(loaded.pv.silvicItems.length, 1);
assert.strictEqual(loaded.pv.silvicItems[0].category, '6.1');
assert.ok(loaded.savedAt && !Number.isNaN(Date.parse(loaded.savedAt)), 'savedAt ISO timestamp must be present');

// 2. Curățare completă autosalvare (Curăță date / PV nou)
Store.clearPvAutosave(st);
assert.strictEqual(st.getItem(Store.PV_AUTOSAVE_KEY), null, 'Autosave key must be deleted on clear');
assert.strictEqual(Store.loadPvAutosave(st), null, 'loadPvAutosave must return null after clear');

// 3. Verificare izolare zero-cloud PII: app.js / modules/auth.js NU trebuie să trimită cheia PV autosave în Supabase
const appSrc = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
const authSrc = fs.readFileSync(path.join(__dirname, '../modules/auth.js'), 'utf8');
assert.ok(!appSrc.includes(Store.PV_AUTOSAVE_KEY), 'app.js must never read or cloud-sync PV autosave key');
assert.ok(!authSrc.includes(Store.PV_AUTOSAVE_KEY), 'auth.js must never cloud-sync PV autosave key');

// 4. Verificare integrare în operative-pv.js
const pvSrc = fs.readFileSync(path.join(__dirname, '../modules/operative-pv.js'), 'utf8');
assert.ok(pvSrc.includes('restorePvAutosaveOnInit()'), 'init() must restore PV autosave');
assert.ok(pvSrc.includes('beforeunload') && pvSrc.includes('visibilitychange'), 'PV autosave must flush on unload/visibilitychange');

console.log('✓ operative-autosave.test.js: autosalvare locală PV, restaurare reload, ștergere completă și izolare zero-cloud PII trecute.');
