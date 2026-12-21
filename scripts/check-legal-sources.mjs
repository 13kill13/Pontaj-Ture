// Verifică disponibilitatea și amprenta paginilor oficiale deja referite.
import { appendFile, readFile, readdir, writeFile, mkdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import catalog from '../modules/operative-laws.js';
import { checkTitle } from './legal-title.mjs';
const expected = new Map(catalog.ACTS.map(a=>[a.url,a.code]));
expected.set('https://legislatie.just.ro/Public/DetaliiDocument/285008','HG 1391/2006');

const roots = ['modules', 'guides.js', 'guides-data.json', 'index.html'];
const urls = new Set(['https://reges.inspectiamuncii.ro/informatii-utile/codul-muncii/']);
async function collect(file) {
  const info = await stat(file);
  if (info.isDirectory()) {
    for (const name of await readdir(file)) if (/\.(js|json)$/.test(name)) await collect(path.join(file, name));
    return;
  }
  const text = await readFile(file, 'utf8');
  for (const match of text.matchAll(/https:\/\/legislatie\.just\.ro\/Public\/DetaliiDocument(?:Afis)?\/\d+/gi)) urls.add(match[0]);
}
for (const root of roots) await collect(root);
const list = [...urls].sort();
if (process.argv.includes('--inventory')) {
  console.log(JSON.stringify(list, null, 2));
  process.exit(0);
}
const out = process.env.LEGAL_REPORT_DIR || 'legal-report';
await mkdir(out, { recursive: true });
let previous = {};
if (process.env.LEGAL_BASELINE) {
  try { previous = JSON.parse(await readFile(process.env.LEGAL_BASELINE, 'utf8')); }
  catch { console.warn('Referința anterioară nu este disponibilă.'); }
}
const hashes = { ...previous };
const results = [];
function explain(error) {
  const cause=error.cause || error;
  return [error.message, cause.code || cause.name, cause!==error && cause.message]
    .filter(Boolean).join(' · ').replace(/[\r\n]+/g,' ').slice(0,200);
}
async function inspect(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'error',
      headers: {'User-Agent':'Pontaj-Ture/1.0 (+https://github.com/13kill13/Pontaj-Ture)',Accept:'text/html'} });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    if (!(response.headers.get('content-type') || '').includes('text/html')) throw new Error('Răspuns neașteptat');
    const html = await response.text();
    const text = html.replace(/<(script|style|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
    if (text.length < 500 || /access denied|request blocked|verify you are human/i.test(text)) throw new Error('Conținut indisponibil');
    if (expected.has(url)) checkTitle(html,expected.get(url));
    const hash = createHash('sha256').update(text).digest('hex');
    hashes[url] = hash;
    return { url, status: !previous[url] ? 'nou' : previous[url] === hash ? 'neschimbat' : 'modificat' };
}
// Three independent failures trigger a cooldown for that host only.
// A successful probe releases the rest of the queue. Never replace a failed baseline.
const hosts = new Map();
for(const url of list){
  const host=new URL(url).hostname;
  if(!hosts.has(host))hosts.set(host,[]);
  hosts.get(host).push(url);
}
for(const [host,urls] of hosts){
  let pending=urls;
  for(let pass=0;pass<3 && pending.length;pass++){
    if(pass)await pause(pass===1?15000:45000);
    const retry=[];
    let consecutive=0;
    for(const url of pending){
      if(consecutive>=3){
        if(pass<2)retry.push(url);
        else results.push({url,status:'neverificat',error:'Verificare amânată · '+host+' indisponibil după reîncercări'});
        continue;
      }
      try {
        results.push(await inspect(url));
        consecutive=0;
      }catch(error){
        const reason=explain(error);
        const temporary=error.name==='TimeoutError'||error.message==='fetch failed'||/^HTTP (403|408|429|5)/.test(reason);
        consecutive=temporary?consecutive+1:0;
        if(temporary && pass<2)retry.push(url);
        else results.push({url,status:'neverificat',error:reason});
        console.warn(host+' · încercare '+(pass+1)+' · '+reason);
      }
    }
    pending=retry;
  }
}
results.sort((a,b)=>a.url.localeCompare(b.url));
const failures = results.filter(r => r.status === 'neverificat').length;
await writeFile(path.join(out, 'report.json'), JSON.stringify({ checkedAt: new Date().toISOString(), results }, null, 2));
if (Object.keys(hashes).length) await writeFile(path.join(out, 'baseline.json'), JSON.stringify(hashes, null, 2));
if (process.env.GITHUB_ACTIONS) for (const result of results.filter(r => r.status === 'modificat')) console.log('::warning::Sursă modificată ' + result.url);
console.log(JSON.stringify({ total: list.length, failures, changed: results.filter(r => r.status === 'modificat').length }));
if(process.env.GITHUB_STEP_SUMMARY){
  const summary=['## Surse legislative', '', (list.length-failures)+' din '+list.length+' surse accesibile și validate tehnic. '+failures+' neverificate.',
    '', 'O sursă inaccesibilă nu indică o modificare a legii. Ultima amprentă validă se păstrează. Verificarea conținutului juridic rămâne manuală.', ''];
  for(const row of results.filter(r=>r.status!=='neschimbat')){
    summary.push('- ['+(expected.get(row.url)||row.url)+']('+row.url+') · '+row.status+(row.error?' · '+row.error.replace(/[<>]/g,''):''));
  }
  await appendFile(process.env.GITHUB_STEP_SUMMARY,summary.join('\n')+'\n');
}
if (failures) process.exitCode = 1;
