/* Teste unitare offline pentru Modulul Operativ:
   - Decodor/Validator CNP România (adult, minor <14, minor 14–18, cifră de control invalidă)
   - Parser MRZ ICAO 9303 (TD2 CI România, TD1 CEI, TD3 Pașaport) + reconstruire CNP
   - Validator VIN auto (ISO 3779)
   - Integritate bază de date legislație, modele PV pe arme, proceduri și linkuri Verificări */
'use strict';

const assert = require('assert');
const Scanners = require('../modules/operative-scanners.js');
const Data = require('../modules/operative-data.js');
const Guides = require('../modules/operative-guides.js');
const Laws = require('../modules/operative-laws.js');

function calcCnp(first12) {
  const w = [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9];
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(first12[i]) * w[i];
  const r = sum % 11;
  return first12 + String(r === 10 ? 1 : r);
}

const refDate = new Date(2026, 11, 10); // 10.12.2026

// 1. CNP valid adult (născut 15.05.1990, București Sector 1)
const cnpAdult = calcCnp('190051541001');
const rAdult = Scanners.parseCNP(cnpAdult, refDate);
assert.strictEqual(rAdult.valid, true, 'Adult CNP should be valid');
assert.strictEqual(rAdult.sex, 'M');
assert.strictEqual(rAdult.birthDate, '15.05.1990');
assert.strictEqual(rAdult.county, 'București Sector 1');
assert.strictEqual(rAdult.minorStatus, 'adult');

// 2. CNP minor 14–18 ani (născut 20.03.2010 → 16 ani în dec 2026)
const cnp16 = calcCnp('510032012002');
const r16 = Scanners.parseCNP(cnp16, refDate);
assert.strictEqual(r16.valid, true);
assert.strictEqual(r16.minorStatus, '14to18');
assert.strictEqual(r16.age, 16);
assert.strictEqual(r16.county, 'Cluj');

// 3. CNP minor < 14 ani (născut 10.06.2015 → 11 ani în dec 2026)
const cnp11 = calcCnp('615061040003');
const r11 = Scanners.parseCNP(cnp11, refDate);
assert.strictEqual(r11.valid, true);
assert.strictEqual(r11.sex, 'F');
assert.strictEqual(r11.minorStatus, 'under14');

// 4. CNP cu cifră de control greșită
const badCnp = cnpAdult.slice(0, 12) + String((Number(cnpAdult[12]) + 1) % 10);
const rBad = Scanners.parseCNP(badCnp, refDate);
assert.strictEqual(rBad.valid, false, 'Bad checksum CNP must fail');

// 5. MRZ TD2 CI România + reconstruire CNP valid
function mrzCd(str) {
  const w = [7, 3, 1];
  let sum = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const v = ch === '<' ? 0 : (ch >= '0' && ch <= '9' ? ch.charCodeAt(0) - 48 : ch.charCodeAt(0) - 55);
    sum += v * w[i % 3];
  }
  return String(sum % 10);
}
const docTd2 = 'RX123456<';
const bTd2 = '900515';
const eTd2 = '320515';
const optTd2 = cnpAdult[0] + cnpAdult.slice(7, 13); // S + JJNNNC
const line1Td2 = 'IDROUPOPESCU<<ANDREI<<<<<<<<<<<<<<<<';
const line2Td2 = docTd2 + mrzCd(docTd2) + 'ROU' + bTd2 + mrzCd(bTd2) + 'M' + eTd2 + mrzCd(eTd2) + optTd2 + '0';
const rTd2 = Scanners.parseMRZ(line1Td2 + '\n' + line2Td2);
assert.strictEqual(rTd2.valid, true, 'TD2 RO CI should parse');
assert.strictEqual(rTd2.checksPassed, true, 'TD2 check digits should pass');
assert.strictEqual(rTd2.lastName, 'Popescu');
assert.strictEqual(rTd2.firstName, 'Andrei');
assert.strictEqual(rTd2.docSeries, 'RX');
assert.strictEqual(rTd2.docNumber, '123456');
assert.strictEqual(rTd2.cnp, cnpAdult, 'TD2 should reconstruct valid RO CNP');

// 6. MRZ TD3 Pașaport
const pDoc = '065432109';
const pLine1 = 'P<ROUIONESCU<<ELENA<<<<<<<<<<<<<<<<<<<<<<<<<';
const pLine2 = pDoc + mrzCd(pDoc) + 'ROU' + '950820' + mrzCd('950820') + 'F' + '340820' + mrzCd('340820') + '<<<<<<<<<<<<<<00';
const rTd3 = Scanners.parseMRZ(pLine1 + '\n' + pLine2);
assert.strictEqual(rTd3.valid, true);
assert.strictEqual(rTd3.checksPassed, true);
assert.strictEqual(rTd3.docType, 'Pașaport');
assert.strictEqual(rTd3.fullName, 'Ionescu Elena');

// 7. MRZ TD1 CEI (3x30)
const t1Doc = 'CA987654<';
const t1L1 = 'IDROU' + t1Doc + mrzCd(t1Doc) + cnpAdult + '<<';
const t1L2 = '900515' + mrzCd('900515') + 'M' + '350515' + mrzCd('350515') + 'ROU<<<<<<<<<<<0';
const t1L3 = 'POPESCU<<ANDREI<<<<<<<<<<<<<<<';
const rTd1 = Scanners.parseMRZ([t1L1, t1L2, t1L3].join('\n'));
assert.strictEqual(rTd1.valid, true);
assert.strictEqual(rTd1.checksPassed, true);
assert.strictEqual(rTd1.docType, 'C.E.I.');
assert.strictEqual(rTd1.cnp, cnpAdult);

// 8. VIN valid & invalid
const rVinOk = Scanners.parseVIN('UU1HSDJ9F54321098');
assert.strictEqual(rVinOk.valid, true);
assert.ok(rVinOk.region.includes('România'));
const rVinBad = Scanners.parseVIN('UU1HSDJ9I54321098'); // conține I interzis
assert.strictEqual(rVinBad.valid, false);

// 9. Integritate dataset Operativ (toate cele 7 modele PV inclusiv Silvic)
assert.ok(Array.isArray(Data.BRANCHES) && Data.BRANCHES.length >= 6, 'At least 6 branches');
assert.ok(Data.PV_MODELS && Data.PV_MODELS.igpf && Data.PV_MODELS.rutiera && Data.PV_MODELS.silvic && Data.PV_MODELS.op && Data.PV_MODELS.igjr && Data.PV_MODELS.igsu && Data.PV_MODELS.general, 'All 7 PV models including silvic present');
assert.strictEqual(Data.PV_MODELS.silvic.hasSilvicBlock, true, 'Silvic PV model must have hasSilvicBlock');
assert.strictEqual(Data.PV_MODELS.rutiera.hasRadarBlock, true, 'Rutiera PV model must have hasRadarBlock');
assert.ok(Data.PV_MODELS.rutiera.name.includes('125/2018'), 'Rutiera model must point to Ordinul MAI 125/2018');
Object.keys(Data.PV_MODELS).forEach(function (id) {
  const model = Data.PV_MODELS[id];
  assert.strictEqual(model.formVerifiedCurrent, false, 'Do not mark an unverified PV form as official/current: ' + id);
  assert.ok(model.formStatus && model.formStatus.length > 30, 'Every PV form must explain its verification status: ' + id);
  if (id === 'silvic') {
    assert.strictEqual(model.exemplars, 3, 'Silvic PV has 3 copies expressly set by Legea 171/2010 art. 42(1)');
    assert.ok(model.formSourceUrl && model.formSourceUrl.includes('legislatie.just.ro'), 'Silvic model must cite the official Portal Legislativ source');
    assert.strictEqual(model.formVerifiedCurrent, false, 'Silvic form remains blocked until facsimile layout is checked');
    assert.strictEqual(model.defaultSeries, 'CCS', 'Silvic series must follow Anexa 1');
  } else {
    assert.strictEqual(model.exemplars, null, 'Do not assume a copy count before reading the official form: ' + id);
  }
});
assert.ok(!Data.PV_MODELS.igpf.name.includes('PDF oficial'), 'IGPF archived PDF must not be presented as current official form without verification');
assert.strictEqual(Data.PV_MODELS.op.hasOpBlock, true, 'OP PV model must have hasOpBlock');
assert.strictEqual(Data.PV_MODELS.igjr.hasIgjrBlock, true, 'IGJR PV model must have hasIgjrBlock');
assert.strictEqual(Data.PV_MODELS.igsu.hasIsuBlock, true, 'IGSU PV model must have hasIsuBlock');
assert.ok(Array.isArray(Data.OFFENSES) && Data.OFFENSES.length >= 20, 'At least 20 curated offenses');
Data.OFFENSES.forEach(function (o) {
  assert.ok(o.id && o.law && o.prevArt && o.sancArt && o.title && o.lawUrl && o.source, 'Offense missing mandatory fields: ' + o.id);
  assert.ok(o.lawUrl.startsWith('https://'), 'Offense lawUrl must be https: ' + o.id);
});
assert.ok(Array.isArray(Data.PROCEDURES) && Data.PROCEDURES.length >= 6, 'Procedures present');
assert.ok(Array.isArray(Data.VERIFIERS) && Data.VERIFIERS.length >= 10, 'Verifiers present');
assert.ok(Guides.CHAPTERS.length >= 15, 'Operative guide library must have at least 15 chapters');
['l143', 'l194', 'l205'].forEach(function (id) {
  assert.ok(Laws.ACTS.some(function (act) { return act.id === id && /^https:\/\//.test(act.url); }), 'New guide act must have an official source URL: ' + id);
});
Guides.CHAPTERS.forEach(function (chapter) {
  assert.ok(['in-review', 'partial', 'draft', 'verified'].includes(chapter.reviewStatus), 'Every guide chapter must declare its review status: ' + chapter.id);
});
assert.ok(Array.isArray(Guides.FIELD_PROCEDURES) && Guides.FIELD_PROCEDURES.length >= 4, 'End-to-end field procedures must be available separately from PV guides and checklists');
Guides.FIELD_PROCEDURES.forEach(function (procedure) {
  assert.ok(procedure.id && procedure.title && procedure.summary && procedure.scope && procedure.roles, 'Field procedure missing core metadata: ' + procedure.id);
  assert.ok(['in-review', 'partial', 'draft', 'verified'].includes(procedure.reviewStatus), 'Every field procedure must declare its review status: ' + procedure.id);
  assert.ok(Array.isArray(procedure.branch) && procedure.branch.length, 'Field procedure must declare applicable branches: ' + procedure.id);
  assert.ok(Array.isArray(procedure.stages) && procedure.stages.length >= 5, 'Field procedure must cover the full case lifecycle: ' + procedure.id);
  procedure.stages.forEach(function (stage, index) {
    assert.ok(stage.title && stage.objective && Array.isArray(stage.actions) && stage.actions.length, 'Procedure stage incomplete: ' + procedure.id + ':' + index);
    assert.ok(stage.record && stage.next, 'Procedure stage must specify record and next step: ' + procedure.id + ':' + index);
  });
  assert.ok(Array.isArray(procedure.closingChecks) && procedure.closingChecks.length, 'Procedure must have closure checks: ' + procedure.id);
  (procedure.sourceUrls || []).forEach(function (url) {
    assert.ok(url.startsWith('https://legislatie.just.ro/'), 'Procedure sources must be official Portal Legislativ URLs: ' + procedure.id);
  });
});

const pvUiSource = require('fs').readFileSync(require('path').join(__dirname, '../modules/operative-pv.js'), 'utf8');
assert.ok(pvUiSource.includes('guideBranch'), 'Guides must have a dedicated single-branch filter');
assert.ok(pvUiSource.includes('data-ver-cat'), 'Verifier hub must expose category filters');
assert.ok(pvUiSource.includes('data-pv-zoom'), 'PV preview must expose zoom controls');
assert.ok(pvUiSource.includes('hasAudioVideoProof'), 'PV validation must support the audio-video exception in OG 2/2001 art. 19(4)');
assert.ok(!pvUiSource.includes('Anexa 1A HG 1391/2006'), 'Do not label the current road PV with the superseded form reference');
assert.ok(pvUiSource.includes('formularul oficial curent nu a fost verificat'), 'Printing must be blocked until a current official facsimile is verified');
assert.ok(pvUiSource.includes('Nu generăm și nu tipărim o machetă în locul formularului oficial'), 'Unverified forms must not be shown as generated PV documents');
assert.ok(pvUiSource.includes('op-guide-cat') && pvUiSource.includes('op-context'), 'Guides must use one branch selector, compact category dropdown and current-location breadcrumb');
assert.ok(pvUiSource.includes('data-proc-mode=\"procedures\"') && pvUiSource.includes('data-field-procedure-id'), 'End-to-end procedures must have a dedicated UI mode and expandable procedure cards');
assert.ok(pvUiSource.includes('op-procedure-search') && pvUiSource.includes('op-procedure-branch'), 'End-to-end procedures must support search and structure filtering');
assert.ok(pvUiSource.includes("var mdlId = '';"), 'A new PV must not default to IGPF or another structure');
assert.ok(pvUiSource.includes('Number(mdl.exemplars) > 0'), 'PV printing must require the verified number of official copies');
assert.ok(pvUiSource.includes('var isOpen = opState.openGuideId === ch.id;'), 'Guide chapters must be collapsed by default');
const activityUiSource = require('fs').readFileSync(require('path').join(__dirname, '../modules/operative-activity.js'), 'utf8');
assert.ok(!/3 EXEMPLARE|3 exemplare|model fidel PDF oficial/i.test(activityUiSource), 'PV catalog must not claim unverified copy counts or official fidelity');
assert.ok(activityUiSource.includes('<details class="op-qg-box"'), 'Quick help must be collapsed by default');
const uxSource = require('fs').readFileSync(require('path').join(__dirname, '../modules/ux.js'), 'utf8');
assert.ok(uxSource.includes('scrollY') && uxSource.includes('restoreHistoryState'), 'Back navigation must restore the prior scroll position and inner Operativ state');
Data.VERIFIERS.forEach(function (v) {
  assert.ok(v.url.startsWith('https://'), 'Verifier URL must be https: ' + v.name);
});

// 10. Auto-corecție OCR zgomotos (1DROU -> IDROU, O->0, I->1, linii parazite)
const noisyOcr = [
  'ROMANIA CARTE DE IDENTITATE',
  '1DR0UP0PESCU<<ANDRE1<<<<<<<<<<<<<<<<',
  'TM123456<OROU95O4I21M3004124I3501290',
  'noise 123'
].join('\n');
const bestNoisy = Scanners.extractBestMrzFromText(noisyOcr);
assert.ok(bestNoisy && bestNoisy.parsed && bestNoisy.parsed.valid, 'Noisy OCR should be repaired & parsed');
assert.strictEqual(bestNoisy.parsed.checksPassed, true, 'Repaired MRZ should pass all ICAO check digits');
assert.strictEqual(bestNoisy.parsed.fullName, 'Popescu Andrei');
assert.strictEqual(bestNoisy.parsed.cnp, '1950412350129');

// 11. Căutare full-text cu rădăcini românești (exploziv, lemnos, arme, deșeu, viteză) + Ghiduri & Quiz
assert.ok(Laws.ACTS.length >= 20, 'At least 20 Romanian legal acts');
assert.ok(Laws.searchActs('exploziv').some(a => a.id === 'l126'), 'Searching "exploziv" must find Legea 126/1995');
assert.ok(Laws.searchActs('lemnos').some(a => a.id === 'l171'), 'Searching "lemnos" must find Legea 171/2010');
assert.ok(Laws.searchActs('arma').some(a => a.id === 'l295'), 'Searching "arma" must find Legea 295/2004');
assert.ok(Laws.searchActs('deseu').some(a => a.id === 'oug92'), 'Searching "deseu" must find OUG 92/2021');
const explMatches = Laws.EXTRA_OFFENSES.filter(o => Laws.matchesQuery([o.title, o.law, o.legalSummary, o.fieldGuide, o.keywords].join(' '), 'exploziv'));
assert.ok(explMatches.length >= 2, 'Searching "exploziv" must match both contravention and crime entries in Legea 126/1995');
const silvMatches = Laws.EXTRA_OFFENSES.filter(o => Laws.matchesQuery([o.title, o.law, o.legalSummary, o.fieldGuide, o.keywords].join(' '), 'materiale lemnoase'));
assert.ok(silvMatches.length >= 3, 'Searching "materiale lemnoase" must match Legea 171/2010 entries');
assert.ok(Laws.TIPIZATE.some(t => t.id === 'tpl-pv-silvic' && t.pvModel === 'silvic'), 'Silvic Tipizat must be present');
assert.ok(Array.isArray(Laws.RETRAINING_GUIDES) && Laws.RETRAINING_GUIDES.length >= 7, 'At least 7 retraining guides');
assert.ok(Array.isArray(Laws.RETRAINING_QUIZ) && Laws.RETRAINING_QUIZ.length >= 6, 'At least 6 retraining quiz questions');
Laws.RETRAINING_QUIZ.forEach(q => {
  assert.ok(q.q && Array.isArray(q.options) && q.options.length >= 3 && typeof q.correct === 'number' && q.explain, 'Quiz item valid: ' + q.id);
});

// 12. Enciclopedie OperativeGuides (15 Capitole, 12 Checklist-uri complexe, 20 Quiz) + Verificări SUMAL 2.0
assert.ok(Array.isArray(Guides.CHAPTERS) && Guides.CHAPTERS.length >= 15, 'At least 15 guide chapters');
Guides.CHAPTERS.forEach(ch => {
  assert.ok(ch.id && ch.title && ch.legalRef && Array.isArray(ch.rules) && ch.rules.length >= 4, 'Guide chapter valid: ' + ch.id);
});
assert.ok(Array.isArray(Guides.CHECKLISTS) && Guides.CHECKLISTS.length >= 12, 'At least 12 complex checklists');
Guides.CHECKLISTS.forEach(ck => {
  assert.ok(ck.id && ck.title && Array.isArray(ck.steps) && ck.steps.length >= 4, 'Checklist valid: ' + ck.id);
});
assert.ok(Array.isArray(Guides.QUIZ) && Guides.QUIZ.length >= 20, 'At least 20 quiz questions');
Guides.QUIZ.forEach(q => {
  assert.ok(q.id && q.cat && q.q && Array.isArray(q.options) && q.options.length >= 3 && typeof q.correct === 'number' && q.explain, 'OperativeGuides quiz valid: ' + q.id);
});
assert.ok(Data.VERIFIERS.length >= 25, 'At least 25 official verification portals');
assert.ok(Data.VERIFIERS.some(v => v.url.includes('inspectorulpadurii.ro')), 'SUMAL 2.0 / Inspectorul Pădurii must be in VERIFIERS');
assert.ok(Data.VERIFIERS.some(v => /sumal/i.test(v.name)), 'SUMAL portal must be in VERIFIERS');

console.log('✓ operative-regression.test.js: suite trecute (CNP, MRZ, OCR, VIN, 7 Modele PV + Silvic, ' + Guides.CHAPTERS.length + ' Ghiduri, ' + Guides.FIELD_PROCEDURES.length + ' Proceduri cap-coadă / ' + Guides.FIELD_PROCEDURES.reduce(function (n, p) { return n + p.stages.length; }, 0) + ' etape, ' + Guides.CHECKLISTS.length + ' Checklist-uri, ' + Guides.QUIZ.length + ' Quiz, ' + Data.VERIFIERS.length + ' Verificări + SUMAL 2.0).');
