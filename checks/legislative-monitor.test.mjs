import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import timers from 'node:timers/promises';
import {syncBuiltinESMExports} from 'node:module';

// Isolated test process. Simulate an inaccessible portal, a substituted act,
// and loss of all sources without using the network or touching real reports.
timers.setTimeout=async()=>{};
syncBuiltinESMExports();
const portal='https://legislatie.just.ro/Public/DetaliiDocument/125693';
const dir=await mkdtemp(join(tmpdir(),'pontaj-monitor-'));
process.env.LEGAL_REPORT_DIR=dir;
process.env.LEGAL_BASELINE=join(dir,'prior.json');
for(const key of ['GITHUB_STEP_SUMMARY','GITHUB_OUTPUT','GITHUB_ACTIONS'])delete process.env[key];
const output=console;
global.console={...output,log(){},warn(){}};
try{
  await writeFile(process.env.LEGAL_BASELINE, JSON.stringify({[portal]:'known'}));
  for(const [mode,fixture,exit] of [['--monitor','outage',0],['--strict','outage',1],['--monitor','wrong',1],['--monitor','offline',1]]){
    process.argv[2]=mode;
    process.exitCode=0;
    global.fetch=async url=>{
      if(fixture==='offline'||(url.includes('legislatie.just.ro')&&fixture!=='wrong')){
        throw new Error('fetch failed',{cause:Object.assign(new Error('closed'),{code:'UND_ERR_SOCKET'})});
      }
      return new Response('<title>LEGE 999 01/01/2000</title>'+'text '.repeat(130),{headers:{'content-type':'text/html'}});
    };
    await import('../scripts/check-legal-sources.mjs?mode='+mode+'&fixture='+fixture);
    const status=process.exitCode;
    process.exitCode=0;
    assert.equal(status,exit,fixture+mode);
    const report=JSON.parse(await readFile(join(dir,'report.json')));
    assert.equal(report.coverage.length,91);
    assert.equal(report.reportState,'parțial');
    assert.equal(JSON.parse(await readFile(join(dir,'baseline.json')))[portal],'known');
    assert.ok(report.supplementary.some(r=>r.url.endsWith('.pdf')&&r.status==='neverificat'));
    if(fixture==='wrong')assert.ok(report.results.some(r=>r.error?.includes('Titlu neconfirmat')));
  }
}finally{
  global.console=output;
  await rm(dir,{recursive:true,force:true});
}
console.log('Monitor legislativ · raport parțial, control strict, act greșit și lipsă totală de surse OK');
