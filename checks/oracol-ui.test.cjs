'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const index=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const build=fs.readFileSync('build.js','utf8');
assert.match(index,/<link rel="stylesheet" href="oracol\.css"/);
assert.match(index,/<script src="modules\/oracol-shell\.js"><\/script>/);
assert.match(index,/<script src="modules\/oracol-ai\.js"><\/script>/);
assert.match(sw,/ui40-timefield-local-ai-integrity/);
assert.match(sw,/const INTEGRITY = \/\* HASHES \*\/ \{\}/);
assert.ok(build.includes('const verifiedAssets'), 'Build must generate SHA-256 integrity values for offline assets');
assert.ok(build.includes(".replace('/* HASHES */ {}',JSON.stringify(integrity))"), 'Build must inject integrity hashes into service worker');
for(const asset of ['./oracol.css','./freegpt.css','./modules/oracol-shell.js','./modules/oracol-ai.js','./modules/oracol-local-worker.js','./modules/oracol-flow.js']){
  assert.ok(sw.includes(asset),'Service worker must precache '+asset);
}
assert.ok(build.includes("'oracol.css'"),'Build must copy Oracol stylesheet');
assert.ok(build.includes("'freegpt.css'"),'Build must copy the focused Oracol interface stylesheet');
const body=index.slice(index.indexOf('<body>'));
assert.ok(body.includes('id="sec-calendar"'),'Calendar data remains available to the orbital view');
assert.ok(body.includes('id="sec-operativ"'),'Operative content remains available');
console.log('✓ Oracol Timefield assets and offline declarations are present.');
