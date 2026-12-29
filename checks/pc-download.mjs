// PT_SPLIT_ZIP=1 npm run build && node checks/pc-download.mjs
import {onRequest} from '../functions/api/pachet-pc.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
const request=new Request('https://example.invalid/api/pachet-pc?ignored=1');
const env={ASSETS:{fetch(url){
  const u=new URL(url);
  assert.equal(u.search,'');
  assert.match(u.pathname,/^\/download\/pc(?:\.json|-[a-f0-9]{12}-[0-4]\.bin)$/);
  return new Response(Readable.toWeb(fs.createReadStream('dist'+u.pathname)));
}}};
const response=await onRequest({request,env});
assert.equal(response.status,200);
assert.equal(response.headers.get('Content-Type'),'application/zip');
assert.deepEqual(Buffer.from(await response.arrayBuffer()),fs.readFileSync('dist/Pontaj Ture.zip'));
const error=await onRequest({request,env:{ASSETS:{fetch:async()=>new Response('<html>',{status:404})}}});
assert.equal(error.status,503);
assert.equal((await onRequest({request:new Request(request.url,{method:'POST'}),env})).status,405);
console.log('Cloudflare · arhiva transmisă în flux coincide integral cu pachetul PC.');
