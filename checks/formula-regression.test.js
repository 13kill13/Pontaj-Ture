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

// 4. ThP rămâne chiar dacă tura e anulată cu X; TL e separat.
r = run([day([Z, X]), day([N])], { Norma: 0, RP: 0 }); assert.strictEqual(r.vars.ThP, 27); assert.strictEqual(r.vars.TL, 14);

// 4b. „Ore extra / minus” este soldul lunii curente (S), fără reportul anterior (RP).
// Reportul adună RP; aplicarea lui nu schimbă S. X reduce S prin TL.
r = run([day([Z]), day([Z])], { Norma: 14, RP: 3 });
assert.deepStrictEqual([r.vars.S, r.vars.Report], [14, 17], 'sold curent separat de report');
r = run([day([Z, X]), day([Z])], { Norma: 14, RP: 3 });
assert.deepStrictEqual([r.vars.S, r.vars.Report, r.vars.TL], [0, 3, 14], 'X reduce soldul curent; RP rămâne separat');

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

// 7. Parser: IF, funcții, erori
assert.strictEqual(E.evaluate('IF(S > 0, MAX(S, 2), ABS(S)) * 2 + ROUND(1.234, 1)', { S: 3 }), 7.2);
assert.strictEqual(E.evaluate('IF(A >= 10 && B < 3, 1, 0)', { A: 10, B: 2 }), 1);
assert.throws(() => E.evaluate('A + 1', {}), /Variabilă necunoscută/);
assert.throws(() => E.evaluate('1 / 0', {}), /zero/);
assert.throws(() => E.evaluate('process.exit()', {}), /Caracter|Variabilă|invalid/i);
assert.throws(() => E.evaluate('FOO(1)', {}), /Funcție necunoscută/);

// 8. Validare: variabilă definită mai jos / nume duplicat
const bad = E.newProfile('gol'); bad.formulas.unshift({ id: 'A', label: '', expr: 'B + 1', format: 'ore', desc: '' }); bad.formulas.push({ id: 'B', label: '', expr: '2', format: 'ore', desc: '' });
assert.ok(E.validate(bad).some(x => /definită mai jos/.test(x.msg)));
bad.formulas.push({ id: 'B', label: '', expr: '3', format: 'ore', desc: '' }); assert.ok(E.validate(bad).some(x => /deja folosit/.test(x.msg)));

console.log('OK: Popa Raul, Alexa Robert, R preia orele turei de dedesubt, ThP/TL cu X, concedii, roluri proprii, parser și validare.');
