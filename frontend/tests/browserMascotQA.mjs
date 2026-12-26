import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
const url='http://127.0.0.1:4173';
try{
 for(const viewport of [{width:1366,height:900},{width:390,height:844}]){
  const context=await browser.newContext({viewport,serviceWorkers:'block'});
  await context.route('**/*',route=>new URL(route.request().url()).origin===url?route.continue():route.abort());
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'/?mascot=preview',{waitUntil:'domcontentloaded'});
  const layer=page.locator('.portfolio-mascot-layer');
  const pet=page.locator('.portfolio-mascot');
  const visible=()=>page.waitForFunction(()=>getComputedStyle(document.querySelector('.portfolio-mascot')).visibility==='visible');
  const move=async id=>{
   await page.locator('#'+id).evaluate(el=>window.scrollTo({top:el.offsetTop+80,behavior:'instant'}));
   await page.waitForFunction(id=>document.querySelector('.portfolio-mascot-layer')?.dataset.section===id,id,{timeout:12000});
   await visible();
  };
  await layer.waitFor({state:'attached',timeout:15000});await visible();
  assert.equal(await layer.getAttribute('data-section'),'hero');
  assert.equal(await layer.locator('.chirpy-arm').count(),2);
  assert.equal(await layer.locator('.chirpy-leg').count(),2);
  assert.equal(await layer.locator('.chirpy-eyes').count(),1);
  const head=layer.locator('.chirpy-head');assert.notEqual(await head.evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.evaluate(()=>{window.dispatchEvent(new Event('scroll'));});
  assert.equal(await pet.evaluate(e=>getComputedStyle(e).visibility),'hidden');
  await move('projects');assert.equal(await layer.getAttribute('data-direction'),'drop');
  await page.waitForFunction(()=>document.querySelector('.portfolio-mascot-layer')?.dataset.state==='sitting');
  await move('experience');
  await move('skills');
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await page.waitForFunction(()=>document.querySelector('.portfolio-mascot-layer')?.dataset.section==='hero');
  assert.equal(await layer.getAttribute('data-direction'),'climb');
  assert.equal(await page.locator('#mascot').count(),0);
  assert.equal(await page.locator('a[href="#mascot"]').count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no horizontal overflow');
  assert.deepEqual(errors,[]);
  await page.goto(url+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('.portfolio-shell')?.dataset.particleUiReady==='true');
  assert.equal(await page.locator('.portfolio-mascot-layer').count(),0,'no public render without live setting');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(url+'/?mascot=preview',{waitUntil:'domcontentloaded'});
  await page.locator('.portfolio-mascot-layer').waitFor({state:'attached'});
  assert.equal(await page.locator('.portfolio-mascot-layer').evaluate(el=>getComputedStyle(el).display),'none');
  await context.close();
  console.log('Browser QA passed',viewport.width,viewport.height);
 }
}finally{await browser.close();}
