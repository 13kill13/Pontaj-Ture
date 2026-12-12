/* Test automat: Tratare erori stocare (QuotaExceededError / SecurityError) fără crash și cu fallback în memorie */
'use strict';

const assert = require('assert');
const Store = require('../modules/local-storage.js');

Store._resetMemoryForTest();

const quotaStorage = {
  getItem() { return null; },
  setItem() {
    const err = new Error('Setting the value exceeded the quota.');
    err.name = 'QuotaExceededError';
    err.code = 22;
    throw err;
  },
  removeItem() {}
};

const securityStorage = {
  getItem() {
    const err = new Error('Access is denied for this document.');
    err.name = 'SecurityError';
    throw err;
  },
  setItem() {
    const err = new Error('Access is denied for this document.');
    err.name = 'SecurityError';
    throw err;
  },
  removeItem() {
    const err = new Error('Access is denied');
    err.name = 'SecurityError';
    throw err;
  }
};

// 1. QuotaExceededError: nu aruncă excepție, emite mesaj în română și păstrează datele în memoria sesiunii
const events = [];
const unsub = Store.onStorageError(info => events.push(info));

const rQuota = Store.safeSetItem('test-quota-key', '{"hello":1}', quotaStorage);
assert.strictEqual(rQuota.ok, false);
assert.strictEqual(rQuota.quotaExceeded, true, 'QuotaExceededError must be detected');
assert.strictEqual(rQuota.inMemory, true, 'Value must remain in memory fallback');
assert.ok(rQuota.messageRo && /plin/i.test(rQuota.messageRo), 'Must expose clear Romanian quota message');
assert.ok(events.some(e => e.quotaExceeded === true), 'Storage error listener must be notified');

// Citește înapoi din fallback-ul de memorie
const gotMem = Store.safeGetItem('test-quota-key', quotaStorage);
assert.strictEqual(gotMem.ok, true);
assert.strictEqual(gotMem.fromMemory, true);
assert.strictEqual(gotMem.value, '{"hello":1}');

// 2. savePartitionedState rezistă la QuotaExceededError fără crash
const partRes = Store.savePartitionedState('guest', { calendars: [{ id: 'c1', name: 'Test' }] }, quotaStorage);
assert.strictEqual(partRes.quotaExceeded, true);
assert.ok(partRes.messageRo && partRes.messageRo.length > 20);

// 3. SecurityError (ex. mod privat strict): fără crash la get/set/remove
const rSecSet = Store.safeSetItem('sec-key', 'val', securityStorage);
assert.strictEqual(rSecSet.ok, false);
assert.strictEqual(rSecSet.quotaExceeded, false);
assert.ok(rSecSet.messageRo && /blocată/i.test(rSecSet.messageRo));

const rSecGet = Store.safeGetItem('sec-key', securityStorage);
assert.strictEqual(rSecGet.fromMemory, true);
assert.strictEqual(rSecGet.value, 'val');

const rSecRm = Store.safeRemoveItem('sec-key', securityStorage);
assert.strictEqual(rSecRm.ok, false);

unsub();
console.log('✓ storage-failure.test.js: QuotaExceededError, SecurityError, fallback în memorie și notificări utilizator trecute fără crash.');
