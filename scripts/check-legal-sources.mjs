// Verifică disponibilitatea și amprenta paginilor oficiale deja referite.
import { readFile, readdir, writeFile, mkdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import catalog from '../modules/operative-laws.js';
import { checkTitle } from './legal-title.mjs';
const expected = new Map(catalog.ACTS.map(a=>[a.url,a.code]));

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
for (const url of list) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'error' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    if (!(response.headers.get('content-type') || '').includes('text/html')) throw new Error('Răspuns neașteptat');
    const html = await response.text();
    const text = html.replace(/<(script|style|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
    if (text.length < 500 || /access denied|request blocked|verify you are human/i.test(text)) throw new Error('Conținut indisponibil');
    if (expected.has(url)) checkTitle(html,expected.get(url));
    const hash = createHash('sha256').update(text).digest('hex');
    hashes[url] = hash;
    results.push({ url, status: !previous[url] ? 'nou' : previous[url] === hash ? 'neschimbat' : 'modificat' });
  } catch (error) {
    results.push({ url, status: 'neverificat', error: String(error.message).slice(0, 120) });
  }
}
const failures = results.filter(r => r.status === 'neverificat').length;
await writeFile(path.join(out, 'report.json'), JSON.stringify({ checkedAt: new Date().toISOString(), results }, null, 2));
if (Object.keys(hashes).length) await writeFile(path.join(out, 'baseline.json'), JSON.stringify(hashes, null, 2));
if (process.env.GITHUB_ACTIONS) for (const result of results.filter(r => r.status === 'modificat')) console.log('::warning::Sursă modificată ' + result.url);
console.log(JSON.stringify({ total: list.length, failures, changed: results.filter(r => r.status === 'modificat').length }));
if (failures) process.exitCode = 1;
