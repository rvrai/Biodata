import {test} from 'node:test';
import assert from 'node:assert/strict';
import {setProjectPublication,projectPublicationStatus} from '../src/components/admin/projectPublication.mjs';
function fixture({error=null,data={id:'sample-only',approved:true}}={}){
 const calls=[];
 const q={update(v){calls.push(['update',v]);return this;},eq(k,v){calls.push(['eq',k,v]);return this;},is(k,v){calls.push(['is',k,v]);return this;},select(v){calls.push(['select',v]);return this;},maybeSingle(){calls.push(['maybeSingle']);return Promise.resolve({data,error});}};
 return {calls,client:{from(t){calls.push(['from',t]);return q;}}};
}
test('publication identifies only explicitly approved records',()=>{
 assert.equal(projectPublicationStatus({approved:true}),'Public');
 assert.equal(projectPublicationStatus({approved:false}),'Private');
 assert.equal(projectPublicationStatus({approved:null}),'Private');
});
test('a publication update changes only approved and timestamp on an exact active project',async()=>{
 const f=fixture();await setProjectPublication(f.client,{id:'sample-only',approved:false},true,()=> '2026-01-01T00:00:00.000Z');
 assert.deepEqual(f.calls,[['from','content_entries'],['update',{approved:true,updated_at:'2026-01-01T00:00:00.000Z'}],['eq','id','sample-only'],['eq','section','project'],['is','deleted_at',null],['eq','approved',false],['select','id,approved'],['maybeSingle']]);
});
test('null stays private until explicitly published, guarded with an IS NULL filter',async()=>{
 const f=fixture();await setProjectPublication(f.client,{id:'sample-only',approved:null},true);
 assert.ok(f.calls.some(c=>c[0]==='is'&&c[1]==='approved'&&c[2]===null));
});
test('server denial, stale state, and wrong return value cannot report success',async()=>{
 for(const f of [fixture({error:{message:'RLS denied'},data:null}),fixture({data:null}),fixture({data:{id:'sample-only',approved:false}}),fixture({data:{id:'other',approved:true}})]) await assert.rejects(setProjectPublication(f.client,{id:'sample-only',approved:false},true));
});
test('invalid record and same state do not issue writes',async()=>{
 const f=fixture();
 await assert.rejects(setProjectPublication(f.client,{},true));
 await assert.rejects(setProjectPublication(f.client,{id:'sample-only',approved:true},true));
 assert.deepEqual(f.calls,[]);
});
