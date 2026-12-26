import {mkdir} from 'node:fs/promises';
// Browser-only integration QA. Use a dedicated build with VITE_SUPABASE_URL
// set to https://synthetic-admin.example.invalid and a dummy publishable key.
// All requests to that fake origin are intercepted; no real account/data.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.ADMIN_QA_ORIGIN||'http://127.0.0.1:4174';
const fake='https://synthetic-admin.example.invalid';
const id='11111111-1111-4111-8111-111111111111';
const user={id,aud:'authenticated',role:'authenticated',email:'admin@example.invalid',app_metadata:{provider:'email',providers:['email']},user_metadata:{},created_at:'2026-01-01T00:00:00.000Z'};
const b64=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
const token=()=>b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub:id,role:'authenticated',aud:'authenticated',iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600})+'.synthetic';
const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PATCH,OPTIONS','content-type':'application/json'};
const fixtureSections=[{id:1,name:'Hero',section_type:'hero',is_visible:true,order:1},{id:2,name:'Projects',section_type:'projects',is_visible:true,order:2},{id:3,name:'Pet Mascot',section_type:'mascot',is_visible:true,order:3}];
const project={id:'22222222-2222-4222-8222-222222222222',section:'project',project_name:'Sample departmental dashboard',project_description:'Synthetic example. No live records.',project_url:null,project_tags:['Kotlin','Android'],project_icon:'📱',team_size:null,role:'Developer',approved:false,deleted_at:null,order:1};
const viewports=[{width:1366,height:900},{width:390,height:844},{width:320,height:720}];
const browser=await chromium.launch({headless:true});
async function setup(viewport,role='admin'){
 const context=await browser.newContext({viewport,serviceWorkers:'block',reducedMotion:viewport.width>760?'no-preference':'reduce'});
 let row={...project},writes=[];
 await context.route('**/*',route=>{
  const req=route.request(),url=new URL(req.url()),path=url.pathname,method=req.method();
  if(url.origin===base&&path==='/api/admin/database-recovery')return route.fulfill({status:200,headers,body:'{"state":"disabled"}'});
  if(url.origin===base)return route.continue();
  if(url.origin!==fake)return route.abort();
  const respond=(v,status=200)=>route.fulfill({status,headers,body:JSON.stringify(v)});
  if(method==='OPTIONS')return route.fulfill({status:204,headers,body:''});
  if(path==='/auth/v1/token')return respond({access_token:token(),refresh_token:'synthetic-only-refresh-token',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,token_type:'bearer',user});
  if(path==='/auth/v1/user')return respond(user);
  if(path==='/auth/v1/logout')return route.fulfill({status:204,headers,body:''});
  if(path==='/rest/v1/user_roles')return respond([{role}]);
  if(path==='/rest/v1/sections')return respond(fixtureSections);
  if(path==='/rest/v1/content_entries'){
   if(method==='PATCH'){
    writes.push({query:url.searchParams.toString(),body:req.postDataJSON()});
    if(role!=='admin')return respond({message:'RLS denied'},403);
    const patch=req.postDataJSON();
    if(!url.searchParams.get('id')?.includes(row.id)||url.searchParams.get('section')!=='eq.project'||url.searchParams.get('deleted_at')!=='is.null'||url.searchParams.get('approved')!=='eq.'+row.approved) return respond([]);
    row={...row,...patch};return respond([{id:row.id,approved:row.approved}]);
   }
   return respond([row]);
  }
  return respond([]);
 });
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 return {context,page,writes,errors};
}
async function noOverflow(page){
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no viewport overflow');
 const cards=await page.locator('.admin-panel').evaluateAll(nodes=>nodes.map(n=>({width:n.getBoundingClientRect().width,scroll:n.scrollWidth,client:n.clientWidth})));
 assert.ok(cards.every(c=>c.width>0&&c.scroll<=c.client+3),'panels do not hide overflowing controls');
}
async function dismissConsent(page){
 const notice=page.getByRole('dialog',{name:'Cookie consent'});
 if(await notice.count()){await notice.getByRole('button',{name:'Decline',exact:true}).click();await notice.waitFor({state:'hidden'});}
}
async function signIn(page){
 await page.goto(base+'/admin',{waitUntil:'domcontentloaded'});
 await page.getByRole('heading',{name:'Admin Access',exact:true}).waitFor();
 await dismissConsent(page);
 await page.getByRole('textbox',{name:'Registered email'}).fill('admin@example.invalid');
 await page.getByLabel('Password',{exact:true}).fill('SyntheticQA-only-not-real');
 await page.getByRole('button',{name:'Login',exact:true}).click();
}
await mkdir("qa-admin-screenshots",{recursive:true});
try{
 for(const viewport of viewports){
  const t=await setup(viewport);const {page,context,writes,errors}=t;
  await page.goto(base+'/admin',{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Admin Access'}).waitFor();
  await dismissConsent(page);
  const speeds=await page.locator('.admin-shell').evaluate(el=>getComputedStyle(el).transitionDuration.split(',').map(s=>parseFloat(s)));
  assert.equal(speeds.some(n=>n>0),viewport.width>760,'theme respects motion preference');
  assert.equal(await page.locator('.admin-shell').evaluate(el=>getComputedStyle(el).getPropertyValue('--bg-primary').trim()),'#22262e');
  await noOverflow(page);
  await page.screenshot({path:'qa-admin-screenshots/login-dark-'+viewport.width+'.png',animations:'disabled',fullPage:true});
  await page.getByRole('button',{name:'Toggle light or dark admin theme'}).click();
  assert.equal(await page.locator('.admin-shell').getAttribute('data-theme'),'light');
  assert.equal(await page.getByRole('button',{name:'Toggle light or dark admin theme'}).getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('.admin-shell').evaluate(el=>getComputedStyle(el).getPropertyValue('--bg-primary').trim()),'#e2e7e4');
  await page.getByRole('link',{name:'Forgot password?'}).click();
  await page.getByRole('heading',{name:'Reset admin password'}).waitFor();
  assert.equal(await page.getByRole('button',{name:'Send reset link'}).isEnabled(),false);
  await signIn(page);await page.getByRole('heading',{name:'Control Panel'}).waitFor();
  assert.equal(await page.locator('.admin-shell').getAttribute('data-theme'),'light');
  await noOverflow(page);
  await page.screenshot({path:'qa-admin-screenshots/dashboard-light-'+viewport.width+'.png',animations:'disabled',fullPage:true});
  await page.getByRole('button',{name:'Toggle light or dark admin theme'}).click();
  assert.equal(await page.locator('.admin-shell').getAttribute('data-theme'),'dark');
  assert.equal(await page.getByRole('button',{name:'Toggle light or dark admin theme'}).getAttribute('aria-pressed'),'false');
  if(viewport.width<=760)await page.getByRole('button',{name:'Open management menu'}).click();
  await page.getByRole('button',{name:'Projects',exact:true}).click();
  await page.getByRole('heading',{name:'Projects',exact:true}).waitFor();
  await page.getByRole('button',{name:'Publish Sample departmental dashboard'}).waitFor();
  await noOverflow(page);
  await page.screenshot({path:'qa-admin-screenshots/projects-dark-'+viewport.width+'.png',animations:'disabled',fullPage:true});
  page.once('dialog',dialog=>dialog.dismiss());await page.getByRole('button',{name:'Publish Sample departmental dashboard'}).click();
  assert.equal(writes.length,0);
  page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Publish Sample departmental dashboard'}).click();
  await page.getByRole('button',{name:'Hide Sample departmental dashboard'}).waitFor();
  assert.equal(writes.length,1);
  assert.equal(writes[0].body.approved,true);
  assert.deepEqual(Object.keys(writes[0].body).sort(),['approved','updated_at']);
  page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Hide Sample departmental dashboard'}).click();
  await page.getByRole('button',{name:'Publish Sample departmental dashboard'}).waitFor();
  assert.equal(writes.length,2);assert.equal(writes[1].body.approved,false);
  await page.getByRole('button',{name:'Edit',exact:true}).click();
  await page.getByRole('heading',{name:'Edit Project'}).waitFor();
  assert.equal(await page.getByLabel('Team Size').inputValue(),'','unknown team size remains unspecified');
  await noOverflow(page);
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  await page.getByRole('button',{name:'Logout',exact:true}).click();
  await page.getByRole('heading',{name:'Admin Access'}).waitFor();
  assert.equal(await page.getByRole('heading',{name:'Control Panel'}).count(),0);
  assert.deepEqual(errors,[]);
  await context.close();
  console.log('Admin theme synthetic Chromium QA passed',viewport.width,viewport.height);
 }
 const viewer=await setup(viewports[0],'viewer');await signIn(viewer.page);
 await viewer.page.getByText('This account is not authorized for admin access.').waitFor();
 assert.equal(await viewer.page.getByRole('heading',{name:'Control Panel'}).count(),0);
 assert.equal(viewer.writes.length,0);
 await viewer.context.close();console.log('Unauthorized viewer denied by provider-verified role gate');
}finally{await browser.close();}
