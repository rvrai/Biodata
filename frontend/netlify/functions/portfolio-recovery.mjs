import {getStore} from '@netlify/blobs';
import {recoveryConfig,createManagementAdapter,createRecoveryHandler} from './lib/portfolioRecovery.mjs';
// Disabled until the owner supplies the narrowly scoped, Functions-only secret
// configuration and explicitly enables recovery. No secret is bundled in Vite.
export default async function handler(req,context){
 const config=recoveryConfig(process.env);
 if(!config)return new Response(JSON.stringify({state:'disabled'}),{status:503,headers:{'content-type':'application/json','cache-control':'no-store'}});
 try{
  const blob=getStore({name:'portfolio-database-recovery',consistency:'strong'});
  const store={async get(k){const r=await blob.getWithMetadata(k,{type:'json',consistency:'strong'});return r?{value:r.data,etag:r.etag}:null;},async set(k,value,guard){const r=await blob.setJSON(k,value,guard);return r.modified===true;}};
  return await createRecoveryHandler({config,store,management:createManagementAdapter(config.managementToken)})(req,{ip:context.ip});
 }catch{return new Response(JSON.stringify({state:'unavailable'}),{status:503,headers:{'content-type':'application/json','cache-control':'no-store'}});}
}
export const config={path:'/api/admin/database-recovery',method:'POST',rateLimit:{action:'rate_limit',aggregateBy:['ip'],windowSize:60,windowLimit:15}};
