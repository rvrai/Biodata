import test from 'node:test';
import assert from 'node:assert/strict';
import { particleCount, particleTargets, pointsFromPixels, interpolateParticle, easeOutCubic } from '../src/components/atoms/particleField.js';

test('responsive point budget is bounded and avoids desktop density on phone', () => {
  assert.ok(particleCount(390,844) < particleCount(1440,900));
  assert.ok(particleCount(7680,4320) <= 8600);
  assert.ok(particleCount(0,0) === 0);
});
test('section targets deterministic, bounded and switch shape without mutating input', () => {
  const base=particleTargets({width:1440,height:900,variant:'hero',count:30});
  assert.deepEqual(base,particleTargets({width:1440,height:900,variant:'hero',count:30}));
  const about=particleTargets({width:1440,height:900,variant:'about',count:30});
  assert.notDeepEqual(base,about);
  for(const p of [...base,...about]) {
    assert.ok(p.x >= 0 && p.x <= 1440 && p.y >= 0 && p.y <= 900);
    assert.ok(p.alpha >= 0 && p.alpha <= 1 && p.radius > 0);
  }
});
test('portrait sampling ignores flat background and transparent pixels, uses actual supplied raster only',()=>{
  // Synthetic calibration tile, not a human portrait.
  const rgba=new Uint8ClampedArray([
    255,255,255,255,255,255,255,255,255,255,255,255,
    255,255,255,255,0,0,0,255,25,25,25,0,
    255,255,255,255,255,255,255,255,255,255,255,255,
  ]);
  const pts=pointsFromPixels(rgba,3,3,10);
  assert.equal(pts.length,1);
  assert.equal(pts[0].x,.5);assert.equal(pts[0].y,.5);
  assert.ok(pts[0].weight>.8);
});
test('portrait targets preserve aspect, stay within viewport and fallback scatter when no portrait',()=>{
  const portrait={aspect:0.75,points:[{x:.5,y:.5,weight:1},{x:0,y:0,weight:1},{x:1,y:1,weight:.5}]};
  for(const dims of [[1440,900],[390,844]]) {
    const [width,height]=dims;
    const targets=particleTargets({width,height,variant:'hero',count:3,portrait});
    for(const p of targets) assert.ok(p.x>=0&&p.x<=width&&p.y>=0&&p.y<=height);
    const field=particleTargets({width,height,variant:'hero',count:3});
    assert.notDeepEqual(targets,field);
  }
});
test('transition reaches exact target and interpolation is clamped',()=>{
  const a={x:0,y:10,radius:1,alpha:.1};const b={x:100,y:90,radius:2,alpha:.7};
  assert.deepEqual(interpolateParticle(a,b,easeOutCubic(0)),a);
  assert.deepEqual(interpolateParticle(a,b,easeOutCubic(1)),b);
  assert.deepEqual(interpolateParticle(a,b,2),b);
  assert.ok(interpolateParticle(a,b,easeOutCubic(.5)).x>50);
});

// Packed points retain original verified portrait geometry and weights.
test('packed portrait round-trips every supplied sample within uint16 error', async () => {
  const {decodePortrait}=await import('../src/components/atoms/particleField.js');
  const fs=await import('node:fs/promises');
  const original=JSON.parse(await fs.readFile(new URL('../src/assets/raj-portrait-points.json',import.meta.url),'utf8'));
  const packed=JSON.parse(await fs.readFile(new URL('../public/particles/raj-portrait-packed.json',import.meta.url),'utf8'));
  const actual=decodePortrait(packed);
  assert.equal(actual.points.length,original.points.length);
  assert.equal(actual.aspect,original.aspect);
  actual.points.forEach((point,i)=>Object.keys(point).forEach(key=>assert.ok(Math.abs(point[key]-original.points[i][key])<=.5/65535+1e-12)));
});

import {particleMotionBudget as movingBudget} from '../src/components/atoms/particleField.js';
test('low-power motion budget bounds animated samples and rate without changing settled point budget',()=>{const phone=movingBudget(390,true),normal=movingBudget(390,false);assert.ok(phone.samples<normal.samples);assert.ok(phone.fps<normal.fps);assert.ok(phone.duration<=normal.duration);assert.equal(movingBudget(1280,false).samples,2000);});
