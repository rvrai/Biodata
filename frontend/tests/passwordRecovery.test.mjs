import test from 'node:test';
import assert from 'node:assert/strict';
import {isRecoveryLocation,recoveryAuthOptions,createRecoverySignal,requestPasswordReset,verifyRecoveryAdmin,completePasswordRecovery,validNewPassword} from '../src/lib/passwordRecovery.mjs';
const owner={id:'synthetic-owner'};
function fixture({event='PASSWORD_RECOVERY',user=owner,role='admin',session={user:owner},updateError=null,signOutError=null}={}){
 const calls=[];let callback;
 const client={auth:{
  onAuthStateChange(cb){callback=cb;return {data:{subscription:{unsubscribe(){}}}};},
  async getSession(){calls.push('session');return {data:{session},error:null};},
  async getUser(){calls.push('user');return {data:{user},error:null};},
  async resetPasswordForEmail(email,opts){calls.push(['reset',email,opts]);return {error:null};},
  async updateUser(opts){calls.push(['update',Object.keys(opts)]);return {error:updateError};},
  async signOut(opts){calls.push(['signout',opts]);return {error:signOutError};},
 },from(table){assert.equal(table,'user_roles');return {select(){return this;},eq(field,id){assert.equal(field,'user_id');assert.equal(id,owner.id);return this;},async maybeSingle(){calls.push('role');return {data:{role},error:null};}}}};
 const signal=createRecoverySignal(client);callback(event,session);
 return {client,signal,calls,emit:(...args)=>callback(...args)};
}
test('only fixed callback or recovery-marked redirect uses transient client',()=>{
 assert.equal(isRecoveryLocation({pathname:'/admin/reset-password'}),true);
 assert.equal(isRecoveryLocation({pathname:'/admin/login',hash:'#type=recovery'}),true);
 assert.equal(isRecoveryLocation({pathname:'/admin/login',search:'?type=signup'}),false);
 assert.equal(isRecoveryLocation({pathname:'/admin/reset-password-extra'}),false);
 assert.deepEqual(recoveryAuthOptions(),{persistSession:false,autoRefreshToken:false,detectSessionInUrl:true,storageKey:'portfolio-password-recovery-transient'});
});
test('reset request has fixed same-origin callback and generic privacy-preserving outcome',async()=>{
 const {client,calls}=fixture();
 assert.equal(await requestPasswordReset(client,'  owner@example.invalid ','https://rajvaibhavrai.in'),true);
 assert.deepEqual(calls[0],['reset','owner@example.invalid',{redirectTo:'https://rajvaibhavrai.in/admin/reset-password'}]);
 assert.equal(await requestPasswordReset(client,'owner@example.invalid','https://portfolio.example.invalid/foreign/path'),false);
 assert.equal(await requestPasswordReset(client,'owner@example.invalid','http://127.0.0.1:5423'),false);
 assert.equal(await requestPasswordReset(client,'owner@example.invalid','https://example.invalid'),false);
 assert.equal(await requestPasswordReset({auth:{}},'owner@example.invalid','https://rajvaibhavrai.in'),false);
});
test('ordinary signed-in session, wrong user, viewer and missing recovery session cannot update password',async()=>{
 for(const opts of [{event:'SIGNED_IN'},{role:'viewer'},{user:{id:'different'}},{session:null}]){
  const {client,signal,calls}=fixture(opts);assert.equal(await verifyRecoveryAdmin(client,signal),false);
  assert.equal((await completePasswordRecovery(client,signal,'Synthetic-Password-Only!','Synthetic-Password-Only!')).success,false);
  assert.ok(!calls.some(x=>Array.isArray(x)&&x[0]==='update'));
 }
});
test('valid recovery event, admin RLS, matching strong new password update then local sign-out',async()=>{
 const {client,signal,calls}=fixture();assert.equal(await verifyRecoveryAdmin(client,signal),true);
 assert.equal(validNewPassword('weak','weak'),false);
 assert.equal(validNewPassword('Synthetic-Password-Only!','mismatch'),false);
 assert.deepEqual(await completePasswordRecovery(client,signal,'Synthetic-Password-Only!','Synthetic-Password-Only!'),{success:true});
 assert.deepEqual(calls.slice(-2),[['update',['password']],['signout',{scope:'local'}]]);
 assert.equal(signal.current(),null);
});
test('failed password update never signs out or reports success; successful update with signout failure still clears transient session signal',async()=>{
 let f=fixture({updateError:new Error('synthetic failure')});
 assert.equal((await completePasswordRecovery(f.client,f.signal,'Synthetic-Password-Only!','Synthetic-Password-Only!')).success,false);
 assert.ok(!f.calls.some(x=>Array.isArray(x)&&x[0]==='signout'));
 f=fixture({signOutError:new Error('synthetic failure')});assert.deepEqual(await completePasswordRecovery(f.client,f.signal,'Synthetic-Password-Only!','Synthetic-Password-Only!'),{success:true});
 assert.equal(f.signal.current(),null);
});
