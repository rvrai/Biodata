import {test} from 'node:test';import assert from 'node:assert/strict';
import {validPublicBackendConfig,selectBackendClient} from '../src/lib/publicBackendConfig.mjs';
import {ReadOnlyPreviewQueryBuilder} from '../src/lib/readOnlyPreviewQuery.mjs';
const jwt=role=>`synthetic.${Buffer.from(JSON.stringify({role})).toString('base64url')}.synthetic`;
const valid={url:'https://synthetic.example.invalid',key:jwt('anon')};
test('only configured HTTPS public client credentials can initialize real auth',()=>{
 assert.ok(validPublicBackendConfig(valid));assert.ok(validPublicBackendConfig({...valid,key:'sb_publishable_synthetic-local-test'}));
 for(const config of [{},{url:'not-a-url',key:valid.key},{...valid,url:'http://synthetic.example.invalid'},{...valid,key:'invalid'},{...valid,key:jwt('service_role')},{...valid,key:'sb_secret_synthetic-local-test'}])assert.equal(validPublicBackendConfig(config),false);
 let calls=[];const providers={createReal:(url,key)=>{calls.push([url,key]);return 'real';},createPreview:()=> 'anonymous-preview'};
 assert.equal(selectBackendClient({},providers),'anonymous-preview');assert.equal(selectBackendClient({...valid,readOnly:true},providers),'anonymous-preview');assert.equal(selectBackendClient(valid,providers),'real');assert.equal(calls.length,1);assert.deepEqual(calls[0],[valid.url,valid.key]);
});
test('disconnected preview reads public records, rejects every mutation including chained select',async()=>{
 const rows=[{id:1,name:'public demo'}];const client={getTableData:()=>rows};const make=()=>new ReadOnlyPreviewQueryBuilder('public',client);
 assert.deepEqual((await make().select().eq('id',1)).data,rows);
 for(const q of [make().insert({name:'x'}),make().update({name:'x'}).eq('id',1),make().delete().eq('id',1),make().upsert({id:1,name:'x'}),make().update({name:'x'}).select()]){const r=await q;assert.equal(r.data,null);assert.ok(r.error);}
 assert.deepEqual(rows,[{id:1,name:'public demo'}]);
});
