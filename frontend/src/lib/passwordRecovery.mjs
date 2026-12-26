// Hosted-browser email recovery only; no persistent recovery session or secret.
export const RECOVERY_PATH='/admin/reset-password';
export const RECOVERY_ORIGIN='https://rajvaibhavrai.in';
export function isRecoveryLocation(location){
 if(!location)return false;
 if(location.pathname===RECOVERY_PATH)return true;
 for(const value of [location.hash,location.search]){
  try{if(new URLSearchParams(String(value||'').replace(/^[#?]/,'')).get('type')==='recovery')return true;}catch{}
 }
 return false;
}
export function recoveryAuthOptions(){
 return {persistSession:false,autoRefreshToken:false,detectSessionInUrl:true,storageKey:'portfolio-password-recovery-transient'};
}
// Synchronous listener registered immediately at client creation, before SDK
// initialization emits PASSWORD_RECOVERY; no token or password copied/stored.
export function createRecoverySignal(client){
 let recoveryUser=null;
 const listeners=new Set();
 const set=value=>{recoveryUser=value;for(const listener of listeners)listener();};
 try{client.auth.onAuthStateChange((event,session)=>{
  if(event==='PASSWORD_RECOVERY')set(session?.user?.id||null);
  else if(event==='SIGNED_OUT')set(null);
 });}catch{}
 return {current:()=>recoveryUser,subscribe(listener){listeners.add(listener);return ()=>listeners.delete(listener);},clear:()=>set(null)};
}
export async function requestPasswordReset(client,email,origin){
 if(typeof client?.auth?.resetPasswordForEmail!=='function')return false;
 try{
  if(origin!==RECOVERY_ORIGIN)return false;
  const result=await client.auth.resetPasswordForEmail(String(email||'').trim(),{redirectTo:RECOVERY_ORIGIN+RECOVERY_PATH});
  return !result.error;
 }catch{return false;}
}
export async function verifyRecoveryAdmin(client,signal){
 const id=signal?.current();
 if(!id||typeof client?.auth?.getUser!=='function')return false;
 try{
  const {data,error}=await client.auth.getSession();
  if(error||data?.session?.user?.id!==id||signal.current()!==id)return false;
  const verified=await client.auth.getUser();
  if(verified.error||verified.data?.user?.id!==id||signal.current()!==id)return false;
  const role=await client.from('user_roles').select('role').eq('user_id',id).maybeSingle();
  return !role.error&&['admin','super_admin'].includes(role.data?.role)&&signal.current()===id;
 }catch{return false;}
}
export function validNewPassword(password,confirm){
 return typeof password==='string'&&password===confirm&&password.trim().length>=15&&password.length<=128;
}
export async function completePasswordRecovery(client,signal,password,confirm){
 if(!validNewPassword(password,confirm)||!await verifyRecoveryAdmin(client,signal))return {success:false};
 try{
  const result=await client.auth.updateUser({password});
  if(result.error)return {success:false};
  signal.clear();
  // The caller reloads the normal login page, discarding the nonpersistent
  // recovery client even when the provider's local sign-out is unavailable.
  try{await client.auth.signOut({scope:'local'});}catch{}
  return {success:true};
 }catch{return {success:false};}
}

// One-way marker: only forces a fresh normal sign-in, never grants access.
const RESET_COMPLETE='portfolio-password-reset-completed';
export function rememberResetCompleted(){
 try{sessionStorage.setItem(RESET_COMPLETE,'1');}catch{}
}
export function consumeResetCompleted(){
 try{const value=sessionStorage.getItem(RESET_COMPLETE);sessionStorage.removeItem(RESET_COMPLETE);return value==='1';}catch{return false;}
}
