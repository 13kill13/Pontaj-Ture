/* Test automat: Import explicit Guest → Cont (detectare, fuzionare non-destructivă, deduplicare, mod cloud/replace) */
'use strict';

const assert = require('assert');
const Store = require('../modules/local-storage.js');

const emptyGuest = { calendars: [{ id: 'c1', name: 'Program gol', assignments: {}, notes: {} }] };
const populatedGuest = {
  calendars: [
    { id: 'c1', name: 'Turele mele', assignments: { '2026-12-01': 'Z', '2026-12-03': 'N' }, notes: {} },
    { id: 'c2', name: 'Calendar coleg', assignments: { '2026-12-02': 'T24' }, notes: { '2026-12-02': 'Schimb' } }
  ]
};
const cloudState = {
  calendars: [
    { id: 'c1', name: 'Turele mele', assignments: { '2026-12-05': 'Z' }, notes: {} }
  ]
};

// 1. Guest gol nu propune import
assert.strictEqual(Store.detectGuestImportCandidate(emptyGuest, cloudState).hasCandidate, false, 'Empty guest must not trigger import');

// 2. Guest cu date identice cu cloud-ul nu propune import
assert.strictEqual(Store.detectGuestImportCandidate(cloudState, cloudState).hasCandidate, false, 'Identical guest must not trigger import');

// 3. Guest cu calendare distincte detectează 2 calendare noi
const cand = Store.detectGuestImportCandidate(populatedGuest, cloudState);
assert.strictEqual(cand.hasCandidate, true);
assert.strictEqual(cand.newCalendarsCount, 2);

// 4. Modul 'merge' păstrează calendarul din cloud și adaugă non-destructiv calendarele Guest fără coliziune de ID/nume
const merged = Store.resolveGuestImport('merge', populatedGuest, cloudState);
assert.strictEqual(merged.importedCount, 2);
assert.strictEqual(merged.shouldPush, true);
assert.strictEqual(merged.state.calendars.length, 3, 'Cloud calendar + 2 guest calendars must all be preserved');
assert.strictEqual(merged.state.calendars[0].assignments['2026-12-05'], 'Z', 'Original cloud calendar must remain intact');
assert.notStrictEqual(merged.state.calendars[1].id, merged.state.calendars[0].id, 'Colliding calendar ID must be regenerated');
assert.ok(merged.state.calendars[1].name.includes('(importat local)'), 'Colliding calendar name must be disambiguated');

// 5. Re-aplicarea 'merge' pe starea deja fuzionată deduplică (0 importuri noi)
const mergedAgain = Store.resolveGuestImport('merge', populatedGuest, merged.state);
assert.strictEqual(mergedAgain.importedCount, 0, 'Duplicate guest calendars must not be imported twice');
assert.strictEqual(mergedAgain.shouldPush, false);

// 6. Modul 'cloud' păstrează strict datele din cloud
const onlyCloud = Store.resolveGuestImport('cloud', populatedGuest, cloudState);
assert.strictEqual(onlyCloud.importedCount, 0);
assert.strictEqual(onlyCloud.state.calendars.length, 1);
assert.strictEqual(onlyCloud.shouldPush, false);

// 7. Modul 'replace_cloud' urcă strict datele Guest
const replaced = Store.resolveGuestImport('replace_cloud', populatedGuest, cloudState);
assert.strictEqual(replaced.importedCount, 2);
assert.strictEqual(replaced.state.calendars.length, 2);
assert.strictEqual(replaced.shouldPush, true);

console.log('✓ guest-import.test.js: detectare Guest, fuzionare non-destructivă (merge), deduplicare și moduri cloud/replace trecute.');
