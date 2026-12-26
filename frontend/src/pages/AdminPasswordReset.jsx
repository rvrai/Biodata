import {useEffect,useState,useSyncExternalStore} from 'react';
import {supabase,recoveryMode,recoverySignal} from '../lib/supabase';
import {requestPasswordReset,verifyRecoveryAdmin,completePasswordRecovery,validNewPassword,rememberResetCompleted,RECOVERY_ORIGIN} from '../lib/passwordRecovery.mjs';

const emptySubscribe=()=>()=>{};
const emptySnapshot=()=>null;
const BackToLogin=()=> <a href="/admin/login" className="admin-auth-link">Back to admin sign-in</a>;

function RequestForm(){
 const [email,setEmail]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const official=window.location.origin===RECOVERY_ORIGIN;
 const available=official&&typeof supabase.auth.resetPasswordForEmail==='function'&&!recoveryMode;
 async function submit(e){
  e.preventDefault();if(!available||busy)return;
  setBusy(true);setMessage('');
  const accepted=await requestPasswordReset(supabase,email,window.location.origin);
  setEmail('');setBusy(false);
  setMessage(accepted?'If this email has an eligible account, a password reset link will arrive. Check your inbox and spam folder.':'Password reset could not be requested right now. Please try again later.');
 }
 return <main id="main" className="admin-auth"><form className="admin-panel admin-auth-card" onSubmit={submit}>
  <span className="admin-kicker">Secure admin access</span><h1>Reset admin password</h1>
  <p>Enter the email registered with your admin account. The secure reset link is sent by the authentication provider.</p>
  {!official?<p role="alert">Reset requests are only available on the <a href={RECOVERY_ORIGIN+"/admin/forgot-password"}>official portfolio website</a>.</p>:!available&&<p role="alert">Password recovery requires the configured authentication service; it is unavailable in read-only preview.</p>}
  <label htmlFor="recovery-email">Registered email</label>
  <input  id="recovery-email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required disabled={!available||busy}/>
  <button type="submit" className="admin-primary" disabled={!available||busy}>{busy?'Requesting…':'Send reset link'}</button>
  {message&&<p role="status" aria-live="polite">{message}</p>}
  <BackToLogin/>
 </form></main>;
}
function CallbackForm(){
 const recoveryUser=useSyncExternalStore(recoverySignal?.subscribe||emptySubscribe,recoverySignal?.current||emptySnapshot,emptySnapshot);
 const [status,setStatus]=useState('waiting'),[password,setPassword]=useState(''),[confirmation,setConfirmation]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const available=window.location.origin===RECOVERY_ORIGIN&&recoveryMode&&!!recoverySignal;
 useEffect(()=>{
  let active=true;
  if(!available){setStatus('unavailable');return;}
  if(!recoveryUser){setStatus('waiting');const timer=setTimeout(()=>{if(active)setStatus('invalid')},6000);return()=>{active=false;clearTimeout(timer);};}
  setStatus('checking');
  verifyRecoveryAdmin(supabase,recoverySignal).then(valid=>{if(active)setStatus(valid?'verified':'invalid');});
  return()=>{active=false;};
 },[available,recoveryUser]);
 async function submit(e){
  e.preventDefault();if(status!=='verified'||busy)return;
  if(!validNewPassword(password,confirmation)){setMessage('Use at least 15 characters and enter the same password twice.');return;}
  setBusy(true);setMessage('');
  const result=await completePasswordRecovery(supabase,recoverySignal,password,confirmation);
  setPassword('');setConfirmation('');
  if(result.success){rememberResetCompleted();window.location.replace('/admin/login?password-reset=complete');return;}
  setBusy(false);setMessage('The password could not be updated. Try again or request a fresh reset link.');
 }
 return <main id="main" className="admin-auth"><form className="admin-panel admin-auth-card" onSubmit={submit}>
  <span className="admin-kicker">Secure admin access</span><h1>Choose a new password</h1>
  {status==='waiting'||status==='checking'?<p role="status" aria-live="polite">Verifying the secure recovery link…</p>:null}
  {status==='unavailable'&&<p role="alert">Password recovery is unavailable without the configured authentication service.</p>}
  {status==='invalid'&&<p role="alert">This recovery link is invalid, expired, or not authorized. Request a new link.</p>}
  {status==='verified'&&<>
   <p>Choose a strong password with at least 15 characters. Your password is sent only to the authentication provider.</p>
   <label htmlFor="recovery-new-password">New password</label>
   <input  id="recovery-new-password" type="password" autoComplete="new-password" minLength={15} maxLength={128} required value={password} onChange={e=>setPassword(e.target.value)} disabled={busy}/>
   <label htmlFor="recovery-confirm-password">Confirm password</label>
   <input  id="recovery-confirm-password" type="password" autoComplete="new-password" minLength={15} maxLength={128} required value={confirmation} onChange={e=>setConfirmation(e.target.value)} disabled={busy}/>
   <button type="submit" className="admin-primary" disabled={busy}>{busy?'Saving…':'Save new password'}</button>
   {message&&<p role="alert">{message}</p>}
  </>}
  {status!=='verified'&&<a href="/admin/forgot-password" className="admin-auth-link">Request a fresh reset link</a>}
  <BackToLogin/>
 </form></main>;
}
export default function AdminPasswordReset({callback=false}){return callback?<CallbackForm/>:<RequestForm/>;}
