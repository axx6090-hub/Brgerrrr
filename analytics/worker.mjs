const origin="https://axx6090-hub.github.io";
const headers={"Access-Control-Allow-Origin":origin,"Cache-Control":"no-store"};
export default {
 async fetch(request,env){
   if(request.method!=="POST"||request.headers.get("Origin")!==origin)return new Response(null,{status:403});
   if(Number(request.headers.get("Content-Length")??9999)>512)return new Response(null,{status:413});
   const body=await request.json().catch(()=>null);
   if(body?.consent!==true||!["dental","burger","feast","apparel","cookies","pizza","icecream","azbari"].includes(body.project)
      ||!["phone","tablet","desktop"].includes(body.device)||!["2g","slow-2g","3g","4g","unknown"].includes(body.network))
     return new Response(null,{status:400});
   await env.DB.prepare("INSERT INTO visits(project,device,network,city,ip) VALUES(?,?,?,?,?)")
    .bind(body.project,body.device,body.network,request.cf?.city??null,request.headers.get("CF-Connecting-IP")).run();
   return new Response(null,{status:204,headers});
 },
 async scheduled(event,env){
   await env.DB.prepare("DELETE FROM visits WHERE created <= datetime('now','-30 days')").run();
 }
};
