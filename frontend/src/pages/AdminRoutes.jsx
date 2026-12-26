import {useEffect,useRef,useState,lazy,Suspense} from 'react';
import {Routes,Route,Navigate} from 'react-router-dom';
import {supabase,recoveryMode} from '../lib/supabase';
import DatabaseRecovery from './DatabaseRecovery';
import AdminTheme from './AdminTheme';
import {consumeResetCompleted} from '../lib/passwordRecovery.mjs';
const AdminLogin=lazy(()=>import('./AdminLogin'));
const AdminDashboard=lazy(()=>import('./AdminDashboard'));
const AdminPasswordReset=lazy(()=>import('./AdminPasswordReset'));
const returnedFromReset=!recoveryMode&&consumeResetCompleted();
const resetSignOut=returnedFromReset?supabase.auth.signOut({scope:'local'}).catch(()=>{}):Promise.resolve();
const Placeholder=()=> <main id="main" className="admin-verifying" role="status" aria-live="polite">Verifying access…</main>;
function NormalAdminRoutes(){
 const [status,setStatus]=useState('checking');
 const refreshRef=useRef(()=>{});
 const needsFreshLogin=useRef(returnedFromReset);
 useEffect(()=>{
   let active=true,revision=0,subscription,recoveryBlocked=false;
   const clear=(reason='anonymous')=>{localStorage.removeItem('adminToken');if(active)setStatus(reason);};
   const refresh=async()=>{
     const run=++revision;
     if(recoveryBlocked){clear();return;}
     if(needsFreshLogin.current){await resetSignOut;if(active&&run===revision)clear();return;}
     try{
       const result=await supabase.auth.getSession();const session=result.data?.session;
       if(!active||run!==revision)return;
       if(result.error||!session||typeof supabase.auth.getUser!=='function'){clear();return;}
       // Validate the session with the real provider rather than trusting a local token.
       const verified=await supabase.auth.getUser();
       if(!active||run!==revision)return;
       if(verified.error||!verified.data?.user||verified.data.user.id!==session.user?.id){clear();return;}
       // Consult the existing server-owned role table under its own RLS policy.
       const roleResult=await supabase.from('user_roles').select('role').eq('user_id',verified.data.user.id).maybeSingle();
       if(!active||run!==revision)return;
       if(roleResult.error||!['super_admin','admin'].includes(roleResult.data?.role)){clear('forbidden');return;}
       localStorage.setItem('adminToken',session.access_token);setStatus('authenticated');
     }catch{if(active&&run===revision)clear();}
   };
   refreshRef.current=refresh;
   // Defer provider calls until the auth callback returns to avoid re-entrant locks.
   try{subscription=supabase.auth.onAuthStateChange((event,session)=>{if(!active)return;if(event==='PASSWORD_RECOVERY'){recoveryBlocked=true;++revision;clear();setTimeout(()=>{supabase.auth.signOut({scope:'local'}).catch(()=>{}).finally(()=>window.location.replace('/admin/forgot-password'));},0);return;}if(!session){++revision;clear();}else setTimeout(()=>{if(active)refresh()},0);}).data.subscription;}
   catch{clear();}
   refresh();
   return()=>{active=false;++revision;refreshRef.current=()=>{};subscription?.unsubscribe();};
 },[]);
 return <><DatabaseRecovery onReady={()=>refreshRef.current()}/>{status==='checking'?<Placeholder/>:<Suspense fallback={<Placeholder/>}><Routes>
   <Route path="login" element={status==='authenticated'?<Navigate to="/admin" replace/>:<AdminLogin accessError={status==='forbidden'?'This account is not authorized for admin access.':null} onLogin={()=>{needsFreshLogin.current=false;refreshRef.current();}}/>}/>
   <Route path="forgot-password" element={status==='authenticated'?<Navigate to="/admin" replace/>:<AdminPasswordReset/>}/>
   <Route path="reset-password" element={<AdminPasswordReset callback/>}/>
   <Route path="*" element={status==='authenticated'?<AdminDashboard/>:<Navigate to="/admin/login" replace/>}/>
 </Routes></Suspense>}</>;
}

export default function AdminRoutes(){
 // A recovery-token client can never expose normal admin navigation/dashboard.
 if(recoveryMode)return <AdminTheme recovery><Suspense fallback={<Placeholder/>}><Routes>
  <Route path="reset-password" element={<AdminPasswordReset callback/>}/>
  <Route path="*" element={<Navigate to="/admin/reset-password" replace/>}/>
 </Routes></Suspense></AdminTheme>;
 return <AdminTheme><NormalAdminRoutes/></AdminTheme>;
}
