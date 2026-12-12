/* Test automat: Partiționare locală Guest vs Conturi multiple (user:<id>) și logout curat */
'use strict';

const assert = require('assert');
const Store = require('../modules/local-storage.js');

function makeMemStorage() {
  const map = Object.create(null);
  return {
    getItem(k) { return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null; },
    setItem(k, v) { map[k] = String(v); },
    removeItem(k) { delete map[k]; }
  };
}

Store._resetMemoryForTest();
const st = makeMemStorage();

const guestData = { calendars: [{ id: 'c_guest', name: 'Ture Guest', assignments: { '2026-12-01': 'Z' } }] };
const userAData = { calendars: [{ id: 'c_a', name: 'Cont Popescu', assignments: { '2026-12-02': 'N' } }] };
const userBData = { calendars: [{ id: 'c_b', name: 'Cont Ionescu', assignments: { '2026-12-03': 'T24' } }] };

// 1. Salvează în partiția Guest
Store.savePartitionedState('guest', guestData, st);
assert.strictEqual(Store.getActiveScope(st), 'guest');
assert.strictEqual(Store.loadPartitionedState('guest', st).state.calendars[0].name, 'Ture Guest');

// 2. Utilizator A se autentifică -> salvează în user:alice fără a atinge guest
const scopeA = Store.scopeForUser('alice-111');
assert.strictEqual(scopeA, 'user:alice-111');
Store.savePartitionedState(scopeA, userAData, st);
assert.strictEqual(Store.getActiveScope(st), scopeA);
assert.strictEqual(Store.loadPartitionedState(scopeA, st).state.calendars[0].name, 'Cont Popescu');
assert.strictEqual(Store.loadPartitionedState('guest', st).state.calendars[0].name, 'Ture Guest', 'Guest partition must remain untouched');

// 3. Utilizator B se autentifică pe același dispozitiv -> nu vede datele lui A
const scopeB = Store.scopeForUser('bob-222');
assert.strictEqual(Store.loadPartitionedState(scopeB, st).state, null, 'New user B must NOT inherit user A state');
Store.savePartitionedState(scopeB, userBData, st);
assert.strictEqual(Store.loadPartitionedState(scopeA, st).state.calendars[0].name, 'Cont Popescu', 'User A partition must stay isolated');
assert.strictEqual(Store.loadPartitionedState(scopeB, st).state.calendars[0].name, 'Cont Ionescu', 'User B partition must hold own data');

// 4. Logout -> revine curat pe partiția Guest (nu lasă datele lui B în cheia activă legacy)
const restoredGuest = Store.switchPartitionOnLogout(st);
assert.strictEqual(Store.getActiveScope(st), 'guest');
assert.ok(restoredGuest && restoredGuest.calendars[0].name === 'Ture Guest', 'Logout must restore Guest partition cleanly');
assert.strictEqual(JSON.parse(st.getItem(Store.LEGACY_STATE_KEY)).calendars[0].name, 'Ture Guest', 'Legacy key must sync to Guest on logout');

console.log('✓ local-partition.test.js: izolare Guest / user:A / user:B și restaurare curată la logout trecute.');
