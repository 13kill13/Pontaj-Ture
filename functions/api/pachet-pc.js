// Bucăți statice ale aceleiași versiuni. Nu propagăm antete sau parametri de la client.
export async function onRequest({request,env}) {
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const get=path=>env.ASSETS.fetch(new URL('/download/'+path,request.url).href);
  const unavailable=()=>new Response('Pachet indisponibil. Reîncearcă după actualizare.',{status:503,headers:{'Cache-Control':'no-store'}});
  try {
    const {version,sizes}=await (await get('pc.json')).json();
    if(!/^[a-f0-9]{12}$/.test(version)||!Array.isArray(sizes)||!sizes.length||sizes.length>5||
      sizes.some(n=>!Number.isSafeInteger(n)||n<=0||n>22*1024*1024))return unavailable();
    const headers={'Content-Type':'application/zip','Content-Disposition':'attachment; filename="Pontaj Ture.zip"',
      'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'};
    if(request.method==='HEAD')return new Response(null,{headers});
    const parts=await Promise.all(sizes.map((_,i)=>get('pc-'+version+'-'+i+'.bin')));
    if(parts.some(r=>r.status!==200||!r.body||/text\/html/.test(r.headers.get('Content-Type'))))return unavailable();
    const total=sizes.reduce((a,b)=>a+b,0);
    // În Workers, fluxul nativ verifică dimensiunea și trimite Content-Length.
    const stream=typeof FixedLengthStream==='function'?new FixedLengthStream(total):new TransformStream();
    async function join(){
      for(const [i,part] of parts.entries()){
        await part.body.pipeTo(stream.writable,{preventClose:i<parts.length-1});
      }
    }
    join().catch(error=>stream.writable.abort(error).catch(()=>{}));
    return new Response(stream.readable,{headers});
  }catch{return unavailable();}
}
