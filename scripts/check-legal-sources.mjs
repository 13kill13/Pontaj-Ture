// Verifică disponibilitatea și amprenta paginilor oficiale deja referite.
import { appendFile, readFile, readdir, writeFile, mkdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import catalog from '../modules/operative-laws.js';
import OperativeData from '../modules/operative-data.js';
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
// Keep institutional documents separate. They may describe just one change
// or an earlier edition and cannot replace the consolidated act.
globalThis.window={OperativeData};
const documents=new Map();
const cases=catalog.getAllOffenses();
for(const o of cases){
  const act=catalog.ACTS.find(a=>a.id===o.actId);
  if(act && !expected.has(o.lawUrl))expected.set(o.lawUrl,act.code);
  for(const link of [o.evidenceUrl,...(o.additionalSources||[]).map(row=>row[0])]){
    if(!link || /^lege-\d+-\d{4}\.pdf#page=\d+$/.test(link))continue;
    const url=new URL(link);
    if(url.protocol!=='https:' || url.hostname==='legislatie.just.ro')continue;
    url.hash='';
    if(!documents.has(url.href))documents.set(url.href,new Set());
    documents.get(url.href).add(o.id);
  }
}
delete globalThis.window;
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
// Preserve last confirmed evidence for inaccessible URLs without counting it as a live check.
const archive=JSON.parse(await readFile(new URL('./institutional-baseline.json',import.meta.url),'utf8'));
previous={...archive.hashes,...previous};
const hashes = { ...previous };
function fingerprint(url,content){
  const hash=createHash('sha256').update(content).digest('hex');
  hashes[url]=hash;
  return {url,status:!previous[url]?'nou':previous[url]===hash?'neschimbat':'modificat'};
}
const results = [];
function explain(error) {
  const cause=error.cause || error;
  return [error.message, cause.code || cause.name, cause!==error && cause.message]
    .filter(Boolean).join(' · ').replace(/[\r\n]+/g,' ').slice(0,200);
}
async function inspect(url,document=false) {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'error',
      headers: {'User-Agent':'Pontaj-Ture/1.0 (+https://github.com/13kill13/Pontaj-Ture)',Accept:document?'application/pdf, text/html;q=0.9, */*;q=0.5':'text/html'} });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    if(document && (/\.pdf$/i.test(new URL(url).pathname) || /application\/pdf/i.test(response.headers.get('content-type')))){
      const bytes=Buffer.from(await response.arrayBuffer());
      if(bytes.length<500 || !bytes.subarray(0,1024).includes('%PDF-') || !bytes.subarray(-2048).includes('%%EOF'))throw Error('Document PDF neconfirmat');
      return fingerprint(url,bytes);
    }
    if (!(response.headers.get('content-type') || '').includes('text/html')) throw new Error('Răspuns neașteptat');
    const html = await response.text();
    const text = html.replace(/<(script|style|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
    if (text.length < 500 || /access denied|request blocked|verify you are human/i.test(text)) throw new Error('Conținut indisponibil');
    if (expected.has(url)) checkTitle(html,expected.get(url));
    return fingerprint(url,text);
}
// Three independent failures trigger a cooldown for that host only.
// A successful probe releases the rest of the queue. Never replace a failed baseline.
const hosts = new Map();
for(const url of list){
  const host=new URL(url).hostname;
  if(!hosts.has(host))hosts.set(host,[]);
  hosts.get(host).push(url);
}
async function primary(host,urls){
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
const supplementary=[];
async function secondary(){
  const queue=[...documents];
  async function worker(){
    while(queue.length){
      const [url,ids]=queue.shift();
      let result;
      for(let attempt=0;attempt<3;attempt++){
        try{result=await inspect(url,true);break;}
        catch(error){
          result={url,status:'neverificat',error:explain(error)};
          if(attempt===2 || !(error.name==='TimeoutError'||error.message==='fetch failed'||/^HTTP (408|429|5)/.test(result.error)))break;
          await pause(attempt?6000:2000);
        }
      }
      supplementary.push({...result,cases:[...ids],...(result.error && archive.hashes[url]?
        {archivedAt:archive.checkedAt,archivedSHA256:archive.hashes[url]}:{})});
    }
  }
  await Promise.all([worker(),worker(),worker()]);
  supplementary.sort((a,b)=>a.url.localeCompare(b.url));
}
const secondaryOnly=process.argv.includes('--supplementary-only');
if(secondaryOnly)await secondary();
else await Promise.all([secondary(),...[...hosts].map(([host,values])=>primary(host,values))]);
results.sort((a,b)=>a.url.localeCompare(b.url));
const unavailable=results.filter(r=>r.status==='neverificat');
const failures=unavailable.length;
const available=supplementary.filter(r=>r.status!=='neverificat');
const coverage=cases.map(o=>{
  const primary=results.find(row=>row.url===o.lawUrl);
  const related=available.filter(row=>row.cases.includes(o.id)).map(row=>row.url);
  return {id:o.id,title:o.title,law:o.law,article:o.prevArt,sanction:o.sancArt,url:o.lawUrl,
    status:primary?.status||'neverificat',supplementary:related};
});
const outage=unavailable.length>0 && unavailable.every(r=>new URL(r.url).hostname==='legislatie.just.ro' &&
  /^(fetch failed · (UND_ERR_SOCKET|ETIMEDOUT|ECONNRESET|UND_ERR_CONNECT_TIMEOUT)|The operation was aborted due to timeout|HTTP (403|408|429|5\d\d)|Verificare amânată)/.test(r.error));
const monitor=process.argv.includes('--monitor');
const incomplete=!!failures || available.length<supplementary.length;
const reportState=secondaryOnly?'suplimentar':incomplete?'parțial':'complet';
const missing=coverage.filter(row=>row.status==='neverificat');
const notice='Raport '+reportState+' · '+missing.length+' din '+coverage.length+' fișe fără acces confirmat la actul principal. '+available.length+' din '+supplementary.length+' documente suplimentare accesibile.';
console.log(notice);
if(process.env.GITHUB_ACTIONS && incomplete)console.log('::warning title=Acoperire legislativă incompletă::'+notice);
if(process.env.GITHUB_OUTPUT)await appendFile(process.env.GITHUB_OUTPUT,'state='+reportState+'\n');

await writeFile(path.join(out, 'report.json'), JSON.stringify({ checkedAt: new Date().toISOString(), results, supplementary, reportState, coverage }, null, 2));
if (Object.keys(hashes).length) await writeFile(path.join(out, 'baseline.json'), JSON.stringify(hashes, null, 2));
if (process.env.GITHUB_ACTIONS) for (const result of [...results,...supplementary].filter(r => r.status === 'modificat')) console.log('::warning::Sursă modificată ' + result.url);
console.log(JSON.stringify({ total: results.length, failures, changed: results.filter(r => r.status === 'modificat').length }));
console.log('Documente instituționale accesibile · '+available.length+' din '+supplementary.length+' pentru '+new Set(available.flatMap(r=>r.cases)).size+' fișe');
if(process.env.GITHUB_STEP_SUMMARY){
  const summary=['## Surse legislative · '+reportState, '', notice,'', (results.length-failures)+' din '+results.length+' surse accesibile și validate tehnic. '+failures+' neverificate.',
    '', 'O sursă inaccesibilă nu indică o modificare a legii. Ultima amprentă validă se păstrează. Verificarea conținutului juridic rămâne manuală.', ''];
  for(const row of results.filter(r=>r.status!=='neschimbat')){
    summary.push('- ['+(expected.get(row.url)||row.url)+']('+row.url+') · '+row.status+(row.error?' · '+row.error.replace(/[<>]/g,''):''));
  }
  summary.push('','### Documente instituționale suplimentare','','Aceste surse pot fi istorice sau parțiale. Disponibilitatea lor nu confirmă forma consolidată.','');
  for(const row of supplementary){
    summary.push('- ['+new URL(row.url).hostname+']('+row.url+') · '+row.status+' · '+row.cases.join(', '));
  }
  summary.push('','### Fișe Operativ','','| Fișă | Act principal | Documente suplimentare accesibile |','|---|---|---|');
  for(const row of coverage)summary.push('| '+row.title.replaceAll('|','/')+' | ['+row.status+']('+row.url+') | '+row.supplementary.length+' |');
  await appendFile(process.env.GITHUB_STEP_SUMMARY,summary.join('\n')+'\n');
}
// Monitoring produces a partial report during a portal outage. Strict checks
// still fail on every missing primary source, as do wrong acts in either mode.
if(secondaryOnly ? incomplete : (failures && !(monitor && outage && available.length && results.some(r=>r.status!=='neverificat')))) process.exitCode=1;
