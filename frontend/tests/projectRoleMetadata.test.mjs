import test from 'node:test';
import assert from 'node:assert/strict';
import {withPublicFallbackMetadata,projectFacts} from '../src/components/organisms/projectRoleMetadata.mjs';
test('both fallback project shapes get exact known public contribution facts',()=>{
 const cases=[['Rupyz','Lead Developer',10],['HappyMob','Developer',1],['Kido Protect Parental Control','Accessibility Developer',15],['DolledUp','Developer',4],['Magenative Shopify App','Team Leader/Developer',5],['WooCommerce mobile development','Solo Developer',1],['Classical Archive','Developer',2]];
 for(const [name,role,team_size] of cases) for(const key of ['name','project_name']) {
  assert.deepEqual(withPublicFallbackMetadata({[key]:name,description:'untouched'}),{[key]:name,description:'untouched',role,team_size});
 }
});
test('generic unavailable project reveals no invented role or team and has no displayed facts',()=>{
 const project={name:'Government software',description:'Not publicly available.'};
 assert.deepEqual(withPublicFallbackMetadata(project),project);
 assert.deepEqual(projectFacts(project),[]);
});
test('real backend facts remain truthful and missing fields are not placeholders',()=>{
 assert.deepEqual(projectFacts({project_name:'Arbitrary live project',role:'Author',team_size:2}),[{label:'My Role',value:'Author'},{label:'Team Size',value:'2 person(s)'}]);
 assert.deepEqual(projectFacts({role:'',team_size:null}),[]);
 assert.deepEqual(projectFacts({role:'Developer'}),[{label:'My Role',value:'Developer'}]);
});
