// Teste de regresie pentru motorul de calcul configurabil (modules/calc-engine.js). Rulează cu: npm test
const assert = require('assert');
const E = require('../modules/calc-engine.js');

const roleOf = t => t.role;
const typeHours = (t, day) => (day.shiftHours && day.shiftHours[t.id] != null) ? Number(day.shiftHours[t.id]) : t.hours;
const Z = { id: 'Z', code: 'Z', role: 'work', hours: 14 }, N = { id: 'N', code: 'N', role: 'work', hours: 13 };
const X = { id: 'X', code: 'X', role: 'free', hours: 0 }, R13 = { id: 'R', code: 'R', role: 'recup', hours: 13 };
const CO = { id: 'CO', code: 'CO', role: 'co', hours: 8 }, L = { id: 'L', code: 'L', role: 'rest', hours: 0 };
const day = (types, o) => Object.assign({ weekend: false, legal: false, types, effectiveHours: 0, shiftHours: null }, o || {});
const run = (days, b, profile) => E.compute({ days, roleOf, typeHours, builtins: b }, profile || E.newProfile('mai-24-48'));
const rep = (n, f) => Array.from({ length: n }, f);

// 1. Popa Raul: 7 Z + 8 N = 202 h planificate, un X pe un Z (TL 14), două R (13 h), norma 168, RP 29
let days = rep(7, (_, i) => day(i === 0 ? [Z, X] : [Z])).concat(rep(8, () => day([N])), [day([R13]), day([R13])]);
let r = run(days, { Norma: 168, RP: 29 });
assert.deepStrictEqual([r.vars.ThP, r.vars.RC, r.vars.TL, r.vars.O, r.vars.HP, r.vars.S, r.vars.Report], [202, 26, 14, 142, 162, 20, 23], 'Popa Raul');

// 2. Alexa Robert: 6 Z + 7 N = 175 h, R peste un Z (preia 14 h), norma 168, RP 23
days = rep(6, (_, i) => day(i === 0 ? [Z, R13] : [Z])).concat(rep(7, () => day([N])));
r = run(days, { Norma: 168, RP: 23 });
assert.deepStrictEqual([r.vars.O, r.vars.HP, r.vars.S, r.vars.Report, r.vars.RC], [154, 161, 7, 16, 14], 'Alexa Robert');

// 3. R preia orele turei de dedesubt: 13 peste N, 14 peste Z, iar Z modificat în zi la 15 => 15
r = run([day([N, R13]), day([Z, R13])], { Norma: 0, RP: 0 }); assert.strictEqual(r.vars.RC, 27);
const edited = day([Z, R13]); edited.shiftHours = { Z: 15 };
r = run([edited], { Norma: 0, RP: 0 }); assert.strictEqual(r.vars.RC, 15);
// R singur folosește orele lui implicite
r = run([day([R13])], { Norma: 0, RP: 0 }); assert.strictEqual(r.vars.RC, 13);

// 4. ThP rămâne chiar dacă tura e anulată cu X; TL e separat
r = run([day([Z, X]), day([N])], { Norma: 0, RP: 0 }); assert.strictEqual(r.vars.ThP, 27); assert.strictEqual(r.vars.TL, 14);

// 5. Concediul nu se numără în weekend / sărbători (decât dacă metoda e „toate zilele”)
r = run([day([CO]), day([CO], { weekend: true }), day([CO], { legal: true })], { Norma: 0, RP: 0 }); assert.strictEqual(r.vars.H_CO, 8);
const COall = Object.assign({}, CO, { id: 'COA', calc: 'all' });
r = run([day([COall], { weekend: true })], { Norma: 0, RP: 0 }); assert.strictEqual(r.vars.H_CO, 8);

// 5b. CS (studii) și COS (odihnă suplimentar) sunt categorii separate, ambele scad din obligație
const COS = { id: 'COS', code: 'COS', role: 'cos', hours: 8 }, CS = { id: 'CS', code: 'CS', role: 'cs', hours: 8 };
r = run([day([COS]), day([COS]), day([CS])], { Norma: 168, RP: 0 });
assert.deepStrictEqual([r.vars.H_COS, r.vars.H_CS, r.vars.O], [16, 8, 144], 'COS vs CS');

// 6. Roluri proprii + categorie proprie
const p = E.newProfile('gol'); p.roles.push({ id: 'plata75', label: 'Ore plătite +75%', effect: 'work', visible: true });
p.categories.push({ id: 'P75', label: 'Ore +75%', desc: '', unit: 'ore', roles: ['plata75'], buckets: [], typeIds: [], codes: [], hours: 'own', dayFilter: 'all', combine: 'all' });
p.formulas.push({ id: 'SPOR', label: 'Spor', expr: 'P75 * 0.75', format: 'ore', desc: '' });
r = run([day([{ id: 'T', code: 'T75', role: 'plata75', hours: 4 }, { id: 'T2', code: 'T75', role: 'plata75', hours: 2 }])], { Norma: 0, RP: 0 }, p);
assert.strictEqual(r.vars.P75, 6); assert.strictEqual(r.vars.SPOR, 4.5);
assert.deepStrictEqual(E.validate(p), []);

// 7. Parser: IF, funcții (virgulă ȘI punct-și-virgulă), erori
assert.strictEqual(E.evaluate('IF(S > 0, MAX(S, 2), ABS(S)) * 2 + ROUND(1.234, 1)', { S: 3 }), 7.2);
assert.strictEqual(E.evaluate('IF(S > 0; MAX(S; 2); ABS(S)) * 2 + ROUND(1.234; 1)', { S: 3 }), 7.2);
assert.strictEqual(E.evaluate('IF(A >= 10 && B < 3, 1, 0)', { A: 10, B: 2 }), 1);
assert.throws(() => E.evaluate('A + 1', {}), /Variabilă necunoscută/);
assert.throws(() => E.evaluate('1 / 0', {}), /zero/);
assert.throws(() => E.evaluate('process.exit()', {}), /Caracter|Variabilă|invalid/i);
assert.throws(() => E.evaluate('FOO(1)', {}), /Funcție necunoscută/);

// 8. Validare: variabilă definită mai jos / nume duplicat
const bad = E.newProfile('gol'); bad.formulas.unshift({ id: 'A', label: '', expr: 'B + 1', format: 'ore', desc: '' }); bad.formulas.push({ id: 'B', label: '', expr: '2', format: 'ore', desc: '' });
assert.ok(E.validate(bad).some(x => /definită mai jos/.test(x.msg)));
bad.formulas.push({ id: 'B', label: '', expr: '3', format: 'ore', desc: '' }); assert.ok(E.validate(bad).some(x => /deja folosit/.test(x.msg)));

// 9. Norma configurabilă de la zero (28/29/30/31 zile automat + ORE_ZI_NORMA + suprascriere manuală)
const pMed = E.newProfile('gol');
assert.strictEqual(pMed.categories.length, 0);
assert.strictEqual(pMed.formulas.length, 0);
pMed.constants.push({ id: 'ORE_ZI', label: 'Ore normă / zi (medic)', value: 7 });
pMed.formulas.push({ id: 'Norma', label: 'Norma lunară', expr: '(ZILE_LUNA - ZILE_NELUCRATOARE) * ORE_ZI', format: 'ore', desc: '' });
pMed.formulas.push({ id: 'Sold', label: 'Sold', expr: 'ORE_PONTATE - Norma', format: 'ore+', desc: '' });
assert.deepStrictEqual(E.validate(pMed), []);
// Feb 2026 (28 zile: 8 weekend, 0 legale L-V -> 20 zile lucrătoare × 7 = 140 h)
r = run([], { ZILE_LUNA: 28, ZILE_WEEKEND: 8, ZILE_LEGALE_LV: 0, ZILE_NELUCRATOARE: 8, ZILE_LUCRATOARE: 20, ORE_PONTATE: 150, RP: 0 }, pMed);
assert.strictEqual(r.vars.Norma, 140);
assert.strictEqual(r.vars.Sold, 10);
// Feb 2028 bisect (29 zile: 8 weekend, 0 legale L-V -> 21 zile lucrătoare × 7 = 147 h)
r = run([], { ZILE_LUNA: 29, ZILE_WEEKEND: 8, ZILE_LEGALE_LV: 0, ZILE_NELUCRATOARE: 8, ZILE_LUCRATOARE: 21, ORE_PONTATE: 147, RP: 0 }, pMed);
assert.strictEqual(r.vars.Norma, 147);
assert.strictEqual(r.vars.Sold, 0);
// Profil MAI cu NORMA_MANUALA = 0 folosește ZILE_LUCRATOARE * ORE_ZI_NORMA, iar cu NORMA_MANUALA > 0 folosește valoarea manuală
const pMai = E.newProfile('mai-24-48');
assert.deepStrictEqual(E.validate(pMai), []);
r = run([], { ZILE_LUNA: 31, ZILE_LUCRATOARE: 21, ZILE_NELUCRATOARE: 10, NORMA_MANUALA: 0, RP: 0 }, pMai);
assert.strictEqual(r.vars.Norma, 168);
r = run([], { ZILE_LUNA: 31, ZILE_LUCRATOARE: 21, ZILE_NELUCRATOARE: 10, NORMA_MANUALA: 152, RP: 0 }, pMai);
assert.strictEqual(r.vars.Norma, 152);

console.log('OK: Popa Raul, Alexa Robert, R preia orele turei de dedesubt, ThP/TL cu X, concedii, roluri proprii, Norma configurabilă (28/29/30/31 zile), separator `;`, parser și validare.');
