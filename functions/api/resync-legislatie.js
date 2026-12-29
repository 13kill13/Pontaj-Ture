// Cloudflare Pages Functions. The client cannot choose a project, workflow or branch.
// Pages dates before 2026-12-22 reject redirect: 'error' before sending the request.
// Use manual mode everywhere and fail on 3xx, without forwarding credentials to Location.
const roleUrl = 'https://hhrrurdxryblpsifksuk.supabase.co/rest/v1/rpc/is_operative_admin';
const actions = 'https://api.github.com/repos/13kill13/Pontaj-Ture/actions';
const workflow = actions + '/workflows/resync-legislatie.yml';

function result(status, code, extra={}) {
  return Response.json({code,...extra}, {status, headers: {'Cache-Control':'no-store'}});
}

async function runState(headers, runId) {
  const load=async path=>{
    const r=await fetch(path,{headers,redirect:'manual',signal:AbortSignal.timeout(8000)});
    if(!r.ok)throw Object.assign(Error('GitHub'),{status:r.status});
    return r.json();
  };
  const run=runId ? await load(actions+'/runs/'+runId)
    : (await load(workflow+'/runs?branch=main&per_page=1')).workflow_runs?.[0];
  if(!run)return result(200,'empty');
  if(run.path!=='.github/workflows/resync-legislatie.yml'||run.head_branch!=='main'||
     !Number.isSafeInteger(run.id))return result(400,'invalid');
  const data={runId:run.id};
  if(run.status!=='completed')return result(200,run.status==='in_progress'?'running':'queued',data);
  if(run.conclusion==='skipped')return result(200,'skipped',data);
  const {jobs}=await load(actions+'/runs/'+run.id+'/jobs');
  const eu=jobs.find(j=>j.name==='europe');
  if(eu&&eu.conclusion!=='skipped'){
    data.eu=eu.conclusion==='success'
      ? (eu.steps?.some(s=>s.name==='Publică edițiile UE'&&s.conclusion==='success')?'published':'current')
      : 'failed';
    data.euPending=!!eu.steps?.some(s=>s.name==='Ediții RO indisponibile'&&s.conclusion==='success');
  }
  if(run.conclusion==='success')return result(200,'success',data);
  for(const code of [429,520]){
    if(jobs.some(job=>job.steps?.some(step=>
      step.name==='Portal Legislativ HTTP '+code&&step.conclusion==='success'))){
      return result(200,'http'+code,data);
    }
  }
  return result(200,'failed',data);
}

export async function onRequest({request, env}) {
  if (request.method !== 'POST') return result(405, 'method');
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return result(403, 'origin');
  const authorization = request.headers.get('Authorization') || '';
  const apikey = request.headers.get('apikey') || '';
  if (!/^Bearer [\w.-]+$/i.test(authorization) || !/^sb_publishable_[\w-]+$/.test(apikey)) {
    return result(401, 'login');
  }

  // Supabase validates the JWT and checks the current user's role in the database.
  // Never rely on roles, user IDs or admin flags supplied by the browser.
  try {
    const role = await fetch(roleUrl, {
      method:'POST', headers: {authorization, apikey, 'Content-Type':'application/json'},
      body:'{}', redirect:'manual', signal:AbortSignal.timeout(8000)
    });
    if (role.status === 401) return result(401, 'login');
    if (role.status === 403) return result(403, 'admin');
    if (!role.ok) return result(502, 'roles');
    if (await role.json() !== true) return result(403, 'admin');
  } catch {
    return result(502, 'roles');
  }

  const token = env.GITHUB_LEGISLATION_TOKEN;
  if (!token) return result(503, 'unconfigured');
  let input={};
  if(request.body && request.headers.get('Content-Type')?.split(';')[0]!=='application/json'){
    return result(415,'invalid');
  }
  if(request.body){
    try { input=await request.json(); } catch { return result(400,'invalid'); }
    if(!input || typeof input!=='object' || Array.isArray(input))return result(400,'invalid');
  }
  const headers={
    'User-Agent':'Pontaj-Ture-Admin',
    Authorization:'Bearer ' + token, Accept:'application/vnd.github+json',
    'Content-Type':'application/json', 'X-GitHub-Api-Version':'2026-03-10'
  };
  try {
    if(input.action==='status'){
      if(input.runId!=null&&(!Number.isSafeInteger(input.runId)||input.runId<=0))return result(400,'invalid');
      return await runState(headers,input.runId);
    }
    if(input.action && input.action!=='dispatch')return result(400,'invalid');
    if(input.runner && !['cloud','self-hosted'].includes(input.runner))return result(400,'invalid');
    if(input.scope!==undefined&&!['both','ro','eu'].includes(input.scope))return result(400,'invalid');
    const payload={ref:'main'};
    if(input.runner)payload.inputs={runner:input.runner==='cloud'?'ubuntu-latest':'self-hosted'};
    if(input.scope)payload.inputs={...payload.inputs,scope:input.scope};
    const dispatched = await fetch(workflow+'/dispatches', {
      method:'POST', redirect:'manual', signal:AbortSignal.timeout(12000),
      headers, body:JSON.stringify(payload)
    });
    if (dispatched.status === 200 || dispatched.status === 204) {
      const run=dispatched.status===200 ? await dispatched.json().catch(()=>null) : null;
      return result(202,'queued',Number.isSafeInteger(run?.workflow_run_id)?{runId:run.workflow_run_id}:{});
    }
    if ([401,403,404].includes(dispatched.status))return result(502,'credentials');
    if (dispatched.status === 429) return result(429, 'busy');
    return result(502, 'github');
  } catch (error) {
    if([401,403,404].includes(error.status))return result(502,'credentials');
    return result(502, 'github');
  }
}
