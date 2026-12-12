/* Pontaj Ture — Arhitectură locală rezilientă (100% offline):
   - Wrapper sigur pentru localStorage (tratează QuotaExceededError / SecurityError fără crash)
   - Partiționare locală Guest vs cont conectat (user:<id>) pentru a preveni scurgerea datelor între conturi
   - Import explicit Guest → Cont fără suprascriere silențioasă a datelor din cloud
   - Backup snapshot IndexedDB (pt-local-backup-db) pentru recuperare automată la curățarea localStorage
   - Autosalvare locală PV (zero cloud PII, resetabilă instant) */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LocalDataStore = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  var LEGACY_STATE_KEY = 'ore-ture-state-v1';
  var GUEST_STATE_KEY = 'ore-ture-state-guest-v1';
  var USER_STATE_PREFIX = 'ore-ture-state-u:';
  var ACTIVE_SCOPE_KEY = 'ore-ture-active-scope-v1';
  var PV_AUTOSAVE_KEY = 'pt-op-pv-autosave-v1';
  var IDB_NAME = 'pt-local-backup-db';
  var IDB_VERSION = 1;
  var IDB_STORE = 'snapshots';

  var memoryFallback = Object.create(null);
  var storageListeners = [];
  var lastStorageError = null;

  function isQuotaError(err) {
    if (!err) return false;
    var name = String(err.name || '');
    var msg = String(err.message || '');
    return name === 'QuotaExceededError' ||
      name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      err.code === 22 || err.code === 1014 ||
      /quota|storage.*full|exceeded/i.test(msg);
  }

  function notifyStorageError(info) {
    lastStorageError = info;
    storageListeners.forEach(function (fn) {
      try { fn(info); } catch (e) {}
    });
  }

  function onStorageError(fn) {
    if (typeof fn === 'function') storageListeners.push(fn);
    return function () {
      storageListeners = storageListeners.filter(function (x) { return x !== fn; });
    };
  }

  function getStorage(customStorage) {
    if (customStorage) return customStorage;
    try { return root && root.localStorage ? root.localStorage : null; } catch (e) { return null; }
  }

  function safeGetItem(key, customStorage) {
    var st = getStorage(customStorage);
    if (st) {
      try {
        var v = st.getItem(key);
        if (v !== null && v !== undefined) return { ok: true, value: v, fromMemory: false };
      } catch (err) {
        notifyStorageError({ op: 'get', key: key, error: err, quotaExceeded: false });
      }
    }
    if (Object.prototype.hasOwnProperty.call(memoryFallback, key)) {
      return { ok: true, value: memoryFallback[key], fromMemory: true };
    }
    return { ok: !!st, value: null, fromMemory: !st };
  }

  function safeSetItem(key, value, customStorage) {
    var str = String(value);
    memoryFallback[key] = str;
    var st = getStorage(customStorage);
    if (!st) {
      var info = { op: 'set', key: key, error: new Error('localStorage unavailable'), quotaExceeded: false };
      notifyStorageError(info);
      return { ok: false, persisted: false, inMemory: true, quotaExceeded: false, error: info.error };
    }
    try {
      st.setItem(key, str);
      return { ok: true, persisted: true, inMemory: true, quotaExceeded: false, error: null };
    } catch (err) {
      var q = isQuotaError(err);
      var errInfo = {
        op: 'set',
        key: key,
        error: err,
        quotaExceeded: q,
        messageRo: q
          ? 'Spațiul local al browserului este plin — modificările sunt păstrate în memorie și în copia IndexedDB. Exportă o copie JSON din Setări → Date.'
          : 'Stocarea locală a browserului este blocată — modificările rămân active în sesiunea curentă.'
      };
      notifyStorageError(errInfo);
      return { ok: false, persisted: false, inMemory: true, quotaExceeded: q, error: err, messageRo: errInfo.messageRo };
    }
  }

  function safeRemoveItem(key, customStorage) {
    delete memoryFallback[key];
    var st = getStorage(customStorage);
    if (!st) return { ok: false };
    try {
      st.removeItem(key);
      return { ok: true };
    } catch (err) {
      notifyStorageError({ op: 'remove', key: key, error: err, quotaExceeded: false });
      return { ok: false, error: err };
    }
  }

  /* ---------- Partiționare locală: Guest vs Cont (user:<id>) ---------- */
  function scopeForUser(userId) {
    return userId ? ('user:' + String(userId)) : 'guest';
  }

  function stateKeyForScope(scope) {
    if (!scope || scope === 'guest') return GUEST_STATE_KEY;
    if (scope.indexOf('user:') === 0) return USER_STATE_PREFIX + scope.slice(5);
    return USER_STATE_PREFIX + scope;
  }

  function getActiveScope(customStorage) {
    var r = safeGetItem(ACTIVE_SCOPE_KEY, customStorage);
    return (r.value && (r.value === 'guest' || r.value.indexOf('user:') === 0)) ? r.value : 'guest';
  }

  function setActiveScope(scope, customStorage) {
    var s = (scope && scope.indexOf('user:') === 0) ? scope : 'guest';
    safeSetItem(ACTIVE_SCOPE_KEY, s, customStorage);
    return s;
  }

  function savePartitionedState(scope, stateObj, customStorage, customIdb) {
    var s = scope || 'guest';
    var raw = typeof stateObj === 'string' ? stateObj : JSON.stringify(stateObj);
    var partKey = stateKeyForScope(s);
    var resPart = safeSetItem(partKey, raw, customStorage);
    // Păstrăm cheia activă legacy sincronizată cu partiția activă pentru compatibilitate cu restul modulelor
    var resLegacy = safeSetItem(LEGACY_STATE_KEY, raw, customStorage);
    setActiveScope(s, customStorage);
    // Snapshot asincron în IndexedDB (nu blochează UI)
    writeIdbSnapshot(s, raw, customIdb).catch(function () {});
    return {
      ok: resPart.ok && resLegacy.ok,
      persisted: resPart.persisted || resLegacy.persisted,
      quotaExceeded: resPart.quotaExceeded || resLegacy.quotaExceeded,
      messageRo: resPart.messageRo || resLegacy.messageRo || null,
      raw: raw,
      scope: s
    };
  }

  function loadPartitionedState(scope, customStorage) {
    var s = scope || 'guest';
    var partKey = stateKeyForScope(s);
    var p = safeGetItem(partKey, customStorage);
    if (p.value) {
      try { return { state: JSON.parse(p.value), raw: p.value, source: partKey }; } catch (e) {}
    }
    // Migrare lină din cheia legacy doar pentru guest sau dacă nu există partiție separată
    var active = getActiveScope(customStorage);
    if (s === 'guest' || active === s) {
      var leg = safeGetItem(LEGACY_STATE_KEY, customStorage);
      if (leg.value) {
        try {
          var parsed = JSON.parse(leg.value);
          safeSetItem(partKey, leg.value, customStorage);
          return { state: parsed, raw: leg.value, source: LEGACY_STATE_KEY };
        } catch (e) {}
      }
    }
    return { state: null, raw: null, source: null };
  }

  function switchPartitionOnLogout(customStorage) {
    setActiveScope('guest', customStorage);
    var guest = loadPartitionedState('guest', customStorage);
    if (guest.raw) {
      safeSetItem(LEGACY_STATE_KEY, guest.raw, customStorage);
    } else {
      safeRemoveItem(LEGACY_STATE_KEY, customStorage);
    }
    return guest.state;
  }

  /* ---------- Import explicit Guest → Cont ---------- */
  function calendarHasData(cal) {
    if (!cal || typeof cal !== 'object') return false;
    var a = cal.assignments || {};
    var hasAssg = Object.keys(a).some(function (k) { return Array.isArray(a[k]) ? a[k].length > 0 : !!a[k]; });
    var hasNotes = cal.notes && Object.keys(cal.notes).length > 0;
    var hasDetails = cal.dayDetails && Object.keys(cal.dayDetails).length > 0;
    return !!(hasAssg || hasNotes || hasDetails);
  }

  function stateHasUserData(st) {
    if (!st || !Array.isArray(st.calendars)) return false;
    return st.calendars.some(calendarHasData);
  }

  function calendarSignature(cal) {
    if (!cal) return '';
    var baseName = String(cal.name || '').replace(/\s*\(importat local\)$/i, '').trim();
    return JSON.stringify({
      name: baseName,
      assignments: cal.assignments || {},
      notes: cal.notes || {},
      dayDetails: cal.dayDetails || {}
    });
  }

  function detectGuestImportCandidate(guestState, cloudState) {
    if (!stateHasUserData(guestState)) return { hasCandidate: false, newCalendarsCount: 0, sameAsCloud: true };
    if (!cloudState || !Array.isArray(cloudState.calendars) || !cloudState.calendars.length) {
      return { hasCandidate: true, newCalendarsCount: guestState.calendars.length, sameAsCloud: false };
    }
    var cloudSigs = {};
    cloudState.calendars.forEach(function (c) { cloudSigs[calendarSignature(c)] = true; });
    var uniqueGuest = guestState.calendars.filter(function (c) {
      return calendarHasData(c) && !cloudSigs[calendarSignature(c)];
    });
    return {
      hasCandidate: uniqueGuest.length > 0,
      newCalendarsCount: uniqueGuest.length,
      sameAsCloud: uniqueGuest.length === 0
    };
  }

  function resolveGuestImport(mode, guestState, cloudState) {
    // mode: 'cloud' | 'merge' | 'replace_cloud'
    var clone = function (x) { return x ? JSON.parse(JSON.stringify(x)) : null; };
    var g = clone(guestState);
    var c = clone(cloudState);
    if (mode === 'cloud') {
      return { state: c || g, importedCount: 0, shouldPush: !c && !!g };
    }
    if (mode === 'replace_cloud') {
      return { state: g || c, importedCount: g && g.calendars ? g.calendars.length : 0, shouldPush: true };
    }
    // 'merge': păstrează toate calendarele din cloud și adaugă doar calendarele distincte din Guest (fără suprascriere!)
    if (!c || !Array.isArray(c.calendars)) {
      return { state: g, importedCount: g && g.calendars ? g.calendars.length : 0, shouldPush: true };
    }
    if (!g || !Array.isArray(g.calendars)) {
      return { state: c, importedCount: 0, shouldPush: false };
    }
    var existingIds = {};
    var existingSigs = {};
    c.calendars.forEach(function (cal) {
      existingIds[cal.id] = true;
      existingSigs[calendarSignature(cal)] = true;
    });
    var imported = 0;
    g.calendars.forEach(function (gCal, idx) {
      if (!calendarHasData(gCal)) return;
      if (existingSigs[calendarSignature(gCal)]) return;
      var copy = clone(gCal);
      if (!copy.id || existingIds[copy.id]) {
        copy.id = 'c_imp_' + Date.now() + '_' + idx;
      }
      if (c.calendars.some(function (x) { return x.name === copy.name; })) {
        copy.name = (copy.name || 'Calendar') + ' (importat local)';
      }
      c.calendars.push(copy);
      existingIds[copy.id] = true;
      existingSigs[calendarSignature(copy)] = true;
      imported++;
    });
    return { state: c, importedCount: imported, shouldPush: imported > 0 };
  }

  /* ---------- IndexedDB Snapshot Backup & Recovery ---------- */
  function getIdb(customIdb) {
    if (customIdb) return customIdb;
    try { return root && root.indexedDB ? root.indexedDB : null; } catch (e) { return null; }
  }

  function openSnapshotDb(customIdb) {
    var idb = getIdb(customIdb);
    if (!idb || typeof idb.open !== 'function') {
      return Promise.reject(new Error('IndexedDB unavailable'));
    }
    return new Promise(function (resolve, reject) {
      try {
        var req = idb.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = function (ev) {
          var db = ev.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: 'scope' });
          }
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error || new Error('IDB open failed')); };
      } catch (err) { reject(err); }
    });
  }

  function writeIdbSnapshot(scope, rawOrObj, customIdb) {
    var s = scope || 'guest';
    var raw = typeof rawOrObj === 'string' ? rawOrObj : JSON.stringify(rawOrObj);
    return openSnapshotDb(customIdb).then(function (db) {
      return new Promise(function (resolve, reject) {
        try {
          var tx = db.transaction(IDB_STORE, 'readwrite');
          var store = tx.objectStore(IDB_STORE);
          var rec = { scope: s, raw: raw, updatedAt: new Date().toISOString() };
          var req = store.put(rec);
          req.onsuccess = function () { resolve({ ok: true, scope: s, updatedAt: rec.updatedAt }); };
          req.onerror = function () { reject(req.error || new Error('IDB put failed')); };
          tx.oncomplete = function () { try { db.close(); } catch (e) {} };
        } catch (err) {
          try { db.close(); } catch (e) {}
          reject(err);
        }
      });
    });
  }

  function readIdbSnapshot(scope, customIdb) {
    var s = scope || 'guest';
    return openSnapshotDb(customIdb).then(function (db) {
      return new Promise(function (resolve, reject) {
        try {
          var tx = db.transaction(IDB_STORE, 'readonly');
          var store = tx.objectStore(IDB_STORE);
          var req = store.get(s);
          req.onsuccess = function () {
            var res = req.result || null;
            try { db.close(); } catch (e) {}
            if (!res || !res.raw) return resolve(null);
            try {
              resolve({ scope: res.scope, state: JSON.parse(res.raw), raw: res.raw, updatedAt: res.updatedAt });
            } catch (e) { resolve(null); }
          };
          req.onerror = function () { try { db.close(); } catch (e) {} reject(req.error || new Error('IDB get failed')); };
        } catch (err) {
          try { db.close(); } catch (e) {}
          reject(err);
        }
      });
    });
  }

  function recoverStateFromIdb(scope, customStorage, customIdb) {
    var s = scope || getActiveScope(customStorage);
    var local = loadPartitionedState(s, customStorage);
    if (local.state) {
      return Promise.resolve({ recovered: false, state: local.state, source: local.source });
    }
    return readIdbSnapshot(s, customIdb).then(function (snap) {
      if (snap && snap.state && Array.isArray(snap.state.calendars) && snap.state.calendars.length) {
        safeSetItem(stateKeyForScope(s), snap.raw, customStorage);
        safeSetItem(LEGACY_STATE_KEY, snap.raw, customStorage);
        return { recovered: true, state: snap.state, source: 'indexeddb', updatedAt: snap.updatedAt };
      }
      return { recovered: false, state: null, source: null };
    }).catch(function () {
      return { recovered: false, state: null, source: null };
    });
  }

  /* ---------- Autosalvare locală PV (zero cloud PII) ---------- */
  function savePvAutosave(pvObj, meta, customStorage) {
    if (!pvObj || typeof pvObj !== 'object') return { ok: false };
    var payload = {
      version: 1,
      savedAt: new Date().toISOString(),
      pvStep: (meta && meta.pvStep) || 1,
      pvBlankMode: !!(meta && meta.pvBlankMode),
      pv: pvObj
    };
    return safeSetItem(PV_AUTOSAVE_KEY, JSON.stringify(payload), customStorage);
  }

  function loadPvAutosave(customStorage) {
    var r = safeGetItem(PV_AUTOSAVE_KEY, customStorage);
    if (!r.value) return null;
    try {
      var parsed = JSON.parse(r.value);
      if (parsed && parsed.pv && typeof parsed.pv === 'object') return parsed;
    } catch (e) {}
    return null;
  }

  function clearPvAutosave(customStorage) {
    return safeRemoveItem(PV_AUTOSAVE_KEY, customStorage);
  }

  function _resetMemoryForTest() {
    memoryFallback = Object.create(null);
    lastStorageError = null;
  }

  return {
    LEGACY_STATE_KEY: LEGACY_STATE_KEY,
    GUEST_STATE_KEY: GUEST_STATE_KEY,
    USER_STATE_PREFIX: USER_STATE_PREFIX,
    ACTIVE_SCOPE_KEY: ACTIVE_SCOPE_KEY,
    PV_AUTOSAVE_KEY: PV_AUTOSAVE_KEY,
    IDB_NAME: IDB_NAME,
    IDB_STORE: IDB_STORE,
    isQuotaError: isQuotaError,
    onStorageError: onStorageError,
    getLastStorageError: function () { return lastStorageError; },
    safeGetItem: safeGetItem,
    safeSetItem: safeSetItem,
    safeRemoveItem: safeRemoveItem,
    scopeForUser: scopeForUser,
    stateKeyForScope: stateKeyForScope,
    getActiveScope: getActiveScope,
    setActiveScope: setActiveScope,
    savePartitionedState: savePartitionedState,
    loadPartitionedState: loadPartitionedState,
    switchPartitionOnLogout: switchPartitionOnLogout,
    calendarHasData: calendarHasData,
    stateHasUserData: stateHasUserData,
    detectGuestImportCandidate: detectGuestImportCandidate,
    resolveGuestImport: resolveGuestImport,
    writeIdbSnapshot: writeIdbSnapshot,
    readIdbSnapshot: readIdbSnapshot,
    recoverStateFromIdb: recoverStateFromIdb,
    savePvAutosave: savePvAutosave,
    loadPvAutosave: loadPvAutosave,
    clearPvAutosave: clearPvAutosave,
    _resetMemoryForTest: _resetMemoryForTest
  };
});
