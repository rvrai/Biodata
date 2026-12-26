import {useEffect,useRef,useState} from 'react';
const endpoint='/api/admin/database-recovery';
const MAX_POLLS=20;
async function request(action,code){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 try{const response=await fetch(endpoint,{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(code===undefined?{action}:{action,code}),signal:controller.signal,cache:'no-store'});return await response.json();}
 catch{return {state:'disabled'};}finally{clearTimeout(timer);}
}
export default function DatabaseRecovery({onReady}){
 const [state,setState]=useState('checking'),[expanded,setExpanded]=useState(false),[code,setCode]=useState(''),[busy,setBusy]=useState(false);
 const readyRef=useRef(onReady);readyRef.current=onReady;
 const activeRef=useRef(true),pollRef=useRef(0),timerRef=useRef(null);
 function apply(result){
  if(!activeRef.current)return;
  setState(result.state||'unavailable');
  if(result.state==='active'){readyRef.current?.();return;}
  if(result.state==='resuming'&&pollRef.current<MAX_POLLS){pollRef.current++;timerRef.current=setTimeout(()=>request('status').then(apply),15000);}
 }
 useEffect(()=>{activeRef.current=true;pollRef.current=0;request('ensure').then(apply);return()=>{activeRef.current=false;clearTimeout(timerRef.current);};},[]);
 const unlock=async event=>{event.preventDefault();setBusy(true);const provided=code;setCode('');const result=await request('unlock',provided);if(!activeRef.current)return;setBusy(false);if(result.state==='authorized'){setExpanded(false);pollRef.current=0;request('ensure').then(apply);}else apply(result);};
 const retry=()=>{clearTimeout(timerRef.current);pollRef.current=0;request('ensure').then(apply);};
 if(state==='active'||state==='checking'||state==='disabled')return null;
 return <aside aria-label="Owner database recovery" style={{maxWidth:440,margin:'16px auto',padding:16,border:'1px solid #414750',borderRadius:12,color:'var(--text-primary)'}}>
  <div role="status" aria-live="polite">
   {state==='resuming'?'Database is resuming. Normal admin sign-in will be available when it is ready.':state==='billing-blocked'?'Recovery requires a billing action. No upgrade has been made.':state==='rate-limited'?'Recovery is temporarily rate limited. Try again later.':state==='owner-required'?'If the database is paused, an enrolled owner device or separate owner recovery code is required.':'Database recovery is unavailable. You can still use the provider dashboard.'}
  </div>
  {state==='owner-required'&&<button type="button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>Authorize owner device</button>}
  {state==='owner-required'&&expanded&&<form onSubmit={unlock}><label htmlFor="owner-recovery-code">Separate owner recovery code</label><input id="owner-recovery-code" type="password" autoComplete="off" value={code} onChange={e=>setCode(e.target.value)} required minLength={43} maxLength={43}/><button type="submit" disabled={busy}>Authorize recovery only</button></form>}
  {['resuming','unavailable','rate-limited'].includes(state)&&<button type="button" onClick={retry}>Check again</button>}
 </aside>;
}
