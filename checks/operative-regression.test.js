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
const policePowersGuide = Guides.CHAPTERS.find(function (chapter) { return chapter.id === 'ch-legitimare-forta'; });
assert.ok(policePowersGuide, 'Police powers guide must exist');
assert.ok(policePowersGuide.legalRef.includes('32^1–32^13') && policePowersGuide.rules.some(function (rule) { return rule.includes('32^2'); }) && policePowersGuide.rules.some(function (rule) { return rule.includes('32^13'); }), 'Police powers guide must use the dedicated chapter numbering introduced for identification, control and coercive measures');
assert.ok(policePowersGuide.sourceUrls.some(function (url) { return url === 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/218282'; }), 'Police powers guide must link to the official republished Law 218/2002');
assert.ok(!/8\s*h|12\s*h|art\.\s*36|art\.\s*33|art\.\s*32\s*L\.\s*218/i.test(policePowersGuide.rules.join(' ') + policePowersGuide.legalRef + policePowersGuide.table.rows.join(' ')), 'Police powers guide must not retain obsolete 8/12-hour or old article references');
assert.ok(policePowersGuide.rules.some(function (rule) { return rule.includes('32^6') && rule.includes('avocat'); }), 'Police station procedure must surface statutory rights');
assert.ok(policePowersGuide.rules.some(function (rule) { return rule.includes('32^8') && rule.includes('copie'); }), 'Police station procedure must surface the mandatory record and copy');
const domesticGuide = Guides.CHAPTERS.find(function (chapter) { return chapter.id === 'ch-violenta-opp'; });
assert.ok(domesticGuide && domesticGuide.reviewStatus === 'in-review', 'Domestic violence guide must remain in legal review');
assert.ok(domesticGuide.sourceUrls.includes('https://legislatie.just.ro/Public/DetaliiDocument/305267'), 'Domestic violence guide must cite Law 232/2025 from the official Portal Legislativ');
assert.ok(domesticGuide.rules.some(function (rule) { return rule.includes('minimum 6') && rule.includes('8–21'); }), 'Risk assessment threshold must use 6 affirmative answers for questions 8–21');
assert.ok(!/cel puțin 4 răspunsuri „DA” la întrebările 8–21|art\. 28\^1 L\. 217\/2003|100–200 m/i.test(domesticGuide.rules.join(' ') + domesticGuide.legalRef), 'Domestic violence guide must not retain the old risk threshold, entry article or invented distance');
assert.ok(domesticGuide.rules.some(function (rule) { return rule.includes('art. 29') && rule.includes('sesizarea indică în mod expres'); }), 'Entry into premises must follow the express-report condition in art. 29(2)');
assert.ok(domesticGuide.rules.some(function (rule) { return rule.includes('Legea nr. 232/2025') && rule.includes('până la soluționarea în primă instanță'); }), 'Guide must describe the automatic extension under Law 232/2025');
assert.ok(domesticGuide.rules.some(function (rule) { return rule.includes('art. 47 alin. (3)') && rule.includes('jumătate'); }), 'Guide must include the repeat-offence aggravation introduced by Law 232/2025');
assert.deepStrictEqual(Guides.FIELD_PROCEDURES.find(function (p) { return p.id === 'proc-domestic-violence'; }).branch, ['op'], 'OPP issuer procedure must be shown for Police, not as a Jandarmerie issuing power');
const oppChecklist = Guides.CHECKLISTS.find(function (item) { return item.id === 'chk-opp-217'; });
assert.ok(oppChecklist && !oppChecklist.pvModel, 'OPP checklist must not open the contravention PV wizard as if it were the OPP record');
assert.ok(oppChecklist.title.includes('120h') && oppChecklist.steps.some(function (step) { return /minimum 6/.test(step.text); }), 'OPP checklist must reflect 120h initial duration and the correct risk threshold');
assert.ok(oppChecklist.steps.some(function (step) { return step.text.includes('Legea 232/2025') && step.text.includes('până la soluționarea în primă instanță'); }), 'OPP checklist must include the Law 232/2025 extension');
assert.ok(!/≥4 DA|fără contact|BodyCam activ/.test(oppChecklist.steps.map(function (step) { return step.text; }).join(' ')), 'OPP checklist must not retain old threshold, non-OPP contact measure or universal BodyCam assumption');
const policeChecklist = Guides.CHECKLISTS.find(function (item) { return item.id === 'chk-legitimare-sediu'; });
assert.ok(policeChecklist && !policeChecklist.pvModel && policeChecklist.branch.join(',') === 'all,op', 'Police-powers checklist must not be presented as a Jandarmerie/Border Police procedure or a contravention PV');
assert.ok(policeChecklist.steps.some(function (step) { return step.text.includes('art. 32^4') && step.text.includes('imediat'); }), 'Police-powers checklist must reflect immediate verification/release rules');
assert.ok(!/max(?:imum)?\.?\s*8\s*h|extensibil(?:ă|e)?[^.]{0,24}12\s*h|art\. 31–36/.test(policeChecklist.steps.map(function (step) { return step.text; }).join(' ')), 'Police-powers checklist must not retain obsolete 8/12-hour limits or article numbering');
const q13 = Guides.QUIZ.find(function (q) { return q.id === 'q13'; });
const q15 = Guides.QUIZ.find(function (q) { return q.id === 'q15'; });
const silvicGuide = Guides.CHAPTERS.find(function (chapter) { return chapter.id === 'ch-silvic-sumal'; });
const silvicChecklist = Guides.CHECKLISTS.find(function (item) { return item.id === 'chk-silvic-sumal'; });
const q17 = Guides.QUIZ.find(function (q) { return q.id === 'q17'; });
const q18 = Guides.QUIZ.find(function (q) { return q.id === 'q18'; });
const silvicOffense = Laws.EXTRA_OFFENSES.find(function (item) { return item.id === 'silv-transport-fara-aviz'; });
const silvicCuttingCrime = Laws.EXTRA_OFFENSES.find(function (item) { return item.id === 'silv-taiere-fara-drept'; });
const silvicFfnDamage = Laws.EXTRA_OFFENSES.find(function (item) { return item.id === 'silv-rupere-distrugere-ffn'; });
const silvicOutsideFfn = Laws.EXTRA_OFFENSES.find(function (item) { return item.id === 'silv-taiere-afara-ffn'; });
assert.ok(Laws.ACTS.some(function (act) { return act.id === 'l331' && act.url === 'https://legislatie.just.ro/Public/DetaliiDocument/312599'; }), 'Current Forestry Code must be available as a first-class legal act');
assert.ok(silvicCuttingCrime && silvicCuttingCrime.actId === 'l331' && silvicCuttingCrime.isCrimeAlert === true && !silvicCuttingCrime.defaultModel && silvicCuttingCrime.prevArt.includes('143'), 'Unauthorized cutting of trees in FFN must be treated as a crime, not a contravention PV');
assert.ok(silvicFfnDamage && silvicFfnDamage.prevArt.includes('8 alin. (1) lit. a)') && !/tăierea fără drept/.test(silvicFfnDamage.title), 'FFN damage/uprootal acts must remain separate from unauthorized cutting');
assert.ok(silvicOutsideFfn && silvicOutsideFfn.prevArt.includes('8 alin. (1) lit. b)') && silvicOutsideFfn.maxLei === 50000, 'Vegetation outside FFN must have its separate volume-based contravention record');

assert.ok(silvicGuide && silvicGuide.reviewStatus === 'partial' && silvicGuide.sourceUrls.includes('https://legislatie.just.ro/Public/DetaliiDocument/312599'), 'Silvic guide must cite the official current Forestry Code and remain partially verified');
assert.ok(silvicGuide.rules.some(function (rule) { return rule.includes('5,01 mc') && rule.includes('nu de la 10 mc'); }), 'Silvic guide must use the 5.01 mc criminal threshold');
assert.ok(silvicGuide.rules.some(function (rule) { return rule.includes('OUG nr. 63/2025') && rule.includes('cel puțin două ori'); }), 'Silvic guide must include the repeated-transport amendment');
assert.ok(silvicGuide.rules.some(function (rule) { return rule.includes('SUMAL 3.0') && rule.includes('proiect'); }), 'Silvic guide must distinguish the SUMAL 3.0 project from the system in force');
assert.ok(!/3 fotografii|art\. 30 alin\. 8|>10 m³/.test(silvicGuide.rules.join(' ') + silvicGuide.legalRef), 'Silvic guide must not retain unverified photo count, old cubage article or obsolete >10 mc threshold');
assert.ok(silvicChecklist.steps.some(function (step) { return step.text.includes('5,01 mc') && step.text.includes('art. 151'); }), 'Silvic checklist must use the current 5.01 mc threshold');
assert.ok(!/pornește BodyCam|cele 3 fotografii|imobilizează transportul|>10 m³/.test(silvicChecklist.steps.map(function (step) { return step.text; }).join(' ')), 'Silvic checklist must not assume universal BodyCam, fixed photos, automatic immobilization or old threshold');
assert.ok(q17 && q17.options[q17.correct].includes('5,01') && q18 && q18.options[q18.correct].includes('SUMAL 2.0'), 'Forestry quiz must teach current volume threshold and SUMAL status');
assert.ok(silvicOffense && silvicOffense.lawUrl === 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248' && silvicOffense.legalSummary.includes('5,01 mc'), 'Silvic offense record must link the current Law 171/2010 and distinguish the 5.01 mc criminal threshold');

assert.ok(q13 && q13.explain.includes('Legea 232/2025') && q13.options[q13.correct].includes('parchet'), 'Domestic violence quiz must explain current OPP referral and extension');
assert.ok(q15 && q15.q.includes('32^4') && q15.explain.includes('nu instituie pragul generic'), 'Police powers quiz must not teach the obsolete 8/12-hour rule');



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
  (procedure.relatedActIds || []).forEach(function (actId) { assert.ok(Laws.ACTS.some(function (act) { return act.id === actId; }), 'Related act must exist: ' + procedure.id + ' -> ' + actId); });
  (procedure.relatedGuideIds || []).forEach(function (guideId) { assert.ok(Guides.CHAPTERS.some(function (guide) { return guide.id === guideId; }), 'Related guide must exist: ' + procedure.id + ' -> ' + guideId); });
  (procedure.relatedChecklistIds || []).forEach(function (checkId) { assert.ok(Guides.CHECKLISTS.some(function (checklist) { return checklist.id === checkId; }), 'Related checklist must exist: ' + procedure.id + ' -> ' + checkId); });
  (procedure.sourceUrls || []).forEach(function (url) {
    assert.ok(/^https:\/\/(legislatie\.just\.ro|anes\.gov\.ro|politiaromana\.ro|www\.politiadefrontiera\.ro|isucv\.igsu\.ro|isudj\.igsu\.ro)\//.test(url), 'Procedure sources must be official government/legal URLs: ' + procedure.id + ' -> ' + url);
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
assert.ok(pvUiSource.includes('data-procedure-guide') && pvUiSource.includes('data-open-checklist'), 'End-to-end procedures must link to their related retraining guides and checklists');
assert.ok(pvUiSource.includes('op-checklist-') && pvUiSource.includes("'checklist:' + checklistId"), 'Procedure-to-checklist links must open the selected checklist and preserve navigation state');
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
assert.ok(silvMatches.length >= 2, 'Searching "materiale lemnoase" must match the transport and deposit Legea 171/2010 entries');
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

// 13. Verificări predare tehnică: Legea 171/2010 (293248), Legea 4/2008 (311788 · 48h), Rutieră Ord. MAI 125/2018 Anexa 1/2, IGPF & IGSU, Silvic Anexe 1–3, proc-transport-lemnos
assert.strictEqual(Data.PV_MODELS.silvic.formSourceUrl, 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248', 'Silvic model must reference consolidated Legea 171/2010 (DetaliiDocumentAfis/293248)');
assert.ok(!JSON.stringify(Data).includes('268316') && !JSON.stringify(Laws).includes('268316') && !JSON.stringify(Guides).includes('268316'), 'Old Legea 171/2010 ID 268316 must not be used anywhere');
assert.ok(Data.PV_MODELS.silvic.relatedForms && Data.PV_MODELS.silvic.relatedForms.length >= 4, 'Silvic model must declare separate Anexele 2–5');
assert.strictEqual(Data.PV_MODELS.igjr.specialPaymentDeadlineHours, 48, 'IGJR model must carry 48h payment deadline for Legea 4/2008');
assert.strictEqual(Data.PV_MODELS.igjr.formSourceUrl, 'https://legislatie.just.ro/Public/DetaliiDocument/311788', 'IGJR model must reference consolidated Legea 4/2008 (311788)');
assert.ok(Laws.ACTS.some(function (a) { return a.id === 'l4' && a.url === 'https://legislatie.just.ro/Public/DetaliiDocument/311788'; }), 'Legea 4/2008 in ACTS must point to 311788');
assert.ok(Data.OFFENSES.some(function (o) { return o.id === 'igjr-stadion-pirotehnice' && o.lawUrl === 'https://legislatie.just.ro/Public/DetaliiDocument/311788' && o.paymentDeadlineHours === 48; }), 'IGJR Legea 4/2008 offense must have 48h deadline and 311788 URL');
assert.ok(Data.PV_MODELS.rutiera.annexes && Data.PV_MODELS.rutiera.annexes.anexa1 && Data.PV_MODELS.rutiera.annexes.anexa2, 'Rutiera model must separate Anexa 1 and Anexa 2 (Ordin MAI 125/2018)');
assert.ok(Data.PV_MODELS.igpf.formSourceUrl && Data.PV_MODELS.igpf.formSourceUrl.includes('politiadefrontiera.ro/ro/main/pg-formulare-249.html'), 'IGPF model must cite official Border Police forms page');
assert.ok((Data.PV_MODELS.igpf.extraSourceUrls || []).some(function (u) { return u.url.includes('pg-formular-pentru-transmiterea-dovezii-de-achitare'); }), 'IGPF model must cite official payment-proof submission page');
assert.ok(Data.PV_MODELS.igsu.formSourceUrl && Data.PV_MODELS.igsu.formSourceUrl.includes('isucv.igsu.ro/formularetipizate'), 'IGSU model must cite official IGSU forms page');
assert.ok((Data.PV_MODELS.igsu.extraSourceUrls || []).some(function (u) { return u.url.includes('isudj.igsu.ro/avizare-autorizare/legea-prevenirii-32'); }), 'IGSU model must cite official Legea prevenirii page');

const procLemnos = Guides.FIELD_PROCEDURES.find(function (p) { return p.id === 'proc-transport-lemnos'; });
assert.ok(procLemnos && procLemnos.stages.length === 7, 'proc-transport-lemnos must exist with 7 end-to-end stages');
assert.ok(procLemnos.relatedGuideIds.includes('ch-silvic-sumal') && procLemnos.relatedChecklistIds.includes('chk-silvic-sumal') && procLemnos.relatedPvModel === 'silvic', 'proc-transport-lemnos must link to Silvic guide, checklist and PV model');
const procSuspect = Guides.FIELD_PROCEDURES.find(function (p) { return p.id === 'proc-suspicious-object'; });
assert.ok(procSuspect && procSuspect.reviewStatus === 'draft', 'proc-suspicious-object must remain in draft status');
assert.ok(Guides.FIELD_PROCEDURES.length >= 7, 'At least 7 end-to-end field procedures');

// Verificare surse operative-pv.js pentru separare Rutieră Anexa 2, Silvic Anexe 1/2/3, 48h, breadcrumb procedures, autosalvare
assert.ok(pvUiSource.includes('buildSilvicNoticeHtml'), 'Silvic Anexa 2 must have dedicated buildSilvicNoticeHtml renderer');
assert.ok(pvUiSource.includes('buildSilvicRetentionHtml'), 'Silvic Anexa 3 must have dedicated buildSilvicRetentionHtml renderer');
assert.ok(pvUiSource.includes('validateSilvicRetention'), 'Silvic Anexa 3 must validate custodian, 6.1/6.2 category, and <=3 calendar days proof deadline');
assert.ok(pvUiSource.includes('data-rut-annex="anexa2"'), 'Rutiera Wizard must expose Anexa 2 (exclusiv mijloace tehnice)');
assert.ok(pvUiSource.includes('48 de ore'), 'IGJR / Legea 4/2008 48-hour payment deadline must be reflected in PV module');
assert.ok(pvUiSource.includes("procedures: 'Proceduri cap-coadă'"), 'Breadcrumb must label procedures mode accurately');
assert.ok(pvUiSource.includes('data-procedure-pv'), 'End-to-end procedures must link to PV Wizard when applicable');
assert.ok(pvUiSource.includes('silvicDamageAccount'), 'Silvic Anexa 2 must keep damages account distinct and non-generic');
assert.ok(pvUiSource.includes("category: ''"), 'Silvic Anexa 3 item category (6.1/6.2) must never auto-select');

// 14. Audit Round 2: Legea 92/2026, Schengen terestru 2025, ISU L. 270/2017 & HG 915/2015, 11 proceduri / 71 etape, validare stratificată, Verificări Hub & Activity fixes
const opLiniste = Data.OFFENSES.find(function (o) { return o.id === 'op-liniste-noapte'; });
const opPetrecere = Data.OFFENSES.find(function (o) { return o.id === 'op-petrecere-privata'; });
assert.ok(opLiniste && opLiniste.minLei === 1000 && opLiniste.maxLei === 2000 && /72\s*h|72 de ore/i.test((opLiniste.classification || '') + ' ' + (opLiniste.complementary || '')), 'Legea 61/1991 art. 2 pct. 26 must reflect Legea 92/2026 (1.000-2.000 lei, 72h repeat)');
assert.ok(opPetrecere && opPetrecere.minLei === 4000 && opPetrecere.maxLei === 6000, 'Legea 61/1991 art. 2 pct. 27 (petreceri private) must reflect Legea 92/2026 (4.000-6.000 lei)');

const dataSrc = JSON.stringify(Data);
const guidesSrc = JSON.stringify(Guides);
assert.ok(!/PDF oficial|TOATE cele 3 exemplare|3 fotografii/i.test(dataSrc + guidesSrc), 'No stale PDF oficial / 3 exemplare / 3 fotografii claims in operative-data or operative-guides');
assert.ok(!/max\.?\s*8\s*ore|art\.\s*31–36/i.test(dataSrc), 'No obsolete Legea 218/2002 8h or art. 31-36 references in operative-data.js');

const chFrontiera = Guides.CHAPTERS.find(function (c) { return c.id === 'ch-frontiera-schengen'; });
const chIsu = Guides.CHAPTERS.find(function (c) { return c.id === 'ch-isu-psi'; });
assert.ok(chFrontiera && chFrontiera.reviewStatus === 'partial' && /2024\/3212/.test(JSON.stringify(chFrontiera)), 'Frontieră guide must reflect 01.01.2025 land Schengen (Decision 2024/3212)');
assert.ok(chIsu && chIsu.reviewStatus === 'partial' && /270\/2017/.test(JSON.stringify(chIsu)) && /915\/2015/.test(JSON.stringify(chIsu)), 'ISU guide must include Legea prevenirii 270/2017 and HG 915/2015');

['proc-conducere-sediu', 'proc-taiere-arbori-ffn', 'proc-control-frontiera-doc', 'proc-control-isu-psi'].forEach(function (pid) {
  assert.ok(Guides.FIELD_PROCEDURES.some(function (p) { return p.id === pid && p.stages.length >= 6; }), 'Round 2 end-to-end procedure must exist with >=6 stages: ' + pid);
});
assert.ok(Guides.FIELD_PROCEDURES.length >= 11, 'At least 11 end-to-end field procedures');
assert.ok(Guides.FIELD_PROCEDURES.reduce(function (n, p) { return n + p.stages.length; }, 0) >= 70, 'At least 70 total stages across end-to-end procedures');

const tplSilvic = Laws.TIPIZATE.find(function (t) { return t.id === 'tpl-pv-silvic'; });
const tplRutA2 = Laws.TIPIZATE.find(function (t) { return t.id === 'tpl-pv-rutiera-anexa2'; });
assert.ok(tplSilvic && tplSilvic.samplePv && /3,85|3\.85/.test(tplSilvic.samplePv.silvicVolume), 'Silvic contravention sample must use a valid volume under 5.01 mc');
assert.ok(tplRutA2 && tplRutA2.pvModel === 'rutiera' && tplRutA2.samplePv && tplRutA2.samplePv.rutieraAnnex === 'anexa2', 'Rutiera Anexa 2 sample must exist');
assert.ok(!JSON.stringify(Laws.TIPIZATE).includes('RO51TREZ'), 'Sample templates must not contain invented dummy IBANs');

assert.ok(Data.VERIFIER_CAT_INFO && Object.keys(Data.VERIFIER_CAT_INFO).length >= 6, 'VERIFIER_CAT_INFO must describe all verifier categories');
Data.VERIFIERS.forEach(function (v) {
  assert.ok(v.id && (v.accessType === 'public' || v.accessType === 'summary') && v.institution, 'Every verifier must declare id, accessType (public/summary) and institution: ' + v.name);
});

assert.ok(pvUiSource.includes('validatePvStructured') && pvUiSource.includes('op-val-group nullity'), 'PV Wizard must expose stratified validation (nullities vs formRequirements vs advisories)');
assert.ok(pvUiSource.includes('data-procedure-act') && pvUiSource.includes('data-proc-stage'), 'Procedures UI must support direct legislation links and interactive stage progress');
assert.ok(pvUiSource.includes('data-ver-fav') && pvUiSource.includes('data-ver-fav-only') && pvUiSource.includes('op-ver-badge'), 'Verifier hub must expose favorites and public/summary access badges');
assert.ok(activityUiSource.includes("x.mode === 'avertisment'") && activityUiSource.includes('48 de ore') && !activityUiSource.includes("|| 'igpf'"), 'operative-activity.js must fix hasWarning mode check, 48h modal, and remove silent igpf fallback');

// 15. Audit Round 3 (Dec 2026): Conformitate legislativă integrală pe toate armele (incl. ANP), sancțiuni contravenționale + penale, OUG 7/2026, OUG 17/2026, L. 226/2023, L. 26/2024, L. 92/2025, L. 145/2019
assert.ok(Data.PV_MODELS.anp && Data.PV_MODELS.anp.formVerifiedCurrent === false && Data.PV_MODELS.anp.specialPaymentDeadlineHours === 48, 'PV_MODELS.anp must exist with 48h special payment deadline and formVerifiedCurrent: false');
assert.ok(Object.keys(Data.PV_MODELS).length >= 8, 'At least 8 PV models across all arms (incl. ANP)');

const allMergedOffs = Data.OFFENSES.concat(Laws.EXTRA_OFFENSES);
const seenOffIds = {};
allMergedOffs.forEach(function (o) {
  assert.ok(!seenOffIds[o.id], 'Duplicate offense ID detected across OperativeData & OperativeLaws: ' + o.id);
  seenOffIds[o.id] = true;
  assert.ok(o.lawUrl && /^https:\/\/legislatie\.just\.ro\//.test(o.lawUrl), 'Every offense must link directly to legislatie.just.ro: ' + o.id);
});
// Verify every sample template references existing offense IDs
Laws.TIPIZATE.forEach(function (t) {
  if (t.samplePv && Array.isArray(t.samplePv.offenseIds)) {
    t.samplePv.offenseIds.forEach(function (oid) {
      assert.ok(seenOffIds[oid], 'Sample template ' + t.id + ' references missing offenseId: ' + oid);
    });
  }
});
assert.ok(Laws.TIPIZATE.some(function (t) { return t.id === 'tpl-pv-anp' && t.pvModel === 'anp'; }), 'ANP PV sample template must exist');

// Verify OUG 7/2026 (noWarning on suspension offenses) + Legea 226/2023 + 5 road criminal offenses
['rut-viteza-peste-50', 'rut-alcool-contraventie', 'rut-rosu', 'rut-prioritate', 'rut-depasire-neregulamentara'].forEach(function (id) {
  const o = allMergedOffs.find(function (x) { return x.id === id; });
  assert.ok(o && o.noWarning === true && o.noWarningRef, 'OUG 7/2026 noWarning must be enforced on suspension offense: ' + id);
});
['rut-rovinieta-l226', 'rut-penal-neinmatriculat', 'rut-penal-fara-permis', 'rut-penal-alcool-droguri', 'rut-penal-refuz-probe', 'rut-penal-parasire-accident'].forEach(function (id) {
  assert.ok(seenOffIds[id], 'Required road legislation card missing: ' + id);
});
assert.ok(!Laws.ACTS.some(function (a) { return a.id === 'og15'; }) && Laws.ACTS.some(function (a) { return a.id === 'l226'; }), 'Abrogated OG 15/2002 must be replaced by Legea 226/2023');

// Verify OUG 17/2026 (ISU) + Legea 481/2004 + CP 260
const isuNoAuth = allMergedOffs.find(function (x) { return x.id === 'isu-fara-autorizatie'; });
const isuGraveVi = allMergedOffs.find(function (x) { return x.id === 'isu-incalcari-grave-vi'; });
assert.ok(isuNoAuth && isuNoAuth.halfIn15Days === false && isuNoAuth.noWarning === true, 'OUG 17/2026: isu-fara-autorizatie must forbid half-payment and warning');
assert.ok(isuGraveVi && isuGraveVi.minLei === 30000 && isuGraveVi.maxLei === 100000 && isuGraveVi.halfIn15Days === false && isuGraveVi.noWarning === true, 'OUG 17/2026: isu-incalcari-grave-vi (30k-100k) must forbid half-payment and warning');
assert.ok(seenOffIds['isu-protectie-civila-l481'] && seenOffIds['isu-penal-rupere-sigiliu'], 'ISU must include Legea 481/2004 and CP art. 260');

// Verify ANP (Legea 254/2013 art. 185/186 48h + Legea 145/2019 + CP 285/286), IGPF, OP (Legea 26/2024 & L. 333/2003), IGJR (Legea 60/1991 & L. 4/2008 art. 31), Speciale (L. 92/2025, L. 138/2022, L. 194/2011, OUG 92/2021)
const anp186 = allMergedOffs.find(function (x) { return x.id === 'anp-contraventie-art186'; });
assert.ok(anp186 && anp186.minLei === 100 && anp186.maxLei === 500 && anp186.paymentDeadlineHours === 48 && anp186.defaultModel === 'anp', 'ANP art. 186 contravention (100-500 lei, 48h) must exist');
[
  'anp-obiecte-interzise', 'anp-penal-evadare', 'anp-penal-inlesnire-evadare',
  'igpf-refuz-control-frontiera', 'igpf-transportator-straini', 'igpf-trafic-migranti-alert', 'igpf-contrabanda-alert',
  'op-paza-l333', 'op-opp-l26-alert',
  'igjr-penal-interdictie-stadion', 'igjr-adunare-nedeclarata', 'igjr-adunare-participare',
  'l205-animale-contr', 'l205-animale-penal', 'l194-etnobotanice-penal', 'oug92-incendiere-penal'
].forEach(function (id) {
  assert.ok(seenOffIds[id], 'Round 3 required sanction/crime card missing: ' + id);
});
const specDrone = allMergedOffs.find(function (x) { return x.id === 'spec-drone'; });
assert.ok(specDrone && !/223956/.test(specDrone.lawUrl), 'spec-drone must not point to Legea 217/2003 URL (223956)');

// Verify no stale texts in RETRAINING_GUIDES or non-operative files
const retrainingSrc = JSON.stringify(Laws.RETRAINING_GUIDES || []);
assert.ok(!/art\.\s*31–36|max\.?\s*8–12\s*ore|≥4\s*răspunsuri|≥\s*4\s*răspunsuri/i.test(retrainingSrc), 'RETRAINING_GUIDES must not contain obsolete Legea 218 or OPP thresholds');
const fsMod = require('fs');
const pathMod = require('path');
const sectorsSrc = fsMod.readFileSync(pathMod.join(__dirname, '..', 'modules/sectors.js'), 'utf8');
assert.ok(sectorsSrc.includes('Legea 145/2019') && !/Legea 293\/2004\s*–/.test(sectorsSrc), 'modules/sectors.js must cite Legea 145/2019 as active statute instead of abrogated Legea 293/2004');
const salHtmlSrc = fsMod.readFileSync(pathMod.join(__dirname, '..', 'calculator-salariu.html'), 'utf8');
assert.ok(salHtmlSrc.includes('4.325') && /HG\s*(?:nr\.\s*)?146\/2026/.test(salHtmlSrc), 'calculator-salariu.html must reflect 4.325 RON minimum wage (HG nr. 146/2026)');

// Verify Round 3 guides, procedures, checklists, quiz & PV UI checks
assert.ok(Guides.CHAPTERS.length >= 16 && Guides.CHAPTERS.some(function (c) { return c.id === 'ch-anp-penitenciare'; }), 'At least 16 guide chapters including ANP');
assert.ok(Guides.FIELD_PROCEDURES.length >= 13 && Guides.FIELD_PROCEDURES.some(function (p) { return p.id === 'proc-anp-obiecte-interzise'; }) && Guides.FIELD_PROCEDURES.some(function (p) { return p.id === 'proc-adunare-publica-l60'; }), 'At least 13 end-to-end procedures including ANP and Legea 60/1991');
assert.ok(Guides.CHECKLISTS.length >= 13 && Guides.CHECKLISTS.some(function (c) { return c.id === 'chk-anp-incident'; }), 'At least 13 checklists including ANP');
assert.ok(Guides.QUIZ.length >= 24 && Guides.QUIZ.some(function (q) { return q.id === 'q24'; }), 'At least 24 quiz questions');
assert.ok(pvUiSource.includes('data-nature-f') && pvUiSource.includes('forbidWarn') && pvUiSource.includes('254\\/2013'), 'PV UI must support nature filters, noWarning enforcement, and ANP 48h deadline');

console.log('✓ operative-regression.test.js: suite trecute (CNP, MRZ, OCR, VIN, ' + Object.keys(Data.PV_MODELS).length + ' Modele PV + Silvic Anexe 1-3 + Rutieră Anexe 1-2 + IGJR/ANP 48h + Validare OUG 7/17-2026, ' + Guides.CHAPTERS.length + ' Ghiduri, ' + Guides.FIELD_PROCEDURES.length + ' Proceduri cap-coadă / ' + Guides.FIELD_PROCEDURES.reduce(function (n, p) { return n + p.stages.length; }, 0) + ' etape, ' + Guides.CHECKLISTS.length + ' Checklist-uri, ' + Guides.QUIZ.length + ' Quiz, ' + allMergedOffs.length + ' Articole fără duplicate, ' + Data.VERIFIERS.length + ' Verificări + SUMAL 2.0).');
