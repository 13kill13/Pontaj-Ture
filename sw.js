/* Service worker: instalare ca aplicație și funcționare offline.
   Fișierele statice sunt cache-uite pe URL-ul propriu; actualizarea se face în fundal,
   iar offline se servește copia exactă a paginii sau resursei cerute.
   __BUILD_VERSION__ este înlocuit de build cu un hash nou la fiecare reconstrucție. */
const CACHE = 'pontaj-ture-v__BUILD_VERSION__-ui41-timefield-local-ai-integrity';
const INTEGRITY = /* HASHES */ {};
const ASSETS = [
  /* EDITIONS */
  './modules/sync-hub.js', './sync/extensie.zip', './sync/termux-bootstrap.sh',
  './sync/pontaj-sync-windows.cmd', './sync/pontaj-sync-windows.ps1', './sync/pontaj-sync-linux.sh',
  './sync/install-handler.sh', './sync/install-handler.cmd', './sync/install-handler.ps1',
  './sync/sync-pc.zip', './sync/sync-handler.zip', './sync/github-actions.zip',
  './', './index.html', './calculator-salariu.html', './instalare.html', './iphone.html',
  './styles.css', './workspace.css', './sections.css', './redesign.css', './oracol.css', './freegpt.css', './oracol-rebuild.css', './modules/workspace.js', './modules/redesign.js', './modules/chronos-features.js', './modules/oracol-shell.js', './modules/oracol-ai.js', './modules/oracol-local-worker.js', './modules/oracol-flow.js', './modules/oracol-rebuild.js', './vendor/manrope/Manrope.ttf', './vendor/manrope/OFL.txt', './theme.js', './app.js', './supabase.js',
  './holidays-data.js', './holidays-data.json',
  './mechanics-data.js', './mechanics-data.json',
  './guides-data.js', './guides-data.json', './guides.js',
  './modules/day-details.js', './modules/dialogs.js',
  './modules/calc-engine.js', './modules/calc-ui.js',
  './modules/salary.js', './modules/sectors.js', './modules/sector-reader.js', './modules/sis.js', './modules/sector-library.js', './modules/professions.js',
  './modules/hub.js', './modules/ux.js', './modules/ux2.js',
  './modules/calendar-extras.js', './modules/compare-qr.js',
  './vendor/ocr/tesseract.min.js', './vendor/ocr/worker.min.js',
  './vendor/ocr/tesseract-core-lstm.wasm.js', './vendor/ocr/ocrb.traineddata.gz',
  './vendor/qr/qrcode.js', './vendor/qr/jsQR.js',
  './modules/operative-scanners.js', './modules/operative-data.js', './modules/operative-laws.js', './modules/operative-guides.js', './modules/operative-activity.js', './modules/operative-pv.js', './modules/operative-admin.js',
  './modules/offline.js', './modules/auth.js', './modules/i18n.js',
  './PV%20Contraventie.pdf', './lege-141-2025.pdf', './lege-176-2024.pdf', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png'
];
const urlOf=file=>new URL(file,self.registration.scope);
const files=new Map(ASSETS.map(file=>[urlOf(file).pathname,file]));
for(const [path,file] of [...files]){
  if(path.endsWith('.html'))files.set(path.slice(0,-5),file);
}
// Cloudflare Pages redirecționează /index.html și celelalte pagini la URL-uri curate.
// O navigare offline nu poate folosi un răspuns redirecționat cu redirect=manual.
async function installRelease(){
  const cache=await caches.open(CACHE);
  const queue=ASSETS.slice();
  async function next(){
    while(queue.length){
      const asset=queue.shift(),url=urlOf(asset);
      for(let attempt=0;;attempt++){
        try{
          const source=new URL(url);
          const integrity=INTEGRITY[asset]||'';
          const main=asset==='.'||asset==='./'||asset==='index.html'||asset==='./index.html';
          if(integrity||main)source.searchParams.set('v','__BUILD_VERSION__');
          const res=await fetch(source,{cache:'reload',credentials:'same-origin',integrity});
          if(res.status!==200||new URL(res.url).origin!==url.origin ||
              (!asset.endsWith('.html')&&asset!=='./'&&/text\/html/.test(res.headers.get('Content-Type')||'')))throw Error(asset);
          if(main&&!(await res.clone().text()).includes('modules/sis.js?v=__BUILD_VERSION__'))throw Error('Versiune HTML diferită');
          const plain=res.redirected?new Response(res.body,{status:200,headers:res.headers}):res;
          await cache.put(url,plain);
          break;
        }catch(e){
          if(attempt>=2)throw e;
          await new Promise(resolve=>setTimeout(resolve,400*(attempt+1)));
        }
      }
    }
  }
  await Promise.all(Array.from({length:5},next));
  await self.skipWaiting();
}
self.addEventListener('install',e=>e.waitUntil(installRelease()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await self.clients.claim();
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('pontaj-ture-v')&&k!==CACHE).map(k=>caches.delete(k)));
})()));
async function cachedResponse(req,asset){
  const cache=await caches.open(CACHE);
  const res=await cache.match(urlOf(asset));
  if(!res)return fetch(req);
  const range=req.headers.get('range');
  if(!range)return res;
  const bytes=await res.arrayBuffer(),size=bytes.byteLength;
  const match=/^bytes=(\d*)-(\d*)$/i.exec(range);
  if(!match||(!match[1]&&!match[2]))return new Response(bytes,{headers:res.headers});
  const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
  const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  return new Response(bytes.slice(start,end+1),{status:206,headers:{
    'Content-Range':'bytes '+start+'-'+end+'/'+size,'Accept-Ranges':'bytes','Content-Length':String(end-start+1),
    'Content-Type':res.headers.get('Content-Type')||'application/octet-stream'
  }});
}
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  const asset=files.get(url.pathname);
  if(asset)e.respondWith(cachedResponse(req,asset));
});
self.addEventListener('message',e=>{
  if(e.data?.type!=='offline-status'||!e.ports[0])return;
  e.waitUntil(caches.open(CACHE).then(async cache=>{
    const present=new Set((await cache.keys()).map(req=>req.url));
    e.ports[0].postMessage({ready:ASSETS.every(a=>present.has(urlOf(a).href)),version:CACHE,count:ASSETS.length});
  }));
});
self.addEventListener('message', function (e) {
  const msg = e.data || {};
  if (msg.type === 'notify' && msg.title) {
    e.waitUntil(self.registration.showNotification(msg.title, msg.options || {}));
  }
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (let i = 0; i < list.length; i++) {
      if (list[i].focus) return list[i].focus();
    }
    return clients.openWindow('./index.html');
  }));
});
