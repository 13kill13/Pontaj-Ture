function json(data,status=200){
  return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store, private","X-Content-Type-Options":"nosniff"}});
}
export async function onRequestGet(){
  return json({provider:"local-webgpu",configured:true,message:"Oracol AI rulează local în browser. Nu este necesară o cheie API."});
}
export async function onRequestPost(){
  return json({error:"AI-ul Oracol rulează local în browser. Reîncarcă pagina și folosește butonul AI local."},410);
}
