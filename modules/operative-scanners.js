/* Pontaj Ture — Modul Operativ: Decodoare și validatoare 100% OFFLINE (zero server)
   CNP România, MRZ ICAO 9303 (CI TD2, CEI TD1, Pașaport TD3), VIN auto (ISO 3779) și captură cameră. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OperativeScanners = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var COUNTIES = {
    '01':'Alba','02':'Arad','03':'Argeș','04':'Bacău','05':'Bihor','06':'Bistrița-Năsăud','07':'Botoșani',
    '08':'Brașov','09':'Brăila','10':'Buzău','11':'Caraș-Severin','12':'Cluj','13':'Constanța','14':'Covasna',
    '15':'Dâmbovița','16':'Dolj','17':'Galați','18':'Gorj','19':'Harghita','20':'Hunedoara','21':'Ialomița',
    '22':'Iași','23':'Ilfov','24':'Maramureș','25':'Mehedinți','26':'Mureș','27':'Neamț','28':'Olt',
    '29':'Prahova','30':'Satu Mare','31':'Sălaj','32':'Sibiu','33':'Suceava','34':'Teleorman','35':'Timiș',
    '36':'Tulcea','37':'Vaslui','38':'Vâlcea','39':'Vrancea','40':'București','41':'București Sector 1',
    '42':'București Sector 2','43':'București Sector 3','44':'București Sector 4','45':'București Sector 5',
    '46':'București Sector 6','47':'București Sector 7 (fost)','48':'București Sector 8 (fost)',
    '51':'Călărași','52':'Giurgiu','70':'Cod unic (din 2024)'
  };

  function calcAge(year, month, day, refDate) {
    var now = refDate || new Date();
    var age = now.getFullYear() - year;
    var mDiff = (now.getMonth() + 1) - month;
    if (mDiff < 0 || (mDiff === 0 && now.getDate() < day)) age--;
    return age;
  }

  function minorStatusFromAge(age) {
    if (age == null || !isFinite(age)) return 'unknown';
    if (age < 14) return 'under14';
    if (age < 18) return '14to18';
    return 'adult';
  }

  /* ---------- 1. Validator & Decodor CNP România ---------- */
  function parseCNP(raw, refDate) {
    var s = String(raw || '').replace(/\D/g, '');
    if (s.length !== 13) {
      return { valid: false, error: 'CNP-ul trebuie să aibă exact 13 cifre (ai introdus ' + s.length + ').', raw: s };
    }
    var weights = [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9];
    var sum = 0;
    for (var i = 0; i < 12; i++) sum += Number(s[i]) * weights[i];
    var rem = sum % 11;
    var expected = rem === 10 ? 1 : rem;
    var checkOk = Number(s[12]) === expected;

    var S = Number(s[0]);
    var yy = Number(s.slice(1, 3));
    var mm = Number(s.slice(3, 5));
    var dd = Number(s.slice(5, 7));
    var jj = s.slice(7, 9);

    var century = 1900;
    var resident = false;
    if (S === 1 || S === 2) century = 1900;
    else if (S === 3 || S === 4) century = 1800;
    else if (S === 5 || S === 6) century = 2000;
    else if (S === 7 || S === 8) { century = yy <= (new Date().getFullYear() % 100) ? 2000 : 1900; resident = true; }
    else return { valid: false, error: 'Prima cifră a CNP-ului (' + S + ') este invalidă.', raw: s };

    var year = century + yy;
    var dt = new Date(year, mm - 1, dd);
    var dateOk = dt.getFullYear() === year && (dt.getMonth() + 1) === mm && dt.getDate() === dd;
    if (!dateOk) {
      return { valid: false, error: 'Data nașterii din CNP (' + dd + '.' + mm + '.' + year + ') nu există în calendar.', raw: s };
    }
    var county = COUNTIES[jj] || null;
    if (!county) {
      return { valid: false, error: 'Codul de județ (' + jj + ') nu există.', raw: s };
    }
    var age = calcAge(year, mm, dd, refDate);
    var sex = (S % 2 === 1) ? 'M' : 'F';
    var birthDate = String(dd).padStart(2, '0') + '.' + String(mm).padStart(2, '0') + '.' + year;
    return {
      valid: checkOk,
      error: checkOk ? '' : ('Cifra de control este incorectă (așteptat ' + expected + ', primit ' + s[12] + ').'),
      cnp: s,
      sex: sex,
      resident: resident,
      birthDate: birthDate,
      year: year, month: mm, day: dd,
      age: age,
      minorStatus: minorStatusFromAge(age),
      countyCode: jj,
      county: county,
      checksumExpected: expected
    };
  }

  /* ---------- 2. ICAO 9303 MRZ Parser & Check-Digit Validator (TD1 / TD2 / TD3) ---------- */
  function mrzCharVal(ch) {
    if (ch === '<') return 0;
    var c = ch.charCodeAt(0);
    if (c >= 48 && c <= 57) return c - 48;
    if (c >= 65 && c <= 90) return c - 55;
    return 0;
  }
  function mrzCheckDigit(str) {
    var w = [7, 3, 1], sum = 0;
    for (var i = 0; i < str.length; i++) sum += mrzCharVal(str[i]) * w[i % 3];
    return String(sum % 10);
  }
  function cleanNamePart(s) {
    return String(s || '').replace(/<+/g, ' ').trim().replace(/\s+/g, ' ');
  }
  function titleCaseRo(s) {
    return String(s || '').toLowerCase().replace(/(^|[\s\-])([^\s\-])/g, function (m, p1, p2) { return p1 + p2.toUpperCase(); });
  }
  function parseMrzDate(yymmdd, isExpiry) {
    if (!/^\d{6}$/.test(yymmdd)) return null;
    var yy = Number(yymmdd.slice(0, 2));
    var mm = Number(yymmdd.slice(2, 4));
    var dd = Number(yymmdd.slice(4, 6));
    var curYY = new Date().getFullYear() % 100;
    var year = isExpiry ? (2000 + yy) : (yy <= curYY ? 2000 + yy : 1900 + yy);
    if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;
    return {
      year: year, month: mm, day: dd,
      formatted: String(dd).padStart(2, '0') + '.' + String(mm).padStart(2, '0') + '.' + year,
      dateObj: new Date(year, mm - 1, dd)
    };
  }
  function splitRoSeriesNum(docNum) {
    var clean = String(docNum || '').replace(/</g, '').trim().toUpperCase();
    var m = /^([A-Z]{2})(\d{6})$/.exec(clean);
    if (m) return { series: m[1], number: m[2] };
    var m2 = /^([A-Z]{1,3})(\d{5,8})$/.exec(clean);
    if (m2) return { series: m2[1], number: m2[2] };
    return { series: '', number: clean };
  }

  function parseMRZ(raw) {
    var lines = String(raw || '')
      .toUpperCase()
      .replace(/[«»]/g, '<')
      .split(/\r?\n/)
      .map(function (l) { return l.replace(/\s+/g, '').replace(/[^A-Z0-9<]/g, ''); })
      .filter(function (l) { return l.length >= 24; });

    if (lines.length < 2) {
      return { valid: false, error: 'Introdu 2 linii MRZ (CI clasică 36 car. / Pașaport 44 car.) sau 3 linii MRZ (CEI / ID 30 car.).' };
    }

    var format = '', docCode = '', issuer = '', docRaw = '', docCd = '', nat = '', birthRaw = '', birthCd = '', sex = '', expRaw = '', expCd = '', opt1 = '', opt2 = '', namesRaw = '';

    if (lines.length >= 3 && lines[0].length >= 28 && lines[0].length <= 32) {
      // TD1 (CEI / ID card 3×30)
      format = 'TD1 (CEI / Carte ID)';
      var l1 = (lines[0] + '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 30);
      var l2 = (lines[1] + '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 30);
      var l3 = (lines[2] + '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 30);
      docCode = l1.slice(0, 2); issuer = l1.slice(2, 5);
      docRaw = l1.slice(5, 14); docCd = l1[14]; opt1 = l1.slice(15, 30);
      birthRaw = l2.slice(0, 6); birthCd = l2[6]; sex = l2[7];
      expRaw = l2.slice(8, 14); expCd = l2[14]; nat = l2.slice(15, 18); opt2 = l2.slice(18, 29);
      namesRaw = l3;
    } else if (lines[0].length >= 42) {
      // TD3 (Pașaport 2×44)
      format = 'TD3 (Pașaport)';
      var p1 = (lines[0] + '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 44);
      var p2 = (lines[1] + '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 44);
      docCode = p1.slice(0, 2); issuer = p1.slice(2, 5); namesRaw = p1.slice(5, 44);
      docRaw = p2.slice(0, 9); docCd = p2[9]; nat = p2.slice(10, 13);
      birthRaw = p2.slice(13, 19); birthCd = p2[19]; sex = p2[20];
      expRaw = p2.slice(21, 27); expCd = p2[27]; opt1 = p2.slice(28, 42);
    } else {
      // TD2 (CI românească clasică 2×36)
      format = 'TD2 (CI România)';
      var c1 = (lines[0] + '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 36);
      var c2 = (lines[1] + '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 36);
      docCode = c1.slice(0, 2); issuer = c1.slice(2, 5); namesRaw = c1.slice(5, 36);
      docRaw = c2.slice(0, 9); docCd = c2[9]; nat = c2.slice(10, 13);
      birthRaw = c2.slice(13, 19); birthCd = c2[19]; sex = c2[20];
      expRaw = c2.slice(21, 27); expCd = c2[27]; opt1 = c2.slice(28, 35);
    }

    var nameSplit = namesRaw.split('<<');
    var lastName = titleCaseRo(cleanNamePart(nameSplit[0] || ''));
    var firstName = titleCaseRo(cleanNamePart(nameSplit.slice(1).join(' ')));
    var sn = splitRoSeriesNum(docRaw);
    var birth = parseMrzDate(birthRaw, false);
    var exp = parseMrzDate(expRaw, true);

    var checks = {
      docNumber: mrzCheckDigit(docRaw) === docCd,
      birthDate: mrzCheckDigit(birthRaw) === birthCd,
      expiryDate: mrzCheckDigit(expRaw) === expCd
    };

    // Reconstruire CNP românesc dacă e document ROU și avem cifrele opționale
    var cnp = '';
    var optDigits = (opt1 + opt2).replace(/\D/g, '');
    if (issuer === 'ROU' || nat === 'ROU') {
      if (optDigits.length >= 13) {
        var cand13 = optDigits.slice(0, 13);
        if (parseCNP(cand13).valid) cnp = cand13;
      } else if (optDigits.length >= 7 && birth) {
        // CI clasică RO TD2: opt1 conține S + JJNNNC (7 cifre) sau JJNNNC (6 cifre)
        var sDigit = optDigits[0];
        var tail6 = optDigits.slice(1, 7);
        var built = sDigit + birthRaw + tail6;
        if (built.length === 13 && parseCNP(built).valid) {
          cnp = built;
        } else {
          // Încercăm S dedus din sex + secol + birthRaw + primele 6 cifre din opt1
          var sGuess = birth.year >= 2000 ? (sex === 'M' ? '5' : '6') : (sex === 'M' ? '1' : '2');
          var built2 = sGuess + birthRaw + optDigits.slice(0, 6);
          if (built2.length === 13 && parseCNP(built2).valid) cnp = built2;
        }
      }
    }

    var age = birth ? calcAge(birth.year, birth.month, birth.day) : null;
    var expired = exp ? (exp.dateObj.getTime() < new Date().setHours(0, 0, 0, 0)) : false;
    var docLabel = docCode.startsWith('P') ? 'Pașaport' : (format.indexOf('TD1') === 0 ? 'C.E.I.' : 'C.I.');
    var natLabel = (nat === 'ROU' || issuer === 'ROU') ? 'Română' : (nat || issuer);

    return {
      valid: !!(lastName && docRaw.replace(/</g, '')),
      checksPassed: checks.docNumber && checks.birthDate && checks.expiryDate,
      checks: checks,
      format: format,
      docType: docLabel,
      issuer: issuer.replace(/</g, ''),
      docSeries: sn.series,
      docNumber: sn.number,
      lastName: lastName,
      firstName: firstName,
      fullName: (lastName + ' ' + firstName).trim(),
      nationality: natLabel,
      citizenship: natLabel,
      sex: sex === 'M' || sex === 'F' ? sex : '',
      birthDate: birth ? birth.formatted : '',
      expiryDate: exp ? exp.formatted : '',
      expired: expired,
      age: age,
      minorStatus: minorStatusFromAge(age),
      cnp: cnp,
      cnpInfo: cnp ? parseCNP(cnp) : null
    };
  }

  /* ---------- 3. Validator & Decodor VIN (Serie șasiu — ISO 3779) ---------- */
  var VIN_TRANS = {
    A:1,B:2,C:3,D:4,E:5,F:6,G:7,H:8,J:1,K:2,L:3,M:4,N:5,P:7,R:9,
    S:2,T:3,U:4,V:5,W:6,X:7,Y:8,Z:9
  };
  var VIN_WEIGHTS = [8,7,6,5,4,3,2,10,0,9,8,7,6,5,4,3,2];
  var VIN_YEARS = 'ABCDEFGHJKLMNPRSTVWXY123456789';
  var WMI_PREFIX = {
    'UU':'România (Dacia / Ford RO)', 'W':'Germania', 'VF':'Franța', 'VR':'Franța',
    'ZA':'Italia', 'Z':'Italia', 'VS':'Spania', 'TM':'Cehia (Škoda)', 'TS':'Ungaria',
    'SU':'Polonia', 'SA':'Marea Britanie', 'SJ':'Marea Britanie', 'YS':'Suedia',
    'YV':'Suedia', 'NL':'Turcia', 'NM':'Turcia', 'J':'Japonia', 'K':'Coreea de Sud',
    'L':'China', '1':'SUA', '2':'Canada', '3':'Mexic', '4':'SUA', '5':'SUA', 'X':'Rusia / CSI'
  };
  function parseVIN(raw) {
    var v = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (v.length !== 17) {
      return { valid: false, error: 'Seria VIN trebuie să aibă exact 17 caractere (ai introdus ' + v.length + ').', vin: v };
    }
    if (/[IOQ]/.test(v)) {
      return { valid: false, error: 'Seria VIN nu poate conține literele I, O sau Q (posibilă eroare de citire / falsificare).', vin: v };
    }
    var sum = 0;
    for (var i = 0; i < 17; i++) {
      var ch = v[i];
      var val = /\d/.test(ch) ? Number(ch) : (VIN_TRANS[ch] || 0);
      sum += val * VIN_WEIGHTS[i];
    }
    var rem = sum % 11;
    var expected = rem === 10 ? 'X' : String(rem);
    var checkOk = v[8] === expected;
    var yIdx = VIN_YEARS.indexOf(v[9]);
    var year1 = yIdx >= 0 ? (2010 + yIdx) : null;
    var yearAlt = year1 && year1 > 2029 ? year1 - 30 : (year1 ? year1 - 30 : null);
    var wmi = v.slice(0, 3);
    var region = WMI_PREFIX[v.slice(0, 2)] || WMI_PREFIX[v[0]] || 'Altă țară (' + wmi + ')';
    return {
      valid: true,
      checkDigitOk: checkOk,
      checkNote: checkOk
        ? 'Cifra de control (poz. 9) este validă.'
        : 'Cifra de control ISO (poz. 9) nu corespunde standardului NA (' + expected + ') — normal pentru multe vehicule UE (VW/Dacia/BMW), verifică în RAR/e-CIV.',
      vin: v,
      wmi: wmi, vds:v.slice(3,9), vis:v.slice(9), plant:v[10], sequence:v.slice(11), yearCode:v[9],
      region: region,
      yearGuess: year1 ? (year1 <= 2028 ? String(year1) + ' (sau ' + yearAlt + ')' : String(yearAlt)) : 'Necunoscut'
    };
  }

  /* ---------- 4. Auto-corecție ICAO 9303 pentru ieșiri OCR zgomotoase ---------- */
  function fixDigits(s) {
    return String(s || '').toUpperCase()
      .replace(/[ODQ]/g, '0').replace(/[ILT]/g, '1').replace(/Z/g, '2')
      .replace(/S/g, '5').replace(/G/g, '6').replace(/B/g, '8');
  }
  function fixAlpha(s) {
    return String(s || '').toUpperCase()
      .replace(/0/g, 'O').replace(/1/g, 'I').replace(/2/g, 'Z')
      .replace(/5/g, 'S').replace(/8/g, 'B');
  }
  function fixSex(ch) {
    if (ch === 'M' || ch === 'F' || ch === '<') return ch;
    if (ch === 'H' || ch === 'N' || ch === 'W') return 'M';
    if (ch === 'E' || ch === 'P') return 'F';
    return ch;
  }
  function fixIssuer(s) {
    var a = fixAlpha(s);
    if (/^R[O0Q][UUV]$/.test(a)) return 'ROU';
    return a;
  }
  function repairMrzCandidate(lines) {
    if (lines.length === 3) {
      // TD1 (3 x 30)
      var a1 = (lines[0] + '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 30);
      var a2 = (lines[1] + '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 30);
      var a3 = (lines[2] + '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 30);
      var d1 = fixAlpha(a1.slice(0, 2)).replace(/^1D$/, 'ID') + fixIssuer(a1.slice(2, 5)) + a1.slice(5, 14) + fixDigits(a1[14]) + a1.slice(15, 30);
      var d2 = fixDigits(a2.slice(0, 7)) + fixSex(a2[7]) + fixDigits(a2.slice(8, 15)) + fixIssuer(a2.slice(15, 18)) + a2.slice(18, 30);
      var d3 = fixAlpha(a3);
      return [d1, d2, d3].join('\n');
    }
    var len = Math.max(lines[0].length, lines[1].length) >= 40 ? 44 : 36;
    var pad = '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<';
    var l1 = (lines[0] + pad).slice(0, len);
    var l2 = (lines[1] + pad).slice(0, len);
    var docPrefix = fixAlpha(l1.slice(0, 2));
    if (docPrefix === '1D' || docPrefix === 'LD' || docPrefix === 'IO') docPrefix = 'ID';
    if (docPrefix === 'P0' || docPrefix === 'PO') docPrefix = 'P<';
    var iss = fixIssuer(l1.slice(2, 5));
    var nameZone = fixAlpha(l1.slice(5, len));
    var r1 = docPrefix + iss + nameZone;

    // Linie 2: doc(0..9) + cd(9) + nat(10..13) + birth(13..19) + cd(19) + sex(20) + exp(21..27) + cd(27) + opt(28..)
    var docZone = l2.slice(0, 9);
    // Pe CI RO (TD2), primele 2 caractere sunt seria (litere), urmate de 6 cifre + '<'
    if (len === 36 && iss === 'ROU') {
      docZone = fixAlpha(docZone.slice(0, 2)) + fixDigits(docZone.slice(2, 8)) + (docZone[8] === '<' ? '<' : fixDigits(docZone[8]));
    }
    var docCd = fixDigits(l2[9]);
    var nat = fixIssuer(l2.slice(10, 13));
    var birth = fixDigits(l2.slice(13, 20));
    var sex = fixSex(l2[20]);
    var exp = fixDigits(l2.slice(21, 28));
    var opt = l2.slice(28, len);
    if (len === 36 && (iss === 'ROU' || nat === 'ROU')) {
      opt = fixDigits(opt.slice(0, 7)) + fixDigits(opt.slice(7));
    }
    var r2 = docZone + docCd + nat + birth + sex + exp + opt;
    return r1 + '\n' + r2;
  }

  function scoreMrzResult(r) {
    if (!r || !r.valid) return -1;
    var sc = 10;
    if (r.checks && r.checks.docNumber) sc += 8;
    if (r.checks && r.checks.birthDate) sc += 8;
    if (r.checks && r.checks.expiryDate) sc += 8;
    if (r.checksPassed) sc += 15;
    if (r.cnp) sc += 12;
    if (r.issuer === 'ROU' || r.nationality === 'Română') sc += 3;
    if (r.firstName && r.lastName) sc += 4;
    if (r.birthDate && r.expiryDate) sc += 4;
    return sc;
  }

  function extractBestMrzFromText(rawText) {
    var cleaned = String(rawText || '')
      .toUpperCase()
      .replace(/[«»‹›]/g, '<')
      .replace(/[|!]/g, 'I')
      .split(/\r?\n/)
      .map(function (l) { return l.replace(/\s+/g, '').replace(/[^A-Z0-9<]/g, ''); })
      .filter(function (l) { return l.length >= 24 && l.length <= 54; });

    if (cleaned.length < 2) return null;

    var best = null;
    function consider(rawLines) {
      var variants = [rawLines.join('\n'), repairMrzCandidate(rawLines)];
      for (var v = 0; v < variants.length; v++) {
        var parsed = parseMRZ(variants[v]);
        var sc = scoreMrzResult(parsed);
        if (sc > 0 && (!best || sc > best.score)) {
          best = { score: sc, mrzText: variants[v], parsed: parsed };
        }
      }
    }

    for (var i = 0; i < cleaned.length - 1; i++) {
      consider([cleaned[i], cleaned[i + 1]]);
      if (i < cleaned.length - 2) {
        consider([cleaned[i], cleaned[i + 1], cleaned[i + 2]]);
      }
    }
    return best;
  }

  /* ---------- 5. Pre-procesare imagine & Motor OCR-B 100% local ---------- */
  var ocrScriptPromise = null;
  var ocrWorkerPromise = null;

  function loadLocalTesseractScript() {
    if (typeof window === 'undefined') return Promise.reject(new Error('Browser required'));
    if (window.Tesseract && typeof window.Tesseract.createWorker === 'function') return Promise.resolve(window.Tesseract);
    if (ocrScriptPromise) return ocrScriptPromise;
    ocrScriptPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = new URL('./vendor/ocr/tesseract.min.js', window.location.href).href;
      s.async = true;
      s.onload = function () {
        if (window.Tesseract) resolve(window.Tesseract);
        else reject(new Error('Motorul OCR local nu a putut fi inițializat.'));
      };
      s.onerror = function () {
        ocrScriptPromise = null;
        reject(new Error('Nu am putut încărca motorul OCR local (vendor/ocr/tesseract.min.js).'));
      };
      document.head.appendChild(s);
    });
    return ocrScriptPromise;
  }

  function getOcrWorker(onProgress) {
    if (ocrWorkerPromise) return ocrWorkerPromise;
    ocrWorkerPromise = loadLocalTesseractScript().then(async function (T) {
      var base = new URL('./vendor/ocr/', window.location.href).href;
      var path = base + 'worker.min.js', language = 'ocrb';
      if (location.protocol === 'file:' || document.documentElement.dataset.portable) {
        if (!window.portableOCR) await new Promise(function(resolve,reject){
          var script = document.createElement('script');
          script.onload = resolve;
          script.onerror = function(){reject(new Error('Lipsește pachetul OCR. Extrage arhiva completă.'));};
          script.src = base + 'portable.js';
          document.head.appendChild(script);
        });
        var bundle = window.portableOCR;
        // file:// workers cannot fetch a sibling model. Serve only the packaged OCR-B bytes.
        var localModel = 'self.fetch=async url=>{if(!String(url).endsWith("/ocrb.traineddata.gz")) throw Error("Resursă OCR necunoscută");return new Response(Uint8Array.from(atob("' + bundle.language + '"),c=>c.charCodeAt(0)));};\n';
        path = URL.createObjectURL(new Blob([localModel,bundle.workerCode], {type:'application/javascript'}));
      }
      return T.createWorker(language, 1, {
        workerPath: path, workerBlobURL: false,
        corePath: base + 'tesseract-core-lstm.wasm.js',
        langPath: base.replace(/\/$/, ''),
        gzip: true,
        logger: function (m) {
          if (typeof onProgress === 'function' && m && m.status) {
            onProgress(m.status, Math.round((m.progress || 0) * 100));
          }
        }
      }).then(function (worker) {
        return worker.setParameters({
          tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<',
          tessedit_pageseg_mode: '6',
          preserve_interword_spaces: '0'
        }).then(function () { return worker; });
      });
    }).catch(function (err) {
      ocrWorkerPromise = null;
      throw err;
    });
    return ocrWorkerPromise;
  }

  function preprocessCanvas(srcCanvas, mode) {
    var w = srcCanvas.width, h = srcCanvas.height;
    var ctx = srcCanvas.getContext('2d', { willReadFrequently: true });
    var img = ctx.getImageData(0, 0, w, h);
    var d = img.data;
    var n = w * h;
    var gray = new Uint8Array(n);
    var hist = new Uint32Array(256);

    for (var i = 0, p = 0; i < n; i++, p += 4) {
      var g = (d[p] * 77 + d[p + 1] * 150 + d[p + 2] * 29) >> 8;
      gray[i] = g;
      hist[g]++;
    }

    // Contrast stretch (2% - 98%) pentru a elimina fundalul colorat / reflexiile
    var lo = 0, hi = 255, acc = 0, loCut = n * 0.02, hiCut = n * 0.98;
    for (var b = 0; b < 256; b++) { acc += hist[b]; if (acc >= loCut) { lo = b; break; } }
    acc = 0;
    for (var b2 = 255; b2 >= 0; b2--) { acc += hist[b2]; if (acc >= n - hiCut) { hi = b2; break; } }
    var span = Math.max(16, hi - lo);

    if (mode === 'adaptive') {
      // Integral image pentru prag local rapid (elimină holograme și umbre inegale)
      var norm = new Uint8Array(n);
      var integ = new Float64Array((w + 1) * (h + 1));
      var stride = w + 1;
      for (var y = 0; y < h; y++) {
        var rowSum = 0;
        for (var x = 0; x < w; x++) {
          var idx = y * w + x;
          var v = Math.max(0, Math.min(255, Math.round(((gray[idx] - lo) * 255) / span)));
          norm[idx] = v;
          rowSum += v;
          integ[(y + 1) * stride + (x + 1)] = integ[y * stride + (x + 1)] + rowSum;
        }
      }
      var rad = Math.max(12, Math.round(h * 0.14));
      for (var y2 = 0; y2 < h; y2++) {
        var y0 = Math.max(0, y2 - rad), y1 = Math.min(h - 1, y2 + rad);
        for (var x2 = 0; x2 < w; x2++) {
          var x0 = Math.max(0, x2 - rad), x1 = Math.min(w - 1, x2 + rad);
          var area = (x1 - x0 + 1) * (y1 - y0 + 1);
          var sum = integ[(y1 + 1) * stride + (x1 + 1)]
                  - integ[y0 * stride + (x1 + 1)]
                  - integ[(y1 + 1) * stride + x0]
                  + integ[y0 * stride + x0];
          var mean = sum / area;
          var idx2 = y2 * w + x2;
          var bw = norm[idx2] < (mean - 14) ? 0 : 255;
          var p2 = idx2 * 4;
          d[p2] = d[p2 + 1] = d[p2 + 2] = bw;
          d[p2 + 3] = 255;
        }
      }
    } else {
      // Contrast grayscale + ușor gamma pentru litere închise la culoare
      for (var i2 = 0, p3 = 0; i2 < n; i2++, p3 += 4) {
        var v2 = Math.max(0, Math.min(255, Math.round(((gray[i2] - lo) * 255) / span)));
        v2 = v2 < 120 ? Math.max(0, Math.round(v2 * 0.65)) : Math.min(255, Math.round(120 + (v2 - 120) * 1.15));
        d[p3] = d[p3 + 1] = d[p3 + 2] = v2;
        d[p3 + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return srcCanvas;
  }

  function makeCropCanvas(source, srcW, srcH, rx, ry, rw, rh, rotDeg) {
    var sx = Math.round(srcW * rx), sy = Math.round(srcH * ry);
    var sw = Math.max(20, Math.round(srcW * rw)), sh = Math.max(20, Math.round(srcH * rh));
    var scale = sw < 1100 ? Math.min(2.4, 1200 / sw) : (sw > 1600 ? 1400 / sw : 1);
    var tw = Math.round(sw * scale), th = Math.round(sh * scale);
    var c = document.createElement('canvas');
    var pad = 20;
    if (rotDeg === 90 || rotDeg === 270) {
      c.width = th + pad * 2;
      c.height = tw + pad * 2;
    } else {
      c.width = tw + pad * 2;
      c.height = th + pad * 2;
    }
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.save();
    ctx.translate(c.width / 2, c.height / 2);
    if (rotDeg) ctx.rotate((rotDeg * Math.PI) / 180);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(source, sx, sy, sw, sh, -tw / 2, -th / 2, tw, th);
    ctx.restore();
    return c;
  }

  async function scanMrzFromVideo(videoEl, onProgress) {
    if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) return null;
    var worker = await getOcrWorker(onProgress);
    var vw = videoEl.videoWidth, vh = videoEl.videoHeight;
    // Potrivim exact poziția ghidajului verde (.op-cam-guide: left 5%, right 5%, bottom 12%, height 32%)
    var passes = [
      { rx: 0.03, ry: 0.50, rw: 0.94, rh: 0.42, mode: 'adaptive' },
      { rx: 0.03, ry: 0.50, rw: 0.94, rh: 0.42, mode: 'contrast' }
    ];
    var best = null;
    for (var i = 0; i < passes.length; i++) {
      var p = passes[i];
      var canvas = makeCropCanvas(videoEl, vw, vh, p.rx, p.ry, p.rw, p.rh, 0);
      preprocessCanvas(canvas, p.mode);
      var res = await worker.recognize(canvas);
      var txt = (res && res.data && res.data.text) || '';
      var cand = extractBestMrzFromText(txt);
      if (cand && (!best || cand.score > best.score)) best = cand;
      if (best && best.parsed && best.parsed.checksPassed) break;
    }
    return best;
  }

  async function scanMrzFromImageSource(imgEl, onProgress) {
    var sw = imgEl.naturalWidth || imgEl.width;
    var sh = imgEl.naturalHeight || imgEl.height;
    if (!sw || !sh) return null;
    var worker = await getOcrWorker(onProgress);

    // Dacă poza e portret (sh > sw * 1.15), încercăm și rotații 270°/90° + benzile de jos + imaginea întreagă
    var isPortrait = sh > sw * 1.15;
    var passes = isPortrait
      ? [
          { rx: 0.0, ry: 0.62, rw: 1.0, rh: 0.38, rot: 0, mode: 'adaptive' },
          { rx: 0.0, ry: 0.0, rw: 1.0, rh: 1.0, rot: 0, mode: 'adaptive' },
          { rx: 0.0, ry: 0.0, rw: 1.0, rh: 1.0, rot: 270, mode: 'adaptive' },
          { rx: 0.0, ry: 0.0, rw: 1.0, rh: 1.0, rot: 90, mode: 'adaptive' },
          { rx: 0.0, ry: 0.55, rw: 1.0, rh: 0.45, rot: 0, mode: 'contrast' }
        ]
      : [
          { rx: 0.0, ry: 0.58, rw: 1.0, rh: 0.42, rot: 0, mode: 'adaptive' },
          { rx: 0.0, ry: 0.52, rw: 1.0, rh: 0.48, rot: 0, mode: 'contrast' },
          { rx: 0.0, ry: 0.0, rw: 1.0, rh: 1.0, rot: 0, mode: 'adaptive' },
          { rx: 0.0, ry: 0.0, rw: 1.0, rh: 1.0, rot: 0, mode: 'contrast' }
        ];

    // Include a centered card inside a larger photograph and an upside-down scan.
    passes.splice(1,0,{rx:.1,ry:.32,rw:.8,rh:.5,rot:0,mode:'contrast'});
    passes.push({rx:0,ry:0,rw:1,rh:1,rot:180,mode:'contrast'});
    var best = null;
    for (var i = 0; i < passes.length; i++) {
      var p = passes[i];
      if (typeof onProgress === 'function') onProgress('Analizez zona MRZ (pas ' + (i + 1) + '/' + passes.length + ')', Math.round(((i + 0.5) / passes.length) * 100));
      var canvas = makeCropCanvas(imgEl, sw, sh, p.rx, p.ry, p.rw, p.rh, p.rot);
      preprocessCanvas(canvas, p.mode);
      var res = await worker.recognize(canvas);
      var txt = (res && res.data && res.data.text) || '';
      var cand = extractBestMrzFromText(txt);
      if (cand && (!best || cand.score > best.score)) best = cand;
      if (best && best.parsed && best.parsed.checksPassed) break;
    }
    return best;
  }

  function scanMrzFromFile(file, onProgress) {
    return new Promise(function (resolve, reject) {
      if (!file) { resolve(null); return; }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        scanMrzFromImageSource(img, onProgress).then(function (r) {
          URL.revokeObjectURL(url);
          resolve(r);
        }, function (err) {
          URL.revokeObjectURL(url);
          reject(err);
        });
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('Fișierul ales nu este o imagine validă.'));
      };
      img.src = url;
    });
  }

  return {
    COUNTIES: COUNTIES,
    parseCNP: parseCNP,
    parseMRZ: parseMRZ,
    parseVIN: parseVIN,
    extractBestMrzFromText: extractBestMrzFromText,
    getOcrWorker: getOcrWorker,
    scanMrzFromVideo: scanMrzFromVideo,
    scanMrzFromImageSource: scanMrzFromImageSource,
    scanMrzFromFile: scanMrzFromFile
  };
});
