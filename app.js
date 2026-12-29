/* =========================================================
   Pontaj Ture — Calculator de ore de lucru și tare
   Static app — no dependencies, everything saved in localStorage
   ========================================================= */

// ---------- Norma lunară: calculată dinamic din calendar (28/29/30/31 zile, luni–vineri fără sărbători legale) ----------
// Profilul din „Studio de calcul” poate defini propria formulă pentru Norma (ex. ZILE_LUCRATOARE * 8 sau * 7).

// ---------- Zile libere (sursă publică: zilelibere.com + Codul Muncii) ----------
// holidays-data.js (generat la build din holidays-data.json) pune datele pe window.
const HOLIDAYS_DATA = (typeof window !== 'undefined' && window.HOLIDAYS_DATA) || {
  source:'zilelibere.com + Codul Muncii', updated:'', categories:[], days:{}, ranges:[]
};
const HOLIDAY_CATEGORIES = (HOLIDAYS_DATA.categories && HOLIDAYS_DATA.categories.length) ? HOLIDAYS_DATA.categories : [
  { id:'legal', name:'Sărbători legale', cls:'legal' },
  { id:'religios', name:'Sărbători religioase', cls:'religios' },
  { id:'vacanta', name:'Vacanțe școlare', cls:'vacanta' },
  { id:'punte', name:'Punți / concediu sugerat', cls:'punte' },
];
// Zilele libere trăiesc și în state.holidaysData, ca să poată fi trimise în cloud
// împreună cu celelalte setări. Datele înglobate sunt punctul de pornire când
// rețeaua nu e disponibilă (cache-ul local nu generează niciodată erori).
function defaultHolidayState() {
  return {
    source: HOLIDAYS_DATA.source || 'zilelibere.com + Codul Muncii',
    updated: HOLIDAYS_DATA.updated || '',
    days: HOLIDAYS_DATA.days || {},
    ranges: HOLIDAYS_DATA.ranges || [],
    lastHybridSync: ''
  };
}

// ---------- Doar zilele libere legale primesc eticheta ZL ----------
// Sursa autoritară e Codul Muncii (Legea 53/2003, art. 139), NU culoarea celulei
// dintr-un tabel de pe internet. O zi de vacanță școlară (5/12/19/20 iunie 2026,
// 23 decembrie 2026), o punte sau o sărbătoare religioasă rămâne în categoria ei
// și nu devine ZL, nici după o sincronizare live cu date colorate greșit.
const LEGAL_RULES = HOLIDAYS_DATA.legalRules || { fixed:{}, movable:{} };
const LEGAL_NOT_RE = /vacan|ultima zi|prima zi|curs|școal|scoal|punte|concediu|minivacan|revelion|ajunul/i;
const LEGAL_NAME_RE = /anul nou|boboteaza|botezul domnului|sf\.?\s*(ioan|ion|andrei)|unirea principatelor|vinerea mare|pa[șs]te|ziua muncii|ziua copilului|ziua na[țt]ional|rusalii|adormirea|sf\.?\s*maria|cr[ăa]ciun/i;
function legalExpectation(y, m, d) {
  const mov = (LEGAL_RULES.movable || {})[y] || {};
  return (LEGAL_RULES.fixed || {})[`${m + 1}-${d}`] || mov[`${y}-${m + 1}-${d}`] || null;
}
function classifyHoliday(y, m, d, name, cat) {
  const n = String(name || '').trim();
  const expected = legalExpectation(y, m, d);
  const legalName = !LEGAL_NOT_RE.test(n) && LEGAL_NAME_RE.test(n);
  if ((cat === 'legal' && (legalName || (!n && expected))) || (cat !== 'legal' && expected && legalName)) {
    return { name: expected || n, cat:'legal' };
  }
  let demoted = 'religios';
  if (/vacan|ultima zi|prima zi|curs|școal|scoal/i.test(n)) demoted = 'vacanta';
  else if (/punte|concediu|minivacan/i.test(n)) demoted = 'punte';
  return { name: n, cat: demoted };
}
function normalizeHoliday(key, entry) {
  const p = String(key).split('-').map(Number);
  // Sursa publică (Nager.Date) vine deja clasificată: tipul "Public" e zi liberă
  // legală indiferent cum e scris numele, deci nu o retrogradăm după regex-ul de nume.
  if (entry && entry.trusted && (entry.cat === 'legal' || entry.cat === 'religios')) {
    return { name: entry.name, cat: entry.cat };
  }
  return classifyHoliday(p[0], p[1] - 1, p[2], entry.name, entry.cat);
}

// O zi poate purta MAI MULTE sărbători/vacanțe. De exemplu 25 decembrie e în același
// timp sărbătoare legală (SDSL) și în vacanța de iarnă. Le păstrăm pe toate, ca să se
// poată suprapune peste zilele SDSL și peste ture, nu una în locul celeilalte.

// ---------- Zile libere legale calculate (Codul Muncii art. 139 + Paștele ortodox) ----------
// Funcționează pentru ORICE an, offline, ca să nu rămână niciodată un an gol (ex. 2027).
// Marcajele legale din 2026 sunt reconstruite din regulile locale ale Codului muncii.
function orthodoxEaster(y) {
  const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
  const dt = new Date(y, month - 1, day + 13);   // iulian → gregorian (1900–2099)
  return dt;
}
function computedLegalDays(y) {
  const out = {};
  const put = (dt, name) => { out[`${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`] = name; };
  const fx = (mo, d, name) => put(new Date(y, mo - 1, d), name);
  fx(1,1,'Anul Nou'); fx(1,2,'Anul Nou'); fx(1,6,'Boboteaza'); fx(1,7,'Sf. Ioan');
  fx(1,24,'Unirea Principatelor'); fx(5,1,'Ziua Muncii'); fx(6,1,'Ziua Copilului');
  fx(8,15,'Adormirea Maicii Domnului'); fx(11,30,'Sf. Andrei'); fx(12,1,'Ziua Națională');
  fx(12,25,'Crăciun'); fx(12,26,'Crăciun');
  const e = orthodoxEaster(y), off = n => new Date(e.getFullYear(), e.getMonth(), e.getDate() + n);
  put(off(-2), 'Vinerea Mare'); put(off(0), 'Paște'); put(off(1), 'Paște (a doua zi)');
  put(off(49), 'Rusalii'); put(off(50), 'Rusalii (a doua zi)');
  return out;
}
function gregorianEaster(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
// Sărbători religioase din România (NU sunt zile libere legale — se lucrează normal, dacă nu e prevăzut altfel).
function computedReligiousDays(y) {
  const out = {};
  const put = (dt, name) => { out[`${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`] = name; };
  const fx = (mo, d, name) => put(new Date(y, mo - 1, d), name);
  fx(1,30,'Sf. Trei Ierarhi'); fx(2,2,'Întâmpinarea Domnului'); fx(3,25,'Buna Vestire'); fx(4,23,'Sf. Gheorghe');
  fx(5,21,'Sf. Constantin și Elena'); fx(6,24,'Nașterea Sf. Ioan Botezătorul'); fx(6,29,'Sf. Petru și Pavel');
  fx(7,20,'Sf. Ilie'); fx(8,6,'Schimbarea la Față'); fx(9,8,'Nașterea Maicii Domnului'); fx(9,14,'Înălțarea Sfintei Cruci');
  fx(10,14,'Sf. Cuv. Parascheva'); fx(10,26,'Sf. Dimitrie'); fx(11,8,'Soborul Sf. Mihail și Gavriil');
  fx(11,21,'Intrarea Maicii Domnului în Biserică'); fx(12,6,'Sf. Nicolae'); fx(12,20,'Ignatul'); fx(12,27,'Sf. Ștefan');
  const e = orthodoxEaster(y), off = n => new Date(e.getFullYear(), e.getMonth(), e.getDate() + n);
  put(off(-7), 'Duminica Floriilor'); put(off(-3), 'Joia Mare'); put(off(-1), 'Sâmbăta Mare');
  put(off(39), 'Înălțarea Domnului (Ziua Eroilor)');
  const ge = gregorianEaster(y);
  if (ge.getTime() !== e.getTime()) put(ge, 'Paștele catolic / greco-catolic');
  return out;
}
function addComputedLegal(map) {
  // Începând cu 2026, numai regulile locale din art. 139 stabilesc marcajul ZL.
  // Datele externe pot furniza etichete religioase și școlare.
  const now = new Date().getFullYear();
  const years = new Set();
  for (let y = now - 2; y <= now + 5; y++) years.add(y);
  Object.keys(map).forEach(k => {
    const y = Number(k.split('-')[0]);
    if (y >= 2026 && y <= 2099) {
      years.add(y);
      map[k] = map[k].filter(h => h.cat !== 'legal');
    }
  });
  years.forEach(y => {
    if (y < 2026 || y > 2099) return;
    const days = computedLegalDays(y);
    Object.keys(days).forEach(k => {
      const arr = map[k] || (map[k] = []);
      arr.push({ name: days[k], cat: 'legal' });
    });
    const rel = computedReligiousDays(y);
    Object.keys(rel).forEach(k => {
      const arr = map[k] || (map[k] = []);
      if (!arr.some(x => x.cat === 'legal' || x.cat === 'religios')) arr.push({ name: rel[k], cat: 'religios' });
    });
  });
  // Păstrăm completările religioase pentru anii anteriori.
  for (let y = now - 2; y < 2026; y++) {
    const days = computedLegalDays(y), rel = computedReligiousDays(y);
    Object.keys(days).forEach(k => {
      const arr = map[k] || (map[k] = []);
      if (!arr.some(x => x.cat === 'legal')) arr.push({ name: days[k], cat: 'legal' });
    });
    Object.keys(rel).forEach(k => {
      const arr = map[k] || (map[k] = []);
      if (!arr.some(x => x.cat === 'legal' || x.cat === 'religios')) arr.push({ name: rel[k], cat: 'religios' });
    });
  }
}

const HOLIDAYS = (function () {
  const map = {};
  const push = (k, entry) => {
    if (!entry || !entry.name) return;
    const arr = map[k] || (map[k] = []);
    if (!arr.some(x => x.name === entry.name && x.cat === entry.cat)) arr.push(entry);
  };
  Object.keys(HOLIDAYS_DATA.days || {}).forEach(k => {
    const v = HOLIDAYS_DATA.days[k];
    (Array.isArray(v) ? v : [v]).forEach(entry => push(k, normalizeHoliday(k, entry)));
  });
  // Range-urile de vacanță se expandează o dată, la pornire, în zile calendaristice.
  (HOLIDAYS_DATA.ranges || []).forEach(r => {
    const a = String(r.from).split('-').map(Number), b = String(r.to).split('-').map(Number);
    let y = a[0], m = a[1] - 1, d = a[2], guard = 0;
    const end = new Date(b[0], b[1] - 1, b[2]).getTime();
    while (new Date(y, m, d).getTime() <= end && guard++ < 4000) {
      push(`${y}-${m + 1}-${d}`, classifyHoliday(y, m, d, r.name, r.cat || 'vacanta'));
      d++;
      const dim = new Date(y, m + 1, 0).getDate();
      if (d > dim) { d = 1; m++; if (m > 11) { m = 0; y++; } }
    }
  });
  addComputedLegal(map);
  return map;
})();
// Întotdeauna o LISTĂ (golă când ziua nu are sărbătoare), ca vacanțele să se poată
// suprapune cu sărbătorile legale / SDSL și cu turele din aceeași zi.
function holidaysFor(y, m, d) { return HOLIDAYS[`${y}-${m + 1}-${d}`] || []; }
function visibleHolidays(c, y, m, d) {
  return holidaysFor(y, m, d).filter(h => c.filters && c.filters[h.cat] !== false);
}
function holTag(cat) { return ({ legal:'ZL', vacanta:'VAC', religios:'SĂR', punte:'P' })[cat] || 'SĂR'; }
// Alias pentru codul care mai citește vechea hartă de sărbători legale.
const LEGAL_HOLIDAYS = {};
function rebuildLegalMap() {
  Object.keys(LEGAL_HOLIDAYS).forEach(k => delete LEGAL_HOLIDAYS[k]);
  Object.keys(HOLIDAYS).forEach(k => {
    const legal = HOLIDAYS[k].filter(h => h.cat === 'legal');
    if (legal.length) LEGAL_HOLIDAYS[k] = legal.map(h => h.name).join(', ');
  });
}
rebuildLegalMap();

// Un răspuns live de pe zilelibere.com (sau o copie făcută la build) poate înlocui
// datele înglobate fără să schimbe codul. Cache-ul e folosit când browserul e offline.
const HOLIDAY_CACHE_KEY = 'ore-ture-holidays-cache-v2';
function applyHolidayData(data, quiet) {
  if (!data || !data.days) return false;
  Object.keys(HOLIDAYS).forEach(k => delete HOLIDAYS[k]);
  const push = (k, entry) => {
    if (!entry || !entry.name) return;
    const arr = HOLIDAYS[k] || (HOLIDAYS[k] = []);
    if (!arr.some(x => x.name === entry.name && x.cat === entry.cat)) arr.push(entry);
  };
  Object.keys(data.days || {}).forEach(k => {
    const v = data.days[k];
    (Array.isArray(v) ? v : [v]).forEach(entry => push(k, normalizeHoliday(k, entry)));
  });
  (data.ranges || []).forEach(r => {
    const a = String(r.from).split('-').map(Number), b = String(r.to).split('-').map(Number);
    let y = a[0], m = a[1] - 1, d = a[2], guard = 0;
    const end = new Date(b[0], b[1] - 1, b[2]).getTime();
    while (new Date(y, m, d).getTime() <= end && guard++ < 4000) {
      push(`${y}-${m + 1}-${d}`, classifyHoliday(y, m, d, r.name, r.cat || 'vacanta'));
      d++;
      const dim = new Date(y, m + 1, 0).getDate();
      if (d > dim) { d = 1; m++; if (m > 11) { m = 0; y++; } }
    }
  });
  addComputedLegal(HOLIDAYS);
  rebuildLegalMap();
  if (data.source) HOLIDAYS_DATA.source = data.source;
  if (data.updated) HOLIDAYS_DATA.updated = data.updated;
  HOLIDAYS_DATA.days = data.days || {};
  HOLIDAYS_DATA.ranges = data.ranges || [];
  if (!quiet) {
    try { localStorage.setItem(HOLIDAY_CACHE_KEY, JSON.stringify(data)); } catch (e) { /* storage full */ }
    (state && state.calendars ? state.calendars : []).forEach(c => { c.holidaysUpdated = data.updated; });
  }
  return true;
}
try {
  const cachedHolidays = JSON.parse(localStorage.getItem(HOLIDAY_CACHE_KEY) || 'null');
  if (cachedHolidays && cachedHolidays.days) applyHolidayData(cachedHolidays, true);
} catch (e) { /* ignore a corrupt holiday cache */ }

const PATTERNS = {
  // — ture de 12 / 24 ore (convenția aplicației: Z 14h, N 13h pontate; editabile în Setări → Calcul)
  '12/24-12/48': { zile:['Z','N','L','L'] },
  '12/24':       { zile:['Z','L','N','L'] },
  '12/24-24/72': { zile:['Z','N','L','L','L','L'] },
  '24/48':       { zile:['Z','L','L'] },
  '24/72':       { zile:['Z','L','L','L'] },
  // — 12 ore reale (07–19 / 19–07)
  '12h-zi-noapte-2L':   { zile:['Z12','N12','L','L'] },
  '12h-2zi-2noapte-4L': { zile:['Z12','Z12','N12','N12','L','L','L','L'] },
  '12/48':              { zile:['Z12','L','L'] },
  // — 8 ore
  '7/5-medic':          { zile:['M7','M7','M7','M7','M7','L','L'] },
  '8/5-birou':          { zile:['B8','B8','B8','B8','B8','L','L'] },
  '8/3-dimineata':      { zile:['S1','S1','S1','S1','S1','L','L'] },
  '8/3-dupaamiaza':     { zile:['S2','S2','S2','S2','S2','L','L'] },
  '8/3-noapte':         { zile:['S3','S3','S3','S3','S3','L','L'] },
  '8/3-rotativ':        { zile:['S1','S1','S1','S1','S1','L','L','S2','S2','S2','S2','S2','L','L','S3','S3','S3','S3','S3','L','L'] },
  '8/3-continuu-4zile': { zile:['S1','S1','S2','S2','S3','S3','L','L'] },
};

// The person asked to be able to create, generate and edit "Tipul de tură".
// Built-in patterns stay fixed; each calendar also holds its own custom ones.
function builtinPatterns() {
  return Object.keys(PATTERNS).map(id => ({ id, name: id, zile: PATTERNS[id].zile.slice(), builtin:true }));
}
function allPatterns(c) { return builtinPatterns().concat((c && c.patternTypes) || []); }
function patternById(c, id) { return allPatterns(c).find(p => p.id === id) || null; }
function currentSequence(c) {
  const p = patternById(c, c.pattern);
  return p ? p.zile : ['Z'];
}
function parseSequence(text) {
  return String(text || '').trim().split(/[\s,;]+/).map(s => s.trim()).filter(Boolean);
}

const COLOR_POOL = ['rec','preg','cont','psih','zi','noapte'];
// The person asked for one category holding all seven named shift codes, next to Concedii/COS.
const TURE_CATEGORY = 'Ture';
// „TureZ” — altă categorie pentru TureZ(Zi), N(Noapte), L(Liber), R(Recuperare), P(Pregatire), Cont.(Continuitate), Psih(Psihologic).
const TUREZ_CATEGORY = 'TureZ';
const BUILTIN_SHIFT_IDS = ['Z','N','L','X','R','P','Cont','Psih'];
const CATEGORY_CLS = {
  'Ture':'zi',
  'TureZ':'zi',
  'Ture de 8 ore':'zi',
  'Ture de 12 ore':'noapte',
  'Ture de 24 ore':'cont',
  'Concedii':'co',
  'COS':'cos',
  'Sărbători':'ort',
  'Altele':'rec',
};
// Free days (L) are drawn exactly like an untouched day in the reference site:
// no fill, no badge, no writing. They stay in the data (0 hours) but never paint a cell.
function shiftRole(t) {
  if (!t) return 'work';
  if (t.role) return t.role;
  if (t.group === 'leave') { const tx = String(t.code || '') + ' ' + String(t.name || ''); return /\bcos\b|suplimentar/i.test(tx) ? 'cos' : (/\bcs\b|studi/i.test(tx) ? 'cs' : (/\bcm\b|medical/i.test(tx) ? 'cm' : 'co')); }
  const code = String(t.code || t.id || '').toUpperCase();
  if (code === 'L' || code === 'LIBER') return 'rest';
  if (code === 'R' || /recuper/.test(String(t.name||'').toLowerCase())) return 'recup';
  return 'work';
}
// Efectul unui rol (configurabil în Setări → Calcul): work = ore lucrate, zero = nimic, cancel = anulează tura de dedesubt (X, R), leave = concediu.
const BUILTIN_EFFECT = { work:'work', free:'cancel', rest:'zero', recup:'cancel', co:'leave', cos:'leave', cs:'leave', cm:'leave', leave:'leave' };
function roleDef(role) { const p = (typeof calcProfile === 'function') ? calcProfile() : null; return p ? (p.roles || []).find(r => r.id === role) : null; }
function roleEffectOf(t) { const role = shiftRole(t), rd = roleDef(role); return rd ? rd.effect : (BUILTIN_EFFECT[role] || 'work'); }
function isFreeMarker(t) { return !!t && roleEffectOf(t) === 'cancel'; }
function isLeaveType(t) { return !!t && (roleEffectOf(t) === 'leave' || (!t.role && t.group === 'leave')); }
function isBlankShift(t) {
  if (!t) return false;
  if (isLeaveType(t)) return false;
  const role = shiftRole(t), rd = roleDef(role);
  if (rd && rd.visible === false) return true;
  if (role === 'rest') return true;
  if (role === 'free') return t.blank !== false;
  if (t.blank === true) return true;
  const code = String(t.code || t.id || '').toUpperCase();
  return !t.role && (code === 'L' || code === 'LIBER');
}
// Ore ale unui tip într-o zi: întâi orele modificate pentru ziua respectivă, apoi orele turei.
function dayTypeHours(c, t, dayDet) {
  if (dayDet && dayDet.shiftHours && dayDet.shiftHours[t.id] != null) return Math.max(0, Number(dayDet.shiftHours[t.id]) || 0);
  if (isLeaveType(t)) return Math.max(0, (t.hours != null && t.hours !== '') ? Number(t.hours) : 8);
  return Math.max(0, MECHANICS.shiftHours(t));
}

const MONTHS_RO = ['Ianuarie','Februarie','Martie','Aprilie','Mai','Iunie','Iulie','August','Septembrie','Octombrie','Noiembrie','Decembrie'];
const COLOR_OPTIONS = [
  ['zi','Gri (Zi)'], ['noapte','Gri închis (Noapte)'], ['liber','Alb (Liber)'],
  ['rec','Gri deschis (Recuperare)'], ['preg','Albastru (Pregătire)'], ['cont','Albastru (Continuitate)'],
  ['psih','Albastru (Psihologic)'], ['co','Galben (Concediu)'], ['cm','Azuriu (Medical)'], ['cos','Liliac (COS)'],
  ['ort','Portocaliu (Sărbătoare)'],
];
// Matches the reference-site palette (styles.css light theme) and the palette tiles.
const TYPE_HEX = { zi:'#E4E4E4', noapte:'#555555', liber:'#FFFFFF', rec:'#F7F7F7', preg:'#E6F1FB',
  cont:'#E6F1FB', psih:'#E6F1FB', co:'#FFF9C4', cm:'#E0F2FE', cos:'#F3E8FF', ort:'#F7977A' };
// Sârbătoare folosește clasa „ort” (portocaliu), ca în paleta de referință.
function typeColor(t) { return t.bg || TYPE_HEX[t.cls] || '#EEEEEE'; }
function contrastColor(hex) {
  const h = String(hex || '').replace('#','');
  if (h.length < 6) return '#1a1a1a';
  const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
  const lum = (0.299*r + 0.587*g + 0.114*b) / 255;
  return lum > 0.6 ? '#1a1a1a' : '#ffffff';
}
function defaultCategories() {
  return [
    { name:'Ture', cls:'zi' }, { name:'TureZ', cls:'zi' }, { name:'Ture de 8 ore', cls:'zi' }, { name:'Ture de 12 ore', cls:'noapte' },
    { name:'Concedii', cls:'co' },
    { name:'COS', cls:'cos' }, { name:'Sărbători', cls:'ort' }, { name:'Altele', cls:'rec' },
  ];
}
function refreshTypeClasses(c) {
  (c.types || []).forEach(t => {
    const cat = (c.categories || []).find(x => x.name === t.category);
    // Turele de bază își păstrează culoarea proprie (N închis, P albastru…) cât timp culoarea categoriei nu a fost schimbată.
    if (t.builtin && cat && cat.cls === CATEGORY_CLS[t.category]) return;
    if (cat && cat.cls) t.cls = cat.cls;
    else if (CATEGORY_CLS[t.category]) t.cls = CATEGORY_CLS[t.category];
  });
}

/* =========================================================
   MECHANICS recovered from the original APK (see MECHANICS.md).
   Package com.pontajture.mobile, classes2.dex (buildPontaj Ture).
   ========================================================= */
// mechanics-data.js (generated by the build from mechanics-data.json) supplies the
// real values decompiled from the original APK. The inline values are a fallback
// so this file still parses and runs on its own.
const APK_MECHANICS = (typeof window !== 'undefined' && window.APK_MECHANICS) || null;
const MECHANICS = Object.assign({
  source: 'Pontaj Ture.apk / com.pontajture.mobile — app de ture gratuită Pontaj Ture.',
  addresses: {},
  settings: { darkMode:false, MantieneTurnosExistentes:true, TipoHoras:'0', tipoMoneda:'€' },
  strings: { FinalizaDiaSiguiente: '*Se încheie a doua zi după' },
  apkShifts: [
    { id:'apk_sabatoare', name:'Sărbătoare',       code:'S',    start:'00:00', end:'00:00', start2:'',    end2:'',    split:false, bg:'#F7977A', fg:'#550804' },
    { id:'apk_ziNaștere', name:'Zi de naștere',   code:'ZN',   start:'00:00', end:'00:00', start2:'',    end2:'',    split:false, bg:'#9BDCF8', fg:'#005F71' },
    { id:'apk_liber',     name:'Timp liber',       code:'L',    start:'00:00', end:'00:00', start2:'',    end2:'',    split:false, bg:'#C7E9CE', fg:'#166558' },
    { id:'apk_mixt',      name:'Dimineaţă / După amiază', code:'M/A', start:'10:00', end:'14:00', start2:'16:00', end2:'20:00', split:true,  bg:'#E1BAEC', fg:'#5C0958' },
    { id:'apk_noapte',    name:'Noapte',           code:'N',    start:'21:00', end:'07:00', start2:'',    end2:'',    split:false, bg:'#7ACDC8', fg:'#005F71' },
    { id:'apk_dupa',      name:'După amiază',      code:'A',    start:'14:00', end:'21:00', start2:'',    end2:'',    split:false, bg:'#F49AC2', fg:'#6B052E' },
    { id:'apk_dimineata', name:'Dimineaţă',        code:'M',    start:'08:00', end:'14:00', start2:'',    end2:'',    split:false, bg:'#FFF699', fg:'#5C5C63' },
  ],
  compareTimes(a, b) {
    if (!b) return 3;
    const sh = +a.slice(0,2), sm = +a.slice(3,5), eh = +b.slice(0,2), em = +b.slice(3,5);
    if (sh > eh || (sh === eh && sm > em)) return 2;
    if (sh === eh && sm === em) return 1;
    return 0;
  },
  scheduleText(clock) {
    if (!clock || !clock.start || !clock.end || clock.start === clock.end) return '';
    let text = `(${clock.start}-${clock.end})`;
    if (clock.split && clock.start2 && clock.end2 && clock.end !== clock.start2) {
      text += ` / (${clock.start2}-${clock.end2})`;
    }
    return text;
  },
  partMinutes(start, end) {
    if (!start || !end) return 0;
    let sh = +start.slice(0,2), sm = +start.slice(3,5);
    let eh = +end.slice(0,2),   em = +end.slice(3,5);
    if (sh > eh || (sh === eh && sm > em)) eh += 24;
    let h = eh - sh;
    let m = em >= sm ? em - sm : (em + 60) - sm;
    if (em < sm) h -= 1;
    return h * 60 + m;
  },
  shiftMinutes(t) {
    if (t.hoursFixed && t.hours != null) return Math.round(Number(t.hours) * 60);   // orele scrise de utilizator
    if (t.hours != null && !t.clock) return Math.round(Number(t.hours) * 60);
    if (!t.clock) return 0;
    let total = this.partMinutes(t.clock.start, t.clock.end);
    if (t.clock.split && t.clock.start2 && t.clock.end2) {
      total += this.partMinutes(t.clock.start2, t.clock.end2);
    }
    const brk = Math.max(0, Number(t.breakMin) || 0);
    return Math.max(0, total - brk);
  },
  shiftHours(t) { return Math.round((this.shiftMinutes(t) / 60) * 100) / 100; },
  extraMinutes(hours, minutes) { return (parseInt('0' + (minutes||0),10)) + (parseInt('0' + (hours||0),10) * 60); }
}, APK_MECHANICS || {});

// ---------- Type catalogue ----------
function builtinTypes() {
  return [
    { id:'Z',    name:'Zi',            code:'Z',    hours:12, group:'shift', role:'work', builtin:true, cls:'zi',     category:TURE_CATEGORY,
      clock:{start:'07:00',end:'19:00',split:false}, breakMin:0 },
    { id:'N',    name:'Noapte',        code:'N',    hours:12, group:'shift', role:'work', builtin:true, cls:'noapte', category:TURE_CATEGORY,
      clock:{start:'19:00',end:'07:00',split:false}, breakMin:0 },
    { id:'L',    name:'Liber',         code:'L',    hours:0,  group:'shift', role:'rest', builtin:true, cls:'liber',  category:TURE_CATEGORY, blank:true },
    { id:'X',    name:'Tură liberă',   code:'X',    hours:0,  group:'shift', role:'free', builtin:true, cls:'liber', category:TURE_CATEGORY, blank:false, balanceMode:'cancel' },
    { id:'R',    name:'Recuperare',    code:'R',    hours:12, group:'shift', role:'recup', balanceHours:12, builtin:true, cls:'rec',    category:TURE_CATEGORY },
    { id:'P',    name:'Pregătire',     code:'P',    hours:8,  group:'shift', role:'work', builtin:true, cls:'preg',   category:TURE_CATEGORY },
    { id:'Cont', name:'Continuitate',  code:'Cont.',hours:12, group:'shift', role:'work', builtin:true, cls:'cont',   category:TURE_CATEGORY },
    { id:'Psih', name:'Psihologic',    code:'Psih', hours:8,  group:'shift', role:'work', builtin:true, cls:'psih',   category:TURE_CATEGORY },
    // „Sârbătoare” apare ca paletă în site-ul de referință (categorie separată, 0h).
    // Ture cu orele reale ale programului (8h / 12h), pentru birou, 3 schimburi și ture de 12 ore.
    { id:'M7', name:'Program 7h', code:'M7', hours:7, group:'shift', role:'work', builtin:true, cls:'zi', category:TURE_CATEGORY,
      clock:{start:'08:00',end:'15:00',split:false}, breakMin:0, skipNonWorking:true },
    { id:'B8', name:'Birou 8h', code:'B8', hours:8, group:'shift', builtin:true, cls:'zi', category:'Ture de 8 ore',
      clock:{start:'08:00',end:'16:00',split:false}, breakMin:0, skipNonWorking:true },
    { id:'S1', name:'Dimineață 06–14', code:'S1', hours:8, group:'shift', builtin:true, cls:'zi', category:'Ture de 8 ore',
      clock:{start:'06:00',end:'14:00',split:false}, breakMin:0 },
    { id:'S2', name:'După-amiază 14–22', code:'S2', hours:8, group:'shift', builtin:true, cls:'preg', category:'Ture de 8 ore',
      clock:{start:'14:00',end:'22:00',split:false}, breakMin:0 },
    { id:'S3', name:'Noapte 22–06', code:'S3', hours:8, group:'shift', builtin:true, cls:'noapte', category:'Ture de 8 ore',
      clock:{start:'22:00',end:'06:00',split:false}, breakMin:0 },
    { id:'Z12', name:'Zi 12h 07–19', code:'Z12', hours:12, group:'shift', builtin:true, cls:'zi', category:'Ture de 12 ore',
      clock:{start:'07:00',end:'19:00',split:false}, breakMin:0 },
    { id:'N12', name:'Noapte 12h 19–07', code:'N12', hours:12, group:'shift', builtin:true, cls:'noapte', category:'Ture de 12 ore',
      clock:{start:'19:00',end:'07:00',split:false}, breakMin:0 },
    { id:'Sarb', name:'Sărbătoare',   code:'Săr',  hours:0,  group:'shift', builtin:true, cls:'ort',    category:'Sărbători' },
    // „TureZ” — altă categorie pentru TureZ(Zi), N(Noapte), L(Liber), R(Recuperare), P(Pregatire), Cont.(Continuitate), Psih(Psihologic).
    { id:'TZ_TureZ', name:'TureZ',       code:'TureZ', hours:12, group:'shift', role:'work', builtin:true, cls:'zi',     category:TUREZ_CATEGORY,
      clock:{start:'07:00',end:'19:00',split:false}, breakMin:0 },
    { id:'TZ_Noapte', name:'Noapte',     code:'N',     hours:12, group:'shift', role:'work', builtin:true, cls:'noapte', category:TUREZ_CATEGORY,
      clock:{start:'19:00',end:'07:00',split:false}, breakMin:0 },
    { id:'TZ_Liber',  name:'Liber',      code:'L',     hours:0,  group:'shift', role:'rest', builtin:true, cls:'liber',  category:TUREZ_CATEGORY, blank:true },
    { id:'TZ_Recuperare', name:'Recuperare', code:'R', hours:12, group:'shift', role:'recup', balanceHours:12, builtin:true, cls:'rec',     category:TUREZ_CATEGORY },
    { id:'TZ_Pregatire',  name:'Pregatire',  code:'P', hours:8,  group:'shift', builtin:true, cls:'preg',   category:TUREZ_CATEGORY },
    { id:'TZ_Cont',   name:'Continuitate', code:'Cont.', hours:12, group:'shift', role:'work', builtin:true, cls:'cont',  category:TUREZ_CATEGORY },
    { id:'TZ_Psih',   name:'Psihologic',   code:'Psih',  hours:8,  group:'shift', role:'work', builtin:true, cls:'psih',   category:TUREZ_CATEGORY },
  ];
}
const LEAVE_TYPES = [
  { id:'CO',  name:'Concediu de odihnă', code:'CO',  hours:8, group:'leave', builtin:true, cls:'co',  category:'Concedii' },
  { id:'CM',  name:'Concediu medical',   code:'CM',  hours:8, group:'leave', builtin:true, cls:'cm',  category:'Concedii' },
  { id:'COS', name:'Concediu de odihnă suplimentar', code:'COS', hours:8, group:'leave', builtin:true, cls:'cos', category:'COS' },
  { id:'CS',  name:'Concediu de studii', code:'CS', hours:8, group:'leave', builtin:true, cls:'cos', category:'COS', role:'cs' },
];

// ---------- State ----------
let STORAGE_KEY = 'ore-ture-state-v1';
let state = loadState();
let liveStateSig = null;   // ultima stare salvată văzută de sincronizarea automată
let localCloudDirty = !!(state && state.pendingSync); // păstrează modificările offline peste reîncărcări
let suppressCloudPush = false; // nu trimitem în cloud datele tocmai descărcate din cloud
let cloudRealtimeChannel = null;
let cloudPollTimer = null;
let lastCloudUpdatedAt = null;
let pendingCloudRow = null;
let cloudConflictPrompt = false;
let deferredConflict = '';
function conflictKey(row) {
  return JSON.stringify([currentUser && currentUser.id, row.updated_at, row.config_json && row.config_json._rev]);
}
let ui = { selected:'Z', paint:false, formMode:null, editing:null, selectedPoss:null, selectedFree:null, overtimeClosed:false };

/* =========================================================
   Meniu retractabil — fiecare meniu are o etichetă de pliere/expansiune.
   Starea persistă în localStorage. Calendarul rămâne mereu deschis.
   ========================================================= */
const MENU_STORAGE = 'ore-ture-menus-v1';
function menuOpen(id) {
  try {
    const m = JSON.parse(localStorage.getItem(MENU_STORAGE) || '{}');
    if (typeof m[id] === 'boolean') return m[id];
  } catch (e) {}
  return false;
}
function applyMenuOpen(id, open) {
  const head = document.querySelector(`[data-menu-id="${id}"]`);
  if (!head) return;
  const body = document.getElementById(head.dataset.menuBody);
  head.setAttribute('aria-expanded', open ? 'true' : 'false');
  const caret = head.querySelector('.caret');
  if (caret) caret.textContent = open ? '▾' : '▶';
  if (body) body.classList.toggle('closed', !open);
  try {
    const m = JSON.parse(localStorage.getItem(MENU_STORAGE) || '{}');
    m[id] = !!open;
    localStorage.setItem(MENU_STORAGE, JSON.stringify(m));
  } catch (e) {}
}
function toggleMenu(id) {
  const head = document.querySelector(`[data-menu-id="${id}"]`);
  if (!head) return;
  const open = head.getAttribute('aria-expanded') !== 'true';
  applyMenuOpen(id, open);
  if (id === 'overtime') ui.overtimeClosed = !open;
}
function initMenus() {
  // La deschiderea paginii toate categoriile sunt restrânse; calendarul rămâne în prim-plan.
  try { localStorage.removeItem(MENU_STORAGE); } catch (e) {}
  document.querySelectorAll('[data-menu-id]').forEach(h => {
    applyMenuOpen(h.dataset.menuId, false);
    h.onclick = () => toggleMenu(h.dataset.menuId);
  });
}
// Deschide meniul overtime-laws automat când există ore suplimentare (ore plus > 0).
function syncOvertimeLaws(total) {
  // Meniurile rămân restrânse până le deschizi tu; doar resetăm starea.
  if (Number(total) <= 0) ui.overtimeClosed = false;
}

// Desfășurare automată a meniurilor care conțin controale relevante până la
// acțiunea utilizatorului (Generează programul, Aplică pe zile, Tura nouă, Setări plată).
function autoOpenMenus(ids) {
  (ids || []).forEach(id => { if (menuOpen(id) === false) applyMenuOpen(id, true); });
}

// ---------- Ghidul overtime complet (modal) ----------
function openOvertimeDetail() {
  const m = document.getElementById('overtime-detail-modal');
  if (!m) return;
  renderOvertimeDetail();
  m.style.display = 'flex';
}
function closeOvertimeDetail() {
  const m = document.getElementById('overtime-detail-modal');
  if (m) {
    m.classList.remove('open');
    m.style.display = 'none';
  }
}
function backToAppFromOvertimeDetail() {
  closeOvertimeDetail();
  if (typeof window.goToSection === 'function') window.goToSection('sec-calendar');
  else window.scrollTo({ top: 0, behavior: 'smooth' });
}

function loadState() {
  let s = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) s = JSON.parse(raw);
  } catch (e) { /* ignore corrupt storage */ }
  if (!s || !Array.isArray(s.calendars) || !s.calendars.length) {
    const first = makeCalendar('Calendarul meu');
    return { calendars:[first], activeId:first.id, theme:'light', holidaysData:defaultHolidayState() };
  }
  s.calendars.forEach(normalizeCalendar);
  if (!s.holidaysData || !s.holidaysData.days) s.holidaysData = defaultHolidayState();
  return s;
}
function normalizeCalendar(c) {
  // Carry-over is a per-month chain. A month's "rămase din luna trecută" is never
  // stored independently — it is always the previous month's "pentru luna viitoare".
  // Migrate the old single global fields once, then drop them so they can't go stale.
  c.carry = c.carry || {};
  if (c.extraPrev != null || c.extraNext != null) {
    const ck = monthKey(c.year, c.month);
    const val = Number(c.extraNext != null ? c.extraNext : c.extraPrev) || 0;
    if (!c.carry[ck]) c.carry[ck] = { v:round2(val), manual:c.autoExtra === false };
    delete c.extraPrev; delete c.extraNext; delete c.autoExtra;
  }
  // Migrare semantică pentru tipurile vechi: codul X devine marcaj liber vizibil,
  // L rămâne repaus invizibil, iar R consumă ore de recuperare chiar dacă vechea
  // versiune îl stoca drept 0h. Rolurile noi nu depind ulterior de abreviere.
  c.types = (c.types || []).map(t => ({ category:'Altele', ...t }));
  c.types.forEach(t => {
    const code=String(t.code||t.id||'').toUpperCase();
    if(!t.role && code==='X'){t.role='free';t.blank=false;}
    else if(!t.role && (code==='L' || code==='LIBER')){t.role='rest';t.blank=true;}
    else if(!t.role && (code==='R' || /recuper/.test(String(t.name||'').toLowerCase()))) t.role='recup';
    if(shiftRole(t)==='recup' && t.balanceHours==null){const h=Number(t.hours)||Number(c.nightHours)||13;t.balanceHours=h;if(!(Number(t.hours)>0))t.hours=h;}
  });
  // Older versions stored a single id per day; overlap needs arrays.
  Object.keys(c.assignments || {}).forEach(k => {
    const v = c.assignments[k];
    c.assignments[k] = Array.isArray(v) ? v : (v ? [v] : []);
  });
  // Păstrăm X ca marcaj vizibil de tură liberă. Eliminăm doar zilele de repaus
  // obișnuite (L), care trebuie să rămână goale în calendar.
  Object.keys(c.assignments || {}).forEach(k => {
    c.assignments[k] = c.assignments[k].filter(id => {
      const ty = typeById(c, id);
      return !(ty && isBlankShift(ty));
    });
    if (!c.assignments[k].length) delete c.assignments[k];
  });
  c.types = (c.types || []).map(t => ({ category:'Altele', ...t }));
  // Turele de bază adăugate în versiuni noi apar și în calendarele salvate mai demult.
  if (!c.deletedTypes) c.deletedTypes = [];
  if (!c.monthNormOverrides || typeof c.monthNormOverrides !== 'object') c.monthNormOverrides = {};
  if (!Array.isArray(c.types)) c.types = [];
  c.types.forEach(t => {
    if (!t || typeof t !== 'object') return;
    if (!t.id && t.code) t.id = String(t.code);
    if (!t.code && t.id) t.code = String(t.id);
    if (!t.name) t.name = t.code || t.id || 'Tură';
    if (!t.category) t.category = TURE_CATEGORY;
    if (t.hours == null || !Number.isFinite(Number(t.hours))) t.hours = 0;
  });
  ensureCalc(c);
  builtinTypes().forEach(b => { if (!c.types.some(t => t.id === b.id) && !c.deletedTypes.includes(b.id)) c.types.push(b); });
  if (!c.prevOverride) c.prevOverride = {};
  if (!c.prevPinned) c.prevPinned = {};
  if (!c.chosenVariant) c.chosenVariant = {};
  if (!c.salary) c.salary = { brut:'', dep:0, sub26:false, pNoapte:25, pExtra:75, pWeekend:50, pLegal:100, platite:false };
  c.patternTypes = (c.patternTypes || []).filter(p => p && p.id && Array.isArray(p.zile) && p.zile.length);
  if (c.keepExisting == null) c.keepExisting = true;
  if (c.currency == null) c.currency = 'lei';
  if (c.genScope == null) c.genScope = 'month';
  if (c.genStart == null) c.genStart = 1;
  c.categories = (c.categories && c.categories.length) ? c.categories : defaultCategories();
  // Make sure the three named categories exist, including on calendars saved by older versions.
  defaultCategories().forEach(cat => {
    if (!c.categories.some(x => x.name === cat.name)) c.categories.push({ name:cat.name, cls:cat.cls });
  });
  // The seven named shift codes live together in the "Ture" category.
  c.types.forEach(t => { if (BUILTIN_SHIFT_IDS.indexOf(t.id) !== -1) t.category = TURE_CATEGORY; });
  // Setări salvate separat pentru fiecare calendar.
  if (c.language == null) c.language = 'ro';
  if (c.incomePerHour == null) c.incomePerHour = 0;
  if (c.badgeFont == null) c.badgeFont = 10;
  if (c.tipoHoras == null) c.tipoHoras = '0';
  if (c.autoCalc !== false && c.autoCalc !== true) c.autoCalc = true;
  if (c.defaultBreak == null) c.defaultBreak = 0;
  if (!c.formulaConfig) c.formulaConfig = formulaDefaults();
  if (!c.dashboardWidgets) c.dashboardWidgets = {};
  if (!c.formulaProfiles || !Array.isArray(c.formulaProfiles)) c.formulaProfiles = [{id:'profile-24-48', ...formulaDefaults()}];
  if (!c.formulaProfileId) c.formulaProfileId = c.formulaProfiles[0].id || 'profile-24-48';
  c.formulaConfig = c.formulaProfiles.find(x=>x.id===c.formulaProfileId) || c.formulaConfig || formulaDefaults();
  if (c.noteBg == null) c.noteBg = '#ffffff';
  if (c.noteText == null) c.noteText = '#1a1a1a';
  if (c.noteOpacity == null) c.noteOpacity = 100;
  c.filters = Object.assign({ legal:true, religios:true, vacanta:true, punte:true }, c.filters || {});
  // Versiunile vechi foloseau ort / iud / isl: le convertim într-o singură categorie „religios”.
  if (c.filters.religios === undefined) {
    c.filters.religios = c.filters.ort !== false || c.filters.iud !== false || c.filters.isl !== false;
  }
  delete c.filters.ort; delete c.filters.iud; delete c.filters.isl;
  c.view = c.view === 'year' ? 'year' : 'month';
  if (c.sdslInclude == null) c.sdslInclude = false;
  c.dayDetails = c.dayDetails || {};
  // Zilele libere (L) dintr-un program generat: se păstrează doar ca informație
  // de afișare, ca celula să rămână complet goală (fără X, L, culoare sau text).
  c.blankDays = c.blankDays || {};
  if (c.payPerShift === undefined) c.payPerShift = null;
  if (c.doubleMultiplier == null) c.doubleMultiplier = 2;
  // Notificări pentru programul de ture (setare per calendar).
  c.notify = Object.assign({ enabled:false, lead:120, days:3, types:[], sound:true, todaySummary:true }, c.notify || {});
  c.notify.lead = Math.min(1440, Math.max(5, Number(c.notify.lead) || 120));
  c.notify.days = Math.min(14, Math.max(1, Number(c.notify.days) || 3));
  if (!Array.isArray(c.notify.types)) c.notify.types = [];
  if (!c.holidaysUpdated) c.holidaysUpdated = HOLIDAYS_DATA.updated || '';
  if (!c.rangeFrom) c.rangeFrom = { d:1, m:c.month, y:c.year };
  if (!c.rangeTo) c.rangeTo = { d:daysInMonth(c.year, c.month), m:c.month, y:c.year };
  refreshTypeClasses(c);
}
let stagingImport = false;
function storeLocalState(raw) {
  try {
    localStorage.setItem(STORAGE_KEY, raw);
    liveStateSig = raw;
    document.getElementById('storage-alert')?.remove();
    return true;
  } catch (error) {
    if (stagingImport) throw error;
    if (!document.getElementById('storage-alert')) {
      const warning = document.createElement('div');
      warning.id = 'storage-alert';
      warning.setAttribute('role','alert');
      warning.textContent = 'Modificările nu s-au salvat local. Descarcă o copie înainte de a închide pagina. ';
      const button = document.createElement('button');
      button.textContent = 'Descarcă backup';
      button.onclick = exportBackup;
      warning.appendChild(button);
      document.body.prepend(warning);
    }
    return false;
  }
}
function saveState() {
  if(stagingImport)return;
  if (!suppressCloudPush) {
    state._rev = (Number(state._rev) || 0) + 1;
    localCloudDirty = true;
    state.pendingSync = true;
  }
  if (!storeLocalState(JSON.stringify(state))) return false;
  if (!suppressCloudPush && typeof scheduleCloudPush === 'function') scheduleCloudPush();
  return true;
}
function saveStateLocalOnly() {
  if (!stagingImport) return storeLocalState(JSON.stringify(state));
}

function makeCalendar(name) {
  const now = new Date();
  return {
    id: 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2,6),
    name: name || 'Calendar nou',
    year: now.getFullYear(), month: now.getMonth(),
    pattern: '12/24-12/48', customHours: 12,
    patternTypes: [], keepExisting: true,
    currency: 'lei',
    genScope: 'month', genStart: 1,
    rangeFrom: { d:1, m:now.getMonth(), y:now.getFullYear() },
    rangeTo: { d:daysInMonth(now.getFullYear(), now.getMonth()), m:now.getMonth(), y:now.getFullYear() },
    types: builtinTypes(),
    categories: defaultCategories(),
    formulaProfiles: [{ id:'profile-24-48', ...formulaDefaults() }],
    formulaProfileId: 'profile-24-48',
    formulaConfig: formulaDefaults(),
    dashboardWidgets: {},
    monthNormOverrides: {},
    assignments: {},
    dayDetails: {},
    blankDays: {},
    compareWithId: '',
    view: 'month',
    filters: { legal:true, religios:true, vacanta:true, punte:true },
    holidaysUpdated: HOLIDAYS_DATA.updated || '',
    carry: {}, // 'YYYY-MM' -> { v: ore pentru luna următoare, manual: bool }
    dayHours: 12, nightHours: 12,
    sdslInclude: false,
    payPerShift: null, doubleMultiplier: 2,
    notify: { enabled:false, lead:120, days:3, types:[], sound:true, todaySummary:true },
    language: 'ro',
    incomePerHour: 0, badgeFont: 10,
    tipoHoras: '0',
    autoCalc: true, defaultBreak: 0,
    noteBg: '#ffffff', noteText: '#1a1a1a', noteOpacity: 100,
  };
}
function cal() { return state.calendars.find(c => c.id === state.activeId) || state.calendars[0]; }
// Toate tipurile active: ale calendarului + concediile de bază care nu au fost editate (copiate) sau șterse.
function allTypesOf(c) { return c.types.concat(LEAVE_TYPES.filter(t => !(c.deletedTypes || []).includes(t.id) && !c.types.some(x => x.id === t.id))); }
function typeById(c, id) { return c.types.find(t => t.id === id) || ((c.deletedTypes || []).includes(id) ? undefined : LEAVE_TYPES.find(t => t.id === id)); }
function key(y, m, d) { return `${y}-${m + 1}-${d}`; }
function daysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }
function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
function monthKey(y, m) { return `${y}-${String(m + 1).padStart(2, '0')}`; }
function prevMonth(y, m) { return m === 0 ? [y - 1, 11] : [y, m - 1]; }

// The single source of truth for carry-over: one record per month holding the
// "ore suplimentare pentru luna viitoare" that month sends forward.
function carryRec(c, y, m) {
  c.carry = c.carry || {};
  const k = monthKey(y, m);
  if (!c.carry[k]) c.carry[k] = { v:0, manual:false };
  return c.carry[k];
}
// What a month shows as "rămase din luna trecută": the previous month's carry-out.
function carryIn(c, y, m) {
  // Editarea manuală („dacă vin cu X ore din urmă”) are prioritate; butonul Auto o șterge.
  c.prevOverride = c.prevOverride || {};
  const ov = c.prevOverride[monthKey(y, m)];
  if (ov != null && ov !== '' && !isNaN(Number(ov))) return round2(Number(ov));
  const [py, pm] = prevMonth(y, m);
  return round2(carryRec(c, py, pm).v);
}
function carryOut(c, y, m) { return round2(carryRec(c, y, m).v); }

function monthCalendarStats(year, month) {
  const dim = daysInMonth(year, month);
  let weekendN = 0, legalN = 0, legalWeekdayN = 0, workN = 0;
  for (let d = 1; d <= dim; d++) {
    const dow = new Date(year, month, d).getDay();
    const weekend = dow === 0 || dow === 6;
    const legal = holidaysFor(year, month, d).some(h => h.cat === 'legal');
    if (weekend) weekendN++;
    if (legal) legalN++;
    if (legal && !weekend) legalWeekdayN++;
    if (!weekend && !legal) workN++;
  }
  const nonWorkN = dim - workN;
  return { dim, weekendN, legalN, legalWeekdayN, nonWorkN, workN, normaAuto: workN * 8 };
}
function manualNormaFor(c, year, month) {
  if (!c || !c.monthNormOverrides) return 0;
  const raw = c.monthNormOverrides[monthKey(year, month)];
  if (raw == null || raw === '') return 0;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? round2(n) : 0;
}
function getNorma(year, month) {
  const active = activeCalendarSafe();
  const manual = manualNormaFor(active, year, month);
  if (manual > 0) return manual;
  return monthCalendarStats(year, month).normaAuto;
}
// "TipoHoras" from the original app: 0 = whole hours, 1 = hours with decimals.
function fmtHours(v) {
  const n = Number(v) || 0;
  if (String((cal() || {}).tipoHoras) === '1') return (Math.round(n * 100) / 100).toFixed(2);
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
}

// ---------- Theme ----------
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.getElementById('theme-toggle').textContent = theme === 'dark' ? '☀️' : '🌙';
}
function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme(state.theme); saveState();
}

// ---------- Rendering: calendars ----------
function compareCalendar(c) {
  c = c || cal();
  if (window._ptTempCompareCal && window._ptTempCompareCal.assignments) return window._ptTempCompareCal;
  if (!c || !c.compareWithId || c.compareWithId === c.id) return null;
  return state.calendars.find(x => x.id === c.compareWithId) || null;
}
function renderCompareSelect() {
  const sel = document.getElementById('compare-select');
  if (!sel) return;
  const c = cal();
  const others = state.calendars.filter(x => x.id !== c.id);
  const activeCmp = compareCalendar(c);
  if (c.compareWithId && !activeCmp) c.compareWithId = '';
  const firstLbl = activeCmp ? '✕ Oprește comparația' : '👥 Compară / QR…';
  sel.innerHTML =
    `<option value="">${firstLbl}</option>` +
    others.map(o => `<option value="${o.id}" ${o.id === c.compareWithId ? 'selected' : ''}>👥 ${escapeHtml(o.name)}</option>`).join('') +
    `<option value="__io__">QR / Import / Export coleg…</option>` +
    `<option value="__new__">+ Calendar nou coleg / partener…</option>`;
  sel.classList.toggle('active-cmp', !!activeCmp);
}
function renderCalendarSelect() {
  const sel = document.getElementById('calendar-select');
  sel.innerHTML = state.calendars.map(c =>
    `<option value="${c.id}" ${c.id === state.activeId ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
  ).join('');
  renderCompareSelect();
}

// ---------- Rendering: palettes ----------
function renderPalettes() {
  const c = cal();
  const wrap = document.getElementById('shift-palette');
  // Concediile (CO/CM/COS) sunt integrate în aceeași paletă cu turele —
  // „Categoria Concedii” face parte din Categoriile de ture.
  const all = allTypesOf(c);
  wrap.innerHTML = all.map(t => {
    const cls = t.cls || 'liber';
    const st = t.bg ? ` style="background:${t.bg};color:${t.fg || '#000'};border-color:${t.bg}"` : '';
    const edit = `<span class="pal-edit" data-edit="${t.id}" title="Editează tura ${escapeHtml(t.name)}">✎</span>`;
    const sched = MECHANICS.scheduleText(t.clock);
    const title = `${escapeHtml(t.name)} — ${MECHANICS.shiftHours(t)} ore${t.category ? ' · ' + escapeHtml(t.category) : ''}${sched ? ' ' + sched : ''}`;
    return `
    <button class="pal-btn ${ui.selected === t.id ? 'selected' : ''} ${t.group === 'leave' ? 'leave-tile' : ''}" data-type="${t.id}" data-cls="${cls}" title="${title}"
      ${st}>
      ${edit}
      <span class="pal-code">${escapeHtml(t.code)}</span>
      <span class="pal-name">${escapeHtml(t.name)}</span>
      <span class="pal-ore">${fmtHours(MECHANICS.shiftHours(t))}h</span>
    </button>`;
  }).join('');
  // Selecting a category does NOT turn off the active apply mode.
  wrap.querySelectorAll('.pal-btn').forEach(b => b.onclick = (e) => {
    if (e.target.closest('.pal-edit')) return;
    ui.selected = b.dataset.type; ui.editing = null;
    renderPalettes();
  });
  wrap.querySelectorAll('.pal-edit').forEach(el => el.onclick = (e) => {
    e.stopPropagation(); openEditor(el.dataset.edit);
  });
  renderCategoryOptions();
  renderCategoryPanel();
  renderPaintState();
}

// Categoriile pot fi create / editate de utilizator; lista din formular urmează calendarul activ.
function renderCategoryOptions() {
  const sel = document.getElementById('f-category');
  if (!sel) return;
  const prev = sel.value;
  sel.innerHTML = cal().categories.map(cat =>
    `<option value="${escapeHtml(cat.name)}">${escapeHtml(cat.name)}</option>`).join('');
  if (prev && Array.from(sel.options).some(o => o.value === prev)) sel.value = prev;
}
function clsVar(cls) { return '--' + (cls || 'rec') + '-bg'; }
function renderCategoryPanel() {
  const c = cal();
  const list = document.getElementById('cat-list');
  if (!list) return;
  const allT = allTypesOf(c);
  list.innerHTML = c.categories.map((cat, i) => {
    const members = allT.filter(t => (t.category || 'Altele') === cat.name).map(t => t.code || t.id);
    const memHtml = members.length
      ? `<div class="cat-members">Ture în grupă: ${members.map(m => `<span class="cat-chip">${escapeHtml(m)}</span>`).join('')}</div>`
      : '<div class="cat-members muted">Nicio tură atribuită încă acestei grupe.</div>';
    return `
    <div class="cat-row-wrap">
      <div class="cat-row">
        <span class="cat-swatch" style="background:var(${clsVar(cat.cls)})"></span>
        <input class="cat-name-input" data-i="${i}" value="${escapeHtml(cat.name)}" maxlength="30" title="Denumirea grupei" />
        <select class="color-select" data-i="${i}" title="Culoarea grupei">
          ${COLOR_OPTIONS.map(([v,n]) => `<option value="${v}" ${v === cat.cls ? 'selected' : ''}>${n}</option>`).join('')}
        </select>
        <button class="mini-btn danger" data-delcat="${i}" title="Șterge grupa">🗑</button>
      </div>
      ${memHtml}
    </div>`;
  }).join('');
  list.querySelectorAll('.cat-name-input').forEach(inp => {
    inp.onchange = () => renameCategory(Number(inp.dataset.i), inp.value.trim());
  });
  list.querySelectorAll('.color-select').forEach(sel => {
    sel.onchange = () => {
      const c2 = cal(), cat = c2.categories[Number(sel.dataset.i)];
      if (!cat) return;
      cat.cls = sel.value; refreshTypeClasses(c2); saveState(); renderAll();
    };
  });
  list.querySelectorAll('[data-delcat]').forEach(b => b.onclick = () => deleteCategory(Number(b.dataset.delcat)));
}
function addCategory() {
  const c = cal();
  const inp = document.getElementById('cat-new-name');
  const name = (inp.value || '').trim();
  if (!name) { uiAlert('Scrie numele categoriei noi.'); return; }
  if (c.categories.some(x => x.name === name)) { uiAlert('Există deja o categorie cu acest nume.'); return; }
  c.categories.push({ name, cls: document.getElementById('cat-new-color').value || 'rec' });
  inp.value = '';
  saveState(); renderAll();
}
function renameCategory(i, newName) {
  const c = cal(), cat = c.categories[i];
  if (!cat || !newName) { renderCategoryPanel(); return; }
  const old = cat.name;
  if (old === newName) return;
  if (c.categories.some((x, j) => j !== i && x.name === newName)) {
    uiAlert('Există deja o categorie cu acest nume.'); renderCategoryPanel(); return;
  }
  cat.name = newName;
  c.types.forEach(t => { if (t.category === old) t.category = newName; });
  saveState(); renderAll();
}
async function deleteCategory(i) {
  const c = cal(), cat = c.categories[i];
  if (!cat) return;
  if (!(await uiConfirm(`Ștergi categoria „${cat.name}”? Turele ei vor trece la „Altele”.`, 'Șterge'))) return;
  c.types.forEach(t => { if (t.category === cat.name) { t.category = 'Altele'; t.cls = 'rec'; } });
  c.categories.splice(i, 1);
  if (!c.categories.some(x => x.name === 'Altele')) c.categories.push({ name:'Altele', cls:'rec' });
  refreshTypeClasses(c); saveState(); renderAll();
}
function renderPaintState() {
  const btn = document.getElementById('btn-apply');
  btn.classList.toggle('active-mode', ui.paint);
  btn.textContent = ui.paint ? '✓ Mod aplicare activ — apasă zilele' : '📅 Aplică pe zile';
}

// ---------- Rendering: calendar grid ----------
function renderResourceDays(c){
  const host=document.getElementById('resource-days');
  const category=document.getElementById('days-category').value;
  const rows=[];
  const days=daysInMonth(c.year,c.month);
  for(let day=1;day<=days;day++){
    for(const entry of holidaysFor(c.year,c.month,day)){
      if(entry.cat!==category)continue;
      const prev=rows.find(row=>row.name===entry.name && row.end===day-1);
      if(prev)prev.end=day;
      else rows.push({day,end:day,name:entry.name});
    }
  }
  host.innerHTML='<div class="period-step"><button type="button" aria-label="Luna anterioară" data-step-month="-1">‹</button><strong>'+MONTHS_RO[c.month]+' '+c.year+'</strong><button type="button" aria-label="Luna următoare" data-step-month="1">›</button></div>'+
    (rows.length?rows.map(r=>'<div class="resource-day"><b>'+r.day+(r.end!==r.day?'–'+r.end:'')+'</b><span>'+escapeHtml(r.name)+'</span></div>').join(''):'<p class="hint">Nu sunt înregistrări în această categorie pentru luna selectată.</p>');
}

function renderCalendar() {
  const c = cal();
  const monthGrid = document.getElementById('cal');
  const yearGrid = document.getElementById('cal-year');
  const yearView = c.view === 'year';

  const locales = { ro:'ro-RO', en:'en-US', es:'es-ES' };
  const label = yearView ? String(c.year)
    : (new Date(c.year, c.month, 1).toLocaleDateString(locales[c.language] || 'ro-RO', { month:'long', year:'numeric' }));
  renderResourceDays(c);
  document.getElementById('month-label').textContent = label.charAt(0).toUpperCase() + label.slice(1);
  document.getElementById('view-month').classList.toggle('active', !yearView);
  document.getElementById('view-year').classList.toggle('active', yearView);
  if (monthGrid) monthGrid.style.display = yearView ? 'none' : 'grid';
  if (yearGrid) yearGrid.style.display = yearView ? 'grid' : 'none';
  const ys = document.getElementById('year-summary');
  if (ys) ys.style.display = yearView ? 'grid' : 'none';
  const yh = document.getElementById('year-hint');
  if (yh) yh.style.display = yearView ? 'block' : 'none';
  const cmpCal = compareCalendar(c);
  const cmpBanner = document.getElementById('compare-banner');
  if (cmpBanner) {
    if (cmpCal && !yearView) {
      const isTemp = !!(cmpCal._tempQr);
      cmpBanner.style.display = 'flex';
      cmpBanner.innerHTML =
        `<span>${isTemp ? 'Suprapus din QR (temporar)' : 'Suprapus peste calendar'}: <b>${escapeHtml(cmpCal.name)}</b></span>` +
        `<span class="cmp-banner-actions">` +
          `<button type="button" class="mini-btn" id="cmp-io-banner-btn" title="Cod QR, cameră sau Import/Export calendare">QR / Import</button>` +
          (!isTemp ? `<button type="button" class="mini-btn" id="cmp-switch-btn">Deschide</button>` : '') +
          `<button type="button" class="mini-btn" id="cmp-clear-btn">✕ Oprește</button>` +
        `</span>`;
      const iob = document.getElementById('cmp-io-banner-btn');
      if (iob) iob.onclick = () => { if (window.Professions) Professions.openCompareIO(); };
      const sw = document.getElementById('cmp-switch-btn');
      if (sw) sw.onclick = () => { state.activeId = cmpCal.id; saveState(); renderAll(); };
      const cl = document.getElementById('cmp-clear-btn');
      if (cl) cl.onclick = () => {
        window._ptTempCompareCal = null;
        c.compareWithId = '';
        saveState(); renderCompareSelect(); renderCalendar();
      };
    } else {
      cmpBanner.style.display = 'none';
      cmpBanner.innerHTML = '';
    }
  }
  if (yearView) { renderYearCalendar(); return; }

  const y = c.year, m = c.month;
  const firstDay = new Date(y, m, 1).getDay();
  const offset = firstDay === 0 ? 6 : firstDay - 1;
  const days = daysInMonth(y, m);
  const names = ({ en:['Mo','Tu','We','Th','Fr','Sa','Su'], es:['Lu','Ma','Mi','Ju','Vi','Sá','Do'] })[c.language] || ['Lu','Ma','Mi','Jo','Vi','Sâ','Du'];
  let html = names.map((n, i) => `<div class="cal-day-name${i >= 5 ? ' weekend' : ''}">${n}</div>`).join('');
  for (let i = 0; i < offset; i++) html += '<div class="day empty"></div>';

  const todayStr = new Date().toDateString();
  for (let d = 1; d <= days; d++) {
    const dateObj = new Date(y, m, d);
    const k = key(y, m, d);
    const ids = c.assignments[k] || [];
    const allTypes = ids.map(id => typeById(c, id)).filter(Boolean);
    // A free day (L) keeps its 0 hours in the data but draws as a completely
    // empty cell — no X, no L, no colour and no holiday text — exactly like an
    // untouched day in the original calendar.
    // Tura liberă pusă de tine pe o zi se vede (ex. „Z X”); generarea de program nu pune ture libere, deci zilele nelucrate rămân goale.
    const types = allTypes;
    const explicitBlank = (!!(c.blankDays && c.blankDays[k]) && types.length === 0);
    const primary = types[0];
    const hols = visibleHolidays(c, y, m, d);
    const hasLegal = hols.some(h => h.cat === 'legal');

    let cls = 'day' + (primary ? ' ' + primary.cls : '');
    if (explicitBlank) cls += ' blank-cell';
    if (types.length) cls += ' has-shift';
    if (dateObj.getDay() === 0 || dateObj.getDay() === 6) cls += ' weekend';
    if (dateObj.toDateString() === todayStr) cls += ' today';
    // O zi liberă generată rămâne complet goală: nici măcar contur de sărbătoare legală.
    if (hasLegal && !explicitBlank) cls += ' legal-holiday';
    if (types.length > 1) cls += ' overlap';

    let styleAttr = (primary && primary.bg)
      ? ` style="background:${primary.bg};color:${primary.fg || '#000'};border-color:${primary.bg}"` : '';
    if (types.length > 1) {
      const n = types.length;
      const stops = types.map((t, i) =>
        `${typeColor(t)} ${(i * 100 / n).toFixed(2)}%, ${typeColor(t)} ${((i + 1) * 100 / n).toFixed(2)}%`).join(', ');
      styleAttr = ` style="background:linear-gradient(135deg, ${stops});color:#1a1a1a;border-color:var(--accent)"`;
      cls += ' split-overlap';
    }
    const badgeStyle = ` style="font-size:${Number(c.badgeFont) || 10}px"`;
    const badges = types.map(t =>
      `<span class="shift-badge"${badgeStyle} title="${escapeHtml(t.name)} — ${MECHANICS.shiftHours(t)}h">${escapeHtml(t.code)}</span>`
    ).join('');
    // ORELE afișate sus-centru pe fiecare zi. Regula persoanei: o tură care trece
    // de miezul nopții își arată orele împărțite pe zile calendaristice —
    // ex. 15 N (20:00→09:00) → 4h pe 15 (ziua în care începe) și 9h pe 16.
    // Toate celelalte ture (Z, R, P, Cont., Psih, CO, CM, COS, Preg, custom)
    // își arată numărul de ore stabilit în catalog, în ziua în care sunt bifate.
    // Zilele libere (L) rămân complet goale, fără niciun text.
    // Orele pontate în ziua calendaristică se arată și pe zilele libere: vin din
    // tura de noapte a zilei dinainte. Dispare doar litera X / culoarea / etichetele.
    let dayH = 0, hoursTitle = '';
    dayH = effectiveDayHours(c, y, m, d);
    if (dayH > 0) {
      const lastOwn = ids.length ? typeById(c, ids[ids.length - 1]) : null;
      const ownShare = lastOwn
        ? round2((shiftMinutesByDate(lastOwn, y, m, d)[key(y, m, d)] || 0) / 60) : 0;
      const spillShare = round2(dayH - ownShare);
      hoursTitle = hasManualHours(c, y, m, d)
        ? `Ore stabilite manual în ziua ${d}: ${fmtHours(dayH)}h`
        : (spillShare > 0
            ? (ownShare > 0
                ? `${fmtHours(ownShare)}h din tura zilei + ${fmtHours(spillShare)}h după miezul nopții`
                : `${fmtHours(spillShare)}h din tura de noapte a zilei precedente (după miezul nopții)`)
            : `Ore pontate în ziua ${d}: ${fmtHours(dayH)}h`);
    }
    const hoursBadge = dayH > 0
      ? `<span class="hours-badge" title="${escapeHtml(hoursTitle)}">${fmtHours(dayH)}h</span>`
      : '';
    // Sărbătorile și vacanțele se ATAȘEAZă zilei, ca să se suprapună peste SDSL și
    // peste ture. Zilele libere generate (blank-cell) rămân complet goale — fără X,
    // fără L, fără culoare, fără etichetă de sărbătoare și fără creion de editare.
    const shortHolName = (name, cat) => {
      if (cat === 'vacanta') return name;
      const clean = String(name || '').replace(/\s*\([^)]*\)/g, '').trim();
      if (/^Ajunul Crăciunului/i.test(clean)) return 'Ajun (punte)';
      if (/^Ziua Națională/i.test(clean)) return 'Ziua Națională';
      if (/^Prima zi de Crăciun/i.test(clean) || /^Crăciun/i.test(clean)) return 'Crăciun';
      if (/^A doua zi de Crăciun/i.test(clean)) return 'Crăciun (zi 2)';
      if (/^Sfântul Andrei/i.test(clean)) return 'Sf. Andrei';
      if (/^Sfântul Nicolae/i.test(clean)) return 'Sf. Nicolae';
      if (/^Sfântul Ioan/i.test(clean)) return 'Sf. Ioan';
      if (/^Adormirea Maicii/i.test(clean)) return 'Sf. Maria';
      if (/^Unirea Principatelor/i.test(clean)) return 'Unirea';
      if (/^Vinerea Mare/i.test(clean)) return 'Vinerea Mare';
      if (/^Prima zi de Paște/i.test(clean)) return 'Paște';
      if (/^A doua zi de Paște/i.test(clean)) return 'Paște (zi 2)';
      if (/^Prima zi de Rusalii/i.test(clean)) return 'Rusalii';
      if (/^A doua zi de Rusalii/i.test(clean)) return 'Rusalii (zi 2)';
      return clean.length > 18 ? clean.slice(0, 17).trim() + '…' : clean;
    };
    const holHtml = (!explicitBlank && hols.length)
      ? `<div class="hols">${hols.map(h =>
          `<span class="hol-name hol-${h.cat}" data-cat="${h.cat}" title="${escapeHtml(h.name)}">` +
          `<span class="hol-tag">${holTag(h.cat)}</span><span class="holiday-caption">${escapeHtml(shortHolName(h.name, h.cat))}</span></span>`
        ).join('')}</div>`
      : '';

    let cmpHtml = '';
    if (cmpCal) {
      const cmpIds = cmpCal.assignments[k] || [];
      const cmpTypes = cmpIds.map(id => typeById(cmpCal, id)).filter(t => t && !t.blank);
      if (cmpTypes.length) {
        const cmpCode = cmpTypes.map(t => t.code || t.id).join('+');
        const cmpTip = `${cmpCal.name}: ${cmpTypes.map(t => t.name).join(' + ')}`;
        cmpHtml = `<span class="cmp-badge" title="${escapeHtml(cmpTip)}">👥 <b>${escapeHtml(cmpCode)}</b></span>`;
      }
    }

    const noteText=String(c.dayDetails?.[k]?.note || '').trim();
    const noteChip=noteText ? '<button class="note-chip" title="'+escapeHtml(noteText)+'">✎ '+escapeHtml(noteText)+'</button>' : '';
    const editBtn = explicitBlank ? '' : `<span class="day-edit-btn" data-editday="${d}" title="Editează ziua ${d}">✎</span>`;
    html += `<div class="${cls}" data-d="${d}"${styleAttr}>${editBtn}<span class="dnum">${d}</span>${hoursBadge}<div class="badges">${badges}</div>${holHtml}${cmpHtml}${noteChip}</div>`;
  }
  const rows=Math.ceil((days+offset)/7);
  monthGrid.style.setProperty('--weeks',rows);
  for(let i=days+offset;i<rows*7;i++)html+='<div class="day empty"></div>';
  monthGrid.innerHTML = html;
  monthGrid.querySelectorAll('.day.empty').forEach((el,i)=>{
    const date=new Date(y,m,i<offset?i+1-offset:days+i-offset+1);
    el.setAttribute('aria-hidden','true');
    el.dataset.adjacent=date.getDate();
  });
  monthGrid.querySelectorAll('.note-chip').forEach(button=>button.onclick=e=>{
    e.stopPropagation();
    const dialog=document.getElementById('read-note');
    dialog.querySelector('p').textContent=button.title;
    dialog.showModal();
  });
  monthGrid.querySelectorAll('.day:not(.empty)').forEach(el => {
    el.tabIndex=0;
    el.setAttribute('role','button');
    el.setAttribute('aria-label',new Date(y,m,Number(el.dataset.d)).toLocaleDateString('ro-RO',{day:'numeric',month:'long'})+' '+[...el.querySelectorAll('[title]:not(.day-edit-btn)')].map(e=>e.title).join(', '));
    el.onkeydown=e=>{if(e.target===el && [' ','Enter'].includes(e.key)){e.preventDefault();el.click();}};
    el.onclick = () => onDayClick(parseInt(el.dataset.d));
  });
  monthGrid.querySelectorAll('[data-editday]').forEach(el => {
    el.onclick = (e) => { e.stopPropagation(); openDayEditor(parseInt(el.dataset.editday)); };
  });
}

// Vizualizarea „Tot anul”: 12 mini-calenare, regenerate din starea curentă la
// fiecare schimbare. Fiecare zi arată codul turei, ca modificările să se vadă.
function renderYearCalendar() {
  const c = cal(), grid = document.getElementById('cal-year');
  const names = ['L','M','M','J','V','S','D'];
  const today = new Date();
  let html = '';
  for (let m = 0; m < 12; m++) {
    const dim = daysInMonth(c.year, m);
    const offset = (new Date(c.year, m, 1).getDay() + 6) % 7;
    let cells = names.map(n => `<div class="mini-dow">${n}</div>`).join('');
    for (let i = 0; i < offset; i++) cells += '<div class="mini-day empty"></div>';
    for (let d = 1; d <= dim; d++) {
      const k = key(c.year, m, d);
      const allTypes = (c.assignments[k] || []).map(id => typeById(c, id)).filter(Boolean);
      const types = allTypes;
      const explicitBlank = (!!(c.blankDays && c.blankDays[k]) && types.length === 0);
      const primary = types[0];
      const hols = visibleHolidays(c, c.year, m, d);
      const det = (c.dayDetails || {})[k];
      // Same look as the month view, only smaller: the shift's own colour class drives
      // the background, so CO/CM/COS and any custom category show their real colour.
      // Free days (L) get no class at all and look exactly like an untouched day.
      let cls = 'mini-day';
      if (explicitBlank) cls += ' blank-cell';
      if (primary) cls += ' has-shift ' + (primary.cls || 'custom-type');
      if (types.length > 1) cls += ' overlap split-overlap';
      if (new Date(c.year, m, d).getDay() === 0 || new Date(c.year, m, d).getDay() === 6) cls += ' weekend';
      // Aceeași regulă ca în vizualizarea lunară: ziua liberă rămâne complet goală.
      if (hols.some(h => h.cat === 'legal') && !explicitBlank) cls += ' legal-holiday';
      if (det && det.extra) cls += ' has-extra';
      if (today.getFullYear() === c.year && today.getMonth() === m && today.getDate() === d) cls += ' today';
      let st = '';
      if (types.length > 1) {
        const n = types.length;
        const stops = types.map((t, i) => `${typeColor(t)} ${(i*100/n).toFixed(2)}%, ${typeColor(t)} ${((i+1)*100/n).toFixed(2)}%`).join(', ');
        st = ` style="background:linear-gradient(135deg, ${stops})"`;
      } else if (primary && primary.bg) {
        st = ` style="background:${primary.bg};color:${primary.fg || '#1a1a1a'}"`;
      }
      const code = types.length > 1 ? types.map(t => t.code).join('+') : (primary ? primary.code : '');
      // Același număr de ore ca în vizualizarea lunară, sus-centru, inclusiv orele
      // trecute în ziua următoare de o tură de noapte. Zilele libere rămân goale.
      const miniH = effectiveDayHours(c, c.year, m, d);
      const miniHours = miniH > 0
        ? `<span class="mini-hours" title="Ore pontate: ${fmtHours(miniH)}h">${fmtHours(miniH)}h</span>` : '';
      const holTxt = (!explicitBlank && hols.length) ? ' · ' + hols.map(h => h.name).join(' + ') : '';
      const title = `${d} ${MONTHS_RO[m]}${types.length ? ' — ' + types.map(t => t.name).join(' + ') : ''}${holTxt}${det && det.hoursOverride != null ? ' · ' + det.hoursOverride + 'h' : ''}`;
      // Vacanța și sărbătoarea legală apar amândouă (un punct colorat pentru fiecare),
      // suprapuse peste culoarea turei; ziua liberă generată nu afișează nimic.
      const holDots = (!explicitBlank && hols.length)
        ? `<span class="hol-dots">${hols.slice(0, 3).map(h => `<span class="hol-dot hol-${h.cat}"></span>`).join('')}</span>` : '';
      cells += `<div class="${cls}"${st} data-ym="${m}" data-yd="${d}" title="${escapeHtml(title)}"><span class="mini-num">${d}</span>${miniHours}${code ? `<span class="mini-code">${escapeHtml(code)}</span>` : ''}${holDots}</div>`;
    }
    html += `<div class="mini-month"><div class="mini-title">${MONTHS_RO[m]}</div><div class="mini-grid">${cells}</div></div>`;
  }
  grid.innerHTML = html;
  grid.querySelectorAll('[data-yd]').forEach(el => el.onclick = () => {
    c.month = Number(el.dataset.ym);
    const d = Number(el.dataset.yd);
    saveState(); renderAll(); openDayEditor(d);
  });
  const hint = document.getElementById('year-hint');
  if (hint) hint.textContent = `Previzualizare actualizată pentru anul ${c.year}. Apasă o zi ca să o deschizi și să o editezi — modificările apar imediat aici.`;
  const ys = document.getElementById('year-summary');
  if (ys) {
    let totW = 0, totN = 0, totS = 0, totSdsl = 0;
    const mRows = [];
    for (let m = 0; m < 12; m++) {
      let eng = null; try { eng = runEngine(c, c.year, m); } catch (e) {}
      const nH = effectiveNorma(c, c.year, m, eng);
      const wH = eng && eng.vars ? (Number(eng.vars.ORE_PONTATE) || 0) : 0;
      const sH = eng && eng.bind && eng.bind.delta != null ? Number(eng.bind.delta) : round2(wH - nH);
      const sdH = eng && eng.vars ? (Number(eng.vars.SDSL) || 0) : 0;
      totW += wH; totN += nH; totS += sH; totSdsl += sdH;
      mRows.push({ m, nH, wH, sH, sdH });
    }
    const sCls = totS > 0 ? ' pos' : (totS < 0 ? ' neg' : '');
    ys.innerHTML =
      `<div class="ys-kpis">` +
        `<div class="ys-box"><span>Normă ${c.year}</span><b>${fmtHours(round2(totN))} h</b></div>` +
        `<div class="ys-box"><span>Pontate ${c.year}</span><b>${fmtHours(round2(totW))} h</b></div>` +
        `<div class="ys-box${sCls}"><span>Sold cumulat</span><b>${totS > 0 ? '+' : ''}${fmtHours(round2(totS))} h</b></div>` +
        `<div class="ys-box"><span>SDSL ${c.year}</span><b>${fmtHours(round2(totSdsl))} h</b></div>` +
      `</div>` +
      `<details class="ys-det"><summary>Tabel pe cele 12 luni (${c.year})</summary>` +
        `<table class="ys-tbl"><thead><tr><th>Luna</th><th>Normă</th><th>Pontate</th><th>Sold</th><th>SDSL</th></tr></thead><tbody>` +
        mRows.map(r => `<tr data-jump-m="${r.m}"><td><b>${MONTHS_RO[r.m]}</b></td><td>${fmtHours(r.nH)} h</td><td>${fmtHours(r.wH)} h</td><td class="${r.sH > 0 ? 'pos' : (r.sH < 0 ? 'neg' : '')}">${r.sH > 0 ? '+' : ''}${fmtHours(r.sH)} h</td><td>${fmtHours(r.sdH)} h</td></tr>`).join('') +
        `</tbody></table></details>`;
    ys.querySelectorAll('[data-jump-m]').forEach(tr => {
      tr.onclick = () => { c.month = Number(tr.dataset.jumpM); c.view = 'month'; saveState(); renderAll(); };
    });
  }
}

function onDayClick(d) {
  // Detalii complete la apăsarea unei zile (denumiri complete, ore, ture, notițe,
  // opțiuni de editare) — module/day-details.js. Modul aplicare (paint) rămâne la click.
  if (!ui.paint) {
    openDayDetails(d);
    return;
  }
  const c = cal(), k = key(c.year, c.month, d);
  const ids = c.assignments[k] || [];
  // Toggle this category on the day; several categories may share a day (overlap).
  if (ids.includes(ui.selected)) {
    c.assignments[k] = ids.filter(x => x !== ui.selected);
  } else {
    c.assignments[k] = ids.concat([ui.selected]);
  }
  saveState(); renderAll();
}

// ---------- Wizard: activează un pas din bara de mai sus (index.html) ----------
// Pasul 1 = generatorul de program („Generează programul”), Pasul 2 = calendar,
// Pasul 3 = totaluri, SDSL și salariu. Acesta este fluxul logic al aplicației.
function activateWizard(step) {
  document.querySelectorAll('[data-wizard-step]').forEach(b => {
    b.classList.toggle('is-active', b.getAttribute('data-wizard-step') === String(step));
  });
}

// The "Tipul de tură" model is applied explicitly, starting on the chosen day.
function patternPlan(c) {
  const seq=patternById(c,c.pattern)?.zile || [];
  const start=Number(c.genStart);
  if(!seq.length)return {error:'Alege întâi un tipar de ture.'};
  if(c.genScope!=='range' && (!Number.isInteger(start)||start<1||start>daysInMonth(c.year,c.month)))
    return {error:'Alege o zi existentă în luna afișată.'};
  const targets = [];

  if (c.genScope === 'year') {
    for (let m = c.month; m <= 11; m++) {
      const dim = daysInMonth(c.year, m);
      for (let d = (m === c.month ? start : 1); d <= dim; d++) targets.push([c.year, m, d]);
    }
  } else if (c.genScope === 'range') {
    // Perioadă completă: zi + lună + an pentru ambele capete (poate trece peste luni/anuri).
    const a = c.rangeFrom || { d:1, m:c.month, y:c.year };
    const b = c.rangeTo || { d:daysInMonth(c.year, c.month), m:c.month, y:c.year };
    const valid=r=>Number.isInteger(r.y)&&r.y>=2000&&r.y<=2100&&Number.isInteger(r.m)&&r.m>=0&&r.m<=11&&Number.isInteger(r.d)&&r.d>0&&r.d<=daysInMonth(r.y,r.m);
    if(!valid(a)||!valid(b))return {error:'Verifică ziua, luna și anul pentru ambele date.'};
    let cur = new Date(a.y, a.m, a.d), end = new Date(b.y, b.m, b.d);
    if(cur>end)return {error:'Data de început trebuie să fie înaintea datei de final sau în aceeași zi.'};
    let guard = 0;
    while (cur.getTime() <= end.getTime() && guard++ < 5000) {
      targets.push([cur.getFullYear(), cur.getMonth(), cur.getDate()]);
      cur.setDate(cur.getDate() + 1);
    }
  } else {
    const dim = daysInMonth(c.year, c.month);
    for (let d = start; d <= dim; d++) targets.push([c.year, c.month, d]);
  }

  if(c.genScope==='range' && targets.length===5000){
    const [y,m,d]=targets[4999],end=c.rangeTo;
    if(end && (end.y!==y||end.m!==m||end.d!==d))return {error:'Alege un interval de cel mult 5.000 de zile.'};
  }
  const shifts=[];
  let conflicts=0;
  targets.forEach(([y,m,d],i)=>{
    const id=seq[i%seq.length], type=typeById(c,id);
    if(!type || isBlankShift(type))return;
    const k=key(y,m,d), old=[...(c.assignments[k] || [])];
    const conflict=old.some(other=>other!==id && !isBlankShift(typeById(c,other)));
    if(conflict)conflicts++;
    shifts.push({id,k,old,conflict});
  });
  const date=([y,m,d])=>[d,m+1,y].join('.');
  return {shifts,conflicts,preview:targets.slice(0,7),period:date(targets[0])+' – '+date(targets[targets.length-1]),first:targets[0]};
}
function previewPattern(){
  const c=cal(), plan=patternPlan(c);
  const el=document.getElementById('gen-preview');
  if(el)el.textContent=plan.error || plan.period+' · '+plan.shifts.length+' zile de lucru'+(plan.conflicts?' · '+plan.conflicts+' cu suprapuneri':'');
  const inputs=document.querySelectorAll(c.genScope==='range'?'#gen-range-row input':'#gen-start');
  const invalid=Array.from(inputs).some(input=>!input.value || !input.validity.valid);
  if(invalid)el.textContent='Completează corect perioada de generare.';
  else if(!plan.error && !plan.shifts.length)el.textContent='Nu există zile de lucru în perioada aleasă pentru acest tipar.';
  const strip=document.getElementById('plan-strip');
  if(strip){
    strip.replaceChildren();
    const days=invalid?[]:plan.preview||[];
    document.getElementById('plan-limit').textContent=days.length===7?'Primele 7 zile':'';
    const shifts=new Map((plan.shifts||[]).slice(0,7).map(item=>[item.k,item]));
    for(const [y,m,d] of days){
      const k=key(y,m,d), item=shifts.get(k);
      const type=item&&typeById(c,item.id);
      const day=document.createElement('span'), tag=document.createElement('b');
      const date=new Date(y,m,d);
      const label=date.toLocaleDateString('ro-RO',{weekday:'short'}).replace('.','');
      day.append(label+' '+d,tag);
      day.className=item?(item.conflict?'clash':type?.isNight||item.id==='N'?'night':'shift'):'rest';
      tag.textContent=item?(type?.code||item.id):'–';
      day.title=date.toLocaleDateString('ro-RO')+' · '+(item?(type?.name||item.id)+(item.conflict?' · suprapunere':''):'Fără modificare');
      day.setAttribute('aria-label',day.title);
      strip.append(day);
    }
    strip.parentElement.classList.toggle('has-conflict',!!plan.conflicts||invalid||!!plan.error);
  }
  document.getElementById('gen-pattern').disabled=invalid || !!plan.error || !plan.shifts.length;
}
async function generatePattern(){
  const c=cal(),plan=patternPlan(c);
  if(plan.error || !plan.shifts.length)return uiAlert(plan.error || 'Tiparul nu conține ture de lucru în această perioadă.');
  let mode=c.keepExisting===false?'replace':'merge';
  if(plan.conflicts){
    const options=[['skip','Completează doar zilele fără suprapuneri'],['merge','Adaugă lângă turele existente'],['replace','Înlocuiește turele din zilele vizate']];
    options.find(option=>option[0]===mode)[1]+=' · setarea ta';
    const choice=await uiChoice(plan.period+' · '+plan.conflicts+(plan.conflicts===1?' zi are':' zile au')+' deja alte marcaje. Concediile se păstrează în toate variantele.',[...options.map(x=>x[1]),'Anulează']);
    if(!options[choice])return;
    if(cal()!==c || JSON.stringify(plan)!==JSON.stringify(patternPlan(c)))return uiAlert('Programul s-a schimbat. Verifică din nou perioada.');
    mode=options[choice][0];
  }
  let changed=0;
  for(const {id,k,old,conflict} of plan.shifts){
    if(mode==='skip' && conflict)continue;
    const keep=old.filter(other=>{
      const t=typeById(c,other);
      return !t || (!isBlankShift(t) && (mode!=='replace'|| t.group==='leave'));
    });
    if(!keep.includes(id))keep.push(id);
    if(JSON.stringify(old)!==JSON.stringify(keep))changed++;
    c.assignments[k]=keep;
    if(c.blankDays)delete c.blankDays[k];
  }
  if(!changed)return uiToast('Programul nu necesită modificări.');
  [c.year,c.month]=plan.first;
  c.view='month';
  saveState();renderAll();activateWizard(2);
  if(window.goToSection)goToSection('sec-calendar');
  uiToast('Program actualizat · '+changed+(changed===1?' zi modificată.':' zile modificate.'));
}

// ---------- Compute ----------
// REGULA ZILEI (cerută de persoană): până la 23:59 e o zi calendaristică,
// de la 00:00 e următoarea. O tură de noapte (ex. 20:00 → 09:00 = 13h) se
// ÎMPARTE, deci: 4h rămân în ziua în care a fost bifată și 9h apar în ziua
// următoare. exact ca în panoul SDSL. Orele nu se pierd și nu se dublează.
//
// effectiveDayInfo păstrează sensul vechi (tura bifată în zi, fără împărțire)
// și e folosit doar de computing-ul SDSL, care își face propriul split.
// Pentru orice afișare de „ore pontate într-o zi” se folosește dayWorkMinutes.
// Când se suprapun mai multe ture în aceeași zi, orele NU se adună: se ia
// tura adăugată ultima. Editarea manuală a orelor zilei are întotdeauna prioritate.
function effectiveDayInfo(c, y, m, d) {
  const k = key(y, m, d);
  const det = (c.dayDetails || {})[k];
  const ids = c.assignments[k] || [];
  const types = ids.map(id => typeById(c, id)).filter(Boolean);
  const lt = types.filter(isLeaveType).pop();
  const leave = !!lt;
  // 1. Editare manuală explicită (hoursOverride) câștigă întotdeauna.
  if (det && det.hoursOverride != null && det.hoursOverride !== '') {
    return { hours: Math.max(0, Number(det.hoursOverride) || 0), leave, ids, source: { kind: 'override' } };
  }
  if (!ids.length) return { hours: 0, leave: false, ids, source: null };
  // 2. Concediu: orele setate, doar în zile lucrătoare (sau în toate, după metoda turei).
  if (lt) {
    const h = (isSdslDate(new Date(y, m, d)) && lt.calc !== 'all') ? 0 : dayTypeHours(c, lt, det);
    return { hours: h, leave: true, ids, source: { kind: 'leave', id: lt.id, name: lt.name, code: lt.code } };
  }
  // 3. X și R anulează tura din ziua respectivă (nu sunt ore lucrate).
  if (types.some(isFreeMarker)) return { hours: 0, leave: false, ids, source: null };
  const last = types.filter(t => roleEffectOf(t) === 'work').pop() || null;
  return { hours: last ? dayTypeHours(c, last, det) : 0, leave: false, ids,
           source: last ? { kind: 'shift', id: last.id, name: last.name, code: last.code } : null };
}
// Descompune orele reale ale unei ture pe zile calendaristice.
// Ex. Noapte 20:00→09:00 (13h) → { zi:240, ziuaUrmătoare:540 } minute.
// Pauza (timpul de repaus) se scade proporțional, ca în MECHANICS.shiftMinutes.
function shiftMinutesByDate(t, y, m, d) {
  const out = shiftMinutesByDateRaw(t, y, m, d);
  if (t && t.skipNonWorking) {
    Object.keys(out).forEach(k => {
      const p = k.split('-').map(Number);
      if (isSdslDate(new Date(p[0], p[1] - 1, p[2]))) delete out[k];
    });
  }
  return out;
}
function shiftMinutesByDateRaw(t, y, m, d) {
  const out = {};
  const add = (yy, mm, dd, min) => {
    if (min <= 0) return;
    const k = key(yy, mm, dd);
    out[k] = (out[k] || 0) + min;
  };
  const clock = t && t.clock;
  if (!clock || !clock.start || !clock.end || MECHANICS.compareTimes(clock.start, clock.end) === 3) {
    add(y, m, d, t ? Math.max(0, MECHANICS.shiftMinutes(t)) : 0);
    return out;
  }
  const parts = [{ start: clock.start, end: clock.end }];
  if (clock.split && clock.start2 && clock.end2) parts.push({ start: clock.start2, end: clock.end2 });
  let segs = parts.map(p => ({ start: timeToMinutes(p.start),
    minutes: Math.max(0, MECHANICS.partMinutes(p.start, p.end)) }));
  const raw = segs.reduce((s, x) => s + x.minutes, 0);
  const brk = Math.max(0, Number(t.breakMin) || 0);
  if (brk > 0 && raw > 0) {
    const f = Math.max(0, raw - brk) / raw;
    segs = segs.map(x => ({ start: x.start, minutes: x.minutes * f }));
  }
  if (t.hoursFixed && t.hours != null) {
    const tot = segs.reduce((q, x) => q + x.minutes, 0);
    if (tot > 0) { const f2 = (Number(t.hours) * 60) / tot; segs = segs.map(x => ({ start: x.start, minutes: x.minutes * f2 })); }
  }
  segs.forEach(seg => {
    let sm = seg.start;
    const end = sm + seg.minutes;
    let cur = new Date(y, m, d), guard = 0;
    while (sm < end - 1e-6 && guard++ < 10) {
      const dayEnd = sm < 1440 ? 1440 : sm + 1440;
      const slice = Math.min(end, dayEnd) - sm;
      if (slice > 0) add(cur.getFullYear(), cur.getMonth(), cur.getDate(), slice);
      sm = dayEnd;
      if (sm >= end - 1e-6) break;
      cur = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 1);
    }
  });
  return out;
}
function hasManualHours(c, y, m, d) {
  const det = (c.dayDetails || {})[key(y, m, d)];
  return !!(det && det.hoursOverride != null && det.hoursOverride !== '');
}
// Orele care aparțin efectiv zilei calendaristice (y,m,d):
//   segmentul dinainte de 00:00 al turei bifate în zi
// + segmentul după 00:00 al turei bifate în ziua anterioară.
function dayWorkMinutes(c, y, m, d) {
  if (hasManualHours(c, y, m, d)) {
    const det = c.dayDetails[key(y, m, d)];
    return Math.max(0, Number(det.hoursOverride) || 0) * 60;
  }
  const ids = c.assignments[key(y, m, d)] || [];
  const types = ids.map(id => typeById(c, id)).filter(Boolean);
  const lt = types.filter(isLeaveType).pop();
  const det = (c.dayDetails || {})[key(y, m, d)];
  // Concediu (CO / COS / CM / alte): înlocuiește tura; se numără doar în zile lucrătoare (metoda „toate zilele” numără oricum).
  if (lt) {
    if (isSdslDate(new Date(y, m, d)) && lt.calc !== 'all') return 0;
    return dayTypeHours(c, lt, det) * 60;
  }
  const cancel = types.some(isFreeMarker);                    // X / R anulează tura din zi
  const prev = new Date(y, m, d - 1);
  const py = prev.getFullYear(), pm = prev.getMonth(), pd = prev.getDate();
  const prevTypes = (c.assignments[key(py, pm, pd)] || []).map(id => typeById(c, id)).filter(Boolean);
  let minutes = 0;
  if (types.length && !cancel) {
    const own = types.filter(t => roleEffectOf(t) === 'work').pop();
    if (own) minutes += shiftMinutesByDate(own, y, m, d)[key(y, m, d)] || 0;
  }
  // Ce depășește miezul nopții din tura zilei precedente (doar dacă ea nu a fost anulată / înlocuită).
  if (prevTypes.length && !hasManualHours(c, py, pm, pd) && !prevTypes.some(isFreeMarker) && !prevTypes.some(isLeaveType)) {
    const t = prevTypes.filter(x => roleEffectOf(x) === 'work').pop();
    if (t) minutes += shiftMinutesByDate(t, py, pm, pd)[key(y, m, d)] || 0;
  }
  return minutes;
}
function effectiveDayHours(c, y, m, d) { return round2(dayWorkMinutes(c, y, m, d) / 60); }

function computeMonth() {
  const c = cal();
  let worked = 0, dayExtra = 0;
  const days = daysInMonth(c.year, c.month);
  for (let d = 1; d <= days; d++) {
    const k = key(c.year, c.month, d);
    const det = (c.dayDetails || {})[k];
    if (det && det.extra) dayExtra += Number(det.extra) || 0;
    worked += effectiveDayHours(c, c.year, c.month, d);
  }
  return { worked, leave: 0, dayExtra, total: worked };
}

// Orele luate în considerare într-o zi — aceeași regulă ca pretutindeni.
function workedHoursOn(c, y, m, d) { return effectiveDayHours(c, y, m, d); }

// ---------- SDSL ----------
// SDSL = orele lucrate sâmbăta, duminica și în zilele libere legale (sărbători legale).
// REGULA ZILEI (cerută de persoană): până la 23:59 e o zi, de la 00:00 e o altă zi.
// Deci o tură care trece de miezul nopții se ÎMPARTE între două zile calendaristice:
//   • 20:00 → 09:00 (13h): 4h (20:00→24:00) în ziua de start, 9h (00:00→09:00) în ziua următoare.
//   • noaptea din 11 dec (vinerei) → 12 dec (sâmbătă): 4h în 11 + 9h în 12 → 9h SDSL.
//   • noaptea din 27 dec (duminică) → 28 dec (luni):    4h în 27 + 9h în 28 → 4h SDSL.
// Se ține cont de orele reale ale fiecărei ture (până la 24h) și de orele din SDSL.
function isSdslDate(dateObj) {
  const dow = dateObj.getDay();
  const hols = holidaysFor(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  return dow === 0 || dow === 6 || hols.some(h => h.cat === 'legal');
}
function sdslKind(dateObj) {
  const hols = holidaysFor(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  if (hols.some(h => h.cat === 'legal')) return 'legal';
  const dow = dateObj.getDay();
  return (dow === 0 || dow === 6) ? 'weekend' : '';
}
const SD_DAYS = ['Duminică','Luni','Marți','Miercuri','Joi','Vineri','Sâmbătă'];
function sdslDayLabel(y, m, d) {
  const date = new Date(y, m, d);
  return `${SD_DAYS[date.getDay()]} ${String(d).padStart(2, '0')}.${String(m + 1).padStart(2, '0')}`;
}
// O tură de noapte NU înseamnă SDSL prin ea însăși. SDSL înseamnă doar orele care
// cad efectiv sâmbăta, duminica sau într-o sărbătoare legală. Ca să putem arăta câte
// ore din SDSL vin din ture de noapte, marcăm fiecare segment de pontaj cu originea lui.
function isNightShiftType(t) {
  if (!t) return false;
  if (t.isNight === true) return true;
  if (t.isNight === false) return false;
  const code = String(t.code || t.id || '').toUpperCase();
  const name = String(t.name || '').toLowerCase();
  if (code === 'N' || code === 'NOAPTE') return true;
  if (/noapte|night|noche/.test(name)) return true;
  const clock = t.clock;
  if (clock && clock.start && clock.end && MECHANICS.compareTimes(clock.start, clock.end) === 2) {
    const h = parseInt(String(clock.start).slice(0, 2), 10) || 0;
    if (h >= 18) return true;
  }
  return false;
}

// O singură sursă de adevăr: descompunem fiecare zi în segmente de pontaj pe
// zile calendaristice. O zi are 24 de ore (00:00–23:59); orele după miezul nopții
// aparțin zilei următoare, chiar dacă tura a început în ziua anterioară.
// Rezultat: { days: [{y,m,d,minutes,kind,holidays,parts:[{t,hours,label}]}], total, ... }
function computeSDSLDetails(c, y, m) {
  const daysMap = {};
  const ensure = (yy, mm, dd) => {
    const k = `${yy}-${mm}-${dd}`;
    if (!daysMap[k]) daysMap[k] = { y:yy, m:mm, d:dd, minutes:0, parts:[],
      kind: sdslKind(new Date(yy, mm, dd)),
      holidays: holidaysFor(yy, mm, dd).map(h => h.name) };
    return daysMap[k];
  };
  const addWork = (yy, mm, dd, minutes, label, night) => {
    if (minutes <= 0) return;
    const rec = ensure(yy, mm, dd);
    rec.minutes = round2(rec.minutes + minutes);
    rec.parts.push({ label, hours: round2(minutes / 60), night: !!night });
  };
  const dim = daysInMonth(y, m);
  for (let d = 1; d <= dim; d++) {
    const kDay = key(y, m, d);
    const dayIds = c.assignments[kDay] || [];
    if (dayIds.some(id => isLeaveType(typeById(c, id)))) {
      continue;
    }
    const info = effectiveDayInfo(c, y, m, d);
    if (info.hours <= 0) continue;
    const det = (c.dayDetails || {})[key(y, m, d)];
    const manual = det && det.hoursOverride != null && det.hoursOverride !== '';
    const ids = info.ids || [];
    let src = info.source && info.source.kind === 'shift' ? typeById(c, info.source.id) : null;
    if (!src) {
      for (let i = ids.length - 1; i >= 0; i--) {
        const t = typeById(c, ids[i]);
        if (t && t.clock && t.clock.start && t.clock.end) { src = t; break; }
      }
    }
    let label = info.source && info.source.name ? info.source.name : 'Tură';
    if (src) label = src.name || src.code || label;
    if (manual) label = 'Ore editate manual';
    const nightShift = isNightShiftType(src);
    const clock = src && src.clock;
    // Segmentele de pontaj; fiecare segment e o pereche start/end cu orele lui.
    let segments = [];
    if (clock && clock.start && clock.end && MECHANICS.compareTimes(clock.start, clock.end) !== 3) {
      const parts = [{ start:clock.start, end:clock.end }];
      if (clock.split && clock.start2 && clock.end2) parts.push({ start:clock.start2, end:clock.end2 });
      segments = parts.map(p => ({ start:p.start, minutes: Math.max(0, MECHANICS.partMinutes(p.start, p.end)) }));
      // Pauza (timpul de repaus) se scade din totalul turei, proporțional cu segmentele.
      const totalRaw = segments.reduce((s, x) => s + x.minutes, 0);
      const brk = Math.max(0, Number(src.breakMin) || 0);
      if (brk > 0 && totalRaw > 0) {
        const factor = Math.max(0, totalRaw - brk) / totalRaw;
        segments.forEach(x => { x.minutes = round2(x.minutes * factor); });
      }
      // Orele fixate în tură (scrise de utilizator) se aplică proporțional pe segmente.
      if (src.hoursFixed && src.hours != null) {
        const tn = segments.reduce((q, x) => q + x.minutes, 0);
        if (tn > 0) segments.forEach(x => { x.minutes = round2(x.minutes * (Number(src.hours) * 60) / tn); });
      }
      // Orele editate manual au prioritate: le folosim pe ele ca total.
      if (manual) {
        const totalNow = segments.reduce((s, x) => s + x.minutes, 0);
        if (totalNow > 0) segments.forEach(x => { x.minutes = round2(x.minutes * info.hours / totalNow); });
      }
    }
    if (!segments.length) {
      // Fără ore de pontare (doar ore fixe): toate orele rămân în ziua curentă.
      addWork(y, m, d, Math.round(info.hours * 60), label, nightShift);
      continue;
    }
    // Împarte fiecare segment la miezul nopții: [start..24:00] + [00:00..end].
    segments.forEach(seg => {
      let sm = timeToMinutes(seg.start);              // minute de la 00:00
      const endMin = sm + seg.minutes;
      let cy = y, cm = m, cd = d, guard = 0;
      while (sm < endMin - 1e-6 && guard++ < 10) {
        const dayEnd = sm < 1440 ? 1440 : sm + 1440;  // următorul 00:00
        const slice = Math.min(endMin, dayEnd) - sm;
        if (slice > 0) addWork(cy, cm, cd, slice, label + (sm >= 1440 ? ' (după 00:00)' : ''), nightShift);
        sm = dayEnd;
        if (sm >= endMin - 1e-6) break;
        const next = new Date(cy, cm, cd + 1);
        cy = next.getFullYear(); cm = next.getMonth(); cd = next.getDate();
      }
    });
  }
  const dayList = Object.values(daysMap).sort((a, b) =>
    a.y - b.y || a.m - b.m || a.d - b.d);
  const sum = pred => round2(dayList.filter(pred).reduce((s, x) => s + x.minutes / 60, 0));
  const total = sum(x => !!x.kind);
  const nightSum = pred => round2(dayList.filter(pred).reduce((s, x) =>
    s + x.parts.filter(p => p.night).reduce((a, p) => a + p.hours, 0), 0));
  return {
    days: dayList,
    total,
    weekend: sum(x => x.kind === 'weekend'),
    legal: sum(x => x.kind === 'legal'),
    // Doar orele din ture de noapte care CAD într-o zi SDSL (sunt deja în total).
    // O tură de noapte nu e SDSL prin ea însăși: orele ei din zile de lucru nu se numără.
    night: nightSum(x => !!x.kind),
    // Afișate separat, ca excluse explicit din SDSL.
    nightOutside: nightSum(x => !x.kind)
  };
}
function computeSDSL(c, y, m) { return computeSDSLDetails(c, y, m).total; }

// Rubrica „Câte ture libere ies din orele SDSL” se poate ascunde/arăta.
// Starea rămâne după reîncărcare; calculul și bifa „adaugă la orele plus”
// funcționează identic, indiferent că rubrica e deschisă sau închisă.
const SDSL_FREE_KEY = 'ore-ture-sdsl-free-open-v1';
function applySdslFreeCollapse() {
  const content = document.getElementById('sdsl-free-content');
  const btn = document.getElementById('sdsl-free-toggle');
  if (!content || !btn) return;
  let open = true;
  try { const v = localStorage.getItem(SDSL_FREE_KEY); if (v !== null) open = v === '1'; } catch (e) { /* storage blocat */ }
  content.style.display = open ? '' : 'none';
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  btn.classList.toggle('collapsed', !open);
  const caret = btn.querySelector('.caret');
  if (caret) caret.textContent = open ? '▾' : '▶';
}

// Panoul SDSL: arată orele fiecărei ture, cum se împart la miezul nopții și
// câte ture libere (Z de 14h / N de 13h) ies din orele SDSL.
function planningLimit(domain,year,norm,hours){
  if(![2026,2027].includes(Number(year))||!['pol','pol-8h','pfr','jand','isu','anp'].includes(domain)||!(norm>0))return null;
  const cap=round2(norm*.4);
  return {cap,remaining:round2(cap-hours),share:round2(100*hours/norm)};
}
function renderSDSL() {
  const c = cal();
  const det = computeSDSLDetails(c, c.year, c.month);
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('sdsl-stat', fmtHours(det.total));
  set('sdsl-total', fmtHours(det.total));
  set('sdsl-weekend', fmtHours(det.weekend));
  set('sdsl-legal', fmtHours(det.legal));
  set('sdsl-night', fmtHours(det.night));
  const box=document.getElementById('sdsl-limit');
  if(box){
    const norm=effectiveNorma(c,c.year,c.month), plan=planningLimit(c.domain,c.year,norm,det.total);
    box.hidden=!plan;
    if(plan){
      const message=value=>{
        const remaining=round2(plan.cap-value);
        return (remaining<0?'Depășire estimată · ':remaining===0?'Plafon atins · ':'Până la plafon · ')+fmtHours(Math.abs(remaining))+' h';
      };
      box.classList.toggle('over',plan.remaining<0);
      box.innerHTML='<header><strong>Planificare în ture · '+plan.share.toLocaleString('ro-RO')+'%</strong><span>Maximum 40%</span></header>'+
        '<progress max="'+plan.cap+'" value="'+Math.min(plan.cap,det.total)+'"></progress>'+
        '<b>'+message(det.total)+'</b><p>'+fmtHours(det.total)+' h SDSL din '+fmtHours(norm)+' h normă lunară. Plafon orientativ '+fmtHours(plan.cap)+' h.</p>'+
        '<label>Simulează orele fără să modifici pontajul <input type="range" min="0" max="'+Math.max(norm,det.total)+'" step="0.1" value="'+det.total+'"></label><output></output>'+
        '<small>Estimare pentru personalul vizat în '+Number(c.year)+'. Repausul săptămânal, sărbătorile legale și celelalte zile nelucrătoare se verifică în planificarea reală. Calendarul folosește weekendul și sărbătorile marcate. '+
        (Number(c.year)===2027?
          '<button class="sector-ref" type="button" data-sector-ref="oug54:36">OUG 54/2026 · art. 36 alin. (6) · offline</button>':
          '<button class="sector-ref" type="button" data-sector-ref="l141:XVIII">Legea 141/2025 · art. XVIII alin. (6) · offline</button> · <a href="lege-141-2025.pdf#page=34" target="_blank" rel="noopener">PDF · forma adoptată</a>')+'</small>';
      const slider=box.querySelector('input');
      slider.oninput=()=>box.querySelector('output').textContent=fmtHours(+slider.value)+' h · '+message(+slider.value);
      slider.oninput();
    }
  }
  const tag = document.getElementById('sdsl-total-tag');
  if (tag) tag.textContent = `${MONTHS_RO[c.month]} ${c.year}`;
  // Regula explicată pe înțeles: tura de noapte nu e SDSL; SDSL e doar ziua pe care cade ora.
  const principle = document.getElementById('sdsl-principle');
  if (principle) principle.innerHTML =
    'SDSL înseamnă <b>doar</b> sâmbăta, duminica și zilele libere legale (ZL, conform Codului Muncii). O tură de noapte nu e SDSL prin ea însăși: ' +
    'din ea se numără numai orele care cad într-o zi SDSL (deja incluse în total). ' +
    (det.nightOutside > 0
      ? `<b>${fmtHours(det.nightOutside)}h</b> din ture de noapte au fost lucrate în zile de lucru și <b>nu</b> sunt SDSL.`
      : 'Nu există ore de noapte în zile de lucru.');

  // Detailul zilelor: fiecare zi arată tura, minutele împărțite și dacă e SDSL.
  const row = x => {
    const counted = !!x.kind;
    const kinds = x.holidays.length ? x.holidays.join(', ') : (x.kind === 'weekend' ? 'Sâmbătă / Duminică' : 'Zi lucrătoare');
    return `<div class="sdsl-row ${counted ? 'counted' : 'muted'}">
      <span class="sdsl-day">${sdslDayLabel(x.y, x.m, x.d)}</span>
      <span class="sdsl-shift">${escapeHtml(x.parts.map(p => p.label).join(' + ') || '—')}</span>
      <span class="sdsl-part">${escapeHtml(x.parts.map(p => fmtHours(p.hours) + 'h').join(' + '))}</span>
      <span class="sdsl-hours">${fmtHours(x.minutes / 60)}h${counted ? ' ★' : ''}</span>
      <span class="sdsl-kind ${x.kind}">${counted ? 'SDSL · ' : ''}${escapeHtml(kinds)}</span>
    </div>`;
  };
  const bd = document.getElementById('sdsl-breakdown');
  if (bd) bd.innerHTML = det.days.length
    ? det.days.map(row).join('')
    : '<div class="sdsl-row muted">Nu există ore pontate în această lună.</div>';

  // Toate combinațiile de ture libere din orele SDSL (implicit zi 12h / noapte 12h, editabile).
  const dayH = Number(c.dayHours) || 12, nightH = Number(c.nightHours) || 12;
  const combos = [];
  const minShift = Math.min(dayH, nightH) || 12;
  if (det.total >= minShift) {
    for (let z = 0; z <= Math.floor(det.total / dayH); z++) {
      for (let n = 0; n <= Math.floor((det.total - z * dayH) / nightH); n++) {
        const used = round2(z * dayH + n * nightH), left = round2(det.total - used);
        if (left + 1e-9 >= minShift) continue;
        if (z === 0 && n === 0) continue;
        combos.push({ z, n, left });
      }
    }
  }
  combos.sort((a, b) => (b.z + b.n) - (a.z + a.n) || b.z - a.z || a.left - b.left);
  const sw = (n, one, many) => n ? `${n} ${n === 1 ? one : many}` : '';
  const txt = document.getElementById('sdsl-free-text');
  if (txt) {
    if (!combos.length) {
      txt.textContent = det.total > 0
        ? `${fmtHours(det.total)}h SDSL — nu ajung pentru o tură completă (${fmtHours(minShift)}h).`
        : 'Nu rezultă ore SDSL în această lună.';
    } else {
      const best = combos[0];
      txt.textContent = `${fmtHours(det.total)}h SDSL ⇒ ${sw(best.z, 'tură zi', 'ture zi')}${best.z && best.n ? ' + ' : ''}${sw(best.n, 'tură noapte', 'ture noapte')}` +
        (best.left ? ` + ${fmtHours(best.left)}h suplimentare` : '') + ' (varianta cu cele mai multe ture).';
    }
  }
  const vwrap = document.getElementById('sdsl-variants');
  if (vwrap) vwrap.innerHTML = combos.map(v =>
    `<span class="vrow">${sw(v.z, 'zi', 'zile')}${v.z && v.n ? ' + ' : ''}${sw(v.n, 'noapte', 'nopți')}${v.left ? ' + ' + fmtHours(v.left) + 'h' : ''}</span>`
  ).join('');
  const inc = document.getElementById('sdsl-include');
  if (inc) inc.checked = !!c.sdslInclude;
  markSdslSynced();
}

// ---------- Free-shift calculation (all possibilities) ----------
// Regulile persoanei (mesajul de azi):
//   Total ore plus = (ore pontate luna asta − norma lunii) + Ore rămase din luna trecută
//   Ture Z/N (libere) = ore pontate luna asta − norma lunii   (baza lunii curente)
//   Recuperari = Ore rămase din luna trecută + ce ore rămân din bază după tura liberă aleasă (Z=14h / N=13h)
// Variantele se enumeră din TOTALUL orelor plus (ex. 48h), nu doar din baza lunii, ca să iasă
// toate combinațiile de ture zi/noapte din exemplu: 3zi+6, 2zi+1noapte+7, 1zi+2noapte+8, 3noapte+9.
// NU mai filtrăm doar varianta cu numărul maxim de ture: pentru 52h, de pildă, ies patru
// variante (4 nopți; 3 zile; 2 zile + 1 noapte; 1 zi + 2 nopți), nu doar una singură.
function enumerateVariants(total, dayH, nightH) {
  const minShift = Math.min(dayH, nightH) || 13;
  if (total < minShift) return [{ z:0, n:0, used:0, leftover:round2(total) }];
  const rows = [];
  for (let z = 0; z <= Math.floor(total / dayH); z++) {
    for (let n = 0; n <= Math.floor((total - z * dayH) / nightH); n++) {
      const used = z * dayH + n * nightH;
      const leftover = round2(total - used);
      // O variantă e completă când nu mai încape încă o tură în orele rămase.
      // Altfel combinația e incompletă (ai putea adăuga o tură), deci nu o afișăm.
      if (leftover + 1e-9 >= minShift) continue;
      if (z === 0 && n === 0) continue;
      rows.push({ z, n, used, leftover });
    }
  }
  if (!rows.length) return [{ z:0, n:0, used:0, leftover:round2(total) }];
  // Cea mai multe ture libere primește steaua; apoi preferăm turele de zi.
  return rows.sort((a, b) =>
    (b.z + b.n) - (a.z + a.n) || b.z - a.z || a.leftover - b.leftover);
}

// Împarte o variantă în ture libere (plătite din baza lunii curente) și ture de
// recuperare (plătite din orele rămase luna trecută + restul din bază).
function splitVariant(row, baza, prev, dayH, nightH, freeChoice) {
  // 1) RECUPERAREA se acoperă din orele rămase din luna trecută (ex. 13 h → o tură de noapte;
  //    15 h → o tură de zi + 1 h rămasă, sau o tură de noapte + 2 h rămase).
  // 2) Orele rămase din luna trecută se adună la orele în plus din luna curentă.
  // 3) Din acest total se acoperă turele LIBERE. Ce rămâne neplanificat merge în luna viitoare.
  const order = freeChoice === 'N' ? ['N', 'Z'] : ['Z', 'N'];
  let prevRem = Math.max(0, prev), recZ = 0, recN = 0;
  const rest = [];
  order.forEach(t => {
    const n = t === 'Z' ? row.z : row.n, h = t === 'Z' ? dayH : nightH;
    for (let i = 0; i < n; i++) {
      if (prevRem + 1e-9 >= h) { prevRem = round2(prevRem - h); if (t === 'Z') recZ++; else recN++; }
      else rest.push(t);
    }
  });
  rest.sort((a, b) => (a === 'Z' ? 0 : 1) - (b === 'Z' ? 0 : 1));
  let pool = round2(baza + prevRem), freeHours = 0, freeZ = 0, freeN = 0;
  rest.forEach(t => {
    const h = t === 'Z' ? dayH : nightH;
    if (pool + 1e-9 >= h) { pool = round2(pool - h); freeHours += h; if (t === 'Z') freeZ++; else freeN++; }
    else if (t === 'Z') recZ++; else recN++;      // nu ajung orele curente: rămâne recuperare (din deficit/report)
  });
  const freeCount = freeZ + freeN, recCount = recZ + recN;
  const recHours = recZ * dayH + recN * nightH;
  const reportNext = round2(baza + prev - freeHours - recHours);
  return { freeZ, freeN, recZ, recN, freeCount, recCount, rem: pool, prevLeft: prevRem, recPool: round2(baza + prev - freeHours), recHours, reportNext };
}

// ---------- Motor de calcul configurabil (modules/calc-engine.js) ----------
// Profilul (roluri, categorii de ore, constante, formule, carduri, legături) se păstrează pe fiecare calendar în c.calc.
function evaluateFormula(expr, vars) { return CalcEngine.evaluate(expr, vars); }
function formulaDefaults() { return { profileName: '24/48 – exemplul de bază', includeCM: false, formulas: { O: 'Norma - RC - H_CO - H_CS', HP: 'ThP - RC - TL - H_CO - H_CS', S: 'HP - O', Report: 'RP - RC + S' } }; }
function ensureCalc(c) {
  if (c.calc && Array.isArray(c.calc.profiles) && c.calc.profiles.length) {
    if (!c.calc.profiles.some(p => p.id === c.calc.activeId)) c.calc.activeId = c.calc.profiles[0].id;
    return c.calc;
  }
  // Migrare din profilele vechi (formule O / HP / S / Report).
  const old = Array.isArray(c.formulaProfiles) && c.formulaProfiles.length ? c.formulaProfiles : [{ id:'profile-24-48', profileName:'24/48 – exemplul de bază', formulas:{}, includeCM:false }];
  const OLD_DEFAULT = { O: 'Norma - RC - H_CO - H_CS', HP: 'ThP - RC - TL - H_CO - H_CS', S: 'HP - O', Report: 'RP - RC + S' };
  const profiles = old.map(o => {
    const p = CalcEngine.newProfile('mai-24-48', o.id || ('p' + Math.random().toString(36).slice(2, 8)));
    p.name = o.profileName || 'Profil';
    const norm = x => String(x || '').replace(/\s+/g, ' ').trim();
    const custom = ['O', 'HP', 'S', 'Report'].some(id => o.formulas && o.formulas[id] && norm(o.formulas[id]) !== OLD_DEFAULT[id]);
    if (custom || o.includeCM) {
      // formule personalizate: păstrăm textul lor; H_CS rămâne cu sensul vechi (COS + CS), ca rezultatele să nu se schimbe
      const hcs = p.categories.find(k => k.id === 'H_CS'); if (hcs) { hcs.roles = ['cos', 'cs']; hcs.buckets = ['CS', 'COS']; hcs.label = 'Ore CS + COS (profil vechi)'; }
      ['O', 'HP', 'S', 'Report'].forEach(id => {
        const f = p.formulas.find(x => x.id === id); let e = o.formulas && o.formulas[id];
        if (e) { if (o.includeCM && (id === 'O' || id === 'HP') && !/\bH_CM\b/.test(e)) e += ' - H_CM'; f.expr = e; }
      });
    }
    return p;
  });
  c.calc = { version: 1, activeId: c.formulaProfileId && profiles.some(p => p.id === c.formulaProfileId) ? c.formulaProfileId : profiles[0].id, profiles };
  return c.calc;
}
// În timpul încărcării (state încă neinițializat) nu există calendar activ: întoarcem null, nu eroare.
function activeCalendarSafe() { try { return cal(); } catch (e) { return null; } }
function calcProfile(c) {
  c = c || activeCalendarSafe(); if (!c) return null;
  const cc = ensureCalc(c);
  return cc.profiles.find(p => p.id === cc.activeId) || cc.profiles[0];
}
function buildEngineCtx(c, y, m) {
  const st = monthCalendarStats(y, m), dim = st.dim, days = [];
  let worked = 0, extra = 0;
  for (let d = 1; d <= dim; d++) {
    const dow = new Date(y, m, d).getDay(), legal = holidaysFor(y, m, d).some(h => h.cat === 'legal'), weekend = dow === 0 || dow === 6;
    const k = key(y, m, d), det = (c.dayDetails || {})[k] || null;
    const types = (c.assignments[k] || []).map(id => typeById(c, id)).filter(Boolean);
    const eff = effectiveDayHours(c, y, m, d); worked += eff; extra += Number(det && det.extra) || 0;
    days.push({ d, weekend, legal, types, effectiveHours: eff, shiftHours: det && det.shiftHours ? det.shiftHours : null, det });
  }
  let sd = { total: 0, weekend: 0, legal: 0 }; try { sd = computeSDSLDetails(c, y, m); } catch (e) {}
  const normaManual = manualNormaFor(c, y, m);
  const builtins = {
    Norma: normaManual > 0 ? normaManual : st.normaAuto,
    NORMA_AUTO: st.normaAuto,
    NORMA_MANUALA: normaManual,
    ZILE_LUNA: dim,
    ZILE_LUCRATOARE: st.workN,
    ZILE_NELUCRATOARE: st.nonWorkN,
    ZILE_WEEKEND: st.weekendN,
    ZILE_LEGALE_LV: st.legalWeekdayN,
    ZILE_LEGALE: st.legalN,
    RP: carryIn(c, y, m),
    ORE_PONTATE: round2(worked),
    ORE_EXTRA_ZILE: round2(extra),
    SDSL: round2(sd.total || 0),
    SDSL_WEEKEND: round2(sd.weekend || 0),
    SDSL_LEGAL: round2(sd.legal || 0),
    ORE_NOAPTE: (typeof nightHoursInMonth === 'function') ? nightHoursInMonth(c, y, m) : 0,
    DAY_H: Number(c.dayHours) || 12,
    NIGHT_H: Number(c.nightHours) || 12,
    AN: y,
    LUNA: m + 1
  };
  return { days, builtins, roleOf: shiftRole, typeHours: (t, day) => dayTypeHours(c, t, day && day.det) };
}
function runEngine(c, y, m) { return CalcEngine.compute(buildEngineCtx(c, y, m), calcProfile(c)); }
function effectiveNorma(c, y, m, engineRes) {
  const res = engineRes || (() => { try { return runEngine(c, y, m); } catch (e) { return null; } })();
  if (res && res.vars && res.vars.Norma != null && isFinite(Number(res.vars.Norma))) return round2(Number(res.vars.Norma));
  return getNorma(y, m);
}
function calculateConfiguredLedger(c) {
  const res = runEngine(c, c.year, c.month), p = calcProfile(c);
  const v = Object.assign({}, res.vars); v.formulas = {}; res.formulas.forEach(f => { v.formulas[f.id] = f.expr; });
  v.profileName = p.name; v.bind = res.bind; v.engine = res; return v;
}
// Actualizează în lanț reportul lunilor anterioare (calculat de profil), ca „ore din luna anterioară” să nu rămână vechi
// dacă ai modificat o lună fără s-o mai deschizi. Lunile editate manual, reținute sau cu variantă aleasă rămân neschimbate.
function refreshCarryChain(c, y, m) {
  for (let i = 6; i >= 1; i--) {
    const dt = new Date(y, m - i, 1), py = dt.getFullYear(), pm = dt.getMonth(), mk = monthKey(py, pm);
    let has = false; for (let d = 1; d <= daysInMonth(py, pm) && !has; d++) has = (c.assignments[key(py, pm, d)] || []).length > 0;
    const rec = carryRec(c, py, pm);
    if (!has || rec.manual || rec.pinned || (c.chosenVariant || {})[mk]) continue;
    try { const res = runEngine(c, py, pm); if (res.bind.carryOut != null) rec.v = round2(res.bind.carryOut); } catch (e) {}
  }
}
function fmtCardValue(card) { return card.error ? '—' : CalcEngine.fmt(card.value, card.format); }
function inferCardTier(card, hasExplicitHero) {
  if (card.tier === 'hero' || card.tier === 'normal' || card.tier === 'compact') return card.tier;
  const ex = String(card.expr || '').trim();
  if (!hasExplicitHero && (ex === 'Norma' || ex === 'S' || ex === 'HP' || ex === 'ORE_PONTATE')) return 'hero';
  if (/^(RP|RC|TL|H_|SDSL|ORE_NOAPTE)/.test(ex)) return 'compact';
  return 'normal';
}
function ensureCardTiers(cards) {
  const hasExplicitHero = cards.some(x => x.tier === 'hero');
  cards.forEach(x => { x.tier = inferCardTier(x, hasExplicitHero); });
}
function moveBilantCard(idx, delta) {
  const c = cal(), p = calcProfile(c);
  const cards = p.cards || [];
  if (idx < 0 || idx >= cards.length || !delta) return;
  ensureCardTiers(cards);
  const tierOrder = ['hero', 'normal', 'compact'];
  const curTier = cards[idx].tier;
  const sameTier = [];
  cards.forEach((x, i) => { if (x.visible !== false && x.tier === curTier) sameTier.push(i); });
  const pos = sameTier.indexOf(idx);
  if (pos < 0) return;
  const nextPos = pos + (delta < 0 ? -1 : 1);
  if (nextPos >= 0 && nextPos < sameTier.length) {
    const targetIdx = sameTier[nextPos];
    const tmp = cards[idx]; cards[idx] = cards[targetIdx]; cards[targetIdx] = tmp;
  } else {
    // La marginea secțiunii, trece lin în secțiunea vecină (Mare ↔ Mediu ↔ Mic)
    const nextTierIdx = tierOrder.indexOf(curTier) + (delta < 0 ? -1 : 1);
    if (nextTierIdx < 0 || nextTierIdx >= tierOrder.length) return;
    const nextTier = tierOrder[nextTierIdx];
    const item = cards.splice(idx, 1)[0];
    item.tier = nextTier;
    const destIdxs = [];
    cards.forEach((x, i) => { if (x.visible !== false && x.tier === nextTier) destIdxs.push(i); });
    if (delta < 0) {
      const insertAt = destIdxs.length ? destIdxs[destIdxs.length - 1] + 1 : cards.length;
      cards.splice(insertAt, 0, item);
    } else {
      const insertAt = destIdxs.length ? destIdxs[0] : 0;
      cards.splice(insertAt, 0, item);
    }
  }
  saveState(); renderConfiguredLedger(); if (window.CalcUI) CalcUI.render();
}
function reorderBilantCardTo(fromIdx, toIdx) {
  const c = cal(), p = calcProfile(c);
  const cards = p.cards || [];
  if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= cards.length || toIdx >= cards.length) return;
  ensureCardTiers(cards);
  const targetTier = cards[toIdx].tier;
  const item = cards.splice(fromIdx, 1)[0];
  item.tier = targetTier;
  cards.splice(toIdx, 0, item);
  saveState(); renderConfiguredLedger(); if (window.CalcUI) CalcUI.render();
}
function cycleBilantCardTier(idx) {
  const c = cal(), p = calcProfile(c);
  const cards = p.cards || [];
  const card = cards[idx]; if (!card) return;
  ensureCardTiers(cards);
  const order = ['hero', 'normal', 'compact'];
  card.tier = order[(order.indexOf(card.tier) + 1) % order.length];
  saveState(); renderConfiguredLedger(); if (window.CalcUI) CalcUI.render();
}
function hideBilantCard(idx) {
  const c = cal(), p = calcProfile(c);
  const card = (p.cards || [])[idx]; if (!card) return;
  card.visible = false;
  saveState(); renderConfiguredLedger(); if (window.CalcUI) CalcUI.render();
  if (typeof uiToast === 'function') uiToast(`Cardul „${card.title}” a fost ascuns. Îl poți reactiva din „+ Card”.`);
}
function toggleBilantReorder() {
  ui.bilantReorder = !ui.bilantReorder;
  renderConfiguredLedger();
}
function renderConfiguredLedger(precomputed) {
  const c = cal(), host = document.getElementById('bilant-panel') || document.getElementById('ledger-24-48');
  if (!host) return;
  try {
    const res = precomputed || runEngine(c, c.year, c.month), p = calcProfile(c);
    const errs = res.formulas.filter(f => f.error);
    const st = monthCalendarStats(c.year, c.month);
    const manualNorm = manualNormaFor(c, c.year, c.month);
    const reorderOn = !!ui.bilantReorder;
    const allCards = res.cards.map((x, idx) => Object.assign({ _idx: idx }, x)).filter(x => x.visible !== false);
    const hasExplicitHero = allCards.some(x => x.tier === 'hero');
    const hero = [], normal = [], compact = [];
    allCards.forEach(x => {
      const t = inferCardTier(x, hasExplicitHero);
      if (t === 'hero') hero.push(x);
      else if (t === 'compact') compact.push(x);
      else normal.push(x);
    });
    const visualOrder = hero.concat(normal, compact);
    const firstVisIdx = visualOrder.length ? visualOrder[0]._idx : -1;
    const lastVisIdx = visualOrder.length ? visualOrder[visualOrder.length - 1]._idx : -1;

    // Progres față de obligația / norma lunii
    const reqH = Number(res.bind.required != null ? res.bind.required : res.vars.Norma) || 0;
    const doneH = Number(res.bind.planned != null ? res.bind.planned : res.vars.ORE_PONTATE) || 0;
    const pct = reqH > 0 ? Math.max(0, Math.min(100, Math.round((doneH / reqH) * 100))) : 0;
    const overH = reqH > 0 ? round2(doneH - reqH) : 0;

    window.PontajWorkspace?.totals(reqH,doneH,pct);
    const tierBadge = { hero: 'Mare', normal: 'Mediu', compact: 'Mic' };
    const cardHtml = (x, kind) => {
      const isSigned = x.format === 'ore+';
      const valNum = Number(x.value) || 0;
      const tone = x.error ? ' bad' : (isSigned ? (valNum > 0 ? ' pos' : (valNum < 0 ? ' neg' : '')) : '');
      const zeroCls = (kind === 'compact' && !x.error && Math.abs(valNum) < 1e-9) ? ' is-zero' : '';
      const visCls = (x.desktop === false ? ' dashboard-desktop-hidden' : '') + (x.mobile === false ? ' dashboard-mobile-hidden' : '');
      const isNorma = String(x.expr || '').trim() === 'Norma';
      const sub = isNorma
        ? `<small class="bl-sub">${manualNorm > 0 ? 'suprascrisă manual' : `${st.workN} zile lucr.${st.legalN ? ` · ${st.legalN} legale` : ''}`}</small>`
        : '';
      const style = x.color ? ` style="--card-accent:${escapeHtml(x.color)}"` : '';
      if (reorderOn) {
        const upDis = x._idx === firstVisIdx ? ' disabled' : '';
        const dnDis = x._idx === lastVisIdx ? ' disabled' : '';
        return `<div class="bl-card bl-${kind} bl-reordering${tone}${visCls}"${style} draggable="true" data-cidx="${x._idx}">` +
          `<div class="bl-re-top"><span class="bl-drag" title="Trage pentru a muta">⋮⋮</span><span class="bl-lbl">${escapeHtml(x.title)}</span><b class="bl-val">${escapeHtml(fmtCardValue(x))}</b></div>` +
          `<div class="bl-re-bar">` +
            `<button type="button" class="bl-re-btn" data-mv="-1" data-cidx="${x._idx}"${upDis} title="Mută mai sus">↑</button>` +
            `<button type="button" class="bl-re-btn" data-mv="1" data-cidx="${x._idx}"${dnDis} title="Mută mai jos">↓</button>` +
            `<button type="button" class="bl-re-btn grow" data-tier="${x._idx}" title="Schimbă mărimea (Mare / Mediu / Mic)">${tierBadge[kind]}</button>` +
            `<button type="button" class="bl-re-btn danger" data-hide="${x._idx}" title="Ascunde cardul">✕</button>` +
          `</div>` +
        `</div>`;
      }
      const action = isNorma ? `if(window.CalcUI&&CalcUI.open)CalcUI.open('profil')` : `if(window.CalcUI&&CalcUI.open)CalcUI.open('cards',${x._idx})`;
      const titleTip = `${x.title} = ${x.expr} (apasă pentru a edita în Studio)`;
      return `<button type="button" class="bl-card bl-${kind}${tone}${zeroCls}${visCls}"${style} title="${escapeHtml(titleTip)}" onclick="${action}">` +
        `<span class="bl-lbl">${escapeHtml(x.title)}</span>` +
        `<b class="bl-val">${escapeHtml(fmtCardValue(x))}</b>` +
        sub +
        `<span class="bl-edit-ico" aria-hidden="true">✎</span>` +
      `</button>`;
    };

    const progressHtml = reqH > 0
      ? `<div class="bl-prog-wrap" title="Progres față de obligația / norma lunii">` +
          `<div class="bl-prog-top"><span>Progres lună</span><b>${fmtHours(doneH)} / ${fmtHours(reqH)} h (${pct}%${overH > 0 ? `, +${fmtHours(overH)} h` : ''})</b></div>` +
          `<div class="bl-prog-bar"><i style="width:${pct}%"></i></div>` +
        `</div>`
      : '';

    const emptyHtml = `<div class="bl-empty"><p class="hint" style="margin:0 0 8px">Profilul „${escapeHtml(p.name || 'Profil')}” nu are încă carduri configurate.</p>` +
      `<button type="button" class="mini-btn primary" onclick="if(window.CalcUI&&CalcUI.open)CalcUI.open('cards')">+ Adaugă carduri în Raport lunar</button></div>`;

    const reorderHint = reorderOn
      ? '<p class="hint" style="margin:0">Trage orice card oriunde (inclusiv între secțiuni) sau apasă <b>↑ / ↓</b> ca să îl muți cu un pas.</p>'
      : '';

    const ledgerOpen = reorderOn || host.querySelector('.ledger-more[open]');
    const actionsOpen = reorderOn || host.querySelector('.ledger-actions[open]');
    const sectionsHtml = allCards.length
      ? (hero.length ? `<div class="bl-hero-grid${reorderOn ? ' bl-re-grid' : ''}">${hero.map(x => cardHtml(x, 'hero')).join('')}</div>` : '') +
        (hero.length && (normal.length || compact.length) ? `<details class="ledger-more" ${ledgerOpen ? "open" : ""}><summary>Ore, concedii și sporuri</summary>` : "") +
        (normal.length ? `<div class="bl-norm-grid${reorderOn ? ' bl-re-grid' : ''}">${normal.map(x => cardHtml(x, 'normal')).join('')}</div>` : '') +
        (compact.length ? `<div class="bl-comp-grid${reorderOn ? ' bl-re-grid' : ''}">${compact.map(x => cardHtml(x, 'compact')).join('')}</div>` : '')
        + (hero.length && (normal.length || compact.length) ? '</details>' : '')
      : emptyHtml;

    host.innerHTML =
      `<div class="bl-head">` +
        `<div class="bl-title-wrap"><b class="bl-title">Raport lunar · ${escapeHtml(p.name || 'Profil')}</b><span class="bl-month">${escapeHtml(MONTHS_RO[c.month])} ${c.year}</span></div>` +
        `<details class="ledger-actions" ${actionsOpen ? "open" : ""}><summary>Personalizează raportul</summary><div class="bl-actions">` +
          `<button type="button" class="mini-btn${reorderOn ? ' primary' : ''}" onclick="toggleBilantReorder()" title="Schimbă ordinea și mărimea cardurilor direct aici">${reorderOn ? '✓ Gata' : '⇅ Ordine'}</button>` +
          `<button type="button" class="mini-btn" onclick="if(window.CalcUI&&CalcUI.open)CalcUI.open('cards')" title="Adaugă sau editează cardurile">+ Card</button>` +
          `<button type="button" class="mini-btn" onclick="if(window.CalcUI&&CalcUI.open)CalcUI.open('profil')" title="Configurează norma și formulele">Studio de calcul</button>` +
          `<button type="button" class="mini-btn" onclick="if(window.Professions)Professions.openTimesheetPrint()" title="Fișă de pontaj lunar (PDF / Excel)">Fișă PDF</button>` +
          `<button type="button" class="mini-btn" onclick="if(window.CalendarExtras)CalendarExtras.openRequestsModal()" title="Generator Cereri CO / Recuperare / Centralizator Ore">Cereri</button>` +
        `</div></details>` +
      `</div>` +
      reorderHint +
      progressHtml +
      sectionsHtml +
      `<details class="ledger-gloss"><summary>Abrevieri și formule active</summary><ul>` +
        [['Norma', 'Norma lunară de lucru (28/29/30/31 zile automat minus weekend și sărbători legale L–V, sau formula/valoarea ta).'], ['RP', 'Report anterior: ore aduse din luna trecută.'], ['SDSL', 'Ore lucrate în weekend și zile libere legale (informativ, separat de sold).']].map(a => `<li><b>${a[0]}</b> — ${a[1]}</li>`).join('') +
        (p.constants || []).map(k => `<li><b>${escapeHtml(k.id)}</b> — ${escapeHtml(k.label || 'Constantă')} (= ${escapeHtml(k.value)})</li>`).join('') +
        (p.categories || []).map(k => `<li><b>${escapeHtml(k.id)}</b> — ${escapeHtml(k.label)}${k.desc ? '. ' + escapeHtml(k.desc) : ''}</li>`).join('') +
        res.formulas.map(f => `<li><b>${escapeHtml(f.id)}</b> — ${escapeHtml(f.label || '')}${f.desc ? '. ' + escapeHtml(f.desc) : ''} <i>(${escapeHtml(f.expr)})</i></li>`).join('') +
      `</ul></details>` +
      (errs.length ? `<p class="error-text">${errs.map(f => escapeHtml(f.id + ': ' + f.error)).join(' · ')}</p>` : '');

    if (reorderOn) {
      host.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => moveBilantCard(Number(b.dataset.cidx), Number(b.dataset.mv)));
      host.querySelectorAll('[data-tier]').forEach(b => b.onclick = () => cycleBilantCardTier(Number(b.dataset.tier)));
      host.querySelectorAll('[data-hide]').forEach(b => b.onclick = () => hideBilantCard(Number(b.dataset.hide)));
      let dragIdx = null;
      host.querySelectorAll('.bl-reordering').forEach(el => {
        el.ondragstart = e => {
          if (e.target && e.target.closest('button')) { e.preventDefault(); return; }
          dragIdx = Number(el.dataset.cidx);
          el.classList.add('dragging');
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', String(dragIdx));
          }
        };
        el.ondragend = () => {
          dragIdx = null;
          el.classList.remove('dragging');
          host.querySelectorAll('.drag-over').forEach(x => x.classList.remove('drag-over'));
        };
        el.ondragenter = e => { e.preventDefault(); el.classList.add('drag-over'); };
        el.ondragover = e => {
          e.preventDefault();
          if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
          el.classList.add('drag-over');
        };
        el.ondragleave = e => {
          if (!el.contains(e.relatedTarget)) el.classList.remove('drag-over');
        };
        el.ondrop = e => {
          e.preventDefault();
          el.classList.remove('drag-over');
          const raw = dragIdx != null ? dragIdx : parseInt((e.dataTransfer && e.dataTransfer.getData('text/plain')) || '', 10);
          const toIdx = Number(el.dataset.cidx);
          dragIdx = null;
          if (Number.isInteger(raw) && raw !== toIdx) reorderBilantCardTo(raw, toIdx);
        };
      });
    }
  } catch (e) { host.innerHTML = `<p class="error-text">Eroare în calcul: ${escapeHtml(e.message)}</p>`; }
}
function renderCalc() {
  const c = cal();
  refreshCarryChain(c, c.year, c.month);
  let engineRes = null; try { engineRes = runEngine(c, c.year, c.month); } catch (e) {}
  renderConfiguredLedger(engineRes);
  const bind = engineRes ? engineRes.bind : {};
  const m = computeMonth();
  const norma = effectiveNorma(c, c.year, c.month, engineRes);
  const dayH = Number(c.dayHours) || 12;
  const nightH = Number(c.nightHours) || 12;
  const sdslHours = 0; // SDSL rămâne exclusiv informativ și nu se adună din nou la sold.
  const prevCarry = carryIn(c, c.year, c.month);
  // Profilul configurabil este sursa de adevăr pentru bilanț. SDSL rămâne separat;
  // R consumă RP, iar X consumă surplusul curent prin TL.
  const baza = bind.freeBase != null ? bind.freeBase : round2(m.total + m.dayExtra + sdslHours - norma);
  const monthOnlyDelta = bind.delta != null ? bind.delta : baza;
  const prev = bind.freePrev != null ? bind.freePrev : prevCarry;
  const total = bind.carryOut != null ? bind.carryOut : round2(baza + prev);
  syncOvertimeLaws(total);
  ui.lastPlan = null; ui.lastRows = null;
  const rec = carryRec(c, c.year, c.month);

  const olEl = document.getElementById('ore-lucrate');
  if (olEl) olEl.textContent = fmtHours(bind.worked != null ? bind.worked : m.total);
  const nmEl = document.getElementById('norma');
  if (nmEl) nmEl.textContent = fmtHours(bind.required != null ? bind.required : norma);
  const ex = document.getElementById('ore-extra');
  if (ex) {
    ex.textContent = (monthOnlyDelta >= 0 ? '+' : '') + fmtHours(monthOnlyDelta);
    ex.style.color = monthOnlyDelta >= 0 ? '#1D9E75' : '#e53e3e';
  }

  const prevField = document.getElementById('extra-prev');
  if (prevField && document.activeElement !== prevField) prevField.value = prevCarry;
  const prevMode = document.getElementById('prev-mode');
  if (prevMode) prevMode.textContent = ((c.prevOverride || {})[monthKey(c.year, c.month)] != null) ? '✎ editat manual' : '↻ automat din luna trecută';
  const dhEl = document.getElementById('day-hours'); if (dhEl && document.activeElement !== dhEl) dhEl.value = c.dayHours;
  const nhEl = document.getElementById('night-hours'); if (nhEl && document.activeElement !== nhEl) nhEl.value = c.nightHours;
  const nextField = document.getElementById('extra-next');
  if (nextField && document.activeElement !== nextField) nextField.value = rec.v;
  const recBadge = document.getElementById('carry-mode');
  if (recBadge) recBadge.textContent = rec.manual ? '✎ editat manual' : '↻ actualizat automat';

  const summary = document.getElementById('calc-summary');
  const poss = document.getElementById('calc-possibilities');
  const legendEl = document.getElementById('calc-legend');
  if (legendEl) legendEl.innerHTML =
    `<p class="calc-legend-text"><b>Legenda:</b> pentru ${dayH} ore/zi și ${nightH} ore/noapte variantele arată de forma „X ture zi + Y ture noapte + Z ore supl.”. „Liber” = ture din baza lunii; „recuperare” = ture din orele aduse din luna trecută; orele rămase intră în „Ore suplimentare pentru luna viitoare”.</p>`;
  const formulaDetails = (engineRes && engineRes.formulas.length)
    ? '<details class="calc-formula-details"><summary>Vezi formulele de calcul</summary>' +
      engineRes.formulas.map(f => `<div class="line"><span>${escapeHtml(f.id)} = ${escapeHtml(f.expr)}</span><span>${f.error ? escapeHtml(f.error) : f.value}</span></div>`).join('') + '</details>'
    : '';
  const formula = `<div class="line"><span>Norma lunară</span><span>${norma} h</span></div>` +
    `<div class="line"><span>Ore pontate</span><span>${bind.worked != null ? bind.worked : m.total} h</span></div>` +
    `<div class="line"><span>Report din luna trecută</span><span>${prev} h</span></div>` +
    `<div class="line big"><span>Sold disponibil pentru ture libere</span><span>${total} h</span></div>` +
    (engineRes && engineRes.formulas.some(f => f.error) ? '<p class="error-text">O formulă are erori. Verifică profilul de calcul.</p>' : '') + formulaDetails;

  if (total <= 0) {
    summary.innerHTML = formula;
    poss.innerHTML = '<div class="possibility">'+(total===0?'Soldul este zero.':!m.total?'Nu sunt ore pontate. Verifică luna și programul înainte de a interpreta soldul.':'Nu sunt ore disponibile pentru ture libere.')+' <button type="button" class="mini-btn" data-jump="sec-calc" data-open="nextbox">Verifică reportul</button></div>';
    const nextVal = (bind.carryOut != null) ? bind.carryOut : total;
    if (!rec.manual && rec.v !== nextVal) { rec.v = nextVal; saveStateLocalOnly(); }
    if (nextField && document.activeElement !== nextField) nextField.value = rec.v;
    return;
  }

  // Dacă ai reținut orele pentru luna viitoare, calculele pornesc de la ele: acele ore se rezervă și nu se mai planifică în ture libere.
  const hold = (rec.pinned && Number(rec.v) > 0) ? Number(rec.v) : 0;
  const bazaEff = round2(baza - hold), totalEff = round2(total - hold);
  if (hold > 0 && totalEff <= 0) {
    summary.innerHTML = formula + `<div class="line neg"><span>Ore reținute pentru luna viitoare</span><span>${hold} h → nu rămân ore pentru ture libere</span></div>`;
    poss.innerHTML = '<div class="possibility">Cu cele ' + hold + ' ore reținute pentru luna viitoare nu mai rămân ore pentru ture libere în luna asta.</div>';
    return;
  }
  const rows = enumerateVariants(hold > 0 ? totalEff : total, dayH, nightH);
  const splits = rows.map(r => { const sp = splitVariant(r, hold > 0 ? bazaEff : baza, prev, dayH, nightH, ui.selectedFree); if (hold > 0) sp.reportNext = round2(sp.reportNext + hold); return sp; });
  const maxFree = Math.max(...splits.map(s => s.freeCount));
  const best = splits.findIndex(s => s.freeCount === maxFree);

  const curr = escapeHtml(c.currency || 'lei');
  summary.innerHTML = formula +
    `<div class="line"><span>Bază pentru ture libere (sold lunar)</span><span>${Math.max(0, baza)}</span></div>` +
    `<div class="line"><span>Ore din luna trecută (recuperare)</span><span>${prev}</span></div>` +
    (Number(c.incomePerHour) > 0
      ? `<div class="line"><span>Venit estimat (${c.incomePerHour} ${curr}/h × ${total} h)</span><span>${Math.round(Math.max(0, total) * Number(c.incomePerHour) * 100) / 100} ${curr}</span></div>`
      : '');

  // Varianta aleasă se ține minte pe lună (după structura ei), ca să nu se piardă la o reîncărcare sau sincronizare.
  const vSig = r => r.z + '-' + r.n;
  const chosenSig = (c.chosenVariant || {})[monthKey(c.year, c.month)];
  const chosenIdx = chosenSig ? rows.findIndex(r => vSig(r) === chosenSig) : -1;
  const selected = ui.selectedPoss != null ? Number(ui.selectedPoss) : (chosenIdx >= 0 ? chosenIdx : (rec.manual ? null : (best < 0 ? 0 : best)));
  ui.lastRows = rows.map((r, i) => ({ r, s: splits[i], best: i === best, selected: selected === i }));
  ui.pickVariant = (i) => {
    const s2 = splits[i]; if (!s2) return;
    ui.selectedPoss = Number(i);
    c.chosenVariant = c.chosenVariant || {}; c.chosenVariant[monthKey(c.year, c.month)] = vSig(rows[i]);
    if (!rec.pinned) { rec.v = (() => { const b = runEngine(c, c.year, c.month).bind; return b.carryOut != null ? b.carryOut : round2(s2.reportNext); })(); rec.manual = false; }   // orele reținute nu se suprascriu
    saveState(); renderAll();
  };
  ui.lastPlan = (selected != null && selected >= 0 && splits[selected]) ? Object.assign({ total, baza, prev }, splits[selected]) : null;
  const sw = (n, one, many) => n ? `${n} ${n === 1 ? one : many}` : '';

  poss.innerHTML = rows.map((r, i) => {
    const s = splits[i];
    const isSel = selected === i;
    const rawDesc = [sw(r.z, 'tură zi', 'ture zi'), sw(r.n, 'tură noapte', 'ture noapte'), r.leftover ? `${r.leftover} ore suplimentare` : ''].filter(Boolean).join(' + ');
    // Fiecare descriptor spune doar numărul de ture; cuvântul „liber"/„recuperare"
    // se adaugă o singură dată în rândul de mai jos, ca să nu se repete (ex. „0 ture recuperare recuperare").
    const freeDesc = [sw(s.freeZ, 'tură zi', 'ture zi'), sw(s.freeN, 'tură noapte', 'ture noapte')].filter(Boolean).join(' + ') || '0 ture';
    const recDesc = [sw(s.recZ, 'tură zi', 'ture zi'), sw(s.recN, 'tură noapte', 'ture noapte')].filter(Boolean).join(' + ') || '0 ture';
    const basePart = baza >= 0 ? `+ ${s.rem}h (rămase din bază)` : `− ${round2(-baza)}h (deficit lunar)`;
    const explain = `<div class="rec-line"><b>Recuperare</b> (din ${prev}h aduse din luna trecută): ${recDesc} (${s.recHours}h)` + (s.prevLeft > 0 ? ` → ${s.prevLeft}h rămase se adună la luna curentă` : '') + `. ` +
      `<b>Libere</b> (din luna curentă: ${Math.max(0, baza)}h${s.prevLeft > 0 ? ' + ' + s.prevLeft + 'h' : ''}): ${freeDesc} → <b>${s.reportNext}h</b> rămân neplanificate pentru luna viitoare.${hold > 0 ? ' (din care ' + hold + 'h reținute de tine)' : ''}</div>`;
    return `<div class="possibility ${i === best ? 'best' : ''} ${isSel ? 'selected' : ''}" data-i="${i}" data-leftover="${s.reportNext}">
      <span class="poss-check" aria-hidden="true">${isSel ? '✓' : ''}</span>
      <div class="poss-body">
        <div class="ptitle">${i === best ? '★ Varianta cu cele mai multe ture libere' : 'Variantă alternativă'}</div>
        <div class="pdesc">${rawDesc} → <strong>${recDesc} recuperare + ${freeDesc} liber</strong> + ${s.reportNext} ore în plus</div>
        ${explain}
        <div class="chips">
          ${r.z ? `<span class="chip zi">${r.z} zi</span>` : ''}
          ${r.n ? `<span class="chip noapte">${r.n} noapte</span>` : ''}
          <span class="chip extra">${s.reportNext}h → luna viitoare</span>
        </div>
      </div>
    </div>`;
  }).join('') + '<p class="hint">Apasă o variantă ca să o selectezi (✓). Orele ei rămase se pun automat în „Ore suplimentare pentru luna viitoare” și devin „rămase din luna trecută” în luna următoare.</p>';

  poss.querySelectorAll('.possibility').forEach(el => {
    el.style.cursor = 'pointer';
    el.onclick = () => ui.pickVariant(Number(el.dataset.i));
  });

  if (!rec.manual && selected >= 0 && splits[selected]) {
    const reportValue = (bind.carryOut != null) ? bind.carryOut : splits[selected].reportNext;
    if (rec.v !== reportValue) { rec.v = reportValue; saveStateLocalOnly(); nextField.value = rec.v; }
  }
}

// ---------- Rendering: legend (follows the configured shifts) ----------
const LEG_CLS = { zi:'leg-zi', noapte:'leg-noapte', liber:'leg-liber', rec:'leg-rec',
  preg:'leg-preg', cont:'leg-cont', psih:'leg-psih', co:'leg-co', cm:'leg-cm', cos:'leg-cos', ort:'leg-ort' };

function renderLegend() {
  const c = cal();
  const items = allTypesOf(c);
  let html = items.map(t => {
    const lc = LEG_CLS[t.cls] || 'leg-liber';
    const st = t.bg ? ` style="background:${t.bg};border-color:${t.bg}"` : '';
    return `<div class="leg-item"><span class="dot ${lc}"${st}></span>${escapeHtml(t.name)}</div>`;
  }).join('');
  html += HOLIDAY_CATEGORIES.map(cat =>
    `<div class="leg-item"><span class="hol-${cat.id}">■</span> ${escapeHtml(cat.name)}</div>`).join('');
  html += '<div class="leg-item"><span class="zl">ZL</span> = Zi liberă legală (SDSL)</div>'
        + '<div class="leg-item">Zilele cu mai multe ture se împart în culorile turelor</div>';
  document.getElementById('legend').innerHTML = html;
}

// ---------- Generation controls ----------
function renderGenControls() {
  const c = cal();
  document.getElementById('gen-scope').value = c.genScope;
  document.getElementById('gen-start').value = c.genStart;
  [['From', 'from'], ['To', 'to']].forEach(([prop, pfx]) => {
    const r = c['range' + prop] || {};
    const dd = document.getElementById('gen-' + pfx + '-d');
    const mm = document.getElementById('gen-' + pfx + '-m');
    const yy = document.getElementById('gen-' + pfx + '-y');
    if (dd) dd.value = r.d != null ? r.d : 1;
    if (mm) mm.value = r.m != null ? r.m : c.month;
    if (yy) yy.value = r.y || c.year;
  });
  document.querySelectorAll('[data-month-caption]').forEach(el=>el.textContent=MONTHS_RO[c.month]+' '+c.year);
  document.getElementById('gen-start').max=daysInMonth(c.year,c.month);
  document.getElementById('gen-start-row').hidden=c.genScope==='range';
  previewPattern();
  document.getElementById('gen-range-row').style.display = c.genScope === 'range' ? 'block' : 'none';
}

// ---------- Shift types the person can create / edit / delete ----------
function renderTypeOptions() {
  const sel = document.getElementById('tura-type');
  if (!sel) return;
  const old = document.getElementById('custom-types-group');
  if (old) old.remove();
  const c = cal();
  const custom = c.patternTypes || [];
  if (custom.length) {
    const g = document.createElement('optgroup');
    g.id = 'custom-types-group';
    g.label = 'Tipurile mele de tură';
    custom.forEach(pt => {
      const o = document.createElement('option');
      o.value = pt.id;
      o.textContent = `${pt.name} (${pt.zile.join('-')})`;
      g.appendChild(o);
    });
    sel.appendChild(g);
  }
  const value = patternById(c, c.pattern) ? c.pattern : (custom[0] ? custom[0].id : 'custom');
  sel.value = value;
  if (c.pattern !== value) { c.pattern = value; saveState(); }
  document.getElementById('custom-panel').style.display = value === 'custom' ? 'block' : 'none';
}

function generateShiftType() {
  const name = (document.getElementById('pt-name').value || '').trim();
  const zile = parseSequence(document.getElementById('pt-seq').value);
  const status = document.getElementById('pt-status');
  if (!name) { if (status) status.textContent = 'Scrie mai întâi denumirea tipului de tură.'; return; }
  if (!zile.length) { if (status) status.textContent = 'Scrie secvența, de exemplu: Z N L L.'; return; }
  const c = cal();
  c.patternTypes = c.patternTypes || [];
  const pt = { id:'pt_' + Date.now().toString(36), name, zile };
  c.patternTypes.push(pt);
  c.pattern = pt.id;
  document.getElementById('pt-name').value = '';
  document.getElementById('pt-seq').value = '';
  saveState(); renderAll();
  autoOpenMenus(['tip']);
  // Keep the maker visible so the person sees the confirmation and can add another type.
  const panel = document.getElementById('custom-panel');
  if (panel) panel.style.display = 'block';
  if (status) status.textContent = `✓ Tipul „${name}" a fost creat și selectat. Apasă „▶ Generează programul” ca să-l aplici pe zile.`;
}

function renderPatternList() {
  const wrap = document.getElementById('pattern-list');
  if (!wrap) return;
  const c = cal();
  const pats = allPatterns(c);
  wrap.innerHTML = pats.map((p, i) => `
    <div class="pattern-row" data-patrow="${i}" data-id="${escapeHtml(p.id)}">
      <input class="pat-name" data-i="${i}" value="${escapeHtml(p.name)}" maxlength="30" title="Denumirea tipului de tură" />
      <input class="pat-seq" data-i="${i}" value="${escapeHtml(p.zile.join(' '))}" placeholder="Z N L L" maxlength="80" title="Secvența de zile" />
      <button class="mini-btn" data-savepat="${i}" title="Salvează modificările">✓</button>
      ${p.builtin
        ? `<button class="mini-btn ghost" data-duppat="${i}" title="Duplică și editează">⧉</button>`
        : `<button class="mini-btn danger" data-delpat="${i}" title="Șterge tipul">🗑</button>`}
    </div>`).join('');
  wrap.querySelectorAll('[data-savepat]').forEach(b => b.onclick = () => savePattern(Number(b.dataset.savepat)));
  wrap.querySelectorAll('[data-duppat]').forEach(b => b.onclick = () => duplicatePattern(Number(b.dataset.duppat)));
  wrap.querySelectorAll('[data-delpat]').forEach(b => b.onclick = () => deletePattern(Number(b.dataset.delpat)));
}
function savePattern(i) {
  const c = cal(), p = allPatterns(c)[i];
  if (!p) return;
  const row = document.querySelector(`.pattern-row[data-patrow="${i}"]`);
  const name = row ? (row.querySelector('.pat-name').value || '').trim() : p.name;
  const zile = row ? parseSequence(row.querySelector('.pat-seq').value) : p.zile;
  if (!name || !zile.length) { uiAlert('Scrie denumirea și secvența (ex: Z N L L).'); return; }
  if (p.builtin) { duplicatePattern(i, name, zile); return; }
  const stored = c.patternTypes.find(x => x.id === p.id);
  if (stored) { stored.name = name; stored.zile = zile; }
  saveState(); renderAll();
}
function duplicatePattern(i, nameOverride, seqOverride) {
  const c = cal(), p = allPatterns(c)[i];
  if (!p) return;
  const row = document.querySelector(`.pattern-row[data-patrow="${i}"]`);
  const name = nameOverride || ((row && row.querySelector('.pat-name').value.trim()) || p.name + ' (copie)');
  const zile = seqOverride || (row ? parseSequence(row.querySelector('.pat-seq').value) : p.zile);
  c.patternTypes = c.patternTypes || [];
  const pt = { id:'pt_' + Date.now().toString(36), name, zile: zile.length ? zile : p.zile };
  c.patternTypes.push(pt); c.pattern = pt.id;
  saveState(); renderAll();
}
async function deletePattern(i) {
  const c = cal(), p = allPatterns(c)[i];
  if (!p || p.builtin) return;
  if (!(await uiConfirm(`Ștergi tipul de tură „${p.name}”?`, 'Șterge'))) return;
  c.patternTypes = c.patternTypes.filter(x => x.id !== p.id);
  if (c.pattern === p.id) c.pattern = 'custom';
  saveState(); renderAll();
}
function addBlankPattern() {
  const c = cal();
  c.patternTypes = c.patternTypes || [];
  const pt = { id:'pt_' + Date.now().toString(36), name:'Tip nou de tură', zile:['Z','N','L','L'] };
  c.patternTypes.push(pt); c.pattern = pt.id;
  saveState(); renderAll();
}

// ---------- Profil de calcul și blocuri informative configurabile ----------
const DASHBOARD_WIDGETS = [
  {id:'bilant-panel', name:'Panou Raport lunar (carduri calcul)', title:'Raport lunar'},
  {id:'free-widget', name:'Ture libere & Concedii', title:'Ture libere & Concedii'},
  {id:'legend-section', name:'Legendă', title:'Legendă'},
  {id:'sec-calc', name:'Ore din luna anterioară / viitoare', title:'Ore din luna anterioară și pentru luna viitoare'},
  {id:'calc-section', name:'Calcul ture libere', title:'Câte ture libere ies pe luna curentă'},
  {id:'sdsl-section', name:'Calcul SDSL', title:'Calcul SDSL · orele lucrate în weekend și zile libere legale'},
  {id:'sec-salariu', name:'Salariu și estimări', title:'Salariu (estimare și plată pe tură)'}
];
function applyDashboardPreferences() {
  const c=cal(), prefs=c.dashboardWidgets || {};
  DASHBOARD_WIDGETS.forEach(w=>{
    const el=document.getElementById(w.id); if(!el) return;
    const p=prefs[w.id] || {};
    el.style.display=p.visible===false?'none':'';
    el.dataset.dashboardOrder=String(Number(p.order)||0);
    const head=el.querySelector('.menu-head');
    if(head) { const caret=head.querySelector('.caret'); head.textContent=' ' + (p.title || w.title); if(caret) head.prepend(caret); }
    else if(el.classList.contains('stat')) { const label=el.querySelector('.stat-lbl'); if(label) label.textContent=p.title || w.title; }
    el.classList.toggle('dashboard-mobile-hidden',p.mobile===false);
    el.classList.toggle('dashboard-desktop-hidden',p.desktop===false);
  });
  const parents=DASHBOARD_WIDGETS.map(w=>document.getElementById(w.id)).filter(Boolean);
  const groups=new Map(); parents.forEach(el=>{const parent=el.parentNode;if(!groups.has(parent))groups.set(parent,[]);groups.get(parent).push(el);});
  groups.forEach((items,parent)=>{
    if(!items.some(el=>prefs[el.id] && prefs[el.id].order!=null))return;
    const sorted=items.slice().sort((a,b)=>(Number(prefs[a.id]?.order ?? DASHBOARD_WIDGETS.findIndex(w=>w.id===a.id)))-(Number(prefs[b.id]?.order ?? DASHBOARD_WIDGETS.findIndex(w=>w.id===b.id))));
    const firstInDom=items.slice().sort((a,b)=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1)[0];
    const marker=document.createComment('dashboard-widget-order-anchor'); parent.insertBefore(marker,firstInDom);
    items.forEach(el=>parent.removeChild(el)); sorted.forEach(el=>parent.insertBefore(el,marker)); parent.removeChild(marker);
  });
}
function renderDashboardSettings() {
  const host=document.getElementById('dashboard-widget-settings'); if(!host) return;
  const prefs=cal().dashboardWidgets || {};
  host.innerHTML=DASHBOARD_WIDGETS.map((w,i)=>{
    const p=prefs[w.id]||{};
    const ord=p.order!=null?Number(p.order):i;
    return `<div class="widget-pref" data-widget-pref="${w.id}"><b>${w.name}</b><label><input type="checkbox" data-w-visible ${p.visible===false?'':'checked'}> Afișează</label><label><input type="checkbox" data-w-desktop ${p.desktop===false?'':'checked'}> Desktop</label><label><input type="checkbox" data-w-mobile ${p.mobile===false?'':'checked'}> Mobil</label><input type="text" data-w-title maxlength="60" placeholder="Titlu personalizat" value="${escapeHtml(p.title||'')}"/><select data-w-order>${DASHBOARD_WIDGETS.map((_,j)=>`<option value="${j}" ${ord===j?'selected':''}>Poziția ${j+1}</option>`).join('')}</select></div>`;
  }).join('');
  host.querySelectorAll('[data-widget-pref]').forEach(row=>{
    const id=row.dataset.widgetPref;
    row.querySelectorAll('input,select').forEach(el=>el.onchange=el.oninput=()=>{
      const c=cal(); c.dashboardWidgets=c.dashboardWidgets||{}; const p=c.dashboardWidgets[id]||{};
      p.visible=row.querySelector('[data-w-visible]').checked;
      p.desktop=row.querySelector('[data-w-desktop]').checked;
      p.mobile=row.querySelector('[data-w-mobile]').checked;
      p.title=row.querySelector('[data-w-title]').value.trim(); p.order=Number(row.querySelector('[data-w-order]').value)||0;
      c.dashboardWidgets[id]=p; saveState(); applyDashboardPreferences();
    });
  });
}
function renderFormulaSettings() { if (window.CalcUI) CalcUI.render(); }
function selectFormulaProfile(id) { const c = cal(); const cc = ensureCalc(c); if (cc.profiles.some(p => p.id === id)) { cc.activeId = id; saveState(); renderAll(); } }

// ---------- Settings panel ----------
function openSettings() {
  const m = document.getElementById('settings-modal');
  if (!m) return;
  m.style.display = 'flex';
  renderPatternList();
  renderCategoryPanel();
  renderFilterButtons();
  renderFormulaSettings();
  renderDashboardSettings();
  const c = cal();
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  const chk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = v; };
  chk('keep-existing', c.keepExisting !== false);
  set('set-currency', c.currency || 'lei');
  set('set-language', c.language || 'ro');
  set('set-income', c.incomePerHour || 0);
  set('set-badge-font', c.badgeFont || 10);
  set('set-tipo-horas', String(c.tipoHoras || '0'));
  chk('set-auto-calc', c.autoCalc !== false);
  set('set-default-break', c.defaultBreak || 0);
  set('set-note-bg', c.noteBg || '#ffffff');
  set('set-note-text', c.noteText || '#1a1a1a');
  set('set-note-opacity', c.noteOpacity == null ? 100 : c.noteOpacity);
  const opVal = document.getElementById('note-opacity-val');
  if (opVal) opVal.textContent = (c.noteOpacity == null ? 100 : c.noteOpacity) + '%';
}
function closeSettings() {
  const m = document.getElementById('settings-modal');
  if (m) m.style.display = 'none';
}
function setTheme(theme) {
  state.theme = theme; applyTheme(theme); saveState();
  const l = document.getElementById('set-theme-light'), d = document.getElementById('set-theme-dark');
  if (l) l.classList.toggle('active-mode', theme !== 'dark');
  if (d) d.classList.toggle('active-mode', theme === 'dark');
}

// ---------- Sincronizare automată calendar -> panou SDSL ----------
// Panoul SDSL (total, weekend, sărbători legale, ture de noapte) e o imagine a
// calendarului activ. Îl recalculăm la fiecare schimbare de stare, inclusiv când
// calendarul e editat în altă filă/fereastră sau când revii pe pagină. Așa cifrele
// nu pot rămâne „neschimbate” față de ce vezi în calendar.
function rememberStateSignature() {
  try { liveStateSig = localStorage.getItem(STORAGE_KEY) || ''; } catch (e) { liveStateSig = null; }
}
function syncFromStorage() {
  let raw = null;
  try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { return; }
  if (raw === liveStateSig) return;            // nimic nou, nu atingem ecranul
  const next = loadState();
  if (!next || !Array.isArray(next.calendars) || !next.calendars.length) return;
  state = next;
  localCloudDirty=cloudPending=!!state.pendingSync;
  liveStateSig = raw;
  ui.selectedPoss = null; ui.selectedFree = null;
  renderAll();
}
function bindLiveSync() {
  rememberStateSignature();
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('storage', e => {
      if (!e.key || e.key === STORAGE_KEY || e.key === HOLIDAY_CACHE_KEY) syncFromStorage();
    });
    window.addEventListener('focus', syncFromStorage);
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('visibilitychange', () => { if (!document.hidden) syncFromStorage(); });
    }
  }
}
function markSdslSynced() {
  const el = document.getElementById('sdsl-sync');
  if (!el) return;
  const d = new Date();
  el.textContent = `✓ sincronizat automat ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
}

// ---------- Master render ----------
function renderAll() {
  renderCalendarSelect();
  renderPalettes();
  renderCalendar();
  renderLegend();
  renderSDSL();
  renderCalc();
  renderSalary();
  applyDashboardPreferences();
  renderFilterButtons();
  renderGenControls();
  renderTypeOptions();
  renderPatternList();
}

function renderFilterButtons() {
  const c = cal();
  ['holiday-filters', 'holiday-filters-main'].forEach(id => {
    const wrap = document.getElementById(id);
    if (!wrap) return;
    wrap.innerHTML = HOLIDAY_CATEGORIES.map(cat =>
      `<button class="filter-btn ${c.filters[cat.id] !== false ? 'active-' + cat.id : ''}" data-type="${cat.id}">✦ ${escapeHtml(cat.name)}</button>`
    ).join('');
    wrap.querySelectorAll('.filter-btn').forEach(b => b.onclick = () => {
      const c2 = cal();
      c2.filters[b.dataset.type] = c2.filters[b.dataset.type] === false;
      // SDSL depinde direct de zilele considerate libere legale: recalculăm mereu
      // panoul când se schimbă filtrele, ca cifrele să nu rămână vechi.
      saveState(); renderFilterButtons(); renderCalendar(); renderSDSL();
    });
  });
  const statusText = c.holidaysUpdated
    ? `Sursă: ${HOLIDAYS_DATA.source} · date din ${c.holidaysUpdated}. Apasă „Actualizare” pentru a reîncărca.`
    : null;
  ['holiday-status', 'holiday-status-main'].forEach(id => {
    const el = document.getElementById(id);
    if (el && statusText) el.textContent = statusText;
  });
}

// ---------- Sincronizare live cu zilelibere.com ----------
const HOLIDAY_MONTHS = { ianuarie:0, februarie:1, martie:2, aprilie:3, mai:4, iunie:5,
  iulie:6, august:7, septembrie:8, octombrie:9, noiembrie:10, decembrie:11 };
function holidayCategory(color, name) {
  const s = String(color || '').toLowerCase(), n = String(name || '').toLowerCase();
  if (/ff0000|#f00|rgb\(255,\s*0,\s*0\)/.test(s)) return 'legal';
  if (/66ffff/.test(s)) return 'religios';
  if (/ffcc00/.test(s)) return 'punte';
  if (/00cc99|d4edda/.test(s) || /vacan/.test(n)) return 'vacanta';
  if (/punte|concediu/i.test(n)) return 'punte';
  // O celulă cu o culoare necunoscută NU e automat zi liberă legală;
  // clasificatorul de mai sus decide după dată și nume, niciodată după fallback.
  return 'religios';
}
// Citește fie HTML-ul paginii de pe zilelibere.com, fie textul returnat de un proxy.
function parseHolidays(raw) {
  const days = {}, ranges = [], today = new Date().toLocaleDateString('ro-RO');
  const add = (y, m, d, name, cat) => {
    if (!name || !y || m == null || !d || d < 1 || d > 31) return;
    const k = `${y}-${m + 1}-${d}`;
    if (!days[k]) days[k] = [];
    if (!days[k].some(x => x.name === name && x.cat === cat)) days[k].push({ name, cat });
  };
  if (/<table/i.test(raw) && typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(raw, 'text/html');
    doc.querySelectorAll('table[aria-label]').forEach(t => {
      const label = t.getAttribute('aria-label') || '';
      if (/idei pentru minivacan/i.test(label)) return; // tabelul cu sugestii, nu zilele reale
      const mm = label.match(/(ianuarie|februarie|martie|aprilie|mai|iunie|iulie|august|septembrie|octombrie|noiembrie|decembrie)\s+(\d{4})/i);
      if (!mm) return;
      const m = HOLIDAY_MONTHS[mm[1].toLowerCase()], y = Number(mm[2]);
      t.querySelectorAll('td[title]').forEach(td => {
        const d = parseInt(String(td.textContent).trim(), 10);
        const name = String(td.getAttribute('title') || '').trim();
        const style = td.getAttribute('style') || '';
        const bg = td.getAttribute('bgcolor') || (style.match(/background-color:\s*([^;]+)/i) || [])[1] || '';
        add(y, m, d, name, holidayCategory(bg, name));
      });
    });
  } else {
    // Text/markdown: „1 ianuarie — Anul Nou”, „10 - 13 aprilie — Paște ortodox”…
    const lines = String(raw).split(/\n/);
    lines.forEach(line => {
      if (!/\s[—–]\s/.test(line)) return; // ignoră titlurile și liniile de tabel
      const m = line.match(/(\d{1,2})\s*(?:ianuarie|februarie|martie|aprilie|mai|iunie|iulie|august|septembrie|octombrie|noiembrie|decembrie)/i);
      if (!m) return;
      const monthName = (line.match(/ianuarie|februarie|martie|aprilie|mai|iunie|iulie|august|septembrie|octombrie|noiembrie|decembrie/i) || [])[0];
      const mi = HOLIDAY_MONTHS[String(monthName).toLowerCase()];
      const ym = String(raw).match(/\b(20\d{2})\b/);
      const y = ym ? Number(ym[1]) : new Date().getFullYear();
      const parts = line.split(/\s+[—–]\s+/);
      const name = parts.length > 1 ? parts[1].replace(/\s{2,}/g,' ').trim().slice(0,60) : '';
      if (name.length < 3 || /https?:|source:|published|title:/i.test(name)) return;
      const range = line.match(/(\d{1,2})\s*[-–]\s*(\d{1,2})/);
      if (range && name) ranges.push({ from:`${y}-${mi + 1}-${Number(range[1])}`,
        to:`${y}-${mi + 1}-${Number(range[2])}`, name, cat:'vacanta' });
      else add(y, mi, Number(m[1]), name, 'legal');
    });
  }
  return { source:'zilelibere.com (sincronizat live)', updated:today, days, ranges };
}
// Fiecare cerere are propriul timeout: pe telefon o rețea lentă nu trebuie să
// blocheze niciodată calendarul. AbortController oprește cererea după 4,5 secunde.
const HOLIDAY_FETCH_TIMEOUT_MS = 4500;
function fetchWithTimeout(url, options) {
  const controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), HOLIDAY_FETCH_TIMEOUT_MS) : null;
  const opts = Object.assign({ cache:'no-store' }, options || {});
  if (controller) opts.signal = controller.signal;
  return fetch(url, opts).finally(() => { if (timer) clearTimeout(timer); });
}
// Vacanțele școlare și punțile vin în continuare de pe zilelibere.com, prin
// proxy-urile care ocolesc blocajul CORS. AllOrigins și Jina Reader sunt primele.
const HOLIDAY_SOURCES = [
  { name:'proxy AllOrigins', url:'https://api.allorigins.win/raw?url=' + encodeURIComponent('https://zilelibere.com/') },
];
function setHolidayStatus(text, kind) {
  ['holiday-status', 'holiday-status-main'].forEach(id => {
    const s = document.getElementById(id);
    if (s) { s.textContent = text; s.className = 'hint' + (kind ? ' ' + kind : ''); }
  });
}

// ----- Sărbători religioase auxiliare: Nager.Date -----
const NAGER_HOLIDAYS_URL = year => `https://date.nager.at/api/v3/PublicHolidays/${year}/RO`;
function nagerDaysFromJson(list) {
  const days = {};
  (Array.isArray(list) ? list : []).forEach(h => {
    if (!h || !h.date || !h.localName) return;
    const p = String(h.date).split('-').map(Number);
    if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return;
    const types = Array.isArray(h.types) ? h.types : [];
    let cat = types.indexOf('Public') !== -1 ? 'legal'
            : (types.indexOf('Observance') !== -1 || types.indexOf('Bank') !== -1) ? 'religios' : null;
    if (!cat || cat === 'legal') return;
    // O zi de vacanță / punte nu devine ZL nici dacă API-ul o etichetează altfel.
    if (cat === 'legal' && LEGAL_NOT_RE.test(h.localName)) cat = 'religios';
    const k = `${p[0]}-${p[1]}-${p[2]}`;
    if (!days[k]) days[k] = [];
    days[k].push({ name:String(h.localName).trim(), cat, trusted:true });
  });
  return days;
}
async function fetchNagerHolidays(years) {
  const results = await Promise.all(years.map(async y => {
    try {
      const res = await fetchWithTimeout(NAGER_HOLIDAYS_URL(y));
      if (!res || !res.ok) return { days:{}, ok:false };
      return { days:nagerDaysFromJson(await res.json()), ok:true };
    } catch (e) { return { days:{}, ok:false }; }
  }));
  const days = {};
  let ok = 0;
  results.forEach(r => {
    if (r.ok) ok++;
    Object.keys(r.days).forEach(k => {
      const arr = days[k] || (days[k] = []);
      r.days[k].forEach(e => { if (!arr.some(x => x.name === e.name && x.cat === e.cat)) arr.push(e); });
    });
  });
  return { days, ok };
}

// ----- Îmbinare inteligentă: local (cache) + Nager + zilelibere.com -----
function mergeHolidaySources(base, nagerDays, live) {
  const days = {};
  const put = (k, entry) => {
    if (!entry || !entry.name) return;
    const arr = days[k] || (days[k] = []);
    // O singură etichetă pe categorie per zi; numele din setul local câștigă.
    if (arr.some(x => x.cat === entry.cat)) return;
    arr.push(entry);
  };
  Object.keys((base && base.days) || {}).forEach(k => {
    const v = base.days[k];
    (Array.isArray(v) ? v : [v]).forEach(e => put(k, e));
  });
  Object.keys(nagerDays || {}).forEach(k => (nagerDays[k] || []).forEach(e => put(k, e)));
  // De pe zilelibere.com luăm doar vacanțele și punțile; sărbătorile vin de la Nager.
  if (live) Object.keys(live.days || {}).forEach(k => {
    const v = live.days[k];
    (Array.isArray(v) ? v : [v]).forEach(e => {
      if (/vacan|punte|concediu|școal|scoal|curs/i.test(e.name || '')) put(k, e);
    });
  });
  const ranges = [].concat((base && base.ranges) || [], (live && live.ranges) || [])
    .filter((r, i, all) => all.findIndex(x => x.from === r.from && x.to === r.to && x.name === r.name) === i);
  return {
    source: live ? 'Codul muncii (reguli locale) + surse auxiliare pentru vacanțe și sărbători'
                 : 'Codul muncii (reguli locale) + surse auxiliare pentru sărbători',
    updated: new Date().toLocaleDateString('ro-RO'),
    days, ranges,
    lastHybridSync: new Date().toISOString()
  };
}

// Actualizarea hibridă: pornește automat la deschidere și la apăsarea butonului.
// Dacă rețeaua cade, calendarul rămâne cu datele locale, iar verificarea se reia
// periodic (scheduleHolidayRetry) până revine internetul sau până la un număr
// limitat de încercări — nu blochează nicio cerere și nu atinge ecranul.
async function syncHolidaysHybrid(opts) {
  if (ui.holidaySyncBusy) return null;
  const options = opts || {};
  ui.holidaySyncBusy = true;
  const base = (state && state.holidaysData) || defaultHolidayState();
  const today = new Date().toISOString().slice(0, 10);
  if (!options.force && base.lastHybridSync && base.lastHybridSync.slice(0, 10) === today) {
    ui.holidaySyncBusy = false;
    return null; // avem deja datele proaspăte de azi în cache
  }
  if (navigator.onLine === false) {
    setHolidayStatus(`ℹ Ești offline. Folosesc zilele libere salvate local (${base.updated || '2026'}); verific din nou sincronizarea peste 30 de secunde.`);
    scheduleHolidayRetry();
    ui.holidaySyncBusy = false;
    return null;
  }
  if (!options.quiet) setHolidayStatus('↻ Actualizez zilele libere (sărbători + vacanțe)…');
  const year = new Date().getFullYear();
  const nager = await fetchNagerHolidays([year, year + 1]);
  let live = null, via = '';
  if (options.force) {
    for (const src of HOLIDAY_SOURCES) {
      try {
        const res = await fetchWithTimeout(src.url);
        if (!res || !res.ok) continue;
        const data = parseHolidays(await res.text());
        if (data && Object.keys(data.days).length >= 8) { live = data; via = src.name; break; }
      } catch (e) { /* timeout / CORS / rețea: încercăm următorul proxy */ }
    }
  }
  const merged = mergeHolidaySources(base, nager.days, live);
  applyHolidayData(merged, true);
  state.holidaysData = merged;
  try { localStorage.setItem(HOLIDAY_CACHE_KEY, JSON.stringify(merged)); } catch (e) { /* storage full */ }
  (state.calendars || []).forEach(c => { c.holidaysUpdated = merged.updated; });
  const prevSuppress = suppressCloudPush;
  if (options.quiet) suppressCloudPush = true;
  saveState();
  suppressCloudPush = prevSuppress;
  // Sărbătorile proaspete schimbă zilele SDSL: recalculăm calendarul și panoul.
  renderFilterButtons(); renderCalendar(); renderLegend(); renderSDSL();
  if (!options.quiet) {
    const bits = [
      nager.ok ? `✓ Etichete religioase auxiliare pentru ${nager.ok} an(i)` : 'ℹ Sursa auxiliară de sărbători nu a răspuns',
      live ? `vacanțe de pe zilelibere.com (${via})` : 'vacanțele rămân din copia locală'
    ];
    setHolidayStatus(bits.join(' · ') + ` · ${merged.updated}.`, nager.ok ? 'ok' : null);
  } else {
    setHolidayStatus(`Zilele legale și vacanțele sunt sincronizate local (${merged.updated || '2026'}).`);
    markSdslSynced();
  }
  ui.holidaySyncBusy = false;
  return merged;
}
async function updateHolidays() {
  return syncHolidaysHybrid({ force:true, quiet:false });
}

// Retrăgește sincronizarea hibridă a zilelor libere offline — offlineul nu este
// o sălbăticenie: retrajesim periodic, nu blocăm și nu țărem useri ca fiind offline
// (reîncearca o dată la 30 de secunde, până la 10 încercări; reîncepe logical la
// orice eveniment online).
let holidayRetryTimer = null, holidayRetryCount = 0;
function scheduleHolidayRetry() {
  if (holidayRetryTimer || holidayRetryCount >= 10) return;
  holidayRetryTimer = setTimeout(() => {
    holidayRetryTimer = null;
    holidayRetryCount++;
    syncHolidaysHybrid({ quiet: true });
  }, 30000);
}
window.addEventListener('online', () => {
  holidayRetryCount = 0;
  syncHolidaysHybrid({ quiet: false });
});

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

/* =========================================================
   Cont, sincronizare Supabase și import/export backup JSON
   Interfața de cont este în modules/auth.js.
   ========================================================= */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}
function b64decode(code) {
  const bytes = Uint8Array.from(atob(code), c => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
function hexToBytes(hex) { return new Uint8Array(String(hex).match(/../g).map(x => parseInt(x, 16))); }
async function cryptoKey(pass, saltHex) {
  if (!window.crypto || !crypto.subtle) return null;
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name:'PBKDF2', salt:hexToBytes(saltHex), iterations:100000, hash:'SHA-256' },
    base, { name:'AES-GCM', length:256 }, false, ['encrypt','decrypt']);
}
async function readSyncCode(code, pass) {
  const s = String(code || '').trim();
  if (s.indexOf('CTURE-PLAIN:') === 0) return JSON.parse(b64decode(s.slice(12)));
  if (s.indexOf('CTURE1:') === 0) {
    const parts = s.split(':');
    const key = await cryptoKey(pass, 'c3547572653031');
    if (!key) throw new Error('Acest browser nu poate decripta codul (lipsește AES-GCM).');
    const iv = Uint8Array.from(atob(parts[1]), c => c.charCodeAt(0));
    const ct = Uint8Array.from(atob(parts[2]), c => c.charCodeAt(0));
    const plain = await crypto.subtle.decrypt({ name:'AES-GCM', iv }, key, ct);
    return JSON.parse(new TextDecoder().decode(plain));
  }
  return JSON.parse(s); // JSON obișnuit
}
/* =========================================================
   Sincronizare Supabase (offline-first, protecție la conflicte)
   ========================================================= */
const SUPABASE_URL = 'https://hhrrurdxryblpsifksuk.supabase.co';
const SUPABASE_KEY = 'sb_publishable_uiKSIGD9Ome5himN7OBWpA_TXmQK9iC';
const supabaseClient = (typeof supabase !== 'undefined' && typeof supabase.createClient === 'function')
  ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

let currentUser = null;
let cloudTimer = null;
let cloudPending = !!(state && state.pendingSync);
let cloudRetryTimer = null;
const CLOUD_OFFLINE_MSG = 'ℹ Ești offline. Modificările sunt salvate local și se vor sincroniza când revine internetul.';

const CLOUD_TS_KEY = 'pt-cloud-ts-v1';
let cloudPushInFlight = false;
let cloudPushQueued = false;
let lastPollAt = 0;

function readSavedCloudTs(uid) {
  try {
    const m = JSON.parse(localStorage.getItem(CLOUD_TS_KEY) || '{}');
    return (uid && m[uid]) || null;
  } catch (e) { return null; }
}
function saveCloudTs(uid, ts) {
  if (!uid || !ts) return;
  try {
    const m = JSON.parse(localStorage.getItem(CLOUD_TS_KEY) || '{}');
    m[uid] = ts;
    localStorage.setItem(CLOUD_TS_KEY, JSON.stringify(m));
  } catch (e) {}
}
function sameCloudTs(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  const pa = Date.parse(a), pb = Date.parse(b);
  return isFinite(pa) && isFinite(pb) && Math.abs(pa - pb) < 1500;
}
function syncVisualsAfterCloudPull() {
  try {
    if (state.theme && typeof applyTheme === 'function') applyTheme(state.theme);
    if (window.Professions && typeof Professions.applyVisuals === 'function') Professions.applyVisuals();
    window.dispatchEvent(new CustomEvent('pt-cloud-synced'));
  } catch (e) {}
}

// Compară conținutul real (fără metadatele locale pendingSync / _rev) ca să nu apară conflicte false.
function canonicalStateJson(obj) {
  if (!obj || typeof obj !== 'object') return '';
  const copy = Object.assign({}, obj);
  delete copy.pendingSync;
  delete copy._rev;
  delete copy.holidaysData;
  return JSON.stringify(copy, (key, value) => {
    if (key === 'holidaysUpdated') return undefined;
    if (key === 'carry' && value) return Object.fromEntries(Object.entries(value).filter(([,v]) => v && (v.manual || v.pinned || v.selected || v.choice)).sort(([a],[b])=>a.localeCompare(b)));
    if (value && typeof value === 'object' && !Array.isArray(value)) return Object.fromEntries(Object.keys(value).sort().map(k => [k,value[k]]));
    return value;
  });
}

function useLocalAccount(user){
  const next=PontajOffline.storageKey(user?.id);
  const old=STORAGE_KEY;
  if(cloudRealtimeChannel&&old!==next){
    supabaseClient?.removeChannel(cloudRealtimeChannel).catch(()=>{});
    cloudRealtimeChannel=null;
  }
  clearTimeout(cloudTimer);clearTimeout(cloudRetryTimer);cloudRetryTimer=null;
  clearInterval(cloudPollTimer);cloudPollTimer=null;
  pendingCloudRow=null;deferredConflict='';cloudPushQueued=false;lastPollAt=0;
  currentUser=user;
  if(next!==old){
    STORAGE_KEY=next;
    state=loadState();
    localCloudDirty=cloudPending=!!state.pendingSync;
    rememberStateSignature();
    ui.selectedPoss=ui.selectedFree=null;ui.paint=false;
    renderAll();syncVisualsAfterCloudPull();
  }
  lastCloudUpdatedAt=user?readSavedCloudTs(user.id):null;
  renderAccountButton();
  window.OperativeModule?.render();
}
async function connectAccount(user,manual=false){
  if(!user?.id||!user.email)return false;
  if(!manual&&(PontajOffline.blocked()||currentUser?._p||currentUser?._offline&&currentUser.id!==user.id))return false;
  const next=PontajOffline.storageKey(user.id);
  if(STORAGE_KEY===PontajOffline.storageKey()&&hasLocalRecords(state.calendars||[])&&!localStorage.getItem(next)){
    const before=STORAGE_KEY;
    const pick=await uiChoice('Pe dispozitiv există calendare fără cont. Vrei să le copiezi în '+user.email+'? Copia locală va rămâne disponibilă separat.',
      ['Deschide calendarele contului','Copiază și compară cu datele din cont']);
    if(before!==STORAGE_KEY)return false;
    if(pick===1){
      localStorage.setItem(next,JSON.stringify({...state,pendingSync:true}));
      const map=JSON.parse(localStorage.getItem(CLOUD_TS_KEY)||'{}');delete map[user.id];localStorage.setItem(CLOUD_TS_KEY,JSON.stringify(map));
    }
  }
  PontajOffline.remember(user);
  useLocalAccount(user);
  updateAccountExtras();
  window.OperativeAdmin?.refreshStatus(true);
  if(navigator.onLine===false){if(localCloudDirty)markCloudPending();}
  else await loadDataFromSupabase(user.id);
  return true;
}
let resumingAccount=false;
async function restoreOnlineAccount(){
  if(!supabaseClient||resumingAccount||currentUser?._p||PontajOffline.blocked()||navigator.onLine===false)return;
  resumingAccount=true;
  try{
    const {data,error}=await supabaseClient.auth.getSession();
    if(!error&&data.session?.user)await connectAccount(data.session.user);
    else if(currentUser?._offline)updateAccountExtras();
  }catch{/* Calendarul local rămâne deschis. */}
  finally{resumingAccount=false;}
}
async function checkSupabaseSession() {
  const remembered=PontajOffline.resume();
  if(remembered)useLocalAccount(remembered);
  if (!supabaseClient) return;
  restoreOnlineAccount();
  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && !resumingAccount && !currentUser?._p && (!currentUser||currentUser._offline)) {
      setTimeout(()=>restoreOnlineAccount(),0);
    } else if (event === 'SIGNED_OUT' && !currentUser?._offline && !currentUser?._p) {
      PontajOffline.signOut();
      useLocalAccount(null);
      updateAccountExtras(); hideAccountRecovery();
      setAccountStatus('Deconectat. Datele rămân salvate separat pe acest dispozitiv.');
    } else if (event === 'PASSWORD_RECOVERY') {
      showAccountRecovery();
    }
    if (event === 'TOKEN_REFRESHED' && currentUser && !currentUser._offline && session?.user?.id===currentUser.id) {
      renderAccountButton();
      updateAccountExtras();
      if (navigator.onLine !== false) {
        subscribeCloudChanges(currentUser.id);
        pollCloudState(currentUser.id, true);
      }
    }
  });
}

function hasLocalRecords(calendars) {
  return calendars.length > 1 || calendars.some(c =>
    [c.assignments, c.dayDetails, c.blankDays, c.monthNormOverrides].some(map => Object.keys(map || {}).length) ||
    Object.values(c.carry || {}).some(v => v && (v.manual || v.pinned || v.selected || v.choice))
  );
}

async function loadDataFromSupabase(userId, force) {
  if (!lastCloudUpdatedAt && hasLocalRecords(state.calendars || [])) localCloudDirty = true;
  if (!supabaseClient||currentUser?._offline||currentUser?.id!==userId) return false;
  if (navigator.onLine === false) { if (localCloudDirty) markCloudPending(); return false; }
  try {
    const { data, error } = await supabaseClient
      .from('user_data')
      .select('config_json, updated_at')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    if (!currentUser || currentUser.id !== userId) return false;
    if (data && data.config_json) {
      const localSnapshot = canonicalStateJson(state);
      const remoteSnapshot = canonicalStateJson(data.config_json);
      const remoteNewer = !lastCloudUpdatedAt || (Date.parse(data.updated_at || '') > Date.parse(lastCloudUpdatedAt || '') + 1000);
      if (!force && (localCloudDirty || cloudPending) && localSnapshot !== remoteSnapshot) {
        // Dacă cloud-ul NU a fost modificat de alt dispozitiv de la ultima noastră sincronizare, trimitem direct modificările locale!
        if (!remoteNewer && lastCloudUpdatedAt) {
          await pushToSupabase(false, true);
          subscribeCloudChanges(userId);
          return true;
        }
        if (cloudConflictPrompt || deferredConflict === conflictKey(data)) return false;
        cloudConflictPrompt = true;
        let pick;
        try { pick = await uiChoice(
          'Există două versiuni diferite (modificări offline pe acest dispozitiv față de Supabase). Alege explicit versiunea care trebuie păstrată.',
          ['Încarcă versiunea din Supabase (înlocuiește datele acestui dispozitiv)', 'Păstrează versiunea acestui dispozitiv (înlocuiește datele din Supabase)']
        ); } finally { cloudConflictPrompt = false; }
        if (!currentUser || currentUser.id !== userId) return false;
        if (pick === null || pick === undefined) {
          deferredConflict = conflictKey(data);
          setAccountStatus('Conflict nehotărât. Nu am înlocuit nicio versiune; datele locale au fost păstrate.', 'err');
          subscribeCloudChanges(userId);
          return false;
        }
        if (pick === 1) {
          localCloudDirty = true;
          lastCloudUpdatedAt = data.updated_at || lastCloudUpdatedAt;
          saveCloudTs(userId, lastCloudUpdatedAt);
          setAccountStatus('Ai ales versiunea locală. Se sincronizează în Supabase…');
          await pushToSupabase(true, true);
          subscribeCloudChanges(userId);
          return true;
        }
      }
      state = data.config_json;
      if (state.calendars) state.calendars.forEach(normalizeCalendar);
      if (!state.holidaysData || !state.holidaysData.days) state.holidaysData = defaultHolidayState();
      state.pendingSync = false;
      lastCloudUpdatedAt = data.updated_at || null;
      saveCloudTs(userId, lastCloudUpdatedAt);
      localCloudDirty = false;
      cloudPending = false;
      suppressCloudPush = true;
      try {
        const raw = JSON.stringify(state);
        localStorage.setItem(STORAGE_KEY, raw);
        liveStateSig = raw;
      } finally { suppressCloudPush = false; }
      renderAll();
      syncVisualsAfterCloudPull();
    } else {
      localCloudDirty = true;
      await pushToSupabase(false, true);
    }
    subscribeCloudChanges(userId);
    return true;
  } catch (e) {
    if (navigator.onLine === false && localCloudDirty) markCloudPending();
    else setAccountStatus('⚠ Nu am putut citi datele din cloud. Datele locale au fost păstrate.', 'err');
    return false;
  }
}

async function applyIncomingCloudRow(row, forceApply) {
  if (!row || !row.config_json) return false;
  const incomingAt = row.updated_at || null;
  const sameContent = canonicalStateJson(row.config_json) === canonicalStateJson(state);
  const incomingRev = Number(row.config_json._rev) || 0;
  const localRev = Number(state._rev) || 0;
  if (!forceApply && sameContent) {
    if (incomingAt) {
      lastCloudUpdatedAt = incomingAt;
      if (currentUser) saveCloudTs(currentUser.id, incomingAt);
    }
    localCloudDirty = false;
    clearCloudPending();
    return false;
  }
  if (!forceApply && incomingAt && lastCloudUpdatedAt && sameCloudTs(incomingAt, lastCloudUpdatedAt) && incomingRev <= localRev) return false;
  // Ignorăm rânduri mai vechi decât ultima versiune sincronizată deja pe acest dispozitiv
  if (!forceApply && incomingAt && lastCloudUpdatedAt && (Date.parse(incomingAt) + 1500 < Date.parse(lastCloudUpdatedAt))) return false;
  if ((localCloudDirty || cloudPending) && !forceApply) {
    if (deferredConflict === conflictKey(row)) return false;
    pendingCloudRow = row;
    setAccountStatus('⚠ Alt dispozitiv a modificat datele. Alege explicit versiunea care trebuie păstrată.', 'err');
    if (!cloudConflictPrompt) {
      cloudConflictPrompt = true;
      const promptKey = conflictKey(row);
      Promise.resolve(uiChoice(
        'Un alt dispozitiv a modificat datele. Alege explicit ce versiune păstrezi; cealaltă va fi înlocuită.',
        ['Încarcă versiunea din Supabase (înlocuiește datele locale)', 'Păstrează versiunea acestui dispozitiv (înlocuiește datele din Supabase)']
      )).then(async pick => {
        cloudConflictPrompt = false;
        const pending = pendingCloudRow; pendingCloudRow = null;
        if (!pending || conflictKey(pending) !== promptKey) return;
        if (pick === 0) await applyIncomingCloudRow(pending, true);
        else if (pick === 1) {
          localCloudDirty = true;
          lastCloudUpdatedAt = pending.updated_at || lastCloudUpdatedAt;
          if (currentUser) saveCloudTs(currentUser.id, lastCloudUpdatedAt);
          await pushToSupabase(true, true);
        } else {
          deferredConflict = promptKey;
          setAccountStatus('Conflict nehotărât. Nu am înlocuit nicio versiune; datele locale au fost păstrate.', 'err');
        }
      }).catch(() => { cloudConflictPrompt = false; });
    }
    return false;
  }
  state = row.config_json;
  localCloudDirty = false;
  cloudPending = false;
  state.pendingSync = false;
  if (state.calendars) state.calendars.forEach(normalizeCalendar);
  if (!state.holidaysData || !state.holidaysData.days) state.holidaysData = defaultHolidayState();
  lastCloudUpdatedAt = incomingAt;
  if (currentUser) saveCloudTs(currentUser.id, incomingAt);
  suppressCloudPush = true;
  try {
    const raw = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, raw);
    liveStateSig = raw;
  } finally { suppressCloudPush = false; }
  renderAll();
  syncVisualsAfterCloudPull();
  setAccountStatus('✓ Date actualizate automat de pe alt dispozitiv.', 'ok');
  return true;
}

async function pollCloudState(userId, forceNow) {
  if (!supabaseClient || currentUser?._offline || !userId || navigator.onLine === false || (document.hidden && !forceNow)) return;
  const now = Date.now();
  if (!forceNow && now - lastPollAt < 1500) return;
  lastPollAt = now;
  try {
    const { data, error } = await supabaseClient.from('user_data')
      .select('config_json, updated_at').eq('user_id', userId).maybeSingle();
    if (!error && data && currentUser && currentUser.id === userId) {
      await applyIncomingCloudRow(data);
    }
  } catch (e) { /* polling-ul este fallback pentru Realtime */ }
}

function subscribeCloudChanges(userId) {
  if (!supabaseClient || !userId) return;
  if (cloudRealtimeChannel) {
    try { supabaseClient.removeChannel(cloudRealtimeChannel); } catch (e) {}
    cloudRealtimeChannel = null;
  }
  if (typeof supabaseClient.channel === 'function') {
    cloudRealtimeChannel = supabaseClient.channel('user-data-' + userId + '-' + Date.now())
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'user_data', filter: 'user_id=eq.' + userId
      }, payload => {
        const row = payload && payload.new;
        if (row && row.user_id === userId && currentUser && currentUser.id === userId) applyIncomingCloudRow(row);
      })
      .subscribe();
  }
  clearInterval(cloudPollTimer);
  cloudPollTimer = setInterval(() => pollCloudState(userId), 12000);
}

function ensureCloudAliveAndSync() {
  if (!supabaseClient || !currentUser || currentUser._offline || currentUser._p || navigator.onLine === false) return;
  // Pe telefoane (iOS/Android PWA), WebSocket-ul Realtime adoarme în fundal: îl reconectăm dacă a căzut.
  const chState = cloudRealtimeChannel && cloudRealtimeChannel.state;
  if (!cloudRealtimeChannel || (chState && chState !== 'joined' && chState !== 'joining')) {
    subscribeCloudChanges(currentUser.id);
  }
  if (localCloudDirty || cloudPending) {
    pushToSupabase(false);
  } else {
    pollCloudState(currentUser.id, true);
  }
}

function scheduleCloudRetry() {
  if (cloudRetryTimer || navigator.onLine !== false) return;
  cloudRetryTimer = setTimeout(() => {
    cloudRetryTimer = null;
    if (localCloudDirty || cloudPending) pushToSupabase(false);
  }, 20000);
}
function setCloudPending(pending) {
  cloudPending = !!pending;
  state.pendingSync = cloudPending;
  try {
    const raw = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, raw);
    liveStateSig = raw;
  } catch (e) {}
}
function markCloudPending() {
  if (!cloudPending) setCloudPending(true);
  setAccountStatus(CLOUD_OFFLINE_MSG);
}
function clearCloudPending() {
  if (cloudPending || state.pendingSync) setCloudPending(false);
}

// Scriere sigură în cloud: verifică înainte dacă alt dispozitiv a actualizat rândul în timp ce eram offline,
// ca să nu suprascrie silențios modificări mai noi.
async function pushToSupabase(announce, forceOverwrite) {
  if (!supabaseClient || !currentUser || currentUser._offline || currentUser._p) return false;
  if (navigator.onLine === false) { markCloudPending(); return false; }
  if (cloudPushInFlight) { cloudPushQueued = true; return false; }
  const userId = currentUser.id;
  cloudPushInFlight = true;
  try {
    if (!forceOverwrite && !lastCloudUpdatedAt) {
      const existing = await supabaseClient.from("user_data").select("config_json, updated_at").eq("user_id", currentUser.id).maybeSingle();
      if (currentUser?.id !== userId) return false;
      if (existing.error) throw existing.error;
      if (existing.data) return applyIncomingCloudRow(existing.data, false);
    }
    if (!forceOverwrite && lastCloudUpdatedAt) {
      const check = await supabaseClient.from('user_data')
        .select('config_json, updated_at').eq('user_id', currentUser.id).maybeSingle();
      if (currentUser?.id !== userId) return false;
      if (check.error) throw check.error;
      if (check.data && check.data.updated_at && !sameCloudTs(check.data.updated_at, lastCloudUpdatedAt) &&
          Date.parse(check.data.updated_at) > Date.parse(lastCloudUpdatedAt) + 1500 &&
          canonicalStateJson(check.data.config_json) !== canonicalStateJson(state)) {
        await applyIncomingCloudRow(check.data, false);
        return false;
      }
    }
    const snapshot = JSON.parse(JSON.stringify(state));
    snapshot.pendingSync = false;
    const snapshotCanonical = canonicalStateJson(snapshot);
    const updatedAt = new Date().toISOString();
    const { data, error } = await supabaseClient.from('user_data').upsert({
      user_id: currentUser.id,
      config_json: snapshot,
      updated_at: updatedAt
    }, { onConflict: 'user_id' }).select('updated_at').maybeSingle();
    if (currentUser?.id !== userId) return false;
    if (error) throw error;
    lastCloudUpdatedAt = (data && data.updated_at) || updatedAt;
    saveCloudTs(currentUser.id, lastCloudUpdatedAt);
    if (canonicalStateJson(state) === snapshotCanonical) {
      localCloudDirty = false;
      clearCloudPending();
    } else {
      localCloudDirty = true;
      scheduleCloudPush();
    }
    clearTimeout(cloudRetryTimer); cloudRetryTimer = null;
    if (announce) setAccountStatus(`✓ Sincronizat cu Supabase la ${new Date().toLocaleTimeString('ro-RO')}.`, 'ok');
    return true;
  } catch (e) {
    if (currentUser?.id === userId) markCloudPending();
    return false;
  } finally {
    cloudPushInFlight = false;
    if (cloudPushQueued) {
      cloudPushQueued = false;
      if (localCloudDirty || cloudPending) scheduleCloudPush();
    }
  }
}
function scheduleCloudPush() {
  if (!supabaseClient || !currentUser || currentUser._offline || currentUser._p) return;
  if (navigator.onLine === false) { markCloudPending(); scheduleCloudRetry(); return; }
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(() => { pushToSupabase(false); }, 450);
}
// Când revine internetul sau utilizatorul revine în aplicație (PC ↔ telefon): sincronizează imediat și reconectează Realtime!
window.addEventListener('online', () => {
  if(!currentUser||currentUser._offline){restoreOnlineAccount();return;}
  if (!supabaseClient || !currentUser || currentUser._offline || currentUser._p) return;
  clearTimeout(cloudTimer);
  ensureCloudAliveAndSync();
});
window.addEventListener('offline', () => {
  if (currentUser && (localCloudDirty || cloudPending)) { markCloudPending(); scheduleCloudRetry(); }
});
document.addEventListener('visibilitychange', () => {
  if (!supabaseClient || !currentUser || currentUser._offline || currentUser._p) return;
  if (document.visibilityState === 'hidden') {
    if (localCloudDirty || cloudPending) {
      clearTimeout(cloudTimer);
      pushToSupabase(false);
    }
  } else if (document.visibilityState === 'visible') {
    ensureCloudAliveAndSync();
  }
});
window.addEventListener('focus', () => { ensureCloudAliveAndSync(); });
window.addEventListener('pageshow', (e) => { if (e && e.persisted) ensureCloudAliveAndSync(); });
window.addEventListener('pagehide', () => {
  if (supabaseClient && currentUser && !currentUser._p && (localCloudDirty || cloudPending)) {
    clearTimeout(cloudTimer);
    pushToSupabase(false);
  }
});

function setAccountStatus(text, kind) {
  const el = document.getElementById('account-status');
  if (!el) return;
  el.className = 'account-status' + (kind ? ' ' + kind : '');
  el.innerHTML = `<span class="cloud-dot${kind === 'ok' ? ' on' : ''}"></span>${escapeHtml(text)}`;
}
async function doAccountLogout() {
  const localOnly=currentUser?._offline;
  PontajOffline.signOut();
  useLocalAccount(null);
  if(supabaseClient && (!localOnly||navigator.onLine!==false)){
    try{await supabaseClient.auth.signOut({scope:'local'});}catch{}
  }
  renderAccountButton();
  updateAccountExtras();
  hideAccountRecovery();
  setAccountStatus('✓ Deconectat. Datele rămân salvate pe acest dispozitiv.', 'ok');
}
function updateAccountExtras() {}
function showAccountRecovery() {}
function hideAccountRecovery() {}
async function doAccountSync() {
  deferredConflict = "";
  if (!currentUser) { uiAlert('Conectează-te mai întâi.'); return; }
  if (navigator.onLine === false) { markCloudPending(); return; }
  setAccountStatus('↻ Se sincronizează cu Supabase…');
  if (localCloudDirty || cloudPending) {
    await pushToSupabase(true);
  } else {
    await loadDataFromSupabase(currentUser.id);
    if (!cloudPending) setAccountStatus(`✓ Sincronizat cu Supabase la ${new Date().toLocaleTimeString('ro-RO')}.`, 'ok');
  }
}
function renderAccountButton() {
  const b = document.getElementById('account-btn');
  if (!b) return;
  if (currentUser) {
    b.querySelector('.lbl').textContent = currentUser.email.split('@')[0];
    b.classList.add('logged-in');
  } else {
    b.querySelector('.lbl').textContent = 'Cont';
    b.classList.remove('logged-in');
  }
}
function openAccountModal() {}
function closeAccountModal() {}
function openImportModal() {
  document.getElementById('import-status').textContent = 'Alege un fișier sau lipește textul JSON, apoi apasă „Importă”.';
  document.getElementById('import-modal').style.display = 'flex';
}
function closeImportModal() { document.getElementById('import-modal').style.display = 'none'; }
function downloadJson(name, obj) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type:'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function exportBackup() {
  downloadJson('pontaj-ture-backup-' + new Date().toISOString().slice(0,10) + '.json', state);
  const s = document.getElementById('import-status');
  if (s) s.textContent = '✓ Fișierul de backup a fost descărcat.';
}
async function prepareCalendarImport(data, merge) {
  const full = Array.isArray(data?.calendars);
  const incoming = full ? data.calendars : [data];
  const object = x => x && typeof x === 'object' && !Array.isArray(x);
  const ids = new Set();
  if (!incoming.length) throw Error('Calendar lipsă');
  for (const c of incoming) {
    if (!object(c) || typeof c.id !== 'string' || !c.id || ids.has(c.id) ||
        typeof c.name !== 'string' || !c.name.trim() || !object(c.assignments) ||
        !Number.isInteger(c.month) || c.month < 0 || c.month > 11 || !Number.isInteger(c.year) ||
        !Array.isArray(c.types) || !c.types.every(t => object(t) && typeof t.id === 'string') ||
        !Object.values(c.assignments).every(v => typeof v === 'string' ||
          (Array.isArray(v) && v.every(id => typeof id === 'string')))) throw Error('Calendar invalid');
    ids.add(c.id);
    normalizeCalendar(c);
  }
  const old = state;
  const before = JSON.stringify(old);
  const replaceAll = full && !merge;
  const calendars = replaceAll ? [] : old.calendars.slice();
  const matches = calendars.filter(c => ids.has(c.id));
  let action = 1;
  if (replaceAll) {
    if (await uiChoice('Înlocuiești toate cele '+old.calendars.length+' calendare locale cu cele din backup?', ['Anulează','Înlocuiește tot']) !== 1) return;
  } else if (matches.length) {
    action = await uiChoice('Calendare deja existente ('+matches.length+') · '+matches.map(c=>c.name).join(', '),
      ['Importă separat ca duplicat','Înlocuiește doar calendarele comune','Păstrează versiunile locale','Anulează']);
    if (![0,1,2].includes(action)) return;
  }
  if (old !== state || before !== JSON.stringify(state)) throw Error('Conflict');
  let activeId = full ? data.activeId : data.id;
  let count = 0;
  for (const c of incoming) {
    const i = calendars.findIndex(x=>x.id === c.id);
    if (i >= 0 && action === 2) continue;
    if (i >= 0 && action === 0) {
      const id = makeCalendar().id;
      if (activeId === c.id) activeId = id;
      c.id = id;
      c.name += ' (import)';
    }
    if (i >= 0 && action === 1) calendars[i] = c;
    else calendars.push(c);
    count++;
  }
  if (!calendars.some(c=>c.id === activeId)) activeId = replaceAll ? calendars[0].id : old.activeId;
  const next = {...old, calendars, activeId};
  if (replaceAll && typeof data.theme === 'string') next.theme = data.theme;
  if (replaceAll && object(data.holidaysData?.days) && Array.isArray(data.holidaysData.ranges || [])) next.holidaysData = data.holidaysData;
  return {next, count};
}
async function importData() {
  const status = document.getElementById('import-status');
  try {
    const file = document.getElementById('import-file')?.files?.[0];
    const text = file ? await file.text() : document.getElementById('import-text').value.trim();
    if (!text) { status.textContent = '⚠ Alege un fișier sau lipește conținutul JSON.'; return; }
    const data = await readSyncCode(text, '');
    const holidays = data?.days && !Array.isArray(data.days) && typeof data.days === 'object' && (data.source || data.ranges);
    const plan = holidays ? {next:{...state,holidaysData:data},count:1} :
      await prepareCalendarImport(data, document.getElementById('import-merge').checked);
    if (!plan || !plan.count) { status.textContent = 'Nicio modificare. Calendarele locale au fost păstrate.'; return; }
    const prev = state, dirty = localCloudDirty;
    stagingImport = true;
    state = plan.next;
    try {
      if (prev.holidaysData !== state.holidaysData) applyHolidayData(state.holidaysData,true);
      renderAll();
      state._rev = (Number(prev._rev)||0)+1;
      state.pendingSync = true;
      storeLocalState(JSON.stringify(state));
      localCloudDirty = true;
    } catch (error) {
      state = prev;
      localCloudDirty = dirty;
      applyHolidayData(prev.holidaysData,true);
      renderAll();
      throw error;
    } finally { stagingImport = false; }
    applyTheme(state.theme);
    scheduleCloudPush();
    renderAccountButton();
    status.textContent = holidays ? '✓ Zile libere importate.' : '✓ Calendare importate pe dispozitiv · '+plan.count;
  } catch (e) {
    status.textContent = e.name === 'QuotaExceededError' ? '⚠ Spațiu insuficient pentru import.' :
      e.message === 'Conflict' ? 'Datele locale s-au schimbat. Reia importul.' : '⚠ Verifică formatul backupului JSON și datele din fișier.';
  }
}
function bindAccountEvents() {
  const on = (id, evt, fn) => { const el = document.getElementById(id); if (el) el[evt] = fn; };
  on('account-btn','onclick',openAccountModal);
  on('import-do','onclick',importData);
  on('import-export','onclick',exportBackup);
  renderAccountButton();
}

/* =========================================================
   Salariu pe ture — „Setează plata pe tură ca să vezi salariul”
   ========================================================= */
function computeSalary() {
  const c = cal();
  const r = { tureLucrate:0, tureNormale:0, duble:0, oreSupl:0, zileLucrate:0,
              orePontate:0, sdsl:0, norma:0, concedii:0, salariu:null };
  const baseDay = Number(c.dayHours) || 14;
  const days = daysInMonth(c.year, c.month);
  for (let d = 1; d <= days; d++) {
    const k = key(c.year, c.month, d);
    const all = (c.assignments[k] || []).map(id => typeById(c, id)).filter(Boolean);
    if (all.some(t => isLeaveType(t))) r.concedii++;
    const hours = effectiveDayHours(c, c.year, c.month, d);
    if (hours <= 0) continue;
    r.tureLucrate += 1;
    r.orePontate = Math.round((r.orePontate + hours) * 100) / 100;
    r.zileLucrate++;
    if (hours > baseDay) { r.duble++; r.oreSupl = Math.round((r.oreSupl + hours - baseDay) * 100) / 100; }
    else r.tureNormale++;
  }
  r.sdsl = computeSDSL(c, c.year, c.month);
  r.norma = effectiveNorma(c, c.year, c.month);
  if (c.payPerShift != null && c.payPerShift !== '') {
    const pay = Number(c.payPerShift) || 0, mult = Number(c.doubleMultiplier) || 2;
    r.salariu = Math.round((r.tureNormale * pay + r.duble * pay * mult) * 100) / 100;
  }
  return r;
}
function renderSalary() {
  const r = computeSalary(), c = cal();
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
  set('sal-ture-lucrate', r.tureLucrate);
  set('sal-ture-normale', r.tureNormale);
  set('sal-duble', r.duble);
  set('sal-ore-supl', fmtHours(r.oreSupl));
  set('sal-zile-lucrate', r.zileLucrate);
  set('sal-ore-pontate', fmtHours(r.orePontate));
  set('sal-sdsl', fmtHours(r.sdsl));
  set('sal-norma', fmtHours(r.norma));
  set('sal-concedii', r.concedii);
  const summary = document.getElementById('sal-rezumat-text');
  if (summary) {
    const diff = Math.round((r.orePontate - r.norma) * 100) / 100;
    summary.textContent = `Rezumat ${MONTHS_RO[c.month]} ${c.year}: ${r.tureLucrate} ture lucrate în ${r.zileLucrate} zile, ` +
      `${fmtHours(r.orePontate)}h pontate din norma de ${fmtHours(r.norma)}h ` +
      `(${diff >= 0 ? '+' : ''}${fmtHours(diff)}h), ${fmtHours(r.sdsl)}h SDSL, ` +
      `${fmtHours(r.oreSupl)}h suplimentare, ${r.concedii} zile de concediu.`;
  }
  const missing = r.salariu == null;
  const box = document.getElementById('sal-total-box'), mb = document.getElementById('sal-total-missing');
  if (box) box.style.display = missing ? 'none' : 'flex';
  if (mb) mb.style.display = missing ? 'flex' : 'none';
  set('sal-total', missing ? '—' : Number(r.salariu).toLocaleString('ro-RO'));
  const pay = document.getElementById('pay-per-shift');
  if (pay && document.activeElement !== pay) pay.value = c.payPerShift == null ? '' : c.payPerShift;
  const dm = document.getElementById('double-multiplier');
  if (dm && document.activeElement !== dm) dm.value = c.doubleMultiplier || 2;
  const gt = document.getElementById('game-invites-toggle');
  if (gt) gt.checked = c.gameInvites !== false;
}
function toggleSalaryPanel(name) {
  const panel = document.getElementById('sal-panel-' + name);
  if (!panel) return;
  const open = panel.style.display === 'none';
  panel.style.display = open ? (name === 'detalii' ? 'grid' : 'block') : 'none';
  const btn = document.getElementById('btn-sal-' + name);
  if (btn) {
    btn.textContent = (name === 'detalii' ? 'Detalii' : 'Setări plată') + (open ? ' ▾' : ' ▶');
    btn.classList.toggle('active-mode', open);
  }
}

/* =========================================================
   Export calendar (.ics) — „📅 Exportă în calendar ▾”
   ========================================================= */
function timeToMinutes(s) {
  const p = String(s || '0:0').split(':').map(Number);
  return (p[0] || 0) * 60 + (p[1] || 0);
}
function addMinutes(date, min) { return new Date(date.getTime() + min * 60000); }
function icsDateNum(d) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
}
function icsDateTime(d) {
  const p = n => String(n).padStart(2, '0');
  return `${icsDateNum(d)}T${p(d.getHours())}${p(d.getMinutes())}00`;
}
function icsEscape(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}
function foldLine(line) {
  if (line.length <= 75) return line;
  let res = line.slice(0, 75), rest = line.slice(75);
  while (rest.length) { res += '\r\n ' + rest.slice(0, 74); rest = rest.slice(74); }
  return res;
}
function buildIcsEvents() {
  const c = cal();
  const months = Number(document.getElementById('ics-range').value) || 1;
  const dayStart = document.getElementById('ics-day-start').value || '07:00';
  const nightStart = document.getElementById('ics-night-start').value || '19:00';
  const alarmDay = document.getElementById('ics-alarm-day').value || '05:30';
  const alarmNight = document.getElementById('ics-alarm-night').value || '17:30';
  const alarm2 = document.getElementById('ics-alarm2').checked;
  const alarm2min = Number(document.getElementById('ics-alarm2-min').value) || 30;
  const includeLeave = document.getElementById('ics-include-leave').checked;
  const events = [];
  for (let mi = 0; mi < months; mi++) {
    let y = c.year, m = c.month + mi;
    if (m > 11) { m -= 12; y++; }
    const dim = daysInMonth(y, m);
    for (let d = 1; d <= dim; d++) {
      const k = key(y, m, d);
      const ids = c.assignments[k] || [];
      const det = (c.dayDetails || {})[k];
      const types = ids.map(id=>typeById(c,id)).filter(Boolean);
      const leave = types.filter(isLeaveType);
      const work = types.filter(t=>roleEffectOf(t)==='work').pop();
      if (work && !leave.length && !types.some(isFreeMarker)) {
        // Un eveniment reprezintă tura întreagă, inclusiv partea din luna următoare.
        const manual = hasManualHours(c,y,m,d);
        const minutes = manual ? Number(det.hoursOverride)*60 :
          Object.values(shiftMinutesByDate(work,y,m,d)).reduce((sum,v)=>sum+v,0);
        if (!(minutes>0)) continue;
        const clock = work.clock;
        const night = work.id==='N' || String(work.code).toUpperCase()==='N' || work.cls==='noapte';
        const startClock = !work.builtin && clock?.start ? clock.start : night ? nightStart : dayStart;
        const parts = [{start:startClock,minutes}];
        if (!manual && clock?.split && clock.start2 && clock.end2 && clock.start && clock.end) {
          parts[0]={start:clock.start,minutes:MECHANICS.partMinutes(clock.start,clock.end)};
          parts.push({start:clock.start2,minutes:MECHANICS.partMinutes(clock.start2,clock.end2)});
        }
        for(const part of parts){
          if(!(part.minutes>0)) continue;
          const startMin=timeToMinutes(part.start);
          const start=new Date(y,m,d,0,startMin);
          const end=new Date(y,m,d,0,startMin+Math.round(part.minutes));
          const trigger=(startMin-timeToMinutes(night ? alarmNight : alarmDay)+1440)%1440;
          const alarms=['TRIGGER:-PT'+trigger+'M'];
          if(alarm2)alarms.push('TRIGGER:-PT'+(trigger+alarm2min)+'M');
          events.push({start,end,allDay:false,summary:(work.code||work.name)+' tură',alarms});
        }
      }
      if (includeLeave && leave.length) {
        const start = new Date(y, m, d), end = new Date(y, m, d + 1);
        events.push({ start, end, allDay:true, summary: leave.map(t => t.code).join('+') + ' concediu', alarms:[] });
      }
    }
  }
  return events;
}
function buildIcs(events) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pontaj Ture//RO', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  const stamp = new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  events.forEach((ev, i) => {
    lines.push('BEGIN:VEVENT', 'UID:t' + Date.now() + '-' + i + '@pontaj-ture', 'DTSTAMP:' + stamp);
    if (ev.allDay) lines.push('DTSTART;VALUE=DATE:' + icsDateNum(ev.start), 'DTEND;VALUE=DATE:' + icsDateNum(ev.end));
    else lines.push('DTSTART:' + icsDateTime(ev.start), 'DTEND:' + icsDateTime(ev.end));
    lines.push('SUMMARY:' + icsEscape(ev.summary));
    ev.alarms.forEach(a => lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEscape(ev.summary), a, 'END:VALARM'));
    lines.push('END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}
function exportIcs() {
  const events = buildIcsEvents();
  const status = document.getElementById('ics-status');
  if (!events.length) { if (status) status.textContent = 'Nu există ture în perioada aleasă. Generează mai întâi programul.'; return; }
  try {
    const blob = new Blob([buildIcs(events)], { type:'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'ture-calendar.ics'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (status) status.textContent = `✓ ${events.length} evenimente exportate. Importă fișierul în calendarul tău.`;
  } catch (e) {
    if (status) status.textContent = 'Nu am putut crea fișierul. Încearcă din nou.';
  }
}
function toggleIcsPanel() {
  const panel = document.getElementById('ics-panel');
  if (!panel) return;
  const open = panel.style.display === 'none';
  panel.style.display = open ? 'block' : 'none';
  const btn = document.getElementById('btn-ics-toggle');
  if (btn) { btn.textContent = '📅 Exportă în calendar' + (open ? ' ▾' : ' ▶'); btn.classList.toggle('active-mode', open); }
}

/* =========================================================
   Print / PDF / instalare / distribuire / mini-joc
   ========================================================= */
function doPrint() { exportPdf(); }
function exportPdf() {
  const root = document.documentElement;
  const old = root.getAttribute('data-theme');
  root.setAttribute('data-theme', 'light');
  document.body.classList.add('printing-pdf');
  setTimeout(() => {
    try { window.print(); } finally { setTimeout(() => { root.setAttribute('data-theme', old || 'light'); document.body.classList.remove('printing-pdf'); }, 400); }
  }, 80);
}

let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferredPrompt = e;
  const b = document.getElementById('pwa-native-btn');
  if (b) b.style.display = 'block';
});
function openPwaModal() {
  const m = document.getElementById('pwa-modal');
  if (!m) return;
  m.style.display = 'flex';
  const ua = navigator.userAgent || '';
  const ios = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
  const android = /Android/.test(ua);
  const show = (id, on) => { const el = document.getElementById(id); if (el) el.style.display = on ? 'block' : 'none'; };
  show('pwa-ios', ios); show('pwa-android', !ios && android); show('pwa-desktop', !ios && !android);
  const b = document.getElementById('pwa-native-btn');
  if (b && !deferredPrompt) b.style.display = 'none';
}
function closePwaModal() { const m = document.getElementById('pwa-modal'); if (m) m.style.display = 'none'; }
function triggerNativeInstall() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  deferredPrompt.userChoice.then(() => { deferredPrompt = null; closePwaModal(); });
}

/* =========================================================
   Notificări pentru programul de ture
   - setări per calendar (în c.notify)
   - verifică turele din următoarele zile și anunță cu „lead” minute înainte
   - funcționează în pagină, în PWA (showNotification) și pe iPhone după
     adăugarea pe ecranul de start (iOS 16.4+)
   ========================================================= */
const NOTIFY_FIRED_KEY = 'ore-ture-notified-v1';
const RO_DAYS_SHORT = ['Dum','Lun','Mar','Mie','Joi','Vin','Sâm'];
const RO_MONTHS_SHORT = ['ian','feb','mar','apr','mai','iun','iul','aug','sep','oct','nov','dec'];

function notifyPermission() {
  return (typeof Notification !== 'undefined') ? Notification.permission : 'unsupported';
}
function notifyTypesFor(c) {
  const picked = (c.notify && c.notify.types) || [];
  const all = (c.types || []).filter(t => !isBlankShift(t) && (Number(t.hours) || 0) > 0);
  const chosen = picked.length ? all.filter(t => picked.indexOf(t.id) !== -1) : all;
  return chosen.length ? chosen : all;
}
function notifyStartMinutes(t) {
  const s = t && t.clock && t.clock.start;
  if (s && /^\d{1,2}:\d{2}$/.test(s)) return timeToMinutes(s);
  const fallback = { zi:7*60, noapte:20*60, preg:6*60, cont:8*60, psih:9*60, co:8*60, cm:8*60, cos:8*60 };
  return fallback[t && t.cls] || 8*60;
}
function upcomingShifts(c, maxDays) {
  const days = Math.min(14, Math.max(1, Number(maxDays) || 3));
  const types = notifyTypesFor(c);
  const out = [];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  for (let i = 0; i < days; i++) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const ids = (c.assignments || {})[key(date.getFullYear(), date.getMonth(), date.getDate())] || [];
    ids.forEach(id => {
      const t = typeById(c, id);
      if (!t || types.indexOf(t) === -1) return;
      const sm = notifyStartMinutes(t);
      const at = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0);
      at.setMinutes(sm);
      out.push({ date, at, type:t, id:t.id, code:t.code || t.id, name:t.name,
        hours:Number(t.hours) || 0, start:t.clock && t.clock.start || '' });
    });
  }
  out.sort((a, b) => a.at - b.at);
  return out;
}
function notifyDayLabel(date) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.round((date - today) / 86400000);
  if (diff === 0) return 'azi';
  if (diff === 1) return 'mâine';
  return RO_DAYS_SHORT[date.getDay()] + ' ' + date.getDate() + ' ' + RO_MONTHS_SHORT[date.getMonth()];
}
function getFiredMap() {
  try { return JSON.parse(localStorage.getItem(NOTIFY_FIRED_KEY) || '{}'); } catch (e) { return {}; }
}
function fireNotification(title, options) {
  const opts = Object.assign({ icon:'icon-192.png', badge:'icon-192.png', tag:'ore-ture-shift' }, options || {});
  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type:'notify', title, options:opts });
      return true;
    }
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && !opts.inPage) {
      new Notification(title, opts);
      return true;
    }
  } catch (e) { /* fallback la banner-ul din pagină */ }
  showInPageToast(title + (opts.body ? ' — ' + opts.body : ''));
  return false;
}
function showInPageToast(text) {
  let box = document.getElementById('notify-toast');
  if (!box) {
    box = document.createElement('div');
    box.id = 'notify-toast';
    box.className = 'notify-toast';
    document.body.appendChild(box);
  }
  box.textContent = text;
  box.classList.add('show');
  clearTimeout(box._timer);
  box._timer = setTimeout(() => box.classList.remove('show'), 9000);
}
function checkDueNotifications() {
  const c = cal();
  if (!c || !c.notify || !c.notify.enabled || notifyPermission() !== 'granted') return;
  const lead = c.notify.lead * 60000;
  const now = Date.now();
  const fired = getFiredMap();
  let changed = false;
  upcomingShifts(c, 2).forEach(s => {
    const delta = s.at.getTime() - now;
    if (delta > lead || delta < -20 * 60000) return;
    const stamp = c.id + '|' + key(s.date.getFullYear(), s.date.getMonth(), s.date.getDate()) + '|' + s.id;
    if (fired[stamp]) return;
    fired[stamp] = Date.now(); changed = true;
    const body = s.code + ' · ' + s.name + ' · ' + (s.hours ? s.hours + 'h' : '') +
      (s.start ? ' · începe la ' + s.start : '') + ' · ' + notifyDayLabel(s.date);
    const options = { body, tag:'ore-ture-' + stamp, requireInteraction:false,
      silent:c.notify.sound === false, inPage:false };
    fireNotification('🔔 Tura de ' + notifyDayLabel(s.date) + ' începe în curând', options);
  });
  if (changed) { try { localStorage.setItem(NOTIFY_FIRED_KEY, JSON.stringify(fired)); } catch (e) {} }
}
function renderNotifyPanel() {
  const c = cal();
  const btn = document.getElementById('notify-btn');
  if (btn) { btn.classList.toggle('on', !!(c && c.notify && c.notify.enabled)); }
  const status = document.getElementById('notify-status');
  const perm = notifyPermission();
  if (status) {
    const on = c && c.notify && c.notify.enabled;
    status.className = 'notify-status ' + (perm === 'granted' && on ? 'ok' : (perm === 'denied' ? 'warn' : ''));
    status.textContent = perm === 'unsupported'
      ? 'Acest browser nu acceptă notificări desktop. Poți folosi în schimb exportul în calendar (.ics) cu alarme.'
      : perm === 'denied'
        ? 'Notificările sunt blocate în browser. Deschide setările site-ului din bara adresei și permete-le.'
        : perm === 'granted'
          ? (on ? '✓ Notificări active. Vei fi anunțat înainte de fiecare tură din calendar.' :
            'Permisiune acordată, dar notificările sunt oprite. Bifează „Activează”.')
          : 'Apasă „Permite notificările”, apoi activează opțiunea de mai sus.';
  }
  const enabled = document.getElementById('notify-enabled');
  if (enabled) enabled.checked = !!(c && c.notify && c.notify.enabled);
  const lead = document.getElementById('notify-lead'); if (lead) lead.value = c.notify.lead;
  const days = document.getElementById('notify-days'); if (days) days.value = c.notify.days;
  const sound = document.getElementById('notify-sound'); if (sound) sound.checked = c.notify.sound !== false;
  const today = document.getElementById('notify-today'); if (today) today.checked = c.notify.todaySummary !== false;
  const box = document.getElementById('notify-types');
  if (box) {
    const chosen = c.notify.types || [];
    const all = (c.types || []).filter(t => !isBlankShift(t) && (Number(t.hours) || 0) > 0);
    box.innerHTML = all.map(t =>
      `<label><input type="checkbox" data-ntype="${escapeHtml(t.id)}" ${chosen.indexOf(t.id) !== -1 ? 'checked' : ''}/> ` +
      `<span class="upcoming-code">${escapeHtml(t.code || t.id)}</span> ${escapeHtml(t.name)}</label>`).join('');
    box.querySelectorAll('[data-ntype]').forEach(el => el.onchange = () => {
      const id = el.dataset.ntype, arr = cal().notify.types;
      cal().notify.types = el.checked ? arr.concat([id].filter(x => arr.indexOf(x) === -1)) : arr.filter(x => x !== id);
      saveState(); renderNotifyPanel();
    });
  }
  const up = document.getElementById('notify-upcoming');
  if (up) {
    const shifts = upcomingShifts(c, c.notify.days);
    up.innerHTML = shifts.length ? shifts.map(s =>
      `<div class="upcoming-row"><span class="upcoming-day">${notifyDayLabel(s.date)}</span>` +
      `<span class="upcoming-code">${escapeHtml(s.code)}</span>` +
      `<span class="upcoming-time">${s.start ? escapeHtml(s.start) : (s.hours ? s.hours + 'h' : '')}</span>` +
      `<span class="upcoming-name">${escapeHtml(s.name)}</span></div>`).join('')
      : '<div class="upcoming-row">Nu există ture în următoarele zile. Generează programul sau aplică ture pe zile.</div>';
  }
}
function openNotifyModal() {
  const m = document.getElementById('notify-modal');
  if (!m) return;
  renderNotifyPanel();
  m.style.display = 'flex';
}
function closeNotifyModal() { const m = document.getElementById('notify-modal'); if (m) m.style.display = 'none'; }
async function requestNotifyPermission() {
  if (typeof Notification === 'undefined') { renderNotifyPanel(); return; }
  try { await Notification.requestPermission(); } catch (e) {}
  renderNotifyPanel();
  if (Notification.permission === 'granted' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then(reg => reg.active && reg.active.postMessage({ type:'ready' })).catch(() => {});
  }
}
function testNotification() {
  const c = cal();
  const on = c && c.notify && c.notify.enabled;
  const status = document.getElementById('notify-status');
  if (!on) {
    if (status) { status.className = 'notify-status warn'; status.textContent = 'Activează mai întâi notificările.'; }
    return;
  }
  const fired = fireNotification('🔔 Test notificare tură', {
    body: 'Exemplu: tura de zi (14h) începe la 07:00. Așa va arăta notificarea înainte de fiecare tură.',
    tag:'ore-ture-test', inPage: notifyPermission() !== 'granted'
  });
  if (status) {
    status.className = 'notify-status ok';
    status.textContent = fired && notifyPermission() === 'granted'
      ? '✓ Notificare de test trimisă.'
      : '✓ Notificare de test afișată în pagină (browserul nu permite încă notificări desktop).';
  }
}
let notifyTimer = null;
function initNotifications() {
  renderNotifyPanel();
  const enabled = document.getElementById('notify-enabled');
  if (enabled) enabled.onchange = () => {
    cal().notify.enabled = enabled.checked;
    if (enabled.checked && notifyPermission() === 'default') requestNotifyPermission();
    saveState(); renderNotifyPanel();
    if (enabled.checked) setTimeout(checkDueNotifications, 400);
  };
  const lead = document.getElementById('notify-lead');
  if (lead) lead.onchange = () => {
    cal().notify.lead = Math.min(1440, Math.max(5, Number(lead.value) || 120));
    lead.value = cal().notify.lead; saveState(); renderNotifyPanel();
  };
  const days = document.getElementById('notify-days');
  if (days) days.onchange = () => {
    cal().notify.days = Math.min(14, Math.max(1, Number(days.value) || 3));
    days.value = cal().notify.days; saveState(); renderNotifyPanel();
  };
  const sound = document.getElementById('notify-sound');
  if (sound) sound.onchange = () => { cal().notify.sound = sound.checked; saveState(); };
  const today = document.getElementById('notify-today');
  if (today) today.onchange = () => { cal().notify.todaySummary = today.checked; saveState(); };
  const allow = document.getElementById('notify-allow');
  if (allow) allow.onclick = requestNotifyPermission;
  const test = document.getElementById('notify-test');
  if (test) test.onclick = testNotification;
  clearInterval(notifyTimer);
  notifyTimer = setInterval(checkDueNotifications, 60000);
  setTimeout(checkDueNotifications, 2500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { renderNotifyPanel(); checkDueNotifications(); } });
  // Rezumat scurt al zilei la deschidere (doar în pagină, fără notificare de sistem).
  setTimeout(() => {
    const c = cal();
    if (!c || !c.notify || !c.notify.enabled || c.notify.todaySummary === false) return;
    const now = new Date();
    const todayShifts = upcomingShifts(c, 1).filter(s => s.date.getDate() === now.getDate() &&
      s.date.getMonth() === now.getMonth() && s.date.getFullYear() === now.getFullYear());
    if (todayShifts.length) {
      showInPageToast('🔔 Azi: ' + todayShifts.map(s => s.code + (s.start ? ' ' + s.start : '')).join(', '));
    }
  }, 4000);
  // Legătura din pagina iPhone / din manifest deschide direct panoul de notificări.
  if (location.hash === '#notify') setTimeout(openNotifyModal, 350);
  window.addEventListener('hashchange', () => { if (location.hash === '#notify') openNotifyModal(); });
}

function shareUrl() { return 'https://pontajture.pages.dev/'; }
function openShareModal() {
  const m = document.getElementById('share-modal');
  if (!m) return;
  m.style.display = 'flex';
  const url = shareUrl(), enc = encodeURIComponent;
  const wa = document.getElementById('share-whatsapp');
  if (wa) wa.href = 'https://wa.me/?text=' + enc('Pontaj Ture · calendar și calcul de ore\n' + url);
  const fb = document.getElementById('share-facebook');
  if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + enc(url);
}
function closeShareModal() { const m = document.getElementById('share-modal'); if (m) m.style.display = 'none'; }
function copyShareLink() {
  const url = shareUrl();
  const done = () => {
    const b = document.getElementById('copy-btn-text');
    if (b) { b.textContent = '✓ Link copiat!'; setTimeout(() => { b.textContent = 'Copiază linkul'; }, 2500); }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done).catch(() => uiPrompt('Copiază linkul', url, 'Gata'));
  else uiPrompt('Copiază linkul', url, 'Gata');
}

const GAME_QUESTIONS = [
  { q:'Ce înseamnă litera N în calendar?', a:['Zi','Noapte','Liber'], correct:1 },
  { q:'Câte ore are o tură de zi în exemplul tău?', a:['13','14','12'], correct:1 },
  { q:'Ce se pune în „Ore suplimentare pentru luna viitoare”?', a:['Orele rămase','Norma','Zilele libere'], correct:0 },
];
let gameIdx = 0, gameScore = 0;
function openGame() {
  const m = document.getElementById('game-modal');
  if (!m) return;
  m.style.display = 'flex'; gameIdx = 0; gameScore = 0;
  const s = document.getElementById('game-score'); if (s) s.textContent = '';
  renderGameQuestion();
}
function closeGame() { const m = document.getElementById('game-modal'); if (m) m.style.display = 'none'; }
function renderGameQuestion() {
  const item = GAME_QUESTIONS[gameIdx];
  if (!item) return;
  const q = document.getElementById('game-question'), a = document.getElementById('game-answers');
  if (q) q.textContent = `${gameIdx + 1}. ${item.q}`;
  if (a) a.innerHTML = item.a.map((t, i) => `<button class="mini-btn" data-ans="${i}">${escapeHtml(t)}</button>`).join('');
  a.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => {
    const ok = Number(b.dataset.ans) === item.correct;
    if (ok) gameScore++;
    const s = document.getElementById('game-score');
    if (s) s.textContent = ok ? `✓ Corect! Puncte: ${gameScore}` : `✗ Răspunsul corect: ${item.a[item.correct]}. Puncte: ${gameScore}`;
    gameIdx++;
    setTimeout(() => {
      if (gameIdx < GAME_QUESTIONS.length) renderGameQuestion();
      else if (s) s.textContent = `🏆 Ai terminat cu ${gameScore}/${GAME_QUESTIONS.length} puncte!`;
    }, 650);
  });
}

// ---------- Events ----------
function bindEvents() {
  bindAccountEvents();
  document.getElementById('theme-toggle').onclick = toggleTheme;

  ['f-start','f-end','f-start2','f-end2','f-break'].forEach(id => {
    const input = document.getElementById(id);
    if (input) input.oninput = updateFormHint;
  });

  // Original (APK) shift library — values from d.onCreate(), MECHANICS.md §2.
  const apkSel = document.getElementById('apk-shift-select');
  if (apkSel) {
    apkSel.innerHTML = MECHANICS.apkShifts.map(s =>
      `<option value="${s.id}">${escapeHtml(s.name)} — ${MECHANICS.shiftHours(s)}h (${s.start}${s.end && s.end!=='00:00' ? '-'+s.end : ''})</option>`
    ).join('');
    document.getElementById('add-apk-shift').onclick = () => {
      const src = MECHANICS.apkShifts.find(s => s.id === apkSel.value);
      if (!src) return;
      const c = cal();
      c.types.push({
        id: src.id + '_' + Date.now().toString(36), name: src.name, code: src.code,
        hours: MECHANICS.shiftHours(src), group:'shift', builtin:false, cls:'zi',
        category: src.split ? 'Ture de 8 ore' : 'Altele',
        clock: { start:src.start, end:src.end, start2:src.split?src.start2:'', end2:src.split?src.end2:'', split:src.split },
        breakMin: 0, bg: src.bg, fg: src.fg
      });
      closeShiftForm(); saveState(); renderAll();
    };
  }

  document.getElementById('calendar-select').onchange = e => {
    state.activeId = e.target.value; ui.selectedPoss = null; ui.selectedFree = null; closeShiftForm();
    saveState(); renderAll();
  };
  const cmpSel = document.getElementById('compare-select');
  if (cmpSel) cmpSel.onchange = async e => {
    const val = e.target.value;
    const c = cal();
    if (val === '__io__') {
      renderCompareSelect();
      if (window.Professions && Professions.openCompareIO) Professions.openCompareIO();
      return;
    }
    if (val === '__new__') {
      const name = await uiPrompt('Numele calendarului de comparat (ex. Coleg / Partener)', 'Partener', 'Creează');
      if (!name || !name.trim()) { renderCompareSelect(); return; }
      const nc = makeCalendar(name.trim());
      state.calendars.push(nc);
      c.compareWithId = nc.id;
      nc.compareWithId = c.id;
      state.activeId = nc.id;
      saveState(); renderAll();
      if (typeof uiToast === 'function') uiToast(`Calendarul „${nc.name}” a fost creat și conectat pentru comparație. Adaugă turele lui sau revino la „${c.name}”.`, 'ok');
      return;
    }
    c.compareWithId = val || '';
    saveState(); renderCompareSelect(); renderCalendar();
    if (val && typeof uiToast === 'function') {
      const other = compareCalendar(c);
      if (other) uiToast(`👥 Suprapui acum turele din „${other.name}” pe calendar.`, 'ok');
    }
  };
  const cmpIoBtn = document.getElementById('btn-compare-io');
  if (cmpIoBtn) cmpIoBtn.onclick = () => {
    if (window.Professions && Professions.openCompareIO) Professions.openCompareIO();
  };
  document.getElementById('cal-new').onclick = async () => {
    const name = await uiPrompt('Numele noului calendar', 'Calendar nou', 'Creează');
    if (!name) return;
    const c = makeCalendar(name.trim());
    state.calendars.push(c); state.activeId = c.id;
    saveState(); renderAll();
  };
  document.getElementById('cal-rename').onclick = async () => {
    const c = cal();
    const name = await uiPrompt('Numele calendarului', c.name, 'Salvează');
    if (!name || !name.trim()) return;
    c.name = name.trim(); saveState(); renderAll();
  };
  document.getElementById('cal-delete').onclick = async () => {
    if (state.calendars.length === 1) { uiAlert('Trebuie să rămână cel puțin un calendar.'); return; }
    if (!(await uiConfirm(`Ștergi calendarul „${cal().name}”? Turele lui se pierd.`, 'Șterge'))) return;
    state.calendars = state.calendars.filter(x => x.id !== state.activeId);
    state.activeId = state.calendars[0].id;
    saveState(); renderAll();
  };

  document.getElementById('tura-type').onchange = e => {
    cal().pattern = e.target.value;
    saveState();
    renderTypeOptions();
  };
  function setTypeHours(id, elId, fallback) {
    const el = document.getElementById(elId);
    if (!el) return;
    const val = Number(el.value) || fallback;
    const c = cal();
    const t = c.types.find(x => x.id === id);
    if (t) { t.hours = val; t.clock = null; }
    if (id === 'Z') c.dayHours = val;
    if (id === 'N') c.nightHours = val;
    saveState(); renderPalettes(); renderLegend(); renderCalc(); renderSDSL(); renderSalary();
  }
  const on = (id, evt, fn) => { const el = document.getElementById(id); if (el) el[evt] = fn; };
  on('custom-zi-hours', 'oninput', () => setTypeHours('Z', 'custom-zi-hours', 14));
  on('custom-noapte-hours', 'oninput', () => setTypeHours('N', 'custom-noapte-hours', 13));

  document.getElementById('btn-apply').onclick = () => { ui.paint = !ui.paint; renderPaintState(); };
  document.getElementById('days-category').onchange=()=>renderResourceDays(cal());
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-step-month]');
    if(!button)return;
    const container=button.closest('.view-intro,#resource-days');
    cal().view='month';
    changeMonth(Number(button.dataset.stepMonth));
    container?.querySelector('[data-step-month="'+button.dataset.stepMonth+'"]')?.focus({preventScroll:true});
  });
  document.getElementById('gen-pattern').onclick = generatePattern;
  document.getElementById('sec-generator').addEventListener('input',previewPattern);
  document.getElementById('sec-generator').addEventListener('change',previewPattern);
  document.getElementById('btn-clear-all').onclick = async () => {
    if (!(await uiConfirm('Ștergi toate turele și concediile marcate în acest calendar?', 'Șterge tot'))) return;
    cal().assignments = {}; saveState(); renderAll();
  };

  document.getElementById('gen-scope').onchange = e => {
    cal().genScope = e.target.value; saveState(); renderGenControls();
  };
  document.getElementById('gen-start').oninput = e => { if(e.target.value && e.target.validity.valid){cal().genStart = Number(e.target.value); saveState();} };
  // Perioada completă: zi, lună și an pentru fiecare capăt.
  [['From','from'],['To','to']].forEach(([prop, pfx]) => {
    ['d','m','y'].forEach(part => {
      const el = document.getElementById(`gen-${pfx}-${part}`);
      if (!el) return;
      const handler = () => {
        const c = cal();
        if (!c['range' + prop]) c['range' + prop] = { d:1, m:c.month, y:c.year };
        c['range' + prop][part] = Number(el.value) || (part === 'm' ? 0 : 1);
        saveState();
      };
      el.oninput = handler; el.onchange = handler;
    });
  });

  document.getElementById('view-month').onclick = () => { cal().view = 'month'; saveState(); renderCalendar(); };
  document.getElementById('view-year').onclick  = () => { cal().view = 'year';  saveState(); renderCalendar(); };
  on('btn-today', 'onclick', () => {
    const c = cal(), now = new Date();
    c.view = 'month'; c.year = now.getFullYear(); c.month = now.getMonth();
    saveState(); renderAll();
    if (window.uiToast) uiToast('Ai revenit la luna curentă (' + MONTHS_RO[c.month] + ' ' + c.year + ').', 'ok');
  });
  on('btn-update-holidays', 'onclick', updateHolidays);
  on('btn-update-holidays-main', 'onclick', updateHolidays);

  // --- Panoul de setări ---
  on('settings-btn', 'onclick', openSettings);
  on('settings-close', 'onclick', closeSettings);
  on('settings-modal', 'onclick', e => {
    if (e.target.id === 'settings-modal') closeSettings();
  });
  document.querySelectorAll('.set-tab').forEach(tab => tab.onclick = () => {
    if (tab.dataset.tab === 'formule' && window.CalcUI && typeof CalcUI.open === 'function') {
      closeSettings();
      CalcUI.open();
      return;
    }
    document.querySelectorAll('.set-tab').forEach(t => t.classList.toggle('active', t === tab));
    document.querySelectorAll('.set-pane').forEach(p =>
      p.style.display = p.dataset.pane === tab.dataset.tab ? 'block' : 'none');
  });
  on('btn-open-calc-studio', 'onclick', () => {
    closeSettings();
    if (window.CalcUI && CalcUI.open) CalcUI.open();
  });
  on('keep-existing', 'onchange', e => { cal().keepExisting = e.target.checked; saveState(); });
  on('set-currency', 'oninput', e => { cal().currency = e.target.value || 'lei'; saveState(); renderCalc(); });

  // --- Setări avansate ---
  on('set-language', 'onchange', e => { cal().language = e.target.value; saveState(); renderCalendar(); });
  on('set-income', 'oninput', e => { cal().incomePerHour = Number(e.target.value) || 0; saveState(); renderCalc(); });
  on('set-badge-font', 'oninput', e => { cal().badgeFont = Number(e.target.value) || 10; saveState(); renderCalendar(); });
  on('set-tipo-horas', 'onchange', e => { cal().tipoHoras = e.target.value; saveState(); renderPalettes(); renderCalc(); });
  on('set-auto-calc', 'onchange', e => { cal().autoCalc = e.target.checked; saveState(); });
  on('set-default-break', 'oninput', e => { cal().defaultBreak = Math.max(0, Number(e.target.value) || 0); saveState(); });
  on('set-note-bg', 'oninput', e => { cal().noteBg = e.target.value; saveState(); });
  on('set-note-text', 'oninput', e => { cal().noteText = e.target.value; saveState(); });
  on('set-note-opacity', 'oninput', e => {
    cal().noteOpacity = Number(e.target.value) || 0; saveState();
    const v = document.getElementById('note-opacity-val');
    if (v) v.textContent = cal().noteOpacity + '%';
  });

  on('pt-generate', 'onclick', generateShiftType);
  on('pt-add', 'onclick', addBlankPattern);
  on('cat-add', 'onclick', addCategory);

  document.getElementById('prev-month').onclick = () => changeMonth(-1);
  document.getElementById('next-month').onclick = () => changeMonth(1);

  // „Rămase din luna trecută” este OBLIGATORIU derivat din luna anterioară.
  const prevField = document.getElementById('extra-prev');
  if (prevField) { prevField.readOnly = false; }
  const autoBox = document.getElementById('auto-extra');
  if (autoBox) autoBox.style.display = 'none';
  document.getElementById('day-hours').oninput = e => {
    cal().dayHours = Number(e.target.value) || 12; saveState(); renderSDSL(); renderCalc(); renderSalary();
  };
  document.getElementById('night-hours').oninput = e => {
    cal().nightHours = Number(e.target.value) || 12; saveState(); renderSDSL(); renderCalc();
  };
  const sdslInclude = document.getElementById('sdsl-include');
  if (sdslInclude) sdslInclude.onchange = e => {
    cal().sdslInclude = e.target.checked; saveState(); ui.selectedPoss = null; renderCalc();
  };
  const sdslFreeBtn = document.getElementById('sdsl-free-toggle');
  if (sdslFreeBtn) sdslFreeBtn.onclick = () => {
    const content = document.getElementById('sdsl-free-content');
    const open = !content || content.style.display === 'none';
    try { localStorage.setItem(SDSL_FREE_KEY, open ? '1' : '0'); } catch (e) { /* storage blocat */ }
    applySdslFreeCollapse();
  };
  applySdslFreeCollapse();
  document.getElementById('extra-next').oninput = e => {
    const c = cal(), rec = carryRec(c, c.year, c.month);
    rec.v = Number(e.target.value) || 0; rec.manual = true;
    ui.selectedPoss = null; saveState(); renderCalc();
  };
  const carryReset = document.getElementById('carry-reset');
  if (carryReset) carryReset.onclick = () => {
    const c = cal(), rec = carryRec(c, c.year, c.month);
    rec.manual = false; rec.pinned = false; ui.selectedPoss = null; saveState(); renderAll();
  };

  // --- Tura nouă: buton retractabil — o apăsare deschide, următoarea ascunde din nou ---
  document.getElementById('btn-new-shift').onclick = () => {
    const btn = document.getElementById('btn-new-shift');
    if (ui.formMode === 'new' && !ui.editing) { closeShiftForm(); return; }
    ui.formMode = 'new'; ui.editing = null;
    document.getElementById('form-title').textContent = 'Tura nouă';
    document.getElementById('f-name').value = '';
    const firstCat = cal().categories[0] ? cal().categories[0].name : 'Altele';
    document.getElementById('f-category').value = firstCat;
    document.getElementById('f-code').value = '';
    document.getElementById('f-hours').value = '';
    const roleInput=document.getElementById('f-role'); if(roleInput)roleInput.value='work';
    const bucketInput=document.getElementById('f-bucket'); if(bucketInput)bucketInput.value='';
    const nightInput=document.getElementById('f-is-night'); if(nightInput)nightInput.checked=false;
    document.getElementById('f-break').value = cal().defaultBreak || 0;
    ['f-start','f-end','f-start2','f-end2'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('f-color').value = '#E6F1FB';
    document.getElementById('f-use-color').checked = false;
    document.getElementById('f-delete').style.display = 'none';
    document.getElementById('shift-form').style.display = 'block';
    btn.setAttribute('aria-expanded', 'true');
    btn.textContent = '▾ − Tura nouă (ascunde)';
    updateFormHint();
  };
  document.getElementById('f-cancel').onclick = closeShiftForm;
  document.getElementById('f-save').onclick = saveShiftForm;
  document.getElementById('f-delete').onclick = deleteShift;

  // --- Salariu pe tură / mini-joc ---
  const pay = document.getElementById('pay-per-shift');
  if (pay) pay.onchange = e => {
    cal().payPerShift = e.target.value.trim() === '' ? null : Number(e.target.value) || 0;
    saveState(); renderSalary(); autoOpenMenus(['salariu']);
  };
  const mult = document.getElementById('double-multiplier');
  if (mult) mult.onchange = e => {
    cal().doubleMultiplier = Number(e.target.value) || 2;
    saveState(); renderSalary();
  };
  on('btn-sal-detalii', 'onclick', () => toggleSalaryPanel('detalii'));
  on('btn-sal-setari', 'onclick', () => toggleSalaryPanel('setari'));
  on('btn-sal-open', 'onclick', () => {
    if (document.getElementById('sal-panel-setari').style.display === 'none') toggleSalaryPanel('setari');
    const p = document.getElementById('pay-per-shift'); if (p) p.focus();
  });
  on('btn-game-play', 'onclick', openGame);

  // --- Export calendar (.ics) ---
  on('btn-ics-export', 'onclick', exportIcs);
  on('ics-alarm2', 'onchange', e => {
    const row = document.getElementById('ics-alarm2-row');
    if (row) row.style.display = e.target.checked ? 'flex' : 'none';
  });
}

// Uses the recovered o0.c() rule and the shipped "FinalizaDiaSiguiente" message.
function updateFormHint() {
  const el = document.getElementById('f-hint');
  if (!el) return;
  const st  = document.getElementById('f-start').value;
  const en  = document.getElementById('f-end').value;
  const st2 = document.getElementById('f-start2').value;
  const en2 = document.getElementById('f-end2').value;
  const breakMin = Number(document.getElementById('f-break').value) || 0;
  const clock = { start:st, end:en, start2:st2, end2:en2, split: !!(st2 && en2) };
  const nextDay = (a, b) => !!a && !!b && MECHANICS.compareTimes(a, b) === 2;
  const notes = [];
  const nextDayText = (MECHANICS.strings && MECHANICS.strings.FinalizaDiaSiguiente) || '*Se încheie a doua zi după';
  if (nextDay(st, en))  notes.push(nextDayText);
  if (nextDay(st2, en2)) notes.push(nextDayText + ' (tura a doua)');
  const sched = MECHANICS.scheduleText(clock);
  const auto = cal().autoCalc !== false;
  if (auto && st && en && st !== en) {
    const computed = MECHANICS.shiftHours({ hours:null, clock, breakMin });
    document.getElementById('f-hours').value = computed;
    el.textContent = notes.length
      ? `${sched} ${notes.join(' · ')} → ${computed} ore`
      : `${sched} → ${computed} ore pontate`;
  } else {
    el.textContent = notes.join(' · ');
  }
}

// Rolul („funcționalitatea”) unei ture: cum se calculează în ore și în concedii.
const LEAVE_ROLES = ['co', 'cos', 'cs', 'cm', 'leave'];
function roleIsLeave(role) { const rd = roleDef(role); return rd ? rd.effect === 'leave' : LEAVE_ROLES.includes(role); }
const ROLE_CLS = { work:'zi', co:'co', cos:'cos', cs:'cos', cm:'cm', leave:'co', free:'liber', rest:'liber', recup:'rec' };
function saveShiftForm() {
  const c = cal();
  const name = document.getElementById('f-name').value.trim();
  const category = document.getElementById('f-category').value;
  const code = document.getElementById('f-code').value.trim() || (name ? name[0].toUpperCase() : '?');
  const hoursRaw = document.getElementById('f-hours').value;
  const hoursIn = hoursRaw === '' ? '' : Number(hoursRaw);
  const roleSel = (document.getElementById('f-role') || {}).value || 'work';
  const calcSel = (document.getElementById('f-calc') || {}).value || 'workdays';
  const breakMin = Math.max(0, Number(document.getElementById('f-break').value) || 0);
  const st  = document.getElementById('f-start').value;
  const en  = document.getElementById('f-end').value;
  const st2 = document.getElementById('f-start2').value;
  const en2 = document.getElementById('f-end2').value;
  if (!name) { uiAlert('Scrie denumirea turei.'); return; }
  const auto = cal().autoCalc !== false;
  const hasClock = auto && !!(st && en && st !== en);
  // Dacă ai scris tu orele pontate, rămân exact cum le-ai scris (nu se recalculează din ore de început/sfârșit).
  // Dacă ai scris tu orele pontate, rămân exact cum le-ai scris (nu se recalculează din ore de început/sfârșit).
  const _existing = (ui.formMode === 'edit' && ui.editing) ? typeById(c, ui.editing) : null;
  const _clockH = hasClock ? MECHANICS.shiftHours({ hours:null, clock:{ start:st, end:en, start2:st2, end2:en2, split: !!(st2 && en2) }, breakMin }) : null;
  const hours = (ui.hoursTouched && hoursIn !== '' && !isNaN(hoursIn)) ? Number(hoursIn) : (_existing && _existing.hoursFixed && hasClock && !ui.hoursTouched) ? Number(_existing.hours) : hasClock
    ? MECHANICS.shiftHours({ hours:null, clock:{ start:st, end:en, start2:st2, end2:en2, split: !!(st2 && en2) }, breakMin })
    : Number(hoursIn);
  const hoursFixed = hasClock && (ui.hoursTouched ? Math.abs(hours - _clockH) > 1e-9 : !!(_existing && _existing.hoursFixed && Math.abs(hours - _existing.hours) < 1e-9));
  if (isNaN(hours) || hours < 0 || hours > 24) { uiAlert('Orele trebuie să fie între 0 și 24.'); return; }

  const chosenCat = c.categories.find(x => x.name === category);
  const useColor = !!document.getElementById('f-use-color').checked;
  const hex = document.getElementById('f-color').value || '#E6F1FB';
  const data = {
    name, category, code, hours, hoursFixed, group: roleIsLeave(roleSel) ? 'leave' : 'shift', role: roleSel, calc: calcSel, balanceHours: roleSel === 'recup' ? Number(hours) || 0 : undefined, balanceBucket: roleSel === 'leave' ? ((document.getElementById('f-bucket')||{}).value || 'OTHER') : undefined,
    blank: roleSel === 'rest',
    cls: ROLE_CLS[roleSel] || (chosenCat ? chosenCat.cls : (CATEGORY_CLS[category] || 'rec')),
    bg: useColor ? hex : null,
    fg: useColor ? contrastColor(hex) : null,
    breakMin,
    clock: hasClock ? { start:st, end:en, start2:st2, end2:en2, split: !!(st2 && en2) } : null,
    skipNonWorking: !!(document.getElementById('f-skip-nonwork') || {}).checked,
    isNight: (document.getElementById('f-is-night') || {}).checked ? true : undefined,
  };

  if (ui.formMode === 'edit' && ui.editing) {
    let t = c.types.find(x => x.id === ui.editing);
    if (!t) { const b0 = LEAVE_TYPES.find(x => x.id === ui.editing); if (b0) { t = Object.assign({}, b0); c.types.push(t); } }
    if (!t) return;
    Object.assign(t, data);
  } else {
    c.types.push({ id:'x_' + Date.now().toString(36), builtin:false, ...data });
  }
  closeShiftForm(); saveState(); renderAll();
}

async function deleteShift() {
  if (ui.formMode !== 'edit' || !ui.editing) return;
  const c = cal(), t = typeById(c, ui.editing);
  if (!t) return;
  if (!(await uiConfirm(`Ștergi tura „${t.name}”?`, 'Șterge'))) return;
  c.types = c.types.filter(x => x.id !== t.id);
  if (t.builtin || LEAVE_TYPES.some(x => x.id === t.id)) { c.deletedTypes = c.deletedTypes || []; if (!c.deletedTypes.includes(t.id)) c.deletedTypes.push(t.id); }
  Object.keys(c.assignments).forEach(k => {
    c.assignments[k] = (c.assignments[k] || []).filter(id => id !== t.id);
    if (!c.assignments[k].length) delete c.assignments[k];
  });
  closeShiftForm(); saveState(); renderAll();
}

function openEditor(id) {
  const t = typeById(cal(), id);
  if (!t) return;
  ui.formMode = 'edit'; ui.editing = id; ui.hoursTouched = false;
  document.getElementById('form-title').textContent = `Editează tura: ${t.name}`;
  document.getElementById('f-name').value = t.name;
  const catSel = document.getElementById('f-category');
  catSel.value = t.category;
  if (!catSel.value && t.category) {
    catSel.add(new Option(t.category, t.category)); catSel.value = t.category;
  }
  document.getElementById('f-code').value = t.code;
  document.getElementById('f-hours').value = MECHANICS.shiftHours(t);
  document.getElementById('f-break').value = t.breakMin || 0;
  const sk = document.getElementById('f-skip-nonwork'); if (sk) sk.checked = !!t.skipNonWorking;
  const resolvedRole = t.role || (t.group === 'leave' ? (/cos/i.test(t.code + t.name) ? 'cos' : /cm|medical/i.test(t.code + t.name) ? 'cm' : 'co') : (isBlankShift(t) ? 'rest' : 'work'));
  const rs = document.getElementById('f-role'); if (rs) rs.value = resolvedRole;
  const bucket=document.getElementById('f-bucket'); if(bucket) bucket.value=t.balanceBucket || (resolvedRole==='co'?'CO':resolvedRole==='cos'?'COS':resolvedRole==='cs'?'CS':resolvedRole==='cm'?'CM':'');
  const cs = document.getElementById('f-calc'); if (cs) cs.value = t.calc || 'workdays';
  document.getElementById('f-use-color').checked = !!t.bg;
  document.getElementById('f-color').value = t.bg || '#E6F1FB';
  const ck = t.clock || {};
  document.getElementById('f-start').value  = ck.start || '';
  document.getElementById('f-end').value    = ck.end || '';
  document.getElementById('f-start2').value = ck.start2 || '';
  document.getElementById('f-end2').value   = ck.end2 || '';
  const nightBox=document.getElementById('f-is-night'); if(nightBox) nightBox.checked=t.isNight===true;
  document.getElementById('f-delete').style.display = 'inline-block';
  document.getElementById('shift-form').style.display = 'block';
  const btn = document.getElementById('btn-new-shift');
  if (btn) { btn.setAttribute('aria-expanded', 'true'); btn.textContent = '▾ − Tura nouă (ascunde)'; }
  updateFormHint();
  autoOpenMenus(['gen', 'cat']);
  if (window.goToSection) setTimeout(() => window.goToSection('shift-form'), 60);
}
function closeShiftForm() {
  ui.formMode = null; ui.editing = null;
  const el = document.getElementById('shift-form');
  if (el) el.style.display = 'none';
  const btn = document.getElementById('btn-new-shift');
  if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.textContent = '▶ + Tura nouă'; }
}

// ---------- Editarea unei zile din calendar ----------
function openDayEditor(d) {
  const c = cal(), k = key(c.year, c.month, d);
  const det = (c.dayDetails || {})[k] || {};
  const ids = c.assignments[k] || [];
  const chips = ids.map(id => {
    const t = typeById(c, id);
    return t ? `<span class="day-type-chip">${escapeHtml(t.name)} (${MECHANICS.shiftHours(t)}h)<button data-rmday="${id}" title="Elimină tura">✕</button></span>` : '';
  }).join('') || '<span class="hint inline">Nicio tură în această zi.</span>';
  // Afișăm exact ce se ia în calcul în ACEASTĂ zi calendaristică, după
  // împărțirea la miezul nopții — ca regula să fie vizibilă persoanei.
  const dayH = effectiveDayHours(c, c.year, c.month, d);
  const ownNames = ids.map(id => { const t = typeById(c, id); return t ? t.name : null; }).filter(Boolean);
  const prevD = new Date(c.year, c.month, d - 1);
  const prevIds = c.assignments[key(prevD.getFullYear(), prevD.getMonth(), prevD.getDate())] || [];
  const prevNames = prevIds.map(id => { const t = typeById(c, id); return t ? t.name : null; }).filter(Boolean);
  const effTxt = dayH > 0
    ? `${fmtHours(dayH)}h pontate în această zi calendaristică` +
      (hasManualHours(c, c.year, c.month, d) ? ' (editare manuală)' :
        (ownNames.length ? ' — ' + escapeHtml(ownNames.join(' + ')) : '')) +
      (prevNames.length && !hasManualHours(c, c.year, c.month, d)
        ? ` + ore după miezul nopții din ${escapeHtml(prevNames.join(' + '))}` : '')
    : '0h (zi nelucrătoare)';
  const allTypes = allTypesOf(c);
  const opts = allTypes.map(t => `<option value="${t.id}">${escapeHtml(t.name)} (${MECHANICS.shiftHours(t)}h)</option>`).join('');
  const box = document.getElementById('day-editor');
  const monthName = new Date(c.year, c.month, d).toLocaleDateString('ro-RO', { month:'long', year:'numeric' });
  box.innerHTML = `
    <div class="editor-title">Editează ziua ${d} · ${monthName}</div>
    <div class="day-type-list">${chips}</div>
    <p class="hint" style="margin:6px 0">În calendar se iau în calcul: <b>${effTxt}</b>. Turele suprapuse nu se adună.</p>
    <div class="row wrap-row">
      <select id="day-add-type" class="grow">${opts}</select>
      <button class="mini-btn" id="day-add-btn">+ Adaugă tură</button>
    </div>
    <div class="dd-hours">
      <b>Orele pontate în această zi</b>
      ${ids.map(id => { const t = typeById(c, id); if (!t) return ''; const sh = (det.shiftHours || {})[id]; return `<label class="dd-sh">${escapeHtml(t.name)} (${escapeHtml(t.code)})<input type="number" class="ore-input" step="0.5" min="0" max="24" data-shid="${escapeHtml(id)}" data-def="${MECHANICS.shiftHours(t)}" value="${sh != null ? sh : MECHANICS.shiftHours(t)}" /></label>`; }).join('')}
      <label>Cum se iau în calcul turele din zi
        <select id="day-mode"><option value="last"${(det.hoursMode || 'last') === 'last' ? ' selected' : ''}>Doar ultima tură adăugată (implicit)</option><option value="sum"${det.hoursMode === 'sum' ? ' selected' : ''}>Suma orelor tuturor turelor</option><option value="manual"${det.hoursMode === 'manual' ? ' selected' : ''}>Total stabilit de mine</option></select>
      </label>
    </div>
    <div class="row wrap-row" style="margin-top:10px">
      <label>Total ore pontate în zi (doar la „stabilit de mine”; gol = automat)
        <input type="number" id="day-hours-in" class="ore-input" step="0.5" min="0" max="24" value="${det.hoursMode === 'manual' && det.hoursOverride != null ? det.hoursOverride : ''}" placeholder="auto" />
      </label>
      <label>Ore suplimentare ziua
        <input type="number" id="day-extra-in" class="ore-input" step="1" value="${det.extra || 0}" />
      </label>
    </div>
    <div style="margin-top:10px">
      <label class="sub-label">Notițe</label>
      <textarea id="day-note-in" style="background:${escapeHtml(c.noteBg || '#ffffff')};color:${escapeHtml(c.noteText || '#1a1a1a')};opacity:${(Number(c.noteOpacity) || 100) / 100}" placeholder="Observații pentru această zi…">${escapeHtml(det.note || '')}</textarea>
    </div>
    <div class="row wrap-row" style="margin-top:10px">
      <button class="mini-btn" id="day-save">Salvează ziua</button>
      <button class="mini-btn ghost" id="day-close">Închide</button>
    </div>`;
  box.style.display = 'block';
  box.querySelectorAll('[data-rmday]').forEach(b => b.onclick = () => {
    const id = b.dataset.rmday;
    c.assignments[k] = (c.assignments[k] || []).filter(x => x !== id);
    saveState(); renderAll(); openDayEditor(d);
  });
  document.getElementById('day-add-btn').onclick = () => {
    const id = document.getElementById('day-add-type').value;
    const arr = c.assignments[k] || [];
    if (!arr.includes(id)) arr.push(id);
    c.assignments[k] = arr;
    saveState(); renderAll(); openDayEditor(d);
  };
  document.getElementById('day-save').onclick = () => {
    c.dayDetails = c.dayDetails || {};
    const e = document.getElementById('day-extra-in').value;
    const n = document.getElementById('day-note-in').value;
    const mode = document.getElementById('day-mode').value;
    const shiftHours = {}; let edited = false, sum = 0, lastVal = null;
    box.querySelectorAll('[data-shid]').forEach(inp => {
      const v = inp.value === '' ? Number(inp.dataset.def) : Number(inp.value);
      shiftHours[inp.dataset.shid] = v; sum += v; lastVal = v;
      if (Math.abs(v - Number(inp.dataset.def)) > 1e-9) edited = true;
    });
    let ho = null;
    if (mode === 'manual') { const h = document.getElementById('day-hours-in').value; ho = h === '' ? null : Number(h); }
    else if (mode === 'sum') ho = round2(sum);
    else if (edited && lastVal != null) ho = round2(lastVal);
    c.dayDetails[k] = { hoursOverride: ho, hoursMode: mode, shiftHours: edited || mode === 'sum' ? shiftHours : null, extra: Number(e) || 0, note:n };
    saveState(); closeDayEditor(); renderAll();
    // Mesajul fluxului: calendarul a fost verificat și validat → pasul 3 (totaluri/salariu).
    if (Object.keys(c.assignments || {}).length > 0) activateWizard(3);
  };
  document.getElementById('day-close').onclick = closeDayEditor;
  if(window.PontajWorkspace)PontajWorkspace.panel('day-editor');
  else box.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function closeDayEditor() {
  window.PontajWorkspace?.closeEditor();
  const box = document.getElementById('day-editor');
  if (box) { box.style.display = 'none'; box.innerHTML = ''; }
}

function changeMonth(dir) {
  const c = cal();
  if (c.view === 'year') { c.year += dir; saveState(); renderAll(); return; }
  // Nu mai copiem nimic între luni: fiecare lună își derivează singură orele
  // rămase din luna anterioară din registrul „carry”, deci sincronizarea e automată.
  c.month += dir;
  if (c.month > 11) { c.month = 0; c.year++; }
  if (c.month < 0) { c.month = 11; c.year--; }
  ui.selectedPoss = null; ui.selectedFree = null;
  saveState(); renderAll();
}

function fillSelects() {
  ['gen-from-m', 'gen-to-m'].forEach(id => {
    const sel = document.getElementById(id);
    if (sel) sel.innerHTML = MONTHS_RO.map((n, i) => `<option value="${i}">${n}</option>`).join('');
  });
  const cs = document.getElementById('cat-new-color');
  if (cs) cs.innerHTML = COLOR_OPTIONS.map(([v,n]) => `<option value="${v}">${n}</option>`).join('');
}

// ---------- Init ----------
(function init() {
  applyTheme(state.theme || 'light');
  fillSelects();
  document.getElementById('tura-type').value = cal().pattern;
  document.getElementById('custom-panel').style.display = cal().pattern === 'custom' ? 'block' : 'none';
  const czi = document.getElementById('custom-zi-hours'); if (czi) czi.value = (cal().types.find(t => t.id === 'Z') || {}).hours || 12;
  const cno = document.getElementById('custom-noapte-hours'); if (cno) cno.value = (cal().types.find(t => t.id === 'N') || {}).hours || 12;
  bindEvents();
  bindLiveSync();
  initMenus();
  initNotifications();
  checkSupabaseSession();   // reia sesiunea și datele salvate în Supabase la pornire
  syncHolidaysHybrid({ quiet:true });  // actualizare automată, non-blocantă, cu cache offline
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>PontajOffline.report()).catch(()=>PontajOffline.report());
  }
})();
