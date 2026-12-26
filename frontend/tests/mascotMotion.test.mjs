import test from 'node:test';import assert from 'node:assert/strict';
const motion=await import('../src/components/mascot/mascotMotion.mjs').catch(()=>null);
test('sections select a visible card after scroll settles',()=>{assert.ok(motion);assert.equal(motion.chooseSection([{id:'hero',top:-800,bottom:100},{id:'projects',top:100,bottom:900}],800),'projects');});
test('card anchors fit inside desktop and small mobile viewports',()=>{assert.ok(motion);const desktop=motion.cardAnchors({left:300,right:1000,top:220,bottom:650},1440,900),mobile=motion.cardAnchors({left:12,right:378,top:40,bottom:700},390,844);assert.equal(desktop.length,2);assert.ok(desktop[0].y<220);for(const a of mobile){assert.ok(a.x>=0&&a.x+motion.PET_SIZE<=390);assert.ok(a.y>=80&&a.y+motion.PET_SIZE<=844);}});
test('travel only begins after scroll settles and distinguishes descent from rope climb',()=>{assert.ok(motion);assert.equal(motion.travelType(750,0),'climb');assert.equal(motion.travelType(0,750),'drop');assert.equal(motion.travelType(100,100),'sit');assert.ok(motion.SCROLL_IDLE_MS>=150);});
test('mascot is a separately controlled non-navigation feature',async()=>{
 const {mascotEnabled,visiblePageSections}=await import('../src/components/mascot/mascotMotion.mjs');
 const rows=[{section_type:'hero',is_visible:true},{section_type:'mascot',is_visible:true}];
 assert.equal(mascotEnabled(rows),true);
 assert.equal(mascotEnabled([{section_type:'mascot',is_visible:false}]),false);
 assert.equal(mascotEnabled([]),false);
 assert.equal(mascotEnabled(rows,false),false);
 assert.deepEqual(visiblePageSections(rows).map(s=>s.section_type),['hero']);
});
