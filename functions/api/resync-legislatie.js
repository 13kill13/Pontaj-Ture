// Cloudflare Pages Functions. The client cannot choose a project, workflow or branch.
const roleUrl = 'https://hhrrurdxryblpsifksuk.supabase.co/rest/v1/rpc/is_operative_admin';
const workflow = 'https://api.github.com/repos/13kill13/Pontaj-Ture/actions/workflows/resync-legislatie.yml/dispatches';

function result(status, code) {
  return Response.json({code}, {status, headers: {'Cache-Control':'no-store'}});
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
      body:'{}', redirect:'error', signal:AbortSignal.timeout(8000)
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
  try {
    const dispatched = await fetch(workflow, {
      method:'POST', redirect:'error', signal:AbortSignal.timeout(12000),
      headers:{
        'User-Agent':'Pontaj-Ture-Admin',
        Authorization:'Bearer ' + token, Accept:'application/vnd.github+json',
        'Content-Type':'application/json', 'X-GitHub-Api-Version':'2026-03-10'
      },
      body:JSON.stringify({ref:'main'})
    });
    if (dispatched.status === 200 || dispatched.status === 204) return result(202, 'queued');
    if (dispatched.status === 429) return result(429, 'busy');
    return result(502, 'github');
  } catch {
    return result(502, 'github');
  }
}
