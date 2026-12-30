// Static build: copiază site-ul în dist/, generează scripturile de date,
// actualizează hash-ul de cache (sw.js + HTML), generează iconițele PNG (calendar verde)
// și construiește pachetul offline pentru PC („Pontaj Ture.zip”).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

const root = __dirname;
const dist = path.join(root, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

// Preview is self-contained. Do not copy the online shell or its account, admin and chat clients.
const moduleFiles = [...fs.readFileSync(path.join(root,'index.html'),'utf8')
  .matchAll(/<script src="(modules\/[^"]+\.js)"/g)].map(m=>m[1]).filter(x=>x!=='modules/future-catalog.js');
const staticFiles = [
  'index.html','instalare.html','future.css','orbit.css','vendor/manrope/Manrope.ttf','vendor/manrope/OFL.txt','holidays-data.json',
  'manifest.json','icon.svg','sw.js','PV Contraventie.pdf','lege-141-2025.pdf','lege-176-2024.pdf'
].concat(moduleFiles);
fs.writeFileSync(path.join(dist,'robots.txt'),'User-agent: *\nDisallow: /\n');
fs.writeFileSync(path.join(dist,'_routes.json'),JSON.stringify({version:1,include:['/api/pachet-pc'],exclude:[]}));

for (const file of staticFiles) {
  fs.mkdirSync(path.dirname(path.join(dist, file)), { recursive: true });
  fs.copyFileSync(path.join(root, file), path.join(dist, file));
}

// Motoare locale OCR-B (MRZ) și QR (Compară Calendare) — lazy-loaded la cerere, zero CDN extern.
for (const sub of ['ocr', 'qr']) {
  const vSrc = path.join(root, 'vendor', sub);
  if (fs.existsSync(vSrc)) {
    const vDst = path.join(dist, 'vendor', sub);
    fs.mkdirSync(vDst, { recursive: true });
    for (const f of fs.readdirSync(vSrc)) {
      const p = path.join(vSrc, f);
      if (fs.statSync(p).isFile()) fs.copyFileSync(p, path.join(vDst, f));
    }
  }
}

// Generare fișiere JS de date din JSON (sursă unică de adevăr).
function emitDataScript(jsonFile, jsFile, globalName, comment) {
  const raw = fs.readFileSync(path.join(root, jsonFile), 'utf8');
  JSON.parse(raw); // eșuează imediat dacă JSON-ul e invalid
  fs.writeFileSync(
    path.join(dist, jsFile),
    `/* ${comment} */\nwindow.${globalName} = ${raw.trim()};\n`
  );
}
emitDataScript('holidays-data.json', 'holidays-data.js', 'HOLIDAYS_DATA', 'Generated from holidays-data.json — public holiday dataset');

// Public data only. Reuse the profession, shift and article catalogues without booting the old UI.
function catalogueSlice(file,from,to){
  const source=fs.readFileSync(path.join(root,file),'utf8'), start=source.indexOf(from), end=source.indexOf(to,start);
  if(start<0||end<=start)throw Error('Missing local catalogue in '+file);
  return source.slice(start,end);
}
fs.writeFileSync(path.join(dist,'modules/future-catalog.js'),[
  '(() => {',
  catalogueSlice('modules/professions.js','var LIST =','var ACCENT_PRESETS'),
  catalogueSlice('app.js','const PATTERNS =','function builtinPatterns'),
  catalogueSlice('guides.js','const GUIDES_CONTENT =','function openGuideModal'),
  'window.FCatalog={profiles:LIST,patterns:PATTERNS,articles:GUIDES_CONTENT};})();'
].join('\n'));

// Compile only the original document, classification and formula functions.
// No account, storage, navigation, or network code from the previous shell.
const pvSlice=(a,b)=>catalogueSlice('modules/operative-pv.js','  function '+a+'(',b.startsWith('  ')?b:'  function '+b+'(');
const legacyRules=[
  'window.PTForms=function({esc,allOffenses,uiToast}){',
  'const D=()=>window.OperativeData,S=()=>window.OperativeScanners,allowsModel=k=>!!D().PV_MODELS[k];',
  'const loadAccess=()=>null,loadAgent=()=>({}),_u0=null,renderOperative=()=>{};',
  'const opState={branch:"all",pointValue:D().POINT_VALUE_DEFAULT};',
  pvSlice('todayRo','hasPvWorkInProgress'),
  pvSlice('offensePlan','  var choosingOffense='),
  pvSlice('offenseBounds','removeOffenseFromPv'),
  pvSlice('addOffenseToPv','addCustomOffenseToPv'),
  pvSlice('halfApplied','getSupabase'),
  pvSlice('cnpBoxesHtml','inspectForm'),
  pvSlice('composeFacts','  /* ---------- Camera MRZ live'),
  pvSlice('identityConflict','  var ACT_TO_GUIDE'),
  pvSlice('caseInputs','renderPvTab'),
  'function use(p,branch){opState.pv=p;opState.branch=branch;ageAtOffense(p);}',
  'function fresh(model){opState.branch=model;const p=makeFreshPv();p.rememberAgent=false;p.pointValue=opState.pointValue;return p;}',
  'return {use,fresh,offensePlan,offenseBounds,add:id=>addOffenseToPv(id,true,opState.pv.model),computePvTotals,caseState,caseAdvice,caseMeasures,caseInputs,reviewPv,renderSheet,copyGuide,composeFacts,selectedArticle,speedCheck,parsePvDate,ageAtOffense,applyMrzToPv,applyCnpToPv,reducedAmount};};',
  'window.PTVariants=(()=>{const round2=n=>Math.round(n*100)/100;',
  catalogueSlice('app.js','function enumerateVariants(','// ---------- Motor de calcul configurabil'),
  'return {enumerateVariants,splitVariant};})();',
  'window.PTTransfer=(()=>{const cal=()=>({year:new Date().getFullYear(),month:new Date().getMonth()});',
  catalogueSlice('modules/compare-qr.js','  function b64UrlEncode(', '  function buildCompactQrPayload('),
  catalogueSlice('modules/compare-qr.js','  function expandCompactQrPayload(', '  function applyScannedCalendar('),
  'return {b64UrlEncode,b64UrlDecode,decodeQrRawText};})();'
].join('\n');
new (require('node:vm').Script)(legacyRules); // Fail early if the source moved or an extraction is incomplete.
fs.appendFileSync(path.join(dist,'modules/future-catalog.js'),'\n'+legacyRules);


// O singură sursă verificată pentru Sync, PWA și pachetul file://.
// Catalogul se încarcă la cerere. Se decomprimă doar documentul citit.
const editions = 'docs/legislatie-completa/editii/';
const editionFiles = [];
function buildLibrary() {
  const local = name => fs.readFileSync(path.join(root, editions, name));
  const formatted = JSON.parse(local('ro.json'));
  const europe = JSON.parse(local('ue.json'));
  fs.mkdirSync(path.join(dist, 'legislatie'));
  function publish(name, bytes, sha) {
    if (!/^[a-z0-9]+\.(?:pdf|html)$/.test(name) || digest(bytes)!==sha ||
        bytes.length>25*1024*1024) throw Error('Ediție invalidă '+name);
    const rel='legislatie/'+name;
    fs.writeFileSync(path.join(dist,rel),bytes);
    editionFiles.push(rel);
    return rel;
  }
  const read = name => fs.readFileSync(path.join(root, 'mcp-legislatie', name));
  const specs = JSON.parse(read('acte.json'));
  const seed = JSON.parse(zlib.gunzipSync(read('initial.json.gz')));
  const digest = s => crypto.createHash('sha256').update(s).digest('hex');
  const library = {};
  for (const spec of europe) {
    const {id,celex,consolidare}=spec;
    if (seed[id] || !/^3\d{4}[RDL]\d{4}$/.test(spec.base) ||
        celex !== (consolidare?'0'+spec.base.slice(1)+'-'+consolidare.replaceAll('-',''):spec.base) ||
        spec.url!=='https://eur-lex.europa.eu/legal-content/RO/TXT/?uri=CELEX:'+celex) throw Error('CELEX '+id);
    const raw=JSON.parse(zlib.gunzipSync(local(id+'.json.gz')));
    if(Object.keys(raw.articole).length!==spec.articole)throw Error('Articole '+id);
    seed[id]={...spec,...raw,titlu:spec.code};
  }
  for (const spec of [...specs,...europe]) {
    const {id, tip, numar, an} = spec;
    const doc = seed[id];
    if (library[id] || doc?.id !== id || !spec.celex && doc.url!=='https://legislatie.just.ro/Public/DetaliiDocument/'+spec.document
        || digest(doc.text) !== doc.sha256 || !Object.keys(doc.articole).length) throw Error('Document invalid ' + id);
    // Intervalele din Python sunt exprimate în puncte de cod, JS folosește unități UTF-16.
    let utf16;
    if (/[\uD800-\uDBFF]/.test(doc.text)) {
      utf16 = [0];
      for (const cp of doc.text) utf16.push(utf16[utf16.length-1]+cp.length);
    }
    const spans = {};
    for (const [label, sha] of Object.entries(doc.articole)) {
      const positions=doc.intervale[label];
      const [a,b] = utf16 ? positions.map(n=>utf16[n]) : positions;
      if (digest(doc.text.slice(a,b)) !== sha) throw Error(id + ' · ' + label);
      spans[label]=[a,b];
    }
    if(id==='anexe58'){
      const annexes=[...doc.text.matchAll(/Anexa nr\. (\d+) /g)];
      if(annexes.length!==20)throw Error('Anexe SIS lipsă');
      annexes.forEach((match,i)=>{
        if(Number(match[1])!==i+1)throw Error('Ordinea anexelor SIS');
        spans['Anexa nr. '+match[1]]=[match.index,annexes[i+1]?.index??doc.text.length];
      });
    }
    let offline;
    if (spec.celex) offline=publish(id+'.pdf',local(id+'.pdf'),spec.shaPdf);
    if (formatted[id]) {
      if (formatted[id].shaText!==doc.sha256) throw Error('Actualizează anexele '+id);
      offline=publish(id+'.html',zlib.gunzipSync(local(id+'.html.gz')),formatted[id].shaHtml);
    }
    const code = spec.code || (tip === 'L' ? 'Legea' : tip === 'ORD' ? 'Ordin' : tip) + ' ' + numar + '/' + an;
    const summary = spec.nume || doc.text.slice(doc.titlu.length).split(/EMITENT|Publicat în/i)[0].trim().slice(0,135);
    library[id] = {code, summary, offline, celex:spec.celex, pending:spec.editieIndisponibila, title:doc.titlu, url:doc.url, edition:doc.consolidare,
      date:doc.verificat.slice(0,10), gzip:zlib.gzipSync(JSON.stringify([doc.text,spans])).toString('base64')};
  }
  const references = require('./checks/operative-references.test')(seed);
  fs.writeFileSync(path.join(dist, 'modules/sector-library.js'), 'window.PTSectorLibrary='+JSON.stringify(library)+
    ';window.PTOperativeReferences='+JSON.stringify(references)+';');
}
buildLibrary();

// ---------- Cache busting: hash peste TOATE resursele aplicației ----------
const versionHash = crypto.createHash('sha256');
const ocrFiles = fs.readdirSync(path.join(root,'vendor/ocr')).map(f => 'vendor/ocr/' + f);
const hashFiles = staticFiles.concat(['modules/professions.js','app.js','guides.js','modules/operative-pv.js','modules/compare-qr.js','vendor/qr/qrcode.js','vendor/qr/jsQR.js'],ocrFiles);
// Explicit inclusion only. Never copy a checkout, local configuration or credentials.
const clients = ['pontaj-sync-windows.cmd','pontaj-sync-windows.ps1','pontaj-sync-linux.sh'];
const handlers = ['install-handler.cmd','install-handler.ps1','install-handler.sh'];
const extensionFiles = ['manifest.json','sync.html','sync.js','open.js','sync.css'];
const catalogueFiles = ['acte.json','initial.json.gz'];
const syncSources = [...catalogueFiles,'resync.py','resync_eu.py','test_resync_eu.py','requirements-sync.txt','test_resync.py','README.md']
  .map(name=>'mcp-legislatie/'+name).concat('.github/workflows/resync-legislatie.yml',
    ['Dockerfile','.dockerignore','worker.py','start.py','proxy.py','install.sh','pontaj-legislatie.service','pontaj-legislatie.timer']
      .map(name=>'scripts/runner/'+name));
hashFiles.push('docs/legislatie-completa/audit-operativ.json','checks/operative-references.test.js',...fs.readdirSync(editions).sort().map(f=>editions+f), 'build.js', ...syncSources, ...[...clients,...handlers,'termux-bootstrap.sh','PC.txt']
  .map(name=>'sync-tools/'+name),...extensionFiles.map(name=>'sync-tools/extension/'+name));
// Browsers block fetch(file://...). Package worker and language as a lazy local script.
const ocrDir = path.join(dist,'vendor/ocr');
const readOcr = f => fs.readFileSync(path.join(ocrDir,f));
const workerCode = ['tesseract-core-lstm.wasm.js','worker.min.js'].map(f=>readOcr(f).toString()).join('\n;\n');
const language = readOcr('ocrb.traineddata.gz').toString('base64');
fs.writeFileSync(path.join(ocrDir,'portable.js'),
  'window.portableOCR=' + JSON.stringify({workerCode,language}) + ';');
hashFiles.forEach(f => {
  versionHash.update(f);
  versionHash.update(fs.readFileSync(path.join(root, f)));
});
const buildVersion = versionHash.digest('hex').slice(0, 12);

const swPath = path.join(dist, 'sw.js');
const swSource = fs.readFileSync(swPath, 'utf8');
if (!swSource.includes('__BUILD_VERSION__')) throw new Error('sw.js is missing the build-version placeholder');
// The install must use the exact bytes from this build, even during CDN propagation.
const verifiedAssets = [...editionFiles,'modules/future-catalog.js','modules/sector-library.js',...moduleFiles,'future.css','orbit.css','holidays-data.js'];
const integrity = Object.fromEntries(verifiedAssets.map(f=>['./'+f,
  'sha256-'+crypto.createHash('sha256').update(fs.readFileSync(path.join(dist,f))).digest('base64')]));
fs.writeFileSync(swPath, swSource.replace(/__BUILD_VERSION__/g, buildVersion)
  .replace('/* HASHES */ {}',JSON.stringify(integrity))
  .replace('/* EDITIONS */',editionFiles.map(f=>"'./"+f+"',").join('\n  ')));

for (const htmlFile of ['index.html','instalare.html']) {
  const p = path.join(dist, htmlFile);
  let html = fs.readFileSync(p, 'utf8');
  html = html.replace(/(<script[^>]*\ssrc=")([^" ]+\.js)(")/g, (m, a, src, c) =>
    /^https?:\/\//.test(src) ? m : a + src + (src.indexOf('?') >= 0 ? '&' : '?') + 'v=' + buildVersion + c);
  html = html.replace(/(<link[^>]*\shref=")([^" ]+\.css)(")/g, (m, a, src, c) =>
    a + src + (src.indexOf('?') >= 0 ? '&' : '?') + 'v=' + buildVersion + c);
  fs.writeFileSync(p, html);
}
console.log('Cache-busted assets with build version ' + buildVersion);

// ---------- Iconițe PNG: calendarul verde oficial (identic cu icon.svg) ----------
let crcTable = null;
function crc32(buf) {
  if (!crcTable) {
    crcTable = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      crcTable[n] = c >>> 0;
    }
  }
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}
function inRoundRect(px, py, x, y, w, h, r) {
  if (px < x || px > x + w || py < y || py > y + h) return false;
  const rx = Math.max(0, Math.min(r, w / 2, h / 2));
  if (px < x + rx && py < y + rx) return Math.hypot(px - (x + rx), py - (y + rx)) <= rx;
  if (px > x + w - rx && py < y + rx) return Math.hypot(px - (x + w - rx), py - (y + rx)) <= rx;
  if (px < x + rx && py > y + h - rx) return Math.hypot(px - (x + rx), py - (y + h - rx)) <= rx;
  if (px > x + w - rx && py > y + h - rx) return Math.hypot(px - (x + w - rx), py - (y + h - rx)) <= rx;
  return true;
}
function sampleIconColor(u, v, opaqueSquare) {
  // Coordonate în spațiul viewBox 0..512 (exact ca icon.svg)
  if (!opaqueSquare && !inRoundRect(u, v, 0, 0, 512, 512, 96)) return [0, 0, 0, 0];
  let col = [29, 158, 117, 255]; // #1D9E75
  if (inRoundRect(u, v, 88, 120, 336, 304, 32)) col = [255, 255, 255, 255]; // #ffffff
  if (inRoundRect(u, v, 88, 120, 336, 72, 32) || (u >= 88 && u <= 424 && v >= 164 && v <= 192)) col = [23, 128, 96, 255]; // #178060
  if (Math.hypot(u - 168, v - 92) <= 22 || Math.hypot(u - 344, v - 92) <= 22) col = [255, 209, 102, 255]; // #FFD166
  if (inRoundRect(u, v, 128, 232, 104, 104, 16)) col = [230, 241, 251, 255]; // #E6F1FB
  if (inRoundRect(u, v, 280, 232, 104, 104, 16)) col = [238, 237, 254, 255]; // #EEEDFE
  if (inRoundRect(u, v, 128, 356, 256, 40, 12)) col = [227, 246, 238, 255]; // #E3F6EE
  return col;
}
function makeCalendarIcon(size, opaqueSquare) {
  const rows = Buffer.alloc((size * 4 + 1) * size);
  const scale = 512 / size;
  const sub = [0.25, 0.75]; // 2x2 supersampling pentru margini curate
  for (let y = 0; y < size; y++) {
    const off = y * (size * 4 + 1);
    rows[off] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < 2; sy++) {
        for (let sx = 0; sx < 2; sx++) {
          const c = sampleIconColor((x + sub[sx]) * scale, (y + sub[sy]) * scale, opaqueSquare);
          r += c[0] * c[3]; g += c[1] * c[3]; b += c[2] * c[3]; a += c[3];
        }
      }
      const p = off + 1 + x * 4;
      if (a > 0) {
        rows[p] = Math.round(r / a);
        rows[p + 1] = Math.round(g / a);
        rows[p + 2] = Math.round(b / a);
        rows[p + 3] = Math.round(a / 4);
      }
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr), pngChunk('IDAT', zlib.deflateSync(rows)), pngChunk('IEND', Buffer.alloc(0))
  ]);
}
const icon192 = makeCalendarIcon(192, false);
const icon512 = makeCalendarIcon(512, true); // maskable + any: fundal plin fără transparență
const iconApple = makeCalendarIcon(180, true); // iOS cere icon pătrat fără transparență
fs.writeFileSync(path.join(dist, 'icon-192.png'), icon192);
fs.writeFileSync(path.join(dist, 'icon-512.png'), icon512);
fs.writeFileSync(path.join(dist, 'apple-touch-icon.png'), iconApple);
// Sincronizăm și iconițele din rădăcină ca să fie mereu calendarul verde
fs.writeFileSync(path.join(root, 'icon-192.png'), icon192);
fs.writeFileSync(path.join(root, 'icon-512.png'), icon512);
fs.writeFileSync(path.join(root, 'apple-touch-icon.png'), iconApple);

// ---------- Pachet PC (.zip) cu lansator curat în rădăcină + subfolder app/ ----------
function dosTime() { const d = new Date(); return ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF; }
function dosDate() { const d = new Date(); return (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF; }
function zipStore(entries, stable=false) {
  const locals = [], central = [];
  let offset = 0;
  entries.forEach(e => {
    const name = Buffer.from(e.name, 'utf8'), data = e.data;
    const crc = crc32(data), tm = stable?0:dosTime(), dt = stable?33:dosDate();
    const packed = stable ? data : zlib.deflateRawSync(data);
    const method = stable ? 0 : 8;
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034B50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0, 6);
    lh.writeUInt16LE(method, 8); lh.writeUInt16LE(tm, 10); lh.writeUInt16LE(dt, 12);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(packed.length, 18); lh.writeUInt32LE(data.length, 22);
    lh.writeUInt16LE(name.length, 26); lh.writeUInt16LE(0, 28);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014B50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0, 8); ch.writeUInt16LE(method, 10); ch.writeUInt16LE(tm, 12); ch.writeUInt16LE(dt, 14);
    ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(packed.length, 20); ch.writeUInt32LE(data.length, 24);
    ch.writeUInt16LE(name.length, 28); ch.writeUInt16LE(0, 30); ch.writeUInt16LE(0, 32);
    ch.writeUInt16LE(0, 34); ch.writeUInt16LE(0, 36); ch.writeUInt32LE(0, 38); ch.writeUInt32LE(offset, 42);
    locals.push(lh, name, packed);
    central.push(ch, name);
    offset += lh.length + name.length + packed.length;
  });
  const centralBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054B50, 0); end.writeUInt16LE(0, 4); end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralBuf.length, 12); end.writeUInt32LE(offset, 16); end.writeUInt16LE(0, 20);
  return Buffer.concat(locals.concat([centralBuf, end]));
}

const iconSvgB64 = fs.readFileSync(path.join(dist, 'icon.svg')).toString('base64');
const launcherHtml = `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Pontaj Ture</title>
  <link rel="icon" href="data:image/svg+xml;base64,${iconSvgB64}" type="image/svg+xml" />
  <style>
    :root { --bg:#eef3f0; --card:#fff; --ink:#10241c; --muted:#5b6b64; --line:#d9e2dd; --green:#1D9E75; }
    @media (prefers-color-scheme: dark) { :root { --bg:#0d1512; --card:#16201c; --ink:#e6f2ec; --muted:#9db1a8; --line:#2a3a33; } }
    * { box-sizing:border-box; }
    body { margin:0; background:var(--bg); color:var(--ink); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; line-height:1.5; padding:40px 18px; }
    .card { max-width:620px; margin:0 auto; background:var(--card); border:1px solid var(--line); border-radius:22px; padding:32px 26px; text-align:center; box-shadow:0 10px 30px rgba(0,0,0,.08); }
    .icon { width:96px; height:96px; border-radius:24px; display:block; margin:0 auto 14px; }
    h1 { margin:0 0 6px; font-size:28px; letter-spacing:-.02em; }
    p { color:var(--muted); font-size:14px; margin:6px 0; }
    .go { display:inline-block; margin:18px 0 8px; background:var(--green); color:#fff; padding:14px 34px; border-radius:14px; font-weight:700; font-size:16px; text-decoration:none; }
    .steps { text-align:left; margin-top:22px; display:grid; gap:10px; }
    details { border:1px solid var(--line); border-radius:14px; padding:10px 14px; }
    summary { cursor:pointer; font-weight:700; }
    ol { margin:10px 0 2px 20px; padding:0; color:var(--muted); font-size:13.5px; } li { margin:4px 0; }
    .more { display:inline-block; margin-top:14px; color:var(--green); font-weight:700; font-size:14px; }
  </style>
</head>
<body>
  <div class="card">
    <img class="icon" alt="Pontaj Ture" src="data:image/svg+xml;base64,${iconSvgB64}" />
    <h1>Pontaj Ture</h1>
    <p>Calendar de ture, ore pontate, SDSL, ture libere și salariu — pe computerul tău.</p>
    <a class="go" href="app/index.html">Deschide Pontaj Ture</a>
    <p>Datele rămân pe acest computer. Funcționează și fără internet.</p>
    <div class="steps">
      <details><summary>🪟 Windows — scurtătură pe desktop (cu iconița aplicației)</summary><ol>
        <li>Deschide <b>Pontaj Ture</b> în Chrome sau Edge (butonul de mai sus).</li>
        <li>Chrome: meniul ⋮ → <b>Salvează și distribuie</b> → <b>Creează comandă rapidă…</b> (bifează „Deschide ca fereastră”). Edge: meniul ⋯ → <b>Aplicații</b> → <b>Instalează acest site ca aplicație</b>.</li>
        <li>Aplicația apare pe desktop și în meniul Start, cu iconița ei.</li></ol></details>
      <details><summary>🍎 Mac — în Dock</summary><ol>
        <li>Deschide aplicația în Safari: <b>Fișier → Adaugă în Dock…</b> (macOS Sonoma sau mai nou).</li>
        <li>În Chrome sau Edge: meniul ⋮ → <b>Salvează și distribuie → Instalează Pontaj Ture</b>.</li></ol></details>
      <details><summary>🐧 Linux</summary><ol>
        <li>Deschide aplicația în Chrome, Chromium sau Edge.</li>
        <li>Meniul ⋮ → <b>Salvează și distribuie → Instalează Pontaj Ture</b>. Apare în lista de aplicații.</li>
        <li>În Firefox: marchează pagina cu ★ sau trage iconița de lângă adresă pe desktop.</li></ol></details>
    </div>
    <a class="more" href="app/instalare.html">Ghid de instalare</a>
  </div>
</body>
</html>
`;

// Keep independent admin distribution tests runnable without including sync tools in this preview.
if (process.env.PT_SPLIT_ZIP==='1' && process.env.CF_PAGES!=='1') {
const hubDir=path.join(dist,'sync');
fs.mkdirSync(hubDir,{recursive:true});
const sourceFile=rel=>fs.readFileSync(path.join(root,rel));
const pack=(name,entries)=>fs.writeFileSync(path.join(hubDir,name),zipStore(entries,true));
const scripts=[...clients,...handlers,'termux-bootstrap.sh','PC.txt'].map(name=>{
  let text=sourceFile('sync-tools/'+name).toString().replace(/\r\n/g,'\n');
  if(name==='termux-bootstrap.sh'){
    const linux=sourceFile('sync-tools/pontaj-sync-linux.sh').toString().replace(/\r\n/g,'\n');
    text=text.replace(/^exec bash .*$/m,()=>linux.slice(linux.indexOf('\n')+1));
  }
  if(/\.(ps1|cmd)$/.test(name)) text=text.replace(/\n/g,'\r\n');
  if(name.endsWith('.ps1')) text='\ufeff'+text;
  const data=Buffer.from(text);
  if(!name.endsWith('.txt')) fs.writeFileSync(path.join(hubDir,name),data);
  return {name,data};
});
pack('sync-pc.zip',scripts.filter(e=>clients.includes(e.name)||e.name==='PC.txt'));
pack('sync-handler.zip',scripts.filter(e=>e.name!=='termux-bootstrap.sh'));
pack('extensie.zip',[
  ...extensionFiles.map(name=>({name,data:sourceFile('sync-tools/extension/'+name)})),
  ...catalogueFiles.map(name=>({name,data:sourceFile('mcp-legislatie/'+name)})),
  {name:'icon-192.png',data:icon192}
]);
pack('github-actions.zip',syncSources.map(name=>({name,data:sourceFile(name)})));

}
const zipEntries = [{ name: 'Pontaj Ture.html', data: Buffer.from(launcherHtml, 'utf8') }];
fs.readdirSync(dist)
  .filter(f => fs.statSync(path.join(dist, f)).isFile() && f !== 'Pontaj Ture.zip' && !f.startsWith('_'))
  .forEach(f => {
    let data=fs.readFileSync(path.join(dist, f));
    // În arhivă, portable.js conține deja motorul, workerul și datele OCR.
    if (f==='index.html') data=Buffer.from(data.toString().replace('<html ', '<html data-portable="true" '));
    if (f==='sw.js') data=Buffer.from(data.toString().replace("'./vendor/ocr/worker.min.js',", "'./vendor/ocr/portable.js',")
      .replace("'./vendor/ocr/tesseract-core-lstm.wasm.js', './vendor/ocr/ocrb.traineddata.gz',",''));
    zipEntries.push({name:'app/'+f,data});
  });
if (fs.existsSync(path.join(dist, 'modules'))) {
  fs.readdirSync(path.join(dist, 'modules'))
    .filter(f => fs.statSync(path.join(dist, 'modules', f)).isFile())
    .forEach(f => zipEntries.push({ name: 'app/modules/' + f, data: fs.readFileSync(path.join(dist, 'modules', f)) }));
}

const hdr = Buffer.alloc(22);
hdr.writeUInt16LE(0, 0); hdr.writeUInt16LE(1, 2); hdr.writeUInt16LE(1, 4);
hdr[6] = 192; hdr[7] = 192; hdr.writeUInt16LE(1, 10); hdr.writeUInt16LE(32, 12);
hdr.writeUInt32LE(icon192.length, 14); hdr.writeUInt32LE(22, 18);
const ico = Buffer.concat([hdr, icon192]);
fs.writeFileSync(path.join(dist, 'icon.ico'), ico);
for (const dir of ['ocr','qr','manrope']) {
  for (const file of fs.readdirSync(path.join(dist,'vendor',dir))) {
    if (dir==='ocr' && ['worker.min.js','tesseract-core-lstm.wasm.js','ocrb.traineddata.gz'].includes(file)) continue;
    const rel = 'vendor/' + dir + '/' + file;
    zipEntries.push({name:'app/'+rel,data:fs.readFileSync(path.join(dist,rel))});
  }
}
zipEntries.push({ name: 'app/icon.ico', data: ico });

for (const name of editionFiles) zipEntries.push({name:'app/'+name,data:fs.readFileSync(path.join(dist,name))});
const portableZip=zipStore(zipEntries);
// În Pages, aceeași arhivă se livrează în flux prin /api/pachet-pc.
if (process.env.CF_PAGES==='1' || process.env.PT_SPLIT_ZIP==='1') {
  const downloads=path.join(dist,'download');
  fs.mkdirSync(downloads);
  const sizes=[], chunk=22*1024*1024;
  for(let offset=0;offset<portableZip.length;offset+=chunk){
    const part=portableZip.subarray(offset,offset+chunk);
    fs.writeFileSync(path.join(downloads,'pc-'+buildVersion+'-'+sizes.length+'.bin'),part);
    sizes.push(part.length);
  }
  if(sizes.length>5)throw Error('Pachetul depășește cele cinci fragmente permise de endpointul PC');
  fs.writeFileSync(path.join(downloads,'pc.json'),JSON.stringify({version:buildVersion,sizes}));
  fs.writeFileSync(path.join(dist,'_redirects'),'/Pontaj%20Ture.zip /api/pachet-pc 302\n');
  if(process.env.CF_PAGES==='1'){
    const file=path.join(dist,'index.html');
    fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace('<html lang="ro">','<html lang="ro" data-download="api/pachet-pc">'));
  }
}
if(process.env.CF_PAGES!=='1') fs.writeFileSync(path.join(dist, 'Pontaj Ture.zip'), portableZip);
console.log('Static site built into dist/ (green calendar icons, cache-busted HTML/SW, and Pontaj Ture.zip)');
