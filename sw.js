/* Service worker: instalare ca aplicație și funcționare offline.
   Fișierele statice sunt cache-uite pe URL-ul propriu; actualizarea se face în fundal,
   iar offline se servește copia exactă a paginii sau resursei cerute.
   __BUILD_VERSION__ este înlocuit de build cu un hash nou la fiecare reconstrucție. */
const CACHE = 'pontaj-ture-future-v__BUILD_VERSION__-07';
const INTEGRITY = /* HASHES */ {};
const ASSETS = [
  './orbit.css','./modules/future-ledger.js','./modules/future-pv.js','./modules/future-orbit.js','./modules/future-tools.js',
  './future.css', './modules/future-catalog.js', './modules/future-core.js', './modules/future-calendar.js',
  './modules/future-planner.js', './modules/future-field.js', './modules/future-scene.js',
  /* EDITIONS */
  './','./index.html','./instalare.html','./vendor/manrope/Manrope.ttf','./vendor/manrope/OFL.txt',
  './holidays-data.js','./modules/calc-engine.js',
  './modules/salary.js','./modules/sectors.js','./modules/sector-reader.js','./modules/sis.js','./modules/sector-library.js',
  './vendor/ocr/tesseract.min.js', './vendor/ocr/worker.min.js',
  './vendor/ocr/tesseract-core-lstm.wasm.js', './vendor/ocr/ocrb.traineddata.gz',
  './vendor/qr/qrcode.js', './vendor/qr/jsQR.js',
  './modules/operative-scanners.js', './modules/operative-data.js', './modules/operative-laws.js', './modules/operative-guides.js',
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
          // Cheia din cache rămâne canonică, inclusiv după redirecturile Pages.
          const source=new URL(url);
          const integrity=INTEGRITY[asset]||'';
          const main=asset==='./'||asset==='./index.html';
          if(integrity||main)source.searchParams.set('v','__BUILD_VERSION__');
          const res=await fetch(source,{cache:'reload',credentials:'same-origin',integrity});
          if(res.status!==200||new URL(res.url).origin!==url.origin ||
              (!asset.endsWith('.html')&&asset!=='./'&&/text\/html/.test(res.headers.get('Content-Type')||'')))throw Error(asset);
          if(main&&!(await res.clone().text()).includes('modules/future-core.js?v=__BUILD_VERSION__'))throw Error('Versiune HTML diferită');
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
  await Promise.all(keys.filter(k=>k.startsWith('pontaj-ture-future-v')&&k!==CACHE).map(k=>caches.delete(k)));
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
