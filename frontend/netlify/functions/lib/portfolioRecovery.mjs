import {createHash,createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
export const PORTFOLIO_PROJECT_REF='erapzxkcacxzhbzwifhl';
const COOKIE='__Host-portfolio-recovery';
const DAY_SECONDS=86400, LEASE_MS=15*60*1000;
const json=(status,body,headers={})=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff',...headers}});
const hash=value=>createHash('sha256').update(value).digest('hex');
const equal=(a,b)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);};
const parseCookie=req=>req.headers.get('cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
const sign=(body,key)=>createHmac('sha256',key).update(body).digest('base64url');
function mintSession(secret,now,seconds){const body=Buffer.from(JSON.stringify({exp:Math.floor(now/1000)+seconds,nonce:randomBytes(18).toString('base64url'),aud:'portfolio-recovery'})).toString('base64url');return `${body}.${sign(body,secret)}`;}
function validSession(token,secret,now,seconds){if(!token||token.length>512)return false;const [body,sig,...other]=token.split('.');if(!body||!sig||other.length||!equal(sig,sign(body,secret)))return false;try{const p=JSON.parse(Buffer.from(body,'base64url').toString());return p.aud==='portfolio-recovery'&&Number.isInteger(p.exp)&&p.exp>Math.floor(now/1000)&&p.exp<=Math.floor(now/1000)+seconds;}catch{return false;}}
async function readSmallJson(req){
 const declared=req.headers.get('content-length');if(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)>1024))return {oversize:true};
 const reader=req.body?.getReader();if(!reader)return {invalid:true};
 let total=0;const parts=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>1024){await reader.cancel();return {oversize:true};}parts.push(value);}}
 finally{reader.releaseLock();}
 try{return {body:JSON.parse(Buffer.concat(parts.map(p=>Buffer.from(p))).toString('utf8'))};}catch{return {invalid:true};}
}
export function recoveryConfig(env){
 if(env.PORTFOLIO_RECOVERY_ENABLED!=='true'||env.PORTFOLIO_RECOVERY_SCOPED_TOKEN_CONFIRMED!=='true')return null;
 const {PORTFOLIO_RECOVERY_OWNER_CODE_SHA256:ownerHash,PORTFOLIO_RECOVERY_SESSION_KEY:sessionKey,PORTFOLIO_RECOVERY_MANAGEMENT_TOKEN:managementToken,PORTFOLIO_RECOVERY_ORIGIN:origin}=env;
 if(!/^[a-f0-9]{64}$/.test(ownerHash||'')||!sessionKey||Buffer.from(sessionKey,'base64url').length<32||!managementToken||origin!=='https://rajvaibhavrai.in')return null;
 const days=Number(env.PORTFOLIO_RECOVERY_SESSION_DAYS||14);if(!Number.isInteger(days)||days<1||days>30)return null;
 // Rotating either owner recovery code hash or signing key revokes every device cookie.
 const signingKey=createHmac('sha256',Buffer.from(sessionKey,'base64url')).update(ownerHash).digest();
 return {ownerHash,sessionKey:signingKey,sessionSeconds:days*DAY_SECONDS,managementToken,origin};
}
// Strictly fixed endpoints: never accept a project ID, URL, method or body from a request.
export function createManagementAdapter(token,fetcher=fetch){
 const url=`https://api.supabase.com/v1/projects/${PORTFOLIO_PROJECT_REF}`;
 async function request(path,method){const res=await fetcher(url+path,{method,headers:{authorization:`Bearer ${token}`,accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(8000)});if(res.status===402)return {billingBlocked:true};if(!res.ok)throw new Error('Management service unavailable');return res.status===204?{}:await res.json();}
 return {async status(){const r=await request('','GET');if(r.billingBlocked)return 'BILLING_BLOCKED';if(r.ref!==PORTFOLIO_PROJECT_REF&&r.id!==PORTFOLIO_PROJECT_REF)throw new Error('Unexpected project status');return typeof r.status==='string'?r.status:'UNKNOWN';},async restore(){const r=await request('/restore','POST');return r.billingBlocked?'BILLING_BLOCKED':'COMING_UP';}};
}
export function createRecoveryHandler({config,store,management,now=()=>Date.now()}){
 async function count(key,client,max,perClient,windowMs){
  const bucket=`rate:${key}`,window=Math.floor(now()/windowMs);
  for(let retry=0;retry<3;retry++){
   const previous=await store.get(bucket);
   if(previous&&(!previous.etag||!Number.isSafeInteger(previous.value?.window)||!Number.isSafeInteger(previous.value?.count)))throw new Error('Invalid rate state');
   const same=previous?.value.window===window, old=same?previous.value:{window,count:0,clients:{}};
   const clients=old.clients||{},clientCount=clients[client]||0;
   if(old.count>=max||clientCount>=perClient)return false;
   const value={window,count:old.count+1,clients:{...clients,[client]:clientCount+1}};
   if(await store.set(bucket,value,previous?{onlyIfMatch:previous.etag}:{onlyIfNew:true}))return true;
  }
  return false;
 }
 async function lease(){const key='restore-lease';const previous=await store.get(key);if(previous&&(!Number.isFinite(previous.value?.until)||!previous.etag))throw new Error('Invalid lease');if(previous?.value.until>now())return false;return store.set(key,{until:now()+LEASE_MS},previous?{onlyIfMatch:previous.etag}:{onlyIfNew:true});}
 async function status(allowRestore){let state=await management.status();if(state==='ACTIVE_HEALTHY'||state==='ACTIVE')return json(200,{state:'active'});if(state==='COMING_UP'||state==='RESTORING')return json(202,{state:'resuming',retryAfter:15});if(state==='BILLING_BLOCKED')return json(409,{state:'billing-blocked'});if(state!=='INACTIVE')return json(503,{state:'unavailable'});if(!allowRestore)return json(200,{state:'inactive'});if(!await lease())return json(202,{state:'resuming',retryAfter:15});state=await management.status();if(state==='ACTIVE_HEALTHY'||state==='ACTIVE')return json(200,{state:'active'});if(state==='COMING_UP'||state==='RESTORING')return json(202,{state:'resuming',retryAfter:15});if(state!=='INACTIVE')return json(503,{state:'unavailable'});const outcome=await management.restore();if(outcome==='BILLING_BLOCKED')return json(409,{state:'billing-blocked'});return json(202,{state:'resuming',retryAfter:15});}
 return async(req,context={})=>{
  if(!config||!store||!management)return json(503,{state:'disabled'});
  if(req.method!=='POST'||req.headers.get('origin')!==config.origin||req.headers.get('sec-fetch-site')==='cross-site'||!req.headers.get('content-type')?.startsWith('application/json'))return json(403,{state:'forbidden'});
  try{
   const parsed=await readSmallJson(req);if(parsed.oversize)return json(413,{state:'invalid'});if(parsed.invalid)return json(400,{state:'invalid'});const body=parsed.body;
   if(!body||!['unlock','ensure','status','lock'].includes(body.action)||Object.keys(body).some(k=>!['action','code'].includes(k)))return json(400,{state:'invalid'});
   if(typeof context.ip!=='string'||!context.ip)return json(503,{state:'disabled'});
   const client=hash(context.ip).slice(0,24);
   if(body.action==='unlock'){
    if(!await count('unlock',client,10,4,60_000))return json(429,{state:'rate-limited'});
    if(typeof body.code!=='string'||! /^[A-Za-z0-9_-]{43}$/.test(body.code)||!equal(hash(body.code),config.ownerHash))return json(401,{state:'owner-required'});
    const session=mintSession(config.sessionKey,now(),config.sessionSeconds);return json(200,{state:'authorized'},{'set-cookie':`${COOKIE}=${session}; Path=/; Max-Age=${config.sessionSeconds}; Secure; HttpOnly; SameSite=Strict`});
   }
   if('code' in body)return json(400,{state:'invalid'});
   if(body.action==='lock')return json(200,{state:'locked'},{'set-cookie':`${COOKIE}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Strict`});
   if(!validSession(parseCookie(req),config.sessionKey,now(),config.sessionSeconds))return json(401,{state:'owner-required'});
   if(!await count('status',client,12,6,60_000))return json(429,{state:'rate-limited'});
   return await status(body.action==='ensure');
  }catch{return json(503,{state:'unavailable'});}
 };
}
