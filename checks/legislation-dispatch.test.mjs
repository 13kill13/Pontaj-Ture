import assert from 'node:assert/strict';
import { onRequest } from '../functions/api/resync-legislatie.js';

const secret = 'fixture-private';
const user = 'Bearer fixture.user.session';
async function attempt({jwt=user, role=true, configured=true, status=204,
                        origin='https://pontajture.pages.dev', method='POST'}={}) {
  const calls=[];
  const request = new Request('https://pontajture.pages.dev/api/resync-legislatie',{
    method, headers:{authorization:jwt, origin, apikey:'sb_publishable_test'},
    body:method==='POST'?JSON.stringify({admin:true,ref:'other',repo:'other'}):undefined
  });
  const original=globalThis.fetch;
  try {
    globalThis.fetch=async (url,options)=>{
      calls.push({url,options});
      if(calls.length===1)return Response.json(role);
      return new Response(null,{status});
    };
    const response=await onRequest({request,env:configured?{GITHUB_LEGISLATION_TOKEN:secret}:{}});
    const body=await response.text();
    assert.ok(!body.includes(secret) && !body.includes(user));
    if(calls.length){
      assert.equal(calls[0].url,'https://hhrrurdxryblpsifksuk.supabase.co/rest/v1/rpc/is_operative_admin');
      assert.equal(calls[0].options.headers.authorization,user);
      assert.ok(!JSON.stringify(calls[0]).includes(secret));
    }
    if(calls.length>1){
      assert.equal(calls[1].url,'https://api.github.com/repos/13kill13/Pontaj-Ture/actions/workflows/resync-legislatie.yml/dispatches');
      assert.equal(calls[1].options.headers.Authorization,'Bearer '+secret);
      assert.deepEqual(JSON.parse(calls[1].options.body),{ref:'main'});
      assert.ok(!JSON.stringify(calls[1]).includes(user));
    }
    return [response.status,calls.length];
  } finally { globalThis.fetch=original; }
}
assert.deepEqual(await attempt({method:'GET'}),[405,0]);
assert.deepEqual(await attempt({origin:'https://example.invalid'}),[403,0]);
assert.deepEqual(await attempt({jwt:''}),[401,0]);
assert.deepEqual(await attempt({role:false}),[403,1]);
assert.deepEqual(await attempt({role:'true'}),[403,1]);
assert.deepEqual(await attempt({configured:false}),[503,1]);
assert.deepEqual(await attempt({status:403}),[502,2]);
assert.deepEqual(await attempt({status:200}),[202,2]);
assert.deepEqual(await attempt(),[202,2]);
console.log('Dispatch · rol Supabase, sesiune, origine, destinație fixă și secret izolat OK');
