import assert from 'node:assert/strict';
import { onRequest } from '../functions/api/resync-legislatie.js';

const secret = 'fixture-private';
const user = 'Bearer fixture.user.session';
async function attempt({jwt=user, role=true, marker=520, redirectAt=0, configured=true, status=204, input,
                        origin='https://pontajture.pages.dev', method='POST'}={}) {
  const calls=[];
  const request = new Request('https://pontajture.pages.dev/api/resync-legislatie',{
    method, headers:{authorization:jwt, origin, apikey:'sb_publishable_test','Content-Type':'application/json'},
    body:method==='POST'?JSON.stringify(input||{admin:true,ref:'other',repo:'other'}):undefined
  });
  const original=globalThis.fetch;
  try {
    globalThis.fetch=async (url,options)=>{
      calls.push({url,options});
      if(calls.length===redirectAt)return Response.redirect('https://unrelated.invalid/',307);
      if(calls.length===1)return Response.json(role);
      if(input?.action==='status'){
        if(calls.length===2)return Response.json({id:42,status:'completed',path:'.github/workflows/resync-legislatie.yml',head_branch:'main',conclusion:'failure'});
        return Response.json({jobs:[{steps:[{name:'Portal Legislativ HTTP '+marker,conclusion:'success'}]}]});
      }
      if(status===200)return Response.json({workflow_run_id:42});
      return new Response(null,{status});
    };
    const response=await onRequest({request,env:configured?{GITHUB_LEGISLATION_TOKEN:secret}:{}});
    const body=await response.text();
    assert.ok(!body.includes(secret) && !body.includes(user) && !body.includes('unrelated.invalid'));
    for(const {options} of calls)assert.equal(options.redirect,'manual','Pages compatibility date 2026-11-21 requires manual redirect handling');
    if(redirectAt){
      assert.equal(calls.length,redirectAt);
      assert.equal(JSON.parse(body).code,redirectAt===1?'roles':'github');
      return [response.status,calls.length];
    }
    if(calls.length){
      assert.equal(calls[0].url,'https://hhrrurdxryblpsifksuk.supabase.co/rest/v1/rpc/is_operative_admin');
      assert.equal(calls[0].options.headers.authorization,user);
      assert.ok(!JSON.stringify(calls[0]).includes(secret));
    }
    if(calls.length>1){
      const base='https://api.github.com/repos/13kill13/Pontaj-Ture/actions';
      if(input?.action==='status'){
        assert.equal(calls[1].url,base+'/runs/42');
        assert.equal(calls[2].url,base+'/runs/42/jobs');
        assert.deepEqual(JSON.parse(body),{code:'http'+marker,runId:42});
      }else{
        assert.equal(calls[1].url,base+'/workflows/resync-legislatie.yml/dispatches');
        const expected={ref:'main'};
        if(input?.runner)expected.inputs={runner:input.runner==='cloud'?'ubuntu-latest':'self-hosted'};
        if(input?.scope)expected.inputs={...expected.inputs,scope:input.scope};
        if([401,403,404].includes(status))assert.equal(JSON.parse(body).code,'credentials');
        assert.deepEqual(JSON.parse(calls[1].options.body),expected);
        if(status===200)assert.equal(JSON.parse(body).runId,42);
      }
      assert.equal(calls[1].options.headers.Authorization,'Bearer '+secret);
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
assert.deepEqual(await attempt({input:{runner:'self-hosted',ref:'dev'}}),[202,2]);
assert.deepEqual(await attempt({input:{runner:'cloud'}}),[202,2]);
for(const scope of ['eu','both','ro'])assert.deepEqual(await attempt({input:{runner:'cloud',scope}}),[202,2]);
assert.deepEqual(await attempt({input:{scope:'invalid'}}),[400,1]);
assert.deepEqual(await attempt({input:{runner:'invalid'}}),[400,1]);
assert.deepEqual(await attempt({input:{action:'status',runId:'other'}}),[400,1]);
assert.deepEqual(await attempt({input:{action:'status',runId:42}}),[200,3]);
assert.deepEqual(await attempt({marker:429,input:{action:'status',runId:42}}),[200,3]);
assert.deepEqual(await attempt({redirectAt:1}),[502,1]);
assert.deepEqual(await attempt({redirectAt:2}),[502,2]);
for(const redirectAt of [2,3]){
  assert.deepEqual(await attempt({redirectAt,input:{action:'status',runId:42}}),[502,redirectAt]);
}
assert.deepEqual(await attempt({status:403}),[502,2]);
assert.deepEqual(await attempt({status:200}),[202,2]);
assert.deepEqual(await attempt(),[202,2]);
console.log('Dispatch · rol Supabase, sesiune, origine, destinație fixă și secret izolat OK');
